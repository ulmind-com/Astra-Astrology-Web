"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Flame,
  Globe2,
  MapPin,
  Moon,
  PartyPopper,
  Search,
  Sparkles,
  Star,
  Sun,
  Video,
  X,
} from "lucide-react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import {
  BirthPlaceField,
  type SelectedPlace,
} from "@/components/astrology/birth-place-field";
import { astrologyApi } from "@/lib/api";
import { FeaturePdfButton } from "@/components/reports/feature-pdf-button";
import { endpoints } from "@/lib/api/endpoints";
import {
  BENGALI_FESTIVAL_IDS,
  NAKSHATRA_NAMES_TRI,
  RASHI_NAMES_TRI,
  computePersonalTaraTip,
} from "@/lib/festival-tara-bala";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/providers/language-provider";
import {
  VEDIC_FESTIVALS_BY_YEAR,
  type StaticFestivalItem,
} from "@/constants/festivalsData";
import {
  AkshayaTritiyaGoldKalashClipart,
  ChhathPujaSuryaArghyaClipart,
  DiwaliLakshmiDiyaClipart,
  DurgaPujaTrishulClipart,
  GuruPurnimaPadukaClipart,
  HanumanGadaSanjeevaniClipart,
  HoliColorsPitchkariClipart,
  KrishnaFluteFeatherClipart,
  NavratriGhatSthapanaClipart,
  PohelaBoishakhHaalkhataClipart,
  RakshaBandhanSacredThreadClipart,
  RathYatraChariotWheelClipart,
  SankrantiSunKiteClipart,
  SaraswatiVeenaBookClipart,
  ShivaratriTrishulDamruClipart,
} from "@/components/astro/festival-cliparts";
import type { FestivalCategory, FestivalItemData } from "@/types";

type CategoryFilter = "all" | FestivalCategory | "bengali";
type ClipartComponentType = React.ComponentType<{
  size?: number;
  color?: string;
  secondaryColor?: string;
  className?: string;
}>;

interface FestivalViewModel {
  id: string;
  name: Record<string, string>;
  dateStr: string;
  date: Record<string, string>;
  dayOfWeek: Record<string, string>;
  tithi: Record<string, string>;
  tithiWindow?: string;
  category: FestivalCategory;
  badge: Record<string, string>;
  accentColor: string;
  clipart: ClipartComponentType;
  muhurat: Record<string, string>;
  parana?: Record<string, string>;
  hinduMonth?: Record<string, string>;
  samvatInfo?: string;
  nakshatra?: Record<string, string>;
  nakshatraIndex?: number;
  moonRashiIndex?: number;
  calculationBasis?: string;
  remedy?: Record<string, string>;
  caution?: Record<string, string>;
  isAdhika?: boolean;
  shloka: string;
  desc: Record<string, string>;
  rituals: Record<string, string[]>;
  daysRemaining?: number;
  isPast?: boolean;
  isToday?: boolean;
}

const CITY_PRESETS = [
  { name: "Kolkata, India", label: { en: "Kolkata", bn: "কলকাতা", hi: "कोलकाता" }, lat: 22.5726, lon: 88.3639, tz: "Asia/Kolkata" },
  { name: "New Delhi, India", label: { en: "New Delhi", bn: "নয়াদিল্লি", hi: "नई दिल्ली" }, lat: 28.6139, lon: 77.2090, tz: "Asia/Kolkata" },
  { name: "Mumbai, India", label: { en: "Mumbai", bn: "মুম্বাই", hi: "मुंबई" }, lat: 19.0760, lon: 72.8777, tz: "Asia/Kolkata" },
  { name: "Varanasi, India", label: { en: "Varanasi", bn: "বারাণসী", hi: "वाराणसी" }, lat: 25.3176, lon: 82.9739, tz: "Asia/Kolkata" },
  { name: "Bengaluru, India", label: { en: "Bengaluru", bn: "বেঙ্গালুরু", hi: "बेंगलुरु" }, lat: 12.9716, lon: 77.5946, tz: "Asia/Kolkata" },
  { name: "Chennai, India", label: { en: "Chennai", bn: "চেন্নাই", hi: "चेन्नई" }, lat: 13.0827, lon: 80.2707, tz: "Asia/Kolkata" },
  { name: "Dhaka, Bangladesh", label: { en: "Dhaka", bn: "ঢাকা", hi: "ढाका" }, lat: 23.8103, lon: 90.4125, tz: "Asia/Dhaka" },
  { name: "London, UK", label: { en: "London", bn: "লন্ডন", hi: "लंदन" }, lat: 51.5072, lon: -0.1276, tz: "Europe/London" },
  { name: "New York, USA", label: { en: "New York", bn: "নিউ ইয়র্ক", hi: "न्यूयॉर्क" }, lat: 40.7128, lon: -74.0060, tz: "America/New_York" },
] as const;

const AYANAMSA_OPTIONS = [
  { id: "lahiri", label: { en: "Lahiri (Chitrapaksha)", bn: "লাহিড়ী (চিত্রপক্ষ)", hi: "लाहिड़ी (चित्रपक्ष)" } },
  { id: "kp", label: { en: "KP (Krishnamurti)", bn: "কেপি (কৃষ্ণমূর্তি)", hi: "केपी (कृष्णमूर्ति)" } },
  { id: "bv_raman", label: { en: "B.V. Raman", bn: "বি.ভি. রমন", hi: "बी.वी. रमन" } },
  { id: "true_pushya", label: { en: "True Pushya", bn: "ট্রু পুষ্যা", hi: "ट्रू पुष्या" } },
] as const;

const MONTH_OPTIONS = [
  { id: 0, en: "All Months", bn: "সব মাস", hi: "सभी माह" },
  { id: 1, en: "Jan", bn: "জানু", hi: "जन" },
  { id: 2, en: "Feb", bn: "ফেব্রু", hi: "फ़र" },
  { id: 3, en: "Mar", bn: "মার্চ", hi: "मार्च" },
  { id: 4, en: "Apr", bn: "এপ্রিল", hi: "अप्रै" },
  { id: 5, en: "May", bn: "মে", hi: "मई" },
  { id: 6, en: "Jun", bn: "জুন", hi: "जून" },
  { id: 7, en: "Jul", bn: "জুলাই", hi: "जुला" },
  { id: 8, en: "Aug", bn: "আগস্ট", hi: "अग" },
  { id: 9, en: "Sep", bn: "সেপ্টে", hi: "सितं" },
  { id: 10, en: "Oct", bn: "অক্টো", hi: "अक्टू" },
  { id: 11, en: "Nov", bn: "নভে", hi: "नवं" },
  { id: 12, en: "Dec", bn: "ডিসে", hi: "दिसं" },
] as const;

