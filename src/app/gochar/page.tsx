"use client";

import * as React from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Globe2,
  Orbit,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  User,
  XCircle,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { BirthPlaceField, type SelectedPlace } from "@/components/astrology/birth-place-field";
import { GocharSection } from "@/components/astrology/gochar-section";
import { KundliDiamondChart } from "@/components/astrology/kundli-diamond-chart";
import { useAuth } from "@/providers/auth-provider";
import { useProfile } from "@/hooks/use-profile";
import { astrologyApi } from "@/lib/api";
import { FeaturePdfButton } from "@/components/reports/feature-pdf-button";
import { endpoints } from "@/lib/api/endpoints";
import { useLanguage } from "@/providers/language-provider";
import type {
  AyanamsaType,
  ChartStyleType,
  KundliCalculatePayload,
  LiveGocharPlanetItem,
  LiveGocharResult,
  UserProfile,
  UserPublic,
} from "@/types";

const RASHI_OPTIONS: Array<{ value: number; en: string; bn: string; hi: string }> = [
  { value: 1, en: "1. Aries (Mesha)", bn: "১. মেষ (Aries)", hi: "1. मेष (Aries)" },
  { value: 2, en: "2. Taurus (Vrishabha)", bn: "২. বৃষ (Taurus)", hi: "2. वृषभ (Taurus)" },
  { value: 3, en: "3. Gemini (Mithuna)", bn: "৩. মিথুন (Gemini)", hi: "3. मिथुन (Gemini)" },
  { value: 4, en: "4. Cancer (Karka)", bn: "৪. কর্কট (Cancer)", hi: "4. कर्क (Cancer)" },
  { value: 5, en: "5. Leo (Simha)", bn: "৫. সিংহ (Leo)", hi: "5. सिंह (Leo)" },
  { value: 6, en: "6. Virgo (Kanya)", bn: "৬. কন্যা (Virgo)", hi: "6. कन्या (Virgo)" },
  { value: 7, en: "7. Libra (Tula)", bn: "৭. তুলা (Libra)", hi: "7. तुला (Libra)" },
  { value: 8, en: "8. Scorpio (Vrishchika)", bn: "৮. বৃশ্চিক (Scorpio)", hi: "8. वृश्चिक (Scorpio)" },
  { value: 9, en: "9. Sagittarius (Dhanu)", bn: "৯. ধনু (Sagittarius)", hi: "9. धनु (Sagittarius)" },
  { value: 10, en: "10. Capricorn (Makara)", bn: "১০. মকর (Capricorn)", hi: "10. मकर (Capricorn)" },
  { value: 11, en: "11. Aquarius (Kumbha)", bn: "১১. কুম্ভ (Aquarius)", hi: "11. कुंभ (Aquarius)" },
  { value: 12, en: "12. Pisces (Meena)", bn: "১২. মীন (Pisces)", hi: "12. मीन (Pisces)" },
];

const NAKSHATRA_OPTIONS: Array<{ value: number; en: string; bn: string; hi: string }> = [
  { value: 0, en: "1. Ashwini", bn: "১. অশ্বিনী", hi: "1. अश्विनी" },
  { value: 1, en: "2. Bharani", bn: "২. ভরণী", hi: "2. भरणी" },
  { value: 2, en: "3. Krittika", bn: "৩. কৃত্তিকা", hi: "3. कृत्तिका" },
  { value: 3, en: "4. Rohini", bn: "৪. রোহিণী", hi: "4. रोहिणी" },
  { value: 4, en: "5. Mrigashira", bn: "৫. মৃগশিরা", hi: "5. मृगशिरा" },
  { value: 5, en: "6. Ardra", bn: "৬. আর্দ্রা", hi: "6. आर्द्रा" },
  { value: 6, en: "7. Punarvasu", bn: "৭. পুনর্বসু", hi: "7. पुनर्वसु" },
  { value: 7, en: "8. Pushya", bn: "৮. পুষ্যা", hi: "8. पुष्य" },
  { value: 8, en: "9. Ashlesha", bn: "৯. অশ্লেষা", hi: "9. आश्लेषा" },
  { value: 9, en: "10. Magha", bn: "১০. মঘা", hi: "10. मघा" },
  { value: 10, en: "11. Purva Phalguni", bn: "১১. পূর্বফল্গুনী", hi: "11. पूर्व फाल्गुनी" },
  { value: 11, en: "12. Uttara Phalguni", bn: "১২. উত্তরফল্গুনী", hi: "12. उत्तर फाल्गुनी" },
  { value: 12, en: "13. Hasta", bn: "১৩. হস্তা", hi: "13. हस्त" },
  { value: 13, en: "14. Chitra", bn: "১৪. চিত্রা", hi: "14. चित्रा" },
  { value: 14, en: "15. Swati", bn: "১৫. স্বাতী", hi: "15. स्वाति" },
  { value: 15, en: "16. Vishakha", bn: "১৬. বিশাখা", hi: "16. विशाखा" },
  { value: 16, en: "17. Anuradha", bn: "১৭. অনুরাধা", hi: "17. अनुराधा" },
  { value: 17, en: "18. Jyeshtha", bn: "১৮. জ্যেষ্ঠা", hi: "18. ज्येष्ठा" },
  { value: 18, en: "19. Mula", bn: "১৯. মূলা", hi: "19. मूल" },
  { value: 19, en: "20. Purva Ashadha", bn: "২০. পূর্বাষাঢ়া", hi: "20. पूर्वाषाढ़ा" },
  { value: 20, en: "21. Uttara Ashadha", bn: "২১. উত্তরাষাঢ়া", hi: "21. उत्तराषाढ़ा" },
  { value: 21, en: "22. Shravana", bn: "২২. শ্রবণা", hi: "22. श्रवण" },
  { value: 22, en: "23. Dhanishta", bn: "২৩. ধনিষ্ঠা", hi: "23. धनिष्ठा" },
  { value: 23, en: "24. Shatabhisha", bn: "২৪. শতভিষা", hi: "24. शतभिषा" },
  { value: 24, en: "25. Purva Bhadrapada", bn: "২৫. পূর্বভাদ্রপদ", hi: "25. पूर्वभाद्रपद" },
  { value: 25, en: "26. Uttara Bhadrapada", bn: "২৬. উত্তরভাদ্রপদ", hi: "26. उत्तरभाद्रपद" },
  { value: 26, en: "27. Revati", bn: "২৭. রেবতী", hi: "27. रेवती" },
];

const TIMEZONE_PRESETS = [
  { value: "Asia/Kolkata", label: "India (IST · Asia/Kolkata)" },
  { value: "Asia/Dhaka", label: "Bangladesh (BST · Asia/Dhaka)" },
  { value: "Asia/Kathmandu", label: "Nepal (NPT · Asia/Kathmandu)" },
  { value: "Asia/Dubai", label: "UAE / Dubai (GST · Asia/Dubai)" },
  { value: "Asia/Singapore", label: "Singapore (SGT · Asia/Singapore)" },
  { value: "Europe/London", label: "UK / London (Europe/London)" },
  { value: "America/New_York", label: "USA East (America/New_York)" },
  { value: "America/Los_Angeles", label: "USA West (America/Los_Angeles)" },
  { value: "Australia/Sydney", label: "Australia (Australia/Sydney)" },
];

