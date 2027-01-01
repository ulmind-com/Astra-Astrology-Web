"use client";

import * as React from "react";
import {
  Calculator,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Layers,
  Award,
  ArrowRight,
  TrendingUp,
  Clock,
  Star,
  Printer,
  Sliders,
  Ruler,
  Maximize2,
  Building2,
  ShieldCheck,
  Moon,
  Sun,
  Shield,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { PlanetText } from "@/components/astro/planet-text";
import { Button } from "@/components/ui";
import { vastuApi } from "@/lib/api";
import type { AyadiCalculationResponse, GramarambhaResponse, VastuPlotGuideItem } from "@/types/vastu";
import type { AstrologyLanguage } from "@/types";
import { VASTU_I18N } from "@/lib/vastu-translations";
import { pick } from "@/lib/pick-language";

const NAKSHATRA_NAMES = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashirsha", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta",
  "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
];

const NAKSHATRA_NAMES_BN = [
  "অশ্বিনী", "ভরণী", "কৃত্তিকা", "রোহিণী", "মৃগশিরা", "আর্দ্রা",
  "পুনর্বসু", "পুষ্যা", "অশ্লেষা", "মঘা", "পূর্বফল্গুনী", "উত্তরফল্গুনী",
  "হস্তা", "চিত্রা", "স্বাতী", "বিশাখা", "অনুরাধা", "জ্যেষ্ঠা",
  "মূলা", "পূর্বাষাঢ়া", "উত্তরাষাঢ়া", "শ্রবণা", "ধনিষ্ঠা",
  "শতভিষা", "পূর্ব ভাদ্রপদ", "উত্তর ভাদ্রপদ", "রেবতী",
];

const NAKSHATRA_NAMES_HI = [
  "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा",
  "पुनर्वसु", "पुष्य", "आश्लेषा", "मघा", "पूर्व फाल्गुनी", "उत्तर फाल्गुनी",
  "हस्त", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा",
  "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा",
  "शतभिषा", "पूर्व भाद्रपद", "उत्तर भाद्रपद", "रेवती",
];

const AAYA_DATA: Record<
  number,
  {
    name: string;
    name_bn: string;
    name_hi: string;
    auspicious: boolean;
    significance_en: string;
    significance: string;
    significance_hi: string;
    directions_en: string[];
    directions: string[];
    directions_hi: string[];
  }
> = {
  1: {
    name: "Dhwaja Aaya (1)",
    name_bn: "ধ্বজ আয় (১)",
    name_hi: "ध्वज आय (1)",
    auspicious: true,
    significance_en: "Dhwaja Aaya — signifies immense wealth, recognition, royal honor, and enduring prosperity.",
    significance: "ধ্বজ আয় — অপার অর্থপ্রাপ্তি, প্রতিষ্ঠা, রাজকীয় সম্মান ও দীর্ঘস্থায়ী ঐশ্বর্য নির্দেশ করে।",
    significance_hi: "ध्वज आय — अपार धन प्राप्ति, प्रतिष्ठा, सम्मान और दीर्घकालिक समृद्धि का सूचक है।",
    directions_en: ["East", "North"],
    directions: ["পূর্ব (East)", "উত্তর (North)"],
    directions_hi: ["पूर्व (East)", "उत्तर (North)"],
  },
  2: {
    name: "Dhuma Aaya (2)",
    name_bn: "ধূম্র আয় (২)",
    name_hi: "धूम्र आय (2)",
    auspicious: false,
    significance_en: "Dhuma Aaya — creates mental anxiety, fire risk, and financial instability.",
    significance: "ধূম্র আয় — অতিরিক্ত মানসিক উদ্বেগ, অগ্নিভয় ও আর্থিক অনিশ্চয়তা সৃষ্টি করে।",
    significance_hi: "धूम्र आय — मानसिक चिंता, अग्नि भय और आर्थिक अस्थिरता उत्पन्न कर सकती है।",
    directions_en: ["Needs Rectification"],
    directions: ["প্রতিকার প্রয়োজন"],
    directions_hi: ["उपाय आवश्यक"],
  },
  3: {
    name: "Simha Aaya (3)",
    name_bn: "সিংহ আয় (৩)",
    name_hi: "सिंह आय (3)",
    auspicious: true,
    significance_en: "Simha Aaya — brings victory, authority, social fame, and success across endeavors.",
    significance: "সিংহ আয় — বিজয়, অতুলনীয় কর্তৃত্ব, সামাজিক খ্যাতি ও সর্বকাজে সাফল্য দেয়।",
    significance_hi: "सिंह आय — विजय, प्रभावशाली नेतृत्व, सामाजिक यश और सभी कार्यों में सफलता देता है।",
    directions_en: ["South", "East"],
    directions: ["দক্ষিণ (South)", "পূর্ব (East)"],
    directions_hi: ["दक्षिण (South)", "पूर्व (East)"],
  },
  4: {
    name: "Shwana Aaya (4)",
    name_bn: "শ্বান আয় (৪)",
    name_hi: "श्वान आय (4)",
    auspicious: false,
    significance_en: "Shwana Aaya — may cause defamation, domestic friction, and emotional distance.",
    significance: "শ্বান আয় — অপযশ, কলহ ও পরিবারের মধ্যে আত্মিক দূরত্বের কারণ হয়।",
    significance_hi: "श्वान आय — अपयश, कलह और पारिवारिक दूरी का कारण बन सकती है।",
    directions_en: ["Needs Rectification"],
    directions: ["প্রতিকার প্রয়োজন"],
    directions_hi: ["उपाय आवश्यक"],
  },
  5: {
    name: "Vrisha Aaya (5)",
    name_bn: "বৃষভ আয় (৫)",
    name_hi: "वृषभ आय (5)",
    auspicious: true,
    significance_en: "Vrisha Aaya — bestows immovable assets, lineage growth, stability, and lasting wealth.",
    significance: "বৃষভ আয় — স্থাবর সম্পত্তি, বংশবৃদ্ধি, মানসিক স্থিরতা ও দীর্ঘমেয়াদী সমৃদ্ধি আনে।",
    significance_hi: "वृषभ आय — अचल संपत्ति, वंश वृद्धि, मानसिक स्थिरता और दीर्घकालिक समृद्धि लाती है।",
    directions_en: ["West", "North"],
    directions: ["পশ্চিম (West)", "উত্তর (North)"],
    directions_hi: ["पश्चिम (West)", "उत्तर (North)"],
  },
  6: {
    name: "Khara Aaya (6)",
    name_bn: "খর আয় (৬)",
    name_hi: "खर आय (6)",
    auspicious: false,
    significance_en: "Khara Aaya — indicates heavy labor with inadequate return and dependence.",
    significance: "খর আয় — অতিরিক্ত শ্রম সত্ত্বেও অপ্রতুল প্রতিদান ও পরাধীনতার সৃষ্টি করে।",
    significance_hi: "खर आय — अत्यधिक परिश्रम के बावजूद कम प्रतिफल और पराधीनता दर्शाती है।",
    directions_en: ["Needs Rectification"],
    directions: ["প্রতিকার প্রয়োজন"],
    directions_hi: ["उपाय आवश्यक"],
  },
  7: {
    name: "Gaja Aaya (7)",
    name_bn: "গজ আয় (৭)",
    name_hi: "गज आय (7)",
    auspicious: true,
    significance_en: "Gaja Aaya — grants royal prosperity, good fortune, loyal allies, and business stability.",
    significance: "গজ আয় — রাজকীয় ঐশ্বর্য, সৌভাগ্য, মিত্রলাভ ও ব্যবসা-বাণিজ্যে অটল স্থায়িত্ব দেয়।",
    significance_hi: "गज आय — राजसी वैभव, सौभाग्य, मित्र लाभ और व्यापार में स्थिर उन्नति प्रदान करती है।",
    directions_en: ["North", "East"],
    directions: ["উত্তর (North)", "পূর্ব (East)"],
    directions_hi: ["उत्तर (North)", "पूर्व (East)"],
  },
  8: {
    name: "Kaka Aaya (8)",
    name_bn: "কাক আয় (৮)",
    name_hi: "काक आय (8)",
    auspicious: false,
    significance_en: "Kaka Aaya — causes financial drain, grief, and unexpected obstacles to progress.",
    significance: "কাক আয় — অর্থনাশ, শোক ও পরিবারের অগ্রগতিতে অনাকাঙ্ক্ষিত বাধা তৈরি করে।",
    significance_hi: "काक आय — धन हानि, चिंता और परिवार की प्रगति में अनचाही बाधाएँ लाती है।",
    directions_en: ["Needs Rectification"],
    directions: ["প্রতিকার প্রয়োজন"],
    directions_hi: ["उपाय आवश्यक"],
  },
};

const YONI_DATA: Record<
  number,
  {
    name: string;
    name_bn: string;
    name_hi: string;
    direction_en: string;
    direction: string;
    direction_hi: string;
    significance_en: string;
    significance: string;
    significance_hi: string;
  }
