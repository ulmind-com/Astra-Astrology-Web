"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Phone,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui";
import { numerologyApi } from "@/lib/api";
import type { MobileCorrectionResponse } from "@/types/numerology";
import type { AstrologyLanguage } from "@/types";
import { pick } from "@/lib/pick-language";

const UI_COPY = {
  en: {
    title: "Mobile Number Correction & Lucky Digits Generator",
    subtitle:
      "Keep your mobile prefix and upgrade your last 4 or 6 digits to remove malefic pairs (14, 16, 18, 28, 48) & align with your Mulank and Bhagyank.",
    mobileLabel: "Current 10-digit Mobile Number",
    profLabel: "Profession",
    goalLabel: "Target Goal",
    btn: "Generate Corrected Numbers",
    btnBusy: "Analyzing & Optimizing...",
    issuesTitle: "Issues Found in Current Number",
    suggestionsTitle: "Top Recommended Corrected Mobile Numbers",
    nonChangeTitle: "Remedies If You Keep Current Number",
    switchTitle: "Safe Number-Switching Protocol (21–43 Days)",
    needsFix: "Correction Advised",
    alreadyGood: "Already Favorable (Backup Options)",
    last4: "Last 4 Changed",
    last6: "Last 6 Changed",
    sum: "Sum",
    root: "Root",
    missingFilled: "Fills DOB Gaps:",
  },
  bn: {
    title: "মোবাইল নম্বর সংশোধন ও শুভ নম্বর জেনারেটর",
    subtitle:
      "আপনার নম্বরের শুরুর ডিজিট রেখে শেষ ৪ বা ৬ ডিজিট পরিবর্তন করে অশুভ জোড়া (১৪, ১৬, ১৮, ২৮, ৪৮) বাদ দিন এবং মূলাঙ্ক-ভাগ্যাঙ্কের সাথে মেলান।",
    mobileLabel: "বর্তমান ১০ অঙ্কের মোবাইল নম্বর",
    profLabel: "পেশা",
    goalLabel: "মূল লক্ষ্য",
    btn: "শুভ সংশোধিত নম্বর তৈরি করুন",
    btnBusy: "হিসাব হচ্ছে...",
    issuesTitle: "বর্তমান নম্বরে ধরা পড়া সমস্যা",
    suggestionsTitle: "সেরা শুভ সংশোধিত মোবাইল নম্বর সাজেশন",
    nonChangeTitle: "সিম বদলাতে না পারলে করণীয় প্রতিকার",
    switchTitle: "নতুন নম্বরে পরিবর্তনের প্রোটোকল (২১–৪৩ দিন)",
    needsFix: "সংশোধন প্রয়োজন",
    alreadyGood: "নম্বরটি শুভ (অতিরিক্ত বিকল্প)",
    last4: "শেষ ৪ ডিজিট বদল",
    last6: "শেষ ৬ ডিজিট বদল",
    sum: "যোগফল",
    root: "রুট",
    missingFilled: "জন্ম-গ্রিড পূরণ:",
  },
  hi: {
    title: "मोबाइल नंबर सुधार एवं शुभ अंक जनरेटर",
    subtitle:
      "अपना मोबाइल प्रीफ़िक्स रखकर अंतिम 4 या 6 अंक बदलें, अशुभ जोड़े (14, 16, 18, 28, 48) हटाएँ और मूलांक-भाग्यांक से मिलाएँ।",
    mobileLabel: "वर्तमान 10 अंकों का मोबाइल नंबर",
    profLabel: "व्यवसाय",
    goalLabel: "मुख्य लक्ष्य",
    btn: "शुभ सुधारे गए नंबर बनाएँ",
    btnBusy: "विश्लेषण हो रहा है...",
    issuesTitle: "वर्तमान नंबर में मिली कमियाँ",
    suggestionsTitle: "सर्वश्रेष्ठ सुधारे गए मोबाइल नंबर",
    nonChangeTitle: "यदि नंबर न बदल पाएँ तो उपाय",
    switchTitle: "नया नंबर बदलने का नियम (21–43 दिन)",
    needsFix: "सुधार आवश्यक",
    alreadyGood: "पहले से शुभ (अतिरिक्त विकल्प)",
    last4: "अंतिम 4 अंक बदलाव",
    last6: "अंतिम 6 अंक बदलाव",
    sum: "योग",
    root: "मूल",
    missingFilled: "जन्म ग्रिड पूर्ति:",
  },
} as const;

