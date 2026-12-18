"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  Bot,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Flame,
  HeartHandshake,
  HelpCircle,
  History,
  Home,
  Hourglass,
  Info,
  Languages,
  Loader2,
  MapPin,
  MessageSquare,
  Mic,
  Moon,
  Orbit,
  Plus,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Send,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
  UserRound,
  Volume2,
  VolumeX,
  Wand2,
  ArrowRight,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { AiAvatar } from "@/components/ai/ai-avatar";
import { AiMarkdown } from "@/components/ai/ai-markdown";
import { CelestialZodiacHalo } from "@/components/astro/celestial-zodiac-halo";

const AiGuruHero3D = dynamic(
  () => import("@/components/ai/AiGuruHero3D").then((m) => m.AiGuruHero3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full min-h-[460px] rounded-3xl border border-amber-200/80 bg-gradient-to-b from-[#fffcf7] via-[#fdf4eb] to-[#fbeee5] flex items-center justify-center">
        <div className="size-11 rounded-full border-2 border-amber-200 border-t-amber-500 animate-spin" />
      </div>
    ),
  },
);
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui";
import { LoadMore } from "@/components/ui/load-more";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { useProfile } from "@/hooks/use-profile";
import { parseProfileBirthDetails } from "@/lib/birth-details";
import { celestialAudio } from "@/lib/audio-chime";
import {
  askAstrologer,
  canRecord,
  getGuestAiToken,
  saveGuestAiToken,
  startRecording,
  transcribe,
  type AskBirthDetails,
  type Recorder,
} from "@/lib/ai-stream";
import {
  aiAstrologerApi,
  type AIChatMessage,
  type AIChatSessionSummary,
} from "@/lib/api";
import { FeaturePdfButton } from "@/components/reports/feature-pdf-button";
import { endpoints } from "@/lib/api/endpoints";

/* ---------------------------------------------------------------------------
   Multilingual UI Strings
   ------------------------------------------------------------------------- */
const UI_STRINGS = {
  bn: {
    title: "অ্যাস্ট্রা এআই বৈদিক জ্যোতিষী",
    badge: "বৈদিক জ্যোতিষ • ব্যক্তিগত কুন্ডলী ও রাশি বিচার",
    statusLive: "সরাসরি সংযুক্ত • নির্ভুল গণনা",
    heroHeading: "নক্ষত্র ও গ্রহের নির্দেশনায় জীবনের সঠিক দিশা পান",
    heroDesc:
      "মহর্ষি পরাশর হোরা শাস্ত্র ও প্রাচীন বৈদিক শাস্ত্রের উচ্চ নির্ভুল জ্যোতির্বিজ্ঞান সূত্রের সমন্বয়ে ২৪ ঘণ্টা ব্যক্তিগত কুন্ডলী, মহাদশা ও বাস্তু বিচার।",
    linkKundli: "কুন্ডলী যুক্ত করুন",
    kundliLinked: "কুন্ডলী সংযুক্ত",
    linkKundliPrompt: "ব্যক্তিগত দশা ও গ্রহ বিচার পেতে আপনার জন্মকুন্ডলী যুক্ত করুন",
    newChat: "নতুন সেশন",
    newChatConfirm: "আপনি কি নিশ্চিতভাবে এই কথোপকথন মুছে নতুন সেশন শুরু করতে চান?",
    newChatSuccess: "নতুন সেশন প্রস্তুত হয়েছে!",
    placeholder: "আপনার যেকোনো জ্যোতিষীয় বা বাস্তু সংক্রান্ত প্রশ্ন লিখুন…",
    send: "জিজ্ঞাসা করুন",
    holdToSpeak: "ভয়েস রেকর্ড করতে ক্লিক করুন",
    listening: "শুনছি… বলা শেষ হলে পুনরায় ক্লিক করুন",
    thinking: "বৈদিক গণনা ও গ্রহস্ফুট বিশ্লেষণ করা হচ্ছে…",
    toolsUsed: "ব্যবহৃত বৈদিক গণনা এনজিন",
    citationsUsed: "শাস্ত্রীয় প্রমাণ ও সূত্র",
    followupHeader: "পরবর্তী সম্ভাব্য শাস্ত্রীয় প্রশ্ন:",
    copySuccess: "বার্তাটি ক্লিপবোর্ডে কপি করা হয়েছে!",
    helpfulPrompt: "এই উত্তরটি কি সহায়ক?",
    feedbackPositive: "ধন্যবাদ! আপনার ইতিবাচক প্রতিক্রিয়া আমাদের উৎসাহিত করে।",
    dislikeTitle: "উত্তরে কী সংশোধন প্রয়োজন?",
    dislikeDesc:
      "আপনার মন্তব্যটি সরাসরি হেড অ্যাস্ট্রোলজার প্যানেলে পাঠানো হবে স্থায়ী বৈদিক সূত্র সংশোধনের জন্য।",
    dislikePlaceholder: "যেমন: মহাদশার হিসাবের সাথে জন্মরাশির প্রতিকার মিলেনি...",
    submitFeedback: "প্রতিক্রিয়া জমা দিন",
    cancel: "বাতিল",
    saveAndSync: "সংরক্ষণ ও কুন্ডলী সক্রিয় করুন",
    dobLabel: "জন্ম তারিখ",
    tobLabel: "জন্ম সময়",
    pobLabel: "জন্ম স্থান (শহর, দেশ)",
    pobPlaceholder: "যেমন: Kolkata, India অথবা Dhaka, Bangladesh",
    autofillProfile: "আমার সেভ করা প্রোফাইল থেকে পূরণ করুন",
    modalTitle: "ব্যক্তিগত জন্মকুন্ডলী সংযোগ (Birth Chart Sync)",
    modalSubtitle: "সঠিক লগ্ন, চন্দ্ররাশি ও বিংশোত্তরী মহাদশা গণনার জন্য আবশ্যক",
    disclaimer:
      "অ্যাস্ট্রা এআই প্রাচীন বৈদিক শাস্ত্র ও প্রামাণিক গণনা প্রয়োগ করে। জটিল প্রতিকার ও রত্নধারণের জন্য আমাদের অভিজ্ঞ জ্যোতিষীদের সাথেও সরাসরি পরামর্শ করতে পারেন।",
    popularTopics: "জনপ্রিয় শাস্ত্রীয় বিষয়সমূহ:",
    purgeMemory: "কসমিক মেমোরি পার্জ",
    purgeMemoryTooltip: "এআই স্মৃতি ও অতীত কথোপকথন স্থায়ীভাবে মুছে ফেলুন (গোপনীয়তা রক্ষা)",
    purgeModalTitle: "এআই কসমিক মেমোরি স্থায়ীভাবে মুছে ফেলুন",
    purgeModalSubtitle: "ব্যক্তিগত গোপনীয়তা রক্ষা ও অতীতের কথোপকথন ডিলিট",
    purgeModalDesc: "আপনি কি নিশ্চিত যে এআই জ্যোতিষীর স্মৃতি থেকে আপনার অতীত কথোপকথন, ব্যক্তিগত তথ্য ও গণনার ইতিহাস স্থায়ীভাবে মুছে ফেলতে চান? এটি তাত্ক্ষণিকভাবে সার্ভার থেকে ডিলিট হবে এবং আপনার গোপনীয়তা ১০০% সুরক্ষিত থাকবে।",
    purgeModalConfirm: "হ্যাঁ, মেমোরি মুছে ফেলুন",
    purgeSuccess: "এআই কসমিক মেমোরি ও কথোপকথন সফলভাবে মুছে ফেলা হয়েছে!",
    recording: "ভয়েস রেকর্ড হচ্ছে…",
    recordingCancel: "বাতিল",
    recordingDone: "সম্পন্ন ও টেক্সট তৈরি",
    transcribing: "ভয়েস টেক্সটে রূপান্তর হচ্ছে…",
    transcriptionSuccess: "ভয়েস সফলভাবে টেক্সটে রূপান্তর হয়েছে!",
    dislikeChips: ["গণনায় অমিল বা ভুল", "প্রতিকার বা রত্ন অস্পষ্ট", "শাস্ত্রীয় সূত্রের ঘাটতি", "অসম্পূর্ণ উত্তর"],
  },
  en: {
    title: "Astra AI Vedic Astrologer",
    badge: "Vedic Astrology • Authentic Kundli & Horoscopes",
    statusLive: "Active • Astrological Precision",
    heroHeading: "Discover Celestial Clarity Through Vedic Wisdom",
    heroDesc:
      "Synthesized from classical Vedic scriptures and planetary calculations for personalized Kundli, Mahadasha, and authentic remedies.",
    linkKundli: "Link Birth Chart",
    kundliLinked: "Kundli Linked",
    linkKundliPrompt: "Link your birth chart for 100% personalized Dasha & Transit insights",
    newChat: "New Session",
    newChatConfirm: "Are you sure you want to clear this conversation and start a new session?",
    newChatSuccess: "New session started!",
    placeholder: "Ask any question on Vedic astrology, Dasha, or Vastu…",
    send: "Ask",
    holdToSpeak: "Click to record voice",
    listening: "Listening… click again to stop and send",
    thinking: "Calculating planetary longitudes & Shastric rules…",
    toolsUsed: "Vedic Calculation Engines Used",
    citationsUsed: "Scriptural Citations & Sources",
    followupHeader: "Suggested Follow-up Questions:",
    copySuccess: "Message copied to clipboard!",
    helpfulPrompt: "Was this reading helpful?",
    feedbackPositive: "Thank you! Your feedback helps refine our astrological models.",
    dislikeTitle: "How can this answer be improved?",
    dislikeDesc:
      "Your feedback is sent directly to our Chief Astrologer panel to refine Vedic rules.",
    dislikePlaceholder: "e.g., The dasha period did not match my gemstone recommendation...",
    submitFeedback: "Submit Feedback",
    cancel: "Cancel",
    saveAndSync: "Save & Activate Kundli",
    dobLabel: "Date of Birth",
    tobLabel: "Time of Birth",
    pobLabel: "Place of Birth (City, Country)",
    pobPlaceholder: "e.g., Kolkata, India or London, UK",
    autofillProfile: "Auto-fill from saved profile",
    modalTitle: "Personal Vedic Kundli Chart Sync",
    modalSubtitle: "Required for exact Lagna, Moon Sign, Navamsha, and Vimshottari Mahadasha calculations",
    disclaimer:
      "AI guidance applies authentic classical Vedic astrological principles. For personalized gemstones and pooja remedies, consult our verified astrologers.",
    popularTopics: "Popular Vedic Topics:",
    purgeMemory: "Purge Cosmic Memory",
    purgeMemoryTooltip: "Permanently erase AI memory and past conversations (Privacy Protection)",
    purgeModalTitle: "Purge Cosmic AI Memory",
    purgeModalSubtitle: "Privacy protection and permanent erasure of conversation logs",
    purgeModalDesc: "Are you sure you want to permanently erase all past astrological conversations, stored profile facts, and memory from the AI? This action is irreversible and ensures 100% privacy protection.",
    purgeModalConfirm: "Yes, Purge Memory",
    purgeSuccess: "Cosmic memory and conversation history permanently purged!",
    recording: "Recording audio…",
    recordingCancel: "Cancel",
    recordingDone: "Done & Transcribe",
    transcribing: "Transcribing speech to text…",
    transcriptionSuccess: "Voice successfully converted to text!",
    dislikeChips: ["Inaccurate Calculation", "Unclear Remedy / Gemstone", "Missing Scriptural Proof", "Incomplete Answer"],
  },
  hi: {
    title: "एस्ट्रा एआई वैदिक ज्योतिषी",
    badge: "वैदिक ज्योतिष • प्रामाणिक जन्मकुंडली व राशि फल",
    statusLive: "सक्रिय • शास्त्रीय शुद्धता",
    heroHeading: "ग्रह-नक्षत्रों के मार्गदर्शन से अपने जीवन का सही मार्ग जानें",
    heroDesc:
      "बृहत् पराशर होरा शास्त्र एवं प्राचीन वैदिक सूत्रों की खगोलीय गणनाओं पर आधारित २४ घंटे सटीक जन्मकुंडली, महादशा व वास्तु समाधान।",
    linkKundli: "जन्म विवरण जोड़ें",
    kundliLinked: "कुंडली जुड़ी हुई",
    linkKundliPrompt: "सटीक दशा व गोचर फल के लिए अपनी जन्मकुंडली विवरण जोड़ें",
    newChat: "नया सत्र",
    newChatConfirm: "क्या आप यह बातचीत हटाकर नया सत्र शुरू करना चाहते हैं?",
    newChatSuccess: "नया सत्र प्रारंभ हुआ!",
    placeholder: "वैदिक ज्योतिष, कुंडली या वास्तु से संबंधित प्रश्न पूछें…",
    send: "पूछें",
    holdToSpeak: "बोलने के लिए क्लिक करें",
    listening: "सुन रहा हूँ… बोलने के बाद पुनः क्लिक करें",
    thinking: "ग्रहों की स्पष्ट स्थिति एवं शास्त्रीय सूत्रों का विश्लेषण जारी है…",
    toolsUsed: "प्रयुक्त वैदिक गणना इंजन",
    citationsUsed: "शास्त्रीय प्रमाण एवं स्रोत",
    followupHeader: "अनुशंसित आगामी प्रश्न:",
    copySuccess: "संदेश क्लिपबोर्ड में कॉपी किया गया!",
    helpfulPrompt: "क्या यह उत्तर उपयोगी था?",
    feedbackPositive: "धन्यवाद! आपकी प्रतिक्रिया हमारे लिए बहुमूल्य है।",
    dislikeTitle: "इस उत्तर में क्या सुधार आवश्यक है?",
    dislikeDesc:
      "आपकी टिप्पणी हमारे मुख्य ज्योतिषी पैनल को भेजी जाएगी ताकि वैदिक नियमों में सुधार किया जा सके।",
    dislikePlaceholder: "जैसे: महादशा के अनुसार रत्न सुझाव सही नहीं था...",
    submitFeedback: "प्रतिक्रिया भेजें",
    cancel: "रद्द करें",
    saveAndSync: "सहेजें और कुंडली सक्रिय करें",
    dobLabel: "जन्म तिथि",
    tobLabel: "जन्म समय",
    pobLabel: "जन्म स्थान (शहर, देश)",
    pobPlaceholder: "जैसे: Delhi, India या Mumbai, India",
    autofillProfile: "मेरी सहेजी गई प्रोफ़ाइल से भरें",
    modalTitle: "व्यक्तिगत जन्मकुंडली विवरण जोड़ें",
    modalSubtitle: "सटीक लग्न, चंद्र राशि एवं विंशोत्तरी महादशा गणना के लिए आवश्यक",
    disclaimer:
      "एआई प्राचीन वैदिक शास्त्र एवं खगोलीय सूत्रों के आधार पर मार्गदर्शन प्रदान करता है। विशेष रत्न एवं अनुष्ठान के लिए हमारे प्रमाणित ज्योतिषियों से भी परामर्श लें।",
    popularTopics: "लोकप्रिय वैदिक विषय:",
    purgeMemory: "कॉस्मिक मेमोरी हटाएं",
    purgeMemoryTooltip: "एआई मेमोरी और पिछली बातचीत स्थायी रूप से मिटाएं (गोपनीयता)",
    purgeModalTitle: "एआई कॉस्मिक मेमोरी स्थायी रूप से मिटाएं",
    purgeModalSubtitle: "गोपनीयता सुरक्षा और सभी पूर्व बातचीत को हटाना",
    purgeModalDesc: "क्या आप एआई ज्योतिषी की मेमोरी से अपनी पिछली बातचीत, व्यक्तिगत विवरण और इतिहास स्थायी रूप से मिटाना चाहते हैं? यह क्रिया स्थायी है और आपकी गोपनीयता पूरी तरह सुरक्षित रहेगी।",
    purgeModalConfirm: "हाँ, मेमोरी हटाएं",
    purgeSuccess: "कॉस्मिक मेमोरी और बातचीत सफलतापूर्वक मिटा दी गई!",
    recording: "रिकॉर्डिंग जारी है…",
    recordingCancel: "रद्द करें",
    recordingDone: "पूर्ण व टेक्स्ट बनाएं",
    transcribing: "आवाज को पाठ में बदला जा रहा है…",
    transcriptionSuccess: "आवाज सफलतापूर्वक पाठ में बदल दी गई!",
    dislikeChips: ["गणना में त्रुटि", "उपाय/रत्न अस्पष्ट", "शास्त्रीय प्रमाण की कमी", "अधूरा उत्तर"],
  },
};

