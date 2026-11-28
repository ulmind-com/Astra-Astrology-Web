"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Briefcase,
  Compass,
  Hand,
  Hash,
  Heart,
  Layers,
  LayoutGrid,
  MessageCircleQuestion,
  Orbit,
  ScanFace,
  Scroll,
  Sparkles,
  Star,
  Users,
  Wallet,
  ShieldCheck,
  Zap,
  Award,
  Lock,
  Radio,
  ArrowRight,
  Flame,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  AstrologerCard,
  AstrologerCardSkeleton,
} from "@/components/astrologers/astrologer-card";
import { Avatar } from "@/components/ui";
import { SKILL_LABELS, formatCoins, type AstrologerPublic } from "@/types";
import { cn, coinsPerMinute } from "@/lib/utils";
import { SKILLS } from "@/types";
import {
  ActiveFilterChips,
  DirectoryFilters,
  EMPTY_FILTERS,
  type Filters,
} from "@/components/astrologers/directory-filters";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Alert, Button, EmptyState, Pagination } from "@/components/ui";
import { astrologerApi, type DirectoryFilters as ApiFilters } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { INITIAL_TOP_ASTROLOGERS } from "@/components/home/top-astrologers-section";
import type { ConsultationMode, Skill } from "@/types";
import { useLanguage } from "@/providers/language-provider";
import { ASTROLOGERS_I18N } from "@/lib/astrologers-translations";

/** Form state is all strings; the API wants numbers and omitted keys. */
function toQuery(filters: Filters, page: number): ApiFilters {
  return {
    search: filters.search.trim() || undefined,
    skill: (filters.skill || undefined) as Skill | undefined,
    language: filters.language || undefined,
    mode: (filters.mode || undefined) as ConsultationMode | undefined,
    online_only: filters.online_only || undefined,
    featured_only: filters.featured_only || undefined,
    min_experience: filters.min_experience ? Number(filters.min_experience) : undefined,
    max_coins_per_minute: filters.max_rate ? Number(filters.max_rate) : undefined,
    page,
    limit: 12,
  };
}

const SIDEBAR_COPY = {
  en: {
    now: "Trending Now",
    most: "Top Consulted Gurus",
    sub: "Most revered astrologers with high repeat consultation ratings this week.",
    guarantee: "100% Confidential & Vedic Verified",
  },
  bn: {
    now: "এখন জনপ্রিয়",
    most: "এই সপ্তাহে শীর্ষ পরামর্শদাতা",
    sub: "সর্বোচ্চ রেটিং ও সন্তুষ্টি অর্জনকারী অভিজ্ঞ বৈদিক আচার্যবৃন্দ।",
    guarantee: "১০০% গোপনীয় ও শাস্ত্রীয়ভাবে যাচাইকৃত",
  },
  hi: {
    now: "अभी ट्रेंडिंग",
    most: "इस सप्ताह शीर्ष मार्गदर्शक",
    sub: "उच्चतम रेटिंग और संतुष्टि प्राप्त प्रमाणित अनुभवी वैदिक ज्योतिषी।",
    guarantee: "100% गोपनीय एवं शास्त्र सम्मत",
  },
} as const;

