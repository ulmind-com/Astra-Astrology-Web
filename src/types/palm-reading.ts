/** Palm reading types. Mirrors app/schemas/palm_reading.py. */

export interface PalmReadingAvailability {
  enabled: boolean;
  coins_required: number;
  wallet_balance: number;
  can_afford: boolean;
  /** What makes a readable photo, stated before the camera opens. */
  requires: string[];
}

export interface PalmQualityCheck {
  name: string;
  passed: boolean;
  value: number;
  threshold: number;
  message: string;
}

export interface PalmCrease {
  name: string;
  /** The client's documents name the creases after elements. */
  elemental_name: string;
  found: boolean;
  strength: number;
  continuity: number;
  /** How far the traced path stands above the surrounding skin. */
  contrast: number;
  length: number;
  curvature: number;
  termination_zone: string | null;
  path: number[][];
  notes: string[];
}

export interface PalmReadingSection {
  feature: string;
  feature_label: string;
  option: string;
  label: string;
  meaning: string;
  area: string | null;
  /** Which client document the rule came from. */
  source: string | null;
  /** The measured values that satisfied the rule. */
  because: string[];
  /** The same finding in the other two languages. */
  translations?: Partial<
    Record<"bn" | "hi", Pick<PalmReadingSection, "feature_label" | "label" | "meaning" | "because" | "source">>
  >;
}

type Localized<K extends string> = Record<K, string> & Partial<Record<`${K}_bn` | `${K}_hi`, string>>;

/** Foreign travel and settlement. Every text also comes as `_bn` and `_hi`. */
export type PalmForeignTravel = {
  readable: boolean;
  /** Sum of the points shown beside each sign; null when the palm could not be read. */
  index: number | null;
  level: string;
  areas_seen: number;
  areas_total: number;
  bracelet_count: number | null;
  verdict: string;
  signs: ({
    id: string;
    state: "found" | "absent" | "not_visible";
    points: number;
    source?: string;
  } & Localized<"title" | "meaning">)[];
  travel_lines: Localized<"period_label" | "direction_label">[];
  purposes: ({ id: string } & Localized<"label">)[];
  cautions: Localized<"text">[];
  remedies: Localized<"text">[];
  check_by_eye: Localized<"title" | "meaning">[];
  kundli: {
    status: "ok" | "needs_birth_date" | "needs_birth_time" | "needs_birth_place";
    index?: number;
    yogas?: ({ id: string; points: number } & Localized<"title" | "meaning">)[];
    windows?: ({ start: string; end: string; transit_support: boolean } & Localized<"label" | "dasha">)[];
  } & Partial<Localized<"message" | "level_label" | "lagna" | "moon_sign">>;
} & Localized<"level_label" | "verdict_title" | "verdict_text" | "disclaimer"> &
  Partial<Localized<"agreement_text">>;

export interface PalmSkippedFeature {
  feature: string;
  feature_label: string;
  requirement: string;
  reason: string;
}

export interface PalmScanResponse {
  scan_id: string;
  status: "ok" | "rejected" | "error";
  message: string | null;
  hand_detected: boolean;
  handedness: string | null;
  quality_score: number;
  quality_checks: PalmQualityCheck[];
  hand_type: {
    type?: string;
    reason?: string;
    confidence?: number;
    palm_aspect?: number;
    finger_palm_ratio?: number;
    vedic_shape?: string;
    vedic_shape_bn?: string;
    vedic_shape_hi?: string;
    vedic_shape_desc_en?: string;
  };
  measurements: Record<string, number | string>;
  /** What each measurement is called, and its value when that is a word. */
  measurement_labels?: Record<string, Partial<Record<"en" | "bn" | "hi" | "value_en" | "value_bn" | "value_hi", string>>>;
  measurement_details: Record<string, { key: string; value: number; description: string }>;
  creases: PalmCrease[];
  crease_relationships: Record<string, number>;
  sections: PalmReadingSection[];
  /** What the client's material covers but this photo could not support. */
  skipped: PalmSkippedFeature[];

