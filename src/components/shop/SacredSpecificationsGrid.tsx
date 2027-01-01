"use client";

import * as React from "react";
import {
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Flame,
  CheckCircle2,
  Activity,
  ShieldCheck,
  Zap,
  Info,
  ChevronRight,
  X,
  Compass,
} from "lucide-react";

import { usePick } from "@/lib/pick-language";
import { PlanetText } from "@/components/astro/planet-text";
import { ZodiacSign } from "@/components/astro/zodiac-sign";

interface SacredSpecificationsGridProps {
  rulingPlanet?: string | null;
  deity?: string | null;
  crystalType?: string | null;
  beejMantra?: string | null;
  recommendedRashis?: string[];
  productTitle: string;
  categorySlug?: string | null;
}

// ---------------------------------------------------------------------------
// Planetary Harmony Canon Database
// ---------------------------------------------------------------------------
interface PlanetHarmonyData {
  canonicalName: string;
  nameBn: string;
  nameEn: string;
  nameHi: string;
  symbol: string;
  devataBn: string;
  devataEn: string;
  devataHi: string;
  colorTailwind: string;
  naturalVibration: number; // e.g. 42%
  remedyVibration: number; // e.g. 96%
  harmonicFreq: string;
  chakraBn: string;
  chakraEn: string;
  chakraHi: string;
  scripturalQuoteBn: string;
  scripturalQuoteEn: string;
  scripturalQuoteHi: string;
}

