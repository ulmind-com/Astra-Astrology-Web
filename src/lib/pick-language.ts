"use client";

import * as React from "react";

import { ApiError } from "@/lib/api/client";
import { useLanguage } from "@/providers/language-provider";
import { SKILL_LABELS, type AstrologyLanguage, type Skill } from "@/types";

/** The text for the selected site language. All three are required, so none can be forgotten. */
export function pick<T>(language: AstrologyLanguage, en: T, bn: T, hi: T): T {
  if (language === "bn") return bn;
  if (language === "hi") return hi;
  return en;
}

export type PickText = <T>(en: T, bn: T, hi: T) => T;

/** `const { t, language } = usePick();` then `t("Book", "বুক করুন", "बुक करें")`. */
export function usePick(): { t: PickText; language: AstrologyLanguage } {
  const { language } = useLanguage();
  const t = React.useCallback(
    <T,>(en: T, bn: T, hi: T): T => pick(language, en, bn, hi),
    [language],
  );
  return { t, language };
}

export const hasBengali = (text: string) => /[\u0980-\u09FF]/.test(text);

// ------------------------------------------------------------------ names
const SKILLS_BN: Record<Skill, string> = {
  vedic_astrology: "বৈদিক জ্যোতিষ",
  numerology: "সংখ্যাতত্ত্ব",
  tarot: "ট্যারো",
  vastu: "বাস্তু",
  palmistry: "হস্তরেখা",
  face_reading: "মুখমণ্ডল বিচার",
  kp_astrology: "কেপি জ্যোতিষ",
  lal_kitab: "লাল কিতাব",
  nadi: "নাড়ী জ্যোতিষ",
  prashna: "প্রশ্ন জ্যোতিষ",
  love_relationship: "প্রেম ও সম্পর্ক",
  career_business: "কর্মজীবন ও ব্যবসা",
  finance_wealth: "অর্থ ও ধনসম্পদ",
};

const SKILLS_HI: Record<Skill, string> = {
  vedic_astrology: "वैदिक ज्योतिष",
  numerology: "अंक ज्योतिष",
  tarot: "टैरो",
  vastu: "वास्तु",
  palmistry: "हस्तरेखा",
  face_reading: "मुखाकृति विचार",
  kp_astrology: "केपी ज्योतिष",
  lal_kitab: "लाल किताब",
  nadi: "नाड़ी ज्योतिष",
  prashna: "प्रश्न ज्योतिष",
  love_relationship: "प्रेम और संबंध",
  career_business: "करियर और व्यापार",
  finance_wealth: "धन और संपत्ति",
};

export function skillName(skill: Skill | string, language: AstrologyLanguage): string {
  const key = skill as Skill;
  return pick(language, SKILL_LABELS[key], SKILLS_BN[key], SKILLS_HI[key]) ?? skill;
}

