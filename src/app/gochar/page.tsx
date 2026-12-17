"use client";

import * as React from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Orbit,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { KundliDiamondChart } from "@/components/astrology/kundli-diamond-chart";
import { astrologyApi } from "@/lib/api";
import { useLanguage } from "@/providers/language-provider";
import type { LiveGocharPlanetItem, LiveGocharResult } from "@/types";

const RASHI_OPTIONS: Array<{ value: number; en: string; bn: string; hi: string }> = [
  { value: 1, en: "1. Aries (Mesha)", bn: "১. মেষ (Aries)", hi: "1. मेष (Aries)" },
  { value: 2, en: "2. Taurus (Vrishabha)", bn: "২. বৃষ (Taurus)", hi: "2. वृषभ (Taurus)" },
  { value: 3, en: "3. Gemini (Mithuna)", bn: "৩. মিথুন (Gemini)", hi: "3. मिथुन (Gemini)" },
  { value: 4, en: "4. Cancer (Karka)", bn: "৪. কর্কট (Cancer)", hi: "4. कर्क (Cancer)" },
  { value: 5, en: "5. Leo (Simha)", bn: "৫. সিংহ (Leo)", hi: "5. सिंह (Leo)" },
  { value: 6, en: "6. Virgo (Kanya)", bn: "৬. কন্যা (Virgo)", hi: "6. कन्या (Virgo)" },
  { value: 7, en: "7. Libra (Tula)", bn: "৭. তুলা (Libra)", hi: "7. तुला (Libra)" },
  { value: 8, en: "8. Scorpio (Vrishchika)", bn: "৮. বৃশ্চিক (Scorpio)", hi: "8. वृश्चिक (Scorpio)" },
  { value: 9, en: "9. Sagittarius (Dhanu)", bn: "৯. ধনু (Sagittarius)", hi: "9. धनु (Sagittarius)" },
  { value: 10, en: "10. Capricorn (Makara)", bn: "১০. মকর (Capricorn)", hi: "10. मकर (Capricorn)" },
  { value: 11, en: "11. Aquarius (Kumbha)", bn: "১১. কুম্ভ (Aquarius)", hi: "11. कुंभ (Aquarius)" },
  { value: 12, en: "12. Pisces (Meena)", bn: "১২. মীন (Pisces)", hi: "12. मीन (Pisces)" },
];

const AYANAMSA_OPTIONS = [
  { value: "lahiri", label: "Lahiri (Chitrapaksha)" },
  { value: "krishnamurti", label: "KP (Krishnamurti)" },
  { value: "bv_raman", label: "BV Raman" },
  { value: "yukteshwar", label: "Sri Yukteshwar" },
  { value: "suryasiddhanta", label: "Surya Siddhanta" },
  { value: "true_pushya", label: "True Pushya" },
];

