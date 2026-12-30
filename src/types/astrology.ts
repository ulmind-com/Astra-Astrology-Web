export type AyanamsaType =
  | "lahiri"
  | "bv_raman"
  | "krishnamurti"
  | "kp_new"
  | "yukteshwar"
  | "suryasiddhanta"
  | "true_pushya"
  | "true_mula";

export type HouseSystemType = "placidus" | "equal" | "whole_sign" | "koch";

export type ChartStyleType = "north_indian" | "south_indian" | "east_indian";

export type AstrologyLanguage = "en" | "bn" | "hi";

export interface RashiCalculatePayload {
  name: string;
  gender: "male" | "female" | "other";
  day: number;
  month: number;
  year: number;
  hour?: number;
  minute?: number;
  second?: number;
  period?: "AM" | "PM" | "24H";
  place: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone: number;
  /**
   * IANA zone name for the birth place, e.g. "Asia/Dhaka". When sent, the backend
   * resolves the exact offset at the birth instant, so daylight saving and
   * historical zone changes are handled and `timezone` is ignored.
   */
  timezone_name?: string | null;
  ayanamsa: AyanamsaType;
  house_system: HouseSystemType;
  chart_style: ChartStyleType;
  language?: AstrologyLanguage;
  /** No birth time was given and noon was used, so the Lagna is not reliable. */
  unknown_time?: boolean;
}

export interface PlanetPosition {
  name: string;
  symbol: string;
  sign: string;
  sign_index: number;
  degree_in_sign: number;
  degree_formatted: string;
  nakshatra: string;
  pada: number;
  house: number;
  is_retrograde: boolean;
}

export interface RashiTraits {
  element: string;
  modality: string;
  polarity: string;
  body_parts: string;
  nature: string;
  overview: string;
  strengths: string[];
  cautions_and_pitfalls: string[];
  beneficial_actions_and_remedies: string[];
  career_fields: string[];
  lucky_color: string;
  lucky_numbers: number[];
  lucky_gemstone: string;
  lucky_day: string;
  ruling_deity: string;
  compatible_rashis: string[];
}

export interface RashiPlanetaryDignity {
  exalted_planets: string[];
  debilitated_planets: string[];
  own_lord: string;
  moolatrikona: string;
  ruler_friends: string[];
  ruler_enemies: string[];
  ruler_neutrals: string[];
}

export interface ChandraBalaInfo {
  current_moon_sign_index: number;
  current_moon_sign_name: string;
  house_from_natal_moon: number;
  is_auspicious: boolean;
  status_label: string;
  description: string;
}

export interface SadeSatiStatus {
  is_active: boolean;
  phase_code: "rising" | "peak" | "setting" | "kantaka" | "ashtama" | "none" | string;
  phase_title: string;
  saturn_sign_index: number;
  saturn_sign_name: string;
  saturn_house_from_moon: number;
  impact_level: "high" | "medium" | "favorable" | string;
  description: string;
  remedy_summary: string;
}

export interface RashiCalculateResult {
  name: string;
  gender: string;
  birth_date_formatted: string;
  birth_time_formatted: string;
  birth_place: string;
  latitude: number;
  longitude: number;
  timezone: number;
  ayanamsa_name: string;
  ayanamsa_degrees: number;

  rashi_index: number;
  rashi_name_en: string;
  rashi_name_hi: string;
  rashi_name_bn: string;
  rashi_symbol: string;
  rashi_lord: string;

  moon_sidereal_longitude: number;
  moon_degree_in_sign: number;
  moon_degree_formatted: string;

  nakshatra_index: number;
  nakshatra_name: string;
  nakshatra_pada: number;
  nakshatra_lord: string;
  kp_sub_lord: string;

  ascendant_longitude: number;
  ascendant_rashi_index: number;
  ascendant_rashi_name_en: string;
  ascendant_degree_formatted: string;

  traits: RashiTraits;
  /** Set when the lucky stone belongs to the Badhak planet of this Lagna. */
  gemstone_caution?: Record<"en" | "bn" | "hi", string> | null;
  planets: PlanetPosition[];
  house_system: string;
  chart_style: ChartStyleType;
  selected_language?: AstrologyLanguage;
  translations?: Record<string, any>;

  /** Rules traceable to the client's own resource documents, with citations. */
  client_rules?: ClientSignProfile | null;
  ascendant_client_rules?: ClientSignProfile | null;
  kp_reference?: KpReference;

  /** Extended Classical Precision Fields */
  avakahada_chakra?: AvakahadaChakra | null;
  namakshar?: string;
  navamsha_rashi_index?: number;
  navamsha_rashi_name_en?: string;
  navamsha_rashi_name_bn?: string;
  navamsha_rashi_name_hi?: string;
  is_vargottama?: boolean;
  planetary_dignity?: RashiPlanetaryDignity | null;
  chandra_lagna_planets?: PlanetPosition[];
  chandra_bala?: ChandraBalaInfo | null;
  sade_sati_status?: SadeSatiStatus | null;

  /** How the UTC offset used for this chart was arrived at. */
  timezone_resolution?: TimezoneResolution | null;
  /** The real house cusps for the selected house system. */
  house_cusps?: HouseCusp[];
  calculation?: CalculationMeta | null;
}

export interface GeoSearchResult {
  display_name: string;
  /** Short label for the place, e.g. "Dhaka". */
  place?: string;
  latitude: number;
  longitude: number;
  /** IANA zone name the coordinates fall in, e.g. "Asia/Dhaka". */
  timezone_name?: string | null;
  /** Offset in hours at the supplied birth date, or null when unknown. */
  timezone: number | null;
  /** Pre-formatted offset, e.g. "UTC+06:00". */
  timezone_label?: string | null;
  /** Zone abbreviation in force at that date, e.g. "IST", "BST". */
  timezone_abbreviation?: string | null;
  is_dst?: boolean;
  country?: string;
  state?: string;
  city?: string;
}

export interface TimezoneLookupResult {
  timezone_name: string | null;
  timezone: number | null;
  timezone_label?: string | null;
  timezone_abbreviation?: string | null;
  is_dst?: boolean;
  note?: string | null;
}

/** One classification group transcribed from a client resource document. */
export interface ClientRuleEntry {
  key: string;
  label: string;
  value: string;
  definition: string;
  /** Client file and page this group came from, e.g. "01.pdf p.10". */
  source: string;
  /** The client's own stated predictive use, where they gave one. */
  application?: string | null;
}

export interface GunaReading {
  source: string;
  value: string;
  note: string;
}

export interface DisputedGuna {
  readings: GunaReading[];
  is_disputed: boolean;
  notice?: string | null;
}

export interface ClientSignProfile {
  index: number;
  name_en: string;
  name_sa: string;
  name_bn: string;
  name_hi: string;
  lord: string;
  classifications: ClientRuleEntry[];
  guna: DisputedGuna;
  body_parts: string;
  places: string[];
  trait_keywords: string[];
  sources: string[];
}

export interface TimezoneResolution {
  offset_hours: number;
  offset_label: string;
  zone_name?: string | null;
  abbreviation?: string | null;
  /** "iana" when derived from the birth place, "manual" when supplied, "default" otherwise. */
  source: string;
  is_dst: boolean;
  note?: string | null;
}

export interface HouseCusp {
  house: number;
  longitude: number;
  sign: string;
  sign_index: number;
  degree_in_sign: number;
  degree_formatted: string;
}

export interface CalculationMeta {
  engine: string;
  engine_version?: string | null;
  ephemeris: string;
  ayanamsa_key: string;
  house_system_key: string;
  node_type: string;
  julian_day_ut: number;
  warnings: string[];
}

export interface KpHouseSignification {
  house: number;
  signification: string;
}

export interface KpReference {
  basic_rules?: string[];
  house_significations?: KpHouseSignification[];
  source?: string;
}

// =============================================================================
// Nakshatra (Birth Star) Types
// =============================================================================

export interface NakshatraCalculatePayload {
  name: string;
  gender: "male" | "female" | "other";
  day: number;
  month: number;
  year: number;
  hour?: number;
  minute?: number;
  second?: number;
  period?: "AM" | "PM" | "24H";
  place: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone: number;
  /** IANA zone name; lets the backend resolve the exact offset at the birth instant. */
  timezone_name?: string | null;
  ayanamsa: AyanamsaType;
  language?: AstrologyLanguage;
  unknown_time?: boolean;
  node_type?: "mean" | "true";
}

export interface AvakahadaChakra {
  gana: string;
  yoni: string;
  yoni_animal: string;
  nadi: string;
  varna: string;
  vashya: string;
  tatva: string;
  paya: string;
}

export interface NakshatraPadaDetail {
  pada: number;
  rashi_index: number;
  rashi_name_en: string;
  rashi_name_bn: string;
  rashi_name_hi: string;
  navamsha_sign: string;
  navamsha_sign_bn?: string | null;
  navamsha_sign_hi?: string | null;
  namakshar: string;
  namakshar_en: string;
  namakshar_bn: string;
  namakshar_hi: string;
  is_native_pada: boolean;
}

export interface TarabalaItem {
  tara_index: number;
  tara_name: string;
  tara_name_en?: string | null;
  tara_name_bn: string;
  tara_name_hi: string;
  is_auspicious: boolean;
  significance: string;
  significance_en?: string | null;
  significance_bn?: string | null;
  significance_hi?: string | null;
  nakshatras: string[];
  nakshatras_en?: string[];
  nakshatras_bn?: string[];
  nakshatras_hi?: string[];
}

export interface NakshatraTraits {
  overview: string;
  strengths: string[];
  cautions_and_pitfalls: string[];
  beneficial_actions_and_remedies: string[];
  career_fields: string[];
  lucky_color: string;
  lucky_numbers: number[];
  lucky_gemstone: string;
  ruling_deity: string;
  symbol: string;
  sacred_tree: string;
  beej_mantra: string;
}

export interface GandantaInfo {
  is_gandanta: boolean;
  gandanta_type: string | null;
  junction_name_en: string | null;
  junction_name_bn: string | null;
  junction_name_hi: string | null;
  severity: string | null;
  description_en: string | null;
  description_bn: string | null;
  description_hi: string | null;
  remedies_en: string[];
  remedies_bn: string[];
  remedies_hi: string[];
}

export interface PushkaraInfo {
  is_pushkara_navamsha: boolean;
  is_pushkara_bhaga: boolean;
  navamsha_sign_en: string;
  navamsha_sign_bn: string;
  navamsha_sign_hi: string;
  pada_number: number;
  degree_in_sign: number;
  degree_in_sign_formatted: string;
  significance_en: string;
  significance_bn: string;
  significance_hi: string;
}

export interface DashaBalanceAtBirth {
  dasha_lord_en: string;
  dasha_lord_bn: string;
  dasha_lord_hi: string;
  total_cycle_years: number;
  balance_years: number;
  balance_months: number;
  balance_days: number;
  balance_formatted_en: string;
  balance_formatted_bn: string;
  balance_formatted_hi: string;
  elapsed_percentage: number;
  remaining_percentage: number;
}

export interface DailyTaraBalaInfo {
  current_moon_nakshatra_index: number;
  current_moon_nakshatra_name_en: string;
  current_moon_nakshatra_name_bn: string;
  current_moon_nakshatra_name_hi: string;
  tara_step: number;
  tara_name_en: string;
  tara_name_bn: string;
  tara_name_hi: string;
  is_auspicious: boolean;
  status_label_en: string;
  status_label_bn: string;
  status_label_hi: string;
  guidance_en: string;
  guidance_bn: string;
  guidance_hi: string;
}

export interface NakshatraDispositionInfo {
  disposition_en: string;
  disposition_bn: string;
  disposition_hi: string;
  gunas_en: string;
  gunas_bn: string;
  gunas_hi: string;
  caste_varna_en: string;
  caste_varna_bn: string;
  caste_varna_hi: string;
  gender_en: string;
  gender_bn: string;
  gender_hi: string;
  direction_en: string;
  direction_bn: string;
  direction_hi: string;
  sacred_bird_en: string;
  sacred_bird_bn: string;
  sacred_bird_hi: string;
  suitable_activities_en: string[];
  suitable_activities_bn: string[];
  suitable_activities_hi: string[];
}

export interface NakshatraCalculateResult {
  name: string;
  gender: string;
  birth_date_formatted: string;
  birth_time_formatted: string;
  birth_place: string;
  latitude: number;
  longitude: number;
  timezone: number;
  ayanamsa_name: string;
  ayanamsa_degrees: number;

  nakshatra_index: number;
  nakshatra_name_en: string;
  nakshatra_name_bn: string;
  nakshatra_name_hi: string;
  pada: number;
  star_lord: string;
  kp_sub_lord: string;

  moon_sidereal_longitude: number;
  moon_degree_in_nakshatra: number;
  moon_degree_in_nakshatra_formatted: string;
  moon_degree_in_pada: number;
  moon_degree_in_pada_formatted: string;
  nakshatra_elapsed_percentage: number;

  rashi_index: number;
  rashi_name_en: string;
  rashi_name_bn: string;
  rashi_name_hi: string;
  rashi_lord: string;

  symbol: string;
  deity: string;
  sacred_tree: string;
  beej_mantra: string;
  current_namakshar: string;

  avakahada: AvakahadaChakra;
  padas: NakshatraPadaDetail[];
  tarabala: TarabalaItem[];
  traits: NakshatraTraits;
  /** Set when the lucky stone belongs to the Badhak planet of this Lagna. */
  gemstone_caution?: Record<"en" | "bn" | "hi", string> | null;

  selected_language: AstrologyLanguage;
  translations: Record<string, any>;

  /** Panchang elements the client's own reference report lists. */
  panchang?: BirthPanchang | null;
  /** Computed, but it disagrees with the client's reference - see DisputedValue. */
  paya?: DisputedValue | null;
  /** Techniques from the client's nakshatra books, evaluated against this chart. */
  client_rules?: ClientNakshatraRules | null;
  /** Classifications for the Moon's rashi, from the client's 01.pdf. */
  rashi_client_rules?: ClientSignProfile | null;

