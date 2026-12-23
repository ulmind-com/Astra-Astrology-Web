/** TypeScript interfaces for 16-Zone, 32-Pada Vastu Shastra Analysis. */

export interface PadaInfo {
  pada_id: string;
  quadrant: string;
  deity: string;
  start_degree: number;
  center_degree: number;
  end_degree: number;
  is_auspicious: boolean;
  life_effects: string;
  challenge: string;
  /** The client's entrance-pada books: verdict, result, relationship effect, element kit, tips. */
  entrance_rating?: "positive" | "neutral" | "negative" | null;
  entrance_effect?: string | null;
  entrance_relationships?: string | null;
  element?: string | null;
  colour?: string | null;
  metal?: string | null;
  entrance_tips?: string[];
}

export interface VastuZoneInfo {
  zone_code: string;
  zone_name: string;
  zone_name_bn: string;
  center_degree: number;
  element: string;
  element_bn: string;
  body_organs: string;
  dosha: string;
  life_aspect: string;
  ideal_placements: string[];
  prohibited_placements: string[];
  self_colors: string[];
  enhancing_colors: string[];
  destructive_colors: string[];
}

export interface PlacementEvaluationItem {
  category_id: string;
  category_name: string;
  placed_zone: string;
  rating: "Excellent" | "Good" | "Acceptable" | "Fault" | "Critical Negative";
  score: number;
  impact_bn: string;
  remedy_bn: string;
  metal_strip_blocking: string | null;
  object_remedy: string | null;
}

export interface VastuRemedyItem {
  remedy_id: number;
  category: string;
  title_bn: string;
  action_bn: string;
  target_zone: string;
  item_required: string;
  zones?: string[];
  kind?: "place" | "correct";
  source?: string;
  group?: string;
}

export type VastuLanguage = "en" | "bn" | "hi";

export interface PlanScoreItem {
  key: string;
  label: string;
  placed: string;
  points: number;
  max_points: number;
  note: string;
}

export interface VastuAuditRequest {
  property_type?: "residential" | "commercial" | "industrial";
  main_entrance_degree: number;
  placements: Record<string, string>;
  language?: VastuLanguage;
  cuts?: string[];
  extensions?: string[];
  focus_goal?: string | null;
  zone_colors?: Record<string, string>;
  plot_shape?: string | null;
  plot_slope?: string | null;
  centre_open?: boolean | null;
}

export interface VastuAuditResponse {
  overall_score: number;
  grade: string;
  summary_bn: string;
  main_entrance_pada: PadaInfo;
  entrance_verdict: string;
  evaluations: PlacementEvaluationItem[];
  elemental_balance: Record<string, number>;
  key_remedies: VastuRemedyItem[];
  warnings_critical: string[];
  property_type?: string;
  property_notes?: string[];
  plan_score?: number | null;
  plan_score_grade?: string;
  plan_score_items?: PlanScoreItem[];
  cut_effects?: string[];
  extension_effects?: string[];
  goal_findings?: string[];
  color_warnings?: string[];
  plot_verdict?: string;
  language?: string;
}

export interface AyadiCalculationRequest {
  length: number;
  width: number;
  unit?: "feet" | "meter" | "hasta" | "yard";
  language?: VastuLanguage;
  owner_nakshatra?: number | null;
}

export interface AyadiVargaCheck {
  key: string;
  label: string;
  value: string;
  status: "good" | "bad" | "neutral";
}

export interface AyadiDimensionOption {
  length: number;
  width: number;
  kshetraphala: number;
  aaya_number: number;
  good_vargas: number;
  text: string;
}

export interface AyadiCalculationResponse {
  length: number;
  width: number;
  unit?: string;
  area_sqft: number;
  area_hasta?: number;
  perimeter_ft?: number;
  perimeter_hasta?: number;
  area_sq_yards?: number;
  kshetraphala?: number;

  // 1. Aaya (আয়)
  aaya_number: number;
  aaya_name: string;
  aaya_name_bn: string;
  is_auspicious: boolean;
  aaya_significance_bn: string;

  // 2. Dhana & Vyaya / Rina (ধন ও ব্যয়)
  dhana_score: number;
  rina_score: number;
  vyaya_score?: number;
  is_dhana_dominant: boolean;

  // 3. Yoni (যোনি / দিকগত শক্তি)
  yoni_number?: number;
  yoni_name?: string;
  yoni_name_bn?: string;
  yoni_direction?: string;
  yoni_significance_bn?: string;

  // 4. Varna (বর্ণ)
  varna_name?: string;
  varna_name_bn?: string;
  varna_significance_bn?: string;