const UI = {
  en: {
    badge: "Live NASA JPL Ephemeris • Real-Time Planetary Transit",
    title: "Live Gochar (Planetary Transit Today)",
    subtitle:
      "Real-time positions of all 9 Grahas in the zodiac right now — exact degrees (DMS), Nakshatra & Pada, upcoming sign ingresses, and optional Janma Rashi Gochar & Vedha.",
    date: "Date",
    time: "Time",
    liveNow: "Live Now",
    rashiLabel: "Your Janma Rashi (Optional)",
    kaalpurush: "All Signs (Kaalpurush / Aries Asc)",
    ayanamsa: "Ayanamsa",
    chartStyle: "Chart Style",
    chartTitleKaal: "Live Gochar Chart (Kaalpurush)",
    chartTitleRashi: "Chandra Gochar Chart",
    fullKundliCta: "Full Lagna + Chandra Gochar & 337-Bindu Ashtakavarga in Kundli",
    openKundli: "Open Kundli",
    durationsTitle: "Typical Sign Stay Durations",
    durations: [
      { planet: "Saturn (Shani)", span: "~2.5 Years / sign" },
      { planet: "Rahu & Ketu", span: "~18 Months / sign" },
      { planet: "Jupiter (Guru)", span: "~1 Year / sign" },
      { planet: "Mars (Mangal)", span: "~45 Days / sign" },
      { planet: "Sun, Mercury, Venus", span: "~1 Month / sign" },
      { planet: "Moon (Chandra)", span: "~2.25 Days / sign" },
    ],
    tableTitle: "Live 9-Planet Positions (Graha Sthiti)",
    colPlanet: "Planet",
    colSign: "Sign",
    colDegree: "Degree (DMS)",
    colNakshatra: "Nakshatra / Pada",
    colMotion: "Motion (°/day)",
    colHouse: "House",
    colResult: "Gochar & Vedha",
    favourable: "Favourable",
    obstructed: "Vedha Obstructed",
    unfavourable: "Challenging",
    vedhaBy: "Vedha by",
    saturnTitle: "Saturn Sade Sati & Dhaiya Status",
    ingressTitle: "Upcoming Sign Ingresses (Next 6 Months)",
    loading: "Calculating live NASA JPL Ephemeris positions...",
    errorMsg: "Could not load live Gochar data.",
    retry: "Retry",
  },
  bn: {
    badge: "লাইভ নাসা জেপিএল এফিমেরিস • বর্তমান গ্রহ গোচর",
    title: "আজকের লাইভ গোচর চক্র (Live Planetary Transit)",
    subtitle:
      "এই মুহূর্তে আকাশে ৯টি গ্রহের সঠিক অবস্থান — ডিগ্রি (DMS), নক্ষত্র ও পদ, আসন্ন রাশি পরিবর্তন এবং জন্মরাশি অনুযায়ী ফলদীপিকা গোচর ও বেধ বিচার।",
    date: "তারিখ",
    time: "সময়",
    liveNow: "এখনকার সময়",
    rashiLabel: "আপনার জন্ম রাশি (ঐচ্ছিক)",
    kaalpurush: "সাধারণ গোচর (কালপুরুষ / মেষ)",
    ayanamsa: "আয়নংশ",
    chartStyle: "চার্ট স্টাইল",
    chartTitleKaal: "লাইভ গোচর চক্র (কালপুরুষ)",
    chartTitleRashi: "চন্দ্র গোচর চক্র",
    fullKundliCta: "লগ্ন + চন্দ্র গোচর এবং ৩৩৭-বিন্দু অষ্টকবর্গের জন্য জন্মকুণ্ডলি দেখুন",
    openKundli: "কুণ্ডলি দেখুন",
    durationsTitle: "গ্রহের রাশিতে অবস্থানের গড় সময়কাল",
    durations: [
      { planet: "শনি (Saturn)", span: "~২.৫ বছর / রাশি" },
      { planet: "রাহু ও কেতু", span: "~১৮ মাস / রাশি" },
      { planet: "বৃহস্পতি (Jupiter)", span: "~১ বছর / রাশি" },
      { planet: "মঙ্গল (Mars)", span: "~৪৫ দিন / রাশি" },
      { planet: "সূর্য, বুধ, শুক্র", span: "~১ মাস / রাশি" },
      { planet: "চন্দ্র (Moon)", span: "~২.২৫ দিন / রাশি" },
    ],
    tableTitle: "বর্তমান নবগ্রহ অবস্থান (গ্রহ স্থিতি)",
    colPlanet: "গ্রহ",
    colSign: "রাশি",
    colDegree: "ডিগ্রি (DMS)",
    colNakshatra: "নক্ষত্র ও পদ",
    colMotion: "গতি (°/দিন)",
    colHouse: "ভাব",
    colResult: "গোচর ও বেধ",
    favourable: "শুভ",
    obstructed: "বেধ যুক্ত",
    unfavourable: "প্রতিকূল",
    vedhaBy: "বেধ:",
    saturnTitle: "শনির সাড়ে সাতি ও ঢাইয়া অবস্থা",
    ingressTitle: "আসন্ন রাশি পরিবর্তন (আগামী ৬ মাস)",
    loading: "লাইভ নাসা জেপিএল এফিমেরিস গোচর গণনা করা হচ্ছে...",
    errorMsg: "লাইভ গোচর ডেটা লোড করা যায়নি।",
    retry: "আবার চেষ্টা করুন",
  },
  hi: {
    badge: "लाइव नासा जेपीएल एफ़ेमेरिस • वर्तमान ग्रह गोचर",
    title: "आज का लाइव गोचर चक्र (Live Planetary Transit)",
    subtitle:
      "इस समय आकाश में सभी 9 ग्रहों की सटीक स्थिति — अंश (DMS), नक्षत्र व पद, आगामी राशि परिवर्तन और आपकी चंद्र राशि के अनुसार फलदीपिका गोचर व वेध विचार।",
    date: "तिथि",
    time: "समय",
    liveNow: "अभी का समय",
    rashiLabel: "आपकी चंद्र राशि (वैकल्पिक)",
    kaalpurush: "सामान्य गोचर (कालपुरुष / मेष)",
    ayanamsa: "अयनांश",
    chartStyle: "चार्ट शैली",
    chartTitleKaal: "लाइव गोचर चक्र (कालपुरुष)",
    chartTitleRashi: "चंद्र गोचर चक्र",
    fullKundliCta: "पूर्ण लग्न + चंद्र गोचर और 337-बिंदु अष्टकवर्ग के लिए जन्म कुंडली देखें",
    openKundli: "कुंडली खोलें",
    durationsTitle: "ग्रहों के राशि परिवर्तन की अवधि",
    durations: [
      { planet: "शनि (Saturn)", span: "~2.5 वर्ष / राशि" },
      { planet: "राहु और केतु", span: "~18 माह / राशि" },
      { planet: "बृहस्पति (Jupiter)", span: "~1 वर्ष / राशि" },
      { planet: "मंगल (Mars)", span: "~45 दिन / राशि" },
      { planet: "सूर्य, बुध, शुक्र", span: "~1 माह / राशि" },
      { planet: "चंद्रमा (Moon)", span: "~2.25 दिन / राशि" },
    ],
    tableTitle: "वर्तमान नवग्रह स्थिति (Live Graha Sthiti)",
    colPlanet: "ग्रह",
    colSign: "राशि",
    colDegree: "अंश (DMS)",
    colNakshatra: "नक्षत्र / पद",
    colMotion: "गति (°/दिन)",
    colHouse: "भाव",
    colResult: "गोचर व वेध",
    favourable: "शुभ",
    obstructed: "वेध युक्त",
    unfavourable: "प्रतिकूल",
    vedhaBy: "वेध:",
    saturnTitle: "शनि साढ़े साती और ढैया स्थिति",
    ingressTitle: "आगामी राशि परिवर्तन (अगले 6 माह)",
    loading: "लाइव नासा जेपीएल एफ़ेमेरिस गोचर की गणना हो रही है...",
    errorMsg: "लाइव गोचर डेटा लोड नहीं हो सका।",
    retry: "पुनः प्रयास करें",
  },
} as const;