const PLANET_HARMONY_MAP: Record<string, PlanetHarmonyData> = {
  jupiter: {
    canonicalName: "Jupiter (Guru)",
    nameBn: "বৃহস্পতি (দেবগুরু)",
    nameEn: "Jupiter (Guru)",
    nameHi: "बृहस्पति (देवगुरु)",
    symbol: "♃",
    devataBn: "ভগবান শিব ও দেবগুরু বৃহস্পতি",
    devataEn: "Lord Shiva & Devaguru Brihaspati",
    devataHi: "भगवान शिव और देवगुरु बृहस्पति",
    colorTailwind: "from-amber-400 to-yellow-500",
    naturalVibration: 42,
    remedyVibration: 96,
    harmonicFreq: "528 Hz (Miracle & Wisdom)",
    chakraBn: "মণিপুর ও আজ্ঞা চক্র (Solar Plexus & Third Eye)",
    chakraEn: "Solar Plexus & Third Eye Chakra",
    chakraHi: "मणिपुर और आज्ञा चक्र",
    scripturalQuoteBn:
      "শিবপুরাণ মতে, পঞ্চমুখী রুদ্রাক্ষ কালাগ্নিরুদ্র স্বরূপ। এটি ধারণে দেবগুরু বৃহস্পতির দুর্বলতা দূরীভূত হয়ে মানসিক একাগ্রতা ও আধ্যাত্মিক জ্ঞান ৯৬% পর্যন্ত কেন্দ্রীভূত হয়।",
    scripturalQuoteEn:
      "According to Shiva Purana, the 5-Mukhi Rudraksha embodies Kalagni Rudra. Wearing it harmonizes Jupiter's cosmic wavelength, amplifying memory, wisdom and aura shield up to 96%.",
    scripturalQuoteHi: "शिव पुराण के अनुसार पंचमुखी रुद्राक्ष कालाग्नि रुद्र का स्वरूप है। मान्यता है कि इसे धारण करने से गुरु का शुभ प्रभाव, स्मरण शक्ति और ज्ञान बढ़ता है।",
  },
  saturn: {
    canonicalName: "Saturn (Shani)",
    nameBn: "শনি (কর্মফলদাতা)",
    nameEn: "Saturn (Shani)",
    nameHi: "शनि (कर्मफलदाता)",
    symbol: "♄",
    devataBn: "ভগবান হনুমান ও শনিদেব",
    devataEn: "Lord Hanuman & Lord Shani",
    devataHi: "भगवान हनुमान और शनिदेव",
    colorTailwind: "from-indigo-600 to-blue-900",
    naturalVibration: 38,
    remedyVibration: 94,
    harmonicFreq: "432 Hz (Universal Stability)",
    chakraBn: "মূলাধার চক্র (Root Chakra)",
    chakraEn: "Root Chakra (Muladhara)",
    chakraHi: "मूलाधार चक्र",
    scripturalQuoteBn:
      "শনির সাড়ে সাতি ও ঢাইয়ার কুপ্রভাব প্রশমিত করে জীবনে শৃঙ্খলা, স্থায়িত্ব ও কর্মসাফল্যের শুভ কম্পন ৯৪% পর্যন্ত বৃদ্ধি করে।",
    scripturalQuoteEn:
      "Subdues malefic effects of Sade Sati and Dhaiya, instilling deep discipline, perseverance and spiritual grounding up to 94%.",
    scripturalQuoteHi: "साढ़े साती और ढैया के कठिन प्रभाव को शांत करने तथा जीवन में अनुशासन, धैर्य और स्थिरता लाने वाला माना जाता है।",
  },
  mars: {
    canonicalName: "Mars (Mangala)",
    nameBn: "মঙ্গল (সেনাপতি)",
    nameEn: "Mars (Mangal)",
    nameHi: "मंगल (सेनापति)",
    symbol: "♂",
    devataBn: "ভগবান কার্তিকেয় ও বজরংবলী",
    devataEn: "Lord Kartikeya & Hanuman",
    devataHi: "भगवान कार्तिकेय और हनुमान",
    colorTailwind: "from-rose-500 to-red-700",
    naturalVibration: 40,
    remedyVibration: 95,
    harmonicFreq: "639 Hz (Vitality & Courage)",
    chakraBn: "স্বাধিষ্ঠান ও মূলাধার চক্র",
    chakraEn: "Sacral & Root Chakra",
    chakraHi: "स्वाधिष्ठान और मूलाधार चक्र",
    scripturalQuoteBn:
      "মাঙ্গলিক দোষ ও অতিরিক্ত ক্রোধ নিয়ন্ত্রণ করে অদম্য সাহস ও রক্তচাপের ভারসাম্য ফিরিয়ে এনে আত্মরক্ষা শক্তি ৯৫% বৃদ্ধি করে।",
    scripturalQuoteEn:
      "Pacifies Mangal Dosha, channelizing intense fiery energy into unwavering courage, physical stamina and protection.",
    scripturalQuoteHi: "मंगल दोष और क्रोध को शांत करके साहस, ऊर्जा और सुरक्षा देने वाला माना जाता है।",
  },
  sun: {
    canonicalName: "Sun (Surya)",
    nameBn: "সূর্য (আত্মাকারক)",
    nameEn: "Sun (Surya)",
    nameHi: "सूर्य (आत्मकारक)",
    symbol: "☉",
    devataBn: "ভগবান সূর্যনারায়ণ ও বিষ্ণু",
    devataEn: "Lord Suryanarayana & Vishnu",
    devataHi: "भगवान सूर्यनारायण और विष्णु",
    colorTailwind: "from-amber-500 to-orange-600",
    naturalVibration: 45,
    remedyVibration: 98,
    harmonicFreq: "741 Hz (Radiance & Sovereignty)",
    chakraBn: "অনাহত ও মণিপুর চক্র",
    chakraEn: "Heart & Solar Plexus Chakra",
    chakraHi: "अनाहत और मणिपुर चक्र",
    scripturalQuoteBn:
      "আত্মবিশ্বাস, পিতৃদোষ মুক্তি ও সমাজে রাজসম্মান প্রতিষ্ঠার দিব্য আলো বিকিরণ করে ৯৮% পূর্ণ শুভত্ব প্রদান করে।",
    scripturalQuoteEn:
      "Ignites self-sovereignty, royal charisma, vitality and removes ancestral Pitra Dosha.",
    scripturalQuoteHi: "आत्मविश्वास, सम्मान और तेज बढ़ाने वाला तथा पितृ दोष में सहायक माना जाता है।",
  },
  mercury: {
    canonicalName: "Mercury (Budha)",
    nameBn: "বুধ (বুদ্ধিকারক)",
    nameEn: "Mercury (Budha)",
    nameHi: "बुध (बुद्धिकारक)",
    symbol: "☿",
    devataBn: "ভগবান গণেশ ও দেবী সরস্বতী",
    devataEn: "Lord Ganesha & Goddess Saraswati",
    devataHi: "भगवान गणेश और देवी सरस्वती",
    colorTailwind: "from-emerald-500 to-teal-700",
    naturalVibration: 44,
    remedyVibration: 95,
    harmonicFreq: "528 Hz (Transformation & Intellect)",
    chakraBn: "বিশুদ্ধ চক্র (Throat Chakra)",
    chakraEn: "Throat Chakra (Vishuddha)",
    chakraHi: "विशुद्ध चक्र",
    scripturalQuoteBn:
      "বাকসিদ্ধি, ব্যবসায়িক দূরদর্শিতা ও পরীক্ষার স্মৃতিশক্তি বৃদ্ধি করে স্নায়বিক উদ্বেগকে ৯৫% পর্যন্ত প্রশমিত করে।",
    scripturalQuoteEn:
      "Sharpens analytical intellect, communication prowess, memory retention and commercial success.",
    scripturalQuoteHi: "बुद्धि, वाणी, स्मरण शक्ति और व्यापार की समझ बढ़ाने वाला माना जाता है।",
  },
  venus: {
    canonicalName: "Venus (Shukra)",
    nameBn: "শুক্র (সৌন্দর্য ও ধনকারক)",
    nameEn: "Venus (Shukra)",
    nameHi: "शुक्र (सौंदर्य और धन)",
    symbol: "♀",
    devataBn: "দেবী মহালক্ষ্মী",
    devataEn: "Goddess Mahalakshmi",
    devataHi: "देवी महालक्ष्मी",
    colorTailwind: "from-pink-400 to-rose-500",
    naturalVibration: 41,
    remedyVibration: 96,
    harmonicFreq: "639 Hz (Harmonious Relationships)",
    chakraBn: "অনাহত চক্র (Heart Chakra)",
    chakraEn: "Heart Chakra (Anahata)",
    chakraHi: "अनाहत चक्र",
    scripturalQuoteBn:
      "আকর্ষণ শক্তি, দাম্পত্য সুখ ও আর্থিক সমৃদ্ধির পথ সুগম করে শুক্রের শুভত্ব ৯৬% স্তরে উন্নীত করে।",
    scripturalQuoteEn:
      "Magnetizes luxury, romantic harmony, artistic excellence and divine prosperity.",
    scripturalQuoteHi: "आकर्षण, दांपत्य सुख, कला और समृद्धि बढ़ाने वाला माना जाता है।",
  },
  moon: {
    canonicalName: "Moon (Chandra)",
    nameBn: "চন্দ্র (মনঃকারক)",
    nameEn: "Moon (Chandra)",
    nameHi: "चंद्र (मन का कारक)",
    symbol: "☽",
    devataBn: "ভগবান শিব ও দেবী পার্বতী",
    devataEn: "Lord Shiva & Goddess Parvati",
    devataHi: "भगवान शिव और देवी पार्वती",
    colorTailwind: "from-sky-300 to-cyan-500",
    naturalVibration: 39,
    remedyVibration: 95,
    harmonicFreq: "432 Hz (Emotional Serenity)",
    chakraBn: "সহস্রার ও আজ্ঞা চক্র",
    chakraEn: "Crown & Third Eye Chakra",
    chakraHi: "सहस्रार और आज्ञा चक्र",
    scripturalQuoteBn:
      "মানসিক অস্থিরতা, দুশ্চিন্তা ও বিষণ্ণতা দূর করে গভীর অভ্যন্তরীণ শান্তি ও প্রশান্ত নিদ্রা নিশ্চিত করে।",
    scripturalQuoteEn:
      "Dissolves emotional turmoil, anxiety and mood swings, restoring profound lunar calmness.",
    scripturalQuoteHi: "मन की चंचलता और चिंता को शांत करके गहरी शांति देने वाला माना जाता है।",
  },
};

