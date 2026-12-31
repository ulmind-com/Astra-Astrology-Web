import type { PickText } from "@/lib/pick-language";

/** Reasons an astrologer can report a client for. `id` is what is saved; never translate it. */
export const RED_FLAG_REASONS = [
  {
    id: "Abusive or vulgar language",
    bn: "অকথ্য ভাষা বা গালিগালাজ",
    hi: "अपशब्द या अभद्र भाषा",
  },
  {
    id: "Harassment or inappropriate behavior",
    bn: "অসদাচরণ বা হেনস্থা",
    hi: "अनुचित व्यवहार या उत्पीड़न",
  },
  {
    id: "Threats or intimidation",
    bn: "হুমকি বা ভীতি প্রদর্শন",
    hi: "धमकी या डराना",
  },
  {
    id: "Fraudulent or suspicious caller",
    bn: "প্রতারণামূলক বা ভুয়ো কলার",
    hi: "धोखाधड़ी या संदिग्ध कॉलर",
  },
  {
    id: "Other terms of service violation",
    bn: "অন্যান্য নীতি লঙ্ঘন",
    hi: "नियमों का अन्य उल्लंघन",
  },
] as const;

/** A saved reason in the reader's language; anything unknown stays as written. */
export function redFlagReason(reason: string | null | undefined, t: PickText): string {
  if (!reason) return "";
  const known = RED_FLAG_REASONS.find((r) => r.id === reason);
  return known ? t<string>(known.id, known.bn, known.hi) : reason;
}
