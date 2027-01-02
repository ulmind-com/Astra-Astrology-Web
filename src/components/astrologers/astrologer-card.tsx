"use client";

import {
  Bookmark,
  MessageSquare,
  Phone,
  Star,
  Sparkles,
  CheckCircle2,
  Video,
  Globe,
  Flame,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

import { Avatar, StatusDot } from "@/components/ui";
import { focusAreaName, pick, skillName, spokenLanguageName } from "@/lib/pick-language";
import { useLanguage } from "@/providers/language-provider";
import { useLiveAstrologer } from "@/providers/realtime-provider";
import { isPresent } from "@/lib/realtime";
import { ASTROLOGERS_I18N } from "@/lib/astrologers-translations";
import { cn, coinsPerMinute, formatNumber } from "@/lib/utils";
import {
  type AstrologerPublic,
  formatCoins,
} from "@/types";

const BANNERS = [
  "/banners/banner-3.jpg",
  "/banners/banner-2.jpg",
  "/banners/banner-1.jpg",
];

export function getAstrologerBanner(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  return BANNERS[Math.abs(hash) % BANNERS.length];
}

export function AstrologerCard({ astrologer }: { astrologer: AstrologerPublic }) {
  const { language } = useLanguage();
  const t = ASTROLOGERS_I18N[language] || ASTROLOGERS_I18N.en;
  const router = useRouter();
  const { availability, rates, rating } = astrologer;
  const href = `/astrologers/${astrologer.slug ?? astrologer.id}`;

  const primaryMode = astrologer.modes_enabled.includes("chat")
    ? "chat"
    : (astrologer.modes_enabled[0] ?? "chat");
  const price = coinsPerMinute(rates, primaryMode);

  const live = useLiveAstrologer(astrologer.id);
  const isOnline = live ? isPresent(live) : availability.is_online;
  const isBusy = live ? live.availability.is_busy : availability.is_busy;

  const [bookmarked, setBookmarked] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("astra_saved_astrologers");
      if (saved) {
        const ids: string[] = JSON.parse(saved);
        if (ids.includes(astrologer.id)) setBookmarked(true);
      }
    } catch {
      // ignore localStorage error
    }
  }, [astrologer.id]);

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const saved = localStorage.getItem("astra_saved_astrologers");
      let ids: string[] = saved ? JSON.parse(saved) : [];
      if (bookmarked) {
        ids = ids.filter((id) => id !== astrologer.id);
        setBookmarked(false);
        toast.success(t.bookmarkRemoved);
      } else {
        ids.push(astrologer.id);
        setBookmarked(true);
        toast.success(t.bookmarkSaved);
      }
      localStorage.setItem("astra_saved_astrologers", JSON.stringify(ids));
    } catch {
      setBookmarked(!bookmarked);
    }
  };

  const primarySkill = astrologer.skills[0];
  const remainingSkillsCount = Math.max(0, astrologer.skills.length - 1);
  const languagesList = astrologer.languages
    ?.slice(0, 3)
    .map((l) => spokenLanguageName(l, language))
    .join(", ");

  return (
    <motion.div
      whileHover={{ y: -7, transition: { duration: 0.24, ease: "easeOut" } }}
      whileTap={{ scale: 0.99 }}
      className="h-full"
    >
      <Link
        href={href}
        className={cn(
          "group relative flex flex-col justify-between overflow-hidden rounded-[28px] sm:rounded-[32px] h-full",
          "bg-white/95 backdrop-blur-md border border-amber-500/25",
          "shadow-[0_12px_36px_-15px_rgba(217,119,6,0.14)]",
          "hover:border-amber-500/60 hover:shadow-[0_24px_50px_-12px_rgba(217,119,6,0.25)]",
          "transition-all duration-300"
        )}
      >
        {/* Specular Ambient Glow at top corner */}
        <div className="pointer-events-none absolute -right-16 -top-16 size-44 rounded-full bg-gradient-to-br from-amber-400/20 via-orange-400/10 to-transparent blur-2xl transition-opacity duration-300 group-hover:opacity-100 opacity-60" />

        {/* Card Header & Avatar Row */}
        <div className="flex flex-col flex-1 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 mb-3.5">
            {/* Avatar with Live Celestial Aura */}
            <div className="relative">
              {/* Outer Pulsating Beacon Ring for Online */}
              {isOnline && (
                <span className="absolute -inset-1 rounded-full bg-emerald-500/30 animate-ping [animation-duration:2.5s]" />
              )}

              <div
                className={cn(
                  "relative size-16 sm:size-[72px] rounded-full p-[2.5px] shadow-md transition-transform duration-300 group-hover:scale-105",
                  isBusy
                    ? "bg-gradient-to-tr from-amber-500 to-orange-400 ring-2 ring-amber-400/50"
                    : isOnline
                    ? "bg-gradient-to-tr from-emerald-500 via-teal-400 to-emerald-300 ring-2 ring-emerald-400/60"
                    : "bg-gradient-to-tr from-stone-300 to-stone-200 ring-1 ring-black/5"
                )}
              >
                <div className="size-full rounded-full overflow-hidden bg-white">
                  <Avatar
                    src={astrologer.profile_image_url}
                    name={astrologer.display_name}
                    size="lg"
                    className="size-full rounded-full ring-0 shadow-none object-cover"
                  />
                </div>
              </div>

              {/* Status Pill on Avatar */}
              <div className="absolute -bottom-1 -right-1 flex items-center gap-1 rounded-full bg-white px-2 py-0.5 shadow-sm border border-black/10">
                <StatusDot online={isOnline} busy={isBusy} />
                <span className="text-3xs font-black text-stone-800">
                  {isBusy
                    ? pick(language, "Busy", "ব্যস্ত", "व्यस्त")
                    : isOnline
                    ? pick(language, "Live", "লাইভ", "लाइव")
                    : pick(language, "Away", "অফলাইন", "ऑफ़लाइन")}
                </span>
              </div>
            </div>

            {/* Badges Column: Featured & Bookmark */}
            <div className="flex items-center gap-1.5">
              {astrologer.is_featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-2.5 py-1 text-3xs font-black uppercase tracking-wider text-white shadow-xs shadow-amber-500/30">
                  <Sparkles className="size-3" />
                  <span>{t.featuredBadge}</span>
                </span>
              )}

              <button
                type="button"
                aria-label={bookmarked ? pick(language, "Remove bookmark", "সংরক্ষণ থেকে সরান", "सहेजे से हटाएं") : pick(language, "Bookmark astrologer", "জ্যোতিষীকে সংরক্ষণ করুন", "ज्योतिषी को सहेजें")}
                onClick={handleBookmark}
                className={cn(
                  "size-9 rounded-full border flex items-center justify-center transition-all duration-200 shadow-2xs shrink-0 active:scale-95",
                  bookmarked
                    ? "text-amber-950 bg-amber-100 border-amber-400/70"
                    : "border-black/[0.08] bg-white text-stone-500 hover:text-stone-900 hover:bg-black/[0.03]"
                )}
              >
                <Bookmark
                  className={cn(
                    "size-4 transition-colors",
                    bookmarked ? "fill-amber-600 text-amber-600" : "text-stone-500"
                  )}
                />
              </button>
            </div>
          </div>

          {/* Astrologer Name & Verified Lineage */}
          <div className="mt-1">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display font-black text-lg sm:text-xl leading-snug text-stone-900 tracking-tight transition-colors duration-200 group-hover:text-amber-700 line-clamp-2">
                {astrologer.display_name}
              </h3>
              <span title={pick(language, "Verified Vedic Astrologer", "যাচাইকৃত বৈদিক জ্যোতিষী", "सत्यापित वैदिक ज्योतिषी")} className="shrink-0 text-amber-600">
                <CheckCircle2 className="size-4 fill-amber-500 text-white" />
              </span>
            </div>

            <p className="mt-1 line-clamp-2 text-xs text-stone-600 font-medium leading-relaxed">
              {astrologer.tagline ||
                (astrologer.specialisations?.length
                  ? astrologer.specialisations.map((s) => focusAreaName(s, language)).join(" · ")
                  : pick(language, "Vedic Astrologer & Kundli Specialist", "বৈদিক জ্যোতিষী ও কুণ্ডলী বিশেষজ্ঞ", "वैदिक ज्योतिषी और कुंडली विशेषज्ञ"))}
            </p>
          </div>

          {/* Languages & Skill Pill Row */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-300/70 px-2.5 py-0.5 text-2xs font-black text-amber-950">
              <span className="text-amber-500 text-3xs">✦</span>
              <span>{primarySkill ? skillName(primarySkill, language) : pick(language, "Vedic Astrology", "বৈদিক জ্যোতিষ", "वैदिक ज्योतिष")}</span>
            </span>

            {remainingSkillsCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-stone-100 border border-stone-200 px-2 py-0.5 text-3xs font-bold text-stone-600">
                +{remainingSkillsCount} {pick(language, "more", "অন্যান্য", "अन्य")}
              </span>
            )}

            {languagesList && (
              <span
                className="ml-auto inline-flex items-center gap-1 text-3xs text-stone-500 font-medium truncate max-w-[190px]"
                title={languagesList}
              >
                <Globe className="size-3 text-stone-400 shrink-0" />
                <span className="truncate">{languagesList}</span>
              </span>
            )}
          </div>

          {/* 3-Pillar Celestial Stats Matrix */}
          <div className="grid grid-cols-[1.15fr_1.1fr_0.8fr] divide-x divide-amber-500/20 border-y border-amber-500/25 py-3 my-4 bg-gradient-to-r from-amber-50/40 via-amber-100/30 to-amber-50/40 rounded-2xl">
            {/* Rating */}
            <div className="flex min-w-0 flex-col items-center justify-center px-0.5 whitespace-nowrap">
              <div className="flex items-center gap-1 font-black text-sm text-stone-900 tabular-nums">
                <Star className="size-3.5 fill-amber-400 text-amber-500 shrink-0" />
                <span>{rating.count > 0 ? rating.average.toFixed(1) : "5.0"}</span>
              </div>
              <span className="mt-0.5 text-3xs text-stone-500 font-bold">
                {rating.count > 0 ? pick(language, `${rating.count} reviews`, `${rating.count} রিভিউ`, `${rating.count} समीक्षाएं`) : pick(language, "Verified", "যাচাইকৃত", "सत्यापित")}
              </span>
            </div>

            {/* Experience / Consultations */}
            <div className="flex min-w-0 flex-col items-center justify-center px-0.5 whitespace-nowrap">
              <span className="font-black text-sm text-stone-900 tabular-nums flex items-center gap-0.5">
                <Flame className="size-3 text-orange-500 fill-orange-500 shrink-0" />
                {astrologer.experience_years > 0
                  ? `${astrologer.experience_years}${t.yearsSuffix}`
                  : astrologer.total_consultations > 0
                  ? `${formatNumber(astrologer.total_consultations)}+`
                  : pick(language, "10+ Yrs", "১০+ বছর", "10+ वर्ष")}
              </span>
              <span className="mt-0.5 text-3xs text-stone-500 font-bold">
                {astrologer.experience_years > 0 ? t.expLabel : t.consultsLabel}
              </span>
            </div>

            {/* Rate per minute */}
            <div className="flex min-w-0 flex-col items-center justify-center px-0.5 whitespace-nowrap">
              <div className="flex items-baseline justify-center gap-0.5 font-black text-sm text-amber-950 tabular-nums">
                <span>{formatCoins(price)}</span>
                <span className="text-3xs font-normal text-stone-500">/m</span>
              </div>
              <span className="mt-0.5 text-3xs text-stone-500 font-bold">
                {t.rateLabel}
              </span>
            </div>
          </div>

          {/* Action CTAs: Chat + Call when online, Profile view when offline */}
          {isOnline ? (
            <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                aria-label={`${t.chat} — ${astrologer.display_name}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  router.push(`${href}?mode=chat`);
                }}
                className="group/btn relative flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white py-2.5 px-3 text-xs sm:text-sm font-black tracking-wide shadow-md shadow-amber-500/30 transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/40 hover:brightness-105 active:scale-[0.97]"
              >
                <MessageSquare className="size-4 shrink-0 transition-transform group-hover/btn:scale-110" />
                <span>{t.chat}</span>
              </button>
              <button
                type="button"
                aria-label={`${t.call} — ${astrologer.display_name}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  router.push(`${href}?mode=call`);
                }}
                className="group/btn relative flex items-center justify-center gap-1.5 rounded-full bg-stone-900 text-white py-2.5 px-3 text-xs sm:text-sm font-black tracking-wide shadow-sm transition-all duration-200 hover:bg-black hover:shadow-md active:scale-[0.97]"
              >
                <Phone className="size-4 shrink-0 transition-transform group-hover/btn:scale-110" />
                <span>{t.call}</span>
              </button>
            </div>
          ) : (
            <div className="mt-auto pt-1">
              <button
                type="button"
                aria-label={`${t.offlineBadge} — ${astrologer.display_name}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  router.push(href);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-full border border-amber-500/30 bg-amber-50/50 text-stone-800 py-2.5 px-3 text-xs font-bold leading-snug transition-all duration-200 hover:bg-amber-100/60 active:scale-[0.98]"
              >
                <span className="size-2 shrink-0 rounded-full bg-stone-400" />
                <span>
                  {t.offlineBadge} ·{" "}
                  {language === "bn"
                    ? "প্রোফাইল ও বুকিং"
                    : language === "hi"
                    ? "प्रोफ़ाइल एवं बुकिंग"
                    : "View Profile & Schedule"}
                </span>
              </button>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}

export function AstrologerCardSkeleton() {
  return (
    <div className="rounded-[28px] sm:rounded-[32px] overflow-hidden bg-white/90 border border-amber-500/20 shadow-sm p-6 flex flex-col justify-between h-[360px]">
      <div className="flex items-start justify-between mb-3.5">
        <div className="shimmer size-16 sm:size-[72px] rounded-full" />
        <div className="shimmer size-9 rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="shimmer h-5 w-3/5 rounded-lg" />
        <div className="shimmer h-3.5 w-4/5 rounded-lg" />
      </div>
      <div className="mt-3 flex gap-2">
        <div className="shimmer h-6 w-28 rounded-full" />
        <div className="shimmer h-6 w-12 rounded-full" />
      </div>
      <div className="grid grid-cols-3 divide-x divide-stone-200 border-y border-stone-200/80 py-3 my-4">
        <div className="flex flex-col items-center gap-1">
          <div className="shimmer h-4 w-10 rounded" />
          <div className="shimmer h-2.5 w-8 rounded" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="shimmer h-4 w-12 rounded" />
          <div className="shimmer h-2.5 w-8 rounded" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="shimmer h-4 w-14 rounded" />
          <div className="shimmer h-2.5 w-8 rounded" />
        </div>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2">
        <div className="shimmer h-10 w-full rounded-full" />
        <div className="shimmer h-10 w-full rounded-full" />
      </div>
    </div>
  );
}