/* ---------------------------------------------------------------------------
   Curated Prompt Cards for Instant Consultations
   ------------------------------------------------------------------------- */
const SUGGESTED_PROMPTS = {
  bn: [
    {
      title: "বর্তমান মহাদশা ও ক্যারিয়ার",
      query: "আমার বর্তমান বিংশোত্তরী মহাদশা ও অন্তর্দশা বিচার করে কর্ম ও আর্থিক ভাগ্য বলুন।",
      category: "Dasha & Career",
      icon: Hourglass,
      gradient: "from-amber-500/10 to-amber-600/5 text-amber-700 border-amber-200/70",
    },
    {
      title: "মাঙ্গলিক ও কালসর্প দোষ",
      query: "আমার জন্মকুন্ডলীতে কি মাঙ্গলিক দোষ বা কালসর্প দোষ আছে? প্রতিকার কী?",
      category: "Dosha & Remedies",
      icon: ScrollText,
      gradient: "from-rose-500/10 to-rose-600/5 text-rose-700 border-rose-200/70",
    },
    {
      title: "শনির সাড়ে সাতি ও ঢাইয়া",
      query: "আমার রাশিতে কি শনির সাড়ে সাতি বা কন্টক ঢাইয়া চলছে? শাস্ত্রীয় উপায় কী?",
      category: "Saturn Transit",
      icon: Moon,
      gradient: "from-indigo-500/10 to-indigo-600/5 text-indigo-700 border-indigo-200/70",
    },
    {
      title: "বিবাহ ও প্রেম জীবন",
      query: "কুন্ডলীর সপ্তম ভাব ও বৃহস্পতির দৃষ্টি অনুসারে আমার দাম্পত্য ও বিবাহযোগ কেমন?",
      category: "Marriage & Love",
      icon: HeartHandshake,
      gradient: "from-pink-500/10 to-pink-600/5 text-pink-700 border-pink-200/70",
    },
    {
      title: "আজকের শুভ সময় ও হোরা",
      query: "আজকের দিনের অনুকূল গ্রহ হোরা ও নক্ষত্র তারা বল বিচার করে শুভ সময় নির্দেশ করুন।",
      category: "Muhurat & Hora",
      icon: Sparkles,
      gradient: "from-emerald-500/10 to-emerald-600/5 text-emerald-700 border-emerald-200/70",
    },
    {
      title: "বাস্তু ও উত্তর-পূর্ব কোণ",
      query: "বাড়ির উত্তর-পূর্ব (ঈশান কোণ) বাস্তু দোষ মুক্ত রাখার সর্বোত্তম শাস্ত্রীয় নিয়ম কী?",
      category: "Vastu Shastra",
      icon: Home,
      gradient: "from-teal-500/10 to-teal-600/5 text-teal-700 border-teal-200/70",
    },
  ],
  en: [
    {
      title: "Current Mahadasha & Career",
      query: "Analyze my current Vimshottari Mahadasha and Antardasha for career and financial prospects.",
      category: "Dasha & Career",
      icon: Hourglass,
      gradient: "from-amber-500/10 to-amber-600/5 text-amber-700 border-amber-200/70",
    },
    {
      title: "Manglik & Kaal Sarp Dosha",
      query: "Does my birth chart have Manglik Dosha or Kaal Sarp Dosha? What are the Vedic remedies?",
      category: "Dosha & Remedies",
      icon: ScrollText,
      gradient: "from-rose-500/10 to-rose-600/5 text-rose-700 border-rose-200/70",
    },
    {
      title: "Saturn Sade Sati & Dhaiya",
      query: "Am I going through Saturn Sade Sati or Kantaka Shani? What remedies are recommended?",
      category: "Saturn Transit",
      icon: Moon,
      gradient: "from-indigo-500/10 to-indigo-600/5 text-indigo-700 border-indigo-200/70",
    },
    {
      title: "Marriage & Relationship Timing",
      query: "Based on the 7th house and Jupiter's transit/aspect, what is my marriage outlook?",
      category: "Marriage & Love",
      icon: HeartHandshake,
      gradient: "from-pink-500/10 to-pink-600/5 text-pink-700 border-pink-200/70",
    },
    {
      title: "Today's Planetary Hora & Muhurat",
      query: "Guide me on auspicious Hora timings and favorable planetary positions for today.",
      category: "Muhurat & Hora",
      icon: Sparkles,
      gradient: "from-emerald-500/10 to-emerald-600/5 text-emerald-700 border-emerald-200/70",
    },
    {
      title: "Vastu & Northeast Zone",
      query: "What are the authentic Vedic rules to rectify Vastu defects in the Northeast (Ishanya) corner?",
      category: "Vastu Shastra",
      icon: Home,
      gradient: "from-teal-500/10 to-teal-600/5 text-teal-700 border-teal-200/70",
    },
  ],
  hi: [
    {
      title: "वर्तमान महादशा और करियर",
      query: "मेरी वर्तमान विंशोत्तरी महादशा और अंतर्दशा का विश्लेषण कर करियर और आर्थिक स्थिति बताएं।",
      category: "Dasha & Career",
      icon: Hourglass,
      gradient: "from-amber-500/10 to-amber-600/5 text-amber-700 border-amber-200/70",
    },
    {
      title: "मांगलिक एवं कालसर्प दोष",
      query: "क्या मेरी कुंडली में मांगलिक दोष या कालसर्प दोष है? इसके वैदिक उपाय क्या हैं?",
      category: "Dosha & Remedies",
      icon: ScrollText,
      gradient: "from-rose-500/10 to-rose-600/5 text-rose-700 border-rose-200/70",
    },
    {
      title: "शनि की साढ़े साती और ढैया",
      query: "क्या मेरी राशि पर शनि की साढ़े साती या ढैया चल रही है? कृपया शास्त्रीय उपाय बताएं।",
      category: "Saturn Transit",
      icon: Moon,
      gradient: "from-indigo-500/10 to-indigo-600/5 text-indigo-700 border-indigo-200/70",
    },
    {
      title: "विवाह एवं वैवाहिक जीवन",
      query: "कुंडली के सप्तम भाव और गुरु की दृष्टि अनुसार विवाह और दांपत्य जीवन कैसा रहेगा?",
      category: "Marriage & Love",
      icon: HeartHandshake,
      gradient: "from-pink-500/10 to-pink-600/5 text-pink-700 border-pink-200/70",
    },
    {
      title: "आज का शुभ मुहूर्त एवं होरा",
      query: "आज के अनुकूल ग्रह होरा और नक्षत्र ताराबल के अनुसार शुभ मुहूर्त बताएं।",
      category: "Muhurat & Hora",
      icon: Sparkles,
      gradient: "from-emerald-500/10 to-emerald-600/5 text-emerald-700 border-emerald-200/70",
    },
    {
      title: "वास्तु एवं ईशान कोण",
      query: "घर के ईशान कोण (उत्तर-पूर्व) को वास्तु दोष से मुक्त रखने के शास्त्रीय नियम क्या हैं?",
      category: "Vastu Shastra",
      icon: Home,
      gradient: "from-teal-500/10 to-teal-600/5 text-teal-700 border-teal-200/70",
    },
  ],
};

