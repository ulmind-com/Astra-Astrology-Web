"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  Calendar as CalendarIcon,
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Flame,
  Gem,
  GraduationCap,
  Heart,
  HelpCircle,
  Info,
  Languages,
  MessageSquare,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Sunset,
  Sunrise,
  User,
  Users,
  Video,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { SiteFooter } from "@/components/layout/site-footer";
import { KundliDateInput, KundliTimeInput } from "@/components/astrology/birth-datetime-inputs";
import { SiteHeader } from "@/components/layout/site-header";
import { AppointmentCalendarPicker } from "@/components/appointments/appointment-calendar-picker";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  LoadingBlock,
  Modal,
  StatusDot,
  Textarea,
} from "@/components/ui";
import { appointmentApi, astrologerApi, reviewApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import {
  APPOINTMENT_ERRORS,
  calendarDayLabel,
  errorText,
  istDate,
  istDateTime,
  istTime as clock,
  pick,
  skillName,
  skillSearchText,
  focusAreaName,
  spokenLanguageList,
  usePick,
} from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { getSlotMuhurat, type SlotMuhuratInfo } from "@/lib/muhurat-helper";
import {
  SKILLS,
  type AstrologerPublic,
  type AstrologyLanguage,
  type Skill,
} from "@/types";

export const CONSULTATION_PILLARS = [
  {
    id: "career_wealth",
    labelEn: "Career & Wealth",
    labelBn: "কর্মজীবন ও ধনসম্পদ",
    labelHi: "करियर और धन",
    icon: "💼",
    descEn: "Job promotions, business growth, financial prosperity & timing.",
    descBn: "চাকরির পদোন্নতি, আর্থিক সমৃদ্ধি, ব্যবসায়িক লাভ ও শুভ সময়কাল।",
    descHi: "नौकरी पदोन्नति, वित्तीय लाभ, व्यापार वृद्धि व अनुकूल समय।",
  },
  {
    id: "love_marriage",
    labelEn: "Love & Kundali Milan",
    labelBn: "প্রেম ও বিবাহ মিলন",
    labelHi: "विवाह व प्रेम संबंध",
    icon: "💍",
    descEn: "Compatibility, marriage timing, Ashtakoot Gun Milan, Manglik remedies.",
    descBn: "যোটক বিচার, বিবাহের শুভ মুহূর্ত, মাঙ্গলিক দোষ ও দাম্পত্য সুখ।",
    descHi: "गुण मिलान, विवाह का समय, मांगलिक दोष निवारण व दांपत्य सुख।",
  },
  {
    id: "health_longevity",
    labelEn: "Health & Vitality",
    labelBn: "স্বাস্থ্য ও দীর্ঘায়ু",
    labelHi: "स्वास्थ्य व आरोग्यता",
    icon: "🌿",
    descEn: "Planetary affliction on physical & mental well-being, Vedic remedies.",
    descBn: "শারীরিক ও মানসিক গ্রহদোষ, আয়ু বিচার এবং বৈদিক রোগ প্রতিকার।",
    descHi: "ग्रह जनित स्वास्थ्य समस्या, मानसिक शांति व वैदिक उपचार।",
  },
  {
    id: "dosha_graha_shanti",
    labelEn: "Graha Shanti & Doshas",
    labelBn: "গ্রহশান্তি ও কালসর্প দোষ",
    labelHi: "दोष निवारण व शांति",
    icon: "🔥",
    descEn: "Kalsarpa, Sade Sati, Pitra Dosha, Rahu-Ketu mitigation.",
    descBn: "কালসর্প, সাড়ে সাতি, পিতৃ দোষ এবং রাহু-কেতু শান্তির বৈদিক প্রতিবিধান।",
    descHi: "कालसर्प, साढ़े साती, पितृ दोष व राहु-केतु निवारण।",
  },
  {
    id: "business_expansion",
    labelEn: "Business & Investments",
    labelBn: "ব্যবসা ও বাণিজ্য বিস্তার",
    labelHi: "व्यापार व निवेश",
    icon: "📈",
    descEn: "Partnership compatibility, auspicious launch dates, growth strategies.",
    descBn: "ব্যবসায়িক অংশীদারি, নতুন উদ্যোগের শুভ দিন ও অর্থনৈতিক সমৃদ্ধি।",
    descHi: "साझेदारी, नए कार्य का शुभारंभ व व्यावसायिक समृद्धि।",
  },
  {
    id: "spiritual_guidance",
    labelEn: "Spiritual Path & Moksha",
    labelBn: "আধ্যাত্মিক সাধনা ও জ্ঞান",
    labelHi: "अध्यात्म व मोक्ष मार्ग",
    icon: "🕉️",
    descEn: "Ishta Devata, soul purpose, mantra sadhana, karmic liberation.",
    descBn: "ইষ্ট দেবতা নির্ণয়, আত্মার উদ্দেশ্য, সিদ্ধ মন্ত্র সাধনা ও কর্মফল শোধন।",
    descHi: "इष्ट देवता, जीवन का उद्देश्य, मंत्र साधना व कर्म शुद्धि।",
  },
] as const;

const pillarLabel = (p: (typeof CONSULTATION_PILLARS)[number], language: AstrologyLanguage) =>
  pick<string>(language, p.labelEn, p.labelBn, p.labelHi);
const pillarText = (p: (typeof CONSULTATION_PILLARS)[number], language: AstrologyLanguage) =>
  pick<string>(language, p.descEn, p.descBn, p.descHi);

/** The compatibility card's words come from the server in English. */
const HARMONY: Record<string, readonly [bn: string, hi: string]> = {
  "Divine Synergy": ["দিব্য মিল", "दिव्य सामंजस्य"],
  "Highly Auspicious": ["অত্যন্ত শুভ", "अत्यंत शुभ"],
  "Guru-Surya Trine: Divine guidance & clarity alignment": [
    "গুরু-সূর্য ত্রিকোণ: সঠিক পথনির্দেশ ও স্পষ্টতা",
    "गुरु-सूर्य त्रिकोण: सही मार्गदर्शन और स्पष्टता",
  ],
  "Chandra Shuddhi: Mind-to-mind receptive flow": [
    "চন্দ্র শুদ্ধি: মনের সহজ বোঝাপড়া",
    "चंद्र शुद्धि: मन की सहज समझ",
  ],
  "Guru-Brihaspati Harmony: Fosters immediate mutual trust and deep predictive accuracy": [
    "বৃহস্পতির সামঞ্জস্য: পারস্পরিক বিশ্বাস ও গভীর বিচার",
    "बृहस्पति का सामंजस्य: आपसी विश्वास और गहरा विश्लेषण",
  ],
  "Chandra-Kendra Connection: Receptive psychological synchronicity for remedial healing": [
    "চন্দ্র-কেন্দ্র যোগ: মনের মিল ও প্রতিকারে সহায়ক",
    "चंद्र-केंद्र योग: मन का मेल और उपाय में सहायक",
  ],
  "Surya-Mangal Trine: High energetic activation for career & wealth breakthroughs": [
    "সূর্য-মঙ্গল ত্রিকোণ: কর্মজীবন ও অর্থে নতুন উদ্যম",
    "सूर्य-मंगल त्रिकोण: करियर और धन में नई ऊर्जा",
  ],
  "Budha-Shukra Resonance: Smooth, articulate communication & emotional peace": [
    "বুধ-শুক্র সামঞ্জস্য: সহজ কথোপকথন ও মানসিক শান্তি",
    "बुध-शुक्र सामंजस्य: सहज संवाद और मानसिक शांति",
  ],
};
const harmonyText = (text: string, language: AstrologyLanguage) =>
  pick(language, text, HARMONY[text]?.[0] ?? text, HARMONY[text]?.[1] ?? text);

/** The special day the server finds (by its key), in the three languages. */
const TRANSIT_DAYS: Record<string, readonly [en: string, bn: string, hi: string]> = {
  surya_grahan: ["Solar Eclipse", "সূর্যগ্রহণ", "सूर्य ग्रहण"],
  chandra_grahan: ["Lunar Eclipse", "চন্দ্রগ্রহণ", "चंद्र ग्रहण"],
  amavasya: ["Amavasya (New Moon)", "অমাবস্যা তিথি", "अमावस्या तिथि"],
  purnima: ["Purnima (Full Moon)", "পূর্ণিমা তিথি", "पूर्णिमा तिथि"],
  shani_pradosh: ["Shani Pradosh", "শনি প্রদোষ", "शनि प्रदोष"],
  ekadashi: ["Ekadashi", "একাদশী তিথি", "एकादशी तिथि"],
  guru_pushya: ["Guru Pushya Yoga", "গুরু পুষ্য যোগ", "गुरु पुष्य योग"],
  ravi_pushya: ["Ravi Pushya Yoga", "রবি পুষ্য যোগ", "रवि पुष्य योग"],
  pradosh: ["Pradosh Vrat", "প্রদোষ ব্রত তিথি", "प्रदोष व्रत तिथि"],
  shivratri: ["Masik Shivratri", "মাসিক শিবরাত্রি", "मासिक शिवरात्रि"],
};
const TRANSIT_FOCUS: Record<string, readonly [en: string, bn: string, hi: string]> = {
  surya_grahan: ["Graha shanti and mantra japa", "গ্রহশান্তি ও মন্ত্র জপ", "ग्रह शांति और मंत्र जप"],
  chandra_grahan: ["Moon shanti and peace of mind", "চন্দ্র শান্তি ও মনের শান্তি", "चंद्र शांति और मन की शांति"],
  amavasya: ["Pitru tarpan, Kaal Sarp and Rahu-Ketu shanti", "পিতৃ তর্পণ, কালসর্প ও রাহু-কেতু শান্তি", "पितृ तर्पण, कालसर्प और राहु-केतु शांति"],
  purnima: ["Satyanarayan sankalpa and Moon shanti", "সত্যনারায়ণ সংকল্প ও চন্দ্র শান্তি", "सत्यनारायण संकल्प और चंद्र शांति"],
  shani_pradosh: ["Sade Sati relief and worship of Lord Shiva", "সাড়ে সাতির শান্তি ও শিব আরাধনা", "साढ़ेसाती शांति और शिव आराधना"],
  ekadashi: ["Worship of Lord Vishnu and vrat sankalpa", "বিষ্ণু আরাধনা ও ব্রত সংকল্প", "विष्णु आराधना और व्रत संकल्प"],
  guru_pushya: ["Gemstone wearing and prosperity sankalpa", "রত্ন ধারণ ও সমৃদ্ধির সংকল্প", "रत्न धारण और समृद्धि संकल्प"],
  ravi_pushya: ["Sun remedies and leadership sankalpa", "সূর্যের প্রতিকার ও নেতৃত্বের সংকল্প", "सूर्य के उपाय और नेतृत्व संकल्प"],
  pradosh: ["Worship of Lord Shiva and graha shanti", "শিব আরাধনা ও গ্রহশান্তি", "शिव आराधना और ग्रह शांति"],
  shivratri: ["Rudrabhishek and Shani-Rahu shanti", "রুদ্রাভিষেক ও শনি-রাহু শান্তি", "रुद्राभिषेक और शनि-राहु शांति"],
};

function rupees(paise: number): string {
  return (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function getISTHour(d: Date): number {
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    hour12: false,
  }).format(d);
  return parseInt(formatted, 10);
}

const istDayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const LONG_DAY: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
};

type Range = { starts_at: string; ends_at: string };

function startsThatFit(
  windows: Range[],
  booked: Range[],
  minutes: number,
  slotMinutes: number,
  dayKey: string,
  bufferMinutes: number = 0,
): Date[] {
  const starts: Date[] = [];
  const now = Date.now();
  const taken = booked.map((b) => [
    new Date(b.starts_at).getTime(),
    new Date(b.ends_at).getTime(),
  ]);

  // Use clean 15-minute consultation showtime intervals so UI is not flooded with micro-overlapping 5m buttons
  const stepMinutes = Math.max(15, slotMinutes);
  const step = stepMinutes * 60_000;
  const length = minutes * 60_000;

  for (const w of windows) {
    const windowStart = new Date(w.starts_at).getTime();
    const windowEnd = new Date(w.ends_at).getTime();

    for (let t = windowStart; t + length <= windowEnd; t += step) {
      if (t <= now) continue;

      const asDate = new Date(t);
      const key = istDayFormatter.format(asDate);
      if (key !== dayKey) continue;

      // Note: backend booked array already includes astrologer buffer_minutes
      const clashes = taken.some(([s, e]) => t < e && s < t + length);
      if (!clashes) starts.push(asDate);
    }
  }
  return starts;
}

