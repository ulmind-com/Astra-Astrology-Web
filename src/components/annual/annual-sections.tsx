"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarDays,
  CalendarHeart,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  Clover,
  Coins,
  Crosshair,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Gauge as GaugeIcon,
  HandHeart,
  Heart,
  HeartPulse,
  Home,
  Hourglass,
  Info,
  Layers,
  LayoutPanelTop,
  Orbit,
  Package,
  Palette,
  ScrollText,
  Shell,
  ShoppingBag,
  Sparkle,
  Sparkles,
  Sunrise,
} from "lucide-react";
import { PlanetText } from "@/components/astro/planet-text";
import {
  KundliDiamondChart,
  type ChartStyleType,
} from "@/components/astrology/kundli-diamond-chart";
import type {
  AnnualHoroscopeResponse,
  AnnualMonth,
  AnnualPillarForecast,
  AnnualTone,
  AnnualYearAhead,
  AstrologyLanguage,
  KundliChartPlanet,
  VarshphalPlanet,
} from "@/types";
import { AnimatedBar, AnimatedGauge, NowDot } from "./annual-motion";
import {
  ANNUAL_TEXT,
  type AnnualFocus,
  formatDegMin,
  houseLabel,
  isoClock,
  isoDay,
  isoSpan,
  localDigits,
} from "./annual-text";
import { asPlanetId, PLANET_CODES, planetByName, planetTitle } from "./planet-art";
import { PlanetPort, PlanetScene } from "./planet-visuals";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

export function yearOf(data: AnnualHoroscopeResponse): AnnualYearAhead | null {
  const yr = data.year_ahead;
  return yr && "year_lord" in yr ? (yr as AnnualYearAhead) : null;
}

export function yearLagnaSign(planets: VarshphalPlanet[]): number | null {
  const p = planets.find((one) => one.sign_num >= 1 && one.house >= 1);
  return p ? ((p.sign_num - p.house + 12) % 12) + 1 : null;
}

export const scoreTone = (score: number): AnnualTone =>
  score >= 61 ? "good" : score > 39 ? "mixed" : "hard";

function toneColor(tone: AnnualTone | "shubh" | "ashubh" | undefined): string {
  if (tone === "good" || tone === "shubh") return "#15803d";
  if (tone === "hard" || tone === "ashubh") return "#b91c1c";
  return "#d97b0b";
}