  /** Classical Enhancements */
  gandanta?: GandantaInfo;
  pushkara?: PushkaraInfo;
  dasha_balance?: DashaBalanceAtBirth;
  daily_tara_bala?: DailyTaraBalaInfo;
  disposition?: NakshatraDispositionInfo;

  timezone_resolution?: TimezoneResolution | null;
  calculation?: CalculationMeta | null;

  planets?: PlanetPosition[];
  ascendant_longitude?: number | null;
  ascendant_rashi_index?: number | null;
  ascendant_rashi_name_en?: string | null;
  ascendant_rashi_name_bn?: string | null;
  ascendant_rashi_name_hi?: string | null;
  ascendant_nakshatra_index?: number | null;
  ascendant_nakshatra_name?: string | null;
  ascendant_nakshatra_name_bn?: string | null;
  ascendant_nakshatra_name_hi?: string | null;
  ascendant_pada?: number | null;
  is_birth_time_estimated?: boolean;
  kalapurusha_body_part?: {
    nakshatra_number: number;
    body_part_en: string;
    body_part_bn: string;
    body_part_hi: string;
    body_part_local: string;
    health_care_en: string;
    health_care_bn: string;
    health_care_hi: string;
    health_care_local: string;
    facial_prana_bindu_en?: string | null;
    facial_prana_bindu_bn?: string | null;
  } | null;
  medical_astro_profile?: {
    source: string;
    planet_alerts: {
      planet: string;
      planet_local: string;
      role_local: string;
      house: number;
      is_activated: boolean;
      reason_en: string;
      reason_bn: string;
      reason_hi: string;
      summary_en: string;
      summary_bn: string;
      summary_hi: string;
      summary_local: string;
    }[];
    moon_rashi_medical_en: string;
    moon_rashi_medical_bn: string;
    moon_rashi_medical_hi: string;
    moon_rashi_medical_local: string;
  } | null;
  panchak_status?: {
    natal: Record<string, unknown>;
    today: Record<string, unknown>;
    next_window?: {
      start_date: string;
      end_date: string;
      start_type_local: string;
    } | null;
  } | null;
  abhijit_status?: {
    is_abhijit: boolean;
    abhijit_span_label: string;
    abhijit_note_en: string;
    abhijit_note_bn: string;
    abhijit_note_hi: string;
    kalachakra_varga: string;
    kalachakra_paramayus: number;
    kalachakra_deha: string;
    kalachakra_deha_local: string;
    kalachakra_jeeva: string;
    kalachakra_jeeva_local: string;
    kalachakra_balance_sign: string;
    kalachakra_balance_text: string;
    kalachakra_active_sign: string;
    kalachakra_active_gati: string;
    kalachakra_mahadashas?: {
      sign: string;
      sign_local: string;
      years: number;
      start: string;
      end: string;
      is_current: boolean;
      gati_local: string;
    }[];
    ashtottari_balance_planet: string;
    ashtottari_balance_text: string;
    ashtottari_active_lord: string;
    ashtottari_mahadashas?: {
      lord: string;
      lord_local: string;
      years: number;
      start: string;
      end: string;
      is_current: boolean;
    }[];
  } | null;
  partner_compatibility?: {
    nakshatra_index?: number;
    nakshatra: string;
    nakshatra_local: string;
    yoni_local?: string;
    gana_local?: string;
    nadi_local?: string;
    rajju?: string;
    has_vedha?: boolean;
    has_rajju?: boolean;
    gunas: number;
    doshas: string;
    verdict: string;
  }[];
  thirty_day_tara_calendar?: {
    date_iso: string;
    date_label: string;
    weekday_en: string;
    weekday_bn: string;
    weekday_hi: string;
    moon_nakshatra_index: number;
    moon_nakshatra_en: string;
    moon_nakshatra_bn: string;
    moon_nakshatra_hi: string;
    moon_rashi_en?: string;
    moon_rashi_bn?: string;
    moon_rashi_hi?: string;
    chandrabala_house?: number;
    is_chandra_shuddha?: boolean;
    is_sarva_shreshtha?: boolean;
    tara_step: number;
    tara_name_en: string;
    tara_name_bn: string;
    tara_name_hi: string;
    is_auspicious: boolean;
    is_panchak: boolean;
    panchak_type_en: string;
    panchak_type_bn: string;
    panchak_type_hi: string;
  }[];
  other_planet_nakshatra_insights?: {
    nakshatra_index: number;
    nakshatra_name_en: string;
    nakshatra_name_bn: string;
    nakshatra_name_hi: string;
    occupants_en: string[];
    occupants_bn: string[];
    occupants_hi: string[];
    occupants_local: string[];
    has_client_source: boolean;
    is_afflicted: boolean;
    affliction_reasons: string[];
    techniques: NakshatraTechnique[];
  }[];
  namakshar_sound_profile?: {
    syllable: string;
    initial_letter: string;
    ruling_graha_en: string;
    ruling_graha_bn: string;
    ruling_graha_hi: string;
    sound_element_en: string;
    sound_element_bn: string;
    sound_element_hi: string;
    direction_affinity_en: string;
    direction_affinity_bn: string;
    direction_affinity_hi: string;
    archetype_title_en: string;
    archetype_title_bn: string;
    archetype_title_hi: string;
    vastu_tip_en: string;
    vastu_tip_bn: string;
    vastu_tip_hi: string;
    ruling_graha_local: string;
    sound_element_local: string;
    archetype_title_local: string;
    vastu_tip_local: string;
    entered_first_name?: string | null;
    entered_sound_score?: number | null;
    entered_auspicious_clusters?: string[];
    entered_inauspicious_clusters?: string[];
    name_matches_namakshar?: boolean | null;
    all_padas_resonance?: {
      pada: string;
      syllable_local: string;
      syllable_en: string;
      ruling_graha_local: string;
      sound_element_local: string;
    }[];
  } | null;
  kp_nakshatra_profile?: KPNakshatraProfile | null;
}

export interface KPNakshatraPointProfile {
  point: string;
  nakshatra_index: number;
  nakshatra_en: string;
  nakshatra_bn: string;
  nakshatra_hi: string;
  nakshatra_local: string;
  pada: number;
  star_lord: string;
  star_lord_en: string;
  star_lord_bn: string;
  star_lord_hi: string;
  star_lord_local: string;
  star_lord_houses: number[];
  sub_lord: string;
  sub_lord_en: string;
  sub_lord_bn: string;
  sub_lord_hi: string;
  sub_lord_local: string;
  sub_lord_houses: number[];
  sub_sub_lord: string;
  sub_sub_lord_en: string;
  sub_sub_lord_bn: string;
  sub_sub_lord_hi: string;
  sub_sub_lord_local: string;
  promise_en: string;
  promise_bn: string;
  promise_hi: string;
  promise_local: string;
}

export interface KPNakshatraPlanetRow {
  planet: string;
  planet_en: string;
  planet_bn: string;
  planet_hi: string;
  planet_local: string;
  sign_en: string;
  sign_bn: string;
  sign_hi: string;
  sign_local: string;
  house: number;
  degree_formatted: string;
  is_retrograde: boolean;
  nakshatra_index: number;
  nakshatra_en: string;
  nakshatra_bn: string;
  nakshatra_hi: string;
  nakshatra_local: string;
  pada: number;
  star_lord: string;
  star_lord_en: string;
  star_lord_bn: string;
  star_lord_hi: string;
  star_lord_local: string;
  star_lord_houses: number[];
  sub_lord: string;
  sub_lord_en: string;
  sub_lord_bn: string;
  sub_lord_hi: string;
  sub_lord_local: string;
  sub_lord_houses: number[];
  sub_sub_lord: string;
  sub_sub_lord_en: string;
  sub_sub_lord_bn: string;
  sub_sub_lord_hi: string;
  sub_sub_lord_local: string;
  signified_houses: number[];
  script_en: string;
  script_bn: string;
  script_hi: string;
  script_local: string;
}

export interface KPNakshatraProfile {
  lagna: KPNakshatraPointProfile;
  moon: KPNakshatraPointProfile;
  planets_table: KPNakshatraPlanetRow[];
}

export interface PanchangElement {
  index: number;
  name: string;
  name_en: string;
  percentage_elapsed?: number | null;
}

export interface TithiDetail extends PanchangElement {
  paksha: string;
  paksha_en: string;
}

export interface BirthPanchang {
  tithi: TithiDetail;
  yoga: PanchangElement;
  karana: PanchangElement;
  yunja: PanchangElement;
  sunrise?: string | null;
  sunset?: string | null;
}

/** A value we compute but cannot source, where our answer is known to be contested. */
export interface DisputedValue {
  value: string;
  is_disputed: boolean;
  notice?: string | null;
  evidence: string[];
}

export interface NakshatraTechnique {
  technique_no: number;
  theme: string;
  theme_local?: string | null;
  rule: string;
  /** Book and technique number, so it can be checked against the original. */
  source: string;
  /** Why this technique applies to this particular chart. */
  because: string[];
  because_local?: string[];
}

export interface NakshatraBookReference {
  lord: string;
  deity: string;
  symbol: string;
  padas: string;
  source: string;
}

export interface ClientNakshatraRules {
  nakshatra_index: number;
  nakshatra_name: string;
  nakshatra_name_local?: string | null;
  /** False for Mula to Revati: the volume covering them was never supplied. */
  has_client_source: boolean;
  matched: NakshatraTechnique[];
  not_matched: NakshatraTechnique[];
  total_available: number;
  is_afflicted: boolean;
  affliction_reasons: string[];
  affliction_reasons_local?: string[];
  book_reference?: NakshatraBookReference | null;
  classical_techniques?: NakshatraTechnique[];
  unavailable_note?: string | null;
}

// =============================================================================
// KP Astrology (Krishnamurti Paddhati) Types
// =============================================================================

export interface KPCalculatePayload {
  name: string;
  gender: "male" | "female" | "other";
  day: number;
  month: number;
  year: number;
  hour?: number;
  minute?: number;
  second?: number;
  period?: "AM" | "PM" | "24H";
  place: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone: number;
  /** IANA zone name; lets the backend resolve the exact offset at the birth instant. */
  timezone_name?: string | null;
  ayanamsa?: AyanamsaType;
  house_system?: HouseSystemType;
  language?: AstrologyLanguage;
  horary_number?: number;
  query_timezone?: number | null;
  target_date?: string | null;
}

export interface KPPanchang {
  julian_day: number;
  ayanamsa_name: string;
  ayanamsa_degrees: number;
  house_system: string;
  sunrise: string;
  sunset: string;
  tithi: string;
  yoga: string;
  karana: string;
  day_name: string;
  vedic_day_name: string;
  balance_dasha: string;
  ascendant_sign: string;
  ascendant_lord: string;
  ascendant_degree: number;
  ascendant_degree_formatted: string;
  moon_rashi: string;
  moon_rashi_lord: string;
  moon_nakshatra: string;
  moon_nakshatra_lord: string;
  moon_degree_formatted: string;
}

export interface KPRulingPlanets {
  lagna_rashi_lord: string;
  lagna_nakshatra_lord: string;
  lagna_sub_lord: string;
  moon_rashi_lord: string;
  moon_nakshatra_lord: string;
  moon_sub_lord: string;
  day_lord: string;
  date_formatted: string;
  time_formatted: string;
  is_lagna_star_retrograde?: boolean;
  is_moon_star_retrograde?: boolean;
  discarded_planets?: string[];
  fruitful_planets?: string[];
}

export interface KPCuspDetail {
  cusp: number;
  longitude: number;
  degree_formatted: string;
  sign: string;
  sign_index: number;
  sign_lord: string;
  star_lord: string;
  sub_lord: string;
  sub_sub_lord?: string;
}

export interface KPPlanetDetail {
  name: string;
  symbol: string;
  code: string;
  longitude: number;
  degree_in_sign: number;
  degree_formatted: string;
  sign: string;
  sign_index: number;
  nakshatra: string;
  pada: number;
  sign_lord: string;
  star_lord: string;
  sub_lord: string;
  sub_sub_lord?: string;
  rashi_house: number;
  bhav_house: number;
  is_retrograde: boolean;
  is_untenanted?: boolean;
}

export interface KPPlanetSignificator {
  planet: string;
  level_a: number[];
  level_b: number[];
  level_c: number[];
  level_d: number[];
  all_signified_houses: number[];
}

export interface KPHouseSignificator {
  house: number;
  level_a: string[];
  level_b: string[];
  level_c: string[];
  level_d: string[];
}

export interface KPEventAnalysisItem {
  category: string;
  title: string;
  primary_cusp: number;
  cuspal_sub_lord: string;
  csl_star_lord: string;
  csl_sub_lord: string;
  favorable_houses: number[];
  unfavorable_houses: number[];
  signified_houses: number[];
  promise_score: number;
  verdict: string;
  description: string;
  timing_hint: string;
}

export interface KPAspectItem {
  planet_1: string;
  planet_2: string;
  aspect_name: string;
  aspect_symbol: string;
  angle_degrees: number;
  orb_degrees: number;
  nature: string;
  significance: string;
}

export interface KPBadhakaMarakaInfo {
  ascendant_type: string;
  badhaka_house: number;
  badhaka_sign: string;
  badhaka_lord: string;
  maraka_houses: number[];
  maraka_lords: string[];
  badhaka_planets: string[];
  maraka_planets: string[];
  notes: string;
}

export interface KPHoraryInfo {
  horary_number: number;
  sub_start_degree: number;
  sub_end_degree: number;
  sub_span_formatted: string;
  sign: string;
  sign_lord: string;
  star_lord: string;
  sub_lord: string;
  sub_sub_lord: string;
}

export interface KPRemedyItem {
  planet: string;
  house_involved: number;
  problem: string;
  lal_kitab_upaya: string;
  vedic_mantra: string;
  charity_recommendation: string;
}

export interface KPDashaInsight {
  overview: string;
  career_and_wealth: string;
  favorable_actions: string[];
  cautions_and_pitfalls: string[];
  remedies: string[];
  lucky_day: string;
  lucky_color: string;
  deity: string;
  beej_mantra: string;
  gayatri_mantra: string;
}

