"use client";

import React from "react";
import {
  Sparkles,
  Compass,
  Heart,
  Shield,
  AlertTriangle,
  Activity,
  Flame,
  Home,
  Armchair,
  CheckCircle2,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface NameVibrationInsightData {
  initial_letter?: string;
  clean_name?: string;
  ruling_graha?: string;
  sound_element?: string;
  archetype_title?: string;
  personality_traits?: string;
  vastu_bedroom_rule?: string;
  seating_posture_rule?: string;
  health_tendency?: string;
  progeny_family_rule?: string;
  behavioral_quirks?: string;
  correction_warning?: string;
  direction_affinity?: string;
  active_sutras?: string[];
  good_sounds?: Array<{
    cluster?: string;
    pattern?: string;
    meaning?: string;
    category?: string;
    power_rating?: string;
  }>;
  bad_sounds?: Array<{
    cluster?: string;
    pattern?: string;
    hazard?: string;
    remedy?: string;
    impact?: string;
  }>;
  sound_score?: number;
}

interface NameVibrationCardProps {
  data?: NameVibrationInsightData | null;
  language?: "bn" | "hi" | "en";
  className?: string;
}

export function NameVibrationCard({
  data,
  language = "bn",
  className,
}: NameVibrationCardProps) {
  if (!data || !data.initial_letter) return null;

  const isBn = language === "bn";
  const isHi = language === "hi";

  // Parse bullet points from personality traits if separated by • or newline
  const traitsList = React.useMemo(() => {
    if (!data.personality_traits) return [];
    return data.personality_traits
      .split(/•|\n/)
      .map((t) => t.trim())
      .filter((t) => t.length > 5);
  }, [data.personality_traits]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-950/20 via-stone-900 to-amber-950/30 p-6 sm:p-8 text-stone-100 shadow-2xl backdrop-blur-sm",
        className
      )}
    >
      {/* Decorative background glow */}
      <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-amber-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 -bottom-16 size-48 rounded-full bg-amber-600/10 blur-3xl" />

      {/* Top Header Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-500/20 pb-5">
        <div className="flex items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-400 text-3xl font-black text-stone-950 shadow-lg shadow-amber-500/30 ring-2 ring-amber-300/40">
            {data.initial_letter}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 border border-amber-500/30">
                <Sparkles className="size-3 text-amber-400" />
                {isBn
                  ? "নামের আদ্যক্ষর ও ব্যক্তিত্ব প্রভাব"
                  : isHi
                  ? "नाम के पहले अक्षर का स्वभाव व प्रभाव"
                  : "Name Vibration & Archetype Insight"}
              </span>
              {data.sound_score && (
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black text-emerald-300 border border-emerald-500/30">
                  {data.sound_score}% {isBn ? "কম্পন শক্তি" : isHi ? "कंपन शक्ति" : "Vibe Index"}
                </span>
              )}
            </div>
            <h3 className="mt-1.5 text-xl sm:text-2xl font-black tracking-tight text-white">
              {data.archetype_title || (isBn ? `অক্ষর '${data.initial_letter}'-এর গভীর ব্যক্তিত্ব` : `Letter '${data.initial_letter}' Archetype`)}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-amber-200/80">
              {isBn
                ? `শাসক গ্রহ: ${data.ruling_graha || "অজানা"} • উপাদান: ${data.sound_element || "আকাশ"} • দিক: ${data.direction_affinity || "পূর্ব"}`
                : isHi
                ? `स्वामी ग्रह: ${data.ruling_graha || "अज्ञात"} • तत्व: ${data.sound_element || "आकाश"} • दिशा: ${data.direction_affinity || "पूर्व"}`
                : `Ruling Planet: ${data.ruling_graha} • Element: ${data.sound_element} • Affinity: ${data.direction_affinity}`}
            </p>
          </div>
        </div>

        {data.clean_name && data.clean_name.length > 1 && (
          <div className="inline-flex self-start sm:self-center items-center gap-2 rounded-xl bg-stone-950/60 px-3.5 py-1.5 border border-amber-500/20">
            <span className="text-[10px] font-bold uppercase text-stone-400">
              {isBn ? "বিশ্লেষিত নাম" : isHi ? "विश्लेषित नाम" : "Subject Name"}:
            </span>
            <span className="text-sm font-black tracking-wide text-amber-300">
              {data.clean_name}
            </span>
          </div>
        )}
      </div>

      {/* Main Grid: Core Traits & Sutras */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Core Personality Traits Card */}
        <div className="rounded-2xl border border-stone-800 bg-stone-950/50 p-5 shadow-inner">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-3">
            <Flame className="size-4 text-amber-400" />
            <span>
              {isBn
                ? "স্বভাব, তেজ ও মৌলিক মনস্তত্ত্ব (Core Psychological Traits)"
                : isHi
                ? "स्वभाव, तेज व मूल व्यक्तित्व (Core Traits)"
                : "Core Personality & Archetype Energy"}
            </span>
          </div>

          {traitsList.length > 0 ? (
            <ul className="space-y-2 text-xs leading-relaxed text-stone-300">
              {traitsList.slice(0, 7).map((trait, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-500 text-sm leading-none shrink-0 mt-0.5">•</span>
                  <span>{trait}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-stone-300 leading-relaxed">
              {data.personality_traits}
            </p>
          )}

          {data.progeny_family_rule && (
            <div className="mt-4 pt-3 border-t border-stone-800/80">
              <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5 mb-1">
                <Heart className="size-3 text-rose-400" />
                {isBn ? "পারিবারিক ভূমিকা ও সম্পর্ক:" : isHi ? "पारिवारिक भूमिका:" : "Family Role:"}
              </span>
              <p className="text-xs text-stone-300 leading-relaxed">
                {data.progeny_family_rule}
              </p>
            </div>
          )}
        </div>

        {/* Ergonomics, Vastu & Active Master Sutras */}
        <div className="space-y-4">
          {/* Vastu & Seating Rules */}
          {(data.vastu_bedroom_rule || data.seating_posture_rule) && (
            <div className="rounded-2xl border border-stone-800 bg-stone-950/50 p-4 shadow-inner">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-2.5">
                <Home className="size-4 text-amber-400" />
                <span>
                  {isBn
                    ? "বাস্তু ও বসার ভঙ্গিমা নির্দেশিকা"
                    : isHi
                    ? "वास्तु व बैठने की स्थिति"
                    : "Vastu & Postural Alignment"}
                </span>
              </div>
              {data.vastu_bedroom_rule && (
                <div className="mb-2 text-xs text-stone-300 leading-relaxed">
                  <span className="font-bold text-amber-200">
                    {isBn ? "বাস্তু শোবার ঘর: " : isHi ? "वास्तु बेडरूम: " : "Vastu: "}
                  </span>
                  {data.vastu_bedroom_rule}
                </div>
              )}
              {data.seating_posture_rule && (
                <div className="text-xs text-stone-300 leading-relaxed">
                  <span className="font-bold text-amber-200 flex items-center gap-1">
                    <Armchair className="size-3 inline text-amber-400" />
                    {isBn ? "বসার মুদ্রা: " : isHi ? "बैठने की मुद्रा: " : "Posture: "}
                  </span>
                  {data.seating_posture_rule}
                </div>
              )}
            </div>
          )}

          {/* Health Vulnerabilities */}
          {data.health_tendency && (
            <div className="rounded-2xl border border-stone-800 bg-stone-950/50 p-4 shadow-inner">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm mb-2">
                <Activity className="size-4 text-rose-400" />
                <span>
                  {isBn
                    ? "শারীরিক দুর্বলতা ও স্বাস্থ্য সতর্কতা"
                    : isHi
                    ? "स्वास्थ्य सावधानी"
                    : "Health Tendencies"}
                </span>
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                {data.health_tendency}
              </p>
            </div>
          )}

          {/* Active Master Sutras */}
          {data.active_sutras && data.active_sutras.length > 0 && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 shadow-inner">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm mb-2.5">
                <Shield className="size-4 text-amber-400" />
                <span>
                  {isBn
                    ? "সক্রিয় শাস্ত্রীয় মাস্টার সূত্র (Active Canonical Sutras)"
                    : isHi
                    ? "सक्रिय प्रामाणिक सूत्र (Master Sutras)"
                    : "Active Canonical Master Sutras"}
                </span>
              </div>
              <div className="space-y-2">
                {data.active_sutras.map((sutra, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-xs leading-relaxed text-amber-100/90 bg-stone-900/60 p-2.5 rounded-xl border border-amber-500/20"
                  >
                    <CheckCircle2 className="size-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{sutra}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sound Vibrations (Auspicious & Inauspicious Sounds) */}
      {((data.good_sounds && data.good_sounds.length > 0) ||
        (data.bad_sounds && data.bad_sounds.length > 0)) && (
        <div className="mt-5 pt-5 border-t border-amber-500/20">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm mb-3">
            <Volume2 className="size-4 text-amber-400" />
            <span>
              {isBn
                ? "নামের অন্তর্গত ধ্বনি তরঙ্গ (Phonetic Sound Vibrations)"
                : isHi
                ? "नाम की ध्वनि तरंगें (Sound Vibrations)"
                : "Phonetic Sound Vibrations"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {data.good_sounds && data.good_sounds.length > 0 && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5">
                <span className="text-[11px] font-black uppercase text-emerald-400 flex items-center gap-1.5 mb-2">
                  <Sparkles className="size-3 text-emerald-400" />
                  {isBn ? "শুভ বিজয় ধ্বনি তরঙ্গ (Victory Sounds):" : "Auspicious Victory Sounds:"}
                </span>
                <div className="space-y-1.5">
                  {data.good_sounds.map((g, idx) => (
                    <div key={idx} className="text-xs text-emerald-200">
                      <strong className="text-emerald-300 tracking-wide font-black mr-1">
                        [{g.cluster || g.pattern}]
                      </strong>
                      <span>{g.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.bad_sounds && data.bad_sounds.length > 0 && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5">
                <span className="text-[11px] font-black uppercase text-rose-400 flex items-center gap-1.5 mb-2">
                  <AlertTriangle className="size-3 text-rose-400" />
                  {isBn ? "প্রতিকূল সংঘাত ধ্বনি ও প্রতিকার:" : "Struggle Phonemes & Remedies:"}
                </span>
                <div className="space-y-1.5">
                  {data.bad_sounds.map((b, idx) => (
                    <div key={idx} className="text-xs text-rose-200">
                      <strong className="text-rose-300 tracking-wide font-black mr-1">
                        [{b.cluster || b.pattern}]
                      </strong>
                      <span>{b.hazard || b.impact || ""}</span>
                      {b.remedy && (
                        <div className="text-[11px] text-amber-200 mt-0.5">
                          ↳ <span className="font-semibold">{isBn ? "প্রতিকার:" : "Remedy:"}</span> {b.remedy}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
