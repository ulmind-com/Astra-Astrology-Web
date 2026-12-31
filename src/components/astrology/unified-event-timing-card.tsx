"use client";

import * as React from "react";
import { Calendar, CheckCircle2, Sparkles, Target, AlertTriangle } from "lucide-react";
import { PlanetText } from "@/components/astro/planet-text";
import type { UnifiedEventTimingItem } from "@/types";

interface Props {
  items?: UnifiedEventTimingItem[];
  language: "en" | "bn" | "hi";
}

function pick(lang: "en" | "bn" | "hi", en: string, bn: string, hi: string): string {
  return lang === "bn" ? bn : lang === "hi" ? hi : en;
}

export function UnifiedEventTimingCard({ items, language }: Props) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <div className="rounded-3xl border border-amber-200/80 bg-white p-5 sm:p-7 shadow-soft space-y-5">
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-amber-800">
          <Target className="h-3.5 w-3.5" />
          {pick(
            language,
            "Unified KP + Ashtakavarga + Dasha Event Calculator",
            "একীভূত KP + অষ্টকবর্গ + দশা — ইভেন্ট প্রমিস ও সময়সীমা",
            "एकीकृत KP + अष्टकवर्ग + दशा — प्रमुख प्रश्न व समय-सीमा",
          )}
        </span>
        <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1A10]">
          {pick(
            language,
            "Marriage Timing, Govt Job vs Business, Foreign & Asset Windows",
            "আমার বিয়ে কবে? সরকারি চাকরি নাকি ব্যবসা? বিদেশ যাত্রা ও বাড়ি-গাড়ি",
            "विवाह कब होगा? सरकारी नौकरी या व्यापार? विदेश यात्रा व संपत्ति योग",
          )}
        </h3>
        <p className="text-xs text-[#6B4E3D]">
          {pick(
            language,
            "Direct Yes/No verdict and dated windows combining KP Cuspal Sub-Lords, 337-Bindu Ashtakavarga, Vimshottari Dasha & Double Transit.",
            "KP কাস্পাল সাব-লর্ড প্রমিস, অষ্টকবর্গ বিন্দু, ভিমশোত্তরী দশা ও ডাবল-ট্রানজিট মিলিয়ে সরাসরি সিদ্ধান্ত ও তারিখ।",
            "KP कस्पल उपस्वामी, अष्टकवर्ग बिंदु, विंशोत्तरी दशा व डबल-ट्रांजिट से स्पष्ट हाँ/नहीं और समय-सीमा।",
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => {
          const isYes = item.promise_status === "yes";
          const isCond = item.promise_status === "conditional";

          return (
            <div
              key={item.question_key}
              className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                isYes
                  ? "border-emerald-200 bg-emerald-50/25"
                  : isCond
                    ? "border-amber-200 bg-amber-50/30"
                    : "border-rose-200 bg-rose-50/25"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-[#2D1A10]">
                    {item.question_title}
                  </h4>
                  {item.recommendation_tag && (
                    <div className="text-xs font-semibold text-amber-900 mt-0.5">
                      {item.recommendation_tag}
                    </div>
                  )}
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-2xs font-bold shrink-0 ${
                    isYes
                      ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                      : isCond
                        ? "bg-amber-100 text-amber-900 border-amber-300"
                        : "bg-rose-100 text-rose-900 border-rose-300"
                  }`}
                >
                  {isYes ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                  {item.answer_badge} · {item.promise_score}%
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-2xs">
                <span className="rounded-lg bg-white border border-amber-200/80 px-2 py-0.5 font-semibold text-[#2D1A10]">
                  CSL H{item.primary_cusp}: <PlanetText>{item.cuspal_sub_lord_local || item.cuspal_sub_lord}</PlanetText>
                </span>
                {item.sav_strength && (
                  <span className="rounded-lg bg-white border border-amber-200/80 px-2 py-0.5 font-semibold text-[#574133]">
                    SAV: {item.sav_strength}
                  </span>
                )}
                {item.double_transit_active && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 border border-emerald-300 px-2 py-0.5 font-bold text-emerald-900">
                    <Sparkles className="h-3 w-3" />
                    {pick(language, "Double Transit Active", "ডাবল-ট্রানজিট সক্রিয়", "डबल-ट्रांजिट सक्रिय")}
                  </span>
                )}
              </div>

              <p className="text-xs text-[#4A3222] leading-relaxed">{item.summary}</p>

              {Array.isArray(item.timing_windows) && item.timing_windows.length > 0 ? (
                <div className="space-y-1.5 pt-1">
                  <div className="text-2xs font-bold uppercase tracking-wide text-[#6B4E3D] flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {pick(language, "Active Dasha + Transit Windows", "সম্ভাব্য দশা ও গোচর সময়সীমা", "प्रमुख दशा एवं गोचर अवधि")}
                  </div>
                  <div className="space-y-1">
                    {item.timing_windows.map((w, idx) => (
                      <div
                        key={`${w.md_lord}-${w.ad_lord}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/90 border border-amber-200/70 px-2.5 py-1.5 text-2xs"
                      >
                        <span className="font-bold text-[#2D1A10]">
                          <PlanetText>{w.md_lord_local || w.md_lord}</PlanetText> / <PlanetText>{w.ad_lord_local || w.ad_lord}</PlanetText>
                          {w.pd_lord ? (
                            <>
                              {" "}
                              / <PlanetText>{w.pd_lord_local || w.pd_lord}</PlanetText>
                            </>
                          ) : null}
                        </span>
                        <span className="font-mono text-[#574133]">
                          {w.start_date} → {w.end_date}
                          {w.double_transit_overlap ? " ★" : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-white/90 border border-amber-200/70 px-3 py-2 text-xs font-medium text-[#4A3222]">
                  {item.timing_verdict}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
