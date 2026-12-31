"use client";

import * as React from "react";

import { usePick } from "@/lib/pick-language";

export function ShopTrustMarquee() {
  const { t } = usePick();
  const items = [
    t("7-Day Easy Returns", "৭ দিনে সহজ ফেরত", "7 दिन में आसान वापसी"),
    t("Energised by Top Astrologers", "শীর্ষ জ্যোতিষীদের দ্বারা সিদ্ধ", "शीर्ष ज्योतिषियों द्वारा सिद्ध"),
    t("100% Natural & Authentic", "১০০% প্রাকৃতিক ও খাঁটি", "100% प्राकृतिक और असली"),
    t("Certified by Govt. Labs", "সরকারি ল্যাবে প্রমাণিত", "सरकारी लैब से प्रमाणित"),
    t("100% Cashback On All Prepaid Orders", "সব প্রিপেইড অর্ডারে ১০০% ক্যাশব্যাক", "सभी प्रीपेड ऑर्डर पर 100% कैशबैक"),
    t("Free Vedic Energization & Pran-Pratishtha", "বিনামূল্যে বৈদিক প্রাণ-প্রতিষ্ঠা", "मुफ़्त वैदिक प्राण-प्रतिष्ठा"),
  ];

  return (
    <div className="w-full bg-[#111111] text-white py-2.5 sm:py-3 overflow-hidden select-none border-b border-stone-800/80 shadow-inner">
      <div className="flex w-max animate-marquee space-x-8 sm:space-x-12 items-center whitespace-nowrap text-xs sm:text-[14.5px] font-medium tracking-wide">
        {[...items, ...items, ...items, ...items].map((item, idx) => (
          <div key={idx} className="flex items-center gap-2.5">
            <span className="text-amber-400 font-bold text-xs sm:text-sm">✦</span>
            <span className="text-stone-100 drop-shadow-xs">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
