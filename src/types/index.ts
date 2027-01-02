/**
 * Friendly names for the schemas in `api.d.ts`.
 *
 * `api.d.ts` is generated from the backend's OpenAPI document — never edit it.
 * Regenerate with:
 *   npx openapi-typescript src/types/openapi.json -o src/types/api.d.ts
 */

import type { components } from "./api";

type S = components["schemas"];

// ---------------------------------------------------------------- envelope
/** Every successful response from the API has this shape. */
export type ApiEnvelope<T> = { success: boolean; message: string; data: T | null };

export type ValidationDetail = { field: string; message: string; type: string };

export type ApiErrorBody = {
  success: false;
  message: string;
  error_code: string;
  details?: ValidationDetail[] | Record<string, unknown> | null;
};

export type PageMeta = S["PageMeta"];

// -------------------------------------------------------------------- auth
export type AuthResult = S["AuthResult"];
export type TokenPair = S["TokenPair"];
export type UserPublic = S["UserPublic"] & { language?: string };
export type OtpSentResult = S["OtpSentResult"];
export type EmailAvailability = S["EmailAvailability"];
export type UserRole = S["UserRole"] | "purohit";
export type AccountStatus = S["AccountStatus"];
export type AuthProvider = S["AuthProvider"];

// ----------------------------------------------------------------- profile
export type UserProfile = S["UserProfile"];
export type ProfileUpdate = S["ProfileUpdate"];
export type ProfileCompleteness = S["ProfileCompleteness"];
export type BirthDetails = S["BirthDetails"];
export type BirthDetailsInput = S["BirthDetailsInput"];
export type CurrentLocation = S["CurrentLocation"];
export type CurrentLocationInput = S["CurrentLocationInput"];
export type NotificationPreferences = S["NotificationPreferences"];
export type Address = S["Address"];
export type AddressInput = S["AddressInput"];
export type AddressUpdate = S["AddressUpdate"];
export type Gender = S["Gender"];
export type MaritalStatus = S["MaritalStatus"];

// -------------------------------------------------------------- astrologer
export interface ServiceDurationStats {
  chat_minutes: number;
  call_minutes: number;
  video_minutes: number;
  total_minutes?: number;
  chat_hours: number;
  call_hours: number;
  video_hours: number;
  total_hours: number;
  formatted_chat?: string;
  formatted_call?: string;
  formatted_video?: string;
  formatted_total?: string;
}

export type AstrologerPublic = Omit<S["AstrologerPublic"], "appointment"> & {
  banner_image_url?: string | null;
  service_duration?: ServiceDurationStats | null;
  appointment: AppointmentCard;
  is_on_brahma_pause?: boolean;
  brahma_pause_until?: string | null;
  brahma_pause_reason?: string | null;
  brahma_pause_activated_at?: string | null;
};
export type AstrologerProfile = Omit<S["AstrologerProfile"], "appointment"> & {
  banner_image_url?: string | null;
  service_duration?: ServiceDurationStats | null;
  appointment: AppointmentCard;
  is_on_brahma_pause?: boolean;
  brahma_pause_until?: string | null;
  brahma_pause_reason?: string | null;
  brahma_pause_activated_at?: string | null;
};
export type AstrologerCreate = S["AstrologerCreate"];
export type AstrologerCreated = S["AstrologerCreated"];
export type AstrologerUpdate = S["AstrologerUpdate"];
export type AstrologerAdminUpdate = S["AstrologerAdminUpdate"];
export type AvailabilityUpdate = S["AvailabilityUpdate"];
export type Availability = S["Availability"];
export type RateCard = S["RateCard"];
export type ResolvedRates = S["ResolvedRates"];
export type RatingSummary = S["RatingSummary"];
export type BankDetails = S["BankDetails"];
export type GalleryImage = S["GalleryImage"];
export type GalleryUploadResult = S["GalleryUploadResult"];
export type Skill = S["Skill"];
export type ConsultationMode = S["ConsultationMode"];

/** `Paginated[AstrologerPublic]`, which openapi-typescript names awkwardly. */
export type PaginatedAstrologers = Omit<S["Paginated_AstrologerPublic_"], "items"> & {
  items: AstrologerPublic[];
};

// ------------------------------------------------------------------ health
export type HealthStatus = S["HealthStatus"];

// ------------------------------------------------------------------ labels
export const SKILL_LABELS: Record<Skill, string> = {
  vedic_astrology: "Vedic Astrology",
  numerology: "Numerology",
  tarot: "Tarot",
  vastu: "Vastu",
  palmistry: "Palmistry",
  face_reading: "Face Reading",
  kp_astrology: "KP Astrology",
  lal_kitab: "Lal Kitab",
  nadi: "Nadi",
  prashna: "Prashna",
  love_relationship: "Love & Relationship",
  career_business: "Career & Business",
  finance_wealth: "Finance & Wealth",
};

export const SKILLS = Object.keys(SKILL_LABELS) as Skill[];

