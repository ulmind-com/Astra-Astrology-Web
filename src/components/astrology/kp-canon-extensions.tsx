"use client";

import * as React from "react";
import {
  Activity,
  Calendar,
  Compass,
  Flame,
  Layers,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import type { AstrologyLanguage, KPExtensionsData } from "@/types";
import { toLocalizedDigits } from "@/lib/kundli-translations";

interface Props {
  extensions: KPExtensionsData;
  language: AstrologyLanguage;
}

const LABELS = {
  en: {
    scriptsTitle: "KP 3-Tier Planet Scripts (Source → Star Lord → Sub Lord)",
    scriptsSub:
      "Per KP Hidden Secrets Rule 1 (P53): Planet is the Source, Star Lord delivers the Result Houses, Sub-Lord decides Final Approval.",
    colPlanet: "Source Planet",
    colStar: "Results (Star Lord)",
    colSub: "Decision (Sub Lord)",
    colAll: "All Houses",
    untenanted: "Untenanted ★",
    retro: "Retro",
    queriesTitle: "24 Classical KP Book Queries (Basics & Secrets)",
    queriesSub: "Includes Untenanted CSL Boost (P55), Karaka Linkage (P54) & Horary Retrograde Rules.",
    rpPinTitle: "Ruling Planets Hierarchy & Sun/Moon Transit Pinpointer",
    sunWin: "Sun Transit Month Windows (Within 1 Year)",
    moonWin: "Moon Transit Day Windows (Next 30 Days)",
    praveshTitle: "Dasha Pravesh Paddhati (Antardasha Entry Signs)",
    praveshSub: "The sign & sign-lord occupied on Antardasha entry day sets the period's real flavor (P61).",
    rotTitle: "Relative Bhava Rotation (Spouse, Progeny, Father & Career)",
    specTitle: "KP Ch. 9 Special 43-Day Remedies & 9 Planetary Gayatri Mantras",
    gayatriTitle: "9 Planetary Gayatri Mantras",
    karakaOk: "Karaka Linked",
    untenCsl: "Untenanted CSL",
  },
  bn: {
    scriptsTitle: "কেপি ৩-স্তর গ্রহ স্ক্রিপ্ট (গ্রহ → নক্ষত্র পতি → সাব লর্ড)",
    scriptsSub:
      "রাহুল কৌশিক কেপি সূত্র ১ (পৃষ্ঠা ৫৩): গ্রহ নিজে উৎস, নক্ষত্র পতি ফলের ভাব দেয় এবং সাব-লর্ড চূড়ান্ত অনুমোদন বা বাধা নির্ধারণ করে।",
    colPlanet: "মূল গ্রহ",
    colStar: "ফল (নক্ষত্র পতি)",
    colSub: "সিদ্ধান্ত (সাব লর্ড)",
    colAll: "সক্রিয় ভাব",
    untenanted: "আনটেন্যান্টেড ★",
    retro: "বক্রী",
    queriesTitle: "২৪টি শাস্ত্রীয় কেপি প্রশ্ন বিশ্লেষণ (চাকরি, লোন, বিয়ে, মামলা, শিক্ষা)",
    queriesSub: "Untenanted CSL অগ্রাধিকার, কারক সংযোগ এবং হোরারি বক্রী নিয়মসহ।",
    rpPinTitle: "রুলিং প্ল্যানেটস হায়ারার্কি ও সূর্য/চন্দ্র ট্রানজিট সময়-নির্ণায়ক",
    sunWin: "সূর্য গোচর মাস উইন্ডো (আগামী ১ বছর)",
    moonWin: "চন্দ্র গোচর দিন উইন্ডো (আগামী ৩০ দিন)",
    praveshTitle: "দশা প্রবেশ পদ্ধতি (অন্তর্দশা সূচনা ছক)",
    praveshSub: "প্রতিটি অন্তর্দশা শুরুর দিনে সেই গ্রহ যে রাশিতে থাকে, তার অধিপতির ভাবই পুরো অন্তর্দশায় ফল দেয় (পৃষ্ঠা ৬১)।",
    rotTitle: "আপেক্ষিক ভাব রোটেশন (জীবনসঙ্গী, সন্তান, পিতা ও কর্ম)",
    specTitle: "কেপি অধ্যায় ৯: বিশেষ ৪৩ দিনের লাল কিতাব উপায় ও ৯ গ্রহের গায়ত্রী মন্ত্র",
    gayatriTitle: "৯ গ্রহের নিজস্ব গায়ত্রী মন্ত্র",
    karakaOk: "কারক যুক্ত",
    untenCsl: "Untenanted CSL",
  },
  hi: {
    scriptsTitle: "केपी 3-स्तरीय ग्रह स्क्रिप्ट (ग्रह → नक्षत्र स्वामी → सब लार्ड)",
    scriptsSub:
      "केपी सूत्र 1 (पृष्ठ 53): ग्रह स्रोत है, नक्षत्र स्वामी फल भाव देता है तथा सब लार्ड अंतिम स्वीकृति या अस्वीकृति तय करता है।",
    colPlanet: "स्रोत ग्रह",
    colStar: "फल (नक्षत्र स्वामी)",
    colSub: "निर्णय (सब लार्ड)",
    colAll: "सक्रिय भाव",
    untenanted: "अनटेनेंटेड ★",
    retro: "वक्री",
    queriesTitle: "24 शास्त्रीय केपी प्रश्न विश्लेषण (नौकरी, ऋण, विवाह, मुकदमा, शिक्षा)",
    queriesSub: "Untenanted CSL नियम, कारक लिंक एवं होरारी वक्री अस्वीकृति नियम सहित।",
    rpPinTitle: "रूलिंग प्लैनेट्स पदानुक्रम व सूर्य/चंद्र गोचर तिथि निर्धारण",
    sunWin: "सूर्य गोचर मास अवधि (आगामी 1 वर्ष)",
    moonWin: "चंद्र गोचर दिन अवधि (आगामी 30 दिन)",
    praveshTitle: "दशा प्रवेश पद्धति (अंतर्दशा आरंभ राशि)",
    praveshSub: "अंतर्दशा आरंभ के दिन ग्रह जिस राशि में प्रवेश करता है, उस राशि स्वामी के भाव ही फल देते हैं (पृष्ठ 61)।",
    rotTitle: "सापेक्ष भाव रोटेशन (जीवनसाथी, संतान, पिता व कर्म)",
    specTitle: "केपी अध्याय 9: विशेष 43-दिवसीय लाल किताब उपाय व 9 ग्रह गायत्री मंत्र",
    gayatriTitle: "नवग्रह गायत्री मंत्र",
    karakaOk: "कारक युक्त",
    untenCsl: "Untenanted CSL",
  },
} as const;

export function KpCanonExtensionsPanel({ extensions, language }: Props) {
  const L = LABELS[language] || LABELS.en;
  const [section, setSection] = React.useState<
    "all" | "scripts" | "queries" | "rp" | "pravesh" | "rotations" | "remedies"
  >("all");
  const show = (k: typeof section) => section === "all" || section === k;

  const pills: Array<{ id: typeof section; label: string }> = [
    { id: "all", label: language === "bn" ? "সবগুলো" : language === "hi" ? "सभी" : "All KP Canon" },
    { id: "scripts", label: language === "bn" ? "গ্রহ স্ক্রিপ্ট" : language === "hi" ? "ग्रह स्क्रिप्ट" : "Planet Scripts" },
    { id: "queries", label: language === "bn" ? "২৪ প্রশ্ন-উত্তর" : language === "hi" ? "24 प्रश्न" : "24 Book Queries" },
    { id: "rp", label: "RP Sun/Moon Pinpoint" },
    { id: "pravesh", label: "Dasha Pravesh" },
    { id: "rotations", label: language === "bn" ? "ভাব রোটেশন" : language === "hi" ? "भाव रोटेशन" : "House Rotations" },
    { id: "remedies", label: language === "bn" ? "গায়ত্রী ও উপায়" : language === "hi" ? "गायत्री व उपाय" : "Special Remedies" },
  ];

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
                        <span>{ps.planet} (H{toLocalizedDigits(ps.bhav_house, language)})</span>
                        {ps.is_untenanted && (
                          <span className="rounded bg-amber-100 text-amber-900 px-1.5 py-0.5 text-[10px] font-extrabold">
                            {L.untenanted}
                          </span>
                        )}
                        {ps.is_retrograde && (
                          <span className="rounded bg-rose-100 text-rose-800 px-1.5 py-0.5 text-[10px] font-bold">
                            {L.retro}
                          </span>
                        )}
                      </div>
                      {ps.node_agents.length > 0 && (
                        <div className="text-[10px] text-indigo-700 font-medium mt-0.5">
                          Agents: {ps.node_agents.join(", ")}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      <strong>{ps.star_lord}</strong> [
                      {ps.star_houses.map((h) => toLocalizedDigits(h, language)).join(", ") || "—"}]
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-800">
                        {ps.sub_lord} [{ps.sub_houses.map((h) => toLocalizedDigits(h, language)).join(", ") || "—"}]
                      </div>
                      <span
                        className={`inline-block mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${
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

      {/* 2. 24 Classical KP Book Queries */}
      {show("queries") && (extensions.comprehensive_queries?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <span>{L.queriesTitle}</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{L.queriesSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {extensions.comprehensive_queries!.map((q) => (
              <div key={q.key} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/40 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-slate-900">{q.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold border shrink-0 ${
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
                <div className="text-[11px] text-slate-600">
                  Cusp {toLocalizedDigits(q.primary_cusp, language)}: <strong>{q.csl}</strong> → {q.csl_star} → {q.csl_sub}
                </div>
                <div className="text-[11px] text-slate-700 flex flex-wrap gap-2">
                  <span>+{q.fav_hits.map((h) => toLocalizedDigits(h, language)).join(",") || "—"}</span>
                  {q.neg_hits.length > 0 && (
                    <span className="text-rose-700">
                      -{q.neg_hits.map((h) => toLocalizedDigits(h, language)).join(",")}
                    </span>
                  )}
                  {q.karaka_linked && (
                    <span className="rounded bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-[10px] font-bold">
                      {L.karakaOk} ({q.karaka})
                    </span>
                  )}
                  {q.untenanted_csl && (
                    <span className="rounded bg-amber-100 text-amber-900 px-1.5 py-0.5 text-[10px] font-bold">
                      {L.untenCsl}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. RP Hierarchy & Sun / Moon Timing Pinpointer */}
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
                <strong className="text-slate-900">{r.planet}</strong>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2">
              <h4 className="font-bold text-amber-900">{L.sunWin}</h4>
              {(extensions.rp_transit_pinpointer.sun_month_windows || []).length > 0 ? (
                extensions.rp_transit_pinpointer.sun_month_windows!.map((w, idx) => (
                  <div key={idx} className="p-2 rounded bg-white border border-amber-100 flex justify-between">
                    <span className="font-semibold text-slate-900">
                      {w.sign} ({w.sign_lord} / {w.star_lord})
                    </span>
                    <span className="tabular-nums text-amber-900 font-bold">
                      {toLocalizedDigits(w.start_date, language)} – {toLocalizedDigits(w.end_date, language)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">—</p>
              )}
            </div>

            <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-2">
              <h4 className="font-bold text-indigo-900">{L.moonWin}</h4>
              {(extensions.rp_transit_pinpointer.moon_day_windows || []).length > 0 ? (
                extensions.rp_transit_pinpointer.moon_day_windows!.map((w, idx) => (
                  <div key={idx} className="p-2 rounded bg-white border border-indigo-100 flex justify-between">
                    <span className="font-semibold text-slate-900">
                      {w.sign} ({w.sign_lord} / {w.star_lord})
                    </span>
                    <span className="tabular-nums text-indigo-900 font-bold">
                      {toLocalizedDigits(w.start_date, language)} – {toLocalizedDigits(w.end_date, language)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-slate-500">—</p>
              )}
            </div>
          </div>

          {extensions.rp_transit_pinpointer.lagna_hour_rule && (
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
              ⏰ {extensions.rp_transit_pinpointer.lagna_hour_rule}
            </p>
          )}
        </div>
      )}

      {/* 4. Dasha Pravesh Paddhati */}
      {show("pravesh") && (extensions.dasha_pravesh?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-600" />
              <span>{L.praveshTitle}</span>
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">{L.praveshSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {extensions.dasha_pravesh!.map((dp, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  dp.is_current ? "border-amber-400 bg-amber-50/60" : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {dp.md_lord} / {dp.ad_lord}
                  </span>
                  <span className="text-[11px] text-slate-600 tabular-nums">
                    {toLocalizedDigits(dp.start_date, language)} → {toLocalizedDigits(dp.end_date, language)}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-indigo-900">
                  {dp.pravesh_sign} ({dp.pravesh_sign_lord} / {dp.pravesh_star_lord})
                </p>
                <p className="text-[11px] text-slate-700 leading-relaxed">{dp.verdict}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Relative Bhava Rotation */}
      {show("rotations") && (extensions.house_rotations?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-600" />
            <span>{L.rotTitle}</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {extensions.house_rotations!.map((rot) => (
              <div key={rot.pivot_house} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <h4 className="font-bold text-slate-900">{rot.title}</h4>
                <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                  {rot.rows.map((r) => (
                    <div key={r.relative_house} className="p-1.5 rounded bg-white border border-slate-200 text-center">
                      <div className="font-bold text-amber-800">
                        {toLocalizedDigits(r.relative_house, language)}→{toLocalizedDigits(r.natal_house, language)}
                      </div>
                      <div className="text-slate-700 font-semibold truncate">{r.csl}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Special 43-Day Remedies & 9 Planetary Gayatri Mantras */}
      {show("remedies") && extensions.special_remedies_and_gayatri && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-xs space-y-5">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-600" />
            <span>{L.specTitle}</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {(extensions.special_remedies_and_gayatri.protocols || []).map((pr) => (
              <div key={pr.id} className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/40 space-y-1">
                <p className="font-bold text-amber-950 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{pr.title}</span>
                </p>
                <p className="text-[11px] text-slate-700 leading-relaxed">{pr.description}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-indigo-600" />
              <span>{L.gayatriTitle}</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
              {(extensions.special_remedies_and_gayatri.gayatri_9 || []).map((g, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-1">
                  <p className="font-bold text-indigo-950">{g.planet}</p>
                  <p className="font-serif text-[11px] text-slate-800 leading-relaxed">{g.mantra}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