const FESTIVAL_CLIPART_MAP: Record<string, ClipartComponentType> = {
  "makar-sankranti": SankrantiSunKiteClipart,
  "vasant-panchami": SaraswatiVeenaBookClipart,
  "saraswati-puja": SaraswatiVeenaBookClipart,
  "maha-shivaratri": ShivaratriTrishulDamruClipart,
  "holi": HoliColorsPitchkariClipart,
  "holi-dol-yatra": HoliColorsPitchkariClipart,
  "chaitra-navratri": NavratriGhatSthapanaClipart,
  "ram-navami": KrishnaFluteFeatherClipart,
  "hanuman-jayanti": HanumanGadaSanjeevaniClipart,
  "nil-shashthi": ShivaratriTrishulDamruClipart,
  "charak-puja": ShivaratriTrishulDamruClipart,
  "pohela-boishakh": PohelaBoishakhHaalkhataClipart,
  "akshaya-tritiya": AkshayaTritiyaGoldKalashClipart,
  "vat-savitri": NavratriGhatSthapanaClipart,
  "jamai-shashthi": NavratriGhatSthapanaClipart,
  "jagannath-rath-yatra": RathYatraChariotWheelClipart,
  "rath-yatra": RathYatraChariotWheelClipart,
  "vipattarini-vrat": DurgaPujaTrishulClipart,
  "vipattarini-vrat-2": DurgaPujaTrishulClipart,
  "guru-purnima": GuruPurnimaPadukaClipart,
  "raksha-bandhan": RakshaBandhanSacredThreadClipart,
  "krishna-janmashtami": KrishnaFluteFeatherClipart,
  "ganesh-chaturthi": PohelaBoishakhHaalkhataClipart,
  "mahalaya": DurgaPujaTrishulClipart,
  "sharad-navratri": NavratriGhatSthapanaClipart,
  "maha-sashthi": DurgaPujaTrishulClipart,
  "maha-saptami": DurgaPujaTrishulClipart,
  "durga-puja": DurgaPujaTrishulClipart,
  "maha-navami": DurgaPujaTrishulClipart,
  "dussehra-vijayadashami": DurgaPujaTrishulClipart,
  "kojagari-lakshmi-puja": DiwaliLakshmiDiyaClipart,
  "karwa-chauth": ChhathPujaSuryaArghyaClipart,
  "dhanteras": AkshayaTritiyaGoldKalashClipart,
  "diwali": DiwaliLakshmiDiyaClipart,
  "kali-puja": DiwaliLakshmiDiyaClipart,
  "bhai-dooj": RakshaBandhanSacredThreadClipart,
  "chhath-puja": ChhathPujaSuryaArghyaClipart,
  "devutthana-ekadashi": AkshayaTritiyaGoldKalashClipart,
  "gita-jayanti": KrishnaFluteFeatherClipart,
};

function resolveFestivalClipart(id: string, category: FestivalCategory): ClipartComponentType {
  if (FESTIVAL_CLIPART_MAP[id]) return FESTIVAL_CLIPART_MAP[id];
  if (id.includes("ekadashi") || category === "ekadashi") return KrishnaFluteFeatherClipart;
  if (id.includes("pradosh") || id.includes("shivaratri") || category === "pradosh") return ShivaratriTrishulDamruClipart;
  if (id.includes("sankashti") || id.includes("vinayaka")) return PohelaBoishakhHaalkhataClipart;
  if (id.includes("sankranti") || category === "sankranti") return SankrantiSunKiteClipart;
  if (id.includes("grahan") || category === "eclipse") return ChhathPujaSuryaArghyaClipart;
  if (category === "purnima") return ChhathPujaSuryaArghyaClipart;
  if (category === "amavasya") return DiwaliLakshmiDiyaClipart;
  if (category === "jayanti") return GuruPurnimaPadukaClipart;
  if (category === "vrat") return NavratriGhatSthapanaClipart;
  return SankrantiSunKiteClipart;
}

function mapApiFestival(f: FestivalItemData): FestivalViewModel {
  return {
    id: f.id,
    name: f.name,
    dateStr: f.date,
    date: f.date_formatted,
    dayOfWeek: f.day_of_week,
    tithi: f.tithi,
    tithiWindow: f.tithi_window,
    category: f.category,
    badge: f.badge,
    accentColor: f.accent_color,
    clipart: resolveFestivalClipart(f.id, f.category),
    muhurat: f.muhurat,
    parana: f.parana,
    hinduMonth: f.hindu_month,
    samvatInfo: f.samvat_info,
    nakshatra: f.nakshatra,
    nakshatraIndex: f.nakshatra_index,
    moonRashiIndex: f.moon_rashi_index,
    calculationBasis: f.calculation_basis,
    remedy: f.remedy,
    caution: f.caution,
    isAdhika: f.is_adhika,
    shloka: f.shloka,
    desc: f.desc,
    rituals: f.rituals,
    daysRemaining: f.days_remaining,
    isPast: f.is_past,
    isToday: f.is_today,
  };
}

function mapStaticFestival(f: StaticFestivalItem): FestivalViewModel {
  return {
    id: f.id,
    name: f.name,
    dateStr: f.dateStr,
    date: f.date,
    dayOfWeek: f.dayOfWeek,
    tithi: f.tithi,
    tithiWindow: f.tithi_window,
    category: f.category,
    badge: f.badge,
    accentColor: f.accentColor,
    clipart: resolveFestivalClipart(f.id, f.category),
    muhurat: f.muhurat,
    parana: f.parana,
    hinduMonth: f.hindu_month,
    samvatInfo: f.samvat_info,
    nakshatra: f.nakshatra,
    nakshatraIndex: f.nakshatra_index,
    moonRashiIndex: f.moon_rashi_index,
    calculationBasis: f.calculation_basis,
    remedy: f.remedy,
    caution: f.caution,
    isAdhika: f.is_adhika,
    shloka: f.shloka,
    desc: f.desc,
    rituals: f.rituals,
  };
}

const AVAILABLE_YEARS = [2025, 2026, 2027, 2028, 2029] as const;

