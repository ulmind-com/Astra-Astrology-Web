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
  Flame,
  Crown,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { motion } from "framer-motion";

import {
  AstrologerCard,
  AstrologerCardSkeleton,
} from "@/components/astrologers/astrologer-card";
import { AstrologersCinematicHero } from "@/components/astrologers/astrologers-cinematic-hero";
import { Avatar } from "@/components/ui";
import { formatCoins, type AstrologerPublic } from "@/types";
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
import { skillName } from "@/lib/pick-language";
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
    now: "Live Spotlight",
    most: "Imperial Guru Council",
    sub: "Most revered Vedic Acharyas with highest repeat consultation rating this week.",
    guarantee: "100% Confidential & Shastra Verified",
  },
  bn: {
    now: "লাইভ স্পটলাইট",
    most: "শীর্ষ শ্রদ্ধেয় মহাগুরু পরিষদ",
    sub: "সর্বোচ্চ রেটিং ও ভক্ত সন্তুষ্টি অর্জনকারী অভিজ্ঞ বৈদিক প্রধান আচার্যবৃন্দ।",
    guarantee: "১০০% সম্পূর্ণ গোপনীয় ও শাস্ত্রীয়ভাবে প্রামাণ্য",
  },
  hi: {
    now: "लाइव स्पॉटलाइट",
    most: "शीर्ष प्रतिष्ठित महागुरु परिषद",
    sub: "उच्चतम रेटिंग और संतुष्टि प्राप्त प्रमाणित अनुभवी वैदिक प्रमुख ज्योतिषी।",
    guarantee: "100% पूर्णतः गोपनीय एवं शास्त्र सम्मत",
  },
} as const;

const BANNER_COPY = {
  en: {
    badge: "Vedic Acharya Onboarding Portal",
    title: "Are you a master Vedic Astrologer or Tarot Mystic?",
    sub: "Join our prestigious elite panel of 500+ verified Vedic astrologers, numerologists, and tarot experts. Guide thousands of daily seekers worldwide with live HD video chambers, crystal-clear voice calls, and confidential chats.",
    btn: "Apply to Join as an Astrologer →",
    stat1: "50,000+ Daily Seekers",
    stat2: "Timely Instant Payouts",
    stat3: "Flexible Hours Worldwide",
  },
  bn: {
    badge: "বৈদিক আচার্য নিবন্ধন পোর্টাল",
    title: "আপনি কি একজন অভিজ্ঞ বৈদিক জ্যোতিষী বা ট্যারো বিশেষজ্ঞ?",
    sub: "আমাদের শীর্ষ বৈদিক জ্যোতিষী প্যানেলে যোগ দিন। সমগ্র ভারত ও বিশ্বের হাজার হাজার মানুষের সাথে লাইভ ভিডিও চেম্বার, অডিও কল ও চ্যাটে যুক্ত হয়ে জীবনের পরম দিকনির্দেশনা দিন।",
    btn: "জ্যোতিষী হিসেবে আবেদন করুন →",
    stat1: "৫০,০০০+ দৈনিক পরামর্শপ্রার্থী",
    stat2: "স্বচ্ছ ও নিয়মিত পেমেন্ট",
    stat3: "স্বাধীন কাজের সময়সূচী",
  },
  hi: {
    badge: "वैदिक आचार्य पंजीकरण पोर्टल",
    title: "क्या आप एक अनुभवी वैदिक ज्योतिषी या टैरो मार्गदर्शक हैं?",
    sub: "हमारे प्रमाणित शीर्ष वैदिक ज्योतिषियों के पैनल में शामिल हों। देश और विदेश के लाखों जातकों के साथ लाइव वीडियो चैंबर, कॉल और चैट से जुड़कर सटीक मार्गदर्शन करें।",
    btn: "ज्योतिषी के रूप में आवेदन करें →",
    stat1: "50,000+ दैनिक जातक",
    stat2: "पारदर्शी व त्वरित भुगतान",
    stat3: "अपनी सुविधानुसार समय",
  },
} as const;

