"use client";

import * as React from "react";
import {
  Activity,
  Briefcase,
  Calendar,
  Compass,
  Flame,
  HeartHandshake,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
} from "lucide-react";
import type { AstrologyLanguage, KPExtensionsData } from "@/types";
import { PlanetText } from "@/components/astro/planet-text";
import { toLocalizedDigits } from "@/lib/kundli-translations";

interface Props {
  extensions: KPExtensionsData;
  language: AstrologyLanguage;
  focusedQueryKey?: string;
}

const LABELS = {
  en: {
    scriptsTitle: "KP 3-Tier Planet Scripts (Source → Star Lord → Sub Lord)",
    scriptsSub:
      "Per KP Hidden Secrets Rule 1 (P53): Planet is the Source, Star Lord delivers Result Houses, Sub-Lord decides Final Approval.",
    colPlanet: "Source Planet",
    colStar: "Results (Star Lord)",
    colSub: "Decision (Sub Lord)",
    colAll: "All Houses",
    housePrefix: "H",
    cuspLabel: "Cusp",
    agentsLabel: "Agents",
    untenanted: "Untenanted ★",
    retro: "Retro",
    queriesTitle: "50 Classical KP Book House-Grouping Evaluators",
    queriesSub: "Covers Job, Loan, Marriage, Love, Property Sale/Rent, Study Streams, Legal & Health with Untenanted CSL (P55) & Horary Retrograde Rules.",
    searchPlaceholder: "Search 50 KP questions (loan, court, visa, job...)",
    allCategories: "All 50",
    focusedTag: "Focused Question",
    rpPinTitle: "Ruling Planets Hierarchy & 4-Scale Transit Pinpointer (Year / Month / Day / Hour)",
    jupWin: "Jupiter Year Windows (Next 5 Years)",
    sunWin: "Sun Month Windows (Within 1 Year)",
    moonWin: "Moon Day Windows (Next 30 Days)",
    lagnaWin: "Lagna Hour Windows (Next 24 Hours)",
    praveshTitle: "Dasha Pravesh Paddhati (Antardasha Entry Signs)",
    praveshSub: "The sign & sign-lord occupied on Antardasha entry day sets the period's real flavor (P61).",
    rotTitle: "All 12 Lagna Relative Bhava Rotations",
    clinicalTitle: "Ch. 2 Health, Longevity, Medical Pathy & 6/8/12 Karma Utilization",
    insightsTitle: "Ch. 3–5 Deep Personalized Synthesis (Career Golden Rule, Property & Partner)",
    specTitle: "KP Ch. 9 Planetary 43-Day Remedies, Crisis Protocols & Exact 9 Gayatris",
    gayatriTitle: "9 Planetary Gayatri Mantras (Book P70–71)",
    book43Title: "9 Planetary Disease Profiles & 43-Day Remedies (Book P66–69)",
    karakaOk: "Karaka Linked",
    untenCsl: "Untenanted CSL",
    goldenRule: "Golden Rule 1",
    fourthCsl: "4th CSL",
    sixthCsl: "6th CSL",
    seventhCsl: "7th CSL",
    firstCsl: "1st CSL",
    fifthPathy: "5th CSL Pathy",
    sixthOrgans: "6th CSL",
    workingPartner: "✓ Working Partner Yoga Active (4th CSL 4/8/12)",
    homePartner: "Homemaker / Balanced Domestic Partner",
    pillAll: "All KP Canon",
    pillScripts: "Planet Scripts",
    pillQueries: "50 Book Queries",
    pillInsights: "Career & Partner",
    pillClinical: "Clinical & Karma",
    pillRp: "RP Pinpointer",
    pillPravesh: "Dasha Pravesh",
    pillRot: "12 Rotations",
    pillRem: "43-Day & Gayatri",
  },
  bn: {
    scriptsTitle: "কেপি ৩-স্তর গ্রহ স্ক্রিপ্ট (গ্রহ → নক্ষত্র পতি → সাব লর্ড)",
    scriptsSub:
      "রাহুল কৌশিক কেপি সূত্র ১ (পৃষ্ঠা ৫৩): গ্রহ নিজে উৎস, নক্ষত্র পতি ফলের ভাব দেয় এবং সাব-লর্ড চূড়ান্ত অনুমোদন বা বাধা নির্ধারণ করে।",
    colPlanet: "মূল গ্রহ",
    colStar: "ফল (নক্ষত্র পতি)",
    colSub: "সিদ্ধান্ত (সাব লর্ড)",
    colAll: "সক্রিয় ভাব",
    housePrefix: "ভাব ",
    cuspLabel: "কাস্প",
    agentsLabel: "প্রতিনিধি গ্রহ",
    untenanted: "আনটেন্যান্টেড ★",
    retro: "বক্রী",
    queriesTitle: "৫০টি শাস্ত্রীয় কেপি হাউস-গ্রুপিং প্রশ্ন বিশ্লেষণ",
    queriesSub: "চাকরি/পদোন্নতি, লোন, বিয়ে/প্রেম, সম্পত্তি কেনাবেচা/ভাড়া, শিক্ষা, মামলা ও স্বাস্থ্য — Untenanted CSL ও হোরারি বক্রী বিধি সহ।",
    searchPlaceholder: "৫০টি প্রশ্ন খুঁজুন (লোন, মামলা, ভিসা, চাকরি, বিয়ে...)",
    allCategories: "সব ৫০টি",
    focusedTag: "নির্বাচিত প্রশ্ন",
    rpPinTitle: "রুলিং প্ল্যানেটস হায়ারার্কি ও ৪-স্তরের ট্রানজিট সময়-নির্ণায়ক (বছর/মাস/দিন/ঘণ্টা)",
    jupWin: "বৃহস্পতি গোচর বছর উইন্ডো (আগামী ৫ বছর)",
    sunWin: "সূর্য গোচর মাস উইন্ডো (আগামী ১ বছর)",
    moonWin: "চন্দ্র গোচর দিন উইন্ডো (আগামী ৩০ দিন)",
    lagnaWin: "লগ্ন গোচর ঘণ্টা উইন্ডো (আগামী ২৪ ঘণ্টা)",
    praveshTitle: "দশা প্রবেশ পদ্ধতি (অন্তর্দশা সূচনা ছক)",
    praveshSub: "প্রতিটি অন্তর্দশা শুরুর দিনে সেই গ্রহ যে রাশিতে থাকে, তার অধিপতির ভাবই পুরো অন্তর্দশায় ফল দেয় (পৃষ্ঠা ৬১)।",
    rotTitle: "১২টি ভাবের সম্পূর্ণ আপেক্ষিক লগ্ন রোটেশন",
    clinicalTitle: "অধ্যায় ২: আয়ু, রোগ-সংকেত, উপযুক্ত চিকিৎসা পদ্ধতি (Pathy) ও ৬/৮/১২ কর্ম-সদ্ব্যবহার",
    insightsTitle: "অধ্যায় ৩–৫: গোল্ডেন রুল ক্যারিয়ার, ৪র্থ CSL গৃহ-প্রকৃতি ও ৭ম CSL সঙ্গী বিশ্লেষণ",
    specTitle: "কেপি অধ্যায় ৯: ৯ গ্রহের ৪৩ দিনের উপায়, জরুরি প্রোটোকল ও গায়ত্রী মন্ত্র",
    gayatriTitle: "৯ গ্রহের নিজস্ব গায়ত্রী মন্ত্র (পৃষ্ঠা ৭০–৭১)",
    book43Title: "৯ গ্রহের রোগ-লক্ষণ ও ৪৩ দিনের প্রতিকার (পৃষ্ঠা ৬৬–৬৯)",
    karakaOk: "কারক যুক্ত",
    untenCsl: "আনটেন্যান্টেড CSL",
    goldenRule: "গোল্ডেন রুল ১",
    fourthCsl: "৪র্থ CSL",
    sixthCsl: "৬ষ্ঠ CSL",
    seventhCsl: "৭ম CSL",
    firstCsl: "১ম CSL",
    fifthPathy: "৫ম CSL চিকিৎসা",
    sixthOrgans: "৬ষ্ঠ CSL",
    workingPartner: "✓ কর্মজীবী জীবনসঙ্গী যোগ (৪র্থ CSL ৪/৮/১২)",
    homePartner: "গৃহ/পারিবারিক-কেন্দ্রিক জীবনসঙ্গী",
    pillAll: "সবগুলো",
    pillScripts: "গ্রহ স্ক্রিপ্ট",
    pillQueries: "৫০ প্রশ্ন-উত্তর",
    pillInsights: "ক্যারিয়ার/গৃহ/সঙ্গী",
    pillClinical: "স্বাস্থ্য ও কর্ম",
    pillRp: "RP সময়-নির্ণয়",
    pillPravesh: "দশা প্রবেশ",
    pillRot: "১২ ভাব রোটেশন",
    pillRem: "৪৩-দিন ও গায়ত্রী",
  },
  hi: {
    scriptsTitle: "केपी 3-स्तरीय ग्रह स्क्रिप्ट (ग्रह → नक्षत्र स्वामी → सब लार्ड)",
    scriptsSub:
      "केपी सूत्र 1 (पृष्ठ 53): ग्रह स्रोत है, नक्षत्र स्वामी फल भाव देता है तथा सब लार्ड अंतिम स्वीकृति या अस्वीकृति तय करता है।",
    colPlanet: "स्रोत ग्रह",
    colStar: "फल (नक्षत्र स्वामी)",
    colSub: "निर्णय (सब लार्ड)",
    colAll: "सक्रिय भाव",
    housePrefix: "भाव ",
    cuspLabel: "कस्प",
    agentsLabel: "प्रतिनिधि ग्रह",
    untenanted: "अनटेनेंटेड ★",
    retro: "वक्री",
    queriesTitle: "50 शास्त्रीय केपी हाउस-ग्रुपिंग प्रश्न विश्लेषण",
    queriesSub: "नौकरी/पदोन्नति, ऋण, विवाह/प्रेम, संपत्ति खरीद-बिक्री/किराया, शिक्षा, मुकदमा व स्वास्थ्य — होरारी वक्री नियमों सहित।",
    searchPlaceholder: "50 प्रश्न खोजें (ऋण, मुकदमा, वीजा, नौकरी, विवाह...)",
    allCategories: "सभी 50",
    focusedTag: "चयनित प्रश्न",
    rpPinTitle: "रूलिंग प्लैनेट्स व 4-स्तरीय गोचर समय निर्धारण (वर्ष / मास / दिन / घंटा)",
    jupWin: "गुरु गोचर वर्ष अवधि (आगामी 5 वर्ष)",
    sunWin: "सूर्य गोचर मास अवधि (आगामी 1 वर्ष)",
    moonWin: "चंद्र गोचर दिन अवधि (आगामी 30 दिन)",
    lagnaWin: "लग्न गोचर घंटा अवधि (आगामी 24 घंटे)",
    praveshTitle: "दशा प्रवेश पद्धति (अंतर्दशा आरंभ राशि)",
    praveshSub: "अंतर्दशा आरंभ के दिन ग्रह जिस राशि में प्रवेश करता है, उस राशि स्वामी के भाव ही फल देते हैं (पृष्ठ 61)।",
    rotTitle: "सभी 12 भावों का सापेक्ष लग्न रोटेशन",
    clinicalTitle: "अध्याय 2: आयु, रोग संकेत, चिकित्सा पद्धति (Pathy) व 6/8/12 ऊर्जा सदुपयोग",
    insightsTitle: "अध्याय 3–5: गोल्डन रूल करियर, 4था CSL संपत्ति व 7वां CSL जीवनसाथी विश्लेषण",
    specTitle: "केपी अध्याय 9: नवग्रह 43-दिवसीय उपाय, संकट प्रोटोकॉल व गायत्री मंत्र",
    gayatriTitle: "नवग्रह गायत्री मंत्र (पृष्ठ 70–71)",
    book43Title: "नवग्रह रोग व 43-दिवसीय उपाय (पृष्ठ 66–69)",
    karakaOk: "कारक युक्त",
    untenCsl: "अनटेनेंटेड CSL",
    goldenRule: "गोल्डन रूल 1",
    fourthCsl: "4था CSL",
    sixthCsl: "6ठा CSL",
    seventhCsl: "7वां CSL",
    firstCsl: "1ला CSL",
    fifthPathy: "5वां CSL चिकित्सा",
    sixthOrgans: "6ठा CSL",
    workingPartner: "✓ कार्यरत जीवनसाथी योग (4था CSL)",
    homePartner: "पारिवारिक जीवनसाथी योग",
    pillAll: "सभी",
    pillScripts: "ग्रह स्क्रिप्ट",
    pillQueries: "50 प्रश्न",
    pillInsights: "करियर/संपत्ति/साथी",
    pillClinical: "स्वास्थ्य व कर्म",
    pillRp: "RP समय निर्धारण",
    pillPravesh: "दशा प्रवेश",
    pillRot: "12 भाव रोटेशन",
    pillRem: "43-दिन व गायत्री",
  },
} as const;

