import type { SelectedPlace } from "@/components/astrology/birth-place-field";

/**
 * Birth details handed from the home page's birth bar to /kundli.
 *
 * Session storage rather than the URL: a birth date, time and place are
 * personal data and must never sit in a query string, browser history or an
 * analytics log. The entry is read once and removed, and it expires after ten
 * minutes so a stale tab cannot resurrect it.
 */
export interface KundliPrefill {
  name: string;
  gender: "male" | "female" | "other";
  day: number;
  month: number;
  year: number;
  /** null when the birth time is not known; the Kundli page then uses noon. */
  time: { hour: number; minute: number; period: "AM" | "PM" } | null;
  place: SelectedPlace | null;
}

const KEY = "divinlink_kundli_prefill";
const RASHI_KEY = "divinlink_rashi_prefill";
const MATCHING_KEY = "divinlink_matching_prefill";
const TTL_MS = 10 * 60 * 1000;

function saveStoragePrefill(storageKey: string, data: KundliPrefill): void {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* storage unavailable: the target form simply starts empty */
  }
}

function takeStoragePrefill(storageKey: string): KundliPrefill | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return null;
    sessionStorage.removeItem(storageKey);
    const parsed = JSON.parse(raw) as { at: number; data: KundliPrefill };
    if (!parsed?.data || Date.now() - parsed.at > TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

export function saveKundliPrefill(data: KundliPrefill): void {
  saveStoragePrefill(KEY, data);
}

export function takeKundliPrefill(): KundliPrefill | null {
  return takeStoragePrefill(KEY);
}

export function saveRashiPrefill(data: KundliPrefill): void {
  saveStoragePrefill(RASHI_KEY, data);
}

export function takeRashiPrefill(): KundliPrefill | null {
  return takeStoragePrefill(RASHI_KEY);
}

export function saveMatchingPrefill(data: KundliPrefill): void {
  saveStoragePrefill(MATCHING_KEY, data);
}

export function takeMatchingPrefill(): KundliPrefill | null {
  return takeStoragePrefill(MATCHING_KEY);
}