function resolvePlanetHarmony(rawPlanet?: string | null): PlanetHarmonyData {
  if (!rawPlanet) return PLANET_HARMONY_MAP.jupiter;
  const lower = rawPlanet.toLowerCase();
  if (lower.includes("guru") || lower.includes("jupiter") || lower.includes("বৃহস্পতি")) {
    return PLANET_HARMONY_MAP.jupiter;
  }
  if (lower.includes("shani") || lower.includes("saturn") || lower.includes("শনি")) {
    return PLANET_HARMONY_MAP.saturn;
  }
  if (lower.includes("mangal") || lower.includes("mars") || lower.includes("মঙ্গল")) {
    return PLANET_HARMONY_MAP.mars;
  }
  if (lower.includes("surya") || lower.includes("sun") || lower.includes("সূর্য")) {
    return PLANET_HARMONY_MAP.sun;
  }
  if (lower.includes("budh") || lower.includes("mercury") || lower.includes("বুধ")) {
    return PLANET_HARMONY_MAP.mercury;
  }
  if (lower.includes("shukra") || lower.includes("venus") || lower.includes("শুক্র")) {
    return PLANET_HARMONY_MAP.venus;
  }
  if (lower.includes("chandra") || lower.includes("moon") || lower.includes("চন্দ্র")) {
    return PLANET_HARMONY_MAP.moon;
  }
  return PLANET_HARMONY_MAP.jupiter;
}

// ---------------------------------------------------------------------------
// 12 Rashis Astrological Canon Database
// ---------------------------------------------------------------------------
interface RashiCanon {
  key: string;
  nameBn: string;
  nameEn: string;
  nameHi: string;
  symbol: string;
  elementBn: string;
  elementEn: string;
  elementHi: string;
  lordBn: string;
  lordEn: string;
  lordHi: string;
  whyBestBn: string;
  whyBestEn: string;
  whyBestHi: string;
  compatibilityScore: number;
}

