"use client";

import * as React from "react";
import {
  Activity,
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  Grid3X3,
  Heart,
  HeartPulse,
  KeyRound,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui";
import { numerologyApi } from "@/lib/api";
import type { AstrologyLanguage } from "@/types";
import type {
  CoupleNumerologyResponse,
  MobileAnalysisResponse,
  MobilePinAuditResponse,
  NameAnalysisResponse,
  NumerologyCalculateResponse,
} from "@/types/numerology";

const pick = (lang: AstrologyLanguage, en: string, bn: string, hi: string) =>
  lang === "bn" ? bn : lang === "hi" ? hi : en;

/* -------------------------------------------------------------------------- */
/* 1. DOB Digit Repetitions & Bhagyank Deep Profile                           */
/* -------------------------------------------------------------------------- */
export function NumerologyDobBhagyankPanel({
  data,
  language,
}: {
  data: NumerologyCalculateResponse;
  language: AstrologyLanguage;
}) {
  const { bhagyank, digit_repetitions } = data;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Bhagyank (Destiny) Life Path + Strengths + Karmic Lessons */}
      <div className="lg:col-span-7 rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <h3 className="text-base font-display font-bold text-foreground flex items-center gap-2">
            <Award className="size-4 text-brand-600" />
            {pick(
              language,
              `Bhagyank ${bhagyank.number} (${bhagyank.planet}) — Destiny Blueprint`,
              `ভাগ্যাঙ্ক ${bhagyank.number} (${bhagyank.planet}) — জীবন-পথ ও কর্মফল`,
              `भाग्यांक ${bhagyank.number} (${bhagyank.planet}) — जीवन पथ व कर्मफल`,
            )}
          </h3>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-500/15 text-brand-800 dark:text-brand-300">
            #{bhagyank.number}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-foreground leading-relaxed bg-surface-muted/40 p-3.5 rounded-xl border border-border/60">
          {bhagyank.life_path_summary}
        </p>

        {bhagyank.strengths && bhagyank.strengths.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5" />
              {pick(language, "Core Destiny Strengths", "মূল ভাগ্যশক্তি ও গুণাবলি", "मुख्य भाग्य शक्तियाँ")}
            </div>
            <div className="flex flex-wrap gap-2">
              {bhagyank.strengths.map((s, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-500/10 border border-emerald-500/25 text-emerald-900 dark:text-emerald-200"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {bhagyank.karmic_lessons && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1">
            <div className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <ShieldAlert className="size-3.5 text-amber-600" />
              {pick(language, "Karmic Life Lesson", "কর্মিক জীবন শিক্ষা", "कर्मिक जीवन सीख")}
            </div>
            <p className="text-amber-950/90 dark:text-amber-100 leading-relaxed">
              {bhagyank.karmic_lessons}
            </p>
          </div>
        )}
      </div>

      {/* DOB Digit Repetitions */}
      <div className="lg:col-span-5 rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs space-y-4">
        <div className="border-b border-border/70 pb-3">
          <h3 className="text-base font-display font-bold text-foreground flex items-center gap-2">
            <Layers className="size-4 text-brand-600" />
            {pick(
              language,
              "Birth Grid Digit Repetitions",
              "জন্মতারিখের পুনরাবৃত্ত অঙ্কের প্রভাব",
              "जन्म तिथि में अंकों का दोहराव",
            )}
          </h3>
        </div>
        {digit_repetitions && digit_repetitions.length > 0 ? (
          <div className="space-y-2.5">
            {digit_repetitions.map((rep) => (
              <div
                key={`dob-rep-${rep.digit}`}
                className="p-3 rounded-xl bg-surface-muted/40 border border-border/70 text-xs space-y-1"
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-foreground">
                    {pick(language, `Digit ${rep.digit}`, `সংখ্যা ${rep.digit}`, `अंक ${rep.digit}`)}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-brand-500/20 text-brand-800 dark:text-brand-300 font-mono text-[11px]">
                    {rep.count}x
                  </span>
                </div>
                <p className="text-muted-foreground leading-relaxed text-[11px]">{rep.effect}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            {pick(
              language,
              "Balanced single occurrence across birth digits.",
              "জন্মতারিখের প্রতিটি অঙ্ক সুষমভাবে একবার করে রয়েছে।",
              "जन्म तिथि के सभी अंक संतुलित रूप से एक बार आए हैं।",
            )}
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Active 4th-Tier Sukshma Dasha + 4-Domain & Full 90-Year Cycle           */
/* -------------------------------------------------------------------------- */
export function NumerologyDashaDeepPanel({
  data,
  language,
}: {
  data: NumerologyCalculateResponse;
  language: AstrologyLanguage;
}) {
  const [showSecondCycle, setShowSecondCycle] = React.useState(false);
  const insight = data.active_dasha_insight;
  const fullCycle = data.vedic_numerology?.dasha_cycle || [];
  const visibleCycle = showSecondCycle ? fullCycle : fullCycle.slice(0, 9);

  return (
    <div className="space-y-6">
      {insight && (
        <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-amber-500/5 via-surface to-surface p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 pb-3">
            <div>
              <h4 className="text-base font-display font-bold text-foreground flex items-center gap-2">
                <Activity className="size-4 text-amber-600" />
                {pick(
                  language,
                  "4-Tier Sukshma Dasha (SD) & Active Pair Outlook",
                  "৪-স্তরের সূক্ষ্ম দশা (ঘণ্টা-ভিত্তিক) ও ৪-ক্ষেত্রীয় পূর্বাভাস",
                  "4-स्तरीय सूक्ष्म दशा (घंटे) एवं 4-क्षेत्रीय भविष्यफल",
                )}
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                {insight.four_domains.pair_title}
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs font-bold text-amber-900 dark:text-amber-200">
              {insight.synergy_band_label}
            </div>
          </div>

          {/* 4th Tier Sukshma Dasha Pill */}
          <div className="p-3.5 rounded-xl bg-surface border border-border/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-500 text-ink-950 font-black text-[11px]">
                SD
              </span>
              <span className="font-bold text-foreground">
                {insight.sd.planet} (#{insight.sd.number})
              </span>
              <span className="text-muted-foreground">• {insight.sd.duration_hours}h</span>
            </div>
            <div className="font-mono font-semibold text-foreground">
              {insight.sd.start_datetime} ➔ {insight.sd.end_datetime}
            </div>
          </div>

          {/* 4 Domain Readings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-surface border border-border/70 space-y-1">
              <div className="font-bold text-foreground flex items-center gap-1.5">
                <Briefcase className="size-3.5 text-brand-600" />
                {pick(language, "Career", "কর্মজীবন", "करियर")}
              </div>
              <p className="text-muted-foreground leading-relaxed">{insight.four_domains.career}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border/70 space-y-1">
              <div className="font-bold text-foreground flex items-center gap-1.5">
                <TrendingUp className="size-3.5 text-emerald-600" />
                {pick(language, "Business & Finance", "ব্যবসা ও অর্থ", "व्यापार व वित्त")}
              </div>
              <p className="text-muted-foreground leading-relaxed">{insight.four_domains.business}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border/70 space-y-1">
              <div className="font-bold text-foreground flex items-center gap-1.5">
                <Heart className="size-3.5 text-rose-500" />
                {pick(language, "Relationships & Marriage", "সম্পর্ক ও দাম্পত্য", "रिश्ते व विवाह")}
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {insight.four_domains.relationships}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-border/70 space-y-1">
              <div className="font-bold text-foreground flex items-center gap-1.5">
                <HeartPulse className="size-3.5 text-sky-600" />
                {pick(language, "Health & Vitality", "স্বাস্থ্য ও সচেতনতা", "स्वास्थ्य सावधानी")}
              </div>
              <p className="text-muted-foreground leading-relaxed">{insight.four_domains.health}</p>
            </div>
          </div>

          {/* 9-Slot Hourly Sukshma Dasha Schedule inside active PD */}
          {insight.sd_schedule && insight.sd_schedule.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-amber-600" />
                {pick(
                  language,
                  "All 9 Hourly Sukshma Dasha Windows (Active PD)",
                  "চলতি প্রত্যন্তর্দশার ৯টি ঘণ্টা-ভিত্তিক সূক্ষ্ম দশা সূচি",
                  "सक्रिय प्रत्यंतर्दशा की 9 घंटे-वार सूक्ष्म दशा विंडो",
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                {insight.sd_schedule.map((slot, idx) => (
                  <div
                    key={`sdslot-${idx}`}
                    className={`p-2.5 rounded-xl border space-y-0.5 ${
                      slot.is_current
                        ? "bg-amber-500/15 border-amber-500/50 font-semibold"
                        : "bg-surface/80 border-border/70"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground">
                        #{slot.number} {slot.planet}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border/70">
                        {slot.relation} · {slot.duration_hours}h
                      </span>
                    </div>
                    <div className="font-mono text-[10px] text-muted-foreground">
                      {slot.start_datetime} → {slot.end_datetime}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Full 90-Year 2-Cycle Vedic Mahadasha Toggle */}
      {fullCycle.length > 9 && (
        <div className="rounded-2xl border border-border/80 bg-surface p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <Compass className="size-4 text-brand-600" />
                {pick(
                  language,
                  "90-Year Two-Cycle Life Timeline (0–45y & 45–90y)",
                  "৯০-বছরের পূর্ণ দ্বি-চক্র জীবন টাইমলাইন (০–৪৫ ও ৪৫–৯০ বছর)",
                  "90-वर्षीय पूर्ण द्वि-चक्र जीवन समयरेखा (0–45 व 45–90 वर्ष)",
                )}
              </h4>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setShowSecondCycle((v) => !v)}
              className="text-xs font-bold cursor-pointer"
            >
              {showSecondCycle
                ? pick(language, "Show Cycle 1 Only (1–45y)", "শুধু ১ম চক্র (১–৪৫ বছর)", "केवल प्रथम चक्र (1–45 वर्ष)")
                : pick(language, `Show All ${fullCycle.length} Periods (0–90y)`, `পূর্ণ ৯০ বছরের সব দশা দেখুন`, `पूर्ण 90 वर्ष की सभी दशाएँ देखें`)}
            </Button>
          </div>
          {showSecondCycle && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2">
              {visibleCycle.slice(9).map((md, idx) => {
                const pName = language === "bn" ? md.planet_bn : language === "hi" ? md.planet_hi : md.planet_en;
                return (
                  <div
                    key={`cycle2-${idx}`}
                    className={`p-3 rounded-xl border text-xs space-y-1 ${
                      md.is_current
                        ? "bg-amber-500/15 border-amber-500/50"
                        : "bg-surface-muted/40 border-border/70"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        {pName} (#{md.number})
                      </span>
                      <span className="text-[11px] font-mono">
                        {md.duration_years} {pick(language, "yrs", "বছর", "वर्ष")}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-muted-foreground">
                      {md.start_date} ➔ {md.end_date}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Name 4-Component Harmony, Root Eligibility & Calling Names              */
/* -------------------------------------------------------------------------- */
export function NumerologyNameAdvancedPanel({
  nameAnalysis,
  language,
}: {
  nameAnalysis: NameAnalysisResponse;
  language: AstrologyLanguage;
}) {
  const { component_breakdown, name_number_eligibility, calling_names_analyses } = nameAnalysis;
  if (
    !component_breakdown?.length &&
    !name_number_eligibility &&
    !calling_names_analyses?.length
  ) {
    return null;
  }

  return (
    <div className="space-y-5 pt-4 border-t border-border/70">
      {name_number_eligibility && (
        <div className="p-3.5 rounded-xl bg-brand-500/10 border border-brand-500/30 text-xs space-y-1">
          <div className="font-bold text-brand-900 dark:text-brand-300 flex items-center gap-1.5">
            <UserCheck className="size-4 text-brand-600" />
            {pick(
              language,
              "Root & Compound Name Eligibility Rule",
              "নাম-সংখ্যা যোগ্যতা ও কম্পাউন্ড বিচার",
              "नाम-अंक पात्रता एवं कम्पाउंड नियम",
            )}
          </div>
          <p className="text-foreground leading-relaxed">{name_number_eligibility}</p>
        </div>
      )}

      {component_breakdown && component_breakdown.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="size-4 text-brand-600" />
            {pick(
              language,
              "4-Tier Name Component Breakdown (Initials / First / Middle / Surname)",
              "নামের অংশভিত্তিক চ্যালডিয়ান বিশ্লেষণ (আদ্যক্ষর / প্রথম / মধ্য / পদবি)",
              "नाम के भागों का कैल्डियन विश्लेषण (प्रथमाक्षर / प्रथम / मध्य / उपनाम)",
            )}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {component_breakdown.map((comp, idx) => (
              <div
                key={`comp-${idx}`}
                className="p-3 rounded-xl bg-surface-muted/40 border border-border/70 text-xs space-y-1"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {comp.role}
                </div>
                <div className="font-bold text-sm text-foreground">{comp.text}</div>
                <div className="flex items-center justify-between pt-1 border-t border-border/50">
                  <span className="font-mono text-[11px] font-bold">
                    {comp.compound} → {comp.root}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-surface border border-border/70 text-[10px] font-semibold">
                    {comp.harmony}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {calling_names_analyses && calling_names_analyses.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="size-4 text-amber-600" />
            {pick(
              language,
              "Actual Calling Names / Nicknames Vibration",
              "ব্যবহৃত ডাকনামগুলির স্বতন্ত্র স্পন্দন বিচার",
              "पुकारू नामों (Nicknames) का कंपन विश्लेषण",
            )}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {calling_names_analyses.map((cnItem, idx) => (
              <div
                key={`cn-${idx}`}
                className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-foreground">{cnItem.calling_name}</span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-950 dark:text-amber-200 font-bold text-[10px]">
                    {cnItem.compound_number} → {cnItem.single_number}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-brand-700 dark:text-brand-400">
                  {cnItem.compound_name}
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                  <span>{cnItem.harmony_with_mulank}</span>
                  <span className="font-mono font-bold">{cnItem.sound_vibration_score}/100</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Mobile Sepharial Grid, 4th Aspects, PINs, Charging Dir, Remedies        */
/* -------------------------------------------------------------------------- */
const SEPHARIAL_ORDER = [3, 1, 9, 6, 7, 5, 2, 8, 4];

export function NumerologyMobileAdvancedPanel({
  mobile,
  language,
  mulank = 1,
  bhagyank = 1,
  birthDate = "",
}: {
  mobile: MobileAnalysisResponse;
  language: AstrologyLanguage;
  mulank?: number;
  bhagyank?: number;
  birthDate?: string;
}) {
  const [pinInput, setPinInput] = React.useState("");
  const [pinLoading, setPinLoading] = React.useState(false);
  const [pinAudit, setPinAudit] = React.useState<MobilePinAuditResponse | null>(null);

  const handleAuditPin = async () => {
    const clean = pinInput.replace(/\D/g, "");
    if (clean.length < 4 || clean.length > 6) {
      toast.error(
        pick(
          language,
          "Enter a 4 or 6-digit Mobile / ATM PIN.",
          "৪ বা ৬ অঙ্কের সঠিক মোবাইল / ATM পিন দিন।",
          "4 या 6 अंकों का वैध मोबाइल / ATM पिन दर्ज करें।",
        ),
      );
      return;
    }
    setPinLoading(true);
    try {
      const res = await numerologyApi.pinAudit({
        pin: clean,
        mulank,
        bhagyank,
        birth_date: birthDate || undefined,
        language,
      });
      if (res) setPinAudit(res);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to audit PIN.");
    } finally {
      setPinLoading(false);
    }
  };

  return (
    <div className="space-y-6 pt-4 border-t border-border/70">
      {/* Mulank & Bhagyank Compatibility + Last-6 / Last-2 + Charging Dir */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/70 space-y-1">
          <div className="text-[11px] font-semibold text-muted-foreground">
            {pick(language, "Mulank Compatibility", "মূলাঙ্কের সাথে সামঞ্জস্য", "मूलांक के साथ तालमेल")}
          </div>
          <div className="font-bold text-foreground">{mobile.mulank_compatibility}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/70 space-y-1">
          <div className="text-[11px] font-semibold text-muted-foreground">
            {pick(language, "Bhagyank Compatibility", "ভাগ্যাঙ্কের সাথে সামঞ্জস্য", "भाग्यांक के साथ तालमेल")}
          </div>
          <div className="font-bold text-foreground">{mobile.bhagyank_compatibility}</div>
        </div>
        {mobile.charging_direction && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
            <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1">
              <Compass className="size-3.5" />
              {pick(language, "Lucky Charging Direction", "ফোন চার্জের শুভ দিক", "फ़ोन चार्जिंग की शुभ दिशा")}
            </div>
            <div className="font-bold text-foreground">{mobile.charging_direction}</div>
          </div>
        )}
      </div>

      {/* Last 6 & Last 2 Rules */}
      {(mobile.last_six_summary || mobile.last_two_digits_alert) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {mobile.last_six_summary && (
            <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/70 leading-relaxed">
              <span className="font-bold text-brand-700 dark:text-brand-400 block mb-1">
                {pick(language, "Last-6 Impact Weightage", "শেষ ৬ ডিজিটের মুখ্য প্রভাব", "अंतिम 6 अंकों का प्रभाव")}
              </span>
              {mobile.last_six_summary}
            </div>
          )}
          {mobile.last_two_digits_alert && (
            <div className="p-3.5 rounded-xl bg-surface-muted/40 border border-border/70 leading-relaxed">
              <span className="font-bold text-amber-700 dark:text-amber-400 block mb-1">
                {pick(language, "Last-2 Trailing Zero Audit", "শেষ ২ ডিজিটের শূন্য পরীক্ষা", "अंतिम 2 अंकों की शून्य जाँच")}
              </span>
              {mobile.last_two_digits_alert}
            </div>
          )}
        </div>
      )}

      {/* Sepharial 3x3 Grid + DOB Missing Compensation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-4 rounded-xl bg-surface-muted/30 border border-border/80 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <Grid3X3 className="size-4 text-brand-600" />
              {pick(language, "Sepharial 3×3 Mobile Grid", "সেফারিয়াল ৩×৩ মোবাইল গ্রিড", "सेफरियल 3×3 मोबाइल ग्रिड")}
            </h4>
            <span className="text-[11px] font-mono text-muted-foreground">3-1-9 / 6-7-5 / 2-8-4</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {SEPHARIAL_ORDER.map((d) => {
              const cnt = mobile.sepharial_grid?.[String(d)] || 0;
              return (
                <div
                  key={`sep-${d}`}
                  className={`rounded-xl p-2.5 border text-center ${
                    cnt > 0
                      ? "bg-brand-500/15 border-brand-500/40 font-bold text-foreground"
                      : "bg-surface/50 border-border/50 opacity-45 text-muted-foreground"
                  }`}
                >
                  <div className="text-lg font-serif">{cnt > 0 ? String(d).repeat(cnt) : d}</div>
                  <div className="text-[10px] font-mono">
                    {cnt > 0 ? `${cnt}x` : pick(language, "absent", "নেই", "नहीं")}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {mobile.missing_dob_compensation && (
            <div className="p-4 rounded-xl bg-surface-muted/35 border border-border/75 space-y-2.5 text-xs">
              <div className="font-bold text-foreground flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-emerald-600" />
                {pick(
                  language,
                  "DOB Missing-Digit Mobile Compensation",
                  "জন্ম-গ্রিডের শূন্যস্থান পূরণকারী মোবাইল অঙ্ক",
                  "जन्म ग्रिड के लुप्त अंकों की मोबाइल से पूर्ति",
                )}
              </div>
              <p className="text-muted-foreground">{mobile.missing_dob_compensation.summary}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {mobile.missing_dob_compensation.filled_by_mobile.map((d) => (
                  <span
                    key={`fill-${d}`}
                    className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold"
                  >
                    + {d} {pick(language, "(Filled)", "(পূরণ)", "(पूर्ण)")}
                  </span>
                ))}
                {mobile.missing_dob_compensation.still_missing.map((d) => (
                  <span
                    key={`miss-${d}`}
                    className="px-2.5 py-0.5 rounded-full bg-surface border border-border/80 text-muted-foreground"
                  >
                    {d} {pick(language, "(Still Missing)", "(বাকি)", "(शेष)")}
                  </span>
                ))}
              </div>
            </div>
          )}

          {mobile.lucky_pins && mobile.lucky_pins.length > 0 && (
            <div className="p-4 rounded-xl bg-brand-500/10 border border-brand-500/30 space-y-2.5 text-xs">
              <div className="font-bold text-brand-900 dark:text-brand-300 flex items-center gap-1.5">
                <KeyRound className="size-4 text-brand-600" />
                {pick(
                  language,
                  "Lucky 4-Digit & 6-Digit Mobile / ATM PIN Suggestions",
                  "শুভ ৪-অঙ্ক ও ৬-অঙ্কের মোবাইল / ATM পিন",
                  "शुभ 4-अंकीय व 6-अंकीय मोबाइल / ATM पिन सुझाव",
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {mobile.lucky_pins.map((pin) => (
                  <div key={`pin-${pin.length}`} className="p-2.5 rounded-lg bg-surface border border-border/80">
                    <div className="flex items-center justify-between font-bold">
                      <span className="font-mono text-base tracking-widest text-foreground">
                        {pin.pin_suggestion}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-brand-500/20 text-brand-800 dark:text-brand-300">
                        Root {pin.root_total}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">{pin.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Warnings & 22/44/77/88/99 Repetitions */}
      {(mobile.warnings_avoid.length > 0 || mobile.digit_repetitions.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {mobile.warnings_avoid.length > 0 && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 space-y-2">
              <div className="font-bold text-red-700 dark:text-red-300 flex items-center gap-1.5">
                <ShieldAlert className="size-4" />
                {pick(language, "Avoid Pairs & Critical Alerts", "সতর্কতা ও বর্জনীয় কম্বিনেশন", "सावधानी व परिहार्य संयोजन")}
              </div>
              <ul className="space-y-1 list-disc list-inside text-red-900/90 dark:text-red-200">
                {mobile.warnings_avoid.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}
          {mobile.digit_repetitions.length > 0 && (
            <div className="p-4 rounded-xl bg-surface-muted/40 border border-border/75 space-y-2">
              <div className="font-bold text-foreground flex items-center gap-1.5">
                <Zap className="size-4 text-amber-600" />
                {pick(language, "Repeated Digit Rules (11–99)", "মোবাইলে অঙ্ক পুনরাবৃত্তির ফল", "मोबाइल अंक दोहराव नियम")}
              </div>
              <div className="space-y-1.5">
                {mobile.digit_repetitions.map((r) => (
                  <div key={`mrep-${r.digit}`} className="text-[11px] leading-relaxed">
                    <span className="font-bold text-foreground">
                      {String(r.digit).repeat(Math.min(3, r.count))} ({r.count}x):{" "}
                    </span>
                    <span className="text-muted-foreground">{r.effect}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4th Aspects */}
      {mobile.fourth_aspects && mobile.fourth_aspects.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {pick(
              language,
              "Sepharial 4th Aspects (Hidden Cross-Digit Influences)",
              "সেফারিয়াল ৪র্থ দৃষ্টি (অঙ্কগুলির পরস্পরের ওপর সূক্ষ্ম প্রভাব)",
              "सेफरियल चौथी दृष्टि (4th Aspects)",
            )}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {mobile.fourth_aspects.map((asp, idx) => (
              <div key={`asp-${idx}`} className="p-3 rounded-xl bg-surface-muted/40 border border-border/70 text-xs space-y-1">
                <div className="font-bold text-brand-700 dark:text-brand-400">
                  {asp.pair_code} ({asp.from_digit} → {asp.to_digit})
                </div>
                <p className="text-[11px] text-muted-foreground">{asp.meaning}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profession Affinity & Remedial Injections */}
      {(mobile.profession_affinity.length > 0 || mobile.remedial_injections.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {mobile.profession_affinity.length > 0 && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-2">
              <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <Briefcase className="size-4" />
                {pick(language, "Profession Affinity", "এই নম্বরের সহায়ক পেশা", "सहायक व्यवसाय क्षेत्र")}
              </div>
              <ul className="space-y-1 list-disc list-inside text-emerald-950/90 dark:text-emerald-100">
                {mobile.profession_affinity.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </div>
          )}
          {mobile.remedial_injections.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
              <div className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles className="size-4" />
                {pick(language, "Mobile Remedial Injections", "মোবাইল নম্বরের প্রতিকার ও পরামর্শ", "मोबाइल अंक सुधार उपाय")}
              </div>
              <ul className="space-y-1 list-disc list-inside text-amber-950/90 dark:text-amber-100">
                {mobile.remedial_injections.map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Existing PIN Auditor + Purpose PIN Library + Switching Protocol (`03.pdf` pp.149, 169-176) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
        <div className="lg:col-span-6 p-4 rounded-xl bg-surface-muted/40 border border-border/80 space-y-3">
          <div className="font-bold text-foreground flex items-center gap-1.5">
            <KeyRound className="size-4 text-brand-600" />
            {pick(
              language,
              "Audit Your Existing 4 / 6-Digit Mobile or ATM PIN",
              "আপনার বর্তমান ৪ / ৬-অঙ্কের মোবাইল বা ATM পিন যাচাই করুন",
              "अपना वर्तमान 4 / 6-अंकीय मोबाइल या ATM पिन जाँचें",
            )}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
              placeholder={pick(language, "e.g. 3569 or 5151", "যেমন 3569 বা 5151", "जैसे 3569 या 5151")}
              className="flex-1 bg-surface border border-border/80 rounded-xl px-3 py-1.5 text-sm font-mono text-foreground"
            />
            <Button type="button" size="sm" onClick={handleAuditPin} disabled={pinLoading} className="font-bold text-ink-950 cursor-pointer">
              {pinLoading ? "..." : pick(language, "Audit PIN", "যাচাই করুন", "जाँचें")}
            </Button>
          </div>
          {pinAudit && (
            <div
              className={`p-3 rounded-xl border space-y-1.5 ${
                pinAudit.is_auspicious
                  ? "bg-emerald-500/10 border-emerald-500/35"
                  : "bg-red-500/10 border-red-500/35"
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>
                  PIN {pinAudit.pin} (Total {pinAudit.total_sum} → Root {pinAudit.root_total})
                </span>
                <span className="px-2 py-0.5 rounded bg-surface text-[10px] border border-border/70">
                  {pinAudit.status}
                </span>
              </div>
              <ul className="space-y-0.5 list-disc list-inside text-[11px] text-muted-foreground">
                {pinAudit.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          {mobile.purpose_pins && mobile.purpose_pins.length > 0 && (
            <div className="pt-2 space-y-1.5">
              <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                {pick(language, "Purpose-Matched PIN Blueprints (03.pdf)", "উদ্দেশ্যভিত্তিক শুভ পিন তালিকা", "उद्देश्य अनुसार शुभ पिन")}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {mobile.purpose_pins.map((pp, idx) => (
                  <span
                    key={`pp-${idx}`}
                    className={`px-2 py-1 rounded-lg border text-[11px] ${
                      pp.friendly_for_mulank
                        ? "bg-emerald-500/10 border-emerald-500/30 text-foreground"
                        : "bg-surface border-border/70 text-muted-foreground"
                    }`}
                  >
                    <strong>{pp.purpose}:</strong> {pp.pins.join("/")}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {mobile.switching_protocol && mobile.switching_protocol.length > 0 && (
          <div className="lg:col-span-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
            <div className="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="size-4" />
              {pick(
                language,
                "Protocol for Switching to a New Mobile Number (03.pdf p.149)",
                "নতুন মোবাইল নম্বরে পরিবর্তনের প্রোটোকল (০৩.পিডিএফ পৃ.১৪৯)",
                "नया मोबाइल नंबर अपनाने का प्रोटोकॉल (03.pdf पृ.149)",
              )}
            </div>
            <ul className="space-y-1.5 text-amber-950/90 dark:text-amber-100 leading-relaxed">
              {mobile.switching_protocol.map((step, i) => (
                <li key={`sw-${i}`}>{step}</li>
              ))}
            </ul>
            {mobile.dob_unknown_note && (
              <div className="p-2.5 rounded-lg bg-surface/80 border border-amber-500/30 text-[11px] font-medium">
                {mobile.dob_unknown_note}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Couple / Partner Numerology Compatibility Tab                           */
/* -------------------------------------------------------------------------- */
export function CoupleNumerologySection({
  defaultName = "",
  defaultDob = "",
  language = "bn",
}: {
  defaultName?: string;
  defaultDob?: string;
  language?: AstrologyLanguage;
}) {
  const [p1NameOverride, setP1NameOverride] = React.useState<string | null>(null);
  const [p1DobOverride, setP1DobOverride] = React.useState<string | null>(null);
  const p1Name = p1NameOverride ?? (defaultName || "Rahul Sharma");
  const p1Dob = p1DobOverride ?? (defaultDob || "1990-05-30");
  const [p2Name, setP2Name] = React.useState("Priya Das");
  const [p2Dob, setP2Dob] = React.useState("1992-08-14");
  const [coupleProfession, setCoupleProfession] = React.useState<string>("business");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<CoupleNumerologyResponse | null>(null);

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!p1Name.trim() || !p1Dob || !p2Name.trim() || !p2Dob) {
      toast.error(
        pick(
          language,
          "Enter both partners' names and birth dates.",
          "উভয় সঙ্গীর নাম ও জন্মতারিখ প্রদান করুন।",
          "दोनों भागीदारों के नाम और जन्म तिथि दर्ज करें।",
        ),
      );
      return;
    }
    setLoading(true);
    try {
      const res = await numerologyApi.compatibility({
        partner_a_name: p1Name.trim(),
        partner_a_dob: p1Dob,
        partner_b_name: p2Name.trim(),
        partner_b_dob: p2Dob,
        profession: coupleProfession || undefined,
        language,
      });
      if (res) {
        setResult(res);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to compute couple numerology.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs space-y-4">
        <div className="border-b border-border/70 pb-3">
          <h3 className="text-base font-display font-bold text-foreground flex items-center gap-2">
            <Users className="size-4 text-rose-500" />
            {pick(
              language,
              "Partner / Couple Numerology Synastry",
              "পার্টনার ও দাম্পত্য সংখ্যাতত্ত্ব ম্যাচিং (Couple Synastry)",
              "पार्टनर / दांपत्य अंक ज्योतिष मिलान",
            )}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {pick(
              language,
              "Matches Mulank/Bhagyank 9x9 planetary friendship and mutual Vedic Grid missing-digit completion.",
              "উভয়ের মূলাঙ্ক/ভাগ্যাঙ্ক মৈত্রী এবং বৈদিক গ্রিডের শূন্যস্থান পারস্পরিক পূরণ বিচার।",
              "मूलांक/भाग्यांक मैत्री व वैदिक ग्रिड के लुप्त अंकों की पारस्परिक पूर्ति की जाँच।",
            )}
          </p>
        </div>

        <form onSubmit={handleEvaluate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
            <div>
              <label className="block font-semibold text-foreground-muted mb-1">
                {pick(language, "Partner 1 Name", "সঙ্গী ১-এর নাম", "पार्टनर 1 का नाम")}
              </label>
              <input
                type="text"
                value={p1Name}
                onChange={(e) => setP1NameOverride(e.target.value)}
                required
                className="w-full bg-surface border border-border/80 rounded-xl px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block font-semibold text-foreground-muted mb-1">
                {pick(language, "Partner 1 DOB", "সঙ্গী ১-এর জন্মতারিখ", "पार्टनर 1 जन्म तिथि")}
              </label>
              <input
                type="date"
                value={p1Dob}
                onChange={(e) => setP1DobOverride(e.target.value)}
                required
                className="w-full bg-surface border border-border/80 rounded-xl px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block font-semibold text-foreground-muted mb-1">
                {pick(language, "Partner 2 Name", "সঙ্গী ২-এর নাম", "पार्टनर 2 का नाम")}
              </label>
              <input
                type="text"
                value={p2Name}
                onChange={(e) => setP2Name(e.target.value)}
                required
                className="w-full bg-surface border border-border/80 rounded-xl px-3 py-2 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="block font-semibold text-foreground-muted mb-1">
                {pick(language, "Partner 2 DOB", "সঙ্গী ২-এর জন্মতারিখ", "पार्टनर 2 जन्म तिथि")}
              </label>
              <input
                type="date"
                value={p2Dob}
                onChange={(e) => setP2Dob(e.target.value)}
                required
                className="w-full bg-surface border border-border/80 rounded-xl px-3 py-2 text-sm text-foreground"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={coupleProfession}
              onChange={(e) => setCoupleProfession(e.target.value)}
              className="h-9 px-3 rounded-xl border border-border/80 bg-surface text-xs text-foreground"
            >
              <option value="marriage">{pick(language, "Marriage & Domestic Peace", "দাম্পত্য ও সংসার শান্তি", "विवाह एवं परिवार")}</option>
              <option value="business">{pick(language, "Joint Business / Finance", "যৌথ ব্যবসা / অর্থ", "संयुक्त व्यापार")}</option>
              <option value="it">{pick(language, "IT / Engineering", "আইটি / প্রযুক্তি", "आईटी / इंजीनियरिंग")}</option>
              <option value="medicine">{pick(language, "Medical / Healthcare", "চিকিৎসা", "चिकित्सा")}</option>
              <option value="lawyer">{pick(language, "Law / Advisory", "আইন / পরামর্শ", "कानून / सलाहकार")}</option>
              <option value="real_estate">{pick(language, "Real Estate / Property", "রিয়েল এস্টেট", "रियल एस्टेट")}</option>
              <option value="education">{pick(language, "Education / Teaching", "শিক্ষা / অধ্যাপনা", "शिक्षा")}</option>
            </select>

            <Button type="submit" disabled={loading} variant="primary" className="font-bold text-ink-950 cursor-pointer">
              {loading
                ? pick(language, "Checking...", "যাচাই হচ্ছে...", "जाँच हो रही है...")
                : pick(language, "Check Couple Compatibility", "দাম্পত্য সামঞ্জস্য দেখুন", "अनुकूलता जाँचें")}
            </Button>
          </div>
        </form>
      </div>

      {result && (
        <div className="rounded-2xl border border-rose-500/30 bg-surface p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-4">
            <div>
              <div className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                {result.verdict}
              </div>
              <h4 className="text-xl font-serif font-black text-foreground mt-1">
                {result.partner_a.name} &amp; {result.partner_b.name}
              </h4>
            </div>
            <div className="px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-center">
              <div className="text-2xl font-serif font-black text-rose-700 dark:text-rose-300">
                {result.compatibility_score}/100
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-surface-muted/40 border border-border/70">
              <div className="text-muted-foreground font-semibold">Mulank Harmony</div>
              <div className="font-bold text-foreground mt-0.5">{result.mulank_relation}</div>
            </div>
            <div className="p-3 rounded-xl bg-surface-muted/40 border border-border/70">
              <div className="text-muted-foreground font-semibold">Bhagyank Harmony</div>
              <div className="font-bold text-foreground mt-0.5">{result.bhagyank_relation}</div>
            </div>
            <div className="p-3 rounded-xl bg-surface-muted/40 border border-border/70">
              <div className="text-muted-foreground font-semibold">Name Root Harmony</div>
              <div className="font-bold text-foreground mt-0.5">{result.name_relation}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
              <div className="font-bold text-emerald-800 dark:text-emerald-300">
                {result.partner_b.name} → {result.partner_a.name}
              </div>
              <div className="text-muted-foreground">
                {pick(language, "Fills missing digits:", "যে অনুপস্থিত অঙ্ক পূরণ করেন:", "लुप्त अंकों की पूर्ति:")}{" "}
                <strong>{result.partner_b_fills_a_missing.join(", ") || "—"}</strong>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
              <div className="font-bold text-emerald-800 dark:text-emerald-300">
                {result.partner_a.name} → {result.partner_b.name}
              </div>
              <div className="text-muted-foreground">
                {pick(language, "Fills missing digits:", "যে অনুপস্থিত অঙ্ক পূরণ করেন:", "लुप्त अंकों की पूर्ति:")}{" "}
                <strong>{result.partner_a_fills_b_missing.join(", ") || "—"}</strong>
              </div>
            </div>
          </div>

          {result.profession_note && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-medium text-amber-950 dark:text-amber-100">
              {result.profession_note}
            </div>
          )}

          <p className="text-xs sm:text-sm text-foreground leading-relaxed bg-surface-muted/40 p-3.5 rounded-xl border border-border/70">
            {result.summary}
          </p>
        </div>
      )}
    </div>
  );
}
