"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Eye,
  Loader2,
  Moon,
  RotateCcw,
  Scroll,
  Sparkles,
  Swords,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { PlanetText } from "@/components/astro/planet-text";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { BirthPlaceField, type SelectedPlace } from "@/components/astrology/birth-place-field";
import { KundliDateInput, KundliTimeInput } from "@/components/astrology/birth-datetime-inputs";
import { KundliDiamondChart } from "@/components/astrology/kundli-diamond-chart";
import { FeatureCoinBadge, FeatureCoinModal } from "@/components/astrology/feature-pricing-banner";
import { PreviewLockGate } from "@/components/astrology/preview-lock-gate";
import { consumePreviewDraft, savePreviewDraft } from "@/lib/preview-unlock-draft";
import { CalculatorReportCta } from "@/components/reports/calculator-report-cta";
import { buildSelectedPlaceFallback, inferPlaceWithTimezone, saveReportPrefill } from "@/lib/report-prefill";
import { useFeaturePricing } from "@/hooks/use-feature-pricing";
import { useProfile } from "@/hooks/use-profile";
import { astrologyApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import type {
  AstrologyLanguage,
  KundliChartPlanet,
  LalKitabAnalysis,
  LalKitabHouseLink,
  LalKitabPlanetId,
  LalKitabPlanetRow,
  LalKitabRequest,
  LalKitabResponse,
  LalKitabTopRemedy,
} from "@/types";

const FEATURE_ID = "lal_kitab";

const PLANET_EN: Record<LalKitabPlanetId, string> = {
  sun: "Sun", moon: "Moon", mars: "Mars", mercury: "Mercury", jupiter: "Jupiter",
  venus: "Venus", saturn: "Saturn", rahu: "Rahu", ketu: "Ketu",
};

const PLANET_CODE: Record<AstrologyLanguage, Record<LalKitabPlanetId, string>> = {
  en: { sun: "Su", moon: "Mo", mars: "Ma", mercury: "Me", jupiter: "Ju", venus: "Ve", saturn: "Sa", rahu: "Ra", ketu: "Ke" },
  bn: { sun: "সূ", moon: "চ", mars: "ম", mercury: "বু", jupiter: "বৃ", venus: "শু", saturn: "শ", rahu: "রা", ketu: "কে" },
  hi: { sun: "सू", moon: "च", mars: "मं", mercury: "बु", jupiter: "गु", venus: "शु", saturn: "श", rahu: "रा", ketu: "के" },
};

const UI = {
  en: {
    badge: "1952 Lal Kitab rules · NASA JPL Ephemeris",
    title: "Lal Kitab Kundli & Varshphal",
    subtitle:
      "Your Lal Kitab chart (Teva) with pakka ghar, sleeping planets, debts (Rin), takkar and the age-table annual chart, every rule traced to its page in the book.",
    birth: "Birth details", name: "Full name", date: "Date of birth (day / month / year)",
    time: "Time of birth (hour : minute)", timeNote: "Lal Kitab houses start from the Ascendant, so the birth time is needed.",
    place: "Place of birth", submit: "Make my Lal Kitab chart", working: "Working out the chart…",
    again: "Another chart", natal: "Birth chart (Teva)", annual: "Varshphal", yearOfLife: "Year of life",
    from: "from", to: "to", asc: "Ascendant", birthdayPlanet: "Birthday planet", cycleNow: "35-year cycle now",
    years: "years", age: "age", chartKinds: "Kind of chart", none: "None",
    planets: "Planets", house: "House", pakka: "Pakka ghar", state: "State", sleeping: "Sleeping",
    awake: "Awake", ownHouse: "In own house", remedies: "Remedies", precautions: "Precautions",
    houses: "Houses", blank: "Empty", sleepingHouse: "Sleeping house", wokenBy: "woken by {p}",
    debts: "Debts (Rin)", noDebts: "No debt shows in this chart.", triggered: "Shown by",
    aspects: "Aspects (Drishti)", strength: "strength", inverse: "from behind",
    takkar: "Takkar and other house links", confrontation: "Confrontation (Takkar, 1-8)",
    foundation: "Foundation (1-9)", deception: "Deception (1-10)", assistance: "Mutual help (1-5)",
    conjunctions: "Planets together", blindCombo: "blind combination", eclipse: "eclipse",
    annualPlanets: "Planets this year", natalHouse: "Birth house", annualHouse: "This year",
    deceit: "Planet of deceit", luck: "Planet of luck", doubtful: "Doubtful (house 10)",
    filled: "Empty birth houses filled this year", month: "month {n} after the birthday",
    method: "How this is worked out", noTable: "Beyond the age table",
    signIn: "Please sign in to continue.", failed: "The chart could not be made. Please try again.",
    placeNeeded: "Please choose the place of birth.", prev: "Previous year", next: "Next year",
    showAll: "Show remedies", hideAll: "Hide remedies",
    lagnaWarning: "Ascendant boundary notice",
    lagnaMsg: "Your Ascendant changes {mins} minutes {dir} the time you entered (to {sign}). If your birth time is not exact, check the alternate chart.",
    before: "before", after: "after",
    viewAlternate: "View alternate chart", viewPrimary: "Back to primary chart",
    topRemedies: "Main Remedies First (Top 3)", score: "Score",
    artificial: "Artificial Planets (Masnui Grah)", actsAs: "Acts as",
    attrRef: "Planet Colours, Kinds & Timing", colour: "Colour", kind: "Kind", timeOfEffect: "Time", actsOn: "Acts on",
    monthlyCharts: "12 Monthly Charts (Masik Phal)", todayChart: "Today's Daily Chart",
    currentNow: "Now", dayWord: "Day", sunHouse: "Sun in House",
    downloadPdf: "Download PDF", preparingPdf: "Preparing PDF...", pdfReady: "Lal Kitab PDF downloaded!",
    pdfIncluded: "Included with your chart",
  },
  bn: {
    badge: "১৯৫২ লাল কিতাবের নিয়ম · নাসা জেপিএল এফিমেরিস",
    title: "লাল কিতাব কুণ্ডলী ও বর্ষফল",
    subtitle:
      "আপনার লাল কিতাব ছক (টেবা): পাকা ঘর, সুপ্ত গ্রহ, ঋণ, টক্কর আর বয়স-সারণির বর্ষফল। প্রতিটি নিয়মের পাশে বইয়ের পাতা দেওয়া আছে।",
    birth: "জন্মের বিবরণ", name: "পূর্ণ নাম", date: "জন্ম তারিখ (দিন / মাস / বছর)",
    time: "জন্ম সময় (ঘণ্টা : মিনিট)", timeNote: "লাল কিতাবের ঘর লগ্ন থেকে শুরু হয়, তাই জন্ম সময় লাগবে।",
    place: "জন্মস্থান", submit: "আমার লাল কিতাব ছক তৈরি করুন", working: "ছক গণনা হচ্ছে…",
    again: "অন্য ছক", natal: "জন্মছক (টেবা)", annual: "বর্ষফল", yearOfLife: "জীবনের বর্ষ",
    from: "থেকে", to: "পর্যন্ত", asc: "লগ্ন", birthdayPlanet: "জন্মবারের গ্রহ", cycleNow: "৩৫ বছরের চক্রে এখন",
    years: "বছর", age: "বয়স", chartKinds: "ছকের ধরন", none: "নেই",
    planets: "গ্রহ", house: "ঘর", pakka: "পাকা ঘর", state: "অবস্থা", sleeping: "সুপ্ত",
    awake: "জাগ্রত", ownHouse: "নিজের ঘরে", remedies: "প্রতিকার", precautions: "সতর্কতা",
    houses: "ঘর", blank: "খালি", sleepingHouse: "সুপ্ত ঘর", wokenBy: "{p} জাগায়",
    debts: "ঋণ (রিন)", noDebts: "এই ছকে কোনো ঋণ দেখা যাচ্ছে না।", triggered: "কারণ",
    aspects: "দৃষ্টি", strength: "শক্তি", inverse: "পিছন থেকে",
    takkar: "টক্কর ও অন্য ঘরের যোগ", confrontation: "টক্কর (১-৮)",
    foundation: "বুনিয়াদ (১-৯)", deception: "ধোঁকা (১-১০)", assistance: "পরস্পর সাহায্য (১-৫)",
    conjunctions: "একসঙ্গে থাকা গ্রহ", blindCombo: "অন্ধ যোগ", eclipse: "গ্রহণ",
    annualPlanets: "এ বছরের গ্রহ", natalHouse: "জন্মছকের ঘর", annualHouse: "এ বছর",
    deceit: "ধোঁকার গ্রহ", luck: "ভাগ্যের গ্রহ", doubtful: "সন্দেহজনক (১০ নম্বর ঘর)",
    filled: "জন্মছকের খালি ঘরে এ বছর আসা গ্রহ", month: "জন্মদিনের পর {n} নম্বর মাসে",
    method: "কীভাবে গণনা করা হয়েছে", noTable: "বয়স-সারণির বাইরে",
    signIn: "এগোতে সাইন ইন করুন।", failed: "ছক তৈরি করা যায়নি। আবার চেষ্টা করুন।",
    placeNeeded: "জন্মস্থান বেছে নিন।", prev: "আগের বর্ষ", next: "পরের বর্ষ",
    showAll: "প্রতিকার দেখুন", hideAll: "প্রতিকার লুকান",
    lagnaWarning: "লগ্ন পরিবর্তনের সতর্কতা",
    lagnaMsg: "আপনার জন্ম সময়ের {mins} মিনিট {dir} লগ্ন বদলে {sign} হয়। জন্ম সময় নিখুঁত না হলে বিকল্প ছকটি দেখে নিন।",
    before: "আগে", after: "পরে",
    viewAlternate: "বিকল্প ছক দেখুন", viewPrimary: "মূল ছকে ফিরুন",
    topRemedies: "সেরা ৩টি প্রধান প্রতিকার", score: "গুরুত্ব",
    artificial: "কৃত্রিম গ্রহ (মসনুঈ গ্রহ)", actsAs: "প্রভাব",
    attrRef: "নবগ্রহের রঙ, স্বভাব ও সময়", colour: "রঙ", kind: "স্বভাব", timeOfEffect: "সময়", actsOn: "প্রভাব ক্ষেত্র",
    monthlyCharts: "১২টি মাসিক কুণ্ডলী (মাসিক ফল)", todayChart: "আজকের দৈনিক কুণ্ডলী",
    currentNow: "চলতি", dayWord: "দিন", sunHouse: "সূর্য ঘর",
    downloadPdf: "PDF ডাউনলোড", preparingPdf: "PDF তৈরি হচ্ছে...", pdfReady: "লাল কিতাব PDF ডাউনলোড হয়েছে!",
    pdfIncluded: "চার্টের সাথে বিনামূল্যে",
  },
  hi: {
    badge: "1952 लाल किताब के नियम · नासा जेपीएल एफ़ेमेरिस",
    title: "लाल किताब कुंडली और वर्षफल",
    subtitle:
      "आपका लाल किताब टेवा: पक्का घर, सोए ग्रह, ऋण, टकराव और आयु-सारणी का वर्षफल। हर नियम के साथ किताब का पृष्ठ दिया है।",
    birth: "जन्म विवरण", name: "पूरा नाम", date: "जन्म तिथि (दिन / माह / वर्ष)",
    time: "जन्म समय (घंटा : मिनट)", timeNote: "लाल किताब के घर लग्न से शुरू होते हैं, इसलिए जन्म समय चाहिए।",
    place: "जन्म स्थान", submit: "मेरा लाल किताब टेवा बनाएँ", working: "टेवा बन रहा है…",
    again: "दूसरा टेवा", natal: "जन्म टेवा", annual: "वर्षफल", yearOfLife: "जीवन का वर्ष",
    from: "से", to: "तक", asc: "लग्न", birthdayPlanet: "जन्मवार का ग्रह", cycleNow: "35 वर्ष चक्र में अभी",
    years: "वर्ष", age: "आयु", chartKinds: "टेवे का प्रकार", none: "कोई नहीं",
    planets: "ग्रह", house: "घर", pakka: "पक्का घर", state: "स्थिति", sleeping: "सोया",
    awake: "जागा", ownHouse: "अपने घर में", remedies: "उपाय", precautions: "सावधानियाँ",
    houses: "घर", blank: "खाली", sleepingHouse: "सोया घर", wokenBy: "{p} जगाता है",
    debts: "ऋण", noDebts: "इस टेवे में कोई ऋण नहीं दिखता।", triggered: "कारण",
    aspects: "दृष्टि", strength: "शक्ति", inverse: "पीछे से",
    takkar: "टकराव और घरों के संबंध", confrontation: "टकराव (1-8)",
    foundation: "बुनियाद (1-9)", deception: "धोखा (1-10)", assistance: "परस्पर सहायता (1-5)",
    conjunctions: "साथ बैठे ग्रह", blindCombo: "अंधा योग", eclipse: "ग्रहण",
    annualPlanets: "इस वर्ष के ग्रह", natalHouse: "जन्म का घर", annualHouse: "इस वर्ष",
    deceit: "धोखे का ग्रह", luck: "भाग्य ग्रह", doubtful: "संदिग्ध (घर 10)",
    filled: "जन्म के खाली घरों में इस वर्ष आए ग्रह", month: "जन्मदिन के बाद {n}वें माह में",
    method: "गणना कैसे की गई", noTable: "आयु-सारणी से बाहर",
    signIn: "आगे बढ़ने के लिए साइन इन करें।", failed: "टेवा नहीं बन सका। फिर से कोशिश करें।",
    placeNeeded: "जन्म स्थान चुनें।", prev: "पिछला वर्ष", next: "अगला वर्ष",
    showAll: "उपाय देखें", hideAll: "उपाय छिपाएँ",
    lagnaWarning: "लग्न सीमा चेतावनी",
    lagnaMsg: "आपका लग्न दर्ज समय से {mins} मिनट {dir} बदलकर {sign} हो जाता है। यदि जन्म समय सटीक न हो, तो वैकल्पिक टेवा देखें।",
    before: "पहले", after: "बाद",
    viewAlternate: "वैकल्पिक टेवा देखें", viewPrimary: "मुख्य टेवा पर लौटें",
    topRemedies: "शीर्ष 3 प्रमुख उपाय", score: "प्राथमिकता",
    artificial: "कृत्रिम ग्रह (मसनूई ग्रह)", actsAs: "प्रभाव",
    attrRef: "नवग्रह रंग, प्रकृति और समय", colour: "रंग", kind: "प्रकृति", timeOfEffect: "प्रभाव समय", actsOn: "कार्य क्षेत्र",
    monthlyCharts: "12 मासिक कुंडलियां (मासिक फल)", todayChart: "आज की दैनिक कुंडली",
    currentNow: "वर्तमान", dayWord: "दिन", sunHouse: "सूर्य भाव",
    downloadPdf: "PDF डाउनलोड", preparingPdf: "PDF बन रही है...", pdfReady: "लाल किताब PDF डाउनलोड हो गई!",
    pdfIncluded: "टेवा के साथ निःशुल्क",
  },
} as const;

type Ui = Record<keyof (typeof UI)["en"], string>;

function toChartPlanets(planets: LalKitabPlanetRow[], lang: AstrologyLanguage, withDegree: boolean): KundliChartPlanet[] {
  // Lal Kitab fixes house 1 as Aries, so house number and sign number are the same.
  return planets.map((p) => ({
    name: PLANET_EN[p.planet],
    symbol: "",
    code: PLANET_CODE[lang][p.planet],
    degree: withDegree && typeof p.degree === "number" ? p.degree : Number.NaN,
    sign_num: p.house,
    house_num: p.house,
    d9_sign_num: p.house,
    d9_house_num: p.house,
    // Rahu and Ketu always move backwards, so the mark would say nothing.
    is_retrograde: withDegree && p.planet !== "rahu" && p.planet !== "ketu" ? Boolean(p.retrograde) : false,
  }));
}

function housesToChartPlanets(houses: Record<LalKitabPlanetId, number>, lang: AstrologyLanguage): KundliChartPlanet[] {
  return (Object.keys(PLANET_EN) as LalKitabPlanetId[]).map((pid) => ({
    name: PLANET_EN[pid],
    symbol: "",
    code: PLANET_CODE[lang][pid],
    degree: Number.NaN,
    sign_num: houses[pid] ?? 1,
    house_num: houses[pid] ?? 1,
    d9_sign_num: houses[pid] ?? 1,
    d9_house_num: houses[pid] ?? 1,
    is_retrograde: false,
  }));
}

function TopRemediesCard({ items, title, ui }: { items: LalKitabTopRemedy[]; title: string; ui: Ui }) {
  if (!items || items.length === 0) return null;
  return (
    <Card title={title} icon={<Award className="size-5 text-amber-700" />}>
      <div className="grid gap-3 md:grid-cols-3">
        {items.map((item) => (
          <div key={`${item.rank}-${item.planet}`} className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-amber-50/40 p-4 text-sm">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-black text-amber-950">#{item.rank} <PlanetText>{item.name}</PlanetText></span>
                <Chip tone="amber">{ui.house} {item.house} · {ui.score} {item.score}</Chip>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-stone-600">
                {item.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-3 font-medium text-stone-900">{item.remedy}</p>
            </div>
            <p className="mt-3 border-t border-amber-200/70 pt-2 text-2xs text-stone-500">{item.duration_note}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Card({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-amber-200/80 bg-white p-5 sm:p-7 shadow-sm space-y-4">
      <h2 className="flex items-center gap-2 text-lg font-bold text-stone-900">
        {icon}
        <span>{title}</span>
      </h2>
      {children}
    </section>
  );
}

function Chip({ tone = "stone", children }: { tone?: "stone" | "amber" | "rose" | "emerald" | "sky"; children: React.ReactNode }) {
  const tones = {
    stone: "bg-stone-100 text-stone-700 border-stone-200",
    amber: "bg-amber-100 text-amber-900 border-amber-200",
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
    sky: "bg-sky-50 text-sky-800 border-sky-200",
  } as const;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-2xs font-semibold ${tones[tone]}`}>
      <span>{children}</span>
    </span>
  );
}

function PlanetRows({ planets, ui, annual }: { planets: LalKitabPlanetRow[]; ui: Ui; annual?: boolean }) {
  const [open, setOpen] = React.useState<string | null>(null);
  return (
    <div className="divide-y divide-amber-100">
      {planets.map((p) => {
        const isOpen = open === p.planet;
        return (
          <div key={p.planet} className="py-3">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : p.planet)}
              className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
              aria-expanded={isOpen}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="min-w-20 font-bold text-stone-900"><PlanetText>{p.name}</PlanetText></span>
                <Chip tone="amber">
                  {annual && p.natal_house ? `${ui.natalHouse} ${p.natal_house} → ` : ""}
                  {annual ? ui.annualHouse : ui.house} {p.house}
                </Chip>
                {p.in_own_house ? <Chip tone="emerald">{ui.ownHouse}</Chip> : null}
                {p.dignity_name ? (
                  <Chip tone={p.dignity === "exalted" ? "emerald" : "rose"}>{p.dignity_name}</Chip>
                ) : null}
                <Chip tone={p.dormant ? "sky" : "stone"}>{p.dormant ? ui.sleeping : ui.awake}</Chip>
                {p.flags?.map((f) => (
                  <Chip key={f.id} tone={f.id === "luck" ? "emerald" : "rose"}>
                    {f.id === "luck" ? ui.luck : f.id === "deceit" ? ui.deceit : ui.doubtful}
                  </Chip>
                ))}
                {!annual && p.sign ? (
                  <span className="text-xs text-stone-500">
                    {p.sign} {typeof p.degree === "number" ? `${p.degree.toFixed(2)}°` : ""}
                    {p.retrograde && p.planet !== "rahu" && p.planet !== "ketu" ? " ℞" : ""}
                  </span>
                ) : null}
              </div>
              {isOpen ? <ChevronUp className="size-4 shrink-0 text-amber-700" /> : <ChevronDown className="size-4 shrink-0 text-amber-700" />}
            </button>
            {isOpen ? (
              <div className="mt-3 space-y-3 rounded-2xl bg-amber-50/50 p-4 text-sm text-stone-700">
                <p className="font-semibold text-stone-900">{p.title}</p>
                <p className="text-xs text-stone-500">
                  {ui.pakka}: {p.pakka_ghar}
                </p>
                {p.attributes ? (
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    <Chip tone="amber">{ui.colour}: {p.attributes.colour}</Chip>
                    <Chip>{ui.kind}: {p.attributes.kind}</Chip>
                    <Chip>{ui.timeOfEffect}: {p.attributes.time_of_effect}</Chip>
                    {p.attributes.acts_on ? <Chip tone="sky">{ui.actsOn}: {p.attributes.acts_on}</Chip> : null}
                  </div>
                ) : null}
                {p.dormant_reasons.length > 0 ? (
                  <ul className="list-disc space-y-1 pl-5 text-xs">
                    {p.dormant_reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                ) : null}
                {p.flags?.map((f) => (
                  <p key={f.id} className="text-xs">{f.text}</p>
                ))}
                {p.remedies.length > 0 ? (
                  <div>
                    <p className="mb-1 text-xs font-bold uppercase tracking-wide text-amber-900">{ui.remedies}</p>
                    <ul className="list-disc space-y-1 pl-5">
                      {p.remedies.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {p.precautions.length > 0 ? (
                  <div>
                    <p className="mb-1 text-xs font-bold uppercase tracking-wide text-amber-900">{ui.precautions}</p>
                    <ul className="list-disc space-y-1 pl-5">
                      {p.precautions.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function LinkList({ title, items }: { title: string; items: LalKitabHouseLink[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="mb-1.5 text-sm font-bold text-stone-800">{title}</p>
      <ul className="space-y-1 text-sm text-stone-700">
        {items.map((x) => (
          <li key={`${x.from_house}-${x.to_house}`}>
            <span className="tabular-nums font-semibold">{x.from_house} → {x.to_house}</span>: <PlanetText>{x.from_names.join(", ")}</PlanetText> → <PlanetText>{x.to_names.join(", ")}</PlanetText>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AnalysisDetails({ data, ui }: { data: LalKitabAnalysis; ui: Ui }) {
  const sleepingHouses = data.houses.filter((h) => h.sleeping);
  return (
    <>
      <Card title={ui.houses} icon={<Moon className="size-5 text-amber-700" />}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {data.houses.map((h) => (
            <div key={h.house} className={`rounded-2xl border p-3 text-xs ${h.sleeping ? "border-sky-200 bg-sky-50/60" : "border-amber-100 bg-amber-50/30"}`}>
              <p className="font-bold text-stone-900 tabular-nums">{ui.house} {h.house}</p>
              <p className="mt-0.5 text-stone-700"><PlanetText>{h.blank ? ui.blank : h.planet_names.join(", ")}</PlanetText></p>
              {h.sleeping ? (
                <p className="mt-1 text-sky-800">
                  {ui.sleepingHouse} · <PlanetText>{ui.wokenBy.replace("{p}", h.awakened_by_name)}</PlanetText>
                </p>
              ) : null}
            </div>
          ))}
        </div>
        {sleepingHouses.length === 0 ? null : (
          <p className="text-xs text-stone-500">p.116</p>
        )}
      </Card>

      <Card title={ui.aspects} icon={<Eye className="size-5 text-amber-700" />}>
        <ul className="space-y-2 text-sm text-stone-700">
          {data.aspects.map((a) => (
            <li key={`${a.from_house}-${a.to_house}`}>
              <span className="font-semibold tabular-nums">
                {a.from_house} → {a.to_house}
              </span>{" "}
              <span className="text-xs text-stone-500">
                ({a.strength}% {ui.strength}{a.inverse ? `, ${ui.inverse}` : ""})
              </span>
              {a.pairs.length === 0 ? (
                <span className="text-stone-500"> · {ui.blank}</span>
              ) : (
                <span>
                  {" · "}
                  <PlanetText>{a.pairs.map((p) => `${p.from_name} → ${p.to_name} (${p.relation_name})`).join("; ")}</PlanetText>
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="text-xs text-stone-500">p.118-121</p>
      </Card>

      <Card title={ui.takkar} icon={<Swords className="size-5 text-amber-700" />}>
        <div className="space-y-4">
          <LinkList title={ui.confrontation} items={data.relations.confrontation} />
          <LinkList title={ui.foundation} items={data.relations.foundation} />
          <LinkList title={ui.deception} items={data.relations.deception} />
          <LinkList title={ui.assistance} items={data.relations.mutual_assistance} />
          {data.conjunctions.length > 0 ? (
            <div>
              <p className="mb-1.5 text-sm font-bold text-stone-800">{ui.conjunctions}</p>
              <ul className="space-y-1 text-sm text-stone-700">
                {data.conjunctions.map((c) => (
                  <li key={`${c.house}-${c.planets.join("-")}`} className="flex flex-wrap items-center gap-2">
                    <span>
                      <span className="font-semibold tabular-nums">{ui.house} {c.house}</span>: <PlanetText>{c.names.join(" + ")}</PlanetText>
                    </span>
                    {c.blind_combination ? <Chip tone="rose">{ui.blindCombo}</Chip> : null}
                    {c.eclipse ? <Chip tone="sky">{ui.eclipse}</Chip> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <p className="text-xs text-stone-500">p.125-128, p.208</p>
      </Card>

      {(data.artificial_planets ?? []).length > 0 ? (
        <Card title={ui.artificial} icon={<Sparkles className="size-5 text-amber-700" />}>
          <ul className="space-y-3 text-sm text-stone-700">
            {(data.artificial_planets ?? []).map((ap, i) => (
              <li key={`${ap.house}-${ap.acts_as}-${ap.pair.join("-")}-${i}`} className="rounded-2xl border border-amber-100 bg-amber-50/40 p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone="amber">{ui.house} {ap.house}</Chip>
                  <span className="font-bold text-stone-900">
                    <PlanetText>{ap.names.join(" + ")}</PlanetText> → {ui.actsAs} <PlanetText>{ap.acts_as_name}</PlanetText>
                    {ap.variant_name ? ` (${ap.variant_name})` : ""}
                  </span>
                  {ap.note ? <Chip tone="sky">{ap.note}</Chip> : null}
                </div>
                <p className="mt-1.5 text-xs text-stone-600">{ap.remedy_note} ({ap.source})</p>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </>
  );
}

export default function LalKitabPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const lang = (["en", "bn", "hi"].includes(language) ? language : "en") as AstrologyLanguage;
  const ui: Ui = UI[lang];
  const { isSignedIn } = useAuth();
  const { data: profile } = useProfile({ enabled: isSignedIn });
  const { getFeature, walletBalance, refresh: refreshWallet } = useFeaturePricing();
  const feature = getFeature(FEATURE_ID);
  const pdfFeature = getFeature("lal_kitab_pdf");

  const [name, setName] = React.useState("");
  const [day, setDay] = React.useState(15);
  const [month, setMonth] = React.useState(8);
  const [year, setYear] = React.useState(1995);
  const [hour, setHour] = React.useState(10);
  const [minute, setMinute] = React.useState(30);
  const [period, setPeriod] = React.useState<"AM" | "PM">("AM");
  const [place, setPlace] = React.useState<SelectedPlace | null>({
    place: "Kolkata, West Bengal, India",
    displayName: "Kolkata, West Bengal, India",
    latitude: 22.5726,
    longitude: 88.3639,
    timezoneName: "Asia/Kolkata",
    timezoneOffset: 5.5,
    timezoneLabel: "IST (UTC+05:30)",
    timezoneAbbreviation: "IST",
    isDst: false,
  });

  const [loading, setLoading] = React.useState(false);
  const [report, setReport] = React.useState<LalKitabResponse | null>(null);
  const [lastPayload, setLastPayload] = React.useState<LalKitabRequest | null>(null);
  const [showAlternate, setShowAlternate] = React.useState(false);
  const [downloadingPdf, setDownloadingPdf] = React.useState(false);
  const [unlocking, setUnlocking] = React.useState(false);
  const [pdfStatusText, setPdfStatusText] = React.useState<string | null>(null);
  const autoResumeRan = React.useRef(false);
  const [coinModalOpen, setCoinModalOpen] = React.useState(false);
  const [coinReason, setCoinReason] = React.useState<"unauthorized" | "insufficient_coins" | "disabled">("insufficient_coins");

  // Fill the form once from the saved profile (state adjusted during render,
  // not in an effect, so the first paint already shows the saved birth).
  const [prefilled, setPrefilled] = React.useState(false);
  if (profile && !prefilled) {
    setPrefilled(true);
    if (profile.full_name && !name) setName(profile.full_name);
    const dob = profile.birth?.date_of_birth?.split("-");
    if (dob?.length === 3) {
      setYear(parseInt(dob[0], 10));
      setMonth(parseInt(dob[1], 10));
      setDay(parseInt(dob[2], 10));
    }
    const tob = profile.birth?.time_of_birth?.split(":");
    if (tob && tob.length >= 2) {
      let h = parseInt(tob[0], 10);
      setPeriod(h >= 12 ? "PM" : "AM");
      if (h > 12) h -= 12;
      if (h === 0) h = 12;
      setHour(h);
      setMinute(parseInt(tob[1], 10));
    }
  }

  // Re-render the same chart in the language the visitor switches to.
  React.useEffect(() => {
    if (report && lastPayload && report.language !== lang) {
      void run({ ...lastPayload, language: lang, sections: "full", preview_mode: Boolean(report.is_locked) }, { silent: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  async function run(payload: LalKitabRequest, opts: { silent?: boolean } = {}) {
    setLoading(true);
    try {
      const reqPayload: LalKitabRequest = {
        ...payload,
        sections: payload.sections ?? "full",
        preview_mode: payload.preview_mode ?? true,
      };
      const res = await astrologyApi.lalKitab(reqPayload);
      if (reqPayload.sections === "varshphal") {
        setReport((prev) =>
          prev
            ? {
                ...prev,
                varshphal: res.varshphal,
                varshphal_note: res.varshphal_note,
                current_year_of_life: res.current_year_of_life,
              }
            : res,
        );
      } else {
        setReport(res);
        setShowAlternate(false);
      }
      setLastPayload({ ...reqPayload, sections: "full" });
      if (res.coins_spent > 0) refreshWallet();
      if (!opts.silent) window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (caught: unknown) {
      const err = caught as { code?: string; status?: number; message?: string } | null;
      if (err?.code === "guest_preview_limit_reached" || err?.status === 429) {
        toast.error(err?.message || "Hourly free preview limit reached. Please sign in.");
        setCoinReason("unauthorized");
        setCoinModalOpen(true);
      } else if (err?.code === "insufficient_coins") {
        setCoinReason("insufficient_coins");
        setCoinModalOpen(true);
      } else if (err?.code === "authentication_required" || err?.status === 401) {
        setCoinReason("unauthorized");
        setCoinModalOpen(true);
      } else {
        toast.error(err?.message || ui.failed);
      }
    } finally {
      setLoading(false);
    }
  }

  const handleUnlockLalKitab = React.useCallback(
    async (explicitPayload?: LalKitabRequest) => {
      const target = explicitPayload || lastPayload;
      if (!target) return;
      if (!isSignedIn) {
        savePreviewDraft("lal_kitab", target, "unlock");
        router.push(`/login?next=${encodeURIComponent("/lal-kitab?auto_unlock=1")}`);
        return;
      }
      const needed = report?.unlock_coins ?? feature?.coins ?? 20;
      if (needed > 0 && walletBalance < needed) {
        savePreviewDraft("lal_kitab", target, "unlock");
        router.push(`/account/wallet?next=${encodeURIComponent("/lal-kitab?auto_unlock=1")}`);
        return;
      }
      setUnlocking(true);
      try {
        const res = await astrologyApi.unlockLalKitab({ ...target, language: lang, sections: "full", preview_mode: false });
        setReport(res);
        setLastPayload({ ...target, language: lang, sections: "full" });
        if (res.coins_spent > 0) refreshWallet();
        toast.success(lang === "bn" ? "সম্পূর্ণ লাল কিতাব রিপোর্ট আনলক হয়েছে!" : lang === "hi" ? "सम्पूर्ण लाल किताब रिपोर्ट अनलॉक हो गई!" : "Full Lal Kitab unlocked!");
      } catch (caught: any) {
        if (caught?.code === "insufficient_coins") {
          savePreviewDraft("lal_kitab", target, "unlock");
          router.push(`/account/wallet?next=${encodeURIComponent("/lal-kitab?auto_unlock=1")}`);
        } else if (caught?.code === "authentication_required" || caught?.status === 401) {
          savePreviewDraft("lal_kitab", target, "unlock");
          router.push(`/login?next=${encodeURIComponent("/lal-kitab?auto_unlock=1")}`);
        } else {
          toast.error(caught?.message || ui.failed);
        }
      } finally {
        setUnlocking(false);
      }
    },
    [feature?.coins, isSignedIn, lang, lastPayload, refreshWallet, report?.unlock_coins, router, ui.failed, walletBalance],
  );

  const runDirectLalKitabPdf = React.useCallback(
    async (explicitPayload?: LalKitabRequest) => {
      const target = explicitPayload || lastPayload;
      if (!target) return;
      if (pdfFeature && !pdfFeature.enabled) {
        toast.error(ui.failed);
        return;
      }
      const pdfCoins = pdfFeature?.coins ?? report?.pdf_coins ?? 50;
      if (!isSignedIn) {
        savePreviewDraft("lal_kitab", target, "pdf");
        router.push(`/login?next=${encodeURIComponent("/lal-kitab?auto_pdf=1")}`);
        return;
      }
      if (pdfCoins > 0 && walletBalance < pdfCoins) {
        savePreviewDraft("lal_kitab", target, "pdf");
        router.push(`/account/wallet?next=${encodeURIComponent("/lal-kitab?auto_pdf=1")}`);
        return;
      }
      setDownloadingPdf(true);
      setPdfStatusText(ui.preparingPdf);
      try {
        let status = await astrologyApi.createLalKitabPdfJob({ ...target, language: lang });
        while (status.status !== "done" && status.status !== "failed") {
          await new Promise((r) => setTimeout(r, status.poll_after_ms || 2500));
          status = await astrologyApi.getLalKitabPdfJob(status.job_id);
        }
        if (status.status !== "done") throw new Error(status.error || ui.failed);
        const blob = await astrologyApi.downloadLalKitabPdfJob(status.job_id);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = status.filename || `DivinLink_LalKitab_${target.name || "Chart"}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
        if (status.coins_charged > 0) refreshWallet();
        toast.success(ui.pdfReady);
      } catch (caught: any) {
        if (caught?.code === "insufficient_coins") {
          savePreviewDraft("lal_kitab", target, "pdf");
          router.push(`/account/wallet?next=${encodeURIComponent("/lal-kitab?auto_pdf=1")}`);
        } else if (caught?.code === "authentication_required" || caught?.status === 401) {
          savePreviewDraft("lal_kitab", target, "pdf");
          router.push(`/login?next=${encodeURIComponent("/lal-kitab?auto_pdf=1")}`);
        } else {
          toast.error(caught?.message || ui.failed);
        }
      } finally {
        setDownloadingPdf(false);
        setPdfStatusText(null);
      }
    },
    [isSignedIn, lang, lastPayload, pdfFeature, refreshWallet, report?.pdf_coins, router, ui.failed, ui.pdfReady, ui.preparingPdf, walletBalance],
  );

  React.useEffect(() => {
    if (autoResumeRan.current || !isSignedIn || typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const wantsUnlock = sp.get("auto_unlock") === "1";
    const wantsPdf = sp.get("auto_pdf") === "1";
    if (!wantsUnlock && !wantsPdf) return;
    const draft = consumePreviewDraft<LalKitabRequest>("lal_kitab");
    if (!draft?.payload) return;
    autoResumeRan.current = true;
    const p = draft.payload;
    setLastPayload(p);
    if (wantsPdf || draft.action === "pdf") {
      void (async () => {
        try {
          const prev = await astrologyApi.lalKitab({ ...p, preview_mode: true });
          setReport(prev);
        } catch {
          // ignore
        }
        await runDirectLalKitabPdf(p);
      })();
    } else {
      void handleUnlockLalKitab(p);
    }
  }, [handleUnlockLalKitab, isSignedIn, runDirectLalKitabPdf]);

  function handleDownloadPdf() {
    void runDirectLalKitabPdf();
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!place) {
      toast.error(ui.placeNeeded);
      return;
    }
    if (feature && !feature.enabled) {
      toast.error(ui.failed);
      return;
    }
    void run({
      name: name.trim() || "Native",
      day: Number.isNaN(day) ? 15 : Math.min(31, Math.max(1, day)),
      month: Number.isNaN(month) ? 8 : Math.min(12, Math.max(1, month)),
      year: Number.isNaN(year) ? 1995 : Math.min(2100, Math.max(1800, year)),
      hour: Number.isNaN(hour) ? 10 : Math.min(12, Math.max(1, hour)),
      minute: Number.isNaN(minute) ? 30 : Math.min(59, Math.max(0, minute)),
      period,
      place: place.displayName || place.place,
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezoneOffset ?? 5.5,
      timezone_name: place.timezoneName ?? null,
      language: lang,
      preview_mode: true,
    });
  };

  // A chart already paid for is not charged again, so changing the year fetches only varshphal.
  const goToYear = (target: number) => {
    if (!lastPayload || !report) return;
    const clamped = Math.min(Math.max(target, 1), report.max_table_year);
    void run({ ...lastPayload, varshphal_year: clamped, language: lang, sections: "varshphal" }, { silent: true });
  };

  const v = report?.varshphal ?? null;
  const alt = report?.lagna_stability?.warning ? report.lagna_stability.alternate : null;
  const activeNatal: LalKitabAnalysis | null = report ? (showAlternate && alt ? alt : report.natal) : null;
  const activeAscSign = report ? (showAlternate && alt ? alt.ascendant_sign : report.ascendant_sign) : "";

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-[#fff8f3] via-[#fff8f3] to-[#fbf8f1] text-[#2a1e17] flex flex-col font-sans">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6">
        {!report ? (
          <>
            <div className="space-y-4 text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full border-2 border-amber-600 bg-gradient-to-tr from-amber-500 via-amber-300 to-amber-500 shadow-lg">
                <BookOpen className="size-8 text-amber-950" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-3.5 py-1 text-xs font-bold text-amber-900">
                {ui.badge}
              </div>
              <h1 className="font-cinzel text-3xl font-black tracking-tight text-amber-950 sm:text-5xl">{ui.title}</h1>
              <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#6b5840] sm:text-base">{ui.subtitle}</p>
              <div className="flex justify-center">
                <FeatureCoinBadge feature={feature} coins={feature?.coins ?? 20} language={lang} />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border border-amber-200/90 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="flex items-center gap-2 text-base font-bold text-amber-950">
                <User className="size-4 text-amber-600" />
                <span>{ui.birth}</span>
              </h2>

              <div>
                <label htmlFor="lk-name" className="mb-1 block text-xs font-semibold text-stone-700">{ui.name}</label>
                <input
                  id="lk-name"
                  type="text"
                  value={name}
                  maxLength={120}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700">{ui.date}</label>
                <KundliDateInput
                  day={Number.isNaN(day) ? "" : String(day)}
                  month={Number.isNaN(month) ? "" : String(month)}
                  year={Number.isNaN(year) ? "" : String(year)}
                  onDayChange={(v) => setDay(v === "" ? Number.NaN : parseInt(v, 10))}
                  onMonthChange={(v) => setMonth(v === "" ? Number.NaN : parseInt(v, 10))}
                  onYearChange={(v) => setYear(v === "" ? Number.NaN : parseInt(v, 10))}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700">{ui.time}</label>
                <KundliTimeInput
                  showSeconds={false}
                  hour={Number.isNaN(hour) ? "" : String(hour)}
                  minute={Number.isNaN(minute) ? "" : String(minute)}
                  period={period}
                  onHourChange={(v) => setHour(v === "" ? Number.NaN : parseInt(v, 10))}
                  onMinuteChange={(v) => setMinute(v === "" ? Number.NaN : parseInt(v, 10))}
                  onPeriodChange={setPeriod}
                />
                <p className="mt-1 text-2xs text-stone-500">{ui.timeNote}</p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">{ui.place}</label>
                <BirthPlaceField
                  value={place}
                  onChange={setPlace}
                  birthDate={{
                    year: Number.isNaN(year) ? 1995 : year,
                    month: Number.isNaN(month) ? 8 : month,
                    day: Number.isNaN(day) ? 15 : day,
                  }}
                  language={lang}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-700 py-4 text-base font-black text-white shadow-lg shadow-amber-600/30 transition-all hover:opacity-95 disabled:opacity-50"
              >
                <Scroll className="size-5" />
                <span>{loading ? ui.working : ui.submit}</span>
              </button>
            </form>
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/80 pb-4">
              <button
                type="button"
                onClick={() => {
                  setReport(null);
                  setLastPayload(null);
                  setShowAlternate(false);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300 bg-white px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-50"
              >
                <RotateCcw className="size-3.5" />
                <span>{ui.again}</span>
              </button>
              <div className="flex flex-wrap items-center gap-3">
                {loading ? <span className="text-xs font-semibold text-amber-800">{ui.working}</span> : null}
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-amber-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-amber-800 disabled:opacity-50"
                  title={ui.pdfIncluded}
                >
                  {downloadingPdf ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
                  <span>{pdfStatusText || `${ui.downloadPdf} (${pdfFeature?.coins ?? report.pdf_coins ?? 50} 🪙)`}</span>
                </button>
              </div>
            </div>

            <CalculatorReportCta
              slug="lal-kitab-report"
              lang={lang}
              highlight={{
                en: "Download your 1952 Lal Kitab Tewa, Karmic Debts (Rin), 12 monthly charts & Upay PDF.",
                bn: "আপনার ১৯৫২ লাল কিতাব টেবা, কর্মঋণ, ১২ মাসের ছক ও পরীক্ষিত প্রতিকার PDF অর্ডার করুন।",
                hi: "अपनी 1952 लाल किताब टेवा, कर्म ऋण, 12 मासिक चार्ट व उपाय PDF प्राप्त करें।",
              }}
              buildPrefill={() => {
                const rawPlace =
                  place ??
                  buildSelectedPlaceFallback({
                    place: lastPayload?.place,
                    latitude: lastPayload?.latitude,
                    longitude: lastPayload?.longitude,
                    timezone: lastPayload?.timezone,
                    timezoneName: lastPayload?.timezone_name,
                  });
                return {
                  person: {
                    name: name.trim() || report.name || "",
                    gender: profile?.gender === "female" || profile?.gender === "other" ? profile.gender : "male",
                    day,
                    month,
                    year,
                    timeKnown: true,
                    hour12: hour,
                    minute,
                    period,
                    place: inferPlaceWithTimezone(rawPlace),
                  },
                };
              }}
            />

            {alt ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-sm text-amber-950 shadow-sm">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <AlertTriangle className="size-5 shrink-0 text-amber-700 mt-0.5" />
                  <div>
                    <p className="font-bold">{ui.lagnaWarning}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-stone-700">
                      {ui.lagnaMsg
                        .replace("{mins}", String(Math.round(alt.minutes * 10) / 10))
                        .replace("{dir}", alt.side === "previous" ? ui.before : ui.after)
                        .replace("{sign}", alt.ascendant_sign)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAlternate((s) => !s)}
                  className="cursor-pointer rounded-full border border-amber-600 bg-white px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 shrink-0"
                >
                  {showAlternate ? `${ui.viewPrimary} (${report.ascendant_sign})` : `${ui.viewAlternate} (${alt.ascendant_sign})`}
                </button>
              </div>
            ) : null}

            <section className="space-y-3 rounded-3xl border-2 border-amber-300 bg-white p-6 shadow-sm sm:p-8">
              <h1 className="text-2xl font-black text-stone-900 sm:text-3xl">{report.name}</h1>
              <div className="flex flex-wrap gap-2 text-sm">
                <Chip tone={showAlternate && alt ? "rose" : "amber"}>
                  {ui.asc}: {activeAscSign} {!showAlternate ? `${report.ascendant_degree.toFixed(2)}°` : ""}
                </Chip>
                <Chip tone="amber">{ui.birthdayPlanet}: <PlanetText>{report.birthday_planet.name}</PlanetText></Chip>
                <Chip tone="amber">
                  {ui.cycleNow}: <PlanetText>{report.natal.planets.find((p) => p.planet === report.cycle_35_now.planet)?.name}</PlanetText>
                  {" "}({ui.age} {report.cycle_35_now.from_age}-{report.cycle_35_now.to_age})
                </Chip>
                <Chip>{report.ayanamsa} {report.ayanamsa_value.toFixed(4)}°</Chip>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-amber-900">{ui.chartKinds}</p>
                {(activeNatal?.chart_kinds ?? []).length === 0 ? (
                  <p className="text-sm text-stone-600">{ui.none}</p>
                ) : (
                  <ul className="space-y-2">
                    {(activeNatal?.chart_kinds ?? []).map((k) => (
                      <li key={k.id} className="text-sm text-stone-700">
                        <span className="font-semibold text-stone-900">{k.name}</span>
                        {" · "}
                        {k.reasons.join(" ")}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-amber-200/80 bg-white p-4 shadow-sm">
                <KundliDiamondChart
                  title={`${ui.natal}${showAlternate && alt ? ` (${alt.ascendant_sign})` : ""}`}
                  planets={toChartPlanets(activeNatal?.planets ?? report.natal.planets, lang, !showAlternate)}
                  ascSignNum={1}
                />
              </div>
              <div className="rounded-3xl border border-amber-200/80 bg-white p-4 shadow-sm">
                {report.is_locked || report.is_preview ? (
                  <div className="relative h-full min-h-[260px] flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/40 p-5 text-center space-y-3">
                    <div className="blur-[4px] opacity-40 pointer-events-none select-none w-full">
                      <KundliDiamondChart
                        title={`${ui.annual} · ${ui.yearOfLife}`}
                        planets={toChartPlanets(activeNatal?.planets ?? report.natal.planets, lang, false)}
                        ascSignNum={1}
                      />
                    </div>
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/75 backdrop-blur-xs p-4 space-y-2">
                      <span className="rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-extrabold text-amber-900">
                        🔒 {lang === "bn" ? "বর্ষফল ছক লক" : lang === "hi" ? "वर्षफल लॉक" : "Varshphal Chart Locked"}
                      </span>
                      <button
                        type="button"
                        disabled={unlocking}
                        onClick={() => void handleUnlockLalKitab()}
                        className="rounded-full bg-amber-500 hover:bg-amber-600 text-white px-4 py-1.5 text-xs font-extrabold shadow-sm cursor-pointer"
                      >
                        {lang === "bn"
                          ? `আনলক (${report.unlock_coins ?? feature?.coins ?? 20} 🪙)`
                          : lang === "hi" ? `अनलॉक करें (${report.unlock_coins ?? feature?.coins ?? 20} 🪙)` : `Unlock (${report.unlock_coins ?? feature?.coins ?? 20} 🪙)`}
                      </button>
                    </div>
                  </div>
                ) : v ? (
                  <KundliDiamondChart
                    title={`${ui.annual} · ${ui.yearOfLife} ${v.year}`}
                    planets={toChartPlanets(v.planets, lang, false)}
                    ascSignNum={1}
                  />
                ) : (
                  <p className="p-6 text-sm text-stone-600">{report.varshphal_note || ui.noTable}</p>
                )}
                {!report.is_locked && !report.is_preview && v ? (
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <button type="button" aria-label={ui.prev} disabled={loading || v.year <= 1} onClick={() => goToYear(v.year - 1)}
                      className="cursor-pointer rounded-full border border-amber-300 p-2 hover:bg-amber-50 disabled:opacity-40">
                      <ChevronLeft className="size-4" />
                    </button>
                    <span className="text-sm font-semibold tabular-nums text-stone-800">
                      {ui.yearOfLife} {v.year} · {v.starts} {ui.to} {v.ends}
                    </span>
                    {v.year === report.current_year_of_life ? <Chip tone="emerald">{ui.currentNow}</Chip> : null}
                    <button type="button" aria-label={ui.next} disabled={loading || v.year >= report.max_table_year} onClick={() => goToYear(v.year + 1)}
                      className="cursor-pointer rounded-full border border-amber-300 p-2 hover:bg-amber-50 disabled:opacity-40">
                      <ChevronRight className="size-4" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            {(report.is_locked || report.is_preview) && lastPayload ? (
              <PreviewLockGate
                tool="lal_kitab"
                payload={lastPayload}
                unlockCoins={report.unlock_coins ?? feature?.coins ?? 20}
                walletBalance={walletBalance}
                language={lang}
                guestPreviewsRemaining={report.guest_previews_remaining}
                unlocking={unlocking}
                onUnlock={() => void handleUnlockLalKitab()}
                pdfCoins={pdfFeature?.coins ?? report.pdf_coins ?? 50}
                pdfBusy={downloadingPdf}
                onDownloadPdf={!pdfFeature || pdfFeature.enabled !== false ? handleDownloadPdf : undefined}
                title={
                  lang === "bn"
                    ? "সম্পূর্ণ লাল কিতাব টেবা, ঋণ ও বর্ষফল আনলক করুন"
                    : lang === "hi"
                    ? "सम्पूर्ण लाल किताब टेवा, ऋण व वर्षफल अनलॉक करें"
                    : "Unlock Complete Lal Kitab Tewa, Rin & Varshphal"
                }
                description={
                  lang === "bn"
                    ? "আপনি জন্ম টেবা (লগ্ন ছক) দেখেছেন। কর্মফল ঋণ (Rin), শীর্ষ ৩ উপায়, ১২ মাসের ছক এবং বর্ষফল দেখতে আনলক করুন।"
                    : lang === "hi"
                    ? "आपने जन्म टेवा (लग्न चार्ट) देख लिया है। कर्म ऋण, शीर्ष उपाय, 12 मासिक चार्ट व वर्षफल देखने हेतु अनलॉक करें।"
                    : "You've viewed your Natal Tewa chart. Login and unlock to reveal Karmic Debts (Rin), Priority Remedies, 12 Monthly Charts, and Annual Varshphal."
                }
                highlights={
                  lang === "bn"
                    ? ["শীর্ষ ৩ মহাপ্রতিকার", "কর্মঋণ (Rin) ও খণ্ডন", "গ্রহ বিশ্লেষণ ও সতর্কতা", "বর্ষফল ও ১২ মাসিক ছক", "মসনুই গ্রহ ও টক্কর"]
                    : lang === "hi"
                    ? ["शीर्ष 3 महाउपाय", "कर्म ऋण (Rin) विश्लेषण", "ग्रह फल व सावधानियाँ", "वर्षफल व 12 मासिक चार्ट", "मसनूई ग्रह व टक्कर"]
                    : ["Top 3 Priority Remedies", "Karmic Debts (Rin)", "Planet Remedies & Cautions", "Annual Varshphal & 12 Months", "Artificial Planets & Takkar"]
                }
              />
            ) : (
              <>
            {activeNatal?.top_remedies ? (
              <TopRemediesCard items={activeNatal.top_remedies} title={ui.topRemedies} ui={ui} />
            ) : null}

            <Card title={`${ui.planets} · ${ui.natal}`} icon={<BookOpen className="size-5 text-amber-700" />}>
              <PlanetRows planets={activeNatal?.planets ?? report.natal.planets} ui={ui} />
            </Card>

            <Card title={ui.debts} icon={<AlertTriangle className="size-5 text-amber-700" />}>
              {(activeNatal?.debts ?? []).length === 0 ? (
                <p className="text-sm text-stone-600">{ui.noDebts}</p>
              ) : (
                <ul className="space-y-4">
                  {(activeNatal?.debts ?? []).map((d) => (
                    <li key={d.id} className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4 text-sm">
                      <p className="font-bold text-stone-900">{d.name}</p>
                      <p className="mt-1 text-stone-700">
                        {ui.triggered}: <PlanetText>{d.triggered_by.map((t) => `${t.name} (${ui.house} ${t.house})`).join(", ")}</PlanetText>
                      </p>
                      <p className="mt-2 text-stone-800">
                        <span className="font-semibold">{ui.remedies}: </span>
                        {d.remedy}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">{d.source}</p>
                    </li>
                  ))}
                  <li className="text-xs text-stone-600">{report.debt_remedy_rules}</li>
                </ul>
              )}
            </Card>

            {activeNatal ? <AnalysisDetails data={activeNatal} ui={ui} /> : null}

            {v ? (
              <>
                {v.top_remedies ? (
                  <TopRemediesCard items={v.top_remedies} title={`${ui.topRemedies} · ${ui.yearOfLife} ${v.year}`} ui={ui} />
                ) : null}

                {v.today ? (
                  <Card title={`${ui.todayChart} (${v.today.date} · ${ui.dayWord} ${v.today.day_of_month})`} icon={<Calendar className="size-5 text-amber-700" />}>
                    <div className="grid gap-6 md:grid-cols-2 items-center">
                      <KundliDiamondChart
                        title={`${ui.todayChart} · ${ui.dayWord} ${v.today.day_of_month}`}
                        planets={housesToChartPlanets(v.today.houses, lang)}
                        ascSignNum={1}
                      />
                      <div className="space-y-3 text-sm text-stone-700">
                        {v.today.analysis.artificial_planets && v.today.analysis.artificial_planets.length > 0 ? (
                          <div>
                            <p className="font-bold text-stone-900 mb-1">{ui.artificial}</p>
                            <ul className="space-y-1 text-xs">
                              {v.today.analysis.artificial_planets.map((ap, i) => (
                                <li key={`${ap.house}-${ap.acts_as}-${i}`}>
                                  {ui.house} {ap.house}: <PlanetText>{ap.names.join(" + ")}</PlanetText> → <PlanetText>{ap.acts_as_name}</PlanetText>
                                  {ap.variant_name ? ` (${ap.variant_name})` : ""}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        <p className="text-xs text-stone-500">p.174, p.215-216</p>
                      </div>
                    </div>
                  </Card>
                ) : null}

                {v.months && v.months.length > 0 ? (
                  <Card title={`${ui.monthlyCharts} · ${ui.yearOfLife} ${v.year}`} icon={<Calendar className="size-5 text-amber-700" />}>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {v.months.map((m) => {
                        const isCur = v.current_month?.month === m.month;
                        return (
                          <div
                            key={m.month}
                            className={`rounded-2xl border p-3 ${isCur ? "border-emerald-400 bg-emerald-50/40 ring-1 ring-emerald-300" : "border-amber-100 bg-amber-50/20"}`}
                          >
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
                              <span className="font-bold text-stone-900">
                                {ui.month.replace("{n}", String(m.month))}
                              </span>
                              {isCur ? <Chip tone="emerald">{ui.currentNow}</Chip> : null}
                            </div>
                            <p className="mb-2 text-2xs text-stone-500 tabular-nums">{m.starts} → {m.ends} · {ui.sunHouse} {m.sun_house}</p>
                            <KundliDiamondChart
                              title={`${m.month}`}
                              planets={housesToChartPlanets(m.houses, lang)}
                              ascSignNum={1}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                ) : null}

                <Card title={`${ui.annualPlanets} · ${ui.yearOfLife} ${v.year}`} icon={<Scroll className="size-5 text-amber-700" />}>
                  <div className="flex flex-wrap gap-2 text-sm">
                    {v.deceit_planets.length > 0 ? (
                      <Chip tone="rose">{ui.deceit}: <PlanetText>{v.planets.filter((p) => v.deceit_planets.includes(p.planet)).map((p) => p.name).join(", ")}</PlanetText></Chip>
                    ) : null}
                    {v.luck_planets.length > 0 ? (
                      <Chip tone="emerald">{ui.luck}: <PlanetText>{v.planets.filter((p) => v.luck_planets.includes(p.planet)).map((p) => p.name).join(", ")}</PlanetText></Chip>
                    ) : null}
                  </div>
                  <PlanetRows planets={v.planets} ui={ui} annual />
                  {v.natal_blank_filled.length > 0 ? (
                    <div>
                      <p className="mb-1.5 text-sm font-bold text-stone-800">{ui.filled}</p>
                      <ul className="space-y-1 text-sm text-stone-700">
                        {v.natal_blank_filled.map((f) => (
                          <li key={f.house}>
                            {ui.house} {f.house}: <PlanetText>{f.names.join(", ")}</PlanetText> · {ui.month.replace("{n}", String(f.month))}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-1 text-xs text-stone-500">p.213-214</p>
                    </div>
                  ) : null}
                </Card>
                <AnalysisDetails data={v} ui={ui} />
              </>
            ) : null}

            {report.planet_attributes && report.planet_attributes.length > 0 ? (
              <Card title={ui.attrRef} icon={<Sparkles className="size-5 text-amber-700" />}>
                {report.planet_attributes_note ? (
                  <p className="text-xs text-stone-600">{report.planet_attributes_note}</p>
                ) : null}
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {report.planet_attributes.map((pa) => (
                    <div key={pa.planet} className="rounded-xl border border-amber-100 bg-amber-50/30 p-3 text-xs">
                      <p className="font-bold text-stone-900"><PlanetText>{pa.name}</PlanetText></p>
                      <p className="mt-1 text-stone-700">{ui.colour}: {pa.colour}</p>
                      <p className="text-stone-600">{ui.kind}: {pa.kind} · {ui.timeOfEffect}: {pa.time_of_effect}</p>
                      {pa.acts_on ? <p className="text-sky-800">{ui.actsOn}: {pa.acts_on}</p> : null}
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}

            <Card title={ui.method} icon={<BookOpen className="size-5 text-amber-700" />}>
              <p className="text-sm leading-relaxed text-stone-700">{report.conventions}</p>
              <p className="text-xs text-stone-500">{report.source}</p>
            </Card>
              </>
            )}
          </div>
        )}
      </main>

      <FeatureCoinModal
        open={coinModalOpen}
        onClose={() => setCoinModalOpen(false)}
        featureName={feature?.name || ui.title}
        requiredCoins={feature?.coins ?? 20}
        walletBalance={walletBalance}
        reason={coinReason}
        language={lang}
      />

      <SiteFooter />
    </div>
  );
}
