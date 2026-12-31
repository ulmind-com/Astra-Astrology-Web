"use client";

import { Search, SlidersHorizontal, X, Sparkles, Radio } from "lucide-react";
import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";

import { Badge, Button, Input, Select } from "@/components/ui";
import { pick, skillName, spokenLanguageName } from "@/lib/pick-language";
import { useLanguage } from "@/providers/language-provider";
import { ASTROLOGERS_I18N } from "@/lib/astrologers-translations";
import { cn } from "@/lib/utils";
import {
  COMMON_LANGUAGES,
  MODES,
  MODE_LABELS,
  SKILLS,
  type ConsultationMode,
  type Skill,
} from "@/types";

export type Filters = {
  search: string;
  skill: Skill | "";
  language: string;
  mode: ConsultationMode | "";
  online_only: boolean;
  featured_only: boolean;
  min_experience: string;
  max_rate: string;
};

export const EMPTY_FILTERS: Filters = {
  search: "",
  skill: "",
  language: "",
  mode: "",
  online_only: false,
  featured_only: false,
  min_experience: "",
  max_rate: "",
};

function modeName(mode: ConsultationMode, language: ReturnType<typeof useLanguage>["language"]): string {
  const en = MODE_LABELS[mode];
  if (mode === "chat") return pick(language, en, "চ্যাট", "चैट");
  if (mode === "call") return pick(language, en, "কল", "कॉल");
  if (mode === "video") return pick(language, en, "ভিডিও", "वीडियो");
  return en;
}

export function countActive(filters: Filters): number {
  return Object.entries(filters).filter(
    ([key, value]) => key !== "search" && value !== "" && value !== false,
  ).length;
}

