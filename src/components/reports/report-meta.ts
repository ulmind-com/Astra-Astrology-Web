import type { ReportProduct } from "@/types";
import type { ReportLang } from "./report-copy";

export type ReportCategoryId = "all" | "life" | "marriage" | "remedies" | "numerology";

export interface ReportCategoryTab {
  id: ReportCategoryId;
  label: Record<ReportLang, string>;
}

export const REPORT_CATEGORY_TABS: ReportCategoryTab[] = [
  { id: "all", label: { en: "All Reports", bn: "সব রিপোর্ট", hi: "सभी रिपोर्ट" } },
  { id: "life", label: { en: "Complete Life Kundli", bn: "সম্পূর্ণ জীবন কুণ্ডলী", hi: "सम्पूर्ण जीवन कुंडली" } },
  { id: "marriage", label: { en: "Marriage & Match", bn: "বিবাহ ও যোটক মিলন", hi: "विवाह एवं मिलान" } },
  { id: "remedies", label: { en: "Lal Kitab & Remedies", bn: "লাল কিতাব ও প্রতিকার", hi: "लाल किताब व उपाय" } },
  { id: "numerology", label: { en: "Name & Numerology", bn: "নাম ও নিউমেরোলজি", hi: "नाम एवं अंक ज्योतिष" } },
];

export interface QuickQuestionPrompt {
  id: string;
  slug: string;
  question: Record<ReportLang, string>;
  badge: Record<ReportLang, string>;
}

export const QUICK_FINDER_QUESTIONS: QuickQuestionPrompt[] = [
  {
    id: "career-life",
    slug: "kundli-report",
    question: {
      en: "Career, wealth, health & whole-life roadmap?",
      bn: "ক্যারিয়ার, অর্থ, স্বাস্থ্য ও পুরো জীবনের দিকনির্দেশ?",
      hi: "करियर, धन, स्वास्थ्य और सम्पूर्ण जीवन का नक्शा?",
    },
    badge: { en: "80+ Page Dossier", bn: "৮০+ পাতার রিপোর্ট", hi: "80+ पेज रिपोर्ट" },
  },
  {
    id: "marriage-match",
    slug: "kundli-milan-report",
    question: {
      en: "Marriage compatibility, Manglik & Nadi check?",
      bn: "বিবাহ যোটক মিলন, মাঙ্গলিক ও নাড়ী দোষ বিচার?",
      hi: "विवाह गुण मिलान, मांगलिक और नाड़ी दोष जाँच?",
    },
    badge: { en: "36-Guna + BNN", bn: "৩৬ গুণ + BNN", hi: "36 गुण + BNN" },
  },
  {
    id: "remedies-debt",
    slug: "lal-kitab-report",
    question: {
      en: "Karmic debts (Rin) & practical Lal Kitab upay?",
      bn: "কর্মঋণ (পিতৃ/মাতৃ ঋণ) ও লাল কিতাবের সহজ উপায়?",
      hi: "कर्म ऋण और लाल किताब के अचूक उपाय?",
    },
    badge: { en: "1952 Lal Kitab", bn: "১৯৫২ লাল কিতাব", hi: "1952 लाल किताब" },
  },
  {
    id: "numerology-luck",
    slug: "numerology-report",
    question: {
      en: "Lucky name spelling, mobile number, Lo Shu grid & business fit?",
      bn: "শুভ নামের বানান, মোবাইল নম্বর, লো শু গ্রিড ও ব্যবসার ভাগ্য?",
      hi: "शुभ नाम वर्तनी, मोबाइल नंबर, लो शु ग्रिड और व्यवसाय तालमेल?",
    },
    badge: { en: "Lo Shu + Mobile", bn: "লো শু + মোবাইল", hi: "लो शु + मोबाइल" },
  },
];

const DEFAULT_COVERS: Record<string, string> = {
  "kundli-report": "/reports/covers/kundli-report.webp",
  "lal-kitab-report": "/reports/covers/lal-kitab-report.webp",
  "kundli-milan-report": "/reports/covers/kundli-milan-report.webp",
  "numerology-report": "/reports/covers/numerology-report.webp",
};

