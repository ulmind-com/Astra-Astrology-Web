/** TypeScript interfaces for Vedic, Chaldean, Name, and Mobile Numerology. */

export interface MulankProfile {
  number: number;
  planet: string;
  planet_hi: string;
  deity: string;
  metal: string;
  colors: string[];
  unlucky_colors: string[];
  direction: string;
  lucky_numbers: number[];
  unlucky_numbers: number[];
  beej_mantra: string;
  jap_count: number;
  gemstone: string;
  lucky_days: string[];
  lucky_months: string[];
  grains_daan: string;
  health_traits: string;
  profession: string;
}

export interface BhagyankProfile {
  number: number;
  planet: string;
  life_path_summary: string;
  strengths: string[];
  karmic_lessons: string;
}

export interface LoShuGridCell {
  digit: number;
  count: number;
  element: string;
  direction: string;
  meaning: string;
}

export interface LoShuPlane {
  name: string;
  digits: number[];
  present_digits: number[];
  status: "Complete" | "Partial" | "Missing";
  percentage: number;
  significance: string;
}

export interface MissingNumberRemedy {
  digit: number;
  element: string;
  impact: string;
  remedy: string;
  rudraksha: string;
  crystal: string;
}

export interface DigitRepetitionItem {
  digit: number;
  count: number;
  effect: string;
}

export interface RajYogaItem {
  name: string;
  digits: number[];
  is_active: boolean;
  description: string;
}

export interface NumerologyDashaPeriod {
  level: string;
  planet: string;
  number: number;
  start_date: string;
  end_date: string;
  duration_days: number;
  friendship_score: "Favorable" | "Neutral" | "Unfavorable";
  guidance: string;
}

export interface AuspiciousSoundItem {
  cluster: string;
  category: string;
  meaning: string;
  power_rating?: string;
}

export interface InauspiciousSoundItem {
  cluster: string;
  category: string;
  hazard: string;
  remedy: string;
}

export interface ActiveMasterSutra {
  sutra_id: number;
  title: string;
  title_bn: string;
  rule_category: string;
  hindi_sutra: string;
  english_sutra: string;
  bengali_sutra: string;
  manifestation_severity: "high_blessing" | "high_caution" | "moderate_advisory";
  actionable_guidance: string;
}

export interface LetterSoundProfile {
  letter: string;
  value: number;
  ruling_graha?: string;
  sound_element: string;
  archetype_title?: string;
  personality_vibration: string;
  vastu_bedroom_rule?: string;
  seating_posture_rule?: string;
  health_tendency: string;
  progeny_family_rule?: string;
  behavioral_quirks?: string;
  correction_warning?: string;
  direction_affinity: string;
}

export interface NameAnalysisResponse {
  full_name: string;
  chaldean_total: number;
  single_number: number;
  compound_number: number;
  compound_name: string;
  compound_description: string;
  is_favorable_compound: boolean;
  letters: LetterSoundProfile[];
  negative_syllables_found: string[];
  auspicious_sounds?: AuspiciousSoundItem[];
  inauspicious_sounds?: InauspiciousSoundItem[];
  sound_vibration_score?: number;
  first_letter_profile?: LetterSoundProfile | null;
  first_letter_vibration: string;
  active_sutras?: ActiveMasterSutra[];
  calling_names_warning?: string | null;
  component_breakdown?: NameComponentItem[];
  calling_names_analyses?: CallingNameAnalysisItem[];
  name_number_eligibility?: string | null;
  harmony_with_mulank: string;
  harmony_with_bhagyank: string;
  overall_name_verdict: string;
  recommendation: string;
}

export interface NameComponentItem {
  role: string;
  text: string;
  compound: number;
  root: number;
  harmony: string;
}

export interface CallingNameAnalysisItem {
  calling_name: string;
  chaldean_total: number;
  single_number: number;
  compound_number: number;
  compound_name: string;
  harmony_with_mulank: string;
  sound_vibration_score: number;
}

export interface MobileConjunctionPair {
  pair: string;
  first_digit: number;
  second_digit: number;
  dominance_formula: string;
  category: "Good" | "Neutral" | "Malefic";
  manifestation: string;
  dob_resonance: boolean;
}

export interface MobileLShape {
  corner_digit: number;
  arm_digits: number[];
  shape_code: string;
  meaning: string;
}

