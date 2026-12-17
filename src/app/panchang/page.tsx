"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  Clock,
  Compass,
  Sparkles,
  Sun,
  Moon,
  ArrowRight,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Phone,
  Video,
  Info,
  MapPin,
  SlidersHorizontal,
  Star,
} from "lucide-react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { LoadingBlock } from "@/components/ui";
import { astrologyApi } from "@/lib/api";
import initialHoroscopeFallback from "@/components/home/initial-horoscope.json";
import { useLanguage } from "@/providers/language-provider";
import {
  BirthPlaceField,
  type SelectedPlace,
} from "@/components/astrology/birth-place-field";
import {
  SuryaChandraHorizonArc,
  TithiMoonClipart,
  NakshatraStarClipart,
  YogaUnionClipart,
  KaranaKalashClipart,
  VaraSunClipart,
  VedicCompassClipart,
} from "@/components/astro/panchang-cliparts";
import { CelestialZodiacHalo } from "@/components/astro/celestial-zodiac-halo";
import { cn } from "@/lib/utils";
import type { HoraItem, ChoghadiyaItem } from "@/types";

type Lang = "en" | "bn" | "hi";

function pick(lang: Lang, en: string, bn: string, hi: string): string {
  return lang === "bn" ? bn : lang === "hi" ? hi : en;
}

const GRAHA_LABELS: Record<string, { en: string; bn: string; hi: string }> = {
  Sun: { en: "Sun", bn: "সূর্য (রবি)", hi: "सूर्य" },
  Moon: { en: "Moon", bn: "চন্দ্র", hi: "चंद्र" },
  Mars: { en: "Mars", bn: "মঙ্গল", hi: "मंगल" },
  Mercury: { en: "Mercury", bn: "বুধ", hi: "बुध" },
  Jupiter: { en: "Jupiter", bn: "বৃহস্পতি", hi: "गुरु (बृहस्पति)" },
  Venus: { en: "Venus", bn: "শুক্র", hi: "शुक्र" },
  Saturn: { en: "Saturn", bn: "শনি", hi: "शनि" },
  Rahu: { en: "Rahu", bn: "রাহু", hi: "राहु" },
  Ketu: { en: "Ketu", bn: "কেতু", hi: "केतु" },
};

function localizeGraha(name: string | undefined | null, lang: Lang): string {
  if (!name) return "";
  const hit = GRAHA_LABELS[name.trim()];
  if (hit) return pick(lang, hit.en, hit.bn, hit.hi);
  return name;
}

function localizePanchakSeverity(sev: string | undefined | null, lang: Lang): string {
  const s = (sev || "").toLowerCase();
  if (s === "high") return pick(lang, "High severity", "উচ্চ মাত্রা", "उच्च प्रभाव");
  if (s === "medium") return pick(lang, "Moderate severity", "মধ্যম মাত্রা", "मध्यम प्रभाव");
  if (s === "low") return pick(lang, "Low severity", "স্বল্প মাত্রা", "न्यून प्रभाव");
  return sev || "";
}

function localizeChoghadiyaStatus(status: string | undefined | null, name: string | undefined | null, lang: Lang) {
  const st = (status || "").toLowerCase();
  const nm = (name || "").toLowerCase();
  const isBad =
    st === "inauspicious" ||
    st.includes("inauspicious") ||
    nm.includes("rog") ||
    nm.includes("kaal") ||
    nm.includes("udveg");
  const isGood =
    !isBad &&
    (st === "auspicious" ||
      st.includes("auspicious") ||
      nm.includes("amrit") ||
      nm.includes("shubh") ||
      nm.includes("labh"));
  const isNeutral = !isBad && !isGood;
  const label = isGood
    ? pick(lang, "Auspicious", "শুভ", "शुभ")
    : isNeutral
    ? pick(lang, "Neutral (Char)", "চল (মধ্যম)", "चर (सामान्य)")
    : pick(lang, "Inauspicious", "অশুভ / বর্জনীয়", "अशुभ / त्याज्य");
  return { isGood, isNeutral, isBad, label };
}

const AYANAMSA_OPTIONS: Array<{
  id: "lahiri" | "krishnamurti" | "bv_raman" | "yukteshwar";
  en: string;
  bn: string;
  hi: string;
}> = [
  { id: "lahiri", en: "Lahiri (Chitrapaksha)", bn: "লাহিড়ী (চিত্রপক্ষ)", hi: "लाहिड़ी (चित्रापक्ष)" },
  { id: "krishnamurti", en: "KP (Krishnamurti)", bn: "কেপি (কৃষ্ণমূর্তি)", hi: "केपी (कृष्णमूर्ति)" },
  { id: "bv_raman", en: "B.V. Raman", bn: "বি.ভি. রমন", hi: "बी.वी. रमन" },
  { id: "yukteshwar", en: "Sri Yukteshwar", bn: "শ্রী যুক্তেশ্বর", hi: "श्री युक्तेश्वर" },
];

