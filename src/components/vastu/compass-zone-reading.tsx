"use client";

import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Lock, MinusCircle, Sparkles } from "lucide-react";

import { Button } from "@/components/ui";
import { useFeaturePricing } from "@/hooks/use-feature-pricing";
import { WALLET_KEY } from "@/hooks/use-wallet";
import { vastuApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import type { CompassCategoryAnalysis, CompassVerdict, VastuLanguage } from "@/types/vastu";

const UNLOCK_STORAGE_KEY = "vastu_compass_unlocked_day";

/** The server unlocks for the rest of the IST day, so the screen keys on that day too. */
function istDay(): string {
  const now = new Date(Date.now() + (5 * 60 + 30) * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

function readUnlockedToday(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(UNLOCK_STORAGE_KEY) === istDay();
  } catch {
    return false;
  }
}

const T = {
  title: { en: "Zone reading", bn: "জোন বিশ্লেষণ", hi: "ज़ोन विश्लेषण" },
  effects: { en: "In this zone", bn: "এই জোনে", hi: "इस ज़ोन में" },
  treatment: { en: "What to do", bn: "কী করবেন", hi: "क्या करें" },
  allZones: { en: "All 16 zones", bn: "সব ১৬টি জোন", hi: "सभी 16 ज़ोन" },
  best: { en: "Ideal", bn: "আদর্শ", hi: "आदर्श" },
  good: { en: "Good", bn: "ভালো", hi: "अच्छा" },
  neutral: { en: "Conditional", bn: "শর্তসাপেক্ষ", hi: "सशर्त" },
  avoid: { en: "Avoid", bn: "বর্জনীয়", hi: "वर्जित" },
  locked: {
    en: "The 16-zone reading for every room and object, from the client's Vastu texts.",
    bn: "প্রতিটি ঘর ও জিনিসের ১৬-জোন বিশ্লেষণ, ক্লায়েন্টের বাস্তু গ্রন্থ অনুযায়ী।",
    hi: "हर कमरे और वस्तु का 16-ज़ोन विश्लेषण, क्लाइंट के वास्तु ग्रंथों के अनुसार।",
  },
  unlock: { en: "Unlock for today", bn: "আজকের জন্য খুলুন", hi: "आज के लिए खोलें" },
  unlockNote: {
    en: "One charge opens every category until midnight.",
    bn: "একবার কাটলেই মধ্যরাত পর্যন্ত সব ক্যাটাগরি খোলা থাকবে।",
    hi: "एक बार कटने पर आधी रात तक सभी श्रेणियाँ खुली रहेंगी।",
  },
  signIn: {
    en: "Please sign in to unlock the zone reading.",
    bn: "জোন বিশ্লেষণ খুলতে সাইন ইন করুন।",
    hi: "ज़ोन विश्लेषण खोलने के लिए साइन इन करें।",
  },
  noCoins: {
    en: "Not enough coins in your wallet. Please recharge and try again.",
    bn: "ওয়ালেটে যথেষ্ট কয়েন নেই। রিচার্জ করে আবার চেষ্টা করুন।",
    hi: "वॉलेट में पर्याप्त कॉइन नहीं हैं। रिचार्ज करके फिर कोशिश करें।",
  },
  failed: {
    en: "Could not load the zone reading. Please try again.",
    bn: "জোন বিশ্লেষণ লোড হয়নি। আবার চেষ্টা করুন।",
    hi: "ज़ोन विश्लेषण लोड नहीं हुआ। फिर कोशिश करें।",
  },
  bestZones: { en: "Recommended zones", bn: "উপযুক্ত জোন", hi: "उपयुक्त ज़ोन" },
  noRule: {
    en: "The client's Vastu texts give no specific rule for this item; the zone's own meaning is shown.",
    bn: "ক্লায়েন্টের বাস্তু গ্রন্থে এই জিনিসের নির্দিষ্ট নিয়ম নেই; জোনের নিজস্ব অর্থ দেখানো হয়েছে।",
    hi: "क्लाइंट के वास्तु ग्रंथों में इस वस्तु का विशेष नियम नहीं; ज़ोन का अपना अर्थ दिखाया गया है।",
  },
} as const;

const VERDICT_STYLE: Record<CompassVerdict, string> = {
  best: "bg-emerald-500/15 border-emerald-500/40 text-emerald-900 dark:text-emerald-100",
  good: "bg-emerald-500/5 border-emerald-500/25 text-emerald-900 dark:text-emerald-100",
  neutral: "bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-100",
  avoid: "bg-red-500/10 border-red-500/30 text-red-900 dark:text-red-100",
};

function VerdictIcon({ verdict }: { verdict: CompassVerdict }) {
  if (verdict === "avoid") return <AlertTriangle className="size-4 text-red-500 shrink-0" />;
  if (verdict === "neutral") return <MinusCircle className="size-4 text-amber-500 shrink-0" />;
  return <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />;
}

export interface CompassZoneReadingProps {
  slug: string;
  zone: string;
  language: VastuLanguage;
  mode: "effects" | "treatment";
}

export function CompassZoneReading({ slug, zone, language, mode }: CompassZoneReadingProps) {
  const queryClient = useQueryClient();
  const { coins, isLoading: priceLoading } = useFeaturePricing();
  const price = coins("vastu_compass");
  // The analysis tab only mounts after a click, so reading storage here cannot mismatch SSR.
  const [unlocked, setUnlocked] = React.useState<boolean>(readUnlockedToday);

  const canFetch = !priceLoading && (price <= 0 || unlocked);
  const query = useQuery<CompassCategoryAnalysis, Error>({
    queryKey: ["vastu", "compass-category", slug, language],
    queryFn: () => vastuApi.getCompassCategory(slug, language),
    enabled: canFetch,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  React.useEffect(() => {
    if (!query.data) return;
    if (query.data.coins_charged > 0) {
      void queryClient.invalidateQueries({ queryKey: WALLET_KEY });
    }
    if (price > 0) {
      try {
        window.localStorage.setItem(UNLOCK_STORAGE_KEY, istDay());
      } catch {
        // Private mode: the server still knows the day is paid, so nothing is charged twice.
      }
    }
  }, [query.data, price, queryClient]);

  const t = (k: keyof typeof T) => T[k][language];

  if (!canFetch) {
    return (
      <div className="p-5 rounded-2xl border border-dashed border-amber-500/40 bg-amber-500/5 text-center space-y-3">
        <Lock className="size-6 text-amber-500 mx-auto" />
        <p className="text-xs text-foreground leading-relaxed">{t("locked")}</p>
        <Button size="sm" onClick={() => setUnlocked(true)} disabled={priceLoading}>
          {t("unlock")}
          {price > 0 ? ` · ${price} 🪙` : ""}
        </Button>
        <p className="text-[11px] text-muted-foreground">{t("unlockNote")}</p>
      </div>
    );
  }

  if (query.isLoading) {
    return <div className="h-28 rounded-2xl bg-muted/40 animate-pulse" />;
  }

  if (query.error || !query.data) {
    const err = query.error;
    const message =
      err instanceof ApiError && err.status === 401
        ? t("signIn")
        : err instanceof ApiError && err.code === "insufficient_coins"
          ? t("noCoins")
          : t("failed");
    return (
      <div className="p-4 rounded-2xl border border-red-500/30 bg-red-500/5 text-xs text-red-900 dark:text-red-100 space-y-2 text-center">
        <p>{message}</p>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setUnlocked(false);
            void query.refetch();
          }}
        >
          {t("unlock")}
        </Button>
      </div>
    );
  }

  const data = query.data;
  const here = data.zones.find((z) => z.zone === zone) ?? data.zones[0];

  if (mode === "treatment") {
    const recommended = data.zones.filter((z) => data.best_directions.includes(z.zone));
    return (
      <div className="space-y-3">
        {data.remedy && <p className="text-xs font-semibold text-foreground">{data.remedy}</p>}
        <div className="text-[11px] font-bold uppercase text-muted-foreground">{t("bestZones")}</div>
        {recommended.map((z) => (
          <div key={z.zone} className={`p-3 rounded-2xl border text-xs space-y-1 ${VERDICT_STYLE[z.verdict]}`}>
            <div className="font-bold flex items-center gap-1.5">
              <VerdictIcon verdict={z.verdict} />
              {z.zone} · {z.zone_name}
            </div>
            <p className="leading-relaxed">{z.text}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className={`p-4 rounded-2xl border space-y-2 ${VERDICT_STYLE[here.verdict]}`}>
        <div className="text-xs font-black flex items-center gap-1.5">
          <VerdictIcon verdict={here.verdict} />
          <span>
            {t("effects")} {here.zone} · {here.zone_name} — {t(here.verdict)}
          </span>
        </div>
        <p className="text-sm leading-relaxed">{here.text}</p>
      </div>

      {data.source === "zone_meaning" && (
        <p className="text-[11px] text-muted-foreground flex items-start gap-1.5">
          <Sparkles className="size-3.5 mt-0.5 shrink-0" />
          {t("noRule")}
        </p>
      )}

      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase text-muted-foreground">{t("allZones")}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {data.zones.map((z) => (
            <div
              key={z.zone}
              className={`p-3 rounded-xl border text-[11px] leading-relaxed ${VERDICT_STYLE[z.verdict]} ${
                z.zone === zone ? "ring-2 ring-primary" : ""
              }`}
            >
              <div className="font-bold flex items-center gap-1.5 mb-0.5">
                <VerdictIcon verdict={z.verdict} />
                {z.zone} · {t(z.verdict)}
              </div>
              <p>{z.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