export interface MobileFourthAspect {
  pair_code: string;
  from_digit: number;
  to_digit: number;
  meaning: string;
}

export interface MissingDobCompensation {
  dob_missing_digits: number[];
  filled_by_mobile: number[];
  still_missing: number[];
  summary: string;
}

export interface LuckyPinSuggestion {
  length: number;
  pin_suggestion: string;
  root_total: number;
  missing_dob_included: number[];
  note: string;
}

export interface MobileAnalysisResponse {
  mobile_number: string;
  total_sum: number;
  single_digit: number;
  compound_number: number;
  compound_quality: string;
  mulank_compatibility: string;
  bhagyank_compatibility: string;
  is_recommended: boolean;
  digit_repetitions: DigitRepetitionItem[];
  conjunction_pairs: MobileConjunctionPair[];
  sepharial_grid: Record<string, number>;
  l_shapes_formed: MobileLShape[];
  remedial_injections: string[];
  profession_affinity: string[];
  warnings_avoid: string[];
  overall_verdict: string;
  fourth_aspects?: MobileFourthAspect[];
  missing_dob_compensation?: MissingDobCompensation | null;
  charging_direction?: string | null;
  lucky_pins?: LuckyPinSuggestion[];
  purpose_pins?: { purpose: string; pins: string[]; root: number; friendly_for_mulank: boolean }[];
  switching_protocol?: string[];
  dob_unknown_note?: string | null;
  last_six_summary?: string | null;
  last_two_digits_alert?: string | null;
}

export interface MobilePinAuditRequest {
  pin: string;
  mulank?: number;
  bhagyank?: number;
  birth_date?: string;
  language?: "en" | "bn" | "hi";
}

export interface MobilePinAuditResponse {
  pin: string;
  total_sum: number;
  root_total: number;
  is_auspicious: boolean;
  status: string;
  missing_dob_activated: number[];
  notes: string[];
}

export interface NumerologyCalculateRequest {
  full_name: string;
  birth_date: string;
  gender?: "male" | "female" | "other";
  mobile_number?: string;
  prediction_year?: number;
  calling_names_count?: number;
  calling_names?: string[];
  language?: "en" | "bn" | "hi";
  preview_mode?: boolean;
}

export interface VedicGridCell {
  digit: number;
  count: number;
  repeated: string;
  planet_en: string;
  planet_bn: string;
  planet_hi: string;
  direction_en: string;
  direction_bn: string;
  direction_hi: string;
  trait_en: string;
  trait_bn: string;
  trait_hi: string;
  verdict_en: string;
  verdict_bn: string;
  verdict_hi: string;
}

export interface VedicYogaItem {
  code: string;
  type: string;
  digits: number[];
  is_active: boolean;
  completion_pct: number;
  present_digits: number[];
  missing_digits: number[];
  name_en: string;
  name_bn: string;
  name_hi: string;
  desc_en: string;
  desc_bn: string;
  desc_hi: string;
}

export interface VedicMissingRemedy {
  digit: number;
  planet_en: string;
  planet_bn: string;
  planet_hi: string;
  direction_en: string;
  remedy_en: string;
  remedy_bn: string;
  remedy_hi: string;
}

export interface VedicDashaAntardasha {
  number: number;
  planet_en: string;
  planet_bn: string;
  planet_hi: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  synergy_en: string;
  synergy_bn: string;
  synergy_hi: string;
}

export interface VedicDashaPeriod {
  number: number;
  planet_en: string;
  planet_bn: string;
  planet_hi: string;
  duration_years: number;
  start_date: string;
  end_date: string;
  is_current: boolean;
  antardashas: VedicDashaAntardasha[];
}

export interface VedicNumerologyReport {
  grid_sequence: string;
  grid_cells: VedicGridCell[];
  yogas: VedicYogaItem[];
  missing_numbers: VedicMissingRemedy[];
  dasha_cycle: VedicDashaPeriod[];
}

export interface SdScheduleSlot {
  number: number;
  planet: string;
  start_datetime: string;
  end_datetime: string;
  duration_hours: number;
  relation: string;
  is_current: boolean;
}