export interface KPDashaPeriod {
  lord: string;
  level: number;
  start_date: string;
  end_date: string;
  duration: string;
  is_current: boolean;
  start_time?: string;
  end_time?: string;
  insight?: KPDashaInsight;
  sub_periods?: KPDashaPeriod[];
}

export interface CurrentRunningDashaInfo {
  mahadasha: string;
  antardasha: string;
  pratyantardasha: string;
  sookshma_dasha?: string;
  pran_dasha?: string;
  active_path?: string;
  md_start?: string;
  md_end?: string;
  ad_start?: string;
  ad_end?: string;
  pd_start?: string;
  pd_end?: string;
  sd_start?: string;
  sd_end?: string;
  pran_start?: string;
  pran_end?: string;
  remaining_days_ad?: number;
  remaining_days_md?: number;
  percentage_completed_ad?: number;
  percentage_completed_md?: number;
  sookshma_periods?: KPDashaPeriod[];
  pran_periods?: KPDashaPeriod[];
}

export interface DashaSandhiChidraInfo {
  is_in_chidra_dasha: boolean;
  is_in_dasha_sandhi: boolean;
  /** "fresh" just after a Mahadasha change, "approaching" just before one. */
  sandhi_phase?: "fresh" | "approaching" | "";
  chidra_message: string;
  sandhi_message: string;
  current_md_lord: string;
  next_md_lord: string;
  transition_date: string;
  days_to_transition: number;
  alert_severity: "none" | "warning" | "critical";
  precautions: string[];
  remedial_measures: string[];
}

export interface PersonalizedDashaPhalaItem {
  planet: string;
  lagna: string;
  functional_nature: string;
  houses_owned: number[];
  house_placed: number;
  sign_placed: string;
  dignity: string;
  is_retrograde: boolean;
  favorability_score: number;
  overall_impact: string;
  career_impact: string;
  wealth_impact: string;
  relationship_impact: string;
  health_impact: string;
  gemstone_warning: string;
  recommended_remedy: string;
}

export interface YoginiPeriodItem {
  name: string;
  ruler_planet: string;
  duration_years: number;
  start_date: string;
  end_date: string;
  is_current: boolean;
  nature: string;
  significance: string;
  sub_periods?: YoginiPeriodItem[];
}

export interface YoginiDashaSystem {
  birth_nakshatra: string;
  starting_yogini: string;
  balance_str: string;
  current_yogini: string;
  current_sub_yogini: string;
  current_cycle_number: number;
  periods: YoginiPeriodItem[];
  verdict: string;
}

export interface DashaTransitSynergy {
  md_lord: string;
  md_transit_sign: string;
  md_transit_house_from_moon: number;
  md_transit_nature: string;
  ad_lord: string;
  ad_transit_sign: string;
  ad_transit_house_from_moon: number;
  ad_transit_nature: string;
  sade_sati_active: boolean;
  sade_sati_phase: string;
  sade_sati_description: string;
  synergy_verdict: string;
  synergy_score: number;
}

export interface DashaTimelineSegment {
  lord: string;
  start_date: string;
  end_date: string;
  age_start: number;
  age_end: number;
  duration_years: number;
  nature: "favorable" | "neutral" | "challenging";
  favorability_score: number;
  theme: string;
  is_current: boolean;
}

export interface UnifiedEventDashaWindow {
  md_lord: string;
  ad_lord: string;
  pd_lord?: string;
  md_lord_local?: string;
  ad_lord_local?: string;
  pd_lord_local?: string;
  start_date: string;
  end_date: string;
  matched_houses?: number[];
  double_transit_overlap?: boolean;
  is_current?: boolean;
}

export interface UnifiedEventTimingItem {
  question_key: string;
  question_title: string;
  promise_status: "yes" | "conditional" | "no";
  answer_badge: string;
  recommendation_tag?: string;
  primary_cusp: number;
  cuspal_sub_lord: string;
  cuspal_sub_lord_local?: string;
  csl_star_lord?: string;
  csl_star_lord_local?: string;
  golden_rule_house?: number | null;
  favorable_houses?: number[];
  negating_houses?: number[];
  signified_houses?: number[];
  promise_score: number;
  sav_bindus?: number;
  sav_strength?: string;
  primary_date_range?: string;
  timing_windows?: UnifiedEventDashaWindow[];
  double_transit_active?: boolean;
  summary: string;
  timing_verdict: string;
}

export interface LalKitabDashaPlanetInfo {
  name: string;
  natal_house?: number;
  annual_house?: number;
  pakka_ghar?: number;
  dormant?: boolean;
  dormant_reasons?: string[];
  dignity_name?: string | null;
  nature?: string;
  title?: string;
  precautions?: string[];
  remedies?: string[];
  annual_remedies?: string[];
}

export interface DashaExtensionsData {
  evaluated_date?: string;
  kp_dba_activation?: {
    roles?: Array<{
      level: string;
      planet: string;
      planet_key: string;
      houses: number[];
      strong_houses: number[];
      star_lord?: string;
      sub_lord?: string;
      sub_lord_houses?: number[];
      sub_verdict?: string;
      in_rp?: boolean;
      is_untenanted: boolean;
      is_retrograde: boolean;
      star_lord_retrograde: boolean;
    }>;
    joint_houses?: number[];
    strong_houses?: number[];
    retrograde_note?: string;
    rp_verdict?: string;
    rp_matched?: string[];
    dob_fruitful?: string[];
    casting_fruitful?: string[];
    events?: Array<{
      domain: string;
      status: string;
      tone: "positive" | "neutral" | "caution";
      matched_houses: number[];
      caution_houses: number[];
    }>;
  };
  chara_dasha?: {
    direction?: string;
    current_sign?: string;
    current_lord?: string;
    current_antar_sign?: string;
    karakas?: Array<{
      abbr: string;
      karaka_name: string;
      planet: string;
      sign: string;
      degree: string;
      role: string;
      in_active_md_or_ad: boolean;
    }>;
    active_antardashas?: Array<{
      sign: string;
      lord: string;
      start_date: string;
      end_date: string;
      is_current: boolean;
    }>;
    periods?: Array<{
      sign: string;
      lord: string;
      years: number;
      start_date: string;
      end_date: string;
      is_current: boolean;
    }>;
  };
  kalachakra_dasha?: {
    direction?: string;
    deha?: string;
    jeeva?: string;
    gati?: string;
    nakshatra?: string;
    pada?: number;
    paramayus?: number;
    balance_text?: string;
    current_md?: string;
    current_ad?: string;
    active_antardashas?: Array<Record<string, any>>;
    periods?: Array<Record<string, any>>;
  };
  ashtottari_dasha?: {
    balance_planet?: string;
    balance_text?: string;
    applicability?: string;
    current_md?: string;
    current_ad?: string;
    active_antardashas?: Array<Record<string, any>>;
    periods?: Array<Record<string, any>>;
  };
  mudda_dasha?: {
    varsha_year?: number;
    current_lord?: string;
    periods?: Array<{
      lord: string;
      units: number;
      start_date: string;
      end_date: string;
      is_current: boolean;
    }>;
  };
  lal_kitab_cycle_35?: {
    active_planet?: string;
    round?: number;
    from_age?: number;
    to_age?: number;
    sequence?: Array<{ planet: string; years: number }>;
    varshphal_year_no?: number;
    chart_kinds?: Array<{ name: string; source?: string; detail?: string }>;
    md_planet_lk?: LalKitabDashaPlanetInfo;
    ad_planet_lk?: LalKitabDashaPlanetInfo;
    top_remedies?: Array<Record<string, any>>;
  };
  numerology_dasha?: {
    mulank?: number;
    bhagyank?: number;
    md?: number;
    ad?: number;
    pd?: number;
    sd?: number;
    md_planet?: string;
    ad_planet?: string;
    synergy_label?: string;
    relationship_band?: string;
    timeline?: Array<Record<string, any>>;
  };
  bnn_and_medical?: {
    guru_round?: number;
    retrograde_karma_alerts?: string[];
    dasha_transit_overlays?: Array<{
      transit_planet: string;
      natal_planet: string;
      relation_label: string;
      strength: string;
      strength_label: string;
      source: string;
      effect: string;
      touches_md?: boolean;
      touches_ad?: boolean;
    }>;
    bnn_event_triggers?: Array<Record<string, any>>;
    medical_organ_watch?: Array<{
      planet: string;
      sign: string;
      house: number;
      status: string;
      elevated: boolean;
      organ_focus: string;
      sign_anatomy: string;
      reasons: string[];
    }>;
    medical_yogas?: Array<Record<string, any>>;
    astro_vastu?: Array<Record<string, any>>;
    siddh_sutras?: Array<{ title: string; description: string; rule_ref?: string }>;
  };
  dynamic_remedies?: {
    md_planet?: string;
    md_beej_mantra?: string;
    md_day?: string;
    md_charity?: string;
    md_organ_focus?: string;
    ad_planet?: string;
    ad_beej_mantra?: string;
    ad_day?: string;
    ad_charity?: string;
    ad_organ_focus?: string;
    lal_kitab_debts?: Array<{ name: string; remedy: string; source?: string }>;
    asc_sign_name?: string;
  };
}

export interface KPExtensionsData {
  planet_scripts?: Array<{
    planet: string;
    planet_key: string;
    bhav_house: number;
    rashi_house: number;
    star_lord: string;
    star_houses: number[];
    sub_lord: string;
    sub_houses: number[];
    sub_quality: string;
    tone: "positive" | "neutral" | "caution";
    all_houses: number[];
    is_untenanted: boolean;
    is_retrograde: boolean;
    star_lord_retrograde: boolean;
    node_agents: string[];
  }>;
  comprehensive_queries?: Array<{
    key: string;
    category?: string;
    category_label?: string;
    title: string;
    primary_cusp: number;
    csl: string;
    csl_star: string;
    csl_sub: string;
    karaka: string;
    karaka_linked: boolean;
    untenanted_csl: boolean;
    csl_retrograde: boolean;
    star_retrograde: boolean;
    fav_hits: number[];
    neg_hits: number[];
    status: string;
    tone: "positive" | "neutral" | "caution";
    book_note?: string;
  }>;
  rp_transit_pinpointer?: {
    hierarchy?: Array<{
      rank: number;
      role: string;
      planet: string;
      planet_key: string;
      is_fruitful: boolean;
    }>;
    jupiter_year_windows?: Array<{
      start_date: string;
      end_date: string;
      sign: string;
      sign_lord: string;
      star_lord: string;
    }>;
    sun_month_windows?: Array<{
      start_date: string;
      end_date: string;
      sign: string;
      sign_lord: string;
      star_lord: string;
    }>;
    moon_day_windows?: Array<{
      start_date: string;
      end_date: string;
      sign: string;
      sign_lord: string;
      star_lord: string;
    }>;
    lagna_hour_windows?: Array<{
      start_date: string;
      end_date: string;
      sign: string;
      sign_lord: string;
      star_lord: string;
    }>;
    lagna_hour_rule?: string;
  };
  dasha_pravesh?: Array<{
    md_lord: string;
    ad_lord: string;
    start_date: string;
    end_date: string;
    is_current: boolean;
    pravesh_sign: string;
    pravesh_sign_lord: string;
    pravesh_star_lord: string;
    natal_houses_activated: number[];
    tone: "positive" | "neutral" | "caution";
    verdict: string;
  }>;
  house_rotations?: Array<{
    pivot_house: number;
    title: string;
    rows: Array<{ relative_house: number; natal_house: number; csl: string }>;
  }>;
  special_remedies_and_gayatri?: {
    protocols?: Array<{ id: string; title: string; description: string }>;
    planetary_43day_remedies?: Array<{
      planet: string;
      planet_key: string;
      diseases: string;
      remedy: string;
    }>;
    gayatri_9?: Array<{ planet: string; mantra: string }>;
  };
  clinical_profile?: {
    longevity?: {
      csl: string;
      star: string;
      label: string;
      tone: "positive" | "neutral" | "caution";
      favorable_hits: number[];
      sensitive_hits: number[];
    };
    recommended_pathy?: {
      cusp_csl: string;
      guiding_planet: string;
      pathy: string;
    };
    disease_profile?: {
      sixth_csl: string;
      sixth_star: string;
      signified: number[];
      vulnerabilities: string[];
      horary_doctor_note?: string;
    };
    karma_utilization?: Array<{ house: number; title: string; guidance: string }>;
  };
  deep_life_insights?: {
    career_selector?: {
      tenth_csl: string;
      star_lord: string;
      golden_house?: number | null;
      golden_domain?: string;
      md_ad_relation?: string;
    };
    property_loan?: {
      fourth_csl: string;
      property_profile: string;
      ambience_note: string;
      sixth_csl: string;
      loan_mediums: string[];
    };
    relationship_profile?: {
      seventh_csl: string;
      working_partner: boolean;
      age_difference_note: string;
      meeting_mediums: string[];
    };
  };
}

export interface KPCalculateResult {
  name: string;
  gender: string;
  birth_date_formatted: string;
  birth_time_formatted: string;
  birth_place: string;
  latitude: number;
  longitude: number;
  timezone: number;

  panchang: KPPanchang;
  ruling_planets_dob: KPRulingPlanets;
  ruling_planets_casting: KPRulingPlanets;
  cusps: KPCuspDetail[];
  planets: KPPlanetDetail[];
  dashas: KPDashaPeriod[];

  untenanted_planets?: string[];
  planet_significators?: KPPlanetSignificator[];
  house_significators?: KPHouseSignificator[];
  life_events?: KPEventAnalysisItem[];
  unified_event_timing?: UnifiedEventTimingItem[];
  aspects?: KPAspectItem[];
  badhaka_maraka?: KPBadhakaMarakaInfo;
  horary_details?: KPHoraryInfo;
  remedies?: KPRemedyItem[];
  kp_extensions?: KPExtensionsData;

