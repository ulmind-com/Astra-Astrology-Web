"use client";

import * as React from "react";
import {
  Activity,
  AlertTriangle,
  Calendar,
  Compass,
  Flame,
  HeartPulse,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import type { AstrologyLanguage, DashaExtensionsData } from "@/types";
import { toLocalizedDigits } from "@/lib/kundli-translations";

interface Props {
  extensions: DashaExtensionsData;
  language: AstrologyLanguage;
}

const LABELS = {
  en: {
    title: "Multi-System Canon & KP DBA Event Matrix",
    subtitle:
      "KP House Significators (DBA), Jaimini Chara, Kalachakra, Ashtottari 28-Star, Mudda Annual, 1952 Lal Kitab 35-Year Cycle, Vedic Numerology & BNN Medical Analysis",
    evalDate: "Evaluated For",
    guruRound: "BNN Guru Gochar Round",
    kpDbaTitle: "KP DBA (Dasha-Bhukti-Antara) Active Houses & Event Timing",
    jointHouses: "Active Signified Houses",
    strongHouses: "Strongest (Level A & B) Houses",
    retroFlag: "Retrograde",
    starRetro: "Retro Star",
    untenanted: "Untenanted (Full Result)",
    matched: "Supporting",
    caution: "Denial / Delay",
    charaTitle: "Jaimini Chara Dasha (Sign-Based)",
    direction: "Direction",
    activeMd: "Active Mahadasha",
    activeAd: "Active Antardasha",
    kalachakraTitle: "BPHS Kalachakra Dasha",
    deha: "Deha (Body)",
    jeeva: "Jeeva (Soul)",
    balance: "At-Birth Balance",
    ashtottariTitle: "Ashtottari Dasha (108-Year · 28 Stars incl. Abhijit)",
    muddaTitle: "Tajika Mudda Dasha (Current Solar Year)",
    varshaYear: "Varsha Year",
    lkTitle: "1952 Lal Kitab 35-Year Cycle (Chakkra)",
    roundLabel: "Round",
    ageSpan: "Age Span",
    numTitle: "Vedic Numerology 4-Tier Dasha (45-Year Cycle)",
    mulank: "Mulank",
    bhagyank: "Bhagyank",
    pdLabel: "Pratyantar",
    bnnMedTitle: "BNN Retrograde Karma, Medical Organ Map & Siddh Sutras",
    noRetroKarma: "Active Mahadasha and Antardasha lords carry no natal retrograde karmic backlog.",
    medicalAlerts: "Medical Astrology Indicators",
    vastuTips: "Astro-Vastu Correlates",
    sutrasHead: "Relevant Siddh Sutras",
    currentTag: "ACTIVE",
  },
  bn: {
    title: "বহু-শাস্ত্রীয় দশা ও কেপি DBA ইভেন্ট ম্যাট্রিক্স",
    subtitle:
      "KP দশা-ভুক্তি-অন্তরা ভাব সক্রিয়তা, জৈমিনি চর দশা, কালচক্র, অষ্টোত্তরী (২৮ নক্ষত্র), তাজিক মুদ্দা, ১৯৫২ লাল কিতাব ৩৫-বর্ষ চক্র, বৈদিক নিউমারোলজি ও BNN চিকিৎসা বিশ্লেষণ",
    evalDate: "মূল্যায়িত তারিখ",
    guruRound: "BNN গুরু গোচর রাউন্ড",
    kpDbaTitle: "KP DBA (দশা-ভুক্তি-অন্তরা) সক্রিয় ভাব ও জীবনের ঘটনা বিশ্লেষণ",
    jointHouses: "সম্মিলিত সক্রিয় ভাব",
    strongHouses: "শক্তিশালী (লেভেল A ও B) ভাব",
    retroFlag: "বক্রী",
    starRetro: "বক্রী নক্ষত্র",
    untenanted: "আনটেন্যান্টেড (পূর্ণ ফলদায়ী)",
    matched: "সহায়ক ভাব",
    caution: "প্রতিবন্ধক ভাব",
    charaTitle: "জৈমিনি চর দশা (রাশি-ভিত্তিক)",
    direction: "গতি",
    activeMd: "চলমান মহাদশা",
    activeAd: "চলমান অন্তর্দশা",
    kalachakraTitle: "পরাশরী কালচক্র দশা",
    deha: "দেহ রাশি",
    jeeva: "জীব রাশি",
    balance: "জন্মকালীন ভোগ্য",
    ashtottariTitle: "অষ্টোত্তরী দশা (১০৮ বছর · অভিজিৎ-সহ ২৮ নক্ষত্র)",
    muddaTitle: "তাজিক মুদ্দা দশা (চলতি বর্ষফল)",
    varshaYear: "বর্ষ সংখ্যা",
    lkTitle: "১৯৫২ লাল কিতাব ৩৫-বর্ষ চক্র",
    roundLabel: "আবর্তন",
    ageSpan: "বয়স সীমা",
    numTitle: "বৈদিক নিউমারোলজি ৪-স্তরীয় দশা (৪৫-বছর চক্র)",
    mulank: "মূলাঙ্ক",
    bhagyank: "ভাগ্যাঙ্ক",
    pdLabel: "প্রত্যন্তর",
    bnnMedTitle: "BNN বক্রী পূর্বকর্ম, মেডিকেল যোগ ও সিদ্ধ সূত্র",
    noRetroKarma: "চলমান মহাদশা ও অন্তর্দশা অধিপতিতে কোনো জন্মকালীন বক্রী কর্মফলের চাপ নেই।",
    medicalAlerts: "মেডিকেল অ্যাস্ট্রোলজি সংকেত",
    vastuTips: "অ্যাস্ট্রো-বাস্তু পরামর্শ",
    sutrasHead: "প্রাসঙ্গিক সিদ্ধ জ্যোতিষ সূত্র",
    currentTag: "চলমান",
  },
  hi: {
    title: "बहु-शास्त्रीय दशा एवं KP DBA घटना मैट्रिक्स",
    subtitle:
      "KP दशा-भुक्ति-अंतरा भाव सक्रियता, जैमिनी चर दशा, कालचक्र, अष्टोत्तरी (28 नक्षत्र), ताजिक मुद्दा, 1952 लाल किताब 35-वर्षीय चक्र, वैदिक अंकशास्त्र एवं BNN चिकित्सा विश्लेषण",
    evalDate: "मूल्यांकित तिथि",
    guruRound: "BNN गुरु गोचर चक्र",
    kpDbaTitle: "KP DBA (दशा-भुक्ति-अंतरा) सक्रिय भाव एवं जीवन घटना फल",
    jointHouses: "संयुक्त सक्रिय भाव",
    strongHouses: "प्रबल (लेवल A व B) भाव",
    retroFlag: "वक्री",
    starRetro: "वक्री नक्षत्र",
    untenanted: "अनटेनेंटेड (पूर्ण फलदायी)",
    matched: "सहायक भाव",
    caution: "अवरोधक भाव",
    charaTitle: "जैमिनी चर दशा (राशि आधारित)",
    direction: "क्रम",
    activeMd: "सक्रिय महादशा",
    activeAd: "सक्रिय अंतर्दशा",
    kalachakraTitle: "पाराशरी कालचक्र दशा",
    deha: "देह राशि",
    jeeva: "जीव राशि",
    balance: "जन्मकालीन शेष",
    ashtottariTitle: "अष्टोत्तरी दशा (108 वर्ष · अभिजित सहित 28 नक्षत्र)",
    muddaTitle: "ताजिक मुद्दा दशा (वर्तमान वर्षफल)",
    varshaYear: "वर्ष संख्या",
    lkTitle: "1952 लाल किताब 35-वर्षीय चक्र",
    roundLabel: "चक्र",
    ageSpan: "आयु सीमा",
    numTitle: "वैदिक अंकशास्त्र 4-स्तरीय दशा (45-वर्षीय चक्र)",
    mulank: "मूलांक",
    bhagyank: "भाग्यांक",
    pdLabel: "प्रत्यंतर",
    bnnMedTitle: "BNN वक्री कर्म, चिकित्सा योग एवं सिद्ध सूत्र",
    noRetroKarma: "वर्तमान महादशा एवं अंतर्दशा स्वामी में कोई जन्मकालीन वक्री कर्म-बंध नहीं है।",
    medicalAlerts: "चिकित्सा ज्योतिष संकेत",
    vastuTips: "एस्ट्रो-वास्तु मार्गदर्शन",
    sutrasHead: "संबंधित सिद्ध ज्योतिष सूत्र",
    currentTag: "सक्रिय",
  },
} as const;

export function DashaMultiCanonTab({ extensions, language }: Props) {
  const L = LABELS[language] || LABELS.en;
  const kp = extensions.kp_dba_activation;
  const chara = extensions.chara_dasha;
  const kc = extensions.kalachakra_dasha;
  const ash = extensions.ashtottari_dasha;
  const mudda = extensions.mudda_dasha;
  const lk = extensions.lal_kitab_cycle_35;
  const num = extensions.numerology_dasha;
  const bnn = extensions.bnn_and_medical;

  return (
    <div className="space-y-6">
      {/* Header Summary Banner */}
      <div className="rounded-2xl border-2 border-amber-300 bg-white p-5 sm:p-6 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="size-5 text-amber-600" />
              <span>{L.title}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{L.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {extensions.evaluated_date && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-900">
                <Calendar className="size-3.5 text-amber-600" />
                {L.evalDate}: {toLocalizedDigits(extensions.evaluated_date, language)}
              </span>
            )}
            {bnn?.guru_round != null && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs font-bold text-indigo-900">
                <Compass className="size-3.5 text-indigo-600" />
                {L.guruRound}: {toLocalizedDigits(bnn.guru_round, language)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 1. KP DBA Activation Matrix */}
      {kp && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <h4 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Activity className="size-5 text-amber-600" />
            <span>{L.kpDbaTitle}</span>
          </h4>

          {/* Roles MD / AD / PD */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(kp.roles || []).map((r, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-amber-900 uppercase tracking-wider text-[11px]">
                    {r.level}
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm">{r.planet}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {r.houses.map((h) => (
                    <span
                      key={h}
                      className={`px-2 py-0.5 rounded font-bold text-[11px] border ${
                        r.strong_houses.includes(h)
                          ? "bg-amber-500 text-white border-amber-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      H{toLocalizedDigits(h, language)}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {r.is_untenanted && (
                    <span className="rounded bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-[10px] font-bold">
                      {L.untenanted}
                    </span>
                  )}
                  {r.is_retrograde && (
                    <span className="rounded bg-rose-100 text-rose-800 px-1.5 py-0.5 text-[10px] font-bold">
                      {L.retroFlag}
                    </span>
                  )}
                  {r.star_lord_retrograde && (
                    <span className="rounded bg-orange-100 text-orange-800 px-1.5 py-0.5 text-[10px] font-bold">
                      {L.starRetro}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Joint & Strong Houses Summary */}
          <div className="flex flex-wrap items-center gap-3 text-xs p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="font-bold text-slate-700">{L.jointHouses}:</span>
            <span className="font-mono font-bold text-slate-900">
              {(kp.joint_houses || []).map((h) => toLocalizedDigits(h, language)).join(", ") || "—"}
            </span>
            <span className="text-slate-300">|</span>
            <span className="font-bold text-amber-800">{L.strongHouses}:</span>
            <span className="font-mono font-bold text-amber-900">
              {(kp.strong_houses || []).map((h) => toLocalizedDigits(h, language)).join(", ") || "—"}
            </span>
          </div>

          {kp.retrograde_note && (
            <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs font-medium text-indigo-950">
              {kp.retrograde_note}
            </div>
          )}

          {/* Life Events Activation Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(kp.events || []).map((ev, idx) => {
              const badgeCls =
                ev.tone === "positive"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                  : ev.tone === "caution"
                  ? "bg-rose-100 text-rose-800 border-rose-300"
                  : "bg-amber-100 text-amber-900 border-amber-300";
              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-slate-900">{ev.domain}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold border shrink-0 ${badgeCls}`}>
                      {ev.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div>
                      <span className="font-semibold text-emerald-700">{L.matched}: </span>
                      {ev.matched_houses.length
                        ? ev.matched_houses.map((h) => toLocalizedDigits(h, language)).join(", ")
                        : "—"}
                    </div>
                    {ev.caution_houses.length > 0 && (
                      <div>
                        <span className="font-semibold text-rose-700">{L.caution}: </span>
                        {ev.caution_houses.map((h) => toLocalizedDigits(h, language)).join(", ")}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Classical Alternative Dashas Grid (Chara, Kalachakra, Ashtottari, Mudda) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Jaimini Chara Dasha */}
        {chara && (chara.periods?.length || 0) > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Compass className="size-4 text-amber-600" />
              <span>{L.charaTitle}</span>
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs p-3 rounded-xl bg-amber-50/50 border border-amber-200">
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-slate-900">{chara.current_sign}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeAd}</span>
                <p className="font-bold text-amber-800">{chara.current_antar_sign}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.direction}</span>
                <p className="font-bold text-slate-700 capitalize">{chara.direction}</p>
              </div>
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
              {(chara.periods || []).map((p, idx) => (
                <div
                  key={idx}
                  className={`py-2 px-2 flex items-center justify-between rounded ${
                    p.is_current ? "bg-amber-50 font-bold" : ""
                  }`}
                >
                  <span className="text-slate-900">
                    {p.sign} ({p.lord}) · {toLocalizedDigits(p.years, language)}Y
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {toLocalizedDigits(p.start_date, language)} – {toLocalizedDigits(p.end_date, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Kalachakra Dasha */}
        {kc && (kc.periods?.length || 0) > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Zap className="size-4 text-purple-600" />
              <span>{L.kalachakraTitle}</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs p-3 rounded-xl bg-purple-50/50 border border-purple-200">
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-purple-900">{kc.current_md || "—"}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeAd}</span>
                <p className="font-bold text-slate-900">{kc.current_ad || "—"}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.deha}</span>
                <p className="font-bold text-slate-800">{kc.deha || "—"}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.jeeva}</span>
                <p className="font-bold text-slate-800">{kc.jeeva || "—"}</p>
              </div>
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
              {(kc.periods || []).map((p, idx) => (
                <div
                  key={idx}
                  className={`py-2 px-2 flex items-center justify-between rounded ${
                    p.is_current ? "bg-purple-50 font-bold" : ""
                  }`}
                >
                  <span className="text-slate-900">
                    {p.sign_local || p.sign} · {toLocalizedDigits(p.years, language)}Y
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {toLocalizedDigits(p.start, language)} – {toLocalizedDigits(p.end, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ashtottari Dasha */}
        {ash && (ash.periods?.length || 0) > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="size-4 text-emerald-600" />
              <span>{L.ashtottariTitle}</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-emerald-50/50 border border-emerald-200">
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-emerald-900">{ash.current_md || "—"}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeAd}</span>
                <p className="font-bold text-slate-900">{ash.current_ad || "—"}</p>
              </div>
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
              {(ash.periods || []).map((p, idx) => (
                <div
                  key={idx}
                  className={`py-2 px-2 flex items-center justify-between rounded ${
                    p.is_current ? "bg-emerald-50 font-bold" : ""
                  }`}
                >
                  <span className="text-slate-900">
                    {p.lord_local || p.lord} · {toLocalizedDigits(p.years, language)}Y
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {toLocalizedDigits(p.start, language)} – {toLocalizedDigits(p.end, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tajika Mudda Dasha */}
        {mudda && (mudda.periods?.length || 0) > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Flame className="size-4 text-orange-600" />
              <span>{L.muddaTitle}</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-orange-50/50 border border-orange-200">
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.varshaYear}</span>
                <p className="font-bold text-slate-900">{toLocalizedDigits(mudda.varsha_year, language)}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-orange-900">{mudda.current_lord || "—"}</p>
              </div>
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
              {(mudda.periods || []).map((p, idx) => (
                <div
                  key={idx}
                  className={`py-2 px-2 flex items-center justify-between rounded ${
                    p.is_current ? "bg-orange-50 font-bold" : ""
                  }`}
                >
                  <span className="text-slate-900">{p.lord}</span>
                  <span className="text-slate-500 tabular-nums">
                    {toLocalizedDigits(p.start_date, language)} – {toLocalizedDigits(p.end_date, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Lal Kitab 35-Yr Cycle + Vedic Numerology Dasha */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {lk && lk.active_planet && (
          <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="size-4 text-rose-600" />
              <span>{L.lkTitle}</span>
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs p-3 rounded-xl bg-rose-50/50 border border-rose-200">
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-rose-900">{lk.active_planet}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.roundLabel}</span>
                <p className="font-bold text-slate-900">#{toLocalizedDigits(lk.round, language)}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.ageSpan}</span>
                <p className="font-bold text-slate-900">
                  {toLocalizedDigits(lk.from_age, language)}–{toLocalizedDigits(lk.to_age, language)}Y
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {(lk.sequence || []).map((step, idx) => (
                <span
                  key={idx}
                  className={`px-2.5 py-1 rounded-lg border font-semibold ${
                    step.planet === lk.active_planet
                      ? "bg-rose-600 text-white border-rose-700"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {step.planet} ({toLocalizedDigits(step.years, language)}Y)
                </span>
              ))}
            </div>
          </div>
        )}

        {num && num.mulank != null && (
          <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="size-4 text-indigo-600" />
              <span>{L.numTitle}</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs p-3 rounded-xl bg-indigo-50/50 border border-indigo-200">
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.mulank} / {L.bhagyank}</span>
                <p className="font-bold text-indigo-950">
                  {toLocalizedDigits(num.mulank, language)} / {toLocalizedDigits(num.bhagyank, language)}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-slate-900">
                  {toLocalizedDigits(num.md, language)} · {num.md_planet}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.activeAd}</span>
                <p className="font-bold text-slate-900">
                  {toLocalizedDigits(num.ad, language)} · {num.ad_planet}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-semibold">{L.pdLabel}</span>
                <p className="font-bold text-slate-900">{num.pd != null ? toLocalizedDigits(num.pd, language) : "—"}</p>
              </div>
            </div>
            {num.synergy_label && (
              <p className="text-xs font-semibold text-indigo-900 bg-indigo-50/60 px-3 py-2 rounded-lg border border-indigo-100">
                {num.synergy_label}
              </p>
            )}
            <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 text-xs">
              {(num.timeline || []).map((t, idx) => (
                <div
                  key={idx}
                  className={`py-1.5 px-2 flex items-center justify-between rounded ${
                    t.is_current ? "bg-indigo-50 font-bold" : ""
                  }`}
                >
                  <span>
                    #{toLocalizedDigits(t.number, language)} {t.planet} ({toLocalizedDigits(t.duration_years, language)}Y)
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {toLocalizedDigits(t.start_date, language)} – {toLocalizedDigits(t.end_date, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. BNN Retrograde Karma, Medical Yogas, Astro-Vastu & Siddh Sutras */}
      {bnn && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <h4 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <HeartPulse className="size-5 text-rose-600" />
            <span>{L.bnnMedTitle}</span>
          </h4>

          {bnn.retrograde_karma_alerts && bnn.retrograde_karma_alerts.length > 0 ? (
            <div className="space-y-2">
              {bnn.retrograde_karma_alerts.map((msg, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-amber-300 bg-amber-50/70 text-xs text-amber-950 font-medium flex items-start gap-2"
                >
                  <AlertTriangle className="size-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{msg}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 font-medium">
              {L.noRetroKarma}
            </p>
          )}

          {bnn.medical_yogas && bnn.medical_yogas.length > 0 && (
            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-rose-800">{L.medicalAlerts}</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {bnn.medical_yogas.map((m, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-rose-200 bg-rose-50/40 space-y-1">
                    <p className="font-bold text-slate-900">{m.title}</p>
                    <p className="text-slate-600 text-[11px] leading-relaxed">{m.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {bnn.siddh_sutras && bnn.siddh_sutras.length > 0 && (
            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-amber-800">{L.sutrasHead}</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {bnn.siddh_sutras.map((s, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{s.title}</span>
                      {s.rule_ref && (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded shrink-0">
                          {s.rule_ref}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {bnn.astro_vastu && bnn.astro_vastu.length > 0 && (
            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-800">{L.vastuTips}</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {bnn.astro_vastu.map((v, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-1">
                    <p className="font-bold text-slate-900">{v.title}</p>
                    <p className="text-slate-600 text-[11px] leading-relaxed">{v.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