const BANNER_COPY = {
  en: {
    badge: "Acharya Onboarding Portal",
    title: "Are you a master Vedic Astrologer or Tarot Reader?",
    sub: "Join our prestigious elite panel of 500+ verified Vedic astrologers, numerologists, and tarot experts. Guide thousands of daily seekers across India and worldwide with live video, voice, and instant chat consultations.",
    btn: "Apply to Join as an Astrologer →",
    stat1: "50,000+ Daily Seekers",
    stat2: "Timely Instant Payouts",
    stat3: "Flexible Hours Worldwide",
  },
  bn: {
    badge: "আচার্য প্যানেল নিবন্ধন",
    title: "আপনি কি একজন অভিজ্ঞ বৈদিক জ্যোতিষী বা ট্যারো বিশেষজ্ঞ?",
    sub: "আমাদের শীর্ষ বৈদিক জ্যোতিষী প্যানেলে যোগ দিন। সমগ্র ভারত ও বিশ্বের হাজার হাজার মানুষের সাথে লাইভ চ্যাট, ভয়েস কল ও ১-অন-১ ভিডিও কনসাল্টেশনে যুক্ত হয়ে পরম দিকনির্দেশনা দিন।",
    btn: "জ্যোতিষী হিসেবে আবেদন করুন →",
    stat1: "৫০,০০০+ দৈনিক পরামর্শপ্রার্থী",
    stat2: "স্বচ্ছ ও নিয়মিত পেমেন্ট",
    stat3: "স্বাধীন কাজের সময়সূচী",
  },
  hi: {
    badge: "ज्योतिषी पंजीकरण पोर्टल",
    title: "क्या आप एक अनुभवी वैदिक ज्योतिषी या टैरो रीडर हैं?",
    sub: "हमारे प्रमाणित शीर्ष वैदिक ज्योतिषियों के पैनल में शामिल हों। देश और विदेश के लाखों जातकों के साथ लाइव चैट, कॉल और वीडियो परामर्श से जुड़कर मार्गदर्शन करें।",
    btn: "ज्योतिषी के रूप में आवेदन करें →",
    stat1: "50,000+ दैनिक जातक",
    stat2: "पारदर्शी व त्वरित भुगतान",
    stat3: "अपनी सुविधानुसार समय",
  },
} as const;