  /** 3D world scan coordinates, mount elevations, and depth metrics */
  landmarks_3d?: number[][];
  world_landmarks_mm?: number[][];
  mount_elevations_3d?: Record<string, number>;
  palm_cup_depth_mm?: number;
  finger_flexibility_3d?: {
    dorsiflexion_deg?: number;
    is_spontaneous_flexible?: boolean;
    is_stiff_fingers?: boolean;
    saturn_sun_tilt_deg?: number;
    saturn_leaning_sun?: boolean;
    jupiter_thumb_angle_deg?: number;
    thumb_gap_wide?: boolean;
    [key: string]: unknown;
  };
  finger_inclinations_3d?: Record<string, number>;

  /** Astrological additions: Secondary lines, sacred marks, chronological timeline, skin vitality, karmic summary */
  secondary_lines?: Record<string, PalmCrease>;
  foreign_travel?: PalmForeignTravel | null;
  sacred_marks?: Array<{
    id: string;
    name: string;
    name_bn?: string;
    name_hi?: string;
    sanskrit_name: string;
    found: boolean;
    location_norm: number[];
    significance: string;
    meaning_bn?: string;
    meaning_hi?: string;
    rarity: string;
    auspicious: boolean;
  }>;
  timeline?: Array<{
    age: number;
    age_range: string;
    phase: string;
    primary_line: string;
    vitality_pct: number;
    focus: string;
    forecast: string;
    auspicious: boolean;
  }>;
  skin_vitality?: {
    flush_tone: string;
    ayurvedic_dosha: string;
    vitality_score: number;
    circulation_rating: string;
    temperament: string;
    rgb_ratios: Record<string, number>;
  };
  karmic_summary?: {
    hand: string;
    role: string;
    role_meaning: string;
    counterpart_role: string;
    karmic_harmony: string;
  };

  dermatoglyphic_loops?: DermatoglyphicLoop[];
  marriage_patterns?: MarriagePattern[];
  temperament_archetype?: TemperamentArchetype;
  medical_constitution?: MedicalConstitution;
  kundli_palm_sync?: KundliPalmSync;
  fingers_thumb_analysis?: FingersThumbAnalysis;
  timeline_1year_summary?: Timeline1YearAge;
  dual_hand_synastry?: DualHandMatchResult;
  name_vibration_insight?: Record<string, any>;
  height_prediction?: HeightPredictionResult;

  overlay_image: string | null;
  response_image: string | null;
  coins_charged: number;
  wallet_balance: number;
  processing_ms: number;
  warnings: string[];
  reading_id: string | null;
}

export interface DermatoglyphicLoop {
  id: string;
  name: string;
  name_bn?: string;
  name_hi?: string;
  sanskrit_name: string;
  category: string;
  found: boolean;
  confidence: number;
  location: string;
  meaning: string;
  meaning_bn?: string;
  meaning_hi?: string;
  source: string;
}

export interface MarriagePattern {
  card_id: number;
  image_ref: string;
  name: string;
  vedic_title: string;
  found: boolean;
  category: string;
  auspicious: boolean;
  description: string;
  remedy: string;
}

export interface TemperamentArchetype {
  primary_archetype: string;
  vedic_archetype_name: string;
  elemental_signature: string;
  affinity_score_pct: number;
  description: string;
  vedic_strengths: string[];
  growth_counsel: string;
  secondary_affinity?: {
    title: string;
    vedic_name: string;
    affinity_pct: number;
  };
  source: string;
}

export interface MedicalConstitution {
  pallor_diagnosis: {
    state: string;
    clinical_significance: string;
    constitutional_risk: string;
    ayurvedic_remedy: string;
  };
  neuro_serotonin_axis: {
    status: string;
    contributing_factors: string[];
    explanation: string;
    vedic_neuro_upaya: string;
  };
  organ_sensitivities: Array<{
    organ: string;
    organ_bn?: string;
    needs_attention?: boolean;
    marker: string;
    status: string;
    advice: string;
  }>;
  nail_mineral_diagnostics: Record<string, string>;
  source: string;
}

