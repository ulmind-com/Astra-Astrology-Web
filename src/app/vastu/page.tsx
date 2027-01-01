"use client";

import * as React from "react";
import Link from "next/link";
import {
  Compass,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  Home,
  Layers,
  Flame,
  Shield,
  Languages,
  RotateCcw,
  Info,
  ChevronDown,
  ChevronUp,
  MapPin,
  Sliders,
  Check,
  Award,
  Activity,
  Calculator,
  Sun,
  Printer,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui";
import { FeaturePdfButton } from "@/components/reports/feature-pdf-button";
import { endpoints } from "@/lib/api/endpoints";
import { vastuApi } from "@/lib/api";
import { useLanguage } from "@/providers/language-provider";
import { useFeaturePricing } from "@/hooks/use-feature-pricing";
import {
  FeatureCoinBadge,
  FeatureDisabledAlert,
  FeatureCoinModal,
} from "@/components/astrology/feature-pricing-banner";
import { VastuCompass } from "@/components/vastu/vastu-compass";
import { MedicalVastu } from "@/components/vastu/medical-vastu";
import { AstroVastu } from "@/components/vastu/astro-vastu";
import { AyadiShadvarga } from "@/components/vastu/ayadi-shadvarga";
import type {
  DevtaInfo,
  PadaInfo,
  VastuAuditResponse,
  VastuGoalChecklist,
  VastuRemedyItem,
  VastuTherapyItem,
  VastuZoneInfo,
} from "@/types/vastu";
import type { AstrologyLanguage } from "@/types";
import { VASTU_I18N } from "@/lib/vastu-translations";
import { pick } from "@/lib/pick-language";

export default function VastuPage() {
  const { getFeature, checkAccess, walletBalance, refresh: refreshWallet } = useFeaturePricing();
  const vastuFeature = getFeature("vastu");
  const [coinModalOpen, setCoinModalOpen] = React.useState(false);
  const [coinModalReason, setCoinModalReason] = React.useState<"unauthorized" | "insufficient_coins" | "disabled">("insufficient_coins");

  const { language, setLanguage } = useLanguage();
  const t = VASTU_I18N[language] || VASTU_I18N.en;
  const [entranceDegree, setEntranceDegree] = React.useState<number>(335.0);
  const [currentPada, setCurrentPada] = React.useState<PadaInfo | null>(null);
  const [propertyType, setPropertyType] = React.useState<"residential" | "commercial" | "industrial">("residential");
  const [activeTab, setActiveTab] = React.useState<"compass" | "medical" | "astrovastu" | "ayadi" | "audit" | "zones" | "remedies">("compass");


  // Placement selections covering residential, commercial, industrial & 100-pt plan rooms
  const [placements, setPlacements] = React.useState<Record<string, string>>({
    kitchen: "SE",
    master_bed: "SW",
    toilet: "SSW",
    puja_room: "NE",
    underground_water: "N",
    overhead_tank: "W",
    locker: "N",
    staircase: "S",
    living_room: "N",
    dining: "W",
    children_bed: "NW",
    guest_bed: "NW",
    bathroom: "E",
    owner_cabin: "SW",
    accounts_cash: "N",
    conference: "E",
    reception: "SE",
    sales_marketing: "NW",
    machinery: "S",
    raw_material: "S",
    finished_goods: "NW",
    generator: "SE",
  });
  const [cuts, setCuts] = React.useState<string[]>([]);
  const [extensions, setExtensions] = React.useState<string[]>([]);
  const [focusGoal, setFocusGoal] = React.useState<string>("");
  const [zoneColors, setZoneColors] = React.useState<Record<string, string>>({});
  const [selectedGridZone, setSelectedGridZone] = React.useState<string>("NE");
  const [plotShape, setPlotShape] = React.useState<string>("rectangle");
  const [plotSlope, setPlotSlope] = React.useState<string>("ne_low");
  const [showExtendedRooms, setShowExtendedRooms] = React.useState<boolean>(false);
  const [centreOpen, setCentreOpen] = React.useState<boolean | null>(true);

  const [auditLoading, setAuditLoading] = React.useState(false);
  const [auditResult, setAuditResult] = React.useState<VastuAuditResponse | null>(null);
  const [allZones, setAllZones] = React.useState<VastuZoneInfo[]>([]);
  const [allDevtas, setAllDevtas] = React.useState<DevtaInfo[]>([]);
  const [allTherapies, setAllTherapies] = React.useState<VastuTherapyItem[]>([]);
  const [allGoals, setAllGoals] = React.useState<VastuGoalChecklist[]>([]);
  const [devtaLayerFilter, setDevtaLayerFilter] = React.useState<"all" | "center" | "inner" | "intermediate" | "outer">("all");
  const [allRemedies, setAllRemedies] = React.useState<VastuRemedyItem[]>([]);
  const [selectedRemedyCat, setSelectedRemedyCat] = React.useState<string>("all");
  const [selectedRemedyZone, setSelectedRemedyZone] = React.useState<string>("all");
  const [remedySearch, setRemedySearch] = React.useState<string>("");

  // Fetch localized compass pada, zones, devtas, therapies, goals & remedies whenever language changes
  React.useEffect(() => {
    vastuApi.resolveDegree(entranceDegree, language).then((res) => {
      if (res) setCurrentPada(res);
    }).catch(() => {});
    vastuApi.getZones(language).then((res) => {
      if (res) setAllZones(res);
    }).catch(() => {});
    vastuApi.getRemedies(undefined, language).then((res) => {
      if (res) setAllRemedies(res);
    }).catch(() => {});
    vastuApi.getDevtas(language).then((res) => {
      if (res) setAllDevtas(res);
    }).catch(() => {});
    vastuApi.getTherapies(language).then((res) => {
      if (res) setAllTherapies(res);
    }).catch(() => {});
    vastuApi.getGoals(language).then((res) => {
      if (res) setAllGoals(res);
    }).catch(() => {});
  }, [language]);

  const handleDegreeChange = async (deg: number) => {
    setEntranceDegree(deg);
    try {
      const res = await vastuApi.resolveDegree(deg, language);
      if (res) setCurrentPada(res);
    } catch {}
  };

  const roomsForType = React.useMemo(() => {
    const residential = [
      { id: "kitchen", label: t.roomKitchen },
      { id: "master_bed", label: t.roomMasterBed },
      { id: "toilet", label: t.roomToilet },
      { id: "puja_room", label: t.roomPuja },
      { id: "underground_water", label: t.roomBorewell },
      { id: "overhead_tank", label: t.roomOverheadTank },
      { id: "locker", label: t.roomCashLocker },
      { id: "staircase", label: t.roomStaircase },
      { id: "living_room", label: language === "bn" ? "লিভিং রুম (Living Room)" : language === "hi" ? "लिविंग रूम" : "Living Room" },
      { id: "dining", label: language === "bn" ? "ডাইনিং (Dining Area)" : language === "hi" ? "डाइनिंग" : "Dining Area" },
      { id: "children_bed", label: language === "bn" ? "শিশুদের ঘর (Children Bed)" : language === "hi" ? "बच्चों का कक्ष" : "Children Bedroom" },
      { id: "guest_bed", label: language === "bn" ? "অতিথি কক্ষ (Guest Bed)" : language === "hi" ? "अतिथि कक्ष" : "Guest Bedroom" },
      { id: "bathroom", label: language === "bn" ? "বাথরুম (Bathroom)" : language === "hi" ? "बाथरूम" : "Bathroom" },
    ];
    const commercial = [
      { id: "owner_cabin", label: language === "bn" ? "মালিক / এমডি কেবিন" : language === "hi" ? "मालिक / एमडी केबिन" : "Owner / MD Cabin" },
      { id: "accounts_cash", label: language === "bn" ? "হিসাব ও ক্যাশ কাউন্টার" : language === "hi" ? "हिसाब व कैश काउंटर" : "Accounts & Cash Counter" },
      { id: "conference", label: language === "bn" ? "কনফারেন্স / মিটিং রুম" : language === "hi" ? "मीटिंग / कॉन्फ़्रेंस रूम" : "Conference Room" },
      { id: "reception", label: language === "bn" ? "রিসেপশন / ফ্রন্ট ডেস্ক" : language === "hi" ? "रिसेप्शन / फ़्रंट डेस्क" : "Reception" },
      { id: "sales_marketing", label: language === "bn" ? "সেলস ও মার্কেটিং" : language === "hi" ? "सेल्स व मार्केटिंग" : "Sales & Marketing" },
      { id: "locker", label: t.roomCashLocker },
      { id: "toilet", label: t.roomToilet },
      { id: "puja_room", label: t.roomPuja },
      { id: "kitchen", label: language === "bn" ? "প্যান্ট্রি / কিচেন" : language === "hi" ? "पैंट्री / रसोई" : "Pantry / Kitchen" },
      { id: "staircase", label: t.roomStaircase },
      { id: "generator", label: language === "bn" ? "ইনভার্টার / জেনারেটর" : language === "hi" ? "इन्वर्टर / जनरेटर" : "Generator / Inverter" },
    ];
    const industrial = [
      { id: "owner_cabin", label: language === "bn" ? "মালিক / ডিরেক্টর অফিস" : language === "hi" ? "मालिक / निदेशक कक्ष" : "Owner Office" },
      { id: "accounts_cash", label: language === "bn" ? "হিসাব ও বিলিং বিভাগ" : language === "hi" ? "लेखा व बिलिंग विभाग" : "Accounts & Finance" },
      { id: "machinery", label: language === "bn" ? "ভারী মেশিনারি ও প্ল্যান্ট" : language === "hi" ? "भारी मशीनरी / प्लांट" : "Heavy Machinery" },
      { id: "raw_material", label: language === "bn" ? "কাঁচামাল গুদাম (Raw Material)" : language === "hi" ? "कच्चा माल भंडार" : "Raw Material Store" },
      { id: "finished_goods", label: language === "bn" ? "প্রস্তুত পণ্য / ডিসপ্যাচ" : language === "hi" ? "तैयार माल / डिस्पैच" : "Finished Goods / Dispatch" },
      { id: "generator", label: language === "bn" ? "বৈদ্যুতিক প্যানেল / জেনারেটর" : language === "hi" ? "जनरेटर / विद्युत पैनल" : "Generator / Panel" },
      { id: "reception", label: language === "bn" ? "রিসেপশন / গেট" : language === "hi" ? "रिसेप्शन" : "Reception" },
      { id: "toilet", label: t.roomToilet },
      { id: "kitchen", label: language === "bn" ? "ক্যান্টিন / কিচেন" : language === "hi" ? "कैंटीन / रसोई" : "Canteen / Kitchen" },
      { id: "underground_water", label: t.roomBorewell },
      { id: "overhead_tank", label: t.roomOverheadTank },
      { id: "locker", label: t.roomCashLocker },
    ];
    return propertyType === "commercial" ? commercial : propertyType === "industrial" ? industrial : residential;
  }, [propertyType, language, t]);

  const extendedHouseholdRooms = React.useMemo(() => [
    { id: "dustbin", label: language === "bn" ? "ডাস্টবিন (Dustbin)" : language === "hi" ? "कूड़ादान (Dustbin)" : "Dustbin" },
    { id: "washing_machine", label: language === "bn" ? "ওয়াশিং মেশিন" : language === "hi" ? "वॉशिंग मशीन" : "Washing Machine" },
    { id: "study_room", label: language === "bn" ? "পড়ার ঘর / স্টাডি" : language === "hi" ? "अध्ययन कक्ष" : "Study Room / Desk" },
    { id: "septic_tank", label: language === "bn" ? "সেপটিক ট্যাংক" : language === "hi" ? "सेप्टिक टैंक" : "Septic Tank" },
    { id: "inverter", label: language === "bn" ? "ইনভার্টার / UPS" : language === "hi" ? "इन्वर्टर / UPS" : "Inverter / UPS" },
    { id: "mirror", label: language === "bn" ? "বড় আয়না (Mirror)" : language === "hi" ? "बड़ा दर्पण" : "Dressing / Wall Mirror" },
    { id: "medicine_box", label: language === "bn" ? "ওষুধের বাক্স (Medicine)" : language === "hi" ? "दवाई बॉक्स" : "Medicine Box" },
    { id: "bar", label: language === "bn" ? "বার / পানীয়" : language === "hi" ? "होम बार" : "Home Bar" },
    { id: "aquarium", label: language === "bn" ? "অ্যাকোয়ারিয়াম" : language === "hi" ? "एक्वेरियम" : "Aquarium / Fountain" },
    { id: "shoe_rack", label: language === "bn" ? "জুতোর র‍্যাক" : language === "hi" ? "शू रैक" : "Shoe Rack" },
    { id: "servant_room", label: language === "bn" ? "সার্ভেন্ট রুম" : language === "hi" ? "सेवक कक्ष" : "Servant Quarter" },
    { id: "store_room", label: language === "bn" ? "স্টোর রুম" : language === "hi" ? "स्टोर रूम" : "Heavy Store Room" },
    { id: "family_photos", label: language === "bn" ? "পারিবারিক ছবি" : language === "hi" ? "पारिवारिक चित्र" : "Family / Ancestor Photos" },
    { id: "ac_cooler", label: language === "bn" ? "এসি / কুলার" : language === "hi" ? "एसी / कूलर" : "AC / Cooler" },
    { id: "shaft", label: language === "bn" ? "শ্যাফট / ওপেন ডাক্ট" : language === "hi" ? "शाफ़्ट / डक्ट" : "Open Shaft / Duct" },
    { id: "drain_pipes", label: language === "bn" ? "ড্রেন পাইপ / নর্দমা" : language === "hi" ? "ड्रेन पाइप / नाली" : "Drain Pipes & Sewer" },
    { id: "crockery", label: language === "bn" ? "ক্রকারি ও বাসনপত্র" : language === "hi" ? "क्रॉकरी व बर्तन" : "Crockery / Pantry Units" },
    { id: "pet_place", label: language === "bn" ? "পোষ্য প্রাণীর স্থান" : language === "hi" ? "पालतू पशु स्थान" : "Pet House / Corner" },
    { id: "security_room", label: language === "bn" ? "নিরাপত্তা কক্ষ / গার্ড" : language === "hi" ? "सुरक्षा / गार्ड रूम" : "Security Guard Room" },
    { id: "tv_music", label: language === "bn" ? "টিভি ও বিনোদন" : language === "hi" ? "टीवी व मनोरंजन" : "TV / Entertainment Lounge" },
    { id: "plants", label: language === "bn" ? "ইনডোর গাছপালা" : language === "hi" ? "इनडोर पौधे" : "Indoor Plants & Planters" },
    { id: "heater", label: language === "bn" ? "গিজার / হিটার" : language === "hi" ? "हीटर / गीज़र" : "Heater / Geyser" },
  ], [language]);

  // Only the rooms of the chosen property type are audited, so only those are shown.
  const roomNames = new Map([...roomsForType, ...extendedHouseholdRooms].map((r) => [r.id, r.label]));

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();

    const access = checkAccess("vastu");
    if (!access.allowed) {
      if (access.reason === "disabled") {
        toast.error(t.featureDisabled);
        return;
      }
      setCoinModalReason(access.reason || "insufficient_coins");
      setCoinModalOpen(true);
      return;
    }

    const activePlacements: Record<string, string> = {};
    for (const r of roomsForType) {
      if (placements[r.id]) activePlacements[r.id] = placements[r.id];
    }
    if (showExtendedRooms) {
      for (const er of extendedHouseholdRooms) {
        if (placements[er.id]) activePlacements[er.id] = placements[er.id];
      }
    }

    setAuditLoading(true);
    try {
      const res = await vastuApi.audit({
        property_type: propertyType,
        main_entrance_degree: entranceDegree,
        placements: activePlacements,
        language,
        cuts,
        extensions,
        focus_goal: focusGoal || null,
        zone_colors: zoneColors,
        plot_shape: plotShape || null,
        plot_slope: plotSlope || null,
        centre_open: centreOpen,
      });
      if (res) {
        setAuditResult(res);
        if (vastuFeature && vastuFeature.coins > 0) {
          refreshWallet();
          toast.success(t.coinsDeducted(vastuFeature.coins));
        }
        toast.success(t.auditSuccess);
      }
    } catch (err: any) {
      if (err?.code === "insufficient_coins") {
        setCoinModalReason("insufficient_coins");
        setCoinModalOpen(true);
      } else if (err?.code === "authentication_required" || err?.status === 401) {
        setCoinModalReason("unauthorized");
        setCoinModalOpen(true);
      } else {
        toast.error(err?.message || (err instanceof Error ? err.message : "Failed to generate Vastu audit."));
      }
    } finally {
      setAuditLoading(false);
    }
  };

  const ZONES_LIST = [
    { code: "N", bn: "North (উত্তর - কুবের)", en: "North (N - Wealth & Growth)", hi: "उत्तर (कुबेर)" },
    { code: "NNE", bn: "NNE (উত্তর-উত্তর-পূর্ব - স্বাস্থ্য)", en: "NNE (Health & Healing)", hi: "उत्तर-उत्तर-पूर्व (स्वास्थ्य)" },
    { code: "NE", bn: "NE (উত্তর-পূর্ব - ঈশান / স্বচ্ছতা)", en: "NE (Clarity & Spiritual)", hi: "ईशान (उत्तर-पूर्व)" },
    { code: "ENE", bn: "ENE (পূর্ব-উত্তর-পূর্ব - আনন্দ)", en: "ENE (Fun & Recreation)", hi: "पूर्व-उत्तर-पूर्व (आनंद)" },
    { code: "E", bn: "East (পূর্ব - সামাজিক সংযোগ)", en: "East (E - Social Connections)", hi: "पूर्व (सामाजिक संबंध)" },
    { code: "ESE", bn: "ESE (পূর্ব-দক্ষিণ-পূর্ব - মন্থন)", en: "ESE (Churning & Anxiety)", hi: "पूर्व-दक्षिण-पूर्व (मंथन)" },
    { code: "SE", bn: "SE (দক্ষিণ-পূর্ব - অগ্নি / তারল্য)", en: "SE (Cash Flow & Fire)", hi: "आग्नेय (दक्षिण-पूर्व / अग्नि)" },
    { code: "SSE", bn: "SSE (দক্ষিণ-দক্ষিণ-পূর্ব - আত্মবিশ্বাস)", en: "SSE (Power & Confidence)", hi: "दक्षिण-दक्षिण-पूर्व (शक्ति)" },
    { code: "S", bn: "South (দক্ষিণ - যশ ও খ্যাতি)", en: "South (S - Fame & Relaxation)", hi: "दक्षिण (यश एवं ख्याति)" },
    { code: "SSW", bn: "SSW (দক্ষিণ-দক্ষিণ-পশ্চিম - বিসর্জন)", en: "SSW (Disposal & Waste)", hi: "दक्षिण-दक्षिण-पश्चिम (विसर्जन)" },
    { code: "SW", bn: "SW (দক্ষিণ-পশ্চিম - নৈঋত / সম্পর্ক)", en: "SW (Relationships & Skills)", hi: "नैऋत्य (दक्षिण-पश्चिम / स्थायित्व)" },
    { code: "WSW", bn: "WSW (পশ্চিম-দক্ষিণ-পশ্চিম - বিদ্যা)", en: "WSW (Knowledge & Studies)", hi: "पश्चिम-दक्षिण-पश्चिम (विद्या)" },
    { code: "W", bn: "West (পশ্চিম - বরুণ / প্রাপ্তি)", en: "West (W - Gains & Profits)", hi: "पश्चिम (प्राप्ति एवं लाभ)" },
    { code: "WNW", bn: "WNW (পশ্চিম-উত্তর-পশ্চিম - বিষাদ)", en: "WNW (Depression & Detox)", hi: "पश्चिम-उत्तर-पश्चिम (रुदन/डिटॉक्स)" },
    { code: "NW", bn: "NW (উত্তর-পশ্চিম - বায়ু / সহায়তা)", en: "NW (Support & Banking)", hi: "वायव्य (उत्तर-पश्चिम / सहयोग)" },
    { code: "NNW", bn: "NNW (উত্তর-উত্তর-পশ্চিম - আকর্ষণ)", en: "NNW (Sex & Attraction)", hi: "उत्तर-उत्तर-पश्चिम (आकर्षण)" },
  ];

  return (
    <div className="min-h-screen bg-[#fbf6f3]/70 text-stone-900 flex flex-col font-sans pb-24 selection:bg-amber-100 selection:text-amber-900">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-3 sm:px-6 py-4 flex-1 w-full space-y-6">
        {/* =========================================================================
            1. BREADCRUMB & LANGUAGE SWITCHER
        ========================================================================= */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500 pt-0.5 pb-1">
          <div className="flex items-center gap-1.5 uppercase tracking-wider font-semibold">
            <Link href="/" className="hover:text-amber-700 transition-colors">
              {language === "bn" ? "হোম" : language === "hi" ? "होम" : "Home"}
            </Link>
            <span className="text-stone-300">&gt;</span>
            <span className="text-stone-900 font-bold">{t.title}</span>
          </div>

          {/* Language Switcher Bar */}
          <div className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white p-0.5 text-xs font-semibold shadow-2xs">
            {(
              [
                { code: "bn", label: "বাংলা" },
                { code: "hi", label: "हिन्दी" },
                { code: "en", label: "English" },
              ] as const
            ).map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`min-h-7 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-bold transition-all cursor-pointer ${
                  language === l.code
                    ? "bg-[#f39419] text-stone-950 shadow-2xs font-extrabold"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-50"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* =========================================================================
            2. HERO SECTION: Sleek with rotating faint gold zodiac circle in background
        ========================================================================= */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-200/60 bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 px-4 sm:px-6 py-4 shadow-2xs">
          {/* Faint rotating zodiac wheel in background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/zodiac-wheel-gold.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 size-[260px] sm:size-[340px] select-none opacity-[0.14] mix-blend-multiply animate-spin [animation-duration:120s] motion-reduce:animate-none"
          />

          <div className="relative z-10 max-w-2xl space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-2xs font-bold text-amber-900">
              <Sparkles className="size-3 text-amber-600" />
              <span>{t.badge}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-stone-900 tracking-tight leading-tight">
              {t.title}
            </h1>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {t.subtitle}
            </p>

            <div className="pt-1 flex items-center gap-3">
              <FeatureCoinBadge
                feature={vastuFeature}
                coins={vastuFeature?.coins ?? 25}
                language={language}
              />
            </div>
          </div>
        </div>

        {vastuFeature && !vastuFeature.enabled && (
          <div className="max-w-4xl mx-auto">
            <FeatureDisabledAlert featureName={vastuFeature?.name} language={language} />
          </div>
        )}

        {/* =========================================================================
            NAVIGATION TABS
        ========================================================================= */}
        <div className="flex flex-wrap justify-center gap-2 border-b border-border/60 pb-3">
          {[
            {
              id: "compass",
              label: t.tabCompass,
              icon: Compass,
            },
            {
              id: "medical",
              label: t.tabMedical,
              icon: Activity,
            },
            {
              id: "astrovastu",
              label: t.tabAstroVastu,
              icon: Sun,
            },
            {
              id: "ayadi",
              label: t.tabAyadi,
              icon: Calculator,
            },
            {
              id: "audit",
              label: t.tabAudit,
              icon: Home,
            },
            {
              id: "zones",
              label: t.tabZones,
              icon: Layers,
            },
            {
              id: "remedies",
              label: t.tabRemedies,
              icon: Flame,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold press transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-brand-500 text-brand-foreground shadow-sm shadow-brand-500/20"
                    : "bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-surface-muted"
                }`}
              >
                <Icon className="size-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* =========================================================================
            TAB 1: 360° VASTU AUDIT
        ========================================================================= */}
        {activeTab === "audit" && (
          <div className="space-y-8">
            {/* Audit Input Form */}
            <div className="card-surface rounded-2xl border border-border/80 p-5 sm:p-7 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-4">
                <div>
                  <h3 className="text-base sm:text-lg font-serif font-bold text-foreground flex items-center gap-2">
                    <Sparkles className="size-4 text-amber-500" />
                    {t.auditSectionTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t.auditSectionSub}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-medium">
                    {t.propertyTypeLabel}
                  </span>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value as any)}
                    className="bg-surface border border-input rounded-lg px-2.5 py-1 text-xs text-foreground font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <option value="residential">{t.typeResidential}</option>
                    <option value="commercial">{t.typeCommercial}</option>
                    <option value="industrial">{t.typeIndustrial}</option>
                  </select>
                </div>
              </div>

              <form onSubmit={handleAudit} className="space-y-6">
                {/* Entrance Angle Slider */}
                <div className="p-4 bg-surface rounded-xl border border-border/80 space-y-3">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
                      {t.entranceAngleLabel}{" "}
                      <span className="text-amber-600 dark:text-amber-400 font-mono font-bold text-sm">
                        {entranceDegree.toFixed(1)}°
                      </span>
                    </label>
                    {currentPada && (
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                          currentPada.is_auspicious
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                            : "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30"
                        }`}
                      >
                        {currentPada.is_auspicious ? (
                          <CheckCircle2 className="size-3.5 text-emerald-500" />
                        ) : (
                          <ShieldAlert className="size-3.5 text-red-500" />
                        )}
                        {currentPada.pada_id} ({currentPada.deity}) —{" "}
                        {currentPada.is_auspicious ? t.goldenDoor : t.needsRemedy}
                      </span>
                    )}
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="359.9"
                    step="0.5"
                    value={entranceDegree}
                    onChange={(e) => handleDegreeChange(parseFloat(e.target.value))}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-brand-500"
                  />

                  <div className="flex justify-between text-2xs text-muted-foreground font-mono">
                    <span>0° N (North)</span>
                    <span>90° E (East)</span>
                    <span>180° S (South)</span>
                    <span>270° W (West)</span>
                    <span>359.5°</span>
                  </div>
                </div>

                {/* Rooms Matrix */}
                <div>
                  <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">
                    {t.roomPositionsTitle}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {roomsForType.map((item) => (
                      <div key={item.id} className="p-3 bg-surface rounded-xl border border-border/80 space-y-1.5">
                        <label className="text-xs font-semibold text-foreground line-clamp-2">{item.label}</label>
                        <select
                          value={placements[item.id] || "N"}
                          onChange={(e) => setPlacements({ ...placements, [item.id]: e.target.value })}
                          className="w-full bg-surface-muted/60 border border-input rounded-lg px-2.5 py-1.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 font-medium"
                        >
                          {ZONES_LIST.map((z) => (
                            <option key={z.code} value={z.code}>
                              {language === "bn" ? z.bn : language === "hi" ? z.hi : z.en}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cuts (Missing Corners) & Brahmasthan Center */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 rounded-xl bg-surface border border-border/80">
                  <div className="lg:col-span-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
                        {language === "bn" ? "প্লট / ভবনে কাটা কোণ (Cuts / Missing Zones)" : language === "hi" ? "भवन / भूखंड में कटा भाग (Cuts)" : "Missing Corners / Plot Cuts (Optional)"}
                      </span>
                      {cuts.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setCuts([])}
                          className="text-2xs font-semibold text-amber-600 hover:underline cursor-pointer"
                        >
                          {language === "bn" ? "রিসেট" : language === "hi" ? "रीसेट" : "Reset"}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ZONES_LIST.map((z) => {
                        const active = cuts.includes(z.code);
                        return (
                          <button
                            key={z.code}
                            type="button"
                            onClick={() =>
                              setCuts((prev) =>
                                prev.includes(z.code) ? prev.filter((x) => x !== z.code) : [...prev, z.code]
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-2xs font-bold border transition-all cursor-pointer ${
                              active
                                ? "bg-rose-500 text-white border-rose-600"
                                : "bg-surface-muted/50 text-muted-foreground border-border/80 hover:text-foreground"
                            }`}
                          >
                            {z.code}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-foreground uppercase tracking-wider">
                      {language === "bn" ? "ব্রহ্মস্থান (কেন্দ্র)" : language === "hi" ? "ब्रह्मस्थान (केंद्र)" : "Brahmasthan (Center)"}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCentreOpen(true)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                          centreOpen === true
                            ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                            : "bg-surface-muted/40 border-border text-muted-foreground"
                        }`}
                      >
                        {language === "bn" ? "খোলা ও হালকা" : language === "hi" ? "खुला व हल्का" : "Open & Light"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCentreOpen(false)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                          centreOpen === false
                            ? "bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300"
                            : "bg-surface-muted/40 border-border text-muted-foreground"
                        }`}
                      >
                        {language === "bn" ? "ভারী / টয়লেট" : language === "hi" ? "भारी / शौचालय" : "Heavy / Occupied"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Plot Extensions & Goal Investigation + 14 Extended Household Appliances */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 rounded-xl bg-surface border border-border/80">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
                        {language === "bn" ? "বর্ধিত জোন (Extended Corners)" : language === "hi" ? "बढ़े हुए ज़ोन (Extensions)" : "Extended Plot Zones (Optional)"}
                      </span>
                      {extensions.length > 0 && (
                        <button type="button" onClick={() => setExtensions([])} className="text-2xs font-semibold text-amber-600 hover:underline cursor-pointer">
                          {language === "bn" ? "রিসেট" : language === "hi" ? "रीसेट" : "Reset"}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ZONES_LIST.map((z) => {
                        const active = extensions.includes(z.code);
                        return (
                          <button
                            key={`ext-${z.code}`}
                            type="button"
                            onClick={() =>
                              setExtensions((prev) =>
                                prev.includes(z.code) ? prev.filter((x) => x !== z.code) : [...prev, z.code]
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-2xs font-bold border transition-all cursor-pointer ${
                              active
                                ? "bg-emerald-600 text-white border-emerald-700"
                                : "bg-surface-muted/50 text-muted-foreground border-border/80 hover:text-foreground"
                            }`}
                          >
                            {z.code}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-foreground uppercase tracking-wider">
                      {language === "bn" ? "জীবনের লক্ষ্য / বিশেষ সমস্যা তদন্ত (Goal Checklist)" : language === "hi" ? "जीवन लक्ष्य / समस्या जाँच (Goal Checklist)" : "Investigation Focus Goal (Optional)"}
                    </label>
                    <select
                      value={focusGoal}
                      onChange={(e) => setFocusGoal(e.target.value)}
                      className="w-full bg-surface-muted/60 border border-input rounded-lg px-3 py-2 text-xs text-foreground font-medium"
                    >
                      <option value="">{language === "bn" ? "সাধারণ সম্পূর্ণ অডিট" : language === "hi" ? "सामान्य संपूर्ण ऑडिट" : "General Complete Audit"}</option>
                      {allGoals.map((g) => (
                        <option key={g.goal_id} value={g.goal_id}>{g.title}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Plot Shape, Slope & Interactive 16-Zone Floor-Plan Mandala Builder */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 rounded-xl bg-surface border border-border/80">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground uppercase tracking-wider">
                      {language === "bn" ? "প্লটের আকার (Plot Shape)" : language === "hi" ? "भूखंड का आकार (Plot Shape)" : "Plot Shape / Geometry"}
                    </label>
                    <select
                      value={plotShape}
                      onChange={(e) => setPlotShape(e.target.value)}
                      className="w-full bg-surface-muted/60 border border-input rounded-lg px-3 py-2 text-xs text-foreground font-medium"
                    >
                      <option value="square">{language === "bn" ? "বর্গাকার (Square — সর্বশ্রেষ্ঠ)" : language === "hi" ? "वर्गाकार (Square)" : "Square (Chaturasra)"}</option>
                      <option value="rectangle">{language === "bn" ? "আয়তাকার (Rectangle ১:১.৫–২)" : language === "hi" ? "आयताकार (Rectangle)" : "Rectangle (1:1.5–2)"}</option>
                      <option value="gomukhi">{language === "bn" ? "গোমুখী (Gomukhi — গৃহ শুভ)" : language === "hi" ? "गोमुखी (Gomukhi)" : "Gomukhi (Residential Auspicious)"}</option>
                      <option value="vyaghramukhi">{language === "bn" ? "সিংহমুখী (Sher-mukhi — ব্যবসা)" : language === "hi" ? "सिंहमुखी (Sher-mukhi)" : "Sher-mukhi (Commercial)"}</option>
                      <option value="irregular">{language === "bn" ? "অনিয়মিত / ত্রিভুজ / L-আকৃতি" : language === "hi" ? "अनियमित / त्रिकोणीय" : "Irregular / Triangular / L-Shape"}</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-foreground uppercase tracking-wider">
                      {language === "bn" ? "জমির ঢাল (Plot Slope / Declivity)" : language === "hi" ? "भूमि की ढलान (Plot Slope)" : "Plot Slope / Declivity Direction"}
                    </label>
                    <select
                      value={plotSlope}
                      onChange={(e) => setPlotSlope(e.target.value)}
                      className="w-full bg-surface-muted/60 border border-input rounded-lg px-3 py-2 text-xs text-foreground font-medium"
                    >
                      <option value="ne_low">{language === "bn" ? "NE নিচু (ধন-বীথি — সর্বোচ্চ শুভ)" : language === "hi" ? "NE नीचा (धन-वीथी)" : "NE Lowest (Dhana Veedhi — Best)"}</option>
                      <option value="n_low">{language === "bn" ? "উত্তর নিচু (গজ-বীথি — শুভ)" : language === "hi" ? "उत्तर नीचा (गज-वीथी)" : "North Lowest (Gaja Veedhi)"}</option>
                      <option value="e_low">{language === "bn" ? "পূর্ব নিচু (গো-বীথি — শুভ)" : language === "hi" ? "पूर्व नीचा (गो-वीथी)" : "East Lowest (Go Veedhi)"}</option>
                      <option value="flat">{language === "bn" ? "সমতল (Flat / Level)" : language === "hi" ? "समतल (Flat)" : "Flat / Level"}</option>
                      <option value="sw_low">{language === "bn" ? "SW নিচু (নাগ-বীথি — অশুভ)" : language === "hi" ? "SW नीचा (नाग-वीथी)" : "SW Lowest (Naga Veedhi Defect)"}</option>
                      <option value="s_low">{language === "bn" ? "দক্ষিণ নিচু (প্রেত-বীথি — অশুভ)" : language === "hi" ? "दक्षिण नीचा (प्रेत-वीथी)" : "South Lowest (Preta Veedhi)"}</option>
                      <option value="se_low">{language === "bn" ? "SE নিচু (বহ্নি-বীথি — অশুভ)" : language === "hi" ? "SE नीचा (वह्नि-वीथी)" : "SE Lowest (Vahni Veedhi)"}</option>
                    </select>
                  </div>
                </div>

                {/* Interactive 4x4 Floor-Plan & Wall Color Matrix */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-foreground">
                      {language === "bn"
                        ? "ইন্টারেক্টিভ ১৬-জোন ফ্লোর-প্ল্যান ও দেওয়াল রঙ ম্যাপ (যেকোনো জোনে ট্যাপ করুন)"
                        : language === "hi"
                        ? "इंटरैक्टिव 16-ज़ोन फ़्लोर-प्लान व दीवार रंग ग्रिड (ज़ोन चुनें)"
                        : "Interactive 16-Zone Floor-Plan Grid & Wall Color Checker (Tap any zone)"}
                    </span>
                    <span className="text-2xs font-mono text-amber-700 dark:text-amber-300 font-bold">
                      {pick(language, "Active:", "বাছা জোন:", "चुना गया ज़ोन:")} {selectedGridZone}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                    {ZONES_LIST.map((z) => {
                      const assigned = Object.entries(placements)
                        .filter(([, pZone]) => pZone === z.code)
                        .map(([rKey]) => roomNames.get(rKey))
                        .filter(Boolean)
                        .slice(0, 2);
                      const zColor = zoneColors[z.code] || "";
                      const isCut = cuts.includes(z.code);
                      const isExt = extensions.includes(z.code);
                      return (
                        <button
                          key={`grid-${z.code}`}
                          type="button"
                          onClick={() => setSelectedGridZone(z.code)}
                          className={`p-2 rounded-lg border text-left transition-all cursor-pointer space-y-0.5 ${
                            selectedGridZone === z.code
                              ? "bg-amber-500/20 border-amber-500 shadow-xs"
                              : "bg-surface border-border/80 hover:bg-surface-muted/50"
                          }`}
                        >
                          <div className="flex items-center justify-between text-2xs font-bold">
                            <span>{z.code}</span>
                            {isCut && <span className="text-rose-600 text-4xs">{pick(language, "CUT", "কাটা", "कटा")}</span>}
                            {!isCut && isExt && <span className="text-emerald-600 text-4xs">{pick(language, "EXT", "বাড়তি", "बढ़ा")}</span>}
                          </div>
                          <div className="text-4xs text-muted-foreground line-clamp-2">
                            {assigned.length ? assigned.join(", ") : "—"}
                          </div>
                          {zColor && (
                            <div className="text-4xs font-semibold text-amber-700 dark:text-amber-300 uppercase">
                              {zColor}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60 text-xs">
                    <span className="font-semibold text-muted-foreground">
                      {language === "bn" ? `${selectedGridZone} জোনের দেওয়ালের রঙ:` : language === "hi" ? `${selectedGridZone} ज़ोन का रंग:` : `Wall Colour for ${selectedGridZone}:`}
                    </span>
                    {[
                      { id: "", label: language === "bn" ? "ডিফল্ট" : language === "hi" ? "डिफ़ॉल्ट" : "None" },
                      { id: "red", label: language === "bn" ? "লাল" : language === "hi" ? "लाल" : "Red" },
                      { id: "blue", label: language === "bn" ? "নীল" : language === "hi" ? "नीला" : "Blue" },
                      { id: "green", label: language === "bn" ? "সবুজ" : language === "hi" ? "हरा" : "Green" },
                      { id: "yellow", label: language === "bn" ? "হলুদ" : language === "hi" ? "पीला" : "Yellow" },
                      { id: "white", label: language === "bn" ? "সাদা" : language === "hi" ? "सफ़ेद" : "White" },
                      { id: "black", label: language === "bn" ? "কালো" : language === "hi" ? "काला" : "Black" },
                    ].map((col) => (
                      <button
                        key={col.id || "none"}
                        type="button"
                        onClick={() =>
                          setZoneColors((prev) => {
                            const next = { ...prev };
                            if (!col.id) delete next[selectedGridZone];
                            else next[selectedGridZone] = col.id;
                            return next;
                          })
                        }
                        className={`px-2.5 py-1 rounded-md text-2xs font-semibold border cursor-pointer ${
                          (zoneColors[selectedGridZone] || "") === col.id
                            ? "bg-brand-500 text-brand-foreground border-brand-500"
                            : "bg-surface border-border text-muted-foreground"
                        }`}
                      >
                        {col.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggleable 22 Extended Household Appliances/Spaces */}
                <div className="rounded-xl border border-border/80 bg-surface p-4 space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowExtendedRooms((s) => !s)}
                    className="w-full flex items-center justify-between text-xs font-bold text-foreground cursor-pointer"
                  >
                    <span>
                      {language === "bn"
                        ? "অতিরিক্ত ২২টি গৃহসামগ্রী (মোট ৪৪ ক্যাটাগরি: ডাস্টবিন, আয়না, ওষুধ, শ্যাফট, ড্রেন, গিজার, গাছ...)"
                        : language === "hi"
                        ? "अतिरिक्त 22 वस्तुएँ (कुल 44 श्रेणियाँ: कूड़ादान, दर्पण, दवा, शाफ़्ट, ड्रेन, हीटर...)"
                        : "Add 22 Extended Items (All 44 Categories: Dustbin, Mirror, Medicine, Shaft, Drain, Heater...)"}
                    </span>
                    {showExtendedRooms ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                  </button>
                  {showExtendedRooms && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-border/60">
                      {extendedHouseholdRooms.map((item) => (
                        <div key={item.id} className="p-2.5 bg-surface-muted/30 rounded-xl border border-border/70 space-y-1">
                          <label className="text-2xs font-semibold text-foreground line-clamp-2">{item.label}</label>
                          <select
                            value={placements[item.id] || ""}
                            onChange={(e) => setPlacements({ ...placements, [item.id]: e.target.value })}
                            className="w-full bg-surface border border-input rounded-lg px-2 py-1 text-xs text-foreground"
                          >
                            <option value="">{language === "bn" ? "নির্বাচন করুন" : language === "hi" ? "चुनें" : "Select Zone"}</option>
                            {ZONES_LIST.map((z) => (
                              <option key={z.code} value={z.code}>
                                {language === "bn" ? z.bn : language === "hi" ? z.hi : z.en}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={auditLoading}
                  className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-brand-foreground font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {auditLoading ? (
                    <span className="size-4 border-2 border-brand-foreground border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="size-4" />
                      <span>{t.generateAuditBtn}</span>
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Audit Results */}
            {auditResult && (
              <div className="space-y-6 reveal-cascade">
                {/* Score & Summary Banner */}
                <div className="card-surface rounded-2xl border border-border/80 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
                  <div className="space-y-2 text-center md:text-left">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                      <span className="inline-block px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-full">
                        {t.gradeLabel(auditResult.grade)}
                      </span>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-foreground hover:bg-surface-muted cursor-pointer print:hidden"
                      >
                        <Printer className="size-3.5" />
                        <span>{t.printAuditBtn}</span>
                      </button>
                      <FeaturePdfButton
                        endpoint={endpoints.vastu.pdf}
                        filenamePrefix="Vastu"
                        subjectName={propertyType || "Property"}
                        className="print:hidden"
                        getPayload={(pdfLang) => ({
                          audit: auditResult as unknown as Record<string, unknown>,
                          subject_name: propertyType || "Property",
                          language: pdfLang,
                        })}
                      />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-serif font-bold text-foreground">
                      {t.harmonyScoreLabel(auditResult.overall_score)}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground max-w-xl leading-relaxed">
                      {auditResult.summary_bn}
                    </p>
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                      {auditResult.entrance_verdict}
                    </p>
                  </div>

                  <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke="currentColor"
                        strokeWidth="10"
                        className="text-muted"
                        fill="transparent"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke="currentColor"
                        strokeWidth="10"
                        className={
                          auditResult.overall_score >= 80
                            ? "text-emerald-500"
                            : auditResult.overall_score >= 60
                            ? "text-amber-500"
                            : "text-red-500"
                        }
                        strokeDasharray={339.29}
                        strokeDashoffset={339.29 - (339.29 * auditResult.overall_score) / 100}
                        strokeLinecap="round"
                        fill="transparent"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-2xl font-serif font-black text-foreground">
                        {auditResult.overall_score}
                      </span>
                      <span className="text-3xs text-muted-foreground">/100</span>
                    </div>
                  </div>
                </div>

                {/* Critical Warnings */}
                {auditResult.warnings_critical.length > 0 && (
                  <div className="p-5 bg-red-500/10 border border-red-500/30 rounded-2xl space-y-2">
                    <div className="text-xs font-bold text-red-700 dark:text-red-300 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldAlert className="size-4 text-red-500" />
                      {t.criticalFlawsTitle(auditResult.warnings_critical.length)}
                    </div>
                    <ul className="space-y-1.5 text-xs text-red-900 dark:text-red-200">
                      {auditResult.warnings_critical.map((w, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-red-500 font-bold">•</span>
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Room by Room Breakdown */}
                <div className="card-surface rounded-2xl border border-border/80 p-6 sm:p-8 space-y-4 shadow-xs">
                  <h3 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
                    <Layers className="size-4 text-amber-500" />
                    {t.zoneEvaluationTitle}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {auditResult.evaluations.map((ev) => (
                      <div
                        key={ev.category_id}
                        className="p-4 bg-surface rounded-xl border border-border/80 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-foreground">{ev.category_name}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-3xs font-bold ${
                              ev.rating === "Excellent"
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
                                : ev.rating === "Good"
                                ? "bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20"
                                : ev.rating === "Acceptable"
                                ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20"
                                : "bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20"
                            }`}
                          >
                            {ev.rating} ({ev.score}%)
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground font-medium">
                          {t.zonePlacedLabel(ev.placed_zone)}
                        </div>
                        <p className="text-xs text-foreground/80 leading-relaxed">{ev.impact_bn}</p>

                        {ev.remedy_bn && (
                          <div className="pt-2 border-t border-border/80 text-2xs space-y-1">
                            <div>
                              <span className="font-bold text-amber-600 dark:text-amber-400">
                                {t.remedyLabel}
                              </span>{" "}
                              <span className="text-foreground/90">{ev.remedy_bn}</span>
                            </div>
                            {ev.metal_strip_blocking && (
                              <div className="text-emerald-600 dark:text-emerald-400 font-medium">
                                {t.metalStripLabel(ev.metal_strip_blocking)}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 100-Point Plan Score & Directional Notes (Deepak Rajput P.14-20) */}
                {auditResult.plan_score_items && auditResult.plan_score_items.length > 0 && (
                  <div className="card-surface rounded-2xl border border-border/80 p-6 sm:p-8 space-y-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
                        <Award className="size-4 text-amber-500" />
                        <span>
                          {language === "bn"
                            ? "১০০-পয়েন্ট প্ল্যান রিপোর্ট (Deepak Rajput পদ্ধতি)"
                            : language === "hi"
                            ? "100-अंक वास्तु प्लान रिपोर्ट (Deepak Rajput विधि)"
                            : "100-Point Plan Report (Deepak Rajput Method)"}
                        </span>
                      </h3>
                      {typeof auditResult.plan_score === "number" && (
                        <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                          {auditResult.plan_score}/100 · {auditResult.plan_score_grade}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {auditResult.plan_score_items.map((item) => (
                        <div key={item.key} className="p-3 rounded-xl bg-surface border border-border/80 space-y-1 text-xs">
                          <div className="flex items-center justify-between font-bold">
                            <span className="text-foreground">{item.label}</span>
                            <span className={item.points >= 7 ? "text-emerald-600" : item.points >= 4 ? "text-amber-600" : "text-rose-600"}>
                              {item.points}/{item.max_points}
                            </span>
                          </div>
                          <p className="text-2xs font-medium text-muted-foreground">{item.placed}</p>
                          <p className="text-2xs text-foreground/80">{item.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Property / Cut / Extension / Goal / Color / Plot Notes */}
                {(auditResult.property_notes?.length ||
                  auditResult.cut_effects?.length ||
                  auditResult.extension_effects?.length ||
                  auditResult.goal_findings?.length ||
                  auditResult.color_warnings?.length ||
                  auditResult.plot_verdict) ? (
                  <div className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-2 text-xs">
                    <div className="font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                      {language === "bn" ? "বিশেষ দিকনির্দেশনা, বর্ধিত অংশ, কাটা কোণ, রঙ ও প্লট বিশ্লেষণ" : language === "hi" ? "विशेष दिशा-निर्देश, विस्तार, कटाव, रंग व भूखंड" : "Directional Notes, Extensions, Cuts, Color Clashes & Plot Findings"}
                    </div>
                    <ul className="space-y-1.5 text-foreground/90">
                      {auditResult.plot_verdict && <li className="font-semibold text-amber-800 dark:text-amber-200">◈ {auditResult.plot_verdict}</li>}
                      {(auditResult.color_warnings || []).map((cw, i) => <li key={`cw-${i}`} className="text-rose-700 dark:text-rose-300 font-semibold">🎨 {cw}</li>)}
                      {(auditResult.goal_findings || []).map((g, i) => <li key={`gf-${i}`} className="font-semibold text-indigo-700 dark:text-indigo-300">★ {g}</li>)}
                      {(auditResult.extension_effects || []).map((ex, i) => <li key={`ex-${i}`} className="text-emerald-700 dark:text-emerald-300 font-medium">◆ {ex}</li>)}
                      {(auditResult.property_notes || []).map((n, i) => <li key={`pn-${i}`}>• {n}</li>)}
                      {(auditResult.cut_effects || []).map((c, i) => <li key={`ce-${i}`} className="text-rose-700 dark:text-rose-300 font-medium">• {c}</li>)}
                    </ul>
                  </div>
                ) : null}

                {/* Targeted Remedies for Faulty Zones */}
                {auditResult.key_remedies && auditResult.key_remedies.length > 0 && (
                  <div className="card-surface rounded-2xl border border-border/80 p-6 sm:p-8 space-y-4 shadow-xs">
                    <h3 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
                      <Flame className="size-4 text-amber-500" />
                      <span>
                        {language === "bn"
                          ? "চিহ্নিত দোষ অনুযায়ী সুনির্দিষ্ট অ-ভাঙচুর প্রতিকার"
                          : language === "hi"
                          ? "दोषों के अनुसार सटीक बिना-तोड़फोड़ उपाय"
                          : "Targeted Non-Demolition Remedies for Detected Faults"}
                      </span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {auditResult.key_remedies.map((rem) => (
                        <div key={`${rem.remedy_id}-${rem.source || "cat"}`} className="p-4 rounded-xl bg-surface border border-border/80 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between font-bold">
                            <span className="text-amber-700 dark:text-amber-300">{rem.category}</span>
                            <span className="text-muted-foreground">{rem.target_zone}</span>
                          </div>
                          <p className="font-bold text-sm text-foreground">{rem.title_bn}</p>
                          <p className="text-foreground/85 leading-relaxed">{rem.action_bn}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 2: 32 PADAS COMPASS WHEEL
        ========================================================================= */}
        {activeTab === "compass" && (
          <div className="space-y-6">
            <VastuCompass
              language={language}
              onAngleSelect={(deg) => {
                setEntranceDegree(deg);
                vastuApi.resolveDegree(deg, language).then((res) => {
                  if (res) setCurrentPada(res);
                }).catch(() => {});
              }}
            />

            {/* Quick CTA to Full Audit */}
            <div className="card-surface p-4 sm:p-5 rounded-2xl border border-border/80 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
              <div className="space-y-1 text-center sm:text-left">
                <div className="text-xs font-bold text-foreground flex items-center justify-center sm:justify-start gap-1.5">
                  <Sparkles className="size-3.5 text-amber-500" />
                  <span>{t.compassCtaTitle}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {t.compassCtaSub(entranceDegree)}
                </div>
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setActiveTab("audit")}
                className="shrink-0 text-xs font-bold cursor-pointer bg-brand-500 hover:bg-brand-600 text-brand-foreground shadow-sm flex items-center gap-1.5"
              >
                <Home className="size-3.5" />
                {t.openAuditBtn}
              </Button>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB: MEDICAL & PATHOLOGY VASTU
        ========================================================================= */}
        {activeTab === "medical" && (
          <MedicalVastu language={language} />
        )}

        {/* =========================================================================
            TAB: ASTRO-VASTU SYNERGY
        ========================================================================= */}
        {activeTab === "astrovastu" && (
          <AstroVastu language={language} />
        )}

        {/* =========================================================================
            TAB: AYADI SHADVARGA VEDIC ENGINE
        ========================================================================= */}
        {activeTab === "ayadi" && (
          <AyadiShadvarga language={language} />
        )}

        {/* =========================================================================
            TAB 3: 16 DIRECTIONAL ZONES
        ========================================================================= */}

        {activeTab === "zones" && (
          <div className="space-y-4">
            <div className="text-center max-w-xl mx-auto space-y-1 mb-2">
              <h3 className="text-xl font-serif font-bold text-foreground">
                {t.zonesTabTitle}
              </h3>
              <p className="text-xs text-muted-foreground">
                {t.zonesTabSub}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {allZones.map((z) => (
                <div
                  key={z.zone_code}
                  className="card-surface p-5 rounded-2xl border border-border/80 space-y-3 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-serif font-bold text-foreground">{z.zone_code}</span>
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-surface-muted text-muted-foreground">
                      {z.center_degree}°
                    </span>
                  </div>
                  <div className="text-xs font-bold text-amber-600 dark:text-amber-400">{z.zone_name_bn}</div>
                  <div className="text-xs text-muted-foreground">
                    {z.element_bn} • {z.dosha}
                  </div>
                  <div className="text-2xs text-foreground/80">
                    <span className="font-semibold text-muted-foreground">
                      {t.organLabel}
                    </span>{" "}
                    {z.body_organs}
                  </div>
                  <div className="text-2xs text-foreground/80">
                    <span className="font-semibold text-muted-foreground">
                      {t.aspectLabel}
                    </span>{" "}
                    {z.life_aspect}
                  </div>
                  <div className="pt-2 border-t border-border/80 text-3xs space-y-1">
                    <div className="text-emerald-600 dark:text-emerald-400 line-clamp-2">
                      {t.colorsLabel} {z.self_colors.join(", ")}
                    </div>
                    <div className="text-red-500 line-clamp-2">
                      {t.avoidColorsLabel} {z.destructive_colors.join(", ")}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 45 Devtas of Vastu Purusha Mandala (a0df3a72402320df) */}
            {allDevtas.length > 0 && (
              <div className="pt-8 space-y-4">
                <div className="text-center max-w-2xl mx-auto space-y-1">
                  <h3 className="text-xl font-serif font-bold text-foreground">
                    {language === "bn"
                      ? "৪৫ দেবতা — বাস্তু পুরুষ মণ্ডল শক্তি ক্ষেত্র (45 Devtas Mandala)"
                      : language === "hi"
                      ? "45 देवता — वास्तु पुरुष मंडल ऊर्जा क्षेत्र"
                      : "45 Energy Fields (Devtas) of Vastu Purusha Mandala"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {language === "bn"
                      ? "কেন্দ্রে ব্রহ্মা, ভেতরের ৪ দেবতা, মধ্যবর্তী ৮ দেবতা এবং বাইরের ৩২ পদ দেবতা সহ সম্পূর্ণ ৪৫টি শক্তিক্ষেত্র।"
                      : language === "hi"
                      ? "केंद्र में ब्रह्मा, आंतरिक 4 देवता, मध्यवर्ती 8 देवता तथा बाहरी 32 पद देवताओं सहित पूर्ण 45 ऊर्जा क्षेत्र।"
                      : "Complete 45-field energetic grid: Center Brahma, 4 Inner Cardinals, 8 Intermediate Guardians, and 32 Outer Pada Deities."}
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                  {(
                    [
                      { id: "all", bn: "সকল (৪৫)", hi: "सभी (45)", en: "All (45)" },
                      { id: "center", bn: "কেন্দ্র (১)", hi: "केंद्र (1)", en: "Center (1)" },
                      { id: "inner", bn: "অভ্যন্তর (৪)", hi: "आंतरिक (4)", en: "Inner (4)" },
                      { id: "intermediate", bn: "মধ্যবর্তী (৮)", hi: "मध्यवर्ती (8)", en: "Intermediate (8)" },
                      { id: "outer", bn: "বাইরের ৩২ পদ", hi: "बाहरी 32 पद", en: "Outer 32 Padas" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setDevtaLayerFilter(f.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        devtaLayerFilter === f.id
                          ? "bg-brand-500 text-brand-foreground"
                          : "bg-surface border border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {language === "bn" ? f.bn : language === "hi" ? f.hi : f.en}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allDevtas
                    .filter((d) => devtaLayerFilter === "all" || d.layer === devtaLayerFilter)
                    .map((d) => (
                      <div key={d.devta_id} className="card-surface p-4 rounded-xl border border-border/80 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-foreground">{d.name}</span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold text-3xs">
                            {d.zone} · {d.pada_code}
                          </span>
                        </div>
                        <p className="font-semibold text-amber-700 dark:text-amber-400">{d.role}</p>
                        <p className="text-muted-foreground leading-relaxed">{d.effect}</p>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 4: 120+ REMEDIES CATALOG
        ========================================================================= */}
        {activeTab === "remedies" && (
          <div className="space-y-8">
            {/* Deepak Rajput 15 Remedy Therapies & 3 Nadis (Ida, Pingala, Sushumna) */}
            {allTherapies.length > 0 && (
              <div className="space-y-4">
                <div className="text-center max-w-2xl mx-auto space-y-1">
                  <h3 className="text-xl font-serif font-bold text-foreground">
                    {language === "bn"
                      ? "১৫টি অ্যাডভান্সড বাস্তু থেরাপি, ধাতু/রত্নদীপ গ্রিড ও ৩ নাড়ী (Deepak Rajput)"
                      : language === "hi"
                      ? "15 एडवांस्ड वास्तु थेरेपी, धातु/रत्नदीप ग्रिड व 3 नाड़ी (Deepak Rajput)"
                      : "15 Deepak Rajput Vastu Therapies, Dhatu/Ratnadeep Grid & 3 Nadis"}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allTherapies.map((th) => (
                    <div key={th.therapy_id} className="card-surface p-4 rounded-xl border border-amber-500/25 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-700 dark:text-amber-300">#{th.number} · {th.sanskrit_term}</span>
                      </div>
                      <h4 className="font-bold text-sm text-foreground">{th.name}</h4>
                      <p className="text-amber-800 dark:text-amber-200 font-semibold">{th.focus}</p>
                      <p className="text-foreground/85 leading-relaxed">{th.application}</p>
                      <p className="text-2xs text-rose-600 dark:text-rose-400">⚠ {th.caution}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                <input
                  type="text"
                  value={remedySearch}
                  onChange={(e) => setRemedySearch(e.target.value)}
                  placeholder={language === "bn" ? "প্রতিকার বা দিক খুঁজুন..." : language === "hi" ? "उपाय या दिशा खोजें..." : "Search all 160+ remedies..."}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface border border-border/80 text-foreground"
                />
              </div>
              <select
                value={selectedRemedyZone}
                onChange={(e) => setSelectedRemedyZone(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 text-xs rounded-xl bg-surface border border-border/80 text-foreground font-semibold"
              >
                <option value="all">{language === "bn" ? "সকল ১৬টি জোন" : language === "hi" ? "सभी 16 ज़ोन" : "All 16 Zones"}</option>
                {ZONES_LIST.map((z) => (
                  <option key={z.code} value={z.code}>{z.code}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2 justify-center">
              {[
                { id: "all", label: t.remedyCatAll },
                ...Array.from(new Set(allRemedies.map((r) => r.category))).map((cat) => ({
                  id: cat,
                  label: cat,
                })),
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedRemedyCat(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold press transition-colors cursor-pointer ${
                    selectedRemedyCat === cat.id
                      ? "bg-brand-500 text-brand-foreground shadow-2xs"
                      : "bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-surface-muted"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {allRemedies
                .filter((r) => selectedRemedyCat === "all" || r.category === selectedRemedyCat)
                .filter((r) =>
                  selectedRemedyZone === "all" ||
                  (r.zones && r.zones.includes(selectedRemedyZone)) ||
                  r.target_zone.toUpperCase().includes(selectedRemedyZone)
                )
                .filter((r) => {
                  const q = remedySearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    r.title_bn.toLowerCase().includes(q) ||
                    r.action_bn.toLowerCase().includes(q) ||
                    r.target_zone.toLowerCase().includes(q) ||
                    r.category.toLowerCase().includes(q)
                  );
                })
                .map((rem) => (
                  <div
                    key={`${rem.remedy_id}-${rem.source || "cat"}`}
                    className="card-surface p-5 rounded-2xl border border-border/80 space-y-3 shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/20">
                        {rem.category}
                      </span>
                      <span className="font-bold text-muted-foreground">{rem.target_zone} {t.zoneSuffix}</span>
                    </div>
                    <h4 className="text-sm font-bold text-foreground">{rem.title_bn}</h4>
                    <p className="text-xs text-foreground/80 leading-relaxed">{rem.action_bn}</p>
                    <div className="flex items-center justify-between text-2xs text-amber-600 dark:text-amber-400 font-medium pt-2 border-t border-border/80">
                      <span>{t.requiredItemLabel} {rem.item_required}</span>
                      {rem.source && rem.source !== "catalog" && (
                        <span className="font-mono text-3xs text-muted-foreground">#{rem.source}</span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>

      <FeatureCoinModal
        open={coinModalOpen}
        onClose={() => setCoinModalOpen(false)}
        featureName={vastuFeature?.name || (language === "bn" ? "বাস্তু শাস্ত্র" : language === "hi" ? "वास्तु शास्त्र" : "Vastu Shastra")}
        requiredCoins={vastuFeature?.coins ?? 25}
        walletBalance={walletBalance}
        reason={coinModalReason}
        language={language}
      />

      <SiteFooter />
    </div>
  );
}
