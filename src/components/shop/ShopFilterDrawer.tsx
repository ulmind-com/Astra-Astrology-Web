"use client";

import * as React from "react";
import { Drawer } from "vaul";
import { Filter, X, Check, Sparkles, RotateCcw } from "lucide-react";

import { PlanetText } from "@/components/astro/planet-text";
import type { ShopProductCategory } from "@/lib/api";
import { usePick } from "@/lib/pick-language";

interface ShopFilterDrawerProps {
  categories?: ShopProductCategory[];
  selectedCategory: string;
  onSelectCategory: (val: string) => void;
  selectedPlanet: string;
  onSelectPlanet: (val: string) => void;
  selectedPurpose: string;
  onSelectPurpose: (val: string) => void;
  onResetFilters: () => void;
  activeCount: number;
}

const PLANETS = [
  { id: "Sun", bn: "সূর্য (রবি)", en: "Sun", hi: "सूर्य" },
  { id: "Moon", bn: "চন্দ্র", en: "Moon", hi: "चंद्र" },
  { id: "Mars", bn: "মঙ্গল", en: "Mars", hi: "मंगल" },
  { id: "Mercury", bn: "বুধ", en: "Mercury", hi: "बुध" },
  { id: "Jupiter", bn: "বৃহস্পতি (গুরু)", en: "Jupiter", hi: "बृहस्पति (गुरु)" },
  { id: "Venus", bn: "শুক্র", en: "Venus", hi: "शुक्र" },
  { id: "Saturn", bn: "শনি দেব", en: "Saturn", hi: "शनि" },
  { id: "Rahu", bn: "রাহু", en: "Rahu", hi: "राहु" },
  { id: "Ketu", bn: "কেতু", en: "Ketu", hi: "केतु" },
];

const PURPOSES = [
  { id: "wealth", bn: "ধন ও অর্থ আকর্ষণ", en: "Wealth & Prosperity", hi: "धन और समृद्धि" },
  { id: "career", bn: "চাকরি ও পদোন্নতি", en: "Career & Promotion", hi: "करियर और पदोन्नति" },
  { id: "protection", bn: "নজর দোষ ও সুরক্ষা", en: "Evil Eye & Protection", hi: "नज़र दोष और सुरक्षा" },
  { id: "dosha", bn: "শনি সাড়েসাতি ও মাঙ্গলিক", en: "Dosha Nivaran", hi: "दोष निवारण" },
  { id: "love", bn: "প্রেম ও দাম্পত্য সুখ", en: "Love & Harmony", hi: "प्रेम और सामंजस्य" },
  { id: "health", bn: "স্বাস্থ্য ও মানসিক শান্তি", en: "Health & Peace", hi: "स्वास्थ्य और शांति" },
];

const DEFAULT_CATEGORIES = [
  { id: "rudraksh", bn: "রুদ্রাক্ষ", en: "Rudraksh", hi: "रुद्राक्ष" },
  { id: "zodiac", bn: "রাশি কালেকশন", en: "Zodiac Collection", hi: "राशि कलेक्शन" },
  { id: "bracelets", bn: "ব্রেসলেট ও আংটি", en: "Bracelets & Rings", hi: "ब्रेसलेट और अंगूठी" },
  { id: "rudraksha", bn: "নেপালি রুদ্রাক্ষ", en: "Nepali Rudraksha", hi: "नेपाली रुद्राक्ष" },
  { id: "karungali", bn: "আসল করুঙ্গালি", en: "Original Karungali", hi: "असली करुंगली" },
  { id: "vastu-home", bn: "বাস্তু ও গৃহ সামগ্রী", en: "Vastu & Home", hi: "वास्तु और गृह" },
];

