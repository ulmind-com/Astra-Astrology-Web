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
import type { AstrologyLanguage, DashaExtensionsData, LalKitabDashaPlanetInfo } from "@/types";
import { PlanetText } from "@/components/astro/planet-text";
import { toLocalizedDigits } from "@/lib/kundli-translations";

interface Props {
  extensions: DashaExtensionsData;
  language: AstrologyLanguage;
}

const LABELS = {
  en: {
    title: "Multi-System Canon & KP DBA Event Matrix",
    subtitle:
      "KP DBA Significators & Ruling Planets, Jaimini Chara & 7 Karakas, Kalachakra Gati (Manduka/Simhavalokana/Markata), Ashtottari 28-Star, Mudda Annual, 1952 Lal Kitab 35-Yr & Dormancy, Numerology & BNN Dasha-Transit + Medical",
    evalDate: "Evaluated For",
    guruRound: "BNN Guru Gochar Round",
    kpDbaTitle: "KP DBA (Dasha-Bhukti-Antara), Sub-Lord Promise & Ruling Planets",
    jointHouses: "Active Signified Houses",
    strongHouses: "Strongest (Level A & B) Houses",
    retroFlag: "Retrograde",
    starRetro: "Retro Star",
    untenanted: "Untenanted (Full Result)",
    rpBadge: "In RP",
    starLabel: "Star",
    subLabel: "Sub",
    matched: "Supporting",
    caution: "Denial / Delay",
    charaTitle: "Jaimini Chara Dasha & 7 Chara Karakas",
    direction: "Direction",
    activeMd: "Active Mahadasha",
    activeAd: "Active Antardasha",
    karakasTitle: "7 Jaimini Chara Karakas",
    activeAntars: "Current Antardashas",
    kalachakraTitle: "BPHS Kalachakra Dasha & Gati",
    deha: "Deha (Body)",
    jeeva: "Jeeva (Soul)",
    gati: "Gati (Gait)",
    paramayus: "Paramayus",
    ashtottariTitle: "Ashtottari Dasha (108-Yr · 28 Stars incl. Abhijit)",
    muddaTitle: "Tajika Mudda Dasha (Current Solar Year)",
    varshaYear: "Varsha Year",
    lkTitle: "1952 Lal Kitab 35-Year Cycle, Dormancy (Soya) & Upay",
    roundLabel: "Round",
    ageSpan: "Age Span",
    dormantTag: "Sleeping (Soya)",
    awakeTag: "Awake",
    natalHouse: "Natal H",
    annualHouse: "Varshphal H",
    pakkaGhar: "Pakka Ghar H",
    numTitle: "Vedic Numerology 4-Tier Dasha (45-Year Cycle)",
    mulank: "Mulank",
    bhagyank: "Bhagyank",
    pdLabel: "Pratyantar",
    bnnTransitTitle: "BNN Dasha-Lord x Live Gochar Overlays & Event Triggers",
    bnnMedTitle: "Medical Astro Organ Watch, Retrograde Karma & Siddh Sutras",
    noRetroKarma: "Active Mahadasha and Antardasha lords carry no natal retrograde karmic backlog.",
    medicalOrganHead: "Active Dasha Medical Organ Watch (Medical Astro Canon)",
    medicalAlerts: "Chart Medical Yogas",
    vastuTips: "Astro-Vastu Correlates",
    sutrasHead: "Relevant Siddh Sutras",
  },
  bn: {
    title: "বহু-শাস্ত্রীয় দশা ও কেপি DBA ইভেন্ট ম্যাট্রিক্স",
    subtitle:
      "KP DBA ও রুলিং প্ল্যানেটস, জৈমিনি চর দশা ও ৭ কারক, কালচক্র গতি (মণ্ডূক/সিংহাবলোকন/মর্কট), অষ্টোত্তরী (২৮ নক্ষত্র), মুদ্দা, ১৯৫২ লাল কিতাব ৩৫-বর্ষ ও সুপ্ত গ্রহ, নিউমারোলজি ও BNN গোচর-চিকিৎসা বিশ্লেষণ",
    evalDate: "মূল্যায়িত তারিখ",
    guruRound: "BNN গুরু গোচর রাউন্ড",
    kpDbaTitle: "KP DBA (দশা-ভুক্তি-অন্তরা), সাব-লর্ড প্রতিশ্রুতি ও রুলিং প্ল্যানেটস",
    jointHouses: "সম্মিলিত সক্রিয় ভাব",
    strongHouses: "শক্তিশালী (লেভেল A ও B) ভাব",
    retroFlag: "বক্রী",
    starRetro: "বক্রী নক্ষত্র",
    untenanted: "আনটেন্যান্টেড (পূর্ণ ফল)",
    rpBadge: "RP ম্যাচ",
    starLabel: "নক্ষত্র",
    subLabel: "সাব",
    matched: "সহায়ক ভাব",
    caution: "প্রতিবন্ধক ভাব",
    charaTitle: "জৈমিনি চর দশা ও ৭ চর কারক",
    direction: "গতি",
    activeMd: "চলমান মহাদশা",
    activeAd: "চলমান অন্তর্দশা",
    karakasTitle: "৭ জৈমিনি চর কারক (AK – DK)",
    activeAntars: "চলতি অন্তর্দশাসমূহ",
    kalachakraTitle: "পরাশরী কালচক্র দশা ও গতি",
    deha: "দেহ রাশি",
    jeeva: "জীব রাশি",
    gati: "কালচক্র গতি",
    paramayus: "পরমায়ু",
    ashtottariTitle: "অষ্টোত্তরী দশা (১০৮ বছর · অভিজিৎ-সহ ২৮ নক্ষত্র)",
    muddaTitle: "তাজিক মুদ্দা দশা (চলতি বর্ষফল)",
    varshaYear: "বর্ষ সংখ্যা",
    lkTitle: "১৯৫২ লাল কিতাব ৩৫-বর্ষ চক্র, সুপ্ত অবস্থা ও আসল উপায়",
    roundLabel: "আবর্তন",
    ageSpan: "বয়স সীমা",
    dormantTag: "সুপ্ত (Soya)",
    awakeTag: "জাগ্রত",
    natalHouse: "জন্ম ভাব",
    annualHouse: "বর্ষফল ভাব",
    pakkaGhar: "পাকা ঘর",
    numTitle: "বৈদিক নিউমারোলজি ৪-স্তরীয় দশা (৪৫-বছর চক্র)",
    mulank: "মূলাঙ্ক",
    bhagyank: "ভাগ্যাঙ্ক",
    pdLabel: "প্রত্যন্তর",
    bnnTransitTitle: "BNN দশা-লর্ড × লাইভ গোচর ওভারলে ও ইভেন্ট ট্রিগার",
    bnnMedTitle: "মেডিকেল অ্যাস্ট্রো অঙ্গ-সতর্কতা, বক্রী কর্ম ও সিদ্ধ সূত্র",
    noRetroKarma: "চলমান মহাদশা ও অন্তর্দশা অধিপতিতে কোনো জন্মকালীন বক্রী কর্মফলের চাপ নেই।",
    medicalOrganHead: "চলমান দশায় মেডিকেল অর্গান সতর্কতা (Medical Astro শাস্ত্র)",
    medicalAlerts: "মেডিকেল অ্যাস্ট্রোলজি সংকেত",
    vastuTips: "অ্যাস্ট্রো-বাস্তু পরামর্শ",
    sutrasHead: "প্রাসঙ্গিক সিদ্ধ জ্যোতিষ সূত্র",
  },
  hi: {
    title: "बहु-शास्त्रीय दशा एवं KP DBA घटना मैट्रिक्स",
    subtitle:
      "KP DBA व रूलिंग प्लैनेट्स, जैमिनी चर दशा व 7 कारक, कालचक्र गति (मंडूक/सिंहावलोकन/मर्कट), अष्टोत्तरी (28 नक्षत्र), मुद्दा, 1952 लाल किताब 35-वर्ष व सुप्त ग्रह, अंकशास्त्र एवं BNN गोचर-चिकित्सा",
    evalDate: "मूल्यांकित तिथि",
    guruRound: "BNN गुरु गोचर चक्र",
    kpDbaTitle: "KP DBA (दशा-भुक्ति-अंतरा), सब-लॉर्ड वचन एवं रूलिंग प्लैनेट्स",
    jointHouses: "संयुक्त सक्रिय भाव",
    strongHouses: "प्रबल (लेवल A व B) भाव",
    retroFlag: "वक्री",
    starRetro: "वक्री नक्षत्र",
    untenanted: "अनटेनेंटेड (पूर्ण फल)",
    rpBadge: "RP पुष्ट",
    starLabel: "नक्षत्र",
    subLabel: "सब",
    matched: "सहायक भाव",
    caution: "अवरोधक भाव",
    charaTitle: "जैमिनी चर दशा एवं 7 चर कारक",
    direction: "क्रम",
    activeMd: "सक्रिय महादशा",
    activeAd: "सक्रिय अंतर्दशा",
    karakasTitle: "7 जैमिनी चर कारक (AK – DK)",
    activeAntars: "वर्तमान अंतर्दशाएं",
    kalachakraTitle: "पाराशरी कालचक्र दशा एवं गति",
    deha: "देह राशि",
    jeeva: "जीव राशि",
    gati: "कालचक्र गति",
    paramayus: "परमायु",
    ashtottariTitle: "अष्टोत्तरी दशा (108 वर्ष · अभिजित सहित 28 नक्षत्र)",
    muddaTitle: "ताजिक मुद्दा दशा (वर्तमान वर्षफल)",
    varshaYear: "वर्ष संख्या",
    lkTitle: "1952 लाल किताब 35-वर्षीय चक्र, सुप्त ग्रह व प्रामाणिक उपाय",
    roundLabel: "चक्र",
    ageSpan: "आयु सीमा",
    dormantTag: "सुप्त (Soya)",
    awakeTag: "जागृत",
    natalHouse: "जन्म भाव",
    annualHouse: "वर्षफल भाव",
    pakkaGhar: "पक्का घर",
    numTitle: "वैदिक अंकशास्त्र 4-स्तरीय दशा (45-वर्षीय चक्र)",
    mulank: "मूलांक",
    bhagyank: "भाग्यांक",
    pdLabel: "प्रत्यंतर",
    bnnTransitTitle: "BNN दशा-स्वामी × लाइव गोचर ओवरले व घटना संकेत",
    bnnMedTitle: "चिकित्सा ज्योतिष अंग-सावधानी, वक्री कर्म व सिद्ध सूत्र",
    noRetroKarma: "वर्तमान महादशा एवं अंतर्दशा स्वामी में कोई जन्मकालीन वक्री कर्म-बंध नहीं है।",
    medicalOrganHead: "सक्रिय दशा में चिकित्सा अंग-सावधानी (Medical Astro)",
    medicalAlerts: "चिकित्सा ज्योतिष योग",
    vastuTips: "एस्ट्रो-वास्तु मार्गदर्शन",
    sutrasHead: "संबंधित सिद्ध ज्योतिष सूत्र",
  },
} as const;

