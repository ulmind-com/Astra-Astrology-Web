"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  Sliders,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Star,
  Globe,
  ArrowRight,
  User,
  Gem,
  Palette,
  Eye,
  RotateCcw,
  Languages,
  Compass,
  RefreshCw,
  Trees,
  Scroll,
  BookOpen,
  Award,
  ShieldAlert,
  Flame,
  Briefcase,
  Heart,
  Shield,
  Zap,
  Activity,
  Radio,
  Layers,
  Info,
  Search,
  HelpCircle,
  Check,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui";
import { astrologyApi } from "@/lib/api";
import { FeaturePdfButton } from "@/components/reports/feature-pdf-button";
import { endpoints } from "@/lib/api/endpoints";
import {
  BirthPlaceField,
  type SelectedPlace,
} from "@/components/astrology/birth-place-field";
import { PanchangStrip } from "@/components/astrology/panchang-strip";
import { NakshatraTechniquesPanel } from "@/components/astrology/nakshatra-techniques-panel";
import {
  AbhijitKalachakraCard,
  KPNakshatraProfileCard,
  KalapurushaBodyNamaksharSection,
  OtherPlanetNakshatrasCard,
  PanchakAlertCard,
  PartnerStarCompatibilityCard,
  ThirtyDayTaraCalendarCard,
} from "@/components/astrology/nakshatra-advanced-sections";
import { saveKundliPrefill, saveMatchingPrefill } from "@/lib/kundli-prefill";
import { buildSelectedPlaceFallback, saveReportPrefill } from "@/lib/report-prefill";
import { ClientRulesPanel } from "@/components/astrology/client-rules-panel";
import { CalculationDetails } from "@/components/astrology/calculation-details";
import { NakshatraWheel } from "@/components/astrology/nakshatra-wheel";
import { KundaliChart } from "@/components/astrology/kundali-chart";
import { NAKSHATRA_UI_TEXTS } from "@/lib/nakshatra-translations";
import {
  NAKSHATRA_STEPS,
  NAKSHATRA_ASTROTALK_GUIDE,
  ALL_27_NAKSHATRAS,
  NAKSHATRA_RELATED_TOOLS,
  NAKSHATRA_FAQS,
} from "@/lib/nakshatra-guide-data";
import {
  toLocalizedDigits,
  translatePlanetName,
  translateRashiName,
  translateNakshatraName,
} from "@/lib/kundli-translations";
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
  ChartStyleType,
  NakshatraCalculatePayload,
  NakshatraCalculateResult,
  UserProfile,
  UserPublic,
} from "@/types";