export function ShopFilterDrawer({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedPlanet,
  onSelectPlanet,
  selectedPurpose,
  onSelectPurpose,
  onResetFilters,
  activeCount,
}: ShopFilterDrawerProps) {
  const { t } = usePick();
  const [open, setOpen] = React.useState(false);

  const activeCategories = React.useMemo(() => {
    if (categories && categories.length > 0) {
      return categories.map((c) => ({
        id: c.slug,
        bn: c.name,
        en: c.name,
        hi: c.name,
      }));
    }
    return DEFAULT_CATEGORIES;
  }, [categories]);

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger asChild>
        <button
          type="button"
          className="relative inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-900 shadow-xs hover:bg-amber-500/20 active:scale-95 transition-all md:hidden cursor-pointer"
        >
          <Filter className="size-3.5 text-amber-700" />
          <span>{t("Filter Remedies", "ফিল্টার ও বাছাই", "फ़िल्टर करें")}</span>
          {activeCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-amber-600 text-3xs font-black text-white">
              {activeCount}
            </span>
          )}
        </button>
      </Drawer.Trigger>

      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 mt-24 flex max-h-[85vh] flex-col rounded-t-[32px] bg-white border-t border-amber-300 shadow-2xl focus:outline-hidden">
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-stone-300" />

          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
            <div>
              <Drawer.Title className="font-cinzel text-base font-bold text-stone-900 flex items-center gap-1.5">
                <Sparkles className="size-4 text-amber-600" />
                <span>{t("Filter Sacred Remedies", "প্রতিকার বাছাই ফিল্টার", "उपाय फ़िल्टर करें")}</span>
              </Drawer.Title>
              <Drawer.Description className="text-2xs text-stone-500">
                {t("Filter by ruling planet, purpose, and remedy category", "গ্রহ, উদ্দেশ্য ও সামগ্রী অনুযায়ী তাৎক্ষণিক খুঁজুন", "ग्रह, उद्देश्य और श्रेणी के अनुसार खोजें")}
              </Drawer.Description>
            </div>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:underline bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200"
              >
                <RotateCcw className="size-3" />
                <span>{t("Reset", "রিসেট", "रीसेट")}</span>
              </button>
            )}
          </div>

          {/* Drawer Body Scroll */}
          <div className="overflow-y-auto p-6 space-y-6 text-xs">
            {/* Category Filter */}
            <div className="space-y-2.5">
              <h5 className="font-bold text-stone-900 uppercase tracking-wider text-2xs">
                {t("Category", "ক্যাটাগরি", "श्रेणी")}
              </h5>
              <div className="flex flex-wrap gap-2">
                {activeCategories.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onSelectCategory(isSelected ? "" : cat.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                        isSelected
                          ? "bg-amber-700 text-white shadow-xs"
                          : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      }`}
                    >
                      {isSelected && <Check className="size-3 text-white" />}
                      <span>{t(cat.en, cat.bn, cat.hi)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ruling Planet */}
            <div className="space-y-2.5">
              <h5 className="font-bold text-stone-900 uppercase tracking-wider text-2xs">
                {t("Ruling Planet", "অধিপতি গ্রহ", "स्वामी ग्रह")}
              </h5>
              <div className="grid grid-cols-3 gap-2">
                {PLANETS.map((planet) => {
                  const isSelected = selectedPlanet === planet.id;
                  return (
                    <button
                      key={planet.id}
                      type="button"
                      onClick={() => onSelectPlanet(isSelected ? "" : planet.id)}
                      className={`rounded-xl px-2.5 py-2 text-center text-xs font-semibold transition-all border ${
                        isSelected
                          ? "border-amber-600 bg-amber-50 text-amber-900 font-bold shadow-xs"
                          : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <PlanetText>{t(planet.en, planet.bn, planet.hi)}</PlanetText>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Purpose */}
            <div className="space-y-2.5">
              <h5 className="font-bold text-stone-900 uppercase tracking-wider text-2xs">
                {t("Purpose", "উদ্দেশ্য", "उद्देश्य")}
              </h5>
              <div className="flex flex-wrap gap-2">
                {PURPOSES.map((pur) => {
                  const isSelected = selectedPurpose === pur.id;
                  return (
                    <button
                      key={pur.id}
                      type="button"
                      onClick={() => onSelectPurpose(isSelected ? "" : pur.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all border ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-xs"
                          : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      {isSelected && <Check className="size-3 text-emerald-700" />}
                      <span>{t(pur.en, pur.bn, pur.hi)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Drawer Footer CTA */}
          <div className="border-t border-stone-200 p-4 bg-stone-50 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex-1 rounded-2xl bg-amber-700 py-3 text-center text-xs font-bold text-white shadow-md active:scale-98 transition-all hover:bg-amber-800"
            >
              {t("Show Remedies", "প্রতিকার দেখুন", "उपाय देखें")}
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