/** A skill's name in every language, for searching. */
export function skillSearchText(skill: Skill): string {
  return [skill, SKILL_LABELS[skill], SKILLS_BN[skill], SKILLS_HI[skill]]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

const SPOKEN: Record<string, [string, string]> = {
  english: ["ইংরেজি", "अंग्रेज़ी"],
  hindi: ["হিন্দি", "हिन्दी"],
  bengali: ["বাংলা", "बांग्ला"],
  bangla: ["বাংলা", "बांग्ला"],
  sanskrit: ["সংস্কৃত", "संस्कृत"],
  odia: ["ওড়িয়া", "ओड़िया"],
  oriya: ["ওড়িয়া", "ओड़िया"],
  assamese: ["অসমিয়া", "असमिया"],
  maithili: ["মৈথিলী", "मैथिली"],
  bhojpuri: ["ভোজপুরি", "भोजपुरी"],
  nepali: ["নেপালি", "नेपाली"],
  gujarati: ["গুজরাটি", "गुजराती"],
  marathi: ["মারাঠি", "मराठी"],
  punjabi: ["পাঞ্জাবি", "पंजाबी"],
  tamil: ["তামিল", "तमिल"],
  telugu: ["তেলুগু", "तेलुगु"],
  kannada: ["কন্নড়", "कन्नड़"],
  malayalam: ["মালয়ালম", "मलयालम"],
  urdu: ["উর্দু", "उर्दू"],
};

/** Older sign-ups were saved in Bengali; this finds their English name. */
const SPOKEN_BY_BENGALI = new Map(
  Object.entries(SPOKEN).map(([english, [bengali]]) => [bengali.normalize("NFC"), english]),
);
SPOKEN_BY_BENGALI.set("অসমীয়া".normalize("NFC"), "assamese");

/** "Bengali" → "বাংলা" / "बांग्ला". A language we have no name for stays as written. */
export function spokenLanguageName(name: string, language: AstrologyLanguage): string {
  const key = name.trim();
  const fromBengali = SPOKEN_BY_BENGALI.get(key.normalize("NFC"));
  const hit = SPOKEN[fromBengali ?? key.toLowerCase()];
  if (!hit) return name;
  const english = fromBengali ? fromBengali[0].toUpperCase() + fromBengali.slice(1) : name;
  return pick(language, english, hit[0], hit[1]);
}

export function spokenLanguageList(
  names: string[] | null | undefined,
  language: AstrologyLanguage,
): string {
  return (names ?? []).map((n) => spokenLanguageName(n, language)).join(", ");
}

/** The focus areas offered on the astrologer sign-up form, by the English name we store. */
const FOCUS_AREAS: Record<string, readonly [bn: string, hi: string]> = {
  "Career & Business": ["কর্মজীবন ও ব্যবসা", "करियर और व्यवसाय"],
  "Love & Relationship": ["প্রেম ও সম্পর্ক", "प्रेम और संबंध"],
  "Marriage & Compatibility": ["বিবাহ ও যোটক মিলন", "विवाह और कुंडली मिलान"],
  "Finance & Wealth": ["আর্থিক সমৃদ্ধি ও বিনিয়োগ", "धन और निवेश"],
  "Health & Vitality": ["স্বাস্থ্য ও দৈহিক শান্তি", "स्वास्थ्य और ऊर्जा"],
  "Education & Foreign Travel": ["শিক্ষা ও বিদেশ যাত্রা", "शिक्षा और विदेश यात्रा"],
  "Gemstones & Remedies": ["রত্ন পাথর ও বৈদিক প্রতিকার", "रत्न और वैदिक उपाय"],
  "Children & Family": ["সন্তান ভাগ্য ও পরিবার", "संतान और परिवार"],
  "Legal & Conflict": ["আইনি জটিলতা ও শত্রু নাশ", "कानूनी मामले और विवाद"],
};

export const FOCUS_AREA_NAMES = Object.keys(FOCUS_AREAS);

/** One language at a time. Older sign-ups were saved as "বাংলা নাম (English name)". */
export function focusAreaName(value: string, language: AstrologyLanguage): string {
  const english = value.match(/\(([^()]+)\)\s*$/)?.[1] ?? value.trim();
  const label = FOCUS_AREAS[english];
  return label ? pick(language, english, label[0], label[1]) : value;
}

// ------------------------------------------------------------------ dates (always Indian time)
const IST = "Asia/Kolkata";

export function dateLocale(language: AstrologyLanguage): string {
  // Latin digits everywhere, to match the calendar strip and the prices.
  return pick(language, "en-US", "bn-IN-u-nu-latn", "hi-IN-u-nu-latn");
}

type DateInput = Date | string | number;

/** "05:30 PM", in Indian time wherever the visitor is. */
export function istTime(value: DateInput): string {
  return new Date(value).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: IST,
  });
}

export function istDate(
  value: DateInput,
  language: AstrologyLanguage,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" },
): string {
  return new Date(value).toLocaleDateString(dateLocale(language), { ...options, timeZone: IST });
}

export function istDateTime(
  value: DateInput,
  language: AstrologyLanguage,
  options?: Intl.DateTimeFormatOptions,
): string {
  return `${istDate(value, language, options)}, ${istTime(value)}`;
}