export interface KundliPalmSync {
  overall_alignment_pct: number;
  karmic_harmony_verdict: string;
  dominant_ruling_graha: string;
  master_remedy: string;
  planets: Array<{
    graha: string;
    english_name: string;
    palm_mount: string;
    elevation_mm: number;
    manifestation_potency: string;
    alignment_status: string;
    alignment_pct: number;
    gemstone_upaya: string;
    vedic_mantra: string;
  }>;
}

export interface PalmReadingRecord {
  id: string;
  hand: string;
  hand_type: Record<string, unknown>;
  sections: PalmReadingSection[];
  skipped: PalmSkippedFeature[];

  landmarks_3d?: number[][];
  world_landmarks_mm?: number[][];
  mount_elevations_3d?: Record<string, number>;
  palm_cup_depth_mm?: number;
  finger_flexibility_3d?: Record<string, unknown>;
  finger_inclinations_3d?: Record<string, number>;

  secondary_lines?: Record<string, PalmCrease>;
  foreign_travel?: PalmForeignTravel | null;
  sacred_marks?: Array<{
    id: string;
    name: string;
    name_bn?: string;
    name_hi?: string;
    sanskrit_name: string;
    found: boolean;
    location_norm: number[];
    significance: string;
    meaning_bn?: string;
    meaning_hi?: string;
    rarity: string;
    auspicious: boolean;
  }>;
  timeline?: Array<{
    age: number;
    age_range: string;
    phase: string;
    primary_line: string;
    vitality_pct: number;
    focus: string;
    forecast: string;
    auspicious: boolean;
  }>;
  skin_vitality?: {
    flush_tone: string;
    ayurvedic_dosha: string;
    vitality_score: number;
    circulation_rating: string;
    temperament: string;
    rgb_ratios: Record<string, number>;
  };
  karmic_summary?: {
    hand: string;
    role: string;
    role_meaning: string;
    counterpart_role: string;
    karmic_harmony: string;
  };

  dermatoglyphic_loops?: DermatoglyphicLoop[];
  marriage_patterns?: MarriagePattern[];
  temperament_archetype?: TemperamentArchetype;
  medical_constitution?: MedicalConstitution;
  kundli_palm_sync?: KundliPalmSync;
  fingers_thumb_analysis?: FingersThumbAnalysis;
  timeline_1year_summary?: Timeline1YearAge;
  dual_hand_synastry?: DualHandMatchResult;
  name_vibration_insight?: Record<string, any>;
  height_prediction?: HeightPredictionResult;

  overlay_image: string | null;
  coins_charged: number;
  quality_score: number;
  warnings: string[];
  created_at: string;
}

export interface FingersThumbAnalysis {
  digit_ratio_2d_4d: number;
  digit_ratio_type_en: string;
  digit_ratio_type_bn: string;
  digit_ratio_type_hi: string;
  digit_ratio_desc_en: string;
  digit_ratio_desc_bn: string;
  digit_ratio_desc_hi: string;
  thumb_length_ratio: number;
  thumb_class_en: string;
  thumb_class_bn: string;
  thumb_class_hi: string;
  thumb_meaning_en: string;
  thumb_meaning_bn: string;
  thumb_meaning_hi: string;
  willpower_pct: number;
  logic_reasoning_pct: number;
  flexibility_en: string;
  flexibility_bn: string;
  flexibility_hi: string;
  spread_stance_en: string;
  spread_stance_bn: string;
  spread_stance_hi: string;
  phalange_shape_en?: string;
  phalange_shape_bn?: string;
  phalange_shape_hi?: string;
  cognitive_pace_en?: string;
  cognitive_pace_bn?: string;
  cognitive_pace_hi?: string;
  leukonychia_detected?: boolean;
  tip_dryness_index?: number;
  lunula_score: number;
  nail_health_en: string;
  nail_health_bn: string;
  nail_health_hi: string;
}