const DEFAULT_SAMPLES: Record<string, string[]> = {
  "kundli-report": [
    "/reports/samples/kundli-report-p1.webp",
    "/reports/samples/kundli-report-p2.webp",
    "/reports/samples/kundli-report-p3.webp",
    "/reports/samples/kundli-report-p4.webp",
  ],
  "lal-kitab-report": [
    "/reports/samples/lal-kitab-report-p1.webp",
    "/reports/samples/lal-kitab-report-p2.webp",
    "/reports/samples/lal-kitab-report-p3.webp",
    "/reports/samples/lal-kitab-report-p4.webp",
  ],
  "kundli-milan-report": [
    "/reports/samples/kundli-milan-report-p1.webp",
    "/reports/samples/kundli-milan-report-p2.webp",
    "/reports/samples/kundli-milan-report-p3.webp",
    "/reports/samples/kundli-milan-report-p4.webp",
  ],
  "numerology-report": [
    "/reports/samples/numerology-report-p1.webp",
    "/reports/samples/numerology-report-p2.webp",
    "/reports/samples/numerology-report-p3.webp",
    "/reports/samples/numerology-report-p4.webp",
  ],
};

const DEPTH_BADGES: Record<string, Record<ReportLang, string>> = {
  kundli: {
    en: "80+ Pages · Horosoft, BNN & KP",
    bn: "৮০+ পাতা · হরোসফট, BNN ও KP",
    hi: "80+ पेज · होरोसॉफ्ट, BNN और KP",
  },
  lal_kitab: {
    en: "9 Pages · 1952 Tewa & 12 Monthly Charts",
    bn: "৯ পাতা · ১৯৫২ টেবা ও ১২ মাসিক ছক",
    hi: "9 पेज · 1952 टेवा व 12 मासिक चार्ट",
  },
  milan: {
    en: "8 Pages · 36-Guna, Dashakoot & BNN",
    bn: "৮ পাতা · ৩৬ গুণ, দশকূট ও BNN",
    hi: "8 पेज · 36 गुण, दशकूट और BNN",
  },
  varshphal: {
    en: "7 Pages · Tajika, Mudda & Transits",
    bn: "৭ পাতা · তাজিক, মুদ্দা ও গোচর",
    hi: "7 पेज · ताजिक, मुद्दा और गोचर",
  },
  numerology: {
    en: "9+ Pages · Lo Shu, Name, Mobile & Business",
    bn: "৯+ পাতা · লো শু, নাম, মোবাইল ও ব্যবসা",
    hi: "9+ पेज · लो शु, नाम, मोबाइल और व्यवसाय",
  },
};

export function resolveReportCover(product: Pick<ReportProduct, "slug" | "cover_image_url">): string | null {
  return product.cover_image_url || DEFAULT_COVERS[product.slug] || null;
}

export function resolveReportSamples(product: Pick<ReportProduct, "slug" | "sample_pages">): string[] {
  if (product.sample_pages && product.sample_pages.length > 0) {
    return product.sample_pages;
  }
  return DEFAULT_SAMPLES[product.slug] || [];
}

export function reportDepthLabel(
  product: Pick<ReportProduct, "template" | "options">,
  lang: ReportLang,
): string | null {
  return DEPTH_BADGES[product.template]?.[lang] ?? null;
}

export function matchesReportCategory(
  product: Pick<ReportProduct, "template" | "slug">,
  cat: ReportCategoryId,
): boolean {
  if (cat === "all") return true;
  if (cat === "life") return product.template === "kundli" || product.slug.includes("bhagya");
  if (cat === "marriage") return product.template === "milan" || product.slug.includes("marriage");
  if (cat === "remedies") return product.template === "lal_kitab" || product.slug.includes("karz");
  if (cat === "numerology") return product.template === "numerology";
  return true;
}
