"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Scroll,
  Sparkles,
  ShieldCheck,
  Flame,
  RotateCcw,
  Printer,
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Package,
  Calendar,
  Clock,
  MapPin,
  User,
  ArrowRight,
  BookOpen,
  Scale,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DivinLinkQrCard } from "@/components/ui/divinlink-qr-card";
import { BirthPlaceField, type SelectedPlace } from "@/components/astrology/birth-place-field";
import { KundliDiamondChart } from "@/components/astrology/kundli-diamond-chart";
import { CalculatorReportCta } from "@/components/reports/calculator-report-cta";
import { inferPlaceWithTimezone, saveReportPrefill } from "@/lib/report-prefill";
import { astrologyApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useProfile } from "@/hooks/use-profile";
import { useLanguage } from "@/providers/language-provider";
import type {
  AnnualHoroscopeRequest,
  AnnualHoroscopeResponse,
  AstrologyLanguage,
  KundliChartPlanet,
  VarshphalPlanet,
} from "@/types";

const PLANET_CODE_MAP: Record<string, string> = {
  sun: "Su",
  moon: "Mo",
  mars: "Ma",
  mercury: "Me",
  jupiter: "Ju",
  venus: "Ve",
  saturn: "Sa",
  rahu: "Ra",
  ketu: "Ke",
};

function toSolarReturnChartData(planets: VarshphalPlanet[] = []): {
  ascSignNum: number;
  chartPlanets: KundliChartPlanet[];
} {
  const first = planets[0];
  const ascSignNum = first ? ((first.sign_num - first.house + 12) % 12) + 1 : 1;
  const chartPlanets: KundliChartPlanet[] = planets.map((p) => ({
    name: p.name,
    symbol: p.symbol,
    code: PLANET_CODE_MAP[p.planet_id] || p.name.slice(0, 2),
    degree: p.degree,
    sign_num: p.sign_num,
    house_num: p.house,
    d9_sign_num: p.sign_num,
    d9_house_num: p.house,
    is_retrograde: p.planet_id === "rahu" || p.planet_id === "ketu",
  }));
  return { ascSignNum, chartPlanets };
}

const TARGET_YEARS = [2026, 2027, 2028];

const PILLAR_ICONS: Record<string, string> = {
  career: "💼",
  finance: "💰",
  health: "🌿",
  love: "❤️",
  family: "🏡",
  luck: "✨",
};

const FOCUS_AREAS = [
  { id: "general", en: "Overall Life", bn: "সার্বিক জীবন", hi: "समग्र जीवन" },
  { id: "career", en: "Career & Business", bn: "কর্ম ও চাকরি", hi: "करियर एवं व्यापार" },
  { id: "finance", en: "Liquid Wealth", bn: "অর্থ ও সঞ্চয়", hi: "धन एवं संचय" },
  { id: "love", en: "Love & Marriage", bn: "প্রেম ও বিবাহ", hi: "प्रेम एवं विवाह" },
  { id: "health", en: "Health & Vitality", bn: "স্বাস্থ্য ও আরোগ্য", hi: "स्वास्थ्य व आरोग्यता" },
  { id: "family", en: "Family Peace", bn: "পারিবারিক শান্তি", hi: "पारिवारिक शांति" },
  { id: "debt", en: "Debt & Legal", bn: "ঋণমুক্তি ও মামলা", hi: "ऋणमुक्ति एवं विवाद" },
] as const;

