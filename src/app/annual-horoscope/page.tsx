"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  CalendarCheck,
  CalendarRange,
  Check,
  Coins,
  Copy,
  ExternalLink,
  Flame,
  Info,
  MapPin,
  Orbit,
  Printer,
  RotateCcw,
  Scroll,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DivinLinkQrCard } from "@/components/ui/divinlink-qr-card";
import { BirthPlaceField, type SelectedPlace } from "@/components/astrology/birth-place-field";
import { KundliDateInput, KundliTimeInput } from "@/components/astrology/birth-datetime-inputs";
import { CalculatorReportCta } from "@/components/reports/calculator-report-cta";
import { SignOrbitMedallion } from "@/components/annual/annual-motion";
import {
  AnnualGoDeeperCard,
  AnnualMonthsSection,
  AnnualOverviewSection,
  AnnualPlanetsSection,
  AnnualRemediesSection,
  yearLagnaSign,
  yearOf,
} from "@/components/annual/annual-sections";
import {
  ANNUAL_TEXT,
  type AnnualFocus,
  type AnnualText,
  FOCUS_KEYS,
  focusName,
  houseLabel,
  isoDay,
  localDigits,
} from "@/components/annual/annual-text";
import {
  asPlanetId,
  dayLord,
  PLANET_ART,
  PLANET_CREDIT,
  type PlanetId,
  planetTitle,
  signIndexOf,
  ZODIAC_MEDALLIONS,
} from "@/components/annual/planet-art";
import { OrbitLoaderModal, PlanetHero } from "@/components/annual/planet-visuals";
import { inferPlaceWithTimezone, saveReportPrefill } from "@/lib/report-prefill";
import { astrologyApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useFeaturePricing } from "@/hooks/use-feature-pricing";
import { useProfile } from "@/hooks/use-profile";
import { useLanguage } from "@/providers/language-provider";
import type {
  AnnualHoroscopeRequest,
  AnnualHoroscopeResponse,
  AnnualYearAhead,
  AstrologyLanguage,
} from "@/types";

type TabKey = "year" | "months" | "planets" | "remedies";

const DRAFT_KEY = "astra.annual_horoscope.draft";

type AnnualDraft = {
  clientName: string;
  gender: "male" | "female" | "other";
  birthDay: number;
  birthMonth: number;
  birthYear: number;
  birthHour: number;
  birthMinute: number;
  birthPeriod: "AM" | "PM";
  selectedPlace: SelectedPlace | null;
  targetYear: number;
  primaryFocus: AnnualFocus;
};

function yearChoices(now: Date) {
  const first = now.getFullYear();
  return {
    years: [first, first + 1, first + 2],
    start: now.getMonth() === 11 ? first + 1 : first,
  };
}

type HeroStar = { id: PlanetId; eyebrow: string; line: string; meaning: string };

function heroStarsOf(
  year: AnnualYearAhead | null,
  now: Date,
  lang: AstrologyLanguage,
  t: AnnualText,
): HeroStar[] {
  const list: HeroStar[] = [];
  const at = now.getTime();
  const period = year?.periods.find(
    (p) => Date.parse(p.starts_at) <= at && at < Date.parse(p.ends_at),
  );
  const rulingId = asPlanetId(period?.planet_id);
  if (period && rulingId) {
    list.push({
      id: rulingId,
      eyebrow: t.nowRuling,
      line: `${t.untilDay(isoDay(period.end, lang))} · ${t.inHouse(houseLabel(period.house, lang), period.house_theme)}`,
      meaning: period.meaning,
    });
  }
  const lordId = asPlanetId(year?.year_lord.planet_id);
  if (year && lordId) {
    list.push({
      id: lordId,
      eyebrow: t.yearLord,
      line: `${t.strengthOf(localDigits(year.year_lord.strength.toFixed(1), lang))} · ${t.inHouse(houseLabel(year.year_lord.house, lang), year.year_lord.house_theme)}`,
      meaning: year.year_lord.meaning,
    });
  }
  if (list.length === 0) {
    const id = dayLord(now);
    list.push({
      id,
      eyebrow: t.today,
      line: t.dayOf(t.weekdays[now.getDay()]),
      meaning: "",
    });
  }
  return list;
}