const ALL_RASHIS_CANON: RashiCanon[] = [
  {
    key: "mesha",
    nameBn: "মেষ",
    nameEn: "Aries (Mesha)",
    nameHi: "मेष",
    symbol: "♈",
    elementBn: "অগ্নি তত্ত্ব",
    elementEn: "Fire Element",
    elementHi: "अग्नि तत्व",
    lordBn: "মঙ্গল",
    lordEn: "Mars",
    lordHi: "मंगल",
    whyBestBn:
      "মঙ্গলের তীব্র তেজকে দেবগুরুর আধ্যাত্মিক শীতলতায় রূপান্তর করে। অতিরিক্ত রাগ ও অস্থিরতা দূর করে নির্ভুল নেতৃত্বের ক্ষমতা দেয়।",
    whyBestEn:
      "Temples Martian aggression with Jupiterian wisdom, fostering calm leadership and strategic focus.",
    whyBestHi: "मंगल की तेज़ी को गुरु के विवेक से संतुलित करता है। शांत नेतृत्व और एकाग्रता देता है।",
    compatibilityScore: 95,
  },
  {
    key: "vrishabha",
    nameBn: "বৃষ",
    nameEn: "Taurus (Vrishabha)",
    nameHi: "वृषभ",
    symbol: "♉",
    elementBn: "পৃথিবী তত্ত্ব",
    elementEn: "Earth Element",
    elementHi: "पृथ्वी तत्व",
    lordBn: "শুক্র",
    lordEn: "Venus",
    lordHi: "शुक्र",
    whyBestBn:
      "আর্থিক স্থিতিশীলতা রক্ষা করে এবং বস্তুগত সমৃদ্ধির সাথে আধ্যাত্মিক তৃপ্তি এনে দেয়। ব্যবসায়িক সিদ্ধান্ত নির্ভুল রাখে।",
    whyBestEn:
      "Grounds material ambitions with spiritual contentment and financial discernment.",
    whyBestHi: "भौतिक इच्छाओं के साथ आध्यात्मिक संतोष और धन के मामलों में समझ देता है।",
    compatibilityScore: 92,
  },
  {
    key: "mithuna",
    nameBn: "মিথুন",
    nameEn: "Gemini (Mithuna)",
    nameHi: "मिथुन",
    symbol: "♊",
    elementBn: "বায়ু তত্ত্ব",
    elementEn: "Air Element",
    elementHi: "वायु तत्व",
    lordBn: "বুধ",
    lordEn: "Mercury",
    lordHi: "बुध",
    whyBestBn:
      "দ্বিধাদ্বন্দ্ব ও স্নায়বিক দুর্বলতা কাটিয়ে গভীর মনঃসংযোগ বৃদ্ধি করে। যোগাযোগ ও সৃজনশীলতায় অনন্য দক্ষতা প্রদান করে।",
    whyBestEn:
      "Eliminates mental duality and nervous stress, supercharging memory and articulate expression.",
    whyBestHi: "मन की दुविधा और तनाव को कम करके स्मरण शक्ति और अभिव्यक्ति बढ़ाता है।",
    compatibilityScore: 94,
  },
  {
    key: "karka",
    nameBn: "কর্কট",
    nameEn: "Cancer (Karka)",
    nameHi: "कर्क",
    symbol: "♋",
    elementBn: "জল তত্ত্ব",
    elementEn: "Water Element",
    elementHi: "जल तत्व",
    lordBn: "চন্দ্র",
    lordEn: "Moon",
    lordHi: "चंद्र",
    whyBestBn:
      "চন্দ্রের ঘন ঘন মুড সুইং ও মানসিক অতিরিক্ত সংবেদনশীলতাকে শান্ত করে এক শক্তিশালী আত্মিক সুরক্ষাকবচ তৈরি করে।",
    whyBestEn:
      "Soothes lunar emotional turbulence, offering a sanctuary of mental clarity and calm intuition.",
    whyBestHi: "चंद्र की भावनात्मक उथल-पुथल को शांत करके मन को स्पष्टता देता है।",
    compatibilityScore: 93,
  },
  {
    key: "simha",
    nameBn: "সিংহ",
    nameEn: "Leo (Simha)",
    nameHi: "सिंह",
    symbol: "♌",
    elementBn: "অগ্নি তত্ত্ব",
    elementEn: "Fire Element",
    elementHi: "अग्नि तत्व",
    lordBn: "সূর্য",
    lordEn: "Sun",
    lordHi: "सूर्य",
    whyBestBn:
      "সূর্য ও বৃহস্পতির পরম মিত্রতা সিংহ রাশির জাতককে অপ্রতিদ্বন্দ্বী তেজ, অহংকারহীন প্রজ্ঞা ও রাজসম্মান এনে দেয়।",
    whyBestEn:
      "Harnesses solar vitality into sovereign dignity, high social honor and noble wisdom.",
    whyBestHi: "सूर्य के तेज को सम्मान, प्रतिष्ठा और विवेक में बदलता है।",
    compatibilityScore: 98,
  },
  {
    key: "kanya",
    nameBn: "কন্যা",
    nameEn: "Virgo (Kanya)",
    nameHi: "कन्या",
    symbol: "♍",
    elementBn: "পৃথিবী তত্ত্ব",
    elementEn: "Earth Element",
    elementHi: "पृथ्वी तत्व",
    lordBn: "বুধ",
    lordEn: "Mercury",
    lordHi: "बुध",
    whyBestBn:
      "অতিরিক্ত চিন্তা ও পারফেকশনিজমের মানসিক ক্লান্তি দূর করে আত্মবিশ্বাস ও স্বাস্থ্য রক্ষা করে।",
    whyBestEn:
      "Relieves overthinking and chronic worry, restoring mental ease and practical execution.",
    whyBestHi: "ज़्यादा सोचने और चिंता की आदत को कम करके मन को सहज बनाता है।",
    compatibilityScore: 93,
  },
  {
    key: "tula",
    nameBn: "তুলা",
    nameEn: "Libra (Tula)",
    nameHi: "तुला",
    symbol: "♎",
    elementBn: "বায়ু তত্ত্ব",
    elementEn: "Air Element",
    elementHi: "वायु तत्व",
    lordBn: "শুক্র",
    lordEn: "Venus",
    lordHi: "शुक्र",
    whyBestBn:
      "জীবনের প্রতিটি পদক্ষেপে ভারসাম্য রক্ষা করে। অন্যায্য সম্পর্কের জটিলতা কাটিয়ে সামাজিক শ্রদ্ধা নিশ্চিত করে।",
    whyBestEn:
      "Brings celestial equilibrium, harmonious partnerships and moral clarity.",
    whyBestHi: "जीवन में संतुलन, अच्छी साझेदारी और स्पष्ट सोच लाता है।",
    compatibilityScore: 91,
  },
  {
    key: "vrischika",
    nameBn: "বৃশ্চিক",
    nameEn: "Scorpio (Vrischika)",
    nameHi: "वृश्चिक",
    symbol: "♏",
    elementBn: "জল তত্ত্ব",
    elementEn: "Water Element",
    elementHi: "जल तत्व",
    lordBn: "মঙ্গল",
    lordEn: "Mars",
    lordHi: "मंगल",
    whyBestBn:
      "অভ্যন্তরীণ গোপন ভয় ও নেতিবাচক চিন্তা বিনাশ করে ইচ্ছাশক্তিকে লক্ষ্যভেদী করে তোলে। শত্রুদোষ নিবারণ করে।",
    whyBestEn:
      "Shields from psychic negativity, transmuting internal intensity into immense occult protection.",
    whyBestHi: "नकारात्मक विचारों से बचाकर भीतर की शक्ति को सही दिशा देता है।",
    compatibilityScore: 96,
  },
  {
    key: "dhanu",
    nameBn: "ধনু",
    nameEn: "Sagittarius (Dhanu)",
    nameHi: "धनु",
    symbol: "♐",
    elementBn: "অগ্নি তত্ত্ব",
    elementEn: "Fire Element",
    elementHi: "अग्नि तत्व",
    lordBn: "বৃহস্পতি",
    lordEn: "Jupiter",
    lordHi: "बृहस्पति",
    whyBestBn:
      "ধনু রাশির নিজস্ব অধিপতি বৃহস্পতি হওয়ায় এই রুদ্রাক্ষ জাতকের ভাগ্যোদয়, উচ্চশিক্ষা, গুরুকৃপা ও পরম আধ্যাত্মিক উৎকর্ষ নিশ্চিত করে।",
    whyBestEn:
      "Own sign of Jupiter — unlocks supreme spiritual fortune, academic mastery, divine guru blessings and Dharma.",
    whyBestHi: "बृहस्पति की अपनी राशि होने से भाग्य, उच्च शिक्षा, गुरु कृपा और धर्म में सहायक है।",
    compatibilityScore: 99,
  },
  {
    key: "makara",
    nameBn: "মকর",
    nameEn: "Capricorn (Makara)",
    nameHi: "मकर",
    symbol: "♑",
    elementBn: "পৃথিবী তত্ত্ব",
    elementEn: "Earth Element",
    elementHi: "पृथ्वी तत्व",
    lordBn: "শনি",
    lordEn: "Saturn",
    lordHi: "शनि",
    whyBestBn:
      "শনির বিলম্বিত ফল ও কঠোর পরিশ্রমের মাঝে দেবগুরুর করুণায় অপ্রত্যাশিত সুযোগ ও সম্মান তৈরি করে।",
    whyBestEn:
      "Infuses Saturnian endurance with divine grace, turning grueling delays into monumental breakthroughs.",
    whyBestHi: "शनि के धैर्य में गुरु की कृपा जोड़कर देरी के बाद अच्छे अवसर देता है।",
    compatibilityScore: 94,
  },
  {
    key: "kumbha",
    nameBn: "কুম্ভ",
    nameEn: "Aquarius (Kumbha)",
    nameHi: "कुंभ",
    symbol: "♒",
    elementBn: "বায়ু তত্ত্ব",
    elementEn: "Air Element",
    elementHi: "वायु तत्व",
    lordBn: "শনি",
    lordEn: "Saturn",
    lordHi: "शनि",
    whyBestBn:
      "দূরদর্শী ভাবনা ও মানবকল্যাণের স্বপ্নকে বাস্তবে রূপায়িত করতে মানসিক শক্তি ও আর্থিক প্রাচুর্য আনে।",
    whyBestEn:
      "Grounds revolutionary vision with higher mental endurance and collective prosperity.",
    whyBestHi: "दूरदर्शी सोच को मानसिक शक्ति और सामूहिक समृद्धि से जोड़ता है।",
    compatibilityScore: 95,
  },
  {
    key: "meena",
    nameBn: "মীন",
    nameEn: "Pisces (Meena)",
    nameHi: "मीन",
    symbol: "♓",
    elementBn: "জল তত্ত্ব",
    elementEn: "Water Element",
    elementHi: "जल तत्व",
    lordBn: "বৃহস্পতি",
    lordEn: "Jupiter",
    lordHi: "बृहस्पति",
    whyBestBn:
      "বৃহস্পতির জলতাত্ত্বিক গৃহ হওয়ায় মীন রাশির আত্মিক চোখ খুলে দেয়। অন্তর্দৃষ্টি, মেডিটেশন ও মোক্ষলাভের পরম পথ প্রদর্শন করে।",
    whyBestEn:
      "Jupiter's water sanctuary — awakens deep intuition, meditative absorption and spiritual liberation (Moksha).",
    whyBestHi: "बृहस्पति की जल राशि होने से अंतर्ज्ञान, ध्यान और आध्यात्मिक उन्नति में सहायक है।",
    compatibilityScore: 99,
  },
];