  // Advanced Dasha Capabilities
  current_running_dasha?: CurrentRunningDashaInfo;
  dasha_sandhi_chidra?: DashaSandhiChidraInfo;
  personalized_dasha_phala?: PersonalizedDashaPhalaItem[];
  yogini_dasha?: YoginiDashaSystem;
  dasha_transit_synergy?: DashaTransitSynergy;
  dasha_life_timeline?: DashaTimelineSegment[];
  dasha_extensions?: DashaExtensionsData;

  selected_language: AstrologyLanguage;
  translations: Record<string, any>;
}

// =============================================================================
// Kundli & Planetary Position Types
// =============================================================================

/** Where a background Kundli PDF report stands (POST/GET /astrology/kundli/pdf/jobs). */
export interface KundliPdfJobStatus {
  job_id: string;
  status: "queued" | "running" | "done" | "failed";
  /** Reports ahead of this one; 0 while it is being built. */
  queue_position: number;
  language: string;
  filename: string;
  /** Taken only when the report is ready. */
  coins_required: number;
  coins_charged: number;
  balance_after: number | null;
  error: string | null;
  error_code: string | null;
  size_bytes: number;
  /** True when an identical earlier request is being returned (no new charge). */
  reused: boolean;
  poll_after_ms: number;
  download_path: string | null;
  created_at: string;
  finished_at: string | null;
  expires_at: string;
}

export interface KundliCalculatePayload {
  name: string;
  gender: "male" | "female" | "other";
  day: number;
  month: number;
  year: number;
  hour?: number;
  minute?: number;
  second?: number;
  period?: "AM" | "PM" | "24H";
  place: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone: number;
  timezone_name?: string | null;
  ayanamsa?: AyanamsaType;
  house_system?: HouseSystemType;
  chart_style?: ChartStyleType;
  language?: AstrologyLanguage;
  preview_mode?: boolean;
}

export interface KundliPersonalDetails {
  name: string;
  gender: string;
  date_of_birth: string;
  time_of_birth: string;
  day: string;
  vedic_day: string;
}

export interface KundliAstronomicalInfo {
  julian_day: number;
  ayan_type: string;
  house_system: string;
  place: string;
  longitude_formatted: string;
  latitude_formatted: string;
}

export interface KundliAstroPositions {
  asc_lord: string;
  asc: string;
  yoga: string;
  tithi: string;
  sunset: string;
  sunrise: string;
}

export interface KundliPlanetaryInfo {
  bal_dasa: string;
  karan: string;
  nakshatra_lord: string;
  nakshatra: string;
  rasi_lord: string;
  rasi: string;
  varna?: string;
  vashya?: string;
  yoni?: string;
  gana?: string;
  nadi?: string;
  paya?: string;
  tatwa?: string;
  name_alphabet?: string;
}

export interface KundliChartPlanet {
  name: string;
  symbol: string;
  code: string;
  degree: number;
  sign_num: number;
  house_num: number;
  d9_sign_num: number;
  d9_house_num: number;
  is_retrograde: boolean;
}

export interface KundliTableRow {
  name: string;
  longitude_formatted: string;
  sign: string;
  nakshatra: string;
  nakshatra_lord: string;
  pada: number;
  sub_lord: string;
  full_degree_formatted: string;
}

export interface KundliDashaAntar {
  lord: string;
  duration: string;
  end_date: string;
}

export interface KundliDashaCard {
  title: string;
  lord: string;
  years: number;
  antardashas: KundliDashaAntar[];
}

export interface KundliYogaItem {
  name: string;
  is_present: boolean;
  description: string;
  description_en?: string;
  description_bn?: string;
  description_hi?: string;
  auspicious: boolean;
}

export interface KundliActiveYogaDetail {
  name: string;
  name_bn?: string;
  name_hi?: string;
  description: string;
  description_en?: string;
  description_bn?: string;
  description_hi?: string;
  effects: string;
  effects_en?: string;
  effects_bn?: string;
  effects_hi?: string;
}

export interface PlanetaryDignityItem {
  planet: string;
  planet_bn: string;
  planet_hi: string;
  sign: string;
  sign_bn: string;
  sign_hi?: string;
  house: number;
  degree: number;
  degree_formatted: string;
  dignity: string;
  dignity_bn: string;
  dignity_hi: string;
  is_combust: boolean;
  is_retrograde: boolean;
  avastha: string;
  avastha_bn: string;
  avastha_hi: string;
  neechabhanga: boolean;
  neechabhanga_reason?: string | null;
}

export interface HousePredictionItem {
  house_number: number;
  house_name: string;
  house_name_bn: string;
  house_name_hi: string;
  sign: string;
  sign_bn: string;
  sign_hi?: string;
  sign_lord: string;
  sign_lord_bn: string;
  sign_lord_hi?: string;
  lord_placement_house: number;
  occupants: string[];
  occupants_bn: string[];
  occupants_hi?: string[];
  overview: string;
  overview_en?: string;
  overview_bn: string;
  overview_hi: string;
  career_wealth_effect: string;
  career_wealth_effect_en?: string;
  career_wealth_effect_bn: string;
  career_wealth_effect_hi: string;
  relationship_family_effect: string;
  relationship_family_effect_en?: string;
  relationship_family_effect_bn: string;
  relationship_family_effect_hi: string;
}

export interface ExtendedYogaItem {
  name: string;
  name_bn: string;
  name_hi: string;
  category: string;
  category_bn: string;
  category_hi?: string;
  is_present: boolean;
  description: string;
  description_bn: string;
  description_hi: string;
  effects: string;
  effects_bn: string;
  effects_hi: string;
}

/** One part of a longer reading, such as where the Badhak planet sits. */
export interface DoshaDetail {
  key: string;
  title: string;
  title_en?: string;
  title_bn?: string;
  title_hi?: string;
  text: string;
  text_en?: string;
  text_bn?: string;
  text_hi?: string;
}

export interface DoshaAnalysisItem {
  /** "badhak" for the Badhak planet, which every chart has; empty for the rest. */
  key?: string | null;
  planet?: string | null;
  status_label?: string | null;
  status_label_en?: string | null;
  status_label_bn?: string | null;
  status_label_hi?: string | null;
  details?: DoshaDetail[];
  dosha_name: string;
  dosha_name_bn: string;
  dosha_name_hi: string;
  is_present: boolean;
  severity: string;
  severity_bn: string;
  severity_hi?: string;
  specific_type?: string | null;
  specific_type_en?: string | null;
  specific_type_bn?: string | null;
  specific_type_hi?: string | null;
  cancellation_reason?: string | null;
  cancellation_reason_en?: string | null;
  cancellation_reason_bn?: string | null;
  cancellation_reason_hi?: string | null;
  remedy: string;
  remedy_en?: string;
  remedy_bn: string;
  remedy_hi: string;
}

export interface GemstoneItem {
  /** True when it is the Badhak planet's stone, which must not be worn. */
  avoid?: boolean;
  category: string;
  category_en?: string;
  category_bn: string;
  category_hi?: string;
  stone_name: string;
  stone_name_bn: string;
  stone_name_hi: string;
  sanskrit_name: string;
  ruling_planet: string;
  ruling_planet_bn: string;
  ruling_planet_hi?: string;
  metal: string;
  metal_bn: string;
  metal_hi?: string;
  finger: string;
  finger_bn: string;
  finger_hi?: string;
  wearing_day: string;
  wearing_day_bn: string;
  wearing_day_hi?: string;
  beej_mantra: string;
  beej_mantra_en?: string;
  beej_mantra_bn?: string;
  beej_mantra_hi?: string;
  benefit: string;
  benefit_en?: string;
  benefit_bn: string;
  benefit_hi?: string;
}

export interface PersonalRemedies {
  life_stone: GemstoneItem;
  lucky_stone: GemstoneItem;
  career_stone: GemstoneItem;
  rudraksha_recommendation: string;
  rudraksha_recommendation_en?: string;
  rudraksha_recommendation_bn: string;
  rudraksha_recommendation_hi: string;
  ishta_devata: string;
  ishta_devata_en?: string;
  ishta_devata_bn: string;
  ishta_devata_hi: string;
  lucky_colors: string[];
  lucky_colors_en?: string[];
  lucky_colors_bn: string[];
  lucky_colors_hi?: string[];
  lucky_numbers: number[];
  favorable_direction: string;
  favorable_direction_en?: string;
  favorable_direction_bn: string;
  favorable_direction_hi?: string;
}

export interface CurrentDashaInfo {
  mahadasha_lord: string;
  mahadasha_lord_bn: string;
  mahadasha_lord_hi?: string;
  antardasha_lord: string;
  antardasha_lord_bn: string;
  antardasha_lord_hi?: string;
  start_date: string;
  end_date: string;
  verdict: string;
  verdict_en?: string;
  verdict_bn: string;
  verdict_hi: string;
  guidance: string;
  guidance_en?: string;
  guidance_bn: string;
  guidance_hi: string;
}

export interface SiddhSutraItem {
  code: string;
  title: string;
  description: string;
  rule_ref?: string;
  category?: string;
}

export interface SiddhRemedyItem {
  code: string;
  planet: string;
  title: string;
  description: string;
  rule_ref?: string;
}

export interface BirthTimeSunCheck {
  time_window: string;
  expected_houses: number[];
  actual_sun_house: number;
  aligned: boolean;
  note: string;
  rule_ref?: string;
}

export interface SiddhSutrasReport {
  sutras: SiddhSutraItem[];
  medical_yogas: SiddhSutraItem[];
  remedies: SiddhRemedyItem[];
  astro_vastu: SiddhSutraItem[];
  birth_time_sun_check?: BirthTimeSunCheck | null;
}

export interface AshtakavargaPlanetPoints {
  planet: string;
  planet_bn?: string;
  bindus: number[];
  total: number;
}

export interface AshtakavargaHouseSummary {
  house_num: number;
  sign_name: string;
  sign_bn?: string;
  sarvashtakavarga_points: number;
  strength: string;
  strength_bn?: string;
  interpretation: string;
  interpretation_bn?: string;
}

export interface AshtakavargaResult {
  sav: number[];
  total_sav_bindus: number;
  bav_by_planet: AshtakavargaPlanetPoints[];
  houses_summary: AshtakavargaHouseSummary[];
}

export interface KaalPurushaInsight {
  house_num: number;
  rashi_name: string;
  rashi_bn?: string;
  body_part: string;
  body_part_bn?: string;
  karmic_signification: string;
  karmic_signification_bn?: string;
  planetary_influence: string;
  planetary_influence_bn?: string;
  health_guidance: string;
  health_guidance_bn?: string;
}

export interface NakshatraPredictiveInsight {
  planet: string;
  planet_bn?: string;
  nakshatra: string;
  nakshatra_bn?: string;
  pada: number;
  rule_title: string;
  rule_title_bn?: string;
  prediction: string;
  prediction_bn?: string;
  remedy: string;
  remedy_bn?: string;
}

export interface KundliTopicReportItem {
  topic_key: string;
  title: string;
  subtitle?: string;
  strength_score: number;
  strength_label?: string;
  summary: string;
  highlights: string[];
  watchouts: string[];
  timing_window?: string;
  remedy_note?: string;
  sources: string[];
  is_locked?: boolean;
  unlock_coins?: number;
}

export interface KundliNumerologySync {
  mulank: number;
  mulank_planet?: string;
  bhagyank: number;
  bhagyank_planet?: string;
  name_single?: number | null;
  compound_number?: number | null;
  compound_name?: string;
  compound_quality?: string;
  sound_score?: number | null;
  aligned_planets: string[];
  aligned_gemstones: string[];
  aligned_colors: string[];
  aligned_days: string[];
  favorable_directions: string[];
  calling_name_note?: string;
  first_letter_note?: string;
  sync_verdict?: string;
}

export interface AvakhadaChakraInfo {
  nakshatra_idx?: number;
  pada?: number;
  moon_house_from_lagna?: number;
  varna?: string;
  vashya?: string;
  yoni?: string;
  gana?: string;
  nadi?: string;
  paya?: string;
  tatwa?: string;
  name_alphabet?: string;
}

export interface JaiminiCharaKarakaInfo {
  planet: string;
  planet_local?: string;
  sign?: string;
  sign_local?: string;
  degree_in_sign?: number;
  degree_str?: string;
  karaka_name?: string;
  role?: string;
}

export interface JaiminiSummaryInfo {
  chara_karakas?: Record<string, JaiminiCharaKarakaInfo>;
  special_lagnas?: Record<string, unknown>;
  chara_dasha?: Record<string, unknown>;
  yogini_dasha?: unknown[];
}

export interface GrahaDrishtiHouseRow {
  house: number;
  benefic?: string[];
  malefic?: string[];
  verdict?: string;
  benefic_local?: string[];
  malefic_local?: string[];
  verdict_local?: string;
}

export interface GrahaDrishtiSummary {
  planets?: Array<Record<string, unknown>>;
  houses?: GrahaDrishtiHouseRow[];
}

export interface ClientRashiProfile {
  name_en?: string;
  name_bn?: string;
  name_hi?: string;
  lord?: string;
  lord_local?: string;
  trait_keywords?: string[];
  classifications?: Array<{ key?: string; label?: string; value?: string }>;
}

export interface ClientNakshatraTechniqueItem {
  technique_no?: number | string;
  theme?: string;
  theme_local?: string;
  rule?: string;
  because?: string[];
}

export interface ClientNakshatraOtherStarMatch extends ClientNakshatraTechniqueItem {
  nakshatra_index?: number;
  nakshatra_name?: string;
  nakshatra_name_local?: string;
  occupants_label?: string;
}

export interface ClientNakshatraTechniquesSummary {
  nakshatra_name?: string;
  nakshatra_name_local?: string;
  matched?: ClientNakshatraTechniqueItem[];
  other_star_matches?: ClientNakshatraOtherStarMatch[];
  classical_techniques?: ClientNakshatraTechniqueItem[];
}

export interface TajikaOfficeBearer {
  role?: string;
  role_local?: string;
  planet?: string;
  planet_local?: string;
  house?: number;
  aspect?: string;
  aspect_local?: string;
  bala?: number;
}

