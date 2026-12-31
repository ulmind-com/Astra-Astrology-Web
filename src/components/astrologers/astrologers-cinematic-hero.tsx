"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  Sparkles,
  Search,
  X,
  Flame,
  Award,
  Video,
  Phone,
  MessageSquare,
  Lock,
  Compass,
} from "lucide-react";

import { pick } from "@/lib/pick-language";
import "./astrologers-sanctuary.css";
import type { AstrologyLanguage } from "@/types";

const HERO_I18N = {
  en: {
    scriptTag: "Sacred Vedic Astrological Council",
    titleMain: "The Celestial Council of",
    titleHighlight: "Vedic Gurus & Acharyas",
    subtitle:
      "Direct 1-on-1 private video chambers, encrypted audio calls, and instant confidential chats with India's most revered master astrologers, numerologists, and tarot mystics.",
    searchPlaceholder: "Search by guru name, kundli dosha, or specialization...",
    beacon: "54+ Verified Vedic Acharyas Live in Chamber",
    trust1: "100% Private & Encrypted",
    trust1Sub: "Confidential Chambers",
    trust2: "Vedic Lineage Verified",
    trust2Sub: "Traditional Acharyas",
    trust3: "4.98★ Rated",
    trust3Sub: "120,000+ Consultations",
    trust4: "Instant 60s Connect",
    trust4Sub: "Zero Waiting Time",
    pill1: "Vivah & Kundli 7th Lord Alignment",
    pill2: "Career Surge & D10 Raj Yoga",
    pill3: "Shani Sade Sati Protection",
    pill4: "Authentic Gemstone & Rudraksha Remedies",
  },
  bn: {
    scriptTag: "পরম বৈদিক জ্যোতিষ ও আচার্য পরিষদ",
    titleMain: "ভারতের শীর্ষ প্রামাণ্য",
    titleHighlight: "বৈদিক আচার্য ও মহাগুরু পরিষদ",
    subtitle:
      "১০০% ব্যক্তিগত ও সম্পূর্ণ গোপনীয় পরামর্শ। সরাসরি লাইভ এইচডি ভিডিও চেম্বার, সুরক্ষিত অডিও কল বা তাৎক্ষণিক চ্যাটে দেশের শীর্ষ বৈদিক জ্যোতিষীদের থেকে জানুন জীবনের নির্ভুল পথ।",
    searchPlaceholder: "আচার্যের নাম, কুণ্ডলী দোষ বা বিষয় লিখে খুঁজুন...",
    beacon: "৫৪+ প্রামাণ্য বৈদিক আচার্য এখন লাইভ চেম্বারে উপস্থিত",
    trust1: "১০০% সম্পূর্ণ গোপনীয়",
    trust1Sub: "এন্ড-টু-এন্ড সুরক্ষিত",
    trust2: "শাস্ত্রীয় পরম্পরা যাচাইকৃত",
    trust2Sub: "অভিজ্ঞ বৈদিক পণ্ডিত",
    trust3: "৪.৯৮★ রেটিং",
    trust3Sub: "১,২০,০০০+ সন্তুষ্ট সেবাগ্রহণকারী",
    trust4: "মাত্র ৬০ সেকেন্ডে সংযোগ",
    trust4Sub: "বিনা অপেক্ষায় সরাসরি পরামর্শ",
    pill1: "বিবাহ যোগ ও সপ্তম ভাব বিচার",
    pill2: "কর্মজীবনে উন্নতি ও দশমাংশ রাজযোগ",
    pill3: "শনির সাড়ে সাতি ও ধাইয়া রক্ষা কবচ",
    pill4: "শাস্ত্রীয় রত্ন ও রুদ্রাক্ষের নিখুঁত প্রেসক্রিপশন",
  },
  hi: {
    scriptTag: "परम वैदिक ज्योतिष एवं आचार्य परिषद",
    titleMain: "भारत के शीर्ष प्रमाणित",
    titleHighlight: "वैदिक ज्योतिषी एवं महागुरु परिषद",
    subtitle:
      "100% व्यक्तिगत एवं पूर्णतः गोपनीय परामर्श। सीधे लाइव एचडी वीडियो चैंबर, सुरक्षित ऑडियो कॉल या त्वरित चैट से भारत के शीर्ष वैदिक ज्योतिषियों से पाएं जीवन का संपूर्ण समाधान।",
    searchPlaceholder: "ज्योतिषी का नाम, कुंडली दोष या समस्या खोजें...",
    beacon: "54+ प्रमाणित वैदिक ज्योतिषी लाइव चैंबर में उपस्थित",
    trust1: "100% पूर्णतः गोपनीय",
    trust1Sub: "सुरक्षित निजी चैंबर",
    trust2: "शास्त्र सम्मत परंपरा",
    trust2Sub: "प्रमाणित अनुभवी विद्वान",
    trust3: "4.98★ रेटिंग",
    trust3Sub: "1,20,000+ सफल परामर्श",
    trust4: "60 सेकंड में तुरंत कनेक्ट",
    trust4Sub: "बिना प्रतीक्षा सीधे परामर्श",
    pill1: "विवाह योग एवं सप्तम भाव विचार",
    pill2: "करियर में पदोन्नति एवं राजयोग",
    pill3: "शनि साढ़े साती एवं ढैया निवारण",
    pill4: "प्रामाणिक रत्न एवं रुद्राक्ष परामर्श",
  },
} as const;

