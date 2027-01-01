"use client";

import * as React from "react";
import {
  Sparkles,
  Sun,
  Moon,
  Flame,
  Compass,
  Shield,
  CheckCircle2,
  XCircle,
  Award,
  Layers,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { PlanetText } from "@/components/astro/planet-text";
import { Button } from "@/components/ui";
import { vastuApi } from "@/lib/api";
import { KundliDateInput, KundliTimeInput } from "@/components/astrology/birth-datetime-inputs";
import type { AstroVastuChartResponse, AstroVastuRule } from "@/types/vastu";
import type { AstrologyLanguage } from "@/types";
import { LoadNote } from "@/components/vastu/load-note";
import { VASTU_I18N } from "@/lib/vastu-translations";

const LOCAL_PLANETS_RULES: AstroVastuRule[] = [
  {
    planet_id: "sun",
    planet_name_bn: "রবি (Sun)",
    governing_direction: "East (পূর্ব দিক)",
    element: "Fire/Air (অগ্নি ও বায়ু)",
    importance_during_dasha_bn: "সূর্যের মহাদশায় পদোন্নতি, সরকারি সাহায্য, আত্মমর্যাদা ও পিতা-পুত্রের সম্পর্ক বজায় রাখতে পূর্ব দিক সক্রিয় রাখা বাধ্যতামূলক।",
    critical_dos_bn: ["পূর্ব দেওয়ালে ১২ ইঞ্চি পিতলের সূর্য টাঙান", "পূর্ব দিক সবসময় খোলা ও আলোকময় রাখুন", "সকালে সূর্য প্রণাম করুন"],
    critical_donts_bn: ["পূর্বে কোনো ভারী স্টোররুম বা আবর্জনা রাখবেন না", "পূর্বে টয়লেট বা অন্ধকার রাখবেন না"],
    talismanic_remedy_bn: "পূর্ব দেওয়ালে ৫ ফুট উচ্চতায় খাঁটি ব্রাস বা তামার সূর্যের প্রতিকৃতি স্থাপন করুন।",
  },
  {
    planet_id: "moon",
    planet_name_bn: "চন্দ্র (Moon)",
    governing_direction: "NW (উত্তর-পশ্চিম দিক)",
    element: "Air/Water (বায়ু ও জল)",
    importance_during_dasha_bn: "চন্দ্রের মহাদশায় মানসিক শান্তি, বিদেশযাত্রা, তরল অর্থ ও মাতার স্বাস্থ্য রক্ষায় উত্তর-পশ্চিম জোন ভারসাম্যপূর্ণ হওয়া আবশ্যক।",
    critical_dos_bn: ["উত্তর-পশ্চিমে সিলভার উইন্ডচাইম বা পারদ শিবলিঙ্গ রাখুন", "সাদা ফুল বা রূপার স্বস্তিক লাগান"],
    critical_donts_bn: ["উত্তর-পশ্চিমে অগ্নিতত্ত্ব বা গ্যাস ওভেন রাখবেন না", "অতিরিক্ত ভারী আলমারি রাখবেন না"],
    talismanic_remedy_bn: "উত্তর-পশ্চিম কোণে কাচের পাত্রে খাঁটি কর্পূর ও রূপার চাঁদের প্রতীক স্থাপন করুন।",
  },
  {
    planet_id: "mars",
    planet_name_bn: "মঙ্গল (Mars)",
    governing_direction: "South (দক্ষিণ দিক)",
    element: "Fire (অগ্নি)",
    importance_during_dasha_bn: "মঙ্গলের মহাদশায় সাহস, জমি-সম্পত্তি, ভ্রাতৃসুখ ও রক্ত সংবহনের সুস্থতায় দক্ষিণ দিক ও অগ্নিকোণ সক্রিয় রাখা প্রয়োজন।",
    critical_dos_bn: ["দক্ষিণ দেওয়ালে লাল রঙ বা লাল ঘোড়ার ছবি রাখুন", "অগ্নিকোণ পরিষ্কার রাখুন"],
    critical_donts_bn: ["দক্ষিণে আন্ডারগ্রাউন্ড ওয়াটার বা নীল রঙ রাখবেন না", "দক্ষিণ খোলা রেখে উত্তর বন্ধ করবেন না"],
    talismanic_remedy_bn: "দক্ষিণ দেওয়ালে উত্তরমূখী ১২টি তেজস্বী লাল ঘোড়ার প্রতিকৃতি স্থাপন করুন।",
  },
  {
    planet_id: "mercury",
    planet_name_bn: "বুধ (Mercury)",
    governing_direction: "North (উত্তর দিক)",
    element: "Water/Earth (জল ও বুধ)",
    importance_during_dasha_bn: "বুধের মহাদশায় ব্যবসা, বুদ্ধিদীপ্ত সিদ্ধান্ত, নতুন ক্লায়েন্ট ও তারল্য বৃদ্ধিতে উত্তর দিক সক্রিয় রাখা সর্বোত্তম।",
    critical_dos_bn: ["উত্তরে সবুজ মানিপ্ল্যান্ট ও পিতলের কুবের মূর্তি রাখুন", "উত্তর দিক খোলামেলা ও পরিষ্কার রাখুন"],
    critical_donts_bn: ["উত্তরে লাল/কমলা রঙ বা রান্নাঘরের বার্নার রাখবেন না", "উত্তরে ভারী লোহালক্কড় রাখবেন না"],
    talismanic_remedy_bn: "উত্তর দেওয়ালে একটি সমৃদ্ধ সবুজ বনের দৃশ্য বা পিতলের কুবের যন্ত্র স্থাপন করুন।",
  },
  {
    planet_id: "jupiter",
    planet_name_bn: "বৃহস্পতি (Jupiter)",
    governing_direction: "NE (উত্তর-পূর্ব / ঈশান)",
    element: "Water/Ether (জল ও আকাশ)",
    importance_during_dasha_bn: "বৃহস্পতির মহাদশায় উচ্চশিক্ষা, আধ্যাত্মিক জ্ঞান, সুসন্তান ও দীর্ঘস্থায়ী ভাগ্যোন্নয়নে ঈশান কোণ ১০০% পবিত্র থাকতে হবে।",
    critical_dos_bn: ["ঈশানে পূজা ঘর ও স্ফটিক মালা রাখুন", "হালকা হলুদ বা অফ-হোয়াইট রঙ রাখুন"],
    critical_donts_bn: ["ঈশানে জুতো, ডাস্টবিন, ভারী সিঁড়ি বা টয়লেট রাখবেন না", "ঈশানে রান্নাঘর রাখবেন না"],
    talismanic_remedy_bn: "ঈশান কোণে পিতলের পাত্রে পবিত্র গঙ্গাজল ও একটি কাঁচা হলুদ রাখুন।",
  },
  {
    planet_id: "venus",
    planet_name_bn: "শুক্র (Venus)",
    governing_direction: "SE (দক্ষিণ-পূর্ব / অগ্নিকোণ)",
    element: "Fire (অগ্নি)",
    importance_during_dasha_bn: "শুক্রের মহাদশায় বৈবাহিক সৌভাগ্য, লাক্সারি, নারী সঙ্গ ও নগদ অর্থের প্রাচুর্য পেতে দক্ষিণ-পূর্ব কোণ প্রজ্বলিত থাকা দরকার।",
    critical_dos_bn: ["দক্ষিণ-পূর্বে রান্নাঘর রাখুন এবং ১৫ ওয়াট লাল বাল্ব জ্বালান", "রুপোর পাত্রে চন্দন রাখুন"],
    critical_donts_bn: ["দক্ষিণ-পূর্বে জলের ট্যাপ, ওয়াশ বেসিন বা নীল রঙ রাখবেন না"],
    talismanic_remedy_bn: "দক্ষিণ-পূর্ব দেওয়ালে একটি জ্বলন্ত প্রদীপের চিত্র বা গোলাপী কোয়ার্টজ ক্রিস্টাল রাখুন।",
  },
  {
    planet_id: "saturn",
    planet_name_bn: "শনি (Saturn)",
    governing_direction: "West (পশ্চিম দিক)",
    element: "Space/Air (আকাশ ও বায়ু)",
    importance_during_dasha_bn: "শনির মহাদশায় কর্মক্ষেত্রে দীর্ঘস্থায়ী লাভ, ধৈর্য ও স্থায়িত্ব অর্জনের জন্য পশ্চিম দিক সুশৃঙ্খল থাকা আবশ্যক।",
    critical_dos_bn: ["পশ্চিমে ডাইনিং রুম বা অধ্যয়নের স্থান রাখুন", "ধাতব বা রূপালী আসবাব রাখুন"],
    critical_donts_bn: ["পশ্চিমে আবর্জনা বা লাল রঙের ছটা রাখবেন না", "পশ্চিম দিক নিচু করবেন না"],
    talismanic_remedy_bn: "পশ্চিম দিকে কালো ঘোড়ার নাল বা স্টেইনলেস স্টিল চক্র স্থাপন করুন।",
  },
  {
    planet_id: "rahu",
    planet_name_bn: "রাহু (Rahu)",
    governing_direction: "SSW (দক্ষিণ-দক্ষিণ-পশ্চিম / বিসর্জন জোন)",
    element: "Earth (পৃথিবী)",
    importance_during_dasha_bn: "রাহুর মহাদশায় আকস্মিক বিভ্রান্তি, আইনি ঝামেলা ও অপ্রয়োজনীয় খরচ এড়াতে দক্ষিণ-দক্ষিণ-পশ্চিম (SSW) বিসর্জন জোন পরিষ্কার ও সঠিকভাবে ব্যবহার করা জরুরি।",
    critical_dos_bn: ["SSW জোনে টয়লেট বা ডাস্টবিন রাখা উপযুক্ত", "SSW জোন নিয়মিত পরিষ্কার রাখুন ও অপ্রয়োজনীয় জিনিস বিসর্জন দিন", "হলুদ বা মাটির রঙ ব্যবহার করুন"],
    critical_donts_bn: ["SSW জোনে শোবার ঘর, লকার বা পড়ার টেবিল রাখবেন না", "SSW জোনে পূজা ঘর রাখবেন না"],
    talismanic_remedy_bn: "SSW জোনে লকার বা শোবার ঘর থাকলে মেঝের খাঁজে ৪ মিমি লেড (সিসা) স্ট্রিপ বসিয়ে জোনটি সিল করুন।",
  },
  {
    planet_id: "ketu",
    planet_name_bn: "কেতু (Ketu)",
    governing_direction: "NNE (উত্তর-উত্তর-পূর্ব / স্বাস্থ্য জোন)",
    element: "Water (জল)",
    importance_during_dasha_bn: "কেতুর মহাদশায় রোগ প্রতিরোধ ক্ষমতা, আরোগ্য ও আত্মিক জাগরণের জন্য উত্তর-উত্তর-পূর্ব (NNE) স্বাস্থ্য জোন হালকা, পরিষ্কার ও বাধামুক্ত রাখা উচিত।",
    critical_dos_bn: ["NNE জোনে পরিবারের ওষুধ ও তুলসী রাখুন", "NNE জোনে ধ্যান বা প্রার্থনার স্থান রাখুন"],
    critical_donts_bn: ["NNE জোনে টয়লেট, ইনভার্টার বা ডাস্টবিন রাখবেন না", "NNE জোনে রান্নাঘর বা ভারী আবর্জনা রাখবেন না"],
    talismanic_remedy_bn: "NNE জোনে একটি জলের পাত্রে খাঁটি তুলসী পাতা রাখুন এবং জোনটি সর্বদা আলোকিত রাখুন।",
  },
];

const QUICK_CITIES = [
  { label: "Kolkata", lat: 22.5726, lon: 88.3639, tz: 5.5 },
  { label: "Delhi", lat: 28.6139, lon: 77.209, tz: 5.5 },
  { label: "Mumbai", lat: 19.076, lon: 72.8777, tz: 5.5 },
  { label: "Bengaluru", lat: 12.9716, lon: 77.5946, tz: 5.5 },
  { label: "Dhaka", lat: 23.8103, lon: 90.4125, tz: 6.0 },
  { label: "Chennai", lat: 13.0827, lon: 80.2707, tz: 5.5 },
  { label: "Ahmedabad", lat: 23.0225, lon: 72.5714, tz: 5.5 },
  { label: "London", lat: 51.5074, lon: -0.1278, tz: 0.0 },
];

const SIDDH_ASTRO_VASTU_SUTRAS = {
  en: [
    "Rule #441: Never store medicines in North-East (NE) — move medicine boxes to North-West (NW) or NNE for faster recovery.",
    "Rule #458: Heavy rooftop clutter damages Ketu + Saturn balance and drains domestic peace; keep roof NE/Center light.",
    "Rule #531–533: Clogged sewer at entrance blocks inflow; low false ceiling creates Rahu pressure; damp walls mirror Saturn + Moon affliction.",
    "Rule #536: Keeping an earthen clay piggy bank in the West (gains) zone steadily strengthens Saturn & wealth accumulation.",
  ],
  bn: [
    "সূত্র #৪৪১: ঈশান কোণে (NE) কখনোই ওষুধ রাখবেন না — আরোগ্যের জন্য ওষুধ NW বা NNE-তে সরিয়ে রাখুন।",
    "সূত্র #৪৫৮: ছাদে ভারী জঞ্জাল রাখলে কেতু+শনি পীড়িত হয় ও পারিবারিক শান্তি নষ্ট হয়; ছাদ পরিষ্কার রাখুন।",
    "সূত্র #৫৩১–৫৩৩: প্রবেশদ্বারে আটকে থাকা ড্রেন অর্থপ্রবাহ রোধ করে; অতিরিক্ত নিচু ফলস সিলিং রাহু দোষ ও স্যাঁতসেঁতে দেওয়াল শনি+চন্দ্র দোষ তৈরি করে।",
    "সূত্র #৫৩৬: পশ্চিম দিকে একটি মাটির ভাঁড় (গোল্লা) রাখলে শনি ও লাভের ঘর শক্তিশালী হয়ে স্থায়ী সঞ্চয় বাড়ে।",
  ],
  hi: [
    "सूत्र #441: ईशान कोण (NE) में दवाइयाँ न रखें — शीघ्र स्वास्थ्य लाभ हेतु इन्हें NW या NNE में रखें।",
    "सूत्र #458: छत पर भारी कबाड़ केतु+शनि को पीड़ित करता है; छत का ईशान व केंद्र भाग हल्का रखें।",
    "सूत्र #531–533: प्रवेश द्वार पर अवरुद्ध नाली धन प्रवाह रोकती है; बहुत नीची फॉल्स सीलिंग राहु दोष व सीलन वाली दीवारें शनि+चंद्र दोष बनाती हैं।",
    "सूत्र #536: पश्चिम दिशा में मिट्टी की गुल्लक रखने से शनि व लाभ भाव मजबूत होकर बचत बढ़ती है।",
  ],
};

interface AstroVastuProps {
  language?: AstrologyLanguage;
}

export function AstroVastu({ language = "bn" }: AstroVastuProps) {
  const t = VASTU_I18N[language] || VASTU_I18N.en;
  const [rules, setRules] = React.useState<AstroVastuRule[]>(LOCAL_PLANETS_RULES);
  const [activePlanet, setActivePlanet] = React.useState<string>("rahu");
  const [loaded, setLoaded] = React.useState<{ language: AstrologyLanguage; failed: boolean } | null>(null);

  // Birth Chart Astro-Vastu Synergy state
  const [birthDate, setBirthDate] = React.useState("1992-05-15");
  const [birthTime, setBirthTime] = React.useState("09:30");
  const [cityIdx, setCityIdx] = React.useState(0);
  const [chartResult, setChartResult] = React.useState<AstroVastuChartResponse | null>(null);
  const [chartLoading, setChartLoading] = React.useState(false);

  React.useEffect(() => {
    vastuApi
      .getAstroVastuRules(undefined, language)
      .then((res) => {
        if (!res?.length) throw new Error("empty rules");
        setRules(res);
        setLoaded({ language, failed: false });
      })
      .catch(() => setLoaded({ language, failed: true }));
  }, [language]);

  // The built-in rules are Bangla only, so other languages wait for the server.
  const current = loaded?.language === language ? loaded : null;
  const ready = language === "bn" || (current !== null && !current.failed);

  const handleAnalyzeChart = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = QUICK_CITIES[cityIdx] || QUICK_CITIES[0];
    const [year, month, day] = birthDate.split("-").map(Number);
    const [hour, minute] = birthTime.split(":").map(Number);
    if (!year || !month || !day) return;
    setChartLoading(true);
    try {
      const res = await vastuApi.astroVastuChart(
        {
          year,
          month,
          day,
          hour: hour || 0,
          minute: minute || 0,
          second: 0,
          latitude: c.lat,
          longitude: c.lon,
          timezone: c.tz,
        },
        language
      );
      if (res) {
        setChartResult(res);
        toast.success(
          language === "bn"
            ? "কুণ্ডলী অ্যাস্ট্রো-বাস্তু বিশ্লেষণ সম্পন্ন হয়েছে!"
            : language === "hi"
            ? "कुंडली एस्ट्रो-वास्तु विश्लेषण पूर्ण हुआ!"
            : "Birth Chart Astro-Vastu analysis complete!"
        );
      }
    } catch {
      toast.error(
        language === "bn"
          ? "কুণ্ডলী বিশ্লেষণ ব্যর্থ হয়েছে।"
          : language === "hi"
          ? "कुंडली विश्लेषण में त्रुटि।"
          : "Failed to analyze birth chart."
      );
    } finally {
      setChartLoading(false);
    }
  };

  const selectedRule = ready ? rules.find((r) => r.planet_id === activePlanet) || rules[0] : null;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-surface border border-indigo-500/20 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 text-indigo-900 dark:text-indigo-300 px-3 py-1 text-xs font-bold border border-indigo-400/30">
              <Sparkles className="size-3.5" />
              <span>
                {language === "bn"
                  ? "অ্যাস্ট্রো-বাস্তু সাইনার্জি ইঞ্জিন (Astro-Vastu Synergy)"
                  : language === "hi"
                  ? "एस्ट्रो-वास्तु कुण्डली तालमेल"
                  : "Astro-Vastu Synergy Engine"}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-foreground">
              {language === "bn"
                ? "আপনার বর্তমান মহাদশার গ্রহ অনুসারে ঘরের সক্রিয় কোণ ব্যালেন্স করুন"
                : language === "hi"
                ? "अपनी महादशा ग्रह अनुसार घर के सक्रिय वास्तु कोण को संतुलित करें"
                : "Align Your House Directions with Your Active Planetary Dasha"}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
              {language === "bn"
                ? "দীপক রাজপুতের অ্যাডভান্সড বাস্তু ম্যানুয়াল (অধ্যায় ৬) অনুসারে একই বাড়ি সব মানুষের ওপর সমান ফল দেয় না। যে গ্রহের মহাদশা চলমান, সেই গ্রহের সংশ্লিষ্ট দিক সবচেয়ে বেশি সক্রিয় হয়ে ওঠে।"
                : language === "hi"
                ? "दीपक राजपूत वास्तु नियमावली (अध्याय 6) अनुसार कुंडली की महादशा का ग्रह घर की संबंधित दिशा को सक्रिय करता है।"
                : "According to Deepak Rajput's Advanced Vastu manual (Chapter 6), a house affects each native differently depending on their active Mahadasha planet."}
            </p>
          </div>
        </div>
      </div>

      {/* Personal Birth-Chart AstroVastu Element Balance (Deepak Rajput Ch.6) */}
      <div className="rounded-2xl bg-surface border border-border p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="border-b border-border/60 pb-3">
          <h4 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
            <Compass className="size-4 text-indigo-500" />
            <span>
              {language === "bn"
                ? "জন্মকুণ্ডলী থেকে ৪-তত্ত্ব বাস্তু ব্যালেন্স ও চলমান দশা (Deepak Rajput Ch.6)"
                : language === "hi"
                ? "जन्मकुंडली से 4-तत्व वास्तु संतुलन व वर्तमान दशा (Deepak Rajput Ch.6)"
                : "Personal Birth Chart 4-Element Vastu & Active Dasha Analyzer"}
            </span>
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            {language === "bn"
              ? "জন্মতারিখ, সময় ও শহর দিন — আপনার কুণ্ডলীর অগ্নি, পৃথিবী, বায়ু ও জল তত্ত্বের শতাংশ (<৬০% দুর্বল) এবং বর্তমান মহাদশা-অন্তর্দশার বাস্তু প্রতিকার জানুন।"
              : language === "hi"
              ? "जन्म तिथि, समय व शहर चुनें — कुंडली के अग्नि, पृथ्वी, वायु व जल तत्वों का प्रतिशत और वर्तमान महादशा के वास्तु उपाय जानें।"
              : "Enter birth details to calculate Fire, Earth, Air & Water zodiac occupancy percentages, weak house zones to boost (<60%), and running Mahadasha rules."}
          </p>
        </div>

        <form onSubmit={handleAnalyzeChart} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground block">
              {language === "bn" ? "জন্মতারিখ" : language === "hi" ? "जन्म तिथि" : "Birth Date"}
            </label>
            <KundliDateInput
              compact
              value={birthDate}
              onChange={setBirthDate}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground block">
              {language === "bn" ? "জন্মসময়" : language === "hi" ? "जन्म समय" : "Birth Time"}
            </label>
            <KundliTimeInput
              compact
              showSeconds={false}
              value={birthTime}
              onChange={setBirthTime}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">
              {language === "bn" ? "জন্মস্থান" : language === "hi" ? "जन्म स्थान" : "Birth City"}
            </label>
            <select
              value={cityIdx}
              onChange={(e) => setCityIdx(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs rounded-xl bg-surface-muted/40 border border-border/80 text-foreground"
            >
              {QUICK_CITIES.map((c, idx) => (
                <option key={c.label} value={idx}>{c.label}</option>
              ))}
            </select>
          </div>
          <Button
            type="submit"
            disabled={chartLoading}
            className="w-full py-2.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
          >
            {chartLoading
              ? "..."
              : language === "bn"
              ? "কুণ্ডলী বাস্তু বিশ্লেষণ"
              : language === "hi"
              ? "कुंडली वास्तु विश्लेषण"
              : "Analyze My Chart Vastu"}
          </Button>
        </form>

        {chartResult && (
          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 space-y-1.5 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-2 font-bold text-indigo-800 dark:text-indigo-300">
                <span>Mahadasha: <PlanetText>{chartResult.mahadasha_lord}</PlanetText></span>
                {chartResult.antardasha_lord && <span>• Antardasha: <PlanetText>{chartResult.antardasha_lord}</PlanetText></span>}
                {chartResult.lagna_lord && (
                  <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-2xs">
                    Lagna Lord: <PlanetText>{chartResult.lagna_lord}</PlanetText>
                  </span>
                )}
                {chartResult.bhagya_lord && (
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-2xs">
                    9th Bhagyesh: <PlanetText>{chartResult.bhagya_lord}</PlanetText>
                  </span>
                )}
              </div>
              <p className="text-foreground font-medium">{chartResult.summary}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {chartResult.elements.map((el) => (
                <div
                  key={el.element}
                  className={`p-3.5 rounded-xl border space-y-2 text-xs ${
                    el.status === "weak"
                      ? "bg-rose-500/5 border-rose-500/30"
                      : "bg-emerald-500/5 border-emerald-500/30"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>{el.label}</span>
                    <span className={el.status === "weak" ? "text-rose-600" : "text-emerald-600"}>
                      {el.percent.toFixed(0)}% ({el.status})
                    </span>
                  </div>
                  <div className="text-2xs text-muted-foreground">
                    Zones: {el.zones.join(", ")}
                  </div>
                  {el.remedies.length > 0 && (
                    <ul className="space-y-1 text-2xs text-foreground/90 pt-1 border-t border-border/50">
                      {el.remedies.slice(0, 2).map((rem, i) => (
                        <li key={i}>• {rem}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            {chartResult.method_note && (
              <p className="text-2xs text-muted-foreground">{chartResult.method_note}</p>
            )}
          </div>
        )}
      </div>

      {/* Planetary Selector Buttons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {(ready ? rules : []).map((rule) => {
          const isSelected = rule.planet_id === activePlanet;
          return (
            <button
              key={rule.planet_id}
              onClick={() => setActivePlanet(rule.planet_id)}
              type="button"
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                isSelected
                  ? "bg-indigo-600 text-white border-indigo-700 shadow-sm scale-102"
                  : "bg-surface border-border/80 text-muted-foreground hover:text-foreground hover:bg-surface-muted"
              }`}
            >
              <span><PlanetText>{rule.planet_name_bn}</PlanetText></span>
              <span className="text-3xs opacity-75 font-normal">({rule.governing_direction.split(" ")[0]})</span>
            </button>
          );
        })}
      </div>

      {!ready && <LoadNote language={language} failed={current?.failed ?? false} />}

      {/* Detailed Planetary Guidance Card */}
      {selectedRule && (
        <div className="rounded-2xl bg-surface border border-border p-5 sm:p-7 space-y-6 shadow-sm">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4">
            <div className="space-y-1">
              <span className="text-xs uppercase tracking-wider text-indigo-800 dark:text-indigo-300 font-bold">
                {t.activePlanetZone}
              </span>
              <h4 className="text-xl sm:text-2xl font-extrabold text-foreground">
                <PlanetText>{selectedRule.planet_name_bn}</PlanetText>
              </h4>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="px-3.5 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-900 dark:text-indigo-300 font-extrabold text-xs sm:text-sm shadow-2xs">
                {selectedRule.governing_direction}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-surface-muted border border-border text-muted-foreground text-xs font-semibold">
                {selectedRule.element}
              </span>
            </div>
          </div>

          {/* Dasha Importance */}
          <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20 space-y-2">
            <p className="text-xs font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
              <Sparkles className="size-3.5" />
              {t.dashaSignificance}
            </p>
            <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-medium">
              {selectedRule.importance_during_dasha_bn}
            </p>
          </div>

          {/* Critical DOs and DONTs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* DOs */}
            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/25 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs uppercase tracking-wider">
                <CheckCircle2 className="size-4" />
                <span>{t.criticalDos}</span>
              </div>
              <ul className="space-y-2">
                {selectedRule.critical_dos_bn.map((item, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-foreground/90 flex items-start gap-2">
                    <span className="size-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* DONTs */}
            <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/25 space-y-3">
              <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold text-xs uppercase tracking-wider">
                <XCircle className="size-4" />
                <span>{t.criticalDonts}</span>
              </div>
              <ul className="space-y-2">
                {selectedRule.critical_donts_bn.map((item, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-foreground/90 flex items-start gap-2">
                    <span className="size-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Talismanic Remedy */}
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
            <Award className="size-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                {t.talismanicRemedy}
              </p>
              <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-semibold">
                {selectedRule.talismanic_remedy_bn}
              </p>
            </div>
          </div>

          {/* Siddh Jyotish Sutra §2 Home Astro-Vastu Sutras */}
          <div className="p-4 rounded-xl bg-surface-muted/50 border border-border/70 space-y-2">
            <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Layers className="size-3.5 text-indigo-500" />
              <span>
                {language === "bn"
                  ? "সিদ্ধ জ্যোতিষ সূত্র — গৃহ ও গ্রহ অ্যাস্ট্রো-বাস্তু"
                  : language === "hi"
                  ? "सिद्ध ज्योतिष सूत्र — गृह व ग्रह एस्ट्रो-वास्तु"
                  : "Classical Siddh Sutras — Astro-Vastu Home Balance"}
              </span>
            </p>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              {(SIDDH_ASTRO_VASTU_SUTRAS[language] || SIDDH_ASTRO_VASTU_SUTRAS.en).map((sutra, idx) => (
                <li key={idx}>• {sutra}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