export function DirectoryFilters({
  filters,
  onChange,
  total,
  trailing,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  total?: number;
  /** Rendered inline in the search row (e.g. quick-category chips), scrollable. */
  trailing?: React.ReactNode;
}) {
  const { language } = useLanguage();
  const t = ASTROLOGERS_I18N[language] || ASTROLOGERS_I18N.en;
  const [open, setOpen] = React.useState(false);
  const active = countActive(filters);

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    onChange({ ...filters, [key]: value });

  return (
    <div className="space-y-3.5">
      {/* Primary Search & Controls Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {/* Enhanced Search Input with Celestial Glow */}
          <div className="relative flex-1 min-w-[200px] sm:max-w-[280px]">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-amber-600/70" />
            <Input
              value={filters.search}
              onChange={(e) => set("search", e.target.value)}
              placeholder={t.searchPlaceholder}
              className="pl-10 pr-8 bg-white/95 border-amber-500/25 focus:border-amber-500 focus:ring-amber-500/20 rounded-full text-xs sm:text-sm shadow-xs transition-all"
              aria-label={pick(language, "Search astrologers", "জ্যোতিষী খুঁজুন", "ज्योतिषी खोजें")}
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => set("search", "")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:text-stone-800 transition-colors"
                aria-label={pick(language, "Clear search", "লেখা মুছুন", "खोज साफ़ करें")}
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Filter Toggle Button with Active Badge */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-all duration-200 shrink-0 shadow-xs active:scale-95",
              open || active > 0
                ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-amber-500/25 shadow-md"
                : "border border-amber-500/25 bg-white text-stone-700 hover:border-amber-500/50 hover:bg-amber-50/50"
            )}
          >
            <SlidersHorizontal className="size-3.5 sm:size-4" />
            <span>{t.filtersBtn}</span>
            {active > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-white text-2xs font-black text-amber-700 ml-0.5">
                {active}
              </span>
            )}
          </button>
        </div>

        {/* Trailing Categories Carousel */}
        {trailing && (
          <div className="min-w-0 flex-1 overflow-x-auto scrollbar-none py-1">
            {trailing}
          </div>
        )}
      </div>

      {/* Quick Status Toggles Row */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => set("online_only", !filters.online_only)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-200 active:scale-95",
            filters.online_only
              ? "border-emerald-500 bg-emerald-50 text-emerald-800 shadow-xs shadow-emerald-500/20"
              : "border-amber-500/20 bg-white text-stone-600 hover:border-amber-400/50 hover:bg-amber-50/30"
          )}
        >
          <span className={cn("size-2 rounded-full", filters.online_only ? "bg-emerald-500 animate-pulse" : "bg-stone-300")} />
          <span>{t.onlineNow}</span>
        </button>

        <button
          type="button"
          onClick={() => set("featured_only", !filters.featured_only)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all duration-200 active:scale-95",
            filters.featured_only
              ? "border-amber-500 bg-gradient-to-r from-amber-50 to-orange-50 text-amber-900 shadow-xs shadow-amber-500/20"
              : "border-amber-500/20 bg-white text-stone-600 hover:border-amber-400/50 hover:bg-amber-50/30"
          )}
        >
          <Sparkles className={cn("size-3", filters.featured_only ? "text-amber-500 fill-amber-500" : "text-stone-400")} />
          <span>{t.featuredPill}</span>
        </button>

        {typeof total === "number" && (
          <div className="ml-auto flex items-center gap-1.5 text-xs font-bold text-amber-900/80 bg-amber-100/50 px-3 py-1 rounded-full border border-amber-300/40">
            <Radio className="size-3 text-emerald-600 animate-pulse" />
            <span>{t.countAstrologers(total)}</span>
          </div>
        )}
      </div>

      {/* Advanced Animated Filter Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="rounded-3xl border border-amber-500/25 bg-white/95 backdrop-blur-md p-5 shadow-xl shadow-amber-900/5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-2">
              <label className="space-y-1.5">
                <span className="text-xs font-bold text-stone-700">{t.specialityLabel}</span>
                <Select
                  value={filters.skill}
                  onChange={(e) => set("skill", e.target.value as Skill)}
                  className="rounded-2xl border-amber-500/20 text-xs sm:text-sm bg-white"
                >
                  <option value="">{t.anySpeciality}</option>
                  {SKILLS.map((skill) => (
                    <option key={skill} value={skill}>
                      {skillName(skill, language)}
                    </option>
                  ))}
                </Select>
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-bold text-stone-700">{t.languageLabel}</span>
                <Select
                  value={filters.language}
                  onChange={(e) => set("language", e.target.value)}
                  className="rounded-2xl border-amber-500/20 text-xs sm:text-sm bg-white"
                >
                  <option value="">{t.anyLanguage}</option>
                  {COMMON_LANGUAGES.map((spoken) => (
                    <option key={spoken} value={spoken}>
                      {spokenLanguageName(spoken, language)}
                    </option>
                  ))}
                </Select>
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-bold text-stone-700">{t.availableForLabel}</span>
                <Select
                  value={filters.mode}
                  onChange={(e) => set("mode", e.target.value as ConsultationMode)}
                  className="rounded-2xl border-amber-500/20 text-xs sm:text-sm bg-white"
                >
                  <option value="">{t.anyMode}</option>
                  {MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {modeName(mode, language)}
                    </option>
                  ))}
                </Select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-stone-700">{t.minYearsLabel}</span>
                  <Input
                    type="number"
                    min={0}
                    max={90}
                    value={filters.min_experience}
                    onChange={(e) => set("min_experience", e.target.value)}
                    placeholder="0"
                    className="rounded-2xl border-amber-500/20 text-xs sm:text-sm bg-white"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-bold text-stone-700">{t.maxCoinsLabel}</span>
                  <Input
                    type="number"
                    min={0}
                    value={filters.max_rate}
                    onChange={(e) => set("max_rate", e.target.value)}
                    placeholder={pick(language, "Any", "যেকোনো", "कोई भी")}
                    className="rounded-2xl border-amber-500/20 text-xs sm:text-sm bg-white"
                  />
                </label>
              </div>

              {active > 0 && (
                <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-amber-500/10 flex justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onChange({ ...EMPTY_FILTERS, search: filters.search })}
                    className="text-stone-600 hover:text-amber-800 font-bold text-xs"
                  >
                    <X className="size-3.5 mr-1" />
                    {t.clearFiltersBtn}
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The chips under the search bar showing what is currently applied. */
export function ActiveFilterChips({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
}) {
  const { language } = useLanguage();
  const chips: { key: keyof Filters; label: string }[] = [];
  if (filters.skill) chips.push({ key: "skill", label: skillName(filters.skill, language) });
  if (filters.language) chips.push({ key: "language", label: spokenLanguageName(filters.language, language) });
  if (filters.mode) chips.push({ key: "mode", label: modeName(filters.mode, language) });
  if (filters.min_experience)
    chips.push({ key: "min_experience", label: pick(language, `${filters.min_experience}+ yrs`, `${filters.min_experience}+ বছর`, `${filters.min_experience}+ साल`) });
  if (filters.max_rate) chips.push({ key: "max_rate", label: pick(language, `≤ ${filters.max_rate} coins/min`, `≤ ${filters.max_rate} কয়েন/মিনিট`, `≤ ${filters.max_rate} कॉइन/मिनट`) });

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 pt-1">
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/70 border border-amber-400/40 px-3 py-1 text-xs font-bold text-amber-950 shadow-2xs"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={() => onChange({ ...filters, [chip.key]: "" })}
            className="rounded-full p-0.5 hover:bg-amber-300/40 transition-colors"
            aria-label={pick(language, `Remove ${chip.label} filter`, `${chip.label} ফিল্টার সরান`, `${chip.label} फ़िल्टर हटाएं`)}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
    </div>
  );
}
