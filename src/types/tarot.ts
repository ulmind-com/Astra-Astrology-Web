/**
 * TypeScript types for Tarot Card Reading and Chrono-Astrological Resonance Engine.
 */

export type ArcanaType = "major" | "minor";
export type SuitType = "wands" | "cups" | "swords" | "pentacles";
export type OrientationType = "upright" | "reversed";
export type QuestionCategory = "general" | "love" | "career" | "finance" | "health" | "spiritual";

export interface CardAspectInterpretation {
  general: string;
  love: string;
  career: string;
  finance: string;
  health?: string;
  spiritual: string;
  keywords: string[];
}

export interface TarotCard {
  id: string;
  name: string;
  arcana: ArcanaType;
  suit?: SuitType | null;
  number: number;
  element: string;
  astrology: string;
  vedic_graha: string;
  image_slug: string;
  numerology?: string | null;
  timing_window?: string | null;
  timing_season?: string | null;
  timing_speed?: string | null;
  yes_no?: string | null;
  yes_no_summary?: string | null;
  one_liner?: string | null;
  rank?: string | null;
  decan?: number | null;
  western_dates?: string | null;
  elemental_dignity?: string | null;
  image_url?: string | null;
  archetype_tag?: string | null;
  space_element?: string | null;
  court_persona?: string | null;
  symbols?: string[];
  professions?: string[];
  upright: CardAspectInterpretation;
  reversed: CardAspectInterpretation;
  remedy: string;
  affirmation: string;
}

export interface SpreadPosition {
  index: number;
  title: string;
  role: string;
  description: string;
}

export interface SpreadConfig {
  id: string;
  name: string;
  category: string;
  card_count: number;
  description: string;
  ideal_for: string;
  positions: SpreadPosition[];
}

export interface DrawnCardDetail {
  position_index: number;
  position_title: string;
  position_role: string;
  position_description: string;
  card: TarotCard;
  orientation: OrientationType;
  relevant_interpretation: string;
  keywords: string[];
  advice: string;
  elemental_harmony?: string | null;
  numerology?: string | null;
  timing_window?: string | null;
  timing_season?: string | null;
  timing_speed?: string | null;
  yes_no?: string | null;
  yes_no_polarity?: number;
  yes_no_summary?: string | null;
  one_liner?: string | null;
  rank?: string | null;
  decan?: number | null;
  western_dates?: string | null;
  elemental_dignity?: string | null;
  image_url?: string | null;
  archetype_tag?: string | null;
  space_element?: string | null;
  court_persona?: string | null;
  affirmation?: string | null;
  special_signal?: string | null;
  symbols?: string[];
  professions?: string[];
}

export interface TarotDrawRequest {
  spread_id: string;
  category: QuestionCategory;
  language?: "en" | "bn" | "hi";
  question?: string | null;
  user_moon_sign?: string | null;
  active_dasha_lord?: string | null;
  selected_indices?: number[] | null;
  intention_seed?: number | null;
}

export interface TarotDrawResponse {
  draw_id: string;
  timestamp: string;
  spread_id: string;
  spread_name: string;
  category: QuestionCategory;
  language?: "en" | "bn" | "hi";
  question?: string | null;
  drawn_cards: DrawnCardDetail[];
  elemental_breakdown: Record<string, number>;
  dominant_element: string;
  astrological_resonance: {
    major_arcana_percentage: number;
    karmic_momentum: string;
    active_grahas: string[];
    dominant_element: string;
    aligned_with_user_moon: boolean;
    aligned_with_active_dasha: boolean;
    space_akasha_cards?: number;
  };
  karmic_synthesis: string;
  actionable_guidance: string;
  prescribed_remedy: string;
  vedic_mantra: string;
  predicted_timeframe?: string | null;
  divine_verdict?: string | null;
  timing_breakdown?: {
    speed?: string;
    season?: string;
    window?: string;
    verdict_card?: string;
    orientation?: string;
    card_yes_no?: string;
    number_planet_day?: string;
  } | null;
  favorable_score?: number | null;
  auspicious_day?: string | null;
  auspicious_color?: string | null;
  spread_patterns?: string[];
  court_personas?: string[];
  number_planet_resonance?: string | null;
  space_akasha_percentage?: number;
  special_signals?: string[];
  detected_moon_sign?: string | null;
  detected_dasha_lord?: string | null;
}

export interface TarotProfileResonance {
  has_birth_profile: boolean;
  moon_sign?: string | null;
  nakshatra?: string | null;
  mahadasha?: string | null;
  antardasha?: string | null;
}

export interface TarotHistoryItem {
  draw_id: string;
  spread_id: string;
  spread_name: string;
  category: string;
  language: string;
  question?: string | null;
  favorable_score?: number | null;
  divine_verdict?: string | null;
  predicted_timeframe?: string | null;
  auspicious_day?: string | null;
  cards_summary: Array<{ id: string; name: string; orientation: string; position_title: string }>;
  karmic_synthesis: string;
  created_at: string;
  reading_payload?: TarotDrawResponse | null;
}

export interface DailyTarotRequest {
  category?: QuestionCategory;
  language?: "en" | "bn" | "hi";
  date_str?: string | null;
  moon_sign?: string | null;
}