/* ---------------------------------------------------------------------------
   Welcome Greetings
   ------------------------------------------------------------------------- */
const WELCOME_MESSAGES = {
  bn: {
    content:
      "নমস্কার! আমি **অ্যাস্ট্রা এআই বৈদিক জ্যোতিষী**। প্রাচীন বৈদিক শাস্ত্রের প্রামাণিক সূত্র ও গ্রহাবস্থানের নির্ভুল গণনার ভিত্তিতে আপনার জীবনের প্রতিটি প্রশ্নের গভীর ও সঠিক উত্তর দিতে আমি সদা প্রস্তুত।\n\nআপনি আপনার জন্ম তারিখ, সময় ও স্থান যুক্ত করে ব্যক্তিগত কুন্ডলীর ভিত্তিতে অথবা সাধারণ জ্যোতিষ ও বাস্তু বিষয়ে যেকোনো প্রশ্ন করতে পারেন।",
    suggested_followups: [
      "আমার বর্তমান মহাদশা ও অন্তর্দশা কেমন?",
      "আমার কুন্ডলীতে মাঙ্গলিক দোষ আছে কি?",
      "আজকের দিনে কোন হোরায় শুভ কাজ শুরু করব?",
    ],
  },
  en: {
    content:
      "Greetings! I am **Astra AI Vedic Astrologer**. Built on authentic classical Vedic scriptures and precise astronomical principles, I am here to provide authentic Vedic guidance for all your life questions.\n\nYou can link your birth details (date, time, location) for personalized Kundli readings or ask any questions regarding Vedic astrology, Vastu, and remedies.",
    suggested_followups: [
      "How is my current Mahadasha & Antardasha?",
      "Do I have Manglik Dosha in my Kundli?",
      "What is the most auspicious Hora today for important work?",
    ],
  },
  hi: {
    content:
      "नमस्ते! मैं **एस्ट्रा एआई वैदिक ज्योतिषी** हूँ। प्राचीन वैदिक शास्त्रों के प्रामाणिक सूत्रों तथा ग्रहों की सटीक गणनाओं के आधार पर आपके सभी प्रश्नों का शास्त्रीय समाधान देने के लिए तत्पर हूँ।\n\nआप अपनी जन्म तिथि, समय व स्थान जोड़कर व्यक्तिगत जन्मकुंडली आधारित प्रश्न पूछ सकते हैं अथवा सामान्य ज्योतिष व वास्तु संबंधी मार्गदर्शन प्राप्त कर सकते हैं।",
    suggested_followups: [
      "मेरी वर्तमान महादशा और अंतर्दशा कैसी है?",
      "क्या मेरी कुंडली में मांगलिक दोष है?",
      "आज के दिन किस होरा में शुभ कार्य आरंभ करूँ?",
    ],
  },
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function AIAstrologerPage() {
  const { user, isSignedIn } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { data: profileData } = useProfile({ enabled: Boolean(isSignedIn) });
  const t = UI_STRINGS[language] || UI_STRINGS.bn;

  // Stream & Recording state
  const [statusLine, setStatusLine] = React.useState<string | null>(null);
  const streamRef = React.useRef<AbortController | null>(null);
  const [recording, setRecording] = React.useState(false);
  const [recordingDuration, setRecordingDuration] = React.useState(0);
  const recordingTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const [transcribing, setTranscribing] = React.useState(false);
  const recorderRef = React.useRef<Recorder | null>(null);

  // Purge memory state
  const [showPurgeModal, setShowPurgeModal] = React.useState(false);
  const [purgingMemory, setPurgingMemory] = React.useState(false);

  // Session History Drawer state
  const [showSessionsDrawer, setShowSessionsDrawer] = React.useState(false);
  const [sessionsList, setSessionsList] = React.useState<AIChatSessionSummary[]>([]);
  const [loadingSessions, setLoadingSessions] = React.useState(false);
  const [sessionsCursor, setSessionsCursor] = React.useState<string | null>(null);
  const [loadingMoreSessions, setLoadingMoreSessions] = React.useState(false);
  const [loadingSessionId, setLoadingSessionId] = React.useState<string | null>(null);

  // Session & Messages state
  const [sessionId, setSessionId] = React.useState<string>("");
  const [messages, setMessages] = React.useState<AIChatMessage[]>([]);
  const [inputQuery, setInputQuery] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [soundEnabled, setSoundEnabled] = React.useState(true);

  // Birth details state for personalization
  const [showBirthModal, setShowBirthModal] = React.useState(false);
  const [birthDate, setBirthDate] = React.useState("");
  const [birthTime, setBirthTime] = React.useState("");
  const [birthPlace, setBirthPlace] = React.useState("");
  const [latitude, setLatitude] = React.useState<number | undefined>(undefined);
  const [longitude, setLongitude] = React.useState<number | undefined>(undefined);
  const [linkedBirthDetails, setLinkedBirthDetails] = React.useState<AskBirthDetails | null>(null);
  const [linkedKundliContext, setLinkedKundliContext] = React.useState<Record<string, unknown> | null>(null);
  const [linkedChartLabel, setLinkedChartLabel] = React.useState<string | null>(null);

  // Feedback states
  const [feedbackGiven, setFeedbackGiven] = React.useState<Record<number, number>>({});
  const [dislikeModalIndex, setDislikeModalIndex] = React.useState<number | null>(null);
  const [dislikeReason, setDislikeReason] = React.useState("");
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);

  const chatBottomRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Initialize session, sound, and birth details
  React.useEffect(() => {
    setSoundEnabled(celestialAudio.getSoundEnabled());
    // Play the opening ChatGPT-style "Toong" chime as soon as AI Astrologer loads
    celestialAudio.playOpeningChime();

    // Check if navigated from /kundli via "Ask AI About This Kundli"
    const params = new URLSearchParams(window.location.search);
    if (params.get("source") === "kundli") {
      try {
        const rawCtx = sessionStorage.getItem("astra_kundli_ai_context");
        if (rawCtx) {
          const parsed = JSON.parse(rawCtx) as {
            birthDetails?: AskBirthDetails;
            kundliContext?: Record<string, unknown>;
            label?: string;
          };
          const bd = parsed.birthDetails;
          if (bd && bd.year && bd.month && bd.day) {
            const bDateStr = `${bd.year}-${String(bd.month).padStart(2, "0")}-${String(bd.day).padStart(2, "0")}`;
            const bTimeStr = `${String(bd.hour ?? 12).padStart(2, "0")}:${String(bd.minute ?? 0).padStart(2, "0")}`;
            setBirthDate(bDateStr);
            setBirthTime(bTimeStr);
            if (bd.place) setBirthPlace(bd.place);
            if (bd.lat) setLatitude(bd.lat);
            if (bd.lon) setLongitude(bd.lon);
            setLinkedBirthDetails(bd);
          }
          if (parsed.kundliContext) setLinkedKundliContext(parsed.kundliContext);
          if (parsed.label) setLinkedChartLabel(parsed.label);
          const freshId = `sess_${Date.now()}_kundli`;
          setSessionId(freshId);
          localStorage.setItem("astra_ai_session_id", freshId);
          return;
        }
      } catch {
        // ignore storage errors cleanly
      }
    }

    const savedSession = localStorage.getItem("astra_ai_session_id");
    if (savedSession) {
      setSessionId(savedSession);
    } else {
      const newId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      setSessionId(newId);
      localStorage.setItem("astra_ai_session_id", newId);
    }

    const savedBirth = localStorage.getItem("astra_ai_birth_profile");
    if (savedBirth) {
      try {
        const b = JSON.parse(savedBirth);
        if (b.date) setBirthDate(b.date);
        if (b.time) setBirthTime(b.time);
        if (b.place) setBirthPlace(b.place);
        if (b.lat) setLatitude(b.lat);
        if (b.lon) setLongitude(b.lon);
      } catch {
        // ignore
      }
    }
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    celestialAudio.setSoundEnabled(next);
    if (next) {
      celestialAudio.playOpeningChime();
      toast.success(
        language === "bn"
          ? "সাউন্ড সক্রিয় করা হয়েছে"
          : language === "hi"
          ? "ध्वनि सक्षम की गई"
          : "Sound effects enabled",
      );
    } else {
      toast.info(
        language === "bn"
          ? "সাউন্ড বন্ধ করা হয়েছে"
          : language === "hi"
          ? "ध्वनि म्यूट की गई"
          : "Sound effects muted",
      );
    }
  };

  // Auto-fill from signed-in user's profile if local/linked birth details are not set
  React.useEffect(() => {
    if (profileData?.birth && !birthDate && !linkedBirthDetails) {
      const parsed = parseProfileBirthDetails(profileData.birth);
      if (parsed.year && parsed.month && parsed.day) {
        setBirthDate(`${parsed.year}-${parsed.month}-${parsed.day}`);
      }
      if (parsed.hour && parsed.minute) {
        let h = parseInt(parsed.hour, 10);
        if (parsed.period === "PM" && h < 12) h += 12;
        if (parsed.period === "AM" && h === 12) h = 0;
        setBirthTime(`${String(h).padStart(2, "0")}:${parsed.minute}`);
      }
      if (parsed.place) setBirthPlace(parsed.place);
      if (parsed.selectedPlace?.latitude) setLatitude(parsed.selectedPlace.latitude);
      if (parsed.selectedPlace?.longitude) setLongitude(parsed.selectedPlace.longitude);
    }
  }, [profileData, birthDate, linkedBirthDetails]);

  // Set greeting if message list is empty
  React.useEffect(() => {
    const buildGreeting = () => {
      if (linkedChartLabel) {
        if (language === "bn") {
          return {
            content: `নমস্কার! আপনার পূর্ণ কুণ্ডলী (**${linkedChartLabel}**) ও সমস্ত দশা-অষ্টকবর্গ-কেপি বিশ্লেষণ সংযুক্ত করা হয়েছে। এখন এই ছক অনুযায়ী বিবাহ, চাকরি/ব্যবসা, বিদেশ যাত্রা, দশা বা প্রতিকার সম্পর্কে যেকোনো প্রশ্ন করতে পারেন।`,
            suggested_followups: [
              "এই কুণ্ডলী অনুযায়ী আমার বিবাহ কখন ও কেমন হবে?",
              "সরকারি চাকরি নাকি ব্যবসা—কোন পথে আমার উন্নতি বেশি?",
              "বর্তমান দশা ও সাড়ে সাতির প্রভাব এবং সঠিক প্রতিকার কী?",
            ],
          };
        }
        if (language === "hi") {
          return {
            content: `नमस्ते! आपकी पूर्ण कुंडली (**${linkedChartLabel}**) व दशा-अष्टकवर्ग-केपी गणना जुड़ चुकी है। अब आप अपनी कुंडली के अनुसार विवाह, सरकारी नौकरी या व्यापार, विदेश यात्रा और उपायों से जुड़ा कोई भी प्रश्न पूछ सकते हैं।`,
            suggested_followups: [
              "मेरी कुंडली के अनुसार विवाह कब और कैसा होगा?",
              "सरकारी नौकरी या व्यापार—मेरे लिए कौन-सा मार्ग श्रेष्ठ है?",
              "मेरी वर्तमान दशा, साढ़ेसाती और अचूक उपाय बताएं।",
            ],
          };
        }
        return {
          content: `Namaste! Your full Vedic & KP birth chart (**${linkedChartLabel}**) is now linked with Dasha, Navamsa (D9), Ashtakavarga & Event Calculator insights. Ask anything specific about your chart below.`,
          suggested_followups: [
            "When will I marry according to my KP & Dasha timing?",
            "Should I choose Government/Corporate Job or Business?",
            "Explain my current Mahadasha, Sade Sati & best remedies.",
          ],
        };
      }
      return WELCOME_MESSAGES[language] || WELCOME_MESSAGES.bn;
    };

    if (messages.length === 0 || (messages.length === 1 && messages[0].role === "assistant")) {
      const welcome = buildGreeting();
      setMessages([
        {
          role: "assistant",
          content: welcome.content,
          timestamp: new Date().toISOString(),
          suggested_followups: welcome.suggested_followups,
        },
      ]);
    }
  }, [language, linkedChartLabel]);

  // Smooth scroll within the message container
  React.useEffect(() => {
    const list = chatBottomRef.current?.parentElement;
    if (!list) return;
    list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, loading, statusLine]);

  function saveBirthProfile() {
    const profile = {
      date: birthDate,
      time: birthTime,
      place: birthPlace,
      lat: latitude || 22.5726,
      lon: longitude || 88.3639,
    };
    localStorage.setItem("astra_ai_birth_profile", JSON.stringify(profile));
    setShowBirthModal(false);
    toast.success(
      language === "bn"
        ? "জন্ম বিবরণ সফলভাবে সংরক্ষিত হয়েছে! পরবর্তী সকল প্রশ্ন আপনার কুন্ডলীর সাথে মিলিয়ে গণনা করা হবে।"
        : language === "hi"
        ? "जन्म विवरण सफलतापूर्वक सहेजा गया! आगामी सभी प्रश्न आपकी कुंडली से मिलाकर जाँचे जाएँगे।"
        : "Birth details saved! All subsequent questions will be analyzed using your chart.",
    );
  }

  function handleAutoFillProfile() {
    if (!profileData?.birth) {
      toast.info(
        language === "bn"
          ? "আপনার অ্যাকাউন্টে কোনো সংরক্ষিত জন্ম বিবরণ পাওয়া যায়নি।"
          : language === "hi"
          ? "आपकी प्रोफ़ाइल में सहेजा गया जन्म विवरण नहीं मिला।"
          : "No saved birth details found in your profile.",
      );
      return;
    }
    const parsed = parseProfileBirthDetails(profileData.birth);
    if (parsed.year && parsed.month && parsed.day) {
      setBirthDate(`${parsed.year}-${parsed.month}-${parsed.day}`);
    }
    if (parsed.hour && parsed.minute) {
      let h = parseInt(parsed.hour, 10);
      if (parsed.period === "PM" && h < 12) h += 12;
      if (parsed.period === "AM" && h === 12) h = 0;
      setBirthTime(`${String(h).padStart(2, "0")}:${parsed.minute}`);
    }
    if (parsed.place) setBirthPlace(parsed.place);
    if (parsed.selectedPlace?.latitude) setLatitude(parsed.selectedPlace.latitude);
    if (parsed.selectedPlace?.longitude) setLongitude(parsed.selectedPlace.longitude);

    toast.success(
      language === "bn"
        ? "প্রোফাইল থেকে তথ্য লোড করা হয়েছে!"
        : language === "hi"
        ? "प्रोफ़ाइल से विवरण सफलतापूर्वक लिया गया!"
        : "Loaded details from profile!",
    );
  }

  function clearChat() {
    if (confirm(t.newChatConfirm)) {
      const newId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      setSessionId(newId);
      localStorage.setItem("astra_ai_session_id", newId);
      const welcome = WELCOME_MESSAGES[language] || WELCOME_MESSAGES.bn;
      setMessages([
        {
          role: "assistant",
          content: welcome.content,
          timestamp: new Date().toISOString(),
          suggested_followups: welcome.suggested_followups,
        },
      ]);
      setFeedbackGiven({});
      toast.success(t.newChatSuccess);
    }
  }

  // Cleanup timer & audio stream on unmount
  React.useEffect(() => {
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (recorderRef.current) recorderRef.current.cancel();
    };
  }, []);

  async function openSessionsHistory() {
    setShowSessionsDrawer(true);
    if (!isSignedIn) return;
    setLoadingSessions(true);
    try {
      const page = await aiAstrologerApi.listSessionsPage();
      setSessionsList(page.items);
      setSessionsCursor(page.hasMore ? page.nextCursor : null);
    } catch {
      setSessionsList([]);
      setSessionsCursor(null);
    } finally {
      setLoadingSessions(false);
    }
  }

  async function loadMoreSessions() {
    if (!sessionsCursor || loadingMoreSessions) return;
    setLoadingMoreSessions(true);
    try {
      const page = await aiAstrologerApi.listSessionsPage(sessionsCursor);
      // A session used while scrolling can move up a page; keep the first copy.
      setSessionsList((prev) => {
        const seen = new Set(prev.map((s) => s.session_id));
        return [...prev, ...page.items.filter((s) => !seen.has(s.session_id))];
      });
      setSessionsCursor(page.hasMore ? page.nextCursor : null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not load more sessions.");
    } finally {
      setLoadingMoreSessions(false);
    }
  }

  async function handleSelectHistorySession(targetSessionId: string) {
    setLoadingSessionId(targetSessionId);
    try {
      const data = await aiAstrologerApi.getSession(
        targetSessionId,
        isSignedIn ? null : getGuestAiToken(targetSessionId),
      );
      setSessionId(data.session_id);
      localStorage.setItem("astra_ai_session_id", data.session_id);
      if (Array.isArray(data.messages) && data.messages.length > 0) {
        setMessages(data.messages);
      }
      setFeedbackGiven({});
      setShowSessionsDrawer(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not load past session.");
    } finally {
      setLoadingSessionId(null);
    }
  }

  async function handleDeleteHistorySession(targetSessionId: string) {
    try {
      await aiAstrologerApi.deleteSession(
        targetSessionId,
        isSignedIn ? null : getGuestAiToken(targetSessionId),
      );
      setSessionsList((prev) => prev.filter((s) => s.session_id !== targetSessionId));
      if (targetSessionId === sessionId) {
        const newId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        setSessionId(newId);
        localStorage.setItem("astra_ai_session_id", newId);
        const welcome = WELCOME_MESSAGES[language] || WELCOME_MESSAGES.bn;
        setMessages([
          {
            role: "assistant",
            content: welcome.content,
            timestamp: new Date().toISOString(),
            suggested_followups: welcome.suggested_followups,
          },
        ]);
        setFeedbackGiven({});
      }
      toast.success(language === "bn" ? "সেশন মুছে ফেলা হয়েছে" : "Session deleted");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete session.");
    }
  }

  async function handlePurgeMemory() {
    setPurgingMemory(true);
    try {
      await aiAstrologerApi.purgeMemory(
        sessionId,
        isSignedIn ? null : getGuestAiToken(sessionId),
      );
      const newId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      setSessionId(newId);
      localStorage.setItem("astra_ai_session_id", newId);
      const welcome = WELCOME_MESSAGES[language] || WELCOME_MESSAGES.bn;
      setMessages([
        {
          role: "assistant",
          content: welcome.content,
          timestamp: new Date().toISOString(),
          suggested_followups: welcome.suggested_followups,
        },
      ]);
      setFeedbackGiven({});
      setShowPurgeModal(false);
      toast.success(t.purgeSuccess);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to purge AI memory.");
    } finally {
      setPurgingMemory(false);
    }
  }

  const cancelVoiceRecording = React.useCallback(() => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (recorderRef.current) {
      recorderRef.current.cancel();
      recorderRef.current = null;
    }
    setRecording(false);
    setRecordingDuration(0);
    toast.info(
      language === "bn"
        ? "ভয়েস রেকর্ডিং বাতিল করা হয়েছে।"
        : language === "hi"
        ? "वॉइस रिकॉर्डिंग रद्द की गई।"
        : "Voice recording cancelled.",
    );
  }, [language]);

  const stopVoiceRecording = React.useCallback(async () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    const recorder = recorderRef.current;
    recorderRef.current = null;
    setRecording(false);
    setRecordingDuration(0);

    if (!recorder) return;
    setTranscribing(true);

    try {
      const audio = await recorder.stop();
      if (audio.size < 1200) {
        toast.info(
          language === "bn"
            ? "রেকর্ডিং খুব ছোট ছিল, অনুগ্রহ করে আবার বলুন।"
            : language === "hi"
            ? "रिकॉर्डिंग बहुत छोटी थी, कृपया पुनः बोलें।"
            : "Recording was too short, please speak again.",
        );
        return;
      }
      const text = await transcribe(audio);
      if (text) {
        setInputQuery((prev) => (prev ? `${prev} ${text}` : text));
        toast.success(t.transcriptionSuccess);
        inputRef.current?.focus();
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not transcribe audio.");
    } finally {
      setTranscribing(false);
    }
  }, [language, t.transcriptionSuccess]);

  async function startVoiceRecording() {
    if (loading || transcribing || recording) return;

    if (!canRecord()) {
      toast.error(
        language === "bn"
          ? "এই ব্রাউজারে ভয়েস রেকর্ডিং সাপোর্ট নেই।"
          : language === "hi"
          ? "इस ब्राउज़र में वॉइस रिकॉर्डिंग उपलब्ध नहीं है।"
          : "Voice recording is not supported in this browser.",
      );
      return;
    }
    try {
      recorderRef.current = await startRecording();
      setRecording(true);
      setRecordingDuration(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch {
      toast.error(
        language === "bn"
          ? "মাইক্রোফোন ব্যবহারের অনুমতি দিন।"
          : language === "hi"
          ? "कृपया माइक्रोफ़ोन की अनुमति दें।"
          : "Please allow microphone access.",
      );
    }
  }

  function toggleVoiceRecording() {
    if (recording) {
      void stopVoiceRecording();
    } else {
      void startVoiceRecording();
    }
  }

  async function handleSendMessage(textToSend?: string) {
    const query = (textToSend || inputQuery).trim();
    if (!query || loading) return;

    celestialAudio.playSendChime();
    setInputQuery("");
    const userMsgId = `user_${Date.now()}`;
    const userMsg: AIChatMessage = {
      id: userMsgId,
      role: "user",
      content: query,
      timestamp: new Date().toISOString(),
    };

    const asstMsgId = `asst_${Date.now()}`;
    const initialAssistantMsg: AIChatMessage = {
      id: asstMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg, initialAssistantMsg]);
    setLoading(true);
    setStatusLine(t.thinking);

    const controller = new AbortController();
    streamRef.current?.abort();
    streamRef.current = controller;

    let streamed = "";
    const reqBody = {
      message: query,
      session_id: sessionId || undefined,
      birth_details: linkedBirthDetails || undefined,
      birth_date: birthDate || undefined,
      birth_time: birthTime || undefined,
      birth_place: birthPlace || undefined,
      latitude: latitude || (birthPlace ? 22.5726 : undefined),
      longitude: longitude || (birthPlace ? 88.3639 : undefined),
      kundli_context: linkedKundliContext || undefined,
      preferred_language: language,
    };

    const applyFinalReply = (
      replyText: string,
      sid?: string,
      toolsCalled?: string[],
      citations?: AIChatMessage["citations"],
      followups?: string[],
      guestToken?: string,
    ) => {
      const resolvedSid = sid || sessionId;
      if (guestToken && resolvedSid) {
        saveGuestAiToken(resolvedSid, guestToken);
      }
      if (sid && sid !== sessionId) {
        setSessionId(sid);
        localStorage.setItem("astra_ai_session_id", sid);
      }
      setStatusLine(null);
      setMessages((prev) => {
        const next = [...prev];
        let targetIdx = -1;
        for (let i = next.length - 1; i >= 0; i--) {
          if (next[i].id === asstMsgId) {
            targetIdx = i;
            break;
          }
        }
        if (targetIdx === -1) {
          for (let i = next.length - 1; i >= 0; i--) {
            if (next[i].role === "assistant") {
              targetIdx = i;
              break;
            }
          }
        }
        if (targetIdx !== -1) {
          next[targetIdx] = {
            ...next[targetIdx],
            content: replyText,
            tools_called: toolsCalled,
            citations,
            suggested_followups: followups,
          };
        }
        return next;
      });
      celestialAudio.playReceiveChime();
      setLoading(false);
    };

    try {
      for await (const event of askAstrologer(reqBody, controller.signal)) {
        if (event.type === "status") {
          setStatusLine(event.message);
        } else if (event.type === "delta" || event.type === "replace") {
          streamed = event.type === "replace" ? event.text : streamed + event.text;
          setStatusLine(null);
          setMessages((prev) => {
            const next = [...prev];
            let targetIdx = -1;
            for (let i = next.length - 1; i >= 0; i--) {
              if (next[i].id === asstMsgId) {
                targetIdx = i;
                break;
              }
            }
            if (targetIdx === -1) {
              for (let i = next.length - 1; i >= 0; i--) {
                if (next[i].role === "assistant") {
                  targetIdx = i;
                  break;
                }
              }
            }
            if (targetIdx !== -1) {
              next[targetIdx] = { ...next[targetIdx], content: streamed };
            }
            return next;
          });
        } else if (event.type === "error") {
          throw new Error(event.message);
        } else if (event.type === "done") {
          applyFinalReply(
            event.reply || streamed,
            event.session_id,
            event.tools_called,
            event.citations as AIChatMessage["citations"],
            event.suggested_followups,
            event.guest_token,
          );
          break;
        }
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (!streamed) {
        try {
          const fallbackRes = await aiAstrologerApi.chat(
            reqBody,
            isSignedIn ? null : getGuestAiToken(sessionId),
          );
          applyFinalReply(
            fallbackRes.reply,
            fallbackRes.session_id,
            fallbackRes.tools_called,
            fallbackRes.citations as AIChatMessage["citations"],
            fallbackRes.suggested_followups,
            fallbackRes.guest_token,
          );
          return;
        } catch {
          // fall through to standard toast error below
        }
      }
      setMessages((prev) => prev.filter((m) => !(m.id === asstMsgId && !m.content)));
      console.error("Chat error:", err);
      toast.error(
        language === "bn"
          ? "উত্তর প্রদানে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।"
          : language === "hi"
          ? "उत्तर देने में समस्या आई। कृपया पुनः प्रयास करें।"
          : "Encountered a momentary connection issue. Please try again.",
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `asst_err_${Date.now()}`,
          role: "assistant",
          content:
            language === "bn"
              ? "দুঃখিত, বৈদিক গণনা সার্ভারের সাথে সংযোগে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে কয়েক মুহূর্ত পর পুনরায় প্রশ্নটি করুন।"
              : language === "hi"
              ? "क्षमा करें, वैदिक गणना सर्वर से जुड़ने में समस्या हुई। कृपया कुछ क्षण बाद पुनः प्रयास करें।"
              : "Apologies, the astrological computation engine had a temporary connection hiccup. Please ask again in a moment.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      setStatusLine(null);
      streamRef.current = null;
    }
  }

  function handleFeedback(msgIndex: number, rating: number) {
    const msg = messages[msgIndex];
    if (!msg || msg.role !== "assistant") return;

    if (rating === -1) {
      setDislikeModalIndex(msgIndex);
      return;
    }

    setFeedbackGiven((prev) => ({ ...prev, [msgIndex]: 1 }));
    const prevUserMsg = messages
      .slice(0, msgIndex)
      .reverse()
      .find((m) => m.role === "user");

    aiAstrologerApi
      .sendFeedback({
        session_id: sessionId,
        user_query: prevUserMsg?.content || "User Query",
        ai_response: msg.content,
        rating: 1,
        message_index: msgIndex,
      }, isSignedIn ? null : getGuestAiToken(sessionId))
      .then(() => toast.success(t.feedbackPositive))
      .catch(() => {});
  }

  function submitDislikeFeedback() {
    if (dislikeModalIndex === null) return;
    const msgIndex = dislikeModalIndex;
    const msg = messages[msgIndex];
    const prevUserMsg = messages
      .slice(0, msgIndex)
      .reverse()
      .find((m) => m.role === "user");

    setFeedbackGiven((prev) => ({ ...prev, [msgIndex]: -1 }));

    aiAstrologerApi
      .sendFeedback({
        session_id: sessionId,
        user_query: prevUserMsg?.content || "User Query",
        ai_response: msg.content,
        rating: -1,
        feedback_reason: dislikeReason.trim(),
        message_index: msgIndex,
      }, isSignedIn ? null : getGuestAiToken(sessionId))
      .then(() => {
        toast.info(
          language === "bn"
            ? "আপনার প্রতিক্রিয়া আমাদের প্রধান জ্যোতিষী প্যানেলে পাঠানো হয়েছে সংশোধনের জন্য।"
            : language === "hi"
            ? "आपकी प्रतिक्रिया मुख्य ज्योतिषी पैनल को भेजी गई है।"
            : "Your feedback has been sent to our Chief Astrologer panel.",
        );
        setDislikeModalIndex(null);
        setDislikeReason("");
      })
      .catch(() => {
        setDislikeModalIndex(null);
      });
  }

  function copyToClipboard(text: string, idx: number) {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    toast.success(t.copySuccess);
    setTimeout(() => setCopiedIndex(null), 2000);
  }

  const promptList = SUGGESTED_PROMPTS[language] || SUGGESTED_PROMPTS.bn;
  const isFreshConversation = messages.length <= 1;

  return (
    <div
      data-full-viewport="true"
      className="flex h-dvh flex-col overflow-hidden bg-gradient-to-b from-[#fffcf7] via-[#fffdfa] to-[#fbf7f0] text-slate-800"
    >
      <SiteHeader />

      {/* Main Full-Viewport Shell */}
      <main className="relative flex flex-1 flex-col overflow-hidden">
        {/* Subtle Ambient Celestial Background Glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 size-[600px] rounded-full bg-gradient-to-br from-amber-300/15 via-gold-400/10 to-transparent blur-3xl" />
          <div className="absolute -bottom-40 right-10 size-[450px] rounded-full bg-gradient-to-tr from-amber-400/10 to-transparent blur-3xl" />
        </div>

        {/* ===================================================================
            Glassmorphic Header Bar (Compact & High-Tech)
            =================================================================== */}
        <header className="relative z-20 shrink-0 border-b border-amber-200/60 bg-white/85 px-3 py-2.5 backdrop-blur-xl sm:px-6">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            {/* Left: Brand Identity with live pulse indicator */}
            <div className="flex items-center gap-3">
              <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl shadow-[0_4px_16px_rgba(217,119,6,0.3)] ring-1 ring-amber-300/60">
                <Image
                  src="/logo.png"
                  alt="DivinLink AI Astrologer"
                  width={40}
                  height={40}
                  className="size-full object-contain"
                  priority
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-sm sm:text-base font-bold text-amber-950 tracking-tight leading-none">
                    {t.title}
                  </h1>
                  <span className="hidden items-center gap-1 rounded-full border border-emerald-300/70 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 shadow-2xs sm:inline-flex">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Vedic 2.10</span>
                  </span>
                </div>
                <p className="hidden text-[11px] text-amber-900/60 sm:block">
                  {t.badge}
                </p>
              </div>
            </div>

            {/* Right: Actions (Kundli Link, Language, New Chat) */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Kundli Link Status Capsule */}
              <button
                type="button"
                onClick={() => setShowBirthModal(true)}
                title={t.modalTitle}
                className={`group flex min-h-9 items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold press transition-all cursor-pointer ${
                  birthDate
                    ? "border-amber-300 bg-gradient-to-r from-amber-100/90 via-amber-50 to-amber-100/80 text-amber-900 shadow-2xs hover:shadow-xs hover:border-amber-400"
                    : "border-amber-200/80 bg-white/90 text-amber-800 shadow-2xs hover:bg-amber-50/80 hover:border-amber-300"
                }`}
              >
                <Compass className={`size-3.5 transition-transform group-hover:rotate-45 ${birthDate ? "text-amber-600" : "text-amber-500"}`} />
                <span className="max-w-[110px] truncate sm:max-w-[180px]">
                  {birthDate
                    ? `${birthPlace ? birthPlace.split(",")[0] : "Kundli"} • ${birthDate.split("-")[0]}`
                    : t.linkKundli}
                </span>
                {birthDate && <span className="text-[10px] text-emerald-600 font-bold">✓</span>}
              </button>

              {/* Past Sessions Drawer Trigger */}
              <button
                type="button"
                onClick={() => void openSessionsHistory()}
                title={language === "bn" ? "পূর্ববর্তী কথোপকথন" : "Past AI Sessions"}
                className="group flex min-h-9 items-center gap-1.5 rounded-xl border border-amber-200/80 bg-white/90 px-2 sm:px-2.5 py-1.5 text-xs font-semibold text-amber-900 shadow-2xs press transition-all hover:border-amber-300 hover:bg-amber-50 cursor-pointer"
              >
                <History className="size-3.5 text-amber-600" />
                <span className="hidden md:inline text-[11px] font-bold">
                  {language === "bn" ? "হিস্ট্রি" : language === "hi" ? "इतिहास" : "History"}
                </span>
              </button>

              {messages.length > 0 && (
                <FeaturePdfButton
                  endpoint={endpoints.aiAstrologer.pdf}
                  filenamePrefix="AI_Astrologer_Chat"
                  subjectName={user?.full_name || "Seeker"}
                  compact
                  getPayload={(pdfLang) => ({
                    ...(sessionId ? { session_id: sessionId } : {}),
                    session_data: {
                      session_id: sessionId || "current",
                      title: "DivinLink AI Astrologer Consultation",
                      messages,
                    },
                    subject_name: user?.full_name || "Seeker",
                    language: pdfLang,
                  })}
                />
              )}

              {/* Purge Cosmic Memory (Privacy) Button */}
              <button
                type="button"
                onClick={() => setShowPurgeModal(true)}
                title={t.purgeMemoryTooltip}
                className="group flex min-h-9 items-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50/60 px-2 sm:px-2.5 py-1.5 text-xs font-semibold text-rose-700 shadow-2xs press transition-all hover:border-rose-300 hover:bg-rose-100/70 cursor-pointer"
              >
                <ShieldAlert className="size-3.5 text-rose-600 transition-transform group-hover:scale-110" />
                <span className="hidden md:inline text-[11px] font-bold">
                  {t.purgeMemory}
                </span>
              </button>

              {/* Sound Toggle Button */}
              <button
                type="button"
                onClick={toggleSound}
                className={`flex size-8 sm:size-9 items-center justify-center rounded-xl border press transition-all cursor-pointer ${
                  soundEnabled
                    ? "border-amber-300 bg-amber-50/80 text-amber-900 shadow-2xs hover:bg-amber-100"
                    : "border-stone-200 bg-white/90 text-stone-400 shadow-2xs hover:bg-stone-50 hover:text-stone-600"
                }`}
                title={
                  soundEnabled
                    ? "Sound chime enabled (click to mute)"
                    : "Sound muted (click to enable)"
                }
              >
                {soundEnabled ? (
                  <Volume2 className="size-3.5 text-amber-700" />
                ) : (
                  <VolumeX className="size-3.5" />
                )}
              </button>

              {/* Language Switcher Pill */}
              <div className="inline-flex items-center rounded-xl border border-amber-200/80 bg-white/90 p-0.5 text-xs shadow-2xs">
                {(
                  [
                    { code: "bn", label: "বাং" },
                    { code: "hi", label: "हिं" },
                    { code: "en", label: "EN" },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => void setLanguage(l.code)}
                    className={`min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg px-2 py-2 text-[11px] font-bold press transition-all ${
                      language === l.code
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs"
                        : "text-slate-600 hover:text-amber-900 hover:bg-amber-50"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              {/* New Session Button */}
              <button
                type="button"
                onClick={clearChat}
                className="flex size-8 sm:size-9 items-center justify-center rounded-xl border border-amber-200/70 bg-white/90 text-slate-500 shadow-2xs press transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 active:scale-95 cursor-pointer"
                title={t.newChat}
              >
                <RotateCcw className="size-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* ===================================================================
            Chat Message Stream (Dynamic Viewport Scroller)
            =================================================================== */}
        <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {/* Interactive 3D Robot Hero + Welcome Topics (Shown only on fresh session) */}
          {isFreshConversation && (
            <div className="my-auto py-3 sm:py-5 space-y-6 fade-in">
              <AiGuruHero3D
                language={
                  language === "bn" || language === "hi" || language === "en"
                    ? language
                    : "bn"
                }
                paused={
                  !isFreshConversation ||
                  showBirthModal ||
                  showSessionsDrawer ||
                  showPurgeModal ||
                  dislikeModalIndex !== null
                }
                onStartClick={() => {
                  inputRef.current?.focus();
                  inputRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }}
              />

              {/* Attached Kundli Context Banner when navigated from /kundli */}
              {linkedChartLabel && (
                <div className="mx-auto max-w-2xl rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-purple-50 px-4 py-3.5 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-left">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                        <Sparkles className="size-4" />
                      </span>
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                          {language === "bn"
                            ? "পূর্ণ কুণ্ডলী কনটেক্সট সংযুক্ত"
                            : language === "hi"
                              ? "पूर्ण कुंडली संदर्भ जुड़ा है"
                              : "Full Kundli Chart Context Linked"}
                        </div>
                        <div className="text-xs font-bold text-slate-900">{linkedChartLabel}</div>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 shrink-0">
                      ✓ {t.kundliLinked}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(language === "bn"
                      ? [
                          "আমার বিবাহ কখন হবে?",
                          "সরকারি চাকরি নাকি ব্যবসা?",
                          "বিদেশ যাত্রা ও সম্পত্তি যোগ?",
                          "সাড়ে সাতি ও প্রতিকার বলুন",
                        ]
                      : language === "hi"
                        ? [
                            "मेरा विवाह कब होगा?",
                            "सरकारी नौकरी या व्यापार?",
                            "विदेश यात्रा व संपत्ति योग?",
                            "दशा, साढ़ेसाती व उपाय",
                          ]
                        : [
                            "When will I marry?",
                            "Govt Job vs Business?",
                            "Foreign settlement timing?",
                            "My Dasha & best remedies",
                          ]
                    ).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void handleSendMessage(q)}
                        className="rounded-full border border-indigo-200 bg-white hover:bg-indigo-600 hover:text-white px-2.5 py-1 text-[11px] font-semibold text-indigo-900 transition-colors cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Kundli Prompt Banner if not linked */}
              {!birthDate && (
                <div className="mx-auto max-w-2xl rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-100/80 via-white to-amber-100/60 p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-left">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-800">
                      <Sparkles className="size-4 text-amber-600 animate-pulse" />
                    </span>
                    <p className="text-xs font-semibold text-amber-950">
                      {t.linkKundliPrompt}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setShowBirthModal(true)}
                    className="shrink-0 bg-gradient-to-r from-amber-600 to-amber-700 text-white font-bold text-xs shadow-xs hover:from-amber-700 hover:to-amber-800 cursor-pointer"
                  >
                    {t.linkKundli}
                  </Button>
                </div>
              )}

              {/* Categorized Suggested Prompt Cards */}
              <div className="mx-auto max-w-4xl text-left">
                <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900/80">
                  <Wand2 className="size-3.5 text-amber-600" />
                  {t.popularTopics}
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {promptList.map((p, idx) => {
                    const Icon = p.icon;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSendMessage(p.query)}
                        disabled={loading}
                        className={`group relative flex flex-col justify-between rounded-2xl border bg-white/95 hover:bg-white p-4 text-left shadow-2xs backdrop-blur-xs press transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer ${p.gradient}`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-800 group-hover:bg-amber-500/20 group-hover:scale-110 transition-all shadow-2xs">
                              <Icon className="size-4" />
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900/70 bg-amber-50/80 px-2 py-0.5 rounded-full border border-amber-200/50">
                                {p.category}
                              </span>
                              <ArrowRight className="size-3 text-amber-500 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-amber-700 transition-all duration-200" />
                            </div>
                          </div>
                          <h3 className="mt-2.5 text-xs sm:text-[13px] font-bold text-stone-900 group-hover:text-amber-900 transition-colors">
                            {p.title}
                          </h3>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[11px] text-stone-500 leading-snug group-hover:text-stone-600 transition-colors">
                          {p.query}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Messages Feed */}
          <div className="mx-auto w-full max-w-4xl space-y-4">
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";

              // Don't duplicate initial welcome message in active feed if user has sent messages
              if (!isUser && isFreshConversation && idx === 0) {
                return null;
              }

              const isCurrentStreaming = loading && idx === messages.length - 1;

              return (
                <div
                  key={msg.id || idx}
                  className={`flex items-start gap-3 ${isUser ? "justify-end" : "justify-start"} fade-in`}
                >
                  {/* Assistant Avatar - Pinned to top-left */}
                  {!isUser && (
                    <AiAvatar
                      size={36}
                      className="mt-0.5 shrink-0 ring-2 ring-amber-300/40"
                      active={isCurrentStreaming}
                    />
                  )}

                  <div
                    className={`relative max-w-[90%] sm:max-w-[78%] rounded-2xl p-4 sm:p-5 transition-shadow ${
                      isUser
                        ? "rounded-tr-xs bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-md border border-amber-500/20"
                        : "rounded-tl-xs bg-white/95 border border-amber-200/60 text-slate-800 shadow-[0_4px_20px_-8px_rgba(217,119,6,0.15)] backdrop-blur-md"
                    }`}
                  >
                    {/* Message Body */}
                    {isUser ? (
                      <div className="font-sans text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-slate-100">
                        {msg.content}
                      </div>
                    ) : !msg.content ? (
                      /* Live Calculating / Thinking state inside the bubble while waiting for stream */
                      <div className="space-y-2 py-1">
                        <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                          <RefreshCw className="size-3.5 animate-spin text-amber-600 shrink-0" />
                          <span>{statusLine || t.thinking}</span>
                        </div>
                        <div className="flex items-center gap-1.5 py-0.5">
                          <span className="size-2 rounded-full bg-amber-400 animate-bounce" />
                          <span className="size-2 rounded-full bg-amber-500 animate-bounce [animation-delay:0.2s]" />
                          <span className="size-2 rounded-full bg-amber-600 animate-bounce [animation-delay:0.4s]" />
                        </div>
                      </div>
                    ) : (
                      <div className="relative">
                        <AiMarkdown className="font-sans leading-relaxed text-slate-800">
                          {msg.content}
                        </AiMarkdown>
                        {isCurrentStreaming && (
                          <span className="inline-block size-2 ml-1 rounded-full bg-amber-500 animate-pulse align-middle" />
                        )}
                      </div>
                    )}

                    {/* Interactive Suggested Follow-up Pills */}
                    {!isUser && msg.suggested_followups && msg.suggested_followups.length > 0 && (
                      <div className="mt-3.5 pt-3 border-t border-amber-200/60 space-y-2">
                        <p className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                          {t.followupHeader}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.suggested_followups.map((followup, fIdx) => (
                            <button
                              key={fIdx}
                              type="button"
                              onClick={() => handleSendMessage(followup)}
                              disabled={loading}
                              className="group flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50/70 px-3 py-1 text-[11px] font-medium text-amber-950 shadow-2xs hover:bg-amber-100 hover:border-amber-400 press transition-all text-left cursor-pointer"
                            >
                              <span>{followup}</span>
                              <span className="text-amber-600 transition-transform group-hover:translate-x-0.5">➔</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Footer: Copy & Feedback */}
                    {!isUser && msg.content && (
                      <div className="mt-3.5 pt-2.5 border-t border-amber-200/40 flex items-center justify-between text-xs text-slate-500">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => copyToClipboard(msg.content, idx)}
                            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-amber-100/60 hover:text-amber-900 press transition-colors cursor-pointer"
                            title="Copy message"
                          >
                            {copiedIndex === idx ? (
                              <>
                                <Check className="size-3 text-emerald-600" />
                                <span className="text-emerald-700 text-[10px] font-bold">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="size-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="hidden sm:inline text-[11px] text-slate-400">
                            {t.helpfulPrompt}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFeedback(idx, 1)}
                            disabled={feedbackGiven[idx] !== undefined}
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg press transition-colors cursor-pointer ${
                              feedbackGiven[idx] === 1
                                ? "text-emerald-700 bg-emerald-100 ring-1 ring-emerald-300 font-bold"
                                : "text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"
                            } disabled:pointer-events-none`}
                            title="Helpful"
                          >
                            <ThumbsUp className="size-3.5" />
                            {feedbackGiven[idx] === 1 && (
                              <span className="text-[10px] text-emerald-700 font-bold">✓</span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(idx, -1)}
                            disabled={feedbackGiven[idx] !== undefined}
                            className={`flex items-center gap-1 px-2 py-1 rounded-lg press transition-colors cursor-pointer ${
                              feedbackGiven[idx] === -1
                                ? "text-rose-700 bg-rose-100 ring-1 ring-rose-300 font-bold"
                                : "text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            } disabled:pointer-events-none`}
                            title="Needs improvement"
                          >
                            <ThumbsDown className="size-3.5" />
                            {feedbackGiven[idx] === -1 && (
                              <span className="text-[10px] text-rose-700 font-bold">✕</span>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* User Avatar - Pinned to top-right */}
                  {isUser && (
                    <div className="size-9 rounded-2xl bg-gradient-to-tr from-amber-600 to-amber-700 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5 ring-1 ring-amber-400/50">
                      <User className="size-4" />
                    </div>
                  )}
                </div>
              );
            })}

            <div ref={chatBottomRef} />
          </div>
        </div>

        {/* ===================================================================
            Floating Bottom Composer (Clean, Pinned, Zero Overlap)
            =================================================================== */}
        <div className="relative z-20 shrink-0 border-t border-amber-200/50 bg-white/90 px-3 py-2.5 backdrop-blur-xl sm:px-6">
          <div className="mx-auto max-w-4xl">
            {/* Quick Prompt Pill Drawer (when chatting actively) */}
            {!isFreshConversation && (
              <div className="mb-2 flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-amber-900/60">
                  {language === "bn" ? "পরামর্শ:" : language === "hi" ? "सुझाव:" : "Quick:"}
                </span>
                {promptList.slice(0, 4).map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(p.query)}
                    disabled={loading}
                    className="shrink-0 rounded-full border border-amber-200/80 bg-amber-50/70 px-2.5 py-0.5 text-[11px] font-medium text-amber-950 hover:bg-amber-100 hover:border-amber-300 press transition-colors cursor-pointer"
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form & Voice Recording Bar */}
            {recording ? (
              <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-gradient-to-r from-rose-50 via-white to-rose-50 p-2 sm:px-4 sm:py-2.5 shadow-sm">
                {/* Left: Pulsing Red Recording Indicator + Timer */}
                <div className="flex items-center gap-2.5">
                  <span className="relative flex size-3">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-rose-400 opacity-75" />
                    <span className="relative inline-flex size-3 rounded-full bg-rose-600" />
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-bold text-rose-700">
                    {formatDuration(recordingDuration)}
                  </span>
                  <span className="hidden sm:inline text-xs font-semibold text-rose-900">
                    {t.recording}
                  </span>
                </div>

                {/* Center: Animated Equalizer Waveform */}
                <div className="flex items-center gap-1 px-2">
                  <span className="h-2 w-1 rounded-full bg-rose-400 animate-pulse [animation-duration:0.6s]" />
                  <span className="h-4 w-1 rounded-full bg-rose-500 animate-pulse [animation-duration:0.4s]" />
                  <span className="h-6 w-1 rounded-full bg-rose-600 animate-pulse [animation-duration:0.8s]" />
                  <span className="h-3 w-1 rounded-full bg-rose-500 animate-pulse [animation-duration:0.5s]" />
                  <span className="h-5 w-1 rounded-full bg-rose-400 animate-pulse [animation-duration:0.7s]" />
                </div>

                {/* Right: Cancel & Stop/Done Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={cancelVoiceRecording}
                    className="flex h-8 sm:h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 sm:px-3 text-xs font-medium text-slate-600 shadow-2xs hover:bg-slate-100 hover:text-slate-800 press transition-colors cursor-pointer"
                  >
                    <X className="size-3.5 text-slate-500" />
                    <span>{t.recordingCancel}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void stopVoiceRecording()}
                    className="flex h-8 sm:h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 px-3 sm:px-4 text-xs font-bold text-white shadow-xs hover:from-emerald-700 hover:to-emerald-800 press transition-all cursor-pointer"
                  >
                    <Check className="size-3.5" />
                    <span>{t.recordingDone}</span>
                  </button>
                </div>
              </div>
            ) : transcribing ? (
              <div className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-amber-300 bg-amber-50/70 p-3 text-xs font-bold text-amber-900 shadow-2xs">
                <Loader2 className="size-4 animate-spin text-amber-700" />
                <span>{t.transcribing}</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {linkedChartLabel && (
                  <div className="flex items-center justify-between rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3 py-1 text-[11px] text-indigo-900">
                    <span className="truncate font-semibold">
                      ✦ {language === "bn" ? "সংযুক্ত ছক:" : language === "hi" ? "संलग्न कुंडली:" : "Active Kundli:"}{" "}
                      <strong>{linkedChartLabel}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setLinkedChartLabel(null);
                        setLinkedKundliContext(null);
                        setLinkedBirthDetails(null);
                        try {
                          sessionStorage.removeItem("astra_kundli_ai_context");
                        } catch {
                          // ignore
                        }
                      }}
                      className="ml-2 shrink-0 text-[10px] font-bold text-indigo-700 hover:underline cursor-pointer"
                    >
                      {language === "bn" ? "সরিয়ে দিন" : language === "hi" ? "हटाएँ" : "Detach"}
                    </button>
                  </div>
                )}
                <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="relative flex items-center gap-2 rounded-2xl border border-stone-200/90 hover:border-amber-300/80 bg-white p-1.5 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.06)] transition-all focus-within:border-amber-400 focus-within:shadow-[0_4px_20px_-4px_rgba(217,119,6,0.15)] outline-none"
              >
                <input
                  ref={inputRef}
                  type="text"
                  placeholder={t.placeholder}
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  disabled={loading}
                  enterKeyHint="send"
                  autoComplete="off"
                  style={{ outline: "none", boxShadow: "none" }}
                  className="no-focus-ring min-w-0 flex-1 bg-transparent px-3 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 border-none outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 shadow-none ring-0 disabled:opacity-60"
                />

                {/* Voice Record Toggle Button */}
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  disabled={loading || transcribing}
                  aria-label={t.holdToSpeak}
                  title={t.holdToSpeak}
                  className="no-focus-ring outline-none focus:outline-none focus-visible:outline-none flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200/60 press transition-all cursor-pointer disabled:opacity-50"
                >
                  <Mic className="size-4" />
                </button>

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!inputQuery.trim() || loading}
                  className="no-focus-ring outline-none focus:outline-none focus-visible:outline-none flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#f39419] hover:bg-[#e6860c] text-stone-950 font-bold px-5 text-xs sm:text-sm shadow-xs press transition-all active:scale-95 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-3.5" />
                  )}
                  <span className="hidden sm:inline">{t.send}</span>
                </button>
              </form>
              </div>
            )}

            {/* Footer Disclaimer */}
            <p className="mt-2 text-center text-[10px] text-slate-400 sm:text-[11px]">
              {t.disclaimer}
            </p>
          </div>
        </div>

        {/* ===================================================================
            Personalization Modal Dialog (Sleek, Blurred Backdrop)
            =================================================================== */}
        {showBirthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs fade-in">
            <div className="w-full max-w-lg rounded-3xl border border-amber-300/80 bg-white p-5 sm:p-6 shadow-2xl space-y-4 pop-in">
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-amber-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 text-white shadow-xs">
                    <Compass className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-amber-950">
                      {t.modalTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {t.modalSubtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBirthModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 press transition-colors cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Profile Auto-fill shortcut if signed in */}
              {isSignedIn && (
                <div className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-amber-50/60 px-3.5 py-2">
                  <span className="text-xs font-medium text-amber-900">
                    {user?.full_name ? `${user.full_name}'s Profile` : "Saved Profile"}
                  </span>
                  <button
                    type="button"
                    onClick={handleAutoFillProfile}
                    className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-amber-800 shadow-2xs border border-amber-200 hover:bg-amber-100 press transition-colors cursor-pointer"
                  >
                    <UserRound className="size-3" />
                    <span>{t.autofillProfile}</span>
                  </button>
                </div>
              )}

              {/* Inputs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.dobLabel}
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full rounded-xl border border-amber-200/80 bg-amber-50/20 px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.tobLabel}
                  </label>
                  <input
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className="w-full rounded-xl border border-amber-200/80 bg-amber-50/20 px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.pobLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={t.pobPlaceholder}
                    value={birthPlace}
                    onChange={(e) => setBirthPlace(e.target.value)}
                    className="w-full rounded-xl border border-amber-200/80 bg-amber-50/20 px-3 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-amber-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowBirthModal(false)}
                  className="text-xs cursor-pointer"
                >
                  {t.cancel}
                </Button>
                <Button
                  size="sm"
                  onClick={saveBirthProfile}
                  className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  {t.saveAndSync}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            Dislike Feedback Modal
            =================================================================== */}
        {dislikeModalIndex !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs fade-in">
            <div className="w-full max-w-md rounded-3xl border border-amber-300/80 bg-white p-5 shadow-2xl space-y-4 pop-in">
              <div className="flex items-center gap-2.5 text-amber-900 font-display font-bold text-base">
                <AlertCircle className="size-5 text-amber-600" />
                <span>{t.dislikeTitle}</span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {t.dislikeDesc}
              </p>

              {/* Quick suggestion chips */}
              {t.dislikeChips && t.dislikeChips.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {t.dislikeChips.map((chip, cIdx) => (
                    <button
                      key={cIdx}
                      type="button"
                      onClick={() => setDislikeReason((prev) => (prev ? `${prev}, ${chip}` : chip))}
                      className="rounded-full border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100 press transition-colors cursor-pointer"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              )}

              <textarea
                rows={3}
                placeholder={t.dislikePlaceholder}
                value={dislikeReason}
                onChange={(e) => setDislikeReason(e.target.value)}
                className="w-full rounded-2xl border border-amber-200/80 bg-amber-50/20 p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDislikeModalIndex(null)}
                  className="text-xs cursor-pointer"
                >
                  {t.cancel}
                </Button>
                <Button
                  size="sm"
                  onClick={submitDislikeFeedback}
                  className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  {t.submitFeedback}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            Purge Cosmic Memory Confirmation Modal (Privacy Protection)
            =================================================================== */}
        {showPurgeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs fade-in">
            <div className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-5 sm:p-6 shadow-2xl space-y-4 pop-in">
              <div className="flex items-start justify-between border-b border-rose-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-500 to-rose-600 text-white shadow-xs">
                    <ShieldAlert className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {t.purgeModalTitle}
                    </h3>
                    <p className="text-[11px] text-rose-600 font-medium">
                      {t.purgeModalSubtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPurgeModal(false)}
                  disabled={purgingMemory}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 press transition-colors cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {t.purgeModalDesc}
              </p>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPurgeModal(false)}
                  disabled={purgingMemory}
                  className="text-xs cursor-pointer"
                >
                  {t.cancel}
                </Button>
                <Button
                  size="sm"
                  onClick={handlePurgeMemory}
                  disabled={purgingMemory}
                  className="bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white font-bold text-xs shadow-xs cursor-pointer"
                >
                  {purgingMemory ? (
                    <Loader2 className="size-3.5 animate-spin mr-1.5" />
                  ) : (
                    <Trash2 className="size-3.5 mr-1.5" />
                  )}
                  <span>{t.purgeModalConfirm}</span>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Session History Drawer Modal (AUD-001) */}
        {showSessionsDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
            <div className="flex h-full w-full max-w-sm flex-col bg-white shadow-2xl border-l border-amber-200 animate-in slide-in-from-right duration-200">
              <div className="flex items-center justify-between border-b border-amber-100 px-5 py-4 bg-gradient-to-r from-amber-50 to-white">
                <div className="flex items-center gap-2">
                  <History className="size-4 text-amber-700" />
                  <h2 className="font-display text-sm font-bold text-amber-950">
                    {language === "bn" ? "কথোপকথনের ইতিহাস" : "Cosmic Chat Sessions"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSessionsDrawer(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-amber-100 cursor-pointer"
                  aria-label="Close session history"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="p-3 border-b border-slate-100">
                <Button
                  size="sm"
                  className="w-full gap-1.5"
                  onClick={() => {
                    const newId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
                    setSessionId(newId);
                    localStorage.setItem("astra_ai_session_id", newId);
                    const welcome = WELCOME_MESSAGES[language] || WELCOME_MESSAGES.bn;
                    setMessages([
                      {
                        role: "assistant",
                        content: welcome.content,
                        timestamp: new Date().toISOString(),
                        suggested_followups: welcome.suggested_followups,
                      },
                    ]);
                    setFeedbackGiven({});
                    setShowSessionsDrawer(false);
                    toast.success(t.newChatSuccess);
                  }}
                >
                  <Plus className="size-4" />
                  <span>{t.newChat}</span>
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {!isSignedIn ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-center text-xs text-amber-900">
                    <p className="font-semibold">
                      {language === "bn"
                        ? "আপনার পুরানো এআই চ্যাট সেশন সংরক্ষণ ও দেখতে সাইন ইন করুন।"
                        : "Sign in to save and revisit your past AI consultation sessions across devices."}
                    </p>
                    <Link href="/login?next=/ai-astrologer" className="mt-2 inline-block font-bold underline">
                      {language === "bn" ? "সাইন ইন করুন" : "Sign In"}
                    </Link>
                  </div>
                ) : loadingSessions ? (
                  <div className="flex items-center justify-center py-10 text-xs text-slate-500 gap-2">
                    <Loader2 className="size-4 animate-spin text-amber-600" />
                    <span>Loading past sessions...</span>
                  </div>
                ) : sessionsList.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-500">
                    {language === "bn"
                      ? "এখনও কোনো পুরানো কথোপকথন সংরক্ষিত নেই।"
                      : "No past consultation sessions found yet."}
                  </p>
                ) : (
                  sessionsList.map((s) => {
                    const isCurrent = s.session_id === sessionId;
                    return (
                      <div
                        key={s.session_id}
                        className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition-all ${
                          isCurrent
                            ? "border-amber-400 bg-amber-50/90 shadow-2xs"
                            : "border-slate-200 bg-white hover:border-amber-200 hover:bg-amber-50/30"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => void handleSelectHistorySession(s.session_id)}
                          disabled={loadingSessionId === s.session_id}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <p className="truncate text-xs font-bold text-slate-900">
                            {s.title || "Vedic Consultation"}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {s.message_count ?? 0} messages ·{" "}
                            {s.updated_at ? new Date(s.updated_at).toLocaleDateString() : ""}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteHistorySession(s.session_id)}
                          className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Delete session"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
                {isSignedIn && !loadingSessions && (
                  <LoadMore
                    hasMore={Boolean(sessionsCursor)}
                    loading={loadingMoreSessions}
                    onLoadMore={() => void loadMoreSessions()}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