> = {
  1: { name: "Dhwaja Yoni (1)", name_bn: "ধ্বজ যোনি (১)", name_hi: "ध्वज योनि (1)", direction_en: "East", direction: "পূর্ব (East)", direction_hi: "पूर्व (East)", significance_en: "Grants wide recognition, social prestige, and enduring growth.", significance: "অতুলনীয় খ্যাতি, সামাজিক প্রতিপত্তি ও দীর্ঘস্থায়ী সমৃদ্ধি দেয়।", significance_hi: "अतुलनीय यश, सामाजिक प्रतिष्ठा और दीर्घकालिक समृद्धि देता है।" },
  2: { name: "Dhuma Yoni (2)", name_bn: "ধূম্র যোনি (২)", name_hi: "धूम्र योनि (2)", direction_en: "South-East (Agni)", direction: "দক্ষিণ-পূর্ব (SE / অগ্নি)", direction_hi: "दक्षिण-पूर्व (SE / अग्नि)", significance_en: "May create agitation, fire risk, and financial uncertainty.", significance: "উত্তেজনা, অগ্নিভয় ও আর্থিক অনিশ্চয়তা সৃষ্টি করতে পারে।", significance_hi: "उत्तेजना, अग्नि भय और आर्थिक अस्थिरता उत्पन्न कर सकती है।" },
  3: { name: "Simha Yoni (3)", name_bn: "সিংহ যোনি (৩)", name_hi: "सिंह योनि (3)", direction_en: "South", direction: "দক্ষিণ (South)", direction_hi: "दक्षिण (South)", significance_en: "Confers victory, resilience, valor, and commanding authority.", significance: "বিজয়, শত্রু দমন, পরাক্রম ও সর্বকাজে রাজকীয় কর্তৃত্ব দেয়।", significance_hi: "विजय, पराक्रम, शत्रु पर जीत और कार्यों में प्रभावशाली अधिकार देता है।" },
  4: { name: "Shwana Yoni (4)", name_bn: "শ্বান যোনি (৪)", name_hi: "श्वान योनि (4)", direction_en: "South-West (Nairitya)", direction: "দক্ষিণ-পশ্চিম (SW / নৈঋত)", direction_hi: "दक्षिण-पश्चिम (SW / नैऋत्य)", significance_en: "Can trigger discord, arguments, and domestic distance.", significance: "অশান্তি, কলহ ও পারিবারিক দূরত্বের সৃষ্টি করে।", significance_hi: "अशांति, कलह और पारिवारिक मतभेद उत्पन्न कर सकती है।" },
  5: { name: "Vrisha Yoni (5)", name_bn: "বৃষভ যোনি (৫)", name_hi: "वृषभ योनि (5)", direction_en: "West", direction: "পশ্চিম (West)", direction_hi: "पश्चिम (West)", significance_en: "Brings property growth, family prosperity, peace, and steady income.", significance: "স্থাবর সম্পত্তি, বংশবৃদ্ধি, মানসিক স্থিরতা ও অর্থ স্থায়িত্ব আনে।", significance_hi: "अचल संपत्ति, वंश वृद्धि, मानसिक शांति और धन स्थिरता लाती है।" },
  6: { name: "Khara Yoni (6)", name_bn: "খর যোনি (৬)", name_hi: "खर योनि (6)", direction_en: "North-West (Vayu)", direction: "উত্তর-পশ্চিম (NW / বায়ু)", direction_hi: "उत्तर-पश्चिम (NW / वायु)", significance_en: "Signals heavy effort yielding disproportionate returns.", significance: "অতিরিক্ত শারীরিক শ্রম সত্ত্বেও অপ্রতুল ফল নির্দেশ করে।", significance_hi: "अधिक शारीरिक श्रम के बावजूद कम परिणाम का संकेत देती है।" },
  7: { name: "Gaja Yoni (7)", name_bn: "গজ যোনি (৭)", name_hi: "गज योनि (7)", direction_en: "North", direction: "উত্তর (North)", direction_hi: "उत्तर (North)", significance_en: "Attracts Kubera's blessings, abundance, and continuous business expansion.", significance: "রাজকীয় ঐশ্বর্য, কুবেরের আশিস ও ব্যবসা-বাণিজ্যে অটল বৃদ্ধি।", significance_hi: "राजसी वैभव, कुबेर का आशीर्वाद और व्यापार में निरंतर वृद्धि देता है।" },
  8: { name: "Kaka Yoni (8)", name_bn: "কাক যোনি (৮)", name_hi: "काक योनि (8)", direction_en: "North-East (Ishana)", direction: "উত্তর-পূর্ব (NE / ঈশান)", direction_hi: "उत्तर-पूर्व (NE / ईशान)", significance_en: "May create financial leakage, fatigue, and obstacles.", significance: "অর্থনাশ, মানসিক অবসাদ ও বাধার সৃষ্টি করে।", significance_hi: "धन हानि, मानसिक थकान और अवरोध उत्पन्न कर सकती है।" },
};

const VARNA_DATA: Record<
  number,
  {
    name: string;
    name_bn: string;
    name_hi: string;
    significance_en: string;
    significance: string;
    significance_hi: string;
  }
> = {
  1: { name: "Brahmin Varna (Wisdom)", name_bn: "ব্রাহ্মণ বর্ণ (জ্ঞানের প্রতিমূর্তি)", name_hi: "ब्राह्मण वर्ण (ज्ञान व शांति)", significance_en: "Favorable for spiritual wisdom, peace of mind, study, and research.", significance: "আধ্যাত্মিক জ্ঞান, মানসিক শান্তি, পবিত্রতা, অধ্যয়ন ও গবেষণার অনুকূল।", significance_hi: "आध्यात्मिक ज्ञान, मानसिक शांति, पवित्रता, अध्ययन और शोध के लिए अनुकूल।" },
  2: { name: "Kshatriya Varna (Authority)", name_bn: "ক্ষত্রিয় বর্ণ (সুরক্ষা ও শক্তি)", name_hi: "क्षत्रिय वर्ण (रक्षा व शक्ति)", significance_en: "Supports leadership, courage, administrative power, and protection.", significance: "নেতৃত্ব, বীরত্ব, রাজনৈতিক ও প্রশাসনিক কর্তৃত্ব এবং পারিবারিক পরাক্রম।", significance_hi: "नेतृत्व, वीरता, प्रशासनिक अधिकार और पारिवारिक सुरक्षा को बल देता है।" },
  3: { name: "Vaishya Varna (Commerce)", name_bn: "বৈশ্য বর্ণ (বাণিজ্য ও প্রাচুর্য)", name_hi: "वैश्य वर्ण (व्यापार व समृद्धि)", significance_en: "Promotes trade, profitability, cash flow, and wealth accumulation.", significance: "ব্যবসা-বাণিজ্য, লাভ, অর্থনৈতিক গতিশীলতা, নগদ প্রবাহ ও ধনসম্পদ।", significance_hi: "व्यापार, लाभ, आर्थिक गतिशीलता, नकदी प्रवाह और धन संचय के लिए उत्तम।" },
  4: { name: "Shudra Varna (Craft & Service)", name_bn: "শূদ্র বর্ণ (পরিশ্রম ও সেবা)", name_hi: "शूद्र वर्ण (सेवा व कौशल)", significance_en: "Favors craftsmanship, productivity, dedicated service, and steady output.", significance: "সেবামূলক সাফল্য, শিল্পকর্ম, উৎপাদনশীলতা ও কায়িক শ্রমের বিকাশ।", significance_hi: "सेवा कार्य, शिल्प कला, उत्पादकता और परिश्रम से सफलता का सूचक है।" },
};

const TITHI_NAMES = [
  { en: "Shukla Pratipada", bn: "শুক্ল প্রতিপদ", hi: "शुक्ल प्रतिपदा" },
  { en: "Shukla Dvitiya", bn: "শুক্ল দ্বিতীয়া", hi: "शुक्ल द्वितीया" },
  { en: "Shukla Tritiya", bn: "শুক্ল তৃতীয়া", hi: "शुक्ल तृतीया" },
  { en: "Shukla Chaturthi", bn: "শুক্ল চতুর্থী", hi: "शुक्ल चतुर्थी" },
  { en: "Shukla Panchami", bn: "শুক্ল পঞ্চমী", hi: "शुक्ल पंचमी" },
  { en: "Shukla Shashthi", bn: "শুক্ল ষষ্ঠী", hi: "शुक्ल षष्ठी" },
  { en: "Shukla Saptami", bn: "শুক্ল সপ্তমী", hi: "शुक्ल सप्तमी" },
  { en: "Shukla Ashtami", bn: "শুক্ল অষ্টমী", hi: "शुक्ल अष्टमी" },
  { en: "Shukla Navami", bn: "শুক্ল নবমী", hi: "शुक्ल नवमी" },
  { en: "Shukla Dashami", bn: "শুক্ল দশমী", hi: "शुक्ल दशमी" },
  { en: "Shukla Ekadashi", bn: "শুক্ল একাদশী", hi: "शुक्ल एकादशी" },
  { en: "Shukla Dvadashi", bn: "শুক্ল দ্বাদশী", hi: "शुक्ल द्वादशी" },
  { en: "Shukla Trayodashi", bn: "শুক্ল ত্রয়োদশী", hi: "शुक्ल त्रयोदशी" },
  { en: "Shukla Chaturdashi", bn: "শুক্ল চতুর্দশী", hi: "शुक्ल चतुर्दशी" },
  { en: "Purnima (Auspicious)", bn: "পূর্ণিমা (পরম শুভ)", hi: "पूर्णिमा (परम शुभ)" },
  { en: "Krishna Pratipada", bn: "কৃষ্ণ প্রতিপদ", hi: "कृष्ण प्रतिपदा" },
  { en: "Krishna Dvitiya", bn: "কৃষ্ণ দ্বিতীয়া", hi: "कृष्ण द्वितीया" },
  { en: "Krishna Tritiya", bn: "কৃষ্ণ তৃতীয়া", hi: "कृष्ण तृतीया" },
  { en: "Krishna Chaturthi", bn: "কৃষ্ণ চতুর্থী", hi: "कृष्ण चतुर्थी" },
  { en: "Krishna Panchami", bn: "কৃষ্ণ পঞ্চমী", hi: "कृष्ण पंचमी" },
  { en: "Krishna Shashthi", bn: "কৃষ্ণ ষষ্ঠী", hi: "कृष्ण षष्ठी" },
  { en: "Krishna Saptami", bn: "কৃষ্ণ সপ্তমী", hi: "कृष्ण सप्तमी" },
  { en: "Krishna Ashtami", bn: "কৃষ্ণ অষ্টমী", hi: "कृष्ण अष्टमी" },
  { en: "Krishna Navami", bn: "কৃষ্ণ নবমী", hi: "कृष्ण नवमी" },
  { en: "Krishna Dashami", bn: "কৃষ্ণ দশমী", hi: "कृष्ण दशमी" },
  { en: "Krishna Ekadashi", bn: "কৃষ্ণ একাদশী", hi: "कृष्ण एकादशी" },
  { en: "Krishna Dvadashi", bn: "কৃষ্ণ দ্বাদশী", hi: "कृष्ण द्वादशी" },
  { en: "Krishna Trayodashi", bn: "কৃষ্ণ ত্রয়োদশী", hi: "कृष्ण त्रयोदशी" },
  { en: "Krishna Chaturdashi", bn: "কৃষ্ণ চতুর্দশী", hi: "कृष्ण चतुर्दशी" },
  { en: "Amavasya", bn: "অমাবস্যা", hi: "अमावस्या" },
];