export default function FestivalsPage() {
  const { language } = useLanguage();
  const lang = (["en", "bn", "hi"].includes(language) ? language : "en") as
    | "en"
    | "bn"
    | "hi";

  const isBn = lang === "bn";
  const isHi = lang === "hi";
  const tr = (en: string, bn: string, hi: string) => (isBn ? bn : isHi ? hi : en);

  const [selectedYear, setSelectedYear] = React.useState<number>(() => {
    const yr = new Date().getFullYear();
    return yr >= 2025 && yr <= 2029 ? yr : 2026;
  });
  const [category, setCategory] = React.useState<CategoryFilter>("all");
  const [selectedMonth, setSelectedMonth] = React.useState<number>(0);
  const [selectedPlace, setSelectedPlace] = React.useState<SelectedPlace>({
    place: CITY_PRESETS[0].name,
    displayName: CITY_PRESETS[0].name,
    latitude: CITY_PRESETS[0].lat,
    longitude: CITY_PRESETS[0].lon,
    timezoneName: CITY_PRESETS[0].tz,
    timezoneOffset: 5.5,
    timezoneLabel: "UTC+05:30",
    timezoneAbbreviation: "IST",
    isDst: false,
  });
  const [tradition, setTradition] = React.useState<"amanta" | "purnimanta">("amanta");
  const [ayanamsa, setAyanamsa] = React.useState<string>("lahiri");
  const [birthRashiIdx, setBirthRashiIdx] = React.useState<number | null>(null);
  const [birthNakIdx, setBirthNakIdx] = React.useState<number | null>(null);
  const [search, setSearch] = React.useState<string>("");
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  React.useEffect(() => {
    try {
      const sr = window.localStorage.getItem("astra.festivals.rashi");
      const sn = window.localStorage.getItem("astra.festivals.nak");
      if (sr !== null && sr !== "") setBirthRashiIdx(Number(sr));
      if (sn !== null && sn !== "") setBirthNakIdx(Number(sn));
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleRashiChange = (val: string) => {
    const next = val === "" ? null : Number(val);
    setBirthRashiIdx(next);
    try {
      if (next === null) window.localStorage.removeItem("astra.festivals.rashi");
      else window.localStorage.setItem("astra.festivals.rashi", String(next));
    } catch {
      // ignore
    }
  };

  const handleNakChange = (val: string) => {
    const next = val === "" ? null : Number(val);
    setBirthNakIdx(next);
    try {
      if (next === null) window.localStorage.removeItem("astra.festivals.nak");
      else window.localStorage.setItem("astra.festivals.nak", String(next));
    } catch {
      // ignore
    }
  };

  const selectedCity = React.useMemo(
    () => ({
      name: selectedPlace.place || selectedPlace.displayName || "Kolkata, India",
      lat: selectedPlace.latitude,
      lon: selectedPlace.longitude,
      tz: selectedPlace.timezoneName || "Asia/Kolkata",
    }),
    [selectedPlace],
  );
  const cityBirthRef = React.useMemo(() => ({ year: selectedYear, month: 6, day: 15 }), [selectedYear]);

  const todayIso = React.useMemo(() => {
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: selectedCity.tz,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
    } catch {
      return new Date().toISOString().split("T")[0];
    }
  }, [selectedCity.tz]);

  const { data: calendarData, isLoading } = useQuery({
    queryKey: [
      "festivals",
      "calendar",
      selectedYear,
      selectedCity.name,
      tradition,
      ayanamsa,
    ],
    queryFn: () =>
      astrologyApi.festivals(selectedYear, undefined, {
        city: selectedCity.name,
        latitude: selectedCity.lat,
        longitude: selectedCity.lon,
        timezone_name: selectedCity.tz,
        ayanamsa,
        tradition,
        include_all: true,
        ref_date: todayIso,
      }),
    staleTime: 1000 * 60 * 60 * 12,
  });

  const { data: upcomingData } = useQuery({
    queryKey: ["festivals", "upcoming", selectedCity.name, tradition, ayanamsa],
    queryFn: () =>
      astrologyApi.upcomingFestivals(10, {
        city: selectedCity.name,
        latitude: selectedCity.lat,
        longitude: selectedCity.lon,
        timezone_name: selectedCity.tz,
        ayanamsa,
        tradition,
        include_all: false,
      }),
    staleTime: 1000 * 60 * 60 * 6,
  });

  const activeFestivals = React.useMemo<FestivalViewModel[]>(() => {
    if (
      calendarData?.festivals &&
      calendarData.festivals.length > 0 &&
      calendarData.year === selectedYear
    ) {
      return calendarData.festivals.map(mapApiFestival);
    }

    const staticList =
      VEDIC_FESTIVALS_BY_YEAR[selectedYear] ||
      VEDIC_FESTIVALS_BY_YEAR[2026] ||
      [];
    return staticList.map(mapStaticFestival);
  }, [calendarData, selectedYear]);

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {
      all: activeFestivals.length,
      major: 0,
      vrat: 0,
      jayanti: 0,
      ekadashi: 0,
      pradosh: 0,
      sankranti: 0,
      purnima: 0,
      amavasya: 0,
      bengali: 0,
      eclipse: 0,
    };
    for (const f of activeFestivals) {
      counts[f.category] = (counts[f.category] || 0) + 1;
      if (BENGALI_FESTIVAL_IDS.has(f.id)) counts.bengali += 1;
      if (f.id === "gita-jayanti" || f.id === "devutthana-ekadashi") {
        counts.ekadashi += 1;
      }
      if (f.id === "makar-sankranti" || f.id === "pohela-boishakh" || f.id === "charak-puja") {
        counts.sankranti += 1;
      }
      if (
        f.id === "hanuman-jayanti" ||
        f.id === "holi" ||
        f.id === "guru-purnima" ||
        f.id === "raksha-bandhan" ||
        f.id === "kojagari-lakshmi-puja"
      ) {
        counts.purnima += 1;
      }
      if (
        f.id === "mahalaya" ||
        f.id === "diwali" ||
        f.id === "kali-puja" ||
        f.id === "vat-savitri"
      ) {
        counts.amavasya += 1;
      }
    }
    return counts;
  }, [activeFestivals]);

  const filteredFestivals = React.useMemo(() => {
    let list = activeFestivals;

    if (category !== "all") {
      list = list.filter((f) => {
        if (f.category === category) return true;
        if (category === "ekadashi" && (f.id === "gita-jayanti" || f.id === "devutthana-ekadashi")) {
          return true;
        }
        if (
          category === "sankranti" &&
          (f.id === "makar-sankranti" || f.id === "pohela-boishakh" || f.id === "charak-puja")
        ) {
          return true;
        }
        if (
          category === "purnima" &&
          ["hanuman-jayanti", "holi", "guru-purnima", "raksha-bandhan", "kojagari-lakshmi-puja"].includes(f.id)
        ) {
          return true;
        }
        if (
          category === "amavasya" &&
          ["mahalaya", "diwali", "kali-puja", "vat-savitri"].includes(f.id)
        ) {
          return true;
        }
        if (category === "bengali" && BENGALI_FESTIVAL_IDS.has(f.id)) {
          return true;
        }
        return false;
      });
    }

    if (selectedMonth > 0) {
      const mStr = String(selectedMonth).padStart(2, "0");
      list = list.filter((f) => f.dateStr.slice(5, 7) === mStr);
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter((f) => {
        const nameAll = `${f.name.en || ""} ${f.name.bn || ""} ${f.name.hi || ""}`.toLowerCase();
        const tithiStr = (f.tithi[lang] || f.tithi.en || "").toLowerCase();
        const monthStr = (f.hinduMonth?.[lang] || f.hinduMonth?.en || "").toLowerCase();
        return nameAll.includes(q) || tithiStr.includes(q) || monthStr.includes(q);
      });
    }

    return list;
  }, [activeFestivals, category, selectedMonth, search, lang]);

  const nextUpcoming = React.useMemo<FestivalViewModel | null>(() => {
    if (upcomingData && upcomingData.length > 0) {
      return mapApiFestival(upcomingData[0]);
    }
    if (calendarData?.next_upcoming) {
      return mapApiFestival(calendarData.next_upcoming);
    }

    const allKnown = Object.values(VEDIC_FESTIVALS_BY_YEAR).flat();
    const sorted = [...allKnown].sort((a, b) => a.dateStr.localeCompare(b.dateStr));
    const future = sorted.filter((f) => f.dateStr >= todayIso);
    const target = future[0] || sorted[0];
    if (!target) return null;

    const [ty, tm, td] = target.dateStr.split("-").map(Number);
    const [cy, cm, cd] = todayIso.split("-").map(Number);
    const diffMs = Date.UTC(ty, tm - 1, td) - Date.UTC(cy, cm - 1, cd);
    const daysRemaining = Math.max(0, Math.round(diffMs / 86400000));

    return {
      ...mapStaticFestival(target),
      daysRemaining,
      isToday: daysRemaining === 0,
    };
  }, [upcomingData, calendarData, todayIso]);

  return (
    <div className="min-h-screen bg-[#fff8f3] text-slate-900 flex flex-col font-sans">
      <SiteHeader />

      <main className="relative flex-1 w-full pb-28 overflow-hidden">
        {/* Cosmic Ambient Auras */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-amber-200/40 via-orange-100/25 to-transparent blur-3xl opacity-80" />
          <div className="absolute top-20 -right-20 w-96 h-96 opacity-[0.03] animate-celestial-spin">
            <Image
              src="/images/panchang/zodiac-wheel-gold.webp"
              alt="Zodiac Yantra"
              width={384}
              height={384}
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
          {/* Breadcrumb Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-semibold text-amber-950/80">
            <div className="flex items-center gap-2">
              <Link href="/" className="hover:text-amber-700 transition-colors flex items-center gap-1.5">
                <Compass className="size-3.5 text-amber-600" />
                <span>{tr("Astra Home", "অ্যাস্ট্রা হোম", "एस्ट्रा होम")}</span>
              </Link>
              <span className="text-amber-900/30">/</span>
              <span className="text-slate-900 font-bold">
                {tr("Vedic Festival Calendar", "বৈদিক উৎসব ও ব্রত পঞ্জিকা", "वैदिक उत्सव एवं व्रत पंचांग")}
              </span>
            </div>

            <Link
              href="/panchang"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-950 bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-xl transition-all"
            >
              <Sun className="size-3.5 text-amber-600" />
              <span>
                {tr(
                  "View Daily Panchang & Horas →",
                  "দৈনিক পঞ্চাঙ্গ ও হোরা দেখুন →",
                  "दैनिक पंचांग एवं होरा देखें →",
                )}
              </span>
            </Link>
          </div>

          {/* Luxury Vedic Cosmic Hero Banner */}
          <section className="relative overflow-hidden rounded-3xl border border-amber-900/15 bg-gradient-to-br from-[#1A1224] via-[#0D0A17] to-[#08060E] p-6 sm:p-10 text-white shadow-[0_20px_50px_rgba(20,10,35,0.4)]">
            <div className="pointer-events-none absolute -right-16 -bottom-16 w-80 h-80 opacity-15">
              <Image
                src="/images/panchang/zodiac-wheel-gold.png"
                alt="Zodiac Wheel"
                width={320}
                height={320}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="relative max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 border border-amber-400/30 px-3.5 py-1 text-xs font-bold text-amber-300 shadow-2xs">
                <PartyPopper className="size-3.5 text-amber-400" />
                <span>
                  {tr(
                    "Drik Ganita Ephemeris Almanac (2025 – 2029)",
                    "দৃক্‌গণিত ও নাসা এফিমেরিস পঞ্জিকা (২০২৫ – ২০২৯)",
                    "दृक गणित एवं एफ़ेमेरिस पंचांग (2025 – 2029)",
                  )}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFF8E7] leading-tight">
                {tr(
                  `Vedic Festivals, Ekadashi & Vrats · ${selectedYear}`,
                  `সনাতন উৎসব, একাদশী ও ব্রত পঞ্জিকা · ${selectedYear}`,
                  `सनातन पर्व, एकादशी एवं व्रत पंचांग · ${selectedYear}`,
                )}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {tr(
                  "Drik-verified lunar tithis, Adhika Masa adjustments, Ekadashi Parana, Pradosh, Solar Sankrantis, Bhadra/Sutak alerts & Sidh Upay.",
                  "শাস্ত্রীয় তিথি-ব্যাপ্তি, মলমাস সমন্বয়, একাদশী পারণ সময়, প্রদোষ, সংক্রান্তি, গ্রহণ সূতক ও সিদ্ধ উপায়সহ নিখুঁত পঞ্জিকা।",
                  "शास्त्रीय तिथि-व्याप्ति, अधिक मास समन्वय, एकादशी पारण समय, प्रदोष, संक्रांति, ग्रहण सूतक व सिद्ध उपाय सहित प्रामाणिक पंचांग।",
                )}
              </p>
            </div>
          </section>

          {/* Dynamic Year, Location, Tradition & Ayanamsa Controls */}
          <div className="rounded-2xl border border-amber-900/15 bg-white/95 p-4 shadow-sm backdrop-blur-md space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                <span className="text-xs font-bold text-slate-500 mr-1 shrink-0 flex items-center gap-1.5">
                  <CalendarDays className="size-4 text-amber-600" />
                  <span>{tr("Select Year:", "বছর নির্বাচন:", "वर्ष चुनें:")}</span>
                </span>

                {AVAILABLE_YEARS.map((yr) => {
                  const active = selectedYear === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setSelectedYear(yr)}
                      className={cn(
                        "px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all border cursor-pointer shrink-0",
                        active
                          ? "bg-gradient-to-r from-[#D97706] to-[#EA580C] text-white border-[#B45309] shadow-md"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300",
                      )}
                    >
                      {yr}
                    </button>
                  );
                })}
              </div>

              <span className="text-xs font-semibold text-amber-900/80 shrink-0">
                {filteredFestivals.length}{" "}
                {tr("Sacred Dates Listed", "টি তিথি ও উৎসব তালিকাভুক্ত", "पर्व व तिथियाँ सूचीबद्ध")}
              </span>
            </div>

            {/* City Search + Presets, Tradition & Ayanamsa Bar */}
            <div className="space-y-3 pt-3 border-t border-amber-900/10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                <div className="lg:col-span-6 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-amber-600" />
                    {tr("Search Any City (Sunrise & Muhurat):", "যেকোনো শহর খুঁজুন (সূর্যোদয় ও মুহূর্ত):", "कोई भी शहर चुनें (सूर्योदय व मुहूर्त):")}
                  </span>
                  <BirthPlaceField
                    value={selectedPlace}
                    onChange={(p) => {
                      if (p) setSelectedPlace(p);
                    }}
                    birthDate={cityBirthRef}
                    language={lang}
                  />
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {CITY_PRESETS.map((c) => {
                      const isActive = Math.abs(selectedPlace.latitude - c.lat) < 0.05 && Math.abs(selectedPlace.longitude - c.lon) < 0.05;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() =>
                            setSelectedPlace({
                              place: c.name,
                              displayName: c.name,
                              latitude: c.lat,
                              longitude: c.lon,
                              timezoneName: c.tz,
                              timezoneOffset: null,
                              timezoneLabel: null,
                              timezoneAbbreviation: null,
                              isDst: false,
                            })
                          }
                          className={cn(
                            "px-2 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer transition-colors",
                            isActive
                              ? "bg-amber-100 text-amber-950 border-amber-400"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-amber-50",
                          )}
                        >
                          {c.label[lang] || c.label.en}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-3 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs">
                  <span className="font-bold text-slate-600 flex items-center gap-1.5 shrink-0">
                    <Moon className="size-3.5 text-amber-600" />
                    {tr("Calendar:", "পঞ্জিকা:", "पंचांग:")}
                  </span>
                  <div className="flex rounded-lg bg-white border border-slate-200 p-0.5">
                    {(["amanta", "purnimanta"] as const).map((trad) => (
                      <button
                        key={trad}
                        type="button"
                        onClick={() => setTradition(trad)}
                        className={cn(
                          "px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer",
                          tradition === trad
                            ? "bg-amber-600 text-white"
                            : "text-slate-600 hover:text-slate-900",
                        )}
                      >
                        {trad === "amanta"
                          ? tr("Amanta", "অমান্ত", "अमांत")
                          : tr("Purnimanta", "পূর্ণিমান্ত", "पूर्णिमांत")}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="lg:col-span-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs">
                  <Globe2 className="size-3.5 text-amber-600 shrink-0" />
                  <span className="font-bold text-slate-600 shrink-0">
                    {tr("Ayanamsa:", "অয়নাংশ:", "अयनांश:")}
                  </span>
                  <select
                    aria-label="Ayanamsa"
                    value={ayanamsa}
                    onChange={(e) => setAyanamsa(e.target.value)}
                    className="flex-1 bg-transparent font-bold text-slate-900 focus:outline-hidden cursor-pointer"
                  >
                    {AYANAMSA_OPTIONS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label[lang] || a.label.en}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Personal Janma Rashi & Nakshatra Tara Bala Tip Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/50 px-3 py-2 text-xs">
                  <Sparkles className="size-3.5 text-amber-600 shrink-0" />
                  <span className="font-bold text-amber-950 shrink-0">
                    {tr("My Rashi (Chandra Bala):", "আমার জন্মরাশি:", "मेरी जन्म राशि:")}
                  </span>
                  <select
                    aria-label="Birth Rashi"
                    value={birthRashiIdx === null ? "" : String(birthRashiIdx)}
                    onChange={(e) => handleRashiChange(e.target.value)}
                    className="flex-1 bg-transparent font-bold text-slate-900 focus:outline-hidden cursor-pointer"
                  >
                    <option value="">{tr("Optional — Any Rashi", "ঐচ্ছিক — নির্বাচন করুন", "वैकल्पिक — चुनें")}</option>
                    {RASHI_NAMES_TRI.map((r, i) => (
                      <option key={r.en} value={i}>
                        {r[lang]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/50 px-3 py-2 text-xs">
                  <Star className="size-3.5 text-amber-600 shrink-0" />
                  <span className="font-bold text-amber-950 shrink-0">
                    {tr("My Nakshatra (Tara Bala):", "আমার জন্ম নক্ষত্র:", "मेरा जन्म नक्षत्र:")}
                  </span>
                  <select
                    aria-label="Birth Nakshatra"
                    value={birthNakIdx === null ? "" : String(birthNakIdx)}
                    onChange={(e) => handleNakChange(e.target.value)}
                    className="flex-1 bg-transparent font-bold text-slate-900 focus:outline-hidden cursor-pointer"
                  >
                    <option value="">{tr("Optional — Any Nakshatra", "ঐচ্ছিক — নির্বাচন করুন", "वैकल्पिक — चुनें")}</option>
                    {NAKSHATRA_NAMES_TRI.map((n, i) => (
                      <option key={n.en} value={i}>
                        {n[lang]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>

          {/* Spotlight / Next Upcoming Festival Banner */}
          {nextUpcoming && (
            <div className="relative overflow-hidden rounded-3xl border border-amber-400 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="size-16 sm:size-20 rounded-2xl bg-white p-2 shadow-md border border-amber-300 flex items-center justify-center shrink-0">
                    <nextUpcoming.clipart size={64} />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-600 text-white px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider shadow-2xs">
                        <Flame className="size-3 fill-yellow-200 text-yellow-200" />
                        <span>
                          {tr("Next Upcoming Festival", "পরবর্তী আসন্ন মহোৎসব", "अगला आगामी महापर्व")}
                        </span>
                      </span>

                      {nextUpcoming.daysRemaining !== undefined && (
                        <span className="rounded-full bg-white/90 border border-amber-300 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                          {nextUpcoming.daysRemaining === 0
                            ? tr("Today!", "আজ অনুষ্ঠিত হচ্ছে!", "आज पावन पर्व है!")
                            : nextUpcoming.daysRemaining === 1
                            ? tr("Tomorrow", "আগামীকাল", "कल है")
                            : tr(
                                `In ${nextUpcoming.daysRemaining} days`,
                                `আর ${nextUpcoming.daysRemaining} দিন বাকি`,
                                `${nextUpcoming.daysRemaining} दिन शेष`,
                              )}
                        </span>
                      )}

                      {nextUpcoming.hinduMonth?.[lang] && (
                        <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                          {nextUpcoming.hinduMonth[lang]}
                        </span>
                      )}
                    </div>

                    <h2 className="font-display text-xl sm:text-2xl font-black text-slate-900">
                      {nextUpcoming.name[lang] || nextUpcoming.name.en}
                    </h2>

                    <p className="text-xs font-semibold text-amber-900">
                      {nextUpcoming.date[lang] || nextUpcoming.date.en} (
                      {nextUpcoming.dayOfWeek[lang] || nextUpcoming.dayOfWeek.en}) •{" "}
                      <span className="font-bold">{nextUpcoming.tithi[lang] || nextUpcoming.tithi.en}</span>
                      {nextUpcoming.tithiWindow ? ` (${nextUpcoming.tithiWindow})` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <FeaturePdfButton
                    endpoint={endpoints.astrology.festivalsPdf}
                    filenamePrefix="Festivals"
                    subjectName={String(selectedYear)}
                    getPayload={(pdfLang) => ({
                      year: selectedYear,
                      ref_date: todayIso,
                      city: selectedCity.name,
                      latitude: selectedCity.lat,
                      longitude: selectedCity.lon,
                      timezone_name: selectedCity.tz,
                      ayanamsa,
                      tradition,
                      include_all: true,
                      ...(calendarData ? { data: calendarData as unknown as Record<string, unknown> } : {}),
                      language: pdfLang,
                    })}
                  />
                  <Link
                    href="/appointments"
                    className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all"
                  >
                    <Video className="size-3.5" />
                    <span>
                      {tr("Consult Astrologer for Muhurat", "পূজা ও মুহূর্তের পরামর্শ বুক করুন", "मुहूर्त व पूजा हेतु परामर्श लें")}
                    </span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {nextUpcoming.muhurat?.[lang] && (
                  <div className="rounded-2xl bg-white/85 border border-amber-200/80 p-3.5 text-xs text-amber-950 flex items-center gap-2">
                    <Clock className="size-4 text-amber-600 shrink-0" />
                    <span>
                      <strong className="text-amber-900">
                        {tr("Auspicious Muhurat:", "শুভ পূজা মুহূর্ত:", "शुभ पूजा मुहूर्त:")}
                      </strong>{" "}
                      {nextUpcoming.muhurat[lang]}
                    </span>
                  </div>
                )}

                {nextUpcoming.parana?.[lang] && (
                  <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 flex items-center gap-2">
                    <Star className="size-4 text-emerald-600 shrink-0" />
                    <span>
                      <strong className="text-emerald-900">
                        {tr("Parana / Arghya:", "পারণ / অর্ঘ্য সময়:", "पारण / अर्घ्य समय:")}
                      </strong>{" "}
                      {nextUpcoming.parana[lang]}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Search, Category & Month Filter Section */}
          <div className="space-y-3.5">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr(
                  "Search festival, Ekadashi, Grahan, Hindu month or tithi...",
                  "উৎসব, একাদশী, গ্রহণ, হিন্দু মাস বা তিথি দিয়ে খুঁজুন...",
                  "त्योहार, एकादशी, ग्रहण, हिन्दू मास या तिथि खोजें...",
                )}
                className="w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-10 py-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500 shadow-2xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            {/* Category Pills with Dynamic Counts */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {(
                [
                  { id: "all", label: tr("All Dates", "সকল উৎসব", "सभी पर्व") },
                  { id: "major", label: tr("Major Festivals", "প্রধান মহোৎসব", "प्रमुख महापर्व") },
                  { id: "bengali", label: tr("Bengali & Regional", "বাঙালি উৎসব", "बंगाल व क्षेत्रीय") },
                  { id: "vrat", label: tr("Vrats & Shivaratri", "ব্রত ও শিবরাত্রি", "व्रत व शिवरात्रि") },
                  { id: "ekadashi", label: tr("Ekadashi", "একাদশী", "एकादशी") },
                  { id: "pradosh", label: tr("Pradosh", "প্রদোষ", "प्रदोष") },
                  { id: "purnima", label: tr("Purnima", "পূর্ণিমা", "पूर्णिमा") },
                  { id: "amavasya", label: tr("Amavasya", "অমাবস্যা", "अमावस्या") },
                  { id: "sankranti", label: tr("Sankranti", "সংক্রান্তি", "संक्रांति") },
                  { id: "jayanti", label: tr("Jayanti", "জয়ন্তী", "जयंती") },
                  { id: "eclipse", label: tr("Grahan (Eclipse)", "সূর্য ও চন্দ্রগ্রহণ", "ग्रहण") },
                ] as const
              ).map((cat) => {
                const active = category === cat.id;
                const count = categoryCounts[cat.id] ?? 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "rounded-xl px-3.5 py-2 text-xs font-bold transition-all border shrink-0 cursor-pointer flex items-center gap-1.5",
                      active
                        ? "bg-amber-600 text-white border-amber-700 shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-amber-50",
                    )}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                        active ? "bg-white/20 text-white" : "bg-amber-50 text-amber-800",
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Month Filter Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {MONTH_OPTIONS.map((m) => {
                const active = selectedMonth === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMonth(m.id)}
                    className={cn(
                      "rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all border shrink-0 cursor-pointer",
                      active
                        ? "bg-slate-900 text-amber-300 border-slate-900"
                        : "bg-white/80 text-slate-600 border-slate-200 hover:bg-amber-50",
                    )}
                  >
                    {m[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Festival Cards Grid */}
          <div className="space-y-4">
            {isLoading && activeFestivals.length === 0 ? (
              <div className="py-24 text-center rounded-3xl border border-slate-200 bg-white shadow-sm">
                <p className="text-sm font-bold text-slate-500">
                  {tr("Loading Drik festival almanac…", "পঞ্জিকা লোড হচ্ছে…", "पंचांग लोड हो रहा है…")}
                </p>
              </div>
            ) : filteredFestivals.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-amber-900/15 bg-white p-12 text-center space-y-4 shadow-sm">
                <div className="size-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                  <PartyPopper className="size-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display text-lg font-bold text-slate-900">
                    {tr("No festivals found", "কোনো উৎসব পাওয়া যায়নি", "कोई पर्व नहीं मिला")}
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {tr(
                      "Try clearing your search query, changing the month, or switching categories.",
                      "অন্য কোনো মাস, নাম বা ফিল্টার নির্বাচন করে দেখুন।",
                      "कृपया माह, खोज शब्द या श्रेणी बदलकर देखें।",
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCategory("all");
                    setSelectedMonth(0);
                    setSearch("");
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 text-white shadow-xs cursor-pointer"
                >
                  {tr("Reset All Filters", "সব ফিল্টার রিসেট করুন", "फ़िल्टर रीसेट करें")}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFestivals.map((f) => {
                  const ClipartComponent = f.clipart;
                  const isExpanded = expandedId === f.id;
                  const personalTip = computePersonalTaraTip(
                    f.nakshatraIndex,
                    f.moonRashiIndex,
                    birthNakIdx,
                    birthRashiIdx,
                    lang,
                  );

                  return (
                    <div
                      key={f.id}
                      className="group overflow-hidden rounded-3xl border border-amber-900/15 bg-white/95 backdrop-blur-md shadow-xs hover:shadow-md hover:border-amber-400 transition-all duration-300"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : f.id)}
                        className="w-full p-5 sm:p-6 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="size-16 sm:size-20 rounded-2xl bg-gradient-to-br from-[#FFFBF2] to-[#FAF3E0] border border-amber-200/80 p-2 shadow-2xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
                            <ClipartComponent size={56} />
                          </div>

                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold px-2.5 py-0.5">
                                {f.badge[lang] || f.badge.en}
                              </span>
                              {f.hinduMonth?.[lang] && (
                                <span
                                  className={cn(
                                    "rounded-full text-[10px] font-bold px-2 py-0.5",
                                    f.isAdhika
                                      ? "bg-purple-100 text-purple-900"
                                      : "bg-slate-100 text-slate-700",
                                  )}
                                >
                                  {f.hinduMonth[lang]}
                                </span>
                              )}
                              {f.calculationBasis && (
                                <span className="rounded-full bg-orange-50 border border-orange-200/70 text-orange-900 text-[10px] font-semibold px-2 py-0.5">
                                  {f.calculationBasis === "solar_ingress"
                                    ? tr("Solar Ingress", "সৌর সংক্রান্তি", "सौर संक्रांति")
                                    : f.calculationBasis === "purnimanta"
                                    ? tr("Purnimanta", "পূর্ণিমান্ত", "पूर्णिमांत")
                                    : tr("Amanta", "অমান্ত", "अमांत")}
                                </span>
                              )}
                              {personalTip && (
                                <span
                                  className={cn(
                                    "rounded-full text-[10px] font-bold px-2 py-0.5",
                                    personalTip.isAuspicious
                                      ? "bg-emerald-100 text-emerald-900"
                                      : "bg-amber-200 text-amber-950",
                                  )}
                                >
                                  {personalTip.badge}
                                </span>
                              )}
                              <span className="text-xs text-slate-500 font-medium">
                                {f.dayOfWeek[lang] || f.dayOfWeek.en}
                              </span>
                              {f.caution?.[lang] && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5">
                                  <AlertTriangle className="size-2.5" />
                                  {tr("Caution", "সতর্কতা", "सावधानी")}
                                </span>
                              )}
                            </div>

                            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
                              {f.name[lang] || f.name.en}
                            </h3>

                            <p className="text-xs text-amber-900 font-semibold truncate">
                              {f.date[lang] || f.date.en} •{" "}
                              <span className="font-medium text-slate-600">
                                {f.tithi[lang] || f.tithi.en}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          {f.muhurat?.[lang] && (
                            <span className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-950 flex items-center gap-1.5 shadow-2xs">
                              <Clock className="size-3 text-amber-600 shrink-0" />
                              <span className="truncate max-w-[190px]">{f.muhurat[lang]}</span>
                            </span>
                          )}

                          <span className="flex size-8 items-center justify-center rounded-xl bg-slate-100 text-slate-600 group-hover:bg-amber-100 group-hover:text-amber-900 transition-colors shrink-0">
                            {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                          </span>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-amber-900/10 bg-gradient-to-b from-[#fff8f3] to-[#FAF6EE]/50 p-5 sm:p-7 space-y-5 animate-in slide-in-from-top-2 duration-200">
                          {/* Panchang Metadata Strip: Tithi Window, Nakshatra, Samvat */}
                          {(f.tithiWindow || f.nakshatra?.[lang] || f.samvatInfo || f.parana?.[lang]) && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              {f.tithiWindow && (
                                <div className="rounded-xl bg-white border border-amber-200/80 p-3 text-xs">
                                  <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700">
                                    {tr("Exact Tithi Window", "তিথির সময়সীমা", "तिथि अवधि")}
                                  </span>
                                  <span className="font-bold text-slate-900">{f.tithiWindow}</span>
                                </div>
                              )}
                              {f.nakshatra?.[lang] && (
                                <div className="rounded-xl bg-white border border-amber-200/80 p-3 text-xs">
                                  <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700">
                                    {tr("Prevailing Nakshatra", "নক্ষত্র যোগ", "नक्षत्र")}
                                  </span>
                                  <span className="font-bold text-slate-900">{f.nakshatra[lang]}</span>
                                </div>
                              )}
                              {f.samvatInfo && (
                                <div className="rounded-xl bg-white border border-amber-200/80 p-3 text-xs">
                                  <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700">
                                    {tr("Samvat & Calendar", "সম্বৎ ও শকাব্দ", "संवत् एवं शक")}
                                  </span>
                                  <span className="font-bold text-slate-900">{f.samvatInfo}</span>
                                </div>
                              )}
                              {f.parana?.[lang] && (
                                <div className="sm:col-span-2 lg:col-span-3 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950 flex items-center gap-2">
                                  <Star className="size-4 text-emerald-600 shrink-0" />
                                  <span>
                                    <strong>
                                      {tr("Vrat Parana / Moonrise:", "ব্রত পারণ / চন্দ্রোদয়:", "व्रत पारण / चंद्रोदय:")}
                                    </strong>{" "}
                                    {f.parana[lang]}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Personal Rashi-Tara Tip Box */}
                          {personalTip && (
                            <div
                              className={cn(
                                "rounded-2xl border p-3.5 text-xs flex items-start gap-2.5",
                                personalTip.isAuspicious
                                  ? "border-emerald-300 bg-emerald-50/90 text-emerald-950"
                                  : "border-amber-300 bg-amber-50/90 text-amber-950",
                              )}
                            >
                              <Sparkles
                                className={cn(
                                  "size-4 shrink-0 mt-0.5",
                                  personalTip.isAuspicious ? "text-emerald-600" : "text-amber-600",
                                )}
                              />
                              <div>
                                <span className="font-extrabold uppercase tracking-wider text-[10px] block">
                                  {tr("Personal Rashi & Tara Bala Guidance", "ব্যক্তিগত রাশি ও তারা-বল পরামর্শ", "व्यक्तिगत राशि एवं ताराबल सुझाव")}
                                </span>
                                <p className="font-semibold leading-relaxed">{personalTip.tip}</p>
                              </div>
                            </div>
                          )}

                          {/* Bhadra / Eclipse Sutak Caution Banner */}
                          {f.caution?.[lang] && (
                            <div className="rounded-2xl border border-rose-300 bg-rose-50/90 p-3.5 text-xs text-rose-950 flex items-start gap-2.5">
                              <AlertTriangle className="size-4 text-rose-600 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-extrabold uppercase tracking-wider text-[10px] text-rose-700 block">
                                  {tr("Shastric Caution (Bhadra / Sutak)", "শাস্ত্রীয় সতর্কতা (ভদ্রা / সূতক)", "शास्त्रीय सावधानी (भद्रा / सूतक)")}
                                </span>
                                <p className="font-semibold leading-relaxed">{f.caution[lang]}</p>
                              </div>
                            </div>
                          )}

                          {/* Sacred Shloka */}
                          {f.shloka && (
                            <div className="relative rounded-2xl border border-amber-300/80 bg-gradient-to-r from-[#fdf3ec] via-[#fbdeca]/60 to-[#fdf3ec] p-4 text-center shadow-2xs">
                              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-800 block mb-1">
                                ॐ {tr("Sacred Vedic Shloka", "পবিত্র বৈদিক শ্লোক ও স্তোত্র", "पावन वैदिक श्लोक एवं मंत्र")} ॐ
                              </span>
                              <p className="font-serif text-sm sm:text-base font-semibold text-amber-950 leading-relaxed italic">
                                &ldquo;{f.shloka}&rdquo;
                              </p>
                            </div>
                          )}

                          {/* Significance & Description */}
                          <div className="space-y-1.5">
                            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                              <BookOpen className="size-3.5 text-amber-600" />
                              <span>
                                {tr("Spiritual Significance", "উৎসবের শাস্ত্রীয় মহিমা ও বিবরণ", "आध्यात्मिक महत्व एवं विवरण")}
                              </span>
                            </h4>
                            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                              {f.desc[lang] || f.desc.en}
                            </p>
                          </div>

                          {/* Sidh Sutra / Lal Kitab Remedy */}
                          {f.remedy?.[lang] && (
                            <div className="rounded-2xl border border-amber-300/70 bg-amber-50/70 p-4 space-y-1">
                              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                                <Sparkles className="size-3.5 text-amber-600" />
                                <span>
                                  {tr("Sidh Remedy & Daan Upay", "সিদ্ধ প্রতিকার ও দান উপায়", "सिद्ध उपाय एवं दान विधि")}
                                </span>
                              </h4>
                              <p className="text-xs text-amber-950 leading-relaxed font-medium">
                                {f.remedy[lang]}
                              </p>
                            </div>
                          )}

                          {/* Rituals / Puja Vidhi Checklist */}
                          {f.rituals?.[lang] && f.rituals[lang].length > 0 && (
                            <div className="space-y-2 pt-2 border-t border-amber-900/10">
                              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                                <Sparkles className="size-3.5 text-amber-600" />
                                <span>
                                  {tr("Sacred Rituals & Puja Vidhi", "পূজা বিধি ও ভক্তিমূলক আচার", "पूजा विधि एवं भक्ति नियम")}
                                </span>
                              </h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {f.rituals[lang].map((ritual: string, rIdx: number) => (
                                  <div
                                    key={rIdx}
                                    className="rounded-xl bg-white/90 border border-slate-200/90 p-2.5 text-xs text-slate-700 flex items-start gap-2 shadow-2xs"
                                  >
                                    <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                    <span>{ritual}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Consult Astrologer CTA */}
                          <div className="pt-3 border-t border-amber-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <span className="text-xs font-semibold text-slate-600">
                              {tr(
                                "Book consultation for customized ritual muhurat and planetary remedies:",
                                "এই তিথিতে বিশেষ পূজা, ব্রত বা সংকল্পের জন্য বৈদিক পরামর্শ নিন:",
                                "इस तिथि पर विशेष पूजा, व्रत व ग्रह उपाय हेतु वैदिक परामर्श लें:",
                              )}
                            </span>

                            <Link
                              href="/appointments"
                              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-xs shadow-xs transition-all w-fit"
                            >
                              <Video className="size-3.5" />
                              <span>
                                {tr("Consult Astrologer", "জ্যোতিষীর পরামর্শ বুক করুন", "ज्योतिषी से परामर्श लें")}
                              </span>
                              <ArrowRight className="size-3.5" />
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