export const MODE_LABELS: Record<ConsultationMode, string> = {
  chat: "Chat",
  call: "Call",
  video: "Video",
};

export const MODES = Object.keys(MODE_LABELS) as ConsultationMode[];

export const GENDER_LABELS: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
  undisclosed: "Prefer not to say",
};

export const MARITAL_LABELS: Record<MaritalStatus, string> = {
  single: "Single",
  engaged: "Engaged",
  married: "Married",
  divorced: "Divorced",
  widowed: "Widowed",
  undisclosed: "Prefer not to say",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  user: "User",
  astrologer: "Astrologer",
  purohit: "Purohit",
  admin: "Admin",
  super_admin: "Super Admin",
};

/** The languages the platform starts with. Free text, so this is only a hint. */
export const COMMON_LANGUAGES = [
  "Hindi",
  "English",
  "Bengali",
  "Marathi",
  "Telugu",
  "Tamil",
  "Gujarati",
  "Kannada",
  "Malayalam",
  "Punjabi",
  "Odia",
  "Assamese",
  "Urdu",
];

// ------------------------------------------------------------------ wallet
export interface ConsultationMetadata {
  session_id?: string | null;
  astrologer_id?: string | null;
  astrologer_name?: string | null;
  astrologer_avatar?: string | null;
  mode?: "chat" | "call" | "video" | "appointment" | string | null;
  duration_seconds?: number | null;
}

export type ActiveConsultationHold = {
  appointment_id: string;
  astrologer_name: string;
  starts_at: string;
  ends_at: string;
  minutes: number;
  held_coins: number;
  deposit_coins: number;
};

export type WalletBalance = S["WalletBalance"] & {
  blocked_coins?: number;
  available_coins?: number;
  active_holds?: ActiveConsultationHold[];
};
export type WalletSummary = Omit<S["WalletSummary"], "wallet"> & {
  wallet: WalletBalance;
};
export type WalletTransaction = S["TransactionOut"] & {
  astrologer_id?: string | null;
  astrologer_name?: string | null;
  astrologer_image_url?: string | null;
  astrologer_avatar?: string | null;
  consultation_mode?: string | null;
  consultation?: ConsultationMetadata | null;
};
export type TransactionDirection = S["TransactionDirection"];
export type TransactionReason =
  | S["TransactionReason"]
  | "appointment_hold"
  | "appointment_release"
  | "appointment_balance"
  | "feature_usage";
export type RechargeOptions = S["RechargeOptions"];
export type RechargePack = S["RechargePack"];
export type CreateOrderResponse = S["CreateOrderResponse"];
export type VerifyPaymentResponse = S["VerifyPaymentResponse"];
export type PaymentOrder = S["PaymentOrderOut"];
export type PaymentOrderStatus = S["PaymentOrderStatus"];
export type AdminWallet = S["AdminWalletOut"];
export type AdminTransaction = S["AdminTransactionOut"];
export type ReconcileResult = S["ReconcileResult"];

