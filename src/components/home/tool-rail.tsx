"use client";

import * as React from "react";
import Link from "next/link";
import {
  Flame,
  ShoppingBag,
  CalendarDays,
  Clock,
  PartyPopper,
  GraduationCap,
  Bot,
  Sparkles,
  Sun,
  MessageSquare,
  Phone,
  Orbit,
  Heart,
  Hand,
  ScanFace,
  Hash,
  Home,
  Hourglass,
  Moon,
  Gem,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
  BookOpen,
} from "lucide-react";
import { useLanguage } from "@/providers/language-provider";

export interface AstroToolItem {
  key: string;
  title: Record<string, string>;
  short: Record<string, string>;
  desc: Record<string, string>;
  icon: LucideIcon;
  route: string;
  badge?: Record<string, string>;
  gradient?: string;
  glow?: string;
}

export const HOME_TOOL_RAIL: AstroToolItem[] = [
  {
    key: "talk",
    title: { en: "Talk to Astrologer", bn: "কথা বলুন", hi: "बात करें" },
    short: { en: "Talk Live", bn: "কল করুন", hi: "कॉल करें" },
    desc: { en: "Instant voice guidance", bn: "লাইভ ফোন পরামর্শ", hi: "लाइव फ़ोन परामर्श" },
    icon: Phone,
    route: "/astrologers",
    badge: { en: "LIVE", bn: "লাইভ", hi: "लाइव" },
    gradient: "linear-gradient(135deg, #34d399 0%, #059669 55%, #065f46 100%)",
    glow: "rgba(5, 150, 105, 0.48)",
  },
  {
    key: "chat",
    title: { en: "Chat with Astrologer", bn: "চ্যাট করুন", hi: "चैट करें" },
    short: { en: "Chat Now", bn: "লাইভ চ্যাট", hi: "लाइव चैट" },
    desc: { en: "Private astro chat", bn: "তাৎক্ষণিক চ্যাট পরামর্শ", hi: "तुरंत चैट परामर्श" },
    icon: MessageSquare,
    route: "/astrologers",
    gradient: "linear-gradient(135deg, #a78bfa 0%, #7c3aed 55%, #4c1d95 100%)",
    glow: "rgba(124, 58, 237, 0.48)",
  },
  {
    key: "kundli",
    title: { en: "Kundli", bn: "জন্মকুণ্ডলী", hi: "जन्म कुंडली" },
    short: { en: "Free Kundli", bn: "ফ্রি কুণ্ডলী", hi: "फ्री कुंडली" },
    desc: { en: "Full birth chart & planets", bn: "সম্পূর্ণ লগ্ন ও গ্রহ অবস্থান", hi: "ग्रह भाव व लग्न चार्ट" },
    icon: Orbit,
    route: "/kundli",
    badge: { en: "FREE", bn: "ফ্রি", hi: "फ्री" },
    gradient: "linear-gradient(135deg, #fbbf24 0%, #f97316 55%, #c2410c 100%)",
    glow: "rgba(234, 88, 12, 0.48)",
  },
  {
    key: "matching",
    title: { en: "Kundli Matching", bn: "যোটক বিচার", hi: "कुंडली मिलान" },
    short: { en: "Match Making", bn: "যোটক মিলন", hi: "कुंडली मिलान" },
    desc: { en: "Guna milan compatibility", bn: "৩৬ অষ্টকূট গুণ মিলন", hi: "अष्टकूट गुण मिलान" },
    icon: Heart,
    route: "/kundli-matching",
    gradient: "linear-gradient(135deg, #fb7185 0%, #e11d48 55%, #9f1239 100%)",
    glow: "rgba(225, 29, 72, 0.48)",
  },
  {
    key: "horoscope",
    title: { en: "Daily Horoscope", bn: "দৈনিক রাশিফল", hi: "दैनिक राशिफल" },
    short: { en: "Horoscope", bn: "রাশিফল", hi: "राशिफल" },
    desc: { en: "Today's moon transit & panchang", bn: "আজকের গ্রহের প্রভাব", hi: "आज का चंद्र गोचर" },
    icon: Sun,
    route: "/daily-horoscope",
    gradient: "linear-gradient(135deg, #fde047 0%, #f59e0b 55%, #b45309 100%)",
    glow: "rgba(245, 158, 11, 0.48)",
  },
  {
    key: "panchang",
    title: { en: "Vedic Panchang", bn: "দৈনিক পঞ্জিকা", hi: "दैनिक पंचांग" },
    short: { en: "Panchang", bn: "পঞ্জিকা", hi: "पंचांग" },
    desc: { en: "Tithi, Nakshatra, Horas & Choghadiya", bn: "তিথি, নক্ষত্র ও সূর্যোদয়", hi: "तिथि, नक्षत्र व चौघड़िया" },
    icon: CalendarDays,
    route: "/panchang",
    gradient: "linear-gradient(135deg, #818cf8 0%, #4f46e5 55%, #312e81 100%)",
    glow: "rgba(79, 70, 229, 0.46)",
  },
  {
    key: "ai_astrologer",
    title: { en: "AI Astrologer", bn: "এআই জ্যোতিষী", hi: "एआई ज्योतिषी" },
    short: { en: "AI Guru", bn: "এআই গুরু", hi: "एआई गुरु" },
    desc: { en: "24/7 Vedic RAG & NASA JPL Ephemeris", bn: "তাৎক্ষণিক শাস্ত্রীয় গণনা", hi: "24/7 वैदिक विश्लेषण" },
    icon: Bot,
    route: "/ai-astrologer",
    badge: { en: "AI", bn: "এআই", hi: "एआई" },
    gradient: "linear-gradient(135deg, #38bdf8 0%, #0284c7 55%, #075985 100%)",
    glow: "rgba(2, 132, 199, 0.46)",
  },
  {
    key: "tarot",
    title: { en: "Tarot Reading", bn: "ট্যারো রিডিং", hi: "टैरो कार्ड" },
    short: { en: "Tarot", bn: "ট্যারো", hi: "टैरो" },
    desc: { en: "78-card chrono-astrology oracle", bn: "রহস্যময় ট্যারো নির্দেশনা", hi: "मार्गदर्शक कार्ड वाचन" },
    icon: Sparkles,
    route: "/tarot",
    gradient: "linear-gradient(135deg, #e879f9 0%, #a21caf 55%, #701a75 100%)",
    glow: "rgba(162, 28, 175, 0.46)",
  },
  {
    key: "lal_kitab",
    title: { en: "Lal Kitab Kundli", bn: "লাল কিতাব কুণ্ডলী", hi: "लाल किताब कुंडली" },
    short: { en: "Lal Kitab", bn: "লাল কিতাব", hi: "लाल किताब" },
    desc: { en: "Teva, Rin, sleeping planets & age-table Varshphal", bn: "টেবা, ঋণ, সুপ্ত গ্রহ ও বর্ষফল", hi: "टेवा, ऋण, सोए ग्रह व वर्षफल" },
    icon: BookOpen,
    route: "/lal-kitab",
    gradient: "linear-gradient(135deg, #f87171 0%, #dc2626 55%, #7f1d1d 100%)",
    glow: "rgba(220, 38, 38, 0.48)",
  },
  {
    key: "numerology",
    title: { en: "Numerology", bn: "সংখ্যা জ্যোতিষ", hi: "अंक ज्योतिष" },
    short: { en: "Numerology", bn: "সংখ্যাতত্ত্ব", hi: "अंकविद्या" },
    desc: { en: "Lo Shu grid & Mulank", bn: "মূলাঙ্ক, ভাগ্যাঙ্ক ও লো শু গ্রিড", hi: "मूलांक व भाग्यशाली अंक" },
    icon: Hash,
    route: "/numerology",
    gradient: "linear-gradient(135deg, #fb923c 0%, #ea580c 55%, #9a3412 100%)",
    glow: "rgba(234, 88, 12, 0.46)",
  },
  {
    key: "vastu",
    title: { en: "Vastu Shastra", bn: "বাস্তু শাস্ত্র", hi: "वास्तु शास्त्र" },
    short: { en: "Vastu", bn: "বাস্তু", hi: "वास्तु" },
    desc: { en: "16 Zones & remedies", bn: "১৬টি বাস্তু দিক ও শান্তি", hi: "16 दिशाएं व वास्तु शांति" },
    icon: Home,
    route: "/vastu",
    gradient: "linear-gradient(135deg, #2dd4bf 0%, #0d9488 55%, #115e59 100%)",
    glow: "rgba(13, 148, 136, 0.46)",
  },
  {
    key: "palm",
    title: { en: "Palm Reading", bn: "হস্তরেখা বিচার", hi: "हस्तरेखा" },
    short: { en: "Palm Scan", bn: "হস্তরেখা", hi: "हस्तरेखा" },
    desc: { en: "Lines & mounts decoded", bn: "করতল রেখা বিশ্লেষণ", hi: "हथेली रेखाएं" },
    icon: Hand,
    route: "/palm-reading",
    badge: { en: "3D", bn: "৩ডি", hi: "3D" },
    gradient: "linear-gradient(135deg, #f472b6 0%, #db2777 55%, #831843 100%)",
    glow: "rgba(219, 39, 119, 0.46)",
  },
  {
    key: "face",
    title: { en: "Face Reading", bn: "মুখাবয়ব বিচার", hi: "समुद्रिक शास्त्र" },
    short: { en: "Face Read", bn: "সমুদ্রিক", hi: "फेस रीडिंग" },
    desc: { en: "AI samudrika reading", bn: "সমুদ্রিক লক্ষণ শাস্ত্র", hi: "चेहरा पठन" },
    icon: ScanFace,
    route: "/face-reading",
    gradient: "linear-gradient(135deg, #60a5fa 0%, #2563eb 55%, #1e3a8a 100%)",
    glow: "rgba(37, 99, 235, 0.46)",
  },
  {
    key: "muhurat",
    title: { en: "Shubh Muhurat", bn: "শুভ মুহূর্ত ও কাল", hi: "शुभ मुहूर्त" },
    short: { en: "Muhurat", bn: "মুহূর্ত", hi: "मुहूर्त" },
    desc: { en: "Vivah, Griha Pravesh & auspicious timings", bn: "বিবাহ, গৃহপ্রবেশ ও যাত্রা", hi: "विवाह व गृह प्रवेश" },
    icon: Clock,
    route: "/muhurat",
    gradient: "linear-gradient(135deg, #4ade80 0%, #16a34a 55%, #14532d 100%)",
    glow: "rgba(22, 163, 74, 0.46)",
  },
  {
    key: "festivals",
    title: { en: "Festivals 2026", bn: "উৎসব ও ব্রত পঞ্জিকা", hi: "त्योहार व व्रत" },
    short: { en: "Festivals", bn: "উৎসব", hi: "त्योहार" },
    desc: { en: "Sanatan calendar, holy vrats & tithis", bn: "সনাতন ধর্মীয় উৎসব ও ব্রত", hi: "सनातन पर्व व व्रत तिथियां" },
    icon: PartyPopper,
    route: "/festivals",
    gradient: "linear-gradient(135deg, #fb7185 0%, #e11d48 55%, #881337 100%)",
    glow: "rgba(225, 29, 72, 0.46)",
  },
  {
    key: "purohits",
    title: { en: "Vedic Purohits", bn: "অনলাইন পূজা ও হোম", hi: "वैदिक पुरोहित व पूजा" },
    short: { en: "Live Puja", bn: "লাইভ পূজা", hi: "लाइव पूजा" },
    desc: { en: "Book Vedic Pandits & live online havans", bn: "বৈদিক পুরোহিত বুকিং", hi: "पंडित जी बुकिंग" },
    icon: Flame,
    route: "/purohits",
    gradient: "linear-gradient(135deg, #fb923c 0%, #dc2626 55%, #991b1b 100%)",
    glow: "rgba(220, 38, 38, 0.48)",
  },
  {
    key: "shop",
    title: { en: "AstroStore", bn: "পবিত্র স্টোর", hi: "एस्ट्रो स्टोर" },
    short: { en: "AstroStore", bn: "স্টোর", hi: "स्टोर" },
    desc: { en: "Consecrated Rudraksha & Gemstones", bn: "সিদ্ধ রুদ্রাক্ষ ও রত্ন", hi: "अभिमंत्रित रुद्राक्ष" },
    icon: ShoppingBag,
    route: "/shop",
    gradient: "linear-gradient(135deg, #f59e0b 0%, #b45309 55%, #6e1515 100%)",
    glow: "rgba(180, 83, 9, 0.48)",
  },
  {
    key: "courses",
    title: { en: "Gurukul Courses", bn: "গুরুকুল শিক্ষা", hi: "गुरुकुल विद्या" },
    short: { en: "Gurukul", bn: "গুরুকুল", hi: "गुरुकुल" },
    desc: { en: "Sacred occult wisdom & masterclasses", bn: "জ্যোতিষ ও সনাতন শাস্ত্র পাঠ", hi: "प्रमाणित ज्योतिष पाठ्यक्रम" },
    icon: GraduationCap,
    route: "/courses",
    gradient: "linear-gradient(135deg, #34d399 0%, #0d9488 55%, #134e4a 100%)",
    glow: "rgba(13, 148, 136, 0.46)",
  },
  {
    key: "dasha",
    title: { en: "Dasha Calculator", bn: "দশা ক্যালকুলেটর", hi: "दशा कैलकुलेटर" },
    short: { en: "Dasha", bn: "দশা", hi: "दशा" },
    desc: { en: "Vimshottari & timeline", bn: "বিংশোত্তরী ও যোগিনী দশা", hi: "विंशोत्तरी व योगिनी" },
    icon: Hourglass,
    route: "/dasha-calculator",
    gradient: "linear-gradient(135deg, #c084fc 0%, #7e22ce 55%, #581c87 100%)",
    glow: "rgba(126, 34, 206, 0.46)",
  },
  {
    key: "rashi",
    title: { en: "Rashi Finder", bn: "রাশি নির্ণয়", hi: "राशि निर्धारण" },
    short: { en: "Rashi", bn: "রাশি", hi: "राशि" },
    desc: { en: "Your moon sign", bn: "সঠিক চন্দ্র রাশি নির্ণয়", hi: "सटीक चंद्र राशि" },
    icon: Moon,
    route: "/rashi-calculator",
  },
  {
    key: "nakshatra",
    title: { en: "Nakshatra", bn: "নক্ষত্র নির্ণয়", hi: "नक्षत्र" },
    short: { en: "Nakshatra", bn: "নক্ষত্র", hi: "नक्षत्र" },
    desc: { en: "Birth star & pada", bn: "জন্ম নক্ষত্র ও পদ", hi: "जन्म नक्षत्र व पद" },
    icon: Sparkles,
    route: "/nakshatra-calculator",
  },
  {
    key: "kp",
    title: { en: "KP Astrology", bn: "কেপি জ্যোতিষ", hi: "केपी ज्योतिष" },
    short: { en: "KP", bn: "কেপি", hi: "केपी" },
    desc: { en: "Krishnamurti sub-lords", bn: "কৃষ্ণমূর্তি পদ্ধতি সাব-লর্ড", hi: "कृष्णमूर्ति पद्धति" },
    icon: Gem,
    route: "/kp-calculator",
  },
  {
    key: "verify",
    title: { en: "Verification Hub", bn: "সনদ যাচাইকরণ", hi: "सत्यापन केंद्र" },
    short: { en: "Verify", bn: "যাচাই", hi: "सत्यापन" },
    desc: { en: "Cryptographic certificate ledger", bn: "ডিজিটাল সনদ ও প্রেসক্রিপশন", hi: "डिजिटल प्रमाण पत्र" },
    icon: ShieldCheck,
    route: "/verify",
  },
];