const VARA_DATA: Record<number, { en: string; bn: string; hi: string }> = {
  1: { en: "Sunday (Sun — Vitality, Prestige & Health)", bn: "রবিবার (সূর্য - প্রভাব, মর্যাদা ও স্বাস্থ্য)", hi: "रविवार (सूर्य — प्रभाव, प्रतिष्ठा व स्वास्थ्य)" },
  2: { en: "Monday (Moon — Peace & Domestic Harmony)", bn: "সোমবার (চন্দ্র - মানসিক শান্তি ও গৃহস্নেহ)", hi: "सोमवार (चंद्र — मानसिक शांति व गृह सुख)" },
  3: { en: "Tuesday (Mars — Courage & Initiative)", bn: "মঙ্গলবার (মঙ্গল - তেজ, পরাক্রম ও উদ্যোগ)", hi: "मंगलवार (मंगल — तेज, पराक्रम व उत्साह)" },
  4: { en: "Wednesday (Mercury — Wisdom & Business Growth)", bn: "বুধবার (বুধ - প্রজ্ঞা, হিসাব ও ব্যবসায় সমৃদ্ধি)", hi: "बुधवार (बुध — प्रज्ञा, व्यापार व समृद्धि)" },
  5: { en: "Thursday (Jupiter — Fortune, Wisdom & Wealth)", bn: "বৃহস্পতিবার (বৃহস্পতি - পরম সৌভাগ্য, বিদ্যা ও ঐশ্বর্য)", hi: "गुरुवार (बृहस्पति — सौभाग्य, विद्या व वैभव)" },
  6: { en: "Friday (Venus — Luxury, Aesthetics & Comfort)", bn: "শুক্রবার (শুক্র - বিলাসিতা, নান্দনিকতা ও বৈষয়িক আনন্দ)", hi: "शुक्रवार (शुक्र — सुख, सौंदर्य व भौतिक समृद्धि)" },
  7: { en: "Saturday (Saturn — Endurance, Discipline & Stability)", bn: "শনিবার (শনি - স্থায়িত্ব, শৃঙ্খলা ও ধৈর্য)", hi: "शनिवार (शनि — स्थायित्व, अनुशासन व धैर्य)" },
};

function buildAyadiLocalizedSummary(
  score: number,
  aaya_num: number,
  dhana: number,
  rina: number,
  is_dhana_dominant: boolean,
  aayu_years: number,
  lang: AstrologyLanguage
) {
  const aaya_info = AAYA_DATA[aaya_num] || AAYA_DATA[1];
  const aayaLabel = lang === "bn" ? aaya_info.name_bn : lang === "hi" ? aaya_info.name_hi : aaya_info.name;
  const bestDirections = lang === "bn" ? aaya_info.directions : lang === "hi" ? aaya_info.directions_hi : aaya_info.directions_en;

  let grade = "A";
  let verdict = "";
  if (score >= 85) {
    grade = lang === "bn" ? "A+ (পরম কল্যাণকর)" : lang === "hi" ? "A+ (परम कल्याणकारी)" : "A+ (Supremely Auspicious)";
    verdict = lang === "bn"
      ? `এই পরিমাপটি শাস্ত্রীয় ষড়বর্গে পরম শুভ। ${aayaLabel} এবং ধন-ব্যয়ের অনুকূল অনুপাত পরিবারে স্থায়ী শ্রী ও সমৃদ্ধি প্রদান করবে।`
      : lang === "hi"
      ? `यह माप शास्त्रीय षड्वर्ग में परम शुभ है। ${aayaLabel} तथा धन-व्यय का अनुकूल अनुपात परिवार में स्थायी समृद्धि प्रदान करेगा।`
      : `These dimensions are supremely auspicious under classical Shadvarga. ${aayaLabel} and the favorable Dhana-to-Vyaya ratio support lasting prosperity.`;
  } else if (score >= 70) {
    grade = lang === "bn" ? "A (উত্তম বাস্তু মাত্রা)" : lang === "hi" ? "A (उत्तम वास्तु माप)" : "A (Excellent Vastu Dimensions)";
    verdict = lang === "bn"
      ? "পরিমাপটি বাস্তু মতে প্রশংসনীয়। ধন ব্যয় অপেক্ষা শ্রেয় এবং ভবনের দীর্ঘস্থায়িত্ব নিশ্চিত।"
      : lang === "hi"
      ? "यह माप वास्तु शास्त्र के अनुसार श्रेष्ठ है। आय व्यय से अधिक है और भवन का स्थायित्व उत्तम है।"
      : "Highly commendable Vastu proportions. Income outweighs expenditure and structural longevity is strong.";
  } else if (score >= 50) {
    grade = lang === "bn" ? "B (মধ্যম মাত্রা)" : lang === "hi" ? "B (मध्यम माप)" : "B (Moderate Dimensions)";
    verdict = lang === "bn"
      ? "পরিমাপটি মধ্যম শ্রেণীর। সামান্য কয়েক ইঞ্চি বাড়িয়ে বা কমিয়ে এটিকে গজ বা ধ্বজ আয়ে রূপান্তর করা সম্ভব।"
      : lang === "hi"
      ? "यह माप मध्यम श्रेणी का है। कुछ इंच बढ़ाकर या घटाकर इसे गज या ध्वज आय में परिवर्तित किया जा सकता है।"
      : "Moderate proportions. Adjusting length or width slightly by a few inches can shift it to Gaja or Dhwaja Aaya.";
  } else {
    grade = lang === "bn" ? "C (সংশোধন বাঞ্ছনীয়)" : lang === "hi" ? "C (संशोधन अनुशंसित)" : "C (Rectification Recommended)";
    verdict = lang === "bn"
      ? "বর্তমান মাত্রায় ব্যয় আয়ের চেয়ে বেশি অথবা অশুভ আয়া নির্দেশিত। নিচের স্থাপত্য সংশোধন পরামর্শ অনুসরণ করুন।"
      : lang === "hi"
      ? "वर्तमान माप में व्यय आय से अधिक या अशुभ आय का संकेत है। नीचे दिए गए वास्तु सुधार सुझाव अपनाएँ।"
      : "Current dimensions show excess expenditure over income or an inauspicious Aaya. Follow the architectural rectification steps below.";
  }

  const rectifications: string[] = [];
  if (!aaya_info.auspicious) {
    rectifications.push(
      lang === "bn"
        ? `বর্তমান ${aayaLabel} এর পরিবর্তে দৈর্ঘ্য বা প্রস্থ ১ থেকে ২ ফুট পরিবর্তন করে গজ আয় (৭) বা ধ্বজ আয় (১) গ্রহণ করা অতীব শুভ।`
        : lang === "hi"
        ? `वर्तमान ${aayaLabel} के स्थान पर लंबाई या चौड़ाई 1 से 2 फुट समायोजित कर गज आय (7) या ध्वज आय (1) प्राप्त करना अत्यंत शुभ है।`
        : `Instead of ${aayaLabel}, adjust length or width by 1 to 2 ft to align with Gaja Aaya (7) or Dhwaja Aaya (1).`
    );
  }
  if (!is_dhana_dominant) {
    rectifications.push(
      lang === "bn"
        ? `ঋণ (${rina}) ধন (${dhana}) অপেক্ষা বেশি হওয়ায় আয়ের অপচয় হতে পারে; প্লটের ক্ষেত্রফল সমন্বয় করে ধন সংখ্যা বৃদ্ধি করুন।`
        : lang === "hi"
        ? `ऋण (${rina}) धन (${dhana}) से अधिक होने के कारण अपव्यय हो सकता है; क्षेत्रफल समायोजित कर धन संख्या बढ़ाएँ।`
        : `Rina (${rina}) exceeds Dhana (${dhana}), which can increase financial outflow; fine-tune the plot area to raise Dhana.`
    );
  }
  if (aayu_years < 50) {
    rectifications.push(
      lang === "bn"
        ? `ভবনের আয়ু ${aayu_years} বছর — দৈর্ঘ্য-প্রস্থের অনুপাত ১:১.২ বা ১:১.৫ রাখলে পরমায়ু বৃদ্ধি পায়।`
        : lang === "hi"
        ? `भवन की आयु ${aayu_years} वर्ष है — लंबाई-चौड़ाई का अनुपात 1:1.2 या 1:1.5 रखने से परमायु बढ़ती है।`
        : `Building longevity is ${aayu_years} years — keeping the aspect ratio near 1:1.2 or 1:1.5 strengthens longevity.`
    );
  }
  if (rectifications.length === 0) {
    rectifications.push(
      lang === "bn"
        ? "বর্তমান পরিমাপ সম্পূর্ণ ভারসাম্যপূর্ণ ও দোষমুক্ত। কোনো পরিমাপ পরিবর্তনের প্রয়োজন নেই।"
        : lang === "hi"
        ? "वर्तमान माप पूर्णतः संतुलित और दोषमुक्त है। किसी बदलाव की आवश्यकता नहीं है।"
        : "Current dimensions are balanced and defect-free. No dimensional change is needed."
    );
  }
  rectifications.push(
    lang === "bn"
      ? `এই মাত্রার জন্য শ্রেষ্ঠ প্রবেশদ্বার অভিমুখ: ${bestDirections.join(", ")}।`
      : lang === "hi"
      ? `इस माप के लिए सर्वश्रेष्ठ प्रवेश द्वार दिशा: ${bestDirections.join(", ")}।`
      : `Best main entrance facing directions for these proportions: ${bestDirections.join(", ")}.`
  );

  const longevityVerdict = lang === "bn"
    ? `${aayu_years} বছর — ${aayu_years >= 60 ? "দীর্ঘ পরমায়ু (পরম শুভ)" : aayu_years >= 40 ? "মধ্যম পরমায়ু" : "স্বল্প পরমায়ু"}`
    : lang === "hi"
    ? `${aayu_years} वर्ष — ${aayu_years >= 60 ? "दीर्घ परमायु (परम शुभ)" : aayu_years >= 40 ? "मध्यम परमायु" : "अल्प परमायु"}`
    : `${aayu_years} yrs — ${aayu_years >= 60 ? "Long Longevity (Supremely Auspicious)" : aayu_years >= 40 ? "Moderate Longevity" : "Short Longevity"}`;

  return { grade, verdict, rectifications, bestDirections, longevityVerdict };
}