/** Spotlight Rail: Top Astrologers with ranking medallions */
function TrendingSidebar({
  items,
  chatLabel,
  language,
}: {
  items: AstrologerPublic[];
  chatLabel: string;
  language: keyof typeof SIDEBAR_COPY;
}) {
  const copy = SIDEBAR_COPY[language] ?? SIDEBAR_COPY.en;
  const top = [...items]
    .sort((a, b) => (b.total_consultations ?? 0) - (a.total_consultations ?? 0))
    .slice(0, 5);
  if (top.length === 0) return null;

  return (
    <aside className="mt-8 lg:mt-0 lg:w-84 lg:shrink-0">
      <div className="lg:sticky lg:top-6 rounded-3xl border border-amber-500/25 bg-white/95 backdrop-blur-md p-5 shadow-xl shadow-amber-900/5">
        <div className="flex items-center justify-between pb-3 border-b border-amber-500/15">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-amber-600">
              <Flame className="size-3 text-orange-500 fill-orange-500" />
              {copy.now}
            </span>
            <h2 className="mt-0.5 font-display text-lg font-black tracking-tight text-stone-900">
              {copy.most}
            </h2>
          </div>
          <span className="flex size-7 items-center justify-center rounded-full bg-amber-100 text-amber-700 text-xs font-black">
            ★
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-stone-500">{copy.sub}</p>

        <ul className="mt-4 space-y-2.5">
          {top.map((a, idx) => {
            const href = `/astrologers/${a.slug ?? a.id}`;
            const price = coinsPerMinute(
              a.rates,
              a.modes_enabled.includes("chat") ? "chat" : (a.modes_enabled[0] ?? "chat"),
            );
            const skills = a.skills.slice(0, 2).map((s) => SKILL_LABELS[s]).join(" · ");
            const rating = a.rating?.average ? a.rating.average.toFixed(1) : "5.0";
            const isOnline = a.availability?.is_online;
            const rank = idx + 1;

            return (
              <li key={a.id}>
                <div className="relative flex items-center gap-3 rounded-2xl border border-amber-500/15 bg-amber-50/20 p-2.5 transition-all duration-200 hover:border-amber-400/50 hover:bg-amber-50/60 hover:shadow-sm">
                  {/* Rank Medallion */}
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black",
                      rank === 1
                        ? "bg-amber-500 text-white shadow-xs"
                        : rank === 2
                        ? "bg-stone-300 text-stone-800"
                        : rank === 3
                        ? "bg-amber-700 text-white"
                        : "bg-stone-100 text-stone-600"
                    )}
                  >
                    {rank}
                  </span>

                  <Link href={href} className="relative shrink-0">
                    <span
                      className={cn(
                        "block size-11 overflow-hidden rounded-full ring-2 ring-offset-1 ring-offset-white",
                        isOnline ? "ring-emerald-500 shadow-sm shadow-emerald-500/30" : "ring-stone-300",
                      )}
                    >
                      <Avatar
                        src={a.profile_image_url}
                        name={a.display_name}
                        size="md"
                        className="size-full rounded-full ring-0 shadow-none"
                      />
                    </span>
                    {isOnline && (
                      <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={href}
                      className="block truncate text-xs sm:text-sm font-bold text-stone-900 transition-colors hover:text-amber-700"
                    >
                      {a.display_name}
                    </Link>
                    {skills && <p className="truncate text-[10px] text-stone-500 font-medium">{skills}</p>}
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] font-black text-stone-900">
                      <Star className="size-3 fill-amber-400 text-amber-500 shrink-0" />
                      <span className="tabular-nums">{rating}</span>
                      <span className="font-normal text-stone-500">· {formatCoins(price)}/m</span>
                    </p>
                  </div>

                  {isOnline ? (
                    <Link
                      href={`${href}?mode=chat`}
                      className="shrink-0 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:brightness-105 active:scale-95 transition-all"
                    >
                      {chatLabel}
                    </Link>
                  ) : (
                    <Link
                      href={href}
                      className="shrink-0 rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-600 hover:bg-stone-200 transition-colors"
                    >
                      {language === "bn" ? "প্রোফাইল" : language === "hi" ? "प्रोफ़ाइल" : "Profile"}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {/* Guarantee Footer */}
        <div className="mt-4 pt-3 border-t border-amber-500/15 flex items-center justify-center gap-1.5 text-[11px] font-bold text-amber-900/80">
          <ShieldCheck className="size-3.5 text-emerald-600 shrink-0" />
          <span>{copy.guarantee}</span>
        </div>
      </div>
    </aside>
  );
}

const CATEGORY_ALL_LABEL = { en: "All Gurus", bn: "সব আচার্য", hi: "सभी ज्योतिषी" } as const;

/** Icon per category chip */
const CATEGORY_ICONS: Record<Skill, LucideIcon> = {
  vedic_astrology: Sparkles,
  numerology: Hash,
  tarot: Layers,
  vastu: Compass,
  palmistry: Hand,
  face_reading: ScanFace,
  kp_astrology: Orbit,
  lal_kitab: BookOpen,
  nadi: Scroll,
  prashna: MessageCircleQuestion,
  love_relationship: Heart,
  career_business: Briefcase,
  finance_wealth: Wallet,
};

/** Horizontal luxury quick-filter category dock */
function QuickCategories({
  active,
  language,
  onPick,
}: {
  active: Skill | "";
  language: keyof typeof CATEGORY_ALL_LABEL;
  onPick: (skill: Skill | "") => void;
}) {
  const allLabel = CATEGORY_ALL_LABEL[language] ?? CATEGORY_ALL_LABEL.en;
  const options: (Skill | "")[] = ["", ...SKILLS];

  return (
    <div className="flex items-center gap-1.5 py-1">
      {options.map((opt) => {
        const isActive = active === opt;
        const Icon = opt === "" ? LayoutGrid : CATEGORY_ICONS[opt];
        const label = opt === "" ? allLabel : SKILL_LABELS[opt];

        return (
          <motion.button
            key={opt || "all"}
            type="button"
            onClick={() => onPick(opt)}
            whileTap={{ scale: 0.96 }}
            aria-pressed={isActive}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 select-none",
              isActive
                ? "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-md shadow-amber-500/25"
                : "border border-amber-500/20 bg-white/95 text-stone-700 hover:border-amber-400/50 hover:bg-amber-50/60 shadow-2xs"
            )}
          >
            <Icon className={cn("size-3.5 shrink-0", isActive ? "text-white" : "text-amber-600")} />
            <span>{label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

/** Interactive Celestial Orbit Visual for the Hero section */
function AstrologerCelestialOrbit() {
  return (
    <div className="relative min-h-[300px] sm:min-h-[340px] flex items-center justify-center select-none" aria-hidden="true">
      {/* Outer Golden Cosmic Glow */}
      <div className="pointer-events-none absolute size-72 rounded-full bg-gradient-to-tr from-amber-400/20 via-orange-400/15 to-transparent blur-3xl animate-pulse [animation-duration:4s]" />

      {/* Concentric Celestial Orbit Rings */}
      <div className="relative flex items-center justify-center size-[300px] sm:size-[340px]">
        {/* Ring 1 (Outer) */}
        <div className="absolute inset-0 rounded-full border border-dashed border-amber-400/30 animate-spin [animation-duration:90s]" />
        
        {/* Ring 2 (Middle) */}
        <div className="absolute inset-8 rounded-full border border-amber-500/20 [animation-direction:reverse] animate-spin [animation-duration:60s]" />

        {/* Ring 3 (Inner) */}
        <div className="absolute inset-16 rounded-full border border-dashed border-amber-300/30 animate-spin [animation-duration:35s]" />

        {/* Center: Radiant Golden Sun Medallion */}
        <motion.div
          animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="relative z-10 flex size-20 sm:size-24 items-center justify-center rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 p-1 shadow-2xl shadow-amber-500/50 ring-4 ring-amber-300/40"
        >
          <div className="size-full rounded-full bg-gradient-to-br from-amber-950 via-stone-900 to-amber-950 flex flex-col items-center justify-center text-amber-300">
            <Sparkles className="size-6 text-amber-400 animate-pulse" />
            <span className="text-[9px] font-black tracking-widest text-amber-300 uppercase mt-0.5">
              DIVINLINK
            </span>
          </div>
        </motion.div>

        {/* Orbiting Planetary Badges */}
        <div className="absolute top-2 left-12 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black text-amber-950 shadow-md border border-amber-400/30">
          <span className="text-amber-500">☉</span>
          <span>Surya · Sun</span>
        </div>

        <div className="absolute bottom-4 right-10 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black text-amber-950 shadow-md border border-amber-400/30">
          <span className="text-amber-500">♃</span>
          <span>Guru · Jupiter</span>
        </div>

        <div className="absolute top-1/2 -right-4 -translate-y-1/2 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-black text-emerald-800 shadow-md border border-emerald-400/40">
          <span className="size-1.5 rounded-full bg-emerald-500 animate-ping" />
          <span>54+ Active</span>
        </div>

        {/* Floating Testimonial Consultation Bubbles */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-3 right-4 max-w-[210px] rounded-2xl rounded-tr-xs bg-white/95 backdrop-blur-md px-3.5 py-2 text-xs font-semibold leading-snug text-stone-800 shadow-lg border border-amber-500/20"
        >
          <p className="text-[10px] font-bold text-amber-600 uppercase">Career Guidance</p>
          <p className="text-[11px] text-stone-700 font-medium">Will my promotion materialize after August?</p>
        </motion.div>

        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-4 left-0 max-w-[230px] rounded-2xl rounded-tl-xs bg-gradient-to-r from-amber-500 to-orange-600 px-3.5 py-2 text-xs font-semibold leading-snug text-white shadow-xl shadow-amber-500/30"
        >
          <p className="text-[10px] font-black text-amber-200 uppercase">✦ Acharya Verdict</p>
          <p className="text-[11px] text-white font-medium">10th lord is fortified in D10, high window opens in Sep.</p>
        </motion.div>
      </div>
    </div>
  );
}

function DirectoryInner() {
  const { language } = useLanguage();
  const t = ASTROLOGERS_I18N[language] || ASTROLOGERS_I18N.en;
  const bannerCopy = BANNER_COPY[(language as keyof typeof BANNER_COPY) ?? "en"] ?? BANNER_COPY.en;
  const [filters, setFilters] = React.useState<Filters>(EMPTY_FILTERS);
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    try {
      const modeParam = new URLSearchParams(window.location.search).get("mode");
      if (modeParam === "chat" || modeParam === "call" || modeParam === "video") {
        setFilters((prev) => ({ ...prev, mode: modeParam }));
      }
    } catch {
      // Ignore URL parsing issues
    }
  }, []);

  // Typing debounce (350ms)
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 350);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const query = toQuery({ ...filters, search: debouncedSearch }, page);
  const isDefaultQuery =
    page === 1 &&
    !debouncedSearch &&
    !filters.skill &&
    !filters.language &&
    !filters.mode &&
    !filters.online_only &&
    !filters.featured_only &&
    !filters.min_experience &&
    !filters.max_rate;

  const { data = (isDefaultQuery ? INITIAL_TOP_ASTROLOGERS : undefined), isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ["astrologers", query],
    queryFn: async () => {
      const res = await astrologerApi.list(query);
      if (res?.items && res.items.length > 0) return res;
      return isDefaultQuery ? INITIAL_TOP_ASTROLOGERS : res;
    },
    initialData: isDefaultQuery ? INITIAL_TOP_ASTROLOGERS : undefined,
    initialDataUpdatedAt: isDefaultQuery ? 0 : undefined,
    placeholderData: (previous) => previous,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  function applyFilters(next: Filters) {
    setFilters(next);
    setPage(1);
  }

  const apiError = error as ApiError | null;

  return (
    <>
      <SiteHeader />

      <main className="relative mx-auto max-w-7xl px-4 py-8 sm:py-12">
        {/* Ambient Top Nebula Gradient */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-full max-w-5xl h-96 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(245,158,11,0.18),rgba(255,255,255,0))] blur-3xl -z-10" />

        {/* ======================= HERO SECTION ======================= */}
        <header className="relative mb-10 overflow-hidden rounded-[32px] sm:rounded-[36px] border border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-amber-50/40 to-white/90 backdrop-blur-md p-6 sm:p-10 shadow-xl shadow-amber-900/5">
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Left Column: Heading & Trust Badges */}
            <div className="relative z-10">
              {/* Live Presence Beacon Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-50/90 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-emerald-900 shadow-2xs mb-4">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                <span>
                  {language === "bn"
                    ? "৫৪+ প্রামাণ্য বৈদিক আচার্য এখন লাইভে উপস্থিত"
                    : language === "hi"
                    ? "54+ प्रमाणित वैदिक ज्योतिषी लाइव उपस्थित"
                    : "54+ Verified Vedic Astrologers Online Now"}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-stone-900 leading-[1.15]">
                {language === "bn"
                  ? "ভারতের শীর্ষ প্রামাণ্য বৈদিক আচার্য ও জ্যোতিষীবৃন্দ"
                  : language === "hi"
                  ? "भारत के शीर्ष प्रमाणित वैदिक ज्योतिषी एवं मार्गदर्शक"
                  : t.heading}
              </h1>

              <p className="mt-3 max-w-xl text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
                {language === "bn"
                  ? "১০০% সম্পূর্ণ ব্যক্তিগত ও গোপনীয় পরামর্শ। সরাসরি লাইভ অডিও কল, ইনস্ট্যান্ট চ্যাট বা ১-অন-১ এইচডি ভিডিও চেম্বারে যুক্ত হয়ে আপনার জীবনের সঠিক দিকনির্দেশনা গ্রহণ করুন।"
                  : language === "hi"
                  ? "100% गोपनीय व व्यक्तिगत परामर्श। सीधे लाइव ऑडियो कॉल, त्वरित चैट या 1-ऑन-1 एचडी वीडियो में जुड़कर अपने जीवन का सटीक मार्गदर्शन पाएं।"
                  : t.subtitle}
              </p>

              {/* 4 Trust Micro-Pillars */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="flex items-center gap-2 rounded-2xl bg-white/90 border border-amber-500/20 p-2.5 shadow-2xs">
                  <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-black text-stone-900 leading-tight">100% Private</p>
                    <p className="text-[9px] text-stone-500 truncate">End-to-End Safe</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-white/90 border border-amber-500/20 p-2.5 shadow-2xs">
                  <Star className="size-4 fill-amber-400 text-amber-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-black text-stone-900 leading-tight">4.9★ Rating</p>
                    <p className="text-[9px] text-stone-500 truncate">50,000+ Consults</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-white/90 border border-amber-500/20 p-2.5 shadow-2xs">
                  <Award className="size-4 text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-black text-stone-900 leading-tight">Vedic Lineage</p>
                    <p className="text-[9px] text-stone-500 truncate">4-Tier Verified</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-white/90 border border-amber-500/20 p-2.5 shadow-2xs">
                  <Zap className="size-4 text-orange-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-black text-stone-900 leading-tight">Instant 60s</p>
                    <p className="text-[9px] text-stone-500 truncate">Chat & Call</p>
                  </div>
                </div>
              </div>

              {/* Action Link: My Favorites */}
              <div className="mt-5 flex items-center gap-3">
                <Link
                  href="/account/favorites"
                  className="inline-flex items-center gap-2 rounded-full border border-rose-300/80 bg-rose-50/90 px-4 py-2 text-xs font-bold text-rose-800 shadow-2xs hover:bg-rose-100 transition-colors"
                >
                  <Heart className="size-3.5 fill-rose-500 text-rose-500" />
                  <span>{language === "bn" ? "আমার প্রিয় জ্যোতিষী (Favorites)" : language === "hi" ? "मेरे पसंदीदा ज्योतिषी" : "My Favorites"}</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Interactive Celestial Orbit Visual */}
            <div className="hidden lg:block">
              <AstrologerCelestialOrbit />
            </div>
          </div>
        </header>

        {/* ======================= DIRECTORY & FILTERS ======================= */}
        <div className="lg:flex lg:items-start lg:gap-8">
          <div className="min-w-0 lg:flex-1">
            {/* Filter Dock */}
            <div className="space-y-4 mb-6">
              <DirectoryFilters
                filters={filters}
                onChange={applyFilters}
                total={data?.meta.total}
                trailing={
                  <QuickCategories
                    active={filters.skill}
                    language={language as keyof typeof CATEGORY_ALL_LABEL}
                    onPick={(skill) => applyFilters({ ...filters, skill })}
                  />
                }
              />
              <ActiveFilterChips filters={filters} onChange={applyFilters} />
            </div>

            {/* Astrologers Grid / Results */}
            <div className="mt-6">
              {apiError ? (
                <Alert tone="error" title={t.errorTitle}>
                  {apiError.message}
                  <div className="mt-3">
                    <Button size="sm" variant="secondary" onClick={() => refetch()}>
                      {t.tryAgainBtn}
                    </Button>
                  </div>
                </Alert>
              ) : isLoading ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <AstrologerCardSkeleton key={index} />
                  ))}
                </div>
              ) : !data || data.items.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title={t.noMatchTitle}
                  description={t.noMatchDesc}
                  action={
                    <Button variant="secondary" onClick={() => applyFilters(EMPTY_FILTERS)}>
                      {t.clearFiltersBtn}
                    </Button>
                  }
                />
              ) : (
                <>
                  <motion.div
                    initial="hidden"
                    animate="show"
                    variants={{
                      hidden: { opacity: 0 },
                      show: {
                        opacity: 1,
                        transition: {
                          staggerChildren: 0.06,
                        },
                      },
                    }}
                    className={cn(
                      "grid gap-5 sm:grid-cols-2 xl:grid-cols-3 transition-opacity duration-300",
                      isFetching ? "opacity-60" : "opacity-100"
                    )}
                  >
                    {data.items.map((astrologer) => (
                      <AstrologerCard key={astrologer.id} astrologer={astrologer} />
                    ))}
                  </motion.div>

                  <div className="mt-10">
                    <Pagination meta={data.meta} onPage={setPage} />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Spotlight Sidebar */}
          <TrendingSidebar
            items={data?.items ?? []}
            chatLabel={t.chat}
            language={language as keyof typeof SIDEBAR_COPY}
          />
        </div>

        {/* ======================= ROYAL BECOME AN ASTROLOGER BANNER ======================= */}
        <div className="mt-16 relative overflow-hidden rounded-[32px] sm:rounded-[36px] bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 p-8 sm:p-12 text-white shadow-2xl border border-amber-500/30">
          {/* Ambient Gold Radial Flare */}
          <div className="pointer-events-none absolute -right-20 -bottom-20 size-80 rounded-full bg-amber-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 -top-20 size-80 rounded-full bg-orange-600/15 blur-3xl" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-amber-300">
              <Sparkles className="size-3.5 text-amber-400" />
              {bannerCopy.badge}
            </span>

            <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-snug">
              {bannerCopy.title}
            </h3>

            <p className="text-amber-100/80 text-xs sm:text-sm leading-relaxed max-w-2xl">
              {bannerCopy.sub}
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-bold text-amber-200">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
                ✓ {bannerCopy.stat1}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
                ✓ {bannerCopy.stat2}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
                ✓ {bannerCopy.stat3}
              </span>
            </div>

            <div className="pt-3">
              <Link href="/become-an-astrologer">
                <Button className="rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-stone-950 hover:from-amber-400 hover:to-orange-400 font-black text-xs sm:text-sm px-7 py-3.5 shadow-xl shadow-amber-500/30 active:scale-95 transition-all">
                  {bannerCopy.btn}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

export default function AstrologersPage() {
  return <DirectoryInner />;
}