export interface TajikaAnnualPlanet {
  planet?: string;
  planet_local?: string;
  longitude?: number;
  position?: string;
  position_local?: string;
  house?: number;
}

export interface TajikaAnnualInfo {
  target_year?: number;
  age_years?: number;
  varsha_pravesh?: string;
  varsha_lagna?: string;
  varsha_lagna_local?: string;
  varsha_lagna_sign?: string;
  varsha_lagna_sign_local?: string;
  is_day?: boolean;
  is_day_label?: string;
  muntha_sign?: string;
  muntha_sign_local?: string;
  muntha_house?: number;
  muntha_lord?: string;
  muntha_lord_local?: string;
  muntha_favourable?: boolean;
  muntha_verdict_local?: string;
  year_lord?: string;
  year_lord_local?: string;
  year_lord_reason?: string;
  year_lord_reason_local?: string;
  punya_saham?: string;
  punya_saham_local?: string;
  office_bearers?: TajikaOfficeBearer[];
  planets?: TajikaAnnualPlanet[];
  panchavargiya_table?: Array<Record<string, unknown>>;
  harsha_bala?: Array<Record<string, unknown>>;
  sahams?: Array<Record<string, unknown>>;
  tripataki_chakra?: Record<string, unknown>;
}

export interface BnnNatalInsight {
  badge: string;
  headline: string;
  detail: string;
  tone?: string;
}

export interface BnnNatalDomain {
  key: string;
  title: string;
  subtitle: string;
  insights: BnnNatalInsight[];
}

export interface BnnNatalAnalysis {
  system: string;
  gender_context: string;
  marriage_karaka: string;
  marriage_karaka_local: string;
  retrograde_planets: string[];
  total_insights: number;
  domains: BnnNatalDomain[];
  degree_sequence?: Array<Record<string, unknown>>;
  parivartana_yogas?: Array<Record<string, unknown>>;
  age_cycle_progressions?: {
    evaluated_age_years?: number;
    jupiter_12y_cycles?: Array<Record<string, unknown>>;
    saturn_30y_cycles?: Array<Record<string, unknown>>;
  };
}

export interface KundliCalculateResult {
  personal_details: KundliPersonalDetails;
  astronomical_info: KundliAstronomicalInfo;
  astro_positions: KundliAstroPositions;
  planetary_info: KundliPlanetaryInfo;

  d1_planets: KundliChartPlanet[];
  d9_planets: KundliChartPlanet[];
  d1_asc_sign: number;
  d9_asc_sign: number;

  d10_planets?: KundliChartPlanet[];
  d10_asc_sign?: number;
  d7_planets?: KundliChartPlanet[];
  d7_asc_sign?: number;
  chalit_planets?: KundliChartPlanet[];
  chalit_asc_sign?: number;
  moon_chart_planets?: KundliChartPlanet[];
  moon_chart_asc_sign?: number;

  planets_table: KundliTableRow[];
  houses_table: KundliTableRow[];
  dashas_grid: KundliDashaCard[];

  yogas_status: KundliYogaItem[];
  active_yogas_details: KundliActiveYogaDetail[];

  planetary_dignities?: PlanetaryDignityItem[];
  house_predictions?: HousePredictionItem[];
  extended_yogas?: ExtendedYogaItem[];
  doshas_analysis?: DoshaAnalysisItem[];
  remedies?: PersonalRemedies;
  current_dasha?: CurrentDashaInfo;
  ashtakavarga?: AshtakavargaResult | null;
  kaal_purusha_insights?: KaalPurushaInsight[];
  nakshatra_predictive_insights?: NakshatraPredictiveInsight[];
  siddh_sutras?: SiddhSutrasReport | null;

  avakhada_chakra?: AvakhadaChakraInfo | null;
  jaimini_summary?: JaiminiSummaryInfo | null;
  graha_drishti?: GrahaDrishtiSummary | null;
  rashi_profile_lagna?: ClientRashiProfile | null;
  rashi_profile_moon?: ClientRashiProfile | null;
  client_nakshatra_techniques?: ClientNakshatraTechniquesSummary | null;
  topic_reports?: KundliTopicReportItem[];
  numerology_name_sync?: KundliNumerologySync | null;
  tajika_annual?: TajikaAnnualInfo | null;
  unified_event_timing?: UnifiedEventTimingItem[];
  bnn_natal_analysis?: BnnNatalAnalysis | null;

  shodashvarga?: {
    charts?: Record<string, { varga?: string; code?: string; name?: string; name_local?: string; asc_sign: number; asc_sign_name?: string; house_map: Record<string, string[]> }>;
    table?: Array<Record<string, unknown>>;
    vimsopaka?: Array<Record<string, unknown>>;
  } | null;
  vimsopaka_bala?: Array<Record<string, unknown>>;
  shadbala?: Record<string, Record<string, unknown>> | null;
  panchadha_maitri?: { planets?: string[]; matrix?: Record<string, unknown>; rows?: Array<{ planet: string; planet_local?: string; relations: Record<string, string> }> } | null;
  upagrahas?: { asc_sign?: number; is_day_birth?: boolean; rows?: Array<Record<string, unknown>>; house_map?: Record<string, string[]> } | null;
  ghat_chakra?: Record<string, string> | null;
  arudha_charts?: {
    asc_sign?: number;
    atmakaraka?: string;
    atmakaraka_local?: string;
    karakamsha_sign?: number;
    karakamsha_sign_local?: string;
    arudhas?: Array<{ house: number; code: string; sign_num: number; sign: string; sign_local?: string; placed_in_house: number }>;
    pada_chart?: { asc_sign: number; house_map: Record<string, string[]> };
    karkamsa_chart?: { asc_sign: number; house_map: Record<string, string[]> };
    swamsa_chart?: { asc_sign: number; house_map: Record<string, string[]> };
    vishesh_lagnas?: Array<{ code: string; name_local?: string; sign_num: number; sign: string; sign_local?: string; degree?: string }>;
  } | null;
  prastarashtakavarga?: {
    prastara?: Record<
      string,
      {
        planet?: string;
        planet_local?: string;
        rows?: Array<{ contributor?: string; contributor_local?: string; bits?: number[]; total?: number }>;
      }
    >;
    pinda?: Array<Record<string, unknown>>;
    sav?: number[];
    sav_trikona?: number[];
    sav_ekadhipatya?: number[];
    total_shodhya_pinda?: number;
  } | null;
  tarabala_chakra?: {
    taras?: Array<{ index: number; name: string; is_auspicious: boolean; meaning: string; nakshatras: string[] }>;
    milan_table?: Array<{ nakshatra: string; nakshatra_local?: string; gunas: number; doshas: string; verdict: string }>;
  } | null;
  sudarshan_chakra?: {
    lagna_ring?: Array<{ house: number; sign_num: number; sign_local?: string; planets_local?: string[] }>;
    chandra_ring?: Array<{ house: number; sign_num: number; sign_local?: string; planets_local?: string[] }>;
    surya_ring?: Array<{ house: number; sign_num: number; sign_local?: string; planets_local?: string[] }>;
  } | null;
  kalachakra_dasha?: {
    nakshatra_local?: string;
    pada?: number;
    varga?: string;
    paramayus?: number;
    deha_local?: string;
    jeeva_local?: string;
    balance_text?: string;
    mahadashas?: Array<Record<string, unknown>>;
  } | null;
  ashtottari_dasha?: {
    balance_planet?: string;
    balance_planet_local?: string;
    balance_text?: string;
    mahadashas?: Array<Record<string, unknown>>;
  } | null;

  selected_language: AstrologyLanguage;
  translations?: Record<string, unknown>;
  is_preview?: boolean;
  is_locked?: boolean;
  unlock_coins?: number;
  pdf_coins?: number;
  locked_sections?: string[];
  guest_previews_remaining?: number | null;
  coins_spent?: number;
  wallet_balance?: number | null;
}

// ---------------------------------------------------------------- Kundli Matching
export interface KundliMatchingPersonInput {
  name: string;
  day: number;
  month: number;
  year: number;
  hour?: number;
  minute?: number;
  second?: number;
  period?: "AM" | "PM" | "24H";
  place: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone: number;
  /** IANA zone name; lets the backend resolve the exact offset at the birth instant. */
  timezone_name?: string | null;
  ayanamsa?: AyanamsaType;
  house_system?: HouseSystemType;
}

export interface KundliMatchingPayload {
  groom: KundliMatchingPersonInput;
  bride: KundliMatchingPersonInput;
  language?: AstrologyLanguage;
  preview_mode?: boolean;
}

export interface KundliMatchingPersonProfile {
  name: string;
  birth_date_time: string;
  birth_place: string;
  janam_rasi: string;
  rasi_lord: string;
  janam_nakshatra: string;
  nakshatra_lord: string;
  pada: number;
  is_manglik: boolean;
  manglik_status_text: string;
  d1_planets: KundliChartPlanet[];
  d1_asc_sign: number;
  planets_table: KundliTableRow[];
}

export interface KundliMatchingKoota {
  attribute: string;
  male: string;
  female: string;
  out_of: number;
  received: number;
  area_of_life: string;
  description: string;
}

export interface KundliMatchingDoshas {
  ashtakoot_score: number;
  ashtakoot_total: number;
  rajjoo_dosha: boolean;
  rajjoo_text: string;
  vedha_dosha: boolean;
  vedha_text: string;
  manglik_match: boolean;
  manglik_match_text: string;
  boy_manglik_text: string;
  girl_manglik_text: string;
  verdict_summary: string;
}

export interface MarriageLifeForecast {
  ideal_marriage_age_groom: string;
  ideal_marriage_age_bride: string;
  auspicious_marriage_years: number[];
  auspicious_marriage_years_text: string;
  marital_harmony_score: number;
  marital_harmony_verdict: string;
  marital_harmony_description: string;
  children_progeny_score: number;
  children_progeny_verdict: string;
  children_progeny_description: string;
  conflict_friction_score: number;
  conflict_friction_verdict: string;
  conflict_friction_description: string;
  financial_prosperity_score: number;
  financial_prosperity_verdict: string;
  financial_prosperity_description: string;
  future_longevity_score: number;
  future_longevity_verdict: string;
  future_longevity_description: string;
  remedies_guidance: string[];
}

export interface AvakahadaAttributeItem {
  attribute: string;
  male: string;
  female: string;
  description?: string;
}

export interface DashakootItem {
  attribute: string;
  male: string;
  female: string;
  out_of: number;
  received: number;
  description?: string;
  status?: string;
}

export interface DashakootResult {
  items: DashakootItem[];
  total_received: number;
  total_out_of: number;
  porutham_count: number;
  is_favorable: boolean;
  verdict: string;
}

export interface DoshaCancellationInfo {
  dosha_name: string;
  is_present: boolean;
  is_cancelled: boolean;
  cancellation_reason: string;
  shastra_citation: string;
  severity: string;
  remedy: string;
}

export interface RajjuDoshaDetail {
  is_present: boolean;
  rajju_type: string;
  body_part: string;
  classical_impact: string;
  male_rajju: string;
  female_rajju: string;
  remedy: string;
}

export interface PapasamyaPlanetDetail {
  planet: string;
  house_from_lagna?: number | null;
  house_from_moon?: number | null;
  house_from_venus?: number | null;
  points: number;
}

export interface PapasamyaPersonScore {
  total_points: number;
  lagna_points: number;
  moon_points: number;
  venus_points: number;
  details: PapasamyaPlanetDetail[];
}

export interface PapasamyaResult {
  groom_score: PapasamyaPersonScore;
  bride_score: PapasamyaPersonScore;
  difference: number;
  is_balanced: boolean;
  verdict: string;
  description: string;
}

export interface PersonalityTraitReport {
  groom_positive_traits: string[];
  groom_negative_traits: string[];
  groom_summary: string;
  bride_positive_traits: string[];
  bride_negative_traits: string[];
  bride_summary: string;
  compatibility_summary: string;
}

export interface DashaPeriodItem {
  level: string;
  planet: string;
  start_date: string;
  end_date: string;
}

export interface PersonDashaOverview {
  current_mahadasha: string;
  current_antardasha: string;
  current_pratyantardasha: string;
  dasha_sequence: DashaPeriodItem[];
  current_antardasha_periods?: DashaPeriodItem[];
  current_pratyantardasha_periods?: DashaPeriodItem[];
  current_sookshma_periods?: DashaPeriodItem[];
}

export interface DashaComparisonResult {
  groom_dasha: PersonDashaOverview;
  bride_dasha: PersonDashaOverview;
  dasha_sandhi_present: boolean;
  dasha_sandhi_details?: string;
  groom_sookshma?: string;
  bride_sookshma?: string;
  dasha_compatibility_verdict: string;
  dasha_compatibility_description: string;
}

export interface ChartPlanetSet {
  d1_planets: KundliChartPlanet[];
  d9_planets: KundliChartPlanet[];
  chalit_planets: KundliChartPlanet[];
  moon_chart_planets: KundliChartPlanet[];
  d1_asc_sign: number;
  d9_asc_sign: number;
  chalit_asc_sign: number;
  moon_chart_asc_sign: number;
}