function computeLocalAyadi(
  length: number,
  width: number,
  unit: "feet" | "meter" | "hasta" | "yard",
  lang: AstrologyLanguage = "en",
  ownerNakshatra: number | null = null
): AyadiCalculationResponse {
  let length_ft = length;
  let width_ft = width;
  if (unit === "meter") {
    length_ft = length * 3.28084;
    width_ft = width * 3.28084;
  } else if (unit === "hasta") {
    length_ft = length * 1.5;
    width_ft = width * 1.5;
  } else if (unit === "yard") {
    length_ft = length * 3.0;
    width_ft = width * 3.0;
  }

  const area_sqft = Math.round(length_ft * width_ft * 100) / 100;
  const area_sq_yards = Math.round((area_sqft / 9.0) * 100) / 100;
  const area_hasta = Math.round((area_sqft / 2.25) * 100) / 100;
  const perimeter_ft = Math.round(2 * (length_ft + width_ft) * 100) / 100;
  const perimeter_hasta = Math.round((perimeter_ft / 1.5) * 100) / 100;
  // Classical Kshetraphala (K.P.) in square yards per Essentials of Vastu (pages 11-13, 31-34)
  const kp = Math.max(Math.round(area_sq_yards), 1);

  const aaya_num = (kp * 9) % 8 || 8;
  const aaya_info = AAYA_DATA[aaya_num];

  const dhana = (kp * 8) % 12 || 12;
  const rina = (kp * 3) % 8 || 8;
  const is_dhana_dominant = dhana > rina;

  const yoni_num = aaya_num;
  const yoni_info = YONI_DATA[yoni_num];

  const varna_num = (kp % 4) + 1;
  const varna_info = VARNA_DATA[varna_num];

  const aayu_years = (kp * 8) % 120;
  const nakshatra_num = (kp * 8) % 27 || 27;
  const nakshatra_idx = nakshatra_num - 1;
  const nakshatra_name = NAKSHATRA_NAMES[nakshatra_idx];
  const nakshatra_name_bn = NAKSHATRA_NAMES_BN[nakshatra_idx];
  const amsa_num = (kp * 6) % 9 || 9;
  const goodNaks = new Set([6, 7, 8, 9, 10, 11, 24, 25, 26]);
  const tara_num = ownerNakshatra ? (((nakshatra_num - ownerNakshatra + 27) % 27) + 1) % 9 || 9 : null;
  const is_nak_good = goodNaks.has(nakshatra_num) || (tara_num !== null && [2, 4, 6, 8, 9].includes(tara_num));

  const tithi_val = (kp * 8) % 30 || 30;
  const tithi_entry = TITHI_NAMES[tithi_val - 1] || TITHI_NAMES[0];

  const vara_val = (kp * 9) % 7 || 7;
  const vara_entry = VARA_DATA[vara_val] || VARA_DATA[1];

  let score = 0;
  if (aaya_info.auspicious) score += 30;
  if (dhana > rina) score += 25;
  else if (dhana === rina) score += 15;
  if ([2, 4, 5, 6].includes(vara_val)) score += 15;
  else if (vara_val === 1) score += 10;
  else score += 5;
  if ([2, 3, 7, 8, 9].includes(amsa_num)) score += 15;
  if (is_nak_good) score += 15;
  score = Math.min(score, 100);

  const summary = buildAyadiLocalizedSummary(
    score,
    aaya_num,
    dhana,
    rina,
    is_dhana_dominant,
    aayu_years,
    lang
  );

  return {
    length: Math.round(length * 100) / 100,
    width: Math.round(width * 100) / 100,
    unit,
    area_sqft,
    area_hasta,
    perimeter_ft,
    perimeter_hasta,
    aaya_number: aaya_num,
    aaya_name: aaya_info.name,
    aaya_name_bn: lang === "bn" ? aaya_info.name_bn : lang === "hi" ? aaya_info.name_hi : aaya_info.name,
    is_auspicious: aaya_info.auspicious,
    aaya_significance_bn: lang === "bn" ? aaya_info.significance : lang === "hi" ? aaya_info.significance_hi : aaya_info.significance_en,
    dhana_score: dhana,
    rina_score: rina,
    vyaya_score: rina,
    is_dhana_dominant,
    yoni_number: yoni_num,
    yoni_name: yoni_info.name,
    yoni_name_bn: lang === "bn" ? yoni_info.name_bn : lang === "hi" ? yoni_info.name_hi : yoni_info.name,
    yoni_direction: lang === "bn" ? yoni_info.direction : lang === "hi" ? yoni_info.direction_hi : yoni_info.direction_en,
    yoni_significance_bn: lang === "bn" ? yoni_info.significance : lang === "hi" ? yoni_info.significance_hi : yoni_info.significance_en,
    varna_name: varna_info.name,
    varna_name_bn: lang === "bn" ? varna_info.name_bn : lang === "hi" ? varna_info.name_hi : varna_info.name,
    varna_significance_bn: lang === "bn" ? varna_info.significance : lang === "hi" ? varna_info.significance_hi : varna_info.significance_en,
    structure_longevity_years: aayu_years,
    longevity_verdict_bn: summary.longevityVerdict,
    building_nakshatra_number: nakshatra_idx + 1,
    building_nakshatra_name: nakshatra_name,
    building_nakshatra_name_bn: lang === "bn" ? nakshatra_name_bn : lang === "hi" ? NAKSHATRA_NAMES_HI[nakshatra_idx] : nakshatra_name,
    tithi_number: tithi_val,
    tithi_name: tithi_entry.en,
    tithi_name_bn: lang === "bn" ? tithi_entry.bn : lang === "hi" ? tithi_entry.hi : tithi_entry.en,
    vara_name: vara_entry.en,
    vara_name_bn: lang === "bn" ? vara_entry.bn : lang === "hi" ? vara_entry.hi : vara_entry.en,
    shadvarga_score: score,
    shadvarga_grade: summary.grade,
    shadvarga_verdict_bn: summary.verdict,
    best_facing_directions_bn: summary.bestDirections,
    rectification_suggestions_bn: summary.rectifications,
  };
}

interface AyadiShadvargaProps {
  language?: AstrologyLanguage;
}

