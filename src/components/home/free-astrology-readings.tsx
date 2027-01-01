"use client";

import Link from "next/link";
import React from "react";
import {
  ArrowRight,
  BookOpen,
  HeartHandshake,
  Heart,
  Orbit,
  CalendarDays,
  Sparkles,
  Hash,
  Compass,
  Leaf,
  Star,
  Flame,
  Hand,
  type LucideIcon,
} from "lucide-react";
import { ServicePhoto, type ServicePhotoKey } from "@/components/astro/service-photo";
import { useLanguage } from "@/providers/language-provider";
import { READINGS_TRANSLATIONS } from "@/lib/home-translations";

interface ReadingCardItem {
  label: string;
  service: ServicePhotoKey;
  href: string;
  Icon: LucideIcon;
}

const READINGS_LIST: ReadingCardItem[] = [
  {
    label: "Kundli",
    service: "kundli",
    href: "/kundli",
    Icon: BookOpen,
  },
  {
    label: "Match Making",
    service: "matching",
    href: "/kundli-matching",
    Icon: HeartHandshake,
  },
  {
    label: "Love",
    service: "love",
    href: "/kundli-matching",
    Icon: Heart,
  },
  {
    label: "Planet Transits",
    service: "gochar",
    href: "/gochar",
    Icon: Orbit,
  },
  {
    label: "Panchang",
    service: "panchang",
    href: "/panchang",
    Icon: CalendarDays,
  },
  {
    label: "Tarot",
    service: "tarot",
    href: "/tarot",
    Icon: Sparkles,
  },
  {
    label: "Numerology",
    service: "numerology",
    href: "/numerology",
    Icon: Hash,
  },
  {
    label: "Vastu",
    service: "vastu",
    href: "/vastu",
    Icon: Compass,
  },
  {
    label: "Remedies",
    service: "remedies",
    href: "/shop",
    Icon: Leaf,
  },
  {
    label: "Zodiac Signs",
    service: "rashi",
    href: "/rashi-calculator",
    Icon: Star,
  },
  {
    label: "Festivals",
    service: "festivals",
    href: "/festivals",
    Icon: Flame,
  },
  {
    label: "Spirituality",
    service: "spirituality",
    href: "/ai-astrologer",
    Icon: Hand,
  },
];

export function FreeAstrologyReadings() {
  const { language } = useLanguage();
  const t = READINGS_TRANSLATIONS[language] || READINGS_TRANSLATIONS.en;

  const subtitle =
    language === "en"
      ? "Explore traditional Vedic & modern tools — free to start, read by practitioners who consult daily."
      : t.subtitle;

  return (
    <section id="readings" className="relative bg-transparent py-10 sm:py-14 border-b border-stone-200/80">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2410c]">
              {language === "bn" ? "ক্যাটাগরি অনুযায়ী" : language === "hi" ? "श्रेणी अनुसार" : "Browse by Tool"}
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1d1a1c] sm:text-4xl">
              {t.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5c5156]">{subtitle}</p>
          </div>

          <Link
            href="/astrologers"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-stone-200 bg-white px-5 py-2.5 text-sm font-bold text-[#8b5e0a] shadow-2xs transition-colors hover:bg-stone-50 hover:border-brand-400 sm:self-end"
          >
            {language === "bn" ? "সব দেখুন" : language === "hi" ? "सभी देखें" : "View all tools"}
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Category cards: a photo with its name below */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {READINGS_LIST.map((r) => {
            const label = t.items[r.label] || r.label;
            return (
              <Link
                key={r.label}
                href={r.href}
                className="group flex flex-col rounded-2xl border border-[#e7d6c6] bg-white p-2.5 shadow-[0_8px_24px_-10px_rgba(26,18,8,0.12)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#f59e0b] hover:shadow-[0_18px_36px_-12px_rgba(217,119,6,0.28)]"
              >
                <ServicePhoto
                  service={r.service}
                  fallback={r.Icon}
                  sizes="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 45vw"
                  className="aspect-square w-full rounded-xl"
                />

                {/* label below panel */}
                <span className="mt-2.5 pb-1 text-center text-[14.5px] font-extrabold leading-tight text-[#1d1a1c] group-hover:text-[#b45309] transition-colors">
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