function formatDateToYMD(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function PanchangPage() {
  const { language } = useLanguage();
  const lang = (["en", "bn", "hi"].includes(language) ? language : "en") as
    | "en"
    | "bn"
    | "hi";

  const isBn = lang === "bn";
  const isHi = lang === "hi";

  const todayStr = React.useMemo(() => formatDateToYMD(new Date()), []);
  const yesterdayStr = React.useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDateToYMD(d);
  }, []);
  const tomorrowStr = React.useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return formatDateToYMD(d);
  }, []);

  const [selectedDate, setSelectedDate] = React.useState<string>(todayStr);
  const [ayanamsa, setAyanamsa] = React.useState<
    "lahiri" | "krishnamurti" | "bv_raman" | "yukteshwar"
  >("lahiri");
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
  const [activeTab, setActiveTab] = React.useState<"limbs" | "horas" | "choghadiya">("limbs");
  const [horaPeriod, setHoraPeriod] = React.useState<"day" | "night">("day");
  const [choghadiyaPeriod, setChoghadiyaPeriod] = React.useState<"day" | "night">("day");

  const obsLat = selectedPlace?.latitude ?? 22.5726;
  const obsLon = selectedPlace?.longitude ?? 88.3639;
  const obsTz = selectedPlace?.timezoneOffset ?? 5.5;
  const parsedDateObj = React.useMemo(() => {
    const [y, m, d] = selectedDate.split("-").map(Number);
    return { year: y || 2026, month: m || 1, day: d || 1 };
  }, [selectedDate]);

  const fallbackHoroscope = initialHoroscopeFallback as unknown as import("@/types").DailyHoroscopeResult;

  // Real-time backend API query with lightweight placeholder data while NASA JPL Ephemeris resolves
  const { data: fetchedHoroscope, isLoading, error } = useQuery({
    queryKey: ["panchang", "daily", lang, selectedDate, obsLat, obsLon, obsTz, ayanamsa],
    queryFn: () =>
      astrologyApi.dailyHoroscope({
        language: lang,
        date: selectedDate,
        ayanamsa,
        latitude: obsLat,
        longitude: obsLon,
        timezone: obsTz,
      }),
    placeholderData: (previousData) => previousData ?? fallbackHoroscope,
    staleTime: 1000 * 60 * 15,
  });

  const horoscopeData = fetchedHoroscope ?? fallbackHoroscope;
  const panchang = horoscopeData.panchang;
  const horas: HoraItem[] = panchang?.horas ?? [];
  const choghadiya: ChoghadiyaItem[] = panchang?.choghadiya ?? [];

  return (
    <div className="min-h-screen bg-[#fff8f3] text-slate-900 flex flex-col font-sans">
      <SiteHeader />

      <main className="relative flex-1 w-full pb-28 overflow-hidden">
        {/* Cosmic Ambient Aura */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-amber-200/40 via-orange-100/25 to-transparent blur-3xl opacity-80" />
          <div className="absolute top-16 -right-24 w-96 h-96 opacity-10">
            <CelestialZodiacHalo size={384} speedSeconds={90} />
          </div>
        </div>

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
          {/* Breadcrumb Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-semibold text-amber-950/80">
            <div className="flex items-center gap-2">
              <Link href="/" className="hover:text-amber-700 transition-colors flex items-center gap-1.5">
                <Compass className="size-3.5 text-amber-600" />
                <span>{pick(lang, "Astra Home", "অ্যাস্ট্রা হোম", "एस्ट्रा होम")}</span>
              </Link>
              <span className="text-amber-900/30">/</span>
              <span className="text-slate-900 font-bold">
                {pick(lang, "Vedic Daily Panchang", "দৈনিক বৈদিক পঞ্জিকা ও পঞ্চাঙ্গ", "दैनिक वैदिक पंचांग")}
              </span>
            </div>

            <Link
              href="/festivals"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-950 bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-xl transition-all"
            >
              <CalendarDays className="size-3.5 text-amber-600" />
              <span>
                {pick(
                  lang,
                  "View Vedic Festival Calendar →",
                  "উৎসব ও ব্রতের পঞ্জিকা দেখুন →",
                  "त्योहार और व्रत पंचांग देखें →"
                )}
              </span>
            </Link>
          </div>

          {/* Luxury Vedic Cosmic Hero Banner */}
          <section className="relative overflow-hidden rounded-3xl border border-amber-900/15 bg-gradient-to-br from-[#1A1224] via-[#0D0A17] to-[#08060E] p-6 sm:p-10 text-white shadow-[0_20px_50px_rgba(20,10,35,0.4)]">
            {/* Background Watermark */}
            <div className="pointer-events-none absolute -right-16 -bottom-16 w-80 h-80 opacity-15">
              <Image
                src="/images/panchang/zodiac-wheel-gold.png"
                alt="Zodiac Wheel"
                width={320}
                height={320}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="relative max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 border border-amber-400/30 px-3.5 py-1 text-xs font-bold text-amber-300 shadow-2xs">
                <Sparkles className="size-3.5 text-amber-400" />
                <span>
                  {isBn
                    ? "নাসা জেপিএল এফিমেরিস দ্বারা নিখুঁত জ্যোতিষীয় কাল-গণনা"
                    : isHi
                    ? "नासा जेपीएल एफ़ेमेरिस द्वारा प्रामाणिक पंचांग गणना"
                    : "NASA JPL Ephemeris Vedic Precision Engine"}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFF8E7] leading-tight">
                {isBn
                  ? "পঞ্চাঙ্গ ও কাল-নির্ণয়"
                  : isHi
                  ? "पंचांग व काल निर्णय"
                  : "Five Limbs of Cosmic Time"}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {isBn
                  ? "তিথি, নক্ষত্র, যোগ, করণ ও বারের সমন্বয়ে নির্ণিত আজকের সম্পূর্ণ শুভাশুভ সময়সূচী ও মহাজাগতিক দিনচক্র।"
                  : isHi
                  ? "तिथि, नक्षत्र, योग, करण व वार का वैदिक समन्वय एवं दैनिक मुहूर्त विचार।"
                  : "Authentic astronomical coordination of Tithi, Nakshatra, Yoga, Karana & Vara."}
              </p>

              {/* Real-time Sun & Moon Sign Pills */}
              {horoscopeData ? (
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-amber-400/20 px-3 py-1 text-xs text-amber-200">
                    <Sun className="size-3.5 text-amber-400" />
                    <span>
                      {pick(lang, "Sun: ", "সূর্য: ", "सूर्य: ")}
                      <strong className="text-amber-100 font-bold">{horoscopeData.sun_sign}</strong>
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-sky-400/20 px-3 py-1 text-xs text-sky-200">
                    <Moon className="size-3.5 text-sky-400" />
                    <span>
                      {pick(lang, "Moon: ", "চন্দ্র: ", "चंद्र: ")}
                      <strong className="text-sky-100 font-bold">
                        {horoscopeData.moon_sign} ({horoscopeData.moon_degree})
                      </strong>
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-emerald-400/20 px-3 py-1 text-xs text-emerald-200">
                    <Clock className="size-3.5 text-emerald-400" />
                    <span>
                      {pick(lang, "Vara Lord: ", "বারাধিপতি: ", "वार स्वामी: ")}
                      <strong className="text-emerald-100 font-bold">
                        {localizeGraha(horoscopeData.vara_lord, lang)}
                      </strong>
                    </span>
                  </div>

                  {horoscopeData.calculation_meta?.ayanamsha && (
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-purple-400/20 px-3 py-1 text-xs text-purple-200">
                      <SlidersHorizontal className="size-3 text-purple-300" />
                      <span>{horoscopeData.calculation_meta.ayanamsha}</span>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </section>

          {/* Date, City & Ayanamsa Control Deck */}
          <div className="rounded-3xl border border-amber-900/15 bg-white/95 p-4 sm:p-5 shadow-sm backdrop-blur-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: yesterdayStr, label: pick(lang, "Yesterday", "গতকাল", "कल (बीता)") },
                  { id: todayStr, label: pick(lang, "Today", "আজ", "आज") },
                  { id: tomorrowStr, label: pick(lang, "Tomorrow", "আগামীকাল", "कल (आने वाला)") },
                ].map((d) => {
                  const active = selectedDate === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDate(d.id)}
                      className={cn(
                        "px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer",
                        active
                          ? "bg-gradient-to-r from-[#D97706] to-[#EA580C] text-white border-[#B45309] shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300"
                      )}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>

              {/* Custom Date Picker */}
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-slate-500">
                  {pick(lang, "Custom Date:", "নির্দিষ্ট তারিখ:", "तिथि चुनें:")}
                </span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) setSelectedDate(e.target.value);
                  }}
                  className="rounded-xl border border-amber-900/15 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-2xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Location + Ayanamsa Bar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-amber-600" />
                  <span>
                    {pick(
                      lang,
                      "Observer Location (Sunrise, Sunset & Muhurat)",
                      "স্থান নির্বাচন (সূর্যোদয় ও মুহূর্ত গণনার শহর)",
                      "स्थान चुनें (सूर्योदय व मुहूर्त गणना के लिए)"
                    )}
                  </span>
                </label>
                <BirthPlaceField
                  value={selectedPlace}
                  onChange={setSelectedPlace}
                  birthDate={parsedDateObj}
                  language={lang}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                  <SlidersHorizontal className="size-3.5 text-amber-600" />
                  <span>
                    {pick(lang, "Vedic Ayanamsa System", "অয়নাংশ পদ্ধতি", "अयनांश पद्धति")}
                  </span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {AYANAMSA_OPTIONS.map((opt) => {
                    const active = ayanamsa === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAyanamsa(opt.id)}
                        className={cn(
                          "px-3 py-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer",
                          active
                            ? "bg-amber-600 text-white border-amber-700 shadow-xs"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300"
                        )}
                      >
                        {pick(lang, opt.en, opt.bn, opt.hi)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {isLoading && !panchang ? (
            <div className="py-24 text-center rounded-3xl border border-slate-200 bg-white shadow-sm">
              <LoadingBlock
                label={pick(
                  lang,
                  "Calculating NASA JPL Ephemeris Vedic Panchang…",
                  "নাসা জেপিএল এফিমেরিস বৈদিক পঞ্চাঙ্গ গণনা করা হচ্ছে…",
                  "नासा जेपीएल एफ़ेमेरिस वैदिक पंचांग की गणना हो रही है…"
                )}
              />
            </div>
          ) : error && !panchang ? (
            <div className="rounded-3xl border border-dashed border-rose-300 bg-rose-50/50 p-10 text-center space-y-3">
              <AlertTriangle className="size-10 text-rose-500 mx-auto" />
              <h3 className="font-bold text-rose-950">
                {pick(lang, "Unable to load Panchang", "পঞ্চাঙ্গ লোড করা সম্ভব হয়নি", "पंचांग लोड करने में समस्या हुई")}
              </h3>
              <p className="text-xs text-rose-800 max-w-md mx-auto">
                {pick(
                  lang,
                  "Please check your network connection and try again.",
                  "সার্ভার সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর পুনরায় চেষ্টা করুন।",
                  "कृपया अपना नेटवर्क कनेक्शन जांचें और पुनः प्रयास करें।"
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Daily Vrat / Festival Spotlight */}
              {panchang.daily_vrat_festival?.name && (
                <div className="rounded-3xl border border-amber-400/50 bg-gradient-to-r from-amber-500/15 via-orange-50 to-rose-50/60 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5">
                      <Star className="size-3" />
                      <span>
                        {pick(lang, "Today's Sacred Vrat / Festival", "আজকের পবিত্র ব্রত ও উৎসব", "आज का पवित्र व्रत / पर्व")}
                      </span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-amber-950">
                      {pick(
                        lang,
                        panchang.daily_vrat_festival.name,
                        panchang.daily_vrat_festival.name_bn || panchang.daily_vrat_festival.name,
                        panchang.daily_vrat_festival.name_hi || panchang.daily_vrat_festival.name
                      )}
                    </h3>
                    {(panchang.daily_vrat_festival.note || panchang.daily_vrat_festival.note_bn || panchang.daily_vrat_festival.note_hi) && (
                      <p className="text-xs text-amber-900/85">
                        {pick(
                          lang,
                          panchang.daily_vrat_festival.note || "",
                          panchang.daily_vrat_festival.note_bn || panchang.daily_vrat_festival.note || "",
                          panchang.daily_vrat_festival.note_hi || panchang.daily_vrat_festival.note || ""
                        )}
                      </p>
                    )}
                  </div>
                  <Link
                    href="/festivals"
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 shadow-xs transition-colors"
                  >
                    <span>{pick(lang, "Full Festival Guide", "সম্পূর্ণ পঞ্জিকা", "पूर्ण पर्व विवरण")}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              )}

              {/* Hindu Samvat, Lunar Month, Ritu, Ayana & Special Siddhi Yogas */}
              {(panchang.vikram_samvat || panchang.hindu_month_purnimanta || (panchang.special_yogas && panchang.special_yogas.length > 0)) && (
                <div className="rounded-3xl border border-amber-900/15 bg-white/95 p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                      <CalendarDays className="size-4 text-amber-600" />
                      <span>
                        {pick(
                          lang,
                          "Hindu Samvat, Solar-Lunar Calendar & Siddhi Yogas",
                          "হিন্দু সম্ভৎ, বাংলা সন, ঋতু-অয়ন ও বিশেষ সিদ্ধি যোগ",
                          "हिन्दू संवत्सर, मास, ऋतु-अयन एवं विशेष सिद्धि योग"
                        )}
                      </span>
                    </h2>
                    {panchang.panchang_karma_verdict && (
                      <span className="rounded-full bg-amber-50 border border-amber-200 text-amber-950 font-bold text-[11px] px-3 py-1">
                        {panchang.panchang_karma_verdict}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                    {panchang.vikram_samvat ? (
                      <div className="rounded-2xl bg-amber-50/70 border border-amber-200/70 p-3">
                        <span className="block text-[10px] font-bold uppercase text-amber-800">
                          {pick(lang, "Vikram Samvat", "বিক্রম সংবৎ", "विक्रम संवत्")}
                        </span>
                        <span className="font-display font-extrabold text-sm text-slate-900">
                          {panchang.vikram_samvat}
                        </span>
                      </div>
                    ) : null}
                    {panchang.shaka_samvat ? (
                      <div className="rounded-2xl bg-amber-50/70 border border-amber-200/70 p-3">
                        <span className="block text-[10px] font-bold uppercase text-amber-800">
                          {pick(lang, "Shaka Samvat", "শকাব্দ", "शक संवत्")}
                        </span>
                        <span className="font-display font-extrabold text-sm text-slate-900">
                          {panchang.shaka_samvat}
                        </span>
                      </div>
                    ) : null}
                    {panchang.bengali_year ? (
                      <div className="rounded-2xl bg-amber-50/70 border border-amber-200/70 p-3">
                        <span className="block text-[10px] font-bold uppercase text-amber-800">
                          {pick(lang, "Bangabda Year", "বঙ্গাব্দ", "बंगाब्द वर्ष")}
                        </span>
                        <span className="font-display font-extrabold text-sm text-slate-900">
                          {panchang.bengali_year}
                        </span>
                      </div>
                    ) : null}
                    {panchang.hindu_month_purnimanta ? (
                      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3">
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          {pick(lang, "Lunar Month", "চান্দ্র মাস", "चन्द्र मास")}
                        </span>
                        <span className="font-bold text-slate-900 block truncate">
                          {panchang.hindu_month_purnimanta}
                        </span>
                        {panchang.hindu_month_amanta && panchang.hindu_month_amanta !== panchang.hindu_month_purnimanta && (
                          <span className="text-[10px] text-slate-500 block">
                            {pick(lang, "Amanta:", "অমান্ত:", "अमांत:")} {panchang.hindu_month_amanta}
                          </span>
                        )}
                      </div>
                    ) : null}
                    {panchang.ritu ? (
                      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3">
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          {pick(lang, "Ritu (Season)", "ঋতু", "ऋतु")}
                        </span>
                        <span className="font-bold text-slate-900">{panchang.ritu}</span>
                      </div>
                    ) : null}
                    {panchang.ayana ? (
                      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3">
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          {pick(lang, "Ayana", "অয়ন", "अयन")}
                        </span>
                        <span className="font-bold text-slate-900">{panchang.ayana}</span>
                      </div>
                    ) : null}
                  </div>

                  {panchang.special_yogas && panchang.special_yogas.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {panchang.special_yogas.map((sy, idx) => (
                        <div
                          key={idx}
                          className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-300/80 px-3.5 py-2 text-xs text-emerald-950"
                        >
                          <Sparkles className="size-3.5 text-emerald-600 shrink-0" />
                          <div>
                            <span className="font-extrabold">
                              {pick(lang, sy.name || "", sy.name_bn || sy.name || "", sy.name_hi || sy.name || "")}
                            </span>
                            {(sy.effect || sy.effect_bn || sy.effect_hi) && (
                              <span className="text-emerald-800 ml-1.5 text-[11px]">
                                — {pick(lang, sy.effect || "", sy.effect_bn || sy.effect || "", sy.effect_hi || sy.effect || "")}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 1. Surya-Chandra Horizon Arc Clipart Card */}
              <div className="relative overflow-hidden rounded-3xl border border-amber-900/15 bg-white/95 backdrop-blur-md p-6 sm:p-8 shadow-[0_12px_36px_rgba(180,83,9,0.06)] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                      <Sun className="size-4" />
                    </span>
                    <div>
                      <h2 className="font-display font-bold text-lg text-slate-900">
                        {pick(
                          lang,
                          "Solar-Lunar Horizon & Sacred Muhurat Windows",
                          "সূর্য-চন্দ্র উদয়-অস্ত ও দৈনিক শুভাশুভ কাল",
                          "सूर्य-चंद्र उदय-अस्त एवं दैनिक मुहूर्त चक्र"
                        )}
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        {selectedPlace?.displayName || selectedPlace?.place || "Kolkata, India"} · {horoscopeData.calculation_meta?.ayanamsha}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-100 text-amber-900 font-bold text-xs px-3 py-1">
                    {horoscopeData.date} ({horoscopeData.day_of_week})
                  </span>
                </div>

                {/* Dynamic Celestial Arc Clipart */}
                <div className="py-2">
                  <SuryaChandraHorizonArc
                    sunrise={panchang.sunrise}
                    sunset={panchang.sunset}
                    abhijit={panchang.abhijit_muhurat}
                    rahuKaal={panchang.rahu_kaal}
                    lang={lang}
                  />
                </div>

                {/* Sunrise / Sunset / Moonrise / Moonset Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-3">
                    <span className="block text-[10px] font-bold uppercase text-amber-800">
                      ☀️ {pick(lang, "Sunrise", "সূর্যোদয়", "सूर्योदय")}
                    </span>
                    <span className="font-display text-base font-black text-amber-950 tabular-nums">
                      {panchang.sunrise}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-orange-50/70 border border-orange-200/80 p-3">
                    <span className="block text-[10px] font-bold uppercase text-orange-800">
                      🌇 {pick(lang, "Sunset", "সূর্যাস্ত", "सूर्यास्त")}
                    </span>
                    <span className="font-display text-base font-black text-orange-950 tabular-nums">
                      {panchang.sunset}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-3">
                    <span className="block text-[10px] font-bold uppercase text-indigo-800">
                      🌒 {pick(lang, "Moonrise", "চন্দ্রোদয়", "चंद्रोदय")}
                    </span>
                    <span className="font-display text-base font-black text-indigo-950 tabular-nums">
                      {panchang.moonrise || pick(lang, "No rise today", "আজ উদয় নেই", "आज उदय नहीं")}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-slate-100/80 border border-slate-200 p-3">
                    <span className="block text-[10px] font-bold uppercase text-slate-600">
                      🌘 {pick(lang, "Moonset", "চন্দ্রাস্ত", "चंद्रास्त")}
                    </span>
                    <span className="font-display text-base font-black text-slate-900 tabular-nums">
                      {panchang.moonset || pick(lang, "No set today", "আজ অস্ত নেই", "आज अस्त नहीं")}
                    </span>
                  </div>
                </div>

                {/* Quick Muhurat Highlights Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  {/* Abhijit Muhurat Card */}
                  <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-50/80 via-white to-emerald-50/40 p-5 space-y-2 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                        <Sparkles className="size-4" />
                      </span>
                      <h3 className="font-bold text-xs uppercase tracking-wider text-emerald-900">
                        {pick(lang, "Abhijit Muhurat (Auspicious)", "অভিজিৎ মুহূর্ত (অতি শুভ)", "अभिजीत मुहूर्त (अति शुभ)")}
                      </h3>
                    </div>
                    <p className="font-display text-xl font-black text-emerald-950 tabular-nums">
                      {panchang.abhijit_muhurat || "11:38 AM – 12:24 PM"}
                    </p>
                    <p className="text-xs text-emerald-800">
                      {pick(
                        lang,
                        "Peak victory window for new ventures, business & spiritual milestones.",
                        "সর্ববিধ শুভকার্য আরম্ভের মহেন্দ্রক্ষণ ও বিজয় মুহূর্ত।",
                        "सभी शुभ कार्यों, व्यापार और आध्यात्मिक संकल्प के लिए श्रेष्ठ विजय काल।"
                      )}
                    </p>
                  </div>

                  {/* Rahu Kaal Card */}
                  <div className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-rose-50/80 via-white to-rose-50/40 p-5 space-y-2 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-rose-100 text-rose-700">
                        <Clock className="size-4" />
                      </span>
                      <h3 className="font-bold text-xs uppercase tracking-wider text-rose-900">
                        {pick(lang, "Rahu Kaal (Avoid)", "রাহু কাল (বর্জনীয়)", "राहु काल (त्याज्य)")}
                      </h3>
                    </div>
                    <p className="font-display text-xl font-black text-rose-950 tabular-nums">
                      {panchang.rahu_kaal || "01:30 PM – 03:00 PM"}
                    </p>
                    <p className="text-xs text-rose-800">
                      {pick(
                        lang,
                        "Avoid major financial decisions, signed contracts, or beginning journeys.",
                        "নতুন চুক্তি, যাত্রা ও বড় আর্থিক সিদ্ধান্ত গ্রহণ এ সময়ে বর্জনীয়।",
                        "इस अवधि में महत्वपूर्ण अनुबंध, यात्रा व नए कार्य आरंभ करने से बचें।"
                      )}
                    </p>
                  </div>
                </div>

                {/* Full Sacred Muhurat & Inauspicious Kaal Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1 text-xs">
                  {panchang.brahma_muhurat && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                      <span className="block text-[10px] font-bold uppercase text-emerald-800">
                        {pick(lang, "Brahma Muhurat (Meditation)", "ব্রাহ্ম মুহূর্ত (ধ্যান ও সাধনা)", "ब्रह्म मुहूर्त (ध्यान व साधना)")}
                      </span>
                      <span className="font-bold text-sm text-emerald-950 tabular-nums">
                        {panchang.brahma_muhurat}
                      </span>
                    </div>
                  )}
                  {panchang.vijaya_muhurat && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                      <span className="block text-[10px] font-bold uppercase text-emerald-800">
                        {pick(lang, "Vijaya Muhurat (Victory)", "বিজয় মুহূর্ত (কর্মজয়)", "विजय मुहूर्त (कार्य सिद्धि)")}
                      </span>
                      <span className="font-bold text-sm text-emerald-950 tabular-nums">
                        {panchang.vijaya_muhurat}
                      </span>
                    </div>
                  )}
                  {panchang.godhuli_muhurat && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                      <span className="block text-[10px] font-bold uppercase text-emerald-800">
                        {pick(lang, "Godhuli Muhurat (Evening Worship)", "গোধূলি মুহূর্ত (সন্ধ্যা আরতি)", "गोधूलि मुहूर्त (संध्या पूजा)")}
                      </span>
                      <span className="font-bold text-sm text-emerald-950 tabular-nums">
                        {panchang.godhuli_muhurat}
                      </span>
                    </div>
                  )}
                  {panchang.yamaganda && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-3.5">
                      <span className="block text-[10px] font-bold uppercase text-rose-800">
                        {pick(lang, "Yamaganda Kaal (Avoid Travel)", "যমগণ্ড কাল (যাত্রা বর্জনীয়)", "यमगंड काल (यात्रा वर्जित)")}
                      </span>
                      <span className="font-bold text-sm text-rose-950 tabular-nums">
                        {panchang.yamaganda}
                      </span>
                    </div>
                  )}
                  {panchang.gulika_kaal && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-3.5">
                      <span className="block text-[10px] font-bold uppercase text-amber-800">
                        {pick(lang, "Gulika Kaal", "গুলিক কাল", "गुलिक काल")}
                      </span>
                      <span className="font-bold text-sm text-amber-950 tabular-nums">
                        {panchang.gulika_kaal}
                      </span>
                    </div>
                  )}
                  {panchang.durmuhurat && panchang.durmuhurat.length > 0 && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-3.5">
                      <span className="block text-[10px] font-bold uppercase text-rose-800">
                        {pick(lang, "Durmuhurat (Caution)", "দুর্মুহূর্ত (সতর্কতা)", "दुर्मुहूर्त (सावधानी)")}
                      </span>
                      <span className="font-bold text-sm text-rose-950 tabular-nums">
                        {panchang.durmuhurat.join(" · ")}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Tab Switcher: 5 Limbs / 24 Horas / Choghadiya */}
              <div className="flex items-center gap-2 rounded-2xl border border-amber-900/15 bg-white/95 p-1.5 shadow-2xs">
                {(
                  [
                    {
                      id: "limbs",
                      label: isBn ? "৫টি বৈদিক অঙ্গ (পঞ্জিকা)" : isHi ? "५ अंग (पंचांग)" : "5 Vedic Limbs",
                      icon: Sparkles,
                    },
                    {
                      id: "horas",
                      label: isBn ? "২৪ হোরা চক্র" : isHi ? "२४ होरा चक्र" : "24 Planetary Horas",
                      icon: Clock,
                    },
                    {
                      id: "choghadiya",
                      label: isBn ? "চোঘড়িয়া মুহূর্ত" : isHi ? "चौघड़िया मुहूर्त" : "Choghadiya Muhurat",
                      icon: Compass,
                    },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer",
                        active
                          ? "bg-gradient-to-r from-[#D97706] to-[#EA580C] text-white shadow-xs"
                          : "text-slate-700 hover:bg-amber-50"
                      )}
                    >
                      <IconComponent className="size-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: 5 VEDIC LIMBS WITH RICH CLIPARTS */}
              {activeTab === "limbs" && (
                <div className="space-y-4">
                  {/* Gandamoola / Bhadra Alert Badges if active */}
                  {(panchang.is_gandamoola_nakshatra || panchang.is_bhadra_karana) && (
                    <div className="flex flex-wrap gap-2">
                      {panchang.is_gandamoola_nakshatra && (
                        <div className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-100 border border-amber-300 px-3.5 py-2 text-xs font-bold text-amber-950">
                          <AlertTriangle className="size-3.5 text-amber-700" />
                          <span>
                            {pick(
                              lang,
                              "Gandamoola Nakshatra Active (Ashwini/Ashlesha/Magha/Jyeshtha/Mula/Revati)",
                              "গণ্ডমূল নক্ষত্র সচল (শিশু জন্মের শান্তি পূজা আবশ্যক)",
                              "गंडमूल नक्षत्र सक्रिय (गंडमूल शांति विचारणीय)"
                            )}
                          </span>
                        </div>
                      )}
                      {panchang.is_bhadra_karana && (
                        <div className="inline-flex items-center gap-1.5 rounded-2xl bg-rose-100 border border-rose-300 px-3.5 py-2 text-xs font-bold text-rose-950">
                          <AlertTriangle className="size-3.5 text-rose-600" />
                          <span>
                            {pick(
                              lang,
                              "Vishti (Bhadra) Karana Active — Avoid Auspicious Beginnings",
                              "বিষ্টি (ভদ্রা) করণ সচল — শুভকার্য আরম্ভ এ সময় বর্জনীয়",
                              "विष्टि (भद्रा) करण सक्रिय — शुभ कार्य प्रारंभ वर्जित"
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 1. Tithi Card */}
                    <div className="rounded-3xl border border-amber-900/15 bg-white/95 p-5 sm:p-6 shadow-sm flex items-start gap-4">
                      <TithiMoonClipart size={64} />
                      <div className="flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                            {pick(lang, "1. TITHI · LUNAR PHASE", "১. তিথি · চান্দ্র দিন", "१. तिथि · चंद्र दिवस")}
                          </span>
                          <div className="flex items-center gap-1">
                            {panchang.tithi_group && (
                              <span className="rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] px-2 py-0.5">
                                {panchang.tithi_group}
                              </span>
                            )}
                            <span className="rounded-full bg-amber-100 text-amber-900 font-bold text-[10px] px-2.5 py-0.5">
                              {panchang.paksha}
                            </span>
                          </div>
                        </div>
                        <h3 className="font-display text-xl font-bold text-slate-900">
                          {panchang.tithi}
                        </h3>
                        {panchang.tithi_end_time && (
                          <p className="text-[11px] font-semibold text-amber-800">
                            {pick(lang, "Ends:", "সমাপ্তি:", "समाप्ति:")} {panchang.tithi_end_time}
                          </p>
                        )}
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {pick(
                            lang,
                            `Governed by the lunar cycle in ${panchang.paksha}; auspicious for spiritual focus.`,
                            `${panchang.paksha}-এর তিথি শক্তির প্রভাবে দিনের কর্ম ও শুভ সংযোগ নির্ধারিত হয়।`,
                            `${panchang.paksha} के चंद्र बल के अनुसार दैनिक शुभ कर्म निर्धारित होते हैं।`
                          )}
                        </p>
                      </div>
                    </div>

                    {/* 2. Nakshatra Card */}
                    <div className="rounded-3xl border border-amber-900/15 bg-white/95 p-5 sm:p-6 shadow-sm flex items-start gap-4">
                      <NakshatraStarClipart size={64} />
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                            {pick(lang, "2. NAKSHATRA · LUNAR MANSION", "২. নক্ষত্র · চন্দ্র নিবাস", "२. नक्षत्र · चंद्र निवास")}
                          </span>
                          <span className="rounded-full bg-amber-500/15 text-amber-950 font-bold text-[10px] px-2.5 py-0.5 border border-amber-500/25">
                            {pick(lang, `Pada ${panchang.nakshatra_pada}`, `পদ ${panchang.nakshatra_pada}`, `चरण ${panchang.nakshatra_pada}`)}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-slate-900">
                          {panchang.nakshatra}
                        </h3>
                        {panchang.nakshatra_end_time && (
                          <p className="text-[11px] font-semibold text-amber-800">
                            {pick(lang, "Ends:", "সমাপ্তি:", "समाप्ति:")} {panchang.nakshatra_end_time}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10px] font-bold text-slate-700">
                          {panchang.nakshatra_navamsha && (
                            <span className="rounded-lg bg-slate-100 px-2 py-0.5">
                              {pick(lang, "Navamsha:", "নবাংশ:", "नवांश:")} {panchang.nakshatra_navamsha}
                            </span>
                          )}
                          {panchang.nakshatra_akshara && (
                            <span className="rounded-lg bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-900">
                              {pick(lang, "Name Akshara:", "নামাঙ্ক:", "नामाक्षर:")} {panchang.nakshatra_akshara}
                            </span>
                          )}
                          {panchang.nakshatra_deity && (
                            <span className="rounded-lg bg-slate-100 px-2 py-0.5">
                              {pick(lang, "Deity:", "দেবতা:", "देवता:")} {panchang.nakshatra_deity}
                            </span>
                          )}
                          {panchang.nakshatra_gana && (
                            <span className="rounded-lg bg-slate-100 px-2 py-0.5">
                              {pick(lang, "Gana:", "গণ:", "गण:")} {panchang.nakshatra_gana}
                            </span>
                          )}
                          {panchang.nakshatra_nadi && (
                            <span className="rounded-lg bg-slate-100 px-2 py-0.5">
                              {pick(lang, "Nadi:", "নাড়ী:", "नाड़ी:")} {panchang.nakshatra_nadi}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 3. Yoga Card */}
                    <div className="rounded-3xl border border-amber-900/15 bg-white/95 p-5 sm:p-6 shadow-sm flex items-start gap-4">
                      <YogaUnionClipart size={64} />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                            {pick(lang, "3. YOGA · SOLAR-LUNAR UNION", "৩. যোগ · রবি-চন্দ্রের মিলন", "३. योग · सूर्य-चंद्र संयोग")}
                          </span>
                          <span className="rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] px-2 py-0.5">
                            {pick(lang, "27 Vedic Yogas", "২৭ মহা যোগ", "२७ वैदिक योग")}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-slate-900">
                          {panchang.yoga}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {pick(
                            lang,
                            "Geometric solar-lunar degree sum determining daily cosmic vitality.",
                            "সূর্য ও চন্দ্রের দ্রাঘিমাংশের যোগফল থেকে উৎপন্ন শুভাশুভ ফলপ্রসূ যোগ।",
                            "सूर्य और चंद्र के अंशों के योग से निर्मित दैनिक शुभ-अशुभ प्रभाव।"
                          )}
                        </p>
                      </div>
                    </div>

                    {/* 4. Karana Card */}
                    <div className="rounded-3xl border border-amber-900/15 bg-white/95 p-5 sm:p-6 shadow-sm flex items-start gap-4">
                      <KaranaKalashClipart size={64} />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                            {pick(lang, "4. KARANA · HALF TITHI", "৪. করণ · তিথির অর্ধাংশ", "४. करण · अर्ध तिथि")}
                          </span>
                          <span className="rounded-full bg-slate-100 text-slate-700 font-bold text-[10px] px-2 py-0.5">
                            {pick(lang, "11 Karana Cycle", "১১ করণ চক্র", "११ करण चक्र")}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-slate-900">
                          {panchang.karana}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {pick(
                            lang,
                            "Half-span of the tithi; dictates immediate executive actions.",
                            "তিথির অর্ধেক কাল; তাৎক্ষণিক কার্যসিদ্ধি ও কর্ম উদ্যোগের ফলাফল নির্দেশক।",
                            "तिथि का अर्ध भाग; त्वरित कार्यों की सफलता व दिशा निर्धारित करता है।"
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 5. Vara + Moon Sign Transition Card (Full Width) */}
                  <div className="rounded-3xl border border-amber-900/15 bg-white/95 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <VaraSunClipart size={64} />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                            {pick(lang, "5. VARA · PLANETARY RULER", "৫. বার · বারাধিপতি গ্রহ", "५. वार · दिन के स्वामी")}
                          </span>
                          <span className="rounded-full bg-amber-500/15 text-amber-950 font-bold text-[10px] px-2.5 py-0.5 border border-amber-500/25">
                            {localizeGraha(horoscopeData.vara_lord, lang)}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-slate-900">
                          {panchang.vara}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {pick(
                            lang,
                            `The principal presiding graha for today is ${localizeGraha(horoscopeData.vara_lord, lang)}.`,
                            `আজকের দিনের প্রধান নিয়ন্ত্রক গ্রহ ${localizeGraha(horoscopeData.vara_lord, lang)}।`,
                            `आज के दिन के मुख्य स्वामी ग्रह ${localizeGraha(horoscopeData.vara_lord, lang)} हैं।`
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      {panchang.moon_sign_end_time && (
                        <div className="rounded-2xl bg-sky-50 border border-sky-200 px-3.5 py-2">
                          <span className="block text-[10px] font-bold uppercase text-sky-700">
                            {pick(lang, "Moon Rashi Ends", "চন্দ্র রাশি ত্যাগ", "चंद्र राशि समाप्ति")}
                          </span>
                          <span className="font-bold text-sky-950">{panchang.moon_sign_end_time}</span>
                        </div>
                      )}
                      {panchang.chandrashtama_rashi && (
                        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2">
                          <span className="block text-[10px] font-bold uppercase text-rose-700">
                            {pick(lang, "Chandrashtama (Caution)", "চন্দ্রাষ্টম রাশি (সতর্কতা)", "चंद्राष्टम राशि (सावधानी)")}
                          </span>
                          <span className="font-bold text-rose-950">{panchang.chandrashtama_rashi}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Disha Shoola With Vedic Compass */}
                  {panchang.disha_shoola && (
                    <div className="rounded-3xl border border-rose-200 bg-gradient-to-r from-rose-50/70 via-white to-amber-50/40 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-6">
                      <VedicCompassClipart size={100} blockedDirection={panchang.disha_shoola} lang={lang} />
                      <div className="space-y-2 text-center sm:text-left flex-1">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold px-3 py-1">
                          <Compass className="size-3.5" />
                          <span>{pick(lang, "Disha Shoola Alert", "দিশা শূল সতর্কতা", "दिशा शूल चेतावनी")}</span>
                        </div>
                        <h4 className="font-display font-bold text-lg text-slate-900">
                          {pick(lang, "Restricted Travel Direction: ", "আজকের বর্জনীয় দিক: ", "आज की त्याज्य यात्रा दिशा: ")}
                          <span className="text-rose-600 font-black">{panchang.disha_shoola}</span>
                        </h4>
                        {panchang.disha_remedy && (
                          <div className="rounded-2xl bg-white/90 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1">
                            <span className="font-bold text-amber-900 block">
                              {pick(lang, "Vedic Remedy Before Travel:", "বৈদিক প্রতিবিধান / প্রতিকার:", "यात्रा पूर्व वैदिक उपाय:")}
                            </span>
                            <p className="text-slate-600 leading-relaxed">{panchang.disha_remedy}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ================= VEDIC PANCHAK STATUS CARD ================= */}
                  {panchang.panchak && (
                    <div
                      className={`rounded-3xl border p-6 sm:p-7 shadow-sm space-y-3.5 transition-all ${
                        panchang.panchak.is_panchak
                          ? "border-rose-300 bg-gradient-to-r from-rose-50/90 via-white to-red-50/40"
                          : "border-emerald-300 bg-gradient-to-r from-emerald-50/90 via-white to-teal-50/40"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                            panchang.panchak.is_panchak
                              ? "bg-rose-100 text-rose-600 ring-2 ring-rose-200"
                              : "bg-emerald-100 text-emerald-600 ring-2 ring-emerald-200"
                          }`}
                        >
                          {panchang.panchak.is_panchak ? (
                            <ShieldAlert className="size-6 text-rose-600" />
                          ) : (
                            <CheckCircle2 className="size-6 text-emerald-600" />
                          )}
                        </div>

                        <div className="flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                  panchang.panchak.is_panchak
                                    ? "bg-rose-200/80 text-rose-900 border border-rose-300"
                                    : "bg-emerald-200/80 text-emerald-900 border border-emerald-300"
                                }`}
                              >
                                {pick(lang, "Panchak Status", "পঞ্চক বিচার", "पंचक विचार")}
                              </span>
                              {panchang.panchak.severity && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                  {localizePanchakSeverity(panchang.panchak.severity, lang)}
                                </span>
                              )}
                            </div>
                          </div>

                          <h4
                            className={`font-display text-lg font-bold ${
                              panchang.panchak.is_panchak ? "text-rose-900" : "text-emerald-900"
                            }`}
                          >
                            {panchang.panchak.is_panchak
                              ? isBn
                                ? `পঞ্চক দোষ সচল: ${panchang.panchak.panchak_type_bn || panchang.panchak.panchak_type}`
                                : isHi
                                ? `सक्रिय पंचक: ${panchang.panchak.panchak_type_hi || panchang.panchak.panchak_type}`
                                : `Active Panchak: ${panchang.panchak.panchak_type}`
                              : isBn
                              ? "আজ কোনো পঞ্চক দোষ নেই (সম্পূর্ণ শুভ)"
                              : isHi
                              ? "आज कोई पंचक दोष नहीं है (शुभ)"
                              : "No Panchak Inauspiciousness Today"}
                          </h4>

                          <p className="text-xs text-slate-600 leading-relaxed">
                            {panchang.panchak.is_panchak
                              ? isBn
                                ? panchang.panchak.description_bn || "ধনিষ্ঠা থেকে রেবতী নক্ষত্র পর্যন্ত এই সময় সতর্ক থাকুন।"
                                : isHi
                                ? panchang.panchak.description_hi || panchang.panchak.description
                                : panchang.panchak.description || "Special Vedic caution required during this 5-nakshatra alignment."
                              : isBn
                              ? "সকল প্রকার গৃহনির্মাণ, যাত্রা ও পারিবারিক কর্মের জন্য সময় অনুকূল।"
                              : isHi
                              ? "सभी प्रकार के गृह निर्माण, यात्रा व पारिवारिक कार्यों के लिए अनुकूल समय है।"
                              : "All standard auspicious domestic, travel and ceremonial rites are permitted."}
                          </p>
                        </div>
                      </div>

                      {panchang.panchak.is_panchak && panchang.panchak.prohibited_activities && panchang.panchak.prohibited_activities.length > 0 && (
                        <div className="pt-2 border-t border-rose-200/80 space-y-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                            <AlertTriangle className="size-3.5 text-rose-600" />
                            <span>{pick(lang, "Prohibited Activities:", "বর্জনীয় ৫টি বিশেষ কর্ম:", "वर्जित कार्य:")}</span>
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {panchang.panchak.prohibited_activities.map((act, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-900 shadow-2xs"
                              >
                                <AlertTriangle className="size-3 text-rose-500" />
                                <span>{act}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Favorable Chandra Rashis */}
                  {panchang.favorable_chandra_rashis && panchang.favorable_chandra_rashis.length > 0 && (
                    <div className="rounded-3xl border border-amber-900/15 bg-white/95 p-6 shadow-sm space-y-3">
                      <h4 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                        <Sparkles className="size-4 text-amber-600" />
                        <span>{pick(lang, "Favorable Moon Signs Today", "আজকের অনুকূল চন্দ্র রাশি", "आज की अनुकूल चंद्र राशियाँ")}</span>
                      </h4>
                      <p className="text-xs text-slate-500">
                        {pick(
                          lang,
                          "Moon transit is exceptionally favorable and fortunate today for the following rashis:",
                          "গোচর গণনা অনুযায়ী আজকের দিনে নিম্নলিখিত রাশিসমূহের জন্য চন্দ্রবল শুভ ও ফলদায়ী:",
                          "गोचर गणना के अनुसार आज इन राशियों के लिए चंद्रबल अत्यंत शुभ व फलदायी है:"
                        )}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {panchang.favorable_chandra_rashis.map((rashi, idx) => (
                          <span
                            key={idx}
                            className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-950 shadow-2xs"
                          >
                            ✨ {rashi}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: 24 PLANETARY HORAS */}
              {activeTab === "horas" && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-900">
                        {pick(lang, "24 Planetary Horas Timeline", "২৪ বৈদিক হোরা চক্র", "२४ वैदिक होरा चक्र")}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {pick(
                          lang,
                          "Each planetary hora is ruled by a celestial graha favoring specific activities.",
                          "প্রতিটি হোরা নির্দিষ্ট গ্রহাধিপতির প্রভাবে বিশেষ কর্মের জন্য অনুকূল।",
                          "प्रत्येक होरा एक विशिष्ट ग्रह के अधीन होती है जो विशेष कार्यों में सहायक होती है।"
                        )}
                      </p>
                    </div>

                    {/* Day / Night Toggle */}
                    <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setHoraPeriod("day")}
                        className={cn(
                          "px-3 py-1.5 rounded-lg transition-all cursor-pointer",
                          horaPeriod === "day"
                            ? "bg-amber-500 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        )}
                      >
                        ☀️ {pick(lang, "Day", "দিবা হোরা", "दिवा होरा")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHoraPeriod("night")}
                        className={cn(
                          "px-3 py-1.5 rounded-lg transition-all cursor-pointer",
                          horaPeriod === "night"
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        )}
                      >
                        🌙 {pick(lang, "Night", "রাত্রি হোরা", "रात्रि होरा")}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {horas
                      .filter((h) => (horaPeriod === "day" ? h.is_day : !h.is_day))
                      .map((hora) => (
                        <div
                          key={hora.hora_index}
                          className={cn(
                            "rounded-2xl border p-4 transition-all text-xs space-y-2",
                            hora.is_auspicious
                              ? "bg-white border-emerald-300 hover:border-emerald-500 shadow-2xs"
                              : "bg-white border-amber-200 hover:border-amber-400 shadow-2xs"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-bold text-slate-500">
                              #{hora.hora_number}
                            </span>
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-bold",
                                hora.is_auspicious
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                              )}
                            >
                              {hora.is_auspicious
                                ? pick(lang, "Auspicious", "শুভ", "शुभ")
                                : pick(lang, "Neutral", "সাধারণ", "सामान्य")}
                            </span>
                          </div>

                          <div className="space-y-0.5">
                            <p className="font-bold text-sm text-slate-900">
                              {isBn ? hora.planet_bn : isHi ? hora.planet_hi : hora.planet}
                              <span className="text-[11px] font-normal text-slate-500 ml-1">
                                ({hora.planet_sa || hora.planet})
                              </span>
                            </p>
                            <p className="text-[11px] font-mono text-slate-500">
                              {hora.start_time} – {hora.end_time}
                            </p>
                          </div>

                          {hora.best_activities && (
                            <p className="text-[11px] text-slate-600 pt-1 border-t border-slate-100 leading-relaxed">
                              {isBn
                                ? hora.best_activities_bn || hora.best_activities
                                : isHi
                                ? hora.best_activities_hi || hora.best_activities
                                : hora.best_activities}
                            </p>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* TAB 3: CHOGHADIYA MUHURAT */}
              {activeTab === "choghadiya" && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-900">
                        {pick(lang, "16 Vedic Choghadiya Muhurat", "১৬ বৈদিক চোঘড়িয়া মুহূর্ত", "१६ वैदिक चौघड़िया मुहूर्त")}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {pick(
                          lang,
                          "Amrit, Shubh, Labh, Char, Rog, Kaal & Udveg windows for immediate venture timing.",
                          "অমৃত, শুভ, লাভ, চর, রোগ, কাল ও উদ্বেগ — তাৎক্ষণিক শুভ কাজ শুরুর বৈদিক নির্দেশিকা।",
                          "अमृत, शुभ, लाभ, चर, रोग, काल व उद्वेग — त्वरित शुभ कार्य प्रारंभ करने की वैदिक मार्गदर्शिका।"
                        )}
                      </p>
                    </div>

                    {/* Day / Night Toggle */}
                    <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setChoghadiyaPeriod("day")}
                        className={cn(
                          "px-3 py-1.5 rounded-lg transition-all cursor-pointer",
                          choghadiyaPeriod === "day"
                            ? "bg-amber-500 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        )}
                      >
                        ☀️ {pick(lang, "Day", "দিবা চোঘড়িয়া", "दिवा चौघड़िया")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setChoghadiyaPeriod("night")}
                        className={cn(
                          "px-3 py-1.5 rounded-lg transition-all cursor-pointer",
                          choghadiyaPeriod === "night"
                            ? "bg-indigo-600 text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        )}
                      >
                        🌙 {pick(lang, "Night", "রাত্রি চোঘড়িয়া", "रात्रि चौघड़िया")}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {choghadiya
                      .filter((c) => (choghadiyaPeriod === "day" ? c.is_day : !c.is_day))
                      .map((chog) => {
                        const { isGood, isNeutral, label } = localizeChoghadiyaStatus(
                          chog.status,
                          chog.name,
                          lang
                        );

                        return (
                          <div
                            key={chog.period_index}
                            className={cn(
                              "rounded-2xl border p-4 transition-all text-xs space-y-2 shadow-2xs",
                              isGood
                                ? "bg-white border-emerald-300 hover:border-emerald-500"
                                : isNeutral
                                ? "bg-white border-sky-300 hover:border-sky-500"
                                : "bg-white border-rose-300 hover:border-rose-500"
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <span className="font-bold text-sm text-slate-900 block">
                                  {isBn ? chog.name_bn || chog.name : isHi ? chog.name_hi || chog.name : chog.name}
                                </span>
                                {chog.ruler_planet && (
                                  <span className="text-[10px] font-semibold text-slate-500">
                                    {localizeGraha(chog.ruler_planet, lang)}
                                  </span>
                                )}
                              </div>
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0",
                                  isGood
                                    ? "bg-emerald-100 text-emerald-800"
                                    : isNeutral
                                    ? "bg-sky-100 text-sky-800"
                                    : "bg-rose-100 text-rose-800"
                                )}
                              >
                                {label}
                              </span>
                            </div>

                            <p className="font-mono text-[11px] text-slate-500 font-bold">
                              {chog.start_time} – {chog.end_time}
                            </p>

                            {chog.guidance && (
                              <p className="text-[11px] text-slate-600 pt-1 border-t border-slate-100 leading-relaxed">
                                {chog.guidance}
                              </p>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Consultation & Booking CTA */}
              <div className="rounded-3xl border border-amber-300 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
                <div className="space-y-1.5 max-w-xl">
                  <h3 className="font-display font-bold text-xl text-amber-950">
                    {pick(
                      lang,
                      "Need Personalized Muhurat Consultation?",
                      "শুভ মুহূর্ত বা ব্যক্তিগত পরামর্শ প্রয়োজন?",
                      "व्यक्तिगत मुहूर्त परामर्श चाहिए?"
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-900/80 leading-relaxed">
                    {pick(
                      lang,
                      "Consult our certified Vedic astrologers for customized wedding dates, Griha Pravesh, business launches, or personalized birth chart analysis.",
                      "বিবাহ, গৃহপ্রবেশ, নামকরণ বা নতুন ব্যবসার শুভ মুহূর্ত নির্ধারণে আমাদের যাচাইকৃত বৈদিক জ্যোতিষীদের সাথে সরাসরি ১-অন-১ ভিডিও পরামর্শ বুক করুন।",
                      "विवाह, गृह प्रवेश, नामकरण या नए व्यवसाय के शुभ मुहूर्त के लिए हमारे प्रमाणित वैदिक ज्योतिषियों से १-ऑन-१ वीडियो परामर्श बुक करें।"
                    )}
                  </p>
                </div>

                <Link
                  href="/appointments"
                  className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#D97706] to-[#EA580C] hover:from-[#B45309] hover:to-[#C2410C] text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all"
                >
                  <Video className="size-4" />
                  <span>
                    {pick(lang, "Book Video Consultation", "ভিডিও অ্যাপয়েন্টমেন্ট বুক করুন", "वीडियो परामर्श बुक करें")}
                  </span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
