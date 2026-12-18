/** Report Store: personalised PDF reports bought with rupees (Razorpay). */

import type { AstrologyLanguage } from "./astrology";

export interface ReportFaq {
  question: string;
  answer: string;
}

export interface ReportProduct {
  slug: string;
  template: "kundli" | "lal_kitab" | "milan" | "varshphal" | "numerology" | string;
  title: string;
  subtitle: string;
  description: string;
  whats_inside: string[];
  faq: ReportFaq[];
  price_paise: number;
  /** Above 0: bought with wallet coins (taken when the report is ready); price_paise is ignored. */
  price_coins?: number;
  /** Only sent when it is higher than the price. */
  mrp_paise: number | null;
  languages: AstrologyLanguage[];
  /** True when the report needs two people (Kundli Milan). */
  couple: boolean;
  allow_unknown_time: boolean;
  delivery_minutes: number;
  cover_image_url: string | null;
  sample_pages: string[];
  options: Record<string, unknown>;
}

export interface ReportPersonInput {
  name: string;
  gender: "male" | "female" | "other";
  day: number;
  month: number;
  year: number;
  time_known: boolean;
  /** 24-hour clock; omitted when the time is not known. */
  hour?: number | null;
  minute?: number | null;
  /** Not sent for numerology, which needs no birth place. */
  place?: string;
  latitude?: number;
  longitude?: number;
  timezone_name?: string;
  /** Numerology only: 10-digit mobile number. */
  mobile_number?: string;
}

export interface NumerologyOptionsInput {
  calling_names?: string[];
  calling_names_count?: number;
  compare_mobiles?: string[];
  profession?: string;
  target_goal?: string;
  business_name?: string;
  business_industry?: string;
  vehicle_number?: string;
  bank_account_number?: string;
  prediction_year?: number;
}

export interface ReportCheckoutRequest {
  product_slug: string;
  language: AstrologyLanguage;
  person: ReportPersonInput;
  partner?: ReportPersonInput | null;
  email?: string | null;
  options?: NumerologyOptionsInput | null;
}

export interface ReportPerson {
  name: string;
  gender: string;
  birth: string;
  time_known: boolean;
  place: string;
  /** Numerology orders only. */
  mobile?: string | null;
}

export type ReportOrderStage =
  | "awaiting_payment"
  | "payment_failed"
  | "expired"
  | "preparing"
  | "ready"
  | "refund_in_progress"
  | "refunded"
  /** A free report that could not be made (nothing was paid). */
  | "failed";

export interface ReportOrder {
  id: string;
  order_number: string;
  product_slug: string;
  template: string;
  title: string;
  language: AstrologyLanguage;
  email: string;
  person: ReportPerson;
  partner: ReportPerson | null;
  amount_paise: number;
  /** Wallet coins for a coin-bought report. */
  amount_coins?: number;
  coins_charged?: boolean;
  currency: string;
  status: string;
  stage: ReportOrderStage;
  queue_position: number | null;
  created_at: string;
  paid_at: string | null;
  ready_at: string | null;
  refunded_at: string | null;
  can_download: boolean;
  filename: string | null;
  report_bytes?: number;
}

export interface ReportOrderDataResponse {
  order: ReportOrder;
  report_data: Record<string, unknown>;
}

export interface ReportCheckoutResponse {
  order: ReportOrder;
  /** An earlier attempt with the same details was paid: show the order, do not pay again. */
  already_paid: boolean;
  razorpay_order_id: string | null;
  razorpay_key_id: string | null;
  amount_paise: number;
  amount_coins?: number;
  currency: string;
  name: string;
  description: string;
  prefill: Record<string, string>;
}

export interface ReportPaymentVerifyRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