export function MobileCorrectionSection({
  initialMobile = "9876543210",
  mulank = 1,
  bhagyank = 1,
  birthDate = "",
  language = "bn",
}: {
  initialMobile?: string;
  mulank?: number;
  bhagyank?: number;
  birthDate?: string;
  language?: AstrologyLanguage;
}) {
  const t = UI_COPY[language] || UI_COPY.en;
  const [mobile, setMobile] = React.useState(initialMobile);
  const [profession, setProfession] = React.useState("business");
  const [targetGoal, setTargetGoal] = React.useState("general");
  const [loading, setLoading] = React.useState(false);
  const [res, setRes] = React.useState<MobileCorrectionResponse | null>(null);

  React.useEffect(() => {
    if (initialMobile) setMobile(initialMobile);
  }, [initialMobile]);

  const handleRun = async () => {
    const clean = mobile.replace(/[^0-9]/g, "");
    if (clean.length < 10) {
      toast.error(t.mobileLabel);
      return;
    }
    setLoading(true);
    try {
      const out = await numerologyApi.correctMobile({
        mobile_number: mobile,
        mulank,
        bhagyank,
        birth_date: birthDate || undefined,
        profession: profession || undefined,
        target_goal: targetGoal,
        language,
      });
      setRes(out);
    } catch (e: any) {
      toast.error(e?.message || "Failed to compute mobile corrections");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (initialMobile && initialMobile.replace(/[^0-9]/g, "").length >= 10 && !res) {
      void handleRun();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  return (
    <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-7 shadow-xs space-y-6">
      <div className="border-b border-border/70 pb-3 space-y-1">
        <h3 className="text-lg font-display font-bold text-foreground flex items-center gap-2">
          <Wand2 className="size-5 text-brand-600" />
          {t.title}
        </h3>
        <p className="text-xs text-muted-foreground">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">{t.mobileLabel}</label>
          <input
            type="text"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            maxLength={16}
            className="w-full rounded-xl border border-border/80 bg-surface px-3 py-2 text-sm font-mono font-bold text-foreground focus:border-brand-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">{t.goalLabel}</label>
          <select
            value={targetGoal}
            onChange={(e) => setTargetGoal(e.target.value)}
            className="w-full rounded-xl border border-border/80 bg-surface px-3 py-2 text-sm text-foreground focus:border-brand-500 focus:outline-none"
          >
            <option value="general">{pick(language, "All-Round Luck (1/3/5/6)", "সার্বিক সৌভাগ্য (1/3/5/6)", "समग्र सौभाग्य (1/3/5/6)")}</option>
            <option value="wealth">{pick(language, "Wealth & Money Flow", "অর্থ ও আয়", "धन और आय")}</option>
            <option value="business">{pick(language, "Business Growth", "ব্যবসার বৃদ্ধি", "व्यापार में वृद्धि")}</option>
            <option value="career">{pick(language, "Job / Govt / Authority", "চাকরি / সরকারি / পদমর্যাদা", "नौकरी / सरकारी / पद")}</option>
            <option value="marriage">{pick(language, "Marriage & Relationship", "বিবাহ ও সম্পর্ক", "विवाह और संबंध")}</option>
            <option value="foreign">{pick(language, "Foreign Travel / PR", "বিদেশ যাত্রা / স্থায়ী বসবাস", "विदेश यात्रा / स्थायी निवास")}</option>
            <option value="education">{pick(language, "Education & Advisory", "শিক্ষা ও পরামর্শ", "शिक्षा और सलाह")}</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-muted-foreground mb-1">{t.profLabel}</label>
          <select
            value={profession}
            onChange={(e) => setProfession(e.target.value)}
            className="w-full rounded-xl border border-border/80 bg-surface px-3 py-2 text-sm text-foreground focus:border-brand-500 focus:outline-none"
          >
            <option value="business">{pick(language, "Business / Trading", "ব্যবসা / বাণিজ্য", "व्यापार / ट्रेडिंग")}</option>
            <option value="it">{pick(language, "IT / Software / Engineer", "আইটি / সফটওয়্যার / ইঞ্জিনিয়ার", "आईटी / सॉफ़्टवेयर / इंजीनियर")}</option>
            <option value="finance">{pick(language, "Finance / Banking", "ফিন্যান্স / ব্যাংকিং", "वित्त / बैंकिंग")}</option>
            <option value="medicine">{pick(language, "Medical / Pharma / Healing", "চিকিৎসা / ওষুধ / নিরাময়", "चिकित्सा / फ़ार्मा / हीलिंग")}</option>
            <option value="real_estate">{pick(language, "Real Estate / Builders", "রিয়েল এস্টেট / নির্মাণ", "रियल एस्टेट / निर्माण")}</option>
            <option value="education">{pick(language, "Teaching / Consultant", "শিক্ষকতা / পরামর্শদাতা", "शिक्षण / सलाहकार")}</option>
            <option value="luxury">{pick(language, "Media / Luxury / Events", "মিডিয়া / বিলাসপণ্য / ইভেন্ট", "मीडिया / लग्ज़री / इवेंट")}</option>
          </select>
        </div>
        <Button onClick={handleRun} disabled={loading} className="w-full gap-2 font-bold">
          <Sparkles className="size-4" />
          {loading ? t.btnBusy : t.btn}
        </Button>
      </div>

      {res && (
        <div className="space-y-5 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 dark:bg-amber-950/20 p-4">
            <div className="flex items-center gap-3">
              <Phone className="size-5 text-amber-700" />
              <div>
                <div className="text-sm font-black font-mono text-foreground">
                  {res.original_number} · {res.original_score}/99 ({t.sum} {res.original_total_sum} → {res.original_single_digit})
                </div>
                <div className="text-xs text-muted-foreground">
                  Lucky Roots: {res.recommended_roots.join(", ")} · Royal Compounds: {res.recommended_compounds.join(", ")}
                </div>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                res.needs_correction
                  ? "bg-rose-100 text-rose-800 border border-rose-200"
                  : "bg-emerald-100 text-emerald-800 border border-emerald-200"
              }`}
            >
              {res.needs_correction ? <AlertTriangle className="size-3.5" /> : <CheckCircle2 className="size-3.5" />}
              {res.needs_correction ? t.needsFix : t.alreadyGood}
            </span>
          </div>

          {res.issues_found.length > 0 && (
            <div className="rounded-xl border border-rose-200/80 bg-rose-50/50 dark:bg-rose-950/15 p-4 space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wide text-rose-800">{t.issuesTitle}</h4>
              <ul className="list-disc pl-4 space-y-1 text-xs text-rose-950/90 dark:text-rose-200">
                {res.issues_found.map((issue, idx) => (
                  <li key={idx}>{issue}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-600" />
              {t.suggestionsTitle}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {res.suggestions.map((s, idx) => (
                <div
                  key={s.suggested_number + idx}
                  className="rounded-xl border border-emerald-200/80 bg-emerald-50/30 dark:bg-emerald-950/10 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-lg font-mono font-black tracking-wide text-foreground">
                      <span>{s.prefix_kept}</span>
                      <span className="text-emerald-700 dark:text-emerald-400 underline decoration-2 underline-offset-4">
                        {s.new_suffix}
                      </span>
                    </div>
                    <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-2xs font-bold text-white">
                      {s.compatibility_score}/99 · {s.grade.split(" ")[0]}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-2xs">
                    <span className="rounded-md bg-white/90 border border-border px-2 py-0.5 font-semibold">
                      {s.change_scope === "last_4" ? t.last4 : t.last6}
                    </span>
                    <span className="rounded-md bg-white/90 border border-border px-2 py-0.5 font-semibold">
                      {t.sum} {s.new_total_sum} → {t.root} {s.new_single_digit}
                    </span>
                    {s.missing_dob_filled.length > 0 && (
                      <span className="rounded-md bg-amber-100 text-amber-900 px-2 py-0.5 font-semibold">
                        {t.missingFilled} {s.missing_dob_filled.join(", ")}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.why_lucky}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border/80 bg-surface-muted/30 p-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wide text-brand-700 flex items-center gap-1.5">
                <ShieldCheck className="size-4" />
                {t.nonChangeTitle}
              </h4>
              <ul className="space-y-1.5 text-xs text-foreground">
                {res.non_change_remedies.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-border/80 bg-surface-muted/30 p-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wide text-indigo-700 flex items-center gap-1.5">
                <Compass className="size-4" />
                {t.switchTitle}
              </h4>
              <ul className="space-y-1.5 text-xs text-foreground">
                {res.switching_protocol.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