function greetingOf(now: Date, t: AnnualText): string {
  const h = now.getHours();
  if (h >= 5 && h < 12) return t.morning;
  if (h >= 12 && h < 17) return t.noon;
  if (h >= 17 && h < 21) return t.evening;
  return t.night;
}

const INSIDE_ICONS = [CalendarRange, CalendarCheck, Orbit, Flame] as const;

export default function AnnualHoroscopePage() {
  const router = useRouter();
  const { language } = useLanguage();
  const lang = (["en", "bn", "hi"].includes(language) ? language : "en") as AstrologyLanguage;
  const t = ANNUAL_TEXT[lang];
  const n = (v: number | string) => localDigits(v, lang);
  const reduced = useReducedMotion();

  const { isSignedIn } = useAuth();
  const { data: profile } = useProfile({ enabled: isSignedIn });
  const { getFeature, walletBalance } = useFeaturePricing();

  const feature = getFeature("annual_horoscope");
  const coins = feature ? feature.coins : null;
  const isPaused = feature?.enabled === false;

  const [{ years, start }] = React.useState(() => yearChoices(new Date()));
  const [overrides, setOverrides] = React.useState<Partial<AnnualDraft>>({});

  const profileDefaults = React.useMemo<AnnualDraft>(() => {
    const fallbackPlace: SelectedPlace = {
      place: "Kolkata, West Bengal, India",
      displayName: "Kolkata, West Bengal, India",
      latitude: 22.5726,
      longitude: 88.3639,
      timezoneName: "Asia/Kolkata",
      timezoneOffset: 5.5,
      timezoneLabel: "IST (UTC+05:30)",
      timezoneAbbreviation: "IST",
      isDst: false,
    };

    let d = 15;
    let m = 8;
    let y = 1995;
    let h = 10;
    let min = 30;
    let period: "AM" | "PM" = "AM";
    let place: SelectedPlace | null = fallbackPlace;

    if (profile?.birth?.date_of_birth) {
      const parts = profile.birth.date_of_birth.split("-");
      if (parts.length === 3) {
        const py = parseInt(parts[0], 10);
        const pm = parseInt(parts[1], 10);
        const pd = parseInt(parts[2], 10);
        if (!Number.isNaN(py)) y = py;
        if (!Number.isNaN(pm)) m = pm;
        if (!Number.isNaN(pd)) d = pd;
      }
    }
    if (profile?.birth?.time_of_birth) {
      const tParts = profile.birth.time_of_birth.split(":");
      if (tParts.length >= 2) {
        let hh = parseInt(tParts[0], 10);
        const mm = parseInt(tParts[1], 10);
        if (!Number.isNaN(hh)) {
          if (hh >= 12) {
            period = "PM";
            if (hh > 12) hh -= 12;
          } else {
            period = "AM";
            if (hh === 0) hh = 12;
          }
          h = hh;
        }
        if (!Number.isNaN(mm)) min = mm;
      }
    }
    const b = profile?.birth;
    const placeName = b?.place || [b?.city, b?.state, b?.country].filter(Boolean).join(", ");
    if (placeName && b?.latitude != null && b?.longitude != null) {
      const tzOffset =
        b.timezone_offset != null && !Number.isNaN(Number(b.timezone_offset))
          ? Number(b.timezone_offset)
          : b.timezone != null && !Number.isNaN(Number(b.timezone))
            ? Number(b.timezone)
            : 5.5;
      const tzName =
        typeof b.timezone === "string" && Number.isNaN(Number(b.timezone)) ? b.timezone : null;
      place = {
        place: placeName,
        displayName: placeName,
        latitude: Number(b.latitude),
        longitude: Number(b.longitude),
        timezoneName: tzName,
        timezoneOffset: tzOffset,
        timezoneLabel: tzName || `UTC+${tzOffset}`,
        timezoneAbbreviation: null,
        isDst: false,
      };
    }

    return {
      clientName: profile?.full_name ?? "",
      gender: (profile?.gender as "male" | "female" | "other") || "male",
      birthDay: d,
      birthMonth: m,
      birthYear: y,
      birthHour: h,
      birthMinute: min,
      birthPeriod: period,
      selectedPlace: place,
      targetYear: start,
      primaryFocus: "general",
    };
  }, [profile, start]);

  const form: AnnualDraft = { ...profileDefaults, ...overrides };
  const {
    clientName,
    gender,
    birthDay,
    birthMonth,
    birthYear,
    birthHour,
    birthMinute,
    birthPeriod,
    selectedPlace,
    targetYear,
    primaryFocus,
  } = form;
  const patchForm = (patch: Partial<AnnualDraft>) =>
    setOverrides((prev) => ({ ...prev, ...patch }));

  const setTargetYear = (v: number) => patchForm({ targetYear: v });
  const setPrimaryFocus = (v: AnnualFocus) => patchForm({ primaryFocus: v });
  const setClientName = (v: string) => patchForm({ clientName: v });
  const setGender = (v: "male" | "female" | "other") => patchForm({ gender: v });
  const setBirthDay = (v: number) => patchForm({ birthDay: v });
  const setBirthMonth = (v: number) => patchForm({ birthMonth: v });
  const setBirthYear = (v: number) => patchForm({ birthYear: v });
  const setBirthHour = (v: number) => patchForm({ birthHour: v });
  const setBirthMinute = (v: number) => patchForm({ birthMinute: v });
  const setBirthPeriod = (v: "AM" | "PM") => patchForm({ birthPeriod: v });
  const setSelectedPlace = (v: SelectedPlace | null) => patchForm({ selectedPlace: v });

  const [loading, setLoading] = React.useState<boolean>(false);
  const [report, setReport] = React.useState<AnnualHoroscopeResponse | null>(null);
  const [activeTab, setActiveTab] = React.useState<TabKey>("year");
  const [starIdx, setStarIdx] = React.useState<number>(0);
  const [copiedSeal, setCopiedSeal] = React.useState<boolean>(false);
  const [now] = React.useState(() => new Date());

  const tabsAnchorRef = React.useRef<HTMLDivElement>(null);

  // Restore any draft preserved across /login or /account/wallet asynchronously
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    let alive = true;
    void Promise.resolve().then(() => {
      if (!alive) return;
      try {
        const raw = window.sessionStorage.getItem(DRAFT_KEY);
        if (!raw) return;
        window.sessionStorage.removeItem(DRAFT_KEY);
        const d = JSON.parse(raw) as Partial<AnnualDraft>;
        const next: Partial<AnnualDraft> = {};
        if (d.clientName) next.clientName = d.clientName;
        if (d.gender) next.gender = d.gender;
        if (typeof d.birthDay === "number") next.birthDay = d.birthDay;
        if (typeof d.birthMonth === "number") next.birthMonth = d.birthMonth;
        if (typeof d.birthYear === "number") next.birthYear = d.birthYear;
        if (typeof d.birthHour === "number") next.birthHour = d.birthHour;
        if (typeof d.birthMinute === "number") next.birthMinute = d.birthMinute;
        if (d.birthPeriod) next.birthPeriod = d.birthPeriod;
        if (d.selectedPlace) next.selectedPlace = d.selectedPlace;
        if (typeof d.targetYear === "number" && years.includes(d.targetYear)) {
          next.targetYear = d.targetYear;
        }
        if (d.primaryFocus && FOCUS_KEYS.includes(d.primaryFocus)) {
          next.primaryFocus = d.primaryFocus;
        }
        setOverrides((prev) => ({ ...prev, ...next }));
      } catch {
        // Ignore malformed sessionStorage draft
      }
    });
    return () => {
      alive = false;
    };
  }, [years]);

  const saveDraftAndGo = (route: string) => {
    if (typeof window !== "undefined") {
      const draft: AnnualDraft = {
        clientName,
        gender,
        birthDay,
        birthMonth,
        birthYear,
        birthHour,
        birthMinute,
        birthPeriod,
        selectedPlace,
        targetYear,
        primaryFocus,
      };
      try {
        window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      } catch {
        // Ignore storage errors
      }
    }
    router.push(route);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isPaused) {
      toast.info(lang === "bn" ? "বর্ষফল এখন সাময়িক বন্ধ আছে।" : "This reading is temporarily paused.");
      return;
    }

    if (!isSignedIn) {
      toast.error(t.needSignIn);
      saveDraftAndGo("/login?next=/annual-horoscope");
      return;
    }

    if (coins != null && coins > 0 && walletBalance < coins) {
      toast.error(t.needCoins(n(coins)));
      saveDraftAndGo("/account/wallet?next=/annual-horoscope");
      return;
    }

    if (!clientName.trim()) {
      toast.error(
        lang === "bn"
          ? "অনুগ্রহ করে আপনার নাম লিখুন।"
          : lang === "hi"
            ? "कृपया अपना नाम दर्ज करें।"
            : "Please enter your name.",
      );
      return;
    }

    if (!selectedPlace) {
      toast.error(
        lang === "bn"
          ? "অনুগ্রহ করে জন্মস্থান নির্বাচন করুন।"
          : lang === "hi"
            ? "कृपया जन्म स्थान चुनें।"
            : "Please select your birthplace.",
      );
      return;
    }

    const safeDay = Number.isNaN(birthDay) ? 15 : Math.min(31, Math.max(1, birthDay));
    const safeMonth = Number.isNaN(birthMonth) ? 8 : Math.min(12, Math.max(1, birthMonth));
    const safeYear = Number.isNaN(birthYear) ? 1995 : Math.min(2026, Math.max(1920, birthYear));
    const safeHour = Number.isNaN(birthHour) ? 10 : Math.min(12, Math.max(1, birthHour));
    const safeMinute = Number.isNaN(birthMinute) ? 30 : Math.min(59, Math.max(0, birthMinute));
    const pad = (v: number) => String(v).padStart(2, "0");
    let h24 = safeHour;
    if (birthPeriod === "PM" && h24 < 12) h24 += 12;
    if (birthPeriod === "AM" && h24 === 12) h24 = 0;

    const payload: AnnualHoroscopeRequest = {
      client_name: clientName.trim(),
      date_of_birth: `${safeYear}-${pad(safeMonth)}-${pad(safeDay)}`,
      time_of_birth: `${pad(h24)}:${pad(safeMinute)}`,
      city_name: selectedPlace.displayName || selectedPlace.place,
      latitude: selectedPlace.latitude,
      longitude: selectedPlace.longitude,
      timezone: selectedPlace.timezoneOffset ?? 5.5,
      timezone_name: selectedPlace.timezoneName ?? null,
      target_year: targetYear,
      language: lang,
      primary_focus: primaryFocus,
    };

    setLoading(true);
    try {
      const res = await astrologyApi.annualHoroscope(payload);
      setReport(res);
      setActiveTab("year");
      setStarIdx(0);
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast.success(
        lang === "bn"
          ? `${n(targetYear)} বর্ষফল সনদ সফলভাবে প্রস্তুত হয়েছে!`
          : `${targetYear} Varshphal Dossier generated successfully!`,
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : lang === "bn"
            ? "বর্ষফল গণনা ব্যর্থ হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।"
            : "Failed to generate Varshphal. Please try again.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleRedirectPdf = () => {
    saveReportPrefill({
      targetSlug: "lal-kitab-report",
      person: {
        name: clientName.trim() || report?.personal_details.name || "",
        gender,
        day: birthDay,
        month: birthMonth,
        year: birthYear,
        timeKnown: true,
        hour12: birthHour,
        minute: birthMinute,
        period: birthPeriod,
        place: inferPlaceWithTimezone(selectedPlace),
      },
      reportLanguage: lang,
    });
    router.push("/shop/reports/lal-kitab-report?prefill=1");
  };

  const handleCopySealLink = () => {
    if (typeof window === "undefined" || !report?.report_id) return;
    const url = `${window.location.origin}/verify/annual-report/${report.report_id}`;
    void navigator.clipboard.writeText(url);
    setCopiedSeal(true);
    toast.success(t.copied);
    setTimeout(() => setCopiedSeal(false), 2200);
  };

  const todayPlanet = dayLord(now);
  const year = report ? yearOf(report) : null;
  const heroStars = report ? heroStarsOf(year, now, lang, t) : [];
  const activeStar = heroStars[starIdx] ?? heroStars[0];
  const cornerStar =
    heroStars.length > 1 && heroStars[0].id !== heroStars[1].id
      ? heroStars[starIdx === 0 ? 1 : 0]
      : null;

  const yearLagna = report ? yearLagnaSign(report.varshphal_planets) : null;
  const resultSigns = report
    ? [
        {
          label: t.moonSign,
          name: report.personal_details.moon_rashi,
          idx: signIndexOf(report.personal_details.moon_rashi),
        },
        {
          label: t.lagna,
          name: report.personal_details.natal_lagna,
          idx: signIndexOf(report.personal_details.natal_lagna),
        },
        {
          label: t.yearLagna,
          name: report.personal_details.varshphal_lagna,
          idx: yearLagna ? yearLagna - 1 : signIndexOf(report.personal_details.varshphal_lagna),
        },
      ]
    : [];

  const tabs: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "year", label: t.tabOverview, icon: Sparkles },
    { key: "months", label: t.tabMonths, icon: CalendarRange },
    { key: "planets", label: t.tabPlanets, icon: Orbit },
    { key: "remedies", label: t.tabRemedies, icon: Flame },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8f3] text-[#1d1a1c] font-sans">
      <SiteHeader />

      <OrbitLoaderModal
        open={loading}
        title={t.loaderTitle}
        subtitle={t.loaderBody}
        steps={t.loaderSteps}
      />

      {!report ? (
        <>
          {/* Cosmic Pre-Report Planet Hero */}
          <PlanetHero planet={todayPlanet} hint={t.spinHint}>
            <motion.p
              initial={reduced ? undefined : { opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs sm:text-sm font-semibold text-[#f8c76b]"
            >
              {t.dayOf(t.weekdays[now.getDay()])} · {t.dayLord(planetTitle(todayPlanet, lang))}
            </motion.p>

            <motion.h1
              initial={reduced ? undefined : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="font-cinzel mt-2 text-3xl sm:text-5xl font-black tracking-tight text-white max-w-2xl leading-tight"
            >
              {t.formTitle(n(targetYear))}
            </motion.h1>

            <motion.p
              initial={reduced ? undefined : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-3 text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed"
            >
              {t.formBody}
            </motion.p>

            <div className="mt-5 flex flex-wrap gap-2">
              {t.inside.map((label, idx) => {
                const Icon = INSIDE_ICONS[idx];
                return (
                  <motion.span
                    key={label}
                    initial={reduced ? undefined : { opacity: 0, scale: 0.85, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.35 + idx * 0.08, type: "spring", stiffness: 220, damping: 18 }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#090b1c]/60 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs"
                  >
                    <Icon className="size-3.5 text-[#f8c76b]" />
                    <span>{label}</span>
                  </motion.span>
                );
              })}
            </div>
          </PlanetHero>

          {/* Form Section */}
          <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6 pb-14 pt-2 space-y-6">
            {/* Quick Cross-link to 1952 Lal Kitab */}
            <div className="flex justify-center">
              <Link
                href="/lal-kitab"
                className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white px-4 py-1.5 text-xs font-bold text-amber-900 shadow-2xs hover:bg-amber-50 transition-colors"
              >
                <BookOpen className="size-3.5 text-amber-600" />
                <span>{t.lalKitab}</span>
              </Link>
            </div>

            {/* Year & Focus Selector Card */}
            <div className="rounded-3xl border border-amber-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-900 mb-3">
                  {t.pickYear}
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {years.map((yr) => {
                    const on = targetYear === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setTargetYear(yr)}
                        className={`rounded-2xl py-3 text-base font-black transition-all cursor-pointer ${
                          on
                            ? "bg-amber-600 text-white shadow-md shadow-amber-600/25 scale-[1.01]"
                            : "bg-amber-50/60 text-stone-700 border border-amber-200 hover:border-amber-400"
                        }`}
                      >
                        {n(yr)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-900">
                  {t.pickFocus}
                </label>
                <div className="flex flex-wrap gap-2">
                  {FOCUS_KEYS.map((key) => {
                    const on = primaryFocus === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setPrimaryFocus(key)}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                          on
                            ? "bg-amber-800 text-white shadow-xs"
                            : "bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200"
                        }`}
                      >
                        {focusName(key, lang)}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-stone-500">{t.focusHint}</p>
              </div>
            </div>

            {/* Birth Details Card */}
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-amber-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-5"
            >
              <h2 className="text-base font-bold text-amber-950 flex items-center gap-2">
                <User className="size-4 text-amber-600" />
                <span>{t.birth}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {t.nameLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    {t.genderLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["male", "female", "other"] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer ${
                          gender === g
                            ? "bg-amber-600 text-white"
                            : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                        }`}
                      >
                        {g === "male" ? t.male : g === "female" ? t.female : t.other}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {t.dobLabel}
                </label>
                <KundliDateInput
                  day={Number.isNaN(birthDay) ? "" : String(birthDay)}
                  month={Number.isNaN(birthMonth) ? "" : String(birthMonth)}
                  year={Number.isNaN(birthYear) ? "" : String(birthYear)}
                  onDayChange={(v) => setBirthDay(v === "" ? Number.NaN : parseInt(v, 10))}
                  onMonthChange={(v) => setBirthMonth(v === "" ? Number.NaN : parseInt(v, 10))}
                  onYearChange={(v) => setBirthYear(v === "" ? Number.NaN : parseInt(v, 10))}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  {t.tobLabel}
                </label>
                <KundliTimeInput
                  showSeconds={false}
                  hour={Number.isNaN(birthHour) ? "" : String(birthHour)}
                  minute={Number.isNaN(birthMinute) ? "" : String(birthMinute)}
                  period={birthPeriod}
                  onHourChange={(v) => setBirthHour(v === "" ? Number.NaN : parseInt(v, 10))}
                  onMinuteChange={(v) => setBirthMinute(v === "" ? Number.NaN : parseInt(v, 10))}
                  onPeriodChange={setBirthPeriod}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-amber-600" />
                  <span>{t.placeLabel}</span>
                </label>
                <BirthPlaceField
                  value={selectedPlace}
                  onChange={setSelectedPlace}
                  birthDate={{ year: birthYear, month: birthMonth, day: birthDay }}
                  language={lang}
                />
              </div>

              {coins != null && !isPaused && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#fff9ed] border border-amber-200/80 px-4 py-3 text-xs text-stone-800">
                  <div className="flex items-center gap-2">
                    <Coins className="size-4 shrink-0 text-amber-700" />
                    <span>
                      {coins > 0 ? t.cost(n(coins)) : t.freeNow}
                      {coins > 0 && isSignedIn ? ` ${t.balance(n(walletBalance))}` : ""}
                    </span>
                  </div>
                  {coins > 0 && isSignedIn && walletBalance < coins && (
                    <button
                      type="button"
                      onClick={() => saveDraftAndGo("/account/wallet?next=/annual-horoscope")}
                      className="font-bold text-amber-800 underline hover:text-amber-950 cursor-pointer"
                    >
                      {t.rechargeCta}
                    </button>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || isPaused}
                className="w-full rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700 py-4 text-base font-black text-white shadow-lg shadow-amber-600/25 transition-all hover:opacity-95 hover:scale-[1.005] active:scale-[0.995] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                <Scroll className="size-5" />
                <span>{t.submit(n(targetYear))}</span>
              </button>
            </form>
          </main>
        </>
      ) : (
        <>
          {/* Cosmic Post-Report Result Hero */}
          <PlanetHero
            planet={activeStar.id}
            second={cornerStar?.id}
            hint={t.spinHint}
            readMoreLabel={t.readMore}
            onReadMore={() =>
              tabsAnchorRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
            }
          >
            <div className={cornerStar ? "pr-24 sm:pr-44" : ""}>
              <p className="text-sm text-white/80">{greetingOf(now, t)}</p>
              <motion.h1
                initial={reduced ? undefined : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="font-cinzel text-3xl sm:text-4xl font-black text-white mt-0.5"
              >
                {report.personal_details.name.trim().split(/\s+/)[0] || report.personal_details.name} ·{" "}
                <span className="text-[#f8c76b]">{n(report.target_year)}</span>
              </motion.h1>
            </div>

            {/* Three Orbiting Zodiac Medallions */}
            <div className="mt-6 grid grid-cols-3 gap-3 max-w-md">
              {resultSigns.map((s, idx) => {
                const medallion = s.idx != null ? ZODIAC_MEDALLIONS[s.idx] : null;
                return (
                  <motion.div
                    key={s.label}
                    initial={reduced ? undefined : { opacity: 0, scale: 0.72, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.2 + idx * 0.1, type: "spring", stiffness: 200, damping: 18 }}
                    className="flex flex-col items-center text-center"
                  >
                    {medallion && (
                      <SignOrbitMedallion size={66} turnSeconds={13 + idx * 4}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={medallion.icon}
                          alt={s.name}
                          className="h-11 w-11 rounded-full object-contain"
                        />
                      </SignOrbitMedallion>
                    )}
                    <span className="mt-1.5 text-[11px] text-white/75">{s.label}</span>
                    <span className="text-xs sm:text-sm font-bold text-white">{s.name}</span>
                  </motion.div>
                );
              })}
            </div>

            {/* Switcher Between Current Ruling Planet & Year Lord */}
            <div className="mt-6">
              {heroStars.length > 1 && cornerStar ? (
                <div
                  role="radiogroup"
                  className="inline-flex rounded-full border border-white/15 bg-[#090b1c]/65 p-1 mb-3"
                >
                  {heroStars.map((s, idx) => {
                    const active = idx === starIdx;
                    return (
                      <button
                        key={s.eyebrow}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setStarIdx(idx)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#f8c76b] text-[#05060f]"
                            : "text-white/85 hover:text-white"
                        }`}
                      >
                        {s.eyebrow}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs font-semibold text-white/75 mb-1">
                  {heroStars.length > 1 ? `${heroStars[0].eyebrow} · ${heroStars[1].eyebrow}` : activeStar.eyebrow}
                </p>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStar.eyebrow}
                  initial={reduced ? undefined : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <h2
                    className="font-cinzel text-3xl sm:text-5xl font-black text-white"
                    style={{ textShadow: `0 0 24px ${PLANET_ART[activeStar.id].tint}` }}
                  >
                    {planetTitle(activeStar.id, lang)}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm font-semibold text-[#f8c76b]">{activeStar.line}</p>
                  {activeStar.meaning && (
                    <p className="mt-2 text-xs sm:text-sm text-white/80 max-w-xl leading-relaxed">
                      {activeStar.meaning}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </PlanetHero>

          {/* Sticky Interactive 4-Tab Bar + Action Controls */}
          <div
            ref={tabsAnchorRef}
            className="sticky top-0 z-30 border-b border-amber-200/80 bg-[#fff8f3]/92 backdrop-blur-md print:hidden"
          >
            <div className="mx-auto max-w-4xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const on = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        on ? "text-white" : "text-stone-700 hover:bg-amber-100/70"
                      }`}
                    >
                      {on && (
                        <motion.span
                          layoutId="annual-active-tab"
                          className="absolute inset-0 rounded-full bg-amber-600 shadow-xs"
                          transition={{ type: "spring", stiffness: 320, damping: 28 }}
                        />
                      )}
                      <Icon className="relative z-10 size-3.5 sm:size-4" />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRedirectPdf}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-amber-700 cursor-pointer"
                >
                  <Sparkles className="size-3.5" />
                  <span>{t.pdfCta}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  title={t.printCta}
                  className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white p-2 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  <Printer className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setReport(null)}
                  title={t.again}
                  className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white p-2 text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Tabbed Forecast Content */}
          <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6 py-7 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={reduced ? undefined : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                {activeTab === "year" && (
                  <AnnualOverviewSection data={report} year={year} focus={primaryFocus} lang={lang} />
                )}
                {activeTab === "months" && (
                  <AnnualMonthsSection data={report} year={year} now={now} lang={lang} />
                )}
                {activeTab === "planets" && (
                  <AnnualPlanetsSection data={report} year={year} lang={lang} />
                )}
                {activeTab === "remedies" && (
                  <AnnualRemediesSection data={report} lang={lang} />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Lal Kitab Full PDF Book CTA */}
            <CalculatorReportCta
              slug="lal-kitab-report"
              lang={lang}
              highlight={{
                en: "Get the complete 1952 Lal Kitab PDF with Tewa, Rin (karmic debts), sleeping planets & authentic year-by-year Varshphal.",
                bn: "১৯৫২ লাল কিতাব টেবা, ঋণ, সুপ্ত গ্রহ এবং আসল বার্ষিক বর্ষফল ছকসহ সম্পূর্ণ PDF রিপোর্ট পান।",
                hi: "1952 लाल किताब टेवा, ऋण, सोए ग्रह और प्रामाणिक वार्षिक वर्षफल सहित सम्पूर्ण PDF रिपोर्ट पाएँ।",
              }}
              buildPrefill={() => ({
                person: {
                  name: clientName.trim() || report.personal_details.name || "",
                  gender,
                  day: birthDay,
                  month: birthMonth,
                  year: birthYear,
                  timeKnown: true,
                  hour12: birthHour,
                  minute: birthMinute,
                  period: birthPeriod,
                  place: inferPlaceWithTimezone(selectedPlace),
                },
              })}
            />

            {/* Deeper Exploration Links */}
            <AnnualGoDeeperCard lang={lang} onOpenPdf={handleRedirectPdf} />

            {/* Cryptographic Digital Seal */}
            {report.digital_seal && (
              <DivinLinkQrCard
                verificationUrl={`/verify/annual-report/${report.report_id}`}
                badgeSizeClassName="size-20 sm:size-24"
                title={report.digital_seal.seal_title}
                badgeText={t.sealTitle}
                description={report.digital_seal.seal_motto}
                metaText={`ID: ${report.digital_seal.report_id} · ${report.digital_seal.authenticity_hash.slice(0, 18)}...`}
                action={
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopySealLink}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 hover:text-amber-950 cursor-pointer"
                    >
                      {copiedSeal ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                      <span>{copiedSeal ? t.copied : t.copyLink}</span>
                    </button>
                    <Link
                      href={`/verify/annual-report/${report.report_id}`}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 hover:text-amber-950"
                    >
                      <span>{t.verify}</span>
                      <ExternalLink className="size-3" />
                    </Link>
                  </div>
                }
              />
            )}

            {/* Calculation Basis & Credit */}
            <div className="flex items-start gap-2.5 px-1 text-xs text-stone-500">
              <Info className="size-4 shrink-0 mt-0.5" />
              <p>
                {t.basis} {t.credit(PLANET_CREDIT)}
                {report.coins_spent > 0 ? ` · ${t.coinsUsed(n(report.coins_spent))}` : ""}
              </p>
            </div>

            {/* Reset CTA */}
            <div className="flex justify-center pt-2 print:hidden">
              <button
                type="button"
                onClick={() => {
                  setReport(null);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-white px-6 py-3 text-sm font-bold text-amber-900 shadow-xs hover:bg-amber-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="size-4" />
                <span>{t.again}</span>
              </button>
            </div>
          </main>
        </>
      )}

      <SiteFooter />
    </div>
  );
}