export default function NakshatraCalculatorPage() {
  const router = useRouter();
  const { user, isSignedIn } = useAuth();
  const { data: profile } = useProfile({ enabled: isSignedIn });
  const { getFeature, checkAccess, walletBalance, refresh: refreshWallet } = useFeaturePricing();
  const nakshatraFeature = getFeature("nakshatra_calculator");
  const [coinModalOpen, setCoinModalOpen] = React.useState(false);
  const [coinModalReason, setCoinModalReason] = React.useState<"unauthorized" | "insufficient_coins" | "disabled">("insufficient_coins");

  // Tab & Chart Style State
  const [activeTab, setActiveTab] = React.useState<"core" | "panchang" | "gandanta_dasha" | "tarabala" | "traits">("core");
  const [chartStyle, setChartStyle] = React.useState<ChartStyleType>("north_indian");

  // Centralized Language state: 'bn' (Bengali), 'en' (English), 'hi' (Hindi)
  const { language, setLanguage } = useLanguage();
  const ui = NAKSHATRA_UI_TEXTS[language];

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
  const [unknownTime, setUnknownTime] = React.useState(false);

  // Place & Coordinates
  // `selectedPlace` is the authoritative source for coordinates and timezone. It is
  // only ever set from a geocoded result, so a typed string can no longer be
  // submitted against the old Kolkata fallback.
  const [place, setPlace] = React.useState("");
  const [selectedPlace, setSelectedPlace] = React.useState<SelectedPlace | null>(null);
  const [placeTouched, setPlaceTouched] = React.useState(false);
  const [latitude, setLatitude] = React.useState<number | null>(null);
  const [longitude, setLongitude] = React.useState<number | null>(null);
  // Manual offset, used only when no place has been resolved.
  const [timezone, setTimezone] = React.useState("5.5");

  const handlePlaceSelected = React.useCallback((next: SelectedPlace | null) => {
    setSelectedPlace(next);
    if (!next) {
      setPlace("");
      setLatitude(null);
      setLongitude(null);
      return;
    }
    setPlace(next.place);
    setLatitude(next.latitude);
    setLongitude(next.longitude);
    if (next.timezoneOffset != null) setTimezone(String(next.timezoneOffset));
  }, []);
  const [ayanamsa, setAyanamsa] = React.useState<AyanamsaType>("lahiri");
  const [nodeType, setNodeType] = React.useState<"mean" | "true">("mean");
  const [showAdvance, setShowAdvance] = React.useState(false);

  // Astrotalk Redesign States
  const [expandedHero, setExpandedHero] = React.useState(false);
  const [nakshatraSearch, setNakshatraSearch] = React.useState("");
  const [selectedLordFilter, setSelectedLordFilter] = React.useState<string>("all");
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);
  const [openGuideCardId, setOpenGuideCardId] = React.useState<string | null>("ashwini");

  const filteredNakshatras = React.useMemo(() => {
    return ALL_27_NAKSHATRAS.filter((item) => {
      const q = nakshatraSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.en.toLowerCase().includes(q) ||
        item.name.bn.toLowerCase().includes(q) ||
        item.name.hi.toLowerCase().includes(q) ||
        item.lord.en.toLowerCase().includes(q) ||
        item.lord.bn.toLowerCase().includes(q) ||
        item.lord.hi.toLowerCase().includes(q) ||
        item.personality.en.toLowerCase().includes(q) ||
        item.career.en.toLowerCase().includes(q);

      const matchesLord =
        selectedLordFilter === "all" ||
        item.lord.en.toLowerCase() === selectedLordFilter.toLowerCase();

      return matchesSearch && matchesLord;
    });
  }, [nakshatraSearch, selectedLordFilter]);

  // Loading & Result
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<NakshatraCalculateResult | null>(null);

  const resultsRef = React.useRef<HTMLDivElement>(null);
  const hasAutoFilled = React.useRef(false);
  const lastPayloadRef = React.useRef<NakshatraCalculatePayload | null>(null);

  // Note: Language switching must NOT re-trigger `astrologyApi.calculateNakshatra`
  // automatically (that caused duplicate 10-coin charges). `handleLanguageSwitch`
  // updates translations instantaneously from `result.translations` and localized fields.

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
            const rawHour = parseInt(timeMatch[1], 10);
            const rawMin = timeMatch[2];
            const rawSec = timeMatch[3] || "00";
            const periodStr = timeMatch[4]?.toUpperCase() as "AM" | "PM" | undefined;

            if (periodStr) {
              setHour(String(rawHour).padStart(2, "0"));
              setMinute(rawMin);
              setSecond(rawSec);
              setPeriod(periodStr);
            } else {
              if (rawHour >= 12) {
                setPeriod("PM");
                const h12 = rawHour > 12 ? rawHour - 12 : 12;
                setHour(String(h12).padStart(2, "0"));
              } else {
                setPeriod("AM");
                const h12 = rawHour === 0 ? 12 : rawHour;
                setHour(String(h12).padStart(2, "0"));
              }
              setMinute(rawMin);
              setSecond(rawSec);
            }
          }
        }

        const placeName = b.place || [b.city, b.state, b.country].filter(Boolean).join(", ");
        if (placeName) {
          setPlace(placeName);
        }
        if (b.latitude != null && b.longitude != null) {
          setLatitude(Number(b.latitude));
          setLongitude(Number(b.longitude));
        }
        if (b.timezone != null) {
          setTimezone(String(b.timezone));
        }
      }
    },
    [],
  );

  React.useEffect(() => {
    if (isSignedIn && profile && !hasAutoFilled.current) {
      populateFromProfileData(profile, user);
      hasAutoFilled.current = true;
    } else if (user && !name && !hasAutoFilled.current) {
      setName(user.full_name || user.first_name || "");
    }
  }, [isSignedIn, profile, user, name, populateFromProfileData]);

  // Reset Form
  const handleResetForm = () => {
    setName("");
    setGender("male");
    setDay("");
    setMonth("");
    setYear("");
    setHour("");
    setMinute("");
    setSecond("");
    setPeriod("PM");
    setUnknownTime(false);
    setPlace("");
    setLatitude(null);
    setLongitude(null);
    setTimezone("5.5");
    setResult(null);
    toast.info(language === "bn" ? "ফর্ম খালি করা হয়েছে।" : language === "hi" ? "फ़ॉर्म साफ़ कर दिया गया है।" : "Form cleared.");
  };

  // Re-sync with Profile
  const handleReloadFromProfile = () => {
    if (profile) {
      populateFromProfileData(profile, user);
      toast.success(
        language === "bn"
          ? "প্রোফাইল থেকে তথ্য পুনরায় লোড করা হয়েছে।"
          : language === "hi"
          ? "प्रोफ़ाइल से विवरण पुनः लोड किया गया।"
          : "Loaded details from your profile.",
      );
    }
  };

  // Input formatting & auto-advance navigation handlers
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    prevRef?: React.RefObject<HTMLInputElement | null>,
  ) => {
    if (e.key === "Backspace" && (e.target as HTMLInputElement).value === "" && prevRef?.current) {
      prevRef.current.focus();
    }
  };

  const handleDayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 31) val = "31";
    setDay(val);
    if (val.length === 2 && monthRef.current) {
      monthRef.current.focus();
    }
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 12) val = "12";
    setMonth(val);
    if (val.length === 2 && yearRef.current) {
      yearRef.current.focus();
    }
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 4) val = val.slice(0, 4);
    setYear(val);
    if (val.length === 4 && hourRef.current) {
      hourRef.current.focus();
    }
  };

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 12) val = "12";
    setHour(val);
    if (val.length === 2 && minuteRef.current) {
      minuteRef.current.focus();
    }
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 59) val = "59";
    setMinute(val);
    if (val.length === 2 && secondRef.current) {
      secondRef.current.focus();
    }
  };

  const handleSecondChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 2) val = val.slice(0, 2);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 59) val = "59";
    setSecond(val);
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Mandatory Date of Birth validation
    const d = parseInt(day, 10);
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);

    if (!day || isNaN(d) || d < 1 || d > 31) {
      toast.error(language === "bn" ? "সঠিক জন্ম দিন (১-৩১) লিখুন।" : language === "hi" ? "मान्य जन्म दिन (1-31) दर्ज करें।" : "Enter a valid birth day (1-31).");
      dayRef.current?.focus();
      return;
    }
    if (!month || isNaN(m) || m < 1 || m > 12) {
      toast.error(language === "bn" ? "সঠিক জন্ম মাস (১-১২) লিখুন।" : language === "hi" ? "मान्य जन्म माह (1-12) दर्ज करें।" : "Enter a valid birth month (1-12).");
      monthRef.current?.focus();
      return;
    }
    if (!year || isNaN(y) || y < 1800 || y > 2100) {
      toast.error(language === "bn" ? "সঠিক জন্ম বছর (১৮০০-২১০০) লিখুন।" : language === "hi" ? "मान्य जन्म वर्ष (1800-2100) दर्ज करें।" : "Enter a valid 4-digit birth year (1800-2100).");
      yearRef.current?.focus();
      return;
    }

    // 2. Optional Birth Time handling (defaulting to 12:00 PM if omitted or unknownTime is checked)
    let parsedHour = 12;
    let parsedMinute = 0;
    let parsedSecond = 0;
    let effectivePeriod: "AM" | "PM" = "PM";

    if (!unknownTime && hour.trim() !== "") {
      parsedHour = parseInt(hour, 10) || 12;
      parsedMinute = parseInt(minute, 10) || 0;
      parsedSecond = parseInt(second, 10) || 0;
      effectivePeriod = period;
    }

    // 3. Location. A typed name is not enough: without a geocoded selection the
    // chart would silently fall back to Kolkata, which shifts the ascendant and
    // every house placement the nakshatra techniques are evaluated against.
    if (!selectedPlace && (latitude === null || longitude === null)) {
      setPlaceTouched(true);
      toast.error(
        language === "bn"
          ? "অনুগ্রহ করে তালিকা থেকে জন্মস্থান বেছে নিন — সঠিক লগ্ন ও সময়াঞ্চলের জন্য এটি প্রয়োজন"
          : language === "hi"
          ? "कृपया सूची से जन्म स्थान चुनें — सही लग्न एवं समय क्षेत्र हेतु यह आवश्यक है"
          : "Please choose your birth place from the list — the ascendant and timezone depend on it"
      );
      return;
    }

    const placeName = (selectedPlace?.place || place).trim();
    const lat = selectedPlace?.latitude ?? (latitude as number);
    const lon = selectedPlace?.longitude ?? (longitude as number);
    const tz = parseFloat(timezone) || 5.5;

    const payload: NakshatraCalculatePayload = {
      name: name.trim() || "Seeker",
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
      // The offset is a fallback only. With a zone name the backend resolves the
      // exact offset at the birth instant, covering daylight saving and history.
      timezone: tz,
      timezone_name: selectedPlace?.timezoneName ?? null,
      ayanamsa,
      language,
      unknown_time: unknownTime,
      node_type: nodeType,
    };

    const access = checkAccess("nakshatra_calculator");
    if (!access.allowed) {
      if (access.reason === "disabled") {
        toast.error(
          language === "bn"
            ? "নক্ষত্র ক্যালকুলেটর ফিচারটি বর্তমানে বন্ধ রাখা হয়েছে।"
            : "Nakshatra calculator feature is temporarily unavailable.",
        );
        return;
      }
      setCoinModalReason(access.reason || "insufficient_coins");
      setCoinModalOpen(true);
      return;
    }

    lastPayloadRef.current = payload;
    setLoading(true);
    try {
      const resp = await astrologyApi.calculateNakshatra(payload);
      setResult(resp);
      if (access.requiredCoins > 0) {
        toast.success(
          language === "bn"
            ? `আপনার জন্ম নক্ষত্র নির্ণয় সম্পন্ন হয়েছে! (${access.requiredCoins} কয়েন খরচ হয়েছে)`
            : `Nakshatra calculated! (${access.requiredCoins} coins used)`,
        );
        refreshWallet();
      } else {
        toast.success(
          language === "bn"
            ? `আপনার জন্ম নক্ষত্র: ${resp.nakshatra_name_bn} (পদ ${resp.pada})`
            : language === "hi"
            ? `आपका जन्म नक्षत्र: ${resp.nakshatra_name_hi} (पद ${resp.pada})`
            : `Calculated Birth Star: ${resp.nakshatra_name_en} (Pada ${resp.pada})`,
        );
      }

      // Smooth scroll to results
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err: any) {
      if (err?.code === "insufficient_coins") {
        setCoinModalReason("insufficient_coins");
        setCoinModalOpen(true);
      } else if (err?.code === "authentication_required" || err?.status === 401) {
        setCoinModalReason("unauthorized");
        setCoinModalOpen(true);
      } else {
        const msg = err?.message || "Failed to calculate Birth Star. Please try again.";
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // Switch language instantly without network round-trip using result translations
  const handleLanguageSwitch = (newLang: AstrologyLanguage) => {
    setLanguage(newLang);
    if (lastPayloadRef.current) {
      lastPayloadRef.current = { ...lastPayloadRef.current, language: newLang };
    }
    if (result && result.translations && result.translations[newLang]) {
      const t = result.translations[newLang];
      setResult((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          selected_language: newLang,
          symbol: t.symbol,
          deity: t.deity,
          sacred_tree: t.sacred_tree,
          current_namakshar: t.current_namakshar,
          avakahada: {
            ...prev.avakahada,
            gana: t.gana,
            yoni: t.yoni,
            yoni_animal: t.yoni,
            nadi: t.nadi,
            varna: t.varna,
            vashya: t.vashya,
            tatva: t.tatva,
            paya: t.paya,
          },
          tarabala: (prev.tarabala || []).map((item) => ({
            ...item,
            tara_name:
              newLang === "bn"
                ? item.tara_name_bn || item.tara_name
                : newLang === "hi"
                ? item.tara_name_hi || item.tara_name
                : item.tara_name_en || item.tara_name,
            significance:
              newLang === "bn"
                ? item.significance_bn || item.significance
                : newLang === "hi"
                ? item.significance_hi || item.significance
                : item.significance_en || item.significance,
          })),
          traits: {
            ...prev.traits,
            overview: t.overview,
            strengths: t.strengths,
            cautions_and_pitfalls: t.cautions_and_pitfalls,
            beneficial_actions_and_remedies: t.beneficial_actions_and_remedies,
            career_fields: t.career_fields,
            lucky_color: t.lucky_color,
            lucky_gemstone: t.lucky_gemstone,
            ruling_deity: t.deity,
            symbol: t.symbol,
            sacred_tree: t.sacred_tree,
          },
        };
      });
    }
  };

  // Hand off Nakshatra & Birth Chart context cleanly to /ai-astrologer
  const handleAskAiAboutNakshatra = React.useCallback(() => {
    if (!result) return;
    const p = lastPayloadRef.current;
    let h24 = Number(p?.hour ?? 12);
    if (p?.period === "PM" && h24 < 12) h24 += 12;
    else if (p?.period === "AM" && h24 === 12) h24 = 0;

    const birthDetails = {
      name: result.name || "Seeker",
      gender: (p?.gender || "male") as "male" | "female" | "other",
      day: p?.day ?? 1,
      month: p?.month ?? 1,
      year: p?.year ?? 2000,
      hour: h24,
      minute: p?.minute ?? 0,
      place: result.birth_place || "Kolkata",
      lat: result.latitude,
      lon: result.longitude,
      timezone: result.timezone,
      timezone_name: p?.timezone_name ?? undefined,
    };

    const kundliContext = {
      source_tool: "nakshatra_calculator",
      nakshatra: {
        name_en: result.nakshatra_name_en,
        name_bn: result.nakshatra_name_bn,
        name_hi: result.nakshatra_name_hi,
        pada: result.pada,
        star_lord: result.star_lord,
        kp_sub_lord: result.kp_sub_lord,
        rashi: result.rashi_name_en,
        ascendant_rashi: result.ascendant_rashi_name_en,
        ascendant_nakshatra: result.ascendant_nakshatra_name,
        gandanta: result.gandanta,
        pushkara: result.pushkara,
        dasha_balance: result.dasha_balance,
        avakahada: result.avakahada,
        panchak_status: result.panchak_status,
        abhijit_status: result.abhijit_status,
      },
      planets: result.planets || [],
    };

    const label = `${birthDetails.name} • ${result.nakshatra_name_en} (Pada ${result.pada})`;
    try {
      sessionStorage.setItem(
        "astra_kundli_ai_context",
        JSON.stringify({ birthDetails, kundliContext, label }),
      );
      router.push(`/ai-astrologer?source=kundli&k=${result.nakshatra_index}-${result.pada}`);
    } catch {
      toast.error(
        language === "bn"
          ? "AI চ্যাট খুলতে সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন"
          : language === "hi"
          ? "AI चैट खोलने में समस्या आई, कृपया पुनः प्रयास करें"
          : "Could not open AI Astrologer with this Nakshatra.",
      );
    }
  }, [result, language, router]);

  const buildCrossToolBirthData = React.useCallback(() => {
    const p = lastPayloadRef.current;
    const rawHour = Number(p?.hour ?? 12);
    let hour12 = rawHour;
    let period12: "AM" | "PM" = p?.period === "PM" ? "PM" : "AM";
    if (p?.period === "24H") {
      period12 = rawHour >= 12 ? "PM" : "AM";
      hour12 = rawHour % 12 || 12;
    } else if (hour12 === 0) {
      hour12 = 12;
      period12 = "AM";
    } else if (hour12 > 12) {
      hour12 = hour12 % 12;
      period12 = "PM";
    }
    const placeObj =
      selectedPlace ??
      buildSelectedPlaceFallback({
        place: result?.birth_place || p?.place,
        latitude: result?.latitude ?? p?.latitude,
        longitude: result?.longitude ?? p?.longitude,
        timezone: result?.timezone ?? p?.timezone,
        timezoneName: p?.timezone_name ?? null,
      });
    return {
      name: result?.name || p?.name || "Seeker",
      gender: (p?.gender as "male" | "female" | "other") || "male",
      day: p?.day ?? 1,
      month: p?.month ?? 1,
      year: p?.year ?? 2000,
      hour12,
      minute: p?.minute ?? 0,
      period12,
      timeKnown: !(p?.unknown_time ?? false),
      placeObj,
    };
  }, [result, selectedPlace]);

  const handleOpenPrefilledKundli = React.useCallback(() => {
    const d = buildCrossToolBirthData();
    saveKundliPrefill({
      name: d.name,
      gender: d.gender,
      day: d.day,
      month: d.month,
      year: d.year,
      time: d.timeKnown ? { hour: d.hour12, minute: d.minute, period: d.period12 } : null,
      place: d.placeObj,
    });
    router.push("/kundli");
  }, [buildCrossToolBirthData, router]);

  const handleOpenPrefilledMatching = React.useCallback(() => {
    const d = buildCrossToolBirthData();
    saveMatchingPrefill({
      name: d.name,
      gender: d.gender,
      day: d.day,
      month: d.month,
      year: d.year,
      time: d.timeKnown ? { hour: d.hour12, minute: d.minute, period: d.period12 } : null,
      place: d.placeObj,
    });
    router.push("/kundli-matching");
  }, [buildCrossToolBirthData, router]);

  const handleOpenPrefilledPdfReport = React.useCallback(() => {
    const d = buildCrossToolBirthData();
    saveReportPrefill({
      targetSlug: "kundli-report",
      person: {
        name: d.name,
        gender: d.gender,
        day: d.day,
        month: d.month,
        year: d.year,
        timeKnown: d.timeKnown,
        hour12: d.hour12,
        minute: d.minute,
        period: d.period12,
        place: d.placeObj,
      },
      reportLanguage: language,
    });
    router.push("/shop/reports/kundli-report?prefill=1");
  }, [buildCrossToolBirthData, language, router]);

  // Get active localized texts for result
  const activeStarName = result
    ? language === "bn"
      ? result.nakshatra_name_bn
      : language === "hi"
      ? result.nakshatra_name_hi
      : result.nakshatra_name_en
    : "";

  const activeRashiName = result
    ? language === "bn"
      ? result.rashi_name_bn
      : language === "hi"
      ? result.rashi_name_hi
      : result.rashi_name_en
    : "";

  return (
    <div className="min-h-screen bg-[#fbf6f3]/70 text-stone-900 flex flex-col font-sans pb-24 selection:bg-amber-100 selection:text-amber-900">
      <SiteHeader />

      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 lg:px-8 space-y-8 flex-1">
        {/* =========================================================================
            1. BREADCRUMB & LANGUAGE SWITCHER
        ========================================================================= */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 font-bold tracking-wider uppercase text-stone-400">
            <Link href="/" className="hover:text-amber-700 transition-colors">HOME</Link>
            <span>&gt;</span>
            <span className="text-stone-700">NAKSHATRA CALCULATOR</span>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-stone-200 bg-white p-1 shadow-2xs">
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
                onClick={() => handleLanguageSwitch(lang.code)}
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
            2. HERO SECTION: Compact, sleek, with rotating faint zodiac circle in background
        ========================================================================= */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-200/60 bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 px-4 sm:px-6 py-5 shadow-2xs">
          {/* Faint rotating zodiac wheel in background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/zodiac-wheel-gold.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 size-[260px] sm:size-[340px] select-none opacity-[0.16] mix-blend-multiply animate-spin [animation-duration:120s] motion-reduce:animate-none"
          />

          <div className="relative z-10 max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-bold text-amber-900">
              <Sparkles className="size-3 text-amber-600" />
              <span>{ui.badge}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight leading-tight">
              {language === "bn"
                ? "নক্ষত্র ক্যালকুলেটর: জন্মতারিখ দিয়ে নক্ষত্র জানুন"
                : language === "hi"
                ? "नक्षत्र कैलकुलेटर: जन्म तिथि से जानें अपना नक्षत्र"
                : "Nakshatra Calculator: Find Nakshatra by Date of Birth"}
            </h1>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {expandedHero
                ? (language === "bn"
                    ? "কখনও ভেবে দেখেছেন কেন একই দিনে জন্ম নিয়েও দুই মানুষের জীবন সম্পূর্ণ আলাদা হয়? এর কারণ হলো জন্মের মুহূর্তের চন্দ্র নক্ষত্রের অবস্থান। এটি আপনার গভীর মানসিকতা, ব্যক্তিত্ব, স্বাস্থ্য প্রবণতা, আদর্শ ক্যারিয়ার এবং সম্পর্কের সামঞ্জস্য নির্ধারণ করে।"
                    : language === "hi"
                    ? "क्या आपने कभी सोचा है कि एक ही दिन जन्मे दो व्यक्तियों का जीवन इतना अलग क्यों होता है? इसका मुख्य कारण जन्म के समय चंद्रमा का विशिष्ट नक्षत्र होता है। यह आपके स्वभाव, स्वास्थ्य, करियर और वैवाहिक अनुकूलता को तय करता है।"
                    : "Have you ever wondered why two people are born on the same day but still lead different lives? It is because of the nakshatra placement at the time of birth. It defines your personality, health challenges, best career, and compatibility with others.")
                : (language === "bn"
                    ? "কখনও ভেবে দেখেছেন কেন একই দিনে জন্ম নিয়েও দুই মানুষের জীবন আলাদা হয়? কারণ জন্মের মুহূর্তের চন্দ্র নক্ষত্রের অবস্থান..."
                    : language === "hi"
                    ? "क्या आपने कभी सोचा है कि एक ही दिन जन्मे दो व्यक्तियों का जीवन अलग क्यों होता है? क्योंकि जन्म नक्षत्र ही..."
                    : "Have you ever wondered why two people are born on the same day but still lead different lives? It is because of the nakshatra...")}
              <button
                type="button"
                onClick={() => setExpandedHero(!expandedHero)}
                className="ml-1.5 font-bold text-amber-700 hover:text-amber-900 hover:underline inline-flex items-center cursor-pointer"
              >
                {expandedHero
                  ? (language === "bn" ? "কম দেখুন" : language === "hi" ? "कम देखें" : "Read less")
                  : (language === "bn" ? "আরও পড়ুন" : language === "hi" ? "और पढ़ें" : "Read more")}
              </button>
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isSignedIn && profile && (
                <button
                  type="button"
                  onClick={handleReloadFromProfile}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 hover:border-amber-400 bg-white/90 hover:bg-amber-50/70 px-3 py-1 text-xs font-semibold text-stone-700 hover:text-stone-900 transition-colors shadow-2xs cursor-pointer"
                >
                  <User className="size-3.5 text-amber-600" />
                  <span>{ui.syncProfileBtn}</span>
                </button>
              )}

              <FeatureCoinBadge
                feature={nakshatraFeature}
                walletBalance={walletBalance}
                language={language}
              />
            </div>
          </div>
        </div>

        {/* Section title above form */}
        <div className="space-y-0.5 pt-1">
          <h2 className="text-base sm:text-lg font-serif font-bold text-stone-900">
            {language === "bn"
              ? "এখানে আপনার জন্ম নক্ষত্র গণনা করুন"
              : language === "hi"
              ? "यहाँ अपना जन्म नक्षत्र गणना करें"
              : "Calculate your Nakshatra here"}
          </h2>
          <p className="text-xs text-stone-500">
            {language === "bn"
              ? "সঠিক জন্ম বিবরণ দিন। সঠিক সময় না থাকলে ফাঁকা রাখুন, দুপুর ১২:০০ ধরা হবে।"
              : language === "hi"
              ? "सटीक जन्म विवरण दें। समय न होने पर दोपहर 12:00 माना जाएगा।"
              : "Enter both birth details. Accurate time and place give the sharpest Vedic reading."}
          </p>
        </div>

        {/* =========================================================================
            3. ULTRA-PRO BIRTH DETAILS INPUT FORM (Astrotalk Style)
        ========================================================================= */}
        <div className="rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-6 shadow-xs space-y-5">
          {/* Header inside form */}
          <div className="flex items-center justify-between pb-2 border-b border-stone-100">
            <div className="inline-flex items-center gap-2">
              <div className="size-2 rounded-full bg-[#f39419]" />
              <span className="text-sm font-bold text-stone-900">
                {language === "bn" ? "আপনার জন্ম বিবরণ (Your Birth Details)" : language === "hi" ? "जन्म विवरण (Your Birth Details)" : "Your Birth Details"}
              </span>
            </div>
            {isSignedIn && profile && (
              <button
                type="button"
                onClick={handleReloadFromProfile}
                className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-900 hover:underline cursor-pointer"
              >
                <User className="size-3" />
                <span>{ui.syncProfileBtn}</span>
              </button>
            )}
          </div>

          {nakshatraFeature && !nakshatraFeature.enabled && (
            <div className="mb-2">
              <FeatureDisabledAlert
                featureName={language === "bn" ? "নক্ষত্র ক্যালকুলেটর" : "Nakshatra Calculator"}
                language={language}
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name and Gender */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">
                  {ui.nameLabel} <span className="text-stone-400 font-normal">({language === "bn" ? "ঐচ্ছিক" : language === "hi" ? "वैकल्पिक" : "optional"})</span>
                </label>
                <div className="relative rounded-2xl border border-stone-200 hover:border-stone-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 bg-stone-50/50 hover:bg-white focus-within:bg-white px-3.5 py-2.5 flex items-center gap-2.5 transition-all shadow-2xs">
                  <User className="size-4 text-stone-400 shrink-0" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={ui.namePlaceholder}
                    className="w-full text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 bg-transparent outline-none font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">
                  {ui.genderLabel}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "male", label: "♂ " + ui.genderMale },
                    { id: "female", label: "♀ " + ui.genderFemale },
                    { id: "other", label: "⚥ " + ui.genderOther },
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGender(g.id as any)}
                      className={`min-h-10 rounded-xl border px-2 py-1.5 text-center text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                        gender === g.id
                          ? "bg-[#f39419] border-[#f39419] text-stone-950 shadow-xs font-extrabold"
                          : "bg-stone-100/70 border-stone-200/80 text-stone-700 hover:bg-stone-200/60 font-semibold"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* DOB & TOB */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* DOB */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">
                  {ui.dobLabel} <span className="text-rose-500">*</span>
                </label>
                <div className="rounded-2xl border border-stone-200 hover:border-stone-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 bg-stone-50/50 hover:bg-white focus-within:bg-white px-3.5 py-2 flex items-center gap-2 shadow-2xs transition-all">
                  <Calendar className="size-4 text-stone-400 shrink-0" />
                  <div className="grid grid-cols-3 gap-2 flex-1">
                    <input
                      ref={dayRef}
                      type="text"
                      inputMode="numeric"
                      maxLength={2}
                      value={day}
                      onChange={handleDayChange}
                      onKeyDown={(e) => handleKeyDown(e)}
                      placeholder={ui.dayPlaceholder}
                      className="w-full text-center text-xs sm:text-sm font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400"
                    />
                    <input
                      ref={monthRef}
                      type="text"
                      inputMode="numeric"
                      maxLength={2}
                      value={month}
                      onChange={handleMonthChange}
                      onKeyDown={(e) => handleKeyDown(e, dayRef)}
                      placeholder={ui.monthPlaceholder}
                      className="w-full text-center text-xs sm:text-sm font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400 border-x border-stone-200 px-1"
                    />
                    <input
                      ref={yearRef}
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={year}
                      onChange={handleYearChange}
                      onKeyDown={(e) => handleKeyDown(e, monthRef)}
                      placeholder={ui.yearPlaceholder}
                      className="w-full text-center text-xs sm:text-sm font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400"
                    />
                  </div>
                </div>
              </div>

              {/* TOB */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-stone-700">
                    {ui.tobLabel} <span className="text-stone-400 font-normal">({language === "bn" ? "ঐচ্ছিক" : language === "hi" ? "वैकल्पिक" : "optional"})</span>
                  </label>
                  <span className="text-[11px] text-stone-400">
                    {hour.trim() === ""
                      ? (language === "bn" ? "না দিলে দুপুর ১২:০০ ধরা হবে" : language === "hi" ? "खाली रहने पर 12:00 PM माना जाएगा" : "Defaults to 12:00 PM")
                      : ""}
                  </span>
                </div>
                <div className="rounded-2xl border border-stone-200 hover:border-stone-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 bg-stone-50/50 hover:bg-white focus-within:bg-white px-3.5 py-2 flex items-center gap-2 shadow-2xs transition-all">
                  <Clock className="size-4 text-stone-400 shrink-0" />
                  <div className="grid grid-cols-4 gap-1.5 flex-1 items-center">
                    <input
                      ref={hourRef}
                      type="text"
                      inputMode="numeric"
                      maxLength={2}
                      value={hour}
                      onChange={handleHourChange}
                      onKeyDown={(e) => handleKeyDown(e, yearRef)}
                      placeholder={ui.hourPlaceholder}
                      className="w-full text-center text-xs sm:text-sm font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400"
                    />
                    <input
                      ref={minuteRef}
                      type="text"
                      inputMode="numeric"
                      maxLength={2}
                      value={minute}
                      onChange={handleMinuteChange}
                      onKeyDown={(e) => handleKeyDown(e, hourRef)}
                      placeholder={ui.minutePlaceholder}
                      className="w-full text-center text-xs sm:text-sm font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400 border-x border-stone-200 px-1"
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
                      className="w-full text-center text-xs sm:text-sm font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400"
                    />
                    <div className="flex rounded-lg border border-stone-200 bg-stone-100 p-0.5 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setPeriod("AM")}
                        className={`flex-1 text-[11px] font-bold py-1 rounded-md transition-all cursor-pointer ${
                          period === "AM" ? "bg-[#f39419] text-stone-950 font-extrabold shadow-2xs" : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        AM
                      </button>
                      <button
                        type="button"
                        onClick={() => setPeriod("PM")}
                        className={`flex-1 text-[11px] font-bold py-1 rounded-md transition-all cursor-pointer ${
                          period === "PM" ? "bg-[#f39419] text-stone-950 font-extrabold shadow-2xs" : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        PM
                      </button>
                    </div>
                  </div>
                </div>

                {/* Unknown birth time checkbox - Astrotalk matching */}
                <div className="pt-1.5 flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={unknownTime}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setUnknownTime(checked);
                        if (checked) {
                          setHour("12");
                          setMinute("00");
                          setSecond("00");
                          setPeriod("PM");
                        }
                      }}
                      className="rounded border-stone-300 text-amber-500 focus:ring-amber-400 size-4 cursor-pointer"
                    />
                    <span className="text-xs text-stone-600 font-medium">
                      {language === "bn"
                        ? "আমি আমার সঠিক জন্ম সময় জানি না (দুপুর ১২:০০ ধরা হবে)"
                        : language === "hi"
                        ? "मुझे अपना जन्म समय नहीं पता (दोपहर 12:00 माना जाएगा)"
                        : "I don't know my birth time"}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Birth Place */}
            <div className="space-y-1.5">
              <label htmlFor="nakshatra-birth-place" className="block text-xs font-bold text-stone-700">
                {ui.locationLabel} <span className="text-rose-500">*</span>
              </label>
              <BirthPlaceField
                id="nakshatra-birth-place"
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

            {/* Advanced Settings */}
            <div className="pt-1 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setShowAdvance(!showAdvance)}
                className="inline-flex items-center justify-between w-full py-2 text-xs font-bold text-stone-600 hover:text-stone-900 cursor-pointer group"
              >
                <span className="inline-flex items-center gap-2">
                  <Sliders className="size-3.5 text-amber-600" />
                  <span>
                    {language === "bn"
                      ? "উন্নত জ্যোতিষ সেটিংস (অয়নাংশ ও সময়াঞ্চল)"
                      : language === "hi"
                      ? "उन्नत ज्योतिष सेटिंग्स (अयनांश व समय क्षेत्र)"
                      : "Advanced Ephemeris & Ayanamsa Options"}
                  </span>
                </span>
                <ChevronDown
                  className={`size-4 text-stone-400 transition-transform duration-200 ${
                    showAdvance ? "rotate-180 text-amber-600" : ""
                  }`}
                />
              </button>

              {showAdvance && (
                <div className="mt-2 p-4 rounded-2xl border border-stone-200/80 bg-stone-50/60 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-stone-700">
                      {ui.ayanamsaLabel}
                    </label>
                    <select
                      value={ayanamsa}
                      onChange={(e) => setAyanamsa(e.target.value as AyanamsaType)}
                      className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-800 outline-none focus:border-amber-500 shadow-2xs cursor-pointer"
                    >
                      <option value="lahiri">Lahiri (Chitra Paksha - Standard)</option>
                      <option value="krishnamurti">KP (Krishnamurti Standard)</option>
                      <option value="bv_raman">BV Raman</option>
                      <option value="yukteshwar">Sri Yukteshwar</option>
                      <option value="suryasiddhanta">Surya Siddhanta</option>
                      <option value="true_pushya">True Pushya (PVRN Rao)</option>
                      <option value="true_mula">True Mula (Chandra Hari)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-stone-700">
                      {language === "bn" ? "রাহু-কেতু নোড" : language === "hi" ? "राहु-केतु नोड" : "Lunar Node Convention"}
                    </label>
                    <select
                      value={nodeType}
                      onChange={(e) => setNodeType(e.target.value as "mean" | "true")}
                      className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-800 outline-none focus:border-amber-500 shadow-2xs cursor-pointer"
                    >
                      <option value="mean">Mean Node (Standard Vedic)</option>
                      <option value="true">True Node (Oscillating)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-stone-700">
                      {language === "bn" ? "সময়াঞ্চল" : language === "hi" ? "समय क्षेत्र" : "Timezone"}
                    </label>
                    {selectedPlace?.timezoneName ? (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-900">
                        {selectedPlace.timezoneName} ({selectedPlace.timezoneLabel})
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        placeholder="5.5"
                        className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-800 outline-none focus:border-amber-500 shadow-2xs"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-stone-100">
              <button
                type="button"
                onClick={handleResetForm}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800 cursor-pointer order-2 sm:order-1"
              >
                <RotateCcw className="size-3.5" />
                <span>{ui.resetBtn}</span>
              </button>

              <div className="flex items-center gap-3 order-1 sm:order-2 w-full sm:w-auto">
                <FeatureCoinBadge
                  feature={nakshatraFeature}
                  walletBalance={walletBalance}
                  language={language}
                  showWallet={false}
                />

                <Button
                  type="submit"
                  size="lg"
                  disabled={loading || (nakshatraFeature ? !nakshatraFeature.enabled : false)}
                  className="flex-1 sm:flex-none min-h-11 px-8 py-2.5 rounded-xl bg-[#f39419] hover:bg-[#e6860c] text-stone-950 font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer border border-amber-300/80 active:scale-95"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <RefreshCw className="size-3.5 animate-spin text-stone-950" />
                      <span>{ui.calculating}</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <span>
                        {nakshatraFeature && !nakshatraFeature.enabled
                          ? (language === "bn" ? "ফিচার সাময়িক বন্ধ" : "Feature Disabled")
                          : (language === "bn" ? "আমার জন্ম নক্ষত্র গণনা করুন" : language === "hi" ? "नक्षत्र गणना करें" : "Calculate my Nakshatra")}
                      </span>
                      <ArrowRight className="size-3.5" />
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </div>

        {/* =================================================================== */}
        {/* Results Dashboard Section (5-Tab Cosmic UI) */}
        {/* =================================================================== */}
        {result && (
          <section ref={resultsRef} className="max-w-5xl mx-auto px-4 mt-14 space-y-8 reveal-cascade">
            {/* Grand Header Card */}
            <div className="relative overflow-hidden rounded-3xl border border-amber-500/40 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 p-6 sm:p-10 shadow-2xl text-white">
              <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-3">
                    <Sparkles className="size-3 text-amber-400" />
                    <span>
                      {result.birth_date_formatted} • {result.birth_time_formatted} • {result.birth_place}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                    {activeStarName}
                    <span className="text-amber-400 ml-2 font-normal text-xl sm:text-2xl">
                      ({ui.padaLabel} {toLocalizedDigits(result.pada, language)})
                    </span>
                  </h2>

                  <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-xl">
                    {language === "bn" ? (
                      <>
                        চন্দ্রের অবস্থান: <strong className="text-amber-300">{activeRashiName}</strong> রাশিতে{" "}
                        <strong className="text-amber-300">{result.moon_degree_in_nakshatra_formatted}</strong> ভোগাংশে।
                      </>
                    ) : language === "hi" ? (
                      <>
                        चंद्रमा की स्थिति: <strong className="text-amber-300">{activeRashiName}</strong> राशि में{" "}
                        <strong className="text-amber-300">{result.moon_degree_in_nakshatra_formatted}</strong> पर।
                      </>
                    ) : (
                      <>
                        Moon in <strong className="text-amber-300">{activeRashiName}</strong> sign at{" "}
                        <strong className="text-amber-300">{result.moon_degree_in_nakshatra_formatted}</strong> in star.
                      </>
                    )}
                  </p>

                  {/* Auspicious Badges Strip */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {result.gandanta?.is_gandanta ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-400/50 px-3 py-1 text-xs font-bold text-rose-300 shadow-sm animate-pulse">
                        <AlertTriangle className="size-3.5 text-rose-400" />
                        <span>
                          {language === "bn"
                            ? `গণ্ডান্ত সন্ধি (${result.gandanta.junction_name_bn || result.gandanta.severity})`
                            : language === "hi"
                            ? `गंडान्त संधि (${result.gandanta.junction_name_hi || result.gandanta.severity})`
                            : `Gandanta Sandhi (${result.gandanta.severity})`}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-300 shadow-sm">
                        <CheckCircle2 className="size-3.5 text-emerald-400" />
                        <span>
                          {language === "bn" ? "গণ্ডান্ত মুক্ত (Safe)" : language === "hi" ? "गंडान्त मुक्त (सुरक्षित)" : "Free of Gandanta"}
                        </span>
                      </span>
                    )}

                    {result.pushkara?.is_pushkara_navamsha && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/50 px-3 py-1 text-xs font-bold text-amber-200 shadow-sm">
                        <Award className="size-3.5 text-amber-300" />
                        <span>
                          {language === "bn" ? "পরম শুভ পুষ্কর নবাংশ" : language === "hi" ? "परम शुभ पुष्कर नवांश" : "Pushkara Navamsha"}
                        </span>
                      </span>
                    )}

                    {result.pushkara?.is_pushkara_bhaga && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 border border-purple-400/50 px-3 py-1 text-xs font-bold text-purple-200 shadow-sm">
                        <Sparkles className="size-3.5 text-purple-300" />
                        <span>
                          {language === "bn" ? "পুষ্কর ভাগ ডিগ্রি" : language === "hi" ? "पुष्कर भाग" : "Pushkara Bhaga"}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Circular / Pill Metrics */}
                <div className="flex flex-wrap md:flex-col items-center md:items-end gap-3 w-full md:w-auto">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm">
                    <Star className="size-4 text-amber-400 fill-amber-400" />
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">{ui.starLordLabel}</div>
                      <div className="text-sm font-bold text-amber-300">
                        {translatePlanetName(result.star_lord, language)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm">
                    <Compass className="size-4 text-indigo-400" />
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">{ui.kpSubLordLabel}</div>
                      <div className="text-sm font-bold text-indigo-200">
                        {translatePlanetName(result.kp_sub_lord, language)}
                      </div>
                    </div>
                  </div>

                  <FeaturePdfButton
                    endpoint={endpoints.astrology.nakshatraPdf}
                    filenamePrefix="Nakshatra"
                    subjectName={result.name || "Seeker"}
                    getPayload={(pdfLang) => ({
                      data: result as unknown as Record<string, unknown>,
                      subject_name: result.name || "Seeker",
                      language: pdfLang,
                    })}
                  />

                  <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-sm">
                    <Sparkles className="size-4 text-emerald-400" />
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">{ui.elapsedLabel}</div>
                      <div className="text-sm font-bold text-emerald-300">
                        {toLocalizedDigits(result.nakshatra_elapsed_percentage, language)}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress bar of Star elapsed */}
              <div className="mt-8 pt-6 border-t border-white/10">
                <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-medium">
                  <span>{language === "bn" ? "০° ০০' (শুরু)" : language === "hi" ? "०° ००' (प्रारंभ)" : "0° 00' (Start)"}</span>
                  <span className="text-amber-300 font-bold">
                    {result.moon_degree_in_nakshatra_formatted} ({toLocalizedDigits(result.nakshatra_elapsed_percentage, language)}%)
                  </span>
                  <span>{language === "bn" ? "১৩° ২০' (পূর্ণ নক্ষত্র)" : language === "hi" ? "१३° २०' (पूर्ण नक्षत्र)" : "13° 20' (Full Star)"}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-800/80 overflow-hidden border border-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(251,191,36,0.5)]"
                    style={{ width: `${result.nakshatra_elapsed_percentage}%` }}
                  />
                </div>
              </div>
            </div>

            {result.is_birth_time_estimated && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5">
                <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  {language === "bn"
                    ? "সতর্কতা: সঠিক জন্ম-সময় অজানা থাকায় দুপুর ১২:০০ ধরে হিসাব করা হয়েছে। লগ্ন, পদ সীমান্ত এবং দশা ভোগ্যাংশ সঠিক জন্ম-সময়ের ওপর নির্ভরশীল।"
                    : language === "hi"
                    ? "सूचना: सटीक जन्म समय न होने से दोपहर 12:00 मानकर गणना की गई है। लग्न, चरण सीमा और दशा शेष समय-संवेदनशील हैं।"
                    : "Note: Exact birth time was marked unknown (12:00 PM fallback used). Ascendant, boundary Pada/Namakshar, and exact Dasha balance are time-sensitive."}
                </span>
              </div>
            )}

            {/* Tab Navigation Pill Bar */}
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card/90 p-2 shadow-sm backdrop-blur-md">
              {[
                { id: "core", labelBn: "মূল নক্ষত্র ও চক্র", labelHi: "मुख्य नक्षत्र व चक्र", labelEn: "Core Star & Wheel", icon: Star },
                { id: "panchang", labelBn: "পঞ্চাঙ্গ ও অবকহড়া", labelHi: "पंचांग व अवकहड़ा", labelEn: "Panchang & Avakahada", icon: Compass },
                { id: "gandanta_dasha", labelBn: "গণ্ডান্ত, পুষ্কর ও দশা ভোগ", labelHi: "गंडान्त, पुष्कर व दशा", labelEn: "Gandanta, Pushkara & Dasha", icon: Award },
                { id: "tarabala", labelBn: "নবতারা ও আজকের লাইভ বল", labelHi: "नवपाय व लाइव तारा बल", labelEn: "Navatara & Today's Transit", icon: Radio },
                { id: "traits", labelBn: "স্বভাব, কর্ম ও বৈদিক প্রতিকার", labelHi: "स्वभाव, कर्म व वैदिक उपाय", labelEn: "Traits, Career & Remedies", icon: BookOpen },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold press transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 text-amber-950 shadow-md font-black scale-102"
                        : "text-muted-foreground hover:text-foreground hover:bg-surface-muted/60"
                    }`}
                  >
                    <Icon className={`size-4 ${isActive ? "text-amber-950 fill-amber-950/20" : "text-amber-600"}`} />
                    <span>
                      {language === "bn" ? tab.labelBn : language === "hi" ? tab.labelHi : tab.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* =================================================================== */}
            {/* TAB 1: CORE STAR & CONSTELLATIONS WHEEL */}
            {/* =================================================================== */}
            {activeTab === "core" && (
              <div className="space-y-8 fade-in">
                {/* Sacred Identity Cards Grid */}
                <div>
                  <h3 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <Sparkles className="size-5 text-amber-500" />
                    <span>{ui.sacredIdentityHeading}</span>
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-border/80 bg-surface-elevated p-4 shadow-sm">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        <Star className="size-3.5 text-amber-500" />
                        <span>{ui.deityLabel}</span>
                      </div>
                      <div className="text-sm sm:text-base font-bold text-foreground break-words leading-snug">
                        {result.traits.ruling_deity}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/80 bg-surface-elevated p-4 shadow-sm">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        <Scroll className="size-3.5 text-indigo-500" />
                        <span>{ui.symbolLabel}</span>
                      </div>
                      <div className="text-sm sm:text-base font-bold text-foreground break-words leading-snug">
                        {result.traits.symbol}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/80 bg-surface-elevated p-4 shadow-sm">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        <Trees className="size-3.5 text-emerald-500" />
                        <span>{ui.sacredTreeLabel}</span>
                      </div>
                      <div className="text-sm sm:text-base font-bold text-foreground break-words leading-snug">
                        {result.traits.sacred_tree}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/80 bg-surface-elevated p-4 shadow-sm">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        <Award className="size-3.5 text-amber-500" />
                        <span>{ui.currentNamaksharLabel}</span>
                      </div>
                      <div className="text-lg sm:text-xl font-extrabold text-amber-600">
                        &ldquo;{result.current_namakshar}&rdquo;
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/80 bg-surface-elevated p-4 shadow-sm">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        <Palette className="size-3.5 text-rose-500" />
                        <span>{ui.luckyColorLabel}</span>
                      </div>
                      <div className="text-sm font-semibold text-foreground break-words leading-snug">
                        {result.traits.lucky_color}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/80 bg-surface-elevated p-4 shadow-sm">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        <Gem className="size-3.5 text-teal-500" />
                        <span>{ui.luckyGemstoneLabel}</span>
                      </div>
                      <div className="text-sm font-semibold text-foreground break-words leading-snug">
                        {result.traits.lucky_gemstone}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/80 bg-surface-elevated p-4 shadow-sm col-span-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        <Flame className="size-3.5 text-amber-500" />
                        <span>{ui.beejMantraLabel}</span>
                      </div>
                      <div className="text-sm font-bold text-amber-700 break-words leading-snug">
                        {result.traits.beej_mantra}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 27 Cosmic Constellations Wheel Section */}
                <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-10 shadow-sm text-center">
                  <h3 className="font-display text-2xl font-extrabold text-foreground mb-2 flex items-center justify-center gap-2">
                    <Globe className="size-6 text-amber-500" />
                    <span>{ui.wheelHeading}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto mb-8">
                    {ui.wheelSubheading}
                  </p>

                  <NakshatraWheel
                    activeNakshatraIndex={result.nakshatra_index}
                    activePada={result.pada}
                    language={language}
                  />
                </div>

                {/* Auspicious Name Syllables Across 4 Padas */}
                <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm">
                  <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2 mb-1">
                    <BookOpen className="size-5 text-indigo-500" />
                    <span>{ui.padasHeading}</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mb-6">{ui.padasSubheading}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {result.padas.map((p) => {
                      const isNative = p.is_native_pada;
                      return (
                        <div
                          key={p.pada}
                          className={`relative rounded-2xl p-5 border transition-all duration-300 ${
                            isNative
                              ? "border-amber-500 bg-amber-500/10 shadow-md ring-2 ring-amber-500/30 scale-102"
                              : "border-border/70 bg-surface-muted/30"
                          }`}
                        >
                          {isNative && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-bold text-[10px] uppercase tracking-wider shadow-sm flex items-center gap-1">
                              <Star className="size-2.5 fill-slate-950 text-slate-950" />
                              <span>{ui.nativePadaBadge}</span>
                            </div>
                          )}

                          <div className="text-center space-y-2">
                            <div className="text-xs font-semibold text-muted-foreground uppercase">
                              {ui.padaLabel} {toLocalizedDigits(p.pada, language)}
                            </div>

                            <div className="text-3xl font-extrabold text-foreground tracking-tight">
                              &ldquo;{p.namakshar}&rdquo;
                            </div>

                            <div className="text-[11px] text-muted-foreground space-y-0.5 pt-1">
                              <div>
                                {language === "bn" ? p.rashi_name_bn : language === "hi" ? p.rashi_name_hi : p.rashi_name_en}
                              </div>
                              <div className="font-semibold text-indigo-600">
                                {ui.navamshaSignLabel}:{" "}
                                {language === "bn"
                                  ? p.navamsha_sign_bn || translateRashiName(p.navamsha_sign, "bn")
                                  : language === "hi"
                                  ? p.navamsha_sign_hi || translateRashiName(p.navamsha_sign, "hi")
                                  : p.navamsha_sign}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Kalapurusha Body Seat + Namakshar Sound Resonance */}
                <KalapurushaBodyNamaksharSection
                  bodyPart={result.kalapurusha_body_part}
                  medicalProfile={result.medical_astro_profile}
                  namaksharSound={result.namakshar_sound_profile}
                  language={language}
                />
              </div>
            )}

            {/* =================================================================== */}
            {/* TAB 2: PANCHANG & AVAKAHADA CHAKRA */}
            {/* =================================================================== */}
            {activeTab === "panchang" && (
              <div className="space-y-8 fade-in">
                {/* Panchang Strip */}
                {result.panchang && (
                  <PanchangStrip
                    panchang={result.panchang}
                    nakshatraName={activeStarName}
                    language={language}
                  />
                )}

                {/* Avakahada Chakra Section */}
                <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                        <Compass className="size-5 text-amber-500" />
                        <span>{ui.avakahadaHeading}</span>
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {language === "bn"
                          ? "বৈদিক বিবাহ মেলাকক (অষ্টকূট) ও জাতকের জন্মগত স্বভাবের মৌলিক চক্র"
                          : language === "hi"
                          ? "वैदिक विवाह मेलापक (अष्टकूट) एवं जातक के मूल स्वभाव का चक्र"
                          : "Vedic classifications for marriage compatibility (Ashtakoota) & constitutional disposition"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                      <div className="text-xs font-medium text-muted-foreground uppercase mb-1">{ui.ganaLabel}</div>
                      <div className="text-base font-bold text-foreground">{result.avakahada.gana}</div>
                    </div>

                    <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                      <div className="text-xs font-medium text-muted-foreground uppercase mb-1">{ui.yoniLabel}</div>
                      <div className="text-base font-bold text-foreground">{result.avakahada.yoni}</div>
                    </div>

                    <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                      <div className="text-xs font-medium text-muted-foreground uppercase mb-1">{ui.nadiLabel}</div>
                      <div className="text-base font-bold text-foreground">{result.avakahada.nadi}</div>
                    </div>

                    <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                      <div className="text-xs font-medium text-muted-foreground uppercase mb-1">{ui.varnaLabel}</div>
                      <div className="text-base font-bold text-foreground">{result.avakahada.varna}</div>
                    </div>

                    <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                      <div className="text-xs font-medium text-muted-foreground uppercase mb-1">{ui.vashyaLabel}</div>
                      <div className="text-base font-bold text-foreground">{result.avakahada.vashya}</div>
                    </div>

                    <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                      <div className="text-xs font-medium text-muted-foreground uppercase mb-1">{ui.tatvaLabel}</div>
                      <div className="text-base font-bold text-foreground">{result.avakahada.tatva}</div>
                    </div>

                    <div className="col-span-2 rounded-2xl border border-amber-300 bg-amber-50/60 p-4">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-xs font-medium uppercase text-muted-foreground">{ui.payaLabel}</span>
                        <span className="rounded-md bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          {language === "bn" ? "লগ্ন সাপেক্ষে" : language === "hi" ? "लग्न अनुसार" : "House from Lagna"}
                        </span>
                      </div>
                      <div className="break-words text-sm font-bold leading-snug text-amber-900">
                        {result.paya?.value ?? result.avakahada.paya}
                      </div>
                      {result.paya?.is_disputed && result.paya.notice && (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-amber-800/90">
                          {result.paya.notice}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Panchak Check (Birth & Live Transit) */}
                <PanchakAlertCard panchakStatus={result.panchak_status} language={language} />

                {/* Birth Kundali Chart (True Lagna Ascendant + Planetary Placements) */}
                {result.planets && (
                  <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                          <Eye className="size-5 text-amber-500" />
                          <span>
                            {language === "bn"
                              ? "জন্ম কুষ্ঠী ছক (প্রকৃত লগ্ন ও ৯ গ্রহের অবস্থান)"
                              : language === "hi"
                              ? "जन्म कुंडली चक्र (वास्तविक लग्न व ९ ग्रह)"
                              : "Birth Kundali Chart (True Lagna & 9 Planets)"}
                          </span>
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {language === "bn"
                            ? `${result.ayanamsa_name} অয়নামশা · লগ্ন: ${result.ascendant_rashi_name_bn || result.ascendant_rashi_name_en} (${result.ascendant_nakshatra_name_bn || result.ascendant_nakshatra_name})`
                            : language === "hi"
                            ? `${result.ayanamsa_name} अयनांश · लग्न: ${result.ascendant_rashi_name_hi || result.ascendant_rashi_name_en} (${result.ascendant_nakshatra_name_hi || result.ascendant_nakshatra_name})`
                            : `${result.ayanamsa_name} · Ascendant: ${result.ascendant_rashi_name_en || activeRashiName} (${result.ascendant_nakshatra_name || ""})`}
                        </p>
                      </div>

                      {/* Style Selector Pills */}
                      <div className="flex items-center gap-1.5 rounded-xl border border-border bg-surface-muted p-1 text-xs font-bold">
                        {(["north_indian", "south_indian", "east_indian"] as ChartStyleType[]).map((style) => (
                          <button
                            key={style}
                            type="button"
                            onClick={() => setChartStyle(style)}
                            className={`rounded-lg px-2.5 py-1 press transition-all ${
                              chartStyle === style
                                ? "bg-amber-500 text-amber-950 font-black shadow-2xs"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {style === "north_indian" ? "North" : style === "south_indian" ? "South" : "East (বাংলা)"}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="py-2 flex justify-center">
                      <KundaliChart
                        planets={result.planets}
                        ascendantRashiIndex={result.ascendant_rashi_index ?? result.rashi_index}
                        chartStyle={chartStyle}
                        language={language}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* =================================================================== */}
            {/* TAB 3: GANDANTA, PUSHKARA & DASHA BALANCE */}
            {/* =================================================================== */}
            {activeTab === "gandanta_dasha" && (
              <div className="space-y-8 fade-in">
                {/* 1. Gandanta Dosha Analysis */}
                <div
                  className={`rounded-3xl border p-6 sm:p-8 shadow-sm transition-all ${
                    result.gandanta?.is_gandanta
                      ? "border-rose-400 bg-gradient-to-br from-rose-500/10 via-card to-rose-500/5"
                      : "border-emerald-500/40 bg-gradient-to-br from-emerald-500/10 via-card to-emerald-500/5"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`size-11 rounded-2xl flex items-center justify-center ${
                          result.gandanta?.is_gandanta ? "bg-rose-500 text-white" : "bg-emerald-500 text-white"
                        }`}
                      >
                        {result.gandanta?.is_gandanta ? (
                          <AlertTriangle className="size-6" />
                        ) : (
                          <CheckCircle2 className="size-6" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-display text-lg sm:text-xl font-bold text-foreground">
                          {language === "bn"
                            ? "গণ্ডান্ত নক্ষত্র ও পদ দোষ বিচার (Gandanta Analysis)"
                            : language === "hi"
                            ? "गंडान्त नक्षत्र एवं पद दोष विचार"
                            : "Gandanta Constellation & Sandhi Cusp Analysis"}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {language === "bn"
                            ? "জল ও অগ্নি রাশির সূক্ষ্ম সংযোগস্থলের বৈদিক বিশ্লেষণ"
                            : language === "hi"
                            ? "जल और अग्नि राशियों के संधि-स्थल का वैदिक विश्लेषण"
                            : "Vedic analysis of the water-fire elemental junction"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                        result.gandanta?.is_gandanta
                          ? "bg-rose-500/20 text-rose-800 border border-rose-300"
                          : "bg-emerald-500/20 text-emerald-800 border border-emerald-300"
                      }`}
                    >
                      {result.gandanta?.severity ?? (result.gandanta?.is_gandanta ? "Active Gandanta" : "Safe")}
                    </span>
                  </div>

                  <p className="text-sm text-foreground/90 leading-relaxed font-medium">
                    {language === "bn"
                      ? result.gandanta?.description_bn
                      : language === "hi"
                      ? result.gandanta?.description_hi
                      : result.gandanta?.description_en}
                  </p>

                  {result.gandanta?.is_gandanta && (result.gandanta.remedies_bn.length > 0 || result.gandanta.remedies_en.length > 0) && (
                    <div className="mt-5 pt-4 border-t border-rose-300/40 space-y-2.5">
                      <h5 className="text-xs sm:text-sm font-bold text-rose-900 flex items-center gap-2">
                        <Flame className="size-4 text-rose-600" />
                        <span>
                          {language === "bn"
                            ? "শাস্ত্রীয় গণ্ডান্ত শান্তি ও বৈদিক প্রতিকার বিধান:"
                            : language === "hi"
                            ? "शास्त्रीय गंडान्त शांति व वैदिक उपाय:"
                            : "Classical Gandanta Shanti & Vedic Remedies:"}
                        </span>
                      </h5>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-foreground/90">
                        {(language === "bn"
                          ? result.gandanta.remedies_bn
                          : language === "hi"
                          ? result.gandanta.remedies_hi
                          : result.gandanta.remedies_en
                        ).map((rem, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="size-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                            <span className="leading-snug">{rem}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* 2. Pushkara Navamsha & Pushkara Bhaga */}
                <div className="rounded-3xl border border-amber-300 bg-gradient-to-br from-amber-500/10 via-card to-purple-500/5 p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="size-11 rounded-2xl bg-amber-500 text-amber-950 flex items-center justify-center font-bold">
                      <Award className="size-6" />
                    </div>
                    <div>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-foreground">
                        {language === "bn"
                          ? "পুষ্কর নবাংশ ও পুষ্কর ভাগ বিচার (Pushkara Navamsha)"
                          : language === "hi"
                          ? "पुष्कर नवांश एवं पुष्कर भाग विचार"
                          : "Pushkara Navamsha & Pushkara Bhaga Auspiciousness"}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {language === "bn"
                          ? "২৪টি পবিত্র পুষ্টিকর নবাংশ পদ ও পরম রাজযোগকারী ডিগ্রির বিচার"
                          : language === "hi"
                          ? "२४ पवित्र पुष्टिकर नवांश पद व राजयोगकारी अंश का विचार"
                          : "24 sacred nourishing navamsha padas and royal degree analysis"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
                    <div className="p-4 rounded-2xl bg-surface-muted/50 border border-border/60">
                      <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                        {language === "bn" ? "পুষ্কর নবাংশ স্থিতি" : language === "hi" ? "पुष्कर नवांश स्थिति" : "Pushkara Navamsha"}
                      </div>
                      <div className="text-base font-extrabold text-foreground flex items-center gap-2">
                        {result.pushkara?.is_pushkara_navamsha ? (
                          <span className="text-emerald-700 flex items-center gap-1.5">
                            <CheckCircle2 className="size-4 text-emerald-600" />
                            {language === "bn" ? "হ্যাঁ (উপস্থিত — পরম শুভ)" : language === "hi" ? "हाँ (उपस्थित — परम शुभ)" : "Present (Sacred Placement)"}
                          </span>
                        ) : (
                          <span className="text-muted-foreground font-medium">
                            {language === "bn" ? "সাধারণ নবাংশ" : language === "hi" ? "सामान्य नवांश" : "Standard Navamsha"}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {language === "bn"
                          ? `নবাংশ রাশি: ${result.pushkara?.navamsha_sign_bn || translateRashiName(result.pushkara?.navamsha_sign_en || "", "bn")} (পদ ${toLocalizedDigits(result.pada, "bn")})`
                          : language === "hi"
                          ? `नवांश राशि: ${result.pushkara?.navamsha_sign_hi || translateRashiName(result.pushkara?.navamsha_sign_en || "", "hi")} (पाद ${toLocalizedDigits(result.pada, "hi")})`
                          : `Navamsha Sign: ${result.pushkara?.navamsha_sign_en} (Pada ${result.pada})`}
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-surface-muted/50 border border-border/60">
                      <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                        {language === "bn" ? "পুষ্কর ভাগ ডিগ্রি" : language === "hi" ? "पुष्कर भाग अंश" : "Pushkara Bhaga Degree"}
                      </div>
                      <div className="text-base font-extrabold text-foreground flex items-center gap-2">
                        {result.pushkara?.is_pushkara_bhaga ? (
                          <span className="text-purple-700 flex items-center gap-1.5">
                            <Sparkles className="size-4 text-purple-600" />
                            {language === "bn" ? "হ্যাঁ (১° সীমার মধ্যে অবস্থিত)" : language === "hi" ? "हाँ (१° सीमा में सक्रिय)" : "Active Pushkara Bhaga"}
                          </span>
                        ) : (
                          <span className="text-muted-foreground font-medium">
                            {result.pushkara?.degree_in_sign_formatted}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {language === "bn"
                          ? `রাশিতে ভোগাংশ: ${result.pushkara?.degree_in_sign_formatted}`
                          : language === "hi"
                          ? `राशि में अंश: ${result.pushkara?.degree_in_sign_formatted}`
                          : `Sign Degree: ${result.pushkara?.degree_in_sign_formatted}`}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-medium">
                    {language === "bn"
                      ? result.pushkara?.significance_bn
                      : language === "hi"
                      ? result.pushkara?.significance_hi
                      : result.pushkara?.significance_en}
                  </p>
                </div>

                {/* 3. Vimshottari Dasha Balance at Birth */}
                {result.dasha_balance && (
                  <div className="rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="size-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                        <Clock className="size-6" />
                      </div>
                      <div>
                        <h4 className="font-display text-lg sm:text-xl font-bold text-foreground">
                          {language === "bn"
                            ? "জন্মকালীন বিংশোত্তরী মহাদশা ভোগ ব্যালেন্স"
                            : language === "hi"
                            ? "जन्मकालीन विंशोत्तरी महादशा शेष"
                            : "Vimshottari Mahadasha Balance at Birth"}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {language === "bn"
                            ? "জন্ম নক্ষত্রের ভুঞ্জাংশ থেকে অবশিষ্ট মহাদশার নিখুঁত সময়কাল"
                            : language === "hi"
                            ? "जन्म नक्षत्र के शेष अंश से प्राप्त महादशा अवधि"
                            : "Calculated from the remaining degree arc of the Janma Nakshatra"}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-amber-500/10 border border-indigo-200">
                      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                        {language === "bn" ? "মহাদশা অধিপতি ও অবশিষ্ট কাল" : language === "hi" ? "महादशा स्वामी एवं शेष काल" : "Mahadasha Lord & Balance"}
                      </div>
                      <div className="text-xl sm:text-2xl font-black text-indigo-950">
                        {language === "bn"
                          ? result.dasha_balance.balance_formatted_bn
                          : language === "hi"
                          ? result.dasha_balance.balance_formatted_hi
                          : result.dasha_balance.balance_formatted_en}
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                          {language === "bn"
                            ? `মোট চক্র: ${toLocalizedDigits(result.dasha_balance.total_cycle_years, "bn")} বছর (${result.dasha_balance.dasha_lord_bn})`
                            : language === "hi"
                            ? `कुल चक्र: ${toLocalizedDigits(result.dasha_balance.total_cycle_years, "hi")} वर्ष (${result.dasha_balance.dasha_lord_hi})`
                            : `Total Cycle: ${result.dasha_balance.total_cycle_years} Years (${result.dasha_balance.dasha_lord_en})`}
                        </span>
                        <span className="font-bold text-indigo-700">
                          {language === "bn"
                            ? `অবশিষ্ট: ${toLocalizedDigits(result.dasha_balance.remaining_percentage, "bn")}%`
                            : language === "hi"
                            ? `शेष: ${toLocalizedDigits(result.dasha_balance.remaining_percentage, "hi")}%`
                            : `Remaining: ${result.dasha_balance.remaining_percentage}%`}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-200 mt-1.5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-600 to-amber-500 rounded-full"
                          style={{ width: `${result.dasha_balance.remaining_percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. 28th Star Abhijit + Ashtottari 108y + BPHS Kalachakra */}
                <AbhijitKalachakraCard abhijitStatus={result.abhijit_status} language={language} />

                {/* 5. KP Star-Lord -> Sub-Lord -> Sub-Sub-Lord Profile & 9-Graha Table */}
                <KPNakshatraProfileCard profile={result.kp_nakshatra_profile} language={language} />
              </div>
            )}

            {/* =================================================================== */}
            {/* TAB 4: NAVATARA & TODAY'S LIVE TRANSIT TARA BALA */}
            {/* =================================================================== */}
            {activeTab === "tarabala" && (
              <div className="space-y-8 fade-in">
                {/* 1. Real-Time Daily Tara Bala Live Card */}
                {result.daily_tara_bala && (
                  <div
                    className={`rounded-3xl border p-6 sm:p-8 shadow-sm ${
                      result.daily_tara_bala.is_auspicious
                        ? "border-emerald-400 bg-gradient-to-br from-emerald-500/15 via-card to-emerald-500/5"
                        : "border-rose-400 bg-gradient-to-br from-rose-500/15 via-card to-rose-500/5"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`size-12 rounded-2xl flex items-center justify-center font-bold ${
                            result.daily_tara_bala.is_auspicious ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                          }`}
                        >
                          <Radio className="size-6 animate-pulse" />
                        </div>
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-muted text-xs font-bold text-muted-foreground mb-1">
                            <span className="size-2 rounded-full bg-emerald-500 animate-ping" />
                            {language === "bn" ? "লাইভ মহাজাগতিক ট্রানজিট" : language === "hi" ? "लाइव गोचर स्थिति" : "Live Ephemeris Transit"}
                          </div>
                          <h4 className="font-display text-xl sm:text-2xl font-black text-foreground">
                            {language === "bn"
                              ? `আজকের দিনে আপনার তারা: ${result.daily_tara_bala.tara_name_bn}`
                              : language === "hi"
                              ? `आज आपकी तारा: ${result.daily_tara_bala.tara_name_hi}`
                              : `Today's Active Tara: ${result.daily_tara_bala.tara_name_en}`}
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            {language === "bn"
                              ? `বর্তমান আকাশে চন্দ্র ${result.daily_tara_bala.current_moon_nakshatra_name_bn} নক্ষত্রে সঞ্চার করছে (তারা নং ${toLocalizedDigits(result.daily_tara_bala.tara_step, "bn")})`
                              : language === "hi"
                              ? `वर्तमान गोचर में चंद्रमा ${result.daily_tara_bala.current_moon_nakshatra_name_hi} नक्षत्र में संचरण कर रहे हैं (तारा क्रम ${toLocalizedDigits(result.daily_tara_bala.tara_step, "hi")})`
                              : `Current Moon transiting in ${result.daily_tara_bala.current_moon_nakshatra_name_en} star (Tara Step ${result.daily_tara_bala.tara_step})`}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${
                          result.daily_tara_bala.is_auspicious
                            ? "bg-emerald-500 text-white shadow-sm"
                            : "bg-rose-500 text-white shadow-sm"
                        }`}
                      >
                        {language === "bn"
                          ? result.daily_tara_bala.status_label_bn
                          : language === "hi"
                          ? result.daily_tara_bala.status_label_hi
                          : result.daily_tara_bala.status_label_en}
                      </span>
                    </div>

                    <div className="mt-4 p-4 rounded-2xl bg-card/80 border border-border/80">
                      <div className="text-xs font-bold text-muted-foreground uppercase mb-1">
                        {language === "bn" ? "দৈনিক কর্মপরামর্শ ও সতর্কতা" : language === "hi" ? "दैनिक कार्यपरामर्श एवं सावधानी" : "Daily Guidance & Advisory"}
                      </div>
                      <p className="text-sm font-medium text-foreground leading-relaxed">
                        {language === "bn"
                          ? result.daily_tara_bala.guidance_bn
                          : language === "hi"
                          ? result.daily_tara_bala.guidance_hi
                          : result.daily_tara_bala.guidance_en}
                      </p>
                    </div>
                  </div>
                )}

                {/* 2. Complete 9 Taras Grid (27 Constellations) */}
                <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm">
                  <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2 mb-1">
                    <Star className="size-5 text-amber-500" />
                    <span>{ui.tarabalaHeading}</span>
                  </h3>
                  <p className="text-xs text-muted-foreground mb-6">{ui.tarabalaSubheading}</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {result.tarabala.map((t) => (
                      <div
                        key={t.tara_index}
                        className={`rounded-2xl p-4 border transition-all ${
                          t.is_auspicious
                            ? "border-emerald-500/30 bg-emerald-500/5"
                            : "border-rose-500/30 bg-rose-500/5"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-sm text-foreground">
                            {language === "bn" ? t.tara_name_bn : language === "hi" ? t.tara_name_hi : t.tara_name}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              t.is_auspicious
                                ? "bg-emerald-500/20 text-emerald-700 border border-emerald-500/30"
                                : "bg-rose-500/20 text-rose-700 border border-rose-500/30"
                            }`}
                          >
                            {t.is_auspicious ? ui.auspiciousBadge : ui.inauspiciousBadge}
                          </span>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                          {language === "bn"
                            ? t.significance_bn || t.significance
                            : language === "hi"
                            ? t.significance_hi || t.significance
                            : t.significance_en || t.significance}
                        </p>

                        <div className="pt-2 border-t border-border/40 text-[11px] font-semibold text-foreground/80">
                          <span className="text-muted-foreground font-normal">
                            {language === "bn" ? "নক্ষত্রসমূহ: " : language === "hi" ? "नक्षत्र: " : "Stars: "}
                          </span>
                          {(language === "bn" && t.nakshatras_bn?.length
                            ? t.nakshatras_bn
                            : language === "hi" && t.nakshatras_hi?.length
                            ? t.nakshatras_hi
                            : t.nakshatras
                          ).join(", ")}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Next 30-Day Personal Tara & Panchak Muhurat Planner */}
                <ThirtyDayTaraCalendarCard rows={result.thirty_day_tara_calendar} language={language} />

                {/* 4. 27-Star Marriage Partner Compatibility Matrix */}
                <PartnerStarCompatibilityCard milanRows={result.partner_compatibility} language={language} />
              </div>
            )}

            {/* =================================================================== */}
            {/* TAB 5: TRAITS, CAREER & VEDIC REMEDIES */}
            {/* =================================================================== */}
            {activeTab === "traits" && (
              <div className="space-y-8 fade-in">
                {/* 1. Nakshatra Disposition & Totem Matrix */}
                {result.disposition && (
                  <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm">
                    <h4 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                      <Award className="size-5 text-amber-500" />
                      <span>
                        {language === "bn"
                          ? "নক্ষত্রের স্বভাব, গুণ ও টোটেম রূপরেখা"
                          : language === "hi"
                          ? "नक्षत्र स्वभाव, गुण एवं टोटेम स्वरूप"
                          : "Nakshatra Disposition & Totem Matrix"}
                      </span>
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                      <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                        <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                          {language === "bn" ? "স্বভাব শ্রেণি" : language === "hi" ? "स्वभाव श्रेणी" : "Disposition"}
                        </div>
                        <div className="text-sm font-bold text-foreground">
                          {language === "bn"
                            ? result.disposition.disposition_bn
                            : language === "hi"
                            ? (result.disposition.disposition_hi || result.disposition.disposition_en)
                            : result.disposition.disposition_en}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                        <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                          {language === "bn" ? "গুণ বিভাজন" : language === "hi" ? "गुण विभाजन" : "Gunas"}
                        </div>
                        <div className="text-sm font-bold text-foreground">
                          {language === "bn"
                            ? result.disposition.gunas_bn
                            : language === "hi"
                            ? (result.disposition.gunas_hi || result.disposition.gunas_en)
                            : result.disposition.gunas_en}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                        <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                          {language === "bn" ? "পবিত্র পক্ষী" : language === "hi" ? "पवित्र पक्षी" : "Sacred Bird"}
                        </div>
                        <div className="text-sm font-bold text-foreground">
                          {language === "bn"
                            ? result.disposition.sacred_bird_bn
                            : language === "hi"
                            ? (result.disposition.sacred_bird_hi || result.disposition.sacred_bird_en)
                            : result.disposition.sacred_bird_en}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-surface-muted/40 border border-border/60">
                        <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                          {language === "bn" ? "দিক ও বর্ণ" : language === "hi" ? "दिशा व वर्ण" : "Direction & Varna"}
                        </div>
                        <div className="text-sm font-bold text-foreground">
                          {language === "bn"
                            ? `${result.disposition.direction_bn} • ${result.disposition.caste_varna_bn}`
                            : language === "hi"
                            ? `${result.disposition.direction_hi || result.disposition.direction_en} • ${result.disposition.caste_varna_hi || result.disposition.caste_varna_en}`
                            : `${result.disposition.direction_en} • ${result.disposition.caste_varna_en}`}
                        </div>
                      </div>
                    </div>

                    {result.disposition.suitable_activities_bn.length > 0 && (
                      <div className="pt-4 border-t border-border/60">
                        <div className="text-xs font-bold text-muted-foreground uppercase mb-2">
                          {language === "bn" ? "এই নক্ষত্রে কোন কোন কাজ পরম শুভ ও সফলদায়ক:" : language === "hi" ? "इस नक्षत्र में शुभ व कल्याणकारी कार्य:" : "Classical Auspicious Activities:"}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(language === "bn"
                            ? result.disposition.suitable_activities_bn
                            : language === "hi"
                            ? (result.disposition.suitable_activities_hi?.length ? result.disposition.suitable_activities_hi : result.disposition.suitable_activities_en)
                            : result.disposition.suitable_activities_en
                          ).map((act, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-900 border border-amber-300"
                            >
                              ✦ {act}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Overview, Strengths, Cautions & Remedies */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Overview & Strengths */}
                  <div className="space-y-6">
                    <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 shadow-sm">
                      <h4 className="font-display text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                        <Sparkles className="size-4 text-amber-500" />
                        <span>{ui.overviewHeading}</span>
                      </h4>
                      <p className="text-sm text-foreground/90 leading-relaxed">{result.traits.overview}</p>
                    </div>

                    <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-6 shadow-sm">
                      <h4 className="font-display text-lg font-bold text-emerald-800 mb-3 flex items-center gap-2">
                        <CheckCircle2 className="size-5 text-emerald-600" />
                        <span>{ui.strengthsHeading}</span>
                      </h4>
                      <ul className="space-y-2.5 text-sm text-foreground/90">
                        {result.traits.strengths.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="size-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                            <span className="leading-snug">{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Cautions & Remedies */}
                  <div className="space-y-6">
                    <div className="rounded-3xl border border-rose-500/30 bg-rose-500/5 p-6 shadow-sm">
                      <h4 className="font-display text-lg font-bold text-rose-800 mb-3 flex items-center gap-2">
                        <AlertTriangle className="size-5 text-rose-600" />
                        <span>{ui.cautionsHeading}</span>
                      </h4>
                      <ul className="space-y-2.5 text-sm text-foreground/90">
                        {result.traits.cautions_and_pitfalls.map((c, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="size-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
                            <span className="leading-snug">{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-6 shadow-sm">
                      <h4 className="font-display text-lg font-bold text-amber-800 mb-3 flex items-center gap-2">
                        <Heart className="size-5 text-amber-600" />
                        <span>{ui.remediesHeading}</span>
                      </h4>
                      <ul className="space-y-2.5 text-sm text-foreground/90">
                        {result.traits.beneficial_actions_and_remedies.map((r, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="size-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                            <span className="leading-snug">{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* 3. Suitable Careers */}
                <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm">
                  <h4 className="font-display text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <Briefcase className="size-5 text-amber-500" />
                    <span>{ui.careerHeading}</span>
                  </h4>
                  <div className="flex flex-wrap gap-2.5">
                    {result.traits.career_fields.map((career, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500/10 text-amber-900 border border-amber-500/20 shadow-2xs"
                      >
                        ✦ {career}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 4. Saptarishis Predictive Techniques Panel */}
                {result.client_rules && (
                  <NakshatraTechniquesPanel rules={result.client_rules} language={language} />
                )}

                {/* 4b. Other Planet & Ascendant Nakshatra Insights */}
                <OtherPlanetNakshatrasCard
                  insights={result.other_planet_nakshatra_insights}
                  language={language}
                />

                {/* 5. Moon Sign Rules from 01.pdf */}
                {result.rashi_client_rules && (
                  <ClientRulesPanel
                    profile={result.rashi_client_rules}
                    kpReference={undefined}
                    language={language}
                  />
                )}
              </div>
            )}

            {/* Recalculate CTA Bar */}
            <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  window.scrollTo({ top: 150, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
                <span>
                  {language === "bn"
                    ? "অন্য জন্ম বিবরণ দিয়ে পুনরায় গণনা করুন"
                    : language === "hi"
                    ? "अन्य विवरण से पुनः गणना करें"
                    : "Recalculate with different birth details"}
                </span>
              </button>

              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAskAiAboutNakshatra}
                  className="bg-indigo-600 text-white font-bold hover:bg-indigo-700"
                >
                  <MessageSquare className="size-3.5 mr-1.5" />
                  {language === "bn"
                    ? "এই নক্ষত্র নিয়ে AI-কে প্রশ্ন করুন"
                    : language === "hi"
                    ? "इस नक्षत्र पर AI से पूछें"
                    : "Ask AI About This Star"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleOpenPrefilledKundli}
                  className="border-cyan-400 text-cyan-900 font-bold hover:bg-cyan-50"
                >
                  {language === "bn"
                    ? "পূর্ণ কুণ্ডলী চার্ট খুলুন"
                    : language === "hi"
                    ? "पूर्ण कुंडली चार्ट खोलें"
                    : "Open Full Kundli"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleOpenPrefilledMatching}
                  className="border-rose-300 text-rose-800 font-bold hover:bg-rose-50"
                >
                  {language === "bn"
                    ? "বিবাহ মিলন (৩৬ গুণ)"
                    : language === "hi"
                    ? "विवाह मिलान (36 गुण)"
                    : "Match This Star"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleOpenPrefilledPdfReport}
                  className="border-amber-400 text-amber-900 font-bold hover:bg-amber-50"
                >
                  {language === "bn"
                    ? "পূর্ণ কুণ্ডলী PDF রিপোর্ট"
                    : language === "hi"
                    ? "पूर्ण कुंडली PDF रिपोर्ट"
                    : "Full Kundli PDF Report"}
                </Button>
                <Link href="/appointments">
                  <Button size="sm" className="bg-amber-500 text-amber-950 font-black hover:bg-amber-400">
                    {language === "bn"
                      ? "অভিজ্ঞ জ্যোতিষীর সাথে বিস্তারিত পরামর্শ করুন"
                      : language === "hi"
                      ? "विस्तृत परामर्श के लिए ज्योतिषी से संपर्क करें"
                      : "Consult Astrologer for Detailed Nakshatra Kundali"}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Calculation Audit Details */}
            <CalculationDetails
              timezone={result.timezone_resolution}
              calculation={result.calculation}
              ayanamsaName={result.ayanamsa_name}
              houseSystem="Whole Sign"
              language={language}
            />
          </section>
        )}

        {/* =========================================================================
            4. STEP 1, STEP 2, STEP 3: HOW TO CALCULATE
        ========================================================================= */}
        <div className="rounded-3xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-xs font-bold text-amber-900">
              <Star className="size-3 text-amber-600" />
              <span>{language === "bn" ? "সহজ ৩টি ধাপ" : language === "hi" ? "सरल 3 चरण" : "3 Simple Steps"}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
              {NAKSHATRA_STEPS.title[language]}
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {NAKSHATRA_STEPS.subtitle[language]}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {NAKSHATRA_STEPS.steps.map((st) => (
              <div
                key={st.step}
                className="relative overflow-hidden rounded-2xl border border-amber-200/70 bg-gradient-to-b from-amber-50/40 via-white to-white p-5 space-y-2.5 shadow-2xs hover:shadow-xs hover:border-amber-400 transition-all"
              >
                <div className="size-9 rounded-xl bg-[#f39419] text-stone-950 font-black flex items-center justify-center text-sm shadow-2xs">
                  0{st.step}
                </div>
                <h4 className="text-sm font-bold text-stone-900 pt-1">
                  {st.title[language]}
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {st.desc[language]}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* =========================================================================
            5. ASTROTALK CANONICAL GUIDE: UNLOCK YOUR COSMIC DESTINY
        ========================================================================= */}
        <div className="rounded-3xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-8">
          <div className="space-y-3">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-stone-900 tracking-tight">
              {NAKSHATRA_ASTROTALK_GUIDE.mainTitle[language]}
            </h2>

            <div className="space-y-2 rounded-2xl bg-stone-50/70 border border-stone-200/80 p-5">
              <h3 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
                <Sparkles className="size-4 text-amber-600" />
                <span>{NAKSHATRA_ASTROTALK_GUIDE.whatIsTitle[language]}</span>
              </h3>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                {NAKSHATRA_ASTROTALK_GUIDE.whatIsContent[language]}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="border-b border-stone-100 pb-2">
              <h3 className="text-lg sm:text-xl font-serif font-bold text-stone-900">
                {NAKSHATRA_ASTROTALK_GUIDE.roleTitle[language]}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {NAKSHATRA_ASTROTALK_GUIDE.roles.map((r, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-stone-200/90 bg-stone-50/40 p-4 sm:p-5 space-y-2 hover:bg-white hover:border-amber-300 transition-all shadow-2xs"
                >
                  <h4 className="text-xs sm:text-sm font-bold text-amber-900">
                    {r.title[language]}
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {r.desc[language]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* =========================================================================
            6. ALL 27 NAKSHATRAS IN ORDER: DISCOVER YOURSELF IN DETAIL
        ========================================================================= */}
        <div className="rounded-3xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-100">
            <div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
                {language === "bn"
                  ? "২৭টি নক্ষত্রের প্রামাণ্য তালিকা (নক্ষত্র পরিচয়)"
                  : language === "hi"
                  ? "27 नक्षत्रों की विस्तृत सूची (व्यक्तित्व व फल)"
                  : "Nakshatra List in Order: Discover Yourself in Detail"}
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                {language === "bn"
                  ? "অশ্বিনী থেকে রেবতী — প্রতিটি নক্ষত্রের ব্যক্তিত্ব, ক্যারিয়ার, স্বাস্থ্য ও সম্পর্কের বিশেষত্ব জানুন"
                  : language === "hi"
                  ? "अश्विनी से रेवती तक — स्वभाव, आजीविका, स्वास्थ्य एवं वैवाहिक संबंध"
                  : "From Ashwini to Revati — explore personality, career, health, and relationship demeanor"}
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-stone-400" />
              <input
                type="text"
                value={nakshatraSearch}
                onChange={(e) => setNakshatraSearch(e.target.value)}
                placeholder={language === "bn" ? "নক্ষত্র খুঁজুন..." : language === "hi" ? "नक्षत्र खोजें..." : "Search Nakshatra..."}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50/60 focus:bg-white focus:border-amber-500 focus:outline-none transition-all"
              />
              {nakshatraSearch && (
                <button
                  type="button"
                  onClick={() => setNakshatraSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Planetary Lord Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-bold text-stone-500 mr-1">
              {language === "bn" ? "অধিপতি গ্রহ:" : language === "hi" ? "स्वामी ग्रह:" : "Ruling Lord:"}
            </span>
            {[
              { id: "all", label: language === "bn" ? "সকল (২৭)" : language === "hi" ? "सभी (27)" : "All (27)" },
              { id: "ketu", label: language === "bn" ? "কেতু" : language === "hi" ? "केतु" : "Ketu" },
              { id: "venus", label: language === "bn" ? "শুক্র" : language === "hi" ? "शुक्र" : "Venus" },
              { id: "sun", label: language === "bn" ? "সূর্য" : language === "hi" ? "सूर्य" : "Sun" },
              { id: "moon", label: language === "bn" ? "চন্দ্র" : language === "hi" ? "चंद्र" : "Moon" },
              { id: "mars", label: language === "bn" ? "মঙ্গল" : language === "hi" ? "मंगल" : "Mars" },
              { id: "rahu", label: language === "bn" ? "রাহু" : language === "hi" ? "राहु" : "Rahu" },
              { id: "jupiter", label: language === "bn" ? "বৃহস্পতি" : language === "hi" ? "बृहस्पति" : "Jupiter" },
              { id: "saturn", label: language === "bn" ? "শনি" : language === "hi" ? "शनि" : "Saturn" },
              { id: "mercury", label: language === "bn" ? "বুধ" : language === "hi" ? "बुध" : "Mercury" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedLordFilter(f.id)}
                className={`px-3 py-1 text-xs rounded-full font-bold transition-all cursor-pointer ${
                  selectedLordFilter === f.id
                    ? "bg-[#f39419] text-stone-950 font-extrabold shadow-2xs"
                    : "bg-stone-100/80 text-stone-600 hover:bg-stone-200/70"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {filteredNakshatras.map((n) => (
              <div
                key={n.id}
                className="rounded-2xl border border-stone-200/90 bg-stone-50/30 hover:bg-white p-5 space-y-3.5 transition-all shadow-2xs hover:shadow-xs hover:border-amber-300"
              >
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <div>
                    <h4 className="text-base font-serif font-bold text-stone-900">
                      {n.name[language]}
                    </h4>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      {language === "bn" ? "রাশি বিস্তার:" : language === "hi" ? "राशि विस्तार:" : "Zodiac Span:"}{" "}
                      <span className="font-semibold text-stone-700">{n.rashi[language]}</span>
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                    <span>{n.lord[language]}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-bold text-stone-900 block mb-0.5">
                      • {language === "bn" ? "ব্যক্তিত্ব (Personality):" : language === "hi" ? "व्यक्तित्व (Personality):" : "Personality:"}
                    </span>
                    <p className="text-stone-600 leading-relaxed pl-3">
                      {n.personality[language]}
                    </p>
                  </div>

                  <div>
                    <span className="font-bold text-stone-900 block mb-0.5">
                      • {language === "bn" ? "ক্যারিয়ার ও জীবিকা (Career):" : language === "hi" ? "आजीविका (Career):" : "Career:"}
                    </span>
                    <p className="text-stone-600 leading-relaxed pl-3">
                      {n.career[language]}
                    </p>
                  </div>

                  <div>
                    <span className="font-bold text-stone-900 block mb-0.5">
                      • {language === "bn" ? "স্বাস্থ্য প্রবণতা (Health Issues):" : language === "hi" ? "स्वास्थ्य (Health Issues):" : "Health Issues:"}
                    </span>
                    <p className="text-stone-600 leading-relaxed pl-3">
                      {n.health[language]}
                    </p>
                  </div>

                  <div>
                    <span className="font-bold text-stone-900 block mb-0.5">
                      • {language === "bn" ? "সম্পর্ক ও দাম্পত্য (Relationship):" : language === "hi" ? "संबंध (Relationship):" : "Relationship:"}
                    </span>
                    <p className="text-stone-600 leading-relaxed pl-3">
                      {n.relationship[language]}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredNakshatras.length === 0 && (
            <div className="py-12 text-center text-xs text-stone-500">
              {language === "bn"
                ? "কোনো নক্ষত্র পাওয়া যায়নি। অন্য বানান দিয়ে অনুসন্ধান করুন।"
                : language === "hi"
                ? "कोई नक्षत्र नहीं मिला। पुनः प्रयास करें।"
                : "No Nakshatras match your search."}
            </div>
          )}
        </div>

        {/* =========================================================================
            7. DISCOVER MORE ABOUT YOURSELF (RELATED TOOLS)
        ========================================================================= */}
        <div className="rounded-3xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
              {language === "bn"
                ? "নিজের সম্পর্কে আরও জানুন (সম্পর্কিত বৈদিক গণনা)"
                : language === "hi"
                ? "अपने बारे में और अधिक जानें (अन्य वैदिक सेवाएं)"
                : "Discover More About Yourself"}
            </h3>
            <p className="text-xs text-stone-500">
              {language === "bn"
                ? "আপনার কুন্ডলী, প্রেম ও ভাগ্যের সম্পূর্ণ মহাজাগতিক রূপরেখা আবিষ্কার করুন"
                : language === "hi"
                ? "अपनी कुंडली, प्रेम और भाग्य की संपूर्ण जानकारी प्राप्त करें"
                : "Explore your full Vedic birth chart, love compatibility, and life timelines"}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {NAKSHATRA_RELATED_TOOLS.map((tool, i) => (
              <Link
                key={i}
                href={tool.href}
                className="group rounded-2xl border border-stone-200/80 bg-stone-50/50 hover:bg-white p-5 space-y-2 hover:border-amber-400 hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="size-8 rounded-xl bg-amber-500/10 text-amber-800 flex items-center justify-center font-bold text-xs group-hover:bg-[#f39419] group-hover:text-stone-950 transition-colors">
                    ✦
                  </div>
                  <h4 className="text-sm font-bold text-stone-900 group-hover:text-amber-800 transition-colors">
                    {tool.title[language]}
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {tool.desc[language]}
                  </p>
                </div>
                <div className="pt-2 flex items-center gap-1 text-xs font-bold text-amber-700 group-hover:text-amber-900 group-hover:translate-x-1 transition-all">
                  <span>{language === "bn" ? "গণনা করুন" : language === "hi" ? "गणना करें" : "Explore Now"}</span>
                  <span>→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* =========================================================================
            8. FREQUENTLY ASKED QUESTIONS (FAQ)
        ========================================================================= */}
        <div className="rounded-3xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-xs font-bold text-amber-900">
              <HelpCircle className="size-3 text-amber-600" />
              <span>{language === "bn" ? "সাধারণ জিজ্ঞাসা" : language === "hi" ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently Asked Questions"}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-stone-900">
              {language === "bn"
                ? "নক্ষত্র সংক্রান্ত সচরাচর জিজ্ঞাসিত প্রশ্নোত্তর"
                : language === "hi"
                ? "नक्षत्र से संबंधित महत्वपूर्ण प्रश्न व उत्तर"
                : "Frequently Asked Questions About Nakshatras"}
            </h3>
          </div>

          <div className="space-y-3">
            {NAKSHATRA_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-stone-200/80 bg-stone-50/40 overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left hover:bg-stone-50 cursor-pointer transition-colors"
                  >
                    <span className="text-xs sm:text-sm font-bold text-stone-900">
                      {faq.question[language]}
                    </span>
                    <ChevronDown
                      className={`size-4 text-stone-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-amber-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-stone-100">
                      {faq.answer[language]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <FeatureCoinModal
        open={coinModalOpen}
        onClose={() => setCoinModalOpen(false)}
        featureName={nakshatraFeature?.name || (language === "bn" ? "নক্ষত্র ক্যালকুলেটর" : "Nakshatra Calculator")}
        requiredCoins={nakshatraFeature?.coins ?? 10}
        walletBalance={walletBalance}
        reason={coinModalReason}
        language={language}
      />

      <SiteFooter />
    </div>
  );
}