export default function AnnualHoroscopePage() {
  const router = useRouter();
  const { language } = useLanguage();
  const lang = (["en", "bn", "hi"].includes(language) ? language : "en") as AstrologyLanguage;
  const { isSignedIn } = useAuth();
  const { data: profile } = useProfile({ enabled: isSignedIn });

  const [targetYear, setTargetYear] = React.useState<number>(2026);
  const [primaryFocus, setPrimaryFocus] = React.useState<string>("general");

  // Form states
  const [clientName, setClientName] = React.useState<string>("");
  const [gender, setGender] = React.useState<"male" | "female" | "other">("male");
  const [birthDay, setBirthDay] = React.useState<number>(15);
  const [birthMonth, setBirthMonth] = React.useState<number>(8);
  const [birthYear, setBirthYear] = React.useState<number>(1995);
  const [birthHour, setBirthHour] = React.useState<number>(10);
  const [birthMinute, setBirthMinute] = React.useState<number>(30);
  const [birthPeriod, setBirthPeriod] = React.useState<"AM" | "PM">("AM");

  const [selectedPlace, setSelectedPlace] = React.useState<SelectedPlace | null>({
    place: "Kolkata, West Bengal, India",
    displayName: "Kolkata, West Bengal, India",
    latitude: 22.5726,
    longitude: 88.3639,
    timezoneName: "Asia/Kolkata",
    timezoneOffset: 5.5,
    timezoneLabel: "IST (UTC+05:30)",
    timezoneAbbreviation: "IST",
    isDst: false,
  });

  const [loading, setLoading] = React.useState<boolean>(false);
  const [loadingStep, setLoadingStep] = React.useState<string>("");
  const [report, setReport] = React.useState<AnnualHoroscopeResponse | null>(null);
  const [expandedPillar, setExpandedPillar] = React.useState<string | null>("career");

  const solarReturnChart = React.useMemo(
    () => toSolarReturnChartData(report?.varshphal_planets),
    [report?.varshphal_planets]
  );

  // Pre-fill from user profile (runs once so manual edits aren't overwritten)
  const hasAutoFilledRef = React.useRef(false);
  React.useEffect(() => {
    if (profile && !hasAutoFilledRef.current) {
      hasAutoFilledRef.current = true;
      if (profile.full_name && !clientName) setClientName(profile.full_name);
      if (profile.gender) setGender(profile.gender as "male" | "female" | "other");
      if (profile.birth?.date_of_birth) {
        const parts = profile.birth.date_of_birth.split("-");
        if (parts.length === 3) {
          const py = parseInt(parts[0], 10);
          const pm = parseInt(parts[1], 10);
          const pd = parseInt(parts[2], 10);
          if (!Number.isNaN(py)) setBirthYear(py);
          if (!Number.isNaN(pm)) setBirthMonth(pm);
          if (!Number.isNaN(pd)) setBirthDay(pd);
        }
      }
      if (profile.birth?.time_of_birth) {
        const tParts = profile.birth.time_of_birth.split(":");
        if (tParts.length >= 2) {
          let h = parseInt(tParts[0], 10);
          const m = parseInt(tParts[1], 10);
          if (!Number.isNaN(h)) {
            if (h >= 12) {
              setBirthPeriod("PM");
              if (h > 12) h -= 12;
            } else {
              setBirthPeriod("AM");
              if (h === 0) h = 12;
            }
            setBirthHour(h);
          }
          if (!Number.isNaN(m)) setBirthMinute(m);
        }
      }
      const b = profile.birth;
      const placeName = b?.place || [b?.city, b?.state, b?.country].filter(Boolean).join(", ");
      if (placeName && b?.latitude != null && b?.longitude != null) {
        const tzOffset =
          b.timezone_offset != null && !Number.isNaN(Number(b.timezone_offset))
            ? Number(b.timezone_offset)
            : b.timezone != null && !Number.isNaN(Number(b.timezone))
              ? Number(b.timezone)
              : 5.5;
        const tzName = typeof b.timezone === "string" && Number.isNaN(Number(b.timezone)) ? b.timezone : null;
        setSelectedPlace({
          place: placeName,
          displayName: placeName,
          latitude: Number(b.latitude),
          longitude: Number(b.longitude),
          timezoneName: tzName,
          timezoneOffset: tzOffset,
          timezoneLabel: tzName || `UTC+${tzOffset}`,
          timezoneAbbreviation: null,
          isDst: false,
        });
      }
    }
  }, [profile, clientName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isSignedIn) {
      toast.error(
        lang === "bn"
          ? "বর্ষফল সনদ গণনার জন্য অনুগ্রহ করে সাইন ইন করুন।"
          : lang === "hi"
          ? "वर्षफल प्रमाणपत्र हेतु कृपया साइन इन करें।"
          : "Please sign in to generate your Annual Varshphal Dossier."
      );
      router.push("/login?next=/annual-horoscope");
      return;
    }

    if (!clientName.trim()) {
      toast.error(
        lang === "bn"
          ? "অনুগ্রহ করে আপনার নাম লিখুন।"
          : lang === "hi"
          ? "कृपया अपना नाम दर्ज करें।"
          : "Please enter your name."
      );
      return;
    }

    if (!selectedPlace) {
      toast.error(
        lang === "bn"
          ? "অনুগ্রহ করে জন্মস্থান নির্বাচন করুন।"
          : lang === "hi"
          ? "कृपया जन्म स्थान चुनें।"
          : "Please select your birthplace."
      );
      return;
    }

    const pad = (n: number) => String(n).padStart(2, "0");
    const date_of_birth = `${birthYear}-${pad(birthMonth)}-${pad(birthDay)}`;
    let h24 = birthHour;
    if (birthPeriod === "PM" && h24 < 12) h24 += 12;
    if (birthPeriod === "AM" && h24 === 12) h24 = 0;
    const time_of_birth = `${pad(h24)}:${pad(birthMinute)}`;

    const payload: AnnualHoroscopeRequest = {
      client_name: clientName.trim(),
      date_of_birth,
      time_of_birth,
      city_name: selectedPlace.displayName || selectedPlace.place,
      latitude: selectedPlace.latitude,
      longitude: selectedPlace.longitude,
      timezone: selectedPlace.timezoneOffset ?? 5.5,
      target_year: targetYear,
      language: lang,
      primary_focus: primaryFocus as any,
    };

    setLoading(true);
    setLoadingStep(
      lang === "bn"
        ? "সুইস এফিমেরিস দিয়ে সোলার রিটার্ন গোচর লগ্ন গণনা হচ্ছে..."
        : lang === "hi"
        ? "स्विस एफेमेरिस द्वारा सोलर रिटर्न वर्ष लग्न की गणना हो रही है..."
        : "Computing Solar Return & planetary longitudes via Swiss Ephemeris..."
    );

    try {
      const res = await astrologyApi.annualHoroscope(payload);
      setReport(res);
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast.success(
        lang === "bn"
          ? `${targetYear} বর্ষফল সনদ সফলভাবে প্রস্তুত হয়েছে!`
          : `${targetYear} Varshphal Dossier generated successfully!`
      );
    } catch (err: any) {
      console.error("Annual horoscope calculation error:", err);
      toast.error(
        err?.message ||
          (lang === "bn"
            ? "বর্ষফল গণনা ব্যর্থ হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।"
            : "Failed to generate Varshphal. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRedirectPdf = () => {
    saveReportPrefill({
      targetSlug: "varshphal-2027",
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
    router.push("/shop/reports/varshphal-2027?prefill=1");
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined" && report?.report_id) {
      const url = `${window.location.origin}/verify/annual-report/${report.report_id}`;
      navigator.clipboard.writeText(url);
      toast.success(
        lang === "bn"
          ? "ভেরিফিকেশন লিংক কপি হয়েছে!"
          : lang === "hi"
          ? "सत्यापन लिंक कॉपी हो गया!"
          : "Verification link copied to clipboard!"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fff8f3] via-[#fff8f3] to-[#fbf8f1] text-[#2a1e17] flex flex-col font-sans">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10 flex-1 w-full space-y-10">
        {!report ? (
          <>
            {/* Tool Hero */}
            <div className="text-center space-y-4">
              <div className="mx-auto size-16 rounded-full border-2 border-amber-600 bg-gradient-to-tr from-amber-500 via-amber-300 to-amber-500 flex items-center justify-center shadow-lg">
                <Scroll className="size-8 text-amber-950" />
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold text-amber-900 border border-amber-300">
                <Sparkles className="size-3.5 text-amber-600" />
                <span>
                  {lang === "bn"
                    ? "সুইস এফিমেরিস • সোলার রিটার্ন (বর্ষপ্রবেশ)"
                    : lang === "hi"
                    ? "स्विस एफेमेरिस • सोलर रिटर्न (वर्षप्रवेश)"
                    : "Swiss Ephemeris • Solar Return (Varshpravesh)"}
                </span>
              </div>

              <h1 className="font-cinzel text-3xl sm:text-5xl font-black text-amber-950 tracking-tight">
                {lang === "bn"
                  ? "বার্ষিক সোলার রিটার্ন রাশিফল"
                  : lang === "hi"
                  ? "वार्षिक सोलर रिटर्न राशिफल"
                  : "Annual Solar Return Forecast"}
              </h1>

              <p className="max-w-2xl mx-auto text-sm sm:text-base leading-relaxed text-[#6b5840]">
                {lang === "bn"
                  ? "আপনার সূর্য প্রত্যাবর্তন (Varshpravesh) কুণ্ডলী ছক, ৯টি গ্রহের অবস্থান, ৪ ত্রৈমাসিক সময়রেখা, ৬টি জীবন স্তম্ভ এবং প্রতিকারের পূর্ণাঙ্গ বার্ষিক রিপোর্ট।"
                  : lang === "hi"
                  ? "आपकी सूर्य प्रत्यावर्तन (वर्षप्रवेश) कुंडली, 9 ग्रहों की स्थिति, 4 त्रैमासिक समय-सारणी, 6 जीवन स्तंभ और शास्त्रोक्त उपायों की संपूर्ण वार्षिक रिपोर्ट।"
                  : "Complete 1-year Solar Return (Varshpravesh) chart, 9 planetary house placements, quarterly roadmap, 6 life pillars & remedies."}
              </p>

              <div className="pt-1">
                <Link
                  href="/lal-kitab"
                  className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white px-4 py-1.5 text-xs font-bold text-amber-900 shadow-2xs hover:bg-amber-50 transition-colors"
                >
                  <BookOpen className="size-3.5 text-amber-600" />
                  <span>
                    {lang === "bn"
                      ? "আসল ১৯৫২ লাল কিতাব টেবা, ঋণ ও মাসিক বর্ষফল ছকের জন্য লাল কিতাব কুণ্ডলী খুলুন"
                      : lang === "hi"
                      ? "1952 लाल किताब टेवा, ऋण व मासिक वर्षफल कुंडली के लिए लाल किताब पेज खोलें"
                      : "Want 1952 Lal Kitab Varshphal, 12 Monthly Charts & Debts? Open Lal Kitab Kundli"}
                  </span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>

            {/* Target Year Picker */}
            <div className="rounded-3xl border border-amber-200/90 bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-900 mb-3">
                  {lang === "bn" ? "টার্গেট বর্ষফল বছর নির্বাচন করুন:" : "Target Varshphal Year:"}
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {TARGET_YEARS.map((y) => {
                    const active = targetYear === y;
                    return (
                      <button
                        key={y}
                        type="button"
                        onClick={() => setTargetYear(y)}
                        className={`rounded-2xl py-3 text-base font-black transition-all cursor-pointer ${
                          active
                            ? "bg-amber-600 text-white shadow-md shadow-amber-600/30 scale-[1.02]"
                            : "bg-amber-50/60 text-stone-700 border border-amber-200 hover:border-amber-400"
                        }`}
                      >
                        {y}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Focus Picker */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-900 mb-3">
                  {lang === "bn" ? "বিশেষ জীবন স্তম্ভের ওপর জোর দিন:" : "Primary Focus Area:"}
                </label>
                <div className="flex flex-wrap gap-2">
                  {FOCUS_AREAS.map((f) => {
                    const active = primaryFocus === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPrimaryFocus(f.id)}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? "bg-amber-800 text-white shadow-sm"
                            : "bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200"
                        }`}
                      >
                        {lang === "bn" ? f.bn : lang === "hi" ? f.hi : f.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Birth Details Form */}
              <form onSubmit={handleSubmit} className="pt-4 border-t border-amber-100 space-y-5">
                <h2 className="text-base font-bold text-amber-950 flex items-center gap-2">
                  <User className="size-4 text-amber-600" />
                  <span>{lang === "bn" ? "জাতক/জাতিকার জন্ম বিবরণ" : "Birth Details"}</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      {lang === "bn" ? "পূর্ণ নাম" : "Full Name"} *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={lang === "bn" ? "আপনার নাম" : "Your Name"}
                      className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-hidden"
                    />
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      {lang === "bn" ? "লিঙ্গ" : "Gender"}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["male", "female", "other"] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGender(g)}
                          className={`rounded-xl py-2.5 text-xs font-bold capitalize transition-all cursor-pointer ${
                            gender === g
                              ? "bg-amber-600 text-white"
                              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                          }`}
                        >
                          {g === "male" ? (lang === "bn" ? "পুরুষ" : "Male") : g === "female" ? (lang === "bn" ? "মহিলা" : "Female") : "Other"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Birth Date */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-amber-600" />
                    <span>{lang === "bn" ? "জন্ম তারিখ (দিন / মাস / বছর)" : "Birth Date (Day / Month / Year)"}</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={Number.isNaN(birthDay) ? "" : birthDay}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (!raw) {
                          setBirthDay(Number.NaN);
                          return;
                        }
                        const n = parseInt(raw, 10);
                        if (!Number.isNaN(n)) setBirthDay(n);
                      }}
                      onBlur={() => setBirthDay((d) => (Number.isNaN(d) ? 15 : Math.min(31, Math.max(1, d))))}
                      className="rounded-xl border border-stone-300 px-3 py-2 text-sm text-center focus:border-amber-500 focus:outline-hidden"
                      placeholder="DD"
                    />
                    <select
                      value={birthMonth}
                      onChange={(e) => setBirthMonth(parseInt(e.target.value, 10))}
                      className="rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-hidden"
                    >
                      {[
                        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
                      ].map((m, idx) => (
                        <option key={m} value={idx + 1}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1920}
                      max={2026}
                      value={Number.isNaN(birthYear) ? "" : birthYear}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (!raw) {
                          setBirthYear(Number.NaN);
                          return;
                        }
                        const n = parseInt(raw, 10);
                        if (!Number.isNaN(n)) setBirthYear(n);
                      }}
                      onBlur={() => setBirthYear((y) => (Number.isNaN(y) ? 1995 : Math.min(2026, Math.max(1920, y))))}
                      className="rounded-xl border border-stone-300 px-3 py-2 text-sm text-center focus:border-amber-500 focus:outline-hidden"
                      placeholder="YYYY"
                    />
                  </div>
                </div>

                {/* Birth Time */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1.5">
                    <Clock className="size-3.5 text-amber-600" />
                    <span>{lang === "bn" ? "জন্ম সময় (ঘণ্টা : মিনিট)" : "Birth Time (Hour : Minute)"}</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={Number.isNaN(birthHour) ? "" : birthHour}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (!raw) {
                          setBirthHour(Number.NaN);
                          return;
                        }
                        const n = parseInt(raw, 10);
                        if (!Number.isNaN(n)) setBirthHour(n);
                      }}
                      onBlur={() => setBirthHour((h) => (Number.isNaN(h) ? 10 : Math.min(12, Math.max(1, h))))}
                      className="rounded-xl border border-stone-300 px-3 py-2 text-sm text-center focus:border-amber-500 focus:outline-hidden"
                      placeholder="Hour"
                    />
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={Number.isNaN(birthMinute) ? "" : birthMinute}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (!raw) {
                          setBirthMinute(Number.NaN);
                          return;
                        }
                        const n = parseInt(raw, 10);
                        if (!Number.isNaN(n)) setBirthMinute(n);
                      }}
                      onBlur={() => setBirthMinute((m) => (Number.isNaN(m) ? 30 : Math.min(59, Math.max(0, m))))}
                      className="rounded-xl border border-stone-300 px-3 py-2 text-sm text-center focus:border-amber-500 focus:outline-hidden"
                      placeholder="Minute"
                    />
                    <div className="grid grid-cols-2 gap-1">
                      {(["AM", "PM"] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setBirthPeriod(p)}
                          className={`rounded-xl py-2 text-xs font-bold cursor-pointer ${
                            birthPeriod === p
                              ? "bg-amber-600 text-white"
                              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Birth Place */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-amber-600" />
                    <span>{lang === "bn" ? "জন্মস্থান (শহর বা জেলা)" : "Birth Place (City or District)"}</span>
                  </label>
                  <BirthPlaceField
                    value={selectedPlace}
                    onChange={setSelectedPlace}
                    birthDate={{ year: birthYear, month: birthMonth, day: birthDay }}
                    language={lang}
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700 py-4 text-base font-black text-white shadow-lg shadow-amber-600/30 transition-all hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <span>{loadingStep || (lang === "bn" ? "গণনা চলছে..." : "Calculating...")}</span>
                    ) : (
                      <>
                        <Scroll className="size-5" />
                        <span>
                          {lang === "bn"
                            ? `${targetYear} বর্ষফল সনদ তৈরি করুন`
                            : `Generate ${targetYear} Varshphal Dossier`}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </>
        ) : (
          /* Report View */
          <div className="space-y-8 animate-in fade-in">
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-amber-200/80 print:hidden">
              <button
                type="button"
                onClick={() => setReport(null)}
                className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white px-4 py-2 text-xs font-bold text-amber-900 shadow-xs hover:bg-amber-50 cursor-pointer"
              >
                <RotateCcw className="size-3.5 text-amber-700" />
                <span>{lang === "bn" ? "অন্য জন্মছক গণনা করুন" : lang === "hi" ? "अन्य कुंडली गणना करें" : "Calculate Another"}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRedirectPdf}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-amber-700 cursor-pointer"
                >
                  <Sparkles className="size-3.5" />
                  <span>{lang === "bn" ? "PDF রিপোর্ট ডাউনলোড" : lang === "hi" ? "PDF रिपोर्ट डाउनलोड" : "Download PDF Report"}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="p-2 rounded-full border border-stone-300 bg-white hover:bg-stone-100 cursor-pointer"
                  title="Print view"
                >
                  <Printer className="size-4 text-stone-600" />
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="p-2 rounded-full border border-stone-300 bg-white hover:bg-stone-100 cursor-pointer"
                  title="Copy verification link"
                >
                  <Copy className="size-4 text-stone-600" />
                </button>
              </div>
            </div>

            {/* Score & Personal Details Card */}
            <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-white via-amber-50/40 to-white p-6 sm:p-8 shadow-md">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="size-24 rounded-full border-4 border-amber-400 bg-amber-100/80 flex flex-col items-center justify-center shadow-inner shrink-0">
                  <span className="text-2xl font-black text-amber-950">{report.overall_score}%</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    {lang === "bn" ? "শুভত্ব সূচক" : "Auspicious"}
                  </span>
                </div>

                <div className="flex-1 text-center sm:text-left space-y-1">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-amber-200/70 text-[11px] font-bold text-amber-900 mb-1">
                    {report.target_year} {lang === "bn" ? "বার্ষিক বর্ষফল" : "Annual Varshphal"}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-stone-900">
                    {report.personal_details.name}
                  </h2>
                  <p className="text-xs text-stone-600">
                    {lang === "bn" ? "জন্ম লগ্ন: " : "Natal Lagna: "}
                    <strong className="text-stone-900">{report.personal_details.natal_lagna}</strong> •{" "}
                    {lang === "bn" ? "চন্দ্র রাশি: " : "Moon: "}
                    <strong className="text-stone-900">{report.personal_details.moon_rashi}</strong> •{" "}
                    {lang === "bn" ? "নক্ষত্র: " : "Nakshatra: "}
                    <strong className="text-stone-900">{report.personal_details.nakshatra}</strong>
                  </p>
                  <p className="text-xs text-amber-800 font-semibold pt-1">
                    {lang === "bn" ? "বর্ষফল লগ্ন: " : "Varshphal Lagna: "}
                    <strong>{report.personal_details.varshphal_lagna}</strong>
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-amber-200/70">
                <p className="text-sm sm:text-base leading-relaxed text-stone-800 font-serif">
                  {report.annual_summary}
                </p>
              </div>
            </div>

            <CalculatorReportCta
              slug="varshphal-2027"
              lang={lang}
              highlight={{
                en: "Get the Varshphal 2027 PDF with Tajika Year Chart, Mudda Dasha, month-by-month outlook, Sahams & remedies.",
                bn: "তাজিক বর্ষকুণ্ডলী, মুদ্দা দশা, ১২ মাসের বিস্তারিত ফল, সহম ও প্রতিকারসহ বর্ষফল ২০২৭ PDF পান।",
                hi: "ताजिक वर्ष कुंडली, मुद्दा दशा, 12 महीनों का फल, सहम व उपाय सहित वर्षफल 2027 PDF पाएँ।",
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

            {/* Varshpravesh (Solar Return) Chart & 9-Planet Placements */}
            {report.varshphal_planets && report.varshphal_planets.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 rounded-3xl border border-amber-200/90 bg-white p-5 shadow-sm">
                  <KundliDiamondChart
                    title={
                      lang === "bn"
                        ? `${report.target_year} সোলার রিটার্ন কুণ্ডলী`
                        : lang === "hi"
                        ? `${report.target_year} सोलर रिटर्न कुंडली`
                        : `${report.target_year} Solar Return Chart`
                    }
                    planets={solarReturnChart.chartPlanets}
                    ascSignNum={solarReturnChart.ascSignNum}
                    chartStyle="north"
                  />
                </div>

                <div className="lg:col-span-7 rounded-3xl border border-amber-200/90 bg-white p-5 sm:p-6 shadow-sm space-y-3">
                  <h3 className="text-base sm:text-lg font-bold text-amber-950 flex items-center gap-2">
                    <Scale className="size-5 text-amber-600" />
                    <span>
                      {lang === "bn"
                        ? `${report.target_year} বর্ষপ্রবেশ গ্রহ অবস্থান ও ভাব বিচার`
                        : lang === "hi"
                        ? `${report.target_year} वर्षप्रवेश ग्रह स्थिति व भाव फल`
                        : `${report.target_year} Solar Return Planetary Placements`}
                    </span>
                  </h3>
                  <div className="overflow-x-auto rounded-2xl border border-amber-100">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-amber-50 text-amber-950 font-bold text-[11px] uppercase">
                        <tr>
                          <th className="p-2.5">{lang === "bn" ? "গ্রহ" : lang === "hi" ? "ग्रह" : "Planet"}</th>
                          <th className="p-2.5">{lang === "bn" ? "বর্ষ ভাব" : lang === "hi" ? "भाव" : "House"}</th>
                          <th className="p-2.5">{lang === "bn" ? "রাশি" : lang === "hi" ? "राशि" : "Sign"}</th>
                          <th className="p-2.5">{lang === "bn" ? "ডিগ্রি" : lang === "hi" ? "अंश" : "Degree"}</th>
                          <th className="p-2.5">{lang === "bn" ? "ফল" : lang === "hi" ? "प्रकृति" : "Effect"}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-amber-100/70">
                        {report.varshphal_planets.map((p) => (
                          <tr key={p.planet_id} className="hover:bg-amber-50/40">
                            <td className="p-2.5 font-bold text-stone-900 whitespace-nowrap">
                              <span className="text-amber-700 mr-1.5">{p.symbol}</span>
                              {p.name}
                            </td>
                            <td className="p-2.5 font-semibold text-amber-900">H{p.house}</td>
                            <td className="p-2.5 text-stone-800">{p.sign}</td>
                            <td className="p-2.5 tabular-nums text-stone-600">{p.degree}°</td>
                            <td className="p-2.5">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  p.nature === "shubh"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : p.nature === "ashubh"
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {p.nature === "shubh"
                                  ? lang === "bn" ? "শুভ" : lang === "hi" ? "शुभ" : "Benefic"
                                  : p.nature === "ashubh"
                                  ? lang === "bn" ? "সতর্ক" : lang === "hi" ? "उपाय" : "Caution"
                                  : lang === "bn" ? "মিশ্র" : lang === "hi" ? "मिश्रित" : "Mixed"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 6 Life Pillars Breakdown Accordion */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-amber-950 flex items-center gap-2">
                <Sparkles className="size-5 text-amber-600" />
                <span>
                  {lang === "bn"
                    ? "৬টি প্রধান জীবন স্তম্ভের বার্ষিক বিশ্লেষণ"
                    : "6 Life Pillars Annual Breakdown"}
                </span>
              </h3>

              <div className="space-y-3">
                {report.pillars.map((pillar) => {
                  const isExpanded = expandedPillar === pillar.id;
                  const icon = PILLAR_ICONS[pillar.id] || "🔮";
                  return (
                    <div
                      key={pillar.id}
                      className="rounded-2xl border border-amber-200/80 bg-white overflow-hidden shadow-xs transition-all hover:border-amber-400"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedPillar(isExpanded ? null : pillar.id)}
                        className="w-full p-4 sm:p-5 flex items-center justify-between text-left cursor-pointer hover:bg-amber-50/40"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{icon}</span>
                          <div>
                            <h4 className="font-bold text-stone-900 text-sm sm:text-base">{pillar.title}</h4>
                            <p className="text-xs text-stone-500">
                              {pillar.status} • {lang === "bn" ? "শুভ মাস: " : "Key Months: "}
                              <span className="text-stone-800 font-medium">{pillar.key_months}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 font-black text-xs">
                            {pillar.score}%
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="size-5 text-stone-400" />
                          ) : (
                            <ChevronDown className="size-5 text-stone-400" />
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-5 pb-5 pt-1 border-t border-stone-100 space-y-3">
                          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-serif">
                            {pillar.analysis}
                          </p>
                          {pillar.precautions && (
                            <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 flex items-start gap-2 text-amber-900">
                              <AlertTriangle className="size-4 shrink-0 text-amber-600 mt-0.5" />
                              <p className="text-xs text-amber-900 leading-snug">
                                {pillar.precautions}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4 Quarters Seasonal Roadmap */}
            {report.quarters && report.quarters.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-amber-950 flex items-center gap-2">
                  <Calendar className="size-5 text-amber-600" />
                  <span>
                    {lang === "bn"
                      ? "৪ ত্রৈমাসিক বর্ষফল সময়রেখা (Q1–Q4)"
                      : lang === "hi"
                      ? "4 त्रैमासिक वार्षिक समय-सारणी (Q1–Q4)"
                      : "4 Quarters Seasonal Roadmap (Q1–Q4)"}
                  </span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {report.quarters.map((q) => (
                    <div
                      key={q.quarter}
                      className="rounded-2xl border border-amber-200 bg-white p-4 space-y-2 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-amber-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          {q.quarter}
                        </span>
                        <span className="text-[11px] text-stone-500">{q.dates}</span>
                      </div>
                      <h4 className="text-xs font-bold text-stone-900">{q.title}</h4>
                      <p className="text-xs text-stone-700 leading-relaxed">{q.guidance}</p>
                      <div className="pt-2 border-t border-amber-100 text-[11px] space-y-0.5">
                        <p className="font-semibold text-emerald-800">
                          {lang === "bn" ? "শুভ:" : lang === "hi" ? "शुभ:" : "Favorable:"} {q.favorable_dates}
                        </p>
                        <p className="font-semibold text-rose-800">
                          {lang === "bn" ? "সতর্ক:" : lang === "hi" ? "सावधान:" : "Caution:"} {q.caution_dates}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Shubh Phal & Ashubh Phal */}
            {((report.shubh_phal && report.shubh_phal.length > 0) ||
              (report.ashubh_phal && report.ashubh_phal.length > 0)) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.shubh_phal && report.shubh_phal.length > 0 && (
                  <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-3">
                    <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2">
                      <CheckCircle2 className="size-5 text-emerald-600" />
                      <span>
                        {lang === "bn"
                          ? "শুভ ফল ও অনুকূল যোগ"
                          : lang === "hi"
                          ? "शुभ फल व अनुकूल योग"
                          : "Auspicious Influences (Shubh Phal)"}
                      </span>
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm text-emerald-950">
                      {report.shubh_phal.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-emerald-600 font-bold mt-0.5">✦</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {report.ashubh_phal && report.ashubh_phal.length > 0 && (
                  <div className="rounded-3xl border border-amber-300 bg-amber-50/80 p-5 space-y-3">
                    <h3 className="text-base font-bold text-amber-950 flex items-center gap-2">
                      <AlertTriangle className="size-5 text-amber-600" />
                      <span>
                        {lang === "bn"
                          ? "সতর্কবার্তা ও গ্রহপীড়া"
                          : lang === "hi"
                          ? "सावधानियां व ग्रह पीड़ा"
                          : "Challenging Transits & Cautions"}
                      </span>
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm text-amber-950">
                      {report.ashubh_phal.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <AlertTriangle className="size-3.5 text-amber-600 shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Planet-wise Remedies & Precautions */}
            {report.lal_kitab_remedies && report.lal_kitab_remedies.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-amber-950 flex items-center gap-2">
                  <Flame className="size-5 text-amber-600" />
                  <span>
                    {lang === "bn"
                      ? "গ্রহভিত্তিক প্রতিকার ও সতর্কতা"
                      : lang === "hi"
                      ? "ग्रह-आधारित उपाय व सावधानियां"
                      : "Planet-Wise Varshphal Remedies & Precautions"}
                  </span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.lal_kitab_remedies.map((rem, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-amber-200 bg-white p-5 space-y-3 shadow-2xs"
                    >
                      <div className="flex items-center justify-between border-b border-amber-100 pb-2">
                        <h4 className="font-bold text-sm text-amber-950 flex items-center gap-2">
                          <span className="font-serif text-amber-700 text-base">{rem.symbol}</span>
                          <span>{rem.title}</span>
                        </h4>
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                          H{rem.house}
                        </span>
                      </div>
                      {rem.dos_and_donts && rem.dos_and_donts.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 text-xs text-stone-700">
                          {rem.dos_and_donts.map((d, dIdx) => (
                            <li key={dIdx}>{d}</li>
                          ))}
                        </ul>
                      )}
                      {rem.upay_list && rem.upay_list.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 text-xs font-medium text-emerald-900">
                          {rem.upay_list.map((u, uIdx) => (
                            <li key={uIdx}>{u}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Lal Kitab Primary Mahaupay */}
            {report.primary_mahaupay && (
              <div className="rounded-3xl border-2 border-red-300 bg-gradient-to-br from-red-50 via-white to-red-50/40 p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-full bg-red-100 text-red-600">
                    <Flame className="size-6" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-red-600">
                      {lang === "bn" ? "পবিত্র লাল কিতাব প্রেসক্রিপশন" : "Lal Kitab Canon"}
                    </span>
                    <h3 className="text-lg font-bold text-stone-900">
                      {report.primary_mahaupay.title}
                    </h3>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  {report.primary_mahaupay.items.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-800">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sacred Gomti Chakra Protocols */}
            {report.gomti_chakra_remedies && report.gomti_chakra_remedies.length > 0 && (
              <div className="rounded-3xl border border-amber-200/90 bg-white p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-5 text-amber-600" />
                  <h3 className="text-lg font-bold text-amber-950">
                    {lang === "bn" ? "অলৌকিক গোমতী চক্র মহাটোটকা" : "Sacred Gomti Chakra Protocols"}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {report.gomti_chakra_remedies.map((g, idx) => (
                    <div key={idx} className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4 space-y-1">
                      <h4 className="text-xs font-bold text-amber-900">{g.problem}</h4>
                      <p className="text-xs text-stone-700 leading-relaxed">{g.remedy}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommended Consecrated Remedies Store Link */}
            {report.store_recommendations && report.store_recommendations.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-amber-950">
                    {lang === "bn" ? "বর্ষফল শান্তিকল্পে বিহিত পবিত্র প্রতিকার" : "Recommended Consecrated Remedies"}
                  </h3>
                  <Link
                    href="/shop"
                    className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1"
                  >
                    <span>{lang === "bn" ? "স্টোরে দেখুন" : "View Store"}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {report.store_recommendations.map((rec) => (
                    <Link
                      key={rec.id}
                      href="/shop"
                      className="group rounded-2xl border border-amber-200/80 bg-white p-4 flex items-center justify-between shadow-xs transition-all hover:shadow-md hover:border-amber-400"
                    >
                      <div className="space-y-1">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-amber-100 text-[10px] font-bold text-amber-900">
                          {rec.category}
                        </span>
                        <h4 className="text-sm font-bold text-stone-900 group-hover:text-amber-800 transition-colors">
                          {rec.title}
                        </h4>
                        <p className="text-xs text-stone-500">{rec.sacred_reason}</p>
                        <p className="text-sm font-extrabold text-amber-900">
                          ₹{rec.sale_price.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <Package className="size-6 text-amber-600 group-hover:scale-110 transition-transform" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* General Precautions & Direct Link to Full 1952 Lal Kitab Varshphal */}
            {report.general_precautions && report.general_precautions.length > 0 && (
              <div className="rounded-3xl border border-stone-200 bg-white p-6 space-y-3 shadow-2xs">
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <ShieldCheck className="size-5 text-amber-600" />
                  <span>
                    {lang === "bn"
                      ? "সাধারণ করণীয় ও বর্জনীয়"
                      : lang === "hi"
                      ? "सामान्य आचार संहिता व सावधानियां"
                      : "General Annual Precautions & Conduct"}
                  </span>
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-stone-700">
                  {report.general_precautions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-3xl border border-amber-300 bg-amber-50/70 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-amber-950">
                  {lang === "bn"
                    ? "১৯৫২ সালের আসল লাল কিতাব বর্ষফল ও ১২ মাসের ছক দেখতে চান?"
                    : lang === "hi"
                    ? "1952 लाल किताब की असली वर्षफल, मासिक व दैनिक कुंडली देखनी है?"
                    : "Looking for authentic 1952 Lal Kitab Varshphal, 12 Monthly Charts & Debts?"}
                </h4>
                <p className="text-xs text-amber-900/80">
                  {lang === "bn"
                    ? "মাসিক ও দৈনিক ছক, মাসনুঈ গ্রহ, ঋণ (Rin) ও পূর্ণাঙ্গ PDF-এর জন্য লাল কিতাব কুণ্ডলী ব্যবহার করুন।"
                    : lang === "hi"
                    ? "मासिक व दैनिक चक्र, मसनूई ग्रह, ऋण व संपूर्ण PDF के लिए लाल किताब कुंडली देखें।"
                    : "Explore authentic 1–100 year rotation charts, Masik/Daily charts, Artificial Planets, Karmic Debts & downloadable PDF."}
                </p>
              </div>
              <Link
                href="/lal-kitab"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-amber-700 transition-colors shrink-0"
              >
                <span>{lang === "bn" ? "লাল কিতাব কুণ্ডলী" : lang === "hi" ? "लाल किताब कुंडली" : "Open Lal Kitab"}</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {/* Cryptographic Digital Seal & Verification Link */}
            {report.digital_seal && (
              <DivinLinkQrCard
                verificationUrl={`/verify/annual-report/${report.report_id}`}
                badgeSizeClassName="size-20 sm:size-24"
                title={report.digital_seal.seal_title}
                badgeText={lang === "bn" ? "ডিজিটাল সীলমোহর" : lang === "hi" ? "सत्यापित मुहर" : "Verified Seal"}
                description={report.digital_seal.seal_motto}
                metaText={`ID: ${report.digital_seal.report_id} • ${report.digital_seal.authenticity_hash.slice(0, 18)}...`}
                action={
                  <Link
                    href={`/verify/annual-report/${report.report_id}`}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 hover:text-amber-950 transition-colors"
                  >
                    <span>{lang === "bn" ? "সনদ অনলাইন যাচাইকরণ" : "Verify Authenticity Online"}</span>
                    <ExternalLink className="size-3" />
                  </Link>
                }
              />
            )}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
