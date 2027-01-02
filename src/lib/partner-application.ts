import { ApiError } from "@/lib/api/client";
import { pick, type ErrorTexts } from "@/lib/pick-language";
import type { AstrologyLanguage } from "@/types";

/** Shared by the astrologer and purohit sign-up forms. The values are what we store. */
export const INDIAN_STATES = [
  "West Bengal",
  "Tripura",
  "Assam",
  "Odisha",
  "Bihar",
  "Jharkhand",
  "Uttar Pradesh",
  "Delhi",
  "Maharashtra",
  "Karnataka",
  "Other",
] as const;

const STATE_LABELS: Record<string, readonly [bn: string, hi: string]> = {
  "West Bengal": ["পশ্চিমবঙ্গ", "पश्चिम बंगाल"],
  Tripura: ["ত্রিপুরা", "त्रिपुरा"],
  Assam: ["আসাম", "असम"],
  Odisha: ["ওড়িশা", "ओडिशा"],
  Bihar: ["বিহার", "बिहार"],
  Jharkhand: ["ঝাড়খণ্ড", "झारखंड"],
  "Uttar Pradesh": ["উত্তরপ্রদেশ", "उत्तर प्रदेश"],
  Delhi: ["দিল্লি", "दिल्ली"],
  Maharashtra: ["মহারাষ্ট্র", "महाराष्ट्र"],
  Karnataka: ["কর্ণাটক", "कर्नाटक"],
  Other: ["অন্যান্য", "अन्य"],
};

export function stateName(value: string, language: AstrologyLanguage): string {
  const label = STATE_LABELS[value];
  return label ? pick(language, value, label[0], label[1]) : value;
}

/** What the server can answer while someone fills in a sign-up form. */
export const APPLICATION_ERRORS: ErrorTexts = {
  otp_cooldown: [
    "Please wait a minute before asking for a new code.",
    "নতুন কোড চাওয়ার আগে এক মিনিট অপেক্ষা করুন।",
    "नया कोड मांगने से पहले एक मिनट रुकें।",
  ],
  otp_invalid: [
    "Incorrect code. Please check your email.",
    "কোডটি ভুল। আপনার ইমেইল দেখে আবার লিখুন।",
    "कोड गलत है। अपना ईमेल देखकर दोबारा लिखें।",
  ],
  otp_expired: [
    "This code has expired. Please verify your email again.",
    "কোডটির মেয়াদ শেষ। ইমেইলটি আবার যাচাই করুন।",
    "कोड की समय सीमा खत्म हो गई। ईमेल दोबारा सत्यापित करें।",
  ],
  otp_already_used: [
    "This code has already been used. Please ask for a new one.",
    "কোডটি আগেই ব্যবহার করা হয়েছে। নতুন কোড চেয়ে নিন।",
    "यह कोड पहले ही इस्तेमाल हो चुका है। नया कोड मांगें।",
  ],
  otp_not_found: [
    "No code was sent to this email. Please send one first.",
    "এই ইমেইলে কোনো কোড পাঠানো হয়নি। আগে কোড পাঠান।",
    "इस ईमेल पर कोई कोड नहीं भेजा गया। पहले कोड भेजें।",
  ],
  otp_attempts_exceeded: [
    "Too many incorrect attempts. Please ask for a new code.",
    "অনেকবার ভুল কোড দেওয়া হয়েছে। নতুন কোড চেয়ে নিন।",
    "कई बार गलत कोड डाला गया। नया कोड मांगें।",
  ],
  astrologer_already_registered: [
    "An astrologer account already uses this email. Please sign in instead.",
    "এই ইমেইলে আগে থেকেই একটি জ্যোতিষী অ্যাকাউন্ট আছে। সরাসরি লগইন করুন।",
    "इस ईमेल पर पहले से एक ज्योतिषी अकाउंट है। सीधे लॉगिन करें।",
  ],
  purohit_already_registered: [
    "A purohit account already uses this email. Please sign in instead.",
    "এই ইমেইলে আগে থেকেই একটি পুরোহিত অ্যাকাউন্ট আছে। সরাসরি লগইন করুন।",
    "इस ईमेल पर पहले से एक पुरोहित अकाउंट है। सीधे लॉगिन करें।",
  ],
  unsupported_file_type: [
    "This type of file is not accepted. Please use a JPG, PNG or PDF.",
    "এই ধরনের ফাইল নেওয়া হয় না। JPG, PNG বা PDF দিন।",
    "इस तरह की फ़ाइल स्वीकार नहीं है। JPG, PNG या PDF दें।",
  ],
  file_too_large: [
    "This file is too large. Please choose a smaller one.",
    "ফাইলটি খুব বড়। ছোট একটি ফাইল বেছে নিন।",
    "फ़ाइल बहुत बड़ी है। छोटी फ़ाइल चुनें।",
  ],
  token_expired: [
    "Your email was verified too long ago. Please verify it again.",
    "ইমেইল যাচাইয়ের পর অনেক সময় পেরিয়ে গেছে। আবার যাচাই করুন।",
    "ईमेल सत्यापित हुए काफ़ी समय हो गया। दोबारा सत्यापित करें।",
  ],
  too_many_requests: [
    "Too many attempts. Please wait a little and try again.",
    "অনেকবার চেষ্টা করা হয়েছে। একটু পরে আবার চেষ্টা করুন।",
    "बहुत बार कोशिश हुई। थोड़ी देर बाद दोबारा कोशिश करें।",
  ],
};

const VERIFICATION_LOST = new Set([
  "otp_already_used",
  "otp_attempts_exceeded",
  "otp_expired",
  "otp_invalid",
  "otp_not_found",
  "token_expired",
]);

/** True when the server wants the applicant's email verified again. */
export function verificationLost(error: unknown): boolean {
  return error instanceof ApiError && VERIFICATION_LOST.has(error.code);
}