  // 5. Nakshatra / Tara (নক্ষত্র)
  building_nakshatra_number: number;
  building_nakshatra_name: string;
  building_nakshatra_name_bn?: string;
  is_nakshatra_auspicious?: boolean;
  tara_number?: number | null;

  // 6. Tithi (তিথি)
  tithi_number?: number;
  tithi_name?: string;
  tithi_name_bn?: string;

  // 7. Vara (বার)
  vara_number?: number;
  vara_name?: string;
  vara_name_bn?: string;

  // 8. Paramayu / Longevity (পরমায়ু)
  structure_longevity_years: number;
  longevity_verdict_bn?: string;

  // Amsa, Yoga, Dikpati
  amsa_number?: number;
  amsa_meaning?: string;
  is_amsa_auspicious?: boolean;
  yoga_number?: number;
  yoga_name?: string;
  dikpati_number?: number;
  dikpati_name?: string;
  dikpati_meaning?: string;
  varga_checks?: AyadiVargaCheck[];
  shadvarga_good_count?: number;

  // Overall Score, Verdict & Rectifications
  shadvarga_score?: number;
  shadvarga_grade?: string;
  shadvarga_verdict_bn?: string;
  best_facing_directions_bn: string[];
  better_dimensions?: AyadiDimensionOption[];
  rectification_suggestions_bn?: string[];
  language?: string;
}

export interface MedicalVastuItem {
  ailment_id: string;
  name_bn: string;
  name_en: string;
  affected_zone: string;
  affected_element: string;
  body_organ_bn: string;
  dosha: string;
  root_cause_bn: string;
  remedy_bn: string;
}

export interface AstroVastuRule {
  planet_id: string;
  planet_name_bn: string;
  governing_direction: string;
  element: string;
  importance_during_dasha_bn: string;
  critical_dos_bn: string[];
  critical_donts_bn: string[];
  talismanic_remedy_bn: string;
}


export interface AstroVastuSign {
  sign_num: number;
  sign: string;
  planets: string[];
  percent: number;
}

export interface AstroVastuElement {
  element: "fire" | "earth" | "air" | "water";
  label: string;
  signs: AstroVastuSign[];
  percent: number;
  status: "strong" | "weak";
  zones: string[];
  remedies: string[];
}

export interface AstroVastuChartResponse {
  elements: AstroVastuElement[];
  weak_elements: string[];
  summary: string;
  mahadasha_lord: string;
  antardasha_lord: string;
  lagna_lord?: string;
  bhagya_lord?: string;
  dasha_rules: AstroVastuRule[];
  method_note: string;
  language: string;
}

export interface DevtaInfo {
  devta_id: string;
  layer: "center" | "inner" | "intermediate" | "outer";
  zone: string;
  pada_code: string;
  name: string;
  role: string;
  effect: string;
}

export interface GramarambhaMethodResult {
  method_name: string;
  dhana: number;
  rina: number;
  result: "favorable" | "neutral" | "unfavorable";
  note: string;
}

export interface GramarambhaResponse {
  person_name: string;
  city_name: string;
  person_varga: string;
  person_lord: string;
  city_varga: string;
  city_lord: string;
  overall_result: "favorable" | "neutral" | "unfavorable";
  overall_verdict: string;
  methods: GramarambhaMethodResult[];
  language: string;
}

export interface VastuTherapyItem {
  therapy_id: string;
  number: number;
  name: string;
  sanskrit_term: string;
  focus: string;
  application: string;
  caution: string;
}

export interface VastuGoalChecklist {
  goal_id: string;
  title: string;
  key_zones: string[];
  checkpoints: string[];
}

export interface VastuPlotGuideItem {
  guide_id: string;
  category: string;
  name: string;
  status: "auspicious" | "inauspicious" | "remedy";
  description: string;
}

// ---------------------------------------------------------------------- live compass categories

export type CompassVerdict = "best" | "good" | "neutral" | "avoid";

export interface CompassCategoryInfo {
  slug: string;
  name: string;
  name_en: string;
  name_bn: string;
  name_hi: string;
  category_group: "architecture" | "objects";
  icon: string;
  source: "zone_table" | "room_rule" | "entrance_padas" | "zone_meaning";
  best_directions: string[];
  good_directions: string[];
  avoid_directions: string[];
  benefit: string;
  remedy: string;
}

export interface CompassZoneReading {
  zone: string;
  zone_name: string;
  verdict: CompassVerdict;
  text: string;
}

export interface CompassCategoryAnalysis extends CompassCategoryInfo {
  zones: CompassZoneReading[];
  unlock_coins: number;
  coins_charged: number;
}
