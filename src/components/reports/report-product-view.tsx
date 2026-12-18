"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Clock, Loader2, Lock, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import {
  emptyNumerologyExtras,
  emptyPerson,
  NumerologyExtraFields,
  numerologyExtrasProblem,
  PersonFields,
  personProblem,
  toNumerologyOptionsInput,
  toPersonInput,
  type NumerologyExtrasDraft,
  type PersonDraft,
} from "@/components/reports/person-fields";
import { loadRazorpay, razorpayConstructor, type RazorpaySuccess } from "@/components/reports/razorpay";
import {
  LANGUAGE_NAMES,
  priceLabel,
  REPORT_COPY,
  reportLang,
  rupees,
  type ReportLang,
} from "@/components/reports/report-copy";
import { reportDepthLabel, resolveReportCover, resolveReportSamples } from "@/components/reports/report-meta";
import { ReportSampleGallery } from "@/components/reports/sample-gallery";
import { useProfile } from "@/hooks/use-profile";
import { useWallet, WALLET_KEY } from "@/hooks/use-wallet";
import { reportsApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { parseProfileBirthDetails } from "@/lib/birth-details";
import { clearReportPrefill, inferPlaceWithTimezone, peekReportPrefill } from "@/lib/report-prefill";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import type { AstrologyLanguage } from "@/types";

interface Draft {
  person: PersonDraft;
  partner: PersonDraft;
  reportLanguage: ReportLang;
  /** null: send to the account email. */
  email: string | null;
  numerologyExtras?: NumerologyExtrasDraft;
}

const draftKey = (slug: string) => `report-draft:${slug}`;

/**
 * Product detail + pre-payment birth details form + Razorpay checkout.
 * Mounted at /shop/reports/[slug] so PDF reports sit cleanly inside the Shop flow.
 */
export function ReportProductView({ slug }: { slug: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { language } = useLanguage();
  const lang = reportLang(language);
  const ui = REPORT_COPY[lang];
  const { user, isSignedIn, loading: authLoading } = useAuth();
  const { data: profile } = useProfile({ enabled: isSignedIn });

  const product = useQuery({
    queryKey: ["report-product", slug, lang],
    queryFn: () => reportsApi.getProduct(slug, lang),
    enabled: Boolean(slug),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 2,
  });

  const [draft, setDraft] = React.useState<Draft>(() => ({
    person: emptyPerson("male"),
    partner: emptyPerson("female"),
    reportLanguage: "en",
    email: null,
    numerologyExtras: emptyNumerologyExtras(),
  }));
  const [prefilledFromChart, setPrefilledFromChart] = React.useState(false);
  const [showInvalid, setShowInvalid] = React.useState(false);
  const [busy, setBusy] = React.useState<null | "paying" | "verifying">(null);

  const restoredSlugRef = React.useRef<string | null>(null);

  // Hydrate prefill or saved draft after mount so SSR and initial client HTML never diverge (#418).
  React.useEffect(() => {
    if (!slug || restoredSlugRef.current === slug) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled || restoredSlugRef.current === slug) return;
      restoredSlugRef.current = slug;
      const incoming = peekReportPrefill(slug);
      if (incoming) {
        clearReportPrefill();
        const incOpts = incoming.options;
        const nextExtras = emptyNumerologyExtras();
        if (incOpts?.calling_names?.length) nextExtras.callingNamesText = incOpts.calling_names.join(", ");
        if (incOpts?.compare_mobiles?.length) nextExtras.compareMobilesText = incOpts.compare_mobiles.join(", ");
        if (incOpts?.profession) nextExtras.profession = incOpts.profession;
        if (incOpts?.target_goal) nextExtras.targetGoal = incOpts.target_goal;
        if (incOpts?.business_name) nextExtras.businessName = incOpts.business_name;
        if (incOpts?.business_industry) nextExtras.businessIndustry = incOpts.business_industry;
        if (incOpts?.vehicle_number) nextExtras.vehicleNumber = incOpts.vehicle_number;
        if (incOpts?.bank_account_number) nextExtras.bankAccountNumber = incOpts.bank_account_number;
        if (incOpts?.prediction_year) nextExtras.predictionYear = incOpts.prediction_year;
        setDraft({
          person: incoming.person,
          partner: incoming.partner ?? emptyPerson("female"),
          reportLanguage: incoming.reportLanguage ?? lang,
          email: null,
          numerologyExtras: nextExtras,
        });
        setPrefilledFromChart(true);
        return;
      }
      try {
        const saved = sessionStorage.getItem(draftKey(slug));
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<Draft>;
          setDraft((prev) => ({
            ...prev,
            ...parsed,
            reportLanguage: parsed.reportLanguage ?? lang,
          }));
          return;
        }
      } catch {
        /* ignore */
      }
      setDraft((prev) => ({ ...prev, reportLanguage: lang }));
    });
    return () => {
      cancelled = true;
    };
  }, [slug, lang]);

  function handleFillFromProfile() {
    if (!profile?.birth) return;
    const parsed = parseProfileBirthDetails(profile.birth);
    const nextGender =
      profile.gender === "female" || profile.gender === "other" ? profile.gender : "male";
    const resolvedPlace = inferPlaceWithTimezone(parsed.selectedPlace ?? null);
    setDraft((prev) => ({
      ...prev,
      person: {
        ...prev.person,
        name: profile.full_name || prev.person.name,
        gender: nextGender,
        day: parsed.day ? parseInt(parsed.day, 10) : prev.person.day,
        month: parsed.month ? parseInt(parsed.month, 10) : prev.person.month,
        year: parsed.year ? parseInt(parsed.year, 10) : prev.person.year,
        timeKnown: Boolean(parsed.hour),
        hour12: parsed.hour ? parseInt(parsed.hour, 10) : prev.person.hour12,
        minute: parsed.minute ? parseInt(parsed.minute, 10) : prev.person.minute,
        period: parsed.period ?? prev.person.period,
        place: resolvedPlace ?? prev.person.place,
      },
    }));
    toast.success(ui.prefillLoaded);
  }

  const p = product.data;
  const reportLanguage: ReportLang =
    p && !p.languages.includes(draft.reportLanguage as AstrologyLanguage)
      ? ((p.languages[0] as ReportLang) ?? "en")
      : draft.reportLanguage;
  const email = draft.email ?? user?.email ?? "";
  const numerology = p?.template === "numerology";
  const priceCoins = p?.price_coins ?? 0;
  const coinMode = priceCoins > 0;
  const free = !coinMode && p?.price_paise === 0;
  const wallet = useWallet(isSignedIn && coinMode);
  const walletData = wallet.data?.wallet as
    | { balance_coins: number; available_coins?: number; blocked_coins?: number }
    | undefined;
  const balance =
    walletData?.available_coins ??
    (walletData !== undefined
      ? Math.max(0, walletData.balance_coins - (walletData.blocked_coins ?? 0))
      : undefined);
  const shortOfCoins = coinMode && isSignedIn && balance !== undefined && balance < priceCoins;

  async function handleBuy(e: React.FormEvent) {
    e.preventDefault();
    if (!p || busy) return;
    const extras = draft.numerologyExtras ?? emptyNumerologyExtras();
    const problem =
      personProblem(draft.person, lang, numerology) ??
      (numerology ? numerologyExtrasProblem(extras, lang) : null) ??
      (p.couple ? personProblem(draft.partner, lang, numerology) : null);
    if (problem) {
      setShowInvalid(true);
      toast.error(problem);
      return;
    }
    const checkoutPath = `/shop/reports/${slug}`;
    if (!isSignedIn) {
      try {
        sessionStorage.setItem(draftKey(slug), JSON.stringify(draft));
      } catch {
        /* private mode: the form is typed again */
      }
      router.push(`/login?next=${encodeURIComponent(checkoutPath)}`);
      return;
    }

    const trimmedEmail = email.trim();
    if (isSignedIn && (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail))) {
      setShowInvalid(true);
      toast.error(ui.emailNeeded);
      return;
    }

    if (shortOfCoins) {
      toast.error(ui.notEnoughCoins(priceCoins));
      router.push("/account/wallet");
      return;
    }

    setBusy("paying");
    try {
      const numOptions = numerology
        ? toNumerologyOptionsInput(extras, draft.person.mobile)
        : null;
      const checkout = await reportsApi.checkout({
        product_slug: p.slug,
        language: reportLanguage as AstrologyLanguage,
        person: toPersonInput(draft.person, p.allow_unknown_time, numerology),
        partner: p.couple ? toPersonInput(draft.partner, p.allow_unknown_time, numerology) : null,
        email: trimmedEmail || null,
        options: numOptions,
      });
      try {
        sessionStorage.removeItem(draftKey(slug));
      } catch {
        /* ignore */
      }
      const orderUrl = `/account/reports/${checkout.order.id}`;
      if (checkout.already_paid) {
        if (coinMode) void queryClient.invalidateQueries({ queryKey: WALLET_KEY });
        router.push(orderUrl);
        return;
      }

      const loaded = await loadRazorpay();
      const Razorpay = loaded ? razorpayConstructor() : null;
      if (!Razorpay || !checkout.razorpay_order_id) {
        toast.error(ui.gatewayFailed);
        setBusy(null);
        return;
      }

      const rzp = new Razorpay({
        key: checkout.razorpay_key_id,
        order_id: checkout.razorpay_order_id,
        amount: checkout.amount_paise,
        currency: checkout.currency || "INR",
        name: checkout.name || "DivinLink",
        description: checkout.description,
        image: "/icon.png",
        prefill: checkout.prefill,
        theme: { color: "#f39419" },
        handler: async (response: RazorpaySuccess) => {
          setBusy("verifying");
          try {
            await reportsApi.verifyPayment(checkout.order.id, response);
          } catch {
            // The saved-report page checks Razorpay itself, and the webhook settles it too.
          }
          router.push(orderUrl);
        },
        modal: {
          ondismiss: () => {
            setBusy(null);
            toast.message(ui.cancelled);
          },
        },
      });
      rzp.open();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : ui.gatewayFailed);
      if (err instanceof ApiError && err.code === "insufficient_coins") router.push("/account/wallet");
      setBusy(null);
    }
  }

  if (product.isError) {
    const missing = product.error instanceof ApiError && product.error.status === 404;
    return (
      <Shell>
        <div className="rounded-2xl border border-amber-200 bg-white p-10 text-center text-sm">
          <p>{missing ? ui.noProducts : ui.loadFailed}</p>
          <Link href="/shop#pdf-reports" className="mt-4 inline-block font-bold text-amber-700">
            {ui.backToStore}
          </Link>
        </div>
      </Shell>
    );
  }
  if (!p) {
    return (
      <Shell>
        <div className="flex justify-center py-24">
          <Loader2 className="size-8 animate-spin text-amber-600" />
        </div>
      </Shell>
    );
  }

  const off = p.mrp_paise ? Math.round((1 - p.price_paise / p.mrp_paise) * 100) : 0;
  const coverUrl = resolveReportCover(p);
  const samplePages = resolveReportSamples(p);
  const depthBadge = reportDepthLabel(p, lang);

  return (
    <Shell>
      <Link href="/shop#pdf-reports" className="mb-6 inline-flex items-center gap-1 text-xs font-bold text-amber-800">
        <ArrowLeft className="size-3.5" />
        {ui.backToStore}
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_440px]">
        <section className="space-y-6">
          {coverUrl && (
            <div className="overflow-hidden rounded-2xl border border-amber-200/80 bg-amber-950 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverUrl} alt={p.title} className="aspect-[16/9] w-full object-cover" />
            </div>
          )}
          <div>
            <div className="mb-2 flex flex-wrap gap-2">
              {depthBadge && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-bold text-amber-900">
                  <Sparkles className="size-3" />
                  {depthBadge}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-semibold text-emerald-800">
                <CheckCircle2 className="size-3" />
                {ui.instantPdfBadge}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-amber-950">{p.title}</h1>
            <p className="mt-2 text-base text-stone-700">{p.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <span className="text-3xl font-black text-amber-950">{priceLabel(p.price_paise, lang, priceCoins)}</span>
            {p.mrp_paise && !coinMode && (
              <span className="pb-1 text-sm text-stone-500">
                {ui.mrp} <s>{rupees(p.mrp_paise)}</s> · <span className="font-bold text-green-700">{ui.off(off)}</span>
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1">
              <Clock className="size-4 text-amber-600" />
              {ui.delivery(p.delivery_minutes)}
            </span>
            <span>
              {ui.languages}: {p.languages.map((l) => LANGUAGE_NAMES[l] ?? l).join(", ")}
            </span>
          </div>
          {p.description && <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">{p.description}</p>}

          {p.whats_inside.length > 0 && (
            <div className="rounded-2xl border border-amber-200/80 bg-white p-5">
              <h2 className="mb-3 text-sm font-bold text-amber-950">{ui.inside}</h2>
              <ul className="space-y-2">
                {p.whats_inside.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-stone-700">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <ReportSampleGallery
            pages={samplePages}
            title={ui.samplePreviewTitle}
            hint={ui.samplePreviewHint}
          />

          <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            <ShieldCheck className="size-4 shrink-0" />
            {ui.honest}
          </p>

          {p.faq.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-bold text-amber-950">{ui.faq}</h2>
              <div className="space-y-2">
                {p.faq.map((f) => (
                  <details key={f.question} className="rounded-xl border border-amber-200/80 bg-white p-4">
                    <summary className="cursor-pointer text-sm font-semibold text-stone-800">{f.question}</summary>
                    <p className="mt-2 text-sm text-stone-600">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          )}
        </section>

        <form onSubmit={handleBuy} className="space-y-4 lg:sticky lg:top-24 lg:self-start" noValidate>
          {prefilledFromChart && (
            <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              <span>{ui.prefillLoaded}</span>
            </div>
          )}
          {isSignedIn && profile?.birth && (
            <button
              type="button"
              onClick={handleFillFromProfile}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50/70 px-4 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
            >
              <UserCheck className="size-4 text-amber-700" />
              {lang === "bn"
                ? "আমার প্রোফাইল থেকে তথ্য ভরুন"
                : lang === "hi"
                  ? "मेरी प्रोफ़ाइल से विवरण भरें"
                  : "Auto-fill From My Profile"}
            </button>
          )}
          <PersonFields
            id="person"
            title={p.couple ? ui.you : ui.forWhom}
            value={draft.person}
            onChange={(person) => setDraft((d) => ({ ...d, person }))}
            lang={lang}
            allowUnknownTime={p.allow_unknown_time}
            showInvalid={showInvalid}
            numerology={numerology}
          />
          {p.couple && (
            <PersonFields
              id="partner"
              title={ui.partner}
              value={draft.partner}
              onChange={(partner) => setDraft((d) => ({ ...d, partner }))}
              lang={lang}
              allowUnknownTime={p.allow_unknown_time}
              showInvalid={showInvalid}
              numerology={numerology}
            />
          )}
          {numerology && (
            <NumerologyExtraFields
              value={draft.numerologyExtras ?? emptyNumerologyExtras()}
              onChange={(numerologyExtras) => setDraft((d) => ({ ...d, numerologyExtras }))}
              lang={lang}
            />
          )}

          <div className="space-y-4 rounded-2xl border border-amber-200/80 bg-white p-5">
            {p.languages.length > 1 && (
              <div>
                <span className="mb-1 block text-xs font-semibold text-stone-700">{ui.reportLanguage}</span>
                <div className="flex flex-wrap gap-2">
                  {p.languages.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, reportLanguage: l as ReportLang }))}
                      className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold ${
                        reportLanguage === l
                          ? "bg-amber-600 text-white"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      {LANGUAGE_NAMES[l] ?? l}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {isSignedIn && (
              <div>
                <label htmlFor="report-email" className="mb-1 block text-xs font-semibold text-stone-700">
                  {ui.email}
                </label>
                <input
                  id="report-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-hidden"
                />
                <p className="mt-1 text-[11px] text-stone-500">{ui.emailNote}</p>
              </div>
            )}
            {coinMode && (
              <div className="rounded-xl bg-amber-50/70 px-3 py-2.5 text-xs text-stone-700">
                {isSignedIn && balance !== undefined && (
                  <p className={`font-bold ${shortOfCoins ? "text-red-700" : "text-amber-950"}`}>
                    {ui.walletBalance(balance)}
                    {shortOfCoins && (
                      <Link href="/account/wallet" className="ml-2 underline">
                        {ui.recharge}
                      </Link>
                    )}
                  </p>
                )}
                <p className="mt-0.5 text-[11px] text-stone-500">{ui.coinsNote}</p>
              </div>
            )}
            <button
              type="submit"
              disabled={Boolean(busy) || authLoading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f39419] py-4 text-base font-black text-white shadow-lg shadow-orange-500/25 transition hover:opacity-95 disabled:opacity-60"
            >
              {busy ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-4" />}
              {busy === "paying"
                ? free || coinMode
                  ? ui.creating
                  : ui.paying
                : busy === "verifying"
                  ? ui.verifying
                  : isSignedIn
                    ? shortOfCoins
                      ? ui.recharge
                      : coinMode
                        ? ui.payCoins(priceCoins)
                        : free
                          ? ui.getFree
                          : ui.pay(rupees(p.price_paise))
                    : ui.signInToPay}
            </button>
          </div>
        </form>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-b from-[#fff8f3] to-[#fbf8f1] font-sans text-[#2a1e17]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">{children}</main>
      <SiteFooter />
    </div>
  );
}
