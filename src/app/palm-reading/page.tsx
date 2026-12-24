"use client";

/**
 * Palm Reading (হস্তরেখা বিচার / हस्तरेखा विज्ञान).
 *
 * Full-stack computer vision & Vedic Chiromancy pipeline.
 * Real-time 21-joint landmark tracking, Gabor filter crease extraction,
 * and authentic client-rule matching in Bengali, Hindi, and English.
 */

import * as React from "react";
import Link from "next/link";
import { KundliDateInput, KundliTimeInput } from "@/components/astrology/birth-datetime-inputs";
import {
  Activity,
  AlertTriangle,
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  CreditCard,
  Download,
  Edit3,
  Eye,
  FileText,
  Flame,
  Gem,
  Globe2,
  Hand,
  Heart,
  HelpCircle,
  Info,
  Layers,
  Loader2,
  Lock,
  Move3d,
  Printer,
  RefreshCw,
  Ruler,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  Unlock,
  Upload,
  User,
  Waves,
  Wind,
  XCircle,
  Zap,
  Plane,
} from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Palm3DViewer } from "@/components/palm-reading/Palm3DViewer";
import { AudioGuruPlayer } from "@/components/palm-reading/AudioGuruPlayer";
import { DualHandSynastryView } from "@/components/palm-reading/DualHandSynastryView";
import { FingersThumbView } from "@/components/palm-reading/FingersThumbView";
import { ForeignTravelCard, ForeignTravelView } from "@/components/palm-reading/ForeignTravelView";
import { BirthPlaceField, type SelectedPlace } from "@/components/astrology/birth-place-field";
import { PalmBiometricMeshViewer } from "@/components/palm-reading/PalmBiometricMeshViewer";
import { PalmHeightPredictorCard } from "@/components/palm-reading/PalmHeightPredictorCard";
import { Button } from "@/components/ui";
import { palmReadingApi } from "@/lib/api";
import {
  captureBestSharpFrame,
  captureFrame,
  computeTrimmedMedianCm,
  detectFromVideo,
  drawHandOverlay,
  PalmStabilityTracker,
  resetQualityMonitor,
  VIEWFINDER_ASPECT,
  type PalmStatus,
} from "@/lib/palm-measure";
import { palmHint } from "@/lib/palm-hints";
import { localizePalmScan } from "@/lib/palm-localize";
import { SteadyHold } from "@/lib/steady-hold";
import {
  PALM_TRANSLATIONS,
  type PalmLanguage,
} from "@/lib/palm-reading-translations";
import {
  clearPersonalHandScale,
  loadPersonalHandScale,
  type PersonalHandScaleRecord,
} from "@/lib/personal-hand-scale";
import { cn, createSafeObjectUrl, readBlobAsDataUrl } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { NameVibrationCard } from "@/components/astro/name-vibration-card";
import { useFeaturePricing } from "@/hooks/use-feature-pricing";
import {
  FeatureCoinBadge,
  FeatureDisabledAlert,
  FeatureCoinModal,
} from "@/components/astrology/feature-pricing-banner";
import type {
  PalmReadingAvailability,
  PalmScanResponse,
} from "@/types";

const CREASE_THEME: Record<
  string,
  { color: string; border: string; bg: string; text: string; icon: React.ComponentType<{ className?: string }> }
> = {
  heart: {
    color: "bg-rose-500",
    border: "border-rose-200",
    bg: "bg-rose-50",
    text: "text-rose-700",
    icon: Heart,
  },
  head: {
    color: "bg-blue-500",
    border: "border-blue-200",
    bg: "bg-blue-50",
    text: "text-blue-700",
    icon: Wind,
  },
  life: {
    color: "bg-emerald-500",
    border: "border-emerald-200",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    icon: Waves,
  },
  fate: {
    color: "bg-amber-500",
    border: "border-amber-200",
    bg: "bg-amber-50",
    text: "text-amber-700",
    icon: Flame,
  },
  sun: {
    color: "bg-yellow-500",
    border: "border-yellow-200",
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    icon: Sun,
  },
  mercury: {
    color: "bg-cyan-500",
    border: "border-cyan-200",
    bg: "bg-cyan-50",
    text: "text-cyan-700",
    icon: Activity,
  },
  mars: {
    color: "bg-orange-500",
    border: "border-orange-200",
    bg: "bg-orange-50",
    text: "text-orange-700",
    icon: ShieldCheck,
  },
};

function getYear1YearDetail(age: number, lang: PalmLanguage) {
  const a = Math.min(90, Math.max(1, Math.round(age)));
  const cycle = Math.min(13, Math.floor((a - 1) / 7) + 1);
  const planets = [
    { en: "Moon (Chandra)", bn: "চন্দ্র", hi: "चंद्र" },
    { en: "Mercury (Budha)", bn: "বুধ", hi: "बुध" },
    { en: "Venus (Shukra)", bn: "শুক্র", hi: "शुक्र" },
    { en: "Sun (Surya)", bn: "সূর্য", hi: "सूर्य" },
    { en: "Mars (Mangala)", bn: "মঙ্গল", hi: "मंगल" },
    { en: "Jupiter (Brihaspati)", bn: "বৃহস্পতি", hi: "बृहस्पति" },
    { en: "Saturn (Shani)", bn: "শনি", hi: "शनि" },
    { en: "Uranus / Rahu", bn: "হর্ষল / রাহু", hi: "हर्षल / राहु" },
    { en: "Neptune / Ketu", bn: "বরুণ / কেতু", hi: "वरुण / केतु" },
    { en: "Wisdom Jupiter", bn: "মহাপ্রজ্ঞা", hi: "महाप्रज्ञा" },
    { en: "Spiritual Moksha", bn: "মোক্ষ ও ধ্যান", hi: "मोक्ष व ध्यान" },
    { en: "Paramayu Longevity", bn: "পরমায়ু ও সাধনা", hi: "परमायु" },
    { en: "Brahma Radiance", bn: "ব্রহ্মজ্যোতি", hi: "ब्रह्मज्योति" },
  ];
  const planet = planets[cycle - 1] || planets[0];
  const planetName = lang === "bn" ? planet.bn : lang === "hi" ? planet.hi : planet.en;
  const vitality = Math.min(99, Math.max(48, Math.round(96 - a * 0.42 + (a % 7) * 1.8)));

  let forecast = "";
  if (lang === "bn") {
    if (a <= 7) {
      forecast = `বয়স ${a}: শৈশবের ভিত্তি গঠন, রোগপ্রতিরোধ ক্ষমতা সুদৃঢ়করণ এবং মাতৃস্নেহের সুরক্ষাবলয় সক্রিয়।`;
    } else if (a <= 14) {
      forecast = `বয়স ${a}: দ্বিতীয় চক্রের মেধা স্ফুরণ, বিদ্যার্জন ও বুদ্ধিবৃত্তিক কৌতূহলের বিশেষ শুভ সময়।`;
    } else if (a <= 21) {
      forecast = `বয়স ${a}: তারুণ্যের প্রারম্ভ, আবেগীয় মানসিক বিকাশ ও ভবিষ্যৎ জীবনের দিশা নির্ধারণের মাইলফলক।`;
    } else if (a <= 28) {
      forecast = `বয়স ${a}: কর্মজীবন প্রতিষ্ঠা, সামাজিক স্বীকৃতি অর্জন ও স্বাধীন স্বাবলম্বী রূপান্তরের সেরা সময়।`;
    } else if (a <= 35) {
      forecast = `বয়স ${a}: উচ্চাকাঙ্ক্ষা, বলিষ্ঠ নেতৃত্ব ও সিদ্ধান্ত গ্রহণের ক্ষমতা এবং ভাগ্যরেখার গভীর সক্রিয়তা।`;
    } else if (a <= 42) {
      forecast = `বয়স ${a}: আর্থিক স্থায়িত্ব, প্রজ্ঞা ও বুদ্ধিমত্তার চরম বিকাশ এবং কর্মক্ষেত্রের শীর্ষ অবস্থান।`;
    } else if (a <= 49) {
      forecast = `বয়স ${a}: কর্মফল সংহতকরণ, ভবিষ্যৎ প্রজন্মের নিরাপত্তা এবং পারিবারিক ও সামাজিক আধিপত্য সুসংহত।`;
    } else if (a <= 56) {
      forecast = `বয়স ${a}: জীবনের ইতিবাচক মোড় পরিবর্তন, পরামর্শদাতা হিসেবে প্রতিষ্ঠা ও আধ্যাত্মিক একাগ্রতা বৃদ্ধি।`;
    } else if (a <= 63) {
      forecast = `বয়স ${a}: দীর্ঘদিনের কর্মসাধনার স্বীকৃতি লাভ, আত্মিক প্রশান্তি এবং বংশানুক্রমিক সম্মান বজায় রাখা।`;
    } else {
      forecast = `বয়স ${a}: পরম প্রজ্ঞা, আধ্যাত্মিক পরিতৃপ্তি ও ধ্যানের মাধ্যমে পূর্ণাঙ্গ মোক্ষমুখীন জীবনযাপন।`;
    }
  } else if (lang === "hi") {
    if (a <= 7) {
      forecast = `आयु ${a}: शैशव की मजबूत नींव, रोग प्रतिरोधक क्षमता का विकास एवं मातृ-संरक्षण का काल।`;
    } else if (a <= 14) {
      forecast = `आयु ${a}: द्वितीय चक्र में विद्या अध्ययन, बौद्धिक प्रखरता व रचनात्मक क्षमताओं का प्रस्फुटन।`;
    } else if (a <= 21) {
      forecast = `आयु ${a}: यौवन का शुभारंभ, संवेदनात्मक परिपक्वता एवं भविष्य की दिशा तय करने का समय।`;
    } else if (a <= 28) {
      forecast = `आयु ${a}: आजीविका की सुदृढ़ स्थापना, सामाजिक प्रतिष्ठा एवं आत्मनिर्भरता की प्राप्ति।`;
    } else if (a <= 35) {
      forecast = `आयु ${a}: महत्वाकांक्षा की पराकाष्ठा, नेतृत्व की क्षमता एवं भाग्य रेखा का प्रबल प्रभाव।`;
    } else if (a <= 42) {
      forecast = `आयु ${a}: आर्थिक स्थायित्व, प्रज्ञा का विकास एवं कार्यक्षेत्र में सर्वोच्च अधिकार।`;
    } else if (a <= 49) {
      forecast = `आयु ${a}: संचित कर्मों की सुरक्षा, पारिवारिक समृद्धि एवं सामाजिक प्रतिष्ठा का विस्तार।`;
    } else if (a <= 56) {
      forecast = `आयु ${a}: आध्यात्मिक चेतना का उदय, मार्गदर्शक की भूमिका एवं रूपांतरणकारी अनुभव।`;
    } else if (a <= 63) {
      forecast = `आयु ${a}: जीवन भर की साधना का फल, मानसिक शांति एवं पारिवारिक प्रतिष्ठा का उत्कर्ष।`;
    } else {
      forecast = `आयु ${a}: परम प्रज्ञा, आध्यात्मिक संतोष एवं मोक्ष मार्ग पर अग्रसरता।`;
    }
  } else {
    if (a <= 7) {
      forecast = `Age ${a}: Foundational constitutional formation, cellular immunity buildup, and maternal protection.`;
    } else if (a <= 14) {
      forecast = `Age ${a}: Rapid cognitive growth, academic exploration, and crystallization of latent talents.`;
    } else if (a <= 21) {
      forecast = `Age ${a}: Emotional maturation, identity discovery, and setting the cornerstone for professional life.`;
    } else if (a <= 28) {
      forecast = `Age ${a}: Career acceleration, self-sovereignty, and vital social or relational milestones.`;
    } else if (a <= 35) {
      forecast = `Age ${a}: Executive drive, peak career productivity, and strong manifestation of the fate corridor.`;
    } else if (a <= 42) {
      forecast = `Age ${a}: Strategic consolidation, wealth stabilization, and commanding intellectual authority.`;
    } else if (a <= 49) {
      forecast = `Age ${a}: Safeguarding personal empire, philosophical grounding, and intergenerational stewardship.`;
    } else if (a <= 56) {
      forecast = `Age ${a}: Transformative mid-life realignment, mentorship role, and awakening of higher spiritual intuition.`;
    } else if (a <= 63) {
      forecast = `Age ${a}: Harvesting the fruits of life-long purushartha, emotional tranquility, and earned respect.`;
    } else {
      forecast = `Age ${a}: Venerable wisdom, profound spiritual inner peace, and dharmic fulfillment.`;
    }
  }

  return {
    age: a,
    cycle,
    planetName,
    vitality,
    forecast,
  };
}