export function SacredSpecificationsGrid({
  rulingPlanet,
  deity,
  crystalType,
  beejMantra,
  recommendedRashis = [],
  productTitle,
  categorySlug,
}: SacredSpecificationsGridProps) {
  const { t } = usePick();

  // Planetary Harmony computation
  const harmonyData = resolvePlanetHarmony(rulingPlanet);

  // Audio State & Web Audio Temple Gong Synth
  const [isPlayingAudio, setIsPlayingAudio] = React.useState<boolean>(false);
  const [japaCount, setJapaCount] = React.useState<number>(0);
  const [showJapaModal, setShowJapaModal] = React.useState<boolean>(false);

  // Selected Rashi Modal/Popover
  const [selectedRashi, setSelectedRashi] = React.useState<RashiCanon | null>(null);

  // Default clean mantra fallback
  const effectiveMantra = beejMantra?.trim() || "ॐ ह्रीं नमः";
  const effectiveDeity = deity?.trim() || t("Lord Shiva & Kalagni Rudra", "ভগবান শিব ও কালাগ্নিরুদ্র", "भगवान शिव और कालाग्नि रुद्र");

  // Play sacred mantra audio with authentic temple gong + speech synthesizer
  const handlePlayMantra = () => {
    if (typeof window === "undefined") return;

    if (isPlayingAudio) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlayingAudio(false);
      return;
    }

    try {
      setIsPlayingAudio(true);

      // 1. Play authentic resonant 432Hz temple bell harmonic gong via Web Audio API
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        // Base fundamental bell sine (432 Hz Solfeggio Om)
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = "sine";
        osc1.frequency.setValueAtTime(432, now);
        gain1.gain.setValueAtTime(0.28, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 2.9);

        // Harmonic overtone (864 Hz octave)
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(864, now);
        gain2.gain.setValueAtTime(0.12, now);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now);
        osc2.stop(now + 1.9);

        // Subtle shimmering third overtone (1296 Hz)
        const osc3 = ctx.createOscillator();
        const gain3 = ctx.createGain();
        osc3.type = "sine";
        osc3.frequency.setValueAtTime(1296, now);
        gain3.gain.setValueAtTime(0.05, now);
        gain3.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc3.connect(gain3);
        gain3.connect(ctx.destination);
        osc3.start(now);
        osc3.stop(now + 1.3);
      }

      // 2. Pronounce the exact Beej Mantra in meditative priest cadence via SpeechSynthesis
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(effectiveMantra);
        utterance.rate = 0.72; // Slow, sacred, solemn recitation
        utterance.pitch = 0.88; // Deep, resonance of Vedic priest

        // Attempt Indian Sanskrit/Hindi localized voice
        const voices = window.speechSynthesis.getVoices();
        const vedicVoice = voices.find(
          (v) =>
            v.lang.includes("hi-IN") ||
            v.lang.includes("sa-IN") ||
            v.lang.includes("bn-IN") ||
            v.name.includes("India")
        );
        if (vedicVoice) utterance.voice = vedicVoice;

        utterance.onend = () => {
          setIsPlayingAudio(false);
          setJapaCount((prev) => Math.min(108, prev + 1));
        };
        utterance.onerror = () => setIsPlayingAudio(false);

        // Delay speech by 350ms so the temple bell chime leads into the chant
        setTimeout(() => {
          window.speechSynthesis.speak(utterance);
        }, 350);
      } else {
        // Fallback timer if speech synth not available
        setTimeout(() => {
          setIsPlayingAudio(false);
          setJapaCount((prev) => Math.min(108, prev + 1));
        }, 2200);
      }
    } catch (err) {
      console.warn("Mantra audio playback error:", err);
      setIsPlayingAudio(false);
    }
  };

  // Determine which Rashis to highlight as recommended
  const isRecommended = (canon: RashiCanon) => {
    if (recommendedRashis.length === 0) return true; // Default universally compatible
    return recommendedRashis.some(
      (r) =>
        r.toLowerCase().includes(canon.key) ||
        r.toLowerCase().includes(canon.nameBn) ||
        r.toLowerCase().includes(canon.nameEn.toLowerCase().split(" ")[0])
    );
  };

  return (
    <section className="rounded-3xl border border-amber-300/70 bg-gradient-to-br from-amber-50/60 via-stone-50 to-emerald-50/40 p-4 sm:p-6 shadow-sm space-y-6 transition-all duration-300 relative overflow-hidden">
      {/* Sacred Top Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-500 to-amber-400" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/60 pb-3">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase tracking-widest">
            <Sparkles className="size-3.5 text-amber-600" />
            <span>{t("Sacred Astrological Canon", "বৈদিক ও জ্যোতিষীয় পরিচয়", "वैदिक और ज्योतिषीय परिचय")}</span>
          </div>
          <h3 className="font-cinzel text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
            <span>{t("Vedic Energy & Spiritual Specifications", "শাস্ত্ৰীয় শক্তিসূচক ও জ্যোতিষ পরিচয়", "शास्त्रीय शक्ति और ज्योतिष परिचय")}</span>
          </h3>
        </div>

        <span className="self-start sm:self-center text-2xs font-bold text-emerald-800 bg-emerald-100/80 border border-emerald-300 px-2.5 py-1 rounded-full flex items-center gap-1">
          <ShieldCheck className="size-3 text-emerald-600" />
          <span>{t("Kashi Pandit Verified", "কাশী পণ্ডিত অনুমোদিত", "काशी के पंडितों द्वारा सत्यापित")}</span>
        </span>
      </div>

      {/* =================================================================== */}
      {/* 1. Core Vedic Canon Grid (Planet, Deity, Beej Mantra with Audio) */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
        {/* Card 1: Ruling Planet & Devata (5 cols) */}
        <div className="md:col-span-5 rounded-2xl bg-white/90 border border-amber-200/80 p-3.5 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-3xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
              <Compass className="size-3 text-amber-600" />
              <span>{t("Ruling Planet & Deity", "অধিপতি গ্রহ ও ইষ্টদেবতা", "स्वामी ग्रह और इष्टदेव")}</span>
            </span>
            <span className="size-7 rounded-xl bg-amber-500/10 text-amber-800 font-cinzel font-bold text-sm flex items-center justify-center">
              {harmonyData.symbol}
            </span>
          </div>

          <div className="space-y-1">
            <p className="font-cinzel text-base sm:text-lg font-extrabold text-stone-950 flex items-center gap-1.5">
              <span>{t(harmonyData.nameEn, harmonyData.nameBn, harmonyData.nameHi)}</span>
            </p>
            <p className="text-xs text-stone-600 flex items-center gap-1 font-medium">
              <span className="text-stone-400">{t("Deity:", "অধিষ্ঠাত্রী দেবতা:", "अधिष्ठाता देवता:")}</span>
              <span className="text-amber-950 font-bold">{effectiveDeity}</span>
            </p>
          </div>

          <div className="rounded-xl bg-stone-50 border border-stone-200/80 p-2 text-2xs text-stone-600 space-y-1">
            <div className="flex justify-between">
              <span className="text-stone-400">{t("Chakra:", "চক্রের অবস্থান:", "चक्र:")}</span>
              <span className="font-bold text-stone-800">{t(harmonyData.chakraEn, harmonyData.chakraBn, harmonyData.chakraHi)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-400">{t("Frequency:", "মহাজাগতিক কম্পন:", "कंपन:")}</span>
              <span className="font-mono font-bold text-emerald-700">{t(harmonyData.harmonicFreq, harmonyData.harmonicFreq.split(" (")[0], harmonyData.harmonicFreq.split(" (")[0])}</span>
            </div>
          </div>
        </div>

        {/* Card 2: Interactive Beej Mantra with Audio & Pronunciation Guide (7 cols) */}
        <div className="md:col-span-7 rounded-2xl bg-gradient-to-br from-amber-950/95 via-[#1d1a1c] to-stone-950 text-white border border-amber-500/40 p-4 space-y-3 shadow-md relative overflow-hidden">
          {/* Subtle Golden Glow */}
          <div className="pointer-events-none absolute -right-6 -bottom-6 size-24 rounded-full bg-amber-500/20 blur-xl" />

          <div className="flex items-center justify-between">
            <span className="text-3xs font-bold text-amber-300 uppercase tracking-widest flex items-center gap-1.5">
              <Flame className="size-3.5 text-amber-400 animate-pulse" />
              <span>{t("Sacred Beej Mantra & Chanting Audio", "পবিত্র বীজ মন্ত্র ও উচ্চারণ গাইড", "पवित्र बीज मंत्र और उच्चारण")}</span>
            </span>

            {/* Japa Mala Trigger */}
            <button
              type="button"
              onClick={() => setShowJapaModal(true)}
              className="text-2xs font-bold text-amber-200 hover:text-white bg-white/10 hover:bg-white/15 px-2.5 py-1 rounded-lg border border-amber-400/30 transition-colors flex items-center gap-1"
            >
              <span>{t(`Japa: ${japaCount}/108`, `জপ: ${japaCount}/১০৮`, `जप: ${japaCount}/108`)}</span>
            </button>
          </div>

          {/* Mantra Display & Interactive Play Button */}
          <div className="flex items-center justify-between gap-3 bg-white/5 rounded-2xl p-3 border border-amber-500/30">
            <div className="space-y-0.5">
              <p className="font-serif text-lg sm:text-2xl font-black text-amber-200 tracking-wide">
                {effectiveMantra}
              </p>
              <p className="text-2xs text-stone-300 font-sans">
                {t("Chanting 108 times awakens the consecration matrix.", "ধারণকালে ১০৮ বার পাঠে রুদ্রাক্ষের শক্তি পূর্ণরূপে জাগ্রত হয়।", "धारण करते समय 108 बार जप करने की परंपरा है।")}
              </p>
            </div>

            {/* Sacred Audio Play / Stop Button */}
            <button
              type="button"
              onClick={handlePlayMantra}
              title={isPlayingAudio ? "Stop Chanting" : "Listen to Pure Sanskrit Pronunciation"}
              className={`shrink-0 size-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-md ${
                isPlayingAudio
                  ? "bg-rose-500 hover:bg-rose-600 text-white ring-4 ring-rose-500/30 scale-105 animate-pulse"
                  : "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 hover:scale-105 shadow-amber-500/30"
              }`}
            >
              {isPlayingAudio ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </button>
          </div>

          {/* Waveform Animation & Instruction Footer */}
          <div className="flex items-center justify-between text-2xs text-amber-200/80 pt-1">
            <div className="flex items-center gap-2">
              {isPlayingAudio ? (
                <div className="flex items-center gap-1">
                  <span className="size-1 rounded-full bg-amber-400 animate-ping" />
                  <span className="font-bold text-amber-300">
                    {t("Playing Pure Vedic Chanting...", "শুদ্ধ বৈদিক উচ্চারণে শুনছেন...", "शुद्ध वैदिक उच्चारण चल रहा है...")}
                  </span>
                  {/* Visualizer bars */}
                  <div className="flex items-center gap-0.5 ml-1.5 h-3">
                    <span className="w-0.5 h-2 bg-amber-400 animate-bounce" />
                    <span className="w-0.5 h-3 bg-amber-300 animate-bounce delay-75" />
                    <span className="w-0.5 h-1.5 bg-amber-500 animate-bounce delay-150" />
                  </div>
                </div>
              ) : (
                <span className="text-stone-400">
                  {t("▶ Tap button to hear authentic pronunciation", "▶ বাটনে ট্যাপ করে সঠিক উচ্চারণ শুনুন", "▶ सही उच्चारण सुनने के लिए बटन दबाएं")}
                </span>
              )}
            </div>

            <span className="text-stone-400 text-3xs">
              {t("432 Hz Sacred Tone", "৪৩২ Hz টেম্পল বেল টিউনিং", "432 Hz मंदिर की घंटी")}
            </span>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. Planetary Harmony & Aura Vibration Meter */}
      {/* =================================================================== */}
      <div className="rounded-2xl bg-white/90 border border-amber-200/90 p-4 space-y-3.5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="space-y-0.5">
            <h4 className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
              <Activity className="size-4 text-emerald-600" />
              <span>
                {t(`Planetary Harmony Meter (${harmonyData.nameEn})`, `প্ল্যানেটারি হারমোনি মিটার (${harmonyData.nameBn}র শুভ প্রভাব)`, `ग्रह अनुकूलता मीटर (${harmonyData.nameHi})`)}
              </span>
            </h4>
            <p className="text-2xs text-stone-500">
              {t("Baseline astrological vibration vs Post-consecration energized aura strength:", "রুদ্রাক্ষ ধারণের পূর্বে জন্মকুণ্ডলীর সাধারণ ভাইব্রেশন বনাম ধারণের পর শুভ শক্তি বৃদ্ধির চিত্র:", "धारण से पहले की सामान्य ऊर्जा और प्राण-प्रतिष्ठा के बाद की शुभ ऊर्जा:")}
            </p>
          </div>

          <span className="self-start sm:self-center text-xs font-black text-emerald-800 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-full">
            +{(harmonyData.remedyVibration - harmonyData.naturalVibration)}% {t("Power Surge", "শক্তি বৃদ্ধি", "शक्ति में वृद्धि")}
          </span>
        </div>

        {/* Dual Bar Vibration Visualizer */}
        <div className="space-y-2">
          {/* Labels */}
          <div className="flex justify-between text-xs font-bold">
            <span className="text-rose-700 flex items-center gap-1">
              <span className="size-2 rounded-full bg-rose-500" />
              <span>{t("Natural Baseline:", "ন্যাচারাল ভাইব্রেশন:", "सामान्य स्थिति:")} {harmonyData.naturalVibration}%</span>
              <span className="text-3xs text-stone-400 font-normal">({t("Afflicted", "দুর্বল অবস্থা", "कमज़ोर")})</span>
            </span>

            <span className="text-emerald-700 flex items-center gap-1">
              <span className="size-2 rounded-full bg-emerald-500" />
              <span>{t("Energized Aura:", "ধারণের পর শুভ প্রভাব:", "धारण के बाद:")} {harmonyData.remedyVibration}%</span>
              <span className="text-3xs text-stone-500 font-normal">({t("Optimal Peak", "সর্বোচ্চ শুভত্ব", "सबसे शुभ")})</span>
            </span>
          </div>

          {/* Interactive Progress Track */}
          <div className="relative h-4 w-full rounded-full bg-stone-200 overflow-hidden p-0.5 shadow-inner">
            {/* Natural Baseline Shading */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-rose-400 to-amber-400 rounded-l-full opacity-60"
              style={{ width: `${harmonyData.naturalVibration}%` }}
            />

            {/* Energized Surge Bar */}
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-emerald-600 transition-all duration-1000 shadow-sm relative overflow-hidden"
              style={{ width: `${harmonyData.remedyVibration}%` }}
            >
              {/* Animated Light Shimmer */}
              <div className="absolute inset-0 bg-white/20 animate-pulse" />
            </div>

            {/* Baseline Marker Notch */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-rose-600 z-10"
              style={{ left: `${harmonyData.naturalVibration}%` }}
              title={`Baseline: ${harmonyData.naturalVibration}%`}
            />
          </div>

          {/* Scriptural Context Note */}
          <p className="text-2xs text-stone-600 leading-relaxed bg-amber-50/70 p-2.5 rounded-xl border border-amber-200/60 font-medium">
            <span className="font-bold text-amber-900 mr-1">🕉️ {t("Vedic Rationale:", "শাস্ত্রীয় ব্যাখ্যা:", "शास्त्रीय व्याख्या:")}</span>
            {t(harmonyData.scripturalQuoteEn, harmonyData.scripturalQuoteBn, harmonyData.scripturalQuoteHi)}
          </p>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. Interactive Zodiac Affinity Pills (12 Rashis with Detail Popover) */}
      {/* =================================================================== */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="space-y-0.5">
            <h4 className="text-xs sm:text-sm font-bold text-stone-900 flex items-center gap-1.5">
              <Zap className="size-4 text-amber-600" />
              <span>{t("Zodiac Signs & Cosmic Compatibility", "উপযুক্ত রাশি ও লগ্ন", "उपयुक्त राशि और लग्न")}</span>
            </h4>
            <p className="text-2xs text-stone-500">
              {t("Click or tap any zodiac sign to see its detailed Vedic compatibility:", "রাশির উপর ক্লিক করে জেনে নিন কেন এই প্রতিকারটি আপনার জন্য সর্বশ্রেষ্ঠ ফলদায়ী:", "किसी भी राशि को छूकर उसकी अनुकूलता देखें:")}
            </p>
          </div>

          <div className="self-start sm:self-center inline-flex items-center gap-1 text-2xs text-stone-600 bg-white px-2.5 py-0.5 rounded-full border border-stone-200">
            <CheckCircle2 className="size-3 text-emerald-600" />
            <span>{t("100% Safe for All Signs", "সকল রাশি ও লগ্নে ১০০% নিরাপদ", "सभी राशियों के लिए सुरक्षित")}</span>
          </div>
        </div>

        {/* 12 Rashis Grid Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {ALL_RASHIS_CANON.map((rashi) => {
            const recommended = isRecommended(rashi);
            const isSelected = selectedRashi?.key === rashi.key;

            return (
              <button
                key={rashi.key}
                type="button"
                onClick={() => setSelectedRashi(isSelected ? null : rashi)}
                className={`group relative rounded-2xl p-2.5 text-left border transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? "bg-amber-600 text-white border-amber-600 shadow-md scale-102 ring-2 ring-amber-400"
                    : recommended
                    ? "bg-white hover:bg-amber-50/80 border-amber-300/80 text-stone-800 shadow-2xs hover:border-amber-400"
                    : "bg-stone-50/80 hover:bg-white border-stone-200 text-stone-600 opacity-90"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <ZodiacSign sign={rashi.key} className="size-10" />
                  {recommended && (
                    <span
                      className={`text-4xs font-black px-1.5 py-0.5 rounded-full ${
                        isSelected
                          ? "bg-amber-800 text-amber-200"
                          : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      }`}
                    >
                      {rashi.compatibilityScore}%
                    </span>
                  )}
                </div>

                <div className="mt-1.5">
                  <p className={`font-bold text-xs truncate ${isSelected ? "text-white" : "text-stone-900"}`}>
                    {t(rashi.nameEn.split(" ")[0], rashi.nameBn, rashi.nameHi)}
                  </p>
                  <p className={`text-3xs truncate ${isSelected ? "text-amber-100" : "text-stone-500"}`}>
                    {t(rashi.elementEn, rashi.elementBn, rashi.elementHi)}
                  </p>
                </div>

                <span
                  className={`mt-1 text-4xs font-semibold flex items-center gap-0.5 ${
                    isSelected ? "text-amber-100" : "text-amber-700 group-hover:text-amber-900"
                  }`}
                >
                  <span>{t("View Info", "তথ্য দেখুন", "जानकारी देखें")}</span>
                  <ChevronRight className="size-2.5" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Rashi Interactive Deep Dive Card */}
        {selectedRashi && (
          <div className="rounded-2xl bg-gradient-to-br from-amber-50 via-white to-stone-50 border border-amber-400 p-4 space-y-2.5 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200 relative">
            <button
              type="button"
              onClick={() => setSelectedRashi(null)}
              className="absolute top-3 right-3 text-stone-400 hover:text-stone-700 p-1 rounded-lg transition-colors"
            >
              <X className="size-4" />
            </button>

            <div className="flex items-center gap-2">
              <ZodiacSign sign={selectedRashi.key} className="size-12" />
              <div>
                <h5 className="font-bold text-sm text-stone-900">
                  {t(`Why it's best for ${selectedRashi.nameEn}?`, `${selectedRashi.nameBn} রাশির জন্য কেন এটি সর্বশ্রেষ্ঠ?`, `${selectedRashi.nameHi} राशि के लिए यह क्यों अच्छा है?`)}
                </h5>
                <p className="text-2xs text-stone-500">
                  {t("Lord", "অধিপতি গ্রহ", "स्वामी ग्रह")}: <PlanetText>{t(selectedRashi.lordEn, selectedRashi.lordBn, selectedRashi.lordHi)}</PlanetText> •{" "}
                  {t(`Element: ${selectedRashi.elementEn}`, `তত্ত্ব: ${selectedRashi.elementBn}`, `तत्व: ${selectedRashi.elementHi}`)}
                </p>
              </div>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed font-medium bg-white/80 p-3 rounded-xl border border-amber-200/70">
              {t(selectedRashi.whyBestEn, selectedRashi.whyBestBn, selectedRashi.whyBestHi)}
            </p>

            <div className="flex items-center justify-between text-2xs text-stone-500 pt-1">
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                <span>{t("Cosmic Match: ", "প্রভাব অনুকূলতা: ", "अनुकूलता: ")} {selectedRashi.compatibilityScore}%</span>
              </span>
              <span className="text-amber-800 font-medium">
                {t("Auspicious Day: Thursday / Monday", "ধারণের শুভ দিন: বৃহস্পতিবার / সোমবার", "शुभ दिन: गुरुवार / सोमवार")}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* 4. Japa Mala 108 Counter Modal */}
      {/* =================================================================== */}
      {showJapaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-3xl bg-stone-900 border border-amber-500/50 p-6 text-white text-center space-y-4 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowJapaModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white"
            >
              <X className="size-5" />
            </button>

            <div className="size-16 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-400/40">
              <Flame className="size-8" />
            </div>

            <div className="space-y-1">
              <h4 className="font-cinzel text-lg font-bold text-amber-200">
                {t("108 Japa Mantra Counter", "১০৮ বার বীজ মন্ত্র জপ মালা", "108 मंत्र जप माला")}
              </h4>
              <p className="font-serif text-sm text-stone-300">{effectiveMantra}</p>
            </div>

            {/* Clickable Japa Counter Ring */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setJapaCount((prev) => Math.min(108, prev + 1))}
                className="size-28 rounded-full border-4 border-amber-400/80 bg-gradient-to-br from-amber-500/20 to-black flex flex-col items-center justify-center mx-auto hover:scale-105 active:scale-95 transition-transform cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <span className="font-mono text-3xl font-black text-amber-300">{japaCount}</span>
                <span className="text-3xs uppercase font-bold text-stone-400">{t("/ 108 chants", "/ ১০৮ জপ", "/ 108 जप")}</span>
              </button>
              <p className="text-2xs text-stone-400">
                {t("Tap circle after each mantra chant", "প্রতিটি জপ শেষে গোল বৃত্তটিতে ট্যাপ করুন", "हर जप के बाद गोले को छुएं")}
              </p>
            </div>

            {/* Reset & Close Buttons */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setJapaCount(0)}
                className="flex-1 rounded-xl bg-white/10 hover:bg-white/15 text-stone-300 font-bold py-2 text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="size-3.5" />
                <span>{t("Reset", "রিসেট", "रीसेट")}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowJapaModal(false)}
                className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold py-2 text-xs transition-colors"
              >
                <span>{t("Done", "সম্পন্ন", "हो गया")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