export function AyadiShadvarga({ language = "bn" }: AyadiShadvargaProps) {
  const t = VASTU_I18N[language] || VASTU_I18N.en;
  const [length, setLength] = React.useState<number>(11);
  const [width, setWidth] = React.useState<number>(13);
  const [unit, setUnit] = React.useState<"feet" | "meter" | "hasta" | "yard">("yard");
  const [ownerNakshatra, setOwnerNakshatra] = React.useState<number | null>(null);
  const [result, setResult] = React.useState<AyadiCalculationResponse>(() =>
    computeLocalAyadi(11, 13, "yard", language, null)
  );
  const [loading, setLoading] = React.useState(false);

  // Gramarambha (City/Town compatibility) & Plot Guide
  const [personName, setPersonName] = React.useState("Raman");
  const [cityName, setCityName] = React.useState("Kolkata");
  const [gramResult, setGramResult] = React.useState<GramarambhaResponse | null>(null);
  const [gramLoading, setGramLoading] = React.useState(false);
  const [plotGuide, setPlotGuide] = React.useState<VastuPlotGuideItem[]>([]);

  React.useEffect(() => {
    vastuApi
      .calculateAyadi({ length, width, unit, language, owner_nakshatra: ownerNakshatra })
      .then((res) => {
        if (res) setResult(res);
      })
      .catch(() => {});
    vastuApi
      .getPlotGuide(language)
      .then((res) => {
        if (res) setPlotGuide(res);
      })
      .catch(() => {});
  }, [language]);

  const presets = [
    { label: language === "bn" ? "বইয়ের আদর্শ উদাহরণ (১১×১৩ গজ)" : language === "hi" ? "शास्त्रीय उदाहरण (11×13 गज)" : "Book Example (11×13 yards)", l: 11, w: 13, u: "yard" as const },
    { label: language === "bn" ? "আদর্শ ৩-বেডরুম (৪০×৩০ ফুট)" : language === "hi" ? "आदर्श 3-BHK (40×30 फुट)" : "Standard 3-BHK (40×30 ft)", l: 40, w: 30, u: "feet" as const },
    { label: language === "bn" ? "কমপ্যাক্ট ২-বেডরুম (৩০×২০ ফুট)" : language === "hi" ? "कॉम्पैक्ट 2-BHK (30×20 फुट)" : "Compact 2-BHK (30×20 ft)", l: 30, w: 20, u: "feet" as const },
    { label: language === "bn" ? "শাস্ত্রীয় হস্ত মাপ (২৪×১৬ হাত)" : language === "hi" ? "वैदिक हस्त माप (24×16 हाथ)" : "Classical Hasta (24×16 cubits)", l: 24, w: 16, u: "hasta" as const },
  ];

  const handleApplyPreset = (p: typeof presets[0]) => {
    setLength(p.l);
    setWidth(p.w);
    setUnit(p.u);
    vastuApi
      .calculateAyadi({ length: p.l, width: p.w, unit: p.u, language, owner_nakshatra: ownerNakshatra })
      .then((res) => setResult(res || computeLocalAyadi(p.l, p.w, p.u, language, ownerNakshatra)))
      .catch(() => setResult(computeLocalAyadi(p.l, p.w, p.u, language, ownerNakshatra)));
  };

  const handleCalculate = async () => {
    if (length <= 0 || width <= 0) {
      toast.error(t.validDimensionsError);
      return;
    }
    setLoading(true);
    try {
      const res = await vastuApi.calculateAyadi({ length, width, unit, language, owner_nakshatra: ownerNakshatra });
      if (res) {
        setResult(res);
      } else {
        setResult(computeLocalAyadi(length, width, unit, language, ownerNakshatra));
      }
      toast.success(t.ayadiSuccess);
    } catch {
      setResult(computeLocalAyadi(length, width, unit, language, ownerNakshatra));
      toast.success(t.ayadiSuccess);
    } finally {
      setLoading(false);
    }
  };

  const handleCalculateGramarambha = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!personName.trim() || !cityName.trim()) return;
    setGramLoading(true);
    try {
      const res = await vastuApi.calculateGramarambha({
        person_name: personName.trim(),
        city_name: cityName.trim(),
        language,
      });
      if (res) setGramResult(res);
    } catch {
      toast.error(language === "bn" ? "গ্রামারম্ভ হিসাব করতে সমস্যা হয়েছে।" : language === "hi" ? "ग्रामारंभ गणना में त्रुटि।" : "Failed to calculate Gramarambha.");
    } finally {
      setGramLoading(false);
    }
  };

  const view = React.useMemo(() => {
    const aayaInfo = AAYA_DATA[result.aaya_number] || AAYA_DATA[1];
    const yoniInfo = YONI_DATA[result.yoni_number || result.aaya_number] || YONI_DATA[1];
    const varnaIdx =
      Object.values(VARNA_DATA).findIndex((v) =>
        (result.varna_name || "").toLowerCase().includes(v.name.split(" ")[0].toLowerCase())
      ) + 1 || 1;
    const varnaInfo = VARNA_DATA[varnaIdx] || VARNA_DATA[1];
    const nakIdx = Math.max(0, Math.min(26, (result.building_nakshatra_number || 1) - 1));
    const tithiIdx = Math.max(0, Math.min(29, (result.tithi_number || 1) - 1));
    const tithiEntry = TITHI_NAMES[tithiIdx] || TITHI_NAMES[0];
    const varaIdx =
      Number(
        Object.entries(VARA_DATA).find(([, v]) =>
          (result.vara_name || "").toLowerCase().includes(v.en.split(" ")[0].toLowerCase())
        )?.[0]
      ) || 5;
    const varaEntry = VARA_DATA[varaIdx] || VARA_DATA[5];
    const summary = buildAyadiLocalizedSummary(
      result.shadvarga_score ?? 85,
      result.aaya_number,
      result.dhana_score,
      result.rina_score,
      result.is_dhana_dominant,
      result.structure_longevity_years,
      language
    );

    if (language === "bn") {
      return {
        aayaName: result.aaya_name_bn || aayaInfo.name_bn,
        aayaSig: result.aaya_significance_bn || aayaInfo.significance,
        grade: result.shadvarga_grade || summary.grade,
        verdict: result.shadvarga_verdict_bn || summary.verdict,
        bestDirections: result.best_facing_directions_bn?.length ? result.best_facing_directions_bn : summary.bestDirections,
        rectifications: result.rectification_suggestions_bn?.length ? result.rectification_suggestions_bn : summary.rectifications,
        yoniDir: result.yoni_direction || yoniInfo.direction,
        yoniName: result.yoni_name_bn || yoniInfo.name_bn,
        yoniSig: result.yoni_significance_bn || yoniInfo.significance,
        varnaName: result.varna_name_bn || varnaInfo.name_bn,
        varnaSig: result.varna_significance_bn || varnaInfo.significance,
        nakshatraName: result.building_nakshatra_name_bn || NAKSHATRA_NAMES_BN[nakIdx],
        tithiName: result.tithi_name_bn || tithiEntry.bn,
        varaName: result.vara_name_bn || varaEntry.bn,
        longevityVerdict: result.longevity_verdict_bn || summary.longevityVerdict,
      };
    }

    return {
      aayaName: language === "hi" ? aayaInfo.name_hi : aayaInfo.name,
      aayaSig: language === "hi" ? aayaInfo.significance_hi : aayaInfo.significance_en,
      grade: summary.grade,
      verdict: summary.verdict,
      bestDirections: summary.bestDirections,
      rectifications: summary.rectifications,
      yoniDir: language === "hi" ? yoniInfo.direction_hi : yoniInfo.direction_en,
      yoniName: language === "hi" ? yoniInfo.name_hi : yoniInfo.name,
      yoniSig: language === "hi" ? yoniInfo.significance_hi : yoniInfo.significance_en,
      varnaName: language === "hi" ? varnaInfo.name_hi : varnaInfo.name,
      varnaSig: language === "hi" ? varnaInfo.significance_hi : varnaInfo.significance_en,
      nakshatraName: language === "hi" ? NAKSHATRA_NAMES_HI[nakIdx] : NAKSHATRA_NAMES[nakIdx],
      tithiName: language === "hi" ? tithiEntry.hi : tithiEntry.en,
      varaName: language === "hi" ? varaEntry.hi : varaEntry.en,
      longevityVerdict: summary.longevityVerdict,
    };
  }, [result, language]);

  const handlePrint = () => {
    window.print();
  };

  // Aspect ratio calculation
  const ratio = width > 0 ? (length / width).toFixed(2) : "1.00";

  const unitName = {
    yard: pick(language, "yd", "গজ", "गज"),
    feet: pick(language, "ft", "ফুট", "फुट"),
    meter: pick(language, "m", "মিটার", "मीटर"),
    hasta: pick(language, "cubits", "হাত", "हाथ"),
  }[unit];

  return (
    <div className="space-y-6 print:m-0 print:p-0">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-surface border border-amber-500/20 p-5 sm:p-6 shadow-sm print:hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 text-amber-900 dark:text-amber-300 px-3 py-1 text-xs font-bold border border-amber-400/30">
              <Building2 className="size-3.5" />
              <span>{t.ayadiTitle}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground">
              {t.ayadiSub}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl leading-relaxed">
              {language === "bn"
                ? "প্রাচীন সমরঙ্গণসূত্রধার, মানসার ও বাস্তুপ্রদীপের 'আয়াদি ষড়বর্গ' মতে ভবনের দৈর্ঘ্য-প্রস্থের সমন্বয়ে গঠিত ক্ষেত্রফল ও পরিসীমা থেকে ৮টি মূল অঙ্গ (আয়, ব্যয়, যোনি, বর্ণ, নক্ষত্র, তিথি, বার ও পরমায়ু) পরীক্ষা করা হয়। এর মূল লক্ষ্য: ধন যেন ঋণ অপেক্ষা সর্বদা অধিক হয় এবং পরমায়ু দীর্ঘ হয়।"
                : language === "hi"
                ? "समरांगणसूत्रधार एवं मानसार अनुसार भवन की लंबाई-चौड़ाई से 8 प्रमुख अंगों (आय, व्यय, योनि, वर्ण, नक्षत्र, तिथि, वार एवं परमायु) की गणना की जाती है।"
                : "According to classical Samaranganasutradhara & Manasara, 8 vital Vedic pillars (Aaya, Vyaya, Yoni, Varna, Tara, Tithi, Vara, and Longevity) are audited from dimensions to ensure Dhana > Vyaya and enduring prosperity."}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button
              type="button"
              variant="outline"
              onClick={handlePrint}
              className="text-xs font-bold flex items-center gap-1.5 rounded-xl border-stone-300 hover:bg-stone-100 cursor-pointer"
            >
              <Printer className="size-3.5 text-stone-600" />
              <span>{t.printAuditBtn}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Presets Bar */}
      <div className="rounded-2xl bg-surface border border-border p-4 shadow-2xs print:hidden space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">
          <Sliders className="size-3.5 text-amber-500" />
          <span>{t.quickPresetsTitle}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-surface-muted/50 hover:bg-amber-500/10 hover:border-amber-500/40 text-xs font-medium text-foreground transition-all cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Dimensions Card */}
      <div className="rounded-2xl bg-surface border border-border p-5 sm:p-6 shadow-sm space-y-5 print:border-none print:shadow-none print:p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
          <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Compass className="size-4 text-amber-500" />
            <span>{t.enterDimensions}</span>
            <span className="text-2xs font-mono px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600">
              Ratio 1:{ratio}
            </span>
          </h4>

          {/* Unit Toggle: Feet, Meter, Hasta, Yard */}
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-surface-muted border border-border/80 print:hidden">
            {(
              [
                { id: "feet", label: t.feetUnit },
                { id: "yard", label: language === "bn" ? "গজ (Yard)" : language === "hi" ? "गज (Yard)" : "Yard" },
                { id: "meter", label: t.meterUnit },
                { id: "hasta", label: t.hastaUnit },
              ] as const
            ).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUnit(u.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  unit === u.id
                    ? "bg-amber-500 text-amber-950 shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>

        {/* Owner Nakshatra for Tara Check */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
          <label className="font-semibold text-muted-foreground shrink-0">
            {language === "bn" ? "গৃহস্বামীর জন্ম/নাম নক্ষত্র (ঐচ্ছিক — তারা বিচারের জন্য):" : language === "hi" ? "गृहस्वामी का जन्म/नाम नक्षत्र (वैकल्पिक — तारा विचार हेतु):" : "Owner Birth/Name Nakshatra (Optional — Tara Check):"}
          </label>
          <select
            value={ownerNakshatra ?? ""}
            onChange={(e) => setOwnerNakshatra(e.target.value ? Number(e.target.value) : null)}
            className="bg-surface-muted/40 border border-border/80 rounded-xl px-3 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          >
            <option value="">
              {language === "bn" ? "স্বয়ংক্রিয় শাস্ত্রীয় তালিকা" : language === "hi" ? "शास्त्रीय मानक सूची" : "Standard Classical List"}
            </option>
            {NAKSHATRA_NAMES.map((enName, i) => (
              <option key={enName} value={i + 1}>
                {i + 1}. {language === "bn" ? NAKSHATRA_NAMES_BN[i] : language === "hi" ? NAKSHATRA_NAMES_HI[i] : enName}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 items-end">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-semibold text-muted-foreground">
                {t.lengthLabel(unit === "hasta" ? t.hastaUnit : unit === "meter" ? t.meterUnit : t.feetUnit)}
              </label>
              <span className="font-mono font-bold text-amber-700 dark:text-amber-400">{length}</span>
            </div>
            <input
              type="number"
              min="1"
              step="0.5"
              value={length}
              onChange={(e) => setLength(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-surface-muted/40 border border-border/80 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
            <input
              type="range"
              min="5"
              max="150"
              step="0.5"
              value={length}
              onChange={(e) => setLength(parseFloat(e.target.value) || 0)}
              className="w-full accent-amber-500 cursor-pointer print:hidden"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-semibold text-muted-foreground">
                {t.widthLabel(unit === "hasta" ? t.hastaUnit : unit === "meter" ? t.meterUnit : t.feetUnit)}
              </label>
              <span className="font-mono font-bold text-amber-700 dark:text-amber-400">{width}</span>
            </div>
            <input
              type="number"
              min="1"
              step="0.5"
              value={width}
              onChange={(e) => setWidth(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm rounded-xl bg-surface-muted/40 border border-border/80 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
            <input
              type="range"
              min="5"
              max="150"
              step="0.5"
              value={width}
              onChange={(e) => setWidth(parseFloat(e.target.value) || 0)}
              className="w-full accent-amber-500 cursor-pointer print:hidden"
            />
          </div>

          <div className="print:hidden">
            <Button
              type="button"
              onClick={handleCalculate}
              disabled={loading}
              className="w-full py-2.5 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 text-amber-950 shadow-sm cursor-pointer"
            >
              <Sparkles className="size-4 mr-1.5" />
              <span>{loading ? (language === "bn" ? "গণনা হচ্ছে..." : language === "hi" ? "गणना हो रही है..." : "Calculating...") : t.calculateAyadiBtn}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Result Presentation */}
      {result && (
        <div className="space-y-6">
          {/* Main Verdict & Score Banner */}
          <div
            className={`rounded-2xl border p-5 sm:p-7 shadow-sm space-y-5 transition-all ${
              result.is_auspicious
                ? "bg-gradient-to-br from-emerald-500/10 via-amber-500/5 to-surface border-emerald-500/40"
                : "bg-gradient-to-br from-rose-500/10 via-amber-500/5 to-surface border-rose-500/40"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-bold tracking-wider text-muted-foreground">
                    {t.calculatedAaya}
                  </span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-900 dark:text-amber-300">
                    No. {result.aaya_number}
                  </span>
                </div>
                <h4 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                  {view.aayaName}
                </h4>
              </div>

              {/* Score & Verdict Pill */}
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-2xs font-bold text-muted-foreground uppercase">{t.scoreLabel}</p>
                  <p className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">
                    {result.shadvarga_score ?? 85} / 100
                  </p>
                </div>
                <span
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold border ${
                    result.is_auspicious
                      ? "bg-emerald-500 text-white border-emerald-600 shadow-xs"
                      : "bg-rose-500 text-white border-rose-600 shadow-xs"
                  }`}
                >
                  {view.grade}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-medium">
              {view.verdict}
            </p>

            {/* Quick Dimensional Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-surface/80 border border-border/70 space-y-1">
                <p className="text-2xs text-muted-foreground flex items-center gap-1 font-medium">
                  <Layers className="size-3 text-amber-500" />
                  {t.totalArea}
                </p>
                <p className="text-sm font-extrabold text-foreground">
                  {result.area_sqft} sq ft
                  {result.area_hasta ? (
                    <span className="block text-3xs text-muted-foreground font-normal">
                      ≈ {result.area_hasta} {language === "bn" ? "বর্গহাত" : language === "hi" ? "वर्ग हाथ" : "sq hasta"}
                    </span>
                  ) : null}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-surface/80 border border-border/70 space-y-1">
                <p className="text-2xs text-muted-foreground flex items-center gap-1 font-medium">
                  <Ruler className="size-3 text-blue-500" />
                  {t.perimeterLabel}
                </p>
                <p className="text-sm font-extrabold text-foreground">
                  {result.perimeter_ft ?? (2 * (length + width))} ft
                  {result.perimeter_hasta ? (
                    <span className="block text-3xs text-muted-foreground font-normal">
                      ≈ {result.perimeter_hasta} {language === "bn" ? "হাত" : language === "hi" ? "हाथ" : "hasta"}
                    </span>
                  ) : null}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-surface/80 border border-border/70 space-y-1">
                <p className="text-2xs text-muted-foreground flex items-center gap-1 font-medium">
                  <TrendingUp className="size-3 text-emerald-500" />
                  {t.dhanaVsRina}
                </p>
                <p className="text-sm font-extrabold text-foreground">
                  <span className="text-emerald-700 dark:text-emerald-400">{result.dhana_score}</span> :{" "}
                  <span className="text-rose-700 dark:text-rose-400">{result.rina_score}</span>
                  {result.is_dhana_dominant && (
                    <span className="text-3xs text-emerald-700 dark:text-emerald-300 ml-1 font-bold">
                      ({t.goodStatus})
                    </span>
                  )}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-surface/80 border border-border/70 space-y-1">
                <p className="text-2xs text-muted-foreground flex items-center gap-1 font-medium">
                  <Clock className="size-3 text-amber-500" />
                  {t.longevity}
                </p>
                <p className="text-sm font-extrabold text-foreground">
                  {t.yearsSuffix(result.structure_longevity_years)}
                </p>
              </div>
            </div>

            {/* Best Facing Directions */}
            <div className="p-4 rounded-xl bg-surface/90 border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-foreground">
                  {t.idealDirections}
                </p>
                <p className="text-xs text-muted-foreground">
                  {language === "bn"
                    ? "এই অভিমুখের দরজাই এই আয়াতে সর্বাধিক সমৃদ্ধি ও শ্রী প্রদান করে।"
                    : language === "hi"
                    ? "इस दिशा के प्रवेश द्वार इस आय में सर्वाधिक समृद्धि प्रदान करते हैं।"
                    : "Entrances facing these cardinal zones yield maximum abundance."}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {view.bestDirections.map((dir, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-lg bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/30 text-xs font-bold"
                  >
                    {dir}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 2D Architectural Blueprint Diagram */}
          <div className="rounded-2xl bg-surface border border-border p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Maximize2 className="size-4 text-amber-500" />
                <span>{t.blueprintTitle}</span>
              </h4>
              <span className="text-xs text-muted-foreground font-mono">
                {result.length} × {result.width} {unitName}
              </span>
            </div>

            <div className="relative w-full h-64 sm:h-72 rounded-xl bg-stone-900 overflow-hidden border border-stone-800 flex items-center justify-center p-4">
              {/* Background Architectural Grid Pattern */}
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "radial-gradient(#fcd404 1px, transparent 1px), radial-gradient(#ffffff 1px, #0f172a 1px)",
                  backgroundSize: "20px 20px",
                  backgroundPosition: "0 0, 10px 10px",
                }}
              />

              {/* Cardinal Compass Markers */}
              <span className="absolute top-2 font-bold text-xs text-amber-400 font-mono tracking-wider">
                {language === "bn" ? "NORTH (উত্তর)" : language === "hi" ? "NORTH (उत्तर)" : "NORTH"}
              </span>
              <span className="absolute bottom-2 font-bold text-xs text-stone-400 font-mono tracking-wider">
                {language === "bn" ? "SOUTH (দক্ষিণ)" : language === "hi" ? "SOUTH (दक्षिण)" : "SOUTH"}
              </span>
              <span className="absolute left-2 font-bold text-xs text-stone-400 font-mono tracking-wider">
                {language === "bn" ? "WEST (পশ্চিম)" : language === "hi" ? "WEST (पश्चिम)" : "WEST"}
              </span>
              <span className="absolute right-2 font-bold text-xs text-amber-400 font-mono tracking-wider">
                {language === "bn" ? "EAST (পূর্ব)" : language === "hi" ? "EAST (पूर्व)" : "EAST"}
              </span>

              {/* 2D Plot Box */}
              <div
                className="relative border-2 border-amber-400/90 bg-amber-500/10 rounded-lg flex flex-col items-center justify-center shadow-lg transition-all"
                style={{
                  width: `${Math.min(Math.max((result.width / Math.max(result.length, result.width)) * 260, 140), 300)}px`,
                  height: `${Math.min(Math.max((result.length / Math.max(result.length, result.width)) * 200, 120), 220)}px`,
                }}
              >
                {/* Central Brahmasthan Marker */}
                <div className="size-3 rounded-full bg-amber-400 border-2 border-amber-950 animate-pulse" />
                <span className="text-3xs text-amber-300 font-bold mt-1 uppercase tracking-widest">
                  {language === "bn" ? "ব্রহ্মস্থান" : language === "hi" ? "ब्रह्मस्थान" : "BRAHMASTHAN"}
                </span>

                <div className="text-center mt-2">
                  <p className="text-xs font-bold text-white font-mono">
                    {result.area_sqft} sq ft
                  </p>
                  <p className="text-3xs text-amber-200">
                    {view.aayaName}
                  </p>
                </div>

                {/* Length & Width dimension annotations */}
                <span className="absolute -top-5 text-3xs font-mono text-amber-400 font-bold">
                  {pick(language, "W", "প্রস্থ", "चौ.")}: {result.width} {unitName}
                </span>
                <span className="absolute -left-12 top-1/2 -translate-y-1/2 text-3xs font-mono text-amber-400 font-bold -rotate-90">
                  {pick(language, "L", "দৈর্ঘ্য", "लं.")}: {result.length} {unitName}
                </span>
              </div>
            </div>
          </div>

          {/* Complete 8 Classical Shadvarga Pillars Grid */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Sparkles className="size-4 text-amber-500" />
              <span>
                {language === "bn"
                  ? "শাস্ত্রীয় অষ্ট-অঙ্গ বিশ্লেষণ (Classical 8 Shadvarga Pillars)"
                  : language === "hi"
                  ? "शास्त्रीय अष्ट-अंग विश्लेषण (Classical 8 Shadvarga Pillars)"
                  : "Classical 8 Shadvarga Pillars Analysis"}
              </span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* 1. Aaya */}
              <div className="card-surface p-4 rounded-xl border border-border/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">
                    {language === "bn" ? "১. আয় (Aaya)" : language === "hi" ? "1. आय (Aaya)" : "1. Aaya (Income Flow)"}
                  </span>
                  <span className="text-amber-600 font-mono">{result.aaya_number} / 8</span>
                </div>
                <h5 className="text-base font-bold text-foreground">{view.aayaName}</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">{view.aayaSig}</p>
              </div>

              {/* 2. Vyaya / Dhana */}
              <div className="card-surface p-4 rounded-xl border border-border/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">
                    {language === "bn" ? "২. ব্যয় ও ঋণ (Vyaya)" : language === "hi" ? "2. व्यय व ऋण (Vyaya)" : "2. Vyaya & Rina (Outflow)"}
                  </span>
                  <span className={result.is_dhana_dominant ? "text-emerald-600" : "text-rose-600"}>
                    {language === "bn"
                      ? result.is_dhana_dominant ? "উদ্বৃত্ত লাভ" : "ঘাটতি"
                      : language === "hi"
                      ? result.is_dhana_dominant ? "अधिशेष लाभ" : "घाटा"
                      : result.is_dhana_dominant ? "Surplus Gain" : "Deficit"}
                  </span>
                </div>
                <h5 className="text-base font-bold text-foreground">
                  {language === "bn"
                    ? `ধন ${result.dhana_score} : ঋণ ${result.rina_score}`
                    : language === "hi"
                    ? `धन ${result.dhana_score} : ऋण ${result.rina_score}`
                    : `Dhana ${result.dhana_score} : Rina ${result.rina_score}`}
                </h5>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {language === "bn"
                    ? result.is_dhana_dominant
                      ? "আয় ব্যয় অপেক্ষা অধিক হওয়ায় পরিবারের সঞ্চয় ও স্থাবর সম্পদে সমৃদ্ধি নিশ্চিত।"
                      : "ব্যয় সংখ্যা অধিক হওয়ায় অর্থ অপচয়ের ঝুঁকি রয়েছে। সামান্য মাপ বৃদ্ধি বাঞ্ছনীয়।"
                    : language === "hi"
                    ? result.is_dhana_dominant
                      ? "आय व्यय से अधिक होने के कारण परिवार की बचत और अचल संपत्ति में समृद्धि निश्चित है।"
                      : "व्यय संख्या अधिक होने के कारण धन अपव्यय का जोखिम है। माप में हल्का समायोजन श्रेष्ठ रहेगा।"
                    : result.is_dhana_dominant
                    ? "Since Dhana exceeds Vyaya, savings and immovable family wealth grow steadily."
                    : "Higher expenditure score risks resource drain. Slight dimensional adjustment is recommended."}
                </p>
              </div>

              {/* 3. Yoni */}
              <div className="card-surface p-4 rounded-xl border border-border/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">
                    {language === "bn" ? "৩. যোনি (Yoni)" : language === "hi" ? "3. योनि (Yoni)" : "3. Yoni (Orientation)"}
                  </span>
                  <span className="text-amber-600">{view.yoniDir}</span>
                </div>
                <h5 className="text-base font-bold text-foreground">{view.yoniName}</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">{view.yoniSig}</p>
              </div>

              {/* 4. Varna */}
              <div className="card-surface p-4 rounded-xl border border-border/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">
                    {language === "bn" ? "৪. বর্ণ (Varna)" : language === "hi" ? "4. वर्ण (Varna)" : "4. Varna (Temperament)"}
                  </span>
                  <span className="text-purple-600">
                    {language === "bn" ? "বৃত্তিমূলক শক্তি" : language === "hi" ? "वृत्ति ऊर्जा" : "Vastu Energy"}
                  </span>
                </div>
                <h5 className="text-base font-bold text-foreground">{view.varnaName}</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">{view.varnaSig}</p>
              </div>

              {/* 5. Tara / Nakshatra */}
              <div className="card-surface p-4 rounded-xl border border-border/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">
                    {language === "bn" ? "৫. নক্ষত্র (Building Tara)" : language === "hi" ? "5. नक्षत्र (Building Tara)" : "5. Building Nakshatra"}
                  </span>
                  <span className="text-blue-600 font-mono">{result.building_nakshatra_number} / 27</span>
                </div>
                <h5 className="text-base font-bold text-foreground">{view.nakshatraName}</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {language === "bn"
                    ? "ভবনের নিজস্ব বৈদিক নক্ষত্র। গৃহস্বামীর জন্ম নক্ষত্রের সাথে সম্প্রীতি রক্ষা করে।"
                    : language === "hi"
                    ? "भवन का अपना वैदिक नक्षत्र। यह गृहस्वामी के जन्म नक्षत्र के साथ सामंजस्य बनाए रखता है।"
                    : "The edifice's intrinsic Vedic Nakshatra, governing resonance with the homeowner's natal star."}
                </p>
              </div>

              {/* 6. Tithi */}
              <div className="card-surface p-4 rounded-xl border border-border/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">
                    {language === "bn" ? "৬. বাস্তু তিথি (Tithi)" : language === "hi" ? "6. वास्तु तिथि (Tithi)" : "6. Vastu Tithi (Lunar Day)"}
                  </span>
                  <span className="text-amber-600 flex items-center gap-1">
                    <Moon className="size-3" />
                    {result.tithi_number
                      ? `${language === "bn" ? "তিথি" : language === "hi" ? "तिथि" : "Tithi"} ${result.tithi_number}`
                      : language === "bn" ? "পূর্ণিমা" : language === "hi" ? "पूर्णिमा" : "Purnima"}
                  </span>
                </div>
                <h5 className="text-base font-bold text-foreground">{view.tithiName}</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {language === "bn"
                    ? "চন্দ্রকলার প্রভাবে গৃহে শুভ শক্তি ও স্নায়বিক স্থিরতা প্রদান করে।"
                    : language === "hi"
                    ? "चंद्र कला के प्रभाव से घर में शुभ ऊर्जा और मानसिक स्थिरता प्रदान करता है।"
                    : "Governs lunar harmony, peace of mind, and subtle pranic balance inside the residence."}
                </p>
              </div>

              {/* 7. Vara */}
              <div className="card-surface p-4 rounded-xl border border-border/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">
                    {language === "bn" ? "৭. বার ও দিনেশ (Vara)" : language === "hi" ? "7. वार व दिनेश (Vara)" : "7. Vara (Weekday Lord)"}
                  </span>
                  <span className="text-amber-600 flex items-center gap-1">
                    <Sun className="size-3" /> {language === "bn" ? "গ্রহাধিপতি" : language === "hi" ? "ग्रहाधिपति" : "Planetary Lord"}
                  </span>
                </div>
                <h5 className="text-base font-bold text-foreground">{view.varaName}</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {language === "bn"
                    ? "অধিপতি গ্রহের রশ্মি ভবনে প্রবেশ করে সুখ ও সমৃদ্ধি বিকশিত করে।"
                    : language === "hi"
                    ? "अधिपति ग्रह की सकारात्मक किरणें भवन में प्रवेश कर सुख और समृद्धि बढ़ाती हैं।"
                    : "Channels the governing weekday planet's ray to nourish harmony and growth."}
                </p>
              </div>

              {/* 8. Longevity */}
              <div className="card-surface p-4 rounded-xl border border-border/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">
                    {language === "bn" ? "৮. পরমায়ু (Longevity)" : language === "hi" ? "8. परमायु (Longevity)" : "8. Paramayu (Longevity)"}
                  </span>
                  <span className="text-emerald-600 font-mono">{t.yearsSuffix(result.structure_longevity_years)}</span>
                </div>
                <h5 className="text-base font-bold text-foreground">{view.longevityVerdict}</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {language === "bn"
                    ? "ভবনটির স্থায়িত্ব ও পারিবারিক প্রজন্মের ধারাবাহিক রক্ষাকবচ।"
                    : language === "hi"
                    ? "भवन का दीर्घकालिक स्थायित्व और परिवार की पीढ़ियों का रक्षा कवच।"
                    : "Indicates structural endurance and multi-generational family wellbeing."}
                </p>
              </div>
            </div>
          </div>

          {/* Complete Varga Checks (Vishwakarma Prakashika: 6 Shadvarga + 3 Additional) */}
          {result.varga_checks && result.varga_checks.length > 0 && (
            <div className="rounded-2xl bg-surface border border-border p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
                <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Star className="size-4 text-amber-500" />
                  <span>
                    {language === "bn"
                      ? `বিশ্বকর্মা প্রকাশিকা নববর্গ বিচার (ক্ষেত্রেফল ${result.kshetraphala ?? Math.round((result.area_sqft || 0) / 9)} বর্গগজ)`
                      : language === "hi"
                      ? `विश्वकर्मा प्रकाशिका नववर्ग विचार (क्षेत्रफल ${result.kshetraphala ?? Math.round((result.area_sqft || 0) / 9)} वर्ग गज)`
                      : `Vishwakarma Prakashika 9-Varga Audit (Kshetraphala: ${result.kshetraphala ?? Math.round((result.area_sqft || 0) / 9)} sq yds)`}
                  </span>
                </h4>
                {typeof result.shadvarga_good_count === "number" && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/30">
                    {result.shadvarga_good_count} / 6 {language === "bn" ? "ষড়বর্গ শুভ" : language === "hi" ? "षड्वर्ग शुभ" : "Shadvarga Good"}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.varga_checks.map((vc) => (
                  <div
                    key={vc.key}
                    className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                      vc.status === "good"
                        ? "bg-emerald-500/5 border-emerald-500/30"
                        : vc.status === "bad"
                        ? "bg-rose-500/5 border-rose-500/30"
                        : "bg-surface-muted/40 border-border/70"
                    }`}
                  >
                    <div>
                      <p className="text-2xs font-semibold text-muted-foreground">{vc.label}</p>
                      <p className="font-bold text-foreground mt-0.5">{vc.value}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-3xs font-bold uppercase ${
                        vc.status === "good"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : vc.status === "bad"
                          ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                          : "bg-stone-500/15 text-stone-600 dark:text-stone-300"
                      }`}
                    >
                      {vc.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Better Nearby Dimensions Finder */}
          {result.better_dimensions && result.better_dimensions.length > 0 && (
            <div className="rounded-2xl bg-emerald-500/5 border border-emerald-500/30 p-5 sm:p-6 space-y-3 print:hidden">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-600" />
                <span>
                  {language === "bn"
                    ? "অল্প পরিবর্তনে শ্রেষ্ঠতম বাস্তু পরিমাপ (এক-ক্লিকে প্রয়োগ করুন)"
                    : language === "hi"
                    ? "हल्के बदलाव से सर्वश्रेष्ठ वास्तु माप (एक क्लिक में लागू करें)"
                    : "Better Auspicious Dimensions Nearby (1-Click Apply)"}
                </span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {result.better_dimensions.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setLength(opt.length);
                      setWidth(opt.width);
                      vastuApi
                        .calculateAyadi({ length: opt.length, width: opt.width, unit, language, owner_nakshatra: ownerNakshatra })
                        .then((r) => r && setResult(r))
                        .catch(() => {});
                    }}
                    className="text-left p-3 rounded-xl bg-surface border border-emerald-500/30 hover:border-emerald-500 hover:bg-emerald-500/10 transition-all cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <span>{opt.length} × {opt.width} {unitName}</span>
                      <span>{opt.good_vargas}/6</span>
                    </div>
                    <p className="text-2xs text-muted-foreground leading-snug">{opt.text}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Architectural Rectification Engine */}
          {view.rectifications.length > 0 && (
            <div className="rounded-2xl bg-amber-500/5 border border-amber-500/30 p-5 sm:p-6 space-y-3">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                <ShieldCheck className="size-4 text-amber-600" />
                <span>{t.rectificationTitle}</span>
              </h4>
              <p className="text-xs text-muted-foreground">
                {language === "bn"
                  ? "বাস্তু স্থপতিদের ক্লাসিক্যাল সূত্র অনুসারে সামান্য কয়েক ইঞ্চি বা ফুট পরিবর্তনের মাধ্যমে সর্বোচ্চ শুভত্ব অর্জনের দিকনির্দেশনা:"
                  : language === "hi"
                  ? "शास्त्रीय वास्तु सूत्रों के अनुसार कुछ इंच या फुट के समायोजन से सर्वोच्च शुभता प्राप्त करने के निर्देश:"
                  : "Classical architectural guidance to achieve maximum auspiciousness through minor dimensional tuning:"}
              </p>
              <div className="space-y-2 pt-1">
                {view.rectifications.map((rec, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-foreground/90">
                    <ArrowRight className="size-3.5 text-amber-600 mt-0.5 shrink-0" />
                    <span className="leading-relaxed">{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gramarambha (City / Town Residence Compatibility per Essentials of Vastu) */}
          <div className="rounded-2xl bg-surface border border-border p-5 sm:p-6 space-y-4 print:hidden">
            <div className="border-b border-border/60 pb-3">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Building2 className="size-4 text-amber-500" />
                <span>
                  {language === "bn"
                    ? "গ্রামারম্ভ বিচার — আপনার নামের সাথে কোন শহর/গ্রাম বসবাসের জন্য শুভ?"
                    : language === "hi"
                    ? "ग्रामारंभ विचार — आपके नाम के साथ किस शहर/गाँव का वास्तु शुभ है?"
                    : "Gramarambha Audit — City & Town Compatibility (Essentials of Vastu)"}
                </span>
              </h4>
              <p className="text-xs text-muted-foreground mt-1">
                {language === "bn"
                  ? "কাকিনী, মুহূর্ত চিন্তামণি ও বাস্তু প্রদীপ অনুসারে ব্যক্তির নামের প্রথম অক্ষর এবং শহরের নামের প্রথম অক্ষরের ৮-বর্গ সমন্বয়ে শুভ ফল নির্ণয় করুন।"
                  : language === "hi"
                  ? "काकिनी, मुहूर्त चिंतामणि और वास्तु प्रदीप के अनुसार व्यक्ति व शहर के नाम के आद्य अक्षर से 8-वर्ग अनुकूलता जाँचें।"
                  : "Evaluates 8-Varga phonetic harmony (Kakini, Muhurta Chintamani, and Vastu Pradeepa) between resident name and city/town name."}
              </p>
            </div>

            <form onSubmit={handleCalculateGramarambha} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  {language === "bn" ? "আপনার নাম" : language === "hi" ? "आपका नाम" : "Resident Name"}
                </label>
                <input
                  type="text"
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-surface-muted/40 border border-border/80 text-foreground"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  {language === "bn" ? "শহর / গ্রামের নাম" : language === "hi" ? "शहर / गाँव का नाम" : "City / Town Name"}
                </label>
                <input
                  type="text"
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl bg-surface-muted/40 border border-border/80 text-foreground"
                />
              </div>
              <Button
                type="submit"
                disabled={gramLoading}
                className="w-full py-2.5 rounded-xl font-bold bg-amber-500 hover:bg-amber-600 text-amber-950 cursor-pointer"
              >
                {gramLoading
                  ? "..."
                  : language === "bn"
                  ? "শহর সামঞ্জস্য যাচাই করুন"
                  : language === "hi"
                  ? "शहर अनुकूलता जाँचें"
                  : "Check City Compatibility"}
              </Button>
            </form>

            {gramResult && (
              <div className="space-y-3 pt-2">
                <div
                  className={`p-4 rounded-xl border text-xs sm:text-sm space-y-1.5 ${
                    gramResult.overall_result === "favorable"
                      ? "bg-emerald-500/10 border-emerald-500/30"
                      : gramResult.overall_result === "unfavorable"
                      ? "bg-rose-500/10 border-rose-500/30"
                      : "bg-amber-500/10 border-amber-500/30"
                  }`}
                >
                  <p className="font-bold text-foreground">{gramResult.overall_verdict}</p>
                  <p className="text-2xs text-muted-foreground">
                    {gramResult.person_name}: {gramResult.person_varga} (<PlanetText>{gramResult.person_lord}</PlanetText>) · {gramResult.city_name}: {gramResult.city_varga} (<PlanetText>{gramResult.city_lord}</PlanetText>)
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {gramResult.methods.map((m, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-surface-muted/40 border border-border/80 space-y-1 text-xs">
                      <p className="font-bold text-foreground">{m.method_name}</p>
                      <p className="text-muted-foreground">{m.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Plot Slopes, Veedhi Shoola, Door Vedhas & Site Soil Tests (Essentials of Vastu) */}
          {plotGuide.length > 0 && (
            <div className="rounded-2xl bg-surface border border-border p-5 sm:p-6 space-y-4 print:hidden">
              <div className="border-b border-border/60 pb-3">
                <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Compass className="size-4 text-amber-500" />
                  <span>
                    {language === "bn"
                      ? "প্লটের ঢাল, বীথি শূল, ১৬ বেধ ও মাটি পরীক্ষা (Essentials of Vastu)"
                      : language === "hi"
                      ? "भूखंड ढलान, वीथी शूल, 16 वेध व भूमि परीक्षण (Essentials of Vastu)"
                      : "Plot Slope, Veedhi Shoola, 16 Vedhas & Site Soil Guide (Essentials of Vastu)"}
                  </span>
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {plotGuide.map((pg) => (
                  <div
                    key={pg.guide_id}
                    className={`p-4 rounded-xl border space-y-1.5 text-xs ${
                      pg.status === "auspicious"
                        ? "bg-emerald-500/5 border-emerald-500/30"
                        : pg.status === "inauspicious"
                        ? "bg-rose-500/5 border-rose-500/30"
                        : "bg-amber-500/5 border-amber-500/30"
                    }`}
                  >
                    <p className="font-bold text-foreground">{pg.name}</p>
                    <p className="text-muted-foreground leading-relaxed">{pg.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