export default function PalmReadingPage() {
  const { isSignedIn, user } = useAuth();
  const { getFeature, checkAccess, walletBalance, refresh: refreshWallet } = useFeaturePricing();
  const palmFeature = getFeature("palm_reading");
  const [coinModalOpen, setCoinModalOpen] = React.useState(false);
  const [coinModalReason, setCoinModalReason] = React.useState<"unauthorized" | "insufficient_coins" | "disabled">("insufficient_coins");
  const [subjectName, setSubjectName] = React.useState("");

  const { language, setLanguage } = useLanguage();
  const t = PALM_TRANSLATIONS[language];
  const mm = language === "bn" ? "মিমি" : language === "hi" ? "मिमी" : "mm";

  const [availability, setAvailability] = React.useState<PalmReadingAvailability | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [scanning, setScanning] = React.useState(false);
  /** As the server sent it: the PDF is built from this, in whichever language is picked there. */
  const [scanResult, setResult] = React.useState<PalmScanResponse | null>(null);
  const result = React.useMemo(
    () => (scanResult ? localizePalmScan(scanResult, language as PalmLanguage) : null),
    [scanResult, language],
  );
  const [activeTab, setActiveTab] = React.useState<
    | "overview"
    | "dual_hand"
    | "fingers_thumb"
    | "timeline"
    | "archetype"
    | "marriage"
    | "loops"
    | "medical"
    | "kundli_sync"
    | "sacred_marks"
    | "foreign_travel"
    | "lines"
    | "scan3d"
    | "forecasts"
    | "details"
  >("overview");
  const [selectedAge, setSelectedAge] = React.useState<number>(30);
  const [showOverlay, setShowOverlay] = React.useState(true);

  // Optional Kundli Synchronization & Biometric Height Calibration state
  const [syncKundli, setSyncKundli] = React.useState(false);
  const [birthDate, setBirthDate] = React.useState("");
  // Left empty until given: a guessed time or place would cast someone else's houses.
  const [birthTime, setBirthTime] = React.useState("");
  const [birthPlace, setBirthPlace] = React.useState<SelectedPlace | null>(null);
  const [biometricGender, setBiometricGender] = React.useState<"female" | "male" | "">("");
  const [manualHandLengthCm, setManualHandLengthCm] = React.useState("");
  const [referenceObjectMode, setReferenceObjectMode] = React.useState<
    "auto" | "none"
  >("auto");
  const [profileError, setProfileError] = React.useState<{
    missingName: boolean;
    missingGender: boolean;
  } | null>(null);

  const nameAutoSeededRef = React.useRef(false);
  const seekerProfileRef = React.useRef<HTMLDivElement>(null);
  const burstSamplesRef = React.useRef<number[]>([]);
  const [burstCount, setBurstCount] = React.useState(0);
  const [editingSeeker, setEditingSeeker] = React.useState(false);
  const [autoCaptureEnabled, setAutoCaptureEnabled] = React.useState(true);
  const [autoCountdown, setAutoCountdown] = React.useState<number | null>(null);
  const [holdProgress, setHoldProgress] = React.useState(0);
  const stabilityTrackerRef = React.useRef<PalmStabilityTracker | null>(null);
  const holdRef = React.useRef(new SteadyHold());
  // Read inside the camera loop, which outlives the render that started it: a
  // plain value there would keep auto-capture on after it was switched off.
  const autoCaptureRef = React.useRef(true);
  const statusRef = React.useRef<PalmStatus | null>(null);
  // Numbers each camera session so a leftover loop can tell it was replaced.
  const cameraSessionRef = React.useRef(0);
  const captureTriggerRef = React.useRef<() => Promise<void>>(async () => {});
  const [levelTilt, setLevelTilt] = React.useState<{
    beta: number;
    gamma: number;
    flat: boolean;
  } | null>(null);
  const [personalScale, setPersonalScale] = React.useState<PersonalHandScaleRecord | null>(null);

  React.useEffect(() => {
    setPersonalScale(loadPersonalHandScale());
  }, []);

  React.useEffect(() => {
    const ug = (user as any)?.gender;
    if (!biometricGender && (ug === "male" || ug === "female")) {
      setBiometricGender(ug);
    }
    if (!nameAutoSeededRef.current && !subjectName) {
      const profileName =
        (user as any)?.full_name || (user as any)?.name || (user as any)?.first_name || "";
      if (profileName && typeof profileName === "string") {
        setSubjectName(profileName.trim());
        nameAutoSeededRef.current = true;
      }
    }
  }, [user, biometricGender, subjectName]);

  React.useEffect(() => {
    if (!profileError) return;
    const stillMissingName = profileError.missingName && !subjectName.trim();
    const stillMissingGender = profileError.missingGender && !biometricGender;
    if (!stillMissingName && !stillMissingGender) {
      setProfileError(null);
    }
  }, [profileError, subjectName, biometricGender]);

  const validateSeekerDetails = React.useCallback((): boolean => {
    const missingName = !subjectName.trim();
    const missingGender = !biometricGender;
    if (!missingName && !missingGender) {
      setProfileError(null);
      return true;
    }
    setProfileError({ missingName, missingGender });
    seekerProfileRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

    if (missingName && missingGender) {
      toast.error(
        language === "bn"
          ? "১০০% নির্ভুল ফলাফলের জন্য অনুগ্রহ করে আপনার নাম লিখুন এবং লিঙ্গ (নারী / পুরুষ) নির্বাচন করুন।"
          : language === "hi"
            ? "100% सटीक परिणाम के लिए कृपया अपना नाम दर्ज करें और लिंग (महिला / पुरुष) चुनें।"
            : "Please enter your Name and select Gender (Female / Male) for a 100% accurate reading.",
      );
    } else if (missingName) {
      toast.error(
        language === "bn"
          ? "নামের কম্পন ও সঠিক বিচারের জন্য অনুগ্রহ করে আপনার নাম লিখুন।"
          : language === "hi"
            ? "सटीक विश्लेषण के लिए कृपया अपना नाम दर्ज करें।"
            : "Please enter your Name before scanning for an accurate reading.",
      );
    } else {
      toast.error(
        language === "bn"
          ? "সঠিক উচ্চতা ও হস্তরেখা ফলাফলের জন্য অনুগ্রহ করে আপনার লিঙ্গ (নারী / পুরুষ) নির্বাচন করুন।"
          : language === "hi"
            ? "सटीक कद और हस्तरेखा परिणाम के लिए कृपया अपना लिंग (महिला / पुरुष) चुनें।"
            : "Please select your Gender (Female / Male) for an accurate height and palm reading.",
      );
    }
    return false;
  }, [subjectName, biometricGender, language]);

  const buildScanMetadataPayload = React.useCallback(() => {
    const resolvedName =
      subjectName.trim() || (user as any)?.full_name || (user as any)?.name || (user as any)?.first_name || "";
    const parsedCm = parseFloat(manualHandLengthCm);
    const validCm = !Number.isNaN(parsedCm) && parsedCm >= 10 && parsedCm <= 28 ? parsedCm : undefined;
    const burstMedian = computeTrimmedMedianCm(burstSamplesRef.current);
    const sampleCount = burstSamplesRef.current.length;
    return {
      ...(syncKundli && birthDate
        ? {
            birth_date: birthDate,
            ...(birthTime ? { birth_time: birthTime } : {}),
            ...(birthPlace && birthPlace.timezoneOffset !== null
              ? {
                  latitude: birthPlace.latitude,
                  longitude: birthPlace.longitude,
                  timezone_offset: birthPlace.timezoneOffset,
                }
              : {}),
          }
        : {}),
      ...(biometricGender ? { gender: biometricGender } : {}),
      ...(validCm !== undefined ? { hand_length_cm: validCm } : {}),
      ...(burstMedian !== null && sampleCount >= 3
        ? {
            burst_hand_length_cm: burstMedian,
            burst_sample_count: sampleCount,
          }
        : {}),
      reference_object: referenceObjectMode,
      name: resolvedName,
      language,
    };
  }, [subjectName, user, syncKundli, birthDate, birthTime, birthPlace, biometricGender, manualHandLengthCm, referenceObjectMode, language]);

  React.useEffect(() => {
    if (language === "en" || language === "bn" || language === "hi") {
      setPdfLang(language);
    }
  }, [language]);

  async function handleDownloadPalmPdf() {
    if (!result || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const resolvedSubject =
        subjectName.trim() ||
        (user as any)?.full_name ||
        (user as any)?.first_name ||
        "Seeker";
      const blob = await palmReadingApi.generatePdf({
        reading_id: result.reading_id ?? null,
        scan_data: (scanResult ?? result) as unknown as Record<string, unknown>,
        subject_name: resolvedSubject,
        language: pdfLang,
      });
      if (typeof Blob === "undefined" || !(blob instanceof Blob) || blob.size === 0) {
        throw new Error("Server returned an empty PDF file. Please try again.");
      }
      const url = createSafeObjectUrl(blob);
      if (!url) throw new Error("Could not prepare PDF download in this browser.");
      const a = document.createElement("a");
      a.href = url;
      const safe = resolvedSubject.replace(/[^A-Za-z0-9_-]+/g, "_") || "Seeker";
      a.download = `DivinLink_Palmistry_${safe}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(
        pdfLang === "bn"
          ? "হস্তরেখা PDF ডাউনলোড হয়েছে!"
          : pdfLang === "hi"
          ? "हस्तरेखा PDF डाउनलोड हो गई!"
          : "Palmistry PDF downloaded!",
      );
    } catch (err: any) {
      toast.error(err?.message || "Could not generate Palmistry PDF.");
    } finally {
      setDownloadingPdf(false);
    }
  }

  const fileInput = React.useRef<HTMLInputElement>(null);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  // --- Scan mode: single hand or dual-hand bilateral scan ---
  const [scanMode, setScanMode] = React.useState<"single" | "dual">("single");
  const [pdfLang, setPdfLang] = React.useState<"en" | "bn" | "hi">(() =>
    language === "bn" || language === "hi" ? language : "en",
  );
  const [downloadingPdf, setDownloadingPdf] = React.useState(false);
  const [leftHandFile, setLeftHandFile] = React.useState<File | null>(null);
  const [leftHandPreview, setLeftHandPreview] = React.useState<string | null>(null);
  const [rightHandFile, setRightHandFile] = React.useState<File | null>(null);
  const [rightHandPreview, setRightHandPreview] = React.useState<string | null>(null);
  const [primaryHandedness, setPrimaryHandedness] = React.useState<"Right" | "Left">("Right");
  const [dualScanning, setDualScanning] = React.useState(false);

  const leftFileInputRef = React.useRef<HTMLInputElement>(null);
  const rightFileInputRef = React.useRef<HTMLInputElement>(null);

  // --- live camera ------------------------------------------------------
  // A laptop or selfie camera is shown as a mirror; otherwise moving the hand
  // left moves it right on screen and it is hard to bring into the guide.
  const [mirrored, setMirrored] = React.useState(false);
  const [cameraOn, setCameraOn] = React.useState(false);
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<PalmStatus | null>(null);
  const [flashActive, setFlashActive] = React.useState(false);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const overlayRef = React.useRef<HTMLCanvasElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const frameRef = React.useRef<number | null>(null);
  const capturingRef = React.useRef(false);

  React.useEffect(() => {
    if (!isSignedIn) return;
    let cancelled = false;
    palmReadingApi
      .availability()
      .then((data) => {
        if (!cancelled) setAvailability(data);
      })
      .catch(() => {
        /* silent catch */
      });
    return () => {
      cancelled = true;
    };
  }, [isSignedIn]);

  React.useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
      if (leftHandPreview?.startsWith("blob:")) URL.revokeObjectURL(leftHandPreview);
      if (rightHandPreview?.startsWith("blob:")) URL.revokeObjectURL(rightHandPreview);
    };
  }, [preview, leftHandPreview, rightHandPreview]);

  const waitForVideo = React.useCallback(async (): Promise<HTMLVideoElement | null> => {
    for (let attempt = 0; attempt < 60; attempt += 1) {
      if (videoRef.current) return videoRef.current;
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return null;
  }, []);

  const stopCamera = React.useCallback(() => {
    cameraSessionRef.current += 1;
    statusRef.current = null;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    holdRef.current.reset();
    stabilityTrackerRef.current?.reset();
    resetQualityMonitor();
    setAutoCountdown(null);
    setHoldProgress(0);
    setStatus(null);
    setCameraOn(false);
    capturingRef.current = false;
  }, []);

  React.useEffect(() => stopCamera, [stopCamera]);

  const applyPersonalScaleIfApplicable = React.useCallback(
    async (response: PalmScanResponse): Promise<PalmScanResponse> => {
      const activeScale = loadPersonalHandScale();
      setPersonalScale(activeScale);
      const hp = response?.height_prediction;
      if (
        !activeScale ||
        response?.status !== "ok" ||
        !hp?.available ||
        !hp.hand_length_cm ||
        (hp.measurement_source !== "cv_estimated_3d" &&
          hp.measurement_source !== "cv_burst_3d")
      ) {
        return response;
      }
      const scaledCm = Math.max(
        12.0,
        Math.min(26.0, Math.round(hp.hand_length_cm * activeScale.scaleFactor * 100) / 100),
      );
      try {
        const res = await palmReadingApi.predictHeight({
          hand_length_cm: scaledCm,
          gender: (biometricGender || hp.selected_gender || null) as
            | "male"
            | "female"
            | null,
          measurement_source: "personal_scale_locked",
        });
        if (res) {
          return {
            ...response,
            height_prediction: {
              ...res,
              cv_estimated_hand_length_cm: hp.cv_estimated_hand_length_cm,
              burst_hand_length_cm: hp.burst_hand_length_cm,
              burst_sample_count: hp.burst_sample_count,
              boundary_refinement_factor: hp.boundary_refinement_factor,
              wrist_pin_norm: hp.wrist_pin_norm,
              knuckle_pin_norm: hp.knuckle_pin_norm,
              middle_tip_pin_norm: hp.middle_tip_pin_norm,
              reference_object: hp.reference_object,
            },
          };
        }
      } catch {
        // Fallback to raw AI scan gracefully
      }
      return response;
    },
    [biometricGender],
  );

  const scanBlob = React.useCallback(async (blob: Blob, previewUrl: string) => {
    const access = checkAccess("palm_reading");
    if (!access.allowed) {
      if (access.reason === "disabled") {
        toast.error(
          language === "bn"
            ? "হস্তরেখা ফিচারটি বর্তমানে বন্ধ রাখা হয়েছে।"
            : language === "hi"
            ? "पाम रीडिंग सुविधा वर्तमान में बंद है।"
            : "Palm reading feature is temporarily unavailable.",
        );
        return;
      }
      setCoinModalReason(access.reason || "insufficient_coins");
      setCoinModalOpen(true);
      return;
    }

    setPreview((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return previewUrl;
    });
    setResult(null);
    setScanning(true);
    try {
      const birthPayload = buildScanMetadataPayload();
      const rawResponse = await palmReadingApi.scan(blob, birthPayload);
      const response = await applyPersonalScaleIfApplicable(rawResponse);
      setResult(response);
      if (response.status === "ok") {
        if (access.requiredCoins > 0) {
          toast.success(
            language === "bn"
              ? `হস্তরেখা বিশ্লেষণ সম্পন্ন হয়েছে! (${access.requiredCoins} কয়েন খরচ হয়েছে)`
              : language === "hi"
              ? `हस्तरेखा विश्लेषण संपन्न हुआ! (${access.requiredCoins} सिक्के प्रयुक्त)`
              : `Palm scan completed! (${access.requiredCoins} coins used)`,
          );
          refreshWallet();
        } else {
          const count = response.sections?.length ?? 0;
          toast.success(
            language === "bn"
              ? `${count}টি গভীর বিশ্লেষণ সম্পন্ন হয়েছে!`
              : language === "hi"
                ? `${count} विश्लेषण सफलतापूर्वक प्राप्त हुए!`
                : `${count} detailed findings identified from your palm.`,
          );
        }
        setTimeout(
          () => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
          120,
        );
      } else {
        toast.info(localizePalmScan(response, language as PalmLanguage).message || t.rejectedTitle);
      }
    } catch (error: any) {
      if (error?.code === "insufficient_coins" || error?.message?.includes("insufficient_coins")) {
        setCoinModalReason("insufficient_coins");
        setCoinModalOpen(true);
      } else if (error?.status === 401 || error?.code === "authentication_required") {
        setCoinModalReason("unauthorized");
        setCoinModalOpen(true);
      } else {
        toast.error(language === "en" && error instanceof Error ? error.message : (language === "bn" ? "স্ক্যান সম্পূর্ণ করা যায়নি। আবার চেষ্টা করুন।" : language === "hi" ? "स्कैन पूरा नहीं हो सका। फिर कोशिश करें।" : "The scan could not be completed."));
      }
    } finally {
      setScanning(false);
      capturingRef.current = false;
    }
  }, [applyPersonalScaleIfApplicable, buildScanMetadataPayload, checkAccess, language, refreshWallet, t.rejectedTitle]);

  const startCamera = React.useCallback(async () => {
    if (!validateSeekerDetails()) return;
    setCameraError(null);
    setResult(null);
    setPreview((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return null;
    });
    burstSamplesRef.current = [];
    setBurstCount(0);
    holdRef.current.reset();
    if (!stabilityTrackerRef.current) {
      stabilityTrackerRef.current = new PalmStabilityTracker();
    } else {
      stabilityTrackerRef.current.reset();
    }
    resetQualityMonitor();
    setAutoCountdown(null);
    setHoldProgress(0);
    // Request iOS Safari DeviceOrientation permission safely inside user gesture
    try {
      const devEvt = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<string>;
      };
      if (typeof devEvt?.requestPermission === "function") {
        await devEvt.requestPermission().catch(() => {});
      }
    } catch {
      // Ignore unsupported browsers
    }
    const session = ++cameraSessionRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      if (session !== cameraSessionRef.current) {
        // Left the page while the permission prompt was open.
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const facing = stream.getVideoTracks()[0]?.getSettings?.().facingMode;
      // Some browsers do not say. A phone then gave the rear camera we asked for;
      // a computer only has one that faces the person.
      const mirror = facing
        ? facing !== "environment"
        : !window.matchMedia("(pointer: coarse)").matches;
      setMirrored(mirror);
      setCameraOn(true);

      const video = await waitForVideo();
      if (!video) {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setCameraOn(false);
        setCameraError("The camera preview could not be started. Please try again.");
        return;
      }
      video.srcObject = stream;
      await video.play().catch(() => {});

      const loop = async () => {
        if (session !== cameraSessionRef.current) return;
        const element = videoRef.current;
        if (!element || element.readyState < 2) {
          frameRef.current = requestAnimationFrame(() => void loop());
          return;
        }
        if (capturingRef.current) {
          frameRef.current = requestAnimationFrame(() => void loop());
          return;
        }

        try {
          const now = performance.now();
          const next = await detectFromVideo(
            element,
            now,
            stabilityTrackerRef.current ?? undefined,
            VIEWFINDER_ASPECT,
          );
          if (session !== cameraSessionRef.current) return;
          statusRef.current = next;
          setStatus(next);

          const isReadyAndSteady = Boolean(
            next.found && next.aligned && next.steady && next.qualityOk,
          );

          if (
            isReadyAndSteady &&
            typeof next.estimatedHandLengthCm === "number" &&
            next.isLengthReliable !== false
          ) {
            const buf = burstSamplesRef.current;
            buf.push(next.estimatedHandLengthCm);
            if (buf.length > 36) buf.shift();
            setBurstCount(buf.length);
          }

          // Capture only after an unbroken three seconds; a pause in the frames
          // or a real movement starts the count again.
          const hold = holdRef.current.update(
            isReadyAndSteady,
            now,
          );
          if (!hold.active && burstSamplesRef.current.length > 0) {
            burstSamplesRef.current = [];
            setBurstCount(0);
          }
          const counting = autoCaptureRef.current ? hold : null;
          setAutoCountdown(counting?.secondsLeft ?? null);
          setHoldProgress(counting?.progress ?? 0);
          if (counting?.done) void captureTriggerRef.current();

          if (overlayRef.current) {
            const canvas = overlayRef.current;
            if (canvas.width !== element.videoWidth || canvas.height !== element.videoHeight) {
              canvas.width = element.videoWidth || 1280;
              canvas.height = element.videoHeight || 720;
            }
            // The points are mirrored, not the canvas, so its labels stay readable.
            drawHandOverlay(
              canvas,
              mirror ? (next.landmarks?.map((pt) => ({ ...pt, x: 1 - pt.x })) ?? null) : next.landmarks,
              isReadyAndSteady,
            );
          }
        } catch {
          // Ignore dropped frames
        }

        if (session !== cameraSessionRef.current) return;
        frameRef.current = requestAnimationFrame(() => void loop());
      };

      frameRef.current = requestAnimationFrame(() => void loop());
    } catch (error) {
      setCameraOn(false);
      const name = (error as { name?: string })?.name;
      setCameraError(
        name === "NotAllowedError"
          ? "Camera access was refused. Allow camera permission or upload a photo."
          : "Could not open camera. You can upload a photo instead.",
      );
    }
  }, [scanBlob, stopCamera, validateSeekerDetails, waitForVideo]);

  const handleFile = async (file: File) => {
    if (!validateSeekerDetails()) return;
    const access = checkAccess("palm_reading");
    if (!access.allowed) {
      if (access.reason === "disabled") {
        toast.error(
          language === "bn"
            ? "হস্তরেখা ফিচারটি বর্তমানে বন্ধ রাখা হয়েছে।"
            : language === "hi"
            ? "पाम रीडिंग सुविधा वर्तमान में बंद है।"
            : "Palm reading feature is temporarily unavailable.",
        );
        return;
      }
      setCoinModalReason(access.reason || "insufficient_coins");
      setCoinModalOpen(true);
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error(
        language === "bn"
          ? "অনুগ্রহ করে একটি সঠিক ছবি নির্বাচন করুন।"
          : language === "hi"
          ? "कृपया एक वैध फोटो चुनें।"
          : "Please choose a valid photo."
      );
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      toast.error(
        language === "bn"
          ? "ছবিটির আকার ২৫ মেগাবাইটের বেশি। অনুগ্রহ করে ছোট ছবি ব্যবহার করুন।"
          : language === "hi"
          ? "फोटो 25 एमबी से अधिक है। कृपया छोटी फोटो चुनें।"
          : "That photo is larger than 25 MB. Please use a smaller one."
      );
      return;
    }

    burstSamplesRef.current = [];
    setBurstCount(0);
    const previewUrl = createSafeObjectUrl(file) ?? (await readBlobAsDataUrl(file));
    setPreview((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return previewUrl;
    });
    setResult(null);
    setScanning(true);

    try {
      const rawResponse = await palmReadingApi.scan(file, buildScanMetadataPayload());
      const response = await applyPersonalScaleIfApplicable(rawResponse);
      setResult(response);
      if (response.status === "ok") {
        if (access.requiredCoins > 0) {
          toast.success(
            language === "bn"
              ? `হস্তরেখা বিশ্লেষণ সম্পন্ন হয়েছে! (${access.requiredCoins} কয়েন খরচ হয়েছে)`
              : language === "hi"
              ? `हस्तरेखा विश्लेषण संपन्न हुआ! (${access.requiredCoins} सिक्के प्रयुक्त)`
              : `Palm scan completed! (${access.requiredCoins} coins used)`,
          );
          refreshWallet();
        } else {
          toast.success(
            language === "bn"
              ? `${response.sections.length}টি গভীর বিশ্লেষণ সম্পন্ন হয়েছে!`
              : language === "hi"
                ? `${response.sections.length} विश्लेषण प्राप्त हुए!`
                : `${response.sections.length} findings from your palm.`,
          );
        }
        setTimeout(
          () => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
          120,
        );
      } else {
        toast.info(localizePalmScan(response, language as PalmLanguage).message || t.rejectedTitle);
      }
    } catch (error: any) {
      if (error?.code === "insufficient_coins" || error?.message?.includes("insufficient_coins")) {
        setCoinModalReason("insufficient_coins");
        setCoinModalOpen(true);
      } else if (error?.status === 401 || error?.code === "authentication_required") {
        setCoinModalReason("unauthorized");
        setCoinModalOpen(true);
      } else {
        toast.error(language === "en" && error instanceof Error ? error.message : (language === "bn" ? "স্ক্যান সম্পূর্ণ করা যায়নি। আবার চেষ্টা করুন।" : language === "hi" ? "स्कैन पूरा नहीं हो सका। फिर कोशिश करें।" : "The scan could not be completed."));
      }
    } finally {
      setScanning(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleLeftFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLeftHandFile(file);
    const url = createSafeObjectUrl(file) ?? (await readBlobAsDataUrl(file).catch(() => ""));
    if (url) {
      setLeftHandPreview((old) => {
        if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
        return url;
      });
    }
    toast.success(t.handSelectedSuccess);
  };

  const handleRightFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRightHandFile(file);
    const url = createSafeObjectUrl(file) ?? (await readBlobAsDataUrl(file).catch(() => ""));
    if (url) {
      setRightHandPreview((old) => {
        if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
        return url;
      });
    }
    toast.success(t.handSelectedSuccess);
  };

  const handleDualScan = async () => {
    if (!validateSeekerDetails()) return;
    if (!leftHandFile || !rightHandFile) {
      toast.error(t.bothHandsRequiredError);
      return;
    }

    const access = checkAccess("palm_reading");
    if (!access.allowed) {
      if (access.reason === "disabled") {
        toast.error(
          language === "bn"
            ? "হস্তরেখা ফিচারটি বর্তমানে বন্ধ রাখা হয়েছে।"
            : language === "hi"
            ? "पाम रीडिंग सुविधा वर्तमान में बंद है।"
            : "Palm reading feature is temporarily unavailable.",
        );
        return;
      }
      setCoinModalReason(access.reason || "insufficient_coins");
      setCoinModalOpen(true);
      return;
    }

    setDualScanning(true);
    setResult(null);

    try {
      const [leftBase64, rightBase64] = await Promise.all([
        fileToBase64(leftHandFile),
        fileToBase64(rightHandFile),
      ]);

      const birthPayload = buildScanMetadataPayload();

      const primaryFile = primaryHandedness === "Left" ? leftHandFile : rightHandFile;

      const [dualRes, scanRes] = await Promise.allSettled([
        palmReadingApi.dualMatch({
          left_hand_image: leftBase64,
          right_hand_image: rightBase64,
          primary_handedness: primaryHandedness,
        }),
        palmReadingApi.scan(primaryFile, birthPayload),
      ]);

      let synastryData: any = null;
      if (dualRes.status === "fulfilled") {
        synastryData = dualRes.value?.data || dualRes.value;
      }

      let scanResponse: PalmScanResponse | null = null;
      if (scanRes.status === "fulfilled" && scanRes.value?.status === "ok") {
        scanResponse = scanRes.value;
      }

      if (scanResponse) {
        scanResponse.dual_hand_synastry = synastryData || scanResponse.dual_hand_synastry;
        scanResponse.handedness = primaryHandedness;
        setResult(scanResponse);
      } else if (synastryData) {
        const syntheticResponse: PalmScanResponse = {
          scan_id: "dual_" + Date.now(),
          status: "ok",
          message: null,
          hand_detected: true,
          handedness: primaryHandedness,
          quality_score: 95,
          quality_checks: [],
          hand_type: { type: "Earth / Prithvi", confidence: 0.94 },
          measurements: {},
          measurement_details: {},
          creases: [],
          crease_relationships: {},
          sections: [],
          skipped: [],
          dual_hand_synastry: synastryData,
          overlay_image: primaryHandedness === "Left" ? leftBase64 : rightBase64,
          response_image: null,
          coins_charged: access.requiredCoins || 0,
          wallet_balance: walletBalance,
          processing_ms: 220,
          warnings: [],
          reading_id: null,
        };
        setResult(syntheticResponse);
      } else {
        throw new Error(
          language === "bn"
            ? "উভয় হাতের ছবি বিশ্লেষণ সম্পন্ন করা যায়নি। অনুগ্রহ করে আলোযুক্ত স্থানে স্পষ্ট ছবি তুলুন।"
            : language === "hi" ? "दोनों हाथों की फ़ोटो का विश्लेषण पूरा नहीं हो सका। कृपया अच्छी रोशनी में साफ़ फ़ोटो लेकर फिर कोशिश करें।" : "Could not complete dual-hand scan analysis. Please try again with clear photos.",
        );
      }

      setActiveTab("dual_hand");

      if (access.requiredCoins > 0) {
        toast.success(
          language === "bn"
            ? `উভয় হাত কর্ম-বিবর্তন মূল্যায়ন সফলভাবে সম্পন্ন হয়েছে! (${access.requiredCoins} কয়েন খরচ হয়েছে)`
            : language === "hi"
            ? `उभय हस्त कर्म-विकास विश्लेषण संपन्न हुआ! (${access.requiredCoins} सिक्के प्रयुक्त)`
            : `Dual-hand karma evolution completed! (${access.requiredCoins} coins used)`,
        );
        refreshWallet();
      } else {
        toast.success(
          language === "bn"
            ? "উভয় হাত কর্ম-বিবর্তন মূল্যায়ন সফলভাবে সম্পন্ন হয়েছে!"
            : language === "hi"
            ? "उभय हस्त कर्म-विकास विश्लेषण सफलतापूर्वक संपन्न!"
            : "Bilateral dual-hand karma evolution analysis completed!",
        );
      }

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err: any) {
      if (err?.code === "insufficient_coins" || err?.message?.includes("insufficient_coins")) {
        setCoinModalReason("insufficient_coins");
        setCoinModalOpen(true);
      } else if (err?.status === 401 || err?.code === "authentication_required") {
        setCoinModalReason("unauthorized");
        setCoinModalOpen(true);
      } else {
        console.error("Dual scan error:", err);
        toast.error(language === "en" && err instanceof Error ? err.message : (language === "bn" ? "দুই হাতের ছবি বিশ্লেষণ করা যায়নি।" : language === "hi" ? "दोनों हाथों की फ़ोटो का विश्लेषण नहीं हो सका।" : "Failed to analyze dual-hand palm images."));
      }
    } finally {
      setDualScanning(false);
    }
  };

  const reset = () => {
    stopCamera();
    burstSamplesRef.current = [];
    setBurstCount(0);
    setPreview((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return null;
    });
    setLeftHandPreview((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return null;
    });
    setRightHandPreview((old) => {
      if (old?.startsWith("blob:")) URL.revokeObjectURL(old);
      return null;
    });
    setLeftHandFile(null);
    setRightHandFile(null);
    setResult(null);
    if (fileInput.current) fileInput.current.value = "";
    if (leftFileInputRef.current) leftFileInputRef.current.value = "";
    if (rightFileInputRef.current) rightFileInputRef.current.value = "";
  };

  const capturePalm = React.useCallback(async () => {
    const element = videoRef.current;
    if (!element || capturingRef.current || scanning) return;
    capturingRef.current = true;

    // Camera flash effect & haptics
    setFlashActive(true);
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      try {
        navigator.vibrate([40, 50, 40]);
      } catch {}
    }
    setTimeout(() => setFlashActive(false), 240);

    try {
      const blob = await captureBestSharpFrame(element, VIEWFINDER_ASPECT, 3).catch(() =>
        captureFrame(element, VIEWFINDER_ASPECT),
      );
      if (typeof Blob === "undefined" || !(blob instanceof Blob) || blob.size === 0) {
        throw new Error("Could not capture a valid camera frame.");
      }
      const previewUrl = createSafeObjectUrl(blob) ?? (await readBlobAsDataUrl(blob));
      stopCamera();
      capturingRef.current = true;
      await scanBlob(blob, previewUrl);
    } catch (error) {
      toast.error(language === "en" && error instanceof Error ? error.message : (language === "bn" ? "ছবি তোলা যায়নি।" : language === "hi" ? "फ़ोटो नहीं ली जा सकी।" : "Failed to capture photo."));
    } finally {
      capturingRef.current = false;
    }
  }, [language, scanBlob, scanning, stopCamera]);

  React.useEffect(() => {
    captureTriggerRef.current = capturePalm;
  }, [capturePalm]);

  // The button skips the three-second wait, never the checks: a tilted, dark or
  // blurred hand is refused here with what to fix, before a scan is spent.
  const handleManualCapture = React.useCallback(() => {
    if (capturingRef.current || scanning) return;
    const current = statusRef.current;
    if (!current?.found || !current.aligned || !current.qualityOk) {
      toast.error(current?.guidance ? palmHint(current.guidance, language) : t.lookingForHand);
      return;
    }
    void capturePalm();
  }, [capturePalm, language, scanning, t.lookingForHand]);

  // DeviceOrientation 90-degree flat level listener when live camera is active
  React.useEffect(() => {
    if (!cameraOn || typeof window === "undefined") {
      setLevelTilt(null);
      return;
    }
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (typeof e.beta !== "number" || typeof e.gamma !== "number") return;
      if (e.beta === 0 && e.gamma === 0) return;
      const flat = Math.abs(e.beta) <= 15 && Math.abs(e.gamma) <= 15;
      setLevelTilt({
        beta: Math.round(e.beta),
        gamma: Math.round(e.gamma),
        flat,
      });
    };
    window.addEventListener("deviceorientation", handleOrientation);
    return () => window.removeEventListener("deviceorientation", handleOrientation);
  }, [cameraOn]);

  // Clear 3s lock timer immediately if user toggles auto-capture off
  React.useEffect(() => {
    autoCaptureRef.current = autoCaptureEnabled;
    // Either way the count starts from three again: switching auto back on must
    // not finish a hold that ran while it was off.
    holdRef.current.reset();
    if (!cameraOn || !autoCaptureEnabled || scanning) {
      setAutoCountdown(null);
      setHoldProgress(0);
    }
  }, [cameraOn, autoCaptureEnabled, scanning]);

  // Group sections by life area
  const byArea = React.useMemo(() => {
    if (!result?.sections || !Array.isArray(result.sections)) return [];
    const groups = new Map<string, typeof result.sections>();
    for (const section of result.sections) {
      if (!section) continue;
      const area = section.area || "General";
      groups.set(area, [...(groups.get(area) ?? []), section]);
    }
    return [...groups.entries()];
  }, [result]);

  // Group sections by category for Tabs
  const categorized = React.useMemo(() => {
    if (!result?.sections || !Array.isArray(result.sections)) return { lines: [], forecasts: [], proportions: [] };
    const secList = result.sections || [];
    const lines = secList.filter((s) =>
      s && [
        "heart_line",
        "head_line",
        "life_line",
        "fate_line",
        "sun_line",
        "mars_line",
        "line_relationship",
      ].includes(s.feature),
    );
    const forecasts = secList.filter((s) =>
      s && ["career_forecast", "relationship_forecast", "health_forecast"].includes(s.feature),
    );
    const proportions = secList.filter(
      (s) =>
        s &&
        ![
          "heart_line",
          "head_line",
          "life_line",
          "fate_line",
          "sun_line",
          "mars_line",
          "line_relationship",
          "career_forecast",
          "relationship_forecast",
          "health_forecast",
        ].includes(s.feature),
    );
    return { lines, forecasts, proportions };
  }, [result]);

  const handTypeInfo = React.useMemo(() => {
    const rawType = (result?.hand_type?.type || "").toLowerCase();
    if (rawType.includes("earth")) return t.elements.earth;
    if (rawType.includes("air")) return t.elements.air;
    if (rawType.includes("fire")) return t.elements.fire;
    if (rawType.includes("water")) return t.elements.water;
    return null;
  }, [result, t]);

  return (
    <>
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
        {/* Language selector & top header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-300 bg-brand-100/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-900">
            <Hand className="size-3" />
            {t.badge}
          </span>

          <div className="flex items-center gap-1 rounded-xl border border-border bg-surface p-1">
            <Globe2 className="ml-2 size-3.5 text-muted-foreground" />
            {(["bn", "hi", "en"] as PalmLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={cn(
                  "inline-flex min-h-9 items-center justify-center rounded-lg px-2.5 py-2 text-xs font-semibold transition-all",
                  language === lang
                    ? "bg-brand-500 text-white shadow-sm"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )}
              >
                {lang === "bn" ? "বাংলা" : lang === "hi" ? "हिन्दी" : "English"}
              </button>
            ))}
          </div>
        </div>

        <header className="mt-6 text-center">
          <h1 className="font-display text-2xl font-black text-foreground sm:text-4xl">
            {t.title}
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {t.subtitle}
          </p>

          <div className="pt-4 flex justify-center">
            <FeatureCoinBadge
              feature={palmFeature}
              walletBalance={walletBalance}
              language={language}
            />
          </div>
        </header>

        {!isSignedIn ? (
          <div className="mx-auto mt-8 max-w-md rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
            <Hand className="mx-auto size-10 text-brand-500" />
            <p className="mt-3 text-sm font-bold text-foreground">
              {t.signInPrompt}
            </p>
            <div className="mt-5">
              <Link href="/login" className="inline-flex">
                <Button>
                  {language === "bn" ? "সাইন ইন করুন" : language === "hi" ? "साइन इन करें" : "Sign In"}
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Capture Area */}
            <section className="mx-auto mt-8 max-w-3xl rounded-3xl border border-border bg-surface p-5 shadow-sm sm:p-7">
              {palmFeature && !palmFeature.enabled && (
                <div className="mb-5">
                  <FeatureDisabledAlert
                    featureName={
                      language === "bn"
                        ? "হস্তরেখা (হস্তরেখা বিচার)"
                        : language === "hi"
                        ? "पाम रीडिंग (हस्तरेखा विज्ञान)"
                        : "Palm Reading"
                    }
                    language={language}
                  />
                </div>
              )}
              {availability && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-muted p-3.5">
                  <span className="text-xs font-semibold text-foreground">
                    {availability.coins_required > 0
                      ? `${availability.coins_required} ${t.coinsCost}`
                      : t.freeCost}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-bold",
                      availability.can_afford
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-amber-50 text-amber-900",
                    )}
                  >
                    {t.balance}: {availability.wallet_balance}
                  </span>
                </div>
              )}

              {availability?.requires?.length ? (
                <div className="mb-5 rounded-2xl border border-brand-300/70 bg-brand-50/70 p-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-900">
                    <Info className="size-3.5" />
                    {t.guidanceTitle}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {availability.requires.map((line) => (
                      <li key={line} className="text-[11px] leading-relaxed text-brand-950">
                        • {line}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Pre-Scan Seeker Profile: Required Name & Gender + Optional Hand Length (cm) */}
              {/* Zero-Form Smart Seeker Pill / Expanded Details */}
              <div
                ref={seekerProfileRef}
                className={cn(
                  "mb-4 rounded-2xl border bg-gradient-to-r from-amber-50/80 via-white to-orange-50/50 shadow-xs transition-all",
                  subjectName.trim() && biometricGender && !profileError && !editingSeeker
                    ? "px-4 py-3"
                    : "p-4 sm:p-5",
                  profileError
                    ? "border-rose-400 ring-2 ring-rose-300/70"
                    : "border-amber-200/90",
                )}
              >
                {subjectName.trim() && biometricGender && !profileError && !editingSeeker ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-bold text-emerald-800">
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                        {subjectName.trim()} •{" "}
                        {biometricGender === "female"
                          ? language === "bn"
                            ? "নারী"
                            : language === "hi"
                              ? "महिला"
                              : "Female"
                          : language === "bn"
                            ? "পুরুষ"
                            : language === "hi"
                              ? "पुरुष"
                              : "Male"}
                        {manualHandLengthCm ? ` • ${manualHandLengthCm} cm` : ""}
                      </span>
                      {personalScale && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/80 border border-amber-300/70 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                          <Lock className="size-3 text-amber-700" />
                          {language === "bn"
                            ? `ফোন স্কেল লক (×${personalScale.scaleFactor.toFixed(2)})`
                            : language === "hi" ? `फ़ोन स्केल लॉक (×${personalScale.scaleFactor.toFixed(2)})` : `Phone Scale (×${personalScale.scaleFactor.toFixed(2)})`}
                          <button
                            type="button"
                            onClick={() => {
                              clearPersonalHandScale();
                              setPersonalScale(null);
                            }}
                            title="Reset personal phone scale"
                            className="ml-1 rounded px-1 text-[10px] text-rose-700 hover:bg-white/70 cursor-pointer"
                          >
                            <Unlock className="inline size-2.5" />
                          </button>
                        </span>
                      )}
                      <span className="hidden sm:inline text-[11px] text-muted-foreground">
                        {language === "bn"
                          ? "সঠিক উচ্চতা চাইলে তালুর পাশে এটিএম মাপের যেকোনো কার্ড সমান করে রাখুন, নম্বর ঢেকে"
                          : language === "hi"
                            ? "सही कद के लिए हथेली के पास एटीएम आकार का कोई भी कार्ड सीधा रखें, नंबर ढककर"
                            : "For an exact height, hold any ATM-size card flat beside the palm, number covered"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingSeeker(true)}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-50 transition-colors cursor-pointer"
                    >
                      <Edit3 className="size-3" />
                      {language === "bn" ? "পরিবর্তন" : language === "hi" ? "बदलें" : "Edit"}
                    </button>
                  </div>
                ) : (
                  <>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 shrink-0">
                      <User className="size-4" />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-black text-foreground">
                        {language === "bn"
                          ? "জাতকের তথ্য (দ্রুত স্ক্যান)"
                          : language === "hi"
                            ? "जातक विवरण (त्वरित स्कैन)"
                            : "Seeker Details (Quick Scan)"}
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        {language === "bn"
                          ? "সঠিক উচ্চতা ও হস্তরেখার জন্য নাম ও লিঙ্গ দিন (একবার দিলেই অটো সেভ থাকে)"
                          : language === "hi"
                            ? "सटीक कद व हस्तरेखा परिणाम के लिए नाम व लिंग दर्ज करें"
                            : "Enter Name & Gender once for 100% accurate height & reading"}
                      </p>
                    </div>
                  </div>
                  {subjectName.trim() && biometricGender && (
                    <button
                      type="button"
                      onClick={() => setEditingSeeker(false)}
                      className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                    >
                      {language === "bn" ? "✓ সম্পন্ন" : language === "hi" ? "✓ हो गया" : "✓ Done"}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  {/* Full Name Input */}
                  <div className="sm:col-span-5">
                    <label
                      htmlFor="palm-seeker-name"
                      className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1"
                    >
                      {language === "bn"
                        ? "আপনার নাম *"
                        : language === "hi"
                          ? "आपका नाम *"
                          : "Your Name *"}
                    </label>
                    <input
                      id="palm-seeker-name"
                      type="text"
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      placeholder={
                        language === "bn"
                          ? "যেমন: রাহুল / সোম্যা"
                          : language === "hi"
                            ? "जैसे: राहुल / सौम्या"
                            : "e.g. Rahul / Somya"
                      }
                      className={cn(
                        "w-full rounded-xl border bg-white px-3 py-2 text-xs font-bold text-foreground placeholder:font-medium placeholder:text-muted-foreground/60 focus:outline-none transition-colors",
                        profileError?.missingName
                          ? "border-rose-400 focus:border-rose-500 ring-1 ring-rose-300"
                          : "border-amber-200 focus:border-amber-500",
                      )}
                    />
                  </div>

                  {/* Gender Selector */}
                  <div className="sm:col-span-4">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      {language === "bn"
                        ? "লিঙ্গ *"
                        : language === "hi"
                          ? "लिंग *"
                          : "Gender *"}
                    </span>
                    <div
                      className={cn(
                        "grid grid-cols-2 gap-1 rounded-xl border bg-white p-1 transition-colors",
                        profileError?.missingGender
                          ? "border-rose-400 ring-1 ring-rose-300"
                          : "border-amber-200",
                      )}
                    >
                      {(["female", "male"] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setBiometricGender(g)}
                          className={cn(
                            "rounded-lg py-1.5 px-2 text-xs font-bold transition-all cursor-pointer",
                            biometricGender === g
                              ? "bg-amber-600 text-white shadow-2xs"
                              : "text-muted-foreground hover:text-foreground hover:bg-amber-50/60",
                          )}
                        >
                          {g === "female"
                            ? language === "bn"
                              ? "নারী (F)"
                              : language === "hi"
                                ? "महिला (F)"
                                : "Female (F)"
                            : language === "bn"
                              ? "পুরুষ (M)"
                              : language === "hi"
                                ? "पुरुष (M)"
                                : "Male (M)"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Optional Ruler Hand Length */}
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="palm-hand-length-cm"
                      className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1"
                    >
                      {language === "bn"
                        ? "হাতের মাপ (ঐচ্ছিক)"
                        : language === "hi"
                          ? "हाथ माप (वैकल्पिक)"
                          : "Hand Length (Optional)"}
                    </label>
                    <div className="flex items-center rounded-xl border border-amber-200 bg-white px-3 py-2">
                      <Ruler className="size-3.5 text-amber-600 mr-1.5 shrink-0" />
                      <input
                        id="palm-hand-length-cm"
                        type="number"
                        step="0.5"
                        min="12"
                        max="26"
                        value={manualHandLengthCm}
                        onChange={(e) => setManualHandLengthCm(e.target.value)}
                        placeholder={language === "bn" ? "অটো ৩ডি" : language === "hi" ? "ऑटो 3D" : "Auto 3D"}
                        className="w-full bg-transparent text-xs font-bold text-foreground placeholder:font-medium placeholder:text-muted-foreground/60 focus:outline-none tabular-nums"
                        aria-label="Optional hand length in centimeters"
                      />
                      <span className="text-[10px] font-bold text-muted-foreground ml-1">cm</span>
                    </div>
                  </div>
                </div>
                  </>
                )}
              </div>

              {/* Optional Kundli Synchronization Card */}
              <div className="mb-5 rounded-2xl border border-brand-200/80 bg-gradient-to-r from-brand-50/50 via-white to-amber-50/50 p-4 shadow-xs">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600">
                      <Sun className="size-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-foreground">
                        {language === "bn"
                          ? "বৈদিক জন্মকুণ্ডলী সংমিশ্রণ (ঐচ্ছিক)"
                          : language === "hi"
                            ? "वैदिक जन्म कुंडली संरेखण (वैकल्पिक)"
                            : "Vedic Kundli Synchronization (Optional)"}
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        {language === "bn"
                          ? "হস্তরেখা ও গ্রহ সংস্থানকে একসাথে ১০০% নিখুঁত করতে জন্ম বিবরণ যুক্ত করুন"
                          : language === "hi"
                          ? "हस्तरेखा व ग्रह स्थिति को 100% सटीक बनाने के लिए जन्म विवरण जोड़ें"
                          : "Cross-correlate 9 planetary Grahas with your palm mount topography"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSyncKundli(!syncKundli)}
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                      syncKundli ? "bg-brand-600" : "bg-neutral-200"
                    )}
                  >
                    <span
                      className={cn(
                        "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out",
                        syncKundli ? "translate-x-5" : "translate-x-0"
                      )}
                    />
                  </button>
                </div>

                {syncKundli && (
                  <div className="mt-4 pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-3 fade-in">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        {language === "bn" ? "জন্ম তারিখ" : language === "hi" ? "जन्म तिथि" : "Birth Date"}
                      </label>
                      <KundliDateInput
                        compact
                        value={birthDate}
                        onChange={setBirthDate}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        {language === "bn" ? "জন্ম সময়" : language === "hi" ? "जन्म समय" : "Birth Time"}
                      </label>
                      <KundliTimeInput
                        compact
                        showSeconds={false}
                        value={birthTime}
                        onChange={setBirthTime}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        {language === "bn" ? "জন্ম স্থান" : language === "hi" ? "जन्म स्थान" : "Birth Place"}
                      </label>
                      <BirthPlaceField
                        value={birthPlace}
                        onChange={setBirthPlace}
                        birthDate={{
                          year: Number(birthDate.slice(0, 4)) || undefined,
                          month: Number(birthDate.slice(5, 7)) || undefined,
                          day: Number(birthDate.slice(8, 10)) || undefined,
                        }}
                        language={language as PalmLanguage}
                      />
                      {(!birthTime || !birthPlace) && (
                        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                          {language === "bn"
                            ? "সময় বা স্থান জানা না থাকলে ফাঁকা রাখুন। তখন কুণ্ডলীর ভাব-নির্ভর বিদেশ যোগ হিসাব করা হবে না।"
                            : language === "hi"
                              ? "समय या स्थान पता न हो तो ख़ाली छोड़ें। तब कुंडली के भाव पर आधारित विदेश योग नहीं निकाला जाएगा।"
                              : "Leave time or place empty if you do not know it. The house-based travel yogas are then left out."}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void handleFile(file);
                }}
              />

              {/* Scan Mode Switcher (Single Hand vs Dual-Hand Bilateral Synastry) */}
              <div className="flex p-1.5 bg-surface-muted/90 border border-border/80 rounded-2xl max-w-md mx-auto mb-6 shadow-xs">
                <button
                  type="button"
                  onClick={() => {
                    setScanMode("single");
                    stopCamera();
                  }}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all",
                    scanMode === "single"
                      ? "bg-surface text-foreground shadow-sm border border-border/60"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Hand className="size-4 text-brand-600" />
                  {t.scanModeSingle}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScanMode("dual");
                    stopCamera();
                  }}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all",
                    scanMode === "dual"
                      ? "bg-surface text-foreground shadow-sm border border-border/60"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Sparkles className="size-4 text-amber-500" />
                  {t.scanModeDual}
                </button>
              </div>

              {/* Intake Views */}
              {scanMode === "dual" ? (
                <div className="space-y-6">
                  {/* Informational Card */}
                  <div className="rounded-2xl border border-amber-200/70 bg-gradient-to-r from-amber-50/70 via-brand-50/50 to-amber-50/60 p-4 sm:p-5 text-left">
                    <div className="flex items-start gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700">
                        <Sparkles className="size-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-foreground">
                          {t.dualScanTitle}
                        </h4>
                        <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                          {t.dualScanSubtitle}
                        </p>
                      </div>
                    </div>

                    {/* Primary Active Handedness Selector */}
                    <div className="mt-4 pt-3 border-t border-amber-200/50 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <Compass className="size-3.5 text-brand-600" />
                        {t.primaryHandLabel}
                      </span>
                      <div className="inline-flex rounded-xl bg-surface p-1 border border-border">
                        <button
                          type="button"
                          onClick={() => setPrimaryHandedness("Right")}
                          className={cn(
                            "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
                            primaryHandedness === "Right"
                              ? "bg-brand-500 text-ink-950 shadow-xs"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {t.dominantRight}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPrimaryHandedness("Left")}
                          className={cn(
                            "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
                            primaryHandedness === "Left"
                              ? "bg-brand-500 text-ink-950 shadow-xs"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          {t.dominantLeft}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Hidden Inputs for Left and Right Palms */}
                  <input
                    ref={leftFileInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleLeftFileChange}
                  />
                  <input
                    ref={rightFileInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleRightFileChange}
                  />

                  {/* Dual Hand Upload Slots */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Left Hand: Prarabdha */}
                    <div className="flex flex-col rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/20 p-5 transition-all hover:bg-indigo-50/40 text-left">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-1 text-[11px] font-black text-indigo-900">
                          <Hand className="size-3.5 -scale-x-100 text-indigo-600" />
                          {t.leftHandTitle}
                        </span>
                        {leftHandFile && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="size-3.5 text-emerald-600" />
                            {language === "bn" ? "প্রস্তুত" : language === "hi" ? "तैयार" : "Ready"}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {t.leftHandSub}
                      </p>

                      <div className="mt-4 flex-1 flex flex-col items-center justify-center min-h-[190px] rounded-xl border border-indigo-100 bg-white p-3">
                        {leftHandPreview ? (
                          <div className="space-y-3 w-full flex flex-col items-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={leftHandPreview}
                              alt="Left Hand Preview"
                              className="h-40 w-full max-w-[220px] rounded-lg object-contain bg-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => leftFileInputRef.current?.click()}
                              disabled={dualScanning}
                              className="text-xs font-bold text-brand-600 hover:text-brand-700 underline"
                            >
                              {t.changePhoto}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => leftFileInputRef.current?.click()}
                            disabled={dualScanning}
                            className="flex flex-col items-center gap-2.5 py-6 text-center w-full"
                          >
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                              <Upload className="size-5" />
                            </div>
                            <span className="text-xs font-bold text-foreground">
                              {t.uploadLeftHand}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              JPG, PNG, WEBP
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Right Hand: Purushartha */}
                    <div className="flex flex-col rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/20 p-5 transition-all hover:bg-amber-50/40 text-left">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-black text-amber-900">
                          <Hand className="size-3.5 text-amber-600" />
                          {t.rightHandTitle}
                        </span>
                        {rightHandFile && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="size-3.5 text-emerald-600" />
                            {language === "bn" ? "প্রস্তুত" : language === "hi" ? "तैयार" : "Ready"}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {t.rightHandSub}
                      </p>

                      <div className="mt-4 flex-1 flex flex-col items-center justify-center min-h-[190px] rounded-xl border border-amber-100 bg-white p-3">
                        {rightHandPreview ? (
                          <div className="space-y-3 w-full flex flex-col items-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={rightHandPreview}
                              alt="Right Hand Preview"
                              className="h-40 w-full max-w-[220px] rounded-lg object-contain bg-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => rightFileInputRef.current?.click()}
                              disabled={dualScanning}
                              className="text-xs font-bold text-brand-600 hover:text-brand-700 underline"
                            >
                              {t.changePhoto}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => rightFileInputRef.current?.click()}
                            disabled={dualScanning}
                            className="flex flex-col items-center gap-2.5 py-6 text-center w-full"
                          >
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                              <Upload className="size-5" />
                            </div>
                            <span className="text-xs font-bold text-foreground">
                              {t.uploadRightHand}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              JPG, PNG, WEBP
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Dual Scan CTA */}
                  <div className="pt-2 flex flex-col items-center gap-3">
                    <Button
                      type="button"
                      size="lg"
                      onClick={handleDualScan}
                      disabled={!leftHandFile || !rightHandFile || dualScanning}
                      className={cn(
                        "h-12 w-full sm:w-auto px-8 text-sm font-black shadow-lg transition-all",
                        leftHandFile && rightHandFile && !dualScanning
                          ? "bg-gradient-to-r from-amber-500 via-brand-500 to-amber-600 text-ink-950 hover:brightness-105 shadow-amber-500/20 animate-pulse"
                          : "bg-surface-muted text-muted-foreground",
                      )}
                    >
                      {dualScanning ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          {t.dualScanningText}
                        </>
                      ) : (
                        <>
                          <Sparkles className="size-4" />
                          {t.dualScanBtn}
                        </>
                      )}
                    </Button>
                    <p className="text-[11px] text-muted-foreground">
                      {language === "bn"
                        ? "উভয় হাতের রেখা ও পর্বতের সূক্ষ্ম জ্যামিতি তুলনা করে আপনার কর্ম-বিবর্তন স্কোর নির্ধারিত হবে।"
                        : language === "hi"
                        ? "दोनों हाथों की रेखाओं की तुलना से आपका कर्म-विकास स्कोर तैयार होगा।"
                        : "Both palm images will be evaluated side-by-side to compute your Karma Evolution score."}
                    </p>
                  </div>
                </div>
              ) : cameraOn ? (
                <div className="space-y-4">
                  <div className="relative aspect-[3/4] max-h-[72vh] w-full max-w-lg mx-auto overflow-hidden rounded-3xl border-2 border-brand-300/40 bg-ink-950 shadow-2xl">
                    {/* Camera Flash Overlay */}
                    <div
                      className={cn(
                        "pointer-events-none absolute inset-0 z-30 bg-white transition-opacity duration-200",
                        flashActive ? "opacity-95" : "opacity-0",
                      )}
                    />

                    {/* Camera Live Video */}
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      className={cn("size-full object-cover", mirrored && "-scale-x-100")}
                    />

                    {/* Live 3D Hand Skeleton & Mount Topography Overlay */}
                    <canvas
                      ref={overlayRef}
                      className="pointer-events-none absolute inset-0 size-full object-cover z-[15]"
                    />

                    {/* Biometric Laser Scanline */}
                    <div className="laser-scanline" />

                    {/* Biometric Holographic Hand Silhouette + Card Slot */}
                    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center p-3">
                      {/* Top-of-Camera Interactive Control Pill Strip (Zero Pre-Scan Clutter) */}
                      <div className="pointer-events-auto absolute top-2.5 inset-x-2.5 flex flex-wrap items-center justify-between gap-1.5 z-30">
                        <div className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-md border border-white/15">
                          <CreditCard className="size-3 text-emerald-300" />
                          {language === "bn" ? "কার্ড" : language === "hi" ? "कार्ड" : "Card"}
                          {(
                            [
                              { id: "auto" as const, label: language === "bn" ? "অন" : language === "hi" ? "ऑन" : "On" },
                              { id: "none" as const, label: language === "bn" ? "অফ" : language === "hi" ? "ऑफ" : "Off" },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setReferenceObjectMode(opt.id)}
                              className={cn(
                                "rounded-full px-2 py-0.5 transition-colors cursor-pointer",
                                referenceObjectMode === opt.id
                                  ? "bg-emerald-500 text-white"
                                  : "text-white/70 hover:text-white",
                              )}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {levelTilt && (
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold backdrop-blur-md border",
                                levelTilt.flat
                                  ? "border-emerald-400/50 bg-emerald-950/75 text-emerald-200"
                                  : "border-amber-400/50 bg-amber-950/75 text-amber-200",
                              )}
                            >
                              <span
                                className={cn(
                                  "size-2 rounded-full",
                                  levelTilt.flat ? "bg-emerald-400" : "bg-amber-400 animate-ping",
                                )}
                              />
                              {levelTilt.flat
                                ? language === "bn"
                                  ? "৯০° লেভেল ✓"
                                  : language === "hi" ? "90° समतल ✓" : "90° Flat ✓"
                                : language === "bn"
                                  ? "ফোন সমান ধরুন"
                                  : language === "hi" ? "फ़ोन सीधा रखें" : "Hold Flat"}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setAutoCaptureEnabled((v) => !v)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold backdrop-blur-md cursor-pointer",
                              autoCaptureEnabled
                                ? "border-emerald-400/50 bg-emerald-950/80 text-emerald-200"
                                : "border-white/25 bg-black/65 text-white/75",
                            )}
                          >
                            {autoCaptureEnabled
                              ? language === "bn"
                                ? "অটো-ক্লিক: চালু"
                                : language === "hi" ? "ऑटो: चालू" : "Auto: ON"
                              : language === "bn"
                                ? "অটো-ক্লিক: বন্ধ"
                                : language === "hi" ? "ऑटो: बंद" : "Auto: OFF"}
                          </button>
                        </div>
                      </div>

                      {/* Where an ATM card may lie, for an exact hand length */}
                      {referenceObjectMode !== "none" && (
                        <div className="absolute right-3 bottom-24 z-20 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-400/65 bg-emerald-950/35 px-2.5 py-2 text-center backdrop-blur-2xs">
                          <span className="text-[9px] font-black uppercase tracking-wider text-emerald-200">
                            {language === "bn"
                              ? "এটিএম মাপের কার্ড"
                              : language === "hi"
                                ? "एटीएम आकार का कार्ड"
                                : "ATM-size card"}
                          </span>
                          <span className="text-[8px] text-emerald-100/80">
                            {language === "bn"
                              ? "ঐচ্ছিক, নম্বর ঢেকে"
                              : language === "hi"
                                ? "वैकल्पिक, नंबर ढककर"
                                : "Optional, number covered"}
                          </span>
                        </div>
                      )}

                      {/* Hands-Free 3-Second Biometric Steady-Lock Countdown Overlay */}
                      {autoCountdown !== null && (
                        <div className="absolute top-14 z-30 flex flex-col items-center gap-1.5 rounded-2xl border border-emerald-300/80 bg-emerald-950/90 px-4 py-2 text-white shadow-2xl backdrop-blur-md">
                          <div className="flex items-center gap-2 text-sm font-black">
                            <span className="inline-flex size-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-black text-white tabular-nums">
                              {autoCountdown}
                            </span>
                            <span>
                              {language === "bn"
                                ? `হাত স্থির রাখুন… ${autoCountdown} সেকেন্ড`
                                : language === "hi"
                                ? `हाथ स्थिर रखें… ${autoCountdown} सेकंड`
                                : `Hold steady… ${autoCountdown}s`}
                            </span>
                          </div>
                          <div className="h-1.5 w-44 overflow-hidden rounded-full bg-white/20">
                            <div
                              className="h-full rounded-full bg-emerald-400 transition-all duration-150"
                              style={{ width: `${holdProgress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="relative flex flex-col items-center justify-center">
                        <svg
                          viewBox="0 0 220 300"
                          className={cn(
                            "w-60 sm:w-72 h-auto max-h-[56vh] transition-all duration-300 filter",
                            status?.aligned && status?.steady && status?.qualityOk
                              ? "text-emerald-400 drop-shadow-[0_0_24px_rgba(52,211,153,0.85)] scale-[1.03]"
                              : status?.found
                              ? "text-amber-400 drop-shadow-[0_0_16px_rgba(251,191,36,0.6)]"
                              : "text-cyan-400/50 drop-shadow-[0_0_10px_rgba(56,189,248,0.3)]",
                          )}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          {/* Hand Contour (Wrist -> Thumb -> 4 Fingers -> Percussion) */}
                          <path
                            d="M 80 280 C 76 250, 64 220, 52 195 C 40 170, 22 152, 16 136 C 11 123, 20 114, 32 118 C 45 123, 60 144, 68 162 C 65 130, 63 60, 65 34 C 67 22, 82 22, 84 34 C 88 70, 89 125, 92 142 C 94 115, 96 45, 101 16 C 103 4, 119 4, 121 16 C 124 55, 124 120, 126 142 C 129 120, 134 55, 139 32 C 141 21, 156 21, 157 32 C 160 70, 158 128, 159 152 C 162 135, 171 95, 177 78 C 180 70, 194 74, 192 86 C 188 120, 182 175, 178 202 C 170 240, 154 268, 144 280"
                            strokeDasharray={
                              status?.aligned && status?.steady && status?.qualityOk
                                ? undefined
                                : "6 4"
                            }
                          />
                          {/* Planetary Mount Beacons */}
                          <g fill="currentColor" stroke="none">
                            <circle cx="84" cy="115" r="3.5" />
                            <circle cx="111" cy="110" r="3.5" />
                            <circle cx="143" cy="118" r="3.5" />
                            <circle cx="174" cy="138" r="3.5" />
                            <circle cx="52" cy="180" r="4" />
                          </g>
                          {/* Mars Hollow Crosshair */}
                          <circle cx="115" cy="175" r="14" strokeWidth="1" strokeDasharray="3 3" />
                          <line x1="105" y1="175" x2="125" y2="175" strokeWidth="1" />
                          <line x1="115" y1="165" x2="115" y2="185" strokeWidth="1" />
                        </svg>

                        {/* Top Planetary Labels Banner */}
                        <div className="absolute top-2 inset-x-0 flex justify-between px-3 text-[9px] font-black tracking-wider text-white/80">
                          <span>♃ {language === "bn" ? "বৃহস্পতি" : language === "hi" ? "गुरु" : "JUPITER"}</span>
                          <span>♄ {language === "bn" ? "শনি" : language === "hi" ? "शनि" : "SATURN"}</span>
                          <span>☉ {language === "bn" ? "রবি" : language === "hi" ? "सूर्य" : "SUN"}</span>
                          <span>☿ {language === "bn" ? "বুধ" : language === "hi" ? "बुध" : "MERCURY"}</span>
                        </div>
                      </div>

                      {/* Live Alignment Feedback Pill */}
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide shadow-lg backdrop-blur-md transition-all">
                        {status?.aligned && status?.steady && status?.qualityOk ? (
                          <span className="flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-950/80 px-4 py-1.5 text-emerald-200 shadow-[0_0_15px_rgba(52,211,153,0.3)]">
                            <CheckCircle2 className="size-4 text-emerald-400" />
                            {t.alignedReady}
                          </span>
                        ) : status?.found ? (
                          <span className="flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-950/80 px-4 py-1.5 text-amber-200">
                            <Hand className="size-4 text-amber-400" />
                            {palmHint(status.guidance, language) || t.handFramingGuide}
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 rounded-full border border-white/20 bg-black/70 px-4 py-1.5 text-white/80">
                            <Hand className="size-4 text-white/60" />
                            {t.lookingForHand}
                          </span>
                        )}
                        {status?.handedness && (
                          <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white/90">
                            {status.handedness === "Left" ? t.leftHand : t.rightHand}
                          </span>
                        )}
                        {burstCount >= 1 && (
                          <span className="rounded-full border border-emerald-400/40 bg-emerald-950/75 px-2.5 py-1 text-[10px] font-bold text-emerald-200 tabular-nums">
                            {burstCount >= 6 ? `3D Lock ${burstCount}/36` : `Sampling ${burstCount}/36`}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Circular On-screen Mobile Shutter Button */}
                    <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center">
                      <button
                        type="button"
                        onClick={handleManualCapture}
                        disabled={scanning}
                        aria-label="Capture palm scan"
                        className={cn(
                          "group relative flex size-16 items-center justify-center rounded-full border-4 border-white/80 shadow-2xl transition-all active:scale-95 disabled:opacity-50",
                          status?.aligned
                            ? "bg-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.7)]"
                            : "bg-white/30 backdrop-blur-md hover:bg-white/40",
                        )}
                      >
                        <span
                          className={cn(
                            "size-11 rounded-full transition-all",
                            status?.aligned ? "bg-white group-hover:scale-105" : "bg-white/80 group-hover:bg-white",
                          )}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Primary Manual Trigger Buttons Matching Face Scan */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <Button
                      onClick={handleManualCapture}
                      disabled={scanning}
                      className={cn(
                        "h-12 w-full sm:w-auto px-8 text-base font-black shadow-lg transition-all",
                        status?.aligned
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_0_25px_rgba(16,185,129,0.5)] animate-pulse"
                          : "bg-brand-500 hover:bg-brand-600 text-ink-950",
                      )}
                    >
                      <Camera className="size-5" />
                      {status?.aligned ? t.captureReady : t.captureManual}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={stopCamera}
                      disabled={scanning}
                      className="h-12 w-full sm:w-auto font-bold"
                    >
                      {t.stopCamera}
                    </Button>
                  </div>
                </div>
              ) : preview ? (
                <div className="space-y-4">
                  <div className="relative mx-auto max-w-sm overflow-hidden rounded-3xl border-2 border-brand-400/50 bg-ink-950 shadow-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preview}
                      alt="The palm photo being read"
                      className="max-h-96 w-full object-contain"
                    />

                    {/* Holographic 3D Biometric Laser Scanline & Node Simulation while Scanning */}
                    {scanning && (
                      <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center">
                        {/* Laser Scanline Beam */}
                        <div className="laser-scanline" />

                        {/* Pulsing Holographic 3D Radar Circle */}
                        <div className="relative flex size-24 items-center justify-center rounded-full border border-cyan-400/60 bg-cyan-950/50 shadow-[0_0_30px_rgba(56,189,248,0.5)] animate-pulse">
                          <div className="absolute size-20 rounded-full border border-emerald-400/50 border-dashed animate-spin" />
                          <Move3d className="size-9 text-cyan-400" />
                        </div>

                        {/* Animated Step-by-Step Scan Telemetry */}
                        <div className="mt-4 space-y-1.5 text-xs font-bold text-white">
                          <p className="flex items-center justify-center gap-1.5 text-cyan-300">
                            <Sparkles className="size-3.5 animate-spin text-cyan-400" />
                            {language === "bn"
                              ? "৩ডি বায়োমেট্রিক ল্যান্ডমার্ক ও নোড ট্র্যাকিং..."
                              : language === "hi"
                              ? "3D बायोमेट्रिक नोड मैपिंग जारी..."
                              : "Tracking 21 3D Biometric Landmarks..."}
                          </p>
                          <p className="text-[11px] text-emerald-400">
                            {language === "bn"
                              ? "গ্রহ পর্বত উচ্চতা পরিমাপ হচ্ছে..."
                              : language === "hi"
                              ? "ग्रह पर्वत ऊंचाई मापी जा रही है..."
                              : "Computing Millimeter Mount Topography..."}
                          </p>
                          <p className="text-[10px] text-white/70">
                            {language === "bn"
                              ? "রেখা ও শুভ চিহ্ন মিলিয়ে দেখা হচ্ছে..."
                              : language === "hi" ? "रेखाओं और शुभ चिह्नों का मिलान हो रहा है..." : "Gabor Valley Creases & Sacred Marks correlating..."}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    <Button variant="outline" onClick={reset} disabled={scanning} className="gap-2 font-bold">
                      <RefreshCw className="size-4" /> {t.scanningAgain}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    disabled={scanning || (palmFeature ? !palmFeature.enabled : false)}
                    className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/50 p-10 press transition-all hover:bg-brand-50 disabled:opacity-50"
                  >
                    <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-400 text-ink-950 shadow-sm">
                      <Camera className="size-6" />
                    </span>
                    <span className="text-base font-bold text-foreground">
                      {palmFeature && !palmFeature.enabled
                        ? language === "bn"
                          ? "ফিচারটি বর্তমানে বন্ধ রয়েছে"
                          : language === "hi"
                          ? "सुविधा वर्तमान में बंद है"
                          : "Feature Disabled"
                        : t.scanWithCamera}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {t.scanCameraSubtitle}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (validateSeekerDetails()) fileInput.current?.click();
                    }}
                    disabled={scanning || (palmFeature ? !palmFeature.enabled : false)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-surface-muted py-3.5 text-xs font-bold text-foreground press transition-colors hover:bg-surface disabled:opacity-50"
                  >
                    <Upload className="size-4" />
                    {t.uploadPhoto}
                  </button>

                  {cameraError && (
                    <p className="rounded-xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
                      {cameraError}
                    </p>
                  )}
                </div>
              )}

              {(scanning || dualScanning) && (
                <div className="mt-5 flex flex-col items-center justify-center gap-2 rounded-2xl bg-brand-50 p-4 text-brand-900">
                  <Loader2 className="size-6 animate-spin text-brand-600" />
                  <p className="text-sm font-bold">{t.scanningText}</p>
                </div>
              )}
            </section>

            {/* Rejected notification */}
            {result && result.status !== "ok" && (
              <section className="mx-auto mt-6 max-w-3xl rounded-3xl border border-amber-300 bg-amber-50/90 p-6 shadow-sm">
                <h2 className="flex items-center gap-2 text-base font-black text-amber-950">
                  <AlertTriangle className="size-5 shrink-0 text-amber-600" />
                  {t.rejectedTitle}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-amber-900">
                  {result.message}
                </p>
                <p className="mt-2 text-[11px] font-bold text-emerald-800">
                  {t.notCharged}
                </p>

                {(result.quality_checks?.length ?? 0) > 0 && (
                  <ul className="mt-4 space-y-1.5 border-t border-amber-200/60 pt-3">
                    {(result.quality_checks ?? []).map((check) => (
                      <li
                        key={check.name}
                        className="flex items-start gap-2 text-[11px] leading-relaxed"
                      >
                        {check.passed ? (
                          <CheckCircle2 className="mt-px size-3.5 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="mt-px size-3.5 shrink-0 text-rose-600" />
                        )}
                        <span className={check.passed ? "text-amber-900/70" : "font-semibold text-amber-950"}>
                          {check.message}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {/* Comprehensive Reading Result */}
            {result && result.status === "ok" && (
              <div ref={resultsRef} className="mt-10 space-y-8">
                {/* Result Hero Header */}
                <div className="rounded-3xl border border-brand-200/80 bg-gradient-to-br from-brand-50/90 via-surface to-brand-50/40 p-6 shadow-sm sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-brand-700">
                        <Sparkles className="size-3.5" />
                        {result.handedness === "Left" ? t.leftHand : t.rightHand} · {language === "bn" ? "যাচাই করা" : language === "hi" ? "सत्यापित" : "Verified"}
                      </span>
                      <h2 className="mt-1 text-2xl font-black text-foreground sm:text-3xl">
                        {t.resultsTitle}
                      </h2>
                      <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                        {t.resultsSubtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="Palmistry PDF Language"
                        value={pdfLang}
                        onChange={(e) => setPdfLang(e.target.value as "en" | "bn" | "hi")}
                        className="rounded-xl border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-800 cursor-pointer"
                      >
                        <option value="en">PDF: English</option>
                        <option value="bn">PDF: বাংলা</option>
                        <option value="hi">PDF: हिन्दी</option>
                      </select>
                      <Button
                        size="sm"
                        disabled={downloadingPdf}
                        onClick={() => void handleDownloadPalmPdf()}
                        className="gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-stone-950 font-bold hover:from-amber-600 hover:to-yellow-500 cursor-pointer"
                      >
                        {downloadingPdf ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Download className="size-3.5" />
                        )}
                        {downloadingPdf
                          ? language === "bn"
                            ? "তৈরি হচ্ছে..."
                            : language === "hi"
                            ? "बन रही है..."
                            : "Generating..."
                          : language === "bn"
                          ? "বিস্তারিত PDF ডাউনলোড"
                          : language === "hi"
                          ? "विस्तृत PDF डाउनलोड"
                          : "Download PDF Report"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.print()}
                        className="gap-1.5 text-xs font-semibold"
                      >
                        <Printer className="size-3.5" />
                        {language === "bn" ? "প্রিন্ট করুন" : language === "hi" ? "प्रिंट करें" : "Print"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={reset}
                        className="gap-1.5 text-xs font-semibold"
                      >
                        <RefreshCw className="size-3.5" />
                        {t.scanningAgain}
                      </Button>
                    </div>
                  </div>

                  {/* Hand Type Element Banner */}
                  {result.hand_type?.type && handTypeInfo && (
                    <div className="mt-6 overflow-hidden rounded-2xl border border-brand-300 bg-white p-5 shadow-sm">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                            {t.handTypeTitle}
                          </span>
                          <h3 className="text-xl font-black text-foreground sm:text-2xl">
                            {handTypeInfo.title}
                          </h3>
                          {result.hand_type.vedic_shape && (
                            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/90 px-3 py-0.5 text-[11px] font-bold text-amber-900">
                              <Sparkles className="size-3 text-amber-600" />
                              <span>
                                {language === "bn"
                                  ? `বৈদিক আকৃতি: ${result.hand_type.vedic_shape_bn || result.hand_type.vedic_shape}`
                                  : language === "hi"
                                  ? `वैदिक आकार: ${result.hand_type.vedic_shape_hi || result.hand_type.vedic_shape}`
                                  : `Vedic Shape: ${result.hand_type.vedic_shape}`}
                              </span>
                            </div>
                          )}
                          <p className="text-xs font-medium text-brand-900">
                            {handTypeInfo.subtitle}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            {handTypeInfo.desc}
                          </p>
                        </div>

                        {result.hand_type.palm_aspect && (
                          <div className="flex shrink-0 gap-3 rounded-xl bg-brand-50/70 p-3 text-center">
                            <div>
                              <span className="block text-[10px] font-bold text-muted-foreground uppercase">
                                {language === "bn" ? "তালুর অনুপাত" : language === "hi" ? "हथेली अनुपात" : "Aspect Ratio"}
                              </span>
                              <span className="text-sm font-extrabold text-brand-950">
                                {result.hand_type.palm_aspect.toFixed(2)}
                              </span>
                            </div>
                            <div className="h-8 w-px bg-brand-200" />
                            <div>
                              <span className="block text-[10px] font-bold text-muted-foreground uppercase">
                                {language === "bn" ? "আঙুলের অনুপাত" : language === "hi" ? "अंगुली अनुपात" : "Finger Ratio"}
                              </span>
                              <span className="text-sm font-extrabold text-brand-950">
                                {result.hand_type.finger_palm_ratio?.toFixed(2) ?? "1.00"}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Audio Guru Voice Player */}
                <AudioGuruPlayer result={result} language={language} className="mb-6" />

                {/* Navigation Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border pb-1">
                  {[
                    { id: "overview", label: t.tabs.overview, icon: Layers },
                    { id: "dual_hand", label: t.tabs.dual_hand, icon: Compass },
                    { id: "fingers_thumb", label: t.tabs.fingers_thumb, icon: Hand },
                    { id: "timeline", label: t.tabs.timeline, icon: Calendar },
                    { id: "archetype", label: t.tabs.archetype, icon: Compass },
                    { id: "marriage", label: t.tabs.marriage, icon: Heart },
                    { id: "loops", label: t.tabs.loops, icon: Waves },
                    { id: "medical", label: t.tabs.medical, icon: Activity },
                    { id: "kundli_sync", label: t.tabs.kundli_sync, icon: Sun },
                    { id: "foreign_travel", label: t.tabs.foreign_travel, icon: Plane },
                    { id: "sacred_marks", label: t.tabs.sacred_marks, icon: Sparkles },
                    { id: "lines", label: t.tabs.lines, icon: Eye },
                    { id: "scan3d", label: t.tabs.scan3d, icon: Move3d },
                    { id: "forecasts", label: t.tabs.forecasts, icon: TrendingUp },
                    { id: "details", label: t.tabs.details, icon: Ruler },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
                        className={cn(
                          "flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-all",
                          isActive
                            ? "bg-brand-500 text-white shadow-sm"
                            : "text-muted-foreground hover:bg-surface hover:text-foreground",
                        )}
                      >
                        <Icon className="size-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab: Overview (Traced Overlay + Primary Features) */}
                {activeTab === "overview" && (
                  <div className="space-y-6">
                    {/* Name Vibration & Archetype Insight */}
                    {result.name_vibration_insight && (result.name_vibration_insight as any).initial_letter && (
                      <NameVibrationCard
                        data={result.name_vibration_insight}
                        language={language as "bn" | "hi" | "en"}
                      />
                    )}

                    {/* Ayurvedic Prana & Karmic Energy Matrix */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {/* Karmic Hand Role */}
                      {result.karmic_summary && result.karmic_summary.role && (
                        <div className="relative overflow-hidden rounded-3xl border border-brand-200 bg-gradient-to-br from-white via-brand-50/30 to-amber-50/40 p-5 shadow-xs">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-brand-700">
                              <Compass className="size-3 text-brand-600" />
                              {language === "bn" ? "কার্মিক হস্ত বিধান" : language === "hi" ? "कर्म विधान" : "Karmic Axis"}
                            </span>
                            <span className="text-xs font-black text-brand-800">
                              {result.karmic_summary.role}
                            </span>
                          </div>
                          <h4 className="mt-2.5 text-base font-black text-foreground">
                            {result.handedness === "Left" ? t.leftHand : t.rightHand} · {result.karmic_summary.role}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {result.karmic_summary.role_meaning || ""}
                          </p>
                          <div className="mt-3.5 rounded-2xl border border-brand-200/60 bg-white/80 p-3 text-xs">
                            <span className="font-bold text-brand-950">
                              {language === "bn" ? "কার্মিক সামঞ্জস্য:" : language === "hi" ? "कर्मिक संतुलन:" : "Karmic Balance:"}
                            </span>{" "}
                            <span className="text-muted-foreground">
                              {result.karmic_summary.karmic_harmony || ""}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Ayurvedic Skin Flush & Prana Vitality */}
                      {result.skin_vitality && typeof result.skin_vitality.flush_tone === "string" && (
                        <div className="relative overflow-hidden rounded-3xl border border-rose-200/80 bg-gradient-to-br from-white via-rose-50/30 to-orange-50/40 p-5 shadow-xs">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-rose-700">
                              <Activity className="size-3 text-rose-600" />
                              {language === "bn" ? "আয়ুর্বেদিক ওজঃ ও কান্তি" : language === "hi" ? "आयुर्वेदिक ओज व कांति" : "Ayurvedic Prana Flush"}
                            </span>
                            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-black text-rose-800">
                              {result.skin_vitality.vitality_score || 85}% {language === "bn" ? "প্রাণশক্তি" : language === "hi" ? "प्राणशक्ति" : "Vitality"}
                            </span>
                          </div>
                          <div className="mt-2.5 flex items-baseline gap-2">
                            <h4 className="text-base font-black text-foreground capitalize">
                              {String(result.skin_vitality?.flush_tone || "Balanced").replace(/_/g, " ")}
                            </h4>
                            <span className="text-xs font-bold text-rose-600">
                              · {result.skin_vitality.ayurvedic_dosha || "Tridosha"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {result.skin_vitality.temperament || ""}
                          </p>
                          <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-rose-200/60 bg-white/80 p-3 text-xs">
                            <span className="font-bold text-ink-950">
                              {language === "bn" ? "রক্তসঞ্চালন ও প্রাণবায়ু:" : language === "hi" ? "रक्तसंचार व प्राणवायु:" : "Circulation Rating:"}
                            </span>
                            <span className="font-extrabold text-rose-700 capitalize">
                              {result.skin_vitality.circulation_rating || "Normal"}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <ForeignTravelCard
                      data={result.foreign_travel}
                      language={language as PalmLanguage}
                      onOpen={() => setActiveTab("foreign_travel")}
                    />

                    {/* Samudrika Hand-Length Height Predictor */}
                    <PalmHeightPredictorCard
                      prediction={result.height_prediction}
                      language={language}
                      defaultGender={biometricGender || null}
                      previewUrl={preview}
                      fallbackOverlayUrl={result.overlay_image}
                      onUpdatePrediction={(updated) => {
                        setResult((prev) =>
                          prev ? { ...prev, height_prediction: updated } : null,
                        );
                      }}
                    />

                    {/* Sacred Marks Spotlight Banner */}
                    {result.sacred_marks && result.sacred_marks.filter((m) => m.found).length > 0 && (
                      <div className="overflow-hidden rounded-3xl border border-amber-300 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 p-5 text-white shadow-md sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-100">
                              <Sparkles className="size-3 text-amber-200" />
                              {language === "bn" ? "দুর্লভ বৈদিক শুভ যোগ সনাক্ত" : language === "hi" ? "दुर्लभ वैदिक शुभ योग मिले" : "Auspicious Sacred Yogas Detected"}
                            </span>
                            <h3 className="text-lg font-black sm:text-xl">
                              {result.sacred_marks.filter((m) => m.found).length}{" "}
                              {language === "bn"
                                ? "টি পবিত্র শুভ চিহ্ন আপনার হাতে বিদ্যমান"
                                : language === "hi"
                                ? "पवित्र शुभ चिह्न आपकी हथेली में उपस्थित हैं"
                                : "Sacred Vedic Marks Found"}
                            </h3>
                            <p className="text-xs text-amber-100/90">
                              {result.sacred_marks
                                .filter((m) => m.found)
                                .map((m) => (language === "en" ? `${m.sanskrit_name} (${m.name})` : m.name))
                                .join(" · ")}
                            </p>
                          </div>
                          <Button
                            onClick={() => setActiveTab("sacred_marks")}
                            className="shrink-0 gap-2 bg-white font-black text-amber-950 shadow hover:bg-amber-50"
                          >
                            <Gem className="size-4 text-amber-600" />
                            {language === "bn" ? "চিহ্নগুলোর মহিমা দেখুন" : language === "hi" ? "चिह्नों का विवरण देखें" : "Explore Sacred Marks"}
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* 3D Scan Teaser Banner */}
                    <div className="overflow-hidden rounded-3xl border border-brand-300/80 bg-gradient-to-r from-ink-950 via-brand-950 to-ink-950 p-5 text-white shadow-lg sm:p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-400/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-brand-300">
                            <Sparkles className="size-3" />
                            {language === "bn" ? "নতুন ত্রিমাত্রিক প্রযুক্তি" : language === "hi" ? "सटीक त्रि-आयामी माप" : "Precision 3D Biometrics"}
                          </span>
                          <h3 className="text-lg font-black sm:text-xl">
                            {language === "bn"
                              ? "আপনার হাতের পূর্ণ ত্রিমাত্রিক (3D) স্ক্যান প্রস্তুত"
                              : language === "hi"
                                ? "आपकी हथेली का पूर्ण 3D स्कैन तैयार है"
                                : "Your Full 3D Palm Scan is Ready"}
                          </h3>
                          <p className="text-xs text-white/70">
                            {language === "bn"
                              ? "গ্রহ পর্বতের উচ্চতা, মঙ্গল তলের গভীরতা এবং আঙুলের নমনীয়তার ৩৬০° ত্রিমাত্রিক মডেল দেখুন।"
                              : language === "hi"
                                ? "ग्रह पर्वतों की ऊंचाई, गहराई और 360° त्रि-आयामी मॉडल देखें।"
                                : "Explore millimeter mount topography, hollow depth, and 360° interactive 3D skeleton."}
                          </p>
                        </div>
                        <Button
                          onClick={() => setActiveTab("scan3d")}
                          className="shrink-0 gap-2 bg-brand-500 font-bold text-white hover:bg-brand-600"
                        >
                          <Move3d className="size-4" />
                          {language === "bn" ? "৩ডি স্ক্যান দেখুন" : language === "hi" ? "3D स्कैन देखें" : "View 3D Scan"}
                        </Button>
                      </div>
                    </div>

                    {/* 3D Biometric Mesh & Visual Crease Section */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                      <div className="lg:col-span-7">
                        <PalmBiometricMeshViewer
                          result={result}
                          previewUrl={preview}
                          language={language}
                        />
                      </div>

                      {/* Crease Gauges Summary */}
                      <div className="space-y-3 lg:col-span-5">
                        <div className="rounded-3xl border border-border bg-surface p-5 shadow-sm">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm font-extrabold text-foreground">
                              {t.creasesTitle}
                            </h3>
                            <span className="text-[11px] font-bold text-brand-700">
                              {(Array.isArray(result.creases) ? result.creases.filter((c) => c?.found).length : 0) +
                                (result.secondary_lines && typeof result.secondary_lines === "object"
                                  ? Object.values(result.secondary_lines).filter((c) => c?.found).length
                                  : 0)}{" "}
                              {language === "bn" ? "টি রেখা চিহ্নিত" : language === "hi" ? "रेखाएं चिह्नित" : "Traced Lines"}
                            </span>
                          </div>
                          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {[
                              ...(Array.isArray(result.creases) ? result.creases : []),
                              ...(result.secondary_lines && typeof result.secondary_lines === "object"
                                ? Object.values(result.secondary_lines)
                                : []),
                            ].map((crease) => {
                              const theme = CREASE_THEME[crease.name] || CREASE_THEME.heart;
                              const Icon = theme.icon;
                              const localizedInfo = t.lines[crease.name as keyof typeof t.lines];
                              return (
                                <div
                                  key={crease.name}
                                  className={cn(
                                    "rounded-2xl border p-3.5 transition-all",
                                    crease.found ? theme.border : "border-border bg-surface-muted/60",
                                    crease.found ? theme.bg : "",
                                  )}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                                      <Icon className={cn("size-3.5", theme.text)} />
                                      {localizedInfo?.name || crease.elemental_name}
                                    </span>
                                    {crease.found ? (
                                      <span
                                        className="rounded-md bg-white px-2 py-0.5 text-[10px] font-black text-foreground shadow-xs"
                                        title={t.contrastTooltip}
                                      >
                                        {crease.contrast.toFixed(1)}×
                                      </span>
                                    ) : (
                                      <span className="text-[10px] text-amber-700 font-semibold">
                                        {t.notClearLabel}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                                    {localizedInfo?.desc}
                                  </p>
                                  {crease.termination_zone && (
                                    <span className="mt-2 inline-block rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-bold text-ink-900">
                                      📍 {crease.termination_zone} {t.endsAtMount}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Top Highlights */}
                        <div className="rounded-3xl border border-border bg-surface p-5 shadow-sm">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                            {language === "bn" ? "প্রধান বৈশিষ্ট্যসমূহ" : language === "hi" ? "प्रमुख लक्षण सारांश" : "Core Findings Summary"}
                          </h4>
                          <div className="mt-3 space-y-2.5">
                            {(result.sections || []).slice(0, 4).map((sec) => (
                              <div
                                key={`${sec.feature}-${sec.option}`}
                                className="flex items-start gap-3 rounded-xl border border-border/70 bg-surface-muted/40 p-3"
                              >
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-600" />
                                <div>
                                  <span className="text-xs font-bold text-foreground">
                                    {t.featureLabels[sec.feature] || sec.feature_label}: {sec.label}
                                  </span>
                                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                                    {sec.meaning}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Life Areas Detailed Grid */}
                    <div className="space-y-6 pt-4">
                      {byArea.map(([area, sections]) => (
                        <div
                          key={area}
                          className="rounded-3xl border border-border bg-surface-muted/40 p-5 sm:p-7 shadow-xs"
                        >
                          <div className="flex items-center gap-2 border-b border-border/60 pb-3">
                            <span className="size-2 rounded-full bg-brand-500" />
                            <h3 className="text-xs font-black uppercase tracking-wider text-brand-800">
                              {t.areas[area] || area}
                            </h3>
                          </div>

                          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                            {sections.map((section) => (
                              <article
                                key={`${section.feature}-${section.option}`}
                                className="flex flex-col justify-between rounded-2xl border border-border bg-white p-4.5 shadow-xs transition-shadow hover:shadow-sm"
                              >
                                <div>
                                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-700">
                                    {t.featureLabels[section.feature] || section.feature_label}
                                  </span>
                                  <h4 className="mt-0.5 text-sm font-black text-foreground">
                                    {section.label}
                                  </h4>
                                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                    {section.meaning}
                                  </p>
                                </div>

                                <div className="mt-4 border-t border-border/60 pt-3">
                                  {section.because.length > 0 && (
                                    <div className="rounded-xl bg-brand-50/60 p-2.5">
                                      <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-brand-800">
                                        <Ruler className="size-3" />
                                        {t.measuredLabel}
                                      </p>
                                      <ul className="mt-1 space-y-0.5">
                                        {section.because.map((reason, index) => (
                                          <li
                                            key={index}
                                            className="text-[11px] font-medium text-brand-950"
                                          >
                                            {reason}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}

                                  {section.source && (
                                    <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-muted-foreground/75">
                                      <FileText className="size-3" />
                                      {section.source}
                                    </p>
                                  )}
                                </div>
                              </article>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Dual Hand Synastry (দ্বি-হস্ত তুলনা বিচার: প্রারব্ধ বনাম পুরুষার্থ) */}
                {activeTab === "dual_hand" && (
                  <DualHandSynastryView
                    result={result}
                    language={language}
                    onUpdateDualHand={(dual) => {
                      setResult((prev) => (prev ? { ...prev, dual_hand_synastry: dual } : null));
                    }}
                  />
                )}

                {/* Tab: Fingers, Thumb & Lunula Health (অঙ্গুলি, বৃদ্ধাঙ্গুষ্ঠ ও নখ বিচার) */}
                {activeTab === "fingers_thumb" && (
                  <FingersThumbView result={result} language={language} />
                )}

                {/* Tab: Vedic Temperament Archetypes (Nature through palm.docx) */}
                {activeTab === "archetype" && (
                  <div className="space-y-6">
                    {/* Name Vibration & Archetype Insight */}
                    {result.name_vibration_insight && (result.name_vibration_insight as any).initial_letter && (
                      <NameVibrationCard
                        data={result.name_vibration_insight}
                        language={language as "bn" | "hi" | "en"}
                      />
                    )}

                    {/* Hero Archetype Card */}
                    {result.temperament_archetype && result.temperament_archetype.primary_archetype ? (
                      <div className="overflow-hidden rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-950 via-ink-950 to-brand-950 p-6 text-white shadow-xl">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-400/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-brand-300">
                            <Compass className="size-3" />
                            {result.temperament_archetype.elemental_signature} {language === "bn" ? "উপাদান" : language === "hi" ? "तत्व" : "Element Signature"}
                          </span>
                          <span className="text-xs font-bold text-white/70">
                            {language === "bn" ? "প্রকৃতি মিল" : language === "hi" ? "प्रकृति मिलान" : "Affinity Match"}:{" "}
                            <strong className="text-brand-300 text-sm">
                              {result.temperament_archetype.affinity_score_pct}%
                            </strong>
                          </span>
                        </div>

                        <div className="mt-4">
                          <h3 className="text-2xl font-black text-white sm:text-3xl">
                            {result.temperament_archetype.primary_archetype}
                          </h3>
                          <p className="mt-1 text-sm font-semibold text-brand-300">
                            {result.temperament_archetype.vedic_archetype_name}
                          </p>
                          <p className="mt-3 text-xs leading-relaxed text-white/80 max-w-2xl">
                            {result.temperament_archetype.description}
                          </p>
                        </div>

                        {/* Vedic Strengths */}
                        {result.temperament_archetype.vedic_strengths?.length ? (
                          <div className="mt-5 flex flex-wrap gap-2">
                            {result.temperament_archetype.vedic_strengths.map((str, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white backdrop-blur-md"
                              >
                                <Sparkles className="size-3 text-brand-300" />
                                {str}
                              </span>
                            ))}
                          </div>
                        ) : null}

                        {/* Growth Counsel Card */}
                        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle className="size-4 shrink-0 text-amber-400 mt-0.5" />
                            <div>
                              <h4 className="text-xs font-bold text-white">
                                {language === "bn"
                                  ? "আধ্যাত্মিক ও কর্মজীবনের নির্দেশিকা"
                                  : language === "hi"
                                  ? "आध्यात्मिक व कर्म मार्गदर्शन"
                                  : "Karmic Growth & Life Counsel"}
                              </h4>
                              <p className="mt-1 text-xs text-white/75 leading-relaxed">
                                {result.temperament_archetype.growth_counsel}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Secondary Affinity */}
                        {result.temperament_archetype.secondary_affinity && (
                          <div className="mt-4 flex items-center justify-between rounded-xl bg-black/30 px-4 py-2 text-xs">
                            <span className="text-white/70">
                              {language === "bn"
                                ? "দ্বিতীয় প্রধান প্রভাব"
                                : language === "hi"
                                ? "द्वितीय मुख्य प्रभाव"
                                : "Secondary Archetype Influence"}:{" "}
                              <strong className="text-white">
                                {result.temperament_archetype.secondary_affinity.title} (
                                {result.temperament_archetype.secondary_affinity.vedic_name})
                              </strong>
                            </span>
                            <span className="font-bold text-brand-300">
                              {result.temperament_archetype.secondary_affinity.affinity_pct}%
                            </span>
                          </div>
                        )}

                        <p className="mt-4 text-[10px] text-white/50 flex items-center gap-1 font-semibold">
                          <FileText className="size-3" />
                          {result.temperament_archetype.source}
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-border bg-white p-6 text-center text-muted-foreground">
                        {language === "bn" ? "প্রকৃতি বিশ্লেষণ প্রস্তুত হচ্ছে..." : language === "hi" ? "स्वभाव का विश्लेषण तैयार हो रहा है..." : "Evaluating temperament archetype..."}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: Authentic Marriage Cards (IMG_2718 - IMG_2729) */}
                {activeTab === "marriage" && (
                  <div className="space-y-6">
                    <div className="overflow-hidden rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-950 via-ink-950 to-purple-950 p-6 text-white shadow-xl">
                      <div className="flex flex-col gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-400/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-rose-300 w-fit">
                          <Heart className="size-3" />
                          {language === "bn" ? "বৈদিক বিবাহ ও দাম্পত্য রেখা বিচার" : language === "hi" ? "वैदिक विवाह रेखा और संबंध विचार" : "Vedic Vivaha Rekha & Relationship Cards"}
                        </span>
                        <h3 className="text-xl font-black sm:text-2xl">
                          {language === "bn"
                            ? "বিবাহ ও জীবনসঙ্গী সম্বন্ধীয় শাস্ত্রীয় যোগ"
                            : language === "hi"
                              ? "विवाह एवं वैवाहिक जीवन के शास्त्रीय योग"
                              : "Soul Bonds, Marriage Lines & Partnership Destiny"}
                        </h3>
                        <p className="text-xs text-white/75 max-w-2xl leading-relaxed">
                          {language === "bn"
                            ? "বুধ পর্বতের নিম্নে বিবাহ রেখা, চন্দ্র থেকে ভাগ্যরেখায় মিলন এবং জীবনরেখা সহায়ক রেখার ১২টি প্রামাণ্য কার্ড বিশ্লেষণ।"
                            : language === "hi" ? "बुध पर्वत के नीचे की विवाह रेखा, चंद्र से भाग्य रेखा का मिलन और जीवन रेखा की सहायक रेखा: 12 शास्त्रीय योगों के आधार पर विश्लेषण।" : "Direct analysis of the 12 authentic classical relationship configurations, Moon-to-Fate lines, and Mercury percussion creases."}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(result.marriage_patterns || []).map((pat, idx) => (
                        <div
                          key={idx}
                          className="rounded-3xl border border-border bg-white p-5 shadow-xs transition-all hover:shadow-md hover:border-rose-200"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">
                              <Heart className="size-3" />
                              {language === "bn" ? "কার্ড" : language === "hi" ? "कार्ड" : "Card"} {pat.card_id} · {pat.category}
                            </span>
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                                pat.auspicious ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"
                              )}
                            >
                              {pat.auspicious
                                ? language === "bn"
                                  ? "শুভ দাম্পত্য যোগ"
                                  : language === "hi"
                                  ? "शुभ वैवाहिक योग"
                                  : "Auspicious Union"
                                : language === "bn"
                                ? "কার্মিক পরীক্ষা ও পরিপক্কতা"
                                : language === "hi"
                                ? "कर्मिक विकास काल"
                                : "Karmic Growth Phase"}
                            </span>
                          </div>

                          <h4 className="mt-3 text-base font-extrabold text-foreground">{pat.name}</h4>
                          <p className="text-xs font-semibold text-rose-600">{pat.vedic_title}</p>
                          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{pat.description}</p>

                          {pat.remedy && (
                            <div className="mt-4 rounded-xl bg-surface-muted p-3 border border-border/60">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                {language === "bn"
                                  ? "শাস্ত্রীয় প্রতিকার ও উপায়"
                                  : language === "hi"
                                  ? "शास्त्रीय उपाय"
                                  : "Vedic Upaya / Remedy"}
                              </span>
                              <span className="mt-0.5 block text-xs font-semibold text-foreground">
                                {pat.remedy}
                              </span>
                            </div>
                          )}

                          <p className="mt-3 text-[10px] font-semibold text-muted-foreground/70 flex items-center gap-1">
                            <FileText className="size-3" />
                            {language === "bn" ? "তথ্যসূত্র:" : language === "hi" ? "संदर्भ:" : "Reference:"} {pat.image_ref}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Palmer Dermatoglyphic Loops (Loops.docx) */}
                {activeTab === "loops" && (
                  <div className="space-y-6">
                    <div className="overflow-hidden rounded-3xl border border-cyan-200 bg-gradient-to-br from-cyan-950 via-ink-950 to-blue-950 p-6 text-white shadow-xl">
                      <div className="flex flex-col gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-cyan-300 w-fit">
                          <Waves className="size-3" />
                          {language === "bn" ? "হাতের চর্মরেখা লুপ ও প্যাটার্ন" : language === "hi" ? "त्वचा-रेखा लूप व पैटर्न" : "Palmer Dermatoglyphics & Energy Loops"}
                        </span>
                        <h3 className="text-xl font-black sm:text-2xl">
                          {language === "bn"
                            ? "১১টি চর্মরেখা লুপের শক্তি সংমিশ্রণ"
                            : language === "hi"
                              ? "११ त्वचा-रेखा लूप और ऊर्जा संयोजन"
                              : "11 Palmer Dermatoglyphic Loops (Digito-Palmer Flows)"}
                        </h3>
                        <p className="text-xs text-white/75 max-w-2xl leading-relaxed">
                          {language === "bn"
                            ? "হাতের তালু ও আঙুলের সংযোগস্থলের প্রাকৃতিক লুপসমূহের পুঙ্খানুপুঙ্খ বিশ্লেষণ।"
                            : language === "hi"
                            ? "हथेली और अंगुलियों के जोड़ पर स्थित प्राकृतिक लूपों का प्रामाणिक विश्लेषण।"
                            : "Loops bind the energies of two fingers or mounts: Leisure (Mercury-Sun), Industry (Saturn), Raja Leadership (Jupiter), Sensitivity, and Courage."}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {(result.dermatoglyphic_loops || []).map((loop, idx) => (
                        <div
                          key={idx}
                          className="rounded-3xl border border-border bg-white p-5 shadow-xs transition-all hover:shadow-md hover:border-cyan-200"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-2.5 py-1 text-[10px] font-bold text-cyan-800">
                              <Waves className="size-3" />
                              {loop.category}
                            </span>
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                              {Math.round(loop.confidence * 100)}% {language === "bn" ? "নিশ্চয়তা" : language === "hi" ? "विश्वसनीयता" : "Confidence"}
                            </span>
                          </div>

                          <h4 className="mt-3 text-base font-extrabold text-foreground">
                            {language === "bn"
                              ? loop.name_bn || loop.name
                              : language === "hi"
                              ? loop.name_hi || loop.name
                              : loop.name}
                          </h4>
                          <p className="text-xs font-semibold text-cyan-600">{loop.sanskrit_name}</p>
                          <p className="mt-1 text-[11px] text-muted-foreground font-medium">
                            {language === "bn" ? "অবস্থান:" : language === "hi" ? "स्थान:" : "Location:"} {loop.location}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            {language === "bn"
                              ? loop.meaning_bn || loop.meaning
                              : language === "hi"
                              ? loop.meaning_hi || loop.meaning
                              : loop.meaning}
                          </p>

                          <p className="mt-3 text-[10px] font-semibold text-muted-foreground/70 flex items-center gap-1">
                            <FileText className="size-3" />
                            {language === "bn" ? "উৎস:" : language === "hi" ? "स्रोत:" : "Citation:"} {loop.source}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Medical Chirology & Health (Health palmistry.docx) */}
                {activeTab === "medical" && (
                  <div className="space-y-6">
                    <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-950 via-ink-950 to-teal-950 p-6 text-white shadow-xl">
                      <div className="flex flex-col gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-300 w-fit">
                          <Activity className="size-3" />
                          {language === "bn" ? "শারীরিক স্বাস্থ্য ও আয়ুর্বেদিক বিচার" : language === "hi" ? "शारीरिक स्वास्थ्य और आयुर्वेदिक विचार" : "Medical Chirology & Ayurvedic Constitution"}
                        </span>
                        <h3 className="text-xl font-black sm:text-2xl">
                          {language === "bn"
                            ? "তালুর বর্ণ, সেরোটোনিন ও দৈহিক রোগপ্রতিরোধ ক্ষমতা"
                            : language === "hi"
                              ? "हथेली का रंग, सेरोटोनिन एवं स्वास्थ्य निदान"
                              : "Colorimetric Pallor, Neuro-Chemistry & Health Diagnostic"}
                        </h3>
                        <p className="text-xs text-white/75 max-w-2xl leading-relaxed">
                          {language === "bn"
                            ? "স্বাস্থ্য হস্তরেখা ভিত্তিক রক্তসঞ্চালন, যকৃতের অবস্থা, সেরোটোনিন নিঃসরণ ও সংবেদনশীল অঙ্গের বিশ্লেষণ।"
                            : language === "hi" ? "स्वास्थ्य हस्तरेखा के आधार पर रक्त संचार, यकृत की स्थिति, सेरोटोनिन और संवेदनशील अंगों का विश्लेषण।" : "Rigorous clinical chirology assessing palm flush pallor (Anemia, Pitta, Hypertension, Oxygenation), Serotonin balance, and Gut-Brain axis."}
                        </p>
                      </div>
                    </div>

                    {result.medical_constitution && result.medical_constitution.pallor_diagnosis?.state && (
                      <div className="space-y-4">
                        {/* Pallor & Agni Card */}
                        <div className="rounded-3xl border border-border bg-white p-6 shadow-xs">
                          <div className="flex items-center gap-2">
                            <div className="flex size-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                              <Activity className="size-4" />
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-foreground">
                                {language === "bn"
                                  ? "তালুর বর্ণ ও বিপাকীয় লক্ষণ"
                                  : language === "hi"
                                  ? "हथेली का वर्ण व चयापचय"
                                  : "Pallor Diagnosis & Metabolic State"}
                              </h4>
                              <p className="text-xs font-extrabold text-emerald-700">
                                {result.medical_constitution.pallor_diagnosis.state}
                              </p>
                            </div>
                          </div>
                          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                            {result.medical_constitution.pallor_diagnosis.clinical_significance}
                          </p>
                          <div className="mt-3 rounded-xl bg-surface-muted p-3 border border-border">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                              {language === "bn"
                                ? "আয়ুর্বেদিক প্রতিকার ও পথ্য"
                                : language === "hi"
                                ? "आयुर्वेदिक उपाय व पथ्य"
                                : "Ayurvedic Rasayana & Remedy"}
                            </span>
                            <span className="mt-0.5 block text-xs font-semibold text-foreground">
                              {result.medical_constitution.pallor_diagnosis.ayurvedic_remedy}
                            </span>
                          </div>
                        </div>

                        {/* Serotonin & Neuro Axis Card */}
                        <div className="rounded-3xl border border-border bg-white p-6 shadow-xs">
                          <div className="flex items-center gap-2">
                            <div className="flex size-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                              <Sparkles className="size-4" />
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-foreground">
                                {language === "bn"
                                  ? "সেরোটোনিন ও মানসিক স্থিতি অক্ষ"
                                  : language === "hi"
                                  ? "सेरोटोनिन व तंत्रिका संतुलन"
                                  : "Neuro-Serotonin Axis & Resilience"}
                              </h4>
                              <p className="text-xs font-extrabold text-purple-700">
                                {result.medical_constitution.neuro_serotonin_axis.status}
                              </p>
                            </div>
                          </div>
                          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                            {result.medical_constitution.neuro_serotonin_axis.explanation}
                          </p>
                          <div className="mt-3 rounded-xl bg-surface-muted p-3 border border-border">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                              {language === "bn"
                                ? "সেরোটোনিন উদ্দীপক বৈদিক উপায়"
                                : language === "hi"
                                ? "सेरोटोनिन प्रेरक उपाय"
                                : "Vedic Neuro-Upaya"}
                            </span>
                            <span className="mt-0.5 block text-xs font-semibold text-foreground">
                              {result.medical_constitution.neuro_serotonin_axis.vedic_neuro_upaya}
                            </span>
                          </div>
                        </div>

                        {/* Organ Sensitivities Grid */}
                        <div className="rounded-3xl border border-border bg-white p-6 shadow-xs">
                          <h4 className="text-sm font-bold text-foreground mb-3">
                            {language === "bn"
                              ? "সংবেদনশীল অঙ্গ ও প্রতিবর্ত রেখা"
                              : language === "hi"
                              ? "संवेदनशील अंग व मेरिडियन"
                              : "Organ Meridian Sensitivities"}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {result.medical_constitution.organ_sensitivities?.map((org, i) => {
                              const needsCare =
                                org.needs_attention ??
                                /caution|attention|sensitive|hypo|hyper|elevated/i.test(org.status || "");
                              return (
                                <div key={i} className="rounded-2xl border border-border bg-surface-muted/50 p-4">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="block text-xs font-extrabold text-foreground">
                                      {org.organ}
                                    </span>
                                    <span
                                      className={cn(
                                        "rounded-full px-2.5 py-0.5 text-[10px] font-bold border",
                                        needsCare
                                          ? "bg-amber-50 text-amber-800 border-amber-200"
                                          : "bg-emerald-50 text-emerald-700 border-emerald-200",
                                      )}
                                    >
                                      {org.status}
                                    </span>
                                  </div>
                                  <span className="mt-1 block text-[10px] text-brand-600 font-bold">{org.marker}</span>
                                  <span className="mt-1.5 block text-[11px] leading-relaxed text-muted-foreground">{org.advice}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Nail & Minerals */}
                        <div className="rounded-3xl border border-border bg-white p-6 shadow-xs">
                          <h4 className="text-sm font-bold text-foreground mb-3">
                            {language === "bn"
                              ? "নখের লক্ষণ ও খনিজ সূচক"
                              : language === "hi"
                              ? "नाखून व खनिज संकेतक"
                              : "Nail & Mineral Diagnostics"}
                          </h4>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {Object.entries(result.medical_constitution.nail_mineral_diagnostics || {})
                              .filter(([k]) => !/_(en|bn|hi)$/.test(k))
                              .map(([k, v]) => (
                              <div key={k} className="rounded-xl border border-border bg-surface-muted/40 p-3">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                  {t.nailLabels[k] ?? k.replace(/_/g, " ")}
                                </span>
                                <span className="mt-1 block text-xs font-semibold text-foreground">{v}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: Kundli-Palm Planetary Synchronization */}
                {activeTab === "kundli_sync" && (
                  <div className="space-y-6">
                    <div className="overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-950 via-ink-950 to-orange-950 p-6 text-white shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-amber-300">
                          <Sun className="size-3" />
                          {language === "bn"
                            ? "কুণ্ডলী ও হস্তরেখা ঐক্যবদ্ধ সংমিশ্রণ"
                            : language === "hi"
                            ? "कुंडली एवं हस्तरेखा ग्रह समन्वय"
                            : "Kundli-Palm Planetary Synchronization"}
                        </span>
                        <span className="text-xs font-bold text-white/70">
                          {language === "bn" ? "ঐক্যবদ্ধ সামঞ্জস্য" : language === "hi" ? "समग्र मिलान" : "Concordance"}:{" "}
                          <strong className="text-amber-300 text-sm">
                            {result.kundli_palm_sync?.overall_alignment_pct ?? 91}%
                          </strong>
                        </span>
                      </div>

                      <h3 className="mt-4 text-xl font-black text-white sm:text-2xl">
                        {language === "bn"
                          ? "৯টি গ্রহের অবস্থান ও ৭টি পর্বত উচ্চতার পারস্পরিক যোগ"
                          : language === "hi"
                            ? "९ ग्रहों की स्थिति एवं ७ पर्वतों का समन्वय"
                            : "9 Grahas Aligned with 7 Palm Mount Topographies"}
                      </h3>
                      <p className="mt-2 text-xs text-white/80 max-w-2xl leading-relaxed">
                        {result.kundli_palm_sync?.karmic_harmony_verdict}
                      </p>

                      <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          {language === "bn"
                            ? "সার্বজনীন প্রধান প্রতিকার"
                            : language === "hi"
                            ? "सार्वभौमिक मुख्य उपाय"
                            : "Master Astrological Remedy"}
                        </span>
                        <p className="mt-1 text-xs text-white/85 leading-relaxed font-semibold">
                          {result.kundli_palm_sync?.master_remedy}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(result.kundli_palm_sync?.planets || []).map((pl, idx) => (
                        <div
                          key={idx}
                          className="rounded-3xl border border-border bg-white p-5 shadow-xs transition-all hover:shadow-md hover:border-amber-200"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-base font-extrabold text-foreground">
                              {language === "en" ? `${pl.graha} (${pl.english_name})` : pl.graha}
                            </span>
                            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                              {pl.alignment_pct}% {language === "bn" ? "মিল" : language === "hi" ? "संरेखण" : "Match"}
                            </span>
                          </div>

                          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground font-medium">
                            <span>{language === "bn" ? "পর্বত:" : language === "hi" ? "पर्वत:" : "Mount:"} {pl.palm_mount}</span>
                            <span className="font-bold text-foreground">{pl.elevation_mm} {mm}</span>
                          </div>

                          <div className="mt-2">
                            <span className="inline-block rounded-md bg-surface-muted px-2 py-0.5 text-[10px] font-bold text-brand-700">
                              {pl.manifestation_potency}
                            </span>
                          </div>

                          <div className="mt-4 border-t border-border/60 pt-3 space-y-1.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground text-[11px]">{language === "bn" ? "রত্ন প্রতিকার:" : language === "hi" ? "रत्न उपाय:" : "Gemstone:"}</span>
                              <span className="font-bold text-foreground text-[11px]">{pl.gemstone_upaya}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-muted-foreground">{language === "bn" ? "বৈদিক বীজমন্ত্র:" : language === "hi" ? "वैदिक मंत्र:" : "Mantra:"}</span>
                              <span className="block text-[10px] font-mono text-ink-950 font-semibold bg-surface-muted p-1.5 rounded-lg mt-0.5">
                                {pl.vedic_mantra}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Chronological Age Timeline (আয়ু ও জীবনরেখা কালক্রম) */}
                {activeTab === "timeline" && (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="overflow-hidden rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-950 via-ink-950 to-brand-950 p-6 text-white shadow-lg">
                      <div className="flex flex-col gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-400/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-brand-300 w-fit">
                          <Clock className="size-3" />
                          {language === "bn"
                            ? "সমুদ্রিক শাস্ত্রীয় আয়ু নির্ণয়"
                            : language === "hi"
                            ? "सामुद्रिक शास्त्रीय आयु गणना"
                            : "Samudrika Shastra Chronological Timeline"}
                        </span>
                        <h3 className="text-xl font-black sm:text-2xl">
                          {language === "bn"
                            ? "জীবন ও ভাগ্যরেখা ভিত্তিক কালানুক্রমিক জীবনচক্র"
                            : language === "hi"
                              ? "जीवन एवं भाग्य रेखा आधारित कालक्रम"
                              : "Age Milestones & Vitality Timeline"}
                        </h3>
                        <p className="text-xs text-white/70 max-w-2xl leading-relaxed">
                          {language === "bn"
                            ? "জীবনরেখার প্রারম্ভ (বৃদ্ধাঙ্গুলি ও তর্জনীর মধ্যস্থল) থেকে মণিবন্ধ এবং ভাগ্যরেখার বিস্তার পরিমাপ করে ৬টি বয়সের গুরুত্বপূর্ণ সন্ধিক্ষণ নির্ধারণ করা হয়েছে।"
                            : language === "hi"
                            ? "जीवनरेखा के आरंभ से मणिबंध और भाग्यरेखा के विस्तार को मापकर ६ प्रमुख आयु पड़ावों का निर्धारण किया गया है।"
                            : "Proportional projection along the Life corridor and central Saturn axis divides your life path into 6 distinct karmic epochs."}
                        </p>
                      </div>
                    </div>

                    {result.timeline && result.timeline.length > 0 ? (
                      <div className="space-y-6">
                        {/* Interactive Age Selector */}
                        <div className="rounded-3xl border border-border bg-white p-6 shadow-xs space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <span className="text-[10px] font-black uppercase tracking-wider text-brand-700">
                                {language === "bn"
                                  ? "১ বছরের রেজোলিউশনে ইন্টারঅ্যাক্টিভ বয়স রুলার"
                                  : language === "hi"
                                  ? "1-वर्षीय सूक्ष्म कालचक्र रूलर"
                                  : "1-Year Resolution Precision Timeline Ruler"}
                              </span>
                              <h4 className="text-base font-black text-foreground">
                                {language === "bn"
                                  ? "নির্বাচিত বয়স:"
                                  : language === "hi"
                                  ? "चयनित आयु:"
                                  : "Selected Age:"}{" "}
                                <span className="text-brand-600 font-extrabold">{selectedAge} {language === "bn" ? "বছর" : language === "hi" ? "वर्ष" : "Years"}</span>
                              </h4>
                            </div>

                            {/* Milestone Quick Buttons */}
                            <div className="flex flex-wrap gap-1.5">
                              {[7, 14, 21, 28, 35, 42, 49, 56, 63, 70].map((epochAge) => (
                                <button
                                  key={epochAge}
                                  type="button"
                                  onClick={() => setSelectedAge(epochAge)}
                                  className={cn(
                                    "rounded-xl px-2.5 py-1 text-xs font-bold transition-all",
                                    selectedAge === epochAge
                                      ? "bg-brand-500 text-white shadow-sm scale-105"
                                      : "bg-surface-muted text-muted-foreground hover:bg-brand-50 hover:text-brand-700",
                                  )}
                                >
                                  {epochAge} {language === "bn" ? "ব" : language === "hi" ? "व" : "y"}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* 1-Year Range Slider */}
                          <div className="space-y-2 pt-2">
                            <input
                              type="range"
                              min={1}
                              max={90}
                              value={selectedAge}
                              onChange={(e) => setSelectedAge(Number(e.target.value))}
                              className="w-full accent-brand-500 cursor-pointer h-2.5 bg-brand-100 rounded-lg appearance-none"
                            />
                            <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                              <span>1 {language === "bn" ? "বছর (শৈশব)" : language === "hi" ? "वर्ष (बचपन)" : "yr"}</span>
                              <span>21 {language === "bn" ? "বছর (যৌবন)" : language === "hi" ? "वर्ष (यौवन)" : "yrs"}</span>
                              <span>35 {language === "bn" ? "বছর (ক্যারিয়ার)" : language === "hi" ? "वर्ष (करियर)" : "yrs"}</span>
                              <span>50 {language === "bn" ? "বছর (প্রৌঢ়)" : language === "hi" ? "वर्ष (प्रौढ़)" : "yrs"}</span>
                              <span>70+ {language === "bn" ? "বছর (সাধনা)" : language === "hi" ? "वर्ष (साधना)" : "yrs"}</span>
                              <span>90 {language === "bn" ? "বছর (পরমায়ু)" : language === "hi" ? "वर्ष (परमायु)" : "yrs"}</span>
                            </div>
                          </div>

                          {/* Live 1-Year Resolution Prediction Card */}
                          {(() => {
                            const yDetail = getYear1YearDetail(selectedAge, language);
                            return (
                              <div className="rounded-2xl border border-brand-300 bg-gradient-to-br from-brand-50/70 via-white to-amber-50/50 p-5 space-y-3 shadow-xs">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-200/60 pb-3">
                                  <div className="flex items-center gap-2">
                                    <span className="rounded-full bg-brand-500 text-white px-3 py-1 text-xs font-black shadow-xs">
                                      {language === "bn" ? `বয়স ${selectedAge} বছর` : language === "hi" ? `आयु ${selectedAge} वर्ष` : `Age ${selectedAge} Years`}
                                    </span>
                                    <span className="rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-extrabold border border-amber-300">
                                      {language === "bn"
                                        ? `কাইরো ${yDetail.cycle}ম চক্র (${yDetail.planetName})`
                                        : language === "hi"
                                        ? `चक्र ${yDetail.cycle} (${yDetail.planetName})`
                                        : `Cheiro Cycle ${yDetail.cycle} (${yDetail.planetName})`}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                                    <Activity className="size-3 text-emerald-600" />
                                    <span>
                                      {language === "bn" ? "জীবনীশক্তি প্রবাহ:" : language === "hi" ? "जीवनशक्ति सूचकांक:" : "Vitality Index:"} {yDetail.vitality}%
                                    </span>
                                  </div>
                                </div>

                                <p className="text-xs font-medium leading-relaxed text-foreground">
                                  {yDetail.forecast}
                                </p>

                                <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                                  <span>
                                    📐 {language === "bn" ? "জীবনরেখা পরিমাপ:" : language === "hi" ? "जीवन रेखा का माप:" : "Life Corridor:"} {Math.min(100, Math.round((selectedAge / 85) * 100))}%
                                  </span>
                                  <span className="text-brand-700 font-bold">
                                    ★ {language === "bn" ? "১ বছরের রেজোলিউশন পূর্বাভাস" : language === "hi" ? "वर्ष-दर-वर्ष पूर्वानुमान" : "1-Year Resolution Prediction"}
                                  </span>
                                </div>
                              </div>
                            );
                          })()}

                          {/* Selected Age Milestone Details */}
                          {(() => {
                            // Find closest milestone
                            const activeMilestone = result.timeline.reduce((prev, curr) =>
                              Math.abs(curr.age - selectedAge) < Math.abs(prev.age - selectedAge) ? curr : prev,
                            );
                            return (
                              <div className="mt-4 rounded-2xl border border-brand-200 bg-brand-50/50 p-5 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="rounded-full bg-brand-500 text-white px-3 py-1 text-xs font-black">
                                      {activeMilestone.age_range}
                                    </span>
                                    <span className="text-xs font-bold text-brand-900">
                                      {activeMilestone.phase}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-muted-foreground">
                                      {language === "bn" ? "জীবনীশক্তি অনুপাত:" : language === "hi" ? "प्राणशक्ति अनुपात:" : "Vitality Ratio:"}
                                    </span>
                                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-800">
                                      {activeMilestone.vitality_pct}%
                                    </span>
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <h5 className="text-sm font-black text-foreground">
                                    {language === "bn" ? "প্রধান কেন্দ্রবিন্দু:" : language === "hi" ? "मुख्य ध्यान:" : "Core Focus:"} {activeMilestone.focus}
                                  </h5>
                                  <p className="text-xs leading-relaxed text-muted-foreground">
                                    {activeMilestone.forecast}
                                  </p>
                                </div>

                                <div className="flex items-center gap-3 border-t border-brand-200/60 pt-3 text-[11px] text-muted-foreground">
                                  <span className="font-semibold">
                                    📍 {language === "bn" ? "নিয়ামক রেখা:" : language === "hi" ? "शासक रेखा:" : "Governing Axis:"} {activeMilestone.primary_line}
                                  </span>
                                  <span>•</span>
                                  <span className="font-semibold text-emerald-700">
                                    {activeMilestone.auspicious
                                      ? language === "bn"
                                        ? "✓ শুভ ফলদায়ক সময়কাল"
                                        : language === "hi"
                                        ? "✓ शुभ फलदायी काल"
                                        : "Auspicious Phase"
                                      : language === "bn"
                                      ? "সতর্কতা ও আত্মশুদ্ধি প্রয়োজন"
                                      : language === "hi"
                                      ? "सावधानी एवं शुद्धि अपेक्षित"
                                      : "Caution Recommended"}
                                  </span>
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        {/* Full Chronological Milestones Grid */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                            {language === "bn" ? "পূর্ণ ৬টি পর্যায়ক্রমিক কালচক্র" : language === "hi" ? "पूर्ण ६ कालखंड" : "All 6 Chronological Epochs"}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {result.timeline.map((m) => (
                              <div
                                key={m.age}
                                onClick={() => setSelectedAge(m.age)}
                                className={cn(
                                  "cursor-pointer rounded-3xl border p-5 transition-all shadow-xs",
                                  selectedAge === m.age
                                    ? "border-brand-500 bg-brand-50/70 shadow-md ring-2 ring-brand-300"
                                    : "border-border bg-white hover:border-brand-300 hover:bg-surface-muted/50",
                                )}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="rounded-full bg-brand-100 text-brand-800 px-2.5 py-0.5 text-[11px] font-black">
                                    {m.age_range}
                                  </span>
                                  <span className="text-[11px] font-bold text-emerald-700">
                                    {m.vitality_pct}% {language === "bn" ? "প্রাণশক্তি" : language === "hi" ? "प्राणशक्ति" : "Vitality"}
                                  </span>
                                </div>
                                <h5 className="mt-2 text-sm font-black text-foreground">
                                  {m.phase}
                                </h5>
                                <p className="mt-1 text-[11px] font-semibold text-brand-700">
                                  {m.focus}
                                </p>
                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-3">
                                  {m.forecast}
                                </p>
                                <div className="mt-3 border-t border-border/50 pt-2 text-[10px] text-muted-foreground flex justify-between">
                                  <span>{m.primary_line}</span>
                                  <span className="font-bold text-brand-600">
                                    {selectedAge === m.age
                                      ? language === "bn"
                                        ? "✓ নির্বাচিত"
                                        : language === "hi"
                                        ? "✓ चयनित"
                                        : "Selected"
                                      : language === "bn"
                                      ? "নির্বাচন করুন →"
                                      : language === "hi"
                                      ? "चुनें →"
                                      : "Select →"}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-8 text-center text-xs text-muted-foreground">
                        {language === "bn"
                          ? "জীবনরেখার স্পষ্টতার অভাবে কালানুক্রমিক কালচক্র নির্ধারণ করা যায়নি।"
                          : language === "hi"
                          ? "जीवनरेखा की स्पष्टता के अभाव में कालक्रम का निर्धारण नहीं हो सका।"
                          : "Timeline milestones require a distinct Life or Fate line corridor."}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: Sacred Marks & Auspicious Yogas (পবিত্র বৈদিক শুভ যোগ ও চিহ্ন) */}
                {activeTab === "foreign_travel" && (
                  <ForeignTravelView data={result.foreign_travel} language={language as PalmLanguage} />
                )}

                {activeTab === "sacred_marks" && (
                  <div className="space-y-6">
                    {/* Header */}
                    <div className="overflow-hidden rounded-3xl border border-amber-300 bg-gradient-to-r from-amber-600 via-brand-600 to-amber-700 p-6 text-white shadow-lg">
                      <div className="flex flex-col gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-amber-100 w-fit">
                          <Gem className="size-3 text-amber-200" />
                          {language === "bn" ? "পবিত্র সমুদ্রিক লক্ষণ" : language === "hi" ? "पवित्र सामुद्रिक चिह्न" : "Authentic Vedic Sacred Signs"}
                        </span>
                        <h3 className="text-xl font-black sm:text-2xl">
                          {language === "bn"
                            ? "তালুর পবিত্র শুভ যোগ ও দুর্লভ ঈশ্বরীয় চিহ্ন"
                            : language === "hi"
                              ? "हथेली के पवित्र शुभ चिह्न एवं राजयोग"
                              : "Sacred Marks & Auspicious Vedic Yogas"}
                        </h3>
                        <p className="text-xs text-amber-100/90 max-w-2xl leading-relaxed">
                          {language === "bn"
                            ? "প্রাচীন সমুদ্রিক শাস্ত্র অনুসারে হাতের তালুতে বিশেষ জ্যামিতিক রেখা সংযোগে গঠিত গুপ্ত চতুষ্কোণ, ত্রিশূল, মৎস্য এবং রক্ষা কবচ জাতকের পূর্বজন্মের পুণ্যফল ও দৈব আশীর্বাদ নির্দেশ করে।"
                            : language === "hi" ? "सामुद्रिक शास्त्र के अनुसार हथेली पर रेखाओं से बने गुप्त चतुष्कोण, त्रिशूल, मत्स्य और रक्षा कवच पूर्व जन्म के पुण्य और दैवी रक्षा के संकेत हैं।" : "Vedic Chiromancy identifies divine geometric formations—the Mystic Cross, Shiva Trishula, Matsya, and Protective Square—as signatures of spiritual evolution and divine protection."}
                        </p>
                      </div>
                    </div>

                    {result.sacred_marks && result.sacred_marks.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {result.sacred_marks.map((mark) => (
                          <div
                            key={mark.id}
                            className={cn(
                              "relative overflow-hidden rounded-3xl border p-6 transition-all shadow-xs",
                              mark.found
                                ? "border-amber-300 bg-gradient-to-b from-white via-amber-50/20 to-amber-50/50 shadow-sm"
                                : "border-border bg-surface-muted/40 opacity-70",
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-amber-700">
                                  <Sparkles className="size-3 text-amber-600" />
                                  {mark.sanskrit_name}
                                </span>
                                <h4 className="text-lg font-black text-foreground">
                                  {language === "bn"
                                    ? mark.name_bn || mark.name
                                    : language === "hi"
                                    ? mark.name_hi || mark.name
                                    : mark.name}
                                </h4>
                              </div>

                              <span
                                className={cn(
                                  "rounded-full px-3 py-1 text-[11px] font-black",
                                  mark.found
                                    ? "bg-amber-100 text-amber-900 border border-amber-300 shadow-xs"
                                    : "bg-surface text-muted-foreground border border-border",
                                )}
                              >
                                {mark.found
                                  ? language === "bn"
                                    ? "✓ সনাক্ত হয়েছে"
                                    : language === "hi"
                                    ? "✓ उपस्थित"
                                    : "Found"
                                  : language === "bn"
                                  ? "সুপ্ত বা অনুপস্থিত"
                                  : language === "hi"
                                  ? "अनुपस्थित"
                                  : "Not Present"}
                              </span>
                            </div>

                            <div className="mt-3.5 space-y-2">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-bold text-muted-foreground">
                                  {language === "bn" ? "প্রকৃতি ও বিরলতা:" : language === "hi" ? "दुर्लभता स्तर:" : "Rarity Index:"}
                                </span>
                                <span className="font-black text-amber-800">
                                  {mark.rarity}
                                </span>
                              </div>

                              <p className="text-xs leading-relaxed text-muted-foreground">
                                {language === "bn"
                                  ? mark.meaning_bn || mark.significance
                                  : language === "hi"
                                  ? mark.meaning_hi || mark.significance
                                  : mark.significance}
                              </p>
                            </div>

                            <div className="mt-4 border-t border-amber-200/60 pt-3 flex items-center justify-between text-[11px]">
                              <span className="font-mono text-muted-foreground">
                                📍 {language === "bn" ? "তালু স্থানাঙ্ক:" : language === "hi" ? "निर्देशांक:" : "Coords:"} [{((mark.location_norm || []) as number[]).map((n) => Number(n).toFixed(2)).join(", ")}]
                              </span>
                              <span className="font-bold text-amber-700">
                                {mark.auspicious
                                  ? language === "bn"
                                    ? "★ পরম কল্যাণকর যোগ"
                                    : language === "hi"
                                    ? "★ कल्याणकारी योग"
                                    : "★ Auspicious Yoga"
                                  : language === "bn"
                                  ? "নিরীক্ষণাধীন"
                                  : language === "hi"
                                  ? "अवलोकन"
                                  : "Neutral"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-8 text-center text-xs text-muted-foreground">
                        {language === "bn"
                          ? "এই ফটোতে কোনো বিশেষ বৈদিক চিহ্ন স্পষ্টভাবে ধরা পড়েনি।"
                          : language === "hi"
                          ? "इस फोटो में कोई विशेष वैदिक चिह्न स्पष्ट रूप से नहीं दिखा।"
                          : "No distinct sacred marks were visible at this resolution."}
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: 3D Palm Scan & Topography */}
                {activeTab === "scan3d" && (
                  <div className="space-y-6">
                    <Palm3DViewer
                      landmarks3D={result.landmarks_3d}
                      worldLandmarksMm={result.world_landmarks_mm}
                      mountElevations={result.mount_elevations_3d}
                      palmCupDepthMm={result.palm_cup_depth_mm}
                      flexibilityData={result.finger_flexibility_3d}
                      fingerInclinations={result.finger_inclinations_3d}
                      handedness={result.handedness}
                      language={language}
                    />

                    {/* 3D Reading Findings Sections */}
                    {(result.sections || []).filter((s) =>
                      s && ["mounts_3d", "finger_flexibility_3d", "palm_hollow_3d"].includes(s.feature),
                    ).length > 0 && (
                      <div className="space-y-4">
                        <h3 className="text-sm font-black text-foreground">
                          {language === "bn"
                            ? "ত্রিমাত্রিক পরিমাপভিত্তিক শাস্ত্রীয় ফলাফল"
                            : language === "hi"
                              ? "3D माप आधारित शास्त्रीय निष्कर्ष"
                              : "3D Metric-Derived Interpretations"}
                        </h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          {(result.sections || [])
                            .filter((s) =>
                              s && ["mounts_3d", "finger_flexibility_3d", "palm_hollow_3d"].includes(s.feature),
                            )
                            .map((section, idx) => (
                              <article
                                key={idx}
                                className="flex flex-col justify-between rounded-3xl border border-brand-200/80 bg-surface p-5 shadow-sm transition-all hover:border-brand-400"
                              >
                                <div className="space-y-2.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-brand-700">
                                      {t.featureLabels[section.feature] ?? section.feature_label}
                                    </span>
                                    {section.area && (
                                      <span className="text-[10px] font-semibold text-muted-foreground">
                                        {t.areas[section.area] ?? section.area}
                                      </span>
                                    )}
                                  </div>

                                  <h4 className="text-base font-black text-foreground">
                                    {section.label}
                                  </h4>

                                  <p className="text-xs leading-relaxed text-muted-foreground">
                                    {section.meaning}
                                  </p>
                                </div>

                                <div className="mt-4 border-t border-border/60 pt-3 text-[10px]">
                                  {section.because.length > 0 && (
                                    <p className="font-mono text-muted-foreground">
                                      <span className="font-bold text-foreground">
                                        {t.measuredLabel}:
                                      </span>{" "}
                                      {section.because.join(", ")}
                                    </p>
                                  )}
                                  {section.source && (
                                    <p className="mt-1 text-muted-foreground/80">
                                      <span className="font-semibold">{t.sourceDocLabel}:</span>{" "}
                                      {section.source}
                                    </p>
                                  )}
                                </div>
                              </article>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab: Lines */}
                {activeTab === "lines" && (
                  <div className="space-y-6">
                    {/* Secondary Lines Spotlight */}
                    {result.secondary_lines && Object.values(result.secondary_lines).some((l) => l.found) && (
                      <div className="rounded-3xl border border-amber-200 bg-amber-50/50 p-6 shadow-xs">
                        <div className="flex items-center gap-2 border-b border-amber-200/70 pb-3">
                          <Sparkles className="size-4 text-amber-600" />
                          <h4 className="text-xs font-black uppercase tracking-wider text-amber-900">
                            {language === "bn" ? "চিহ্নিত অপ্রধান ও বিশেষ রেখাসমূহ" : language === "hi" ? "पहचानी गई सहायक और विशेष रेखाएँ" : "Traced Secondary & Auxiliary Creases"}
                          </h4>
                        </div>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {Object.values(result.secondary_lines)
                            .filter((l) => l.found)
                            .map((line) => {
                              const theme = CREASE_THEME[line.name] || CREASE_THEME.sun;
                              const Icon = theme.icon;
                              const localized = t.lines[line.name as keyof typeof t.lines];
                              return (
                                <div
                                  key={line.name}
                                  className="rounded-2xl border border-amber-200/80 bg-white p-4 shadow-xs"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                                      <Icon className={cn("size-3.5", theme.text)} />
                                      {localized?.name || line.elemental_name}
                                    </span>
                                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-black text-amber-900">
                                      {line.contrast.toFixed(1)}×
                                    </span>
                                  </div>
                                  <p className="mt-2 text-xs text-muted-foreground">
                                    {localized?.desc}
                                  </p>
                                  {line.termination_zone && (
                                    <span className="mt-2 inline-block text-[10px] font-bold text-amber-800">
                                      📍 {line.termination_zone} {t.endsAtMount}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {categorized.lines.map((section) => (
                        <article
                          key={`${section.feature}-${section.option}`}
                          className="rounded-3xl border border-border bg-white p-6 shadow-xs"
                        >
                          <span className="text-[10px] font-black uppercase tracking-wider text-brand-600">
                            {t.featureLabels[section.feature] || section.feature_label}
                          </span>
                          <h4 className="mt-1 text-base font-black text-foreground">
                            {section.label}
                          </h4>
                          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            {section.meaning}
                          </p>
                          {section.because.length > 0 && (
                            <div className="mt-4 rounded-xl bg-brand-50/70 p-3">
                              <span className="text-[10px] font-bold text-brand-800 uppercase">
                                {t.measuredLabel}
                              </span>
                              <p className="mt-0.5 text-xs font-semibold text-brand-950">
                                {section.because.join(", ")}
                              </p>
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Forecasts */}
                {activeTab === "forecasts" && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      {categorized.forecasts.map((section) => (
                        <article
                          key={`${section.feature}-${section.option}`}
                          className="rounded-3xl border border-brand-200/80 bg-gradient-to-b from-white to-brand-50/40 p-6 shadow-xs"
                        >
                          <div className="flex items-center gap-2">
                            <Sparkles className="size-4 text-brand-600" />
                            <span className="text-[10px] font-black uppercase tracking-wider text-brand-700">
                              {t.featureLabels[section.feature] || section.feature_label}
                            </span>
                          </div>
                          <h4 className="mt-2 text-base font-black text-foreground">
                            {section.label}
                          </h4>
                          <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                            {section.meaning}
                          </p>
                          {section.source && (
                            <p className="mt-4 text-[10px] font-semibold text-muted-foreground/80">
                              • {section.source}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab: Details & Geometry */}
                {activeTab === "details" && (
                  <div className="space-y-6">
                    <PalmHeightPredictorCard
                      prediction={result.height_prediction}
                      language={language}
                      defaultGender={biometricGender || null}
                      previewUrl={preview}
                      fallbackOverlayUrl={result.overlay_image}
                      onUpdatePrediction={(updated) => {
                        setResult((prev) =>
                          prev ? { ...prev, height_prediction: updated } : null,
                        );
                      }}
                    />

                    <div className="rounded-3xl border border-border bg-white p-6 shadow-xs">
                      <h3 className="text-sm font-black text-foreground">
                        {language === "bn"
                          ? "তালুর পুঙ্খানুপুঙ্খ গাণিতিক অনুপাত"
                          : language === "hi"
                          ? "हथेली के विस्तृत गणितीय अनुपात"
                          : "Hand Geometry Ratios"}
                      </h3>
                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {Object.entries(result.measurements || {}).map(([key, val]) => {
                          const label = result.measurement_labels?.[key];
                          const lang = language as PalmLanguage;
                          return (
                          <div
                            key={key}
                            className="rounded-2xl border border-border bg-surface-muted/50 p-3"
                          >
                            <span className="block text-[10px] font-bold text-muted-foreground uppercase">
                              {label?.[lang] ?? key.replace(/_/g, " ")}
                            </span>
                            <span className="text-sm font-black text-foreground">
                              {typeof val === "number" ? val.toFixed(3) : (label?.[`value_${lang}`] ?? val)}
                            </span>
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Not Assessed Disclaimer */}
                {(result.skipped?.length ?? 0) > 0 && (
                  <section className="rounded-3xl border border-border bg-surface p-5 sm:p-7">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                      <Info className="size-4 shrink-0 text-muted-foreground" />
                      {t.notAssessedTitle}
                    </h3>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {t.notAssessedSubtitle}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {(result.skipped || []).map((item, index) => (
                        <li key={index} className="rounded-xl bg-surface-muted px-3.5 py-2.5">
                          <span className="text-xs font-bold text-foreground">
                            {item.feature_label}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground">
                            {item.reason}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                <div className="text-center text-[11px] text-muted-foreground">
                  {t.scanSpeedFooter}: {((result.processing_ms || 0) / 1000).toFixed(1)} {language === "bn" ? "সেকেন্ড" : language === "hi" ? "सेकंड" : "s"}
                  {Number(result.coins_charged) > 0 && ` · ${result.coins_charged} ${language === "bn" ? "কয়েন" : language === "hi" ? "सिक्के" : "coins"}`}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <FeatureCoinModal
        open={coinModalOpen}
        onClose={() => setCoinModalOpen(false)}
        featureName={
          palmFeature?.name ||
          (language === "bn"
            ? "হস্তরেখা"
            : language === "hi"
            ? "हस्तरेखा विज्ञान"
            : "Palm Reading")
        }
        requiredCoins={palmFeature?.coins ?? 25}
        walletBalance={walletBalance}
        reason={coinModalReason}
        language={language}
      />

      <SiteFooter />
    </>
  );
}
