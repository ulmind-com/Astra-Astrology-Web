"use client";

import { ArrowRight, Coins, Lock, RefreshCw, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";

import { savePreviewDraft, type PreviewUnlockTool } from "@/lib/preview-unlock-draft";
import { useAuth } from "@/providers/auth-provider";

interface PreviewLockGateProps {
  tool: PreviewUnlockTool;
  payload: unknown;
  unlockCoins: number;
  walletBalance: number;
  language?: "en" | "bn" | "hi";
  title: string;
  description: string;
  highlights: string[];
  guestPreviewsRemaining?: number | null;
  unlocking?: boolean;
  onUnlock: () => void;
  extraDraft?: Record<string, unknown>;
}

const COPY = {
  en: {
    badge: "Premium Vedic Dossier Locked",
    signInUnlock: "Login & Unlock Full Result",
    rechargeUnlock: "Recharge Wallet & Unlock",
    unlockNow: "Unlock Full Result",
    unlocking: "Unlocking Full Dossier...",
    freeSuffix: "Free Preview",
    coinsWord: "Coins",
    balanceLbl: "Your Wallet",
    missingLbl: "Need",
    guestLeft: "Free guest previews remaining this hour",
    noDoubleCharge: "One-time unlock per birth chart • Switch languages anytime for free",
  },
  bn: {
    badge: "সম্পূর্ণ জ্যোতিষ ফলাফল লক করা আছে",
    signInUnlock: "লগইন করে ফলাফল আনলক করুন",
    rechargeUnlock: "ওয়ালেট রিচার্জ করে আনলক করুন",
    unlockNow: "সম্পূর্ণ ফলাফল আনলক করুন",
    unlocking: "সম্পূর্ণ রিপোর্ট আনলক হচ্ছে...",
    freeSuffix: "ফ্রি প্রিভিউ",
    coinsWord: "কয়েন",
    balanceLbl: "আপনার ওয়ালেট",
    missingLbl: "ঘাটতি",
    guestLeft: "এই ঘন্টায় বাকি ফ্রি গেস্ট প্রিভিউ",
    noDoubleCharge: "একটি ছকে মাত্র একবারই কয়েন কাটে • ভাষা বদলালে পুনরায় চার্জ লাগে না",
  },
  hi: {
    badge: "सम्पूर्ण ज्योतिष रिपोर्ट लॉक है",
    signInUnlock: "लॉगिन करें और रिपोर्ट अनलॉक करें",
    rechargeUnlock: "वॉलेट रिचार्ज करके अनलॉक करें",
    unlockNow: "सम्पूर्ण रिपोर्ट अनलॉक करें",
    unlocking: "रिपोर्ट अनलॉक हो रही है...",
    freeSuffix: "फ्री प्रिव्यू",
    coinsWord: "कॉइन्स",
    balanceLbl: "आपका वॉलेट",
    missingLbl: "आवश्यक",
    guestLeft: "इस घंटे शेष फ्री गेस्ट प्रिव्यू",
    noDoubleCharge: "प्रति कुंडली केवल एक बार अनलॉक शुल्क • भाषा बदलने पर कोई अतिरिक्त शुल्क नहीं",
  },
} as const;

export function PreviewLockGate({
  tool,
  payload,
  unlockCoins,
  walletBalance,
  language = "en",
  title,
  description,
  highlights,
  guestPreviewsRemaining,
  unlocking = false,
  onUnlock,
  extraDraft,
}: PreviewLockGateProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const t = COPY[language] ?? COPY.en;
  const missingCoins = Math.max(0, unlockCoins - walletBalance);

  const handleAction = () => {
    if (!isSignedIn) {
      savePreviewDraft(tool, payload, "unlock", extraDraft);
      const nextUrl = `${pathname}?auto_unlock=1`;
      router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
      return;
    }
    if (unlockCoins > 0 && walletBalance < unlockCoins) {
      savePreviewDraft(tool, payload, "unlock", extraDraft);
      const nextUrl = `${pathname}?auto_unlock=1`;
      router.push(`/account/wallet?next=${encodeURIComponent(nextUrl)}`);
      return;
    }
    onUnlock();
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-amber-300/90 bg-white shadow-lg">
      {/* Blurred preview skeleton underneath so users clearly see rich modules are locked */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none blur-[6px] opacity-60 p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-32 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-50 border border-amber-200 p-4 space-y-2">
            <div className="h-4 w-28 rounded bg-amber-300/70" />
            <div className="h-3 w-full rounded bg-stone-300/80" />
            <div className="h-3 w-4/5 rounded bg-stone-300/80" />
            <div className="h-3 w-3/4 rounded bg-stone-300/80" />
          </div>
          <div className="h-32 rounded-2xl bg-gradient-to-br from-rose-50 to-amber-50 border border-rose-200 p-4 space-y-2">
            <div className="h-4 w-36 rounded bg-rose-300/70" />
            <div className="h-3 w-full rounded bg-stone-300/80" />
            <div className="h-3 w-5/6 rounded bg-stone-300/80" />
            <div className="h-3 w-2/3 rounded bg-stone-300/80" />
          </div>
          <div className="h-32 rounded-2xl bg-gradient-to-br from-emerald-50 to-amber-50 border border-emerald-200 p-4 space-y-2">
            <div className="h-4 w-32 rounded bg-emerald-300/70" />
            <div className="h-3 w-full rounded bg-stone-300/80" />
            <div className="h-3 w-4/5 rounded bg-stone-300/80" />
            <div className="h-3 w-3/4 rounded bg-stone-300/80" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-36 rounded-2xl bg-stone-100 border border-stone-200 p-4 space-y-2.5">
            <div className="h-4 w-44 rounded bg-stone-400/70" />
            <div className="h-3 w-full rounded bg-stone-300/80" />
            <div className="h-3 w-11/12 rounded bg-stone-300/80" />
            <div className="h-3 w-4/5 rounded bg-stone-300/80" />
            <div className="h-3 w-3/4 rounded bg-stone-300/80" />
          </div>
          <div className="h-36 rounded-2xl bg-stone-100 border border-stone-200 p-4 space-y-2.5">
            <div className="h-4 w-40 rounded bg-stone-400/70" />
            <div className="h-3 w-full rounded bg-stone-300/80" />
            <div className="h-3 w-10/12 rounded bg-stone-300/80" />
            <div className="h-3 w-4/5 rounded bg-stone-300/80" />
            <div className="h-3 w-2/3 rounded bg-stone-300/80" />
          </div>
        </div>
      </div>

      {/* Frosted Royal Unlock Card */}
      <div className="relative z-10 -mt-56 sm:-mt-60 mx-auto max-w-2xl px-4 pb-8 pt-4">
        <div className="rounded-3xl border-2 border-amber-400/90 bg-white/95 backdrop-blur-md p-6 sm:p-8 shadow-2xl text-center space-y-4">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md">
            <Lock className="size-7" />
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-extrabold text-amber-900">
            <Sparkles className="size-3.5 text-amber-600" />
            <span>{t.badge}</span>
            {unlockCoins > 0 && (
              <span className="rounded-full bg-amber-500 text-white px-2 py-0.5 text-[11px] font-black">
                {unlockCoins} {t.coinsWord}
              </span>
            )}
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-black text-stone-900">{title}</h3>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-xl mx-auto">
            {description}
          </p>

          {highlights.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {highlights.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-[11px] font-bold text-amber-950"
                >
                  <ShieldCheck className="size-3 text-amber-600 shrink-0" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          )}

          {isSignedIn && unlockCoins > 0 && (
            <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2 text-xs text-stone-700">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Wallet className="size-3.5 text-amber-700" />
                {t.balanceLbl}: <strong className="text-stone-950">{walletBalance} {t.coinsWord}</strong>
              </span>
              {missingCoins > 0 && (
                <span className="font-extrabold text-rose-700">
                  ({t.missingLbl}: +{missingCoins} {t.coinsWord})
                </span>
              )}
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              disabled={unlocking}
              onClick={handleAction}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:from-amber-600 hover:to-orange-600 px-8 py-3.5 text-sm font-black text-white shadow-lg press transition-all cursor-pointer disabled:opacity-60"
            >
              {unlocking ? (
                <>
                  <RefreshCw className="size-4 animate-spin" />
                  <span>{t.unlocking}</span>
                </>
              ) : !isSignedIn ? (
                <>
                  <Lock className="size-4" />
                  <span>
                    {t.signInUnlock} ({unlockCoins} 🪙)
                  </span>
                  <ArrowRight className="size-4" />
                </>
              ) : walletBalance < unlockCoins ? (
                <>
                  <Coins className="size-4" />
                  <span>
                    {t.rechargeUnlock} (+{missingCoins} 🪙)
                  </span>
                  <ArrowRight className="size-4" />
                </>
              ) : (
                <>
                  <Sparkles className="size-4" />
                  <span>
                    {t.unlockNow} ({unlockCoins} 🪙)
                  </span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </div>

          <div className="space-y-1 text-[11px] text-stone-500 pt-1">
            <p>{t.noDoubleCharge}</p>
            {!isSignedIn && typeof guestPreviewsRemaining === "number" && (
              <p className="font-semibold text-amber-800">
                {t.guestLeft}: {guestPreviewsRemaining}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
