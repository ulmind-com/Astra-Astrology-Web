"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Coins,
  PhoneCall,
  MessageSquare,
  Video,
  Sparkles,
  Gift,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ShieldCheck,
  Flame,
  ArrowRight,
  Clock,
  Award,
  Zap,
} from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { astrologerApi } from "@/lib/api";
import type { AstrologerPublic } from "@/types";
import { usePick } from "@/lib/pick-language";

interface CashbackConsultationBridgeProps {
  productTitle: string;
  mrp: number;
  salePrice: number;
  cashbackPercent?: number | null;
  freeGiftTitle?: string | null;
  freeGiftValue?: number | null;
  freeGiftBadge?: string | null;
  categorySlug?: string | null;
}

function formatINR(n: number) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export function CashbackConsultationBridge({
  productTitle,
  mrp,
  salePrice,
  cashbackPercent = 100,
  freeGiftTitle,
  freeGiftValue,
  freeGiftBadge,
  categorySlug,
}: CashbackConsultationBridgeProps) {
  const { t } = usePick();

  // If cashback is explicitly disabled (0%) by admin and no free gift, do not show
  const effectiveCashback = cashbackPercent ?? 100;

  // Interactive consultation calculator mode
  const [activeMode, setActiveMode] = React.useState<"call" | "chat" | "video">("call");
  const [showHowItWorks, setShowHowItWorks] = React.useState<boolean>(false);
  const [showDetails, setShowDetails] = React.useState<boolean>(false);

  // Fetch real verified astrologers
  const { data: astrologersData } = useQuery({
    queryKey: ["cashback_preview_astrologers"],
    queryFn: async () => {
      try {
        const res = await astrologerApi.list({ limit: 6 });
        return res;
      } catch (err) {
        console.warn("Failed to fetch astrologers for cashback preview:", err);
        return null;
      }
    },
    enabled: effectiveCashback !== 0,
    staleTime: 5 * 60_000,
  });

  if (effectiveCashback === 0) {
    return null;
  }

  // Cashback coins calculation
  const cashbackCoins = Math.round(salePrice * (effectiveCashback / 100));

  // Free gift info (only enabled if explicitly provided with positive value)
  const hasFreeGift = Boolean(freeGiftTitle && freeGiftValue && freeGiftValue > 0);
  const giftVal = hasFreeGift ? (freeGiftValue ?? 0) : 0;
  const giftTitle = freeGiftTitle || "";

  const apiAstrologers = astrologersData?.items || [];
  const displayAstrologers = apiAstrologers.length >= 2 ? apiAstrologers.slice(0, 2) : null;

  // Average coin rates for calculation
  const callRate = 15;
  const chatRate = 10;
  const videoRate = 25;

  const freeCallMinutes = Math.max(1, Math.round(cashbackCoins / callRate));
  const freeChatMinutes = Math.max(1, Math.round(cashbackCoins / chatRate));
  const freeVideoMinutes = Math.max(1, Math.round(cashbackCoins / videoRate));

  // Tangible Package Breakdown Values
  const remedyOriginalValue = mrp > salePrice ? mrp : salePrice;
  const totalBundleValue = remedyOriginalValue + (hasFreeGift ? giftVal : 0) + cashbackCoins;
  const netBundleSavings = totalBundleValue - salePrice;
  const totalSavingsPercent = Math.round((netBundleSavings / totalBundleValue) * 100);

  return (
    <section className="relative rounded-3xl overflow-hidden border border-emerald-500/30 bg-gradient-to-br from-emerald-950 via-[#0a2318] to-stone-950 text-white shadow-xl transition-all duration-300">
      {/* Sacred Ambient Backdrops */}
      <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-amber-500/15 blur-3xl" />

      {/* Ornate Golden Top Border Line */}
      <div className="h-1 w-full bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400 opacity-90" />

      <div className="p-4 sm:p-6 space-y-5">
        {/* ================================================================= */}
        {/* 1. Header Badge & Value Proposition */}
        {/* ================================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/20 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-300 shadow-xs">
              <Coins className="size-3.5 text-amber-300 animate-pulse" />
              <span>
                {t(`${effectiveCashback}% Wallet Cashback to Astrologer Bridge`, `${effectiveCashback}% ওয়ালেট ক্যাশব্যাক ও ফ্রি জ্যোতিষ পরামর্শ ব্রিজ`, `${effectiveCashback}% वॉलेट कैशबैक और ज्योतिष परामर्श`)}
              </span>
            </div>
            <h3 className="font-cinzel text-lg sm:text-xl font-bold text-amber-100 flex items-center gap-2 flex-wrap">
              <span>{t("Order Remedy, Get 100% Money Back!", "প্রতিকার কিনুন, সম্পূর্ণ টাকা ফেরত পান!", "उपाय ख़रीदें, पूरे पैसे कॉइन में वापस पाएं!")}</span>
              <span className="text-xs font-sans font-bold bg-amber-400 text-stone-950 px-2 py-0.5 rounded-full">
                {t(`${cashbackCoins} Coins Bonus`, `${formatINR(cashbackCoins)} কয়েন বোনাস`, `${cashbackCoins} कॉइन बोनस`)}
              </span>
            </h3>
          </div>

          {/* How it works toggle */}
          <button
            type="button"
            onClick={() => setShowHowItWorks((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs text-emerald-300 hover:text-emerald-100 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-emerald-400/20 transition-colors self-start sm:self-center"
          >
            <HelpCircle className="size-3.5 text-amber-300" />
            <span>{t("How does cashback work?", "ক্যাশব্যাক কীভাবে কাজ করে?", "कैशबैक कैसे काम करता है?")}</span>
            {showHowItWorks ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>
        </div>

        {/* Collapsible "How it Works" Guide */}
        {showHowItWorks && (
          <div className="rounded-2xl bg-black/40 border border-emerald-500/30 p-4 space-y-3 text-xs animate-in fade-in slide-in-from-top-2 duration-200">
            <h4 className="font-bold text-amber-200 flex items-center gap-2">
              <Sparkles className="size-3.5 text-amber-400" />
              {t("Use your cashback in 3 easy steps:", "সহজ ৩টি ধাপে ক্যাশব্যাক ব্যবহার করুন:", "3 आसान चरणों में कैशबैक इस्तेमाल करें:")}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-white/5 p-3 border border-white/10 space-y-1">
                <span className="size-5 rounded-full bg-amber-400 text-stone-950 font-black text-2xs flex items-center justify-center">
                  {t("1", "১", "1")}
                </span>
                <p className="font-bold text-white">{t("1. Order Remedy", "১. প্রতিকার সামগ্রী অর্ডার করুন", "1. उपाय ऑर्डर करें")}</p>
                <p className="text-2xs text-emerald-200/80">
                  {t("Complete your prepaid order securely via UPI or Card.", "অনলাইনে প্রিপেইড পেমেন্ট সম্পূর্ণ করে নিশ্চিত করুন।", "UPI या कार्ड से सुरक्षित भुगतान करके ऑर्डर पूरा करें।")}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3 border border-white/10 space-y-1">
                <span className="size-5 rounded-full bg-amber-400 text-stone-950 font-black text-2xs flex items-center justify-center">
                  {t("2", "২", "2")}
                </span>
                <p className="font-bold text-white">{t("2. Instant Coin Credit", "২. ওয়ালেটে কয়েন ক্রেডিট", "2. वॉलेट में कॉइन जमा")}</p>
                <p className="text-2xs text-emerald-200/80">
                  {t(`${cashbackCoins} coins instantly credited to your consultation wallet.`, `অর্ডার কনফার্ম হলেই ${cashbackCoins} কয়েন আপনার Astra Wallet-এ সরাসরি জমা হবে।`, `${cashbackCoins} कॉइन आपके वॉलेट में जमा होंगे।`)}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3 border border-white/10 space-y-1">
                <span className="size-5 rounded-full bg-amber-400 text-stone-950 font-black text-2xs flex items-center justify-center">
                  {t("3", "৩", "3")}
                </span>
                <p className="font-bold text-white">{t("3. Consult Astrologers", "৩. লাইভ পরামর্শ শুরু করুন", "3. ज्योतिषी से परामर्श लें")}</p>
                <p className="text-2xs text-emerald-200/80">
                  {t("Talk to expert astrologers about wear rituals, dosha remedies, or kundli.", "পছন্দের বৈদিক বিশেষজ্ঞের সাথে কল বা চ্যাটে আপনার রুদ্রাক্ষ ধারণ বিধি বা কুন্ডলী আলোচনা করুন।", "धारण विधि, दोष के उपाय या कुंडली के बारे में विशेषज्ञ ज्योतिषी से बात करें।")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-2xs text-amber-300/90 pt-1 border-t border-white/10">
              <ShieldCheck className="size-4 text-emerald-400 shrink-0" />
              <span>
                {t("100% Guaranteed: No hidden terms, no coin expiry date.", "১০০% গ্যারান্টি: কোনো লুকানো শর্ত নেই এবং এই কয়েনের কোনো মেয়াদ শেষ (Expiry) নেই।", "गारंटी: कोई छिपी शर्त नहीं, कॉइन की कोई समय-सीमा नहीं।")}
              </span>
            </div>
          </div>
        )}

        {/* Quick Value & Astrologer Consultation Summary Bar */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-900/40 border border-emerald-500/30 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Coins className="size-4 text-amber-300 shrink-0 animate-pulse" />
            <span className="text-emerald-100 font-medium truncate text-2xs sm:text-xs">
              {t(`${cashbackCoins} coins bonus (~${freeCallMinutes} mins free live consultation)`, `${cashbackCoins} কয়েন ফেরত (~${freeCallMinutes} মিনিট শীর্ষ জ্যোতিষীদের সাথে ফ্রি পরামর্শ)`, `${cashbackCoins} कॉइन बोनस (~${freeCallMinutes} मिनट मुफ़्त लाइव परामर्श)`)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="text-3xs font-bold text-amber-300 hover:text-white bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded-md border border-amber-300/30 transition-colors shrink-0 ml-2 cursor-pointer"
          >
            {showDetails
              ? t("Collapse ▲", "সংক্ষেপ করুন ▲", "छोटा करें ▲")
              : t("View Astrologers & Details ▼", "ক্যাশব্যাক ও জ্যোতিষী তালিকা ▼", "ज्योतिषी और विवरण देखें ▼")}
          </button>
        </div>

        {showDetails && (
          <>
            {/* ================================================================= */}
            {/* 2. Interactive Real-Value Bundle Calculator */}
            {/* ================================================================= */}
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold text-emerald-200 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="size-3.5 text-amber-400" />
              {t(`What you actually receive for ${formatINR(salePrice)}:`, `এই ${formatINR(salePrice)}-এ আপনি বাস্তবে যা যা পাচ্ছেন:`, `${formatINR(salePrice)} में आपको क्या मिलता है:`)}
            </span>
            <span className="text-2xs text-amber-300 font-semibold bg-amber-950/60 border border-amber-500/30 px-2 py-0.5 rounded-md">
              {t("Tangible Value Calculator", "বাস্তব ভ্যালু ক্যালকুলেটর", "मूल्य का हिसाब")}
            </span>
          </div>

          <div className={`grid grid-cols-1 ${hasFreeGift ? "md:grid-cols-3" : "md:grid-cols-2"} gap-2.5`}>
            {/* Item 1: The Consecrated Remedy */}
            <div className="rounded-2xl bg-white/5 hover:bg-white/10 border border-emerald-500/20 p-3.5 space-y-2 transition-colors">
              <div className="flex items-center justify-between">
                <span className="size-7 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-sm">
                  📿
                </span>
                <span className="text-xs font-mono font-bold text-amber-200">
                  {formatINR(remedyOriginalValue)}
                </span>
              </div>
              <div>
                <p className="font-bold text-xs text-white line-clamp-1">{productTitle}</p>
                <p className="text-2xs text-emerald-200/70 mt-0.5">
                  {t("100% Authentic & Consecrated by Kashi Pandits.", "১০০% খাঁটি, কাশীর পণ্ডিতদের দ্বারা প্রাণ-প্রতিষ্ঠিত।", "100% असली, काशी के पंडितों द्वारा प्राण-प्रतिष्ठित।")}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 text-3xs text-emerald-400 font-medium">
                <CheckCircle2 className="size-3" />
                <span>{t("Lab Certified Specimen", "ল্যাব সার্টিফায়েড প্রতিকার", "लैब प्रमाणित उपाय")}</span>
              </div>
            </div>

            {/* Item 2: Free Gift (Optional if configured) */}
            {hasFreeGift && (
              <div className="rounded-2xl bg-white/5 hover:bg-white/10 border border-amber-500/20 p-3.5 space-y-2 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="size-7 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-sm">
                    🎁
                  </span>
                  <div className="text-right">
                    {giftVal > 0 && (
                      <span className="text-3xs text-stone-400 line-through mr-1.5">
                        {formatINR(giftVal)}
                      </span>
                    )}
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/40">
                      {t("FREE", "ফ্রি", "मुफ़्त")}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="font-bold text-xs text-white line-clamp-1">{giftTitle}</p>
                  <p className="text-2xs text-emerald-200/70 mt-0.5">
                    {t("Maintains & recharges sacred crystallographic energy.", "প্রতিকারের শক্তি আজীবন রিচার্জ ও জাগ্রত রাখার জন্য।", "उपाय की ऊर्जा बनाए रखने के लिए।")}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 text-3xs text-amber-300 font-medium">
                  <Gift className="size-3" />
                  <span>{freeGiftBadge || (t(`Worth ${formatINR(giftVal)}`, `মূল্য ${formatINR(giftVal)} (উপহার)`, `${formatINR(giftVal)} का उपहार`))}</span>
                </div>
              </div>
            )}

            {/* Item 3: Free Consultation Coins */}
            <div className="rounded-2xl bg-white/5 hover:bg-white/10 border border-amber-400/30 p-3.5 space-y-2 transition-colors relative overflow-hidden">
              <div className="pointer-events-none absolute -right-4 -bottom-4 size-16 rounded-full bg-amber-400/10 blur-xl" />
              <div className="flex items-center justify-between">
                <span className="size-7 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-sm">
                  🪙
                </span>
                <div className="text-right">
                  <span className="text-3xs text-stone-400 line-through mr-1.5">
                    {formatINR(cashbackCoins)}
                  </span>
                  <span className="text-xs font-bold text-amber-300 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-500/40">
                    {t("FREE", "ফ্রি", "मुफ़्त")}
                  </span>
                </div>
              </div>
              <div>
                <p className="font-bold text-xs text-white">
                  {cashbackCoins} {t("Coins Cashback", "কয়েন ওয়ালেট ক্যাশব্যাক", "कॉइन कैशबैक")}
                </p>
                <p className="text-2xs text-amber-200/80 mt-0.5">
                  {t(`~${freeCallMinutes} mins of free live consultation with top astrologers!`, `শীর্ষ বৈদিক জ্যোতিষীর সাথে ~${freeCallMinutes} মিনিটের ফ্রি লাইভ কনসালটেশন!`, `शीर्ष ज्योतिषियों से ~${freeCallMinutes} मिनट मुफ़्त लाइव परामर्श!`)}
                </p>
              </div>
              <div className="inline-flex items-center gap-1 text-3xs text-emerald-300 font-medium">
                <Coins className="size-3 text-amber-400" />
                <span>{t("100% Instant Consultation Balance", "১০০% তাৎক্ষণিক ওয়ালেট ব্যালেন্স", "परामर्श के लिए 100% बैलेंस")}</span>
              </div>
            </div>
          </div>

          {/* Consultation Mode Interactive Switcher */}
          <div className="rounded-2xl bg-black/30 border border-emerald-500/20 p-3 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
              <span className="text-stone-300 font-medium">
                {t("How you can use your cashback coins:", "এই কয়েন দিয়ে আপনি কীভাবে কথা বলতে পারবেন?", "कैशबैक कॉइन कैसे इस्तेमाल करें:")}
              </span>
              <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveMode("call")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                    activeMode === "call"
                      ? "bg-amber-400 text-stone-950 shadow-sm"
                      : "text-stone-300 hover:text-white"
                  }`}
                >
                  <PhoneCall className="size-3" />
                  <span>{t("Call", "অডিও কল", "कॉल")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMode("chat")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                    activeMode === "chat"
                      ? "bg-amber-400 text-stone-950 shadow-sm"
                      : "text-stone-300 hover:text-white"
                  }`}
                >
                  <MessageSquare className="size-3" />
                  <span>{t("Chat", "চ্যাট", "चैट")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMode("video")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                    activeMode === "video"
                      ? "bg-amber-400 text-stone-950 shadow-sm"
                      : "text-stone-300 hover:text-white"
                  }`}
                >
                  <Video className="size-3" />
                  <span>{t("Video", "ভিডিও", "वीडियो")}</span>
                </button>
              </div>
            </div>

            {/* Calculated Time Preview */}
            <div className="flex items-center justify-between bg-emerald-950/50 rounded-xl px-3 py-2 border border-emerald-500/20 text-xs">
              <span className="text-emerald-200 flex items-center gap-1.5">
                <Clock className="size-3.5 text-amber-300" />
                <span>
                  {activeMode === "call" && (t("Live Audio Consultation time:", "লাইভ অডিও কলে কথা বলার সময়:", "लाइव कॉल का समय:"))}
                  {activeMode === "chat" && (t("Instant Chat Consultation time:", "ইনস্ট্যান্ট চ্যাট কনসালটেশনের সময়:", "चैट परामर्श का समय:"))}
                  {activeMode === "video" && (t("Face-to-Face Video Consultation time:", "ভিডিও কলে সরাসরি দেখার সময়:", "वीडियो परामर्श का समय:"))}
                </span>
              </span>
              <span className="font-extrabold text-amber-300 font-mono text-sm">
                {activeMode === "call" && `~${freeCallMinutes} ${t("Mins 100% Free", "মিনিট সম্পূর্ণ ফ্রি", "मिनट मुफ़्त")}`}
                {activeMode === "chat" && `~${freeChatMinutes} ${t("Mins 100% Free", "মিনিট সম্পূর্ণ ফ্রি", "मिनट मुफ़्त")}`}
                {activeMode === "video" && `~${freeVideoMinutes} ${t("Mins 100% Free", "মিনিট সম্পূর্ণ ফ্রি", "मिनट मुफ़्त")}`}
              </span>
            </div>
          </div>

          {/* Real Bundle Math Summary Bar */}
          <div className="rounded-2xl bg-gradient-to-r from-emerald-900/60 via-amber-950/40 to-stone-900/80 border border-amber-400/30 p-3 sm:p-4 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2 text-xs sm:text-sm">
              <div className="space-y-0.5">
                <p className="text-stone-300">
                  {t("Total Package Real Value:", "মোট প্যাকেজের বাস্তব মূল্য:", "पूरे पैकेज का मूल्य:")}{" "}
                  <span className="line-through text-stone-400 font-mono">{formatINR(totalBundleValue)}</span>
                </p>
                <p className="font-cinzel text-base sm:text-lg font-extrabold text-white">
                  {t("You Pay Only:", "আপনাকে দিতে হবে মাত্র:", "आपको देना है सिर्फ़:")}{" "}
                  <span className="text-amber-300 font-mono">{formatINR(salePrice)}</span>
                </p>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 px-3 py-1 text-xs font-black text-emerald-300">
                  <Sparkles className="size-3.5 text-amber-300" />
                  {t(`Total Benefit ${formatINR(netBundleSavings)} (${totalSavingsPercent}%)`, `মোট সাশ্রয় ${formatINR(netBundleSavings)} (${totalSavingsPercent}%)`, `कुल लाभ ${formatINR(netBundleSavings)} (${totalSavingsPercent}%)`)}
                </span>
                <p className="text-3xs text-stone-400 mt-1">
                  {t("*Remedy + Gift + 100% Coins Cashback", "*প্রতিকার + উপহার + ১০০% কয়েন ক্যাশব্যাক", "*उपाय + उपहार + 100% कॉइन कैशबैक")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* 3. Top Recommended Astrologers Preview */}
        {/* ================================================================= */}
        <div className="space-y-3 pt-2 border-t border-emerald-500/20">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-amber-200 flex items-center gap-1.5">
                <Award className="size-4 text-amber-400" />
                <span>
                  {t("Astrologers you can consult using your cashback coins:", "অর্ডারের পর এই জ্যোতিষীদের সাথে কয়েন দিয়ে কথা বলতে পারবেন:", "कैशबैक कॉइन से इन ज्योतिषियों से परामर्श ले सकते हैं:")}
                </span>
              </h4>
              <p className="text-2xs text-emerald-200/70">
                {t("Verified experts in Rudraksha rituals, planetary doshas & Vedic Kundli", "রুদ্রাক্ষ ধারণ বিধি, গ্রহদোষ ও জন্মকুণ্ডলী পর্যালোচনার জন্য শীর্ষ ভেরিফায়েড বিশেষজ্ঞ", "रुद्राक्ष विधि, ग्रह दोष और वैदिक कुंडली के सत्यापित विशेषज्ञ")}
              </p>
            </div>

            <Link
              href="/astrologers"
              className="text-2xs font-bold text-amber-300 hover:text-amber-100 flex items-center gap-1 transition-colors"
            >
              <span>{t("View all astrologers", "সকল জ্যোতিষী দেখুন", "सभी ज्योतिषी देखें")}</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>

          {/* Astrologers Cards Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayAstrologers ? (
              // Live API Astrologers
              displayAstrologers.map((astrologer) => {
                const callCost = astrologer.rates?.call_coins_per_minute || 15;
                const astrologerHref = `/astrologers/${astrologer.slug || astrologer.id}`;
                return (
                  <div
                    key={astrologer.id}
                    className="group rounded-2xl bg-white/5 hover:bg-white/10 border border-emerald-500/30 hover:border-amber-400/50 p-3 flex items-center gap-3 transition-all duration-200"
                  >
                    <div className="relative shrink-0">
                      <Avatar
                        src={astrologer.profile_image_url}
                        name={astrologer.display_name}
                        size="md"
                        className="ring-2 ring-amber-400/50 size-12"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 flex size-3">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex size-3 rounded-full bg-emerald-500 border border-stone-900" />
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <h5 className="font-bold text-xs text-white truncate group-hover:text-amber-200 transition-colors">
                          {astrologer.display_name}
                        </h5>
                        <CheckCircle2 className="size-3 text-emerald-400 shrink-0" />
                      </div>
                      <p className="text-3xs text-stone-300 truncate">
                        {astrologer.specialisations?.[0] ||
                          astrologer.tagline ||
                          (t("Vedic & Gemology Expert", "রুদ্রাক্ষ ও বৈদিক বিশেষজ্ঞ", "वैदिक और रत्न विशेषज्ञ"))}
                      </p>
                      <div className="flex items-center gap-2 text-3xs text-stone-400">
                        <span className="text-amber-300 font-bold">
                          ★ {astrologer.rating?.average?.toFixed(1) || "4.9"}
                        </span>
                        <span>•</span>
                        <span>{astrologer.experience_years}+ {t("yrs", "বছর", "साल")}</span>
                        <span>•</span>
                        <span className="text-emerald-300 font-medium">
                          {callCost} {t("c/min", "কয়েন/মি.", "कॉइन/मिनट")}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={astrologerHref}
                      className="shrink-0 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-stone-950 border border-amber-400/40 px-2.5 py-1.5 text-2xs font-bold transition-all text-center"
                    >
                      {t("Consult", "পরামর্শ", "परामर्श")}
                    </Link>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full rounded-2xl bg-white/5 border border-emerald-500/30 p-4 text-center space-y-2">
                <p className="text-xs text-stone-200">
                  {t("Connect directly with our panel of certified Vedic Acharyas & Jyotish experts.", "আমাদের প্যানেলের সকল যাচাইকৃত জ্যোতিষীদের সাথে সরাসরি কথা বলুন বা চ্যাট করুন।", "हमारे सत्यापित ज्योतिषियों से सीधे बात करें।")}
                </p>
                <Link
                  href="/astrologers"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-bold px-4 py-2 text-xs shadow-md transition-all"
                >
                  <span>{t("View All Astrologers", "সকল জ্যোতিষী দেখুন", "सभी ज्योतिषी देखें")}</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            )}
          </div>

            {/* Reassurance Footer */}
            <div className="flex items-center justify-between flex-wrap gap-2 pt-1 text-2xs text-stone-400">
              <span className="flex items-center gap-1.5 text-emerald-300">
                <CheckCircle2 className="size-3.5 text-emerald-400" />
                <span>
                  {t("Coins automatically available immediately on prepaid delivery", "প্রিপেইড ডেলিভারির সাথে সাথেই কয়েন ওয়ালেটে যুক্ত হবে", "प्रीपेड ऑर्डर की डिलीवरी होते ही कॉइन वॉलेट में जुड़ जाते हैं")}
                </span>
              </span>
              <span className="text-stone-400">
                {t("24/7 Vedic Customer Support", "যেকোনো সাহায্য: সাপোর্ট টিমের সাথে কথা বলুন", "सहायता: सपोर्ट टीम से बात करें")}
              </span>
            </div>
          </div>
          </>
        )}
      </div>
    </section>
  );
}
