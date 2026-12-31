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
  Sun,
  Moon,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/providers/language-provider";
import { READINGS_TRANSLATIONS } from "@/lib/home-translations";

interface ReadingCardItem {
  label: string;
  href: string;
  Icon: LucideIcon;
  gradient: string;
  panelBg: string;
  accentColor: string;
  glow: string;
}

const READINGS_LIST: ReadingCardItem[] = [
  {
    label: "Kundli",
    href: "/kundli",
    Icon: BookOpen,
    gradient: "linear-gradient(135deg, #fbbf24 0%, #f97316 55%, #c2410c 100%)",
    panelBg: "linear-gradient(160deg, #fff9eb 0%, #ffedd5 100%)",
    accentColor: "#f59e0b",
    glow: "rgba(234, 88, 12, 0.45)",
  },
  {
    label: "Match Making",
    href: "/kundli-matching",
    Icon: HeartHandshake,
    gradient: "linear-gradient(135deg, #fb7185 0%, #e11d48 55%, #9f1239 100%)",
    panelBg: "linear-gradient(160deg, #fff1f5 0%, #ffe4e6 100%)",
    accentColor: "#e11d48",
    glow: "rgba(225, 29, 72, 0.42)",
  },
  {
    label: "Love",
    href: "/kundli-matching",
    Icon: Heart,
    gradient: "linear-gradient(135deg, #f87171 0%, #dc2626 55%, #991b1b 100%)",
    panelBg: "linear-gradient(160deg, #fef2f2 0%, #fee2e2 100%)",
    accentColor: "#dc2626",
    glow: "rgba(220, 38, 38, 0.42)",
  },
  {
    label: "Planet Transits",
    href: "/gochar",
    Icon: Orbit,
    gradient: "linear-gradient(135deg, #60a5fa 0%, #2563eb 55%, #1e3a8a 100%)",
    panelBg: "linear-gradient(160deg, #eff6ff 0%, #dbeafe 100%)",
    accentColor: "#2563eb",
    glow: "rgba(37, 99, 235, 0.42)",
  },
  {
    label: "Panchang",
    href: "/panchang",
    Icon: CalendarDays,
    gradient: "linear-gradient(135deg, #2dd4bf 0%, #0d9488 55%, #115e59 100%)",
    panelBg: "linear-gradient(160deg, #f0fdfa 0%, #ccfbf1 100%)",
    accentColor: "#0d9488",
    glow: "rgba(13, 148, 136, 0.42)",
  },
  {
    label: "Tarot",
    href: "/tarot",
    Icon: Sparkles,
    gradient: "linear-gradient(135deg, #e879f9 0%, #9333ea 55%, #581c87 100%)",
    panelBg: "linear-gradient(160deg, #faf5ff 0%, #f3e8ff 100%)",
    accentColor: "#9333ea",
    glow: "rgba(147, 51, 234, 0.42)",
  },
  {
    label: "Numerology",
    href: "/numerology",
    Icon: Hash,
    gradient: "linear-gradient(135deg, #fb923c 0%, #ea580c 55%, #9a3412 100%)",
    panelBg: "linear-gradient(160deg, #fff7ed 0%, #ffedd5 100%)",
    accentColor: "#ea580c",
    glow: "rgba(234, 88, 12, 0.42)",
  },
  {
    label: "Vastu",
    href: "/vastu",
    Icon: Compass,
    gradient: "linear-gradient(135deg, #4ade80 0%, #16a34a 55%, #14532d 100%)",
    panelBg: "linear-gradient(160deg, #f0fdf4 0%, #dcfce7 100%)",
    accentColor: "#16a34a",
    glow: "rgba(22, 163, 74, 0.42)",
  },
  {
    label: "Remedies",
    href: "/shop",
    Icon: Leaf,
    gradient: "linear-gradient(135deg, #34d399 0%, #059669 55%, #065f46 100%)",
    panelBg: "linear-gradient(160deg, #ecfdf5 0%, #d1fae5 100%)",
    accentColor: "#059669",
    glow: "rgba(5, 150, 105, 0.42)",
  },
  {
    label: "Zodiac Signs",
    href: "/rashi-calculator",
    Icon: Star,
    gradient: "linear-gradient(135deg, #818cf8 0%, #4f46e5 55%, #312e81 100%)",
    panelBg: "linear-gradient(160deg, #eef2ff 0%, #e0e7ff 100%)",
    accentColor: "#4f46e5",
    glow: "rgba(79, 70, 229, 0.42)",
  },
  {
    label: "Festivals",
    href: "/festivals",
    Icon: Flame,
    gradient: "linear-gradient(135deg, #f472b6 0%, #db2777 55%, #831843 100%)",
    panelBg: "linear-gradient(160deg, #fdf2f8 0%, #fce7f3 100%)",
    accentColor: "#db2777",
    glow: "rgba(219, 39, 119, 0.42)",
  },
  {
    label: "Spirituality",
    href: "/ai-astrologer",
    Icon: Hand,
    gradient: "linear-gradient(135deg, #a78bfa 0%, #6d28d9 55%, #4c1d95 100%)",
    panelBg: "linear-gradient(160deg, #f5f3ff 0%, #ede9fe 100%)",
    accentColor: "#6d28d9",
    glow: "rgba(109, 40, 217, 0.42)",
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

        {/* Category cards — jewel glossy reflective medallion + tinted backdrop */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {READINGS_LIST.map((r, idx) => {
            const label = t.items[r.label] || r.label;
            const Icon = r.Icon;
            return (
              <Link
                key={r.label}
                href={r.href}
                className="group flex flex-col rounded-2xl border border-[#e7d6c6] bg-white p-2.5 shadow-[0_8px_24px_-10px_rgba(26,18,8,0.12)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#f59e0b] hover:shadow-[0_18px_36px_-12px_rgba(217,119,6,0.28)]"
              >
                {/* Warm colored panel with celestial highlights + reflective glossy orb */}
                <div
                  className="relative flex items-center justify-center overflow-hidden rounded-xl py-7"
                  style={{ background: r.panelBg }}
                >
                  <Sparkles
                    className="pointer-events-none absolute left-3 top-3 size-4 opacity-40"
                    style={{ color: r.accentColor }}
                  />
                  <Sun
                    className="pointer-events-none absolute left-4 bottom-3 size-5 opacity-35"
                    style={{ color: r.accentColor }}
                  />
                  <Moon
                    className="pointer-events-none absolute right-4 top-4 size-4 opacity-35"
                    style={{ color: r.accentColor }}
                  />
                  <Star
                    className="pointer-events-none absolute right-3 bottom-3 size-3.5 opacity-40"
                    style={{ color: r.accentColor }}
                  />

                  {/* Vibrant glossy medallion icon */}
                  <span
                    className="dl-gloss-badge relative flex size-14 items-center justify-center rounded-2xl border border-white/60 text-white transition-transform duration-300 group-hover:scale-110"
                    style={
                      {
                        background: r.gradient,
                        "--badge-glow": r.glow,
                        "--sheen-delay": `${((idx % 6) * 0.45).toFixed(2)}s`,
                      } as React.CSSProperties
                    }
                  >
                    <Icon className="relative z-10 size-6 stroke-[2.2] drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)]" />
                  </span>
                </div>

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
