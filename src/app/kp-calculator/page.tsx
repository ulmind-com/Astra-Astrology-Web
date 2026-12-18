"use client";

import * as React from "react";
import Link from "next/link";
import {
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  Compass,
  RotateCcw,
  RefreshCw,
  Eye,
  Sliders,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon as MoonIcon,
  Sunrise,
  Sunset,
  ShieldCheck,
  BookOpen,
  ArrowRight,
  User,
  Star,
  CheckCircle2,
  Layers,
  Activity,
  Award,
  Zap,
  AlertTriangle,
  Briefcase,
  DollarSign,
  Heart,
  Home,
  Plane,
  Flame,
  Check,
  X,
  Info,
  Target,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { astrologyApi } from "@/lib/api";
import { FeaturePdfButton } from "@/components/reports/feature-pdf-button";
import { endpoints } from "@/lib/api/endpoints";
import {
  BirthPlaceField,
  placeFromSavedBirth,
  type SelectedPlace,
} from "@/components/astrology/birth-place-field";
import { KPChartViewer } from "@/components/astrology/kp-chart-viewer";
import { KpCanonExtensionsPanel } from "@/components/astrology/kp-canon-extensions";
import { UnifiedEventTimingCard } from "@/components/astrology/unified-event-timing-card";
import {
  KP_UI_TRANSLATIONS,
  KP_PLANET_NAMES,
  KP_SIGN_NAMES,
  KP_LOCALIZED_DASHA_INSIGHTS,
  toLocalizedDigits,
  translateKPPlanet,
  translateKPSign,
  translateKPNakshatra,
  translateKPTithi,
  translateKPYoga,
  translateKPKarana,
  translateKPDay,
  translateKPBalDasa,
  translateKPDuration,
  translateKPAscendantType,
  translateKPAspectName,
  translateKPAspectNature,
  translateKPLifeEventVerdict,
  translateKPLifeEventCategoryTitle,
} from "@/lib/kp-translations";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { useProfile } from "@/hooks/use-profile";
import { useFeaturePricing } from "@/hooks/use-feature-pricing";
import {
  FeatureCoinBadge,
  FeatureDisabledAlert,
  FeatureCoinModal,
} from "@/components/astrology/feature-pricing-banner";
import type {
  AstrologyLanguage,
  AyanamsaType,
  KPCalculatePayload,
  KPCalculateResult,
  KPDashaPeriod,
  UserProfile,
  UserPublic,
} from "@/types";

type KPTab =
  | "overview"
  | "significators"
  | "life_events"
  | "cusps_planets"
  | "ruling_horary"
  | "aspects_badhaka"
  | "remedies"
  | "canon_tools";

export default function KPCalculatorPage() {
  const { user, isSignedIn } = useAuth();
  const { data: profile } = useProfile({ enabled: isSignedIn });
  const { getFeature, checkAccess, walletBalance, refresh: refreshWallet } = useFeaturePricing();
  const kpFeature = getFeature("kp_calculator");
  const [coinModalOpen, setCoinModalOpen] = React.useState(false);
  const [coinModalReason, setCoinModalReason] = React.useState<"unauthorized" | "insufficient_coins" | "disabled">("insufficient_coins");

  // Centralized Language state: 'bn' (Bengali), 'en' (English), 'hi' (Hindi)
  const { language, setLanguage } = useLanguage();
  const ui = KP_UI_TRANSLATIONS[language];

  // Tab State
  const [activeTab, setActiveTab] = React.useState<KPTab>("overview");

  // Form State
  const [name, setName] = React.useState("");
  const [gender, setGender] = React.useState<"male" | "female" | "other">("male");

  // Mandatory DOB (DD-MM-YYYY)
  const [day, setDay] = React.useState("");
  const [month, setMonth] = React.useState("");
  const [year, setYear] = React.useState("");

  // Optional Time (HH:MM:SS AM/PM)
  const [hour, setHour] = React.useState("");
  const [minute, setMinute] = React.useState("");
  const [second, setSecond] = React.useState("");
  const [period, setPeriod] = React.useState<"AM" | "PM">("PM");

  // Place & Coordinates
  const [latitude, setLatitude] = React.useState<number | null>(null);
  const [longitude, setLongitude] = React.useState<number | null>(null);
  const [timezone, setTimezone] = React.useState("5.5");
  // Only ever set from a geocoded result or a saved profile with coordinates, so a
  // typed name can no longer be cast against a default city.
  const [selectedPlace, setSelectedPlace] = React.useState<SelectedPlace | null>(null);
  const [placeTouched, setPlaceTouched] = React.useState(false);
  const [ayanamsa, setAyanamsa] = React.useState<AyanamsaType>("krishnamurti");

  const handlePlaceSelected = React.useCallback((next: SelectedPlace | null) => {
    setSelectedPlace(next);
    if (!next) {
      setLatitude(null);
      setLongitude(null);
      return;
    }
    setPlaceTouched(false);
    setLatitude(next.latitude);
    setLongitude(next.longitude);
    if (next.timezoneOffset != null) setTimezone(String(next.timezoneOffset));
  }, []);
  const [showAdvance, setShowAdvance] = React.useState(false);

  // KP Horary Mode (1 to 249) + Interactive Question Topic + Optional Query Timezone
  const [isHoraryMode, setIsHoraryMode] = React.useState(false);
  const [horaryNumber, setHoraryNumber] = React.useState("1");
  const [focusedTopic, setFocusedTopic] = React.useState("");
  const [queryTimezone, setQueryTimezone] = React.useState("");

  // Loading & Result
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<KPCalculateResult | null>(null);

  // Dasha Accordion states
  const [expandedMD, setExpandedMD] = React.useState<string | null>(null);
  const [expandedAD, setExpandedAD] = React.useState<string | null>(null);
  const [expandedInsightMD, setExpandedInsightMD] = React.useState<string | null>(null);

  const resultsRef = React.useRef<HTMLDivElement>(null);
  const hasAutoFilled = React.useRef(false);

  // Focus navigation refs
  const dayRef = React.useRef<HTMLInputElement>(null);
  const monthRef = React.useRef<HTMLInputElement>(null);
  const yearRef = React.useRef<HTMLInputElement>(null);
  const hourRef = React.useRef<HTMLInputElement>(null);
  const minuteRef = React.useRef<HTMLInputElement>(null);
  const secondRef = React.useRef<HTMLInputElement>(null);

  // Helper: auto-fill from logged-in user profile
  const populateFromProfileData = React.useCallback(
    (p: UserProfile, u?: UserPublic | null) => {
      const fullName =
        p.full_name ||
        [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(" ").trim() ||
        u?.full_name ||
        "";
      if (fullName) setName(fullName);

      if (p.gender) {
        const g = p.gender.toLowerCase();
        if (g === "female") setGender("female");
        else if (g === "other") setGender("other");
        else setGender("male");
      }

      const b = p.birth;
      if (b) {
        if (b.date_of_birth) {
          const isoMatch = b.date_of_birth.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
          if (isoMatch) {
            setYear(isoMatch[1]);
            setMonth(isoMatch[2].padStart(2, "0"));
            setDay(isoMatch[3].padStart(2, "0"));
          } else {
            const dmyMatch = b.date_of_birth.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
            if (dmyMatch) {
              setDay(dmyMatch[1].padStart(2, "0"));
              setMonth(dmyMatch[2].padStart(2, "0"));
              setYear(dmyMatch[3]);
            }
          }
        }

        if (b.time_of_birth) {
          const timeMatch = b.time_of_birth.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?/i);
          if (timeMatch) {
            let h = parseInt(timeMatch[1], 10);
            const m = timeMatch[2];
            const s = timeMatch[3] || "00";
            const ampm = timeMatch[4]?.toUpperCase();

            if (ampm) {
              setPeriod(ampm as "AM" | "PM");
              setHour(String(h).padStart(2, "0"));
            } else {
              if (h >= 12) {
                setPeriod("PM");
                if (h > 12) h -= 12;
              } else {
                setPeriod("AM");
                if (h === 0) h = 12;
              }
              setHour(String(h).padStart(2, "0"));
            }
            setMinute(m);
            setSecond(s);
          }
        }

        // A saved place without coordinates is left for the visitor to search.
        handlePlaceSelected(placeFromSavedBirth(b as unknown as Record<string, unknown>));
      }
    },
    [handlePlaceSelected],
  );

  React.useEffect(() => {
    if (profile && !hasAutoFilled.current) {
      populateFromProfileData(profile, user);
      hasAutoFilled.current = true;
    }
  }, [profile, user, populateFromProfileData]);

  const handleReloadFromProfile = () => {
    if (profile) {
      populateFromProfileData(profile, user);
      toast.success(
        language === "bn"
          ? "আপনার প্রোফাইল থেকে তথ্য লোড করা হয়েছে।"
          : language === "hi"
          ? "आपकी प्रोफाइल से विवरण लोड कर दिया गया है।"
          : "Details synced from your profile.",
      );
    }
  };

  const handleReset = () => {
    setName("");
    setGender("male");
    setDay("");
    setMonth("");
    setYear("");
    setHour("");
    setMinute("");
    setSecond("");
    setPeriod("PM");
    setSelectedPlace(null);
    setPlaceTouched(false);
    setLatitude(null);
    setLongitude(null);
    setTimezone("5.5");
    setAyanamsa("krishnamurti");
    setIsHoraryMode(false);
    setHoraryNumber("1");
    setResult(null);
    setActiveTab("overview");
  };

  // Keyboard navigation for inputs
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    prevRef?: React.RefObject<HTMLInputElement | null>,
  ) => {
    if (e.key === "Backspace" && e.currentTarget.value === "" && prevRef?.current) {
      prevRef.current.focus();
    }
  };

  const handleDayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 31) val = "31";
    setDay(val);
    if (val.length === 2 && monthRef.current) monthRef.current.focus();
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 12) val = "12";
    setMonth(val);
    if (val.length === 2 && yearRef.current) yearRef.current.focus();
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 4) val = val.slice(0, 4);
    setYear(val);
    if (val.length === 4 && hourRef.current) hourRef.current.focus();
  };

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 12) val = "12";
    setHour(val);
    if (val.length === 2 && minuteRef.current) minuteRef.current.focus();
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 59) val = "59";
    setMinute(val);
    if (val.length === 2 && secondRef.current) secondRef.current.focus();
  };

  const handleSecondChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 59) val = "59";
    setSecond(val);
  };

  // Submit Handler
  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Mandatory DOB validation
    const d = parseInt(day, 10);
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);

    if (!day || isNaN(d) || d < 1 || d > 31) {
      toast.error(
        language === "bn"
          ? "সঠিক জন্ম দিন (১-৩১) লিখুন।"
          : language === "hi"
          ? "मान्य जन्म दिन (1-31) दर्ज करें।"
          : "Enter a valid birth day (1-31).",
      );
      dayRef.current?.focus();
      return;
    }
    if (!month || isNaN(m) || m < 1 || m > 12) {
      toast.error(
        language === "bn"
          ? "সঠিক জন্ম মাস (১-১২) লিখুন।"
          : language === "hi"
          ? "मान्य जन्म माह (1-12) दर्ज करें।"
          : "Enter a valid birth month (1-12).",
      );
      monthRef.current?.focus();
      return;
    }
    if (!year || isNaN(y) || y < 1800 || y > 2100) {
      toast.error(
        language === "bn"
          ? "সঠিক জন্ম বছর (১৮০০-২১০০) লিখুন।"
          : language === "hi"
          ? "मान्य जन्म वर्ष (1800-2100) दर्ज करें।"
          : "Enter a valid 4-digit birth year (1800-2100).",
      );
      yearRef.current?.focus();
      return;
    }

    // 2. Optional Birth Time handling (defaults to 12:00 PM if omitted)
    let parsedHour = 12;
    let parsedMinute = 0;
    let parsedSecond = 0;
    let effectivePeriod: "AM" | "PM" = "PM";

    if (hour.trim() !== "") {
      parsedHour = parseInt(hour, 10) || 12;
      parsedMinute = parseInt(minute, 10) || 0;
      parsedSecond = parseInt(second, 10) || 0;
      effectivePeriod = period;
    }

    // 3. Location. A typed name is not enough: without a chosen place (or explicit
    // custom coordinates in Advanced Settings) the chart used to fall back to Kolkata.
    const hasManualCoords =
      latitude !== null &&
      longitude !== null &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude);
    if (!selectedPlace && !hasManualCoords) {
      setPlaceTouched(true);
      toast.error(
        language === "bn"
          ? "অনুগ্রহ করে তালিকা থেকে জন্মস্থান বেছে নিন — সঠিক লগ্ন ও ভাব-সন্ধির জন্য এটি প্রয়োজন"
          : language === "hi"
          ? "कृपया सूची से जन्म स्थान चुनें — सही लग्न व भाव-संधि हेतु यह आवश्यक है"
          : "Please choose your birth place from the list — the ascendant and cusps depend on it",
      );
      return;
    }
    const lat = latitude ?? selectedPlace!.latitude;
    const lon = longitude ?? selectedPlace!.longitude;
    const placeName =
      selectedPlace?.place || `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
    const tz = selectedPlace?.timezoneOffset ?? (parseFloat(timezone) || 5.5);

    const payload: KPCalculatePayload = {
      name: name.trim() || "Native",
      gender,
      day: d,
      month: m,
      year: y,
      hour: parsedHour,
      minute: parsedMinute,
      second: parsedSecond,
      period: effectivePeriod,
      place: placeName,
      latitude: lat,
      longitude: lon,
      timezone: tz,
      // The offset is a fallback: with a zone name the backend resolves the exact
      // offset at the birth instant, including daylight saving and history.
      timezone_name: selectedPlace?.timezoneName ?? null,
      ayanamsa,
      language,
      horary_number: isHoraryMode ? Math.max(1, Math.min(249, parseInt(horaryNumber, 10) || 1)) : undefined,
      query_timezone:
        queryTimezone.trim() !== "" && !Number.isNaN(parseFloat(queryTimezone))
          ? parseFloat(queryTimezone)
          : null,
    };

    const access = checkAccess("kp_calculator");
    if (!access.allowed) {
      if (access.reason === "disabled") {
        toast.error(ui.featureDisabledNotice);
        return;
      }
      setCoinModalReason(access.reason || "insufficient_coins");
      setCoinModalOpen(true);
      return;
    }

    setLoading(true);
    try {
      const resp = await astrologyApi.calculateKp(payload);
      setResult(resp);

      // Auto-expand active Mahadasha
      const activeMD = resp.dashas?.find((d: KPDashaPeriod) => d.is_current);
      if (activeMD) {
        setExpandedMD(activeMD.lord);
        setExpandedInsightMD(activeMD.lord);
        const activeAD = activeMD.sub_periods?.find((ad: KPDashaPeriod) => ad.is_current);
        if (activeAD) setExpandedAD(activeAD.lord);
      }

      if (access.requiredCoins > 0) {
        toast.success(
          ui.coinsUsedSuccess.replace(
            "{coins}",
            toLocalizedDigits(access.requiredCoins, language)
          )
        );
        refreshWallet();
      } else {
        toast.success(ui.calcSuccessToast);
      }

      // Smooth scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err: unknown) {
      console.error("KP Calculation Error:", err);
      const apiErr = err as { code?: string; status?: number; message?: string };
      if (apiErr?.code === "insufficient_coins") {
        setCoinModalReason("insufficient_coins");
        setCoinModalOpen(true);
      } else if (apiErr?.code === "authentication_required" || apiErr?.status === 401) {
        setCoinModalReason("unauthorized");
        setCoinModalOpen(true);
      } else {
        toast.error(apiErr?.message || ui.calcFailedToast);
      }
    } finally {
      setLoading(false);
    }
  };

  const getLocalizedSign = (sign: string) => {
    return translateKPSign(sign, language);
  };

  const getLocalizedPlanet = (planet: string) => {
    return translateKPPlanet(planet, language);
  };

  // Ascendant sign index
  const ascendantSignIndex = React.useMemo(() => {
    if (!result) return 0;
    const ascPlanet = result.planets?.find((p) => p.name === "Ascendant" || p.code === "Asc");
    if (ascPlanet) return ascPlanet.sign_index;
    return result.cusps?.[0]?.sign_index ?? 0;
  }, [result]);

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
            <span className="text-stone-900 font-bold">{ui.title}</span>
          </div>

          {/* Language Switcher Bar */}
          <div className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white p-0.5 text-xs font-semibold shadow-2xs">
            {(
              [
                { code: "bn", label: "বাংলা" },
                { code: "hi", label: "हिन्दी" },
                { code: "en", label: "English" },
              ] as const
            ).map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`min-h-7 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-bold transition-all cursor-pointer ${
                  language === lang.code
                    ? "bg-[#f39419] text-stone-950 shadow-2xs font-extrabold"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-50"
                }`}
              >
                {lang.label}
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
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-bold text-amber-900">
              <Sparkles className="size-3 text-amber-600" />
              <span>{ui.badge}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight leading-tight">
              {ui.title}
            </h1>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {ui.subtitle}
            </p>

            <div className="pt-1 flex items-center gap-3">
              <FeatureCoinBadge
                feature={kpFeature}
                coins={kpFeature?.coins ?? 20}
                language={language}
              />
            </div>
          </div>
        </div>

        {/* Calculation Input Form */}
        <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs p-5 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-100 gap-3">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Compass className="w-5 h-5 text-amber-500" />
              <span>{ui.formTitle}</span>
            </h2>

            {isSignedIn && profile && (
              <button
                type="button"
                onClick={handleReloadFromProfile}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-200 press transition-colors self-start sm:self-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{ui.syncProfileBtn}</span>
              </button>
            )}
          </div>

          {kpFeature && !kpFeature.enabled && (
            <div className="mb-6">
              <FeatureDisabledAlert
                featureName={ui.featureName}
                language={language}
              />
            </div>
          )}

          <form onSubmit={handleCalculate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {ui.nameLabel}
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={ui.namePlaceholder}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {ui.genderLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["male", "female", "other"] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border press transition-all ${
                        gender === g
                          ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {g === "male"
                        ? ui.genderMale
                        : g === "female"
                        ? ui.genderFemale
                        : ui.genderOther}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mandatory Date of Birth */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    {ui.dobLabel}
                  </label>
                  <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {ui.dobNotice}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    ref={dayRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={day}
                    onChange={handleDayChange}
                    onKeyDown={(e) => handleKeyDown(e)}
                    placeholder="DD"
                    className="w-full text-center py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                  <input
                    ref={monthRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={month}
                    onChange={handleMonthChange}
                    onKeyDown={(e) => handleKeyDown(e, dayRef)}
                    placeholder="MM"
                    className="w-full text-center py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                  <input
                    ref={yearRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={year}
                    onChange={handleYearChange}
                    onKeyDown={(e) => handleKeyDown(e, monthRef)}
                    placeholder="YYYY"
                    className="w-full text-center py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Optional Time of Birth */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    {ui.tobLabel}
                  </label>
                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {ui.tobNotice}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <input
                    ref={hourRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={hour}
                    onChange={handleHourChange}
                    onKeyDown={(e) => handleKeyDown(e, yearRef)}
                    placeholder="HH"
                    className="w-full text-center py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                  <input
                    ref={minuteRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={minute}
                    onChange={handleMinuteChange}
                    onKeyDown={(e) => handleKeyDown(e, hourRef)}
                    placeholder="MM"
                    className="w-full text-center py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                  <input
                    ref={secondRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={second}
                    onChange={handleSecondChange}
                    onKeyDown={(e) => handleKeyDown(e, minuteRef)}
                    placeholder="SS"
                    className="w-full text-center py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setPeriod(period === "AM" ? "PM" : "AM")}
                    className="py-2.5 rounded-xl text-xs font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 press transition-colors"
                  >
                    {period}
                  </button>
                </div>
              </div>

              {/* Birth Place */}
              <div className="md:col-span-2">
                <label
                  htmlFor="kp-birth-place"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
                >
                  {ui.locationLabel} <span className="text-rose-500">*</span>
                </label>
                <BirthPlaceField
                  id="kp-birth-place"
                  value={selectedPlace}
                  onChange={handlePlaceSelected}
                  birthDate={{
                    year: parseInt(year, 10) || undefined,
                    month: parseInt(month, 10) || undefined,
                    day: parseInt(day, 10) || undefined,
                  }}
                  language={language}
                  invalid={placeTouched}
                />
              </div>
            </div>

            {/* KP Horary 1 to 249 Mode Card */}
            <div className="p-4 sm:p-5 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50/90 via-orange-50/40 to-amber-50/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="text-xs sm:text-sm font-extrabold text-amber-950">
                    {ui.horaryToggle}
                  </span>
                  {isHoraryMode && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-xs animate-pulse">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-amber-800/80 leading-relaxed max-w-2xl">
                  {ui.horaryHelp}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
                {isHoraryMode && (
                  <>
                    <select
                      aria-label="Horary Question Topic"
                      value={focusedTopic}
                      onChange={(e) => setFocusedTopic(e.target.value)}
                      className="py-1.5 px-2.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-amber-950 focus:ring-2 focus:ring-amber-500 outline-none"
                    >
                      <option value="">
                        {language === "bn" ? "সকল প্রশ্ন / সাধারণ" : language === "hi" ? "सभी प्रश्न / सामान्य" : "All Topics / General"}
                      </option>
                      {[
                        ["marriage", "Marriage & Partner", "বিবাহ ও জীবনসঙ্গী", "विवाह एवं जीवनसाथी"],
                        ["love_marriage", "Love Marriage", "প্রেম বিবাহ", "प्रेम विवाह"],
                        ["job_steady", "Salaried Job", "স্থায়ী চাকরি", "स्थायी नौकरी"],
                        ["job_promotion", "Job Promotion", "চাকরিতে পদোন্নতি", "पदोन्नति"],
                        ["job_transfer", "Transfer / Change", "বদলি / পরিবর্তন", "तबादला"],
                        ["biz_main", "Business & Profit", "ব্যবসা ও লাভ", "व्यापार लाभ"],
                        ["bank_loan", "Bank Loan Approval", "ব্যাংক লোন", "बैंक ऋण"],
                        ["litigation", "Court Case / Litigation", "মামলা জয়", "मुकदमा विजय"],
                        ["childbirth", "Childbirth / Progeny", "সন্তান যোগ", "संतान योग"],
                        ["property_buy", "Buy Home / Land", "বাড়ি/জমি ক্রয়", "संपत्ति क्रय"],
                        ["property_sell", "Sell Property", "সম্পত্তি বিক্রি", "संपत्ति बिक्री"],
                        ["foreign_pr", "Foreign Visa / PR", "বিদেশ / ভিসা / PR", "विदेश / वीजा"],
                        ["health_cure", "Health & Recovery", "স্বাস্থ্য ও রোগমুক্তি", "स्वास्थ्य लाभ"],
                        ["lost_recovery", "Recover Lost Money/Item", "হারানো অর্থ/জিনিস ফেরা", "खोया धन वापसी"],
                      ].map(([k, en, bn, hi]) => (
                        <option key={k} value={k}>
                          {language === "bn" ? bn : language === "hi" ? hi : en}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-amber-300 shadow-2xs">
                      <label className="text-xs font-bold text-amber-900 whitespace-nowrap">
                        {ui.horaryNumberLabel}:
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={249}
                        value={horaryNumber}
                        onChange={(e) => setHoraryNumber(e.target.value)}
                        className="w-14 py-0.5 px-1 bg-amber-50 border border-amber-200 rounded-lg text-sm font-black text-amber-900 text-center focus:ring-2 focus:ring-amber-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setHoraryNumber(String(Math.floor(Math.random() * 249) + 1))}
                        className="px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-[10px] font-extrabold text-amber-900 cursor-pointer"
                      >
                        🎲
                      </button>
                    </div>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setIsHoraryMode(!isHoraryMode)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold press transition-all border ${
                    isHoraryMode
                      ? "bg-amber-600 text-white border-amber-700 shadow-xs"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {isHoraryMode ? ui.horaryActive : ui.horaryEnable}
                </button>
              </div>
            </div>

            {/* Advance Settings Toggle */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvance(!showAdvance)}
                className="inline-flex min-h-10 w-full items-center gap-1.5 rounded-lg px-1 text-xs font-bold text-slate-600 press transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>{ui.advancedSettingsToggle}</span>
                {showAdvance ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>

              {showAdvance && (
                <div className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      {ui.ayanamsaLabel}
                    </label>
                    <select
                      value={ayanamsa}
                      onChange={(e) => setAyanamsa(e.target.value as AyanamsaType)}
                      className="w-full py-2 px-3 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="krishnamurti">KP Krishnamurti (Original)</option>
                      <option value="kp_new">KP New (Straight-Line / VP291)</option>
                      <option value="lahiri">Lahiri / Chitra Paksha</option>
                      <option value="bv_raman">B.V. Raman</option>
                      <option value="yukteshwar">Sri Yukteshwar</option>
                      <option value="suryasiddhanta">Surya Siddhanta</option>
                      <option value="true_pushya">True Pushya</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      {language === "bn"
                        ? "প্রশ্ন/কাস্টিং টাইমজোন (ঐচ্ছিক)"
                        : language === "hi"
                        ? "प्रश्न/कास्टिंग समयक्षेत्र (वैकल्पिक)"
                        : "Query / Casting TZ Offset (Opt)"}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="-12"
                      max="14"
                      value={queryTimezone}
                      onChange={(e) => setQueryTimezone(e.target.value)}
                      placeholder="e.g. 5.5"
                      className="w-full py-2 px-3 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      {ui.latitudeLabel}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={latitude !== null ? latitude : ""}
                      onChange={(e) =>
                        setLatitude(e.target.value ? parseFloat(e.target.value) : null)
                      }
                      placeholder="e.g. 22.4333"
                      className="w-full py-2 px-3 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                      {ui.longitudeLabel}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={longitude !== null ? longitude : ""}
                      onChange={(e) =>
                        setLongitude(e.target.value ? parseFloat(e.target.value) : null)
                      }
                      placeholder="e.g. 87.8667"
                      className="w-full py-2 px-3 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 py-2.5 px-4 rounded-xl hover:bg-slate-100 press transition-colors order-2 sm:order-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ui.resetBtn}</span>
              </button>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end order-1 sm:order-2">
                <FeatureCoinBadge
                  feature={kpFeature}
                  coins={kpFeature?.coins ?? 20}
                  language={language}
                />

                <button
                  type="submit"
                  disabled={loading || (kpFeature ? !kpFeature.enabled : false)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3 px-7 rounded-full text-xs sm:text-sm font-extrabold text-[#1d1a1c] bg-[#f39419] hover:bg-[#e68200] border border-[#d97b0b] shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed press transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{ui.calculating}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>{ui.calculateBtn}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>


        {/* Calculation Results Dashboard */}
        {result && (
          <div ref={resultsRef} className="space-y-8 reveal-cascade">
            {/* Header Result Card */}
            <div className="bg-white rounded-2xl border border-amber-200/90 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-extrabold text-amber-700 uppercase tracking-wider">
                    {ui.analysisTitle}
                  </span>
                  {result.horary_details && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs">
                      {ui.horaryDetailsHeading.replace("#{num}", `#${toLocalizedDigits(result.horary_details.horary_number, language)}`)}
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  {result.name}
                </h2>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-1">
                  <span>📅 {toLocalizedDigits(result.birth_date_formatted, language)}</span>
                  <span>⏰ {toLocalizedDigits(result.birth_time_formatted, language)}</span>
                  <span>📍 {result.birth_place}</span>
                  <span>🧭 {translateKPSign(result.panchang.ascendant_sign, language)} {ui.ascendantLabel}</span>
                </div>
              </div>

              {/* Untenanted summary chips + PDF Export */}
              <div className="flex flex-col items-end gap-2.5">
                <FeaturePdfButton
                  endpoint={endpoints.astrology.kpPdf}
                  filenamePrefix="KP_Astrology"
                  subjectName={result.name || "Seeker"}
                  getPayload={(pdfLang) => ({
                    data: result as unknown as Record<string, unknown>,
                    subject_name: result.name || "Seeker",
                    language: pdfLang,
                  })}
                />
                {result.untenanted_planets && result.untenanted_planets.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-col gap-1 max-w-sm">
                    <span className="text-[11px] font-black text-amber-900 flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                      {ui.untenantedSupreme}
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-0.5">
                      {result.untenanted_planets.map((p) => (
                        <span
                          key={`untenanted-badge-${p}`}
                          className="px-2.5 py-0.5 rounded-md text-[11px] font-extrabold bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs"
                        >
                          {translateKPPlanet(p, language)} ★
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Focused Question Instant Verdict Banner */}
            {focusedTopic && result.kp_extensions?.comprehensive_queries && (() => {
              const fq = result.kp_extensions.comprehensive_queries!.find((q) => q.key === focusedTopic);
              if (!fq) return null;
              return (
                <div className="bg-gradient-to-r from-amber-50 via-white to-indigo-50/40 rounded-2xl border-2 border-amber-400 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider text-amber-800">
                        {language === "bn" ? "নির্বাচিত প্রশ্নের উত্তর" : language === "hi" ? "चयनित प्रश्न निर्णय" : "Focused Question Verdict"}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${
                        fq.tone === "positive" ? "bg-emerald-100 text-emerald-900 border-emerald-300" :
                        fq.tone === "caution" ? "bg-rose-100 text-rose-900 border-rose-300" :
                        "bg-amber-100 text-amber-900 border-amber-300"
                      }`}>
                        {fq.status}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900">{fq.title}</h3>
                    <p className="text-xs text-slate-700">
                      {language === "bn" ? "কাস্প" : language === "hi" ? "कस्प" : "Cusp"} {toLocalizedDigits(fq.primary_cusp, language)}: <strong>{fq.csl}</strong> → {fq.csl_star} → {fq.csl_sub}
                      {fq.book_note ? ` · ${fq.book_note}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("canon_tools")}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    {language === "bn" ? "সম্পূর্ণ ৫০ প্রশ্ন ও গোচর দেখুন →" : language === "hi" ? "सभी 50 प्रश्न व गोचर देखें →" : "Open 50 Queries & RP Timing →"}
                  </button>
                </div>
              );
            })()}

            {/* 7 Modern Tabs Navigation Bar */}
            <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl overflow-x-auto no-scrollbar border border-slate-200">
              {[
                { id: "overview", label: ui.tabOverview, icon: Compass },
                { id: "significators", label: ui.tabSignificators, icon: Layers },
                { id: "life_events", label: ui.tabLifeEvents, icon: Target },
                { id: "cusps_planets", label: ui.tabCuspsPlanets, icon: Activity },
                { id: "ruling_horary", label: ui.tabRulingHorary, icon: Sparkles },
                { id: "aspects_badhaka", label: ui.tabAspectsBadhaka, icon: ShieldCheck },
                { id: "remedies", label: ui.tabRemedies, icon: Flame },
                {
                  id: "canon_tools",
                  label:
                    language === "bn"
                      ? "স্ক্রিপ্ট, ৫০ প্রশ্ন ও প্রবেশ"
                      : language === "hi"
                      ? "स्क्रिप्ट, 50 प्रश्न व प्रवेश"
                      : "Scripts, 50 Queries & Pravesh",
                  icon: BookOpen,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as KPTab)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold press transition-all whitespace-nowrap shrink-0 ${
                      isActive
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: OVERVIEW & CHARTS */}
            {activeTab === "overview" && (
              <div className="space-y-8 fade-in">
                {/* 4-Column Key Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Column 1: Ayanamsa & Casting Time */}
                  <div className="bg-white rounded-2xl border border-amber-200/90 p-5 shadow-xs">
                    <div className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">
                      {ui.ayanamsaTitle}
                    </div>
                    <div className="text-lg font-black text-slate-800 tracking-tight">
                      {result.panchang.ayanamsa_name} ({toLocalizedDigits(result.panchang.ayanamsa_degrees.toFixed(2), language)}°)
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-100 text-xs space-y-1 text-slate-600">
                      <div>
                        <span className="font-semibold">{ui.castingTimeTitle}:</span>{" "}
                        <span className="font-mono text-slate-800">
                          {toLocalizedDigits(result.ruling_planets_casting.time_formatted || result.birth_time_formatted, language)}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold">{ui.julianDayTitle}:</span>{" "}
                        <span className="font-mono text-slate-800">{toLocalizedDigits(result.panchang.julian_day, language)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Vedic Panchang */}
                  <div className="bg-white rounded-2xl border border-amber-200/90 p-5 shadow-xs">
                    <div className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">
                      {ui.panchangHeading}
                    </div>
                    <div className="space-y-1.5 text-xs text-slate-700">
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-500">{ui.tithiLabel}:</span>
                        <span className="font-bold text-slate-800">{translateKPTithi(result.panchang.tithi, language)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-500">{ui.karanaLabel}:</span>
                        <span className="font-bold text-slate-800">{translateKPKarana(result.panchang.karana, language)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-500">{ui.yogaLabel}:</span>
                        <span className="font-bold text-slate-800">{translateKPYoga(result.panchang.yoga, language)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-500">{ui.dayLabel}:</span>
                        <span className="font-bold text-slate-800">
                          {translateKPDay(result.panchang.vedic_day_name || result.panchang.day_name, language)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Column 3: Solar Timings */}
                  <div className="bg-white rounded-2xl border border-amber-200/90 p-5 shadow-xs">
                    <div className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">
                      {ui.sunTimesHeading}
                    </div>
                    <div className="space-y-3 pt-1">
                      <div className="flex items-center gap-2.5">
                        <Sunrise className="w-5 h-5 text-amber-500" />
                        <div>
                          <div className="text-[10px] font-bold text-slate-500 uppercase">
                            {ui.sunriseLabel}
                          </div>
                          <div className="text-sm font-extrabold text-slate-800 font-mono">
                            {toLocalizedDigits(result.panchang.sunrise, language)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Sunset className="w-5 h-5 text-orange-500" />
                        <div>
                          <div className="text-[10px] font-bold text-slate-500 uppercase">
                            {ui.sunsetLabel}
                          </div>
                          <div className="text-sm font-extrabold text-slate-800 font-mono">
                            {toLocalizedDigits(result.panchang.sunset, language)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Column 4: Dasha Balance at Birth */}
                  <div className="bg-white rounded-2xl border border-amber-200/90 p-5 shadow-xs">
                    <div className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">
                      {ui.dashaBalanceHeading}
                    </div>
                    <div className="text-base font-extrabold text-slate-900">
                      {translateKPBalDasa(result.panchang.balance_dasha, language)}
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                      {translateKPSign(result.panchang.moon_rashi, language)} • {translateKPNakshatra(result.panchang.moon_nakshatra, language)}
                    </div>
                  </div>
                </div>

                {/* If Horary was used */}
                {result.horary_details && (
                  <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 p-5 sm:p-6 shadow-xs">
                    <div className="flex items-center gap-2 text-amber-900 font-extrabold text-base mb-2">
                      <Sparkles className="w-5 h-5 text-amber-600" />
                      <span>{ui.horaryDetailsHeading.replace("#{num}", `#${toLocalizedDigits(result.horary_details.horary_number, language)}`)}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs mt-3">
                      <div className="bg-white p-3 rounded-xl border border-amber-200">
                        <span className="text-slate-500 font-medium">{ui.ascendantSignLabel}</span>
                        <div className="text-sm font-extrabold text-slate-800">
                          {translateKPSign(result.horary_details.sign, language)} ({translateKPPlanet(result.horary_details.sign_lord, language)})
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-amber-200">
                        <span className="text-slate-500 font-medium">{ui.lagnaStarLord}:</span>
                        <div className="text-sm font-extrabold text-amber-800">
                          {translateKPPlanet(result.horary_details.star_lord, language)}
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-amber-200">
                        <span className="text-slate-500 font-medium">{ui.lagnaSubLord}:</span>
                        <div className="text-sm font-extrabold text-amber-900">
                          {translateKPPlanet(result.horary_details.sub_lord, language)}
                        </div>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-amber-200">
                        <span className="text-slate-500 font-medium">{ui.subSubLordCol} (SSL):</span>
                        <div className="text-sm font-extrabold text-slate-900">
                          {translateKPPlanet(result.horary_details.sub_sub_lord, language) || "-"}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-amber-900/80">
                      <strong>{ui.subArcRange}</strong> {toLocalizedDigits(result.horary_details.sub_span_formatted, language)} ({ui.zodiacLongitude} {toLocalizedDigits(result.horary_details.sub_start_degree, language)}° {language === "bn" ? "থেকে" : language === "hi" ? "से" : "to"} {toLocalizedDigits(result.horary_details.sub_end_degree, language)}°)
                    </div>
                  </div>
                )}

                {/* Nirayana Bhava Chalit Chart Viewer */}
                <div>
                  <div className="mb-4">
                    <h2 className="text-xl font-extrabold text-slate-900">{ui.chartHeading}</h2>
                    <p className="text-xs text-slate-600 mt-0.5">{ui.chartSubheading}</p>
                  </div>

                  <KPChartViewer
                    planets={result.planets}
                    cusps={result.cusps}
                    ascendantSignIndex={ascendantSignIndex}
                    userName={result.name}
                    birthDate={result.birth_date_formatted}
                    birthTime={result.birth_time_formatted}
                    moonSignName={result.panchang.moon_rashi}
                    nakshatraName={result.panchang.moon_nakshatra}
                    language={language}
                  />
                </div>
              </div>
            )}

            {/* TAB 2: 4-FOLD SIGNIFICATORS */}
            {activeTab === "significators" && (
              <div className="space-y-8 fade-in">
                <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-l-4 border-amber-500 p-4 rounded-r-xl text-xs text-slate-700 leading-relaxed space-y-1">
                  <div className="font-extrabold text-slate-900 text-sm">
                    {ui.sigTheoryTitle}
                  </div>
                  <p>{ui.sigTheoryDesc}</p>
                </div>

                {/* Table 1: Planetary Significators */}
                <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-900">{ui.planetSignificatorsHeading}</h3>
                    <span className="text-xs font-semibold text-amber-700">{ui.levelHierarchy}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/75 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">{ui.planetCol}</th>
                          <th className="py-3 px-4">{ui.levelATitle}</th>
                          <th className="py-3 px-4">{ui.levelBTitle}</th>
                          <th className="py-3 px-4">{ui.levelCTitle}</th>
                          <th className="py-3 px-4">{ui.levelDTitle}</th>
                          <th className="py-3 px-4">{ui.allHousesSignified}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.planet_significators?.map((ps) => (
                          <tr key={`planet-sig-${ps.planet}`} className="hover:bg-amber-50/50 transition-colors">
                            <td className="py-3 px-4 font-extrabold text-slate-900">
                              {translateKPPlanet(ps.planet, language)}
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-amber-800">
                              {ps.level_a.length > 0 ? ps.level_a.map((h) => toLocalizedDigits(h, language)).join(", ") : "-"}
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-slate-700">
                              {ps.level_b.length > 0 ? ps.level_b.map((h) => toLocalizedDigits(h, language)).join(", ") : "-"}
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-slate-600">
                              {ps.level_c.length > 0 ? ps.level_c.map((h) => toLocalizedDigits(h, language)).join(", ") : "-"}
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-slate-500">
                              {ps.level_d.length > 0 ? ps.level_d.map((h) => toLocalizedDigits(h, language)).join(", ") : "-"}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex flex-wrap gap-1">
                                {ps.all_signified_houses.map((h) => (
                                  <span
                                    key={`sig-h-${ps.planet}-${h}`}
                                    className="px-2 py-0.5 rounded text-[11px] font-black bg-amber-100 text-amber-900 border border-amber-200"
                                  >
                                    {ui.housePrefix} {toLocalizedDigits(h, language)}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Table 2: House Significators */}
                <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-900">{ui.houseSignificatorsHeading}</h3>
                    <span className="text-xs font-semibold text-slate-500">{ui.houses1to12}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/75 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">{ui.cuspCol}</th>
                          <th className="py-3 px-4">{ui.levelATitle}</th>
                          <th className="py-3 px-4">{ui.levelBTitle}</th>
                          <th className="py-3 px-4">{ui.levelCTitle}</th>
                          <th className="py-3 px-4">{ui.levelDTitle}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.house_significators?.map((hs) => (
                          <tr key={`house-sig-${hs.house}`} className="hover:bg-amber-50/50 transition-colors">
                            <td className="py-3 px-4 font-extrabold text-slate-900">
                              {ui.housePrefix} {toLocalizedDigits(hs.house, language)}
                            </td>
                            <td className="py-3 px-4 font-bold text-amber-800">
                              {hs.level_a.length > 0 ? hs.level_a.map((p) => translateKPPlanet(p, language)).join(", ") : "-"}
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-700">
                              {hs.level_b.length > 0 ? hs.level_b.map((p) => translateKPPlanet(p, language)).join(", ") : "-"}
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-600">
                              {hs.level_c.length > 0 ? hs.level_c.map((p) => translateKPPlanet(p, language)).join(", ") : "-"}
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-500">
                              {hs.level_d.length > 0 ? hs.level_d.map((p) => translateKPPlanet(p, language)).join(", ") : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: CSL LIFE EVENTS */}
            {activeTab === "life_events" && (
              <div className="space-y-6 fade-in">
                <UnifiedEventTimingCard
                  items={result.unified_event_timing}
                  language={language === "bn" || language === "hi" ? language : "en"}
                />

                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{ui.lifeEventsHeading}</h2>
                  <p className="text-xs text-slate-600 mt-0.5">{ui.lifeEventsSubheading}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {result.life_events?.map((ev) => {
                    const isHigh = ev.promise_score >= 70;
                    const isMed = ev.promise_score >= 45 && ev.promise_score < 70;

                    let CategoryIcon = Briefcase;
                    if (ev.category === "business") CategoryIcon = Award;
                    else if (ev.category === "marriage") CategoryIcon = Heart;
                    else if (ev.category === "love_marriage") CategoryIcon = Sparkles;
                    else if (ev.category === "wealth") CategoryIcon = DollarSign;
                    else if (ev.category === "property") CategoryIcon = Home;
                    else if (ev.category === "health") CategoryIcon = Activity;
                    else if (ev.category === "foreign") CategoryIcon = Plane;

                    return (
                      <div
                        key={`life-ev-${ev.category}`}
                        className="bg-white rounded-2xl border border-slate-200 hover:border-amber-300 p-5 shadow-xs transition-all flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                                <CategoryIcon className="w-5 h-5" />
                              </div>
                              <div>
                                <h3 className="text-sm font-extrabold text-slate-900">
                                  {translateKPLifeEventCategoryTitle(ev.category, ev.title, language)}
                                </h3>
                                <div className="text-[11px] text-slate-500">
                                  {ui.primaryCusp} {toLocalizedDigits(ev.primary_cusp, language)} • {ui.cslLabel}{" "}
                                  <strong className="text-slate-800">{translateKPPlanet(ev.cuspal_sub_lord, language)}</strong>{" "}
                                  ({ui.starLabel} {translateKPPlanet(ev.csl_star_lord, language) || "-"})
                                </div>
                              </div>
                            </div>

                            <span
                              className={`px-3 py-1 rounded-full text-[10px] font-extrabold border shrink-0 ${
                                isHigh
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                  : isMed
                                  ? "bg-amber-50 text-amber-800 border-amber-300"
                                  : "bg-rose-50 text-rose-800 border-rose-300"
                              }`}
                            >
                              {translateKPLifeEventVerdict(ev.verdict, language)}
                            </span>
                          </div>

                          {/* Promise Score Progress Bar */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-semibold text-slate-600">{ui.promiseScoreLabel}:</span>
                              <span className="font-extrabold text-slate-900">{toLocalizedDigits(ev.promise_score, language)}%</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  isHigh
                                    ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                                    : isMed
                                    ? "bg-gradient-to-r from-amber-500 to-orange-500"
                                    : "bg-gradient-to-r from-rose-500 to-red-500"
                                }`}
                                style={{ width: `${ev.promise_score}%` }}
                              />
                            </div>
                          </div>

                          {/* Houses Signified vs Favorable */}
                          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <span className="text-slate-500 block">{ui.favorableHouses}</span>
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {ev.favorable_houses.map((h) => (
                                  <span key={`fav-h-${ev.category}-${h}`} className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                                    {ui.housePrefix} {toLocalizedDigits(h, language)}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div>
                              <span className="text-slate-500 block">{ui.housesSignifiedByCSL}</span>
                              <div className="flex flex-wrap gap-1 mt-0.5">
                                {ev.signified_houses.map((h) => (
                                  <span key={`signified-h-${ev.category}-${h}`} className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold">
                                    {ui.housePrefix} {toLocalizedDigits(h, language)}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Rule Description */}
                          <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            {ev.description}
                          </p>
                        </div>

                        {/* Timing hint */}
                        {ev.timing_hint && (
                          <div className="text-[11px] text-amber-800 bg-amber-50/70 p-2 rounded-lg border border-amber-200/70">
                            <strong>{ui.timingHintLabel}</strong> {toLocalizedDigits(ev.timing_hint, language)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: CUSPS & PLANETS */}
            {activeTab === "cusps_planets" && (
              <div className="space-y-8 fade-in">
                {/* 1. Placidus 12 House Cusps Table */}
                <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">{ui.cuspsHeading}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{ui.cuspsSubheading}</p>
                    </div>
                    <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                      {ui.twelveCuspsBadge}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/75 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">{ui.cuspCol}</th>
                          <th className="py-3 px-4">{ui.degreeCol}</th>
                          <th className="py-3 px-4">{ui.signCol}</th>
                          <th className="py-3 px-4">{ui.signLordCol}</th>
                          <th className="py-3 px-4">{ui.starLordCol}</th>
                          <th className="py-3 px-4">{ui.subLordCol}</th>
                          <th className="py-3 px-4 font-black text-amber-900">{ui.subSubLordCol} (SSL)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.cusps.map((c) => (
                          <tr key={`cusp-${c.cusp}`} className="hover:bg-amber-50/50 transition-colors">
                            <td className="py-3 px-4 font-bold text-slate-800">
                              {c.cusp === 1 ? ui.lagnaCuspLabel : toLocalizedDigits(c.cusp, language)}
                            </td>
                            <td className="py-3 px-4 font-mono font-medium text-slate-700">
                              {toLocalizedDigits(c.degree_formatted, language)}
                            </td>
                            <td className="py-3 px-4 font-semibold text-slate-800">
                              {translateKPSign(c.sign, language)}
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-700">{translateKPPlanet(c.sign_lord, language)}</td>
                            <td className="py-3 px-4 font-bold text-amber-700">{translateKPPlanet(c.star_lord, language)}</td>
                            <td className="py-3 px-4 font-extrabold text-amber-900 bg-amber-50/80">
                              {translateKPPlanet(c.sub_lord, language)}
                            </td>
                            <td className="py-3 px-4 font-extrabold text-indigo-900 bg-indigo-50/50">
                              {translateKPPlanet(c.sub_sub_lord, language) || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 2. Planetary Positions & Bhava Table */}
                <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">{ui.planetsHeading}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{ui.planetsSubheading}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-500">{ui.nirayanaPlacements}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/75 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">{ui.planetCol}</th>
                          <th className="py-3 px-4">{ui.motionCol}</th>
                          <th className="py-3 px-4">{ui.degreeCol}</th>
                          <th className="py-3 px-4">{ui.signCol}</th>
                          <th className="py-3 px-4">{ui.signLordCol}</th>
                          <th className="py-3 px-4">{ui.starLordCol}</th>
                          <th className="py-3 px-4">{ui.subLordCol}</th>
                          <th className="py-3 px-4 font-black text-indigo-900">{ui.subSubLordCol} (SSL)</th>
                          <th className="py-3 px-4">{ui.untenantedQuestion}</th>
                          <th className="py-3 px-4">{ui.houseCol}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.planets.map((p) => (
                          <tr key={`planet-pos-${p.name}`} className="hover:bg-amber-50/50 transition-colors">
                            <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{translateKPPlanet(p.name, language)}</span>
                              <span className="text-[10px] text-slate-400">({p.code})</span>
                            </td>
                            <td className="py-3 px-4">
                              {p.is_retrograde ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-100 text-red-800">
                                  {ui.retrogradeText}
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                                  {ui.directText}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono font-medium text-slate-700">
                              {toLocalizedDigits(p.degree_formatted, language)}
                            </td>
                            <td className="py-3 px-4 font-semibold text-slate-800">
                              {translateKPSign(p.sign, language)}
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-700">{translateKPPlanet(p.sign_lord, language)}</td>
                            <td className="py-3 px-4 font-bold text-amber-700">{translateKPPlanet(p.star_lord, language)}</td>
                            <td className="py-3 px-4 font-extrabold text-amber-900 bg-amber-50/80">
                              {translateKPPlanet(p.sub_lord, language)}
                            </td>
                            <td className="py-3 px-4 font-extrabold text-indigo-900 bg-indigo-50/50">
                              {translateKPPlanet(p.sub_sub_lord, language) || "-"}
                            </td>
                            <td className="py-3 px-4">
                              {p.is_untenanted ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 shadow-2xs">
                                  <Star className="w-2.5 h-2.5 fill-amber-950" />
                                  {ui.untenantedBadge}
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[11px]">-</span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-black text-amber-800 text-sm">
                              {toLocalizedDigits(p.bhav_house, language)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: RULING PLANETS & HORARY */}
            {activeTab === "ruling_horary" && (
              <div className="space-y-8 fade-in">
                {/* Retrograde Filter Engine Card */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 shadow-xs space-y-2">
                    <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>{ui.fruitfulRPHeading}</span>
                    </div>
                    <p className="text-xs text-emerald-800/80 leading-relaxed">
                      {ui.fruitfulRPDesc}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {result.ruling_planets_dob.fruitful_planets?.map((fp) => (
                        <span key={`fp-${fp}`} className="px-3 py-1 rounded-lg text-xs font-black bg-emerald-600 text-white shadow-2xs">
                          {translateKPPlanet(fp, language)} ✓
                        </span>
                      ))}
                      {(!result.ruling_planets_dob.fruitful_planets || result.ruling_planets_dob.fruitful_planets.length === 0) && (
                        <span className="text-xs text-slate-500">{ui.noneText}</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 shadow-xs space-y-2">
                    <div className="flex items-center gap-2 text-rose-900 font-extrabold text-sm">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span>{ui.discardedRPHeading}</span>
                    </div>
                    <p className="text-xs text-rose-800/80 leading-relaxed">
                      {ui.discardedRPDesc}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {result.ruling_planets_dob.discarded_planets?.map((dp) => (
                        <span key={`dp-${dp}`} className="px-3 py-1 rounded-lg text-xs font-black bg-rose-600 text-white shadow-2xs">
                          {translateKPPlanet(dp, language)} ✕
                        </span>
                      ))}
                      {(!result.ruling_planets_dob.discarded_planets || result.ruling_planets_dob.discarded_planets.length === 0) && (
                        <span className="text-xs text-emerald-700 font-semibold">{ui.noPlanetsDiscarded}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Dual Side-by-Side RP Tables */}
                <div>
                  <div className="mb-4">
                    <h2 className="text-xl font-extrabold text-slate-900">{ui.rpHeading}</h2>
                    <p className="text-xs text-slate-600 mt-0.5">{ui.rpSubheading}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Table 1: Ruling Planets at Birth (DOB) */}
                    <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
                      <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 text-white">
                        <h3 className="text-sm font-extrabold tracking-wide">{ui.rpDobTitle}</h3>
                      </div>
                      <div className="p-4 divide-y divide-slate-100 text-xs">
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.lagnaSignLord}</span>
                          <span className="font-extrabold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                            {translateKPPlanet(result.ruling_planets_dob.lagna_rashi_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.lagnaStarLord}</span>
                          <span className="font-extrabold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                            {translateKPPlanet(result.ruling_planets_dob.lagna_nakshatra_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.lagnaSubLord}</span>
                          <span className="font-extrabold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                            {translateKPPlanet(result.ruling_planets_dob.lagna_sub_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.moonSignLord}</span>
                          <span className="font-extrabold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                            {translateKPPlanet(result.ruling_planets_dob.moon_rashi_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.moonStarLord}</span>
                          <span className="font-extrabold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                            {translateKPPlanet(result.ruling_planets_dob.moon_nakshatra_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.moonSubLord}</span>
                          <span className="font-extrabold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                            {translateKPPlanet(result.ruling_planets_dob.moon_sub_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.dayLordLabel}</span>
                          <span className="font-extrabold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                            {translateKPPlanet(result.ruling_planets_dob.day_lord, language)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Table 2: Ruling Planets at Casting Time */}
                    <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
                      <div className="bg-gradient-to-r from-slate-700 to-slate-800 px-5 py-3 text-white">
                        <h3 className="text-sm font-extrabold tracking-wide">{ui.rpCastingTitle}</h3>
                      </div>
                      <div className="p-4 divide-y divide-slate-100 text-xs">
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.lagnaSignLord}</span>
                          <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                            {translateKPPlanet(result.ruling_planets_casting.lagna_rashi_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.lagnaStarLord}</span>
                          <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                            {translateKPPlanet(result.ruling_planets_casting.lagna_nakshatra_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.lagnaSubLord}</span>
                          <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                            {translateKPPlanet(result.ruling_planets_casting.lagna_sub_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.moonSignLord}</span>
                          <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                            {translateKPPlanet(result.ruling_planets_casting.moon_rashi_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.moonStarLord}</span>
                          <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                            {translateKPPlanet(result.ruling_planets_casting.moon_nakshatra_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.moonSubLord}</span>
                          <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                            {translateKPPlanet(result.ruling_planets_casting.moon_sub_lord, language)}
                          </span>
                        </div>
                        <div className="py-2.5 flex justify-between items-center">
                          <span className="font-semibold text-slate-600">{ui.dayLordLabel}</span>
                          <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                            {translateKPPlanet(result.ruling_planets_casting.day_lord, language)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: ASPECTS & BADHAKA */}
            {activeTab === "aspects_badhaka" && (
              <div className="space-y-8 fade-in">
                {/* Badhaka & Maraka Card */}
                {result.badhaka_maraka && (
                  <div className="bg-white rounded-2xl border border-amber-200/90 p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-amber-600" />
                        <h3 className="text-base font-extrabold text-slate-900">{ui.badhakaTitle}</h3>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                        {ui.ascendantTypeLabel}: {translateKPAscendantType(result.badhaka_maraka.ascendant_type, language)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Badhaka details */}
                      <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 space-y-2">
                        <div className="text-xs font-bold text-amber-900 uppercase">
                          {ui.badhakaHouseLabel}: {toLocalizedDigits(result.badhaka_maraka.badhaka_house, language)} ({translateKPSign(result.badhaka_maraka.badhaka_sign, language)})
                        </div>
                        <div className="text-xs text-slate-700">
                          <strong>{ui.badhakaLordLabel}:</strong> {translateKPPlanet(result.badhaka_maraka.badhaka_lord, language)}
                        </div>
                        <div className="text-xs text-slate-700">
                          <strong>{ui.badhakaConnectedLabel}:</strong>{" "}
                          {result.badhaka_maraka.badhaka_planets.length > 0
                            ? result.badhaka_maraka.badhaka_planets.map(p => translateKPPlanet(p, language)).join(", ")
                            : ui.noneText}
                        </div>
                      </div>

                      {/* Maraka details */}
                      <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-200 space-y-2">
                        <div className="text-xs font-bold text-rose-900 uppercase">
                          {ui.marakaHousesHeading}
                        </div>
                        <div className="text-xs text-slate-700">
                          <strong>{ui.marakaLordsLabel}:</strong> {result.badhaka_maraka.maraka_lords.map(p => translateKPPlanet(p, language)).join(", ")}
                        </div>
                        <div className="text-xs text-slate-700">
                          <strong>{ui.marakaConnectedLabel}:</strong>{" "}
                          {result.badhaka_maraka.maraka_planets.length > 0
                            ? result.badhaka_maraka.maraka_planets.map(p => translateKPPlanet(p, language)).join(", ")
                            : ui.noneText}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                      💡 {result.badhaka_maraka.notes}
                    </p>
                  </div>
                )}

                {/* KP Western Angular Aspects Table */}
                <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">{ui.aspectsTitle}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{ui.aspectsSubheading}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-600">
                      {toLocalizedDigits(result.aspects?.length || 0, language)} {ui.aspectsDetected}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100/75 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">{ui.colPlanetsInvolved}</th>
                          <th className="py-3 px-4">{ui.colAspect}</th>
                          <th className="py-3 px-4">{ui.colAngle}</th>
                          <th className="py-3 px-4">{ui.colOrb}</th>
                          <th className="py-3 px-4">{ui.colNature}</th>
                          <th className="py-3 px-4">{ui.colSignificance}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {result.aspects?.map((asp, idx) => (
                          <tr key={`aspect-${asp.planet_1}-${asp.planet_2}-${idx}`} className="hover:bg-amber-50/50 transition-colors">
                            <td className="py-3 px-4 font-extrabold text-slate-900 whitespace-nowrap">
                              {translateKPPlanet(asp.planet_1, language)} ↔ {translateKPPlanet(asp.planet_2, language)}
                            </td>
                            <td className="py-3 px-4 font-bold text-amber-800 whitespace-nowrap">
                              <span className="mr-1 text-sm font-black">{asp.aspect_symbol}</span>
                              <span>{translateKPAspectName(asp.aspect_name, language)}</span>
                            </td>
                            <td className="py-3 px-4 font-mono font-medium text-slate-700 whitespace-nowrap">
                              {toLocalizedDigits(asp.angle_degrees.toFixed(2), language)}°
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                              ±{toLocalizedDigits(asp.orb_degrees.toFixed(2), language)}°
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  asp.nature === "Harmonious"
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : "bg-rose-50 text-rose-800 border border-rose-200"
                                }`}
                              >
                                {translateKPAspectNature(asp.nature, language)}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-slate-600 leading-relaxed min-w-[280px]">
                              {asp.significance}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: DASHA & REMEDIES */}
            {activeTab === "remedies" && (
              <div className="space-y-8 fade-in">
                {/* 43-Day Lal Kitab & Vedic Remedies Dashboard */}
                <div>
                  <div className="mb-4">
                    <h2 className="text-xl font-extrabold text-slate-900">{ui.remediesDashboardTitle}</h2>
                    <p className="text-xs text-slate-600 mt-0.5">{ui.remediesDashboardSubheading}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {result.remedies?.map((rem) => (
                      <div
                        key={`rem-${rem.planet}-${rem.house_involved}`}
                        className="bg-white rounded-2xl border border-amber-200/90 p-5 shadow-xs space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Flame className="w-5 h-5 text-amber-500" />
                            <h3 className="text-sm font-black text-slate-900">
                              {translateKPPlanet(rem.planet, language)} {ui.remedySuffix}
                            </h3>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                            {ui.afflictedHousePrefix} {toLocalizedDigits(rem.house_involved, language)}
                          </span>
                        </div>

                        <div className="text-xs text-slate-600">
                          <strong>{ui.problemSymptomLabel}:</strong> {rem.problem}
                        </div>

                        <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200/80 text-xs text-amber-950 space-y-1">
                          <strong className="block text-amber-900 font-extrabold">{ui.lalKitabUpayaHeading}:</strong>
                          <p className="leading-relaxed">{rem.lal_kitab_upaya}</p>
                        </div>

                        <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-200/60 text-xs text-indigo-950 space-y-1">
                          <strong className="block text-indigo-900 font-extrabold">{ui.vedicMantraHeading}:</strong>
                          <p className="font-serif italic leading-relaxed">{rem.vedic_mantra}</p>
                        </div>

                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-700">
                          <strong>{ui.recommendedCharityHeading}:</strong> {rem.charity_recommendation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vimshottari Dasha 3-Tier Drilldown Timeline */}
                <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
                    <h3 className="text-base font-extrabold text-slate-900">{ui.dashaHeading}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{ui.dashaSubheading}</p>
                  </div>

                  <div className="p-4 sm:p-6 space-y-4">
                    {result.dashas?.map((md: KPDashaPeriod) => {
                      const isMDExpanded = expandedMD === md.lord;
                      const isInsightExpanded = expandedInsightMD === md.lord;
                      const insight =
                        KP_LOCALIZED_DASHA_INSIGHTS[md.lord]?.[language] ||
                        md.insight ||
                        KP_LOCALIZED_DASHA_INSIGHTS[md.lord]?.["en"];

                      return (
                        <div
                          key={`md-${md.lord}`}
                          className={`rounded-2xl border transition-all overflow-hidden ${
                            md.is_current
                              ? "border-amber-400 bg-amber-50/30 shadow-md ring-1 ring-amber-400/50"
                              : "border-slate-200 bg-white shadow-xs"
                          }`}
                        >
                          {/* Mahadasha Header */}
                          <div className="p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 bg-white">
                            <button
                              type="button"
                              onClick={() => setExpandedMD(isMDExpanded ? null : md.lord)}
                              className="flex items-center gap-2.5 text-left hover:opacity-80 press transition-opacity"
                            >
                              {isMDExpanded ? (
                                <ChevronDown className="w-4 h-4 text-amber-600 shrink-0" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm sm:text-base font-extrabold text-slate-900">
                                    {translateKPPlanet(md.lord, language)} {ui.mahadashaTitle}
                                  </span>
                                  <span className="text-xs font-semibold text-slate-500">
                                    ({translateKPDuration(md.duration, language)})
                                  </span>
                                  {md.is_current && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-xs animate-pulse">
                                      <Sparkles className="w-2.5 h-2.5" />
                                      <span>{ui.activeStatus}</span>
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                                  {toLocalizedDigits(md.start_date, language)} → {toLocalizedDigits(md.end_date, language)}
                                </div>
                              </div>
                            </button>

                            {/* Action Buttons: Insights toggle */}
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedInsightMD(isInsightExpanded ? null : md.lord)
                                }
                                className={`text-xs font-bold px-3 py-1.5 rounded-lg border press transition-all ${
                                  isInsightExpanded
                                    ? "bg-amber-100 text-amber-900 border-amber-300"
                                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                                }`}
                              >
                                {isInsightExpanded ? ui.hideInsightsBtn : ui.viewInsightsBtn}
                              </button>
                            </div>
                          </div>

                          {/* Expandable Dasha Insights Card */}
                          {isInsightExpanded && insight && (
                            <div className="p-4 sm:p-5 bg-gradient-to-br from-amber-50/60 to-orange-50/40 border-t border-amber-200/80 space-y-4 text-xs">
                              <div className="space-y-1">
                                <span className="font-bold text-amber-900 uppercase tracking-wide text-[11px]">
                                  {ui.overviewTitle}
                                </span>
                                <p className="text-slate-700 leading-relaxed">{insight.overview}</p>
                              </div>

                              <div className="space-y-1">
                                <span className="font-bold text-amber-900 uppercase tracking-wide text-[11px]">
                                  {ui.careerWealthTitle}
                                </span>
                                <p className="text-slate-700 leading-relaxed">
                                  {insight.career_and_wealth}
                                </p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                                <div className="bg-white/80 p-3 rounded-xl border border-emerald-200">
                                  <span className="font-bold text-emerald-800 flex items-center gap-1.5 mb-1.5">
                                    <Check className="w-3.5 h-3.5" />
                                    {ui.favorableTitle}
                                  </span>
                                  <ul className="space-y-1 text-slate-600 list-disc list-inside">
                                    {insight.favorable_actions?.map((item: string, idx: number) => (
                                      <li key={idx} className="leading-tight">
                                        {item}
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div className="bg-white/80 p-3 rounded-xl border border-rose-200">
                                  <span className="font-bold text-rose-800 flex items-center gap-1.5 mb-1.5">
                                    <X className="w-3.5 h-3.5" />
                                    {ui.cautionsTitle}
                                  </span>
                                  <ul className="space-y-1 text-slate-600 list-disc list-inside">
                                    {insight.cautions_and_pitfalls?.map((item: string, idx: number) => (
                                      <li key={idx} className="leading-tight">
                                        {item}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Antardasha (AD) List */}
                          {isMDExpanded && md.sub_periods && (
                            <div className="border-t border-slate-200 p-3 sm:p-4 bg-slate-50/60 space-y-2">
                              {md.sub_periods.map((ad: KPDashaPeriod) => {
                                const isADExpanded = expandedAD === ad.lord;
                                return (
                                  <div
                                    key={`ad-${md.lord}-${ad.lord}`}
                                    className={`rounded-xl border transition-all ${
                                      ad.is_current
                                        ? "border-amber-400 bg-amber-50/60 shadow-xs"
                                        : "border-slate-200 bg-white"
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => setExpandedAD(isADExpanded ? null : ad.lord)}
                                      className="w-full p-2.5 sm:p-3 flex items-center justify-between text-left text-xs"
                                    >
                                      <div className="flex items-center gap-2">
                                        {isADExpanded ? (
                                          <ChevronDown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                        ) : (
                                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        )}
                                        <span className="font-bold text-slate-800">
                                          {translateKPPlanet(ad.lord, language)} {ui.antardashaTitle}
                                        </span>
                                        {ad.is_current && (
                                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-500 text-white">
                                            {ui.activeStatus}
                                          </span>
                                        )}
                                      </div>
                                      <div className="font-mono text-[11px] text-slate-500">
                                        {toLocalizedDigits(ad.start_date, language)} → {toLocalizedDigits(ad.end_date, language)} ({translateKPDuration(ad.duration, language)})
                                      </div>
                                    </button>

                                    {/* Pratyantardasha (PD) List */}
                                    {isADExpanded && ad.sub_periods && (
                                      <div className="border-t border-slate-100 p-2 sm:p-3 bg-slate-50/80">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                          {ad.sub_periods.map((pd: KPDashaPeriod) => (
                                            <div
                                              key={`pd-${md.lord}-${ad.lord}-${pd.lord}`}
                                              className={`p-2 rounded-lg border text-xs flex justify-between items-center ${
                                                pd.is_current
                                                  ? "bg-amber-100/80 border-amber-400 font-bold"
                                                  : "bg-white border-slate-200"
                                              }`}
                                            >
                                              <span className="flex items-center gap-1 font-semibold text-slate-800">
                                                <span>{translateKPPlanet(pd.lord, language)}</span>
                                                {pd.is_current && (
                                                  <span className="text-[9px] font-black text-amber-700">
                                                    {ui.activeDot}
                                                  </span>
                                                )}
                                              </span>
                                              <span className="font-mono text-[10px] text-slate-500">
                                                {toLocalizedDigits(pd.start_date, language)}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 8: KP CANON SCRIPTS, 50 QUERIES, RP PINPOINT, PRAVESH & ROTATION */}
            {activeTab === "canon_tools" && result.kp_extensions && (
              <div className="fade-in">
                <KpCanonExtensionsPanel
                  extensions={result.kp_extensions}
                  language={language === "bn" || language === "hi" ? language : "en"}
                  focusedQueryKey={focusedTopic || undefined}
                />
              </div>
            )}
          </div>
        )}
      </main>

      <FeatureCoinModal
        open={coinModalOpen}
        onClose={() => setCoinModalOpen(false)}
        featureName={kpFeature?.name || ui.featureName}
        requiredCoins={kpFeature?.coins ?? 20}
        walletBalance={walletBalance}
        reason={coinModalReason}
        language={language}
      />

      <SiteFooter />
    </div>
  );
}
