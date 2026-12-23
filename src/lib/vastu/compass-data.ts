/**
 * Single source of truth for the Unified 32-Pada N5 Vastu Compass System.
 * Compass geometry (N5 on true north). Entrance verdicts and results follow the client's
 * entrance-pada books (vastu-fdceabd8c2a79bfd, vastu-a0df3a72402320df); the API is the live source.
 *
 * True North (0.0° / 360.0°) is the exact center of Pada N5 (Soma / Kubera).
 * Each Pada spans exactly 11.25°.
 * Each 16-Wind Direction spans 22.5° and encompasses 2 Padas.
 */

export interface VastuPada {
  code: string;               // e.g. "N5", "E3"
  index: number;              // 1..32
  quadrant: "N" | "E" | "S" | "W";
  quadrant_index: number;     // 1..8
  center_deg: number;         // e.g. 0.0, 11.25, ..., 348.75
  start_deg: number;          // e.g. 354.375, 5.625, ...
  end_deg: number;            // e.g. 5.625, 16.875, ...
  direction16: string;        // "N", "NNE", "NE", etc.
  direction16_full: string;   // "North", "North-North-East", etc.
  direction8: string;         // "N", "NE", "E", "SE", "S", "SW", "W", "NW"
  name: string;               // Deity name in English
  deity_bn: string;           // Deity name in Bengali
  deity_hi: string;           // Deity name in Hindi
  isGoldenDoor: boolean;      // Positive entrance per the client's books: N3 N4 N8 E3 E4 S2 S3 S4 W3 W4
  entrance_challenge: string; // Vastu challenge if main entrance placed here
  entrance_challenge_bn: string;
  entrance_rating: "excellent" | "good" | "conditional" | "challenging" | "avoid";
  entrance_rating_label: string;
  entrance_rating_color: string;
  element: "Water" | "Air" | "Fire" | "Earth";
  dosha: string;
  organ: string;
  life_aspect: string;
  life_aspect_bn: string;
  nakshatra: string;
  color: string;              // Authentic pastel zone color
  corner: string;             // Kon name (e.g. "Ishanya Kon")
  lord: string;               // Asta Dikpala Deity
  deity_english: string;
  vastu_association: string;
  planet: string;
  day: string;
  metal: string;
  shape: string;
  primary_element: string;
  self_colour: string;
  enhance_colour: string;
  acceptable_colour: string;
  destruct_colour: string;
  exhaust_colour: string;
  art_image?: string;         // Relative path in /vastu/
}

export const DIR16_ORDER = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"
] as const;

export const DIR16_FULL: Record<string, string> = {
  N: "North", NNE: "North-North-East", NE: "North-East", ENE: "East-North-East",
  E: "East", ESE: "East-South-East", SE: "South-East", SSE: "South-South-East",
  S: "South", SSW: "South-South-West", SW: "South-West", WSW: "West-South-West",
  W: "West", WNW: "West-North-West", NW: "North-West", NNW: "North-North-West",
};

export const DIR16_FULL_BN: Record<string, string> = {
  N: "উত্তর (কুবের স্থান)", NNE: "উত্তর-উত্তর-পূর্ব (স্বাস্থ্য ও আরোগ্য)",
  NE: "উত্তর-পূর্ব (ঈশান কোণ)", ENE: "পূর্ব-উত্তর-পূর্ব (আনন্দ ও উল্লাস)",
  E: "পূর্ব (ইন্দ্র স্থান)", ESE: "পূর্ব-দক্ষিণ-পূর্ব (মন্থন ও বিশ্লেষণ)",
  SE: "দক্ষিণ-পূর্ব (আগ্নেয় কোণ)", SSE: "দক্ষিণ-দক্ষিণ-পূর্ব (শক্তি ও আত্মবিশ্বাস)",
  S: "দক্ষিণ (যম স্থান)", SSW: "দক্ষিণ-দক্ষিণ-পশ্চিম (বিসর্জন ও ব্যয়)",
  SW: "দক্ষিণ-পশ্চিম (নৈঋত্য কোণ)", WSW: "পশ্চিম-দক্ষিণ-পশ্চিম (বিদ্যা ও সঞ্চয়)",
  W: "পশ্চিম (বরুণ স্থান)", WNW: "পশ্চিম-উত্তর-পশ্চিম (বিষণ্নতা মুক্তি)",
  NW: "উত্তর-পশ্চিম (বায়ব্য কোণ)", NNW: "উত্তর-উত্তর-পশ্চিম (আকর্ষণ ও কাম)",
};

/** Authentic Pastel Zone Color Palette directly from Newmeric Compass */
export const ZONE_COLORS: Record<string, string> = {
  N: "#CFE8F5", NNE: "#CFE8F5", NE: "#CFE9C6", ENE: "#C9E7B0",
  E: "#C4E4A6", ESE: "#D8E9A6", SE: "#F4C8D6", SSE: "#F2BCCB",
  S: "#F3C2CB", SSW: "#F3E6A6", SW: "#EFE296", WSW: "#ECE6AE",
  W: "#DDCFEC", WNW: "#D9C8E9", NW: "#ECE0C6", NNW: "#D0E6EC",
};

export const ENTRANCE_RATINGS = {
  excellent:   { label: "Excellent",   category: "Strongly favourable",     color: "#1B7F4B", verdict: "excellent" },
  good:        { label: "Good",        category: "Generally supportive",    color: "#4CAF50", verdict: "good" },
  conditional: { label: "Conditional", category: "Depends strongly on use", color: "#E7B416", verdict: "average" },
  challenging: { label: "Challenging", category: "Needs careful application", color: "#F2711C", verdict: "bad" },
  avoid:       { label: "Generally Avoid for Main Entrance", category: "Traditionally difficult", color: "#D5432E", verdict: "bad" },
} as const;

