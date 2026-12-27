import type { AstrologyLanguage } from "@/types";

/**
 * The nine grahas rendered from Solar System Scope textures (CC BY 4.0) and
 * paired with `/planets/planet.html` WebGL 3D shaders.
 */
export const PLANET_IDS = [
  "sun",
  "moon",
  "mars",
  "mercury",
  "jupiter",
  "venus",
  "saturn",
  "rahu",
  "ketu",
] as const;

export type PlanetId = (typeof PLANET_IDS)[number];

export const PLANET_ART: Record<PlanetId, { image: string; disc: number; tint: string }> = {
  sun: { image: "/planets/sun.webp", disc: 0.27, tint: "#ff8a2b" },
  moon: { image: "/planets/moon.webp", disc: 0.44, tint: "#9fb0dd" },
  mars: { image: "/planets/mars.webp", disc: 0.44, tint: "#e2683c" },
  mercury: { image: "/planets/mercury.webp", disc: 0.44, tint: "#a9b6bd" },
  jupiter: { image: "/planets/jupiter.webp", disc: 0.44, tint: "#d99a5b" },
  venus: { image: "/planets/venus.webp", disc: 0.42, tint: "#e6c26a" },
  saturn: { image: "/planets/saturn.webp", disc: 0.21, tint: "#dcbf83" },
  rahu: { image: "/planets/rahu.webp", disc: 0.27, tint: "#7d8ce0" },
  ketu: { image: "/planets/ketu.webp", disc: 0.34, tint: "#d8452a" },
};

const NAMES: Record<PlanetId, Record<AstrologyLanguage, string>> = {
  sun: { en: "Sun", bn: "সূর্য", hi: "सूर्य" },
  moon: { en: "Moon", bn: "চন্দ্র", hi: "चन्द्र" },
  mars: { en: "Mars", bn: "মঙ্গল", hi: "मंगल" },
  mercury: { en: "Mercury", bn: "বুধ", hi: "बुध" },
  jupiter: { en: "Jupiter", bn: "বৃহস্পতি", hi: "बृहस्पति" },
  venus: { en: "Venus", bn: "শুক্র", hi: "शुक्र" },
  saturn: { en: "Saturn", bn: "শনি", hi: "शनि" },
  rahu: { en: "Rahu", bn: "রাহু", hi: "राहु" },
  ketu: { en: "Ketu", bn: "কেতু", hi: "केतु" },
};

export const PLANET_CODES: Record<string, string> = {
  sun: "Su",
  moon: "Mo",
  mars: "Ma",
  mercury: "Me",
  jupiter: "Ju",
  venus: "Ve",
  saturn: "Sa",
  rahu: "Ra",
  ketu: "Ke",
};

export const planetTitle = (id: PlanetId, lang: AstrologyLanguage) => NAMES[id][lang];

export function asPlanetId(raw: string | null | undefined): PlanetId | null {
  const id = (raw ?? "").trim().toLowerCase();
  return (PLANET_IDS as readonly string[]).includes(id) ? (id as PlanetId) : null;
}

export function planetByName(name: string | null | undefined, lang: AstrologyLanguage): PlanetId | null {
  const clean = (name ?? "").split("&")[0].trim().toLowerCase();
  if (!clean) return null;
  return (
    PLANET_IDS.find(
      (id) =>
        id === clean ||
        NAMES[id][lang].toLowerCase() === clean ||
        NAMES[id].en.toLowerCase() === clean ||
        NAMES[id].bn.toLowerCase() === clean ||
        NAMES[id].hi.toLowerCase() === clean,
    ) ?? null
  );
}

const WEEKDAY_LORDS: PlanetId[] = [
  "sun",
  "moon",
  "mars",
  "mercury",
  "jupiter",
  "venus",
  "saturn",
];

export const dayLord = (date = new Date()): PlanetId => WEEKDAY_LORDS[date.getDay()];

export const PLANET_CREDIT = "Solar System Scope, CC BY 4.0";

export const ZODIAC_MEDALLIONS = [
  { id: "aries", icon: "/images/zodiac/medallions/aries.png", names: ["aries", "mesha", "mesh", "মেষ", "मेष"] },
  { id: "taurus", icon: "/images/zodiac/medallions/taurus.png", names: ["taurus", "vrishabha", "rishabha", "vrishabh", "বৃষ", "বৃষভ", "वृष", "वृषभ"] },
  { id: "gemini", icon: "/images/zodiac/medallions/gemini.png", names: ["gemini", "mithuna", "mithun", "মিথুন", "मिथुन"] },
  { id: "cancer", icon: "/images/zodiac/medallions/cancer.png", names: ["cancer", "karka", "kataka", "kark", "কর্কট", "कर्क"] },
  { id: "leo", icon: "/images/zodiac/medallions/leo.png", names: ["leo", "simha", "singh", "সিংহ", "सिंह"] },
  { id: "virgo", icon: "/images/zodiac/medallions/virgo.png", names: ["virgo", "kanya", "কন্যা", "कन्या"] },
  { id: "libra", icon: "/images/zodiac/medallions/libra.png", names: ["libra", "tula", "thula", "তুলা", "तुला"] },
  { id: "scorpio", icon: "/images/zodiac/medallions/scorpio.png", names: ["scorpio", "vrishchika", "vrischika", "vrishchik", "বৃশ্চিক", "वृश्चिक"] },
  { id: "sagittarius", icon: "/images/zodiac/medallions/sagittarius.png", names: ["sagittarius", "dhanu", "dhanus", "ধনু", "धनु"] },
  { id: "capricorn", icon: "/images/zodiac/medallions/capricorn.png", names: ["capricorn", "makara", "makar", "মকর", "मकर"] },
  { id: "aquarius", icon: "/images/zodiac/medallions/aquarius.png", names: ["aquarius", "kumbha", "kumbh", "কুম্ভ", "कुम्भ", "कुंभ"] },
  { id: "pisces", icon: "/images/zodiac/medallions/pisces.png", names: ["pisces", "meena", "meen", "মীন", "मीन"] },
] as const;

export function signIndexOf(name: string | null | undefined): number | null {
  const clean = (name ?? "").trim().toLowerCase();
  if (!clean) return null;
  const idx = ZODIAC_MEDALLIONS.findIndex((z) =>
    z.names.some((n) => clean === n || clean.includes(`(${n})`) || clean.startsWith(`${n} `)),
  );
  return idx >= 0 ? idx : null;
}