export interface KundliMatchingResult {
  groom: KundliMatchingPersonProfile;
  bride: KundliMatchingPersonProfile;
  doshas: KundliMatchingDoshas;
  kootas: KundliMatchingKoota[];
  total_received: number;
  total_out_of: number;
  is_compatible: boolean;
  compatibility_grade?: string;
  verdict: string;
  selected_language: AstrologyLanguage;
  translations?: Record<string, any>;
  forecast?: MarriageLifeForecast | null;
  dashakoot?: DashakootResult | null;
  avakahada_comparison?: AvakahadaAttributeItem[];
  cancellations?: DoshaCancellationInfo[];
  rajju_detail?: RajjuDoshaDetail | null;
  papasamya?: PapasamyaResult | null;
  personality?: PersonalityTraitReport | null;
  dasha_comparison?: DashaComparisonResult | null;
  groom_charts?: ChartPlanetSet | null;
  bride_charts?: ChartPlanetSet | null;
  manglik_detail?: Record<string, any>;
  classical_recommendation?: string;
  advanced_synastry?: {
    bnn?: {
      synastry_score: number;
      links: { label: string; tone: string; detail: string }[];
      relationship_nature_tags?: string[];
      bnn_jupiter_rounds?: { groom_round?: string; bride_round?: string };
      joint_timing_windows?: { date_range: string; strength: string; detail: string }[];
      groom_marriage_insights: { headline?: string; detail?: string; rule_ref?: string }[];
      bride_marriage_insights: { headline?: string; detail?: string; rule_ref?: string }[];
      groom_love_insights?: { headline?: string; detail?: string; rule_ref?: string }[];
      bride_love_insights?: { headline?: string; detail?: string; rule_ref?: string }[];
      groom_disputes_insights?: { headline?: string; detail?: string; rule_ref?: string }[];
      bride_disputes_insights?: { headline?: string; detail?: string; rule_ref?: string }[];
      progeny_verified: boolean;
      progeny_summary: string;
      bride_progeny_insights: { headline?: string; detail?: string; rule_ref?: string }[];
      groom_progeny_insights: { headline?: string; detail?: string; rule_ref?: string }[];
    } | null;
    kp?: {
      groom?: {
        cusp7_sign: string;
        cusp7_star_lord: string;
        cusp7_sub_lord: string;
        signified_houses: number[];
        favorable_houses: number[];
        love_houses: number[];
        caution_houses: number[];
        promise_band: string;
        marriage_style: string;
        age_difference_note?: string;
        meeting_channel_note?: string;
        partner_profession_note?: string;
        reunion_stability_note?: string;
        risk_flags?: string[];
        verdict: string;
      };
      bride?: {
        cusp7_sign: string;
        cusp7_star_lord: string;
        cusp7_sub_lord: string;
        signified_houses: number[];
        favorable_houses: number[];
        love_houses: number[];
        caution_houses: number[];
        promise_band: string;
        marriage_style: string;
        age_difference_note?: string;
        meeting_channel_note?: string;
        partner_profession_note?: string;
        reunion_stability_note?: string;
        risk_flags?: string[];
        verdict: string;
      };
    } | null;
    d9_jaimini?: {
      score: number;
      d1_lagna_distance: number;
      lagna_synastry_note: string;
      dk_partner_sync?: string;
      groom_darakaraka: string;
      bride_darakaraka: string;
      groom_upapada: string;
      bride_upapada: string;
      groom_d9_7th_lord?: string;
      bride_d9_7th_lord?: string;
      ul_cross_good: boolean;
      d9_venus_mars_distance: number;
      d9_note: string;
    } | null;
    siddh_sutras?: {
      groom_sutras: { title: string; description: string; rule_ref: string }[];
      bride_sutras: { title: string; description: string; rule_ref: string }[];
      astro_vastu_remedies?: { title: string; description: string; rule_ref: string }[];
    } | null;
    lal_kitab?: {
      groom_debts: { name: string; remedy: string; source: string }[];
      bride_debts: { name: string; remedy: string; source: string }[];
      groom_chart_kinds?: string[];
      bride_chart_kinds?: string[];
      stri_or_putra_rin?: string[];
      seventh_house_note: string;
      couple_remedies: string[];
    } | null;
    numerology?: {
      groom_mulank: number;
      groom_bhagyank: number;
      groom_name_number: number;
      bride_mulank: number;
      bride_bhagyank: number;
      bride_name_number: number;
      mulank_relation: string;
      bhagyank_relation: string;
      name_relation: string;
      compatibility_score: number;
    } | null;
  } | null;
  is_preview?: boolean;
  is_locked?: boolean;
  unlock_coins?: number;
  pdf_coins?: number;
  locked_sections?: string[];
  guest_previews_remaining?: number | null;
  coins_spent?: number;
  wallet_balance?: number | null;
}


export interface DailyHoroscopePayload {
  date?: string | null;
  sign?: string | null;
  language?: AstrologyLanguage;
  ayanamsa?: "lahiri" | "krishnamurti" | "bv_raman" | "yukteshwar" | "true_pushya";
  latitude?: number;
  longitude?: number;
  timezone?: number;
  birth_nakshatra_index?: number | null;
  birth_date?: string | null;
  birth_time?: string | null;
  birth_latitude?: number | null;
  birth_longitude?: number | null;
  birth_timezone?: number | null;
  birth_rashi_index?: number | null;
  birth_lagna_index?: number | null;
  gender?: "male" | "female" | "other";
}

export interface ChoghadiyaItem {
  period_index: number;
  is_day: boolean;
  name: string;
  name_bn: string;
  name_hi: string;
  ruler_planet: string;
  start_time: string;
  end_time: string;
  status: string;
  guidance: string;
  guidance_bn: string;
  guidance_hi: string;
}

export interface PanchakStatus {
  is_panchak: boolean;
  panchak_type: string;
  panchak_type_bn: string;
  panchak_type_hi: string;
  severity: string;
  description: string;
  description_bn: string;
  description_hi: string;
  prohibited_activities: string[];
}

export interface PlanetaryDrishtiItem {
  aspecting_planet: string;
  aspect_type: string;
  yoga_name: string;
  yoga_name_bn: string;
  yoga_name_hi: string;
  is_positive: boolean;
  impact: string;
  impact_bn: string;
  impact_hi: string;
  classical_remedy: string;
  classical_remedy_bn: string;
  classical_remedy_hi: string;
}

export interface AshtakavargaTransitPoints {
  sign_index: number;
  sarvashtakavarga_points: number;
  moon_bhinnashtakavarga_points: number;
  strength_grade: string;
  strength_grade_bn: string;
  strength_grade_hi: string;
  score_multiplier: number;
  is_natal_chart_based?: boolean;
}

export interface NumerologyDailySynergy {
  mulank: number;
  bhagyank: number;
  ruling_planet: string;
  day_relationship: string;
  day_relationship_bn: string;
  day_relationship_hi: string;
  synergy_score_pct: number;
  advice: string;
  advice_bn: string;
  advice_hi: string;
}

export interface BiorhythmHour {
  hour: number;
  time_label: string;
  energy_score: number;
  dominant_graha: string;
  status: string;
  status_bn: string;
  status_hi: string;
}

export interface DualTransitInsight {
  moon_transit_house: number;
  lagna_transit_house: number;
  lagna_sign_name: string;
  emotional_outlook: string;
  emotional_outlook_bn: string;
  emotional_outlook_hi: string;
  physical_event_outlook: string;
  physical_event_outlook_bn: string;
  physical_event_outlook_hi: string;
  synthesis_verdict: string;
  synthesis_verdict_bn: string;
  synthesis_verdict_hi: string;
  dual_harmony_score: number;
}

export interface HoraItem {
  hora_index: number;
  hora_number: number;
  is_day: boolean;
  start_time: string;
  end_time: string;
  planet: string;
  planet_bn: string;
  planet_hi: string;
  planet_sa: string;
  is_auspicious: boolean;
  category: string;
  category_bn: string;
  category_hi: string;
  verdict: string;
  verdict_bn?: string;
  verdict_hi?: string;
  best_activities: string;
  best_activities_bn: string;
  best_activities_hi: string;
}

export interface TaraBalaSummary {
  tara_index: number;
  tara_name: string;
  tara_name_bn: string;
  tara_name_hi: string;
  is_auspicious: boolean;
  score_percent: number;
  verdict: string;
  verdict_bn: string;
  verdict_hi: string;
  guidance: string;
  guidance_bn: string;
  guidance_hi: string;
}

export interface PersonalizedNakshatraProfile {
  birth_nakshatra_index: number;
  birth_nakshatra_name: string;
  birth_nakshatra_name_bn: string;
  birth_nakshatra_name_hi: string;
  birth_nakshatra_lord: string;
  birth_nakshatra_deity: string;
  sacred_tree: string;
  beej_mantra: string;
  tara_bala: TaraBalaSummary;
  birth_nakshatra_pada?: number;
  running_mahadasha?: string;
  running_antardasha?: string;
  running_pratyantardasha?: string;
  active_dasha_end_date?: string;
  dasha_gochar_synergy_score?: number;
  running_dasha_lord_transit?: string;
  bnn_daily_triggers?: { type: string; link: string; description: string }[];
  bnn_age_cycle?: {
    evaluated_age_years?: number;
    jupiter_12y_cycles?: { round: number; age_range: string; progressed_sign: string; is_current: boolean; activated_planets_local: string; theme: string }[];
    saturn_30y_cycles?: { round: number; age_range: string; progressed_sign: string; is_current: boolean; theme: string }[];
  } | null;
}

export interface MultiPlanetGocharItem {
  planet: string;
  planet_local: string;
  sign_index: number;
  sign_local: string;
  house_from_moon: number;
  house_from_lagna?: number | null;
  is_retrograde: boolean;
  is_combust?: boolean;
  status: "favourable" | "obstructed" | "unfavourable" | string;
  vedha_by: string[];
  vedha_by_local: string[];
  bav_bindus?: number | null;
  bav_grade?: string;
  note: string;
}

export interface DailySignHoroscope {
  sign_index: number;
  sign_name: string;
  sign_name_sanskrit: string;
  symbol: string;
  transit_house: number;
  transit_house_name: string;
  gochar_verdict: string;
  overall_score: number;
  career_score: number;
  love_score: number;
  finance_score: number;
  health_score: number;
  summary: string;
  career_prediction: string;
  love_prediction: string;
  finance_prediction: string;
  health_prediction: string;
  lucky_number: number;
  lucky_color: string;
  lucky_time: string;
  remedy: string;
  favorable_direction: string;
  // Classical Vedic expansions
  is_chandrashtama?: boolean;
  chandrashtama_advice?: string | null;
  vedha_active?: boolean;
  vedha_planet?: string | null;
  vedha_description?: string | null;
  sade_sati_status?: string | null;
  guru_gochar_verdict?: string | null;
  beej_mantra?: string;
  charity_dana?: string;
  tara_bala?: TaraBalaSummary | null;
  ashtakavarga?: AshtakavargaTransitPoints | null;
  client_classifications?: Record<string, any>;
  nakshatra_pada_shift?: Record<string, any>;
  planetary_drishtis?: PlanetaryDrishtiItem[];
  multi_planet_gochar?: MultiPlanetGocharItem[];
  lal_kitab_daily_upay?: string;
  siddh_sutra_note?: string;
  transit_nakshatra_insight?: string;
}

export interface DailyPanchangSummary {
  tithi: string;
  paksha: string;
  nakshatra: string;
  nakshatra_name_en?: string;
  nakshatra_pada: number;
  yoga: string;
  karana: string;
  vara: string;
  sunrise: string;
  sunset: string;
  moonrise?: string;
  moonset?: string;
  abhijit_muhurat: string;
  rahu_kaal: string;
  yamaganda?: string;
  gulika_kaal?: string;
  brahma_muhurat?: string;
  vijaya_muhurat?: string;
  godhuli_muhurat?: string;
  durmuhurat?: string;
  amrit_kaal?: string;
  moon_sign_end_time?: string;
  nakshatra_end_time?: string;
  tithi_end_time?: string;
  nakshatra_navamsha?: string;
  nakshatra_akshara?: string;
  nakshatra_deity?: string;
  nakshatra_gana?: string;
  nakshatra_nadi?: string;
  tithi_group?: string;
  hindu_month_amanta?: string;
  hindu_month_purnimanta?: string;
  vikram_samvat?: number | null;
  shaka_samvat?: number | null;
  bengali_year?: number | null;
  kaliyuga_year?: number | null;
  bengali_solar_month?: string;
  ritu?: string;
  ayana?: string;
  special_yogas?: string[];
  special_yoga_details?: Array<{ name: string; effect: string }>;
  daily_vrat_festival?: string;
  daily_vrat_details?: {
    name?: string;
    category?: string;
    tithi_desc?: string;
    muhurat?: string;
    parana_time?: string;
    shloka?: string;
    desc?: string;
    rituals?: string[];
  } | null;
  upcoming_festivals?: Array<{
    id?: string;
    name?: string;
    date?: string;
    date_formatted?: string;
    tithi?: string;
    category?: string;
    days_remaining?: string;
  }>;
  lagna_timings?: Array<{
    sign_index: number;
    sign_name: string;
    lord: string;
    start_time: string;
    end_time: string;
    is_udaya_lagna?: boolean;
  }>;
  milestone_muhurats?: Array<{
    id: string;
    name: string;
    today_compatibility: "Favorable" | "Moderate" | "Avoid" | string;
    today_reason: string;
    best_choghadiya?: string;
    shloka?: string;
  }>;
  daily_scriptural_guidance?: {
    daily_message?: string;
    lal_kitab_daily_upay?: string;
    siddh_sutra_note?: string;
    vastu_caution?: string;
    nakshatra_tree?: string;
    nakshatra_mantra?: string;
  } | null;
  personalized_panchang?: {
    tarabala?: {
      birth_nakshatra?: string;
      today_nakshatra?: string;
      tara_number?: number;
      tara_name?: string;
      is_auspicious?: boolean;
      score_percent?: number;
      verdict?: string;
      guidance?: string;
    } | null;
    chandrabala?: {
      birth_rashi?: string;
      today_moon_rashi?: string;
      house_from_janma?: number;
      is_favorable?: boolean;
      is_chandrashtama?: boolean;
      verdict?: string;
    } | null;
    ghataka_chakra?: {
      janma_rashi?: string;
      maasa?: string;
      tithi?: string;
      vara?: string;
      nakshatra?: string;
      yoga?: string;
      karana?: string;
      prahara?: string;
      chandra?: string;
      note?: string;
      active_triggers?: string[];
      is_ghataka_today?: boolean;
    } | null;
  } | null;
  chandrashtama_rashi?: string;
  panchang_karma_verdict?: string;
  is_gandamoola_nakshatra?: boolean;
  is_bhadra_karana?: boolean;
  disha_shoola?: string;
  disha_remedy?: string;
  favorable_chandra_rashis?: string[];
  horas?: HoraItem[];
  choghadiya?: ChoghadiyaItem[];
  panchak?: PanchakStatus | null;
}