// ---------------------------------------------------------------------------
// 32 Padas Master Definitions (Calculated for N5 center = 0.0° True North)
//
// `entrance_rating` is capped by the client's own rule. RESOURCES-MASTER.md
// §20.1, drawn from the Rahul Pandat Vastu PDFs, names exactly eight
// auspicious entrance padas — the Golden Doors, flagged here as
// `isGoldenDoor` — and states that the other twenty-four "produce distinct
// afflictions when used as main entrances", naming W5 Dauvarika as an example.
//
// The upstream Newmeric Compass app grades five further padas (N5, N8, E5, E6,
// W5) as excellent or good. Those are capped at "conditional" here, because the
// backend's paid Vastu audit (`vastu_engine.py`, locked by
// `test_auspicious_entrances`) follows the client's eight. Left as they were,
// this compass would call a due-north N5 entrance "Excellent" while the audit
// called the same entrance প্রতিকূল and docked its score — one product giving two
// opposite answers about the same door.
//
// The gradation below the cap is still the upstream app's.
// ---------------------------------------------------------------------------
export const VASTU_PADAS: VastuPada[] = [
  // 1: N5 (Center 0.0°)
  {
    code: "N5", index: 1, quadrant: "N", quadrant_index: 5,
    center_deg: 0.0, start_deg: 354.375, end_deg: 5.625,
    direction16: "N", direction16_full: "North", direction8: "N",
    name: "Soma / Kubera", deity_bn: "সোম (কুবের)", deity_hi: "सोम (कुबेर)",
    isGoldenDoor: false,
    entrance_challenge: "Gives a religious turn of mind.",
    entrance_challenge_bn: "মনকে ধর্মমুখী করে।",
    entrance_rating: "conditional", entrance_rating_label: "Neutral", entrance_rating_color: "#E7B416",
    element: "Water", dosha: "Kapha", organ: "Kidney",
    life_aspect: "Money & Opportunities", life_aspect_bn: "অর্থোপার্জন ও নতুন সুযোগ",
    nakshatra: "Pushya", color: "#CFE8F5", corner: "Uttar Disha (Kubera Sthan)",
    lord: "Kubera", deity_english: "Lord of Wealth", vastu_association: "Wealth, finance, abundance",
    planet: "Mercury", day: "Wednesday", metal: "Brass", shape: "Wave / Rectangle",
    primary_element: "Water", self_colour: "Light Blue, Aqua",
    enhance_colour: "Sea Green, Mint, Blue-Green", acceptable_colour: "White, Silver, Light Grey",
    destruct_colour: "Strong Red, Deep Orange", exhaust_colour: "Excessive Yellow, Mustard, Heavy Brown",
    art_image: "/vastu/lord_kubera.png",
  },
  // 2: N6 (Center 11.25°)
  {
    code: "N6", index: 2, quadrant: "N", quadrant_index: 6,
    center_deg: 11.25, start_deg: 5.625, end_deg: 16.875,
    direction16: "NNE", direction16_full: "North-North-East", direction8: "N",
    name: "Bhujanga", deity_bn: "ভুজঙ্গ", deity_hi: "भुजंग",
    isGoldenDoor: false,
    entrance_challenge: "Causes anxiety, rude behaviour and a fanatical streak.",
    entrance_challenge_bn: "উদ্বেগ, রূঢ় আচরণ ও গোঁড়ামি আনে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Water", dosha: "Kapha", organ: "Pericardium",
    life_aspect: "Health & Immunity", life_aspect_bn: "স্বাস্থ্য ও রোগ প্রতিরোধ ক্ষমতা",
    nakshatra: "Ashlesha", color: "#CFE8F5", corner: "Uttar Disha (Kubera Sthan)",
    lord: "Kubera", deity_english: "Lord of Wealth", vastu_association: "Wealth, finance, abundance",
    planet: "Mercury", day: "Wednesday", metal: "Brass", shape: "Wave / Rectangle",
    primary_element: "Water", self_colour: "Light Blue, Aqua",
    enhance_colour: "Sea Green, Mint, Blue-Green", acceptable_colour: "White, Silver, Light Grey",
    destruct_colour: "Strong Red, Deep Orange", exhaust_colour: "Excessive Yellow, Mustard, Heavy Brown",
    art_image: "/vastu/lord_kubera.png",
  },
  // 3: N7 (Center 22.5°)
  {
    code: "N7", index: 3, quadrant: "N", quadrant_index: 7,
    center_deg: 22.5, start_deg: 16.875, end_deg: 28.125,
    direction16: "NNE", direction16_full: "North-North-East", direction8: "NE",
    name: "Aditi", deity_bn: "অদিতি", deity_hi: "अदिति",
    isGoldenDoor: false,
    entrance_challenge: "Daughters may go against family traditions.",
    entrance_challenge_bn: "মেয়েরা পারিবারিক ঐতিহ্যের বিরুদ্ধে যেতে পারে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Water", dosha: "Kapha", organ: "Pericardium",
    life_aspect: "Health & Immunity", life_aspect_bn: "শারীরিক সুস্থতা ও আরোগ্য",
    nakshatra: "Magha", color: "#CFE8F5", corner: "Ishanya Kon (ঈশান্য কোণ)",
    lord: "Isanya / Shiva", deity_english: "Divine aspect of Lord Shiva", vastu_association: "Spirituality, wisdom, purity",
    planet: "Jupiter", day: "Thursday", metal: "Gold", shape: "Wave / Rectangle",
    primary_element: "Water / Spiritual", self_colour: "Very Light Yellow, Cream, White",
    enhance_colour: "Light Blue, Aqua, Pale Green", acceptable_colour: "Ivory, Soft Beige, Silver",
    destruct_colour: "Black, Charcoal, Dark Red", exhaust_colour: "Excessive Orange, Maroon, Heavy Brown",
    art_image: "/vastu/lord_shiva.png",
  },
  // 4: N8 (Center 33.75°)
  {
    code: "N8", index: 4, quadrant: "N", quadrant_index: 8,
    center_deg: 33.75, start_deg: 28.125, end_deg: 39.375,
    direction16: "NE", direction16_full: "North-East", direction8: "NE",
    name: "Diti", deity_bn: "দিতি", deity_hi: "दिति",
    isGoldenDoor: true,
    entrance_challenge: "Good for businesses: bank balances of companies and organisations grow.",
    entrance_challenge_bn: "ব্যবসার জন্য শুভ: কোম্পানি ও প্রতিষ্ঠানের ব্যাংক ব্যালান্স বাড়ে।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Water", dosha: "Kapha", organ: "Head",
    life_aspect: "Ideas & Vision", life_aspect_bn: "প্রজ্ঞা, স্পষ্ট দৃষ্টি ও মানসিক শক্তি",
    nakshatra: "Purva Phalguni", color: "#CFE9C6", corner: "Ishanya Kon (ঈশান্য কোণ)",
    lord: "Isanya / Shiva", deity_english: "Divine aspect of Lord Shiva", vastu_association: "Spirituality, wisdom, purity",
    planet: "Jupiter", day: "Thursday", metal: "Gold", shape: "Wave / Rectangle",
    primary_element: "Water / Spiritual", self_colour: "Very Light Yellow, Cream, White",
    enhance_colour: "Light Blue, Aqua, Pale Green", acceptable_colour: "Ivory, Soft Beige, Silver",
    destruct_colour: "Black, Charcoal, Dark Red", exhaust_colour: "Excessive Orange, Maroon, Heavy Brown",
    art_image: "/vastu/lord_shiva.png",
  },
  // 5: E1 (Center 45.0°)
  {
    code: "E1", index: 5, quadrant: "E", quadrant_index: 1,
    center_deg: 45.0, start_deg: 39.375, end_deg: 50.625,
    direction16: "NE", direction16_full: "North-East", direction8: "NE",
    name: "Shikhi", deity_bn: "শিখী (অগ্নি)", deity_hi: "शिखी (अग्नि)",
    isGoldenDoor: false,
    entrance_challenge: "Brings fire risk, accidents and money losses.",
    entrance_challenge_bn: "আগুনের ঝুঁকি, দুর্ঘটনা ও আর্থিক ক্ষতি আনে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Water", dosha: "Kapha", organ: "Head",
    life_aspect: "Ideas & Vision", life_aspect_bn: "মানসিক শান্তি ও অন্তর্দৃষ্টি",
    nakshatra: "Uttara Phalguni", color: "#CFE9C6", corner: "Ishanya Kon (ঈশান্য কোণ)",
    lord: "Isanya / Shiva", deity_english: "Divine aspect of Lord Shiva", vastu_association: "Spirituality, wisdom, purity",
    planet: "Jupiter", day: "Thursday", metal: "Gold", shape: "Wave / Rectangle",
    primary_element: "Water / Spiritual", self_colour: "Very Light Yellow, Cream, White",
    enhance_colour: "Light Blue, Aqua, Pale Green", acceptable_colour: "Ivory, Soft Beige, Silver",
    destruct_colour: "Black, Charcoal, Dark Red", exhaust_colour: "Excessive Orange, Maroon, Heavy Brown",
    art_image: "/vastu/lord_shiva.png",
  },
  // 6: E2 (Center 56.25°)
  {
    code: "E2", index: 6, quadrant: "E", quadrant_index: 2,
    center_deg: 56.25, start_deg: 50.625, end_deg: 61.875,
    direction16: "ENE", direction16_full: "East-North-East", direction8: "NE",
    name: "Parjanya", deity_bn: "পর্জন্য", deity_hi: "पर्जन्य",
    isGoldenDoor: false,
    entrance_challenge: "Raises wasteful spending; more daughters are born.",
    entrance_challenge_bn: "অপচয় বাড়ে; কন্যাসন্তানের জন্ম বেশি হয়।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Air", dosha: "Kapha", organ: "Nervous",
    life_aspect: "Leisure & Joy", life_aspect_bn: "আনন্দ, উল্লাস ও মানসিক সতেজতা",
    nakshatra: "Hasta", color: "#C9E7B0", corner: "Ishanya Kon (ঈশান্য কোণ)",
    lord: "Isanya / Shiva", deity_english: "Divine aspect of Lord Shiva", vastu_association: "Spirituality, wisdom, purity",
    planet: "Jupiter", day: "Thursday", metal: "Gold", shape: "Rectangle",
    primary_element: "Water / Spiritual", self_colour: "Very Light Yellow, Cream, White",
    enhance_colour: "Light Blue, Aqua, Pale Green", acceptable_colour: "Ivory, Soft Beige, Silver",
    destruct_colour: "Black, Charcoal, Dark Red", exhaust_colour: "Excessive Orange, Maroon, Heavy Brown",
    art_image: "/vastu/lord_shiva.png",
  },
  // 7: E3 (Center 67.5°) - GOLDEN DOOR
  {
    code: "E3", index: 7, quadrant: "E", quadrant_index: 3,
    center_deg: 67.5, start_deg: 61.875, end_deg: 73.125,
    direction16: "ENE", direction16_full: "East-North-East", direction8: "E",
    name: "Jayanta", deity_bn: "জয়ন্ত", deity_hi: "जयंत",
    isGoldenDoor: true,
    entrance_challenge: "Brings money, profit and success.",
    entrance_challenge_bn: "অর্থ, লাভ ও সাফল্য আনে।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Air", dosha: "Kapha", organ: "Nervous",
    life_aspect: "Leisure & Joy", life_aspect_bn: "আনন্দ ও সামাজিক মর্যাদা",
    nakshatra: "Chitra", color: "#C9E7B0", corner: "Purva Disha (Indra Sthan)",
    lord: "Indra", deity_english: "Lord Indra", vastu_association: "Power, authority, prosperity, leadership",
    planet: "Sun", day: "Sunday", metal: "Gold", shape: "Rectangle",
    primary_element: "Wood / Solar", self_colour: "Light Green, Leaf Green",
    enhance_colour: "Fresh Green, Mint, Soft Yellow", acceptable_colour: "White, Ivory, Light Beige",
    destruct_colour: "Black, Charcoal, Deep Grey", exhaust_colour: "Excessive Red, Orange, Strong Purple",
    art_image: "/vastu/lord_indra.png",
  },
  // 8: E4 (Center 78.75°) - GOLDEN DOOR
  {
    code: "E4", index: 8, quadrant: "E", quadrant_index: 4,
    center_deg: 78.75, start_deg: 73.125, end_deg: 84.375,
    direction16: "E", direction16_full: "East", direction8: "E",
    name: "Indra", deity_bn: "ইন্দ্র", deity_hi: "इन्द्र",
    isGoldenDoor: true,
    entrance_challenge: "Brings gains through influential people.",
    entrance_challenge_bn: "প্রভাবশালী মানুষের মাধ্যমে লাভ আসে।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Air", dosha: "Tamas", organ: "Liver",
    life_aspect: "Social Associations", life_aspect_bn: "সামাজিক যোগাযোগ ও প্রতিপত্তি",
    nakshatra: "Swati", color: "#C4E4A6", corner: "Purva Disha (Indra Sthan)",
    lord: "Indra", deity_english: "Lord Indra", vastu_association: "Power, authority, prosperity, leadership",
    planet: "Sun", day: "Sunday", metal: "Gold", shape: "Rectangle",
    primary_element: "Wood / Solar", self_colour: "Light Green, Leaf Green",
    enhance_colour: "Fresh Green, Mint, Soft Yellow", acceptable_colour: "White, Ivory, Light Beige",
    destruct_colour: "Black, Charcoal, Deep Grey", exhaust_colour: "Excessive Red, Orange, Strong Purple",
    art_image: "/vastu/lord_indra.png",
  },
  // 9: E5 (Center 90.0° - Due East)
  {
    code: "E5", index: 9, quadrant: "E", quadrant_index: 5,
    center_deg: 90.0, start_deg: 84.375, end_deg: 95.625,
    direction16: "E", direction16_full: "East", direction8: "E",
    name: "Surya", deity_bn: "সূর্য", deity_hi: "सूर्य",
    isGoldenDoor: false,
    entrance_challenge: "Makes residents short-tempered and aggressive; the liver can suffer.",
    entrance_challenge_bn: "বাসিন্দাদের বদমেজাজি ও আক্রমণাত্মক করে; লিভারের সমস্যা হতে পারে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Air", dosha: "Tamas", organ: "Liver",
    life_aspect: "Social Associations", life_aspect_bn: "সামাজিক নেটওয়ার্ক ও নেতৃত্ব",
    nakshatra: "Vishakha", color: "#C4E4A6", corner: "Purva Disha (Indra Sthan)",
    lord: "Indra", deity_english: "Lord Indra", vastu_association: "Power, authority, prosperity, leadership",
    planet: "Sun", day: "Sunday", metal: "Gold", shape: "Rectangle",
    primary_element: "Wood / Solar", self_colour: "Light Green, Leaf Green",
    enhance_colour: "Fresh Green, Mint, Soft Yellow", acceptable_colour: "White, Ivory, Light Beige",
    destruct_colour: "Black, Charcoal, Deep Grey", exhaust_colour: "Excessive Red, Orange, Strong Purple",
    art_image: "/vastu/lord_indra.png",
  },
  // 10: E6 (Center 101.25°)
  {
    code: "E6", index: 10, quadrant: "E", quadrant_index: 6,
    center_deg: 101.25, start_deg: 95.625, end_deg: 106.875,
    direction16: "ESE", direction16_full: "East-South-East", direction8: "E",
    name: "Satya", deity_bn: "সত্য", deity_hi: "सत्य",
    isGoldenDoor: false,
    entrance_challenge: "Residents fail to keep their commitments.",
    entrance_challenge_bn: "বাসিন্দারা প্রতিশ্রুতি রাখতে পারেন না।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Fire", dosha: "Tamas", organ: "Gall Bladder",
    life_aspect: "Analysis & Churning", life_aspect_bn: "চিন্তন ও গভীর বিশ্লেষণ",
    nakshatra: "Anuradha", color: "#D8E9A6", corner: "Purva Disha (Indra Sthan)",
    lord: "Indra", deity_english: "Lord Indra", vastu_association: "Power, authority, prosperity, leadership",
    planet: "Sun", day: "Sunday", metal: "Gold", shape: "Triangle",
    primary_element: "Wood / Solar", self_colour: "Light Green, Leaf Green",
    enhance_colour: "Fresh Green, Mint, Soft Yellow", acceptable_colour: "White, Ivory, Light Beige",
    destruct_colour: "Black, Charcoal, Deep Grey", exhaust_colour: "Excessive Red, Orange, Strong Purple",
    art_image: "/vastu/lord_indra.png",
  },
  // 11: E7 (Center 112.5°)
  {
    code: "E7", index: 11, quadrant: "E", quadrant_index: 7,
    center_deg: 112.5, start_deg: 106.875, end_deg: 118.125,
    direction16: "ESE", direction16_full: "East-South-East", direction8: "SE",
    name: "Bhrisha", deity_bn: "ভৃশ", deity_hi: "भृश",
    isGoldenDoor: false,
    entrance_challenge: "Makes residents insensitive.",
    entrance_challenge_bn: "বাসিন্দাদের অনুভূতিহীন করে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Fire", dosha: "Tamas", organ: "Gall Bladder",
    life_aspect: "Analysis & Churning", life_aspect_bn: "মন্থন ও বিশ্লেষণের ভারসাম্য",
    nakshatra: "Jyeshtha", color: "#D8E9A6", corner: "Agneya Kon (আग्नेय कोण / Fire Corner)",
    lord: "Agni", deity_english: "God of Fire", vastu_association: "Fire, energy, transformation",
    planet: "Venus", day: "Friday", metal: "Silver", shape: "Triangle",
    primary_element: "Fire", self_colour: "Light Red, Coral, Peach",
    enhance_colour: "Orange, Terracotta, Rose, Warm Pink", acceptable_colour: "Cream, Beige, Light Green",
    destruct_colour: "Black, Dark Blue, Deep Navy", exhaust_colour: "Excessive White, Silver, Grey",
    art_image: "/vastu/lord_agni.png",
  },
  // 12: E8 (Center 123.75°)
  {
    code: "E8", index: 12, quadrant: "E", quadrant_index: 8,
    center_deg: 123.75, start_deg: 118.125, end_deg: 129.375,
    direction16: "SE", direction16_full: "South-East", direction8: "SE",
    name: "Antariksha", deity_bn: "অন্তরীক্ষ", deity_hi: "अंतरिक्ष",
    isGoldenDoor: false,
    entrance_challenge: "Leads to accidents, money losses and theft.",
    entrance_challenge_bn: "দুর্ঘটনা, আর্থিক ক্ষতি ও চুরি ঘটায়।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Fire", dosha: "Pitta", organ: "Gall Bladder",
    life_aspect: "Cash Liquidity", life_aspect_bn: "নগদ অর্থপ্রবাহ ও সমৃদ্ধি",
    nakshatra: "Mula", color: "#F4C8D6", corner: "Agneya Kon (আग्नेय कोण / Fire Corner)",
    lord: "Agni", deity_english: "God of Fire", vastu_association: "Fire, energy, transformation",
    planet: "Venus", day: "Friday", metal: "Silver", shape: "Triangle",
    primary_element: "Fire", self_colour: "Light Red, Coral, Peach",
    enhance_colour: "Orange, Terracotta, Rose, Warm Pink", acceptable_colour: "Cream, Beige, Light Green",
    destruct_colour: "Black, Dark Blue, Deep Navy", exhaust_colour: "Excessive White, Silver, Grey",
    art_image: "/vastu/lord_agni.png",
  },
  // 13: S1 (Center 135.0°)
  {
    code: "S1", index: 13, quadrant: "S", quadrant_index: 1,
    center_deg: 135.0, start_deg: 129.375, end_deg: 140.625,
    direction16: "SE", direction16_full: "South-East", direction8: "SE",
    name: "Anil / Savita", deity_bn: "অনিল (বায়ু)", deity_hi: "अनिल",
    isGoldenDoor: false,
    entrance_challenge: "Bad influence on sons; they may fall into bad company.",
    entrance_challenge_bn: "পুত্রসন্তানের ওপর কুপ্রভাব পড়ে; তারা অসৎসঙ্গে পড়তে পারে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Fire", dosha: "Pitta", organ: "Gall Bladder",
    life_aspect: "Cash Liquidity", life_aspect_bn: "নগদ অর্থের সংস্থান",
    nakshatra: "Purva Ashadha", color: "#F4C8D6", corner: "Agneya Kon (আग्नेय कोण / Fire Corner)",
    lord: "Agni", deity_english: "God of Fire", vastu_association: "Fire, energy, transformation",
    planet: "Venus", day: "Friday", metal: "Silver", shape: "Triangle",
    primary_element: "Fire", self_colour: "Light Red, Coral, Peach",
    enhance_colour: "Orange, Terracotta, Rose, Warm Pink", acceptable_colour: "Cream, Beige, Light Green",
    destruct_colour: "Black, Dark Blue, Deep Navy", exhaust_colour: "Excessive White, Silver, Grey",
    art_image: "/vastu/lord_agni.png",
  },
  // 14: S2 (Center 146.25°)
  {
    code: "S2", index: 14, quadrant: "S", quadrant_index: 2,
    center_deg: 146.25, start_deg: 140.625, end_deg: 151.875,
    direction16: "SSE", direction16_full: "South-South-East", direction8: "SE",
    name: "Pusha", deity_bn: "পূষা", deity_hi: "पूषा",
    isGoldenDoor: true,
    entrance_challenge: "Good for people in jobs, especially in large companies: growth, promotions and pay rises.",
    entrance_challenge_bn: "চাকরিজীবীদের, বিশেষত বড় কোম্পানিতে কর্মরতদের জন্য শুভ: উন্নতি, পদোন্নতি ও বেতনবৃদ্ধি।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Fire", dosha: "Pitta", organ: "Spleen",
    life_aspect: "Power & Confidence", life_aspect_bn: "শারীরিক বল ও আত্মবিশ্বাস",
    nakshatra: "Uttara Ashadha", color: "#F2BCCB", corner: "Agneya Kon (আग्नेय कोण / Fire Corner)",
    lord: "Agni", deity_english: "God of Fire", vastu_association: "Fire, energy, transformation",
    planet: "Venus", day: "Friday", metal: "Silver", shape: "Triangle",
    primary_element: "Fire", self_colour: "Light Red, Coral, Peach",
    enhance_colour: "Orange, Terracotta, Rose, Warm Pink", acceptable_colour: "Cream, Beige, Light Green",
    destruct_colour: "Black, Dark Blue, Deep Navy", exhaust_colour: "Excessive White, Silver, Grey",
    art_image: "/vastu/lord_agni.png",
  },
  // 15: S3 (Center 157.5°) - GOLDEN DOOR
  {
    code: "S3", index: 15, quadrant: "S", quadrant_index: 3,
    center_deg: 157.5, start_deg: 151.875, end_deg: 163.125,
    direction16: "SSE", direction16_full: "South-South-East", direction8: "S",
    name: "Vitatha", deity_bn: "বিতথ", deity_hi: "वितथ",
    isGoldenDoor: true,
    entrance_challenge: "Brings money and success through one's own name and goodwill.",
    entrance_challenge_bn: "নিজের নাম ও সুনামের মাধ্যমে অর্থ ও সাফল্য আসে।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Fire", dosha: "Pitta", organ: "Spleen",
    life_aspect: "Power & Confidence", life_aspect_bn: "আত্মবিশ্বাস ও সমৃদ্ধি",
    nakshatra: "Shravana", color: "#F2BCCB", corner: "Dakshin Disha (Yama Sthan)",
    lord: "Yama", deity_english: "Lord of Dharma & Death", vastu_association: "Discipline, justice, restraint",
    planet: "Mars", day: "Tuesday", metal: "Copper", shape: "Triangle",
    primary_element: "Fire", self_colour: "Red, Coral, Terracotta",
    enhance_colour: "Orange, Peach, Maroon, Warm Pink", acceptable_colour: "Cream, Beige, Light Brown",
    destruct_colour: "Black, Deep Blue, Dark Navy", exhaust_colour: "Excessive White, Silver, Metallic Grey",
    art_image: "/vastu/lord_yama.png",
  },
  // 16: S4 (Center 168.75°) - GOLDEN DOOR
  {
    code: "S4", index: 16, quadrant: "S", quadrant_index: 4,
    center_deg: 168.75, start_deg: 163.125, end_deg: 174.375,
    direction16: "S", direction16_full: "South", direction8: "S",
    name: "Grihakshata", deity_bn: "গৃহক্ষত", deity_hi: "गृहक्षत",
    isGoldenDoor: true,
    entrance_challenge: "Brings fame; good for actors and media professionals. Also linked with the birth of sons and productive work.",
    entrance_challenge_bn: "খ্যাতি আনে; অভিনেতা ও মিডিয়া পেশাজীবীদের জন্য শুভ। পুত্রসন্তান ও ফলপ্রসূ কাজের সঙ্গেও যুক্ত।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Fire", dosha: "Rajas", organ: "Stomach",
    life_aspect: "Fame & Relaxation", life_aspect_bn: "যশ, খ্যাতি ও স্বস্তি",
    nakshatra: "Dhanishta", color: "#F3C2CB", corner: "Dakshin Disha (Yama Sthan)",
    lord: "Yama", deity_english: "Lord of Dharma & Death", vastu_association: "Discipline, justice, restraint",
    planet: "Mars", day: "Tuesday", metal: "Copper", shape: "Triangle",
    primary_element: "Fire", self_colour: "Red, Coral, Terracotta",
    enhance_colour: "Orange, Peach, Maroon, Warm Pink", acceptable_colour: "Cream, Beige, Light Brown",
    destruct_colour: "Black, Deep Blue, Dark Navy", exhaust_colour: "Excessive White, Silver, Metallic Grey",
    art_image: "/vastu/lord_yama.png",
  },
  // 17: S5 (Center 180.0° - Due South)
  {
    code: "S5", index: 17, quadrant: "S", quadrant_index: 5,
    center_deg: 180.0, start_deg: 174.375, end_deg: 185.625,
    direction16: "S", direction16_full: "South", direction8: "S",
    name: "Yama", deity_bn: "যম", deity_hi: "यम",
    isGoldenDoor: false,
    entrance_challenge: "Causes debts and money losses; the mind feels blocked.",
    entrance_challenge_bn: "ঋণ ও আর্থিক ক্ষতি আনে; মন যেন আটকে যায়।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Fire", dosha: "Rajas", organ: "Stomach",
    life_aspect: "Fame & Relaxation", life_aspect_bn: "সামাজিক অবস্থান ও প্রশান্তি",
    nakshatra: "Shatabhisha", color: "#F3C2CB", corner: "Dakshin Disha (Yama Sthan)",
    lord: "Yama", deity_english: "Lord of Dharma & Death", vastu_association: "Discipline, justice, restraint",
    planet: "Mars", day: "Tuesday", metal: "Copper", shape: "Triangle",
    primary_element: "Fire", self_colour: "Red, Coral, Terracotta",
    enhance_colour: "Orange, Peach, Maroon, Warm Pink", acceptable_colour: "Cream, Beige, Light Brown",
    destruct_colour: "Black, Deep Blue, Dark Navy", exhaust_colour: "Excessive White, Silver, Metallic Grey",
    art_image: "/vastu/lord_yama.png",
  },
  // 18: S6 (Center 191.25°)
  {
    code: "S6", index: 18, quadrant: "S", quadrant_index: 6,
    center_deg: 191.25, start_deg: 185.625, end_deg: 196.875,
    direction16: "SSW", direction16_full: "South-South-West", direction8: "S",
    name: "Gandharva", deity_bn: "গন্ধর্ব", deity_hi: "गन्धर्व",
    isGoldenDoor: false,
    entrance_challenge: "Leads to poverty; counted as the most negative entrance.",
    entrance_challenge_bn: "দারিদ্র্য আনে; সবচেয়ে অশুভ প্রবেশদ্বার বলে গণ্য।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Earth", dosha: "Rajas", organ: "Stomach",
    life_aspect: "Disposal & Spending", life_aspect_bn: "বর্জ্য নিষ্কাশন ও অপ্রয়োজনীয় ব্যয় রোধ",
    nakshatra: "Purva Bhadrapada", color: "#F3E6A6", corner: "Dakshin Disha (Yama Sthan)",
    lord: "Yama", deity_english: "Lord of Dharma & Death", vastu_association: "Discipline, justice, restraint",
    planet: "Mars", day: "Tuesday", metal: "Copper", shape: "Square",
    primary_element: "Fire", self_colour: "Red, Coral, Terracotta",
    enhance_colour: "Orange, Peach, Maroon, Warm Pink", acceptable_colour: "Cream, Beige, Light Brown",
    destruct_colour: "Black, Deep Blue, Dark Navy", exhaust_colour: "Excessive White, Silver, Metallic Grey",
    art_image: "/vastu/lord_yama.png",
  },
  // 19: S7 (Center 202.5°)
  {
    code: "S7", index: 19, quadrant: "S", quadrant_index: 7,
    center_deg: 202.5, start_deg: 196.875, end_deg: 208.125,
    direction16: "SSW", direction16_full: "South-South-West", direction8: "SW",
    name: "Bhringraj", deity_bn: "ভৃঙ্গরাজ", deity_hi: "भृंगराज",
    isGoldenDoor: false,
    entrance_challenge: "Efforts go to waste with no result.",
    entrance_challenge_bn: "সব চেষ্টা বৃথা যায়, কোনো ফল মেলে না।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Earth", dosha: "Rajas", organ: "Stomach",
    life_aspect: "Disposal & Spending", life_aspect_bn: "ব্যয় নিয়ন্ত্রণ",
    nakshatra: "Uttara Bhadrapada", color: "#F3E6A6", corner: "Nairitya Kon (नैऋत्य कोण)",
    lord: "Nairṛitya", deity_english: "Deity of dissolution / protection", vastu_association: "Stability, protection, containment",
    planet: "Rahu", day: "Saturday", metal: "Lead", shape: "Square",
    primary_element: "Earth", self_colour: "Beige, Sand, Cream, Earth Brown",
    enhance_colour: "Mustard, Ochre, Terracotta, Warm Yellow", acceptable_colour: "Peach, Soft Pink, Light Brown",
    destruct_colour: "Deep Blue, Black, Excessive Green", exhaust_colour: "Excessive Red, Bright Orange",
    art_image: "/vastu/lord_nairritya.png",
  },
  // 20: S8 (Center 213.75°)
  {
    code: "S8", index: 20, quadrant: "S", quadrant_index: 8,
    center_deg: 213.75, start_deg: 208.125, end_deg: 219.375,
    direction16: "SW", direction16_full: "South-West", direction8: "SW",
    name: "Mriga", deity_bn: "মৃগ", deity_hi: "मृग",
    isGoldenDoor: false,
    entrance_challenge: "Leads to loneliness and isolation from the world.",
    entrance_challenge_bn: "একাকীত্ব ও বাইরের জগৎ থেকে বিচ্ছিন্নতা আনে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Earth", dosha: "Rajas", organ: "Heart",
    life_aspect: "Relationship & Skills", life_aspect_bn: "পারিবারিক সম্পর্ক ও দক্ষতা",
    nakshatra: "Revati", color: "#EFE296", corner: "Nairitya Kon (नैऋत्य कोण)",
    lord: "Nairṛitya", deity_english: "Deity of dissolution / protection", vastu_association: "Stability, protection, containment",
    planet: "Rahu", day: "Saturday", metal: "Lead", shape: "Square",
    primary_element: "Earth", self_colour: "Beige, Sand, Cream, Earth Brown",
    enhance_colour: "Mustard, Ochre, Terracotta, Warm Yellow", acceptable_colour: "Peach, Soft Pink, Light Brown",
    destruct_colour: "Deep Blue, Black, Excessive Green", exhaust_colour: "Excessive Red, Bright Orange",
    art_image: "/vastu/lord_nairritya.png",
  },
  // 21: W1 (Center 225.0°)
  {
    code: "W1", index: 21, quadrant: "W", quadrant_index: 1,
    center_deg: 225.0, start_deg: 219.375, end_deg: 230.625,
    direction16: "SW", direction16_full: "South-West", direction8: "SW",
    name: "Pitru", deity_bn: "পিতৃ (নৈঋত)", deity_hi: "पितृ",
    isGoldenDoor: false,
    entrance_challenge: "Weak finances and a shorter lifespan.",
    entrance_challenge_bn: "দুর্বল আর্থিক অবস্থা ও আয়ু কমে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Earth", dosha: "Rajas", organ: "Heart",
    life_aspect: "Relationship & Skills", life_aspect_bn: "স্থায়িত্ব ও সম্পর্ক",
    nakshatra: "Ashwini", color: "#EFE296", corner: "Nairitya Kon (नैऋत्य कोण)",
    lord: "Nairṛitya", deity_english: "Deity of dissolution / protection", vastu_association: "Stability, protection, containment",
    planet: "Rahu", day: "Saturday", metal: "Lead", shape: "Square",
    primary_element: "Earth", self_colour: "Beige, Sand, Cream, Earth Brown",
    enhance_colour: "Mustard, Ochre, Terracotta, Warm Yellow", acceptable_colour: "Peach, Soft Pink, Light Brown",
    destruct_colour: "Deep Blue, Black, Excessive Green", exhaust_colour: "Excessive Red, Bright Orange",
    art_image: "/vastu/lord_nairritya.png",
  },
  // 22: W2 (Center 236.25°)
  {
    code: "W2", index: 22, quadrant: "W", quadrant_index: 2,
    center_deg: 236.25, start_deg: 230.625, end_deg: 241.875,
    direction16: "WSW", direction16_full: "West-South-West", direction8: "SW",
    name: "Dauvarika", deity_bn: "দৌবারিক", deity_hi: "दौवारिक",
    isGoldenDoor: false,
    entrance_challenge: "Unstable career, insecurity and relationship problems.",
    entrance_challenge_bn: "অস্থির কেরিয়ার, নিরাপত্তাহীনতা ও সম্পর্কের সমস্যা।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Earth", dosha: "Vata", organ: "Heart",
    life_aspect: "Education & Savings", life_aspect_bn: "জ্ঞানার্জন ও অর্থ সঞ্চয়",
    nakshatra: "Bharani", color: "#ECE6AE", corner: "Nairitya Kon (नैऋत्य कोण)",
    lord: "Nairṛitya", deity_english: "Deity of dissolution / protection", vastu_association: "Stability, protection, containment",
    planet: "Rahu", day: "Saturday", metal: "Lead", shape: "Square",
    primary_element: "Earth", self_colour: "Beige, Sand, Cream, Earth Brown",
    enhance_colour: "Mustard, Ochre, Terracotta, Warm Yellow", acceptable_colour: "Peach, Soft Pink, Light Brown",
    destruct_colour: "Deep Blue, Black, Excessive Green", exhaust_colour: "Excessive Red, Bright Orange",
    art_image: "/vastu/lord_nairritya.png",
  },
  // 23: W3 (Center 247.5°) - GOLDEN DOOR
  {
    code: "W3", index: 23, quadrant: "W", quadrant_index: 3,
    center_deg: 247.5, start_deg: 241.875, end_deg: 253.125,
    direction16: "WSW", direction16_full: "West-South-West", direction8: "W",
    name: "Sugriva", deity_bn: "সুগ্রীব", deity_hi: "सुग्रीव",
    isGoldenDoor: true,
    entrance_challenge: "Brings money, growth and prosperity.",
    entrance_challenge_bn: "অর্থ, উন্নতি ও সমৃদ্ধি আনে।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Earth", dosha: "Vata", organ: "Heart",
    life_aspect: "Education & Savings", life_aspect_bn: "বিদ্যা ও সঞ্চিত সম্পদ",
    nakshatra: "Krittika", color: "#ECE6AE", corner: "Paschim Disha (Varuna Sthan)",
    lord: "Varuna", deity_english: "Lord of Cosmic Waters", vastu_association: "Water, depth, law, flow",
    planet: "Saturn", day: "Saturday", metal: "Stainless Steel", shape: "Circle / Rectangle",
    primary_element: "Metal", self_colour: "White, Off-White, Silver",
    enhance_colour: "Light Grey, Metallic, Cream", acceptable_colour: "Beige, Soft Blue",
    destruct_colour: "Strong Red, Bright Orange", exhaust_colour: "Excessive Green, Deep Brown",
    art_image: "/vastu/lord_varuna.png",
  },
  // 24: W4 (Center 258.75°) - GOLDEN DOOR
  {
    code: "W4", index: 24, quadrant: "W", quadrant_index: 4,
    center_deg: 258.75, start_deg: 253.125, end_deg: 264.375,
    direction16: "W", direction16_full: "West", direction8: "W",
    name: "Pushpadanta", deity_bn: "পুষ্পদন্ত", deity_hi: "पुष्पदंत",
    isGoldenDoor: true,
    entrance_challenge: "Makes residents happy.",
    entrance_challenge_bn: "বাসিন্দাদের সুখী রাখে।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Air", dosha: "Vata", organ: "Large Intestine",
    life_aspect: "Gains & Fulfillment", life_aspect_bn: "লাভ, সমৃদ্ধি ও ইচ্ছা পূরণ",
    nakshatra: "Rohini", color: "#DDCFEC", corner: "Paschim Disha (Varuna Sthan)",
    lord: "Varuna", deity_english: "Lord of Cosmic Waters", vastu_association: "Water, depth, law, flow",
    planet: "Saturn", day: "Saturday", metal: "Stainless Steel", shape: "Circle / Rectangle",
    primary_element: "Metal", self_colour: "White, Off-White, Silver",
    enhance_colour: "Light Grey, Metallic, Cream", acceptable_colour: "Beige, Soft Blue",
    destruct_colour: "Strong Red, Bright Orange", exhaust_colour: "Excessive Green, Deep Brown",
    art_image: "/vastu/lord_varuna.png",
  },
  // 25: W5 (Center 270.0° - Due West)
  {
    code: "W5", index: 25, quadrant: "W", quadrant_index: 5,
    center_deg: 270.0, start_deg: 264.375, end_deg: 275.625,
    direction16: "W", direction16_full: "West", direction8: "W",
    name: "Varuna", deity_bn: "বরুণ", deity_hi: "वरुण",
    isGoldenDoor: false,
    entrance_challenge: "Breeds an over-ambitious, perfectionist attitude; residents expect high value without quality.",
    entrance_challenge_bn: "অতি-উচ্চাকাঙ্ক্ষী ও খুঁতখুঁতে মনোভাব আনে; মান ছাড়াই বেশি দাম আশা করেন।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Air", dosha: "Vata", organ: "Large Intestine",
    life_aspect: "Gains & Fulfillment", life_aspect_bn: "ব্যবসায়িক লাভ ও সাফল্য",
    nakshatra: "Mrigashira", color: "#DDCFEC", corner: "Paschim Disha (Varuna Sthan)",
    lord: "Varuna", deity_english: "Lord of Cosmic Waters", vastu_association: "Water, depth, law, flow",
    planet: "Saturn", day: "Saturday", metal: "Stainless Steel", shape: "Circle / Rectangle",
    primary_element: "Metal", self_colour: "White, Off-White, Silver",
    enhance_colour: "Light Grey, Metallic, Cream", acceptable_colour: "Beige, Soft Blue",
    destruct_colour: "Strong Red, Bright Orange", exhaust_colour: "Excessive Green, Deep Brown",
    art_image: "/vastu/lord_varuna.png",
  },
  // 26: W6 (Center 281.25°)
  {
    code: "W6", index: 26, quadrant: "W", quadrant_index: 6,
    center_deg: 281.25, start_deg: 275.625, end_deg: 286.875,
    direction16: "WNW", direction16_full: "West-North-West", direction8: "W",
    name: "Asura", deity_bn: "অসুর", deity_hi: "असुर",
    isGoldenDoor: false,
    entrance_challenge: "Expectations remain unfulfilled.",
    entrance_challenge_bn: "প্রত্যাশা অপূর্ণ থেকে যায়।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Air", dosha: "Vata", organ: "Colon",
    life_aspect: "Depression & Detox", life_aspect_bn: "বিষণ্নতা মুক্তি ও মানসিক পরিচ্ছন্নতা",
    nakshatra: "Ardra", color: "#D9C8E9", corner: "Paschim Disha (Varuna Sthan)",
    lord: "Varuna", deity_english: "Lord of Cosmic Waters", vastu_association: "Water, depth, law, flow",
    planet: "Saturn", day: "Saturday", metal: "Stainless Steel", shape: "Circle / Rectangle",
    primary_element: "Metal", self_colour: "White, Off-White, Silver",
    enhance_colour: "Light Grey, Metallic, Cream", acceptable_colour: "Beige, Soft Blue",
    destruct_colour: "Strong Red, Bright Orange", exhaust_colour: "Excessive Green, Deep Brown",
    art_image: "/vastu/lord_varuna.png",
  },
  // 27: W7 (Center 292.5°)
  {
    code: "W7", index: 27, quadrant: "W", quadrant_index: 7,
    center_deg: 292.5, start_deg: 286.875, end_deg: 298.125,
    direction16: "WNW", direction16_full: "West-North-West", direction8: "NW",
    name: "Shosha", deity_bn: "শোষ", deity_hi: "शोष",
    isGoldenDoor: false,
    entrance_challenge: "Causes unhappiness and addiction.",
    entrance_challenge_bn: "মনে অশান্তি ও নেশার প্রবণতা আনে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Air", dosha: "Vata", organ: "Colon",
    life_aspect: "Depression & Detox", life_aspect_bn: "মনোভাবের ভারসাম্য",
    nakshatra: "Punarvasu", color: "#D9C8E9", corner: "Vayavya Kon (वायव्य कोण / Air Corner)",
    lord: "Vaayu / Vayavya Kon", deity_english: "God of Wind", vastu_association: "Movement, circulation, change",
    planet: "Moon", day: "Monday", metal: "Silver", shape: "Circle / Rectangle",
    primary_element: "Air / Metal", self_colour: "White, Light Grey",
    enhance_colour: "Silver, Cream, Very Light Blue", acceptable_colour: "Beige, Soft Green",
    destruct_colour: "Deep Red, Dark Orange", exhaust_colour: "Excessive Black, Heavy Brown, Deep Green",
    art_image: "/vastu/lord_vaayu.png",
  },
  // 28: W8 (Center 303.75°)
  {
    code: "W8", index: 28, quadrant: "W", quadrant_index: 8,
    center_deg: 303.75, start_deg: 298.125, end_deg: 309.375,
    direction16: "NW", direction16_full: "North-West", direction8: "NW",
    name: "Papyakshma", deity_bn: "পাপযক্ষ্মা", deity_hi: "पापयक्ष्मा",
    isGoldenDoor: false,
    entrance_challenge: "Makes residents selfish and ready to use unfair means.",
    entrance_challenge_bn: "বাসিন্দাদের স্বার্থপর করে, অসৎ উপায় নিতে প্রবণ করে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Air", dosha: "Vata", organ: "Intestine",
    life_aspect: "Bank & Support", life_aspect_bn: "ব্যাংকিং ও সার্বিক সহায়তা",
    nakshatra: "Pushya", color: "#ECE0C6", corner: "Vayavya Kon (वायव्य कोण / Air Corner)",
    lord: "Vaayu / Vayavya Kon", deity_english: "God of Wind", vastu_association: "Movement, circulation, change",
    planet: "Moon", day: "Monday", metal: "Silver", shape: "Circle / Rectangle",
    primary_element: "Air / Metal", self_colour: "White, Light Grey",
    enhance_colour: "Silver, Cream, Very Light Blue", acceptable_colour: "Beige, Soft Green",
    destruct_colour: "Deep Red, Dark Orange", exhaust_colour: "Excessive Black, Heavy Brown, Deep Green",
    art_image: "/vastu/lord_vaayu.png",
  },
  // 29: N1 (Center 315.0°)
  {
    code: "N1", index: 29, quadrant: "N", quadrant_index: 1,
    center_deg: 315.0, start_deg: 309.375, end_deg: 320.625,
    direction16: "NW", direction16_full: "North-West", direction8: "NW",
    name: "Roga", deity_bn: "রোগ", deity_hi: "रोग",
    isGoldenDoor: false,
    entrance_challenge: "Raises the risk of violence and of needless fears in the house.",
    entrance_challenge_bn: "বাড়িতে হিংসাত্মক ঘটনার ঝুঁকি ও অকারণ ভয় বাড়ায়।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Air", dosha: "Vata", organ: "Intestine",
    life_aspect: "Bank & Support", life_aspect_bn: "সহযোগিতা ও সমর্থন",
    nakshatra: "Ashlesha", color: "#ECE0C6", corner: "Vayavya Kon (वायव्य कोण / Air Corner)",
    lord: "Vaayu / Vayavya Kon", deity_english: "God of Wind", vastu_association: "Movement, circulation, change",
    planet: "Moon", day: "Monday", metal: "Silver", shape: "Circle / Rectangle",
    primary_element: "Air / Metal", self_colour: "White, Light Grey",
    enhance_colour: "Silver, Cream, Very Light Blue", acceptable_colour: "Beige, Soft Green",
    destruct_colour: "Deep Red, Dark Orange", exhaust_colour: "Excessive Black, Heavy Brown, Deep Green",
    art_image: "/vastu/lord_vaayu.png",
  },
  // 30: N2 (Center 326.25°)
  {
    code: "N2", index: 30, quadrant: "N", quadrant_index: 2,
    center_deg: 326.25, start_deg: 320.625, end_deg: 331.875,
    direction16: "NNW", direction16_full: "North-North-West", direction8: "NW",
    name: "Naga", deity_bn: "নাগ", deity_hi: "नाग",
    isGoldenDoor: false,
    entrance_challenge: "Creates jealousy among residents and draws grudges from outsiders.",
    entrance_challenge_bn: "বাসিন্দাদের মধ্যে ঈর্ষা জাগায় এবং বাইরের লোকের বিদ্বেষ টেনে আনে।",
    entrance_rating: "avoid", entrance_rating_label: "Negative", entrance_rating_color: "#DC2626",
    element: "Water", dosha: "Kapha", organ: "Bladder",
    life_aspect: "Sex & Attraction", life_aspect_bn: "আকর্ষণ ও সম্পর্কের টান",
    nakshatra: "Magha", color: "#D0E6EC", corner: "Vayavya Kon (वायव्य कोण / Air Corner)",
    lord: "Vaayu / Vayavya Kon", deity_english: "God of Wind", vastu_association: "Movement, circulation, change",
    planet: "Moon", day: "Monday", metal: "Silver", shape: "Wave / Rectangle",
    primary_element: "Air / Metal", self_colour: "White, Light Grey",
    enhance_colour: "Silver, Cream, Very Light Blue", acceptable_colour: "Beige, Soft Green",
    destruct_colour: "Deep Red, Dark Orange", exhaust_colour: "Excessive Black, Heavy Brown, Deep Green",
    art_image: "/vastu/lord_vaayu.png",
  },
  // 31: N3 (Center 337.5°) - GOLDEN DOOR
  {
    code: "N3", index: 31, quadrant: "N", quadrant_index: 3,
    center_deg: 337.5, start_deg: 331.875, end_deg: 343.125,
    direction16: "NNW", direction16_full: "North-North-West", direction8: "N",
    name: "Mukhya", deity_bn: "মুখ্য", deity_hi: "मुख्य",
    isGoldenDoor: true,
    entrance_challenge: "Brings plenty of money; more sons are born.",
    entrance_challenge_bn: "প্রচুর অর্থ আনে; পুত্রসন্তানের জন্ম বেশি হয়।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Water", dosha: "Kapha", organ: "Bladder",
    life_aspect: "Sex & Attraction", life_aspect_bn: "সম্মোহন ও সমৃদ্ধি",
    nakshatra: "Purva Phalguni", color: "#D0E6EC", corner: "Uttar Disha (Kubera Sthan)",
    lord: "Kubera", deity_english: "Lord of Wealth", vastu_association: "Wealth, finance, abundance",
    planet: "Mercury", day: "Wednesday", metal: "Brass", shape: "Wave / Rectangle",
    primary_element: "Water", self_colour: "Light Blue, Aqua",
    enhance_colour: "Sea Green, Mint, Blue-Green", acceptable_colour: "White, Silver, Light Grey",
    destruct_colour: "Strong Red, Deep Orange", exhaust_colour: "Excessive Yellow, Mustard, Heavy Brown",
    art_image: "/vastu/lord_kubera.png",
  },
  // 32: N4 (Center 348.75°) - GOLDEN DOOR
  {
    code: "N4", index: 32, quadrant: "N", quadrant_index: 4,
    center_deg: 348.75, start_deg: 343.125, end_deg: 354.375,
    direction16: "N", direction16_full: "North", direction8: "N",
    name: "Bhallata", deity_bn: "ভল্লাট", deity_hi: "भल्लाट",
    isGoldenDoor: true,
    entrance_challenge: "Brings inherited and earned wealth.",
    entrance_challenge_bn: "উত্তরাধিকার ও উপার্জন—দুই সূত্রেই প্রচুর অর্থ আনে।",
    entrance_rating: "good", entrance_rating_label: "Positive", entrance_rating_color: "#16A34A",
    element: "Water", dosha: "Kapha", organ: "Kidney",
    life_aspect: "Money & Opportunities", life_aspect_bn: "স্থায়ী সম্পত্তি ও আর্থিক স্থায়িত্ব",
    nakshatra: "Uttara Phalguni", color: "#CFE8F5", corner: "Uttar Disha (Kubera Sthan)",
    lord: "Kubera", deity_english: "Lord of Wealth", vastu_association: "Wealth, finance, abundance",
    planet: "Mercury", day: "Wednesday", metal: "Brass", shape: "Wave / Rectangle",
    primary_element: "Water", self_colour: "Light Blue, Aqua",
    enhance_colour: "Sea Green, Mint, Blue-Green", acceptable_colour: "White, Silver, Light Grey",
    destruct_colour: "Strong Red, Deep Orange", exhaust_colour: "Excessive Yellow, Mustard, Heavy Brown",
    art_image: "/vastu/lord_kubera.png",
  },
];