export interface Timeline1YearAge {
  age: number;
  epoch_key: string;
  epoch_name_en: string;
  epoch_name_bn: string;
  epoch_name_hi: string;
  governing_mount: string;
  active_line: string;
  focus_en: string;
  focus_bn: string;
  focus_hi: string;
  prediction_en: string;
  prediction_bn: string;
  prediction_hi: string;
  norm_coord: number[];
  vitality_index: number;
}

export interface DualHandMatchResult {
  is_harmonious: boolean;
  karma_evolution_score: number;
  prarabdha_score: number;
  purushartha_score: number;
  dominant_hand: string;
  prarabdha_summary_en: string;
  prarabdha_summary_bn: string;
  prarabdha_summary_hi: string;
  purushartha_summary_en: string;
  purushartha_summary_bn: string;
  purushartha_summary_hi: string;
  transformation_strengths_en: string[];
  transformation_strengths_bn: string[];
  transformation_strengths_hi: string[];
  karma_advice_en: string;
  karma_advice_bn: string;
  karma_advice_hi: string;
}

export type HeightMeasurementSource =
  | "manual_calibrated"
  | "screen_dpi_calibrated"
  | "pin_calibrated"
  | "personal_scale_locked"
  | "reference_card_calibrated"
  | "reference_coin_calibrated"
  | "cv_burst_3d"
  | "cv_estimated_3d"
  | "unavailable";

export interface ReferenceObjectResult {
  detected: boolean;
  type: string;
  px_per_cm?: number | null;
  calibrated_hand_length_cm?: number | null;
  confidence?: number;
  bbox_norm?: [number, number, number, number] | null;
  quad_norm?: number[][] | null;
  center_norm?: [number, number] | null;
  radius_norm?: number | null;
  reason?: string;
}

export type HandSizeBand = "petite" | "balanced_medium" | "tall_broad";

export interface GenderHeightPrediction {
  gender: "female" | "male";
  hand_length_cm: number;
  snapped_chart_cm: number;
  chart_status: "within_chart" | "below_chart" | "above_chart";
  within_chart_bounds: boolean;
  size_band?: HandSizeBand;
  height_range_ft_in: string;
  /** Only on camera estimates: the heights the hand could really mean. */
  likely_range_ft_in?: string;
  likely_range_cm?: string;
  height_min_ft: number;
  height_min_in: number;
  height_max_ft: number;
  height_max_in: number;
  height_min_total_in: number;
  height_max_total_in: number;
  height_midpoint_in: number;
  height_range_cm: string;
  height_min_cm: number;
  height_max_cm: number;
  height_midpoint_cm: number;
  continuous_height_in: number;
  continuous_height_cm: number;
  summary_en: string;
  summary_bn: string;
  summary_hi: string;
}

export interface HeightChartRow {
  hand_length_cm: number;
  height_range_ft_in: string;
  height_range_cm: string;
}

export interface HeightPredictionResult {
  available: boolean;
  /** The length was judged from the photo alone, with nothing to scale it by. */
  is_estimate?: boolean;
  unavailable_reason?: "not_measured" | "hand_cut_off" | "unclear_size";
  measurement_source: HeightMeasurementSource;
  hand_length_cm: number | null;
  snapped_chart_cm: number | null;
  cv_estimated_hand_length_cm: number | null;
  burst_hand_length_cm?: number | null;
  burst_sample_count?: number | null;
  boundary_refinement_factor?: number | null;
  manual_hand_length_cm: number | null;
  wrist_pin_norm?: [number, number] | null;
  knuckle_pin_norm?: [number, number] | null;
  middle_tip_pin_norm?: [number, number] | null;
  reference_object?: ReferenceObjectResult;
  selected_gender: "female" | "male" | null;
  primary_prediction: GenderHeightPrediction | null;
  predictions_by_gender: Partial<Record<"female" | "male", GenderHeightPrediction>>;
  chart_reference?: {
    female: HeightChartRow[];
    male: HeightChartRow[];
  };
  calibration_note_en: string;
  calibration_note_bn: string;
  calibration_note_hi: string;
}