export interface ActiveDashaInsight {
  sd: {
    level: string;
    number: number;
    planet: string;
    start_datetime: string;
    end_datetime: string;
    duration_hours: number;
  };
  sd_schedule?: SdScheduleSlot[];
  synergy_band_pct: number;
  synergy_band_label: string;
  four_domains: {
    pair_title: string;
    business: string;
    relationships: string;
    health: string;
    career: string;
  };
}

export interface NumerologyCalculateResponse {
  name: string;
  birth_date: string;
  mulank: MulankProfile;
  bhagyank: BhagyankProfile;
  kua_number: number;
  year_prediction_number: number;
  year_prediction_summary: string;
  lo_shu_grid: LoShuGridCell[];
  planes: LoShuPlane[];
  raj_yogas: RajYogaItem[];
  digit_repetitions: DigitRepetitionItem[];
  missing_numbers_remedies: MissingNumberRemedy[];
  dasha_timeline: NumerologyDashaPeriod[];
  active_dasha_insight?: ActiveDashaInsight | null;
  name_analysis: NameAnalysisResponse;
  mobile_analysis: MobileAnalysisResponse | null;
  vedic_numerology?: VedicNumerologyReport | null;
  is_preview?: boolean;
  is_locked?: boolean;
  unlock_coins?: number;
  pdf_coins?: number;
  locked_sections?: string[];
  guest_previews_remaining?: number | null;
  coins_spent?: number;
  wallet_balance?: number | null;
}

export type NameCorrectionMode = "full_auto" | "first_name" | "surname" | "initial_preserve";
export type NameNumberStatus = "best" | "safe" | "caution" | "blocked";

export interface NameCorrectionRequest {
  name: string;
  mulank?: number;
  bhagyank?: number;
  target_compound?: number;
  language?: "en" | "bn" | "hi";
  /** YYYY-MM-DD. When sent, it decides mulank and bhagyank. */
  birth_date?: string;
  calling_names_count?: number;
  correction_mode?: NameCorrectionMode;
}

export interface NameLetterTile {
  letter: string;
  value: number;
  planet: string;
  element: string;
  word: number;
}

export interface NameLetterChange {
  letter: string;
  sign: "+" | "-";
  value: number;
  planet: string;
  element: string;
}

export interface NameNumberCheck {
  compound: number;
  root: number;
  title: string;
  quality: string;
  status: NameNumberStatus;
  status_label: string;
  reasons: string[];
}

export interface NamePartCheck {
  role_key: "title" | "initial" | "first" | "middle" | "surname";
  role: string;
  text: string;
  compound: number;
  root: number;
  planet: string;
  relation_mulank: string;
  relation_bhagyank: string;
  tone: "good" | "mid" | "bad";
  weakens: boolean;
  notes: string[];
}

export interface NameSoundItem {
  cluster: string;
  category: string;
  meaning: string;
  remedy: string;
}

export interface NameSutraItem {
  id: number;
  title: string;
  text: string;
  guidance: string;
  tone: "good" | "caution";
  about_spelling: boolean;
}

export interface NameMissingNumber {
  digit: number;
  planet: string;
  effect: string;
  letters: string[];
  supplied_by: string[];
  supplied: boolean;
}

export interface NameAudit {
  spelling: string;
  letters: NameLetterTile[];
  compound: number;
  root: number;
  planet: string;
  compound_title: string;
  compound_meaning: string;
  number_check: NameNumberCheck;
  relation_mulank: string;
  relation_bhagyank: string;
  parts: NamePartCheck[];
  sound_score: number;
  good_sounds: NameSoundItem[];
  bad_sounds: NameSoundItem[];
  notes: string[];
  verdict_key: "keep" | "improve" | "change";
  verdict: string;
  reasons: string[];
}

export interface NameCorrectionSuggestion {
  suggested_spelling: string;
  added_letters: string[];
  new_compound: number;
  new_single_digit: number;
  compound_title: string;
  compound_quality: string;
  sound_harmony: string;
  why_auspicious: string;
  is_current?: boolean;
  removed_letters?: string[];
  changes?: NameLetterChange[];
  letters?: NameLetterTile[];
  parts?: NamePartCheck[];
  number_check?: NameNumberCheck | null;
  compound_meaning?: string;
  sound_score?: number;
  good_sounds?: string[];
  broken_syllables?: string[];
  remaining_syllables?: string[];
  fills_missing?: number[];
  same_pronunciation?: boolean;
  pronunciation_label?: string;
  warnings?: string[];
}