// ---------------------------------------------------------------------------
// 38 Vastu Categories with Exact Best and Avoid Directions
// ---------------------------------------------------------------------------
export interface VastuCategory {
  slug: string;
  name: string;
  name_bn: string;
  name_hi: string;
  category_group: "architecture" | "objects";
  icon: string;
  best_directions: string[];
  avoid_directions: string[];
  benefit: string;
  benefit_bn: string;
  remedy: string;
  remedy_bn: string;
}

export const VASTU_CATEGORIES: VastuCategory[] = [
  {
    slug: "main-entrance", name: "Main Entrance", name_bn: "মূল প্রবেশদ্বার", name_hi: "मुख्य द्वार",
    category_group: "architecture", icon: "🚪",
    best_directions: ["N", "NNE", "NE", "ENE", "E"],
    avoid_directions: ["SSW", "SW", "WSW", "S", "WNW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "bedroom", name: "Master Bedroom", name_bn: "মাস্টার বেডরুম", name_hi: "मास्टर बेडरूम",
    category_group: "architecture", icon: "🛏️",
    best_directions: ["SW", "SSW", "S"],
    avoid_directions: ["NE", "ENE", "SE", "NW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "kitchen", name: "Kitchen / Stove", name_bn: "রান্নাঘর / গ্যাসের চুলা", name_hi: "रसोई घर / गैस चूल्हा",
    category_group: "architecture", icon: "🍳",
    best_directions: ["SE", "SSE"],
    avoid_directions: ["NE", "N", "SW", "WSW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "toilet", name: "Toilet / Commode", name_bn: "টয়লেট / কমোড", name_hi: "शौचालय / कमोड",
    category_group: "architecture", icon: "🚽",
    best_directions: ["SSW", "WNW", "NW"],
    avoid_directions: ["NE", "N", "E", "SW", "SE"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "temple", name: "Puja Room / Temple", name_bn: "পূজা ঘর / মন্দির", name_hi: "पूजा घर / मंदिर",
    category_group: "architecture", icon: "🪔",
    best_directions: ["NE", "NNE", "N", "E"],
    avoid_directions: ["S", "SSW", "SW", "WNW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "safe-locker", name: "Safe / Cash Locker", name_bn: "টাকার সিন্দুক / লকার", name_hi: "तिजोरी / लॉकर",
    category_group: "objects", icon: "💰",
    best_directions: ["N", "SW", "W"],
    avoid_directions: ["SE", "SSW", "WNW", "NE"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "borewell", name: "Borewell / Underground Tank", name_bn: "আন্ডারগ্রাউন্ড ওয়াটার / বোরওয়েল", name_hi: "भूमिगत जल स्रोत",
    category_group: "architecture", icon: "💧",
    best_directions: ["NE", "NNE", "N", "ENE"],
    avoid_directions: ["SE", "SSE", "S", "SW", "WSW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "water-tank", name: "Overhead Water Tank", name_bn: "ছাদের জলের ট্যাঙ্ক", name_hi: "छत की पानी टंकी",
    category_group: "objects", icon: "🚰",
    best_directions: ["W", "WSW", "SW", "S"],
    avoid_directions: ["NE", "N", "ENE", "E"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "study-room", name: "Study Room / Desk", name_bn: "পড়ার ঘর / টেবিল", name_hi: "अध्ययन कक्ष / टेबल",
    category_group: "architecture", icon: "📚",
    best_directions: ["WSW", "NE", "E", "N"],
    avoid_directions: ["SSW", "WNW", "SE", "S"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "living-room", name: "Living / Drawing Room", name_bn: "লিভিং / ড্রয়িং রুম", name_hi: "लिविंग / बैठक कक्ष",
    category_group: "architecture", icon: "🛋️",
    best_directions: ["N", "E", "NE", "ENE", "NW"],
    avoid_directions: ["SW", "SSW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "dining-hall", name: "Dining Hall", name_bn: "ডাইনিং হল", name_hi: "भोजन कक्ष",
    category_group: "architecture", icon: "🍽️",
    best_directions: ["W", "E", "S"],
    avoid_directions: ["NE", "SW", "SSW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "kids-room", name: "Kids Room", name_bn: "বাচ্চাদের ঘর", name_hi: "बच्चों का कमरा",
    category_group: "architecture", icon: "🧒",
    best_directions: ["W", "NW", "E", "NE"],
    avoid_directions: ["SW", "SE", "SSW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "store-room", name: "Store Room", name_bn: "স্টোর রুম", name_hi: "भंडार कक्ष",
    category_group: "architecture", icon: "📦",
    best_directions: ["SW", "S", "W"],
    avoid_directions: ["NE", "NNE", "ENE", "E"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "staircase", name: "Staircase", name_bn: "সিঁড়ি", name_hi: "सीढ़ियाँ",
    category_group: "architecture", icon: "🪜",
    best_directions: ["S", "SW", "W", "NW"],
    avoid_directions: ["NE", "N", "E"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "dustbin", name: "Dustbin / Trash Can", name_bn: "ডাস্টবিন / ময়লার ঝুড়ি", name_hi: "कूड़ेदान",
    category_group: "objects", icon: "🗑️",
    best_directions: ["SSW", "WNW", "S"],
    avoid_directions: ["NE", "N", "E", "SE", "SW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "washing-area", name: "Washing Area", name_bn: "ওয়াশিং এরিয়া / লন্ড্রি", name_hi: "धुलाई क्षेत्र",
    category_group: "architecture", icon: "🧺",
    best_directions: ["NW", "W", "SE"],
    avoid_directions: ["NE", "SW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "septic-tank", name: "Septic Tank", name_bn: "সেপটিক ট্যাঙ্ক", name_hi: "सेप्टिक टैंक",
    category_group: "architecture", icon: "🕳️",
    best_directions: ["SSW", "WNW", "NW"],
    avoid_directions: ["NE", "N", "E", "SE", "SW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "inverter", name: "Inverter / Power Backup", name_bn: "ইনভার্টার / ব্যাটারি", name_hi: "इन्वर्टर / बैटरी",
    category_group: "objects", icon: "⚡",
    best_directions: ["SE", "SSE", "S", "NW"],
    avoid_directions: ["NE", "N", "SW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "heater", name: "Water Heater / Geyser", name_bn: "গিজার / ওয়াটার হিটার", name_hi: "गीजर / हीटर",
    category_group: "objects", icon: "🔥",
    best_directions: ["SE", "SSE", "S"],
    avoid_directions: ["NE", "N", "NW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "ac", name: "Air Conditioner (AC)", name_bn: "এয়ার কন্ডিশনার (AC)", name_hi: "एयर कंडीशनर",
    category_group: "objects", icon: "❄️",
    best_directions: ["W", "NW", "N"],
    avoid_directions: ["SE", "SW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "refrigerator-freezer", name: "Refrigerator / Fridge", name_bn: "রেফ্রিজারেটর / ফ্রিজ", name_hi: "फ्रिज",
    category_group: "objects", icon: "🧊",
    best_directions: ["SE", "W", "NW", "S"],
    avoid_directions: ["NE", "SW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "television-music-system", name: "TV / Music System", name_bn: "টিভি / সাউন্ড সিস্টেম", name_hi: "टीवी / म्यूजिक सिस्टम",
    category_group: "objects", icon: "📺",
    best_directions: ["ENE", "E", "SE", "N"],
    avoid_directions: ["SW", "SSW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "office-room", name: "Home Office / Workstation", name_bn: "হোম অফিস / কাজের ডেস্ক", name_hi: "कार्य कक्ष / वर्कस्टेशन",
    category_group: "architecture", icon: "💻",
    best_directions: ["N", "NE", "W", "SW"],
    avoid_directions: ["SSW", "WNW", "SE"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "wardrobe", name: "Wardrobe / Clothes Almirah", name_bn: "আলমারি / ওয়ারড্রোব", name_hi: "अलमारी",
    category_group: "objects", icon: "👗",
    best_directions: ["SW", "S", "W"],
    avoid_directions: ["NE", "ENE", "N"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "dressing-table", name: "Dressing Table / Mirror", name_bn: "ড্রেসিং টেবিল / আয়না", name_hi: "ड्रेसिंग टेबल / दर्पण",
    category_group: "objects", icon: "🪞",
    best_directions: ["N", "E", "NNW"],
    avoid_directions: ["S", "SW", "SE"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "guest-room", name: "Guest Room", name_bn: "গেস্ট রুম / অতিথিশালা", name_hi: "अतिथि कक्ष",
    category_group: "architecture", icon: "🧳",
    best_directions: ["NW", "W"],
    avoid_directions: ["SW", "NE"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "sofa", name: "Living Room Sofa", name_bn: "ড্রয়িং রুমের সোফা", name_hi: "सोफा",
    category_group: "objects", icon: "🛋️",
    best_directions: ["S", "W", "SW"],
    avoid_directions: ["NE"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "shoe-rack", name: "Shoe Rack", name_bn: "জুতার র্যাক", name_hi: "जूता स्टैंड",
    category_group: "objects", icon: "👟",
    best_directions: ["NW", "W", "SSW"],
    avoid_directions: ["NE", "N", "E"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "balcony", name: "Balcony / Open Terrace", name_bn: "বারান্দা / খোলা ছাদ", name_hi: "बालकनी / छत",
    category_group: "architecture", icon: "🌅",
    best_directions: ["NE", "N", "E"],
    avoid_directions: ["SW", "S"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "bar", name: "Home Bar", name_bn: "হোম বার / মদ্যশালা", name_hi: "होम बार",
    category_group: "objects", icon: "🍸",
    best_directions: ["W", "NW"],
    avoid_directions: ["NE", "N", "E", "SW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "elders-parents-room", name: "Elders / Parents Room", name_bn: "পিতামাতা / গুরুজনদের ঘর", name_hi: "बुजुर्गों का कमरा",
    category_group: "architecture", icon: "👴",
    best_directions: ["SW", "S", "W"],
    avoid_directions: ["NW", "SE", "NE"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "childrens-room", name: "Children's Bedroom", name_bn: "সন্তানদের শয়নকক্ষ", name_hi: "बच्चों का शयनकक्ष",
    category_group: "architecture", icon: "🧸",
    best_directions: ["W", "NW", "E"],
    avoid_directions: ["SW", "SE", "SSW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "gym", name: "Fitness / Gym Equipment", name_bn: "ব্যায়ামাগার / জিম সামগ্রী", name_hi: "जिम / व्यायाम उपकरण",
    category_group: "architecture", icon: "🏋️",
    best_directions: ["S", "SE", "W"],
    avoid_directions: ["NE", "N"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "lift-engineering", name: "Elevator / Lift Shaft", name_bn: "লিফট / এলিভেটর", name_hi: "लिफ्ट",
    category_group: "architecture", icon: "🛗",
    best_directions: ["S", "SW", "W"],
    avoid_directions: ["NE", "N"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "musical-instrument", name: "Musical Instruments", name_bn: "বাদ্যযন্ত্র / সংগীত সরঞ্জাম", name_hi: "संगीत वाद्ययंत्र",
    category_group: "objects", icon: "🎻",
    best_directions: ["ENE", "N", "E"],
    avoid_directions: ["SW", "SSW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "staff-servants", name: "Staff / Servants Quarter", name_bn: "সহকারী / কর্মীদের থাকার জায়গা", name_hi: "कर्मचारी कक्ष",
    category_group: "architecture", icon: "🤝",
    best_directions: ["NW", "SE"],
    avoid_directions: ["SW", "NE"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "dining-table", name: "Dining Table", name_bn: "খাবারের টেবিল", name_hi: "डाइनिंग टेबल",
    category_group: "objects", icon: "🍲",
    best_directions: ["W", "E"],
    avoid_directions: ["NE", "SW"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
  {
    slug: "drawing-room", name: "Drawing Room", name_bn: "ড্রয়িং রুম", name_hi: "ड्राइंग रूम",
    category_group: "architecture", icon: "🪑",
    best_directions: ["N", "E", "NE"],
    avoid_directions: ["SW", "SE"],
    benefit: "",
    benefit_bn: "",
    remedy: "",
    remedy_bn: "",
  },
];

// ---------------------------------------------------------------------------
// Mathematical Trigonometric Functions
// ---------------------------------------------------------------------------

/**
 * Maps any angle (0° to 359.99°) to Pada index 0..31.
 * N5 is index 0, centered on Due North (0.0°).
 */
export function padaIndexForDegree(degree: number): number {
  const n = ((degree % 360) + 360) % 360;
  return Math.floor(((n + 5.625) % 360) / 11.25);
}

/**
 * 16-Wind Direction code for any compass bearing.
 */
export function direction16(degree: number): string {
  const n = ((degree % 360) + 360) % 360;
  return DIR16_ORDER[Math.floor(((n + 11.25) % 360) / 22.5) % 16];
}

/**
 * Center bearing of a 16-wind direction code.
 */
export function dirCenter(dir: string): number {
  const i = DIR16_ORDER.indexOf(dir as any);
  return i < 0 ? 0 : i * 22.5;
}

/**
 * Shortest signed angle (-180°..+180°) to turn from `from` heading to `to` heading.
 */
export function signedDelta(from: number, to: number): number {
  let d = ((to - from + 540) % 360) - 180;
  if (d === -180) d = 180;
  return d;
}

/**
 * Finds the nearest "best" direction to the current heading and calculates turn degrees.
 */
export function bestGuidance(heading: number, best: string[]): { dir: string; delta: number } | null {
  if (!best?.length) return null;
  let chosen: { dir: string; delta: number } | null = null;
  for (const d of best) {
    const delta = signedDelta(heading, dirCenter(d));
    if (!chosen || Math.abs(delta) < Math.abs(chosen.delta)) {
      chosen = { dir: d, delta };
    }
  }
  return chosen;
}

/**
 * Resolves the active VastuPada from a heading bearing.
 */
export function activePada(degree: number, padas: VastuPada[] = VASTU_PADAS): VastuPada {
  const idx = padaIndexForDegree(degree);
  return padas[idx] || padas[0];
}