export function DashaMultiCanonTab({ extensions, language }: Props) {
  const L = LABELS[language] || LABELS.en;
  const [section, setSection] = React.useState<
    "all" | "kp" | "chara" | "kalachakra" | "ashtottari" | "mudda" | "lalkitab" | "numerology" | "bnn"
  >("all");
  const show = (key: typeof section) => section === "all" || section === key;

  const switcherItems: Array<{ id: typeof section; label: string }> = [
    { id: "all", label: language === "bn" ? "সবগুলো" : language === "hi" ? "सभी" : "All Systems" },
    { id: "kp", label: "KP DBA + RP" },
    { id: "chara", label: language === "bn" ? "জৈমিনি চর" : language === "hi" ? "जैमिनी चर" : "Jaimini Chara" },
    { id: "kalachakra", label: language === "bn" ? "কালচক্র + গতি" : language === "hi" ? "कालचक्र + गति" : "Kalachakra + Gati" },
    { id: "ashtottari", label: language === "bn" ? "অষ্টোত্তরী" : language === "hi" ? "अष्टोत्तरी" : "Ashtottari" },
    { id: "mudda", label: language === "bn" ? "মুদ্দা বর্ষ" : language === "hi" ? "मुद्दा वर्ष" : "Mudda Annual" },
    { id: "lalkitab", label: language === "bn" ? "লাল কিতাব ৩৫-বর্ষ" : language === "hi" ? "लाल किताब 35-वर्ष" : "Lal Kitab 35Y" },
    { id: "numerology", label: language === "bn" ? "বৈদিক নিউমারোলজি" : language === "hi" ? "अंकशास्त्र दशा" : "Numerology" },
    { id: "bnn", label: language === "bn" ? "BNN গোচর ও মেডিকেল" : language === "hi" ? "BNN गोचर व चिकित्सा" : "BNN & Medical" },
  ];

  const kp = extensions.kp_dba_activation;
  const chara = extensions.chara_dasha;
  const kc = extensions.kalachakra_dasha;
  const ash = extensions.ashtottari_dasha;
  const mudda = extensions.mudda_dasha;
  const lk = extensions.lal_kitab_cycle_35;
  const num = extensions.numerology_dasha;
  const bnn = extensions.bnn_and_medical;

  const renderLkPlanetCard = (info: LalKitabDashaPlanetInfo | undefined, roleTag: string) => {
    if (!info || !info.name) return null;
    return (
      <div className="p-3.5 rounded-xl border border-rose-200/80 bg-rose-50/30 space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-slate-900">
            {roleTag}: {info.name}
            {info.dignity_name ? ` (${info.dignity_name})` : ""}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-3xs font-bold border ${
              info.dormant
                ? "bg-amber-100 text-amber-900 border-amber-300"
                : "bg-emerald-100 text-emerald-800 border-emerald-300"
            }`}
          >
            {info.dormant ? L.dormantTag : L.awakeTag}
          </span>
        </div>
        <div className="text-2xs text-slate-600 flex flex-wrap gap-3">
          <span>
            {L.natalHouse}: <strong>{toLocalizedDigits(info.natal_house, language)}</strong>
          </span>
          {info.annual_house != null && (
            <span>
              {L.annualHouse}: <strong>{toLocalizedDigits(info.annual_house, language)}</strong>
            </span>
          )}
          <span>
            {L.pakkaGhar}: <strong>{toLocalizedDigits(info.pakka_ghar, language)}</strong>
          </span>
        </div>
        {info.title && <p className="font-semibold text-rose-950 text-2xs"><PlanetText>{info.title}</PlanetText></p>}
        {(info.dormant_reasons || []).map((r, i) => (
          <p key={i} className="text-2xs text-amber-900">• {r}</p>
        ))}
        {(info.remedies || []).slice(0, 2).map((r, i) => (
          <p key={`r-${i}`} className="text-2xs text-emerald-900">✦ {r}</p>
        ))}
        {(info.annual_remedies || []).slice(0, 1).map((r, i) => (
          <p key={`ar-${i}`} className="text-2xs text-indigo-900">★ {r}</p>
        ))}
      </div>
    );
  };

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

        {/* Multi-Dasha Switcher Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-amber-100">
          {switcherItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                section === item.id
                  ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. KP DBA Activation + Sub-Lord Promise + Ruling Planets Match */}
      {show("kp") && kp && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <h4 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Activity className="size-5 text-amber-600" />
            <span>{L.kpDbaTitle}</span>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(kp.roles || []).map((r, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-amber-900 uppercase tracking-wider text-2xs">
                    {r.level}
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm"><PlanetText>{r.planet}</PlanetText></span>
                </div>
                {(r.star_lord || r.sub_lord) && (
                  <p className="text-2xs text-slate-600">
                    {L.starLabel}: <strong><PlanetText>{r.star_lord || "—"}</PlanetText></strong> · {L.subLabel}:{" "}
                    <strong><PlanetText>{r.sub_lord || "—"}</PlanetText></strong>
                  </p>
                )}
                <div className="flex flex-wrap gap-1">
                  {r.houses.map((h) => (
                    <span
                      key={h}
                      className={`px-2 py-0.5 rounded font-bold text-2xs border ${
                        r.strong_houses.includes(h)
                          ? "bg-amber-500 text-white border-amber-600"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      H{toLocalizedDigits(h, language)}
                    </span>
                  ))}
                </div>
                {r.sub_verdict && (
                  <p className="text-2xs font-semibold text-indigo-900">{r.sub_verdict}</p>
                )}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {r.in_rp && (
                    <span className="rounded bg-indigo-100 text-indigo-900 px-1.5 py-0.5 text-3xs font-bold">
                      {L.rpBadge}
                    </span>
                  )}
                  {r.is_untenanted && (
                    <span className="rounded bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-3xs font-bold">
                      {L.untenanted}
                    </span>
                  )}
                  {r.is_retrograde && (
                    <span className="rounded bg-rose-100 text-rose-800 px-1.5 py-0.5 text-3xs font-bold">
                      {L.retroFlag}
                    </span>
                  )}
                  {r.star_lord_retrograde && (
                    <span className="rounded bg-orange-100 text-orange-800 px-1.5 py-0.5 text-3xs font-bold">
                      {L.starRetro}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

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

          {kp.rp_verdict && (
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-medium text-emerald-950">
              <strong>RP:</strong> {kp.rp_verdict}
            </div>
          )}

          {kp.retrograde_note && (
            <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs font-medium text-indigo-950">
              {kp.retrograde_note}
            </div>
          )}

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
                    <span className={`rounded-full px-2 py-0.5 text-3xs font-bold border shrink-0 ${badgeCls}`}>
                      {ev.status}
                    </span>
                  </div>
                  <div className="text-2xs text-slate-600 space-y-0.5">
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

      {/* 2. Classical Alternative Dashas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Jaimini Chara Dasha + 7 Karakas + Active Antardashas */}
        {show("chara") && chara && (chara.periods?.length || 0) > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Compass className="size-4 text-amber-600" />
              <span>{L.charaTitle}</span>
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs p-3 rounded-xl bg-amber-50/50 border border-amber-200">
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-slate-900">{chara.current_sign}</p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeAd}</span>
                <p className="font-bold text-amber-800">{chara.current_antar_sign}</p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.direction}</span>
                <p className="font-bold text-slate-700">{chara.direction}</p>
              </div>
            </div>

            {chara.karakas && chara.karakas.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-2xs font-bold text-slate-700">{L.karakasTitle}</p>
                <div className="flex flex-wrap gap-1.5 text-2xs">
                  {chara.karakas.map((k) => (
                    <span
                      key={k.abbr}
                      title={k.role}
                      className={`px-2 py-1 rounded-lg border font-semibold ${
                        k.in_active_md_or_ad
                          ? "bg-amber-500 text-white border-amber-600"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {k.abbr}: <PlanetText>{k.planet}</PlanetText> ({k.sign})
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 text-xs">
              {(chara.periods || []).map((p, idx) => (
                <div
                  key={idx}
                  className={`py-2 px-2 flex items-center justify-between rounded ${
                    p.is_current ? "bg-amber-50 font-bold" : ""
                  }`}
                >
                  <span className="text-slate-900">
                    {p.sign} (<PlanetText>{p.lord}</PlanetText>) · {toLocalizedDigits(p.years, language)}Y
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {toLocalizedDigits(p.start_date, language)} – {toLocalizedDigits(p.end_date, language)}
                  </span>
                </div>
              ))}
            </div>

            {chara.active_antardashas && chara.active_antardashas.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <p className="text-2xs font-bold text-slate-700">
                  {L.activeAntars} ({chara.current_sign})
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-2xs max-h-36 overflow-y-auto">
                  {chara.active_antardashas.map((ad, idx) => (
                    <div
                      key={idx}
                      className={`px-2 py-1 rounded border flex items-center justify-between ${
                        ad.is_current
                          ? "bg-amber-50 border-amber-300 font-bold text-amber-950"
                          : "bg-slate-50/70 border-slate-200 text-slate-700"
                      }`}
                    >
                      <span>{ad.sign}</span>
                      <span className="tabular-nums text-3xs">{toLocalizedDigits(ad.start_date, language)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Kalachakra Dasha with Genuine BPHS Gati, Paramayus, Deha, Jeeva & Antardashas */}
        {show("kalachakra") && kc && (kc.periods?.length || 0) > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Zap className="size-4 text-purple-600" />
              <span>{L.kalachakraTitle}</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs p-3 rounded-xl bg-purple-50/50 border border-purple-200">
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-purple-900"><PlanetText>{kc.current_md || "—"}</PlanetText></p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeAd}</span>
                <p className="font-bold text-slate-900"><PlanetText>{kc.current_ad || "—"}</PlanetText></p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.gati}</span>
                <p className="font-bold text-indigo-900">{kc.gati || "—"}</p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.deha}</span>
                <p className="font-bold text-slate-800">{kc.deha || "—"}</p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.jeeva}</span>
                <p className="font-bold text-slate-800">{kc.jeeva || "—"}</p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.paramayus}</span>
                <p className="font-bold text-slate-800">
                  {kc.paramayus != null ? `${toLocalizedDigits(kc.paramayus, language)}Y` : "—"}
                </p>
              </div>
            </div>
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 text-xs">
              {(kc.periods || []).map((p, idx) => (
                <div
                  key={idx}
                  className={`py-2 px-2 flex items-center justify-between rounded ${
                    p.is_current ? "bg-purple-50 font-bold" : ""
                  }`}
                >
                  <span className="text-slate-900">
                    {p.sign_local || p.sign} · {toLocalizedDigits(p.years, language)}Y
                    {p.gati_local ? ` · ${p.gati_local}` : ""}
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {toLocalizedDigits(p.start, language)} – {toLocalizedDigits(p.end, language)}
                  </span>
                </div>
              ))}
            </div>
            {kc.active_antardashas && kc.active_antardashas.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <p className="text-2xs font-bold text-slate-700">
                  {L.activeAntars} ({kc.current_md})
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-2xs max-h-36 overflow-y-auto">
                  {kc.active_antardashas.map((ad, idx) => (
                    <div
                      key={idx}
                      className={`px-2 py-1 rounded border flex items-center justify-between ${
                        ad.is_current
                          ? "bg-purple-50 border-purple-300 font-bold text-purple-950"
                          : "bg-slate-50/70 border-slate-200 text-slate-700"
                      }`}
                    >
                      <span>{ad.sign_local || ad.sign}</span>
                      <span className="tabular-nums text-3xs">{toLocalizedDigits(ad.start, language)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Ashtottari Dasha */}
        {show("ashtottari") && ash && (ash.periods?.length || 0) > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="size-4 text-emerald-600" />
              <span>{L.ashtottariTitle}</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-emerald-50/50 border border-emerald-200">
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-emerald-900"><PlanetText>{ash.current_md || "—"}</PlanetText></p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeAd}</span>
                <p className="font-bold text-slate-900"><PlanetText>{ash.current_ad || "—"}</PlanetText></p>
              </div>
            </div>
            {ash.applicability && (
              <p className="text-2xs font-medium text-emerald-900 bg-emerald-50/60 px-2.5 py-1.5 rounded-lg border border-emerald-100">
                {ash.applicability}
              </p>
            )}
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 text-xs">
              {(ash.periods || []).map((p, idx) => (
                <div
                  key={idx}
                  className={`py-2 px-2 flex items-center justify-between rounded ${
                    p.is_current ? "bg-emerald-50 font-bold" : ""
                  }`}
                >
                  <span className="text-slate-900">
                    <PlanetText>{p.lord_local || p.lord}</PlanetText> · {toLocalizedDigits(p.years, language)}Y
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {toLocalizedDigits(p.start, language)} – {toLocalizedDigits(p.end, language)}
                  </span>
                </div>
              ))}
            </div>
            {ash.active_antardashas && ash.active_antardashas.length > 0 && (
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <p className="text-2xs font-bold text-slate-700">
                  {L.activeAntars} ({ash.current_md})
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-2xs max-h-36 overflow-y-auto">
                  {ash.active_antardashas.map((ad, idx) => (
                    <div
                      key={idx}
                      className={`px-2 py-1 rounded border flex items-center justify-between ${
                        ad.is_current
                          ? "bg-emerald-50 border-emerald-300 font-bold text-emerald-950"
                          : "bg-slate-50/70 border-slate-200 text-slate-700"
                      }`}
                    >
                      <span><PlanetText>{ad.lord_local || ad.lord}</PlanetText></span>
                      <span className="tabular-nums text-3xs">{toLocalizedDigits(ad.start, language)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tajika Mudda Dasha */}
        {show("mudda") && mudda && (mudda.periods?.length || 0) > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Flame className="size-4 text-orange-600" />
              <span>{L.muddaTitle}</span>
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-orange-50/50 border border-orange-200">
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.varshaYear}</span>
                <p className="font-bold text-slate-900">{toLocalizedDigits(mudda.varsha_year, language)}</p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-orange-900"><PlanetText>{mudda.current_lord || "—"}</PlanetText></p>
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
                  <span className="text-slate-900"><PlanetText>{p.lord}</PlanetText></span>
                  <span className="text-slate-500 tabular-nums">
                    {toLocalizedDigits(p.start_date, language)} – {toLocalizedDigits(p.end_date, language)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. Lal Kitab 35-Yr Cycle + Dormancy & Numerology */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {show("lalkitab") && lk && lk.active_planet && (
          <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="size-4 text-rose-600" />
              <span>{L.lkTitle}</span>
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs p-3 rounded-xl bg-rose-50/50 border border-rose-200">
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-rose-900"><PlanetText>{lk.active_planet}</PlanetText></p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.roundLabel}</span>
                <p className="font-bold text-slate-900">#{toLocalizedDigits(lk.round, language)}</p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.ageSpan}</span>
                <p className="font-bold text-slate-900">
                  {toLocalizedDigits(lk.from_age, language)}–{toLocalizedDigits(lk.to_age, language)}Y
                </p>
              </div>
            </div>
            {(lk.chart_kinds?.length ?? 0) > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {lk.chart_kinds!.map((ck, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-amber-100 border border-amber-300 px-2 py-0.5 text-2xs font-bold text-amber-950"
                  >
                    {ck.name}
                  </span>
                ))}
              </div>
            )}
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
                  <PlanetText>{step.planet}</PlanetText> ({toLocalizedDigits(step.years, language)}Y)
                </span>
              ))}
            </div>
            {renderLkPlanetCard(lk.md_planet_lk, "MD")}
            {renderLkPlanetCard(lk.ad_planet_lk, "AD")}
          </div>
        )}

        {show("numerology") && num && num.mulank != null && (
          <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm space-y-3">
            <h4 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="size-4 text-indigo-600" />
              <span>{L.numTitle}</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs p-3 rounded-xl bg-indigo-50/50 border border-indigo-200">
              <div>
                <span className="text-3xs text-slate-500 font-semibold">
                  {L.mulank} / {L.bhagyank}
                </span>
                <p className="font-bold text-indigo-950">
                  {toLocalizedDigits(num.mulank, language)} / {toLocalizedDigits(num.bhagyank, language)}
                </p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeMd}</span>
                <p className="font-bold text-slate-900">
                  {toLocalizedDigits(num.md, language)} · <PlanetText>{num.md_planet}</PlanetText>
                </p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.activeAd}</span>
                <p className="font-bold text-slate-900">
                  {toLocalizedDigits(num.ad, language)} · <PlanetText>{num.ad_planet}</PlanetText>
                </p>
              </div>
              <div>
                <span className="text-3xs text-slate-500 font-semibold">{L.pdLabel}</span>
                <p className="font-bold text-slate-900">
                  {num.pd != null ? toLocalizedDigits(num.pd, language) : "—"}
                </p>
              </div>
            </div>
            {(num.synergy_label || num.relationship_band) && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-indigo-900 bg-indigo-50/60 px-3 py-2 rounded-lg border border-indigo-100">
                <span>{num.synergy_label}</span>
                {num.relationship_band && (
                  <span className="rounded-full bg-white border border-indigo-200 px-2.5 py-0.5 text-3xs font-bold">
                    {num.relationship_band}
                  </span>
                )}
              </div>
            )}
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
              {(num.timeline || []).map((t, idx) => (
                <div
                  key={idx}
                  className={`py-1.5 px-2 flex items-center justify-between rounded ${
                    t.is_current ? "bg-indigo-50 font-bold" : ""
                  }`}
                >
                  <span>
                    #{toLocalizedDigits(t.number, language)} <PlanetText>{t.planet}</PlanetText> ({toLocalizedDigits(t.duration_years, language)}Y)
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

      {/* 4. BNN Dasha-Lord x Live Gochar Overlays + Event Triggers */}
      {show("bnn") && bnn && ((bnn.dasha_transit_overlays?.length ?? 0) > 0 || (bnn.bnn_event_triggers?.length ?? 0) > 0) && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <h4 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Compass className="size-5 text-indigo-600" />
            <span>{L.bnnTransitTitle}</span>
          </h4>
          {(bnn.bnn_event_triggers?.length ?? 0) > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {bnn.bnn_event_triggers!.map((ev, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 space-y-1">
                  <p className="font-bold text-amber-950">{ev.title}</p>
                  <p className="text-2xs text-slate-700">{ev.description}</p>
                </div>
              ))}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {(bnn.dasha_transit_overlays || []).map((ov, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  ov.strength === "strong"
                    ? "border-indigo-300 bg-indigo-50/40"
                    : "border-slate-200 bg-slate-50/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    <PlanetText>{ov.transit_planet}</PlanetText> → <PlanetText>{ov.natal_planet}</PlanetText> ({ov.relation_label})
                  </span>
                  <span className="rounded-full bg-white border border-indigo-200 px-2 py-0.5 text-3xs font-bold text-indigo-900">
                    {ov.strength_label}
                  </span>
                </div>
                <p className="text-2xs text-slate-700 leading-relaxed">{ov.effect}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Medical Organ Watch, BNN Retrograde Karma, Medical Yogas & Siddh Sutras */}
      {show("bnn") && bnn && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <h4 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <HeartPulse className="size-5 text-rose-600" />
            <span>{L.bnnMedTitle}</span>
          </h4>

          {(bnn.medical_organ_watch?.length ?? 0) > 0 && (
            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-rose-800">
                {L.medicalOrganHead}
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {bnn.medical_organ_watch!.map((mw, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border space-y-1.5 ${
                      mw.elevated ? "border-rose-300 bg-rose-50/50" : "border-emerald-200 bg-emerald-50/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        <PlanetText>{mw.planet}</PlanetText> · {mw.sign} (H{toLocalizedDigits(mw.house, language)})
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-3xs font-bold border ${
                          mw.elevated
                            ? "bg-rose-100 text-rose-800 border-rose-300"
                            : "bg-emerald-100 text-emerald-800 border-emerald-300"
                        }`}
                      >
                        {mw.status}
                      </span>
                    </div>
                    <p className="text-2xs font-semibold text-slate-800">{mw.organ_focus}</p>
                    <p className="text-2xs text-slate-600">{mw.sign_anatomy}</p>
                    {mw.reasons.map((r, ridx) => (
                      <p key={ridx} className="text-2xs text-rose-900">• {r}</p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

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
                    <p className="text-slate-600 text-2xs leading-relaxed">{m.description}</p>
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
                        <span className="text-3xs font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded shrink-0">
                          {s.rule_ref}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 text-2xs leading-relaxed">{s.description}</p>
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
                    <p className="text-slate-600 text-2xs leading-relaxed">{v.description}</p>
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
