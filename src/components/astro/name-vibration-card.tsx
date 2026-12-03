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
import {
  getLetterProfileI18n,
  getSoundMeaningI18n,
  getLocalizedSutra,
  type VibrationLang,
} from "@/lib/name-vibration-i18n";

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
    category?: string;
  }>;
  sound_score?: number;
}

interface NameVibrationCardProps {
  data?: NameVibrationInsightData | null;
  language?: "bn" | "hi" | "en";
  subjectName?: string | null;
  className?: string;
}

export function NameVibrationCard({
  data,
  language = "bn",
  subjectName,
  className,
}: NameVibrationCardProps) {
  const lang: VibrationLang = (language as VibrationLang) || "bn";
  const isBn = lang === "bn";
  const isHi = lang === "hi";
  const initialLetter = data?.initial_letter || "S";
  const rawTraitsInput = data?.personality_traits;
  const rawActiveSutras = data?.active_sutras;

  // Resolve authentic localized letter details from client canon
  const localized = React.useMemo(() => {
    return getLetterProfileI18n(initialLetter, lang);
  }, [initialLetter, lang]);

  // Parse bullet points from localized personality traits
  const traitsList = React.useMemo(() => {
    const rawText = localized.personality_traits || rawTraitsInput || "";
    return rawText
      .split(/•|\n/)
      .map((t) => t.trim())
      .filter((t) => t.length > 5);
  }, [localized.personality_traits, rawTraitsInput]);

  // Localize active master sutras
  const activeSutras = React.useMemo(() => {
    if (!rawActiveSutras || rawActiveSutras.length === 0) return [];
    return rawActiveSutras.map((s) => getLocalizedSutra(s, lang));
  }, [rawActiveSutras, lang]);

  if (!data || !data.initial_letter) return null;

  const archetypeTitle = localized.archetype_title || data.archetype_title;
  const rulingGraha = localized.ruling_graha || data.ruling_graha;
  const soundElement = localized.sound_element || data.sound_element;
  const directionAffinity = localized.direction_affinity || data.direction_affinity;
  const vastuRule = localized.vastu_bedroom_rule || data.vastu_bedroom_rule;
  const seatingRule = localized.seating_posture_rule || data.seating_posture_rule;
  const healthTendency = localized.health_tendency || data.health_tendency;
  const progenyRule = localized.progeny_family_rule || data.progeny_family_rule;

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
              {archetypeTitle}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-amber-200/80">
              {isBn
                ? `শাসক গ্রহ: ${rulingGraha || "অজানা"} • উপাদান: ${soundElement || "আকাশ"} • দিক: ${directionAffinity || "পূর্ব"}`
                : isHi
                ? `स्वामी ग्रह: ${rulingGraha || "अज्ञात"} • तत्व: ${soundElement || "आकाश"} • दिशा: ${directionAffinity || "पूर्व"}`
                : `Ruling Planet: ${rulingGraha} • Element: ${soundElement} • Affinity: ${directionAffinity}`}
            </p>
          </div>
        </div>

        {(subjectName?.trim() || (data.clean_name && data.clean_name.length > 1)) && (
          <div className="inline-flex self-start sm:self-center items-center gap-2 rounded-xl bg-stone-950/60 px-3.5 py-1.5 border border-amber-500/20">
            <span className="text-[10px] font-bold uppercase text-stone-400">
              {isBn ? "বিশ্লেষিত নাম" : isHi ? "विश्लेषित नाम" : "Subject Name"}:
            </span>
            <span className="text-sm font-black tracking-wide text-amber-300">
              {subjectName?.trim() || data.clean_name}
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
              {traitsList.slice(0, 8).map((trait, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-500 text-sm leading-none shrink-0 mt-0.5">•</span>
                  <span>{trait}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-stone-300 leading-relaxed">
              {localized.personality_traits || data.personality_traits}
            </p>
          )}

          {progenyRule && (
            <div className="mt-4 pt-3 border-t border-stone-800/80">
              <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5 mb-1">
                <Heart className="size-3 text-rose-400" />
                {isBn ? "পারিবারিক ভূমিকা ও সম্পর্ক:" : isHi ? "पारिवारिक भूमिका:" : "Family Role:"}
              </span>
              <p className="text-xs text-stone-300 leading-relaxed">
                {progenyRule}
              </p>
            </div>
          )}
        </div>

        {/* Ergonomics, Vastu & Active Master Sutras */}
        <div className="space-y-4">
          {/* Vastu & Seating Rules */}
          {(vastuRule || seatingRule) && (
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
              {vastuRule && (
                <div className="mb-2 text-xs text-stone-300 leading-relaxed">
                  <span className="font-bold text-amber-200">
                    {isBn ? "বাস্তু শোবার ঘর: " : isHi ? "वास्तु बेडरूम: " : "Vastu: "}
                  </span>
                  {vastuRule}
                </div>
              )}
              {seatingRule && (
                <div className="text-xs text-stone-300 leading-relaxed">
                  <span className="font-bold text-amber-200 flex items-center gap-1">
                    <Armchair className="size-3 inline text-amber-400" />
                    {isBn ? "বসার মুদ্রা: " : isHi ? "बैठने की मुद्रा: " : "Posture: "}
                  </span>
                  {seatingRule}
                </div>
              )}
            </div>
          )}

          {/* Health Vulnerabilities */}
          {healthTendency && (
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
                {healthTendency}
              </p>
            </div>
          )}

          {/* Active Master Sutras */}
          {activeSutras.length > 0 && (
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
                {activeSutras.map((sutra, idx) => (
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
                  {isBn
                    ? "শুভ বিজয় ধ্বনি তরঙ্গ (Victory Sounds):"
                    : isHi
                    ? "शुभ विजय ध्वनि तरंगें (Victory Sounds):"
                    : "Auspicious Victory Sounds:"}
                </span>
                <div className="space-y-2">
                  {data.good_sounds.map((g, idx) => {
                    const soundI18n = getSoundMeaningI18n(g.cluster || g.pattern || "", lang);
                    const meaning = soundI18n?.meaning || g.meaning;
                    return (
                      <div key={idx} className="text-xs text-emerald-200">
                        <strong className="text-emerald-300 tracking-wide font-black mr-1.5">
                          [{g.cluster || g.pattern}]
                        </strong>
                        <span className="leading-relaxed">{meaning}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {data.bad_sounds && data.bad_sounds.length > 0 && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5">
                <span className="text-[11px] font-black uppercase text-rose-400 flex items-center gap-1.5 mb-2">
                  <AlertTriangle className="size-3 text-rose-400" />
                  {isBn
                    ? "প্রতিকূল সংঘাত ধ্বনি ও প্রতিকার:"
                    : isHi
                    ? "प्रतिकूल संघर्ष ध्वनि व उपाय:"
                    : "Struggle Phonemes & Remedies:"}
                </span>
                <div className="space-y-2.5">
                  {data.bad_sounds.map((b, idx) => {
                    const soundI18n = getSoundMeaningI18n(b.cluster || b.pattern || "", lang);
                    const hazard = soundI18n?.hazard || b.hazard || b.impact || "";
                    const remedy = soundI18n?.remedy || b.remedy;
                    return (
                      <div key={idx} className="text-xs text-rose-200">
                        <div className="flex items-start gap-1.5">
                          <strong className="text-rose-300 tracking-wide font-black shrink-0">
                            [{b.cluster || b.pattern}]
                          </strong>
                          <span className="leading-relaxed">{hazard}</span>
                        </div>
                        {remedy && (
                          <div className="text-[11px] text-amber-200 mt-1 pl-1">
                            ↳ <span className="font-semibold">{isBn ? "প্রতিকার:" : isHi ? "उपाय:" : "Remedy:"}</span> {remedy}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
