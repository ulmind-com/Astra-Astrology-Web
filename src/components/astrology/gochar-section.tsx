"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar,
  Compass,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Orbit,
} from "lucide-react";
import { astrologyApi } from "@/lib/api";
import { PlanetText } from "@/components/astro/planet-text";
import { KundliDateInput } from "@/components/astrology/birth-datetime-inputs";
import { KundliDiamondChart } from "@/components/astrology/kundli-diamond-chart";
import { LockedHeadingSection } from "@/components/astrology/preview-lock-gate";
import type {
  GocharBnnEventWindow,
  GocharCalculateResult,
  GocharLagnaOverlayItem,
  GocharPlanetItem,
  GocharYearlyTimelineItem,
  KundliCalculatePayload,
} from "@/types";

interface GocharSectionProps {
  natalPayload: KundliCalculatePayload;
  chartStyle: "north" | "east" | "south" | "wheel";
  language: "en" | "bn" | "hi";
  locked?: boolean;
  unlockCoins?: number;
  walletBalance?: number;
  unlocking?: boolean;
  onUnlock?: () => void;
}

const SIGN_NAMES: Record<"en" | "bn" | "hi", string[]> = {
  en: [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
  ],
  bn: [
    "মেষ", "বৃষ", "মিথুন", "কর্কট", "সিংহ", "কন্যা",
    "তুলা", "বৃশ্চিক", "ধনু", "মকর", "কুম্ভ", "মীন",
  ],
  hi: [
    "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या",
    "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन",
  ],
};

