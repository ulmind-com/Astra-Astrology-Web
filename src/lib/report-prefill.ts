import type { SelectedPlace } from "@/components/astrology/birth-place-field";
import type { PersonDraft } from "@/components/reports/person-fields";
import type { ReportLang } from "@/components/reports/report-copy";
import type { NumerologyOptionsInput } from "@/types";

/**
 * Birth details handed from a calculator page (/kundli, /lal-kitab,
 * /kundli-matching, /numerology) into /shop/reports/[slug].
 *
 * Stored in sessionStorage (never URL query params) so personal birth data
 * stays out of browser history and analytics logs, expires after 15 minutes,
 * and is consumed once on arrival at /shop/reports/[slug].
 */
export interface ReportPrefillPayload {
  targetSlug: string;
  person: PersonDraft;
  partner?: PersonDraft | null;
  reportLanguage?: ReportLang;
  options?: NumerologyOptionsInput | null;
}

const KEY = "divinlink_report_prefill_v1";
const TTL_MS = 15 * 60 * 1000;

export function buildSelectedPlaceFallback(params: {
  place?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: number | null;
  timezoneName?: string | null;
}): SelectedPlace | null {
  if (params.latitude == null || params.longitude == null || !params.place) return null;
  return inferPlaceWithTimezone({
    place: params.place,
    displayName: params.place,
    latitude: params.latitude,
    longitude: params.longitude,
    timezoneName: params.timezoneName ?? null,
    timezoneOffset: params.timezone ?? 5.5,
    timezoneLabel: params.timezoneName || "",
    timezoneAbbreviation: null,
    isDst: false,
  });
}

export function inferPlaceWithTimezone(place: SelectedPlace | null): SelectedPlace | null {
  if (!place || !place.place) return null;
  if (place.timezoneName) return place;
  // Recover Asia/Kolkata for Indian coordinates when an older saved profile only stored offset 5.5
  const inIndia =
    place.latitude >= 6 &&
    place.latitude <= 38 &&
    place.longitude >= 68 &&
    place.longitude <= 98 &&
    (place.timezoneOffset === 5.5 || place.timezoneOffset == null);
  if (!inIndia) return place;
  return {
    ...place,
    timezoneName: "Asia/Kolkata",
    timezoneOffset: 5.5,
    timezoneLabel: place.timezoneLabel || "IST (UTC+05:30)",
    timezoneAbbreviation: place.timezoneAbbreviation || "IST",
  };
}

export function saveReportPrefill(payload: ReportPrefillPayload): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), payload }));
  } catch {
    /* private mode or disabled storage: report form starts normally */
  }
}

export function peekReportPrefill(slug: string): ReportPrefillPayload | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; payload: ReportPrefillPayload };
    if (!parsed?.payload || Date.now() - parsed.at > TTL_MS) {
      sessionStorage.removeItem(KEY);
      return null;
    }
    if (parsed.payload.targetSlug && parsed.payload.targetSlug !== slug) {
      return null;
    }
    return parsed.payload;
  } catch {
    return null;
  }
}

export function clearReportPrefill(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export function takeReportPrefill(slug: string): ReportPrefillPayload | null {
  const payload = peekReportPrefill(slug);
  if (payload) clearReportPrefill();
  return payload;
}

export function parseTimeStringsToDraft(
  hourRaw: string,
  minuteRaw: string,
  period: "AM" | "PM",
): { timeKnown: boolean; hour12: number; minute: number; period: "AM" | "PM" } {
  if (!hourRaw.trim()) {
    return { timeKnown: false, hour12: 12, minute: 0, period: "PM" };
  }
  const h = Math.min(12, Math.max(1, parseInt(hourRaw, 10) || 12));
  const m = Math.min(59, Math.max(0, parseInt(minuteRaw, 10) || 0));
  return { timeKnown: true, hour12: h, minute: m, period };
}