type TimeOfDayFilter = "all" | "morning" | "afternoon" | "evening" | "night";

function AppointmentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { isSignedIn, user } = useAuth();
  const { t, language } = usePick();

  // 1. Data fetching: Only astrologers who have created appointment slots
  const {
    data: astrologersData,
    isLoading: loadingAstrologers,
    error: astrologersError,
  } = useQuery({
    queryKey: ["astrologers", "appointments-only"],
    queryFn: async () => {
      try {
        const apptAstros = await appointmentApi.astrologers();
        if (Array.isArray(apptAstros)) {
          return { items: apptAstros };
        }
      } catch {
        // Fallback to directory with has_appointment_slots filter
      }
      return astrologerApi.list({ limit: 50, has_appointment_slots: true });
    },
  });

  const bookableAstrologers = React.useMemo(() => {
    const rawItems: AstrologerPublic[] = Array.isArray(astrologersData)
      ? astrologersData
      : (astrologersData?.items ?? []);

    return rawItems.filter((a) => {
      // Strictly require: appointment enabled and valid price (only astrologers with appointment slots)
      return Boolean(
        a.appointment &&
        a.appointment.enabled === true &&
        (a.appointment.price_paise ?? 0) > 0
      );
    });
  }, [astrologersData]);

  // 2. Category & Search filtering
  const [selectedCategory, setSelectedCategory] = React.useState<Skill | "all">("all");
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredAstrologers = React.useMemo(() => {
    let list = bookableAstrologers;
    if (selectedCategory !== "all") {
      list = list.filter((a) => a.skills.includes(selectedCategory));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          a.display_name.toLowerCase().includes(q) ||
          (a.tagline && a.tagline.toLowerCase().includes(q)) ||
          a.skills.some((s) => skillSearchText(s).includes(q)) ||
          (a.languages ?? []).some((l) =>
            `${l} ${spokenLanguageList([l], "bn")} ${spokenLanguageList([l], "hi")}`
              .toLowerCase()
              .includes(q),
          ),
      );
    }
    return list;
  }, [bookableAstrologers, selectedCategory, searchQuery]);

  // 3. Selected Astrologer State
  const [selectedAstrologerId, setSelectedAstrologerId] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fromUrl = searchParams.get("astrologer");
    if (fromUrl && bookableAstrologers.length > 0) {
      const match = bookableAstrologers.find((a) => a.id === fromUrl || a.slug === fromUrl);
      if (match) {
        setSelectedAstrologerId(match.id);
      }
    }
  }, [bookableAstrologers, searchParams]);

  const selectedAstrologer = React.useMemo(
    () => bookableAstrologers.find((a) => a.id === selectedAstrologerId) ?? null,
    [bookableAstrologers, selectedAstrologerId],
  );

  const handleSelectAstrologer = React.useCallback(
    (astro: AstrologerPublic) => {
      setSelectedAstrologerId(astro.id);
      const params = new URLSearchParams(window.location.search);
      params.set("astrologer", astro.slug || astro.id);
      router.replace(`/appointments?${params.toString()}`, { scroll: false });
    },
    [router],
  );

  const handleClearAstrologer = React.useCallback(() => {
    setSelectedAstrologerId(null);
    router.replace("/appointments", { scroll: false });
  }, [router]);

  // 4. BookMyShow Horizontal Date Strip State (21 Days - Calibrated to IST Chamber Calendar)
  const todayKey = React.useMemo(() => {
    return istDayFormatter.format(new Date());
  }, []);

  const today = React.useMemo(() => {
    const [y, m, d] = todayKey.split("-").map(Number);
    return new Date(y, m - 1, d);
  }, [todayKey]);

  const dateStrip = React.useMemo(() => {
    const days = [];
    const pad = (n: number) => String(n).padStart(2, "0");
    for (let i = 0; i < 21; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const dayName = d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
      const dayNumber = d.getDate();
      const monthName = d.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
      days.push({
        key,
        date: d,
        dayName,
        dayNumber,
        monthName,
        isToday: i === 0,
        isTomorrow: i === 1,
      });
    }
    return days;
  }, [today]);

  const initialDayKey = React.useMemo(() => {
    const fromUrl = searchParams.get("date") || searchParams.get("day");
    if (fromUrl && /^\d{4}-\d{2}-\d{2}$/.test(fromUrl)) {
      return fromUrl;
    }
    return todayKey;
  }, [searchParams, todayKey]);

  const [selectedDayKey, setSelectedDayKey] = React.useState<string>(initialDayKey);

  // Sync date selection when URL parameter changes
  React.useEffect(() => {
    const fromUrl = searchParams.get("date") || searchParams.get("day");
    if (fromUrl && /^\d{4}-\d{2}-\d{2}$/.test(fromUrl)) {
      setSelectedDayKey(fromUrl);
    }
  }, [searchParams]);
  const [selectedSlot, setSelectedSlot] = React.useState<Date | null>(null);
  const [minutes, setMinutes] = React.useState<number>(30);
  const [timeFilter, setTimeFilter] = React.useState<TimeOfDayFilter>("all");
  const [onlyAuspiciousSlots, setOnlyAuspiciousSlots] = React.useState(false);
  const [selectedPillar, setSelectedPillar] = React.useState<string>("career_wealth");
  const [userNote, setUserNote] = React.useState("");
  const [birthDetails, setBirthDetails] = React.useState({
    name: "",
    date_of_birth: "",
    time_of_birth: "",
    place_of_birth: "",
    gender: "male",
  });
  const [isConfirmModalOpen, setIsConfirmModalOpen] = React.useState(false);

  React.useEffect(() => {
    const defaultName = user ? (user.full_name || user.first_name || "") : "";
    if (defaultName && !birthDetails.name) {
      setBirthDetails((prev) => ({ ...prev, name: defaultName }));
    }
  }, [user, birthDetails.name]);

  React.useEffect(() => {
    if (selectedAstrologer?.appointment?.block_minutes) {
      setMinutes(selectedAstrologer.appointment.block_minutes);
    }
  }, [selectedAstrologer?.id, selectedAstrologer?.appointment?.block_minutes]);

  React.useEffect(() => {
    setSelectedSlot(null);
  }, [selectedAstrologerId, selectedDayKey, minutes]);

  // 5. Query: Day View (available windows and booked slots)
  const { data: dayView, isLoading: loadingDayView } = useQuery({
    queryKey: ["appointments", "day", selectedAstrologer?.id, selectedDayKey],
    queryFn: () => appointmentApi.day(selectedAstrologer!.id, selectedDayKey),
    enabled: Boolean(selectedAstrologer?.id),
  });

  // The server names the special day by its key; the words live here.
  const transit = dayView?.auspicious_transit;
  const transitKey = transit?.is_auspicious_transit_day ? transit.event_key : null;
  const transitDay = transitKey ? TRANSIT_DAYS[transitKey] : undefined;
  const transitFocus = transitKey ? TRANSIT_FOCUS[transitKey] : undefined;
  const transitName = transit?.is_auspicious_transit_day
    ? transitDay
      ? pick(language, ...transitDay)
      : pick(language, transit.event_name_en, transit.event_name_bn, transit.event_name_en) || ""
    : "";

  const isAstrologerOnPause = Boolean(
    (selectedAstrologer?.brahma_pause_until &&
      new Date(selectedAstrologer.brahma_pause_until).getTime() > Date.now()) ||
      dayView?.is_on_brahma_pause
  );
  const pauseUntil =
    selectedAstrologer?.brahma_pause_until || dayView?.brahma_pause_until;
  const pauseReason =
    selectedAstrologer?.brahma_pause_reason || dayView?.brahma_pause_reason;

  // Calculate available start times & enrich with Vedic Muhurat
  const rawSlots = React.useMemo(() => {
    if (!dayView) return [];
    return startsThatFit(
      dayView.windows,
      dayView.booked,
      minutes,
      dayView.slot_minutes,
      selectedDayKey,
      dayView.buffer_minutes || 0,
    );
  }, [dayView, minutes, selectedDayKey]);

  const slotsWithMuhurat = React.useMemo(() => {
    return rawSlots.map((slot) => {
      const muhurat = getSlotMuhurat(slot, language);
      return { slot, muhurat };
    });
  }, [rawSlots, language]);

  // Filter by Auspicious & Time of Day (IST Calibrated)
  const filteredSlots = React.useMemo(() => {
    let list = slotsWithMuhurat;
    if (onlyAuspiciousSlots) {
      list = list.filter(
        (item) => item.muhurat.quality === "super_auspicious" || item.muhurat.quality === "auspicious",
      );
    }
    if (timeFilter !== "all") {
      list = list.filter((item) => {
        const hours = getISTHour(item.slot);
        if (timeFilter === "morning") return hours >= 6 && hours < 12;
        if (timeFilter === "afternoon") return hours >= 12 && hours < 17;
        if (timeFilter === "evening") return hours >= 17 && hours < 21;
        if (timeFilter === "night") return hours >= 21 || hours < 6;
        return true;
      });
    }
    return list;
  }, [slotsWithMuhurat, onlyAuspiciousSlots, timeFilter]);

  // Group slots into BookMyShow Time-of-Day Shows (IST Standard)
  const groupedSlots = React.useMemo(() => {
    const morning: typeof slotsWithMuhurat = [];
    const afternoon: typeof slotsWithMuhurat = [];
    const evening: typeof slotsWithMuhurat = [];
    const night: typeof slotsWithMuhurat = [];

    for (const item of filteredSlots) {
      const hours = getISTHour(item.slot);
      if (hours >= 6 && hours < 12) {
        morning.push(item);
      } else if (hours >= 12 && hours < 17) {
        afternoon.push(item);
      } else if (hours >= 17 && hours < 21) {
        evening.push(item);
      } else {
        night.push(item);
      }
    }

    return { morning, afternoon, evening, night };
  }, [filteredSlots]);

  // Pricing calculation (synced dynamically with Tatkal windows & multipliers)
  const computedPricePaise = React.useMemo(() => {
    if (!selectedAstrologer?.appointment) return 0;
    const basePrice = selectedAstrologer.appointment.price_paise;
    const baseBlock = selectedAstrologer.appointment.block_minutes || 30;
    let price = Math.round((basePrice * minutes) / baseBlock);

    if (selectedSlot && dayView?.windows) {
      const slotTime = selectedSlot.getTime();
      const length = minutes * 60_000;
      const coveringWindow = dayView.windows.find((w: any) => {
        const ws = new Date(w.starts_at).getTime();
        const we = new Date(w.ends_at).getTime();
        return slotTime >= ws && (slotTime + length) <= we;
      });
      if (coveringWindow?.is_tatkal) {
        if (coveringWindow.tatkal_fixed_paise) {
          price = coveringWindow.tatkal_fixed_paise;
        } else {
          price = Math.round(price * (coveringWindow.tatkal_multiplier || 1.5));
        }
      }
    }
    return price;
  }, [selectedAstrologer, minutes, selectedSlot, dayView?.windows]);

  // 6. Query: Quote for booking
  const { data: quote } = useQuery({
    queryKey: ["appointments", "quote", selectedAstrologer?.id, minutes, selectedSlot?.toISOString()],
    queryFn: () =>
      appointmentApi.quote(
        selectedAstrologer!.id,
        minutes,
        undefined,
        selectedSlot?.toISOString()
      ),
    enabled: Boolean(selectedAstrologer?.id) && isSignedIn,
  });

  // 6b. Query: Cosmic Resonance Compatibility Index
  const { data: cosmicSynergy } = useQuery({
    queryKey: ["appointments", "synergy", selectedAstrologer?.id],
    queryFn: () => appointmentApi.synergy(selectedAstrologer!.id),
    enabled: Boolean(selectedAstrologer?.id),
  });

  // Query: Existing user appointments to enforce single active appointment rule (Rule 1)
  const { data: myAppointments } = useQuery({
    queryKey: ["appointments", "mine", "upcoming"],
    queryFn: () => appointmentApi.mine(true),
    enabled: isSignedIn,
  });

  const activeAppointment = React.useMemo(() => {
    return (myAppointments ?? []).find(
      (a) => a.status === "booked" && new Date(a.ends_at).getTime() >= Date.now(),
    );
  }, [myAppointments]);

  // 7. Query: Astrologer Reviews
  const { data: reviewsData } = useQuery({
    queryKey: ["reviews", "astrologer", selectedAstrologer?.id],
    queryFn: () => reviewApi.forAstrologer(selectedAstrologer!.id, { limit: 6 }),
    enabled: Boolean(selectedAstrologer?.id),
  });

  // 8. Mutation: Book Appointment
  const bookMutation = useMutation({
    mutationFn: () =>
      appointmentApi.book({
        astrologer_id: selectedAstrologer!.id,
        starts_at: selectedSlot!.toISOString(),
        minutes,
        note: userNote.trim() || null,
        consultation_pillar: selectedPillar,
        birth_details: birthDetails.date_of_birth ? birthDetails : undefined,
      }),
    onSuccess: (appointment) => {
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["wallet"] });
      setIsConfirmModalOpen(false);
      toast.success(
        t("Appointment slot reserved successfully!", "অ্যাপয়েন্টমেন্ট স্লট সফলভাবে সংরক্ষিত হয়েছে!", "अपॉइंटमेंट स्लॉट सफलतापूर्वक बुक हो गया!"),
        {
          description: `${istDateTime(appointment.starts_at, language)} · ${appointment.minutes} ${t("minute session", "মিনিটের সেশন", "मिनट का सेशन")}`,
        },
      );
      router.push("/account/appointments");
    },
    onError: (e: ApiError) => {
      toast.error(
        errorText(
          e,
          language,
          APPOINTMENT_ERRORS,
          t(
            "The appointment could not be booked. Please try again.",
            "অ্যাপয়েন্টমেন্ট বুক করা যায়নি। আবার চেষ্টা করুন।",
            "अपॉइंटमेंट बुक नहीं हो सका। कृपया दोबारा कोशिश करें।",
          ),
        ),
      );
    },
  });

  const selectedDateObj = React.useMemo(() => {
    try {
      const parts = selectedDayKey.split("-");
      return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    } catch {
      return today;
    }
  }, [selectedDayKey, today]);

  const selectedDateLabel = calendarDayLabel(selectedDateObj, language);

  const selectedSlotMuhurat = React.useMemo(() => {
    if (!selectedSlot) return null;
    return getSlotMuhurat(selectedSlot, language);
  }, [selectedSlot, language]);

  return (
    <>
      <SiteHeader />

      <main className="relative min-h-screen bg-[#fff8f3] pb-36 overflow-hidden">
        {/* =========================================================================
            COSMIC AMBIENT AURAS & SACRED GEOMETRY (Atmospheric Background)
        ========================================================================= */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Warm upper golden aura */}
          <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-b from-amber-200/40 via-orange-100/25 to-transparent blur-3xl opacity-80" />
          
          {/* Subtle rotating celestial yantra disc */}
          <div className="absolute top-12 -right-24 w-96 h-96 opacity-[0.04] animate-celestial-spin">
            <svg viewBox="0 0 100 100" className="w-full h-full stroke-amber-900 fill-none stroke-[0.5]">
              <circle cx="50" cy="50" r="48" />
              <circle cx="50" cy="50" r="36" />
              <polygon points="50,2 93,75 7,75" />
              <polygon points="50,98 93,25 7,25" />
              <circle cx="50" cy="50" r="20" />
            </svg>
          </div>

          {/* Left subtle cosmic wheel */}
          <div className="absolute top-80 -left-24 w-80 h-80 opacity-[0.03] animate-celestial-spin" style={{ animationDirection: "reverse" }}>
            <svg viewBox="0 0 100 100" className="w-full h-full stroke-amber-900 fill-none stroke-[0.4]">
              <circle cx="50" cy="50" r="45" strokeDasharray="3 3" />
              <polygon points="50,5 95,50 50,95 5,50" />
              <circle cx="50" cy="50" r="15" />
            </svg>
          </div>
        </div>

        {selectedAstrologer ? (
          <>
            {/* =========================================================================
            TOP EXPERIENCE SHOWCASE / HERO HEADER (BookMyShow / District Style)
        ========================================================================= */}
        <section className="relative border-b border-amber-900/10 bg-gradient-to-b from-[#fff8f3]/90 via-[#FAF6EE]/80 to-[#F5EEDD]/30 pt-6 pb-8 backdrop-blur-xs">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 space-y-6">
            
            {/* Back to Astrologers Selector & Change Option */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-amber-900/10">
              <button
                type="button"
                onClick={handleClearAstrologer}
                className="inline-flex items-center gap-2 text-xs font-bold text-amber-950 hover:text-amber-700 bg-white/95 border border-amber-900/15 px-4 py-2 rounded-2xl shadow-2xs hover:bg-white hover:border-amber-400 transition-all cursor-pointer"
              >
                <ChevronLeft className="size-4 text-amber-600" />
                <span>{t("← Choose Another Astrologer", "← অন্য জ্যোতিষী বেছে নিন", "← दूसरे ज्योतिषी चुनें")}</span>
              </button>

              {bookableAstrologers.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  <span className="text-2xs font-bold text-slate-500 shrink-0">
                    {t("Switch:", "জ্যোতিষী পরিবর্তন:", "बदलें:")}
                  </span>
                  {bookableAstrologers.map((astro) => (
                    <button
                      key={astro.id}
                      type="button"
                      onClick={() => handleSelectAstrologer(astro)}
                      className={cn(
                        "px-3 py-1 rounded-xl text-xs font-bold transition-all border shrink-0 cursor-pointer",
                        astro.id === selectedAstrologer?.id
                          ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-amber-50"
                      )}
                    >
                      {astro.display_name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Top Navigation & Live Radar Pulse */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-amber-950/80">
                <Link href="/" className="hover:text-amber-700 transition-colors flex items-center gap-1.5">
                  <Compass className="size-3.5 text-amber-600" />
                  <span>{t("DivinLink Home", "DivinLink হোম", "DivinLink होम")}</span>
                </Link>
                <span className="text-amber-900/30">/</span>
                <span className="text-slate-900 font-bold">{t("Vedic Consultation Chamber", "বৈদিক পরামর্শ চেম্বার", "वैदिक परामर्श कक्ष")}</span>
                
                {/* Live Radar Pulse Tag */}
                <div className="ml-2 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 shadow-2xs">
                  <span className="relative flex size-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full size-2 bg-emerald-500"></span>
                  </span>
                  <span className="text-3xs font-black uppercase tracking-wider text-emerald-800">
                    {t("Live booking", "লাইভ বুকিং", "लाइव बुकिंग")}
                  </span>
                </div>
              </div>

              {/* My Appointments Quick Button */}
              <div className="flex items-center gap-3">
                <Link
                  href="/account/appointments"
                  className="group inline-flex items-center gap-2 rounded-2xl border border-amber-900/15 bg-white/90 backdrop-blur-md px-4 py-2 text-xs font-bold text-slate-800 shadow-2xs hover:bg-white hover:border-amber-500 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                >
                  <CalendarCheck className="size-4 text-amber-600 group-hover:scale-110 transition-transform" />
                  <span>{t("My Appointments", "আমার অ্যাপয়েন্টমেন্ট", "मेरे अपॉइंटमेंट")}</span>
                </Link>
              </div>
            </div>

            {/* Astrologer Selector Carousel / Switcher (If multiple exist) */}
            {bookableAstrologers.length > 1 && (
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-2xs font-bold uppercase tracking-wider text-amber-950/70 flex items-center gap-1.5">
                    <Users className="size-3.5 text-amber-600" />
                    <span>{t("Select an astrologer", "জ্যোতিষী বেছে নিন", "ज्योतिषी चुनें")} ({bookableAstrologers.length})</span>
                  </span>
                </div>
                <div className="flex items-center gap-3 overflow-x-auto pb-1.5 scrollbar-none">
                  {bookableAstrologers.map((astro) => {
                    const isSelected = astro.id === selectedAstrologer?.id;
                    return (
                      <button
                        key={astro.id}
                        type="button"
                        onClick={() => setSelectedAstrologerId(astro.id)}
                        className={cn(
                          "relative flex items-center gap-3 rounded-2xl px-4 py-2.5 transition-all border shrink-0 text-xs font-bold cursor-pointer group",
                          isSelected
                            ? "bg-gradient-to-r from-[#D97706] to-[#EA580C] text-white border-[#B45309] shadow-[0_6px_20px_-2px_rgba(217,119,6,0.4)] scale-[1.02]"
                            : "bg-white/95 text-slate-800 border-amber-900/15 hover:border-amber-400 hover:bg-white hover:-translate-y-0.5 shadow-2xs",
                        )}
                      >
                        <div className="relative">
                          <Avatar
                            src={astro.profile_image_url}
                            name={astro.display_name}
                            size="sm"
                            className={cn(
                              "ring-2 transition-all",
                              isSelected ? "ring-white" : "ring-amber-500/30 group-hover:ring-amber-500",
                            )}
                          />
                          {astro.availability?.is_online && (
                            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                          )}
                        </div>
                        <div className="text-left">
                          <p className="truncate max-w-[150px] font-bold tracking-tight">{astro.display_name}</p>
                          <p className={cn("text-3xs font-semibold", isSelected ? "text-amber-100" : "text-amber-700")}>
                            ₹{rupees(astro.appointment.price_paise)} / {astro.appointment.block_minutes} {t("min", "মিনিট", "मिनट")}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Active Appointment Notice (Rule 1: Limit 1 active appointment at a time) */}
            {activeAppointment && (
              <div className="relative overflow-hidden rounded-3xl border-2 border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 p-4 sm:p-5 backdrop-blur-md shadow-[0_8px_30px_rgba(217,119,6,0.12)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shrink-0">
                      <CalendarCheck className="size-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-sm sm:text-base text-amber-950">
                          {t("You Have an Active Appointment Scheduled", "আপনার একটি সক্রিয় অ্যাপয়েন্টমেন্ট ইতোমধ্যে সংরক্ষিত রয়েছে", "आपका एक सक्रिय अपॉइंटमेंट पहले से तय है")}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-3xs font-black uppercase tracking-wider bg-amber-500/20 text-amber-950 border border-amber-500/40">
                          {t("Rule: 1 active booking at a time", "নিয়ম: একসাথে ১টি বুকিং", "नियम: एक समय में 1 बुकिंग")}
                        </span>
                      </div>
                      <p className="text-xs text-amber-950/80 mt-1 leading-relaxed max-w-3xl">
                        {t(`You have an active confirmed consultation booked for ${istDateTime(activeAppointment.starts_at, language)}. To ensure undivided spiritual attention, users may hold only 1 active appointment at a time.`, `আপনি ${istDate(activeAppointment.starts_at, language, LONG_DAY)} তারিখে ${clock(activeAppointment.starts_at)} সময়ে জ্যোতিষীর সাথে একটি সেশন নিশ্চিত করেছেন। বৈদিক পরামর্শের পূর্ণ মনোযোগ বজায় রাখতে একই সাথে ১টির বেশি অ্যাপয়েন্টমেন্ট সক্রিয় রাখা যাবে না।`, `आपका सेशन ${istDate(activeAppointment.starts_at, language, LONG_DAY)} को ${clock(activeAppointment.starts_at)} बजे तय है। एक समय में केवल 1 अपॉइंटमेंट सक्रिय रखा जा सकता है, ताकि हर परामर्श पर पूरा ध्यान दिया जा सके।`)}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/account/appointments"
                    className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all"
                  >
                    <span>{t("View Active Appointment", "সক্রিয় অ্যাপয়েন্টমেন্ট দেখুন", "सक्रिय अपॉइंटमेंट देखें")}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Selected Astrologer Master Experience Card (District Showcase) */}
            {selectedAstrologer ? (
              <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-amber-900/15 bg-white/95 backdrop-blur-md p-4 sm:p-8 shadow-[0_16px_48px_rgba(180,83,9,0.08)] ring-1 ring-amber-400/20 group">
                {/* Subtle card interior shimmer background */}
                <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-gradient-to-br from-amber-200/30 via-orange-100/20 to-transparent blur-2xl" />

                <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Avatar & Core Bio */}
                  <div className="flex flex-row items-start sm:items-center gap-4 sm:gap-6">
                    <div className="relative group/avatar shrink-0">
                      <div className="size-16 sm:size-28 rounded-2xl sm:rounded-3xl overflow-hidden ring-2 sm:ring-4 ring-amber-400/30 group-hover/avatar:ring-amber-500 shadow-lg transition-all duration-300">
                        <Avatar
                          src={selectedAstrologer.profile_image_url}
                          name={selectedAstrologer.display_name}
                          size="xl"
                          className="size-full object-cover group-hover/avatar:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <span
                        title={t("Verified by DivinLink", "DivinLink দ্বারা যাচাইকৃত", "DivinLink द्वारा सत्यापित")}
                        className="absolute -bottom-1.5 -right-1.5 sm:-bottom-2 sm:-right-2 flex size-6 sm:size-7 items-center justify-center rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md ring-2 ring-white"
                      >
                        <Check className="size-3.5 sm:size-4 stroke-[3]" />
                      </span>
                    </div>

                    <div className="min-w-0 space-y-1 sm:space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-2.5">
                        <h2 className="font-display text-lg sm:text-3xl font-black tracking-tight text-slate-900 leading-tight">
                          {selectedAstrologer.display_name}
                        </h2>
                        <span className="rounded-full bg-gradient-to-r from-amber-500/15 to-orange-500/15 border border-amber-500/30 px-2 sm:px-3 py-0.5 text-2xs sm:text-xs font-bold text-amber-950 flex items-center gap-1 shadow-2xs">
                          <Sparkles className="size-3 text-amber-600" />
                          <span>{skillName(selectedAstrologer.skills[0] || "vedic_astrology", language)}</span>
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 font-medium flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-semibold text-slate-700">{selectedAstrologer.experience_years}+ {t("years of experience", "বছরের অভিজ্ঞতা", "वर्षों का अनुभव")}</span>
                        <span className="text-amber-400">•</span>
                        <span className="flex items-center gap-1 font-bold text-amber-800">
                          <Star className="size-4 fill-amber-400 text-amber-400" />
                          <span>{selectedAstrologer.rating?.average && selectedAstrologer.rating.average > 0 ? selectedAstrologer.rating.average.toFixed(1) : t("New", "নতুন", "नए")}</span>
                          {selectedAstrologer.rating?.count ? (
                            <span className="text-slate-400 font-normal">({selectedAstrologer.rating.count} {t("sessions", "পরামর্শ", "सेशन")})</span>
                          ) : null}
                        </span>
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        {selectedAstrologer.qualifications?.[0] && (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50/70 border border-amber-200/80 px-3 py-1 font-semibold text-amber-950 shadow-2xs">
                            <GraduationCap className="size-3.5 text-amber-600" />
                            <span>{selectedAstrologer.qualifications[0]}</span>
                          </span>
                        )}
                        {selectedAstrologer.specialisations?.[0] && (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100/90 border border-slate-200 px-3 py-1 font-semibold text-slate-700 shadow-2xs">
                            <Award className="size-3.5 text-amber-600" />
                            <span>{focusAreaName(selectedAstrologer.specialisations[0], language)}</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100/90 border border-slate-200 px-2.5 py-1 font-semibold text-slate-600">
                          <Languages className="size-3 text-amber-600" />
                          <span>
                            {spokenLanguageList(selectedAstrologer.languages, language) ||
                              t("English, Bengali, Hindi", "বাংলা, হিন্দি, ইংরেজি", "हिन्दी, बांग्ला, अंग्रेज़ी")}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Consultation Mode & Fee Summary */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="text-left lg:text-right space-y-0.5">
                      <p className="text-2xs font-bold uppercase tracking-wider text-slate-400">
                        {t("Consultation fee", "পরামর্শের ফি", "परामर्श शुल्क")}
                      </p>
                      <p className="font-display text-3xl font-black text-slate-900 tabular-nums">
                        ₹{rupees(selectedAstrologer.appointment.price_paise)}
                        <span className="text-xs font-normal text-slate-500 ml-1.5">
                          / {selectedAstrologer.appointment.block_minutes} {t("mins", "মিনিট", "मिनट")}
                        </span>
                      </p>
                      <p className="text-xs font-semibold text-emerald-700 flex items-center lg:justify-end gap-1">
                        <Zap className="size-3 text-emerald-600" />
                        <span>~₹{((selectedAstrologer.appointment.price_paise / 100) / (selectedAstrologer.appointment.block_minutes || 30)).toFixed(2)}{t("/min · Private 1-on-1 session", "/মিনিট · ব্যক্তিগত ১-অন-১ সেশন", "/मिनट · निजी 1-ऑन-1 सेशन")}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 text-xs font-bold text-amber-950 shadow-2xs">
                        <Video className="size-3.5 text-amber-600" />
                        <span>{t("Video", "ভিডিও", "वीडियो")}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800 shadow-2xs">
                        <Phone className="size-3.5 text-emerald-600" />
                        <span>{t("Audio", "অডিও", "ऑडियो")}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Brahma Pause Seeker Alert Banner */}
                {isAstrologerOnPause && (
                  <div className="mt-4 rounded-2xl border-2 border-amber-500/50 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/20 p-4 text-xs shadow-xs space-y-1.5 animate-in fade-in">
                    <div className="flex items-start gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white font-bold text-sm shadow-xs">
                        🕊️
                      </span>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-display font-bold text-sm text-stone-900">
                            {t("The astrologer is on an emergency break", "জ্যোতিষী এখন জরুরি বিরতিতে আছেন", "ज्योतिषी अभी आपातकालीन विराम पर हैं")}
                          </h4>
                          <span className="rounded-full bg-amber-600 px-2 py-0.5 text-3xs font-bold text-white uppercase tracking-wider">
                            {t("Emergency Break", "জরুরি বিরতি", "आपातकालीन विराम")}
                          </span>
                        </div>
                        <p className="text-2xs text-stone-700 leading-relaxed font-medium">
                          {t(`The astrologer is taking a short break${pauseReason ? ` ("${pauseReason}")` : ""} and will be back around ${pauseUntil ? istDateTime(pauseUntil, language, { day: "numeric", month: "short" }) : "soon"}. Slots during the break are closed; please pick an open slot after it.`, `জ্যোতিষী সাময়িক বিরতিতে আছেন${pauseReason ? ` ("${pauseReason}")` : ""}। আবার পাওয়া যাবে: ${pauseUntil ? istDateTime(pauseUntil, language, { day: "numeric", month: "short" }) : "শীঘ্রই"}। বিরতির সময়ের স্লটগুলো বন্ধ আছে; বিরতির পরের কোনো খোলা স্লট বেছে নিন।`, `ज्योतिषी कुछ समय के लिए विराम पर हैं${pauseReason ? ` ("${pauseReason}")` : ""}। फिर उपलब्ध होंगे: ${pauseUntil ? istDateTime(pauseUntil, language, { day: "numeric", month: "short" }) : "जल्द ही"}। विराम के समय के स्लॉट बंद हैं; कृपया उसके बाद का खुला स्लॉट चुनें।`)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </section>

        {/* =========================================================================
            VEDIC CONSULTATION CALENDAR PICKER (Week + Full Month View)
        ========================================================================= */}
        <section className="sticky top-0 z-30 border-b border-amber-900/10 bg-white/95 backdrop-blur-md shadow-xs">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-3.5">
            <AppointmentCalendarPicker
              selectedDayKey={selectedDayKey}
              onSelectDay={(key) => setSelectedDayKey(key)}
              language={language}
              auspiciousDates={
                transitName
                  ? { [selectedDayKey]: transitName }
                  : {}
              }
            />
          </div>
        </section>

        {/* =========================================================================
            SESSION CONTROLS & TIME-OF-DAY FILTER BAR (District by Zomato Style)
        ========================================================================= */}
        <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 rounded-3xl border border-amber-900/10 bg-white/95 backdrop-blur-md p-5 sm:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.03)] ring-1 ring-amber-400/10">
            {/* Session Duration Selector */}
            <div className="space-y-2">
              <span className="text-2xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="size-3.5 text-amber-600" />
                <span>{t("Select session length", "সেশনের সময়কাল বেছে নিন", "सेशन की अवधि चुनें")}</span>
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {[
                  { m: 15 },
                  { m: 30, highlight: true },
                  { m: 60 },
                ].map((dur) => {
                  const isSelected = minutes === dur.m;
                  const price = selectedAstrologer?.appointment
                    ? Math.round((selectedAstrologer.appointment.price_paise * dur.m) / (selectedAstrologer.appointment.block_minutes || 30))
                    : 0;
                  return (
                    <button
                      key={dur.m}
                      type="button"
                      onClick={() => setMinutes(dur.m)}
                      className={cn(
                        "rounded-2xl px-4 py-2.5 text-xs font-bold transition-all border cursor-pointer flex items-center gap-2 group shadow-2xs",
                        isSelected
                          ? "bg-slate-900 text-white border-slate-900 shadow-md scale-[1.02]"
                          : "bg-slate-50 text-slate-700 border-slate-200/90 hover:bg-slate-100 hover:border-slate-300",
                      )}
                    >
                      <span>{dur.m} {t("mins", "মিনিট", "मिनट")}</span>
                      <span className={cn("text-3xs font-bold", isSelected ? "text-amber-400" : "text-amber-700")}>
                        ₹{rupees(price)}
                      </span>
                      {dur.highlight && (
                        <span className={cn(
                          "rounded-full px-1.5 py-0.2 text-4xs uppercase font-black",
                          isSelected ? "bg-amber-500 text-slate-900" : "bg-amber-100 text-amber-900",
                        )}>
                          {t("Popular", "জনপ্রিয়", "लोकप्रिय")}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time of Day & Auspicious Filter */}
            <div className="space-y-2">
              <span className="text-2xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-amber-600" />
                <span>{t("Filter by time and muhurat", "সময় ও মুহূর্ত অনুযায়ী বাছুন", "समय और मुहूर्त के अनुसार चुनें")}</span>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTimeFilter("all")}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-xs font-bold transition-all border cursor-pointer shadow-2xs",
                    timeFilter === "all"
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100",
                  )}
                >
                  {t("All day", "সারাদিন", "पूरा दिन")}
                </button>
                <button
                  type="button"
                  onClick={() => setTimeFilter("morning")}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-2xs",
                    timeFilter === "morning"
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100",
                  )}
                >
                  <Sunrise className="size-3.5 text-amber-600" />
                  <span>{t("Morning", "সকাল", "सुबह")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTimeFilter("afternoon")}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-2xs",
                    timeFilter === "afternoon"
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100",
                  )}
                >
                  <Sun className="size-3.5 text-amber-600" />
                  <span>{t("Afternoon", "দুপুর", "दोपहर")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTimeFilter("evening")}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-2xs",
                    timeFilter === "evening"
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100",
                  )}
                >
                  <Sunset className="size-3.5 text-amber-600" />
                  <span>{t("Evening", "সন্ধ্যা", "शाम")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTimeFilter("night")}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-2xs",
                    timeFilter === "night"
                      ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100",
                  )}
                >
                  <Moon className="size-3.5 text-amber-600" />
                  <span>{t("Night", "রাত্রি", "रात")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setOnlyAuspiciousSlots((p) => !p)}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-2xs",
                    onlyAuspiciousSlots
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-500 shadow-md ring-2 ring-amber-400/30"
                      : "bg-white text-amber-950 border-amber-300/80 hover:bg-amber-50/70",
                  )}
                >
                  <span>⭐️</span>
                  <span>{t("Auspicious Slots Only", "শুধুমাত্র শুভ মুহূর্ত", "केवल शुभ मुहूर्त")}</span>
                </button>
              </div>
            </div>
          </div>

          {/* =========================================================================
              THE SHOWTIMES MATRIX (BookMyShow Movie/Showtimes Layout)
          ========================================================================= */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                  <span>{t("Available slots", "ফাঁকা স্লট", "उपलब्ध स्लॉट")}</span>
                  <span className="rounded-full bg-amber-500/15 text-amber-950 text-xs px-3 py-0.5 font-bold border border-amber-500/25">
                    {filteredSlots.length} {t("open slots", "টি স্লট খোলা", "स्लॉट खुले")}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {selectedDateLabel} ·{" "}
                  {t(
                    "Choghadiya and Abhijit muhurat shown for each slot",
                    "প্রতিটি স্লটে চোঘড়িয়া ও অভিজিৎ মুহূর্ত দেখানো আছে",
                    "हर स्लॉट के साथ चौघड़िया और अभिजीत मुहूर्त दिखाया गया है",
                  )}
                </p>
              </div>
            </div>

            {loadingDayView ? (
              <div className="py-20 text-center rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm">
                <LoadingBlock label={t("Finding open slots…", "ফাঁকা স্লট খোঁজা হচ্ছে…", "उपलब्ध स्लॉट खोजे जा रहे हैं…")} />
              </div>
            ) : filteredSlots.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-amber-900/15 bg-white p-12 text-center space-y-4 shadow-sm">
                <div className="size-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                  <Clock className="size-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display text-lg font-bold text-slate-900">
                    {onlyAuspiciousSlots
                      ? t("No auspicious slots in this time range", "এই সময়ের মধ্যে কোনো শুভ স্লট নেই", "इस समय में कोई शुभ स्लॉट नहीं है")
                      : t(
                          `No slots available on ${selectedDateLabel}`,
                          `${selectedDateLabel} তারিখে কোনো স্লট ফাঁকা নেই`,
                          `${selectedDateLabel} को कोई स्लॉट उपलब्ध नहीं है`,
                        )}
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {onlyAuspiciousSlots
                      ? t("Only auspicious slots are being shown. View all open slots or pick another date.", "এখন শুধু শুভ স্লট দেখানো হচ্ছে। সব স্লট দেখুন বা অন্য তারিখ বেছে নিন।", "अभी केवल शुभ स्लॉट दिखाए जा रहे हैं। सभी स्लॉट देखें या दूसरी तारीख चुनें।")
                      : t("The astrologer has no open time on this date. Please check other dates in the calendar above.", "এই তারিখে জ্যোতিষীর কোনো সময় খোলা নেই। উপরের ক্যালেন্ডারে অন্য তারিখ দেখুন।", "इस तारीख को ज्योतिषी का कोई समय खुला नहीं है। ऊपर कैलेंडर में दूसरी तारीखें देखें।")}
                  </p>
                </div>
                {onlyAuspiciousSlots ? (
                  <Button size="sm" onClick={() => setOnlyAuspiciousSlots(false)}>
                    {t("View all slots", "সব স্লট দেখুন", "सभी स्लॉट देखें")}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => {
                      const tom = dateStrip[1]?.key;
                      if (tom) setSelectedDayKey(tom);
                    }}
                  >
                    {t("View tomorrow's slots →", "আগামীকালের স্লট দেখুন →", "कल के स्लॉट देखें →")}
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Auspicious Vedic Transit Day Alert for Clients */}
                {transitName && (
                  <div className="rounded-3xl border border-amber-300 bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/15 p-5 shadow-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 px-3 py-1 text-xs font-black text-white uppercase shadow-xs">
                          <Flame className="size-3.5 fill-yellow-200 text-yellow-200" />
                          <span>{t("Special tithi", "বিশেষ তিথি", "विशेष तिथि")}</span>
                        </span>
                        <span className="font-extrabold text-amber-950 text-sm">
                          {transitName}
                        </span>
                      </div>
                      <span className="rounded-full bg-amber-200/90 border border-amber-400 px-2.5 py-0.5 text-2xs font-black text-amber-950">
                        🔥 {t("High demand day", "উচ্চ চাহিদার দিন", "अधिक मांग वाला दिन")}
                      </span>
                    </div>

                    <p className="text-xs text-amber-900 leading-relaxed font-medium">
                      {t("By tradition this tithi is special for remedies and prayer. Demand is high, so some slots may be Tatkal slots at a priority rate.", "পরম্পরায় এই তিথি প্রতিকার ও সাধনার জন্য বিশেষ বলে মানা হয়। চাহিদা বেশি থাকায় কিছু স্লট অগ্রাধিকার মূল্যের তৎকাল স্লট হতে পারে।", "परंपरा में यह तिथि उपाय और साधना के लिए विशेष मानी जाती है। मांग अधिक होने के कारण कुछ स्लॉट प्राथमिकता दर वाले तत्काल स्लॉट हो सकते हैं।")}
                    </p>

                    {transitFocus && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-2xs font-bold text-amber-950 mr-1">
                          {t("Good for:", "এই দিনে শুভ:", "इस दिन शुभ:")}
                        </span>
                        <span className="rounded-full bg-white/90 border border-amber-300 px-2.5 py-0.5 text-3xs font-bold text-amber-900 shadow-2xs">
                          ✨ {pick(language, ...transitFocus)}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* 1. Morning Showtimes */}
                {groupedSlots.morning.length > 0 && (
                  <div className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-amber-950">
                      <Sunrise className="size-4 text-amber-600" />
                      <span>{t("Morning (06:00 AM – 12:00 PM)", "সকাল (06:00 AM – 12:00 PM)", "सुबह (06:00 AM – 12:00 PM)")}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {groupedSlots.morning.map(({ slot, muhurat }) => renderSlotButton(slot, muhurat))}
                    </div>
                  </div>
                )}

                {/* 2. Afternoon Showtimes */}
                {groupedSlots.afternoon.length > 0 && (
                  <div className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-amber-950">
                      <Sun className="size-4 text-amber-600" />
                      <span>{t("Afternoon (12:00 PM – 05:00 PM)", "দুপুর (12:00 PM – 05:00 PM)", "दोपहर (12:00 PM – 05:00 PM)")}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {groupedSlots.afternoon.map(({ slot, muhurat }) => renderSlotButton(slot, muhurat))}
                    </div>
                  </div>
                )}

                {/* 3. Evening Showtimes (Peak Consulting Hours) */}
                {groupedSlots.evening.length > 0 && (
                  <div className="rounded-3xl border border-amber-300/80 bg-gradient-to-b from-white via-amber-50/25 to-white p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-amber-200/60">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-950">
                        <Sunset className="size-4 text-amber-600" />
                        <span>{t("Evening (05:00 PM – 09:00 PM)", "সন্ধ্যা (05:00 PM – 09:00 PM)", "शाम (05:00 PM – 09:00 PM)")}</span>
                      </div>
                      <span className="rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-950 text-3xs font-black px-2.5 py-0.5 border border-amber-400/40">
                        {t("High demand 🔥", "বেশি চাহিদা 🔥", "अधिक मांग 🔥")}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {groupedSlots.evening.map(({ slot, muhurat }) => renderSlotButton(slot, muhurat))}
                    </div>
                  </div>
                )}

                {/* 4. Night Showtimes */}
                {groupedSlots.night.length > 0 && (
                  <div className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-indigo-950">
                      <Moon className="size-4 text-indigo-600" />
                      <span>{t("Night (09:00 PM – 06:00 AM)", "রাত্রি (09:00 PM – 06:00 AM)", "रात (09:00 PM – 06:00 AM)")}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {groupedSlots.night.map(({ slot, muhurat }) => renderSlotButton(slot, muhurat))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* =========================================================================
              PRACTITIONER PHILOSOPHY & REVIEWS ACCORDION (Below Matrix)
          ========================================================================= */}
          {selectedAstrologer && (
            <div className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-6 sm:p-8 space-y-6 shadow-xs">
              <h4 className="font-display text-lg font-bold text-slate-900">
                {t(
                  `About consulting ${selectedAstrologer.display_name}`,
                  `${selectedAstrologer.display_name}-এর পরামর্শ সম্পর্কে`,
                  `${selectedAstrologer.display_name} के परामर्श के बारे में`,
                )}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                <div className="rounded-2xl bg-amber-50/40 p-4 border border-amber-100 space-y-2">
                  <p className="font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Compass className="size-4 text-amber-600" />
                    <span>{t("Vedic principles", "বৈদিক নীতি", "वैदिक सिद्धांत")}</span>
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    {t("Consultations use the Lahiri ayanamsha, the KP sub-lord system and classical Parashari muhurat.", "লাহিড়ী অয়নাংশ, কেপি সাব-লর্ড পদ্ধতি ও শাস্ত্রীয় পরাশরী মুহূর্ত অনুযায়ী পরামর্শ দেওয়া হয়।", "परामर्श लाहिड़ी अयनांश, केपी सब-लॉर्ड पद्धति और शास्त्रीय पाराशरी मुहूर्त के अनुसार दिया जाता है।")}
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-50/40 p-4 border border-amber-100 space-y-2">
                  <p className="font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Video className="size-4 text-amber-600" />
                    <span>{t("Private video session", "ব্যক্তিগত ভিডিও সেশন", "निजी वीडियो सेशन")}</span>
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    {t("1-on-1 audio and video sessions directly in your browser. No other app is needed.", "সরাসরি আপনার ব্রাউজারেই ১-অন-১ অডিও ও ভিডিও সেশন। আলাদা কোনো অ্যাপ লাগে না।", "सीधे आपके ब्राउज़र में 1-ऑन-1 ऑडियो और वीडियो सेशन। किसी दूसरे ऐप की ज़रूरत नहीं।")}
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-50/40 p-4 border border-amber-100 space-y-2">
                  <p className="font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="size-4 text-amber-600" />
                    <span>{t("Vedic remedies", "বৈদিক প্রতিকার", "वैदिक उपाय")}</span>
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    {t("After the session, the astrologer's gemstone, rudraksha and mantra advice is saved in your account.", "সেশনের পর জ্যোতিষীর রত্ন, রুদ্রাক্ষ ও মন্ত্রের পরামর্শ আপনার অ্যাকাউন্টে জমা থাকবে।", "सेशन के बाद ज्योतिषी की रत्न, रुद्राक्ष और मंत्र की सलाह आपके खाते में सुरक्षित रहेगी।")}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        
          </>
        ) : (
          <section className="relative pt-6 pb-16">
            <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 space-y-8">
              {/* Top Navigation & Live Radar Pulse */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-amber-950/80">
                  <Link href="/" className="hover:text-amber-700 transition-colors flex items-center gap-1.5">
                    <Compass className="size-3.5 text-amber-600" />
                    <span>{t("DivinLink Home", "DivinLink হোম", "DivinLink होम")}</span>
                  </Link>
                  <span className="text-amber-900/30">/</span>
                  <span className="text-slate-900 font-bold">{t("Vedic Consultation Chamber", "বৈদিক পরামর্শ চেম্বার", "वैदिक परामर्श कक्ष")}</span>

                  <div className="ml-2 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 shadow-2xs">
                    <span className="relative flex size-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full size-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-3xs font-black uppercase tracking-wider text-emerald-800">
                      {t("Live Astrologer Chamber", "লাইভ জ্যোতিষী চেম্বার", "लाइव ज्योतिषी कक्ष")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href="/account/appointments"
                    className="group inline-flex items-center gap-2 rounded-2xl border border-amber-900/15 bg-white/90 backdrop-blur-md px-4 py-2 text-xs font-bold text-slate-800 shadow-2xs hover:bg-white hover:border-amber-500 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                  >
                    <CalendarCheck className="size-4 text-amber-600 group-hover:scale-110 transition-transform" />
                    <span>{t("My Appointments", "আমার অ্যাপয়েন্টমেন্ট", "मेरे अपॉइंटमेंट")}</span>
                  </Link>
                </div>
              </div>

              {/* Selection Hero Header */}
              <div className="relative overflow-hidden rounded-3xl border border-amber-900/15 bg-gradient-to-br from-white via-[#fff8f3] to-[#FAF5EA] p-6 sm:p-10 shadow-[0_16px_40px_rgba(180,83,9,0.08)]">
                <div className="max-w-3xl space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 border border-amber-500/25 px-3.5 py-1 text-xs font-bold text-amber-950 shadow-2xs">
                    <Sparkles className="size-3.5 text-amber-600" />
                    <span>{t("1-on-1 Live Video & Audio Chambers", "১-অন-১ লাইভ ভিডিও ও অডিও চেম্বার", "1-ऑन-1 लाइव वीडियो और ऑडियो परामर्श")}</span>
                  </div>

                  <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                    {t("Select an Astrologer for Consultation", "পরামর্শের জন্য জ্যোতিষী নির্বাচন করুন", "परामर्श के लिए ज्योतिषी चुनें")}
                  </h1>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {t("Browse our council of certified Vedic Jyotish Acharyas. Choose an astrologer first to view their live booking calendar, available dates, and reserve your private 1-on-1 session.", "আমাদের অভিজ্ঞ ও যাচাইকৃত বৈদিক জ্যোতিষাচার্যদের তালিকা দেখুন। আপনার সুবিধাজনক সময়ে লাইভ ভিডিও/অডিও পরামর্শ নিতে প্রথমে জ্যোতিষী নির্বাচন করুন, এরপর তাদের ক্যালেন্ডার থেকে পছন্দের স্লট নিশ্চিত করুন।", "हमारे अनुभवी और सत्यापित वैदिक ज्योतिषियों की सूची देखें। पहले ज्योतिषी चुनें, फिर उनके कैलेंडर से अपनी सुविधा का स्लॉट चुनकर निजी 1-ऑन-1 सेशन बुक करें।")}
                  </p>
                </div>

                {/* Search & Filters */}
                <div className="mt-8 pt-6 border-t border-amber-900/10 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={
                          t("Search astrologer by name, skill, language...", "নাম, বিশেষত্ব বা ভাষা দিয়ে খুঁজুন...", "नाम, विशेषज्ञता या भाषा से खोजें...")
                        }
                        className="w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500 shadow-2xs"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          <X className="size-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Category Pills */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("all")}
                      className={cn(
                        "rounded-xl px-4 py-2 text-xs font-bold transition-all border shrink-0 cursor-pointer",
                        selectedCategory === "all"
                          ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-amber-50"
                      )}
                    >
                      {t("All Astrologers", "সকল জ্যোতিষী", "सभी ज्योतिषी")}
                    </button>
                    {SKILLS.map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => setSelectedCategory(skill)}
                        className={cn(
                          "rounded-xl px-3.5 py-2 text-xs font-bold transition-all border shrink-0 cursor-pointer",
                          selectedCategory === skill
                            ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-amber-50"
                        )}
                      >
                        {skillName(skill, language)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Appointment Notice (if any) */}
              {activeAppointment && (
                <div className="relative overflow-hidden rounded-3xl border-2 border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 p-4 sm:p-5 backdrop-blur-md shadow-[0_8px_30px_rgba(217,119,6,0.12)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shrink-0">
                        <CalendarCheck className="size-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold text-sm sm:text-base text-amber-950">
                            {t("You Have an Active Appointment Scheduled", "আপনার একটি সক্রিয় অ্যাপয়েন্টমেন্ট ইতোমধ্যে সংরক্ষিত রয়েছে", "आपका एक सक्रिय अपॉइंटमेंट पहले से तय है")}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-3xs font-black uppercase tracking-wider bg-amber-500/20 text-amber-950 border border-amber-500/40">
                            {t("Rule: 1 active booking at a time", "নিয়ম: একসাথে ১টি বুকিং", "नियम: एक समय में 1 बुकिंग")}
                          </span>
                        </div>
                        <p className="text-xs text-amber-950/80 mt-1 leading-relaxed max-w-3xl">
                          {t(`You have an active confirmed consultation booked for ${istDateTime(activeAppointment.starts_at, language)}.`, `আপনি ${istDate(activeAppointment.starts_at, language, LONG_DAY)} তারিখে ${clock(activeAppointment.starts_at)} সময়ে জ্যোতিষীর সাথে একটি সেশন নিশ্চিত করেছেন।`, `आपका सेशन ${istDate(activeAppointment.starts_at, language, LONG_DAY)} को ${clock(activeAppointment.starts_at)} बजे तय है।`)}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/account/appointments"
                      className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all"
                    >
                      <span>{t("View Active Appointment", "সক্রিয় অ্যাপয়েন্টমেন্ট দেখুন", "सक्रिय अपॉइंटमेंट देखें")}</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Astrologers Cards Grid */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                    <span>{t("Available Astrologers", "উপলব্ধ বৈদিক জ্যোতিষীগণ", "उपलब्ध ज्योतिषी")}</span>
                    <span className="rounded-full bg-amber-500/15 text-amber-950 text-xs px-3 py-0.5 font-bold border border-amber-500/25">
                      {filteredAstrologers.length} {t("available", "জন উপলব্ধ", "उपलब्ध")}
                    </span>
                  </h2>
                </div>

                {loadingAstrologers ? (
                  <div className="py-20 text-center rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm">
                    <LoadingBlock label={t("Loading astrologers...", "জ্যোতিষীদের তালিকা আসছে...", "ज्योतिषियों की सूची आ रही है...")} />
                  </div>
                ) : filteredAstrologers.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-amber-900/15 bg-white p-12 text-center space-y-4 shadow-sm">
                    <div className="size-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                      <Users className="size-8" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-display text-lg font-bold text-slate-900">
                        {t("No astrologers match this search", "কোন জ্যোতিষী পাওয়া যায়নি", "कोई ज्योतिषी नहीं मिले")}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        {t("Try resetting your search query or category filters to view all available practitioners.", "অন্য কোনো নাম বা ফিল্টার নির্বাচন করে দেখুন।", "कोई दूसरा नाम या फ़िल्टर चुनकर देखें।")}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedCategory("all");
                        setSearchQuery("");
                      }}
                    >
                      {t("Reset & View All", "সকল জ্যোতিষী দেখুন", "सभी ज्योतिषी देखें")}
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredAstrologers.map((astro) => {
                      const perMin = Math.round(
                        (astro.appointment.price_paise / 100) /
                          (astro.appointment.block_minutes || 30),
                      );
                      return (
                        <div
                          key={astro.id}
                          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-amber-900/15 bg-white/95 backdrop-blur-md p-5 sm:p-6 shadow-[0_8px_30px_rgba(180,83,9,0.06)] hover:shadow-[0_16px_40px_rgba(217,119,6,0.15)] hover:border-amber-400 transition-all duration-300"
                        >
                          <div>
                            {/* Card Header */}
                            <div className="flex items-start gap-4">
                              <div className="relative shrink-0">
                                <div className="size-16 sm:size-20 rounded-2xl overflow-hidden ring-2 ring-amber-400/40 group-hover:ring-amber-500 shadow-md transition-all">
                                  <Avatar
                                    src={astro.profile_image_url}
                                    name={astro.display_name}
                                    size="lg"
                                    className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                </div>
                                {astro.availability?.is_online && (
                                  <span className="absolute -bottom-1 -right-1 size-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 truncate">
                                    {astro.display_name}
                                  </h3>
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-3xs font-bold text-amber-900">
                                    <ShieldCheck className="size-3 text-amber-600" />
                                    <span>{t("Verified", "যাচাইকৃত", "सत्यापित")}</span>
                                  </span>
                                </div>

                                <p className="text-xs text-amber-800 font-semibold mt-0.5 truncate">
                                  {astro.tagline ||
                                    skillName(astro.skills[0] || "vedic_astrology", language)}
                                </p>

                                <div className="flex items-center gap-3 pt-1.5 text-xs text-slate-600">
                                  <div className="flex items-center gap-1 font-bold text-amber-800">
                                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                                    <span>
                                      {astro.rating?.average && astro.rating.average > 0
                                        ? astro.rating.average.toFixed(1)
                                        : t("New", "নতুন", "नए")}
                                    </span>
                                    {astro.rating?.count ? (
                                      <span className="text-slate-400 font-normal">
                                        ({astro.rating.count})
                                      </span>
                                    ) : null}
                                  </div>
                                  <span className="text-slate-300">•</span>
                                  <span className="font-medium text-slate-700">
                                    {astro.experience_years}+ {t("years of experience", "বছরের অভিজ্ঞতা", "वर्षों का अनुभव")}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Skills & Languages */}
                            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                              <div className="flex flex-wrap gap-1.5">
                                {astro.skills.slice(0, 3).map((sk) => (
                                  <span
                                    key={sk}
                                    className="rounded-lg bg-amber-50 border border-amber-200/60 px-2 py-0.5 text-2xs font-medium text-amber-900"
                                  >
                                    {skillName(sk, language)}
                                  </span>
                                ))}
                                {astro.skills.length > 3 && (
                                  <span className="rounded-lg bg-slate-100 px-1.5 py-0.5 text-3xs font-semibold text-slate-600">
                                    +{astro.skills.length - 3}
                                  </span>
                                )}
                              </div>

                              <p className="text-2xs text-slate-500 truncate flex items-center gap-1">
                                <Languages className="size-3 text-amber-600 shrink-0" />
                                <span>
                                  {spokenLanguageList(astro.languages, language) ||
                                    t("English, Bengali, Hindi", "বাংলা, হিন্দি, ইংরেজি", "हिन्दी, बांग्ला, अंग्रेज़ी")}
                                </span>
                              </p>
                            </div>
                          </div>

                          {/* Pricing & CTA */}
                          <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                            <div>
                              <p className="font-display text-lg font-black text-slate-900 tabular-nums">
                                ₹{rupees(astro.appointment.price_paise)}
                                <span className="text-2xs font-normal text-slate-500 ml-1">
                                  / {astro.appointment.block_minutes || 30} {t("min", "মিনিট", "मिनट")}
                                </span>
                              </p>
                              <p className="text-3xs font-semibold text-emerald-700">
                                ~₹{perMin}{t("/min · Video session", "/মিনিট · ভিডিও সেশন", "/मिनट · वीडियो सेशन")}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleSelectAstrologer(astro)}
                              className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#D97706] to-[#EA580C] hover:from-[#B45309] hover:to-[#C2410C] text-white font-bold text-xs px-4 py-2.5 shadow-md hover:shadow-lg transition-all cursor-pointer group-hover:scale-[1.02] active:scale-95"
                            >
                              <span>{t("View Calendar & Slots", "ক্যালেন্ডার ও স্লট দেখুন", "कैलेंडर और स्लॉट देखें")}</span>
                              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Consultation Pillars Feature Showcase */}
              <div className="mt-12 pt-8 border-t border-amber-900/10 space-y-6">
                <div className="text-center max-w-2xl mx-auto space-y-2">
                  <h3 className="font-display text-2xl font-black text-slate-900">
                    {t("Core Consultation Pillars", "বৈদিক পরামর্শের প্রধান ক্ষেত্রসমূহ", "वैदिक परामर्श के मुख्य विषय")}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t("Classical astrological solutions tailored to your unique birth chart.", "জীবনের প্রতিটি গুরুত্বপূর্ণ ক্ষেত্রে শাস্ত্রীয় নির্ভুলতা ও প্রতিকারের পথনির্দেশ।", "आपकी जन्म कुंडली के अनुसार जीवन के हर महत्वपूर्ण विषय पर शास्त्रीय मार्गदर्शन।")}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {CONSULTATION_PILLARS.slice(0, 6).map((pillar) => (
                    <div
                      key={pillar.id}
                      className="rounded-2xl border border-amber-900/10 bg-white/90 p-4 space-y-1.5 shadow-2xs hover:border-amber-400 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{pillar.icon}</span>
                        <h4 className="font-display font-bold text-sm text-slate-900">
                          {pillarLabel(pillar, language)}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {pillarText(pillar, language)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =========================================================================
            DISTRICT-STYLE STICKY BOTTOM CHECKOUT SUMMARY BAR
        ========================================================================= */}
        {selectedSlot && selectedAstrologer && (
          <aside
            aria-label={t("Booking summary", "বুকিংয়ের সারাংশ", "बुकिंग का सारांश")}
            className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-amber-300/80 shadow-[0_-16px_50px_rgba(217,119,6,0.18)] transition-all animate-in slide-in-from-bottom duration-300"
          >
            <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Left: Selected Slot Information */}
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative">
                  <Avatar
                    src={selectedAstrologer.profile_image_url}
                    name={selectedAstrologer.display_name}
                    size="md"
                    className="size-12 ring-2 ring-amber-400"
                  />
                  <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white">
                    <Check className="size-2.5 stroke-[3]" />
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-display font-bold text-slate-900 text-sm sm:text-base truncate">
                      {selectedAstrologer.display_name}
                    </h4>
                    <span className="rounded-full bg-amber-500/15 text-amber-950 px-2 py-0.5 text-3xs font-black uppercase">
                      {minutes} {t("mins", "মিনিট", "मिनट")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                    <span className="font-bold text-slate-900">{selectedDateLabel}</span>
                    <span>•</span>
                    <span className="font-extrabold text-amber-800 tabular-nums">{clock(selectedSlot)}</span>
                    {selectedSlotMuhurat && (
                      <>
                        <span>•</span>
                        <span className="font-bold text-amber-950 flex items-center gap-1">
                          <span>⭐️</span>
                          <span>{selectedSlotMuhurat.badge}</span>
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Right: Price & Grand Action Button */}
              <div className="flex items-center gap-5 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-left sm:text-right">
                  <p className="text-3xs font-bold uppercase tracking-wider text-slate-400">{t("Total fee", "মোট ফি", "कुल शुल्क")}</p>
                  <p className="font-display text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
                    ₹{rupees(computedPricePaise)}
                  </p>
                </div>

                {activeAppointment ? (
                  <Link
                    href="/account/appointments"
                    className="rounded-2xl px-6 sm:px-8 py-3.5 font-bold text-xs sm:text-sm text-amber-950 bg-amber-100/90 border border-amber-300 shadow-xs hover:bg-amber-200 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <CalendarCheck className="size-4 text-amber-700" />
                    <span>{t("Active Booking Exists (Limit 1)", "সক্রিয় অ্যাপয়েন্টমেন্ট রয়েছে (১টি সীমা)", "सक्रिय अपॉइंटमेंट मौजूद है (सीमा 1)")}</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsConfirmModalOpen(true)}
                    className="rounded-2xl px-6 sm:px-8 py-3.5 font-bold text-sm text-white bg-gradient-to-r from-[#D97706] via-[#EA580C] to-[#F59E0B] shadow-[0_8px_25px_-4px_rgba(217,119,6,0.5)] hover:shadow-[0_12px_32px_-4px_rgba(217,119,6,0.6)] hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer flex items-center gap-2 animate-pulse-subtle"
                  >
                    <span>{t("Confirm Slot & Book", "স্লট নিশ্চিত করুন ও বুক করুন", "स्लॉट पक्का करें और बुक करें")}</span>
                    <ArrowRight className="size-4" />
                  </button>
                )}
              </div>
            </div>
          </aside>
        )}

        {/* =========================================================================
            DISTRICT-STYLE CHECKOUT MODAL (Vedic Pillars + Kundli Snapshot)
        ========================================================================= */}
        <Modal
          open={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          title={t("Confirm Consultation Booking", "অ্যাপয়েন্টমেন্ট বুকিং নিশ্চিত করুন", "अपॉइंटमेंट बुकिंग की पुष्टि")}
          size="lg"
        >
          {selectedAstrologer && selectedSlot && (
            <div className="space-y-4 pt-2 text-xs max-h-[75vh] overflow-y-auto pr-1">
              {/* Astrologer preview */}
              <div className="flex items-center gap-3.5 rounded-2xl bg-amber-50/70 p-4 border border-amber-200">
                <Avatar src={selectedAstrologer.profile_image_url} name={selectedAstrologer.display_name} size="md" />
                <div className="min-w-0 flex-1">
                  <h4 className="font-display font-bold text-sm text-slate-900 truncate">
                    {selectedAstrologer.display_name}
                  </h4>
                  <p className="text-2xs text-slate-600">
                    {skillName(selectedAstrologer.skills[0] || "vedic_astrology", language)} · {selectedAstrologer.experience_years}{" "}
                    {t("years of experience", "বছরের অভিজ্ঞতা", "वर्षों का अनुभव")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-base font-black text-slate-900">
                    ₹{rupees(quote?.price_paise ?? computedPricePaise)}
                  </p>
                  <p className="text-3xs text-slate-500">{minutes} {t("minutes", "মিনিট", "मिनट")}</p>
                </div>
              </div>

              {/* VIP Tatkal Notice if applicable */}
              {quote?.is_tatkal && (
                <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-500/10 via-yellow-500/15 to-amber-500/10 p-3.5 space-y-1.5 text-amber-950">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <Zap className="size-4 fill-amber-600 text-amber-600 shrink-0" />
                      <span>
                        {transitName
                          ? `${transitName} (${quote.tatkal_multiplier || 1.5}x)`
                          : t("Instant Priority Tatkal Window", "তৎকাল অগ্রাধিকার স্লট", "तत्काल प्राथमिकता स्लॉट")}
                      </span>
                    </div>
                    <span className="rounded-full bg-amber-200/90 border border-amber-400 px-2 py-0.5 text-3xs font-black uppercase text-amber-950">
                      {quote.tatkal_multiplier
                        ? `${quote.tatkal_multiplier}${t("x rate", "গুণ দর", " गुना दर")}`
                        : t("VIP", "ভিআইপি", "वीआईपी")}
                    </span>
                  </div>
                  {transitName && (
                    <p className="text-2xs text-amber-800 leading-tight">
                      👑{" "}
                      {t(
                        `${transitName} is a high-demand day, so this is a VIP slot at a priority rate.`,
                        `${transitName} উপলক্ষে উচ্চ চাহিদার দিন, তাই এটি অগ্রাধিকার মূল্যের ভিআইপি স্লট।`,
                        `${transitName} के कारण अधिक मांग है, इसलिए यह प्राथमिकता दर वाला वीआईपी स्लॉट है।`,
                      )}
                    </p>
                  )}
                </div>
              )}

              {/* Vedic Muhurat Intelligence Box */}
              {selectedSlotMuhurat && (
                <div
                  className={cn(
                    "rounded-2xl p-3.5 border text-xs space-y-1",
                    selectedSlotMuhurat.quality === "super_auspicious" || selectedSlotMuhurat.quality === "auspicious"
                      ? "bg-amber-50 border-amber-300 text-amber-950"
                      : selectedSlotMuhurat.is_rahu_kaal
                      ? "bg-rose-50 border-rose-300 text-rose-950"
                      : "bg-slate-50 border-slate-200 text-slate-800",
                  )}
                >
                  <div className="flex items-center justify-between font-bold text-xs">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="size-3.5 text-amber-600" />
                      <span>
                        {selectedSlotMuhurat.badge}{" "}
                        {t("Choghadiya Muhurat", "চোঘড়িয়া মুহূর্ত", "चौघड़िया मुहूर्त")}
                      </span>
                    </span>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-3xs uppercase font-bold text-amber-800">
                      {selectedSlotMuhurat.quality === "super_auspicious" || selectedSlotMuhurat.quality === "auspicious"
                        ? `⭐️ ${t("Very auspicious", "পরম শুভ সময়", "परम शुभ समय")}`
                        : selectedSlotMuhurat.is_rahu_kaal
                        ? `⚠️ ${t("Rahu Kaal", "রাহুকাল", "राहु काल")}`
                        : t("Ordinary time", "সাধারণ মুহূর্ত", "सामान्य मुहूर्त")}
                    </span>
                  </div>
                  <p className="text-2xs opacity-90 leading-relaxed">
                    {t(selectedSlotMuhurat.descriptionEn, selectedSlotMuhurat.descriptionBn, selectedSlotMuhurat.descriptionHi)}
                  </p>
                </div>
              )}

              {/* Consultation Focus Pillar Selector */}
              <div>
                <label className="block text-2xs font-bold text-slate-900 mb-1.5 flex items-center justify-between">
                  <span>
                    {t("Main topic of the consultation", "পরামর্শের প্রধান বিষয়", "परामर्श का मुख्य विषय")}
                  </span>
                  <span className="text-3xs text-amber-600 font-semibold">{t("*Required", "*আবশ্যক", "*आवश्यक")}</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CONSULTATION_PILLARS.map((p) => {
                    const isSelected = selectedPillar === p.id;
                    const title = pillarLabel(p, language);
                    const desc = pillarText(p, language);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPillar(p.id)}
                        className={cn(
                          "flex flex-col text-left p-3 rounded-2xl border text-xs transition-all cursor-pointer",
                          isSelected
                            ? "bg-amber-500/10 border-amber-500 text-slate-900 ring-2 ring-amber-500/30"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:border-amber-300 hover:text-slate-900",
                        )}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-slate-900">
                          <span>{p.icon}</span>
                          <span className="truncate">{title}</span>
                        </div>
                        <span className="text-3xs line-clamp-1 mt-0.5 text-slate-500">
                          {desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Birth Details Snapshot for Kundli pre-reading */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-2xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Compass className="size-3.5 text-amber-600" />
                    <span>
                      {t("Birth Details for Kundli Preparation (Optional)", "জন্ম কুণ্ডলী বিবরণী (ঐচ্ছিক কিন্তু বাঞ্ছনীয়)", "कुंडली के लिए जन्म विवरण (वैकल्पिक)")}
                    </span>
                  </span>
                  <span className="text-3xs text-slate-400">
                    {t("For astrologer pre-analysis", "জ্যোতিষীর আগাম বিশ্লেষণের জন্য", "ज्योतिषी की पहले से तैयारी के लिए")}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-3xs font-medium text-slate-500 block mb-1">
                      {t("Date of Birth", "জন্ম তারিখ", "जन्म तारीख")}
                    </label>
                    <KundliDateInput
                      compact
                      value={birthDetails.date_of_birth}
                      onChange={(v) => setBirthDetails((prev) => ({ ...prev, date_of_birth: v }))}
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-medium text-slate-500 block mb-1">
                      {t("Time of Birth", "জন্ম সময়", "जन्म समय")}
                    </label>
                    <KundliTimeInput
                      compact
                      showSeconds={false}
                      value={birthDetails.time_of_birth}
                      onChange={(v) => setBirthDetails((prev) => ({ ...prev, time_of_birth: v }))}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-3xs font-medium text-slate-500">
                      {t("Place of Birth (City, State)", "জন্মস্থান (শহর, রাজ্য)", "जन्म स्थान (शहर, राज्य)")}
                    </label>
                    <input
                      type="text"
                      placeholder={t(
                        "e.g. Kolkata, West Bengal, India",
                        "যেমন: কলকাতা, পশ্চিমবঙ্গ, ভারত",
                        "जैसे: कोलकाता, पश्चिम बंगाल, भारत",
                      )}
                      value={birthDetails.place_of_birth}
                      onChange={(e) => setBirthDetails((prev) => ({ ...prev, place_of_birth: e.target.value }))}
                      className="w-full mt-0.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Slot Details Breakdown */}
              <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex justify-between items-center text-slate-600">
                  <span className="flex items-center gap-1.5 font-medium">
                    <CalendarDays className="size-3.5 text-amber-600" /> {t("Date", "তারিখ", "तारीख")}
                  </span>
                  <span className="font-semibold text-slate-900">{selectedDateLabel}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Clock className="size-3.5 text-amber-600" /> {t("Time", "সময়", "समय")}
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {clock(selectedSlot)} – {clock(new Date(selectedSlot.getTime() + minutes * 60_000))} ({minutes} {t("mins", "মিনিট", "मिनट")})
                  </span>
                </div>

                {cosmicSynergy && (
                  <div className="rounded-xl border border-amber-300/80 bg-gradient-to-r from-amber-50 via-orange-50/50 to-amber-50 p-2.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-2xs font-bold text-amber-900 flex items-center gap-1.5">
                        <Sparkles className="size-3.5 text-amber-600" />
                        <span>{t("Cosmic connection", "মহাজাগতিক সংযোগ", "ब्रह्मांडीय सामंजस्य")}</span>
                      </span>
                      <span className="text-3xs font-black text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                        {cosmicSynergy.score}% {harmonyText(cosmicSynergy.harmony_tier, language)}
                      </span>
                    </div>
                    <p className="text-3xs text-amber-800/80 leading-tight">
                      {(cosmicSynergy.resonance_factors || [])
                        .map((factor: string) => harmonyText(factor, language))
                        .join(" • ")}
                    </p>
                  </div>
                )}

                {quote && (
                  <>
                    <div className="flex justify-between items-center pt-2.5 border-t border-slate-100 text-slate-600">
                      <span className="font-medium">{t("Total fee", "মোট ফি", "कुल शुल्क")}</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        ₹{rupees(quote.price_paise)} ({quote.total_coins || Math.round(quote.price_paise / 100)} {t("coins", "কয়েন", "कॉइन")})
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span>{t("Booking deposit", "বুকিং আমানত", "बुकिंग जमा राशि")} ({quote.commission_percent}%)</span>
                        <span className="text-3xs text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded font-semibold border border-amber-200/50">{t("Deducted now", "এখনই কাটবে", "अभी कटेगा")}</span>
                      </span>
                      <span className="font-bold text-amber-800 tabular-nums">
                        ₹{rupees(quote.deposit_paise)} · {quote.deposit_coins} {t("coins", "কয়েন", "कॉइन")}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <span>{t("Balance on hold", "জমা রাখা বাকি অংশ", "रोकी गई शेष राशि")}</span>
                        <span className="text-3xs text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded font-semibold border border-indigo-200/50">{t("Released after the session", "সেশনের পর কাটবে", "सेशन के बाद कटेगा")}</span>
                      </span>
                      <span className="font-bold text-indigo-900 tabular-nums">
                        ₹{rupees(quote.balance_due_paise)} · {quote.balance_due_coins ?? Math.max(0, (quote.total_coins || Math.round(quote.price_paise / 100)) - quote.deposit_coins)} {t("coins", "কয়েন", "कॉइन")}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-dashed border-slate-200 text-xs">
                      <span className="text-slate-500 font-medium">{t("Your available balance", "আপনার খরচযোগ্য ব্যালেন্স", "आपका उपलब्ध बैलेंस")}</span>
                      <span className="font-extrabold text-emerald-700 tabular-nums">
                        {quote.available_coins ?? quote.balance_coins} {t("coins", "কয়েন", "कॉइन")}
                      </span>
                    </div>

                    {/* Escrow & Grace Window Explanation Card */}
                    <div className="mt-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 p-3 text-2xs space-y-1.5 text-amber-950">
                      <div className="flex items-center justify-between font-bold text-amber-900">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3 text-amber-700" />
                          <span>
                            {t("Cancellation & Escrow Policy", "বাতিল ও রিফান্ড নীতিমালা", "रद्द करने और रिफ़ंड के नियम")}
                          </span>
                        </span>
                        <span className="text-3xs bg-amber-200/70 px-2 py-0.5 rounded-full font-bold">
                          {selectedAstrologer?.appointment?.cancellation_window_minutes ?? 30} {t("minutes to cancel", "মিনিট পর্যন্ত বাতিল", "मिनट तक रद्द संभव")}
                        </span>
                      </div>
                      <p className="text-3xs leading-relaxed text-amber-900/85">
                        {t(`The session balance is locked safely in escrow. If you cancel within ${selectedAstrologer?.appointment?.cancellation_window_minutes ?? 30} minutes after booking, your held coins are released back. If the astrologer cancels, 100% full refund is issued.`, `বুকিংয়ের পর ${selectedAstrologer?.appointment?.cancellation_window_minutes ?? 30} মিনিটের মধ্যে আপনি নিজে বাতিল করলে ব্লক করা ব্যালেন্স কয়েন তৎক্ষণাৎ ফেরত পাবেন (আমানত কয়েন ফেরতযোগ্য নয়)। জ্যোতিষী বাতিল করলে সম্পূর্ণ ১০০% কয়েন রিফান্ড পাবেন। সেশন সম্পন্ন হলে ব্লক করা ব্যালেন্স রিলিজ হবে।`, `बुकिंग के ${selectedAstrologer?.appointment?.cancellation_window_minutes ?? 30} मिनट के भीतर आप खुद रद्द करें तो रोके गए कॉइन तुरंत वापस मिल जाएंगे (जमा राशि वापस नहीं होती)। ज्योतिषी रद्द करें तो पूरे 100% कॉइन वापस मिलेंगे। सेशन पूरा होने पर रोके गए कॉइन कटेंगे।`)}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* User Note / Questions */}
              <div>
                <label className="block text-2xs font-semibold text-slate-800 mb-1">
                  {t("Specific Questions / Notes (Optional)", "বিশেষ প্রশ্ন বা বিবরণ (ঐচ্ছিক)", "विशेष प्रश्न या विवरण (वैकल्पिक)")}
                </label>
                <Textarea
                  rows={2}
                  maxLength={500}
                  value={userNote}
                  onChange={(e) => setUserNote(e.target.value)}
                  placeholder={t(
                    "e.g. a career change, marriage questions or gemstone advice...",
                    "যেমন: চাকরি বদল, বিবাহ সংক্রান্ত প্রশ্ন বা রত্নের পরামর্শ...",
                    "जैसे: नौकरी बदलना, विवाह से जुड़े प्रश्न या रत्न की सलाह...",
                  )}
                  className="text-xs rounded-xl border-slate-200"
                />
              </div>

              {/* Authentication & Wallet Check */}
              {!isSignedIn ? (
                <div className="pt-2">
                  <Link href="/login" className="block w-full">
                    <Button size="lg" className="w-full text-xs font-bold">
                      {t("Sign in to book", "বুক করতে লগইন করুন", "बुक करने के लिए लॉगिन करें")}
                    </Button>
                  </Link>
                </div>
              ) : activeAppointment ? (
                <div className="space-y-3 pt-2">
                  <Alert tone="warning">
                    <CalendarCheck className="mr-1.5 inline size-4" />
                    {t("You already have an active appointment. DivinLink policy permits only 1 active booking at a time.", "আপনার একটি সক্রিয় অ্যাপয়েন্টমেন্ট ইতোমধ্যে রয়েছে। নতুন বুকিং করার আগে পূর্বের সেশনটি সমাপ্ত করুন।", "आपका एक सक्रिय अपॉइंटमेंट पहले से है। नई बुकिंग से पहले वह सेशन पूरा करें।")}
                  </Alert>
                  <Link href="/account/appointments" className="block w-full">
                    <Button size="lg" variant="secondary" className="w-full text-xs font-bold">
                      {t("View My Appointments", "আমার অ্যাপয়েন্টমেন্ট দেখুন", "मेरे अपॉइंटमेंट देखें")}
                    </Button>
                  </Link>
                </div>
              ) : quote && !quote.can_afford ? (
                <div className="space-y-3 pt-2">
                  <Alert tone="warning">
                    <Wallet className="mr-1.5 inline size-4" />
                    {t(`You have ${quote.available_coins ?? quote.balance_coins} spendable coins. You need ${quote.total_coins || Math.round(quote.price_paise / 100)} total coins (deposit + session escrow hold) to confirm this slot.`, `আপনার খরচযোগ্য ব্যালেন্স আছে ${quote.available_coins ?? quote.balance_coins} কয়েন। এই অ্যাপয়েন্টমেন্টের মোট ফি ${quote.total_coins || Math.round(quote.price_paise / 100)} কয়েন (আমানত + সেশন ব্যালেন্স)। বুক করতে পর্যাপ্ত ব্যালেন্স প্রয়োজন।`, `आपके पास ${quote.available_coins ?? quote.balance_coins} कॉइन उपलब्ध हैं। इस अपॉइंटमेंट का कुल शुल्क ${quote.total_coins || Math.round(quote.price_paise / 100)} कॉइन है (जमा राशि + सेशन का शेष)। बुक करने के लिए पर्याप्त बैलेंस चाहिए।`)}
                  </Alert>
                  <Link href="/account/wallet" className="block w-full">
                    <Button size="lg" variant="secondary" className="w-full text-xs font-bold">
                      {t("Add coins to wallet", "ওয়ালেটে কয়েন রিচার্জ করুন", "वॉलेट में कॉइन जोड़ें")}
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="pt-2">
                  <Button
                    size="lg"
                    loading={bookMutation.isPending}
                    onClick={() => bookMutation.mutate()}
                    className="w-full text-xs font-bold bg-gradient-to-r from-[#D97706] to-[#F59E0B] text-white shadow-sm"
                  >
                    <CheckCircle2 className="size-4 mr-1.5" />
                    {t("Confirm & Reserve Slot", "বুকিং ও স্লট নিশ্চিত করুন", "बुकिंग पक्की करें")}
                  </Button>
                  <p className="mt-2 text-center text-3xs text-slate-400">
                    {t("The deposit is deducted now. The rest is kept on hold until the session.", "আমানত এখনই কাটা হবে। বাকি কয়েন সেশন পর্যন্ত জমা রাখা থাকবে।", "जमा राशि अभी कटेगी। बाकी कॉइन सेशन तक रोककर रखे जाएंगे।")}
                  </p>
                </div>
              )}
            </div>
          )}
        </Modal>
      </main>

      <SiteFooter />
    </>
  );

  // Helper render function for Slot Button (BookMyShow Movie/Event Showtime pill style)
  function renderSlotButton(slot: Date, muhurat: SlotMuhuratInfo) {
    const isSelected = selectedSlot?.getTime() === slot.getTime();
    const isAuspicious = muhurat.quality === "super_auspicious" || muhurat.quality === "auspicious";
    const isRahuKaal = muhurat.is_rahu_kaal;

    const matchingTatkalWindow = dayView?.windows?.find((w: any) => {
      if (!w.is_tatkal) return false;
      const ws = new Date(w.starts_at).getTime();
      const we = new Date(w.ends_at).getTime();
      const st = slot.getTime();
      const en = st + minutes * 60_000;
      return ws <= st && en <= we;
    });
    const isTatkal = Boolean(matchingTatkalWindow);
    const tatkalMultiplier = matchingTatkalWindow?.tatkal_multiplier ?? 1.5;
    const baseBlock = selectedAstrologer?.appointment?.block_minutes || 30;
    const basePrice = selectedAstrologer?.appointment?.price_paise ?? 0;
    const standardPrice = Math.round((basePrice * minutes) / baseBlock);
    const slotPrice = matchingTatkalWindow?.tatkal_fixed_paise ?? Math.round(standardPrice * (isTatkal ? tatkalMultiplier : 1));

    return (
      <button
        key={slot.toISOString()}
        type="button"
        onClick={() => setSelectedSlot(slot)}
        className={cn(
          "relative flex flex-col items-center justify-between rounded-2xl p-3.5 transition-all text-center border shadow-2xs cursor-pointer group select-none",
          isSelected
            ? "bg-gradient-to-b from-[#EA580C] via-[#D97706] to-[#B45309] text-white border-[#B45309] shadow-[0_8px_20px_rgba(217,119,6,0.35)] ring-4 ring-amber-500/25 scale-[1.04]"
            : isTatkal
            ? "bg-gradient-to-b from-amber-50/80 via-yellow-50/50 to-white hover:bg-amber-100/60 border-amber-400 hover:border-amber-500 text-amber-950 shadow-[0_4px_12px_rgba(217,119,6,0.15)] ring-1 ring-amber-400/30 hover:scale-[1.02] hover:-translate-y-0.5"
            : isAuspicious
            ? "bg-white hover:bg-amber-50/70 border-amber-300 hover:border-amber-500 text-slate-900 hover:scale-[1.02] hover:-translate-y-0.5"
            : isRahuKaal
            ? "bg-slate-50/70 hover:bg-rose-50/50 border-slate-200 hover:border-rose-300 text-slate-700 hover:scale-[1.01]"
            : "bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-900 hover:scale-[1.02] hover:-translate-y-0.5",
        )}
      >
        {isTatkal && (
          <span className="absolute -top-2.5 inset-x-1 flex items-center justify-center gap-1 rounded-full bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 px-1.5 py-0.5 text-5xs font-black uppercase text-white shadow-xs tracking-wider truncate">
            <Zap className="size-2.5 fill-white shrink-0" />
            <span className="truncate">
              {transitName
                ? `${transitName} (${tatkalMultiplier}x)`
                : t(
                    `${tatkalMultiplier}x VIP Tatkal`,
                    `${tatkalMultiplier}x ভিআইপি তৎকাল`,
                    `${tatkalMultiplier}x वीआईपी तत्काल`,
                  )}
            </span>
          </span>
        )}

        <span className="text-sm font-extrabold tabular-nums tracking-tight">
          {clock(slot)}
        </span>

        <span
          className={cn(
            "mt-1.5 rounded-full px-2 py-0.5 text-4xs font-bold leading-none uppercase tracking-wider flex items-center gap-1 transition-colors",
            isSelected
              ? "bg-white/20 text-white"
              : isTatkal
              ? "bg-amber-200/80 text-amber-950 font-black"
              : isAuspicious
              ? "bg-amber-100 text-amber-950 border border-amber-300/60"
              : isRahuKaal
              ? "bg-rose-100 text-rose-800"
              : "bg-slate-100 text-slate-600",
          )}
        >
          {isAuspicious && <span>⭐️</span>}
          {isRahuKaal && <span>⚠️</span>}
          <span>{muhurat.badge}</span>
        </span>

        <span
          className={cn(
            "mt-2 text-3xs font-bold tabular-nums",
            isSelected
              ? "text-amber-100"
              : isTatkal
              ? "text-amber-900 font-black"
              : "text-amber-700",
          )}
        >
          ₹{rupees(slotPrice)}
        </span>

        {isSelected && (
          <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-white text-amber-900 shadow-md">
            <Check className="size-3 stroke-[3]" />
          </span>
        )}
      </button>
    );
  }
}

function BookingLoading() {
  const { t } = usePick();
  return (
    <LoadingBlock
      label={t("Opening the booking page...", "বুকিং পেজ খোলা হচ্ছে...", "बुकिंग पेज खुल रहा है...")}
    />
  );
}

export default function AppointmentsPage() {
  return (
    <React.Suspense
      fallback={
        <>
          <SiteHeader />
          <main className="min-h-screen bg-[#fff8f3] py-16">
            <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
              <BookingLoading />
            </div>
          </main>
          <SiteFooter />
        </>
      }
    >
      <AppointmentsContent />
    </React.Suspense>
  );
}