const LABELS = {
  en: {
    badge: "NASA JPL Ephemeris • Phaladeepika & BPHS",
    title: "Gochar (Planetary Transit) & Ashtakavarga",
    subtitle: "Live transit positions relative to your Janma Lagna & Chandra Rashi with classical Vedha & 337-bindu BPHS Ashtakavarga.",
    transitDate: "Transit Date",
    todayBtn: "Today",
    score: "Transit Score",
    favourable: "Favourable",
    obstructed: "Vedha Obstructed",
    unfavourable: "Challenging",
    lagna: "Natal Lagna",
    moon: "Janma Rashi",
    lagnaGocharChart: "Lagna Gochar Chart",
    moonGocharChart: "Chandra Gochar Chart",
    saturnTitle: "Saturn Sade Sati & Dhaiya Status",
    sadeSatiLabel: "Sade Sati (7.5 Yrs)",
    kantakaLabel: "Kantaka Dhaiya (4th)",
    ashtamaLabel: "Ashtama Dhaiya (8th)",
    noSaturnPeriods: "No Sade Sati or Dhaiya in the 5-year window.",
    tableTitle: "9-Planet Gochar, Vedha & Bhinnashtakavarga (BAV)",
    colPlanet: "Planet",
    colSign: "Transit Sign",
    colHouse: "House (L / M)",
    colResult: "Phaladeepika",
    colBindu: "BAV Bindu",
    colEffect: "Classical Effect",
    vedhaPrefix: "Vedha by",
    savTitle: "BPHS Sarvashtakavarga (337 Bindus)",
    savHint: "28+ bindus in a sign indicate strong supportive transit results.",
    ingressTitle: "Upcoming Sign Ingresses (Next 6 Months)",
    noIngresses: "No major sign ingresses in this window.",
    loading: "Calculating NASA JPL Ephemeris Gochar & BPHS Ashtakavarga...",
    errorFallback: "Unable to calculate Gochar transit right now.",
    retry: "Retry",
    strengthStrong: "Strong",
    strengthAverage: "Average",
    strengthWeak: "Weak",
  },
  bn: {
    badge: "নাসা জেপিএল এফিমেরিস • ফলদীপিকা ও পরাশর অষ্টকবর্গ",
    title: "গোচর চক্র ও অষ্টকবর্গ (৩৩৭ বিন্দু)",
    subtitle: "আপনার জন্ম লগ্ন ও জন্ম রাশি সাপেক্ষে গ্রহের বর্তমান গোচর, শাস্ত্রীয় বেধ বিচার এবং ৩৩৭-বিন্দু পরাশর অষ্টকবর্গ।",
    transitDate: "গোচরের তারিখ",
    todayBtn: "আজকের দিন",
    score: "গোচর স্কোর",
    favourable: "শুভ",
    obstructed: "বেধ যুক্ত",
    unfavourable: "প্রতিকূল",
    lagna: "জন্ম লগ্ন",
    moon: "জন্ম রাশি",
    lagnaGocharChart: "লগ্ন গোচর চক্র",
    moonGocharChart: "চন্দ্র গোচর চক্র",
    saturnTitle: "শনির সাড়ে সাতি ও ঢাইয়া বিচার",
    sadeSatiLabel: "সাড়ে সাতি (৭.৫ বছর)",
    kantakaLabel: "কণ্টক ঢাইয়া (৪র্থ ভাব)",
    ashtamaLabel: "অষ্টম ঢাইয়া (৮ম ভাব)",
    noSaturnPeriods: "আগামী ৫ বছরের মধ্যে সাড়ে সাতি বা ঢাইয়া নেই।",
    tableTitle: "নবগ্রহ গোচর ফল, বেধ ও ভিন্নাষ্টকবর্গ (BAV)",
    colPlanet: "গ্রহ",
    colSign: "গোচর রাশি",
    colHouse: "ভাব (লগ্ন / চন্দ্র)",
    colResult: "গোচর ফল",
    colBindu: "অষ্টকবর্গ বিন্দু",
    colEffect: "শাস্ত্রীয় প্রভাব",
    vedhaPrefix: "বেধ:",
    savTitle: "পরাশর সর্বাষ্টকবর্গ (মোট ৩৩৭ বিন্দু)",
    savHint: "কোনো রাশিতে ২৮+ বিন্দু থাকলে সেই রাশিতে গ্রহের গোচর অত্যন্ত শুভ ফল দেয়।",
    ingressTitle: "আসন্ন রাশি পরিবর্তন (আগামী ৬ মাস)",
    noIngresses: "এই সময়ের মধ্যে বড় কোনো রাশি পরিবর্তন নেই।",
    loading: "নাসা জেপিএল এফিমেরিস গোচর ও অষ্টকবর্গ গণনা করা হচ্ছে...",
    errorFallback: "এই মুহূর্তে গোচর গণনা করা সম্ভব হয়নি।",
    retry: "আবার চেষ্টা করুন",
    strengthStrong: "বলবান",
    strengthAverage: "মধ্যম",
    strengthWeak: "দুর্বল",
  },
  hi: {
    badge: "नासा जेपीएल एफ़ेमेरिस • फलदीपिका एवं पराशर अष्टकवर्ग",
    title: "गोचर चक्र एवं अष्टकवर्ग (337 बिंदु)",
    subtitle: "आपके जन्म लग्न और चंद्र राशि के सापेक्ष ग्रहों का वर्तमान गोचर, शास्त्रीय वेध विचार और 337-बिंदु पराशर अष्टकवर्ग।",
    transitDate: "गोचर तिथि",
    todayBtn: "आज",
    score: "गोचर स्कोर",
    favourable: "शुभ",
    obstructed: "वेध युक्त",
    unfavourable: "प्रतिकूल",
    lagna: "जन्म लग्न",
    moon: "जन्म राशि",
    lagnaGocharChart: "लग्न गोचर चक्र",
    moonGocharChart: "चंद्र गोचर चक्र",
    saturnTitle: "शनि साढ़े साती और ढैया स्थिति",
    sadeSatiLabel: "साढ़े साती (7.5 वर्ष)",
    kantakaLabel: "कंटक ढैया (चतुर्थ भाव)",
    ashtamaLabel: "अष्टम ढैया (अष्टम भाव)",
    noSaturnPeriods: "इस 5-वर्षीय अवधि में साढ़े साती या ढैया नहीं है।",
    tableTitle: "नवग्रह गोचर, वेध एवं भिन्नाष्टकवर्ग (BAV)",
    colPlanet: "ग्रह",
    colSign: "गोचर राशि",
    colHouse: "भाव (लग्न / चंद्र)",
    colResult: "फलदीपिका",
    colBindu: "BAV बिंदु",
    colEffect: "शास्त्रीय प्रभाव",
    vedhaPrefix: "वेध:",
    savTitle: "पराशर सर्वाष्टकवर्ग (कुल 337 बिंदु)",
    savHint: "किसी राशि में 28+ बिंदु गोचर के लिए अत्यंत शुभ और बलवान माने जाते हैं।",
    ingressTitle: "आगामी राशि परिवर्तन (अगले 6 माह)",
    noIngresses: "इस अवधि में कोई प्रमुख राशि परिवर्तन नहीं है।",
    loading: "नासा जेपीएल एफ़ेमेरिस गोचर और अष्टकवर्ग की गणना हो रही है...",
    errorFallback: "अभी गोचर गणना करने में समस्या हुई।",
    retry: "पुनः प्रयास करें",
    strengthStrong: "बलवान",
    strengthAverage: "मध्यम",
    strengthWeak: "कमज़ोर",
  },
} as const;

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function GocharSection({
  natalPayload,
  chartStyle,
  language,
  locked = false,
  unlockCoins = 50,
  walletBalance = 0,
  unlocking = false,
  onUnlock,
}: GocharSectionProps) {
  const t = LABELS[language] || LABELS.en;
  const [transitDate, setTransitDate] = React.useState<string>(getTodayIsoDate);
  const [showAllIngresses, setShowAllIngresses] = React.useState(false);
  // Everything about the person that changes the reading. Gender decides whether Venus or Mars
  // stands for the spouse, so it belongs here as much as the birth time does.
  const person = [
    natalPayload.day,
    natalPayload.month,
    natalPayload.year,
    natalPayload.hour,
    natalPayload.minute,
    natalPayload.second,
    natalPayload.period,
    natalPayload.latitude,
    natalPayload.longitude,
    natalPayload.timezone,
    natalPayload.timezone_name,
    natalPayload.ayanamsa,
    natalPayload.house_system,
    natalPayload.gender,
  ].join("|");

  const {
    data,
    isLoading: loading,
    isFetching,
    error: queryError,
    refetch,
  } = useQuery<GocharCalculateResult>({
    queryKey: [
      "gochar",
      person,
      transitDate,
      language,
      Boolean(locked),
    ],
    queryFn: () =>
      astrologyApi.calculateGochar({
        ...natalPayload,
        transit_date: transitDate,
        language,
        ...(locked ? { kundli_preview: true, preview_mode: true } : {}),
      }),
    // Another day may stand in while the next one loads; another person's chart may not.
    placeholderData: (last, query) => (query?.queryKey[1] === person ? last : undefined),
  });

  const error = queryError
    ? (queryError instanceof Error ? queryError.message : t.errorFallback) || t.errorFallback
    : null;

  const pickLang = React.useCallback(
    (en: string, bn: string, hi: string) =>
      language === "bn" ? bn || en : language === "hi" ? hi || en : en,
    [language]
  );

  const renderResultBadge = (p: GocharPlanetItem) => {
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
        <div className="flex flex-col gap-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800 w-fit">
            <AlertTriangle className="h-3.5 w-3.5" />
            {t.obstructed}
          </span>
          {p.vedha_by.length > 0 && (
            <span className="text-2xs text-amber-700">
              {t.vedhaPrefix}{" "}
              <PlanetText>{(p.vedha_by_local && p.vedha_by_local.length > 0
                ? p.vedha_by_local
                : p.vedha_by.map((q) => overlayPlanetName(q, language))
              ).join(", ")}</PlanetText>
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

  const signNames = SIGN_NAMES[language] || SIGN_NAMES.en;

  return (
    <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-6">
      {/* Header + Transit Date Picker */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-amber-100 pb-5">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-amber-800">
            <Orbit className="h-3.5 w-3.5" />
            {t.badge}
          </span>
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1A10]">
            {t.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#6E5345] max-w-2xl">
            {t.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#3B2314]">{t.transitDate}</span>
            <KundliDateInput
              compact
              value={transitDate}
              onChange={(v) => {
                if (v) setTransitDate(v);
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => setTransitDate(getTodayIsoDate())}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.todayBtn}
          </button>
        </div>
      </div>

      {/* Loading / Error States */}
      {loading && !data && (
        <div className="flex items-center justify-center gap-3 py-12 text-sm text-[#6E5345]">
          <RefreshCw className="h-5 w-5 animate-spin text-amber-600" />
          <span>{t.loading}</span>
        </div>
      )}

      {error && !isFetching && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.retry}
          </button>
        </div>
      )}

      {data && (
        <div className={`space-y-6 transition-opacity ${isFetching ? "opacity-60" : "opacity-100"}`}>
          {/* Overview Metrics & Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-50/60 p-3.5">
              <div className="text-2xs font-semibold text-amber-800 uppercase tracking-wide">
                {t.score}
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-[#2D1A10]">{data.overall_score}</span>
                <span className="text-xs text-[#6E5345]">/ 100</span>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5">
              <div className="text-2xs font-semibold text-emerald-800 uppercase tracking-wide">
                {t.favourable}
              </div>
              <div className="mt-1 text-2xl font-bold text-emerald-700">
                {data.favourable_count}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
              <div className="text-2xs font-semibold text-amber-800 uppercase tracking-wide">
                {t.obstructed}
              </div>
              <div className="mt-1 text-2xl font-bold text-amber-700">
                {data.obstructed_count}
              </div>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-3.5">
              <div className="text-2xs font-semibold text-rose-800 uppercase tracking-wide">
                {t.unfavourable}
              </div>
              <div className="mt-1 text-2xl font-bold text-rose-700">
                {data.unfavourable_count}
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-2xl border border-stone-200 bg-stone-50/70 p-3.5">
              <div className="text-2xs font-semibold text-[#6E5345] uppercase tracking-wide">
                {t.lagna} / {t.moon}
              </div>
              <div className="mt-1 text-xs font-bold text-[#2D1A10] leading-snug">
                {pickLang(data.natal_asc_name, data.natal_asc_name_bn, data.natal_asc_name_hi)}
                {" / "}
                {pickLang(data.natal_moon_name, data.natal_moon_name_bn, data.natal_moon_name_hi)}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 text-sm text-[#3B2314] leading-relaxed flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p>{pickLang(data.summary_en, data.summary_bn, data.summary_hi)}</p>
          </div>

          {/* Daily Tara Bala & Chandrashtama Banner */}
          {data.tara_bala && (
            <div
              className={`rounded-2xl border p-4 text-xs sm:text-sm space-y-1.5 ${
                data.tara_bala.chandrashtama
                  ? "border-rose-300 bg-rose-50/60 text-rose-950"
                  : data.tara_bala.is_auspicious
                    ? "border-emerald-200 bg-emerald-50/50 text-emerald-950"
                    : "border-amber-200 bg-amber-50/50 text-[#3B2314]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold">
                  {language === "bn"
                    ? "দৈনিক তারাবল ও চন্দ্র নক্ষত্র"
                    : language === "hi"
                      ? "दैनिक ताराबल व चंद्र नक्षत्र"
                      : "Daily Tara Bala & Transit Moon Star"}
                  :{" "}
                  <span className="font-semibold">
                    {data.tara_bala.birth_nakshatra_name} → {data.tara_bala.current_moon_nakshatra_name}
                  </span>
                </div>
                <span className="rounded-full bg-white/90 border border-current/20 px-2.5 py-0.5 text-xs font-bold">
                  {data.tara_bala.tara_name} · {data.tara_bala.status_label}
                </span>
              </div>
              <p className="text-xs opacity-90">{data.tara_bala.guidance}</p>
              {data.tara_bala.chandrashtama && data.tara_bala.chandrashtama_note && (
                <p className="text-xs font-bold text-rose-700 pt-0.5">
                  ⚠ {data.tara_bala.chandrashtama_note}
                </p>
              )}
              {!data.tara_bala.chandrashtama && data.tara_bala.next_chandrashtama_start && (
                <p className="text-2xs font-mono opacity-80 pt-0.5">
                  {language === "bn"
                    ? "পরবর্তী চন্দ্রাষ্টম (৮ম চন্দ্র):"
                    : language === "hi"
                      ? "आगामी चंद्राष्टम (8वाँ चंद्र):"
                      : "Next Chandrashtama Window:"}{" "}
                  {data.tara_bala.next_chandrashtama_start} → {data.tara_bala.next_chandrashtama_end}
                </p>
              )}
            </div>
          )}

          {/* Dasha x Gochar Synergy Quadrant Card */}
          {data.dasha_gochar_synergy && (
            <div
              className={`rounded-2xl border p-4 sm:p-5 space-y-2.5 ${
                data.dasha_gochar_synergy.quadrant === "double_yes"
                  ? "border-emerald-300 bg-emerald-50/45 text-emerald-950"
                  : data.dasha_gochar_synergy.quadrant === "patience_and_remedy"
                    ? "border-rose-200 bg-rose-50/40 text-[#3B2314]"
                    : "border-amber-200 bg-amber-50/45 text-[#3B2314]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-serif font-bold text-base text-[#2D1A10]">
                  {language === "bn"
                    ? "দশা × গোচর সমন্বয় রায়"
                    : language === "hi"
                      ? "दशा × गोचर समन्वय निर्णय"
                      : "Dasha × Gochar Synergy Verdict"}{" "}
                  <span className="text-xs font-sans font-semibold text-amber-800 ml-1">
                    (<PlanetText>{data.dasha_gochar_synergy.mahadasha_lord_local}</PlanetText>
                    {data.dasha_gochar_synergy.antardasha_lord_local ? (
                      <>
                        –<PlanetText>{data.dasha_gochar_synergy.antardasha_lord_local}</PlanetText>
                      </>
                    ) : null}
                    )
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-2xs font-mono">
                  <span className="rounded-full bg-white/90 border border-current/20 px-2.5 py-0.5 font-bold">
                    {data.dasha_gochar_synergy.synergy_score}%
                  </span>
                  <span className="rounded-full bg-white/75 border border-current/15 px-2 py-0.5">
                    {language === "bn" ? "দশা" : language === "hi" ? "दशा" : "Dasha"} {data.dasha_gochar_synergy.dasha_score}%
                  </span>
                  <span className="rounded-full bg-white/75 border border-current/15 px-2 py-0.5">
                    {language === "bn" ? "গোচর" : language === "hi" ? "गोचर" : "Gochar"} {data.dasha_gochar_synergy.gochar_score}%
                  </span>
                </div>
              </div>
              <div className="text-xs font-bold">{data.dasha_gochar_synergy.quadrant_label}</div>
              <p className="text-xs opacity-90 leading-relaxed">{data.dasha_gochar_synergy.verdict_summary}</p>
              <div className="flex flex-col sm:flex-row gap-2 text-2xs opacity-85">
                {data.dasha_gochar_synergy.md_transit_note && <span>• {data.dasha_gochar_synergy.md_transit_note}</span>}
                {data.dasha_gochar_synergy.ad_transit_note && <span>• {data.dasha_gochar_synergy.ad_transit_note}</span>}
              </div>
            </div>
          )}

          {/* Dual Gochar Charts: Lagna Gochar + Chandra Gochar */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-amber-200/70 bg-amber-50/20 p-4 flex flex-col items-center">
              <KundliDiamondChart
                title={t.lagnaGocharChart}
                planets={data.gochar_lagna_planets}
                ascSignNum={data.natal_asc_sign}
                chartStyle={chartStyle}
              />
            </div>
            <div className="rounded-2xl border border-amber-200/70 bg-amber-50/20 p-4 flex flex-col items-center">
              <KundliDiamondChart
                title={t.moonGocharChart}
                planets={data.gochar_moon_planets}
                ascSignNum={data.natal_moon_sign}
                chartStyle={chartStyle}
              />
            </div>
          </div>

          {/* Saturn Sade Sati & Dhaiya Card */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-indigo-700" />
                <h4 className="font-serif font-bold text-[#2D1A10]">{t.saturnTitle}</h4>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  data.saturn_status.code === "free"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-indigo-100 text-indigo-900"
                }`}
              >
                {pickLang(
                  data.saturn_status.label_en,
                  data.saturn_status.label_bn,
                  data.saturn_status.label_hi
                )}
              </span>
            </div>

            {data.saturn_status.degree_note && (
              <p className="text-xs text-indigo-900/90 bg-white/70 rounded-xl px-3 py-2 border border-indigo-100">
                {data.saturn_status.degree_note}
              </p>
            )}

            {(() => {
              const sadeSati = data.saturn_periods.sade_sati || [];
              const kantaka = data.saturn_periods.kantaka_dhaiya || [];
              const ashtama = data.saturn_periods.ashtama_dhaiya || [];
              const hasAny = sadeSati.length > 0 || kantaka.length > 0 || ashtama.length > 0;
              if (!hasAny) {
                return <p className="text-xs text-[#6E5345]">{t.noSaturnPeriods}</p>;
              }
              return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {sadeSati.map((span, idx) => (
                    <div key={`ss-${idx}`} className="rounded-xl bg-white/90 border border-indigo-100 p-3 space-y-1.5">
                      <div className="font-semibold text-indigo-900">{t.sadeSatiLabel}</div>
                      <div className="font-mono text-2xs font-bold text-[#3B2314]">
                        {span.start_local.slice(0, 10)} → {span.end_local.slice(0, 10)}
                      </div>
                      {span.phases && span.phases.length > 0 && (
                        <div className="space-y-1 pt-1 border-t border-indigo-100/70">
                          {span.phases.map((ph, pIdx) => (
                            <div key={pIdx} className="flex items-center justify-between gap-2 text-3xs text-[#574133]">
                              <span className="line-clamp-2 font-medium">
                                {ph.phase_label || `H${ph.house_from_moon}`} · {ph.sign_local || ph.sign}
                              </span>
                              <span className="font-mono shrink-0">
                                {(ph.start_local || ph.start).slice(0, 7)}→{(ph.end_local || ph.end).slice(0, 7)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  {kantaka.map((span, idx) => (
                    <div key={`kd-${idx}`} className="rounded-xl bg-white/90 border border-indigo-100 p-3 space-y-1">
                      <div className="font-semibold text-indigo-900">{t.kantakaLabel}</div>
                      <div className="font-mono text-2xs font-bold text-[#3B2314]">
                        {span.start_local.slice(0, 10)} → {span.end_local.slice(0, 10)}
                      </div>
                    </div>
                  ))}
                  {ashtama.map((span, idx) => (
                    <div key={`ad-${idx}`} className="rounded-xl bg-white/90 border border-indigo-100 p-3 space-y-1">
                      <div className="font-semibold text-indigo-900">{t.ashtamaLabel}</div>
                      <div className="font-mono text-2xs font-bold text-[#3B2314]">
                        {span.start_local.slice(0, 10)} → {span.end_local.slice(0, 10)}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* 9-Planet Gochar & Bhinnashtakavarga Table */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-lg text-[#2D1A10] flex items-center gap-2">
              <Compass className="h-5 w-5 text-amber-700" />
              {t.tableTitle}
            </h4>
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-amber-50/80 text-[#3B2314] border-b border-amber-200/80">
                    <th className="py-3 px-4 font-semibold">{t.colPlanet}</th>
                    <th className="py-3 px-4 font-semibold">{t.colSign}</th>
                    <th className="py-3 px-4 font-semibold">{t.colHouse}</th>
                    <th className="py-3 px-4 font-semibold">{t.colResult}</th>
                    <th className="py-3 px-4 font-semibold">{t.colBindu}</th>
                    <th className="py-3 px-4 font-semibold">{t.colEffect}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {data.planets.map((p) => (
                    <tr key={p.name} className="hover:bg-amber-50/30 transition-colors">
                      <td className="py-3 px-4 font-semibold text-[#2D1A10] whitespace-nowrap">
                        <div>
                          <PlanetText>{pickLang(p.name, p.name_bn, p.name_hi)}</PlanetText>
                          {p.is_retrograde && (
                            <span className="ml-1.5 rounded bg-rose-100 px-1.5 py-0.5 text-3xs font-bold text-rose-700">
                              R
                            </span>
                          )}
                          {p.is_combust && (
                            <span className="ml-1 rounded bg-orange-100 px-1.5 py-0.5 text-3xs font-bold text-orange-800">
                              {language === "bn" ? "অস্ত" : language === "hi" ? "अस्त" : "Combust"}
                            </span>
                          )}
                        </div>
                        {(p.dignity || p.dignity_bn || p.dignity_hi || p.murti) && (
                          <div className="text-3xs font-normal text-[#6E5345] mt-0.5">
                            {pickLang(p.dignity || "", p.dignity_bn || "", p.dignity_hi || "")}
                            {p.murti ? ` · ${pickLang(p.murti, p.murti_bn || "", p.murti_hi || "")}` : ""}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-[#3B2314]">
                        <div>
                          {pickLang(p.sign, p.sign_bn, p.sign_hi)}{" "}
                          <span className="text-2xs font-mono text-[#6E5345]">
                            {p.dms_in_sign || `${p.degree_in_sign.toFixed(2)}°`}
                          </span>
                        </div>
                        <div className="text-3xs text-[#6E5345] mt-0.5">
                          {p.nakshatra ? `${pickLang(p.nakshatra, p.nakshatra_bn || "", p.nakshatra_hi || "")} P${p.nakshatra_pada || 1}` : ""}
                          {p.tara_name ? (
                            <span className={`ml-1 font-medium ${p.tara_auspicious ? "text-emerald-700" : "text-amber-800"}`}>
                              ({p.tara_name})
                            </span>
                          ) : null}
                          {p.kakshya_lord ? (
                            <span className="ml-1.5 font-medium">
                              · {language === "bn" ? "কক্ষ্যা" : language === "hi" ? "कक्ष्या" : "Kakshya"}:{" "}
                              <PlanetText>{pickLang(p.kakshya_lord, p.kakshya_lord_bn || "", p.kakshya_lord_hi || "")}</PlanetText>
                              {p.kakshya_has_bindu === true ? " ✓" : p.kakshya_has_bindu === false ? " ·0" : ""}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-[#3B2314]">
                        H{p.house_from_lagna} / H{p.house_from_moon}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">{renderResultBadge(p)}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {p.bav_bindus !== null ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              p.strength === "strong"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : p.strength === "average"
                                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                                  : "bg-stone-100 text-stone-700 border border-stone-200"
                            }`}
                          >
                            {p.bav_bindus}/8 ·{" "}
                            {p.strength === "strong"
                              ? t.strengthStrong
                              : p.strength === "average"
                                ? t.strengthAverage
                                : t.strengthWeak}
                          </span>
                        ) : (
                          <span className="text-xs text-[#6E5345]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#574133] min-w-[220px]">
                        {pickLang(p.effect_en, p.effect_bn, p.effect_hi)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 12-Sign Sarvashtakavarga Grid */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-serif font-bold text-lg text-[#2D1A10] flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-amber-700" />
                {t.savTitle}
              </h4>
              <span className="text-xs text-[#6E5345]">{t.savHint}</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2">
              {data.sarvashtakavarga.map((bindu, idx) => {
                const isStrong = bindu >= 28;
                const isAvg = bindu >= 25 && bindu < 28;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border p-2.5 text-center ${
                      isStrong
                        ? "border-emerald-200 bg-emerald-50/70"
                        : isAvg
                          ? "border-amber-200 bg-amber-50/60"
                          : "border-stone-200 bg-stone-50/60"
                    }`}
                  >
                    <div className="text-2xs font-semibold text-[#574133] line-clamp-2">
                      {signNames[idx]}
                    </div>
                    <div
                      className={`mt-1 text-lg font-bold ${
                        isStrong
                          ? "text-emerald-700"
                          : isAvg
                            ? "text-amber-800"
                            : "text-[#3B2314]"
                      }`}
                    >
                      {bindu}
                    </div>
                  </div>
                );
              })}
            </div>
            {data.bav_table && data.bav_table.length > 0 && (
              <details className="rounded-2xl border border-amber-200/70 bg-amber-50/25 p-3.5">
                <summary className="cursor-pointer select-none text-xs font-bold text-amber-900 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        {language === "bn"
                          ? "পূর্ণ ৮×১২ অষ্টকবর্গ (BAV + SAV) ও ত্রিকোণ/একাধিপত্য শোধন দেখুন"
                          : language === "hi"
                            ? "पूर्ण 8×12 अष्टकवर्ग (BAV + SAV) व त्रिकोण/एकाधिपत्य शोधन देखें"
                            : "View Full 8×12 Ashtakavarga (BAV + SAV) & Trikona / Ekadhipatya Shodhana"}
                      </span>
                  {data.total_shodhya_pinda ? (
                    <span className="font-mono text-2xs text-[#6E5345]">
                      {language === "bn" ? "মোট শোধ্য পিণ্ড:" : language === "hi" ? "कुल शोध्य पिंड:" : "Total Shodhya Pinda:"}{" "}
                      {data.total_shodhya_pinda}
                    </span>
                  ) : null}
                </summary>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-2xs text-center border-collapse">
                    <thead>
                      <tr className="bg-amber-100/60 text-[#3B2314]">
                        <th className="py-1.5 px-2 text-left">{t.colPlanet}</th>
                        {signNames.map((sn, i) => (
                          <th key={i} className="py-1.5 px-1.5">{sn.slice(0, 3)}</th>
                        ))}
                        <th className="py-1.5 px-2">∑</th>
                        <th className="py-1.5 px-2">{language === "bn" ? "পিণ্ড" : language === "hi" ? "पिंड" : "Pinda"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-100">
                      {data.bav_table.map((row) => (
                        <tr key={row.planet}>
                          <td className="py-1.5 px-2 text-left font-semibold text-[#2D1A10]"><PlanetText>{row.planet_local}</PlanetText></td>
                          {row.bindus.map((b, i) => (
                            <td key={i} className={`py-1.5 px-1.5 font-mono ${b >= 5 ? "font-bold text-emerald-700" : b <= 2 ? "text-rose-700" : "text-[#3B2314]"}`}>
                              {b}
                            </td>
                          ))}
                          <td className="py-1.5 px-2 font-mono font-bold">{row.total_bindus}</td>
                          <td className="py-1.5 px-2 font-mono">{row.shodhya_pinda}</td>
                        </tr>
                      ))}
                      {data.sarvashtakavarga.length === 12 && (
                        <tr className="bg-emerald-50/70 font-bold text-[#2D1A10]">
                          <td className="py-1.5 px-2 text-left">
                            {language === "bn" ? "সর্বাষ্টকবর্গ (মোট)" : language === "hi" ? "सर्वाष्टकवर्ग (कुल)" : "Sarvashtakavarga (SAV)"}
                          </td>
                          {data.sarvashtakavarga.map((b, i) => (
                            <td key={`savr-${i}`} className="py-1.5 px-1.5 font-mono">{b}</td>
                          ))}
                          <td className="py-1.5 px-2 font-mono">{data.sarvashtakavarga.reduce((a, b) => a + b, 0)}</td>
                          <td className="py-1.5 px-2 font-mono">{data.total_shodhya_pinda || "-"}</td>
                        </tr>
                      )}
                      {data.sav_trikona && data.sav_trikona.length === 12 && (
                        <tr className="bg-amber-50/70 font-semibold">
                          <td className="py-1.5 px-2 text-left">{language === "bn" ? "ত্রিকোণ শোধন" : language === "hi" ? "त्रिकोण शोधन" : "Trikona Shodhana"}</td>
                          {data.sav_trikona.map((v, i) => (
                            <td key={i} className="py-1.5 px-1.5 font-mono">{v}</td>
                          ))}
                          <td colSpan={2} />
                        </tr>
                      )}
                      {data.sav_ekadhipatya && data.sav_ekadhipatya.length === 12 && (
                        <tr className="bg-amber-50/70 font-semibold">
                          <td className="py-1.5 px-2 text-left">{language === "bn" ? "একাধিপত্য শোধন" : language === "hi" ? "एकाधिपत्य शोधन" : "Ekadhipatya Shodhana"}</td>
                          {data.sav_ekadhipatya.map((v, i) => (
                            <td key={i} className="py-1.5 px-1.5 font-mono">{v}</td>
                          ))}
                          <td colSpan={2} />
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </details>
            )}

            {/* 8-Slot Prastara Kakshya Schedule */}
            {data.kakshya_schedule && data.kakshya_schedule.length > 0 && (
              <div className="pt-4 border-t border-amber-200/70 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-900/90">
                  {language === "bn"
                    ? "অষ্টকবর্গ কক্ষ্যা সময়সূচি (প্রতি গ্রহের ৮×৩.৭৫° স্লট ও বিন্দু)"
                    : language === "hi"
                      ? "अष्टकवर्ग कक्ष्या अनुसूची (8×3.75° स्लॉट व बिंदु)"
                      : "Prastara Kakshya 8-Slot Schedule (3.75° Precision Sub-Windows)"}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {data.kakshya_schedule.map((ks) => (
                    <div key={`ks-${ks.planet}`} className="rounded-xl border border-amber-200/70 bg-amber-50/20 p-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#2D1A10]">
                          <PlanetText>{ks.planet_local}</PlanetText> · {ks.sign_local} ({ks.degree_in_sign.toFixed(1)}°)
                        </span>
                        <span className="text-2xs font-semibold text-amber-900">
                          <PlanetText>{ks.current_kakshya_lord}</PlanetText>{" "}
                          {ks.current_has_bindu
                            ? language === "bn" ? "✓ বিন্দু" : language === "hi" ? "✓ बिंदु" : "✓ Bindu"
                            : ks.current_has_bindu === false
                              ? language === "bn" ? "· ০ বিন্দু" : language === "hi" ? "· 0 बिंदु" : "· 0 Bindu"
                              : ""}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
                        {ks.slots.map((sl) => (
                          <div
                            key={`${ks.planet}-sl-${sl.kakshya_idx}`}
                            className={`rounded-lg px-0.5 py-1 text-center border text-3xs ${
                              sl.is_current
                                ? "border-amber-600 bg-amber-100 font-bold text-[#2D1A10]"
                                : sl.has_bindu
                                  ? "border-emerald-200 bg-emerald-50/60 text-emerald-900"
                                  : "border-amber-100 bg-white/70 text-[#6E5345]"
                            }`}
                          >
                            <div className="truncate"><PlanetText stacked>{sl.lord_local}</PlanetText></div>
                            <div className="font-mono text-4xs">{sl.has_bindu ? "✓" : "·"}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Sign Ingresses (with Murti Nirnaya) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-serif font-bold text-lg text-[#2D1A10]">
                {t.ingressTitle}
              </h4>
              {data.ingresses.length > 12 && (
                <button
                  type="button"
                  onClick={() => setShowAllIngresses((v) => !v)}
                  className="text-xs font-semibold text-amber-800 hover:underline"
                >
                  {showAllIngresses
                    ? (language === "bn" ? "সংক্ষিপ্ত দেখুন" : language === "hi" ? "कम देखें" : "Show fewer")
                    : `${language === "bn" ? "সব দেখুন" : language === "hi" ? "सभी देखें" : "Show all"} (${data.ingresses.length})`}
                </button>
              )}
            </div>
            {data.ingresses.length === 0 ? (
              <p className="text-xs text-[#6E5345]">{t.noIngresses}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(showAllIngresses ? data.ingresses : data.ingresses.slice(0, 12)).map((ing, idx) => (
                  <div
                    key={`${ing.planet}-${ing.at}-${idx}`}
                    className="rounded-xl border border-amber-200/70 bg-amber-50/30 p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#2D1A10]">
                        <PlanetText>{pickLang(ing.planet, ing.planet_bn, ing.planet_hi)}</PlanetText> →{" "}
                        {pickLang(ing.to_sign_name, ing.to_sign_bn, ing.to_sign_hi)}
                        {ing.is_retrograde ? " (R)" : ""}
                      </div>
                      <div className="mt-0.5 text-2xs text-[#6E5345] font-mono">
                        {ing.local_date} · H{ing.house_from_lagna} / H{ing.house_from_moon}
                      </div>
                      {(ing.murti || ing.murti_bn || ing.murti_hi) && (
                        <div className="mt-0.5 text-3xs font-semibold text-amber-900">
                          {pickLang(ing.murti || "", ing.murti_bn || "", ing.murti_hi || "")}
                        </div>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-3xs font-bold shrink-0 ${
                        ing.favourable
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {ing.favourable ? t.favourable : t.unfavourable}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Retrograde / Direct Stations (12 Months) */}
          {data.retrograde_stations && data.retrograde_stations.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-serif font-bold text-lg text-[#2D1A10]">
                {language === "bn"
                  ? "আগামী ১ বছরের বক্রী ও মার্গী (Vakri / Margi) তারিখ"
                  : language === "hi"
                    ? "आगामी 1 वर्ष की वक्री व मार्गी (Vakri / Margi) तिथियाँ"
                    : "Upcoming Retrograde (Vakri) & Direct (Margi) Stations"}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.retrograde_stations.slice(0, 12).map((st, idx) => (
                  <div
                    key={`${st.planet}-${st.at}-${idx}`}
                    className={`rounded-xl border p-3 flex items-center justify-between gap-2 text-xs ${
                      st.motion === "retrograde"
                        ? "border-rose-200 bg-rose-50/40"
                        : "border-emerald-200 bg-emerald-50/40"
                    }`}
                  >
                    <div>
                      <div className="font-bold text-[#2D1A10]">
                        <PlanetText>{pickLang(st.planet, st.planet_bn, st.planet_hi)}</PlanetText> · {st.motion_label}
                      </div>
                      <div className="text-2xs font-mono text-[#6E5345] mt-0.5">
                        {st.local_date} · {pickLang(st.sign_name, st.sign_bn, st.sign_hi)} {st.degree_in_sign.toFixed(1)}°
                        {st.house_from_lagna ? ` (H${st.house_from_lagna}/H${st.house_from_moon})` : ""}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Nakshatra Ingresses (60 Days) */}
          {data.nakshatra_ingresses && data.nakshatra_ingresses.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-serif font-bold text-lg text-[#2D1A10]">
                {language === "bn"
                  ? "আগামী ৬০ দিনের নক্ষত্র গোচর ও তারাবল"
                  : language === "hi"
                    ? "आगामी 60 दिनों के नक्षत्र गोचर व ताराबल"
                    : "Upcoming Nakshatra Transits (Next 60 Days)"}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {data.nakshatra_ingresses.slice(0, 15).map((ni, idx) => (
                  <div
                    key={`nak-ing-${ni.planet}-${ni.at}-${idx}`}
                    className="rounded-xl border border-amber-200/70 bg-white p-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#2D1A10]">
                        <PlanetText>{pickLang(ni.planet, ni.planet_bn, ni.planet_hi)}</PlanetText> →{" "}
                        {pickLang(ni.nakshatra, ni.nakshatra_bn, ni.nakshatra_hi)} (P{ni.pada})
                      </div>
                      <div className="text-2xs font-mono text-[#6E5345] mt-0.5">
                        {ni.local_date} {ni.local_time} · {ni.sign_local}
                      </div>
                    </div>
                    {ni.tara_name && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-3xs font-semibold border whitespace-nowrap ${
                          ni.tara_auspicious
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-amber-200 bg-amber-50 text-amber-900"
                        }`}
                      >
                        {ni.tara_name}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BNN Strategic Insights (Property Direction, Foreign Visa, Marriage Shield, Progeny) */}
          {data.bnn_insights && data.bnn_insights.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-serif font-bold text-lg text-[#2D1A10]">
                {language === "bn"
                  ? "বিশেষ BNN গোচর নির্দেশ (সম্পত্তি, বিদেশ, দাম্পত্য ও সন্তান)"
                  : language === "hi"
                    ? "विशेष BNN गोचर मार्गदर्शन (संपत्ति, विदेश, दांपत्य व संतान)"
                    : "BNN Strategic Insights (Direction, Visa, Marriage & Progeny)"}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.bnn_insights.map((bi, idx) => (
                  <div key={`bnn-ins-${bi.domain}-${idx}`} className="rounded-2xl border border-amber-200/80 bg-amber-50/25 p-4 space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-[#2D1A10]">{bi.title}</span>
                      <span className="rounded-full bg-white border border-amber-200 px-2.5 py-0.5 text-3xs font-bold text-amber-900">
                        {bi.highlight}
                      </span>
                    </div>
                    <p className="text-[#4A3222] leading-relaxed">{bi.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {((data.event_triggers && data.event_triggers.length > 0) ||
            (data.lagna_overlays && data.lagna_overlays.length > 0)) && (
            <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/50 to-orange-50/30 p-5 space-y-4">
              <h4 className="font-serif font-bold text-lg text-[#2D1A10] flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-700" />
                {language === "bn"
                  ? "ভৃগু নন্দী নাড়ী গোচর যোগ ও জীবনের ঘটনা"
                  : language === "hi"
                    ? "भृगु नंदी नाड़ी गोचर संबंध एवं जीवन की घटनाएँ"
                    : "Bhrigu Nandi Nadi Transit Links & Life Events"}
              </h4>

              {data.event_triggers && data.event_triggers.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.event_triggers.map((ev, idx) => (
                    <div
                      key={`ev-${idx}`}
                      className="rounded-xl border border-emerald-200 bg-white/90 p-3.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-emerald-800">{ev.event}</span>
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-3xs font-mono text-emerald-700">
                          <PlanetText>{ev.trigger}</PlanetText>
                        </span>
                      </div>
                      <p className="text-xs text-[#574133] leading-relaxed">{ev.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {data.lagna_overlays && data.lagna_overlays.length > 0 && (
                <BnnOverlayList overlays={data.lagna_overlays} language={language} />
              )}
            </div>
          )}

          {/* Transit Medical Watches & Siddh Sutra / Lal Kitab Remedies */}
          {((data.medical_watches && data.medical_watches.length > 0) ||
            (data.remedies && data.remedies.length > 0)) && (
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/25 p-5 space-y-4">
              <h4 className="font-serif font-bold text-lg text-[#2D1A10] flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-amber-700" />
                {language === "bn"
                  ? "গোচর স্বাস্থ্য সতর্কতা, লাল কিতাব উপায় ও অ্যাস্ট্রো-বাস্তু"
                  : language === "hi"
                    ? "गोचर स्वास्थ्य सावधानी, लाल किताब उपाय व एस्ट्रो-वास्तु"
                    : "Transit Medical Watches, Lal Kitab Upays & Astro-Vastu"}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(data.medical_watches || []).map((mw, idx) => (
                  <div key={`mw-${idx}`} className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-rose-900">{mw.title}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-3xs font-mono text-rose-700 border border-rose-200"><PlanetText>{mw.trigger}</PlanetText></span>
                    </div>
                    <p className="text-[#4A3222] leading-relaxed">{mw.guidance}</p>
                  </div>
                ))}
                {(data.remedies || []).map((rm, idx) => (
                  <div key={`rm-${idx}`} className="rounded-xl border border-amber-200 bg-white/90 p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#2D1A10]">{rm.title}</span>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-3xs font-mono text-amber-900 border border-amber-200"><PlanetText>{rm.trigger}</PlanetText></span>
                    </div>
                    <p className="text-[#4A3222] leading-relaxed">{rm.remedy}</p>
                    {rm.vastu_tip && (
                      <p className="text-2xs font-medium text-emerald-800 bg-emerald-50/70 rounded-lg px-2.5 py-1.5 border border-emerald-100">
                        {rm.vastu_tip}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5-Year BNN & Parashari Double-Transit Year-by-Year Event Timeline */}
          {(locked || data.is_locked || data.is_preview) && onUnlock ? (
            <LockedHeadingSection
              icon={<Calendar className="h-5 w-5 text-amber-700 shrink-0" />}
              title={
                language === "bn"
                  ? "আগামী ৫ বছরের BNN ও ডাবল-ট্রানজিট জীবন-ঘটনা টাইমলাইন"
                  : language === "hi"
                    ? "आगामी 5 वर्षों की BNN एवं डबल-ट्रांजिट जीवन-घटना टाइमलाइन"
                    : "5-Year BNN & Double-Transit Life-Event Timeline"
              }
              subtitle={
                language === "bn"
                  ? "বৃহস্পতি ও শনির ডাবল-ট্রানজিট এবং ভৃগু নন্দী নাড়ী (BNN) অনুযায়ী বিবাহ, চাকরি, সম্পত্তি ও স্বাস্থ্যের সময়সীমা"
                  : language === "hi"
                    ? "गुरु-शनि डबल-ट्रांजिट व भृगु नंदी नाड़ी (BNN) आधारित विवाह, करियर, संपत्ति एवं स्वास्थ्य समय-सीमा"
                    : "Year-by-year Double-Transit (Jupiter + Saturn) & BNN event activation windows across 5 years"
              }
              variant="timeline"
              ctaMode="primary"
              unlockCoins={unlockCoins}
              walletBalance={walletBalance}
              language={language}
              unlocking={unlocking}
              onUnlock={onUnlock}
            />
          ) : (
            ((data.bnn_event_windows && data.bnn_event_windows.length > 0) ||
              (data.bnn_yearly_timeline && data.bnn_yearly_timeline.length > 0)) && (
              <BnnFiveYearTimeline
                windows={data.bnn_event_windows ?? []}
                yearly={data.bnn_yearly_timeline ?? []}
                language={language}
              />
            )
          )}
        </div>
      )}
    </div>
  );
}

const BNN_CATEGORY_LABELS: Record<"en" | "bn" | "hi", Record<string, string>> = {
  en: {
    all: "All Events",
    marriage: "Marriage",
    career: "Job & Promotion",
    property: "Home & Vehicle",
    childbirth: "Childbirth",
    wealth: "Wealth",
    health: "Health & Surgery",
    foreign: "Foreign & Visa",
    legal: "Legal Relief",
  },
  bn: {
    all: "সব ঘটনা",
    marriage: "বিবাহ",
    career: "চাকরি ও পদোন্নতি",
    property: "বাড়ি ও বাহন",
    childbirth: "সন্তান",
    wealth: "ধনলাভ",
    health: "স্বাস্থ্য সতর্কতা",
    foreign: "বিদেশ ও ভিসা",
    legal: "আইনি সুরক্ষা",
  },
  hi: {
    all: "सभी योग",
    marriage: "विवाह",
    career: "नौकरी व पदोन्नति",
    property: "घर व वाहन",
    childbirth: "संतान",
    wealth: "धन लाभ",
    health: "स्वास्थ्य सावधानी",
    foreign: "विदेश व वीज़ा",
    legal: "कानूनी राहत",
  },
};

function BnnFiveYearTimeline({
  windows,
  yearly,
  language,
}: {
  windows: GocharBnnEventWindow[];
  yearly: GocharYearlyTimelineItem[];
  language: "en" | "bn" | "hi";
}) {
  const [catFilter, setCatFilter] = React.useState<string>("all");
  const [showAll, setShowAll] = React.useState(false);
  const catNames = BNN_CATEGORY_LABELS[language];

  const availableCats = React.useMemo(() => {
    const present = Array.from(new Set(windows.map((w) => w.category)));
    return ["all", ...present];
  }, [windows]);

  const filteredWindows = React.useMemo(
    () => (catFilter === "all" ? windows : windows.filter((w) => w.category === catFilter)),
    [windows, catFilter],
  );

  return (
    <div className="rounded-2xl border border-amber-200/80 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-serif font-bold text-lg text-[#2D1A10] flex items-center gap-2">
            <Calendar className="h-5 w-5 text-amber-700" />
            {language === "bn"
              ? "আগামী ৫ বছরের BNN ও ডাবল-ট্রানজিট জীবন-ঘটনা টাইমলাইন"
              : language === "hi"
                ? "आगामी 5 वर्षों की BNN एवं डबल-ट्रांजिट जीवन-घटना टाइमलाइन"
                : "5-Year BNN & Double-Transit Life-Event Timeline"}
          </h4>
          <p className="text-xs text-[#6E5340] mt-0.5">
            {language === "bn"
              ? "বৃহস্পতি ও শনির ডাবল-ট্রানজিট এবং ভৃগু নন্দী নাড়ী (BNN) অনুযায়ী বিবাহ, চাকরি, সম্পত্তি ও স্বাস্থ্যের সময়সীমা"
              : language === "hi"
                ? "गुरु-शनि डबल-ट्रांजिट व भृगु नंदी नाड़ी (BNN) आधारित विवाह, करियर, संपत्ति एवं स्वास्थ्य समय-सीमा"
                : "Year-by-year Double-Transit (Jupiter + Saturn) & BNN event activation windows across 5 years"}
          </p>
        </div>
      </div>

      {yearly.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {yearly.map((yr) => (
            <div
              key={yr.year}
              className="rounded-xl border border-amber-200/70 bg-amber-50/35 p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#2D1A10]">{yr.year}</span>
                {yr.dasha_running && (
                  <span className="rounded-full bg-white border border-amber-200 px-2 py-0.5 text-3xs font-semibold text-amber-900">
                    {yr.dasha_running}
                  </span>
                )}
              </div>
              {yr.double_transit_houses.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {yr.double_transit_houses.slice(0, 3).map((dt, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-3xs font-semibold text-emerald-800"
                    >
                      {dt}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs text-[#4A3222] leading-relaxed">{yr.year_summary}</p>
            </div>
          ))}
        </div>
      )}

      {windows.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {availableCats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  catFilter === c
                    ? "bg-[#2D1A10] text-white border-[#2D1A10]"
                    : "bg-amber-50/70 text-[#4A3222] border-amber-200 hover:bg-amber-100/70"
                }`}
              >
                {catNames[c] ?? c}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(showAll ? filteredWindows : filteredWindows.slice(0, 10)).map((w, idx) => (
              <div
                key={`${w.category}-${w.start_date}-${idx}`}
                className={`rounded-xl border p-3.5 space-y-1.5 ${
                  w.category === "health"
                    ? "border-rose-200 bg-rose-50/35"
                    : w.double_transit
                      ? "border-emerald-200 bg-emerald-50/30"
                      : "border-amber-200/80 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#2D1A10]">{w.title}</span>
                  <span className="rounded-full bg-white border border-amber-200 px-2 py-0.5 text-3xs font-mono text-[#574133]">
                    {w.start_date} → {w.end_date}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-3xs">
                  <span
                    className={`rounded-md border px-2 py-0.5 font-semibold ${WINDOW_STRENGTH[w.strength]?.style ?? "border-stone-200 bg-stone-50 text-stone-700"}`}
                  >
                    {WINDOW_STRENGTH[w.strength]?.[language] ?? w.strength}
                  </span>
                  <span className="rounded-md bg-amber-100/80 px-2 py-0.5 font-semibold text-amber-950">
                    <PlanetText>{w.trigger}</PlanetText>
                  </span>
                  {w.dasha_context && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {w.dasha_context}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4A3222] leading-relaxed">{w.description}</p>
              </div>
            ))}
          </div>
          {filteredWindows.length > 10 && (
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll((v) => !v)}
              className="min-h-11 w-full rounded-xl border border-amber-200 bg-amber-50/70 px-4 text-xs font-semibold text-[#4A3222] transition-colors hover:bg-amber-100/70"
            >
              {showAll
                ? language === "bn" ? "কম দেখান" : language === "hi" ? "कम दिखाएं" : "Show less"
                : language === "bn"
                  ? `সব ${filteredWindows.length.toLocaleString("bn-BD")}টি সময় দেখুন`
                  : language === "hi"
                    ? `सभी ${filteredWindows.length} समय देखें`
                    : `Show all ${filteredWindows.length} periods`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const OVERLAY_PLANET_NAMES: Record<string, { bn: string; hi: string }> = {
  Sun: { bn: "সূর্য", hi: "सूर्य" },
  Moon: { bn: "চন্দ্র", hi: "चंद्र" },
  Mars: { bn: "মঙ্গল", hi: "मंगल" },
  Mercury: { bn: "বুধ", hi: "बुध" },
  Jupiter: { bn: "বৃহস্পতি", hi: "गुरु" },
  Venus: { bn: "শুক্র", hi: "शुक्र" },
  Saturn: { bn: "শনি", hi: "शनि" },
  Rahu: { bn: "রাহু", hi: "राहु" },
  Ketu: { bn: "কেতু", hi: "केतु" },
  Lagna: { bn: "লগ্ন", hi: "लग्न" },
};

const WINDOW_STRENGTH: Record<string, { en: string; bn: string; hi: string; style: string }> = {
  peak: { en: "Very strong", bn: "অতি প্রবল", hi: "अति प्रबल", style: "border-emerald-300 bg-emerald-50 text-emerald-800" },
  strong: { en: "Strong", bn: "প্রবল", hi: "प्रबल", style: "border-amber-300 bg-amber-50 text-amber-900" },
  moderate: { en: "Moderate", bn: "মাঝারি", hi: "मध्यम", style: "border-sky-200 bg-sky-50 text-sky-800" },
};

const STRENGTH_STYLE: Record<string, string> = {
  strong: "bg-amber-100 text-amber-900 border-amber-300",
  moderate: "bg-sky-50 text-sky-800 border-sky-200",
  mild: "bg-stone-100 text-stone-600 border-stone-200",
};

function overlayPlanetName(name: string, language: string): string {
  const local = OVERLAY_PLANET_NAMES[name];
  if (!local) return name;
  return language === "bn" ? local.bn : language === "hi" ? local.hi : name;
}

function BnnOverlayCard({ ov, language }: { ov: GocharLagnaOverlayItem; language: string }) {
  const natalWord = language === "bn" ? "জন্মকালীন" : language === "hi" ? "जन्मकालीन" : "Natal";
  return (
    <div className="rounded-xl border border-amber-200/70 bg-white/90 p-3 text-xs space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5 font-bold text-[#2D1A10]">
        <span>
          <PlanetText>{overlayPlanetName(ov.transit_planet, language)}</PlanetText> → {natalWord}{" "}
          <PlanetText>{overlayPlanetName(ov.natal_planet, language)}</PlanetText>
        </span>
        <span className="font-mono text-3xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
          {ov.relation_label || ov.relation}
        </span>
        {ov.strength && (
          <span
            className={`text-3xs font-semibold border px-1.5 py-0.5 rounded ${STRENGTH_STYLE[ov.strength] ?? STRENGTH_STYLE.mild}`}
          >
            {ov.strength_label || ov.strength}
          </span>
        )}
      </div>
      <p className="text-[#574133] leading-relaxed">{ov.effect}</p>
    </div>
  );
}

function BnnOverlayList({
  overlays,
  language,
}: {
  overlays: GocharLagnaOverlayItem[];
  language: string;
}) {
  // Strong links (same sign, trine, 1/7) up front; the 2/12 and 3/11 links folded away.
  const strong = overlays.filter((ov) => !ov.strength || ov.strength === "strong");
  const weaker = overlays.filter((ov) => ov.strength && ov.strength !== "strong");
  const moreLabel =
    language === "bn"
      ? `আরও ${weaker.length}টি মৃদু যোগ (২/১২, ৩/১১)`
      : language === "hi"
        ? `${weaker.length} और हल्के संबंध (2/12, 3/11)`
        : `${weaker.length} more, weaker links (2/12, 3/11)`;
  return (
    <div className="space-y-2.5">
      {strong.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {strong.map((ov, idx) => (
            <BnnOverlayCard key={`ov-s-${ov.transit_planet}-${ov.natal_planet}-${idx}`} ov={ov} language={language} />
          ))}
        </div>
      )}
      {weaker.length > 0 && (
        <details className="group rounded-xl border border-amber-200/60 bg-white/60 p-2.5">
          <summary className="cursor-pointer select-none text-xs font-semibold text-amber-900">
            {moreLabel}
          </summary>
          <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {weaker.map((ov, idx) => (
              <BnnOverlayCard key={`ov-w-${ov.transit_planet}-${ov.natal_planet}-${idx}`} ov={ov} language={language} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