export interface DailyHoroscopeResult {
  date: string;
  day_of_week: string;
  vara_lord: string;
  moon_sign: string;
  moon_sign_sanskrit: string;
  moon_degree: string;
  sun_sign: string;
  panchang: DailyPanchangSummary;
  signs: DailySignHoroscope[];
  personalized_profile?: PersonalizedNakshatraProfile | null;
  numerology_synergy?: NumerologyDailySynergy | null;
  biorhythm_timeline?: BiorhythmHour[];
  dual_transit?: DualTransitInsight | null;
  calculation_meta: {
    engine: string;
    ayanamsha: string;
    calculation_method: string;
    precision: string;
    observer_coordinates: string;
    is_natal_chart_based?: boolean;
  };
}

export interface FeaturePricingItem {
  feature_id: string;
  name: string;
  name_bn?: string;
  description: string;
  coins: number;
  is_free: boolean;
  enabled: boolean;
}

export type FeaturePricingMap = Record<string, FeaturePricingItem>;

export interface AnnualHoroscopeRequest {
  date_of_birth: string;
  time_of_birth: string;
  latitude?: number;
  longitude?: number;
  timezone?: number;
  timezone_name?: string | null;
  city_name?: string;
  client_name?: string;
  target_year?: number;
  language?: "en" | "bn" | "hi";
  primary_focus?: "general" | "career" | "finance" | "health" | "love" | "family" | "debt";
}

export type AnnualTone = "good" | "mixed" | "hard";

export interface AnnualPillarForecast {
  id: "career" | "finance" | "health" | "love" | "family" | "luck";
  score: number;
  status: string;
  title: string;
  icon: string;
  analysis: string;
  precautions: string;
  key_months: string;
  tone?: AnnualTone;
  best_months?: number[];
  planet_ids?: string[];
}

export interface AnnualQuarterForecast {
  quarter: string;
  title: string;
  dates: string;
  theme: string;
  favorable_dates: string;
  caution_dates: string;
  guidance: string;
  tone?: AnnualTone;
  score?: number;
  lord_id?: string;
  months?: number[];
}

export interface VarshphalPlanet {
  planet_id: string;
  name: string;
  symbol: string;
  house: number;
  sign: string;
  sign_num: number;
  degree: number;
  is_retrograde?: boolean;
  nature: "shubh" | "ashubh" | "mixed";
  title: string;
  precautions: string[];
  remedies: string[];
}

export interface AnnualPeriod {
  planet_id: string;
  planet: string;
  start: string;
  end: string;
  starts_at: string;
  ends_at: string;
  house: number;
  house_theme: string;
  tone: AnnualTone;
  tone_label: string;
  meaning: string;
  in_calendar_year: boolean;
}

export interface AnnualTransit {
  date: string;
  planet_id: string;
  planet: string;
  sign_num: number;
  sign: string;
  house_from_moon: number;
  favourable: boolean;
  is_retrograde: boolean;
}

export interface AnnualMonth {
  month: number;
  name: string;
  score: number;
  tone: AnnualTone;
  tone_label: string;
  lord_ids: string[];
  lords: string[];
  text: string;
  good_days: number[];
  care_days: number[];
  transits: AnnualTransit[];
}

export interface AnnualSaham {
  key: string;
  label: string;
  sign: string;
  house: number;
  lord_id: string;
  lord: string;
  lord_house: number;
  tone: AnnualTone;
  tone_label: string;
}

export interface AnnualYearAhead {
  timezone_name: string;
  begins_at: string;
  ends_at: string;
  age: number;
  is_day: boolean;
  tone: AnnualTone;
  tone_label: string;
  year_lord: {
    planet_id: string;
    planet: string;
    house: number;
    house_theme: string;
    strength: number;
    tone: AnnualTone;
    tone_label: string;
    meaning: string;
  };
  muntha: {
    sign: string;
    house: number;
    house_theme: string;
    lord_id: string;
    lord: string;
    favourable: boolean;
  };
  office_bearers: {
    role: string;
    planet_id: string;
    planet: string;
    house: number;
    aspects_lagna: boolean;
    strength: number;
  }[];
  score_parts: { key: string; label: string; weight: number; score: number }[];
  periods: AnnualPeriod[];
  months: AnnualMonth[];
  sahams: AnnualSaham[];
  saturn: { key: string; label: string; start: string; end: string }[];
  strongest_area: string;
  weakest_area: string;
  lucky: { day: string; colour: string; numbers: number[] };
}

export interface LalKitabRemedyItem {
  planet_name: string;
  symbol: string;
  house: number;
  title: string;
  dos_and_donts: string[];
  upay_list: string[];
}

export interface SpecialMahaupay {
  key: string;
  title: string;
  icon: string;
  items: string[];
}

export interface GomtiChakraRemedyItem {
  problem: string;
  remedy: string;
}

export interface DigitalSealInfo {
  report_id: string;
  consecration_date: string;
  seal_title: string;
  seal_motto: string;
  chief_astrologer: string;
  authenticity_hash: string;
  verification_url: string;
}

export interface AnnualHoroscopeResponse {
  report_id: string;
  consecration_date: string;
  target_year: number;
  language: "en" | "bn" | "hi";
  personal_details: {
    name: string;
    date_of_birth: string;
    time_of_birth: string;
    city_name: string;
    latitude: number;
    longitude: number;
    timezone: number;
    natal_lagna: string;
    moon_rashi: string;
    nakshatra: string;
    pada: number;
    varshphal_lagna: string;
  };
  overall_score: number;
  annual_summary: string;
  year_ahead?: AnnualYearAhead | Record<string, never>;
  pillars: AnnualPillarForecast[];
  quarters: AnnualQuarterForecast[];
  shubh_phal: string[];
  ashubh_phal: string[];
  varshphal_planets: VarshphalPlanet[];
  lal_kitab_remedies: LalKitabRemedyItem[];
  primary_mahaupay: SpecialMahaupay;
  all_special_mahaupay: SpecialMahaupay[];
  gomti_chakra_remedies: GomtiChakraRemedyItem[];
  general_precautions: string[];
  digital_seal: DigitalSealInfo;
  coins_spent: number;
  wallet_balance?: number | null;
  store_recommendations?: StoreRemedyRecommendation[];
}

export type FestivalCategory =
  | "major"
  | "vrat"
  | "jayanti"
  | "ekadashi"
  | "pradosh"
  | "sankranti"
  | "purnima"
  | "amavasya"
  | "eclipse";

export interface FestivalItemData {
  id: string;
  name: Record<string, string>;
  date: string; // YYYY-MM-DD
  date_formatted: Record<string, string>;
  day_of_week: Record<string, string>;
  tithi: Record<string, string>;
  tithi_window?: string;
  category: FestivalCategory;
  badge: Record<string, string>;
  accent_color: string;
  muhurat: Record<string, string>;
  parana?: Record<string, string>;
  hindu_month?: Record<string, string>;
  samvat_info?: string;
  nakshatra?: Record<string, string>;
  nakshatra_index?: number;
  moon_rashi_index?: number;
  calculation_basis?: string;
  remedy?: Record<string, string>;
  caution?: Record<string, string>;
  is_adhika?: boolean;
  shloka: string;
  desc: Record<string, string>;
  rituals: Record<string, string[]>;
  days_remaining: number;
  is_today: boolean;
  is_upcoming: boolean;
  is_past: boolean;
}

export interface FestivalCalendarData {
  year: number;
  total_count: number;
  city?: string;
  timezone_name?: string;
  ayanamsa?: string;
  tradition?: string;
  categories_count?: Record<string, number>;
  next_upcoming: FestivalItemData | null;
  festivals: FestivalItemData[];
  engine: string;
  calculated_at: string;
}

export interface StoreRemedyRecommendation {
  id: string;
  title: string;
  category: string;
  ruling_planet: string;
  planet_symbol: string;
  sacred_reason: string;
  mrp: number;
  sale_price: number;
  discount_percent: number;
  badge: string;
  image: string;
  store_url: string;
}

export interface GocharCalculatePayload extends KundliCalculatePayload {
  transit_date?: string;
  transit_time?: string;
  transit_timezone_name?: string;
  ingress_days?: number;
  kundli_preview?: boolean;
  preview_mode?: boolean;
}

export interface GocharPlanetItem {
  name: string;
  name_bn: string;
  name_hi: string;
  longitude: number;
  sign_num: number;
  degree_in_sign: number;
  dms_in_sign?: string;
  speed_deg_per_day?: number;
  is_retrograde: boolean;
  is_combust?: boolean;
  sun_distance_deg?: number | null;
  dignity?: string;
  dignity_bn?: string;
  dignity_hi?: string;
  nakshatra?: string;
  nakshatra_bn?: string;
  nakshatra_hi?: string;
  nakshatra_pada?: number;
  nakshatra_lord?: string;
  nakshatra_lord_bn?: string;
  nakshatra_lord_hi?: string;
  kakshya_lord?: string;
  kakshya_lord_bn?: string;
  kakshya_lord_hi?: string;
  kakshya_has_bindu?: boolean | null;
  murti?: string;
  murti_bn?: string;
  murti_hi?: string;
  tara_name?: string;
  tara_auspicious?: boolean | null;
  sign: string;
  sign_bn: string;
  sign_hi: string;
  house_from_lagna: number;
  house_from_moon: number;
  result: "favourable" | "obstructed" | "unfavourable";
  vedha_by: string[];
  vedha_by_local?: string[];
  bav_bindus: number | null;
  strength: "weak" | "average" | "strong" | null;
  effect_en: string;
  effect_bn: string;
  effect_hi: string;
}

export interface GocharSaturnStatus {
  code: string;
  house_from_moon: number;
  label_en: string;
  label_bn: string;
  label_hi: string;
  natal_moon_longitude?: number | null;
  saturn_longitude?: number | null;
  orb_start_deg?: number | null;
  orb_end_deg?: number | null;
  in_45deg_orb?: boolean | null;
  saturn_distance_from_moon_deg?: number | null;
  degree_note?: string;
}

export interface GocharSaturnPeriodPhase {
  house_from_moon: number;
  sign: string;
  sign_local?: string;
  phase_label?: string;
  start: string;
  end: string;
  start_local?: string;
  end_local?: string;
}

export interface GocharSaturnPeriodSpan {
  start: string;
  end: string;
  start_local: string;
  end_local: string;
  starts_before_window: boolean;
  ends_after_window: boolean;
  phases: GocharSaturnPeriodPhase[];
}

export interface GocharIngressItem {
  planet: string;
  planet_bn: string;
  planet_hi: string;
  at: string;
  local_date: string;
  from_sign: number;
  to_sign: number;
  to_sign_name: string;
  to_sign_bn: string;
  to_sign_hi: string;
  is_retrograde: boolean;
  house_from_lagna: number;
  house_from_moon: number;
  favourable: boolean;
  murti?: string;
  murti_bn?: string;
  murti_hi?: string;
  murti_effect?: string;
}

export interface GocharRetrogradeStationItem {
  planet: string;
  planet_bn: string;
  planet_hi: string;
  motion: "retrograde" | "direct";
  motion_label: string;
  at: string;
  local_date: string;
  sign_num: number;
  sign_name: string;
  sign_bn: string;
  sign_hi: string;
  degree_in_sign: number;
  house_from_lagna?: number | null;
  house_from_moon?: number | null;
}

export interface GocharTaraBalaInfo {
  birth_nakshatra_idx: number;
  birth_nakshatra_name: string;
  current_moon_nakshatra_idx: number;
  current_moon_nakshatra_name: string;
  tara_step: number;
  tara_name: string;
  is_auspicious: boolean;
  status_label: string;
  guidance: string;
  chandrashtama: boolean;
  chandrashtama_note?: string;
  next_chandrashtama_start?: string;
  next_chandrashtama_end?: string;
}

export interface GocharNakshatraIngressItem {
  planet: string;
  planet_bn: string;
  planet_hi: string;
  at: string;
  local_date: string;
  local_time: string;
  sign_num: number;
  sign_local: string;
  nakshatra_idx: number;
  nakshatra: string;
  nakshatra_bn: string;
  nakshatra_hi: string;
  nakshatra_lord_local?: string;
  pada: number;
  tara_name?: string;
  tara_auspicious?: boolean | null;
}

export interface GocharKakshyaSlotItem {
  kakshya_idx: number;
  lord: string;
  lord_local: string;
  degree_range: string;
  has_bindu?: boolean | null;
  is_current: boolean;
}

export interface GocharKakshyaScheduleItem {
  planet: string;
  planet_local: string;
  sign_local: string;
  degree_in_sign: number;
  current_kakshya_lord: string;
  current_has_bindu?: boolean | null;
  slots: GocharKakshyaSlotItem[];
}

export interface GocharDashaSynergyInfo {
  mahadasha_lord: string;
  mahadasha_lord_local: string;
  antardasha_lord: string;
  antardasha_lord_local: string;
  md_gochar_house?: number | null;
  md_gochar_result?: string;
  md_bav_bindus?: number | null;
  ad_gochar_house?: number | null;
  ad_gochar_result?: string;
  ad_bav_bindus?: number | null;
  dasha_score: number;
  gochar_score: number;
  synergy_score: number;
  quadrant:
    | "double_yes"
    | "good_gochar_testing_dasha"
    | "good_dasha_cautious_gochar"
    | "patience_and_remedy";
  quadrant_label: string;
  verdict_summary: string;
  md_transit_note?: string;
  ad_transit_note?: string;
}

export interface GocharBnnInsightItem {
  domain: string;
  title: string;
  highlight: string;
  detail: string;
}

export interface GocharBavRow {
  planet: string;
  planet_local: string;
  bindus: number[];
  trikona: number[];
  ekadhipatya: number[];
  total_bindus: number;
  shodhya_pinda: number;
}

export interface GocharRemedyItem {
  title: string;
  trigger: string;
  remedy: string;
  vastu_tip?: string;
  source?: string;
}