function getNowDateAndTime(): { date: string; time: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return { date: `${y}-${m}-${d}`, time: `${hh}:${mm}` };
}

export default function LiveGocharPage() {
  const { language } = useLanguage();
  const lang: "en" | "bn" | "hi" =
    language === "bn" || language === "hi" ? language : "en";
  const t = UI[lang];

  const [initialNow] = React.useState(getNowDateAndTime);
  const [transitDate, setTransitDate] = React.useState(initialNow.date);
  const [transitTime, setTransitTime] = React.useState(initialNow.time);
  const [ayanamsa, setAyanamsa] = React.useState("lahiri");
  const [rashi, setRashi] = React.useState<number | null>(null);
  const [chartStyle, setChartStyle] = React.useState<"north" | "east" | "south" | "wheel">("north");

  const { data, isLoading, isFetching, error, refetch } = useQuery<LiveGocharResult>({
    queryKey: ["live-gochar", transitDate, transitTime, ayanamsa, rashi],
    queryFn: () =>
      astrologyApi.getLiveGochar({
        transit_date: transitDate,
        transit_time: transitTime,
        timezone_name: "Asia/Kolkata",
        ayanamsa,
        rashi,
        ingress_days: 180,
      }),
    placeholderData: keepPreviousData,
  });

  const handleLiveNow = () => {
    const now = getNowDateAndTime();
    setTransitDate(now.date);
    setTransitTime(now.time);
  };

  const pickLang = (en: string, bn: string, hi: string) =>
    lang === "bn" ? bn || en : lang === "hi" ? hi || en : en;

  const renderBadge = (p: LiveGocharPlanetItem) => {
    if (!p.result) return null;
    if (p.result === "favourable") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {t.favourable}
        </span>
      );
    }
    if (p.result === "obstructed") {
      return (
        <div className="flex flex-col gap-0.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800 w-fit">
            <AlertTriangle className="h-3.5 w-3.5" />
            {t.obstructed}
          </span>
          {p.vedha_by.length > 0 && (
            <span className="text-[11px] text-amber-700">
              {t.vedhaBy} {p.vedha_by.join(", ")}
            </span>
          )}
        </div>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
        <XCircle className="h-3.5 w-3.5" />
        {t.unfavourable}
      </span>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5]">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Hero */}
        <section className="rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/50 p-6 sm:p-8 shadow-soft">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/80 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                <Orbit className="h-3.5 w-3.5" />
                {t.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#2D1A10]">
                {t.title}
              </h1>
              <p className="text-sm text-[#6E5345] leading-relaxed">{t.subtitle}</p>
            </div>

            <Link
              href="/kundli"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#D97706] to-[#B45309] px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t.openKundli}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <p className="mt-3 text-xs text-amber-900/80 font-medium">{t.fullKundliCta}</p>

          {/* Controls */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
              <span className="font-semibold text-[#6E5345] flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-amber-700" />
                {t.date}
              </span>
              <input
                type="date"
                value={transitDate}
                onChange={(e) => e.target.value && setTransitDate(e.target.value)}
                className="font-mono text-sm text-[#2D1A10] focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
              <span className="font-semibold text-[#6E5345] flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-amber-700" />
                {t.time}
              </span>
              <div className="flex items-center justify-between gap-2">
                <input
                  type="time"
                  value={transitTime}
                  onChange={(e) => e.target.value && setTransitTime(e.target.value)}
                  className="font-mono text-sm text-[#2D1A10] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleLiveNow}
                  className="rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-200 transition-colors"
                >
                  {t.liveNow}
                </button>
              </div>
            </label>

            <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
              <span className="font-semibold text-[#6E5345]">{t.rashiLabel}</span>
              <select
                value={rashi ?? ""}
                onChange={(e) => setRashi(e.target.value ? Number(e.target.value) : null)}
                className="bg-transparent text-sm font-medium text-[#2D1A10] focus:outline-none"
              >
                <option value="">{t.kaalpurush}</option>
                {RASHI_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {pickLang(r.en, r.bn, r.hi)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
              <span className="font-semibold text-[#6E5345]">{t.ayanamsa}</span>
              <select
                value={ayanamsa}
                onChange={(e) => setAyanamsa(e.target.value)}
                className="bg-transparent text-sm font-medium text-[#2D1A10] focus:outline-none"
              >
                {AYANAMSA_OPTIONS.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
              <span className="font-semibold text-[#6E5345]">{t.chartStyle}</span>
              <select
                value={chartStyle}
                onChange={(e) =>
                  setChartStyle(e.target.value as "north" | "east" | "south" | "wheel")
                }
                className="bg-transparent text-sm font-medium text-[#2D1A10] focus:outline-none"
              >
                <option value="north">North Indian (Diamond)</option>
                <option value="south">South Indian (Square)</option>
                <option value="east">East Indian (Bengali)</option>
                <option value="wheel">Western Wheel</option>
              </select>
            </label>
          </div>
        </section>

        {isLoading && !data && (
          <div className="flex items-center justify-center gap-3 rounded-3xl border border-amber-200/80 bg-white py-16 text-sm text-[#6E5345]">
            <RefreshCw className="h-5 w-5 animate-spin text-amber-600" />
            <span>{t.loading}</span>
          </div>
        )}

        {error && !isFetching && (
          <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <span>{t.errorMsg}</span>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              {t.retry}
            </button>
          </div>
        )}

        {data && (
          <div className={`space-y-6 transition-opacity ${isFetching ? "opacity-60" : "opacity-100"}`}>
            {/* Chart + Side Info */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft flex flex-col items-center">
                <KundliDiamondChart
                  title={
                    data.rashi && data.rashi_name
                      ? `${t.chartTitleRashi} (${pickLang(
                          data.rashi_name,
                          data.rashi_name_bn || data.rashi_name,
                          data.rashi_name_hi || data.rashi_name
                        )})`
                      : t.chartTitleKaal
                  }
                  planets={data.chart_planets}
                  ascSignNum={data.rashi || 1}
                  chartStyle={chartStyle}
                />
                <div className="mt-3 text-xs font-mono text-[#6E5345]">
                  {data.local_at} ({data.timezone_name}) · {data.ayanamsa.toUpperCase()}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                {data.saturn_status && (
                  <div className="rounded-3xl border border-indigo-200 bg-indigo-50/50 p-5 space-y-2">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-indigo-700" />
                      <h2 className="font-serif font-bold text-[#2D1A10]">{t.saturnTitle}</h2>
                    </div>
                    <div className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-900">
                      {pickLang(
                        data.saturn_status.label_en,
                        data.saturn_status.label_bn,
                        data.saturn_status.label_hi
                      )}
                    </div>
                  </div>
                )}

                <div className="rounded-3xl border border-amber-200/80 bg-white p-5 sm:p-6 shadow-soft space-y-3">
                  <h2 className="font-serif font-bold text-lg text-[#2D1A10] flex items-center gap-2">
                    <Compass className="h-5 w-5 text-amber-700" />
                    {t.durationsTitle}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {t.durations.map((d) => (
                      <div
                        key={d.planet}
                        className="rounded-xl border border-amber-100 bg-amber-50/40 px-3.5 py-2.5 flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-[#2D1A10]">{d.planet}</span>
                        <span className="font-mono text-amber-900">{d.span}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 9-Planet Live Table */}
            <section className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft space-y-4">
              <h2 className="font-serif font-bold text-xl text-[#2D1A10]">{t.tableTitle}</h2>
              <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-amber-50/80 text-[#3B2314] border-b border-amber-200/80">
                      <th className="py-3 px-4 font-semibold">{t.colPlanet}</th>
                      <th className="py-3 px-4 font-semibold">{t.colSign}</th>
                      <th className="py-3 px-4 font-semibold">{t.colDegree}</th>
                      <th className="py-3 px-4 font-semibold">{t.colNakshatra}</th>
                      <th className="py-3 px-4 font-semibold">{t.colMotion}</th>
                      {data.rashi && <th className="py-3 px-4 font-semibold">{t.colHouse}</th>}
                      {data.rashi && <th className="py-3 px-4 font-semibold">{t.colResult}</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100">
                    {data.planets.map((p) => (
                      <tr key={p.name} className="hover:bg-amber-50/30 transition-colors">
                        <td className="py-3 px-4 font-semibold text-[#2D1A10] whitespace-nowrap">
                          {pickLang(p.name, p.name_bn, p.name_hi)}
                          {p.is_retrograde && (
                            <span className="ml-1.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                              R
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-[#3B2314]">
                          {pickLang(p.sign, p.sign_bn, p.sign_hi)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-[#2D1A10]">
                          {p.dms_in_sign}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-[#3B2314]">
                          {pickLang(p.nakshatra, p.nakshatra_bn, p.nakshatra_hi)} · P{p.nakshatra_pada}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-[#6E5345]">
                          {p.speed_deg_per_day >= 0 ? "+" : ""}
                          {p.speed_deg_per_day.toFixed(3)}°
                        </td>
                        {data.rashi && (
                          <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-[#3B2314]">
                            H{p.house_from_rashi}
                          </td>
                        )}
                        {data.rashi && <td className="py-3 px-4 whitespace-nowrap">{renderBadge(p)}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Upcoming Sign Ingresses */}
            <section className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft space-y-4">
              <h2 className="font-serif font-bold text-xl text-[#2D1A10]">{t.ingressTitle}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.ingresses.slice(0, 15).map((ing, idx) => (
                  <div
                    key={`${ing.planet}-${ing.at}-${idx}`}
                    className="rounded-xl border border-amber-200/70 bg-amber-50/30 p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#2D1A10]">
                        {pickLang(ing.planet, ing.planet_bn, ing.planet_hi)} →{" "}
                        {pickLang(ing.to_sign_name, ing.to_sign_bn, ing.to_sign_hi)}
                        {ing.is_retrograde ? " (R)" : ""}
                      </div>
                      <div className="mt-0.5 text-[11px] font-mono text-[#6E5345]">
                        {ing.local_date} · {ing.local_time}
                        {ing.house_from_rashi ? ` · H${ing.house_from_rashi}` : ""}
                      </div>
                    </div>
                    {ing.favourable !== null && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                          ing.favourable
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {ing.favourable ? t.favourable : t.unfavourable}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
