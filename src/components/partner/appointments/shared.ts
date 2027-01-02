import type { QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  APPOINTMENT_ERRORS,
  errorText,
  usePick,
  type ErrorTexts,
  type PickText,
} from "@/lib/pick-language";
import type { Appointment } from "@/types";

export const CARD_KEY = ["appointments", "card"] as const;
export const WINDOWS_KEY = ["appointments", "windows"] as const;
export const SCHEDULE_KEY = ["appointments", "schedule"] as const;

/** Every list on the page starts with "appointments", so one call refreshes them all. */
export const refreshAppointments = (client: QueryClient) =>
  void client.invalidateQueries({ queryKey: ["appointments"] });

const PARTNER_APPOINTMENT_ERRORS: ErrorTexts = {
  ...APPOINTMENT_ERRORS,
  outside_availability: [
    "That time is outside your open hours. Open those hours first.",
    "এই সময়টি আপনার খোলা সময়ের বাইরে। আগে ওই সময় খুলুন।",
    "यह समय आपके खुले समय के बाहर है। पहले वह समय खोलें।",
  ],
  premature_completion: [
    "A session cannot be completed before it starts.",
    "সেশন শুরু হওয়ার আগে সম্পন্ন করা যায় না।",
    "सत्र शुरू होने से पहले उसे पूरा नहीं किया जा सकता।",
  ],
  no_show_too_early: [
    "Wait at least 10 minutes after the start before marking the client absent.",
    "ক্লায়েন্টকে অনুপস্থিত জানানোর আগে শুরুর পর অন্তত ১০ মিনিট অপেক্ষা করুন।",
    "क्लाइंट को अनुपस्थित बताने से पहले शुरू होने के बाद कम से कम 10 मिनट रुकें।",
  ],
  session_already_concluded: [
    "This session is already over. Mark it as completed instead.",
    "এই সেশনের সময় শেষ। এটিকে সম্পন্ন হিসেবে চিহ্নিত করুন।",
    "यह सत्र समाप्त हो चुका है। इसे पूरा हुआ चिह्नित करें।",
  ],
  unaligned_start: [
    "Choose a time on a 5-minute mark, such as 5:00 or 5:05.",
    "৫ মিনিটের ঘরে সময় বাছুন, যেমন 5:00 বা 5:05।",
    "5 मिनट के अंतर वाला समय चुनें, जैसे 5:00 या 5:05।",
  ],
  unaligned_length: [
    "Choose a length in steps of 5 minutes.",
    "৫ মিনিটের ধাপে সময়কাল বাছুন।",
    "5 मिनट के अंतर में अवधि चुनें।",
  ],
  window_overlap: [
    "These hours overlap hours you have already opened.",
    "এই সময়টি আগে খোলা সময়ের সঙ্গে মিলে যাচ্ছে।",
    "यह समय पहले से खुले समय से टकरा रहा है।",
  ],
  extension_clash_with_future_booking: [
    "Another booking starts soon, so this session cannot be extended.",
    "একটু পরেই অন্য বুকিং আছে, তাই এই সেশন বাড়ানো যাবে না।",
    "थोड़ी देर में दूसरी बुकिंग है, इसलिए यह सत्र बढ़ाया नहीं जा सकता।",
  ],
  popup_blocked: [
    "The browser blocked the new tab. Please allow pop-ups for this site.",
    "ব্রাউজার নতুন ট্যাব আটকেছে। এই সাইটের জন্য পপ-আপ চালু করুন।",
    "ब्राउज़र ने नया टैब रोक दिया। इस साइट के लिए पॉप-अप चालू करें।",
  ],
};

/** Shows a failed action in the reader's language. */
export function usePartnerError(): (error: unknown) => void {
  const { t, language } = usePick();
  return (error) => {
    toast.error(
      errorText(
        error,
        language,
        PARTNER_APPOINTMENT_ERRORS,
        t(
          "That did not work. Please try again.",
          "কাজটি হয়নি। আবার চেষ্টা করুন।",
          "यह नहीं हो सका। कृपया फिर कोशिश करें।",
        ),
      ),
    );
  };
}

export const money = (paise: number | null | undefined) =>
  `₹${((paise ?? 0) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const IST_OFFSET_MS = 330 * 60_000;

/** An instant as the value of a date-time field, always in Indian time. */
export function toIstInput(date: Date): string {
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 16);
}

/** What was typed in a date-time field, read as Indian time. Null when it is not a date. */
export function fromIstInput(value: string): Date | null {
  const date = new Date(`${value}:00+05:30`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "2027-01-02" for an instant, in Indian time. */
export const istDay = (value: string | Date) => toIstInput(new Date(value)).slice(0, 10);

/** Still to come, or running right now. */
export const isUpcoming = (a: Appointment, now: number) =>
  a.status === "booked" && new Date(a.ends_at).getTime() > now;

/** The chamber opens ten minutes early and stays open fifteen minutes after the end. */
export const chamberOpen = (a: Appointment, now: number) =>
  a.status === "booked" &&
  now >= new Date(a.starts_at).getTime() - 10 * 60_000 &&
  now <= new Date(a.ends_at).getTime() + 15 * 60_000;

const PILLARS: Record<string, readonly [string, string, string]> = {
  career_wealth: ["Career and money", "ক্যারিয়ার ও অর্থ", "करियर और धन"],
  love_marriage: ["Love and marriage", "প্রেম ও বিবাহ", "प्रेम और विवाह"],
  health_longevity: ["Health", "স্বাস্থ্য", "स्वास्थ्य"],
  business_expansion: ["Business", "ব্যবসা", "व्यापार"],
  dosha_graha_shanti: ["Dosha and graha shanti", "দোষ ও গ্রহশান্তি", "दोष और ग्रह शांति"],
  spiritual_guidance: ["Spiritual guidance", "আধ্যাত্মিক পথ", "आध्यात्मिक मार्गदर्शन"],
};

export function pillarName(pillar: string | null | undefined, t: PickText): string | null {
  if (!pillar) return null;
  const known = PILLARS[pillar];
  return known ? t(known[0], known[1], known[2]) : pillar.replaceAll("_", " ");
}