export interface NameCorrectionResponse {
  original_name: string;
  original_compound: number;
  original_quality: string;
  negative_syllables: string[];
  suggestions: NameCorrectionSuggestion[];
  general_guidance: string;
  mulank?: number;
  bhagyank?: number;
  birth_date?: string | null;
  correction_mode?: string;
  audit?: NameAudit | null;
  sutras?: NameSutraItem[];
  missing_numbers?: NameMissingNumber[];
  number_guide?: NameNumberCheck[];
  target_notice?: string | null;
  notice?: string | null;
  activation_steps?: string[];
  first_letter?: LetterSoundProfile | null;
}

export interface MobileCompareRequest {
  numbers: string[];
  mulank?: number;
  bhagyank?: number;
  profession?: string;
  birth_date?: string;
  language?: "en" | "bn" | "hi";
}

export interface MobileComparisonItem {
  mobile_number: string;
  single_digit: number;
  compound_number: number;
  compound_quality: string;
  compatibility_score: number;
  grade: string;
  positive_pairs: string[];
  negative_pairs: string[];
  profession_match: boolean;
  verdict_bn: string;
}

export interface MobileCompareResponse {
  best_number: string;
  items: MobileComparisonItem[];
  recommendations_bn: string[];
}

export interface BusinessNumerologyRequest {
  brand_name: string;
  industry: string;
  owner_mulank?: number;
  owner_bhagyank?: number;
  language?: "en" | "bn" | "hi";
}

export interface BusinessNumerologyResponse {
  brand_name: string;
  industry: string;
  chaldean_compound: number;
  single_digit: number;
  compound_meaning: string;
  industry_suitability: string;
  industry_fit_score: number;
  owner_harmony_score: number;
  favorable_business_numbers: number[];
  actionable_recommendations: string[];
}

export interface VehicleBankAuditRequest {
  audit_type?: "vehicle" | "bank";
  input_string: string;
  mulank?: number;
  bhagyank?: number;
  language?: "en" | "bn" | "hi";
}

export interface CoupleNumerologyRequest {
  partner_a_name: string;
  partner_a_dob: string;
  partner_b_name: string;
  partner_b_dob: string;
  profession?: string;
  language?: "en" | "bn" | "hi";
}

export interface CouplePartnerProfile {
  name: string;
  mulank: number;
  bhagyank: number;
  planet: string;
  missing_digits: number[];
}

export interface CoupleNumerologyResponse {
  partner_a: CouplePartnerProfile;
  partner_b: CouplePartnerProfile;
  compatibility_score: number;
  verdict: string;
  mulank_relation: string;
  bhagyank_relation: string;
  name_relation: string;
  partner_b_fills_a_missing: number[];
  partner_a_fills_b_missing: number[];
  profession_note?: string | null;
  summary: string;
}

export interface VehicleBankAuditResponse {
  input_string: string;
  audit_type: "vehicle" | "bank";
  extracted_digits: string;
  total_sum: number;
  single_digit: number;
  compound_number: number;
  compound_quality: string;
  safety_rating: string;
  risk_alert: string | null;
  remedy_bn: string;
}

export interface MobileCorrectionRequest {
  mobile_number: string;
  mulank?: number;
  bhagyank?: number;
  birth_date?: string;
  profession?: string;
  target_goal?: string;
  language?: "en" | "bn" | "hi";
}

export interface MobileCorrectionSuggestion {
  suggested_number: string;
  prefix_kept: string;
  new_suffix: string;
  change_scope: "last_4" | "last_6";
  new_total_sum: number;
  new_single_digit: number;
  compound_quality: string;
  compatibility_score: number;
  grade: string;
  positive_pairs_added: string[];
  missing_dob_filled: number[];
  why_lucky: string;
}

export interface MobileCorrectionResponse {
  original_number: string;
  original_total_sum: number;
  original_single_digit: number;
  original_score: number;
  needs_correction: boolean;
  issues_found: string[];
  recommended_roots: number[];
  recommended_compounds: number[];
  digits_to_prioritize: number[];
  digits_to_avoid: number[];
  suggestions: MobileCorrectionSuggestion[];
  non_change_remedies: string[];
  switching_protocol: string[];
  charging_direction: string;
  lucky_pins: Array<{ length: number; pin_suggestion: string; root_total: number; note?: string }>;
}

