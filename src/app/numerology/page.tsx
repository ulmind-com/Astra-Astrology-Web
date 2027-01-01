"use client";

import * as React from "react";
import Link from "next/link";
import { PlanetText } from "@/components/astro/planet-text";
import { KundliDateInput } from "@/components/astrology/birth-datetime-inputs";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Hash,
  Compass,
  Layers,
  Award,
  BookOpen,
  Phone,
  UserCheck,
  Flame,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  Languages,
  Clock,
  RotateCcw,
  Info,
  ChevronDown,
  ChevronUp,
  Wand2,
  Building2,
  Car,
  Landmark,
  Trophy,
  Volume2,
  HeartPulse,
  Activity,
  ShieldCheck,
  Home,
  Users,
  Bot,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui";
import { numerologyApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { useProfile } from "@/hooks/use-profile";
import { useFeaturePricing } from "@/hooks/use-feature-pricing";
import {
  FeatureCoinBadge,
  FeatureDisabledAlert,
  FeatureCoinModal,
} from "@/components/astrology/feature-pricing-banner";
import { CalculatorReportCta } from "@/components/reports/calculator-report-cta";
import { PreviewLockGate } from "@/components/astrology/preview-lock-gate";
import { consumePreviewDraft, savePreviewDraft } from "@/lib/preview-unlock-draft";
import { Download } from "lucide-react";
import { NameCorrectionSection } from "@/components/numerology/name-correction";
import { MobileComparisonSection } from "@/components/numerology/mobile-comparison";
import { MobileCorrectionSection } from "@/components/numerology/mobile-correction";
import { BusinessNumerologySection } from "@/components/numerology/business-numerology";
import { VehicleBankAuditSection } from "@/components/numerology/vehicle-bank-audit";
import {
  CoupleNumerologySection,
  NumerologyDashaDeepPanel,
  NumerologyDobBhagyankPanel,
  NumerologyMobileAdvancedPanel,
  NumerologyNameAdvancedPanel,
} from "@/components/numerology/numerology-advanced-sections";
import { NUMEROLOGY_I18N } from "@/lib/numerology-translations";
import { cn } from "@/lib/utils";
import type { NumerologyCalculateResponse } from "@/types/numerology";
import type { AstrologyLanguage } from "@/types";
import { pick } from "@/lib/pick-language";

/** The backend sends rule titles in English and Bangla only. */
const SUTRA_TITLE_HI: Record<string, string> = {
  "The Cut/Scar Mark Sutra": "चोट और निशान का सूत्र",
  "The Clairvoyance / 6th Sense Sutra": "छठी इंद्रिय और पूर्वाभास का सूत्र",
  "The Afflicted Mercury Spelling Alert": "कमज़ोर बुध और नाम की स्पेलिंग की सावधानी",
  "The Multiple Nicknames Energy Dissipation Curse": "कई उपनाम और करियर में देरी का सूत्र",
  "The Gastro-Neurological Stress Axis": "पाचन और तनाव का सूत्र",
  "The Postural Immobility Trap": "बैठने की मुद्रा और रीढ़ का सूत्र",
  "The Artificial Venus Inflation Trap": "कमज़ोर शुक्र और नाम में बढ़ाए गए स्वर का सूत्र",
  "The Ergonomic Strain Axis": "कंधे और पीठ की थकान का सूत्र",
  "Birth Date 11 Parental Karma": "11 तारीख का जन्म और पिता से जुड़ा सूत्र",
  "Birth Date 22 Parental Karma": "22 तारीख का जन्म और माता से जुड़ा सूत्र",
  "Vowel-Initial Two-Consonant Blockage": "स्वर से शुरू नाम और करियर में बदलाव का सूत्र",
  "The Unsolicited Wisdom Curse": "बिना माँगी सलाह का सूत्र",
  "Vowel-Initial Sudden Rise Law": "स्वर से शुरू नाम और अचानक उन्नति का सूत्र",
  "The Family Burden Axis": "परिवार की ज़िम्मेदारी का सूत्र",
};

function calculateMulankBhagyank(dob: string): { mulank: number; bhagyank: number } {
  if (!dob) return { mulank: 1, bhagyank: 1 };
  const parts = dob.split("-");
  if (parts.length !== 3) return { mulank: 1, bhagyank: 1 };
  const day = parseInt(parts[2], 10) || 1;
  const month = parseInt(parts[1], 10) || 1;
  const year = parseInt(parts[0], 10) || 2000;

  const reduceToSingleDigit = (n: number): number => {
    while (n > 9) {
      n = String(n)
        .split("")
        .reduce((sum, d) => sum + parseInt(d, 10), 0);
    }
    return n || 1;
  };

  const mulank = reduceToSingleDigit(day);
  const sumDigits = (n: number) =>
    String(n)
      .split("")
      .reduce((acc, d) => acc + parseInt(d, 10), 0);
  const total = sumDigits(day) + sumDigits(month) + sumDigits(year);
  const bhagyank = reduceToSingleDigit(total);

  return { mulank, bhagyank };
}

export default function NumerologyPage() {
  const { user, isSignedIn } = useAuth();
  const { data: profile } = useProfile({ enabled: isSignedIn });
  const { getFeature, walletBalance, refresh: refreshWallet } = useFeaturePricing();
  const numerologyFeature = getFeature("numerology");
  const numerologyPdfFeature = getFeature("numerology_pdf");
  const [lastPayload, setLastPayload] = React.useState<any>(null);
  const [unlocking, setUnlocking] = React.useState(false);
  const [downloadingPdf, setDownloadingPdf] = React.useState(false);
  const autoResumeRan = React.useRef(false);
  const [coinModalOpen, setCoinModalOpen] = React.useState(false);
  const [coinModalReason, setCoinModalReason] = React.useState<"unauthorized" | "insufficient_coins" | "disabled">("insufficient_coins");

  const router = useRouter();
  const { language, setLanguage } = useLanguage();
  const t = NUMEROLOGY_I18N[language] || NUMEROLOGY_I18N.en;
  const [fullName, setFullName] = React.useState("Samiran Sasmal");
  const [birthDate, setBirthDate] = React.useState("1995-10-25");
  const [gender, setGender] = React.useState<"male" | "female" | "other">("male");
  const [mobileNumber, setMobileNumber] = React.useState("9876543210");
  const [predictionYear, setPredictionYear] = React.useState<number>(new Date().getFullYear());
  const [callingNamesCount, setCallingNamesCount] = React.useState<number>(1);
  const [callingNamesInput, setCallingNamesInput] = React.useState<string>("");

  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<NumerologyCalculateResponse | null>(null);
  const [activeTab, setActiveTab] = React.useState<
    | "loshu"
    | "dasha"
    | "name"
    | "name_correct"
    | "mobile"
    | "mobile_correct"
    | "mobile_compare"
    | "business"
    | "vehicle_bank"
    | "remedies"
    | "profile"
    | "couple"
  >("loshu");
  const hasAutoFilled = React.useRef(false);

  const derivedNumbers = React.useMemo(() => {
    if (data?.mulank?.number && data?.bhagyank?.number) {
      return { mulank: data.mulank.number, bhagyank: data.bhagyank.number };
    }
    return calculateMulankBhagyank(birthDate);
  }, [data, birthDate]);

  // Auto-populate from user profile if signed in
  React.useEffect(() => {
    if (profile && !hasAutoFilled.current) {
      if (profile.full_name) setFullName(profile.full_name);
      if (profile.birth?.date_of_birth) setBirthDate(profile.birth.date_of_birth);
      if (profile.gender === "male" || profile.gender === "female") setGender(profile.gender);
      hasAutoFilled.current = true;
    }
  }, [profile]);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !birthDate) {
      toast.error(language === "bn" ? "অনুগ্রহ করে পূর্ণ নাম ও জন্মতারিখ প্রদান করুন" : language === "hi" ? "कृपया पूरा नाम और जन्म तिथि भरें" : "Please provide full name and birth date");
      return;
    }

    if (numerologyFeature && !numerologyFeature.enabled) {
      toast.error(
        language === "bn"
          ? "নিউমারোলজি ফিচারটি বর্তমানে অ্যাডমিন দ্বারা বন্ধ রয়েছে।"
          : language === "hi" ? "अंकशास्त्र सुविधा अभी उपलब्ध नहीं है।" : "Numerology feature is temporarily unavailable.",
      );
      return;
    }

    const parsedCallingNames = callingNamesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);

    const reqPayload = {
      full_name: fullName.trim(),
      birth_date: birthDate,
      gender,
      mobile_number: mobileNumber.trim() ? mobileNumber.trim() : undefined,
      prediction_year: predictionYear || undefined,
      calling_names_count: Math.max(callingNamesCount, parsedCallingNames.length ? 1 + parsedCallingNames.length : 1),
      calling_names: parsedCallingNames.length ? parsedCallingNames : undefined,
      language,
      preview_mode: true,
    };

    setLoading(true);
    try {
      const res = await numerologyApi.calculate(reqPayload);
      if (res) {
        setData(res);
        setLastPayload(reqPayload);
        if (res.coins_spent && res.coins_spent > 0) {
          refreshWallet();
          toast.success(
            language === "bn"
              ? `${res.coins_spent} কয়েন ব্যালেন্স থেকে কাটা হয়েছে`
              : language === "hi" ? `वॉलेट से ${res.coins_spent} कॉइन काटे गए` : `${res.coins_spent} coins deducted from wallet`,
          );
        }
        toast.success(
          language === "bn"
            ? "বৈদিক ও চ্যালডিয়ান নিউমারোলজি গণনা সফলভাবে সম্পন্ন হয়েছে!"
            : language === "hi" ? "अंकशास्त्र की गणना पूरी हो गई!" : "Vedic Numerology calculated successfully!",
        );
      }
    } catch (err: any) {
      if (err?.code === "guest_preview_limit_reached" || err?.status === 429) {
        toast.error(err?.message || "Hourly free preview limit reached. Please sign in.");
        setCoinModalReason("unauthorized");
        setCoinModalOpen(true);
      } else if (err?.code === "insufficient_coins") {
        setCoinModalReason("insufficient_coins");
        setCoinModalOpen(true);
      } else if (err?.code === "authentication_required" || err?.status === 401) {
        setCoinModalReason("unauthorized");
        setCoinModalOpen(true);
      } else {
        toast.error(err?.message || "Failed to calculate Numerology.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUnlockNumerology = React.useCallback(
    async (explicitPayload?: any) => {
      const target = explicitPayload || lastPayload;
      if (!target) return;
      if (!isSignedIn) {
        savePreviewDraft("numerology", target, "unlock");
        router.push(`/login?next=${encodeURIComponent("/numerology?auto_unlock=1")}`);
        return;
      }
      const needed = data?.unlock_coins ?? numerologyFeature?.coins ?? 20;
      if (needed > 0 && walletBalance < needed) {
        savePreviewDraft("numerology", target, "unlock");
        router.push(`/account/wallet?next=${encodeURIComponent("/numerology?auto_unlock=1")}`);
        return;
      }
      setUnlocking(true);
      try {
        const res = await numerologyApi.unlock({ ...target, language, preview_mode: false });
        setData(res);
        setLastPayload(target);
        if (res.coins_spent && res.coins_spent > 0) {
          refreshWallet();
          toast.success(
            language === "bn" ? `${res.coins_spent} কয়েন ব্যালেন্স থেকে কাটা হয়েছে` : language === "hi" ? `${res.coins_spent} कॉइन काटे गए` : `${res.coins_spent} coins deducted`,
          );
        } else {
          toast.success(language === "bn" ? "সম্পূর্ণ নিউমারোলজি আনলক হয়েছে!" : language === "hi" ? "पूरा अंकशास्त्र अनलॉक हो गया!" : "Full Numerology unlocked!");
        }
      } catch (err: any) {
        if (err?.code === "insufficient_coins") {
          savePreviewDraft("numerology", target, "unlock");
          router.push(`/account/wallet?next=${encodeURIComponent("/numerology?auto_unlock=1")}`);
        } else if (err?.code === "authentication_required" || err?.status === 401) {
          savePreviewDraft("numerology", target, "unlock");
          router.push(`/login?next=${encodeURIComponent("/numerology?auto_unlock=1")}`);
        } else {
          toast.error(err?.message || "Failed to unlock Numerology.");
        }
      } finally {
        setUnlocking(false);
      }
    },
    [data?.unlock_coins, isSignedIn, language, lastPayload, numerologyFeature?.coins, refreshWallet, router, walletBalance],
  );

  const runDirectNumerologyPdf = React.useCallback(
    async (explicitPayload?: any) => {
      const target = explicitPayload || lastPayload;
      if (!target) return;
      if (numerologyPdfFeature && !numerologyPdfFeature.enabled) {
        toast.error("Numerology PDF is currently unavailable.");
        return;
      }
      const pdfCoins = numerologyPdfFeature?.coins ?? data?.pdf_coins ?? 50;
      if (!isSignedIn) {
        savePreviewDraft("numerology", target, "pdf");
        router.push(`/login?next=${encodeURIComponent("/numerology?auto_pdf=1")}`);
        return;
      }
      if (pdfCoins > 0 && walletBalance < pdfCoins) {
        savePreviewDraft("numerology", target, "pdf");
        router.push(`/account/wallet?next=${encodeURIComponent("/numerology?auto_pdf=1")}`);
        return;
      }
      setDownloadingPdf(true);
      try {
        const blob = await numerologyApi.downloadPdf({ ...target, language, preview_mode: false });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `DivinLink_Numerology_${target?.full_name || "Report"}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        if (pdfCoins > 0) refreshWallet();
        toast.success(language === "bn" ? "নিউমারোলজি PDF ডাউনলোড হয়েছে!" : language === "hi" ? "अंकशास्त्र PDF डाउनलोड हो गई!" : "Numerology PDF downloaded!");
      } catch (err: any) {
        if (err?.code === "insufficient_coins") {
          savePreviewDraft("numerology", target, "pdf");
          router.push(`/account/wallet?next=${encodeURIComponent("/numerology?auto_pdf=1")}`);
        } else if (err?.code === "authentication_required" || err?.status === 401) {
          savePreviewDraft("numerology", target, "pdf");
          router.push(`/login?next=${encodeURIComponent("/numerology?auto_pdf=1")}`);
        } else {
          toast.error(err?.message || "Failed to generate Numerology PDF.");
        }
      } finally {
        setDownloadingPdf(false);
      }
    },
    [data?.pdf_coins, isSignedIn, language, lastPayload, numerologyPdfFeature, refreshWallet, router, walletBalance],
  );

  React.useEffect(() => {
    if (autoResumeRan.current || !isSignedIn || typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const wantsUnlock = sp.get("auto_unlock") === "1";
    const wantsPdf = sp.get("auto_pdf") === "1";
    if (!wantsUnlock && !wantsPdf) return;
    const draft = consumePreviewDraft<any>("numerology");
    if (!draft?.payload) return;
    autoResumeRan.current = true;
    const p = draft.payload;
    setLastPayload(p);
    if (wantsPdf || draft.action === "pdf") {
      void (async () => {
        try {
          const prev = await numerologyApi.calculate({ ...p, preview_mode: true });
          setData(prev);
        } catch {
          // ignore
        }
        await runDirectNumerologyPdf(p);
      })();
    } else {
      void handleUnlockNumerology(p);
    }
  }, [handleUnlockNumerology, isSignedIn, runDirectNumerologyPdf]);

  const handleAskAiAboutNumerology = React.useCallback(() => {
    if (!data) return;
    const parts = birthDate.split("-");
    const py = parseInt(parts[0] || "1995", 10) || 1995;
    const pm = parseInt(parts[1] || "1", 10) || 1;
    const pd = parseInt(parts[2] || "1", 10) || 1;
    const birthDetails = {
      name: data.name || fullName.trim() || "Seeker",
      gender,
      day: pd,
      month: pm,
      year: py,
      hour: 12,
      minute: 0,
      place: "Kolkata, India",
      lat: 22.5726,
      lon: 88.3639,
      timezone: 5.5,
    };
    const kundliContext = {
      source_tool: "numerology_calculator",
      numerology: {
        mulank: data.mulank.number,
        bhagyank: data.bhagyank.number,
        kua_number: data.kua_number,
        personal_year: data.year_prediction_number,
        personal_year_summary: data.year_prediction_summary,
        name_compound: data.name_analysis.compound_number,
        name_single: data.name_analysis.single_number,
        mobile_compound: data.mobile_analysis?.compound_number ?? null,
        mobile_single: data.mobile_analysis?.single_digit ?? null,
        active_dasha: data.dasha_timeline,
        active_dasha_insight: data.active_dasha_insight ?? null,
        vedic_yogas: (data.vedic_numerology?.yogas || []).filter((y) => y.is_active).map((y) => y.name_en),
      },
    };
    const label = `${birthDetails.name} • M:${data.mulank.number} / D:${data.bhagyank.number}`;
    try {
      sessionStorage.setItem(
        "astra_kundli_ai_context",
        JSON.stringify({ birthDetails, kundliContext, label }),
      );
      router.push(`/ai-astrologer?source=kundli&k=${Date.now()}`);
    } catch {
      toast.error(language === "bn" ? "AI চ্যাট খুলতে সমস্যা হয়েছে" : language === "hi" ? "AI ज्योतिषी नहीं खुल सका" : "Failed to open AI Astrologer");
    }
  }, [data, birthDate, fullName, gender, language, router]);

  return (
    <div className="min-h-screen bg-[#fbf6f3]/70 text-stone-900 flex flex-col font-sans pb-24 selection:bg-amber-100 selection:text-amber-900">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-3 sm:px-6 py-4 flex-1 w-full space-y-6">
        {/* =========================================================================
            1. BREADCRUMB & LANGUAGE SWITCHER
        ========================================================================= */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500 pt-0.5 pb-1">
          <div className="flex items-center gap-1.5 uppercase tracking-wider font-semibold">
            <Link href="/" className="hover:text-amber-700 transition-colors">
              {language === "bn" ? "হোম" : language === "hi" ? "होम" : "Home"}
            </Link>
            <span className="text-stone-300">&gt;</span>
            <span className="text-stone-900 font-bold">{t.title}</span>
          </div>

          {/* Language Switcher Bar */}
          <div className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white p-0.5 text-xs font-semibold shadow-2xs">
            {(
              [
                { code: "bn", label: "বাংলা" },
                { code: "hi", label: "हिन्दी" },
                { code: "en", label: "English" },
              ] as const
            ).map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code as AstrologyLanguage)}
                className={`min-h-7 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-bold transition-all cursor-pointer ${
                  language === l.code
                    ? "bg-[#f39419] text-stone-950 shadow-2xs font-extrabold"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-50"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* =========================================================================
            2. HERO SECTION: Sleek with rotating faint gold zodiac circle in background
        ========================================================================= */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-200/60 bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 px-4 sm:px-6 py-4 shadow-2xs">
          {/* Faint rotating zodiac wheel in background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/zodiac-wheel-gold.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 size-[260px] sm:size-[340px] select-none opacity-[0.14] mix-blend-multiply animate-spin [animation-duration:120s] motion-reduce:animate-none"
          />

          <div className="relative z-10 max-w-2xl space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-2xs font-bold text-amber-900">
              <Sparkles className="size-3 text-amber-600" />
              <span>{t.badge}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight leading-tight">
              {t.title}
            </h1>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {t.subtitle}
            </p>

            <div className="pt-1 flex items-center gap-3">
              <FeatureCoinBadge
                feature={numerologyFeature}
                coins={numerologyFeature?.coins ?? 20}
                language={language}
              />
            </div>
          </div>
        </div>

        {/* =========================================================================
            TOP SUITE NAVIGATION BAR
        ========================================================================= */}
        <div className="flex p-1.5 bg-surface rounded-2xl border border-border/80 shadow-xs overflow-x-auto gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("loshu")}
            className={cn(
              "flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer",
              ["loshu", "dasha", "name", "mobile", "remedies", "profile"].includes(activeTab)
                ? "bg-brand-500 text-ink-950 shadow-xs font-black"
                : "text-muted-foreground hover:text-foreground hover:bg-surface-muted",
            )}
          >
            <Layers className="size-4" />
            {t.suiteCore}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("name_correct")}
            className={cn(
              "flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer",
              activeTab === "name_correct"
                ? "bg-brand-500 text-ink-950 shadow-xs font-black"
                : "text-muted-foreground hover:text-foreground hover:bg-surface-muted",
            )}
          >
            <Wand2 className="size-4 text-amber-600 dark:text-amber-400" />
            {t.suiteNameCorrect}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("mobile_compare")}
            className={cn(
              "flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer",
              activeTab === "mobile_compare"
                ? "bg-brand-500 text-ink-950 shadow-xs font-black"
                : "text-muted-foreground hover:text-foreground hover:bg-surface-muted",
            )}
          >
            <Trophy className="size-4 text-emerald-600 dark:text-emerald-400" />
            {t.suiteMobileCompare}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("vehicle_bank")}
            className={cn(
              "flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer",
              activeTab === "vehicle_bank"
                ? "bg-brand-500 text-ink-950 shadow-xs font-black"
                : "text-muted-foreground hover:text-foreground hover:bg-surface-muted",
            )}
          >
            <Car className="size-4 text-sky-600 dark:text-sky-400" />
            {t.suiteVehicleBank}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("business")}
            className={cn(
              "flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer",
              activeTab === "business"
                ? "bg-brand-500 text-ink-950 shadow-xs font-black"
                : "text-muted-foreground hover:text-foreground hover:bg-surface-muted",
            )}
          >
            <Building2 className="size-4 text-indigo-600 dark:text-indigo-400" />
            {t.suiteBusiness}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("couple")}
            className={cn(
              "flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer",
              activeTab === "couple"
                ? "bg-brand-500 text-ink-950 shadow-xs font-black"
                : "text-muted-foreground hover:text-foreground hover:bg-surface-muted",
            )}
          >
            <Users className="size-4 text-rose-500" />
            {language === "bn" ? "দাম্পত্য মিলন (Couple)" : language === "hi" ? "दांपत्य मिलान (Couple)" : "Couple Match"}
          </button>
        </div>

        {/* If data is present, show the Top 4 Quick Stat Cards */}
        {data && (
          <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
            <div className="rounded-2xl border border-border/80 bg-surface p-4 sm:p-5 shadow-xs relative overflow-hidden">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.driverMulank}
              </div>
              <div className="text-3xl sm:text-4xl font-serif font-black text-brand-600 mt-1.5">
                {data.mulank.number}
              </div>
              <div className="text-xs font-medium text-foreground mt-1"><PlanetText>{data.mulank.planet}</PlanetText></div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-surface p-4 sm:p-5 shadow-xs relative overflow-hidden">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.destinyBhagyank}
              </div>
              <div className="text-3xl sm:text-4xl font-serif font-black text-amber-500 mt-1.5">
                {data.bhagyank.number}
              </div>
              <div className="text-xs font-medium text-foreground mt-1"><PlanetText>{data.bhagyank.planet}</PlanetText></div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-surface p-4 sm:p-5 shadow-xs relative overflow-hidden">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.kuaNumber}
              </div>
              <div className="text-3xl sm:text-4xl font-serif font-black text-sky-500 mt-1.5">
                {data.kua_number}
              </div>
              <div className="text-xs font-medium text-foreground mt-1">
                {t.personalVibration}
              </div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-surface p-4 sm:p-5 shadow-xs relative overflow-hidden">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.personalYear} ({predictionYear})
              </div>
              <div className="text-3xl sm:text-4xl font-serif font-black text-emerald-500 mt-1.5">
                {data.year_prediction_number}
              </div>
              <div className="text-xs font-medium text-foreground mt-1 line-clamp-2">
                {data.year_prediction_summary}
              </div>
            </div>
          </div>
          {data.year_prediction_summary && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed">
              <strong className="font-bold">
                {language === "bn" ? `${predictionYear} ব্যক্তিগত বর্ষ ফল: ` : language === "hi" ? `${predictionYear} व्यक्तिगत वर्ष फल: ` : `${predictionYear} Personal Year Outlook: `}
              </strong>
              {data.year_prediction_summary}
            </div>
          )}
          </div>
        )}

        {/* =========================================================================
            TOOL SUITE SCREENS
        ========================================================================= */}
        {activeTab === "name_correct" ? (
          <div className="space-y-6">
            <NameCorrectionSection
              key={`${fullName}|${birthDate}`}
              initialName={fullName}
              mulank={derivedNumbers.mulank}
              bhagyank={derivedNumbers.bhagyank}
              birthDate={birthDate}
              callingNamesCount={Math.max(
                callingNamesCount,
                1 + callingNamesInput.split(",").filter((n) => n.trim()).length,
              )}
              language={language}
            />
          </div>
        ) : activeTab === "mobile_compare" ? (
          <div className="space-y-6">
            <MobileComparisonSection
              mulank={derivedNumbers.mulank}
              bhagyank={derivedNumbers.bhagyank}
              birthDate={birthDate}
              language={language}
            />
          </div>
        ) : activeTab === "vehicle_bank" ? (
          <div className="space-y-6">
            <VehicleBankAuditSection
              mulank={derivedNumbers.mulank}
              bhagyank={derivedNumbers.bhagyank}
              language={language}
            />
          </div>
        ) : activeTab === "business" ? (
          <div className="space-y-6">
            <BusinessNumerologySection
              ownerMulank={derivedNumbers.mulank}
              ownerBhagyank={derivedNumbers.bhagyank}
              language={language}
            />
          </div>
        ) : activeTab === "couple" ? (
          <div className="space-y-6">
            <CoupleNumerologySection
              defaultName={fullName}
              defaultDob={birthDate}
              language={language}
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* FORM CARD (Matching Astra Glassmorphic Theme) */}
            <div className="rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-6 shadow-xs">
              {numerologyFeature && !numerologyFeature.enabled && (
                <div className="mb-4">
                  <FeatureDisabledAlert featureName={numerologyFeature?.name} language={language} />
                </div>
              )}
              <form onSubmit={handleCalculate} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-foreground-muted mb-1.5">
                      {t.fullName}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full bg-surface border border-border/80 rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                      placeholder={t.fullNamePlaceholder}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-foreground-muted mb-1.5">
                      {t.birthDate}
                    </label>
                    <KundliDateInput
                      value={birthDate}
                      onChange={setBirthDate}
                    />
                  </div>

                  <div>
                    <label htmlFor="num-gender" className="block text-xs font-semibold text-foreground-muted mb-1.5">
                      {t.gender}
                    </label>
                    <select
                      id="num-gender"
                      value={gender}
                      onChange={(e) => setGender(e.target.value as "male" | "female" | "other")}
                      className="w-full bg-surface border border-border/80 rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="male">{t.genderMale}</option>
                      <option value="female">{t.genderFemale}</option>
                      <option value="other">{t.genderOther}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-foreground-muted mb-1.5">
                      {t.mobileNumber}
                    </label>
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full bg-surface border border-border/80 rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                      placeholder={t.mobileNumberPlaceholder}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-foreground-muted mb-1.5">
                      {language === "bn" ? "ডাকনামের সংখ্যা" : language === "hi" ? "पुकारू नाम संख्या" : "Nicknames Count"}
                    </label>
                    <select
                      value={callingNamesCount}
                      onChange={(e) => setCallingNamesCount(Number(e.target.value))}
                      className="w-full bg-surface border border-border/80 rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    >
                      <option value={1}>{language === "bn" ? "১টি (একক নাম)" : language === "hi" ? "1 (मुख्य नाम)" : "1 (Primary)"}</option>
                      <option value={2}>{language === "bn" ? "২টি ডাকনাম" : language === "hi" ? "2 उपनाम" : "2 Nicknames"}</option>
                      <option value={3}>{language === "bn" ? "৩টি ডাকনাম" : language === "hi" ? "3 उपनाम" : "3 Nicknames"}</option>
                      <option value={4}>{language === "bn" ? "৪টি ডাকনাম" : language === "hi" ? "4 उपनाम" : "4 Nicknames"}</option>
                      <option value={5}>{language === "bn" ? "৫+ ডাকনাম" : language === "hi" ? "5+ उपनाम" : "5+ Nicknames"}</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <Button
                      type="submit"
                      disabled={loading}
                      variant="primary"
                      size="lg"
                      className="w-full h-[40px] font-bold text-ink-950 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:brightness-105"
                    >
                      {loading ? (
                        <span className="inline-block w-4 h-4 border-2 border-ink-950 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          {t.calculateBtn}
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Secondary Optional Precision Inputs: Target Year + Actual Calling Names */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 pt-1">
                  <div className="lg:col-span-2">
                    <label className="block text-2xs font-semibold text-foreground-muted mb-1">
                      {language === "bn" ? "টার্গেট বছর (বর্ষফল)" : language === "hi" ? "लक्ष्य वर्ष (Personal Year)" : "Prediction Target Year"}
                    </label>
                    <input
                      type="number"
                      min={1950}
                      max={2100}
                      value={predictionYear}
                      onChange={(e) => setPredictionYear(Number(e.target.value) || new Date().getFullYear())}
                      className="w-full bg-surface border border-border/80 rounded-xl px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div className="sm:col-span-1 lg:col-span-4">
                    <label className="block text-2xs font-semibold text-foreground-muted mb-1">
                      {language === "bn"
                        ? "ব্যবহৃত ডাকনাম (কমা দিয়ে লিখুন, ঐচ্ছিক — যেমন Sunny, Raja)"
                        : language === "hi"
                        ? "पुकारू नाम (कॉमा से लिखें, वैकल्पिक — जैसे Sunny, Raja)"
                        : "Calling Names / Nicknames (comma-separated, optional — e.g. Sunny, Raja)"}
                    </label>
                    <input
                      type="text"
                      value={callingNamesInput}
                      onChange={(e) => setCallingNamesInput(e.target.value)}
                      placeholder={language === "bn" ? "ডাকনাম লিখলে আলাদা কম্পাউন্ড বিচার হবে" : language === "hi" ? "उपनाम लिखने पर हर नाम का अलग विचार होगा" : "Separate Chaldean vibration per nickname"}
                      className="w-full bg-surface border border-border/80 rounded-xl px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </div>
              </form>
            </div>

            {/* RESULTS SECTION */}
            {data && (
              <div className="space-y-8 reveal-cascade">
                {/* Pill Navigation Tabs (Hidden while locked) */}
                {!(data.is_locked || data.is_preview) && (
                  <div className="flex flex-wrap gap-2 border-b border-border/80 pb-3">
                  {[
                    { id: "loshu", label: t.tabLoshu, icon: Layers },
                    { id: "dasha", label: t.tabDasha, icon: Compass },
                    { id: "name", label: t.tabName, icon: UserCheck },
                    { id: "name_correct", label: t.tabNameCorrect, icon: Wand2 },
                    { id: "mobile", label: t.tabMobile, icon: Phone },
                    {
                      id: "mobile_correct",
                      label:
                        language === "bn"
                          ? "মোবাইল সংশোধন"
                          : language === "hi"
                          ? "मोबाइल सुधार"
                          : "Mobile Correction",
                      icon: Wand2,
                    },
                    { id: "mobile_compare", label: t.tabMobileCompare, icon: Trophy },
                    { id: "business", label: t.tabBusiness, icon: Building2 },
                    { id: "vehicle_bank", label: t.tabVehicleBank, icon: Car },
                    { id: "remedies", label: t.tabRemedies, icon: BookOpen },
                    { id: "profile", label: t.tabProfile, icon: Award },
                    { id: "couple", label: language === "bn" ? "দাম্পত্য মিলন" : language === "hi" ? "दांपत्य मिलान" : "Couple Match", icon: Users },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold press transition-all cursor-pointer ${
                          activeTab === tab.id
                            ? "bg-brand-500 text-ink-950 font-bold shadow-xs"
                            : "bg-surface border border-border/80 text-muted-foreground hover:text-foreground hover:bg-surface-muted"
                        }`}
                      >
                        <Icon className="size-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                  </div>
                )}

            {/* Tab 1: Vedic & Lo Shu Grids & Planes */}
            {((data.is_locked || data.is_preview) || activeTab === "loshu") && (
              <div className="space-y-6 sm:space-y-8">
              {data.vedic_numerology && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
                  {/* 3x3 Vedic Numerology Grid */}
                  <div className="lg:col-span-6 rounded-2xl border border-amber-500/40 bg-surface p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-border/70 pb-3">
                      <h3 className="text-base font-display font-bold text-foreground flex items-center gap-2">
                        <Sparkles className="size-4 text-amber-600" />
                        {language === "bn" ? "বৈদিক নিউমারোলজি গ্রিড (ভারতীয়)" : language === "hi" ? "वैदिक न्यूमरोलॉजी ग्रिड (भारतीय)" : "Vedic Numerology Grid (Indian)"}
                      </h3>
                      <span className="text-xs font-mono text-muted-foreground">{data.vedic_numerology.grid_sequence}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 p-3 bg-amber-500/5 rounded-2xl border border-amber-500/25">
                      {data.vedic_numerology.grid_cells.map((cell) => {
                        const planet = language === "bn" ? cell.planet_bn : language === "hi" ? cell.planet_hi : cell.planet_en;
                        const dir = language === "bn" ? cell.direction_bn : language === "hi" ? cell.direction_hi : cell.direction_en;
                        return (
                          <div
                            key={`vedic-${cell.digit}`}
                            className={`aspect-square rounded-xl p-2.5 sm:p-3 flex flex-col justify-between border transition-all ${
                              cell.count > 0
                                ? "bg-amber-500/15 border-amber-500/45 shadow-xs"
                                : "bg-surface/50 border-border/50 opacity-45"
                            }`}
                          >
                            <div className="flex justify-between items-start gap-1">
                              <span className="text-xl sm:text-2xl font-serif font-black text-foreground tracking-tight">
                                {cell.count > 0 ? cell.repeated : cell.digit}
                              </span>
                              {cell.count > 0 && (
                                <span className="px-1.5 py-0.5 rounded text-3xs font-bold bg-amber-500 text-ink-950 shrink-0">
                                  {cell.count}x
                                </span>
                              )}
                            </div>
                            <div className="space-y-0.5">
                              <div className="text-2xs font-bold text-foreground line-clamp-2">{cell.digit} • <PlanetText>{planet}</PlanetText></div>
                              <div className="text-3xs text-muted-foreground line-clamp-2">{dir}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {data.vedic_numerology.missing_numbers.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {language === "bn" ? "অনুপস্থিত অঙ্ক ও প্রতিকার" : language === "hi" ? "अनुपस्थित अंक एवं उपाय" : "Missing Numbers & Remedies"}
                        </div>
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {data.vedic_numerology.missing_numbers.map((m) => (
                            <div key={`vm-${m.digit}`} className="rounded-xl border border-border/70 bg-surface-muted/40 p-2.5 text-xs">
                              <span className="font-bold text-amber-700 dark:text-amber-400">
                                {m.digit} (<PlanetText>{language === "bn" ? m.planet_bn : language === "hi" ? m.planet_hi : m.planet_en}</PlanetText>):
                              </span>{" "}
                              <span className="text-muted-foreground">
                                {language === "bn" ? m.remedy_bn : language === "hi" ? m.remedy_hi : m.remedy_en}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 6 Vedic Grid Yogas (Planes & Columns) */}
                  <div className="lg:col-span-6 rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-border/70 pb-3">
                      <h3 className="text-base font-display font-bold text-foreground flex items-center gap-2">
                        <Award className="size-4 text-amber-600" />
                        {language === "bn" ? "বৈদিক গ্রিড যোগ (প্লেন ও স্তম্ভ)" : language === "hi" ? "वैदिक ग्रिड योग (पंक्ति एवं स्तंभ)" : "Vedic Grid Yogas (Planes & Columns)"}
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {data.vedic_numerology.yogas.map((yg) => (
                        <div
                          key={yg.code}
                          className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                            yg.is_active
                              ? "bg-emerald-500/10 border-emerald-500/40"
                              : "bg-surface-muted/30 border-border/70"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-foreground">
                              {language === "bn" ? yg.name_bn : language === "hi" ? yg.name_hi : yg.name_en}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-3xs font-bold shrink-0 ${
                              yg.is_active ? "bg-emerald-500 text-white" : "bg-surface border border-border/80 text-muted-foreground"
                            }`}>
                              {yg.completion_pct}%
                            </span>
                          </div>
                          <p className="text-muted-foreground leading-relaxed">
                            {language === "bn" ? yg.desc_bn : language === "hi" ? yg.desc_hi : yg.desc_en}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
                {/* 3x3 Lo Shu Grid */}
                <div className="lg:col-span-6 rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-border/70 pb-3">
                    <h3 className="text-base font-display font-bold text-foreground flex items-center gap-2">
                      <Hash className="size-4 text-brand-600" />
                      {t.loShuGridTitle}
                    </h3>
                    <span className="text-xs font-mono text-muted-foreground">{t.loShuSequence}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 p-3 bg-surface-muted/50 rounded-2xl border border-border/70">
                    {data.lo_shu_grid.map((cell) => (
                      <div
                        key={cell.digit}
                        className={`aspect-square rounded-xl p-3 flex flex-col justify-between border transition-all ${
                          cell.count > 0
                            ? "bg-brand-500/15 border-brand-500/40 shadow-xs"
                            : "bg-surface/50 border-border/50 opacity-40"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-2xl sm:text-3xl font-serif font-black text-foreground">
                            {cell.digit}
                          </span>
                          {cell.count > 0 && (
                            <span className="px-1.5 py-0.5 rounded text-3xs font-bold bg-brand-500 text-ink-950">
                              {cell.count}x
                            </span>
                          )}
                        </div>
                        <div className="text-3xs text-muted-foreground line-clamp-2 font-medium">
                          {cell.element} • {cell.direction}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Raj Yogas */}
                  <div className="space-y-3 pt-3">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="size-4 text-brand-600" />
                      {t.rajYogasTitle}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {data.raj_yogas.map((yoga) => (
                        <div
                          key={yoga.name}
                          className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                            yoga.is_active
                              ? "bg-amber-500/10 border-amber-500/40 text-amber-950 dark:text-amber-200"
                              : "bg-surface-muted/40 border-border/60 text-muted-foreground"
                          }`}
                        >
                          <div className="font-bold flex items-center justify-between">
                            <span className="line-clamp-2">{yoga.name}</span>
                            <span className={`px-2 py-0.5 rounded text-3xs font-bold shrink-0 ${
                              yoga.is_active ? "bg-amber-400 text-amber-950" : "bg-surface text-muted-foreground border border-border/80"
                            }`}>
                              {yoga.is_active ? t.activeStatus : t.inactiveStatus}
                            </span>
                          </div>
                          <p className="text-2xs leading-relaxed opacity-90">{yoga.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Planes Progress */}
                <div className="lg:col-span-6 rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="border-b border-border/70 pb-3">
                    <h3 className="text-base font-display font-bold text-foreground flex items-center gap-2">
                      <Layers className="size-4 text-brand-600" />
                      {t.planesTitle}
                    </h3>
                  </div>

                  <div className="space-y-3.5">
                    {data.planes.map((plane) => (
                      <div key={plane.name} className="p-3 bg-surface-muted/40 rounded-xl border border-border/70 space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-foreground">{plane.name}</span>
                          <span className={`px-2 py-0.5 rounded text-3xs font-bold ${
                            plane.status === "Complete"
                              ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30"
                              : plane.status === "Partial"
                              ? "bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                              : "bg-surface text-muted-foreground border border-border/80"
                          }`}>
                            {plane.status === "Complete" ? t.statusComplete : plane.status === "Partial" ? t.statusPartial : t.statusMissing} ({plane.percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-border/60 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              plane.percentage === 100
                                ? "bg-emerald-500"
                                : plane.percentage >= 50
                                ? "bg-brand-500"
                                : "bg-muted-foreground/40"
                            }`}
                            style={{ width: `${plane.percentage}%` }}
                          />
                        </div>
                        <p className="text-2xs text-muted-foreground">{plane.significance}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {!(data.is_locked || data.is_preview) && (
                <NumerologyDobBhagyankPanel data={data} language={language} />
              )}
              </div>
            )}

            {(data.is_locked || data.is_preview) && lastPayload ? (
              <PreviewLockGate
                tool="numerology"
                payload={lastPayload}
                unlockCoins={data.unlock_coins ?? numerologyFeature?.coins ?? 50}
                walletBalance={walletBalance}
                language={language}
                guestPreviewsRemaining={data.guest_previews_remaining}
                unlocking={unlocking}
                onUnlock={() => void handleUnlockNumerology()}
                pdfCoins={numerologyPdfFeature?.coins ?? data.pdf_coins ?? 50}
                pdfBusy={downloadingPdf}
                onDownloadPdf={
                  !numerologyPdfFeature || numerologyPdfFeature.enabled !== false
                    ? () => void runDirectNumerologyPdf()
                    : undefined
                }
                title={
                  language === "bn"
                    ? "সম্পূর্ণ নিউমারোলজি, মোবাইল/নাম সংশোধন ও দশা আনলক করুন"
                    : language === "hi"
                    ? "सम्पूर्ण अंक ज्योतिष, नाम/मोबाइल सुधार व दशा अनलॉक करें"
                    : "Unlock Complete Numerology, Dasha & Remedies"
                }
                description={
                  language === "bn"
                    ? "আপনি আপনার মূলাঙ্ক, ভাগ্যাঙ্ক, কুয়া এবং বৈদিক ও লো-শু গ্রিড দেখেছেন। প্লেন, রাজযোগ, দশা চক্র, নাম/মোবাইল সংশোধন ও প্রতিকার দেখতে আনলক করুন।"
                    : language === "hi"
                    ? "आपने अपना मूलांक, भाग्यांक व लो-शू ग्रिड देख लिया है। राजयोग, दशा, नाम/मोबाइल विश्लेषण व उपाय देखने हेतु अनलॉक करें।"
                    : "You've viewed your Mulank, Bhagyank, Kua, and Vedic & Lo Shu Grids. Login and unlock for Planes, Raj Yogas, Dasha, Name/Mobile Audits & Remedies."
                }
                highlights={
                  language === "bn"
                    ? ["প্লেন ও রাজযোগ বিশ্লেষণ", "সংখ্যা দশা (MD/AD) চক্র", "নাম ধ্বনি ও বানান সংশোধন", "মোবাইল ও ব্যাংক অডিট", "অনুপস্থিত সংখ্যার প্রতিকার"]
                    : language === "hi"
                    ? ["प्लेन व राजयोग विश्लेषण", "अंक दशा चक्र", "नाम ध्वनि व स्पेलिंग सुधार", "मोबाइल व बैंक ऑडिट", "अनुपस्थित अंक उपाय"]
                    : ["Planes & Raj Yogas", "Numerology Dasha Cycle", "Name & Spelling Correction", "Mobile & Bank Audits", "Missing Digit Remedies"]
                }
              />
            ) : (
              <>
            {/* Tab 2: Dasha Timeline */}
            {activeTab === "dasha" && (
              <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-7 shadow-xs space-y-5">
                <div className="border-b border-border/70 pb-3">
                  <h3 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
                    <Compass className="size-5 text-brand-600" />
                    {t.dashaTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t.dashaSub}
                  </p>
                </div>

                <div className="space-y-3.5">
                  {data.dasha_timeline.map((period, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-border/70 bg-surface-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 bg-brand-500/20 text-brand-800 dark:text-brand-300 font-bold text-xs rounded-md">
                            {period.level}
                          </span>
                          <h4 className="text-sm sm:text-base font-bold text-foreground">
                            <PlanetText>{period.planet}</PlanetText> ({t.numberLabel(period.number)})
                          </h4>
                          <span className={`text-3xs px-2 py-0.5 rounded font-bold ${
                            period.friendship_score === "Favorable"
                              ? "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                              : period.friendship_score === "Unfavorable"
                              ? "bg-red-500/20 text-red-800 dark:text-red-300"
                              : "bg-surface border border-border/80 text-muted-foreground"
                          }`}>
                            {period.friendship_score === "Favorable" ? t.favorable : period.friendship_score === "Unfavorable" ? t.unfavorable : t.neutral}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{period.guidance}</p>
                      </div>

                      <div className="text-left sm:text-right shrink-0">
                        <div className="text-xs font-mono font-bold text-foreground">
                          {period.start_date} <span className="text-muted-foreground">➔</span> {period.end_date}
                        </div>
                        <div className="text-2xs text-muted-foreground mt-0.5">
                          {language === "bn" ? `স্থায়িত্ব: ${period.duration_days} দিন` : language === "hi" ? `अवधि: ${period.duration_days} दिन` : `Duration: ${period.duration_days} days`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {data.vedic_numerology && data.vedic_numerology.dasha_cycle.length > 0 && (
                  <div className="pt-6 border-t border-border/70 space-y-4">
                    <div>
                      <h4 className="text-base font-display font-bold text-foreground flex items-center gap-2">
                        <Sparkles className="size-4 text-amber-600" />
                        {language === "bn" ? "বৈদিক ৪৫-বর্ষীয় সংখ্যাতত্ত্ব মহাদশা ও অন্তর্দশা" : language === "hi" ? "वैदिक 45-वर्षीय अंक ज्योतिष महादशा एवं अंतर्दशा" : "Vedic 45-Year Numerology Mahadasha & Antardasha"}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {language === "bn" ? "মূলাঙ্ক থেকে শুরু হয়ে ১–৯ ক্রমে ৪৫ বছরের পূর্ণ দশাচক্র।" : language === "hi" ? "मूलांक से प्रारंभ होकर 1–9 क्रम में 45 वर्षों का पूर्ण दशा चक्र।" : "Starts at birth with Mulank, progressing 1 to 9 across a 45-year cycle."}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {data.vedic_numerology.dasha_cycle.slice(0, 9).map((md, idx) => (
                        <div
                          key={`vmd-${idx}`}
                          className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                            md.is_current
                              ? "bg-amber-500/15 border-amber-500/50 shadow-xs"
                              : "bg-surface-muted/30 border-border/70"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-foreground">
                              {md.number} • <PlanetText>{language === "bn" ? md.planet_bn : language === "hi" ? md.planet_hi : md.planet_en}</PlanetText> ({md.duration_years}y)
                            </span>
                            {md.is_current && (
                              <span className="px-2 py-0.5 rounded text-3xs font-bold bg-amber-500 text-ink-950">
                                {language === "bn" ? "সক্রিয়" : language === "hi" ? "सक्रिय" : "ACTIVE"}
                              </span>
                            )}
                          </div>
                          <div className="font-mono text-2xs text-muted-foreground">
                            {md.start_date} → {md.end_date}
                          </div>
                          {md.is_current && md.antardashas.length > 0 && (
                            <div className="pt-2 mt-2 border-t border-amber-500/30 space-y-1">
                              {md.antardashas.map((ad) => (
                                <div key={`vad-${ad.number}`} className={`flex items-center justify-between text-3xs ${ad.is_current ? "font-bold text-amber-800 dark:text-amber-300" : "text-muted-foreground"}`}>
                                  <span>{ad.number} (<PlanetText>{language === "bn" ? ad.planet_bn : language === "hi" ? ad.planet_hi : ad.planet_en}</PlanetText>)</span>
                                  <span>{ad.start_date.slice(0, 7)} → {ad.end_date.slice(0, 7)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <NumerologyDashaDeepPanel data={data} language={language} />
              </div>
            )}

            {/* Tab 3: Name Analysis & Sound Vibrations */}
            {activeTab === "name" && (
              <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-7 shadow-xs space-y-6">
                {/* Header Summary */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-4">
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Volume2 className="size-4 text-brand-600 dark:text-brand-400" />
                      {t.nameAnalysisTitle} • {pick(language, "Chaldean sound science", "চ্যালডিয়ান ধ্বনিবিজ্ঞান", "कैल्डियन ध्वनि विज्ञान")}
                    </div>
                    <h3 className="text-2xl font-serif font-black text-foreground mt-1">
                      {data.name_analysis.full_name}
                    </h3>
                    <p className="text-xs font-semibold text-brand-700 dark:text-brand-400 mt-1">
                      {t.compoundNumber}: {data.name_analysis.compound_number} ({t.singleDigitVibration}: {data.name_analysis.single_number}) — {data.name_analysis.compound_name}
                    </p>
                  </div>

                  <div className="px-4 py-2 bg-surface-muted/60 border border-border/80 rounded-xl text-left sm:text-right">
                    <div className="text-2xs text-muted-foreground">{t.auditVerdict}</div>
                    <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {data.name_analysis.overall_name_verdict}
                    </div>
                  </div>
                </div>

                {/* Harmony with Mulank & Bhagyank Badges */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-surface-muted/40 border border-border/70">
                    <span className="text-muted-foreground font-semibold">
                      {language === "bn" ? "মূলাঙ্কের সাথে সমন্বয়: " : language === "hi" ? "मूलांक समन्वय: " : "Harmony with Mulank: "}
                    </span>
                    <span className="font-bold text-foreground">{data.name_analysis.harmony_with_mulank}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-surface-muted/40 border border-border/70">
                    <span className="text-muted-foreground font-semibold">
                      {language === "bn" ? "ভাগ্যাঙ্কের সাথে সমন্বয়: " : language === "hi" ? "भाग्यांक समन्वय: " : "Harmony with Bhagyank: "}
                    </span>
                    <span className="font-bold text-foreground">{data.name_analysis.harmony_with_bhagyank}</span>
                  </div>
                </div>

                {/* Compound Description */}
                <div className="p-4 rounded-xl bg-surface-muted/40 border border-border/70 text-xs sm:text-sm leading-relaxed text-foreground">
                  {data.name_analysis.compound_description}
                </div>

                {/* Nicknames Energy Dissipation Warning */}
                {data.name_analysis.calling_names_warning && (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
                    <ShieldAlert className="size-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">
                        {language === "bn" ? "অসংখ্য ডাকনামের শক্তিক্ষয় সতর্কতা (Multiple Nicknames Warning)" : language === "hi" ? "कई उपनामों से जुड़ी सावधानी" : "Multiple Nicknames Energy Alert"}
                      </div>
                      <p className="mt-1 leading-relaxed">
                        {data.name_analysis.calling_names_warning}
                      </p>
                    </div>
                  </div>
                )}

                {/* Phonetic Sound Vibrations Engine Showcase */}
                <div className="rounded-xl border border-border/80 bg-surface-muted/20 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
                    <div className="flex items-center gap-2">
                      <Volume2 className="size-5 text-brand-600 dark:text-brand-400" />
                      <div>
                        <h4 className="text-sm font-bold text-foreground">
                          {language === "bn" ? "ধ্বনি তরঙ্গ বিজ্ঞান (Acoustic Phonetics)" : language === "hi" ? "नाम की ध्वनि का विश्लेषण" : "Phonetic Sound Vibrations Engine"}
                        </h4>
                        <p className="text-2xs text-muted-foreground">
                          {language === "bn" ? "শাস্ত্রীয় শুভ ধ্বনি (Victory/Wealth) ও অশুভ ধ্বনি (Loss/Conflict) স্ক্যানিং" : language === "hi" ? "नाम की शुभ और अशुभ ध्वनियों की जाँच" : "Binary Auspicious vs Inauspicious Phonemes Scan"}
                        </p>
                      </div>
                    </div>
                    {data.name_analysis.sound_vibration_score !== undefined && (
                      <div className="flex items-center gap-2 bg-surface px-3 py-1.5 rounded-lg border border-border/70 text-xs font-bold text-foreground">
                        <Activity className="size-3.5 text-brand-600" />
                        <span>{pick(language, "Sound score:", "তরঙ্গ স্কোর:", "ध्वनि स्कोर:")} {data.name_analysis.sound_vibration_score}/100</span>
                      </div>
                    )}
                  </div>

                  {/* Auspicious Sounds Found */}
                  {data.name_analysis.auspicious_sounds && data.name_analysis.auspicious_sounds.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="size-4" />
                        {language === "bn" ? "শনাক্তকৃত শুভ বিজয় ও ঐশ্বর্য ধ্বনি (Auspicious Good Sounds):" : language === "hi" ? "मिली हुई शुभ ध्वनियाँ:" : "Auspicious Sounds Detected:"}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {data.name_analysis.auspicious_sounds.map((sound, idx) => (
                          <div key={idx} className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-black text-sm text-emerald-700 dark:text-emerald-300">
                                '{sound.cluster}' {pick(language, "sound", "ধ্বনি", "ध्वनि")}
                              </span>
                              <span className="text-3xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 font-semibold">
                                {sound.category}
                              </span>
                            </div>
                            <p className="text-2xs text-foreground-muted leading-relaxed">
                              {sound.meaning}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Inauspicious Sounds Found */}
                  {data.name_analysis.inauspicious_sounds && data.name_analysis.inauspicious_sounds.length > 0 ? (
                    <div className="space-y-2 pt-2">
                      <div className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1.5">
                        <ShieldAlert className="size-4" />
                        {language === "bn" ? "শনাক্তকৃত অশুভ ধ্বনি ও প্রতিকার (Inauspicious Bad Sounds):" : language === "hi" ? "मिली हुई अशुभ ध्वनियाँ और उपाय:" : "Inauspicious Sounds & Hazards:"}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {data.name_analysis.inauspicious_sounds.map((sound, idx) => (
                          <div key={idx} className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-black text-sm text-red-700 dark:text-red-300">
                                '{sound.cluster}' {pick(language, "sound", "ধ্বনি", "ध्वनि")}
                              </span>
                              <span className="text-3xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-800 dark:text-red-200 font-semibold">
                                {sound.category}
                              </span>
                            </div>
                            <p className="text-2xs text-red-950 dark:text-red-200 leading-relaxed">
                              <strong className="text-red-700 dark:text-red-400">{pick(language, "Effect:", "ক্ষতিকর প্রভাব:", "प्रभाव:")}</strong> {sound.hazard}
                            </p>
                            <p className="text-2xs text-foreground-muted leading-relaxed">
                              <strong className="text-emerald-700 dark:text-emerald-400">{pick(language, "Remedy:", "প্রতিকার:", "उपाय:")}</strong> {sound.remedy}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                      <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                      <span>{language === "bn" ? "নামের মধ্যে কোনো ক্ষতিকর শূন্যতা বা সংঘাতের অশুভ ধ্বনি পাওয়া যায়নি।" : language === "hi" ? "नाम में कोई अशुभ ध्वनि नहीं मिली।" : "No inauspicious negative syllables detected in name."}</span>
                    </div>
                  )}
                </div>

                {/* 14 Master Cross-System Synthesis Sutras Active Insights */}
                {data.name_analysis.active_sutras && data.name_analysis.active_sutras.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="size-4 text-brand-600" />
                      {language === "bn" ? "সক্রিয় শাস্ত্রীয় সমন্বয় সূত্র (Active Master Sutras)" : language === "hi" ? "सक्रिय समन्वय सूत्र" : "Active Cross-System Synthesis Sutras"}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {data.name_analysis.active_sutras.map((sutra, idx) => (
                        <div
                          key={idx}
                          className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                            sutra.manifestation_severity === "high_blessing"
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200"
                              : sutra.manifestation_severity === "high_caution"
                              ? "bg-red-500/10 border-red-500/30 text-red-950 dark:text-red-200"
                              : "bg-surface-muted/50 border-border/80 text-foreground"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-1.5">
                            <span className="font-bold text-xs">
                              {pick(language, sutra.title, sutra.title_bn || sutra.title, SUTRA_TITLE_HI[sutra.title] ?? sutra.title)}
                            </span>
                            <span className="text-3xs px-2 py-0.5 rounded-full bg-surface border border-border/70 font-semibold shrink-0">
                              {pick(language, "Sutra", "সূত্র", "सूत्र")} #{sutra.sutra_id}
                            </span>
                          </div>
                          <p className="text-2xs leading-relaxed">
                            {pick(language, sutra.english_sutra, sutra.bengali_sutra, sutra.hindi_sutra)}
                          </p>
                          <div className="pt-1 border-t border-border/50 text-2xs text-foreground-muted">
                            <strong className="text-brand-600 dark:text-brand-400">{pick(language, "What to do: ", "কী করবেন: ", "क्या करें: ")}</strong>
                            {sutra.actionable_guidance}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* First Letter Occult Profile & Vastu Guidance */}
                {data.name_analysis.first_letter_profile && (
                  <div className="rounded-xl border border-border/80 bg-surface p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-xl bg-brand-500 text-ink-950 font-serif font-black text-xl flex items-center justify-center shadow-xs">
                          {data.name_analysis.first_letter_profile.letter}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-foreground">
                            {language === "bn" ? `আদ্যক্ষর '${data.name_analysis.first_letter_profile.letter}' এর রূপ ও বাস্তু নির্দেশ` : language === "hi" ? `पहले अक्षर '${data.name_analysis.first_letter_profile.letter}' का स्वरूप और वास्तु नियम` : `Initial '${data.name_analysis.first_letter_profile.letter}' Profile & Vastu Rules`}
                          </h4>
                          <p className="text-2xs text-brand-700 dark:text-brand-400 font-semibold">
                            {data.name_analysis.first_letter_profile.archetype_title} • <PlanetText>{data.name_analysis.first_letter_profile.ruling_graha}</PlanetText>
                          </p>
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-muted-foreground">
                        {pick(language, "Element:", "উপাদান:", "तत्व:")} {data.name_analysis.first_letter_profile.sound_element} • {pick(language, "Direction:", "দিক:", "दिशा:")} {data.name_analysis.first_letter_profile.direction_affinity}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                      {data.name_analysis.first_letter_profile.vastu_bedroom_rule && (
                        <div className="p-3 bg-surface-muted/50 border border-border/70 rounded-xl space-y-1">
                          <div className="font-bold text-foreground flex items-center gap-1.5">
                            <Home className="size-3.5 text-brand-600" />
                            {language === "bn" ? "বাস্তু ও শয়নকক্ষ সূত্র" : language === "hi" ? "वास्तु और शयनकक्ष का नियम" : "Vastu Living Space Rule"}
                          </div>
                          <p className="text-muted-foreground text-2xs">
                            {data.name_analysis.first_letter_profile.vastu_bedroom_rule}
                          </p>
                        </div>
                      )}

                      {data.name_analysis.first_letter_profile.seating_posture_rule && (
                        <div className="p-3 bg-surface-muted/50 border border-border/70 rounded-xl space-y-1">
                          <div className="font-bold text-foreground flex items-center gap-1.5">
                            <Compass className="size-3.5 text-brand-600" />
                            {language === "bn" ? "বসার অবস্থান ও শারীরিক মুদ্রা" : language === "hi" ? "बैठने की दिशा और मुद्रा" : "Seating Ergonomics & Posture"}
                          </div>
                          <p className="text-muted-foreground text-2xs">
                            {data.name_analysis.first_letter_profile.seating_posture_rule}
                          </p>
                        </div>
                      )}

                      {data.name_analysis.first_letter_profile.health_tendency && (
                        <div className="p-3 bg-surface-muted/50 border border-border/70 rounded-xl space-y-1">
                          <div className="font-bold text-foreground flex items-center gap-1.5">
                            <HeartPulse className="size-3.5 text-brand-600" />
                            {language === "bn" ? "স্বাস্থ্য দুর্বলতা ও শারীরিক লক্ষণ" : language === "hi" ? "स्वास्थ्य से जुड़े संकेत" : "Health Vulnerabilities"}
                          </div>
                          <p className="text-muted-foreground text-2xs">
                            {data.name_analysis.first_letter_profile.health_tendency}
                          </p>
                        </div>
                      )}

                      {data.name_analysis.first_letter_profile.behavioral_quirks && (
                        <div className="p-3 bg-surface-muted/50 border border-border/70 rounded-xl space-y-1">
                          <div className="font-bold text-foreground flex items-center gap-1.5">
                            <Activity className="size-3.5 text-brand-600" />
                            {language === "bn" ? "দৈনন্দিন স্বভাব ও অভ্যাস" : language === "hi" ? "रोज़ का स्वभाव और आदतें" : "Behavioral Quirks & Micro-Signals"}
                          </div>
                          <p className="text-muted-foreground text-2xs">
                            {data.name_analysis.first_letter_profile.behavioral_quirks}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Letters Sound Vibrations Grid */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    {t.letterSoundsTitle}
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                    {data.name_analysis.letters.map((ltr, idx) => (
                      <div key={idx} className="p-3 bg-surface-muted/40 border border-border/70 rounded-xl text-center space-y-1">
                        <div className="text-xl font-serif font-black text-brand-600">{ltr.letter}</div>
                        <div className="text-xs font-semibold text-foreground">{t.valueLabel} {ltr.value}</div>
                        <div className="text-3xs text-muted-foreground line-clamp-2">{ltr.sound_element} • <PlanetText>{ltr.ruling_graha || ""}</PlanetText></div>
                      </div>
                    ))}
                  </div>
                </div>

                <NumerologyNameAdvancedPanel nameAnalysis={data.name_analysis} language={language} />

                {/* Final Recommendation */}
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-950 dark:text-amber-200">
                  <span className="font-bold">{t.recommendationLabel} </span>
                  {data.name_analysis.recommendation}
                </div>
              </div>
            )}

            {/* Tab 4: Mobile Numerology */}
            {activeTab === "mobile" && data.mobile_analysis && (
              <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-7 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-4">
                  <div>
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {t.mobileAuditTitle}
                    </div>
                    <h3 className="text-2xl font-serif font-black text-foreground mt-1">
                      {data.mobile_analysis.mobile_number}
                    </h3>
                    <p className="text-xs font-semibold text-brand-700 dark:text-brand-400 mt-1">
                      {t.mobileTotalSum} {data.mobile_analysis.total_sum} ({t.singleDigitSum} {data.mobile_analysis.single_digit}) • {data.mobile_analysis.compound_quality}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="px-4 py-2 bg-surface-muted/60 border border-border/80 rounded-xl text-left sm:text-right">
                      <div className="text-2xs text-muted-foreground">{t.auditVerdict}</div>
                      <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {data.mobile_analysis.overall_verdict}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActiveTab("mobile_correct")}
                      className="gap-1.5 font-bold"
                    >
                      <Wand2 className="size-3.5 text-brand-600" />
                      {language === "bn"
                        ? "নম্বর সংশোধন করুন →"
                        : language === "hi"
                        ? "नंबर सुधारें →"
                        : "Correct Number →"}
                    </Button>
                  </div>
                </div>

                {/* Consecutive Conjunction Pairs */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="size-4 text-brand-600" />
                      {t.conjunctionPairsTitle}
                    </h4>
                    <span className="text-2xs text-muted-foreground">{t.conjunctionFormula}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {data.mobile_analysis.conjunction_pairs.map((p, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                          p.category === "Good"
                            ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-950 dark:text-emerald-200"
                            : p.category === "Malefic"
                            ? "bg-red-500/10 border-red-500/40 text-red-950 dark:text-red-200"
                            : "bg-surface-muted/40 border-border/70 text-foreground"
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-sm font-serif">{p.pair} {t.pairSuffix}</span>
                          <div className="flex items-center gap-1.5">
                            {p.dob_resonance && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400 text-amber-950 text-4xs font-black">
                                {language === "bn" ? "জন্ম-মিল" : language === "hi" ? "जन्म-मेल" : "DOB Match"}
                              </span>
                            )}
                            <span className={`px-2 py-0.5 rounded text-3xs ${
                              p.category === "Good"
                                ? "bg-emerald-500 text-white"
                                : p.category === "Malefic"
                                ? "bg-red-500 text-white"
                                : "bg-surface border border-border/80 text-muted-foreground"
                            }`}>
                              {p.category === "Good"
                                ? pick(language, "Good", "শুভ", "शुभ")
                                : p.category === "Malefic"
                                ? pick(language, "Malefic", "অশুভ", "अशुभ")
                                : p.category === "Neutral"
                                ? pick(language, "Neutral", "সাধারণ", "सामान्य")
                                : p.category}
                            </span>
                          </div>
                        </div>
                        <p className="text-2xs opacity-90 leading-relaxed">{p.manifestation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sepharial L-Shapes */}
                {data.mobile_analysis.l_shapes_formed.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                      {t.lShapesTitle}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {data.mobile_analysis.l_shapes_formed.map((l, idx) => (
                        <div key={idx} className="p-3 bg-surface-muted/40 border border-border/70 rounded-xl text-xs space-y-1">
                          <div className="font-bold text-brand-700 dark:text-brand-400">{pick(language, "L-Shape:", "এল-আকৃতি:", "एल-आकृति:")} {l.shape_code}</div>
                          <p className="text-2xs text-muted-foreground">{l.meaning}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <NumerologyMobileAdvancedPanel
                  mobile={data.mobile_analysis}
                  language={language}
                  mulank={data.mulank.number}
                  bhagyank={data.bhagyank.number}
                  birthDate={data.birth_date}
                />
              </div>
            )}

            {/* Tab 5: Missing Numbers & Remedies */}
            {activeTab === "mobile_correct" && (
              <MobileCorrectionSection
                initialMobile={mobileNumber}
                mulank={derivedNumbers.mulank}
                bhagyank={derivedNumbers.bhagyank}
                birthDate={birthDate}
                language={language}
              />
            )}

            {activeTab === "remedies" && (
              <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-7 shadow-xs space-y-5">
                <div className="border-b border-border/70 pb-3">
                  <h3 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
                    <Flame className="size-5 text-brand-600" />
                    {t.missingNumbersTitle}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {data.missing_numbers_remedies.map((rem) => (
                    <div key={rem.digit} className="p-4 rounded-xl border border-border/80 bg-surface-muted/30 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xl font-serif font-black text-red-500">{t.missingPrefix(rem.digit)}</span>
                        <span className="text-xs text-muted-foreground">{rem.element}</span>
                      </div>
                      <p className="text-xs text-foreground font-medium">{t.impactLabel} {rem.impact}</p>
                      <div className="p-2.5 bg-surface rounded-lg text-xs border border-border/70 space-y-1">
                        <div><span className="font-bold text-brand-700 dark:text-brand-400">{t.remedyLabel}</span> {rem.remedy}</div>
                        <div className="text-2xs text-muted-foreground">{t.rudrakshaLabel} {rem.rudraksha} • {t.crystalLabel} {rem.crystal}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 6: 20-Field Profile from `NEW NUMRO.docx` */}
            {activeTab === "profile" && (
              <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-7 shadow-xs space-y-6">
                <div className="border-b border-border/70 pb-3">
                  <h3 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
                    <Award className="size-5 text-brand-600" />
                    {t.profileTitle(data.mulank.number)}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t.profileSub}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 bg-surface-muted/40 rounded-xl border border-border/70 space-y-1">
                    <span className="text-muted-foreground font-semibold">{t.rulingPlanetDeity}</span>
                    <p className="font-bold text-foreground text-sm"><PlanetText>{language === "hi" && data.mulank.planet_hi ? data.mulank.planet_hi : data.mulank.planet}</PlanetText> • {data.mulank.deity}</p>
                  </div>
                  <div className="p-3.5 bg-surface-muted/40 rounded-xl border border-border/70 space-y-1">
                    <span className="text-muted-foreground font-semibold">{t.metalGemstone}</span>
                    <p className="font-bold text-foreground">{data.mulank.metal} • {data.mulank.gemstone}</p>
                  </div>
                  <div className="p-3.5 bg-surface-muted/40 rounded-xl border border-border/70 space-y-1">
                    <span className="text-muted-foreground font-semibold">{t.luckyDirection}</span>
                    <p className="font-bold text-foreground">{data.mulank.direction}</p>
                  </div>
                  <div className="p-3.5 bg-surface-muted/40 rounded-xl border border-border/70 space-y-1">
                    <span className="text-muted-foreground font-semibold">{t.luckyColors}</span>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400">{data.mulank.colors.join(", ")}</p>
                  </div>
                  <div className="p-3.5 bg-surface-muted/40 rounded-xl border border-border/70 space-y-1">
                    <span className="text-muted-foreground font-semibold">{t.unluckyColors}</span>
                    <p className="font-bold text-red-500">{data.mulank.unlucky_colors.join(", ")}</p>
                  </div>
                  <div className="p-3.5 bg-surface-muted/40 rounded-xl border border-border/70 space-y-1">
                    <span className="text-muted-foreground font-semibold">{t.luckyDaysMonths}</span>
                    <p className="font-bold text-foreground">{data.mulank.lucky_days.join(", ")}</p>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3 p-4 bg-brand-500/10 border border-brand-500/30 rounded-xl space-y-1.5">
                    <span className="text-brand-800 dark:text-brand-300 font-bold">{t.beejMantraJap}</span>
                    <p className="font-mono font-bold text-foreground text-sm">{data.mulank.beej_mantra} {t.japCountSuffix(data.mulank.jap_count)}</p>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3 p-4 bg-surface-muted/50 border border-border/80 rounded-xl space-y-1">
                    <span className="text-muted-foreground font-semibold">{t.grainsDaan}</span>
                    <p className="text-foreground">{data.mulank.grains_daan}</p>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3 p-4 bg-surface-muted/50 border border-border/80 rounded-xl space-y-1">
                    <span className="text-muted-foreground font-semibold">{t.healthTraits}</span>
                    <p className="text-foreground">{data.mulank.health_traits}</p>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3 p-4 bg-surface-muted/50 border border-border/80 rounded-xl space-y-1">
                    <span className="text-muted-foreground font-semibold">{t.suitableProfession}</span>
                    <p className="text-foreground">{data.mulank.profession}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Paid Numerology PDF Report CTA */}
            <CalculatorReportCta
              slug="numerology-report"
              lang={language}
              buildPrefill={() => {
                const parts = birthDate.split("-");
                const py = parseInt(parts[0] || "1995", 10) || 1995;
                const pm = parseInt(parts[1] || "1", 10) || 1;
                const pd = parseInt(parts[2] || "1", 10) || 1;
                return {
                  person: {
                    name: fullName.trim(),
                    gender,
                    day: pd,
                    month: pm,
                    year: py,
                    timeKnown: false,
                    hour12: 12,
                    minute: 0,
                    period: "AM",
                    place: null,
                    mobile: mobileNumber.trim() || undefined,
                  },
                  options: {
                    calling_names_count: callingNamesCount > 1 ? callingNamesCount : undefined,
                    calling_names: callingNamesInput.trim()
                      ? callingNamesInput.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 5)
                      : undefined,
                    prediction_year: predictionYear || undefined,
                  },
                };
              }}
            />

            {/* Bottom Actions: Ask AI, Recalculate & Consult CTA */}
            <div className="rounded-2xl border border-border/80 bg-surface p-5 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setData(null);
                  window.scrollTo({ top: 150, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                <span>{t.recalculateBtn}</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={downloadingPdf}
                  onClick={() => void runDirectNumerologyPdf()}
                  className="bg-amber-600 text-white font-bold hover:bg-amber-700 cursor-pointer flex items-center gap-1.5"
                >
                  <Download className="size-3.5" />
                  <span>
                    {downloadingPdf
                      ? (language === "bn" ? "তৈরি হচ্ছে..." : language === "hi" ? "तैयार हो रही है..." : "Preparing...")
                      : (language === "bn"
                          ? `PDF ডাউনলোড (${numerologyPdfFeature?.coins ?? data.pdf_coins ?? 50} 🪙)`
                          : language === "hi" ? `PDF डाउनलोड करें (${numerologyPdfFeature?.coins ?? data.pdf_coins ?? 50} 🪙)` : `Download PDF (${numerologyPdfFeature?.coins ?? data.pdf_coins ?? 50} 🪙)`)}
                  </span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAskAiAboutNumerology}
                  className="font-bold border-amber-500/40 text-amber-900 dark:text-amber-200 hover:bg-amber-500/10 cursor-pointer flex items-center gap-1.5"
                >
                  <Bot className="size-3.5" />
                  {language === "bn" ? "এই নিউমারোলজি নিয়ে AI-কে প্রশ্ন করুন" : language === "hi" ? "इस अंक ज्योतिष पर AI से पूछें" : "Ask AI About This Numerology"}
                </Button>
                <Link href="/appointments">
                  <Button size="sm" className="bg-amber-500 text-amber-950 font-black hover:bg-amber-400">
                    {t.consultAstrologerBtn}
                  </Button>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    )}
    </div>
    )}
  </main>

      <FeatureCoinModal
        open={coinModalOpen}
        onClose={() => setCoinModalOpen(false)}
        featureName={numerologyFeature?.name || (language === "bn" ? "সংখ্যা জ্যোতিষ (নিউমারোলজি)" : language === "hi" ? "अंक ज्योतिष (न्यूमरोलॉजी)" : "Numerology")}
        requiredCoins={numerologyFeature?.coins ?? 20}
        walletBalance={walletBalance}
        reason={coinModalReason}
        language={language}
      />

      <SiteFooter />
    </div>
  );
}
