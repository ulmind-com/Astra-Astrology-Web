"use client";

import * as React from "react";
import Link from "next/link";
import { Coins, PhoneCall, Sparkles, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import { usePick } from "@/lib/pick-language";
import { MovingBorderContainer } from "@/components/ui/moving-border";

export function CashbackPromoBanner() {
  const { t } = usePick();

  return (
    <MovingBorderContainer
      borderRadius="1.75rem"
      duration={4000}
      borderClassName="bg-[radial-gradient(#fcd404_40%,#10b981_60%,transparent_80%)] size-28"
      containerClassName="w-full"
      className="p-0"
    >
      <div className="relative w-full overflow-hidden rounded-3xl border border-emerald-500/40 bg-gradient-to-br from-[#0c241b] via-[#123326] to-[#081812] p-6 sm:p-10 text-white shadow-2xl">
      <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute top-4 right-8 text-8xl font-serif text-emerald-500/10 select-none">
        ₹
      </div>

      <div className="relative z-10 max-w-3xl space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-1 text-xs font-bold text-emerald-200">
          <Coins className="size-4 text-amber-300 animate-bounce" />
          <span>{t("FESTIVE CASHBACK OFFER • 100% In Wallet", "অদ্বিতীয় অফার • ১০০% ওয়ালেট ক্যাশব্যাক", "त्योहार कैशबैक ऑफ़र • 100% वॉलेट में")}</span>
        </div>

        <h2 className="font-cinzel text-2xl sm:text-4xl font-extrabold text-emerald-100 tracking-tight leading-tight">
          {t("Get 100% Cashback in Your Astra Wallet on All Prepaid Orders!", "প্রতিটি প্রিপেইড অর্ডারে ১০০% টাকা আপনার ওয়ালেটে ফেরত পান!", "हर प्रीपेड ऑर्डर पर अपने वॉलेट में 100% कैशबैक पाएं!")}
        </h2>

        <p className="text-xs sm:text-sm text-emerald-200/80 leading-relaxed font-medium">
          {t("Every rupee you spend on sacred remedies is 100% credited back to your Astra Wallet as coins. Use them freely to talk or chat with top certified Vedic astrologers!", "আপনি যে মূল্যের রুদ্রাক্ষ বা রত্ন কিনবেন, সেই সমমূল্যের কয়েন সরাসরি আপনার Astra Consultation Wallet-এ জমা হবে। যা দিয়ে আপনি ভারতের শীর্ষ জ্যোতিষীদের সাথে লাইভ কল বা চ্যাট করতে পারবেন!", "उपायों पर आपका खर्च किया हर रुपया कॉइन बनकर आपके वॉलेट में वापस आता है। इनसे शीर्ष वैदिक ज्योतिषियों से कॉल या चैट करें!")}
        </p>

        {/* 3 Step Process */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3.5 border border-white/10 space-y-1">
            <span className="size-6 rounded-full bg-amber-400 text-stone-950 font-black text-xs flex items-center justify-center">
              1
            </span>
            <h4 className="font-bold text-xs text-white">
              {t("Shop Sacred Remedy", "পণ্য পছন্দ করুন", "उपाय चुनें")}
            </h4>
            <p className="text-2xs text-emerald-200/70">
              {t("Select authentic energized crystals & gemstones.", "রুদ্রাক্ষ, পায়রাইট বা ব্রেসলেট কার্টে যোগ করুন।", "असली सिद्ध क्रिस्टल और रत्न चुनें।")}
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3.5 border border-white/10 space-y-1">
            <span className="size-6 rounded-full bg-amber-400 text-stone-950 font-black text-xs flex items-center justify-center">
              2
            </span>
            <h4 className="font-bold text-xs text-white">
              {t("Pay Online at Checkout", "অনলাইনে পে করুন", "ऑनलाइन भुगतान करें")}
            </h4>
            <p className="text-2xs text-emerald-200/70">
              {t("Pay securely via UPI, Cards, or Net Banking.", "UPI, GPay বা কার্ডের মাধ্যমে সম্পূর্ণ নিরাপদ পেমেন্ট।", "UPI, कार्ड या नेट बैंकिंग से सुरक्षित भुगतान।")}
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-3.5 border border-white/10 space-y-1">
            <span className="size-6 rounded-full bg-amber-400 text-stone-950 font-black text-xs flex items-center justify-center">
              3
            </span>
            <h4 className="font-bold text-xs text-white">
              {t("Instant 100% Cashback", "১০০% ক্যাশব্যাক পান", "तुरंत 100% कैशबैक")}
            </h4>
            <p className="text-2xs text-emerald-200/70">
              {t("Consult top astrologers using credited wallet balance.", "ওয়ালেটের কয়েন দিয়ে সরাসরি অ্যাস্ট্রোলজারের সাথে কথা বলুন।", "वॉलेट के कॉइन से ज्योतिषियों से परामर्श लें।")}
            </p>
          </div>
        </div>

        <div className="pt-2 flex items-center gap-4 flex-wrap">
          <Link
            href="/astrologers"
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs flex items-center gap-2 transition-transform hover:scale-102"
          >
            <PhoneCall className="size-3.5" />
            <span>{t("Meet Our Astrologers", "আমাদের জ্যোতিষীদের দেখুন", "हमारे ज्योतिषी देखें")}</span>
          </Link>
          <span className="text-xs text-emerald-300 font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="size-4 text-emerald-400" />
            <span>{t("Automatic & Instant Credit", "স্বয়ংক্রিয় ও তাৎক্ষণিক ক্রেডিট", "अपने आप और तुरंत जमा")}</span>
          </span>
        </div>
      </div>
    </div>
  </MovingBorderContainer>
);
}