/** Spotlight Rail: Top Astrologers with imperial ranking medallions */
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
    <aside className="mt-8 lg:mt-0 lg:w-88 lg:shrink-0">
      <div className="lg:sticky lg:top-6 rounded-3xl border border-amber-500/30 bg-white/95 backdrop-blur-md p-5 shadow-xl shadow-amber-900/10">
        <div className="flex items-center justify-between pb-3.5 border-b border-amber-500/20">
          <div>
            <span className="inline-flex items-center gap-1.5 text-3xs font-black uppercase tracking-widest text-amber-700">
              <Flame className="size-3 text-orange-500 fill-orange-500" />
              {copy.now}
            </span>
            <h2 className="mt-0.5 font-display text-lg font-black tracking-tight text-stone-900">
              {copy.most}
            </h2>
          </div>
          <span className="flex size-7 items-center justify-center rounded-full bg-amber-100 text-amber-800 text-xs font-black shadow-xs">
            ★
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-stone-600 font-medium">{copy.sub}</p>

        <ul className="mt-4 space-y-2.5">
          {top.map((a, idx) => {
            const href = `/astrologers/${a.slug ?? a.id}`;
            const price = coinsPerMinute(
              a.rates,
              a.modes_enabled.includes("chat") ? "chat" : (a.modes_enabled[0] ?? "chat"),
            );
            const skills = a.skills.slice(0, 2).map((s) => skillName(s, language)).join(" · ");
            const rating = a.rating?.average ? a.rating.average.toFixed(1) : "5.0";
            const isOnline = a.availability?.is_online;
            const rank = idx + 1;

            return (
              <li key={a.id}>
                <div className="relative flex items-center gap-3 rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-50/40 to-white p-2.5 transition-all duration-200 hover:border-amber-400/60 hover:bg-amber-50/70 hover:shadow-sm">
                  {/* Rank Medallion */}
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full text-2xs font-black shadow-xs",
                      rank === 1
                        ? "bg-gradient-to-tr from-amber-500 to-yellow-300 text-stone-950 ring-2 ring-amber-400/40"
                        : rank === 2
                        ? "bg-gradient-to-tr from-stone-200 to-stone-400 text-stone-900"
                        : rank === 3
                        ? "bg-gradient-to-tr from-amber-700 to-orange-600 text-white"
                        : "bg-stone-100 text-stone-600"
                    )}
                  >
                    {rank === 1 ? <Crown className="size-3 text-stone-950" /> : rank}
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
                      className="line-clamp-2 leading-snug text-xs sm:text-sm font-black text-stone-900 transition-colors hover:text-amber-700"
                    >
                      {a.display_name}
                    </Link>
                    {skills && <p className="line-clamp-2 text-3xs text-stone-500 font-medium">{skills}</p>}
                    <p className="mt-0.5 flex items-center gap-1 text-2xs font-black text-stone-900">
                      <Star className="size-3 fill-amber-400 text-amber-500 shrink-0" />
                      <span className="tabular-nums">{rating}</span>
                      <span className="font-normal text-stone-500">· {formatCoins(price)}/m</span>
                    </p>
                  </div>

                  {isOnline ? (
                    <Link
                      href={`${href}?mode=chat`}
                      className="shrink-0 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-black text-white shadow-xs hover:brightness-105 active:scale-95 transition-all"
                    >
                      {chatLabel}
                    </Link>
                  ) : (
                    <Link
                      href={href}
                      className="shrink-0 rounded-full border border-stone-200 bg-stone-100 px-2.5 py-1 text-2xs font-semibold text-stone-600 hover:bg-stone-200 transition-colors"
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
        <div className="mt-4 pt-3.5 border-t border-amber-500/20 flex items-center justify-center gap-1.5 text-2xs font-bold text-amber-950">
          <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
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
        const label = opt === "" ? allLabel : skillName(opt, language);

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
                ? "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-md shadow-amber-500/25 ring-1 ring-amber-400/50"
                : "border border-amber-500/20 bg-white/95 text-stone-700 hover:border-amber-400/60 hover:bg-amber-50/70 shadow-2xs"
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
    <div className="min-h-screen bg-gradient-to-b from-[#fefbf7] via-[#f7e6d7] to-[#fbf2e9] text-stone-900 selection:bg-amber-500 selection:text-white">
      <SiteHeader />

      <main className="relative mx-auto max-w-7xl px-4 py-8 sm:py-12">
        {/* Ambient Top Nebula Glow */}
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[420px] bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(245,158,11,0.22),rgba(255,255,255,0))] blur-3xl -z-10" />

        {/* ======================= ADVANCED CINEMATIC HERO ======================= */}
        <AstrologersCinematicHero
          language={language}
          searchQuery={filters.search}
          onSearchChange={(search) => applyFilters({ ...filters, search })}
          onlineCount={54}
        />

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

            <p className="text-amber-100/80 text-xs sm:text-sm leading-relaxed max-w-2xl font-medium">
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
    </div>
  );
}

export default function AstrologersPage() {
  return <DirectoryInner />;
}