export function ToolRail() {
  const { language } = useLanguage();
  const lang = (["en", "bn", "hi"].includes(language) ? language : "en") as "en" | "bn" | "hi";
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const offset = direction === "left" ? -280 : 280;
      scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
  };

  return (
    <section className="relative w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-6">
      <div className="relative group/rail rounded-2xl border border-white/80 bg-white/75 backdrop-blur-md px-3 sm:px-5 py-3 shadow-[0_14px_34px_-18px_rgba(110,60,50,0.28)]">
        {/* Left Arrow Button */}
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Scroll left"
          className="hidden sm:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-10 size-9 rounded-full bg-white border border-[#f59e0b]/40 shadow-md text-[#78350f] items-center justify-center opacity-85 group-hover/rail:opacity-100 transition-all hover:bg-[#fff7ed] hover:scale-105 cursor-pointer"
        >
          <ChevronLeft className="size-5" />
        </button>

        {/* Scroll Container */}
        <div
          ref={scrollRef}
          className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar scroll-smooth py-2.5 px-1 sm:px-8"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {HOME_TOOL_RAIL.map((tool, idx) => {
            const Icon = tool.icon;
            const badge = tool.badge?.[lang];
            const sheenDelay = `${((idx % 6) * 0.45).toFixed(2)}s`;
            const grad = tool.gradient ?? "linear-gradient(135deg, #fbbf24 0%, #f97316 55%, #b45309 100%)";
            const glow = tool.glow ?? "rgba(234, 88, 12, 0.45)";
            return (
              <Link
                key={tool.key}
                href={tool.route}
                className="group relative flex flex-col items-center shrink-0 w-[72px] sm:w-[78px] transition-transform duration-300 hover:-translate-y-1.5 focus:outline-hidden"
              >
                {/* Reflective Glossy Medallion */}
                <div className="relative">
                  <div
                    className="dl-gloss-badge size-[60px] sm:size-[66px] rounded-2xl flex items-center justify-center border border-white/60 transition-transform duration-300 group-hover:scale-105"
                    style={
                      {
                        background: grad,
                        "--badge-glow": glow,
                        "--sheen-delay": sheenDelay,
                      } as React.CSSProperties
                    }
                  >
                    <Icon
                      className="relative z-10 size-7 sm:size-[30px] stroke-[2.25] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.32)] transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>

                  {/* Badge */}
                  {badge && (
                    <span className="absolute -top-1.5 -right-1.5 z-20 px-1.5 py-0.5 rounded-full bg-[#dc2626] text-white text-[9px] font-black uppercase tracking-wider shadow-md border border-white">
                      {badge}
                    </span>
                  )}
                </div>

                {/* Compact Label */}
                <span className="mt-2.5 text-center text-[11.5px] sm:text-xs font-extrabold text-[#1d1a1c] leading-tight group-hover:text-[#b45309] transition-colors line-clamp-1">
                  {tool.short[lang]}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Right Arrow Button */}
        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Scroll right"
          className="hidden sm:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-10 size-9 rounded-full bg-white border border-[#f59e0b]/40 shadow-md text-[#78350f] items-center justify-center opacity-85 group-hover/rail:opacity-100 transition-all hover:bg-[#fff7ed] hover:scale-105 cursor-pointer"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
    </section>
  );
}