export function KpCanonExtensionsPanel({ extensions, language, focusedQueryKey }: Props) {
  const L = LABELS[language] || LABELS.en;
  const [section, setSection] = React.useState<
    "all" | "scripts" | "queries" | "insights" | "clinical" | "rp" | "pravesh" | "rotations" | "remedies"
  >("all");
  const [queryCat, setQueryCat] = React.useState<string>("all");
  const [searchTerm, setSearchTerm] = React.useState<string>("");
  const [pivotHouse, setPivotHouse] = React.useState<number>(7);
  const show = (k: typeof section) => section === "all" || section === k;

  const pills: Array<{ id: typeof section; label: string }> = [
    { id: "all", label: L.pillAll },
    { id: "scripts", label: L.pillScripts },
    { id: "queries", label: L.pillQueries },
    { id: "insights", label: L.pillInsights },
    { id: "clinical", label: L.pillClinical },
    { id: "rp", label: L.pillRp },
    { id: "pravesh", label: L.pillPravesh },
    { id: "rotations", label: L.pillRot },
    { id: "remedies", label: L.pillRem },
  ];

  const categories = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const q of extensions.comprehensive_queries || []) {
      if (q.category && q.category_label && !map.has(q.category)) {
        map.set(q.category, q.category_label);
      }
    }
    return Array.from(map.entries());
  }, [extensions.comprehensive_queries]);

  const filteredQueries = React.useMemo(() => {
    const all = extensions.comprehensive_queries || [];
    const term = searchTerm.trim().toLowerCase();
    const list = all.filter((q) => {
      if (queryCat !== "all" && q.category !== queryCat) return false;
      if (!term) return true;
      return (
        q.title.toLowerCase().includes(term) ||
        q.key.toLowerCase().includes(term) ||
        q.status.toLowerCase().includes(term) ||
        q.csl.toLowerCase().includes(term)
      );
    });
    if (!focusedQueryKey) return list;
    return [...list].sort((a, b) => (a.key === focusedQueryKey ? -1 : b.key === focusedQueryKey ? 1 : 0));
  }, [extensions.comprehensive_queries, queryCat, searchTerm, focusedQueryKey]);

  const selectedRotation = React.useMemo(() => {
    const all = extensions.house_rotations || [];
    return all.find((r) => r.pivot_house === pivotHouse) || all[0];
  }, [extensions.house_rotations, pivotHouse]);

  return (
    <div className="space-y-6">
      {/* Sub-navigation Pills */}
      <div className="flex flex-wrap gap-1.5 bg-white p-3 rounded-2xl border border-amber-200 shadow-xs">
        {pills.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSection(p.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              section === p.id
                ? "bg-amber-500 text-white border-amber-600"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* 1. 3-Tier Planet Scripts Table */}
      {show("scripts") && (extensions.planet_scripts?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-amber-600" />
              <span>{L.scriptsTitle}</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{L.scriptsSub}</p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">{L.colPlanet}</th>
                  <th className="py-2.5 px-3">{L.colStar}</th>
                  <th className="py-2.5 px-3">{L.colSub}</th>
                  <th className="py-2.5 px-3">{L.colAll}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {extensions.planet_scripts!.map((ps, idx) => (
                  <tr key={idx} className={ps.is_untenanted ? "bg-amber-50/40" : "hover:bg-slate-50"}>
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span><PlanetText>{ps.planet}</PlanetText> ({L.housePrefix}{toLocalizedDigits(ps.bhav_house, language)})</span>
                        {ps.is_untenanted && (
                          <span className="rounded bg-amber-100 text-amber-900 px-1.5 py-0.5 text-3xs font-extrabold">
                            {L.untenanted}
                          </span>
                        )}
                        {ps.is_retrograde && (
                          <span className="rounded bg-rose-100 text-rose-800 px-1.5 py-0.5 text-3xs font-bold">
                            {L.retro}
                          </span>
                        )}
                      </div>
                      {ps.node_agents.length > 0 && (
                        <div className="text-3xs text-indigo-700 font-medium mt-0.5">
                          {L.agentsLabel}: <PlanetText>{ps.node_agents.join(", ")}</PlanetText>
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      <strong><PlanetText>{ps.star_lord}</PlanetText></strong> [
                      {ps.star_houses.map((h) => toLocalizedDigits(h, language)).join(", ") || "—"}]
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-800">
                        <PlanetText>{ps.sub_lord}</PlanetText> [{ps.sub_houses.map((h) => toLocalizedDigits(h, language)).join(", ") || "—"}]
                      </div>
                      <span
                        className={`inline-block mt-0.5 rounded px-1.5 py-0.5 text-3xs font-bold ${
                          ps.tone === "positive"
                            ? "bg-emerald-100 text-emerald-800"
                            : ps.tone === "caution"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {ps.sub_quality}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                      {ps.all_houses.map((h) => toLocalizedDigits(h, language)).join(", ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. 50 Categorized Classical KP Book Queries with Live Search */}
      {show("queries") && (extensions.comprehensive_queries?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-600" />
                <span>{L.queriesTitle}</span>
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">{L.queriesSub}</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={L.searchPlaceholder}
                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setQueryCat("all")}
                className={`px-2.5 py-1 rounded-lg text-2xs font-bold border cursor-pointer ${
                  queryCat === "all" ? "bg-indigo-600 text-white border-indigo-700" : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {L.allCategories}
              </button>
              {categories.map(([cid, clabel]) => (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setQueryCat(cid)}
                  className={`px-2.5 py-1 rounded-lg text-2xs font-bold border cursor-pointer ${
                    queryCat === cid ? "bg-indigo-600 text-white border-indigo-700" : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {clabel}
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {filteredQueries.map((q) => {
              const isFocused = Boolean(focusedQueryKey && q.key === focusedQueryKey);
              return (
                <div
                  key={q.key}
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    isFocused ? "border-amber-500 bg-amber-50/70 ring-1 ring-amber-400" : "border-slate-200 bg-slate-50/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900">{q.title}</span>
                      {isFocused && (
                        <span className="ml-1.5 rounded bg-amber-500 text-white px-1.5 py-0.5 text-4xs font-black">
                          {L.focusedTag}
                        </span>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-3xs font-bold border shrink-0 ${
                        q.tone === "positive"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : q.tone === "caution"
                          ? "bg-rose-100 text-rose-800 border-rose-300"
                          : "bg-amber-100 text-amber-900 border-amber-300"
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>
                  <div className="text-2xs text-slate-600">
                    {L.cuspLabel} {toLocalizedDigits(q.primary_cusp, language)}: <strong><PlanetText>{q.csl}</PlanetText></strong> → <PlanetText>{q.csl_star}</PlanetText> → <PlanetText>{q.csl_sub}</PlanetText>
                  </div>
                  <div className="text-2xs text-slate-700 flex flex-wrap gap-2">
                    <span>+{q.fav_hits.map((h) => toLocalizedDigits(h, language)).join(",") || "—"}</span>
                    {q.neg_hits.length > 0 && (
                      <span className="text-rose-700">
                        -{q.neg_hits.map((h) => toLocalizedDigits(h, language)).join(",")}
                      </span>
                    )}
                    {q.karaka_linked && (
                      <span className="rounded bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-3xs font-bold">
                        {L.karakaOk} (<PlanetText>{q.karaka}</PlanetText>)
                      </span>
                    )}
                    {q.untenanted_csl && (
                      <span className="rounded bg-amber-100 text-amber-900 px-1.5 py-0.5 text-3xs font-bold">
                        {L.untenCsl}
                      </span>
                    )}
                  </div>
                  {q.book_note && (
                    <p className="text-3xs text-indigo-800 bg-indigo-50/60 px-2 py-1 rounded border border-indigo-100">
                      {q.book_note}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Ch. 3-5 Deep Personalized Career, Property & Relationship Synthesis */}
      {show("insights") && extensions.deep_life_insights && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-amber-600" />
            <span>{L.insightsTitle}</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {extensions.deep_life_insights.career_selector && (
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/30 space-y-2">
                <p className="font-bold text-amber-950">
                  {L.goldenRule}: <PlanetText>{extensions.deep_life_insights.career_selector.tenth_csl}</PlanetText> → <PlanetText>{extensions.deep_life_insights.career_selector.star_lord}</PlanetText>
                  {extensions.deep_life_insights.career_selector.golden_house
                    ? ` (${L.housePrefix}${toLocalizedDigits(extensions.deep_life_insights.career_selector.golden_house, language)})`
                    : ""}
                </p>
                {extensions.deep_life_insights.career_selector.golden_domain && (
                  <p className="text-slate-700 leading-relaxed">{extensions.deep_life_insights.career_selector.golden_domain}</p>
                )}
                {extensions.deep_life_insights.career_selector.md_ad_relation && (
                  <p className="text-2xs font-medium text-indigo-900 bg-white/80 p-2 rounded border border-amber-100">
                    {extensions.deep_life_insights.career_selector.md_ad_relation}
                  </p>
                )}
              </div>
            )}
            {extensions.deep_life_insights.property_loan && (
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/30 space-y-2">
                <p className="font-bold text-emerald-950">
                  {L.fourthCsl}: <PlanetText>{extensions.deep_life_insights.property_loan.fourth_csl}</PlanetText> · {L.sixthCsl}: <PlanetText>{extensions.deep_life_insights.property_loan.sixth_csl}</PlanetText>
                </p>
                <p className="text-slate-700 leading-relaxed">{extensions.deep_life_insights.property_loan.property_profile}</p>
                <p className="text-2xs text-slate-600">{extensions.deep_life_insights.property_loan.ambience_note}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {extensions.deep_life_insights.property_loan.loan_mediums.map((m, idx) => (
                    <span key={idx} className="rounded bg-white px-2 py-0.5 border border-emerald-200 text-3xs font-semibold text-emerald-900">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {extensions.deep_life_insights.relationship_profile && (
              <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-2">
                <p className="font-bold text-indigo-950 flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-indigo-600" />
                  <span>{L.seventhCsl}: <PlanetText>{extensions.deep_life_insights.relationship_profile.seventh_csl}</PlanetText></span>
                </p>
                <p className="text-slate-700 leading-relaxed">{extensions.deep_life_insights.relationship_profile.age_difference_note}</p>
                <p className="text-2xs font-semibold text-indigo-900">
                  {extensions.deep_life_insights.relationship_profile.working_partner ? L.workingPartner : L.homePartner}
                </p>
                <div className="flex flex-wrap gap-1">
                  {extensions.deep_life_insights.relationship_profile.meeting_mediums.map((mm, idx) => (
                    <span key={idx} className="rounded bg-white px-2 py-0.5 border border-indigo-200 text-3xs font-semibold text-indigo-900">
                      {mm}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Clinical, Pathy & Positive 6/8/12 GST Karma Utilization */}
      {show("clinical") && extensions.clinical_profile && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-amber-600" />
            <span>{L.clinicalTitle}</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {extensions.clinical_profile.longevity && (
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                <p className="font-bold text-slate-900">
                  {L.firstCsl} (<PlanetText>{extensions.clinical_profile.longevity.csl}</PlanetText> → <PlanetText>{extensions.clinical_profile.longevity.star}</PlanetText>)
                </p>
                <p className="font-extrabold text-amber-900">{extensions.clinical_profile.longevity.label}</p>
                <p className="text-2xs text-slate-600">
                  +[{extensions.clinical_profile.longevity.favorable_hits.map((h) => toLocalizedDigits(h, language)).join(",") || "—"}]
                </p>
              </div>
            )}
            {extensions.clinical_profile.recommended_pathy && (
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-1.5">
                <p className="font-bold text-emerald-950">
                  {L.fifthPathy} (<PlanetText>{extensions.clinical_profile.recommended_pathy.guiding_planet}</PlanetText>)
                </p>
                <p className="font-semibold text-emerald-900">{extensions.clinical_profile.recommended_pathy.pathy}</p>
              </div>
            )}
            {extensions.clinical_profile.disease_profile && (
              <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/30 space-y-1.5">
                <p className="font-bold text-rose-950">
                  {L.sixthOrgans} (<PlanetText>{extensions.clinical_profile.disease_profile.sixth_csl}</PlanetText>)
                </p>
                <ul className="list-disc pl-4 space-y-0.5 text-2xs text-slate-700">
                  {extensions.clinical_profile.disease_profile.vulnerabilities.map((v, i) => (
                    <li key={i}><PlanetText>{v}</PlanetText></li>
                  ))}
                </ul>
                {extensions.clinical_profile.disease_profile.horary_doctor_note && (
                  <p className="text-3xs font-bold text-rose-800 pt-1">
                    {extensions.clinical_profile.disease_profile.horary_doctor_note}
                  </p>
                )}
              </div>
            )}
          </div>
          {(extensions.clinical_profile.karma_utilization?.length ?? 0) > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
              {extensions.clinical_profile.karma_utilization!.map((k) => (
                <div key={k.house} className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 space-y-1">
                  <p className="font-bold text-amber-950">{k.title}</p>
                  <p className="text-2xs text-slate-700 leading-relaxed">{k.guidance}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. RP Hierarchy & 4-Scale Timing Pinpointer */}
      {show("rp") && extensions.rp_transit_pinpointer && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-600" />
            <span>{L.rpPinTitle}</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
            {(extensions.rp_transit_pinpointer.hierarchy || []).map((r) => (
              <div
                key={r.rank}
                className={`p-2.5 rounded-xl border flex items-center justify-between ${
                  r.is_fruitful ? "bg-emerald-50 border-emerald-200" : "bg-rose-50/50 border-rose-200"
                }`}
              >
                <span className="text-slate-700">
                  #{toLocalizedDigits(r.rank, language)} {r.role}
                </span>
                <strong className="text-slate-900"><PlanetText>{r.planet}</PlanetText></strong>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {[
              { title: L.jupWin, rows: extensions.rp_transit_pinpointer.jupiter_year_windows, cls: "border-emerald-200 bg-emerald-50/40", hdr: "text-emerald-900", badge: "text-emerald-900" },
              { title: L.sunWin, rows: extensions.rp_transit_pinpointer.sun_month_windows, cls: "border-amber-200 bg-amber-50/40", hdr: "text-amber-900", badge: "text-amber-900" },
              { title: L.moonWin, rows: extensions.rp_transit_pinpointer.moon_day_windows, cls: "border-indigo-200 bg-indigo-50/40", hdr: "text-indigo-900", badge: "text-indigo-900" },
              { title: L.lagnaWin, rows: extensions.rp_transit_pinpointer.lagna_hour_windows, cls: "border-purple-200 bg-purple-50/40", hdr: "text-purple-900", badge: "text-purple-900" },
            ].map((blk, bi) => (
              <div key={bi} className={`p-4 rounded-xl border space-y-2 ${blk.cls}`}>
                <h4 className={`font-bold ${blk.hdr}`}>{blk.title}</h4>
                {(blk.rows || []).length > 0 ? (
                  blk.rows!.map((w, idx) => (
                    <div key={idx} className="p-2 rounded bg-white border border-slate-200/70 flex justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {w.sign} (<PlanetText>{w.sign_lord}</PlanetText> / <PlanetText>{w.star_lord}</PlanetText>)
                      </span>
                      <span className={`tabular-nums font-bold shrink-0 ${blk.badge}`}>
                        {toLocalizedDigits(w.start_date, language)} – {toLocalizedDigits(w.end_date, language)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500">—</p>
                )}
              </div>
            ))}
          </div>

          {extensions.rp_transit_pinpointer.lagna_hour_rule && (
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
              ⏰ {extensions.rp_transit_pinpointer.lagna_hour_rule}
            </p>
          )}
        </div>
      )}

      {/* 6. Dasha Pravesh Paddhati */}
      {show("pravesh") && (extensions.dasha_pravesh?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-600" />
              <span>{L.praveshTitle}</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{L.praveshSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {extensions.dasha_pravesh!.map((dp, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  dp.is_current ? "border-amber-400 bg-amber-50/60" : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    <PlanetText>{dp.md_lord}</PlanetText> / <PlanetText>{dp.ad_lord}</PlanetText>
                  </span>
                  <span className="text-2xs text-slate-600 tabular-nums">
                    {toLocalizedDigits(dp.start_date, language)} → {toLocalizedDigits(dp.end_date, language)}
                  </span>
                </div>
                <p className="text-2xs font-semibold text-indigo-900">
                  {dp.pravesh_sign} (<PlanetText>{dp.pravesh_sign_lord}</PlanetText> / <PlanetText>{dp.pravesh_star_lord}</PlanetText>)
                </p>
                <p className="text-2xs text-slate-700 leading-relaxed">{dp.verdict}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. All 12 Lagna Relative Bhava Rotations */}
      {show("rotations") && (extensions.house_rotations?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-600" />
            <span>{L.rotTitle}</span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {extensions.house_rotations!.map((rot) => (
              <button
                key={rot.pivot_house}
                type="button"
                onClick={() => setPivotHouse(rot.pivot_house)}
                className={`px-2.5 py-1 rounded-lg text-2xs font-bold border cursor-pointer ${
                  (selectedRotation?.pivot_house ?? 7) === rot.pivot_house
                    ? "bg-amber-500 text-white border-amber-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50"
                }`}
              >
                {L.housePrefix}{toLocalizedDigits(rot.pivot_house, language)}
              </button>
            ))}
          </div>
          {selectedRotation && (
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5">
              <h4 className="font-bold text-sm text-slate-900">{selectedRotation.title}</h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 text-xs">
                {selectedRotation.rows.map((r) => (
                  <div key={r.relative_house} className="p-2 rounded bg-white border border-slate-200 text-center">
                    <div className="font-bold text-amber-800">
                      {toLocalizedDigits(r.relative_house, language)} → {L.housePrefix}{toLocalizedDigits(r.natal_house, language)}
                    </div>
                    <div className="text-slate-800 font-semibold line-clamp-2"><PlanetText>{r.csl}</PlanetText></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 8. Special 43-Day Book Remedies, Protocols & Exact 9 Gayatris */}
      {show("remedies") && extensions.special_remedies_and_gayatri && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-5">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-600" />
            <span>{L.specTitle}</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {(extensions.special_remedies_and_gayatri.protocols || []).map((pr) => (
              <div key={pr.id} className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/40 space-y-1">
                <p className="font-bold text-amber-950 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{pr.title}</span>
                </p>
                <p className="text-2xs text-slate-700 leading-relaxed">{pr.description}</p>
              </div>
            ))}
          </div>
          {(extensions.special_remedies_and_gayatri.planetary_43day_remedies?.length ?? 0) > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">{L.book43Title}</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                {extensions.special_remedies_and_gayatri.planetary_43day_remedies!.map((pr) => (
                  <div key={pr.planet_key} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
                    <p className="font-bold text-slate-900"><PlanetText>{pr.planet}</PlanetText></p>
                    <p className="text-3xs text-rose-800 font-medium">{pr.diseases}</p>
                    <p className="text-2xs text-slate-700 leading-relaxed">{pr.remedy}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-indigo-600" />
              <span>{L.gayatriTitle}</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
              {(extensions.special_remedies_and_gayatri.gayatri_9 || []).map((g, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-1">
                  <p className="font-bold text-indigo-950"><PlanetText>{g.planet}</PlanetText></p>
                  <p className="font-serif text-2xs text-slate-800 leading-relaxed">{g.mantra}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