export interface GocharMedicalWatchItem {
  title: string;
  trigger: string;
  guidance: string;
}

export interface GocharLagnaOverlayItem {
  transit_planet: string;
  natal_planet: string;
  /** Bhrigu Nandi Nadi sign link: "conjunction" | "5/9" | "1/7" | "2/12" | "3/11" */
  relation: string;
  effect: string;
  relation_label?: string;
  sign_distance?: number;
  strength?: "strong" | "moderate" | "mild" | "";
  strength_label?: string;
  source?: "client_canon" | "bnn" | "";
  degree_orb?: number | null;
  exact_degree?: boolean;
}

export interface GocharEventTriggerItem {
  event: string;
  trigger: string;
  description: string;
}

export interface GocharBnnEventWindow {
  category: string;
  category_label: string;
  title: string;
  start_date: string;
  end_date: string;
  method: string;
  double_transit: boolean;
  strength: string;
  trigger: string;
  dasha_context?: string;
  description: string;
}

export interface GocharYearlyTimelineHighlight {
  category: string;
  category_label: string;
  window_dates: string;
  trigger: string;
  double_transit: boolean;
  strength: string;
  summary: string;
}

export interface GocharYearlyTimelineItem {
  year: number;
  period_label: string;
  jupiter_signs: string[];
  saturn_signs: string[];
  rahu_ketu_axis?: string;
  double_transit_houses: string[];
  active_categories: string[];
  highlight_events: GocharYearlyTimelineHighlight[];
  dasha_running?: string;
  year_summary: string;
}

export interface GocharCalculateResult {
  at: string;
  local_at: string;
  timezone_name: string;
  ayanamsa: string;
  natal_asc_sign: number;
  natal_asc_name: string;
  natal_asc_name_bn: string;
  natal_asc_name_hi: string;
  natal_moon_sign: number;
  natal_moon_name: string;
  natal_moon_name_bn: string;
  natal_moon_name_hi: string;
  planets: GocharPlanetItem[];
  gochar_lagna_planets: KundliChartPlanet[];
  gochar_moon_planets: KundliChartPlanet[];
  sarvashtakavarga: number[];
  sav_trikona?: number[];
  sav_ekadhipatya?: number[];
  total_shodhya_pinda?: number;
  bav_table?: GocharBavRow[];
  saturn_status: GocharSaturnStatus;
  saturn_periods: {
    sade_sati?: GocharSaturnPeriodSpan[];
    kantaka_dhaiya?: GocharSaturnPeriodSpan[];
    ashtama_dhaiya?: GocharSaturnPeriodSpan[];
  };
  ingresses: GocharIngressItem[];
  nakshatra_ingresses?: GocharNakshatraIngressItem[];
  retrograde_stations?: GocharRetrogradeStationItem[];
  kakshya_schedule?: GocharKakshyaScheduleItem[];
  tara_bala?: GocharTaraBalaInfo | null;
  dasha_gochar_synergy?: GocharDashaSynergyInfo | null;
  bnn_insights?: GocharBnnInsightItem[];
  lagna_overlays?: GocharLagnaOverlayItem[];
  event_triggers?: GocharEventTriggerItem[];
  medical_watches?: GocharMedicalWatchItem[];
  remedies?: GocharRemedyItem[];
  bnn_event_windows?: GocharBnnEventWindow[];
  bnn_yearly_timeline?: GocharYearlyTimelineItem[];
  favourable_count: number;
  obstructed_count: number;
  unfavourable_count: number;
  overall_score: number;
  summary_en: string;
  summary_bn: string;
  summary_hi: string;
  is_preview?: boolean;
  is_locked?: boolean;
}

export interface LiveGocharPlanetItem {
  name: string;
  name_bn: string;
  name_hi: string;
  longitude: number;
  sign_num: number;
  degree_in_sign: number;
  dms_in_sign: string;
  speed_deg_per_day: number;
  is_retrograde: boolean;
  is_combust?: boolean;
  sun_distance_deg?: number | null;
  dignity?: string;
  dignity_bn?: string;
  dignity_hi?: string;
  kakshya_lord?: string;
  kakshya_lord_bn?: string;
  kakshya_lord_hi?: string;
  murti?: string;
  murti_bn?: string;
  murti_hi?: string;
  tara_name?: string;
  tara_auspicious?: boolean | null;
  sign: string;
  sign_bn: string;
  sign_hi: string;
  nakshatra: string;
  nakshatra_bn: string;
  nakshatra_hi: string;
  nakshatra_pada: number;
  nakshatra_lord: string;
  nakshatra_lord_bn?: string;
  nakshatra_lord_hi?: string;
  house_from_rashi: number | null;
  result: "favourable" | "obstructed" | "unfavourable" | null;
  vedha_by: string[];
  vedha_by_local?: string[];
  effect_en: string | null;
  effect_bn: string | null;
  effect_hi: string | null;
}

export interface LiveGocharIngressItem {
  planet: string;
  planet_bn: string;
  planet_hi: string;
  at: string;
  local_date: string;
  local_time: string;
  from_sign: number;
  to_sign: number;
  to_sign_name: string;
  to_sign_bn: string;
  to_sign_hi: string;
  is_retrograde: boolean;
  house_from_rashi: number | null;
  favourable: boolean | null;
  murti?: string;
  murti_bn?: string;
  murti_hi?: string;
}

export interface LiveGocharResult {
  at: string;
  local_at: string;
  local_time: string;
  timezone_name: string;
  ayanamsa: string;
  rashi: number | null;
  rashi_name: string | null;
  rashi_name_bn: string | null;
  rashi_name_hi: string | null;
  planets: LiveGocharPlanetItem[];
  chart_planets: KundliChartPlanet[];
  saturn_status: GocharSaturnStatus | null;
  saturn_periods?: {
    sade_sati?: GocharSaturnPeriodSpan[];
    kantaka_dhaiya?: GocharSaturnPeriodSpan[];
    ashtama_dhaiya?: GocharSaturnPeriodSpan[];
  };
  ingresses: LiveGocharIngressItem[];
  nakshatra_ingresses?: GocharNakshatraIngressItem[];
  retrograde_stations?: GocharRetrogradeStationItem[];
  tara_bala?: GocharTaraBalaInfo | null;
  remedies?: GocharRemedyItem[];
  chandrashtama?: boolean;
  chandrashtama_note?: string;
  next_chandrashtama_start?: string;
  next_chandrashtama_end?: string;
}









// ------------------------------------------------------------------ Lal Kitab
// Mirrors POST /astrology/lal-kitab (app/services/astrology/lal_kitab_engine.py).

export type LalKitabPlanetId =
  | "sun" | "moon" | "mars" | "mercury" | "jupiter" | "venus" | "saturn" | "rahu" | "ketu";

export interface LalKitabRequest {
  name?: string;
  day: number;
  month: number;
  year: number;
  hour: number;
  minute: number;
  second?: number;
  period: "AM" | "PM" | "24H";
  place?: string;
  latitude: number;
  longitude: number;
  timezone: number;
  timezone_name?: string | null;
  ayanamsa?: "lahiri" | "krishnamurti" | "bv_raman" | "yukteshwar" | "suryasiddhanta" | "true_pushya";
  language: AstrologyLanguage;
  varshphal_year?: number | null;
  sections?: "full" | "varshphal";
  preview_mode?: boolean;
}

export interface LalKitabPlanetAttributes {
  colour: string;
  kind: string;
  time_of_effect: string;
  acts_on: string | null;
  source: string;
}

export interface LalKitabPlanetAttributeRow extends LalKitabPlanetAttributes {
  planet: LalKitabPlanetId;
  name: string;
}

export interface LalKitabArtificialPlanet {
  house: number;
  acts_as: LalKitabPlanetId;
  acts_as_name: string;
  variant: string | null;
  variant_name: string | null;
  pair: LalKitabPlanetId[];
  names: string[];
  note: string | null;
  remedy_note: string;
  source: string;
}

export interface LalKitabTopRemedy {
  rank: number;
  planet: LalKitabPlanetId;
  name: string;
  house: number;
  score: number;
  reasons: string[];
  remedy: string;
  duration_note: string;
}

export interface LalKitabFlag {
  id: "deceit" | "doubtful" | "luck";
  text: string;
}

export interface LalKitabPlanetRow {
  planet: LalKitabPlanetId;
  name: string;
  house: number;
  pakka_ghar: number;
  in_own_house: boolean;
  dignity: "exalted" | "debilitated" | null;
  dignity_name: string | null;
  house_lord: LalKitabPlanetId;
  house_lord_name: string;
  dormant: boolean;
  dormant_reasons: string[];
  nature: string;
  title: string;
  precautions: string[];
  remedies: string[];
  sign?: string;
  degree?: number;
  retrograde?: boolean;
  natal_house?: number;
  flags?: LalKitabFlag[];
  attributes?: LalKitabPlanetAttributes;
}

export interface LalKitabHouseRow {
  house: number;
  planets: LalKitabPlanetId[];
  planet_names: string[];
  blank: boolean;
  sleeping: boolean;
  awakened_by: LalKitabPlanetId;
  awakened_by_name: string;
  fixed_planets: LalKitabPlanetId[];
}

export interface LalKitabAspect {
  from_house: number;
  to_house: number;
  strength: number;
  inverse: boolean;
  target_blank: boolean;
  pairs: {
    from: LalKitabPlanetId;
    to: LalKitabPlanetId;
    from_name: string;
    to_name: string;
    relation: "friend" | "enemy" | "even";
    relation_name: string;
  }[];
}

export interface LalKitabHouseLink {
  from_house: number;
  to_house: number;
  from_planets: LalKitabPlanetId[];
  to_planets: LalKitabPlanetId[];
  from_names: string[];
  to_names: string[];
}

export interface LalKitabConjunction {
  house: number;
  planets: [LalKitabPlanetId, LalKitabPlanetId];
  names: [string, string];
  relation_ab: "friend" | "enemy" | "even";
  relation_ba: "friend" | "enemy" | "even";
  blind_combination: boolean;
  eclipse: "full" | "partial" | null;
}

export interface LalKitabChartKind {
  id: "blind" | "half_blind" | "adult" | "adolescent" | "religious";
  name: string;
  reasons: string[];
}

export interface LalKitabDebt {
  id: string;
  name: string;
  root_planet: LalKitabPlanetId;
  root_planet_name: string;
  houses: number[];
  triggered_by: { planet: LalKitabPlanetId; name: string; house: number }[];
  remedy: string;
  source: string;
}

export interface LalKitabCycle {
  planet: LalKitabPlanetId;
  round: number;
  from_age: number;
  to_age: number;
  sequence: { planet: LalKitabPlanetId; years: number }[];
}

export interface LalKitabAnalysis {
  houses: LalKitabHouseRow[];
  planets: LalKitabPlanetRow[];
  aspects: LalKitabAspect[];
  relations: {
    mutual_assistance: LalKitabHouseLink[];
    confrontation: LalKitabHouseLink[];
    foundation: LalKitabHouseLink[];
    deception: LalKitabHouseLink[];
  };
  conjunctions: LalKitabConjunction[];
  chart_kinds: LalKitabChartKind[];
  artificial_planets?: LalKitabArtificialPlanet[];
  debts?: LalKitabDebt[];
  top_remedies?: LalKitabTopRemedy[];
}

export interface LalKitabMonthGridItem {
  month: number;
  starts: string;
  ends: string;
  sun_house: number;
  houses: Record<LalKitabPlanetId, number>;
}

export interface LalKitabCurrentMonth {
  month: number;
  starts: string;
  ends: string;
  houses: Record<LalKitabPlanetId, number>;
  analysis: LalKitabAnalysis;
}

export interface LalKitabTodayChart {
  date: string;
  day_of_month: number;
  houses: Record<LalKitabPlanetId, number>;
  analysis: LalKitabAnalysis;
}

export interface LalKitabVarshphal extends LalKitabAnalysis {
  year: number;
  starts: string;
  ends: string;
  matrix_row: number[];
  deceit_planets: LalKitabPlanetId[];
  doubtful_planets: LalKitabPlanetId[];
  luck_planets: LalKitabPlanetId[];
  luck_dormant: boolean;
  natal_blank_filled: { house: number; planets: LalKitabPlanetId[]; names: string[]; month: number }[];
  cycle_35: LalKitabCycle;
  months?: LalKitabMonthGridItem[];
  current_month?: LalKitabCurrentMonth | null;
  today?: LalKitabTodayChart | null;
}

export interface LalKitabAlternate extends LalKitabAnalysis {
  side: "previous" | "next";
  minutes: number;
  ascendant_sign: string;
  natal_houses: Record<LalKitabPlanetId, number>;
}

export interface LalKitabStability {
  minutes_to_previous_sign: number | null;
  minutes_to_next_sign: number | null;
  previous_sign: string | null;
  next_sign: string | null;
  threshold_minutes: number;
  warning: boolean;
  alternate: LalKitabAlternate | null;
}

export interface LalKitabResponse {
  name: string;
  language: AstrologyLanguage;
  ascendant_sign: string;
  ascendant_degree: number;
  lagna_stability?: LalKitabStability;
  ayanamsa: string;
  ayanamsa_value: number;
  natal_houses: Record<LalKitabPlanetId, number>;
  natal: LalKitabAnalysis;
  birthday_planet: { planet: LalKitabPlanetId; name: string; sunrise_based: boolean; source: string };
  cycle_35_now: LalKitabCycle;
  varshphal: LalKitabVarshphal | null;
  varshphal_note: string | null;
  current_year_of_life: number;
  max_table_year: number;
  debt_remedy_rules: string;
  planet_attributes?: LalKitabPlanetAttributeRow[];
  planet_attributes_note?: string;
  conventions: string;
  source: string;
  coins_spent: number;
  wallet_balance: number | null;
  is_preview?: boolean;
  is_locked?: boolean;
  unlock_coins?: number;
  pdf_coins?: number;
  locked_sections?: string[];
  guest_previews_remaining?: number | null;
}
