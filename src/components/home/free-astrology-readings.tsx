"use client";

import Link from "next/link";
import React from "react";
import {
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

  return (
    <section id="readings" className="relative border-b border-stone-200/80 bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-[#1d1a1c] sm:text-4xl">{t.title}</h2>

        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:mt-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 md:grid-cols-4 lg:grid-cols-6">
          {READINGS_LIST.map((r) => {
            const label = t.items[r.label] || r.label;
            return (
              <Link key={r.label} href={r.href} className="group flex flex-col items-center gap-3 rounded-3xl sm:gap-4">
                <ServicePhoto
                  service={r.service}
                  set="readings"
                  fallback={r.Icon}
                  sizes="(min-width: 1360px) 196px, (min-width: 1024px) 15vw, (min-width: 640px) 30vw, 45vw"
                  className="aspect-square w-full rounded-3xl"
                />
                <span className="text-center text-base font-bold leading-snug text-[#1d1a1c] transition-colors group-hover:text-[#b45309] sm:text-lg">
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