/** What a ledger row is called on screen. */
export const TRANSACTION_REASON_LABELS: Record<TransactionReason, string> = {
  recharge: "Recharge",
  consultation: "Consultation",
  refund: "Refund",
  adjustment: "Adjustment",
  bonus: "Bonus",
  payout: "Payout",
  reversal: "Reversal",
  appointment_deposit: "Appointment booking deposit",
  appointment_hold: "Appointment escrow hold",
  appointment_release: "Appointment escrow released",
  appointment_balance: "Appointment session completed",
  feature_usage: "Feature usage",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentOrderStatus, string> = {
  created: "Started",
  paid: "Paid",
  failed: "Failed",
  expired: "Expired",
};

export type PlatformSettings = S["PlatformSettingsOut"];
export type CoinRateChange = S["CoinRateChangeOut"];

/**
 * Money crosses the wire as integer paise and is only turned into rupees here,
 * so the two apps can never disagree about what a balance means.
 */
export function formatPaise(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

export function rupeesToPaise(rupees: number): number {
  // Rounded, never truncated: 0.1 + 0.2 in floating point is 0.30000000000000004.
  return Math.round(rupees * 100);
}

/**
 * Coins are what the wallet actually holds. They are never shown as a rupee
 * value, because the admin can change the rate and coins already bought keep
 * the rate they were bought at — so there is no one rupee figure for a balance.
 */
export function formatCoins(coins: number): string {
  return new Intl.NumberFormat("en-IN").format(coins);
}

export function coinWord(coins: number): string {
  return coins === 1 ? "coin" : "coins";
}

// ------------------------------------------------------------------- calls
export interface ExtensionOffer {
  offered: boolean;
  status: "none" | "pending" | "accepted" | "declined" | "expired";
  extra_minutes?: number | null;
  cost_coins: number;
  cost_paise: number;
  offered_at?: string | null;
}

export type Call = S["CallOut"] & {
  appointment_id?: string | null;
  extension_offer?: ExtensionOffer | null;
};
export type CallCredentials = S["CallCredentials"];
export type CallSession = Omit<S["CallSessionOut"], "call"> & {
  call: Call;
};
export type CallStatus = S["CallStatus"];
export type CallParty = S["CallParty"];

/** A call in one of these is still going on. */
export const LIVE_CALL_STATUSES: CallStatus[] = ["ringing", "active"];

export function isCallLive(status: CallStatus): boolean {
  return LIVE_CALL_STATUSES.includes(status);
}

export const CALL_STATUS_LABELS: Record<CallStatus, string> = {
  ringing: "Ringing",
  active: "In progress",
  ended: "Ended",
  declined: "Declined",
  missed: "Missed",
  cancelled: "Cancelled",
  failed: "Failed",
};

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// -------------------------------------------------------------------- chat
export type Chat = S["ChatOut"];
export type ChatSession = S["ChatSessionOut"];
export type ChatStatus = S["ChatStatus"];

export const LIVE_CHAT_STATUSES: ChatStatus[] = ["requested", "active"];

export function isChatLive(status: ChatStatus): boolean {
  return LIVE_CHAT_STATUSES.includes(status);
}

export const CHAT_STATUS_LABELS: Record<ChatStatus, string> = {
  requested: "Waiting for the astrologer",
  active: "In progress",
  ended: "Ended",
  declined: "Declined",
  missed: "Not picked up",
  cancelled: "Cancelled",
};

// --------------------------------------------------------------- billing
export type ConsultationQuote = S["ConsultationQuote"];
export type SessionBilling = S["SessionBilling"];
export type EarningsSummary = S["EarningsSummary"];
export type EarningsBucket = S["EarningsBucket"];
export type EarningRow = Omit<S["EarningRow"], "mode"> & {
  mode: string;
  user_id?: string | null;
  user_name?: string | null;
  user_avatar?: string | null;
  user_image_url?: string | null;
  coins_charged?: number | null;
  gross_paise?: number | null;
};
export type AdminEarningRow = S["AdminEarningRow"];
export type AdminEarningsSummary = S["AdminEarningsSummary"];

export interface PaginatedResult<T> {
  items: T[];
  meta: PageMeta;
}

export interface AstrologerEarningsBalance {
  total_earned_paise: number;
  total_settled_paise: number;
  total_pending_paise: number;
  withdrawable_balance_paise: number;
  min_payout_amount_paise: number;
  payout_method?: "bank_transfer" | "upi" | null;
  bank_name?: string | null;
  account_holder_name?: string | null;
  account_number_last4?: string | null;
  ifsc?: string | null;
  upi_id?: string | null;
  upi_qr_url?: string | null;
  upi_qr_public_id?: string | null;
  pan_card?: string | null;
  has_bank_details: boolean;
  beneficiary_type?: "astrologer" | "purohit";
  beneficiary_name?: string | null;
}

export interface AstrologerPayoutRecord {
  id: string;
  astrologer_id?: string | null;
  purohit_id?: string | null;
  beneficiary_type?: "astrologer" | "purohit";
  beneficiary_name?: string | null;
  astrologer_name?: string | null;
  amount_paise: number;
  tds_percent: number;
  tds_paise: number;
  net_payable_paise: number;
  payout_method: "bank_transfer" | "upi";
  bank_name?: string | null;
  account_holder_name?: string | null;
  account_number_last4?: string | null;
  account_number_masked?: string | null;
  ifsc?: string | null;
  upi_id?: string | null;
  upi_qr_url?: string | null;
  status: "pending" | "approved" | "settled" | "rejected";
  utr_number?: string | null;
  admin_notes?: string | null;
  rejection_reason?: string | null;
  requested_at: string;
  approved_at?: string | null;
  settled_at?: string | null;
  rejected_at?: string | null;
}

export interface BankDetailsUpdate {
  account_holder_name?: string | null;
  account_number?: string | null;
  ifsc?: string | null;
  bank_name?: string | null;
  upi_id?: string | null;
  upi_qr_url?: string | null;
  pan_card?: string | null;
}

/** Earnings are money, so they are paise — never coins. */
export function formatEarning(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

// ------------------------------------------------------------- appointments
export type VedicPrescription = {
  gemstone?: string | null;
  rudraksha?: string | null;
  mantra?: string | null;
  mantra_count?: number | null;
  daan_remedy?: string | null;
  sankalpa?: string | null;
  astrologer_notes?: string | null;
  updated_at?: string | null;
};

export type MuhuratSlotRating = {
  choghadiya: string;
  quality: "super_auspicious" | "auspicious" | "neutral" | "remedial" | "normal";
  is_rahu_kaal: boolean;
  is_abhijit: boolean;
  badge_bn: string;
  badge_hi: string;
  badge_en: string;
};

export type Appointment = Omit<S["AppointmentOut"], "peer"> & {
  consultation_pillar?: string | null;
  kundli_id?: string | null;
  birth_details?: Record<string, any> | null;
  prescription?: VedicPrescription | null;
  muhurat_type?: string | null;
  preflight_dossier?: Record<string, any> | null;
  cosmic_synergy_score?: number | null;
  certificate_data?: Record<string, any> | null;
  standby_queue?: Array<Record<string, any>> | null;
  rescheduled_count?: number;
  rescheduled_at?: string | null;
  previous_starts_at?: string | null;
  reschedule_reason?: string | null;
  is_no_show?: boolean;
  no_show_marked_at?: string | null;
  no_show_wait_minutes?: number | null;
  brahma_pause_affected?: boolean;
  brahma_pause_reason?: string | null;
  brahma_pause_until?: string | null;
  rescue_deadline?: string | null;
  abuse_flagged?: boolean;
  abuse_reason?: string | null;
  abuse_flagged_at?: string | null;
  btr_requested?: boolean;
  btr_request_note?: string | null;
  btr_requested_at?: string | null;
  btr_fulfilled?: boolean;
  btr_updated_at?: string | null;
  extension_offered?: boolean;
  extension_offered_minutes?: number | null;
  extension_cost_coins?: number;
  extension_cost_paise?: number;
  extension_offered_at?: string | null;
  extension_status?: "none" | "pending" | "accepted" | "declined" | "expired";
  extension_total_extended_minutes?: number;
  follow_up_pass_enabled?: boolean;
  follow_up_pass_active?: boolean;
  follow_up_window_days?: number;
  follow_up_expires_at?: string | null;
  astrologer_private_notes?: string | null;
  astrologer_private_notes_updated_at?: string | null;
  astrologer_user_id?: string | null;
  astrologer_id?: string | null;
  follow_up_max_messages?: number;
  follow_up_messages_used?: number;
  follow_up_granted_at?: string | null;
  follow_up_notes?: string | null;
  follow_up_thread?: Array<{
    id: string;
    sender_id: string;
    sender_role: "user" | "astrologer";
    sender_name: string;
    text: string;
    sent_at: string;
  }>;
  peer?: S["AppointmentPeer"] | null;
  held_coins?: number;
  held_status?: string;
  cancellation_window_minutes?: number;
  cancel_deadline?: string | null;
  can_cancel?: boolean;
  completed_at?: string | null;
  is_tatkal?: boolean;
  tatkal_multiplier?: number | null;
  tatkal_premium_paise?: number;
  tatkal_premium_coins?: number;
  is_private?: boolean;
  invite_code?: string | null;
};
export type AppointmentQuote = S["AppointmentQuote"] & {
  balance_due_coins?: number;
  total_coins?: number;
  available_coins?: number;
  is_tatkal?: boolean;
  tatkal_premium_paise?: number;
  tatkal_multiplier?: number;
  is_private?: boolean;
  original_price_paise?: number;
  discount_percent?: number | null;
};
export type AppointmentStatus = S["AppointmentStatus"];
export type AppointmentCard = S["AppointmentCardOut"] & {
  cancellation_window_minutes?: number;
  buffer_minutes?: number;
  follow_up_enabled?: boolean;
  follow_up_window_days?: number;
  follow_up_max_messages?: number;
  tatkal_enabled?: boolean;
  tatkal_default_multiplier?: number;
};
export type AvailabilityWindow = S["WindowOut"] & {
  is_tatkal?: boolean;
  tatkal_multiplier?: number;
  tatkal_fixed_paise?: number | null;
  custom_title?: string | null;
  is_private?: boolean;
};
export type Range = {
  starts_at: string;
  ends_at: string;
  is_tatkal?: boolean;
  tatkal_multiplier?: number;
  tatkal_fixed_paise?: number | null;
  custom_title?: string | null;
  is_private?: boolean;
};
export interface AuspiciousEventItem {
  type: string;
  title: string;
  description: string;
  demand_multiplier: number;
  remedy_focus: string;
}

export interface AuspiciousTransitInfo {
  date: string;
  is_auspicious_transit_day: boolean;
  primary_event?: string | null;
  demand_multiplier_hint: number;
  remedial_demand_surge?: string | null;
  recommended_remedies: string[];
  auspicious_events: AuspiciousEventItem[];
  is_tatkal_surge_active: boolean;
  active_tatkal_multiplier?: number | null;
  active_tatkal_windows_count: number;
  badge_label?: string | null;
}

export type AppointmentDayView = Omit<S["DayView"], "windows"> & {
  windows: Range[];
  muhurat_ratings?: Record<string, MuhuratSlotRating> | null;
  buffer_minutes?: number;
  is_on_brahma_pause?: boolean;
  brahma_pause_until?: string | null;
  brahma_pause_reason?: string | null;
  auspicious_transit?: AuspiciousTransitInfo | null;
  tatkal_windows?: Array<{
    starts_at: string;
    ends_at: string;
    is_tatkal: boolean;
    tatkal_multiplier?: number;
    tatkal_fixed_paise?: number | null;
    custom_title?: string | null;
    is_private?: boolean;
  }>;
};

export interface PrivateInviteLink {
  id: string;
  astrologer_id: string;
  invite_code: string;
  title: string;
  client_name?: string | null;
  client_email?: string | null;
  has_passcode: boolean;
  custom_price_paise?: number | null;
  discount_percent?: number | null;
  is_tatkal: boolean;
  max_uses: number;
  uses_count: number;
  expires_at?: string | null;
  is_active: boolean;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ValidatePrivateInviteResponse {
  valid: boolean;
  invite_code: string;
  astrologer_id: string;
  astrologer_name?: string;
  astrologer_avatar?: string | null;
  astrologer_experience_years?: number;
  title: string;
  client_name?: string | null;
  has_passcode: boolean;
  is_tatkal: boolean;
  custom_price_paise?: number | null;
  discount_percent?: number | null;
  expires_at?: string | null;
  uses_remaining: number;
}

export interface AuspiciousTransitInfo {
  date: string;
  is_auspicious_transit_day: boolean;
  event_key?: string | null;
  event_name_bn?: string | null;
  event_name_en?: string | null;
  recommended_multiplier: number;
  surge_multipliers: number[];
  demand_factor: string;
  remedy_focus_bn?: string | null;
  remedy_focus_en?: string | null;
  spiritual_reason_bn?: string | null;
  spiritual_reason_en?: string | null;
  tithi_index?: number;
  tithi_num?: number;
  paksha_bn?: string;
  paksha_en?: string;
}

export interface AuspiciousTransitSurgePayload {
  day: string;
  multiplier: number;
  custom_title?: string;
  open_surge_window?: boolean;
  from_time?: string;
  to_time?: string;
}

export interface AuspiciousTransitSurgeResult {
  success: boolean;
  day: string;
  is_auspicious_transit_day: boolean;
  event_key?: string | null;
  event_name_bn?: string | null;
  event_name_en?: string | null;
  multiplier: number;
  custom_title?: string | null;
  windows_affected_count: number;
  spiritual_reason_bn?: string | null;
  remedy_focus_bn?: string | null;
  demand_factor: string;
  message: string;
}

export interface WhiteboardStrokePoint {
  x: number;
  y: number;
}

export interface WhiteboardStroke {
  id?: string;
  tool: "pen" | "highlighter" | "arrow" | "laser" | "stamp" | "eraser" | "house_select";
  color: string;
  width: number;
  points: WhiteboardStrokePoint[];
  symbol?: string | null;
  stamp_icon?: string | null;
  timestamp?: number;
}

export interface WhiteboardDrishti {
  planet: string;
  planet_name?: string;
  from_house: number;
  aspect_offsets: number[];
  aspects_houses: number[];
  nature: "auspicious" | "challenging" | "neutral";
  label_en: string;
  label_bn: string;
}

export interface WhiteboardPlanet {
  name: string;
  symbol?: string;
  code?: string;
  sign_num: number;
  house_num: number;
  d9_sign_num?: number;
  d9_house_num?: number;
  is_retrograde?: boolean;
  degree?: number;
  is_transit?: boolean;
}

export interface WhiteboardData {
  id: string;
  call_id: string;
  appointment_id?: string | null;
  is_open: boolean;
  chart_style: "north" | "south" | "east" | "wheel";
  active_tab: "d1" | "d9" | "transit" | "freehand";
  client_name?: string | null;
  birth_date?: string | null;
  birth_time?: string | null;
  birth_place?: string | null;
  asc_sign_num: number;
  planets: WhiteboardPlanet[];
  transit_planets: WhiteboardPlanet[];
  drishti?: WhiteboardDrishti | null;
  highlighted_houses: number[];
  strokes: WhiteboardStroke[];
  version: number;
}

/** What a booking's state is called on screen. */
export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  booked: "Booked",
  cancelled: "Cancelled",
  completed: "Completed",
  missed: "Missed",
};

// ----------------------------------------------------------------- reviews
export type Review = S["ReviewOut"] & {
  author_avatar?: string | null;
  author_avatar_url?: string | null;
  session_id?: string | null;
};
export type ReviewPage = Omit<S["ReviewPage"], "items"> & {
  items: Review[];
};
export type ReviewSummary = S["ReviewSummary"];
export type PendingReview = S["PendingReview"];
export type ReviewKind = S["ReviewKind"];

/** What each kind of consultation is called in a review. */
export const REVIEW_KIND_LABELS: Record<ReviewKind, string> = {
  chat: "Chat",
  call: "Voice call",
  video: "Video call",
  appointment: "Appointment",
};

// ------------------------------------------------------------ face reading
type Tri<K extends string> = Record<`${K}_${"en" | "bn" | "hi"}`, string>;
type FaceState = "clear" | "normal" | "dull";

/** What the measurements of this one face add to the reading. */
export type FaceInsights = {
  traits?: ({ id: string; topic?: string } & Tri<"topic" | "title" | "text"> & Partial<Tri<"more" | "mirror_title" | "mirror_text">>)[];
  forehead?: {
    lines?: ({ planet: string; clear: boolean } & Tri<"name" | "text"> & Partial<Tri<"about" | "more">>)[];
    combos?: ({ id: string } & Tri<"title" | "text">)[];
  } | null;
  ages?: ({ id: string; from_age: number | null; to_age: number | null; state: FaceState } & Tri<"name" | "theme" | "text">)[];
  skin_signs?: ({ id: string; state: FaceState } & Tri<"title" | "text">)[];
  health?: ({ zones: ({ id: string; flag: boolean } & Tri<"area" | "organ"> & Partial<Tri<"sign" | "care">>)[] } & Tri<"note" | "hint">) | null;
  chakras?: ({ id: string; color: string; flag: boolean } & Tri<"name" | "place" | "theme" | "care"> & Partial<Tri<"balanced" | "low">>)[];
  remedies?: ({ id: string; steps?: Tri<"text">[] } & Tri<"title" | "text">)[];
};

/** The long form of a reading; a part the photo did not show is empty. */
export type FaceDetails = {
  topics?: ({ id: string; items: ({ key: string } & Tri<"feature" | "option" | "text">)[] } & Tri<"title">)[];
  planets?: ({ id: string; percent: number; level: string; role: "lead" | "second" | "quiet" | "other" } & Tri<
    "name" | "part" | "nature" | "work" | "care" | "practice"
  >)[];
  palaces?: ({ id: string; state: FaceState } & Tri<"name" | "place" | "governs" | "text">)[];
  symmetry?: ({ level: string; parts: ({ id: string } & Tri<"name" | "text">)[] } & Tri<"title" | "text">) | null;
  measures?: ({ id: string; percent: number; level: string } & Tri<"name" | "text">)[];
  elements?: ({ id: string; score: number; level: string } & Tri<"name" | "about" | "text">)[];
} & Partial<Tri<"planet_note">>;

export type FaceTraitCatalogue = {
  groups: ({ id: string } & Tri<"name">)[];
  questions: ({ id: string; group: string; options: ({ id: string } & Tri<"name">)[] } & Tri<"question">)[];
  body_moles: ({ id: string } & Tri<"name">)[];
};

export type FaceSelfTrait = { id: string } & Tri<"title" | "text"> & Partial<Tri<"question">>;

export type FaceReading = S["FaceReadingOut"] & {
  face_details?: FaceDetails | null;
  face_insights?: FaceInsights | null;
  tri_zone_analysis?: TriZoneAnalysis | null;
  pancha_mahabhuta?: PanchaMahabhuta | null;
  kundli_sync?: KundliFaceSync | null;
  subject_name?: string | null;
  name_vibration_insight?: Record<string, any>;
  forehead_lines_count?: number;
  forehead_lines_shastra?: {
    title_en?: string;
    title_bn?: string;
    title_hi?: string;
    meaning_en?: string;
    meaning_bn?: string;
    meaning_hi?: string;
  } | null;
  forehead_lines_data?: Array<{
    y_center: number;
    x_start: number;
    x_end: number;
    width_px: number;
    prominence: number;
    is_continuous: boolean;
    planet_name: string;
    planet_name_bn?: string;
    planet_name_hi?: string;
  }>;
};
export type FaceReadingSection = S["ReadingSectionOut"];
export type FaceReadingAvailability = S["FaceReadingAvailability"];
export type FaceRule = S["RuleOut"];

export type HeadPose = {
  yaw: number;
  pitch: number;
  roll: number;
  is_frontal: boolean;
};

export type QualityChecks = {
  is_valid: boolean;
  status: "ACCEPTED" | "RETAKE_RECOMMENDED" | "REJECTED";
  face_count: number;
  face_coverage_pct: number;
  blur_score: number;
  brightness_mean: number;
  contrast_std: number;
  lighting_symmetry_ratio: number;
  head_pose: HeadPose | null;
  issues: string[];
  recommendations: string[];
};

export type MeasurementDetail = {
  name: string;
  /** Plain words for the person; empty when the measure has none. */
  name_en?: string;
  name_bn?: string;
  name_hi?: string;
  value: number;
  description: string;
  formula: string;
  landmarks_used: number[];
  status: string;
};

export type TriZoneEraDetail = {
  era_name: string;
  era_name_bn?: string;
  era_name_hi?: string;
  age_span: string;
  age_span_bn?: string;
  age_span_hi?: string;
  score_pct: number;
  rulers: string;
  rulers_bn?: string;
  rulers_hi?: string;
  deity?: string;
  forecast_en: string;
  forecast_bn?: string;
  forecast_hi?: string;
};

export type TriZoneAnalysis = {
  upper_pct: number;
  middle_pct: number;
  lower_pct: number;
  ratio_str: string;
  status: "balanced" | "upper_dominant" | "middle_dominant" | "lower_dominant";
  /** "hairline" when the hairline was found in the photo, "estimated" otherwise */
  upper_zone_source?: "hairline" | "estimated";
  title_en: string;
  title_bn?: string;
  title_hi?: string;
  desc_en: string;
  desc_bn?: string;
  desc_hi?: string;
  eras: TriZoneEraDetail[];
};

export type PanchaMahabhuta = {
  dominant_element: string;
  element_bn?: string;
  element_hi?: string;
  mahapurusha: string;
  mahapurusha_bn?: string;
  mahapurusha_hi?: string;
  traits_en: string;
  traits_bn?: string;
  traits_hi?: string;
  scores: Record<string, number>;
};

export type HouseZoneCorrelation = {
  house: number;
  house_name: string;
  house_name_bn?: string;
  house_name_hi?: string;
  face_part: string;
  face_part_bn?: string;
  face_part_hi?: string;
  planets_occupying?: string;
  planets_occupying_bn?: string;
  planets_occupying_hi?: string;
  significance_en: string;
  significance_bn?: string;
  significance_hi?: string;
  status_note_en?: string;
  status_note_bn?: string;
  status_note_hi?: string;
};

export type KundliFaceSync = {
  sync_available: boolean;
  message?: string;
  ascendant_sign: string;
  ascendant_sign_bn?: string;
  ascendant_sign_hi?: string;
  ascendant_lord: string;
  ascendant_lord_bn?: string;
  ascendant_lord_hi?: string;
  physiognomy_traits: Record<string, any>;
  first_house_conjunction?: {
    title_en: string;
    title_bn?: string;
    title_hi?: string;
    meaning_en: string;
    meaning_bn?: string;
    meaning_hi?: string;
  } | null;
  house_correlations: HouseZoneCorrelation[];
  kalpurush_highlight?: {
    nakshatra: string;
    nakshatra_bn?: string;
    nakshatra_hi?: string;
    lord: string;
    lord_bn?: string;
    lord_hi?: string;
    body_part_en: string;
    body_part_bn?: string;
    body_part_hi?: string;
    explanation_en: string;
    explanation_bn?: string;
    explanation_hi?: string;
  } | null;
  til_masaka: Array<{
    planet: string;
    planet_bn?: string;
    planet_hi?: string;
    type_en: string;
    type_bn?: string;
    type_hi?: string;
    zone_en: string;
    zone_bn?: string;
    zone_hi?: string;
    body_correlation_en: string;
    body_correlation_bn?: string;
    body_correlation_hi?: string;
  }>;
  remedies: Array<{
    category: string;
    category_bn?: string;
    category_hi?: string;
    upaya_en: string;
    upaya_bn?: string;
    upaya_hi?: string;
    gemstone?: string;
    gemstone_bn?: string;
    gemstone_hi?: string;
  }>;
};

export type FaceScanResponse = {
  scan_id: string;
  status: "ACCEPTED" | "RETAKE_RECOMMENDED" | "REJECTED";
  quality_score: number;
  quality_checks: QualityChecks;
  head_pose: HeadPose | null;
  measurements: Record<string, number>;
  measurement_details: Record<string, MeasurementDetail>;
  measurement_status: "valid" | "retake_recommended" | "rejected";
  visualization_image: string | null;
  reading: FaceReading | null;
  coins_charged: number;
  subject_name?: string | null;
  forehead_lines_count?: number;
  forehead_lines_data?: Array<{
    y_center: number;
    x_start: number;
    x_end: number;
    width_px: number;
    prominence: number;
    is_continuous: boolean;
    planet_name: string;
    planet_name_bn?: string;
    planet_name_hi?: string;
  }>;
  forehead_lines_shastra?: {
    title_en?: string;
    title_bn?: string;
    title_hi?: string;
    meaning_en?: string;
    meaning_bn?: string;
    meaning_hi?: string;
  };
  tri_zone_analysis?: TriZoneAnalysis | null;
  pancha_mahabhuta?: PanchaMahabhuta | null;
  kundli_sync?: KundliFaceSync | null;
  name_vibration_insight?: Record<string, any>;
  detected_moles?: DetectedMole[];
  mole_detection?: MoleDetectionMeta;
  face_insights?: FaceInsights | null;
  mole_anchors?: MoleAnchor[];
  ayurvedic_prakriti?: {
    prakriti_type: string;
    prakriti_type_bn?: string;
    prakriti_type_hi?: string;
    dominant_dosha: string;
    secondary_dosha: string;
    vata_percentage: number;
    pitta_percentage: number;
    kapha_percentage: number;
    /** null: a photo cannot measure Ojas, so none is given */
    ojas_score: number | null;
    basis_note_en?: string;
    basis_note_bn?: string;
    basis_note_hi?: string;
    constitution_en: string;
    constitution_bn: string;
    constitution_hi: string;
    diet_advice_en: string;
    diet_advice_bn: string;
    diet_advice_hi: string;
    lifestyle_advice_en: string;
    lifestyle_advice_bn: string;
    lifestyle_advice_hi: string;
  } | null;
  timeline_100_summary?: {
    age: number;
    zone_key: string;
    epoch_name_en: string;
    epoch_name_bn: string;
    epoch_name_hi: string;
    governor_planet: string;
    governor_en?: string;
    governor_bn?: string;
    governor_hi?: string;
    norm_x: number;
    norm_y: number;
    focus_en: string;
    focus_bn: string;
    focus_hi: string;
    prediction_en: string;
    prediction_bn: string;
    prediction_hi: string;
    /** true when the age came from the birth date sent with the scan */
    age_known?: boolean;
    gender?: "male" | "female" | null;
  } | null;
  birth_rectification?: {
    birth_lagna: string;
    lagna_lord: string;
    match_confidence_pct: number;
    /** true when the face agrees with the chart's lagna */
    is_exact_match: boolean;
    lord_rank?: number;
    best_fit_lord?: string;
    suggested_lagna?: string | null;
    /** minutes to the better-fitting neighbouring lagna; negative = earlier */
    suggested_offset_minutes: number;
    rectification_guidance_en: string;
    rectification_guidance_bn: string;
    rectification_guidance_hi: string;
  } | null;
  landmark_mapping_version: string;
  model_version: string;
  processing_duration_ms: number;
  warnings: string[];
  error_message: string | null;
};

export type CoupleMatchResult = {
  overall_compatibility_score: number;
  is_harmonious: boolean;
  communication_harmony_score: number;
  destiny_alignment_score: number;
  partner_a_element?: string;
  partner_b_element?: string;
  strengths_en: string[];
  strengths_bn: string[];
  strengths_hi: string[];
  challenges_en?: string[];
  challenges_bn?: string[];
  challenges_hi?: string[];
  harmonizing_advice_en: string;
  harmonizing_advice_bn: string;
  harmonizing_advice_hi: string;
  /** How the two face shapes go together; the couple text needs a man and a woman. */
  element_pair?: ({ relation: "same" | "builds" | "breaks" } & Tri<"a_name" | "b_name" | "text"> & Partial<Tri<"couple">>) | null;
};

export interface BlacklistedClient {
  user_id: string;
  name: string;
  email_masked?: string | null;
  phone_masked?: string | null;
  avatar_url?: string | null;
  blacklisted_at?: string | null;
  last_reason?: string | null;
  notes?: string | null;
  total_reports: number;
}

export interface RedFlagPayload {
  reason: string;
  notes?: string | null;
  blacklist_client?: boolean;
  terminate_call?: boolean;
}

export * from "./astrology";
export * from "./palm-reading";
export * from "./course";
export * from "./copilot";
export * from "./reports";

/* ------------------------------------------------------------------ Moles */

export type MoleColour = "black" | "brown" | "red";
export type MolePolarity = "favourable" | "mixed" | "neutral";

/** One mole's reading, from the client's moleology table (backend `mole_rules.py`). */
export interface MoleReading {
  zone_id: string;
  group: string;
  side: "right" | "left" | "center";
  name_en: string;
  name_bn: string;
  name_hi: string;
  interpretation_en: string;
  interpretation_bn: string;
  interpretation_hi: string;
  polarity: MolePolarity;
  polarity_label: { en: string; bn: string; hi: string };
  is_auspicious: boolean;
  readable: boolean;
  /** What the mole chart says for the nearest marked point, when there is one. */
  chart_point?: string | null;
  chart_en?: string;
  chart_bn?: string;
  chart_hi?: string;
  medical_flag: boolean;
  cosmetic_suspect: boolean;
  colour: MoleColour | null;
  twin: boolean;
  gender_used: "male" | "female";
  source: string;
  rules_version: string;
  rules_status: "draft" | "approved";
}

/** A mole the detector found: where it is, what it looks like, and its reading. */
export interface DetectedMole extends MoleReading {
  x: number;
  y: number;
  x_norm: number;
  y_norm: number;
  diameter_mm: number;
  diameter_px: number;
  contrast: number;
  confidence: number;
  /** likely: shown selected; possible: offered for the user to confirm. */
  detection: "likely" | "possible";
  preselected: boolean;
}

export interface MoleDetectionMeta {
  status?: "ok" | "low_resolution" | "no_face" | "no_skin";
  face_width_px?: number;
  gender_used?: "male" | "female";
  gender_assumed?: boolean;
  rules_version?: string;
  rules_status?: "draft" | "approved";
}

/** Where each mole location sits on this photo, for tap-to-add. */
export interface MoleAnchor {
  zone_id: string;
  x_norm: number;
  y_norm: number;
  auto: boolean;
}