function ToneBadge({
  tone,
  children,
}: {
  tone: AnnualTone | "shubh" | "ashubh" | undefined;
  children: React.ReactNode;
}) {
  const cls =
    tone === "good" || tone === "shubh"
      ? "bg-emerald-100/90 text-emerald-800 border-emerald-200"
      : tone === "hard" || tone === "ashubh"
        ? "bg-rose-100/90 text-rose-800 border-rose-200"
        : "bg-amber-100/90 text-amber-900 border-amber-200";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-2xs font-bold ${cls}`}>
      {children}
    </span>
  );
}

function SectionCard({
  icon: Icon,
  title,
  subtitle,
  right,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-amber-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <Icon className="size-4.5" />
          </div>
          <div>
            <h3 className="font-cinzel text-base sm:text-lg font-bold text-stone-900">{title}</h3>
            {subtitle && <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function BulletLines({
  items,
  tone = "gold",
}: {
  items: string[];
  tone?: "good" | "bad" | "gold";
}) {
  const iconCls =
    tone === "good" ? "text-emerald-600" : tone === "bad" ? "text-amber-600" : "text-amber-600";
  return (
    <ul className="space-y-2">
      {items.map((item, idx) => (
        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-stone-800">
          {tone === "bad" ? (
            <AlertTriangle className={`size-4 shrink-0 mt-0.5 ${iconCls}`} />
          ) : (
            <CheckCircle2 className={`size-4 shrink-0 mt-0.5 ${iconCls}`} />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

const AREA_ICONS: Record<AnnualPillarForecast["id"], React.ComponentType<{ className?: string }>> = {
  career: Briefcase,
  finance: Coins,
  health: HeartPulse,
  love: Heart,
  family: Home,
  luck: Clover,
};

/* -------------------------------------------------------------------------- */
/* Tab 1: Overview                                                            */
/* -------------------------------------------------------------------------- */

export function AnnualOverviewSection({
  data,
  year,
  focus,
  lang,
}: {
  data: AnnualHoroscopeResponse;
  year: AnnualYearAhead | null;
  focus: AnnualFocus;
  lang: AstrologyLanguage;
}) {
  const t = ANNUAL_TEXT[lang];
  const n = (v: number | string) => localDigits(v, lang);
  const pct = (v: number) => `${n(v)}%`;
  const [showHow, setShowHow] = React.useState(false);
  const wanted = focus === "debt" ? "finance" : focus;
  const [openArea, setOpenArea] = React.useState<string | null>(wanted);

  const overallTone = year?.tone ?? scoreTone(data.overall_score);
  const areas = React.useMemo(
    () => [...data.pillars].sort((a, b) => Number(b.id === wanted) - Number(a.id === wanted)),
    [data.pillars, wanted],
  );

  const yearLordId = asPlanetId(year?.year_lord.planet_id) ?? "sun";
  const munthaLordId = asPlanetId(year?.muntha.lord_id);

  return (
    <div className="space-y-5">
      {/* Year Score Gauge + Summary */}
      <SectionCard
        icon={GaugeIcon}
        title={t.yearScore(n(data.target_year))}
        right={year ? <ToneBadge tone={overallTone}>{year.tone_label}</ToneBadge> : null}
      >
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <AnimatedGauge value={data.overall_score} color={toneColor(overallTone)} format={pct} size={136} />
          <p className="flex-1 text-sm sm:text-base leading-relaxed text-stone-700 font-serif text-center sm:text-left">
            {data.annual_summary}
          </p>
        </div>

        {year && year.score_parts.length > 0 && (
          <div className="border-t border-stone-100 pt-3">
            <button
              type="button"
              onClick={() => setShowHow((v) => !v)}
              className="flex w-full items-center justify-between py-1 text-xs font-bold text-amber-800 hover:text-amber-950 cursor-pointer"
            >
              <span>{t.scoreHow}</span>
              <ChevronDown
                className={`size-4 transition-transform duration-200 ${showHow ? "rotate-180" : ""}`}
              />
            </button>
            <AnimatePresence initial={false}>
              {showHow && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 space-y-3">
                    <p className="text-xs text-stone-500">{t.scoreHowBody}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {year.score_parts.map((part) => (
                        <div key={part.key} className="rounded-2xl border border-amber-100 bg-amber-50/40 p-3 space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-semibold text-stone-900">
                            <span>{part.label}</span>
                            <span className="tabular-nums">{pct(part.score)}</span>
                          </div>
                          <AnimatedBar value={part.score} color={toneColor(scoreTone(part.score))} height={6} />
                          <p className="text-2xs text-stone-500">{t.weight(n(part.weight))}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </SectionCard>

      {/* Lord of the Year & Muntha + Begins + Lucky */}
      {year && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7">
            <SectionCard
              icon={Crown}
              title={t.lordTitle}
              right={<ToneBadge tone={year.year_lord.tone}>{year.year_lord.tone_label}</ToneBadge>}
            >
              <PlanetScene planet={yearLordId} minHeight={148}>
                <p className="font-cinzel text-xl sm:text-2xl font-bold text-white"><PlanetText>{year.year_lord.planet}</PlanetText></p>
                <p className="mt-1 text-xs sm:text-sm text-white/80">
                  {t.inHouse(houseLabel(year.year_lord.house, lang), year.year_lord.house_theme)}
                </p>
              </PlanetScene>
              <p className="text-xs sm:text-sm leading-relaxed text-stone-700">{year.year_lord.meaning}</p>
              <div className="space-y-1.5 pt-1">
                <AnimatedBar value={year.year_lord.strength} max={20} color={toneColor(year.year_lord.tone)} height={7} />
                <p className="text-xs font-medium text-stone-500 tabular-nums">
                  {t.strengthOf(n(year.year_lord.strength.toFixed(1)))}
                </p>
              </div>
            </SectionCard>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <SectionCard
              icon={Sparkle}
              title={t.munthaTitle}
              right={
                <ToneBadge tone={year.muntha.favourable ? "good" : "hard"}>
                  {year.muntha.favourable ? t.favourable : t.careful}
                </ToneBadge>
              }
            >
              <div className="flex items-center gap-4">
                {munthaLordId && <PlanetPort planet={munthaLordId} size={56} />}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-stone-900">
                    {t.inHouse(houseLabel(year.muntha.house, lang), year.muntha.house_theme)}
                  </p>
                  <p className="text-xs text-stone-600 mt-0.5">
                    {t.munthaBody(year.muntha.sign, year.muntha.lord)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-stone-500 leading-relaxed">{t.munthaWhat}</p>
            </SectionCard>

            <SectionCard icon={Sunrise} title={t.begins}>
              <p className="text-xs sm:text-sm font-semibold text-stone-800">
                {t.beginsBody(isoDay(year.begins_at, lang), isoClock(year.begins_at, lang), n(year.age))}
              </p>
              <div className="border-t border-stone-100 pt-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-2">
                  <Palette className="size-3.5 text-amber-600" />
                  <span>{t.luckyTitle}</span>
                  <span className="font-normal text-stone-500">· {t.luckyBody(year.year_lord.planet)}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-2.5 text-center">
                    <p className="text-3xs uppercase tracking-wider text-stone-500">{t.luckyDay}</p>
                    <p className="text-xs font-bold text-stone-900 mt-0.5">{year.lucky.day}</p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-2.5 text-center">
                    <p className="text-3xs uppercase tracking-wider text-stone-500">{t.luckyColour}</p>
                    <p className="text-xs font-bold text-stone-900 mt-0.5">{year.lucky.colour}</p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-2.5 text-center">
                    <p className="text-3xs uppercase tracking-wider text-stone-500">{t.luckyNumbers}</p>
                    <p className="text-xs font-bold text-stone-900 mt-0.5 tabular-nums">
                      {n(year.lucky.numbers.join(", "))}
                    </p>
                  </div>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {/* Six Parts of Life */}
      <SectionCard icon={Sparkle} title={t.areasTitle} subtitle={t.areasBody}>
        <div className="divide-y divide-stone-100">
          {areas.map((area, idx) => {
            const Icon = AREA_ICONS[area.id] ?? Sparkle;
            const expanded = openArea === area.id;
            const pTone = area.tone ?? scoreTone(area.score);
            const badge =
              area.id === wanted
                ? t.yourFocus
                : area.id === year?.strongest_area
                  ? t.strongest
                  : area.id === year?.weakest_area
                    ? t.weakest
                    : null;
            const planets = (area.planet_ids ?? []).map(asPlanetId).filter((id): id is NonNullable<typeof id> => id != null);

            return (
              <div key={area.id} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenArea(expanded ? null : area.id)}
                  className="flex w-full items-center gap-3.5 text-left py-1.5 cursor-pointer group"
                >
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100/90 text-amber-800 group-hover:bg-amber-200 transition-colors">
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm sm:text-base font-bold text-stone-900">{area.title}</span>
                      <span className="text-xs sm:text-sm font-black text-stone-900 tabular-nums">
                        {n(area.score)}%
                      </span>
                    </div>
                    <AnimatedBar value={area.score} color={toneColor(pTone)} height={6} delay={idx * 65} />
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                      <span>{area.status}</span>
                      {badge && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-3xs font-bold text-amber-900">
                          {badge}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronDown
                    className={`size-4.5 shrink-0 text-stone-400 transition-transform duration-200 ${
                      expanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-3 pl-0 sm:pl-14.5 space-y-3">
                        {planets.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {planets.map((pid) => (
                              <PlanetPort key={pid} planet={pid} size={40} />
                            ))}
                          </div>
                        )}
                        <p className="text-xs sm:text-sm leading-relaxed text-stone-700 font-serif">
                          {area.analysis}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {area.key_months && (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                              <p className="text-2xs font-bold text-emerald-800 uppercase">{t.bestMonths}</p>
                              <p className="text-xs text-emerald-950 mt-0.5">{area.key_months}</p>
                            </div>
                          )}
                          {area.precautions && (
                            <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3">
                              <p className="text-2xs font-bold text-amber-900 uppercase">{t.careNote}</p>
                              <p className="text-xs text-amber-950 mt-0.5 leading-snug">{area.precautions}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Gains & Cautions */}
      {(data.shubh_phal.length > 0 || data.ashubh_phal.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {data.shubh_phal.length > 0 && (
            <SectionCard icon={CheckCircle2} title={t.gainsTitle}>
              <BulletLines items={data.shubh_phal} tone="good" />
            </SectionCard>
          )}
          {data.ashubh_phal.length > 0 && (
            <SectionCard icon={AlertTriangle} title={t.cautionsTitle}>
              <BulletLines items={data.ashubh_phal} tone="bad" />
            </SectionCard>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tab 2: Months & Timing                                                     */
/* -------------------------------------------------------------------------- */

function MonthDayGrid({
  month,
  yearNumber,
  now,
  lang,
}: {
  month: AnnualMonth;
  yearNumber: number;
  now: Date;
  lang: AstrologyLanguage;
}) {
  const t = ANNUAL_TEXT[lang];
  const n = (v: number | string) => localDigits(v, lang);
  const firstDow = new Date(yearNumber, month.month - 1, 1).getDay();
  const totalDays = new Date(yearNumber, month.month, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(firstDow).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);

  const good = new Set(month.good_days);
  const care = new Set(month.care_days);
  const todayDay =
    now.getFullYear() === yearNumber && now.getMonth() + 1 === month.month ? now.getDate() : null;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-stone-200/80 bg-[#fbf6f3] p-3 sm:p-4">
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {t.weekShort.map((d, idx) => (
            <span key={idx} className="text-2xs font-bold text-stone-500">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((day, idx) => {
            if (day == null) return <div key={idx} className="h-9" />;
            const isGood = good.has(day);
            const isCare = care.has(day);
            const isToday = day === todayDay;
            return (
              <div key={idx} className="flex h-9 items-center justify-center">
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center text-xs tabular-nums transition-transform ${
                    isGood
                      ? "rounded-full bg-emerald-500/20 font-bold text-emerald-800"
                      : isCare
                        ? "rounded-lg bg-rose-500/15 font-bold text-rose-800"
                        : "rounded-full text-stone-600"
                  } ${isToday ? "ring-2 ring-amber-500 ring-offset-1" : ""}`}
                >
                  {n(day)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-stone-700">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3.5 rounded-full bg-emerald-500/25 inline-block" />
          {t.goodDays}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3.5 rounded-sm bg-rose-500/20 inline-block" />
          {t.careDays}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3.5 rounded-full border border-stone-400 inline-block" />
          {t.otherDays}
        </span>
      </div>
      <p className="text-xs text-stone-500">{t.daysHow}</p>
    </div>
  );
}

export function AnnualMonthsSection({
  data,
  year,
  now,
  lang,
}: {
  data: AnnualHoroscopeResponse;
  year: AnnualYearAhead | null;
  now: Date;
  lang: AstrologyLanguage;
}) {
  const t = ANNUAL_TEXT[lang];
  const n = (v: number | string) => localDigits(v, lang);
  const currentMonth = now.getFullYear() === data.target_year ? now.getMonth() + 1 : null;
  const [picked, setPicked] = React.useState<number>(currentMonth ?? 1);
  const [openQuarter, setOpenQuarter] = React.useState<string | null>(data.quarters[0]?.quarter ?? null);
  const activePeriods = React.useMemo(() => {
    if (!year) return [];
    const at = now.getTime();
    return year.periods.filter(
      (p) => p.in_calendar_year || (Date.parse(p.starts_at) <= at && at < Date.parse(p.ends_at)),
    );
  }, [now, year]);
  const [openPeriod, setOpenPeriod] = React.useState<string | null>(() => {
    const at = now.getTime();
    return activePeriods.find((p) => Date.parse(p.starts_at) <= at && at < Date.parse(p.ends_at))?.starts_at ?? null;
  });

  const selectedMonth = year?.months.find((m) => m.month === picked) ?? year?.months[0] ?? null;

  return (
    <div className="space-y-5">
      {year && selectedMonth && (
        <SectionCard icon={CalendarRange} title={t.monthsTitle} subtitle={t.monthsBody}>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {year.months.map((m, idx) => {
              const on = m.month === selectedMonth.month;
              return (
                <button
                  key={m.month}
                  type="button"
                  onClick={() => setPicked(m.month)}
                  className={`rounded-2xl border p-2.5 text-center transition-all cursor-pointer space-y-1.5 ${
                    on
                      ? "border-amber-500 bg-amber-100/90 shadow-xs"
                      : "border-stone-200 bg-white hover:border-amber-300"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    {m.month === currentMonth && <NowDot size={6} />}
                    <span className={`text-xs font-bold line-clamp-2 ${on ? "text-amber-900" : "text-stone-800"}`}>
                      {m.name}
                    </span>
                  </div>
                  <AnimatedBar value={m.score} color={toneColor(m.tone)} height={4} delay={idx * 30} />
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedMonth.month}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-4 pt-2"
            >
              <PlanetScene planet={asPlanetId(selectedMonth.lord_ids[0]) ?? "moon"} minHeight={132}>
                <h4 className="font-cinzel text-xl font-bold text-white">{selectedMonth.name}</h4>
                <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                  <PlanetText>{selectedMonth.lords.join(", ")}</PlanetText> · {n(selectedMonth.score)}%
                </p>
                <div className="mt-2.5 inline-block rounded-full bg-white">
                  <ToneBadge tone={selectedMonth.tone}>{selectedMonth.tone_label}</ToneBadge>
                </div>
              </PlanetScene>

              <p className="text-xs sm:text-sm leading-relaxed text-stone-700 font-serif">
                {selectedMonth.text}
              </p>

              <MonthDayGrid month={selectedMonth} yearNumber={data.target_year} now={now} lang={lang} />

              {selectedMonth.transits.length > 0 && (
                <div className="space-y-2.5 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">{t.moves}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedMonth.transits.map((tr) => {
                      const pid = asPlanetId(tr.planet_id);
                      return (
                        <div
                          key={`${tr.planet_id}-${tr.date}`}
                          className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-amber-50/40 p-3"
                        >
                          {pid && <PlanetPort planet={pid} size={40} />}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-stone-900 flex items-center gap-1 flex-wrap">
                              <span><PlanetText>{tr.planet}</PlanetText></span>
                              <ArrowRight className="size-3 text-stone-400" />
                              <span>
                                {tr.sign}
                                {tr.is_retrograde ? ` (${t.retro})` : ""}
                              </span>
                            </p>
                            <p className="text-2xs text-stone-500 mt-0.5">
                              {isoDay(tr.date, lang)} · {t.fromMoon(houseLabel(tr.house_from_moon, lang))}
                            </p>
                          </div>
                          <ToneBadge tone={tr.favourable ? "good" : "hard"}>
                            {tr.favourable ? t.favourable : t.careful}
                          </ToneBadge>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </SectionCard>
      )}

      {/* Mudda Dasha Timeline */}
      {activePeriods.length > 0 && (
        <SectionCard icon={Hourglass} title={t.periodsTitle} subtitle={t.periodsBody}>
          <div className="space-y-1">
            {activePeriods.map((p, idx) => {
              const pid = asPlanetId(p.planet_id);
              const at = now.getTime();
              const isNow = Date.parse(p.starts_at) <= at && at < Date.parse(p.ends_at);
              const donePct = isNow
                ? ((at - Date.parse(p.starts_at)) / Math.max(1, Date.parse(p.ends_at) - Date.parse(p.starts_at))) * 100
                : 0;
              const expanded = openPeriod === p.starts_at;

              return (
                <div key={p.starts_at} className="flex gap-3">
                  <div className="flex flex-col items-center w-11 shrink-0">
                    <div className={`w-0.5 h-3 ${idx === 0 ? "bg-transparent" : "bg-amber-200"}`} />
                    {pid ? <PlanetPort planet={pid} size={42} /> : <div className="size-10 rounded-full bg-amber-100" />}
                    <div
                      className={`w-0.5 flex-1 ${idx === activePeriods.length - 1 ? "bg-transparent" : "bg-amber-200"}`}
                    />
                  </div>
                  <div
                    className={`flex-1 rounded-2xl border p-3 mb-2 transition-colors ${
                      isNow ? "border-amber-300 bg-amber-50/70" : "border-transparent hover:bg-stone-50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenPeriod(expanded ? null : p.starts_at)}
                      className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-stone-900"><PlanetText>{p.planet}</PlanetText></span>
                          {isNow && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-3xs font-bold text-amber-900">
                              <NowDot size={6} />
                              {t.now}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-stone-500 tabular-nums mt-0.5">{isoSpan(p.start, p.end, lang)}</p>
                        <p className="text-xs font-semibold mt-0.5" style={{ color: toneColor(p.tone) }}>
                          {p.tone_label}
                        </p>
                      </div>
                      <ChevronDown
                        className={`size-4 text-stone-400 transition-transform ${expanded ? "rotate-180" : ""}`}
                      />
                    </button>
                    {expanded && (
                      <div className="pt-2.5 space-y-2">
                        {isNow && <AnimatedBar value={donePct} color="#f39419" height={5} />}
                        <p className="text-xs font-semibold text-stone-700">
                          {t.inHouse(houseLabel(p.house, lang), p.house_theme)}
                        </p>
                        <p className="text-xs leading-relaxed text-stone-600">{p.meaning}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {/* Four Quarters */}
      {data.quarters.length > 0 && (
        <SectionCard icon={LayoutPanelTop} title={t.quartersTitle}>
          <div className="divide-y divide-stone-100">
            {data.quarters.map((q) => {
              const pid = asPlanetId(q.lord_id);
              const expanded = openQuarter === q.quarter;
              return (
                <div key={q.quarter} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenQuarter(expanded ? null : q.quarter)}
                    className="flex w-full items-center gap-3 text-left cursor-pointer"
                  >
                    {pid && <PlanetPort planet={pid} size={44} />}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-stone-900">{q.title}</span>
                        {q.score != null && (
                          <span className="text-xs font-black text-stone-900 tabular-nums">{n(q.score)}%</span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500">{q.theme}</p>
                      {q.score != null && (
                        <AnimatedBar value={q.score} color={toneColor(q.tone ?? scoreTone(q.score))} height={5} />
                      )}
                    </div>
                    <ChevronDown
                      className={`size-4 text-stone-400 transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  {expanded && (
                    <div className="pt-3 sm:pl-14 space-y-2.5 text-xs">
                      <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-3">
                        <p className="font-bold text-amber-900">{t.guidance}</p>
                        <p className="text-stone-700 mt-0.5 leading-relaxed">{q.guidance}</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.favorable_dates && (
                          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-2.5">
                            <span className="font-bold text-emerald-800">{t.goodDays}: </span>
                            <span className="text-emerald-950">{n(q.favorable_dates)}</span>
                          </div>
                        )}
                        {q.caution_dates && (
                          <div className="rounded-xl bg-rose-50/70 border border-rose-200 p-2.5">
                            <span className="font-bold text-rose-800">{t.careDays}: </span>
                            <span className="text-rose-950">{n(q.caution_dates)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {/* Saturn Long Periods */}
      {year && (
        <SectionCard icon={CalendarDays} title={t.saturnTitle}>
          <PlanetScene planet="saturn" minHeight={148}>
            {year.saturn.length === 0 ? (
              <p className="text-sm text-white/90">{t.noSaturn}</p>
            ) : (
              <div className="space-y-3">
                {year.saturn.map((s) => {
                  const at = now.getTime();
                  const running = Date.parse(s.start) <= at && at <= Date.parse(s.end);
                  return (
                    <div key={`${s.key}-${s.start}`}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-white">{s.label}</span>
                        {running && (
                          <span className="rounded-full bg-white">
                            <ToneBadge tone="mixed">{t.running}</ToneBadge>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-white/75 tabular-nums mt-0.5">{isoSpan(s.start, s.end, lang)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </PlanetScene>
          {year.saturn.length > 0 && <p className="text-xs text-stone-500">{t.saturnBody}</p>}
        </SectionCard>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tab 3: Planets & Solar Return Chart                                        */
/* -------------------------------------------------------------------------- */

export function AnnualPlanetsSection({
  data,
  year,
  lang,
}: {
  data: AnnualHoroscopeResponse;
  year: AnnualYearAhead | null;
  lang: AstrologyLanguage;
}) {
  const t = ANNUAL_TEXT[lang];
  const n = (v: number | string) => localDigits(v, lang);
  const [chartStyle, setChartStyle] = React.useState<ChartStyleType>("north");
  const [openPlanet, setOpenPlanet] = React.useState<string | null>(null);

  const ascSign = yearLagnaSign(data.varshphal_planets) ?? 1;
  const chartPlanets: KundliChartPlanet[] = React.useMemo(
    () =>
      data.varshphal_planets.map((p) => {
        const pid = asPlanetId(p.planet_id);
        const enName = pid ? planetTitle(pid, "en") : p.name;
        return {
          name: enName,
          symbol: p.symbol,
          code: PLANET_CODES[p.planet_id] || enName.slice(0, 2),
          degree: p.degree,
          sign_num: p.sign_num,
          house_num: p.house,
          d9_sign_num: p.sign_num,
          d9_house_num: p.house,
          is_retrograde: Boolean(p.is_retrograde) || p.planet_id === "rahu" || p.planet_id === "ketu",
        };
      }),
    [data.varshphal_planets],
  );

  return (
    <div className="space-y-5">
      {data.varshphal_planets.length > 0 && (
        <SectionCard
          icon={Layers}
          title={t.chartTitle}
          subtitle={t.chartBody}
          right={
            <div className="inline-flex rounded-full border border-amber-200 bg-amber-50/70 p-0.5 text-xs">
              {(["north", "south", "east"] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setChartStyle(style)}
                  className={`rounded-full px-3 py-1 font-bold capitalize transition-colors cursor-pointer ${
                    chartStyle === style
                      ? "bg-amber-600 text-white"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          }
        >
          <div className="mx-auto max-w-md">
            <KundliDiamondChart
              title={`${n(data.target_year)} ${t.chartTitle}`}
              planets={chartPlanets}
              ascSignNum={ascSign}
              chartStyle={chartStyle}
            />
          </div>
        </SectionCard>
      )}

      {/* Nine Planets */}
      <SectionCard icon={Orbit} title={t.ninePlanets} subtitle={t.ninePlanetsBody}>
        <div className="divide-y divide-stone-100">
          {data.varshphal_planets.map((p) => {
            const pid = asPlanetId(p.planet_id);
            const expanded = openPlanet === p.planet_id;
            const verdict = p.nature === "shubh" ? t.favourable : p.nature === "ashubh" ? t.careful : t.mixed;
            return (
              <div key={p.planet_id} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenPlanet(expanded ? null : p.planet_id)}
                  className="flex w-full items-center gap-3.5 text-left py-1 cursor-pointer"
                >
                  {pid && <PlanetPort planet={pid} size={54} />}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-bold text-stone-900">
                        {p.name}
                        {p.is_retrograde && pid !== "rahu" && pid !== "ketu" && (
                          <span className="ml-1 text-xs font-normal text-stone-500">({t.retro})</span>
                        )}
                      </span>
                      <ToneBadge tone={p.nature}>{verdict}</ToneBadge>
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5 tabular-nums">
                      {houseLabel(p.house, lang)} · {p.sign} {formatDegMin(p.degree, lang)}
                    </p>
                  </div>
                  <ChevronDown
                    className={`size-4 text-stone-400 transition-transform ${expanded ? "rotate-180" : ""}`}
                  />
                </button>
                {expanded && (
                  <div className="pt-3 sm:pl-17 space-y-3">
                    {p.precautions.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-bold uppercase text-amber-900">{t.precautions}</p>
                        <BulletLines items={p.precautions} tone="bad" />
                      </div>
                    )}
                    {p.remedies.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-bold uppercase text-emerald-800">{t.remedies}</p>
                        <BulletLines items={p.remedies} tone="good" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-stone-500">{t.rahuNote}</p>
      </SectionCard>

      {/* Office Bearers (Panchadhikari) */}
      {year && year.office_bearers.length > 0 && (
        <SectionCard icon={Crown} title={t.chosenTitle} subtitle={t.chosenBody}>
          <div className="divide-y divide-stone-100">
            {year.office_bearers.map((b) => {
              const pid = asPlanetId(b.planet_id);
              const won = b.planet_id === year.year_lord.planet_id;
              return (
                <div key={b.role} className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0">
                  {pid && <PlanetPort planet={pid} size={44} />}
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-2xs font-medium text-stone-500">{b.role}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-stone-900"><PlanetText>{b.planet}</PlanetText></span>
                      {won && <ToneBadge tone="good">{t.chosen}</ToneBadge>}
                    </div>
                    <AnimatedBar value={b.strength} max={20} color={won ? "#f39419" : "#f8c76b"} height={5} />
                    <p className="flex items-center gap-1.5 text-2xs text-stone-500">
                      {b.aspects_lagna ? (
                        <Eye className="size-3.5 text-emerald-600" />
                      ) : (
                        <EyeOff className="size-3.5 text-stone-400" />
                      )}
                      <span>{b.aspects_lagna ? t.looksYes : t.looksNo}</span>
                    </p>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-stone-800 tabular-nums">
                    {n(b.strength.toFixed(1))}
                  </span>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {/* Sahams */}
      {year && year.sahams.length > 0 && (
        <SectionCard icon={Crosshair} title={t.sahamTitle} subtitle={t.sahamBody}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {year.sahams.map((s) => {
              const pid = asPlanetId(s.lord_id);
              return (
                <div
                  key={s.key}
                  className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-amber-50/35 p-3"
                >
                  {pid && <PlanetPort planet={pid} size={40} />}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-bold text-stone-900">{s.label}</p>
                    <p className="text-2xs text-stone-600">
                      {s.sign} · {houseLabel(s.house, lang)}
                    </p>
                    <p className="text-2xs text-stone-500">{t.sahamLord(s.lord, houseLabel(s.lord_house, lang))}</p>
                  </div>
                  <ToneBadge tone={s.tone}>{s.tone_label}</ToneBadge>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Tab 4: Remedies & Sacred Protocols                                         */
/* -------------------------------------------------------------------------- */

export function AnnualRemediesSection({
  data,
  lang,
}: {
  data: AnnualHoroscopeResponse;
  lang: AstrologyLanguage;
}) {
  const t = ANNUAL_TEXT[lang];
  const main = data.primary_mahaupay;
  const others = data.all_special_mahaupay.filter(
    (m) => m.key !== main?.key && !(m.key === "gomti_chakra" && data.gomti_chakra_remedies.length > 0),
  );
  const [openPlanetRem, setOpenPlanetRem] = React.useState<string | null>(
    data.lal_kitab_remedies[0] ? `${data.lal_kitab_remedies[0].planet_name}-${data.lal_kitab_remedies[0].house}` : null,
  );
  const [openOther, setOpenOther] = React.useState<string | null>(null);
  const [openGomti, setOpenGomti] = React.useState<string | null>(null);

  return (
    <div className="space-y-5">
      {main && (
        <div className="rounded-3xl border-2 border-red-200 bg-gradient-to-br from-red-50 via-white to-amber-50/40 p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Flame className="size-5" />
            </div>
            <div>
              <h3 className="font-cinzel text-base sm:text-lg font-bold text-stone-900">{t.mainRemedy}</h3>
              <p className="text-xs font-medium text-red-700">{main.title}</p>
            </div>
          </div>
          <BulletLines items={main.items} tone="gold" />
        </div>
      )}

      {data.lal_kitab_remedies.length > 0 && (
        <SectionCard icon={HandHeart} title={t.planetRemedies} subtitle={t.planetRemediesBody}>
          <div className="divide-y divide-stone-100">
            {data.lal_kitab_remedies.map((rem) => {
              const key = `${rem.planet_name}-${rem.house}`;
              const expanded = openPlanetRem === key;
              const pid = planetByName(rem.planet_name, lang);
              return (
                <div key={key} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenPlanetRem(expanded ? null : key)}
                    className="flex w-full items-center gap-3.5 text-left py-1 cursor-pointer"
                  >
                    {pid && <PlanetPort planet={pid} size={50} />}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-stone-900"><PlanetText>{rem.planet_name}</PlanetText></p>
                      <p className="text-xs text-stone-500">{houseLabel(rem.house, lang)}</p>
                    </div>
                    <ChevronDown
                      className={`size-4 text-stone-400 transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  {expanded && (
                    <div className="pt-3 sm:pl-16 space-y-3">
                      {rem.upay_list.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-bold uppercase text-emerald-800">{t.remedies}</p>
                          <BulletLines items={rem.upay_list} tone="good" />
                        </div>
                      )}
                      {rem.dos_and_donts.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-bold uppercase text-amber-900">{t.doDont}</p>
                          <BulletLines items={rem.dos_and_donts} tone="gold" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {others.length > 0 && (
        <SectionCard icon={Sparkles} title={t.otherRemedies} subtitle={t.otherRemediesBody}>
          <div className="divide-y divide-stone-100">
            {others.map((m) => {
              const expanded = openOther === m.key;
              return (
                <div key={m.key} className="py-2.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenOther(expanded ? null : m.key)}
                    className="flex w-full items-center justify-between gap-2 py-1 text-left cursor-pointer"
                  >
                    <span className="text-sm font-bold text-stone-900">{m.title}</span>
                    <ChevronDown className={`size-4 text-stone-400 ${expanded ? "rotate-180" : ""}`} />
                  </button>
                  {expanded && (
                    <div className="pt-2">
                      <BulletLines items={m.items} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {data.gomti_chakra_remedies.length > 0 && (
        <SectionCard icon={Shell} title={t.gomtiTitle} subtitle={t.gomtiBody}>
          <div className="divide-y divide-stone-100">
            {data.gomti_chakra_remedies.map((g) => {
              const expanded = openGomti === g.problem;
              return (
                <div key={g.problem} className="py-2.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenGomti(expanded ? null : g.problem)}
                    className="flex w-full items-center justify-between gap-2 py-1 text-left cursor-pointer"
                  >
                    <span className="text-sm font-bold text-stone-900">{g.problem}</span>
                    <ChevronDown className={`size-4 text-stone-400 ${expanded ? "rotate-180" : ""}`} />
                  </button>
                  {expanded && <p className="pt-2 text-xs sm:text-sm text-stone-700 leading-relaxed">{g.remedy}</p>}
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {data.general_precautions.length > 0 && (
        <SectionCard icon={CalendarHeart} title={t.allYear}>
          <BulletLines items={data.general_precautions} />
        </SectionCard>
      )}

      {data.store_recommendations && data.store_recommendations.length > 0 && (
        <SectionCard
          icon={ShoppingBag}
          title={t.shopTitle}
          subtitle={t.shopBody}
          right={
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 rounded-full bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700 transition-colors"
            >
              <span>{t.openShop}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.store_recommendations.map((rec) => {
              const pid = planetByName(rec.ruling_planet, lang);
              return (
                <Link
                  key={rec.id}
                  href="/shop"
                  className="flex items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-3.5 hover:border-amber-400 transition-colors"
                >
                  {pid ? <PlanetPort planet={pid} size={44} /> : <Package className="size-7 text-amber-600" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-bold text-stone-900 line-clamp-2">{rec.title}</p>
                    <p className="text-2xs text-stone-600 line-clamp-2">{rec.sacred_reason}</p>
                    <p className="text-xs font-extrabold text-amber-900 mt-1">
                      ₹{rec.sale_price.toLocaleString("en-IN")}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </SectionCard>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl border border-stone-200 bg-white/80 p-4 text-xs text-stone-600">
        <Info className="size-4 shrink-0 text-amber-600 mt-0.5" />
        <span>{t.remedyNote}</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Go Deeper (shared footer strip under tabs)                                 */
/* -------------------------------------------------------------------------- */

export function AnnualGoDeeperCard({
  lang,
  onOpenPdf,
}: {
  lang: AstrologyLanguage;
  onOpenPdf: () => void;
}) {
  const t = ANNUAL_TEXT[lang];
  return (
    <SectionCard icon={BookOpen} title={t.goDeeper}>
      <div className="divide-y divide-stone-100">
        <Link
          href="/lal-kitab"
          className="flex items-center gap-3.5 py-2.5 first:pt-0 hover:bg-amber-50/40 rounded-xl px-2 transition-colors"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <BookOpen className="size-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-stone-900">{t.lalKitab}</p>
            <p className="text-xs text-stone-500">{t.lalKitabBody}</p>
          </div>
          <ArrowRight className="size-4 text-stone-400" />
        </Link>

        <button
          type="button"
          onClick={onOpenPdf}
          className="flex w-full items-center gap-3.5 py-2.5 last:pb-0 text-left hover:bg-amber-50/40 rounded-xl px-2 transition-colors cursor-pointer"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <ScrollText className="size-4.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-stone-900">{t.report}</p>
            <p className="text-xs text-stone-500">{t.reportBody}</p>
          </div>
          <ArrowRight className="size-4 text-stone-400" />
        </button>
      </div>
    </SectionCard>
  );
}