const PLANET_LOCAL: Record<string, { bn: string; hi: string }> = {
  Sun: { bn: "সূর্য", hi: "सूर्य" },
  Moon: { bn: "চন্দ্র", hi: "चंद्र" },
  Mars: { bn: "মঙ্গল", hi: "मंगल" },
  Mercury: { bn: "বুধ", hi: "बुध" },
  Jupiter: { bn: "বৃহস্পতি", hi: "गुरु" },
  Venus: { bn: "শুক্র", hi: "शुक्र" },
  Saturn: { bn: "শনি", hi: "शनि" },
  Rahu: { bn: "রাহু", hi: "राहु" },
  Ketu: { bn: "কেতু", hi: "केतु" },
};

const AYANAMSA_OPTIONS = [
  { value: "lahiri", label: "Lahiri (Chitrapaksha)" },
  { value: "krishnamurti", label: "KP (Krishnamurti)" },
  { value: "bv_raman", label: "BV Raman" },
  { value: "yukteshwar", label: "Sri Yukteshwar" },
  { value: "suryasiddhanta", label: "Surya Siddhanta" },
  { value: "true_pushya", label: "True Pushya" },
];

const CHART_STYLE_OPTIONS: Array<{
  value: "north" | "south" | "east" | "wheel";
  en: string;
  bn: string;
  hi: string;
}> = [
  { value: "north", en: "North Indian (Diamond)", bn: "উত্তর ভারতীয় (ডায়মন্ড)", hi: "उत्तर भारतीय (डायमंड)" },
  { value: "south", en: "South Indian (Square)", bn: "দক্ষিণ ভারতীয় (বর্গ)", hi: "दक्षिण भारतीय (चौकोर)" },
  { value: "east", en: "East Indian (Bengali)", bn: "পূর্ব ভারতীয় (বাংলা ছক)", hi: "पूर्वी भारतीय (बंगाली)" },
  { value: "wheel", en: "Western Wheel", bn: "পশ্চিমা চক্র (Wheel)", hi: "पाश्चात्य चक्र (Wheel)" },
];

const UI = {
  en: {
    badge: "Live NASA JPL Ephemeris • Real-Time Planetary Transit",
    title: "Live Gochar (Planetary Transit Today)",
    subtitle:
      "Real-time positions of all 9 Grahas in the zodiac right now — exact degrees (DMS), Nakshatra & Pada, upcoming sign ingresses, and optional Janma Rashi Gochar & Vedha.",
    date: "Date",
    time: "Time",
    liveNow: "Live Now",
    rashiLabel: "Your Janma Rashi (Optional)",
    kaalpurush: "All Signs (Kaalpurush / Aries Asc)",
    ayanamsa: "Ayanamsa",
    chartStyle: "Chart Style",
    chartTitleKaal: "Live Gochar Chart (Kaalpurush)",
    chartTitleRashi: "Chandra Gochar Chart",
    fullKundliCta: "Full Lagna + Chandra Gochar & 337-Bindu Ashtakavarga in Kundli",
    openKundli: "Open Kundli",
    durationsTitle: "Typical Sign Stay Durations",
    durations: [
      { planet: "Saturn (Shani)", span: "~2.5 Years / sign" },
      { planet: "Rahu & Ketu", span: "~18 Months / sign" },
      { planet: "Jupiter (Guru)", span: "~1 Year / sign" },
      { planet: "Mars (Mangal)", span: "~45 Days / sign" },
      { planet: "Sun, Mercury, Venus", span: "~1 Month / sign" },
      { planet: "Moon (Chandra)", span: "~2.25 Days / sign" },
    ],
    tableTitle: "Live 9-Planet Positions (Graha Sthiti)",
    colPlanet: "Planet",
    colSign: "Sign",
    colDegree: "Degree (DMS)",
    colNakshatra: "Nakshatra / Pada",
    colMotion: "Motion (°/day)",
    colHouse: "House",
    colResult: "Gochar & Vedha",
    favourable: "Favourable",
    obstructed: "Vedha Obstructed",
    unfavourable: "Challenging",
    vedhaBy: "Vedha by",
    saturnTitle: "Saturn Sade Sati & Dhaiya Status",
    ingressTitle: "Upcoming Sign Ingresses (Next 6 Months)",
    loading: "Calculating live NASA JPL Ephemeris positions...",
    errorMsg: "Could not load live Gochar data.",
    retry: "Retry",
  },
  bn: {
    badge: "লাইভ নাসা জেপিএল এফিমেরিস • বর্তমান গ্রহ গোচর",
    title: "আজকের লাইভ গোচর চক্র (Live Planetary Transit)",
    subtitle:
      "এই মুহূর্তে আকাশে ৯টি গ্রহের সঠিক অবস্থান — ডিগ্রি (DMS), নক্ষত্র ও পদ, আসন্ন রাশি পরিবর্তন এবং জন্মরাশি অনুযায়ী ফলদীপিকা গোচর ও বেধ বিচার।",
    date: "তারিখ",
    time: "সময়",
    liveNow: "এখনকার সময়",
    rashiLabel: "আপনার জন্ম রাশি (ঐচ্ছিক)",
    kaalpurush: "সাধারণ গোচর (কালপুরুষ / মেষ)",
    ayanamsa: "আয়নংশ",
    chartStyle: "চার্ট স্টাইল",
    chartTitleKaal: "লাইভ গোচর চক্র (কালপুরুষ)",
    chartTitleRashi: "চন্দ্র গোচর চক্র",
    fullKundliCta: "লগ্ন + চন্দ্র গোচর এবং ৩৩৭-বিন্দু অষ্টকবর্গের জন্য জন্মকুণ্ডলি দেখুন",
    openKundli: "কুণ্ডলি দেখুন",
    durationsTitle: "গ্রহের রাশিতে অবস্থানের গড় সময়কাল",
    durations: [
      { planet: "শনি (Saturn)", span: "~২.৫ বছর / রাশি" },
      { planet: "রাহু ও কেতু", span: "~১৮ মাস / রাশি" },
      { planet: "বৃহস্পতি (Jupiter)", span: "~১ বছর / রাশি" },
      { planet: "মঙ্গল (Mars)", span: "~৪৫ দিন / রাশি" },
      { planet: "সূর্য, বুধ, শুক্র", span: "~১ মাস / রাশি" },
      { planet: "চন্দ্র (Moon)", span: "~২.২৫ দিন / রাশি" },
    ],
    tableTitle: "বর্তমান নবগ্রহ অবস্থান (গ্রহ স্থিতি)",
    colPlanet: "গ্রহ",
    colSign: "রাশি",
    colDegree: "ডিগ্রি (DMS)",
    colNakshatra: "নক্ষত্র ও পদ",
    colMotion: "গতি (°/দিন)",
    colHouse: "ভাব",
    colResult: "গোচর ও বেধ",
    favourable: "শুভ",
    obstructed: "বেধ যুক্ত",
    unfavourable: "প্রতিকূল",
    vedhaBy: "বেধ:",
    saturnTitle: "শনির সাড়ে সাতি ও ঢাইয়া অবস্থা",
    ingressTitle: "আসন্ন রাশি পরিবর্তন (আগামী ৬ মাস)",
    loading: "লাইভ নাসা জেপিএল এফিমেরিস গোচর গণনা করা হচ্ছে...",
    errorMsg: "লাইভ গোচর ডেটা লোড করা যায়নি।",
    retry: "আবার চেষ্টা করুন",
  },
  hi: {
    badge: "लाइव नासा जेपीएल एफ़ेमेरिस • वर्तमान ग्रह गोचर",
    title: "आज का लाइव गोचर चक्र (Live Planetary Transit)",
    subtitle:
      "इस समय आकाश में सभी 9 ग्रहों की सटीक स्थिति — अंश (DMS), नक्षत्र व पद, आगामी राशि परिवर्तन और आपकी चंद्र राशि के अनुसार फलदीपिका गोचर व वेध विचार।",
    date: "तिथि",
    time: "समय",
    liveNow: "अभी का समय",
    rashiLabel: "आपकी चंद्र राशि (वैकल्पिक)",
    kaalpurush: "सामान्य गोचर (कालपुरुष / मेष)",
    ayanamsa: "अयनांश",
    chartStyle: "चार्ट शैली",
    chartTitleKaal: "लाइव गोचर चक्र (कालपुरुष)",
    chartTitleRashi: "चंद्र गोचर चक्र",
    fullKundliCta: "पूर्ण लग्न + चंद्र गोचर और 337-बिंदु अष्टकवर्ग के लिए जन्म कुंडली देखें",
    openKundli: "कुंडली खोलें",
    durationsTitle: "ग्रहों के राशि परिवर्तन की अवधि",
    durations: [
      { planet: "शनि (Saturn)", span: "~2.5 वर्ष / राशि" },
      { planet: "राहु और केतु", span: "~18 माह / राशि" },
      { planet: "बृहस्पति (Jupiter)", span: "~1 वर्ष / राशि" },
      { planet: "मंगल (Mars)", span: "~45 दिन / राशि" },
      { planet: "सूर्य, बुध, शुक्र", span: "~1 माह / राशि" },
      { planet: "चंद्रमा (Moon)", span: "~2.25 दिन / राशि" },
    ],
    tableTitle: "वर्तमान नवग्रह स्थिति (Live Graha Sthiti)",
    colPlanet: "ग्रह",
    colSign: "राशि",
    colDegree: "अंश (DMS)",
    colNakshatra: "नक्षत्र / पद",
    colMotion: "गति (°/दिन)",
    colHouse: "भाव",
    colResult: "गोचर व वेध",
    favourable: "शुभ",
    obstructed: "वेध युक्त",
    unfavourable: "प्रतिकूल",
    vedhaBy: "वेध:",
    saturnTitle: "शनि साढ़े साती और ढैया स्थिति",
    ingressTitle: "आगामी राशि परिवर्तन (अगले 6 माह)",
    loading: "लाइव नासा जेपीएल एफ़ेमेरिस गोचर की गणना हो रही है...",
    errorMsg: "लाइव गोचर डेटा लोड नहीं हो सका।",
    retry: "पुनः प्रयास करें",
  },
} as const;