interface AstrologersCinematicHeroProps {
  language: AstrologyLanguage;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onlineCount?: number;
}

export function AstrologersCinematicHero({
  language,
  searchQuery,
  onSearchChange,
  onlineCount = 54,
}: AstrologersCinematicHeroProps) {
  const t = HERO_I18N[language] ?? HERO_I18N.en;
  const stageRef = React.useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  // Mouse tracking with soft physics easing
  const [pointer, setPointer] = React.useState({ x: 50, y: 40 });

  const handleMouseMove = React.useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (shouldReduceMotion) return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setPointer({
        x: Math.min(95, Math.max(5, x)),
        y: Math.min(90, Math.max(10, y)),
      });
    },
    [shouldReduceMotion]
  );

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      className="astrologers-sanctuary-stage relative overflow-hidden rounded-[32px] sm:rounded-[40px] border border-amber-500/30 shadow-[0_25px_60px_-15px_rgba(217,119,6,0.18)] mb-10 transition-colors duration-500"
      style={
        {
          "--mx": `${pointer.x}%`,
          "--my": `${pointer.y}%`,
          background: `
            radial-gradient(circle 520px at var(--mx) var(--my), rgba(245, 158, 11, 0.22), transparent 75%),
            radial-gradient(ellipse 80% 50% at 50% 0%, rgba(251, 191, 36, 0.28), transparent 85%),
            linear-gradient(180deg, #fdf6ee 0%, #f7dfce 50%, #fdf4ec 100%)
          `,
        } as React.CSSProperties
      }
    >
      {/* Background Sacred Geometric Kundli & Orbital Rings */}
      <div className="pointer-events-none absolute -right-24 -top-24 size-[440px] sm:size-[560px] md:size-[640px] opacity-25">
        <div className="size-full animate-spin-slow-cw">
          <svg viewBox="0 0 400 400" className="size-full text-amber-700/60" fill="none">
            {/* Concentric Vedic Mandalas */}
            <circle cx="200" cy="200" r="190" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
            <circle cx="200" cy="200" r="150" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="200" cy="200" r="115" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="200" cy="200" r="80" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="200" cy="200" r="45" stroke="currentColor" strokeWidth="1" />

            {/* 12-Bhava Division Rays */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 200 + 45 * Math.cos(angle);
              const y1 = 200 + 45 * Math.sin(angle);
              const x2 = 200 + 190 * Math.cos(angle);
              const y2 = 200 + 190 * Math.sin(angle);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1" opacity="0.6" />;
            })}

            {/* Central Bindu */}
            <circle cx="200" cy="200" r="8" fill="currentColor" opacity="0.4" />
          </svg>
        </div>
      </div>

      {/* Floating Planetary Glyphs in Orbit */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Sun Glyphs */}
        <div className="absolute top-8 right-16 sm:right-28 flex items-center gap-1.5 rounded-full bg-white/80 backdrop-blur-md px-3 py-1 text-xs font-black text-amber-950 shadow-md border border-amber-400/40 animate-float-1">
          <span className="text-amber-500 font-bold text-sm">☉</span>
          <span>{pick(language, "Surya · Sun", "সূর্য", "सूर्य")}</span>
        </div>

        {/* Jupiter Glyph */}
        <div className="absolute bottom-28 right-12 sm:right-36 flex items-center gap-1.5 rounded-full bg-white/80 backdrop-blur-md px-3 py-1 text-xs font-black text-amber-950 shadow-md border border-amber-400/40 animate-float-2">
          <span className="text-amber-500 font-bold text-sm">♃</span>
          <span>{pick(language, "Brihaspati · Jupiter", "বৃহস্পতি", "बृहस्पति")}</span>
        </div>

        {/* Venus Glyph */}
        <div className="absolute top-28 right-4 sm:right-10 hidden md:flex items-center gap-1.5 rounded-full bg-white/80 backdrop-blur-md px-2.5 py-1 text-2xs font-black text-amber-950 shadow-md border border-amber-400/40 animate-float-3">
          <span className="text-rose-500 font-bold text-xs">♀</span>
          <span>{pick(language, "Shukra · Venus", "শুক্র", "शुक्र")}</span>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-14 md:px-14">
        {/* Top Script Accent & Live Radar Beacon */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          {/* Live Radar Beacon Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 backdrop-blur-md px-4 py-1.5 text-xs font-black tracking-wide text-emerald-950 shadow-sm">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-600" />
            </span>
            <span>
              {language === "bn"
                ? `${onlineCount}+ প্রামাণ্য বৈদিক আচার্য এখন লাইভ চেম্বারে`
                : language === "hi"
                ? `${onlineCount}+ प्रमाणित वैदिक ज्योतिषी लाइव चैंबर में`
                : `${onlineCount}+ Verified Vedic Acharyas Live in Chamber`}
            </span>
          </div>

          {/* Script Subheading */}
          <span className="font-serif italic text-amber-900/80 text-sm sm:text-base font-medium">
            ✦ {t.scriptTag}
          </span>
        </div>

        {/* Main Display Headline */}
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-stone-900 leading-[1.12]">
            <span>{t.titleMain} </span>
            <span className="gold-foil-text drop-shadow-xs">{t.titleHighlight}</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-stone-700 font-medium leading-relaxed max-w-2xl">
            {t.subtitle}
          </p>
        </div>

        {/* Integrated Golden Stardust Quick Search Bar */}
        <div className="mt-7 max-w-xl">
          <div className="relative flex items-center rounded-full bg-white/95 backdrop-blur-md border border-amber-500/35 p-1.5 shadow-lg shadow-amber-900/10 transition-all focus-within:border-amber-500 focus-within:ring-4 focus-within:ring-amber-500/20">
            <Search className="pointer-events-none ml-3.5 size-5 text-amber-600 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm font-semibold text-stone-900 placeholder:text-stone-400 placeholder:font-normal focus:outline-none"
              aria-label={pick(language, "Search astrologers", "জ্যোতিষী খুঁজুন", "ज्योतिषी खोजें")}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="mr-1.5 rounded-full p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition-colors"
                aria-label={pick(language, "Clear search", "লেখা মুছুন", "खोज साफ़ करें")}
              >
                <X className="size-4" />
              </button>
            )}
            <div className="hidden sm:flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-bold text-white shrink-0 shadow-sm">
              <Sparkles className="size-3.5" />
              <span>{language === "bn" ? "খুঁজুন" : language === "hi" ? "खोजें" : "Explore"}</span>
            </div>
          </div>
        </div>

        {/* 4 Trust Micro-Pillars Matrix */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl">
          {/* Trust 1 */}
          <div className="flex items-center gap-2.5 rounded-2xl bg-white/80 backdrop-blur-md border border-amber-500/20 p-3 shadow-sm hover:border-amber-400/50 transition-colors">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700">
              <ShieldCheck className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-stone-900 leading-tight">{t.trust1}</p>
              <p className="text-3xs text-stone-500 font-medium line-clamp-2 leading-snug">{t.trust1Sub}</p>
            </div>
          </div>

          {/* Trust 2 */}
          <div className="flex items-center gap-2.5 rounded-2xl bg-white/80 backdrop-blur-md border border-amber-500/20 p-3 shadow-sm hover:border-amber-400/50 transition-colors">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700">
              <Award className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-stone-900 leading-tight">{t.trust2}</p>
              <p className="text-3xs text-stone-500 font-medium line-clamp-2 leading-snug">{t.trust2Sub}</p>
            </div>
          </div>

          {/* Trust 3 */}
          <div className="flex items-center gap-2.5 rounded-2xl bg-white/80 backdrop-blur-md border border-amber-500/20 p-3 shadow-sm hover:border-amber-400/50 transition-colors">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-700">
              <Flame className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-stone-900 leading-tight">{t.trust3}</p>
              <p className="text-3xs text-stone-500 font-medium line-clamp-2 leading-snug">{t.trust3Sub}</p>
            </div>
          </div>

          {/* Trust 4 */}
          <div className="flex items-center gap-2.5 rounded-2xl bg-white/80 backdrop-blur-md border border-amber-500/20 p-3 shadow-sm hover:border-amber-400/50 transition-colors">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-800">
              <Sparkles className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-stone-900 leading-tight">{t.trust4}</p>
              <p className="text-3xs text-stone-500 font-medium line-clamp-2 leading-snug">{t.trust4Sub}</p>
            </div>
          </div>
        </div>

        {/* Floating Consultation Wave Badges (Horizontally scrollable on mobile) */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
          <span className="text-2xs font-bold text-amber-900/70 uppercase tracking-wider shrink-0 flex items-center gap-1">
            <Compass className="size-3 text-amber-600" />
            {language === "bn" ? "জনপ্রিয় ক্ষেত্র:" : language === "hi" ? "प्रमुख विषय:" : "Trending Topics:"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 px-3 py-1 text-2xs font-bold text-amber-950 shrink-0">
            <span>❤️</span>
            <span>{t.pill1}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 px-3 py-1 text-2xs font-bold text-amber-950 shrink-0">
            <span>💼</span>
            <span>{t.pill2}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 px-3 py-1 text-2xs font-bold text-amber-950 shrink-0">
            <span>🪐</span>
            <span>{t.pill3}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 px-3 py-1 text-2xs font-bold text-amber-950 shrink-0">
            <span>🌿</span>
            <span>{t.pill4}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