/** "2026-12-31" as a readable day. It is a calendar day, so no time zone may shift it. */
export function calendarDayLabel(date: Date, language: AstrologyLanguage): string {
  return date.toLocaleDateString(dateLocale(language), {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ------------------------------------------------------------------ server errors
/** Error codes the server can send, in the three languages. */
export type ErrorTexts = Record<string, readonly [en: string, bn: string, hi: string]>;

/**
 * What to show when a request fails. The server answers in one language only, so its known
 * codes are translated here; `fallback` covers a code we do not know.
 */
export function errorText(
  error: unknown,
  language: AstrologyLanguage,
  texts: ErrorTexts,
  fallback: string,
): string {
  if (!(error instanceof ApiError)) return fallback;
  if (language === "en" && error.message && !hasBengali(error.message)) return error.message;
  if (language === "bn" && hasBengali(error.message)) return error.message;
  const known = texts[error.code] ?? (error.isOffline ? OFFLINE : undefined);
  return known ? pick(language, known[0], known[1], known[2]) : fallback;
}

const OFFLINE = [
  "Could not reach the server. Please check your internet connection.",
  "সার্ভারের সাথে সংযোগ করা যাচ্ছে না। ইন্টারনেট সংযোগ দেখে নিন।",
  "सर्वर से संपर्क नहीं हो पा रहा है। कृपया अपना इंटरनेट कनेक्शन जांचें।",
] as const;

const SLOT_TAKEN = [
  "Someone has just booked part of that time. Please pick another slot.",
  "এই সময়ের কিছু অংশ এইমাত্র বুক হয়ে গেছে। অন্য একটি স্লট বেছে নিন।",
  "इस समय का कुछ हिस्सा अभी-अभी बुक हो गया है। कृपया दूसरा स्लॉट चुनें।",
] as const;

const NOT_FREE = [
  "The astrologer is not available for that whole time. Please pick another slot.",
  "এই পুরো সময়টায় জ্যোতিষী ফাঁকা নেই। অন্য একটি স্লট বেছে নিন।",
  "इस पूरे समय के लिए ज्योतिषी उपलब्ध नहीं हैं। कृपया दूसरा स्लॉट चुनें।",
] as const;

const APPOINTMENT_GONE = [
  "This appointment is no longer active.",
  "এই অ্যাপয়েন্টমেন্টটি আর সক্রিয় নেই।",
  "यह अपॉइंटमेंट अब सक्रिय नहीं है।",
] as const;

export const APPOINTMENT_ERRORS: ErrorTexts = {
  slot_taken: SLOT_TAKEN,
  slot_clash: SLOT_TAKEN,
  outside_availability: NOT_FREE,
  google_calendar_busy_conflict: NOT_FREE,
  slot_during_brahma_pause: NOT_FREE,
  in_the_past: [
    "That time has passed. Please pick a later slot.",
    "সময়টি পেরিয়ে গেছে। পরের কোনো স্লট বেছে নিন।",
    "यह समय बीत चुका है। कृपया आगे का कोई स्लॉट चुनें।",
  ],
  beyond_horizon: [
    "Bookings are not open for this date yet.",
    "এই তারিখের বুকিং এখনও খোলা হয়নি।",
    "इस तारीख की बुकिंग अभी खुली नहीं है।",
  ],
  appointments_not_offered: [
    "This astrologer is not taking appointments.",
    "এই জ্যোতিষী এখন অ্যাপয়েন্টমেন্ট নিচ্ছেন না।",
    "यह ज्योतिषी अभी अपॉइंटमेंट नहीं ले रहे हैं।",
  ],
  astrologer_not_found: [
    "Astrologer not found.",
    "জ্যোতিষীকে খুঁজে পাওয়া যায়নি।",
    "ज्योतिषी नहीं मिले।",
  ],
  client_blacklisted: [
    "This astrologer is currently unavailable for your account. Please select another astrologer.",
    "আপনার অ্যাকাউন্টের জন্য এই জ্যোতিষী এখন উপলব্ধ নন। অন্য জ্যোতিষী বেছে নিন।",
    "आपके खाते के लिए यह ज्योतिषी अभी उपलब्ध नहीं हैं। कृपया दूसरे ज्योतिषी चुनें।",
  ],
  single_appointment_limit: [
    "You already have an active appointment. Only one can be active at a time.",
    "আপনার একটি সক্রিয় অ্যাপয়েন্টমেন্ট আছে। একসাথে একটির বেশি রাখা যায় না।",
    "आपका एक सक्रिय अपॉइंटमेंट पहले से है। एक समय में केवल एक ही रखा जा सकता है।",
  ],
  astrologer_on_brahma_pause: [
    "This astrologer is on an emergency break. Please select a slot after the pause.",
    "জ্যোতিষী এখন জরুরি বিরতিতে আছেন। বিরতির পরের কোনো স্লট বেছে নিন।",
    "ज्योतिषी अभी आपातकालीन विराम पर हैं। कृपया विराम के बाद का स्लॉट चुनें।",
  ],
  insufficient_balance: [
    "Your wallet balance is not enough. Please recharge and try again.",
    "আপনার ওয়ালেটে পর্যাপ্ত কয়েন নেই। রিচার্জ করে আবার চেষ্টা করুন।",
    "आपके वॉलेट में पर्याप्त कॉइन नहीं हैं। कृपया रिचार्ज करके दोबारा कोशिश करें।",
  ],
  private_slot_restricted: [
    "This slot is for private invitations only. Please use your private booking link.",
    "এই স্লটটি শুধু ব্যক্তিগত আমন্ত্রণের জন্য। আপনার প্রাইভেট বুকিং লিংক ব্যবহার করুন।",
    "यह स्लॉट केवल निजी निमंत्रण के लिए है। कृपया अपना प्राइवेट बुकिंग लिंक इस्तेमाल करें।",
  ],
  appointment_not_found: [
    "Appointment not found.",
    "অ্যাপয়েন্টমেন্টটি খুঁজে পাওয়া যায়নি।",
    "अपॉइंटमेंट नहीं मिला।",
  ],
  appointment_not_open: APPOINTMENT_GONE,
  appointment_not_booked: APPOINTMENT_GONE,
  reschedule_limit_reached: [
    "This appointment cannot be rescheduled again.",
    "এই অ্যাপয়েন্টমেন্টের সময় আর বদলানো যাবে না।",
    "इस अपॉइंटमेंट का समय अब और नहीं बदला जा सकता।",
  ],
  session_already_started: [
    "The session has already started.",
    "সেশন ইতিমধ্যে শুরু হয়ে গেছে।",
    "सेशन पहले ही शुरू हो चुका है।",
  ],
  follow_up_limit_reached: [
    "You have used all your follow-up questions.",
    "আপনার সব ফলো-আপ প্রশ্ন ব্যবহার হয়ে গেছে।",
    "आपके सभी फ़ॉलो-अप प्रश्न इस्तेमाल हो चुके हैं।",
  ],
  follow_up_expired: [
    "The time for follow-up questions is over.",
    "ফলো-আপ প্রশ্নের সময়সীমা শেষ হয়ে গেছে।",
    "फ़ॉलो-अप प्रश्नों का समय समाप्त हो गया है।",
  ],
};
