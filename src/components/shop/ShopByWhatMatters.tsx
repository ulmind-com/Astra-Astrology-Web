"use client";

import * as React from "react";
import Link from "next/link";
import {
  Sparkles,
  Coins,
  Heart,
  Shield,
  Briefcase,
  Activity,
  Compass,
  Moon,
  Flame,
  ChevronRight,
} from "lucide-react";
import { usePick } from "@/lib/pick-language";
import { ZodiacSign } from "@/components/astro/zodiac-sign";

interface Props {
  activeTab?: string;
  onSelectFilter?: (type: string, value: string) => void;
}

export function ShopByWhatMatters({ onSelectFilter }: Props) {
  const { t } = usePick();
  const [tab, setTab] = React.useState<"purpose" | "rashi" | "planet" | "crystal">("purpose");

  const purposes = [
    {
      id: "wealth",
      title_bn: "ধন ও অর্থলাভ",
      title_en: "Wealth & Prosperity",
      title_hi: "धन और समृद्धि",
      desc_bn: "পায়রাইট, ধন যোগ পিরামিড, সিট্রিন ও শ্রীকুবের যন্ত্র",
      desc_en: "Pyrite, Dhan Yog Pyramid, Citrine & Kuber Yantra",
      desc_hi: "पाइराइट, धन योग पिरामिड, सिट्रीन और कुबेर यंत्र",
      color: "border-amber-400 bg-amber-50/50 hover:bg-amber-100/60",
      icon: Coins,
      tag: "wealth",
    },
    {
      id: "love",
      title_bn: "প্রেম ও দাম্পত্য",
      title_en: "Love & Relationships",
      title_hi: "प्रेम और रिश्ते",
      desc_bn: "রোজ কোয়ার্টজ, ২-মুখী রুদ্রাক্ষ ও শুক্র কবচ",
      desc_en: "Rose Quartz, 2-Mukhi Rudraksha & Venus Sets",
      desc_hi: "रोज़ क्वार्ट्ज़, 2-मुखी रुद्राक्ष और शुक्र सेट",
      color: "border-rose-300 bg-rose-50/50 hover:bg-rose-100/60",
      icon: Heart,
      tag: "love",
    },
    {
      id: "protection",
      title_bn: "সুরক্ষা ও নজরদোষ",
      title_en: "Protection & Evil Eye",
      title_hi: "सुरक्षा और नज़र दोष",
      desc_bn: "করুঙ্গালি মালা, ব্ল্যাক ট্যুরমালাইন ও কীর্তিমুখ কবচ",
      desc_en: "Karungali Mala, Black Tourmaline & Evil Eye Bands",
      desc_hi: "करुंगली माला, ब्लैक टूरमलाइन और नज़र रक्षा बैंड",
      color: "border-stone-400 bg-stone-50/70 hover:bg-stone-100",
      icon: Shield,
      tag: "protection",
    },
    {
      id: "career",
      title_bn: "চাকরি ও পদোন্নতি",
      title_en: "Career & Business Growth",
      title_hi: "करियर और व्यापार",
      desc_bn: "তাম্র সূর্য যন্ত্র, ১০ ও ১২-মুখী রুদ্রাক্ষ ও টাইগার আই",
      desc_en: "Surya Yantra, 10 & 12 Mukhi Rudraksha & Tiger Eye",
      desc_hi: "सूर्य यंत्र, 10 और 12-मुखी रुद्राक्ष और टाइगर आई",
      color: "border-orange-300 bg-orange-50/50 hover:bg-orange-100/60",
      icon: Briefcase,
      tag: "career",
    },
    {
      id: "peace",
      title_bn: "মানসিক শান্তি ও নিদ্রা",
      title_en: "Calm & Stress Relief",
      title_hi: "शांति और तनाव मुक्ति",
      desc_bn: "অ্যামেথিস্ট ক্রিস্টাল ডোম ও ৫-মুখী রুদ্রাক্ষ মালা",
      desc_en: "Amethyst Crystal Dome & 5-Mukhi Rudraksha Mala",
      desc_hi: "अमेथिस्ट क्रिस्टल डोम और 5-मुखी रुद्राक्ष माला",
      color: "border-indigo-300 bg-indigo-50/50 hover:bg-indigo-100/60",
      icon: Moon,
      tag: "peace",
    },
    {
      id: "dosha",
      title_bn: "কুণ্ডলী গ্রহদোষ নিবারণ",
      title_en: "Kundli Planetary Doshas",
      title_hi: "कुंडली के ग्रह दोष",
      desc_bn: "শনির সাড়েসাতি, মাঙ্গলিক ও রাহু-কেতু মহাপ্রতিকার",
      desc_en: "Saturn Sade Sati, Manglik & Rahu-Ketu Cures",
      desc_hi: "शनि साढ़े साती, मांगलिक और राहु-केतु के उपाय",
      color: "border-purple-300 bg-purple-50/50 hover:bg-purple-100/60",
      icon: Flame,
      tag: "dosha",
    },
  ];

  const rashis = [
    { id: "aries", name: t("Aries", "মেষ", "मेष"), stone: t("Red Coral & Carnelian", "লাল প্রবাল ও কার্নেলিয়ান", "मूंगा और कार्नेलियन") },
    { id: "taurus", name: t("Taurus", "বৃষ", "वृषभ"), stone: t("Rose Quartz & Diamond", "রোজ কোয়ার্টজ ও হীরা", "रोज़ क्वार्ट्ज़ और हीरा") },
    { id: "gemini", name: t("Gemini", "মিথুন", "मिथुन"), stone: t("Emerald & Agate", "পান্না ও অ্যাগেট", "पन्ना और अगेट") },
    { id: "cancer", name: t("Cancer", "কর্কট", "कर्क"), stone: t("Moonstone & Pearl", "মুনস্টোন ও মুক্তা", "मूनस्टोन और मोती") },
    { id: "leo", name: t("Leo", "সিংহ", "सिंह"), stone: t("Sunstone & Pyrite", "সানস্টোন ও পায়রাইট", "सनस्टोन और पाइराइट") },
    { id: "virgo", name: t("Virgo", "কন্যা", "कन्या"), stone: t("Green Jade & Peridot", "সবুজ জেড ও পেরিডট", "हरा जेड और पेरिडॉट") },
    { id: "libra", name: t("Libra", "তুলা", "तुला"), stone: t("Opal & Rose Quartz", "ওপাল ও রোজ কোয়ার্টজ", "ओपल और रोज़ क्वार्ट्ज़") },
    { id: "scorpio", name: t("Scorpio", "বৃশ্চিক", "वृश्चिक"), stone: t("Black Obsidian & Coral", "ব্ল্যাক অবসিডিয়ান ও প্রবাল", "ब्लैक ऑब्सीडियन और मूंगा") },
    { id: "sagittarius", name: t("Sagittarius", "ধনু", "धनु"), stone: t("Yellow Topaz & Citrine", "হলুদ টোপাজ ও সিট্রিন", "पीला टोपाज़ और सिट्रीन") },
    { id: "capricorn", name: t("Capricorn", "মকর", "मकर"), stone: t("Blue Sapphire & 7-Mukhi", "নীলম ও ৭-মুখী", "नीलम और 7-मुखी") },
    { id: "aquarius", name: t("Aquarius", "কুম্ভ", "कुंभ"), stone: t("Amethyst & Karungali", "অ্যামেথিস্ট ও করুঙ্গালি", "अमेथिस्ट और करुंगली") },
    { id: "pisces", name: t("Pisces", "মীন", "मीन"), stone: t("Aquamarine & 5-Mukhi", "অ্যাকোয়ামেরিন ও ৫-মুখী", "एक्वामरीन और 5-मुखी") },
  ];

  const planets = [
    { id: "sun", name: t("☉ Sun", "☉ রবি", "☉ सूर्य"), remedy: t("12-Mukhi Rudraksha, Ruby, Copper Surya Yantra", "১২-মুখী রুদ্রাক্ষ, চুনি, তামার সূর্য যন্ত্র", "12-मुखी रुद्राक्ष, माणिक, तांबे का सूर्य यंत्र") },
    { id: "moon", name: t("☽ Moon", "☽ চন্দ্র", "☽ चंद्र"), remedy: t("2-Mukhi Rudraksha, Pearl, Moonstone Bracelet", "২-মুখী রুদ্রাক্ষ, মুক্তা, মুনস্টোন ব্রেসলেট", "2-मुखी रुद्राक्ष, मोती, मूनस्टोन ब्रेसलेट") },
    { id: "mars", name: t("♂ Mars", "♂ মঙ্গল", "♂ मंगल"), remedy: t("3-Mukhi Rudraksha, Red Coral, Mangal Kavach", "৩-মুখী রুদ্রাক্ষ, লাল প্রবাল, মঙ্গল কবচ", "3-मुखी रुद्राक्ष, मूंगा, मंगल कवच") },
    { id: "mercury", name: t("☿ Mercury", "☿ বুধ", "☿ बुध"), remedy: t("4-Mukhi Rudraksha, Emerald, Green Aventurine", "৪-মুখী রুদ্রাক্ষ, পান্না, সবুজ অ্যাভেঞ্চুরিন", "4-मुखी रुद्राक्ष, पन्ना, हरा एवेंचुरिन") },
    { id: "jupiter", name: t("♃ Jupiter", "♃ বৃহস্পতি", "♃ गुरु"), remedy: t("5-Mukhi Rudraksha, Yellow Sapphire, Citrine", "৫-মুখী রুদ্রাক্ষ, পোখরাজ, সিট্রিন", "5-मुखी रुद्राक्ष, पुखराज, सिट्रीन") },
    { id: "venus", name: t("♀ Venus", "♀ শুক্র", "♀ शुक्र"), remedy: t("6-Mukhi Rudraksha, Diamond, Shukra Yantra", "৬-মুখী রুদ্রাক্ষ, হীরা, শুক্র যন্ত্র", "6-मुखी रुद्राक्ष, हीरा, शुक्र यंत्र") },
    { id: "saturn", name: t("♄ Saturn", "♄ শনি", "♄ शनि"), remedy: t("7-Mukhi Rudraksha, Blue Sapphire, Iron Ring", "৭-মুখী রুদ্রাক্ষ, নীলম, লোহার আংটি", "7-मुखी रुद्राक्ष, नीलम, लोहे की अंगूठी") },
    { id: "rahu", name: t("☊ Rahu", "☊ রাহু", "☊ राहु"), remedy: t("8-Mukhi Rudraksha, Gomed, Solid Silver Cube", "৮-মুখী রুদ্রাক্ষ, গোমেদ, রূপার ঘনক", "8-मुखी रुद्राक्ष, गोमेद, चांदी का घन") },
    { id: "ketu", name: t("☋ Ketu", "☋ কেতু", "☋ केतु"), remedy: t("9-Mukhi Rudraksha, Cat's Eye, Ashwagandha Root", "৯-মুখী রুদ্রাক্ষ, ক্যাটস আই, অশ্বগন্ধার মূল", "9-मुखी रुद्राक्ष, लहसुनिया, अश्वगंधा की जड़") },
  ];

  const crystals = [
    { id: "pyrite", name: t("Pyrite", "পায়রাইট", "पाइराइट"), benefit: t("Traditionally kept for wealth and good fortune", "আকর্ষণ করে অফুরন্ত ধন, অর্থ ও সৌভাগ্য", "धन और सौभाग्य के लिए रखा जाता है") },
    { id: "citrine", name: t("Citrine", "সিট্রিন", "सिट्रीन"), benefit: t("For business growth and cash flow", "বাণিজ্য উন্নতি, ব্যবসায় সমৃদ্ধি ও ক্যাশ ফ্লো", "व्यापार में उन्नति और कैश फ़्लो के लिए") },
    { id: "rose_quartz", name: t("Rose Quartz", "রোজ কোয়ার্টজ", "रोज़ क्वार्ट्ज़"), benefit: t("For lasting love and harmony in marriage", "প্রেমের স্থায়িত্ব, দাম্পত্য কলহ শান্তি ও আকর্ষণ", "प्रेम और दांपत्य में सामंजस्य के लिए") },
    { id: "amethyst", name: t("Amethyst", "অ্যামেথিস্ট", "अमेथिस्ट"), benefit: t("For calm, restful sleep and intuition", "দুশ্চিন্তা ও অনিদ্রা দূরীকরণ, তৃতীয় নেত্র জাগ্রত", "शांति, अच्छी नींद और अंतर्ज्ञान के लिए") },
    { id: "tiger_eye", name: t("Tiger Eye", "টাইগার আই", "टाइगर आई"), benefit: t("For confidence, courage and evil-eye protection", "আত্মবিশ্বাস, সাহসিকতা ও দৃষ্টিদোষ নিবারণ", "आत्मविश्वास, साहस और नज़र से बचाव के लिए") },
    { id: "selenite", name: t("Selenite", "সেলিনাইট", "सेलेनाइट"), benefit: t("Charges other crystals and freshens the home's energy", "অন্যান্য সমস্ত ক্রিস্টাল চার্জিং ও ঘরের ইতিবাচক শক্তি", "दूसरे क्रिस्टल चार्ज करने और घर की सकारात्मक ऊर्जा के लिए") },
  ];

  return (
    <div className="w-full rounded-3xl border-2 border-stone-200/90 bg-white p-5 sm:p-8 shadow-xs space-y-6">
      {/* Title & Description */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase tracking-wider">
          <Sparkles className="size-3.5 text-amber-600" />
          <span>{t("Shop by What Matters", "প্রয়োজন অনুযায়ী বাছুন", "अपनी ज़रूरत के अनुसार चुनें")}</span>
        </div>
        <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-stone-900">
          {t("Tell us what you want to attract. We'll show what works.", "আপনার জীবনের মূল সমস্যা ও অভীষ্ট লক্ষ্য বেছে নিন", "बताइए आपको क्या चाहिए, हम सही उपाय दिखाएंगे।")}
        </h2>
        <p className="text-xs sm:text-sm text-stone-500">
          {t("Every sacred remedy is laboratory tested and individually consecrated on the banks of Varanasi.", "শাস্ত্রীয় মতে প্রতিটি গ্রহ ও ইচ্ছার জন্য রয়েছে সুনির্দিষ্ট পবিত্র রত্ন, রুদ্রাক্ষ ও ক্রিস্টাল প্রতিকার।", "हर उपाय की लैब में जांच होती है और वाराणसी के घाट पर अलग से प्राण-प्रतिष्ठा की जाती है।")}
        </p>
      </div>

      {/* 4 Tabs */}
      <div className="flex border-b border-stone-200 overflow-x-auto scrollbar-none gap-2">
        <button
          type="button"
          onClick={() => setTab("purpose")}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer border-b-2 ${
            tab === "purpose"
              ? "border-amber-600 text-amber-700"
              : "border-transparent text-stone-500 hover:text-stone-800"
          }`}
        >
          {t("🎯 By Purpose", "🎯 উদ্দেশ্য অনুযায়ী", "🎯 उद्देश्य के अनुसार")}
        </button>
        <button
          type="button"
          onClick={() => setTab("rashi")}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer border-b-2 ${
            tab === "rashi"
              ? "border-amber-600 text-amber-700"
              : "border-transparent text-stone-500 hover:text-stone-800"
          }`}
        >
          {t("By Zodiac", "রাশি অনুযায়ী", "राशि के अनुसार")}
        </button>
        <button
          type="button"
          onClick={() => setTab("planet")}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer border-b-2 ${
            tab === "planet"
              ? "border-amber-600 text-amber-700"
              : "border-transparent text-stone-500 hover:text-stone-800"
          }`}
        >
          {t("🪐 By Planet", "🪐 গ্রহ অনুযায়ী", "🪐 ग्रह के अनुसार")}
        </button>
        <button
          type="button"
          onClick={() => setTab("crystal")}
          className={`pb-3 px-4 font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer border-b-2 ${
            tab === "crystal"
              ? "border-amber-600 text-amber-700"
              : "border-transparent text-stone-500 hover:text-stone-800"
          }`}
        >
          {t("💎 By Crystal", "💎 ক্রিস্টাল অনুযায়ী", "💎 क्रिस्टल के अनुसार")}
        </button>
      </div>

      {/* Tab 1: By Purpose */}
      {tab === "purpose" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {purposes.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectFilter?.("purpose", p.tag)}
                className={`text-left rounded-2xl border-2 p-4 transition-all cursor-pointer group flex flex-col justify-between ${p.color}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="size-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-amber-800 group-hover:scale-110 transition-transform">
                      <Icon className="size-5" />
                    </div>
                    <ChevronRight className="size-4 text-stone-400 group-hover:translate-x-1 group-hover:text-amber-700 transition-all" />
                  </div>
                  <h4 className="font-bold text-sm text-stone-900 group-hover:text-amber-800 transition-colors">
                    {t(p.title_en, p.title_bn, p.title_hi)}
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed font-medium">
                    {t(p.desc_en, p.desc_bn, p.desc_hi)}
                  </p>
                </div>

                <div className="pt-3 mt-2 border-t border-stone-200/50 flex items-center justify-between text-2xs font-bold text-amber-900">
                  <span>{t("Explore Collection", "সংগ্রহ দেখুন", "संग्रह देखें")}</span>
                  <span className="text-3xs bg-white px-2 py-0.5 rounded-full border border-stone-200">
                    {t("100% Cashback", "১০০% ক্যাশব্যাক", "100% कैशबैक")}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Tab 2: By Rashi */}
      {tab === "rashi" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {rashis.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectFilter?.("rashi", r.id)}
              className="text-left rounded-2xl border border-stone-200 bg-stone-50 hover:bg-amber-50/60 hover:border-amber-400 p-3.5 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 mb-1">
                <ZodiacSign sign={r.id} className="size-10" />
                <span className="font-bold text-xs text-stone-900 group-hover:text-amber-800">
                  {r.name}
                </span>
              </div>
              <p className="text-2xs text-stone-500 truncate">{r.stone}</p>
              <div className="mt-2 text-3xs text-amber-700 font-bold">
                {t("100% consecrated", "১০০% প্রাণ-প্রতিষ্ঠিত", "100% प्राण-प्रतिष्ठित")}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Tab 3: By Planet */}
      {tab === "planet" && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {planets.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => onSelectFilter?.("planet", pl.id)}
              className="text-left rounded-2xl border border-stone-200 bg-stone-50 hover:bg-amber-50/60 hover:border-amber-400 p-3.5 transition-all cursor-pointer group"
            >
              <h4 className="font-bold text-xs text-stone-900 group-hover:text-amber-800 mb-1">
                {pl.name}
              </h4>
              <p className="text-xs text-stone-600 line-clamp-1">{pl.remedy}</p>
            </button>
          ))}
        </div>
      )}

      {/* Tab 4: By Crystal */}
      {tab === "crystal" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {crystals.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectFilter?.("crystal", c.id)}
              className="text-left rounded-2xl border border-stone-200 bg-stone-50 hover:bg-amber-50/60 hover:border-amber-400 p-3.5 transition-all cursor-pointer group"
            >
              <h4 className="font-bold text-xs text-stone-900 group-hover:text-amber-800 mb-1">
                {c.name}
              </h4>
              <p className="text-xs text-stone-600">{c.benefit}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