function getNowDateAndTime(): { date: string; time: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return { date: `${y}-${m}-${d}`, time: `${hh}:${mm}` };
}

export default function LiveGocharPage() {
  const { language } = useLanguage();
  const lang: "en" | "bn" | "hi" =
    language === "bn" || language === "hi" ? language : "en";
  const t = UI[lang];

  const { user, isSignedIn } = useAuth();
  const { data: profile } = useProfile({ enabled: isSignedIn });

  const [mode, setMode] = React.useState<"live" | "natal">("live");
  const [initialNow] = React.useState(getNowDateAndTime);
  const [transitDate, setTransitDate] = React.useState(initialNow.date);
  const [transitTime, setTransitTime] = React.useState(initialNow.time);
  const [timezoneName, setTimezoneName] = React.useState("Asia/Kolkata");
  const [showCitySearch, setShowCitySearch] = React.useState(false);
  const [liveCityPlace, setLiveCityPlace] = React.useState<SelectedPlace | null>(null);
  const [ayanamsa, setAyanamsa] = React.useState("lahiri");
  const [rashi, setRashi] = React.useState<number | null>(null);
  const [birthNakshatra, setBirthNakshatra] = React.useState<number | null>(null);
  const [chartStyle, setChartStyle] = React.useState<"north" | "east" | "south" | "wheel">("north");
  const [showAllIngresses, setShowAllIngresses] = React.useState(false);

  // Personal Birth Chart Gochar form state (for Dual Mode)
  const [name, setName] = React.useState("");
  const [gender, setGender] = React.useState<"male" | "female" | "other">("male");
  const [bDay, setBDay] = React.useState("15");
  const [bMonth, setBMonth] = React.useState("08");
  const [bYear, setBYear] = React.useState("1995");
  const [bHour, setBHour] = React.useState("10");
  const [bMin, setBMin] = React.useState("30");
  const [bPeriod, setBPeriod] = React.useState<"AM" | "PM">("AM");
  const [birthPlace, setBirthPlace] = React.useState<SelectedPlace | null>({
    place: "Kolkata",
    displayName: "Kolkata, West Bengal, India",
    latitude: 22.5726,
    longitude: 88.3639,
    timezoneName: "Asia/Kolkata",
    timezoneOffset: 5.5,
    timezoneLabel: "UTC+05:30",
    timezoneAbbreviation: "IST",
    isDst: false,
  });
  const [submittedNatalPayload, setSubmittedNatalPayload] = React.useState<KundliCalculatePayload | null>(null);
  const autoFilledRef = React.useRef(false);

  React.useEffect(() => {
    if (!isSignedIn || !profile || autoFilledRef.current) return;
    autoFilledRef.current = true;
    const p: UserProfile = profile;
    const u: UserPublic | null | undefined = user;
    const fullName =
      p.full_name ||
      [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(" ").trim() ||
      u?.full_name ||
      "";
    if (fullName) setName(fullName);
    if (p.gender) {
      const g = p.gender.toLowerCase();
      setGender(g === "female" ? "female" : g === "other" ? "other" : "male");
    }
    const b = p.birth;
    if (b?.date_of_birth) {
      const iso = b.date_of_birth.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (iso) {
        setBYear(iso[1]);
        setBMonth(iso[2].padStart(2, "0"));
        setBDay(iso[3].padStart(2, "0"));
      }
    }
    if (b?.time_of_birth) {
      const tm = b.time_of_birth.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?/i);
      if (tm) {
        const hRaw = parseInt(tm[1], 10);
        const minStr = tm[2];
        const per = tm[3]?.toUpperCase() as "AM" | "PM" | undefined;
        if (per) {
          setBHour(String(hRaw).padStart(2, "0"));
          setBMin(minStr);
          setBPeriod(per);
        } else {
          setBPeriod(hRaw >= 12 ? "PM" : "AM");
          const h12 = hRaw > 12 ? hRaw - 12 : hRaw === 0 ? 12 : hRaw;
          setBHour(String(h12).padStart(2, "0"));
          setBMin(minStr);
        }
      }
    }
    const pName = b?.place || [b?.city, b?.state, b?.country].filter(Boolean).join(", ");
    if (pName && b?.latitude != null && b?.longitude != null) {
      const tzOff = b.timezone_offset ?? b.timezone;
      setBirthPlace({
        place: b.place || pName,
        displayName: pName,
        latitude: Number(b.latitude),
        longitude: Number(b.longitude),
        timezoneName: (b as { timezone_name?: string | null }).timezone_name ?? "Asia/Kolkata",
        timezoneOffset: tzOff != null ? Number(tzOff) : 5.5,
        timezoneLabel: null,
        timezoneAbbreviation: null,
        isDst: false,
      });
    }
  }, [isSignedIn, profile, user]);

  const { data, isLoading, isFetching, error, refetch } = useQuery<LiveGocharResult>({
    queryKey: [
      "live-gochar",
      transitDate,
      transitTime,
      timezoneName,
      ayanamsa,
      rashi,
      birthNakshatra,
      lang,
    ],
    queryFn: () =>
      astrologyApi.getLiveGochar({
        transit_date: transitDate,
        transit_time: transitTime,
        timezone_name: timezoneName,
        ayanamsa,
        rashi,
        birth_nakshatra: birthNakshatra,
        language: lang,
        ingress_days: 180,
      }),
    enabled: mode === "live",
    placeholderData: keepPreviousData,
  });

  const handleLiveNow = () => {
    const now = getNowDateAndTime();
    setTransitDate(now.date);
    setTransitTime(now.time);
  };

  const pickLang = (en: string, bn: string, hi: string) =>
    lang === "bn" ? bn || en : lang === "hi" ? hi || en : en;

  const renderBadge = (p: LiveGocharPlanetItem) => {
    if (!p.result) return null;
    if (p.result === "favourable") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          {t.favourable}
        </span>
      );
    }
    if (p.result === "obstructed") {
      const vedList =
        p.vedha_by_local && p.vedha_by_local.length > 0
          ? p.vedha_by_local
          : p.vedha_by.map((q) => {
              const loc = PLANET_LOCAL[q];
              return loc ? (lang === "bn" ? loc.bn : lang === "hi" ? loc.hi : q) : q;
            });
      return (
        <div className="flex flex-col gap-0.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800 w-fit">
            <AlertTriangle className="h-3.5 w-3.5" />
            {t.obstructed}
          </span>
          {vedList.length > 0 && (
            <span className="text-[11px] text-amber-700">
              {t.vedhaBy} {vedList.join(", ")}
            </span>
          )}
        </div>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
        <XCircle className="h-3.5 w-3.5" />
        {t.unfavourable}
      </span>
    );
  };

  const handlePersonalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!birthPlace) return;
    const mappedStyle: ChartStyleType =
      chartStyle === "south"
        ? "south_indian"
        : chartStyle === "east"
          ? "east_indian"
          : "north_indian";
    setSubmittedNatalPayload({
      name: name.trim() || "Native",
      gender,
      day: Math.max(1, Math.min(31, parseInt(bDay, 10) || 15)),
      month: Math.max(1, Math.min(12, parseInt(bMonth, 10) || 8)),
      year: Math.max(1900, Math.min(2100, parseInt(bYear, 10) || 1995)),
      hour: Math.max(1, Math.min(12, parseInt(bHour, 10) || 10)),
      minute: Math.max(0, Math.min(59, parseInt(bMin, 10) || 0)),
      second: 0,
      period: bPeriod,
      place: birthPlace.displayName || birthPlace.place,
      latitude: birthPlace.latitude,
      longitude: birthPlace.longitude,
      timezone: birthPlace.timezoneOffset ?? 5.5,
      timezone_name: birthPlace.timezoneName ?? "Asia/Kolkata",
      ayanamsa: ayanamsa as AyanamsaType,
      house_system: "whole_sign",
      chart_style: mappedStyle,
      language: lang,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5]">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Hero */}
        <section className="rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/50 p-6 sm:p-8 shadow-soft">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/80 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                <Orbit className="h-3.5 w-3.5" />
                {t.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#2D1A10]">
                {t.title}
              </h1>
              <p className="text-sm text-[#6E5345] leading-relaxed">{t.subtitle}</p>
            </div>

            <Link
              href="/kundli"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#D97706] to-[#B45309] px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t.openKundli}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <p className="mt-3 text-xs text-amber-900/80 font-medium">{t.fullKundliCta}</p>

          {/* Dual Mode Switcher */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMode("live")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors ${
                mode === "live"
                  ? "bg-[#2D1A10] text-white border-[#2D1A10]"
                  : "bg-white text-[#3B2314] border-amber-200 hover:bg-amber-50"
              }`}
            >
              <Globe2 className="h-4 w-4" />
              {lang === "bn"
                ? "লাইভ গোচর ও চন্দ্র রাশি"
                : lang === "hi"
                  ? "लाइव गोचर व चंद्र राशि"
                  : "Live Sky & Rashi Gochar"}
            </button>
            <button
              type="button"
              onClick={() => setMode("natal")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors ${
                mode === "natal"
                  ? "bg-[#2D1A10] text-white border-[#2D1A10]"
                  : "bg-white text-[#3B2314] border-amber-200 hover:bg-amber-50"
              }`}
            >
              <User className="h-4 w-4" />
              {lang === "bn"
                ? "আমার জন্মকুণ্ডলি গোচর (৩৩৭ বিন্দু + BNN)"
                : lang === "hi"
                  ? "मेरी जन्म कुंडली गोचर (337 बिंदु + BNN)"
                  : "My Birth Chart Gochar (337-Bindu + BNN)"}
            </button>
            <FeaturePdfButton
              endpoint={endpoints.astrology.gocharPdf}
              filenamePrefix="Gochar"
              subjectName={submittedNatalPayload?.name || (rashi ? `Rashi_${rashi}` : "Live_Sky")}
              disabled={mode === "natal" && !submittedNatalPayload}
              getPayload={(pdfLang) =>
                mode === "natal" && submittedNatalPayload
                  ? {
                      request: { ...submittedNatalPayload, language: pdfLang },
                      subject_name: submittedNatalPayload.name || "Native",
                      language: pdfLang,
                    }
                  : {
                      live_params: {
                        date: transitDate,
                        time: transitTime,
                        timezone_name: timezoneName,
                        ayanamsa,
                        ...(rashi != null ? { rashi } : {}),
                        ...(birthNakshatra != null ? { birth_nakshatra_index: birthNakshatra } : {}),
                      },
                      ...(data ? { data: data as unknown as Record<string, unknown> } : {}),
                      subject_name: rashi ? `Rashi_${rashi}` : "Live_Sky",
                      language: pdfLang,
                    }
              }
            />
          </div>

          {mode === "live" ? (
            <div className="mt-5 space-y-3">
              {/* Live Mode Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
                <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
                  <span className="font-semibold text-[#6E5345] flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-amber-700" />
                    {t.date}
                  </span>
                  <input
                    type="date"
                    value={transitDate}
                    onChange={(e) => e.target.value && setTransitDate(e.target.value)}
                    className="font-mono text-sm text-[#2D1A10] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
                  <span className="font-semibold text-[#6E5345] flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-amber-700" />
                    {t.time}
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="time"
                      value={transitTime}
                      onChange={(e) => e.target.value && setTransitTime(e.target.value)}
                      className="font-mono text-sm text-[#2D1A10] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleLiveNow}
                      className="rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-200 transition-colors"
                    >
                      {t.liveNow}
                    </button>
                  </div>
                </label>

                <div className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-[#6E5345] flex items-center gap-1">
                      <Globe2 className="h-3.5 w-3.5 text-amber-700" />
                      {lang === "bn" ? "শহর / টাইমজোন" : lang === "hi" ? "शहर / समय क्षेत्र" : "City / Timezone"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCitySearch((v) => !v)}
                      className="text-[10px] font-bold text-amber-800 hover:underline"
                    >
                      {showCitySearch
                        ? (lang === "bn" ? "বন্ধ করুন" : lang === "hi" ? "बंद करें" : "Presets")
                        : (lang === "bn" ? "শহর খুঁজুন" : lang === "hi" ? "शहर खोजें" : "Search City")}
                    </button>
                  </div>
                  <select
                    value={TIMEZONE_PRESETS.some((p) => p.value === timezoneName) ? timezoneName : "__custom__"}
                    onChange={(e) => {
                      if (e.target.value !== "__custom__") setTimezoneName(e.target.value);
                    }}
                    className="bg-transparent text-sm font-medium text-[#2D1A10] focus:outline-none"
                  >
                    {!TIMEZONE_PRESETS.some((p) => p.value === timezoneName) && (
                      <option value="__custom__">
                        {liveCityPlace ? `${liveCityPlace.place} (${timezoneName})` : timezoneName}
                      </option>
                    )}
                    {TIMEZONE_PRESETS.map((tzOpt) => (
                      <option key={tzOpt.value} value={tzOpt.value}>
                        {tzOpt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
                  <span className="font-semibold text-[#6E5345]">{t.rashiLabel}</span>
                  <select
                    value={rashi ?? ""}
                    onChange={(e) => setRashi(e.target.value ? Number(e.target.value) : null)}
                    className="bg-transparent text-sm font-medium text-[#2D1A10] focus:outline-none"
                  >
                    <option value="">{t.kaalpurush}</option>
                    {RASHI_OPTIONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {pickLang(r.en, r.bn, r.hi)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs">
                  <span className="font-semibold text-[#6E5345]">
                    {lang === "bn" ? "জন্ম নক্ষত্র (তারাবল)" : lang === "hi" ? "जन्म नक्षत्र (ताराबल)" : "Janma Nakshatra (Optional)"}
                  </span>
                  <select
                    value={birthNakshatra ?? ""}
                    onChange={(e) => setBirthNakshatra(e.target.value !== "" ? Number(e.target.value) : null)}
                    className="bg-transparent text-sm font-medium text-[#2D1A10] focus:outline-none"
                  >
                    <option value="">{lang === "bn" ? "ঐচ্ছিক" : lang === "hi" ? "वैकल्पिक" : "None (Optional)"}</option>
                    {NAKSHATRA_OPTIONS.map((n) => (
                      <option key={n.value} value={n.value}>
                        {pickLang(n.en, n.bn, n.hi)}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-2.5 py-2 text-xs">
                    <span className="font-semibold text-[#6E5345]">{t.ayanamsa}</span>
                    <select
                      value={ayanamsa}
                      onChange={(e) => setAyanamsa(e.target.value)}
                      className="bg-transparent text-xs font-medium text-[#2D1A10] focus:outline-none"
                    >
                      {AYANAMSA_OPTIONS.map((a) => (
                        <option key={a.value} value={a.value}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 rounded-xl border border-amber-200 bg-white px-2.5 py-2 text-xs">
                    <span className="font-semibold text-[#6E5345]">{t.chartStyle}</span>
                    <select
                      value={chartStyle}
                      onChange={(e) =>
                        setChartStyle(e.target.value as "north" | "east" | "south" | "wheel")
                      }
                      className="bg-transparent text-xs font-medium text-[#2D1A10] focus:outline-none"
                    >
                      {CHART_STYLE_OPTIONS.map((cs) => (
                        <option key={cs.value} value={cs.value}>
                          {pickLang(cs.en, cs.bn, cs.hi)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              {showCitySearch && (
                <div className="rounded-2xl border border-amber-200 bg-white p-4">
                  <BirthPlaceField
                    value={liveCityPlace}
                    onChange={(p) => {
                      setLiveCityPlace(p);
                      if (p?.timezoneName) setTimezoneName(p.timezoneName);
                    }}
                    birthDate={{
                      year: parseInt(transitDate.slice(0, 4), 10) || undefined,
                      month: parseInt(transitDate.slice(5, 7), 10) || undefined,
                      day: parseInt(transitDate.slice(8, 10), 10) || undefined,
                    }}
                    language={lang}
                  />
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handlePersonalSubmit} className="mt-5 rounded-2xl border border-amber-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-[#6E5345]">
                    {lang === "bn" ? "নাম" : lang === "hi" ? "नाम" : "Full Name"}
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === "bn" ? "আপনার নাম" : lang === "hi" ? "आपका नाम" : "Enter name"}
                    className="rounded-xl border border-amber-200 px-3 py-2 text-sm text-[#2D1A10] focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-[#6E5345]">
                    {lang === "bn" ? "লিঙ্গ (BNN বিবাহ/কারক)" : lang === "hi" ? "लिंग (BNN कारक)" : "Gender (BNN Karaka)"}
                  </span>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as "male" | "female" | "other")}
                    className="rounded-xl border border-amber-200 px-3 py-2 text-sm text-[#2D1A10] bg-white focus:outline-none"
                  >
                    <option value="male">{lang === "bn" ? "পুরুষ" : lang === "hi" ? "पुरुष" : "Male"}</option>
                    <option value="female">{lang === "bn" ? "নারী" : lang === "hi" ? "महिला" : "Female"}</option>
                    <option value="other">{lang === "bn" ? "অন্যান্য" : lang === "hi" ? "अन्य" : "Other"}</option>
                  </select>
                </label>

                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-[#6E5345]">
                    {lang === "bn" ? "জন্ম তারিখ (DD/MM/YYYY)" : lang === "hi" ? "जन्म तिथि (DD/MM/YYYY)" : "Birth Date (DD/MM/YYYY)"}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      type="text"
                      value={bDay}
                      onChange={(e) => setBDay(e.target.value)}
                      placeholder="DD"
                      maxLength={2}
                      className="rounded-xl border border-amber-200 px-2 py-2 text-center font-mono text-sm"
                    />
                    <input
                      type="text"
                      value={bMonth}
                      onChange={(e) => setBMonth(e.target.value)}
                      placeholder="MM"
                      maxLength={2}
                      className="rounded-xl border border-amber-200 px-2 py-2 text-center font-mono text-sm"
                    />
                    <input
                      type="text"
                      value={bYear}
                      onChange={(e) => setBYear(e.target.value)}
                      placeholder="YYYY"
                      maxLength={4}
                      className="rounded-xl border border-amber-200 px-2 py-2 text-center font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-[#6E5345]">
                    {lang === "bn" ? "জন্ম সময়" : lang === "hi" ? "जन्म समय" : "Birth Time"}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      type="text"
                      value={bHour}
                      onChange={(e) => setBHour(e.target.value)}
                      placeholder="HH"
                      maxLength={2}
                      className="rounded-xl border border-amber-200 px-2 py-2 text-center font-mono text-sm"
                    />
                    <input
                      type="text"
                      value={bMin}
                      onChange={(e) => setBMin(e.target.value)}
                      placeholder="MM"
                      maxLength={2}
                      className="rounded-xl border border-amber-200 px-2 py-2 text-center font-mono text-sm"
                    />
                    <select
                      value={bPeriod}
                      onChange={(e) => setBPeriod(e.target.value as "AM" | "PM")}
                      className="rounded-xl border border-amber-200 px-2 py-2 text-sm bg-white"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
                <div className="lg:col-span-6">
                  <BirthPlaceField
                    value={birthPlace}
                    onChange={setBirthPlace}
                    birthDate={{
                      year: parseInt(bYear, 10) || 1995,
                      month: parseInt(bMonth, 10) || 8,
                      day: parseInt(bDay, 10) || 15,
                    }}
                    language={lang}
                  />
                </div>

                <label className="lg:col-span-2 flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-[#6E5345]">{t.ayanamsa}</span>
                  <select
                    value={ayanamsa}
                    onChange={(e) => setAyanamsa(e.target.value)}
                    className="rounded-xl border border-amber-200 px-3 py-2.5 text-xs font-medium text-[#2D1A10] bg-white"
                  >
                    {AYANAMSA_OPTIONS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="lg:col-span-2 flex flex-col gap-1 text-xs">
                  <span className="font-semibold text-[#6E5345]">{t.chartStyle}</span>
                  <select
                    value={chartStyle}
                    onChange={(e) => setChartStyle(e.target.value as "north" | "east" | "south" | "wheel")}
                    className="rounded-xl border border-amber-200 px-3 py-2.5 text-xs font-medium text-[#2D1A10] bg-white"
                  >
                    {CHART_STYLE_OPTIONS.map((cs) => (
                      <option key={cs.value} value={cs.value}>
                        {pickLang(cs.en, cs.bn, cs.hi)}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="submit"
                  className="lg:col-span-2 rounded-xl bg-gradient-to-r from-[#D97706] to-[#B45309] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:opacity-95"
                >
                  {lang === "bn" ? "ব্যক্তিগত গোচর দেখুন" : lang === "hi" ? "व्यक्तिगत गोचर देखें" : "Calculate My Gochar"}
                </button>
              </div>
            </form>
          )}
        </section>

        {mode === "natal" && (
          submittedNatalPayload ? (
            <GocharSection
              natalPayload={submittedNatalPayload}
              chartStyle={chartStyle}
              language={lang}
            />
          ) : (
            <div className="rounded-3xl border border-amber-200/80 bg-white p-8 text-center text-sm text-[#6E5345]">
              {lang === "bn"
                ? "আপনার জন্মতারিখ, সময় ও স্থান দিয়ে 'ব্যক্তিগত গোচর দেখুন' বাটনে ক্লিক করুন — লগ্ন+চন্দ্র ডুয়াল গোচর চার্ট, ৩৩৭-বিন্দু অষ্টকবর্গ, তারাবল, BNN ও ৫-বছরের টাইমলাইন পাবেন।"
                : lang === "hi"
                  ? "अपनी जन्म तिथि, समय व स्थान भरकर 'व्यक्तिगत गोचर देखें' पर क्लिक करें — लग्न+चंद्र गोचर चक्र, 337-बिंदु अष्टकवर्ग, ताराबल, BNN व 5-वर्षीय टाइमलाइन प्राप्त करें।"
                  : "Enter your birth details above and click 'Calculate My Gochar' to unlock dual Lagna & Chandra Gochar charts, 337-bindu BPHS Ashtakavarga, Shodhana, Tara Bala, BNN Overlays, and the 5-year Double-Transit Timeline."}
            </div>
          )
        )}

        {mode === "live" && isLoading && !data && (
          <div className="flex items-center justify-center gap-3 rounded-3xl border border-amber-200/80 bg-white py-16 text-sm text-[#6E5345]">
            <RefreshCw className="h-5 w-5 animate-spin text-amber-600" />
            <span>{t.loading}</span>
          </div>
        )}

        {mode === "live" && error && !isFetching && (
          <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <span>{t.errorMsg}</span>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              {t.retry}
            </button>
          </div>
        )}

        {mode === "live" && data && (
          <div className={`space-y-6 transition-opacity ${isFetching ? "opacity-60" : "opacity-100"}`}>
            {/* Daily Tara Bala / Chandrashtama Banner */}
            {(data.tara_bala || data.chandrashtama) && (
              <div
                className={`rounded-2xl border p-4 text-xs sm:text-sm space-y-1 ${
                  data.chandrashtama
                    ? "border-rose-300 bg-rose-50/70 text-rose-950"
                    : data.tara_bala?.is_auspicious
                      ? "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                      : "border-amber-200 bg-amber-50/60 text-[#3B2314]"
                }`}
              >
                {data.tara_bala && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">
                      {lang === "bn" ? "দৈনিক তারাবল:" : lang === "hi" ? "दैनिक ताराबल:" : "Daily Tara Bala:"}{" "}
                      {data.tara_bala.birth_nakshatra_name} → {data.tara_bala.current_moon_nakshatra_name} (
                      {data.tara_bala.tara_name} · {data.tara_bala.status_label})
                    </span>
                    <span className="text-xs opacity-90">{data.tara_bala.guidance}</span>
                  </div>
                )}
                {data.chandrashtama && data.chandrashtama_note && (
                  <p className="text-xs font-bold text-rose-700">⚠ {data.chandrashtama_note}</p>
                )}
                {!data.chandrashtama && data.next_chandrashtama_start && (
                  <p className="text-[11px] font-mono opacity-80">
                    {lang === "bn"
                      ? "পরবর্তী চন্দ্রাষ্টম (৮ম চন্দ্র):"
                      : lang === "hi"
                        ? "आगामी चंद्राष्टम (8वाँ चंद्र):"
                        : "Next Chandrashtama:"}{" "}
                    {data.next_chandrashtama_start} → {data.next_chandrashtama_end}
                  </p>
                )}
              </div>
            )}
            {/* Chart + Side Info */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft flex flex-col items-center">
                <KundliDiamondChart
                  title={
                    data.rashi && data.rashi_name
                      ? `${t.chartTitleRashi} (${pickLang(
                          data.rashi_name,
                          data.rashi_name_bn || data.rashi_name,
                          data.rashi_name_hi || data.rashi_name
                        )})`
                      : t.chartTitleKaal
                  }
                  planets={data.chart_planets}
                  ascSignNum={data.rashi || 1}
                  chartStyle={chartStyle}
                />
                <div className="mt-3 text-xs font-mono text-[#6E5345]">
                  {data.local_at} ({data.timezone_name}) · {data.ayanamsa.toUpperCase()}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                {data.saturn_status && (
                  <div className="rounded-3xl border border-indigo-200 bg-indigo-50/50 p-5 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-indigo-700" />
                      <h2 className="font-serif font-bold text-[#2D1A10]">{t.saturnTitle}</h2>
                    </div>
                    <div className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-900">
                      {pickLang(
                        data.saturn_status.label_en,
                        data.saturn_status.label_bn,
                        data.saturn_status.label_hi
                      )}
                    </div>
                    {data.saturn_periods && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                        {(data.saturn_periods.sade_sati || []).slice(0, 2).map((sp, i) => (
                          <div key={`lss-${i}`} className="rounded-xl bg-white/90 border border-indigo-100 px-3 py-2">
                            <span className="font-bold text-indigo-900">
                              {lang === "bn" ? "সাড়ে সাতি" : lang === "hi" ? "साढ़े साती" : "Sade Sati"}:
                            </span>{" "}
                            <span className="font-mono text-[#3B2314]">
                              {sp.start_local.slice(0, 10)} → {sp.end_local.slice(0, 10)}
                            </span>
                          </div>
                        ))}
                        {(data.saturn_periods.kantaka_dhaiya || []).slice(0, 1).map((sp, i) => (
                          <div key={`lkd-${i}`} className="rounded-xl bg-white/90 border border-indigo-100 px-3 py-2">
                            <span className="font-bold text-indigo-900">
                              {lang === "bn" ? "কণ্টক ঢাইয়া" : lang === "hi" ? "कंटक ढैया" : "Kantaka Dhaiya"}:
                            </span>{" "}
                            <span className="font-mono text-[#3B2314]">
                              {sp.start_local.slice(0, 10)} → {sp.end_local.slice(0, 10)}
                            </span>
                          </div>
                        ))}
                        {(data.saturn_periods.ashtama_dhaiya || []).slice(0, 1).map((sp, i) => (
                          <div key={`lad-${i}`} className="rounded-xl bg-white/90 border border-indigo-100 px-3 py-2">
                            <span className="font-bold text-indigo-900">
                              {lang === "bn" ? "অষ্টম ঢাইয়া" : lang === "hi" ? "अष्टम ढैया" : "Ashtama Dhaiya"}:
                            </span>{" "}
                            <span className="font-mono text-[#3B2314]">
                              {sp.start_local.slice(0, 10)} → {sp.end_local.slice(0, 10)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="rounded-3xl border border-amber-200/80 bg-white p-5 sm:p-6 shadow-soft space-y-3">
                  <h2 className="font-serif font-bold text-lg text-[#2D1A10] flex items-center gap-2">
                    <Compass className="h-5 w-5 text-amber-700" />
                    {t.durationsTitle}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {t.durations.map((d) => (
                      <div
                        key={d.planet}
                        className="rounded-xl border border-amber-100 bg-amber-50/40 px-3.5 py-2.5 flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-[#2D1A10]">{d.planet}</span>
                        <span className="font-mono text-amber-900">{d.span}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 9-Planet Live Table */}
            <section className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft space-y-4">
              <h2 className="font-serif font-bold text-xl text-[#2D1A10]">{t.tableTitle}</h2>
              <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-amber-50/80 text-[#3B2314] border-b border-amber-200/80">
                      <th className="py-3 px-4 font-semibold">{t.colPlanet}</th>
                      <th className="py-3 px-4 font-semibold">{t.colSign}</th>
                      <th className="py-3 px-4 font-semibold">{t.colDegree}</th>
                      <th className="py-3 px-4 font-semibold">{t.colNakshatra}</th>
                      <th className="py-3 px-4 font-semibold">{t.colMotion}</th>
                      {data.rashi && <th className="py-3 px-4 font-semibold">{t.colHouse}</th>}
                      {data.rashi && <th className="py-3 px-4 font-semibold">{t.colResult}</th>}
                      {data.rashi && (
                        <th className="py-3 px-4 font-semibold">
                          {lang === "bn" ? "শাস্ত্রীয় ফল" : lang === "hi" ? "शास्त्रीय फल" : "Classical Effect"}
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100">
                    {data.planets.map((p) => (
                      <tr key={p.name} className="hover:bg-amber-50/30 transition-colors">
                        <td className="py-3 px-4 font-semibold text-[#2D1A10] whitespace-nowrap">
                          <div>
                            {pickLang(p.name, p.name_bn, p.name_hi)}
                            {p.is_retrograde && (
                              <span className="ml-1.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                                R
                              </span>
                            )}
                            {p.is_combust && (
                              <span className="ml-1 rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-800">
                                {lang === "bn" ? "অস্ত" : lang === "hi" ? "अस्त" : "Combust"}
                              </span>
                            )}
                          </div>
                          {(p.dignity || p.dignity_bn || p.dignity_hi || p.murti) && (
                            <div className="text-[10px] font-normal text-[#6E5345] mt-0.5">
                              {pickLang(p.dignity || "", p.dignity_bn || "", p.dignity_hi || "")}
                              {p.murti ? ` · ${pickLang(p.murti, p.murti_bn || "", p.murti_hi || "")}` : ""}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-[#3B2314]">
                          <div>{pickLang(p.sign, p.sign_bn, p.sign_hi)}</div>
                          {p.kakshya_lord && (
                            <div className="text-[10px] text-[#6E5345] mt-0.5">
                              {lang === "bn" ? "কক্ষ্যা" : lang === "hi" ? "कक्ष्या" : "Kakshya"}:{" "}
                              {pickLang(p.kakshya_lord, p.kakshya_lord_bn || "", p.kakshya_lord_hi || "")}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-[#2D1A10]">
                          {p.dms_in_sign}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-[#3B2314]">
                          <div>
                            {pickLang(p.nakshatra, p.nakshatra_bn, p.nakshatra_hi)} · P{p.nakshatra_pada}
                            {p.tara_name ? (
                              <span className={`ml-1 text-[10px] font-semibold ${p.tara_auspicious ? "text-emerald-700" : "text-amber-800"}`}>
                                ({p.tara_name})
                              </span>
                            ) : null}
                          </div>
                          <div className="text-[10px] text-[#6E5345]">
                            {lang === "bn" ? "স্বামী:" : lang === "hi" ? "स्वामी:" : "Lord:"}{" "}
                            {pickLang(p.nakshatra_lord, p.nakshatra_lord_bn || p.nakshatra_lord, p.nakshatra_lord_hi || p.nakshatra_lord)}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-[#6E5345]">
                          {p.speed_deg_per_day >= 0 ? "+" : ""}
                          {p.speed_deg_per_day.toFixed(3)}°
                        </td>
                        {data.rashi && (
                          <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-[#3B2314]">
                            H{p.house_from_rashi}
                          </td>
                        )}
                        {data.rashi && <td className="py-3 px-4 whitespace-nowrap">{renderBadge(p)}</td>}
                        {data.rashi && (
                          <td className="py-3 px-4 text-xs text-[#574133] min-w-[200px]">
                            {pickLang(p.effect_en || "", p.effect_bn || "", p.effect_hi || "")}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Upcoming Sign Ingresses (with Murti Nirnaya + Full Toggle) */}
            <section className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif font-bold text-xl text-[#2D1A10]">{t.ingressTitle}</h2>
                {data.ingresses.length > 15 && (
                  <button
                    type="button"
                    onClick={() => setShowAllIngresses((v) => !v)}
                    className="text-xs font-bold text-amber-800 hover:underline"
                  >
                    {showAllIngresses
                      ? (lang === "bn" ? "সংক্ষিপ্ত দেখুন" : lang === "hi" ? "कम देखें" : "Show fewer")
                      : `${lang === "bn" ? "সব দেখুন" : lang === "hi" ? "सभी देखें" : "Show all"} (${data.ingresses.length})`}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(showAllIngresses ? data.ingresses : data.ingresses.slice(0, 15)).map((ing, idx) => (
                  <div
                    key={`${ing.planet}-${ing.at}-${idx}`}
                    className="rounded-xl border border-amber-200/70 bg-amber-50/30 p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#2D1A10]">
                        {pickLang(ing.planet, ing.planet_bn, ing.planet_hi)} →{" "}
                        {pickLang(ing.to_sign_name, ing.to_sign_bn, ing.to_sign_hi)}
                        {ing.is_retrograde ? " (R)" : ""}
                      </div>
                      <div className="mt-0.5 text-[11px] font-mono text-[#6E5345]">
                        {ing.local_date} · {ing.local_time}
                        {ing.house_from_rashi ? ` · H${ing.house_from_rashi}` : ""}
                      </div>
                      {(ing.murti || ing.murti_bn || ing.murti_hi) && (
                        <div className="mt-0.5 text-[10px] font-semibold text-amber-900">
                          {pickLang(ing.murti || "", ing.murti_bn || "", ing.murti_hi || "")}
                        </div>
                      )}
                    </div>
                    {ing.favourable !== null && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                          ing.favourable
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {ing.favourable ? t.favourable : t.unfavourable}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Retrograde / Direct Stations (12 Months) */}
            {data.retrograde_stations && data.retrograde_stations.length > 0 && (
              <section className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft space-y-4">
                <h2 className="font-serif font-bold text-xl text-[#2D1A10]">
                  {lang === "bn"
                    ? "আগামী ১ বছরের বক্রী ও মার্গী (Vakri / Margi) তারিখ"
                    : lang === "hi"
                      ? "आगामी 1 वर्ष की वक्री व मार्गी (Vakri / Margi) तिथियाँ"
                      : "Upcoming Retrograde (Vakri) & Direct (Margi) Stations"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {data.retrograde_stations.slice(0, 12).map((st, idx) => (
                    <div
                      key={`${st.planet}-${st.at}-${idx}`}
                      className={`rounded-xl border p-3 text-xs ${
                        st.motion === "retrograde"
                          ? "border-rose-200 bg-rose-50/40"
                          : "border-emerald-200 bg-emerald-50/40"
                      }`}
                    >
                      <div className="font-bold text-[#2D1A10]">
                        {pickLang(st.planet, st.planet_bn, st.planet_hi)} · {st.motion_label}
                      </div>
                      <div className="text-[11px] font-mono text-[#6E5345] mt-0.5">
                        {st.local_date} · {pickLang(st.sign_name, st.sign_bn, st.sign_hi)} {st.degree_in_sign.toFixed(1)}°
                        {st.house_from_moon ? ` · H${st.house_from_moon}` : ""}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Upcoming Nakshatra Ingresses (60 Days) */}
            {data.nakshatra_ingresses && data.nakshatra_ingresses.length > 0 && (
              <section className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft space-y-4">
                <h2 className="font-serif font-bold text-xl text-[#2D1A10]">
                  {lang === "bn"
                    ? "আগামী ৬০ দিনের নক্ষত্র গোচর"
                    : lang === "hi"
                      ? "आगामी 60 दिनों के नक्षत्र गोचर"
                      : "Upcoming Nakshatra Transits (Next 60 Days)"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {data.nakshatra_ingresses.slice(0, 15).map((ni, idx) => (
                    <div key={`lni-${ni.planet}-${ni.at}-${idx}`} className="rounded-xl border border-amber-200/70 bg-amber-50/20 p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold text-[#2D1A10]">
                          {pickLang(ni.planet, ni.planet_bn, ni.planet_hi)} → {pickLang(ni.nakshatra, ni.nakshatra_bn, ni.nakshatra_hi)} (P{ni.pada})
                        </div>
                        <div className="text-[11px] font-mono text-[#6E5345] mt-0.5">
                          {ni.local_date} {ni.local_time} · {ni.sign_local}
                        </div>
                      </div>
                      {ni.tara_name && (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border whitespace-nowrap ${ni.tara_auspicious ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                          {ni.tara_name}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Gochar Remedies & Astro-Vastu */}
            {data.remedies && data.remedies.length > 0 && (
              <section className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft space-y-4">
                <h2 className="font-serif font-bold text-xl text-[#2D1A10]">
                  {lang === "bn"
                    ? "গোচর প্রতিকার (লাল কিতাব ও সিদ্ধ সূত্র)"
                    : lang === "hi"
                      ? "गोचर उपाय (लाल किताब व सिद्ध सूत्र)"
                      : "Gochar Remedies & Astro-Vastu"}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.remedies.map((rm, idx) => (
                    <div key={`lrm-${idx}`} className="rounded-2xl border border-amber-200 bg-amber-50/25 p-4 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#2D1A10]">{rm.title}</span>
                        <span className="rounded-full bg-white border border-amber-200 px-2 py-0.5 text-[10px] font-mono text-amber-900">{rm.trigger}</span>
                      </div>
                      <p className="text-[#4A3222] leading-relaxed">{rm.remedy}</p>
                      {rm.vastu_tip && (
                        <p className="text-[11px] font-medium text-emerald-800 bg-emerald-50/70 rounded-lg px-2.5 py-1.5 border border-emerald-100">
                          {rm.vastu_tip}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
