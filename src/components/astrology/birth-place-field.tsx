"use client";

/**
 * Birth-place field with inline geocoding and exact timezone resolution.
 *
 * The birth place used to be a plain text input. Typing a city did nothing: the
 * coordinates only changed if you noticed a separate Map button, searched again
 * inside a modal and pressed Apply. Anyone who simply typed "Delhi" and pressed
 * Calculate got a chart cast for the hard-coded Kolkata default, which moves the
 * ascendant by about seven degrees and silently changes every house placement.
 *
 * This field geocodes as you type, and nothing can be submitted until a real place
 * has been chosen. Each suggestion carries the IANA timezone its coordinates fall
 * in, resolved at the birth date, so Dhaka gets +06:00 rather than Indian Standard
 * Time and a 1900 Kolkata birth gets +05:21:10 rather than +05:30.
 */

import * as React from "react";
import { Check, Clock, Globe2, Loader2, MapPin, Navigation, RefreshCw, Search, X } from "lucide-react";
import { astrologyApi } from "@/lib/api";
import { getClientApiBase } from "@/lib/env";
import type { AstrologyLanguage, GeoSearchResult } from "@/types";

export interface SelectedPlace {
  place: string;
  displayName: string;
  latitude: number;
  longitude: number;
  timezoneName: string | null;
  timezoneOffset: number | null;
  timezoneLabel: string | null;
  timezoneAbbreviation: string | null;
  isDst: boolean;
}

interface BirthPlaceFieldProps {
  value: SelectedPlace | null;
  onChange: (place: SelectedPlace | null) => void;
  /** Birth date, so the offset returned is the one in force then. */
  birthDate: { year?: number; month?: number; day?: number };
  language: AstrologyLanguage;
  /** Shown in red when the user has tried to submit without choosing a place. */
  invalid?: boolean;
  id?: string;
}

const COPY = {
  en: {
    placeholder: "Search any city worldwide (e.g. Sydney, Kathmandu, Kolkata)…",
    searching: "Searching worldwide locations…",
    noResults: "No place found. Try a different spelling, or add the state/country (e.g. Sydney, Australia).",
    searchFailed: "Connection is slow or timed out while reaching location server.",
    retry: "Retry search",
    offlineHint: "Showing instant major hubs while server wakes:",
    useMyLocation: "Use my current location",
    clear: "Clear",
    hint: "Pick any city or town worldwide from the list for exact coordinates & timezone.",
    required: "Please choose your birth place from the list.",
    resolving: "Resolving timezone…",
    currentLocation: "Current location",
    locationDenied: "Location permission was denied. Please search for your birth place instead.",
    locationUnsupported: "This browser cannot share a location. Please search instead.",
    tzUnknown: "Timezone could not be determined — set it manually in Advanced settings.",
    dst: "daylight saving in force",
  },
  bn: {
    placeholder: "বিশ্বের যেকোনো শহর খুঁজুন (যেমন: Sydney, Kathmandu, Kolkata)…",
    searching: "বিশ্বব্যাপী স্থান খোঁজা হচ্ছে…",
    noResults: "কোনো স্থান পাওয়া যায়নি। বানান বদলে বা দেশের নাম সহ লিখুন (যেমন: Bharatpur, Nepal)।",
    searchFailed: "সার্ভার থেকে উত্তর আসতে দেরি হচ্ছে বা সংযোগে সমস্যা হয়েছে।",
    retry: "আবার চেষ্টা করুন",
    offlineHint: "সার্ভার চালু হওয়া পর্যন্ত প্রধান শহরগুলো দেখানো হচ্ছে:",
    useMyLocation: "আমার বর্তমান অবস্থান ব্যবহার করুন",
    clear: "মুছে ফেলুন",
    hint: "সঠিক অক্ষাংশ-দ্রাঘিমাংশ ও সময়াঞ্চলের জন্য তালিকা থেকে জন্মস্থান বেছে নিন।",
    required: "অনুগ্রহ করে তালিকা থেকে আপনার জন্মস্থান বেছে নিন।",
    resolving: "সময়াঞ্চল নির্ণয় হচ্ছে…",
    currentLocation: "বর্তমান অবস্থান",
    locationDenied: "অবস্থানের অনুমতি দেওয়া হয়নি। অনুগ্রহ করে জন্মস্থান খুঁজে নিন।",
    locationUnsupported: "এই ব্রাউজার অবস্থান জানাতে পারে না। অনুগ্রহ করে খুঁজে নিন।",
    tzUnknown: "সময়াঞ্চল নির্ণয় করা যায়নি — অ্যাডভান্সড সেটিংসে নিজে বসিয়ে দিন।",
    dst: "ডেলাইট সেভিং চালু ছিল",
  },
  hi: {
    placeholder: "दुनिया भर का कोई भी शहर खोजें (जैसे: Sydney, Kathmandu, Delhi)…",
    searching: "दुनिया भर में स्थान खोज रहे हैं…",
    noResults: "कोई स्थान नहीं मिला। वर्तनी बदलें या राज्य/देश जोड़ें (जैसे: Pokhara, Nepal)।",
    searchFailed: "लोकेशन सर्वर से जुड़ने में समय लग रहा है या नेटवर्क त्रुटि हुई।",
    retry: "पुनः प्रयास करें",
    offlineHint: "सर्वर तैयार होने तक प्रमुख वैश्विक शहर दिखाए जा रहे हैं:",
    useMyLocation: "मेरा वर्तमान स्थान उपयोग करें",
    clear: "हटाएँ",
    hint: "सही अक्षांश-देशांतर व समय क्षेत्र के लिए सूची से जन्म स्थान चुनें।",
    required: "कृपया सूची से अपना जन्म स्थान चुनें।",
    resolving: "समय क्षेत्र निर्धारित हो रहा है…",
    currentLocation: "वर्तमान स्थान",
    locationDenied: "स्थान की अनुमति नहीं मिली। कृपया जन्म स्थान खोजें।",
    locationUnsupported: "यह ब्राउज़र स्थान साझा नहीं कर सकता। कृपया खोजें।",
    tzUnknown: "समय क्षेत्र निर्धारित नहीं हो सका — एडवांस सेटिंग्स में स्वयं भरें।",
    dst: "डेलाइट सेविंग लागू थी",
  },
} as const;

const _GEO_CLIENT_CACHE = new Map<string, GeoSearchResult[]>();
let _didWarmPing = false;

function warmBackendOnce() {
  if (_didWarmPing || typeof window === "undefined") return;
  _didWarmPing = true;
  fetch(`${getClientApiBase()}/ping`, { method: "GET", keepalive: true }).catch(() => {
    // Non-critical pre-warm ping
  });
}

const OFFLINE_MAJOR_HUBS: GeoSearchResult[] = [
  { display_name: "Sydney, New South Wales, Australia", place: "Sydney", city: "Sydney", state: "New South Wales", country: "Australia", latitude: -33.8688, longitude: 151.2093, timezone_name: "Australia/Sydney", timezone: 10.0, timezone_label: "UTC+10:00", timezone_abbreviation: "AEST", is_dst: false },
  { display_name: "Melbourne, Victoria, Australia", place: "Melbourne", city: "Melbourne", state: "Victoria", country: "Australia", latitude: -37.8136, longitude: 144.9631, timezone_name: "Australia/Melbourne", timezone: 10.0, timezone_label: "UTC+10:00", timezone_abbreviation: "AEST", is_dst: false },
  { display_name: "Brisbane, Queensland, Australia", place: "Brisbane", city: "Brisbane", state: "Queensland", country: "Australia", latitude: -27.4698, longitude: 153.0251, timezone_name: "Australia/Brisbane", timezone: 10.0, timezone_label: "UTC+10:00", timezone_abbreviation: "AEST", is_dst: false },
  { display_name: "Perth, Western Australia, Australia", place: "Perth", city: "Perth", state: "Western Australia", country: "Australia", latitude: -31.9505, longitude: 115.8605, timezone_name: "Australia/Perth", timezone: 8.0, timezone_label: "UTC+08:00", timezone_abbreviation: "AWST", is_dst: false },
  { display_name: "Adelaide, South Australia, Australia", place: "Adelaide", city: "Adelaide", state: "South Australia", country: "Australia", latitude: -34.9285, longitude: 138.6007, timezone_name: "Australia/Adelaide", timezone: 9.5, timezone_label: "UTC+09:30", timezone_abbreviation: "ACST", is_dst: false },
  { display_name: "Kathmandu, Bagmati Province, Nepal", place: "Kathmandu", city: "Kathmandu", state: "Bagmati Province", country: "Nepal", latitude: 27.7172, longitude: 85.324, timezone_name: "Asia/Kathmandu", timezone: 5.75, timezone_label: "UTC+05:45", timezone_abbreviation: "+0545", is_dst: false },
  { display_name: "Pokhara, Gandaki Pradesh, Nepal", place: "Pokhara", city: "Pokhara", state: "Gandaki Pradesh", country: "Nepal", latitude: 28.2096, longitude: 83.9856, timezone_name: "Asia/Kathmandu", timezone: 5.75, timezone_label: "UTC+05:45", timezone_abbreviation: "+0545", is_dst: false },
  { display_name: "Lalitpur (Patan), Bagmati Province, Nepal", place: "Lalitpur (Patan)", city: "Lalitpur", state: "Bagmati Province", country: "Nepal", latitude: 27.6644, longitude: 85.3188, timezone_name: "Asia/Kathmandu", timezone: 5.75, timezone_label: "UTC+05:45", timezone_abbreviation: "+0545", is_dst: false },
  { display_name: "Bharatpur (Chitwan), Bagmati Province, Nepal", place: "Bharatpur (Chitwan)", city: "Bharatpur", state: "Bagmati Province", country: "Nepal", latitude: 27.6833, longitude: 84.4333, timezone_name: "Asia/Kathmandu", timezone: 5.75, timezone_label: "UTC+05:45", timezone_abbreviation: "+0545", is_dst: false },
  { display_name: "Biratnagar, Koshi Province, Nepal", place: "Biratnagar", city: "Biratnagar", state: "Koshi Province", country: "Nepal", latitude: 26.4525, longitude: 87.2718, timezone_name: "Asia/Kathmandu", timezone: 5.75, timezone_label: "UTC+05:45", timezone_abbreviation: "+0545", is_dst: false },
  { display_name: "Kolkata, West Bengal, India", place: "Kolkata", city: "Kolkata", state: "West Bengal", country: "India", latitude: 22.5726, longitude: 88.3639, timezone_name: "Asia/Kolkata", timezone: 5.5, timezone_label: "UTC+05:30", timezone_abbreviation: "IST", is_dst: false },
  { display_name: "New Delhi, Delhi, India", place: "New Delhi", city: "New Delhi", state: "Delhi", country: "India", latitude: 28.6139, longitude: 77.209, timezone_name: "Asia/Kolkata", timezone: 5.5, timezone_label: "UTC+05:30", timezone_abbreviation: "IST", is_dst: false },
  { display_name: "Mumbai, Maharashtra, India", place: "Mumbai", city: "Mumbai", state: "Maharashtra", country: "India", latitude: 19.076, longitude: 72.8777, timezone_name: "Asia/Kolkata", timezone: 5.5, timezone_label: "UTC+05:30", timezone_abbreviation: "IST", is_dst: false },
  { display_name: "Dhaka, Bangladesh", place: "Dhaka", city: "Dhaka", state: "Dhaka Division", country: "Bangladesh", latitude: 23.8103, longitude: 90.4125, timezone_name: "Asia/Dhaka", timezone: 6.0, timezone_label: "UTC+06:00", timezone_abbreviation: "+06", is_dst: false },
  { display_name: "London, United Kingdom", place: "London", city: "London", state: "England", country: "United Kingdom", latitude: 51.5074, longitude: -0.1278, timezone_name: "Europe/London", timezone: 0.0, timezone_label: "UTC+00:00", timezone_abbreviation: "GMT", is_dst: false },
  { display_name: "New York, United States", place: "New York", city: "New York", state: "New York", country: "United States", latitude: 40.7128, longitude: -74.006, timezone_name: "America/New_York", timezone: -5.0, timezone_label: "UTC-05:00", timezone_abbreviation: "EST", is_dst: false },
  { display_name: "Dubai, United Arab Emirates", place: "Dubai", city: "Dubai", state: "Dubai", country: "United Arab Emirates", latitude: 25.2048, longitude: 55.2708, timezone_name: "Asia/Dubai", timezone: 4.0, timezone_label: "UTC+04:00", timezone_abbreviation: "+04", is_dst: false },
  { display_name: "Singapore, Singapore", place: "Singapore", city: "Singapore", state: "Singapore", country: "Singapore", latitude: 1.3521, longitude: 103.8198, timezone_name: "Asia/Singapore", timezone: 8.0, timezone_label: "UTC+08:00", timezone_abbreviation: "+08", is_dst: false },
];

function matchOfflineHubs(rawQuery: string): GeoSearchResult[] {
  const q = rawQuery.trim().toLowerCase().replace(/,/g, " ");
  if (q.length < 2) return [];
  return OFFLINE_MAJOR_HUBS.filter((h) => h.display_name.toLowerCase().includes(q)).slice(0, 6);
}

function formatCoordinate(value: number, isLatitude: boolean) {
  const direction = isLatitude ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";
  const absolute = Math.abs(value);
  const degrees = Math.floor(absolute);
  const minutes = Math.round((absolute - degrees) * 60);
  return `${degrees}°${String(minutes).padStart(2, "0")}′ ${direction}`;
}

function toNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function offsetLabel(hours: number): string {
  const sign = hours < 0 ? "-" : "+";
  const total = Math.round(Math.abs(hours) * 60);
  return `UTC${sign}${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * The birth place saved on a profile, as a selection for this field. Returns
 * null unless the profile has real coordinates: a name alone must be searched
 * again, never cast against a default city.
 */
export function placeFromSavedBirth(
  birth: Record<string, unknown> | null | undefined,
): SelectedPlace | null {
  if (!birth) return null;
  const latitude = toNumber(birth.latitude);
  const longitude = toNumber(birth.longitude);
  if (latitude === null || longitude === null) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  const place = String(
    birth.place ||
      [birth.city, birth.state, birth.country].filter(Boolean).join(", ") ||
      "",
  ).trim();
  if (!place) return null;
  const zone =
    typeof birth.timezone_name === "string" && birth.timezone_name
      ? birth.timezone_name
      : typeof birth.timezone === "string" && toNumber(birth.timezone) === null
        ? birth.timezone
        : null;
  const offset = toNumber(birth.timezone_offset) ?? toNumber(birth.timezone);
  return {
    place,
    displayName: place,
    latitude,
    longitude,
    timezoneName: zone,
    timezoneOffset: offset,
    timezoneLabel: offset !== null ? offsetLabel(offset) : null,
    timezoneAbbreviation: null,
    isDst: false,
  };
}

function toSelected(item: GeoSearchResult): SelectedPlace {
  return {
    place: item.place || item.city || item.display_name.split(",")[0] || item.display_name,
    displayName: item.display_name,
    latitude: item.latitude,
    longitude: item.longitude,
    timezoneName: item.timezone_name ?? null,
    timezoneOffset: item.timezone ?? null,
    timezoneLabel: item.timezone_label ?? null,
    timezoneAbbreviation: item.timezone_abbreviation ?? null,
    isDst: Boolean(item.is_dst),
  };
}

export function BirthPlaceField({
  value,
  onChange,
  birthDate,
  language,
  invalid = false,
  id = "birth-place",
}: BirthPlaceFieldProps) {
  const copy = COPY[language] ?? COPY.en;

  const [query, setQuery] = React.useState(value?.place ?? "");
  const [results, setResults] = React.useState<GeoSearchResult[]>([]);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [searched, setSearched] = React.useState(false);
  const [searchError, setSearchError] = React.useState<string | null>(null);
  const [usingFallbackHubs, setUsingFallbackHubs] = React.useState(false);
  const [retryNonce, setRetryNonce] = React.useState(0);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [locating, setLocating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    warmBackendOnce();
  }, []);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listboxId = `${id}-listbox`;

  // A request that resolves after the user has typed further must not overwrite
  // newer results, so each search carries a sequence number.
  const requestSeq = React.useRef(0);

  // Keep the visible text in step when the parent resets or prefills the field.
  // Adjusted during render rather than in an effect, so there is no second render
  // pass showing the stale text first.
  const externalPlace = value?.place ?? "";
  const [lastExternalPlace, setLastExternalPlace] = React.useState(externalPlace);
  if (externalPlace !== lastExternalPlace) {
    setLastExternalPlace(externalPlace);
    setQuery(externalPlace);
  }

  const trimmedQuery = query.trim();
  // Nothing to search for while the box still holds the place already chosen,
  // otherwise selecting a suggestion would immediately search for it again.
  const shouldSearch = trimmedQuery.length >= 2 && trimmedQuery !== externalPlace;
  // Derived rather than stored, so no state has to be cleared when the query
  // becomes unsearchable.
  const visibleResults = shouldSearch ? results : [];

  // The birth date arrives as a fresh object literal on every parent render, so the
  // primitives are what the effect depends on. Depending on the object itself would
  // restart the debounce on every render and the search could never fire.
  const { year: birthYear, month: birthMonth, day: birthDay } = birthDate;

  React.useEffect(() => {
    if (!shouldSearch) return;

    const cacheKey = `${trimmedQuery.toLowerCase()}|${birthYear ?? ""}|${birthMonth ?? ""}|${birthDay ?? ""}`;
    const cached = _GEO_CLIENT_CACHE.get(cacheKey);
    const delay = cached && retryNonce === 0 ? 0 : 260;

    const seq = ++requestSeq.current;
    const timer = setTimeout(async () => {
      if (cached && retryNonce === 0) {
        if (seq !== requestSeq.current) return;
        setResults(cached);
        setSearchError(null);
        setUsingFallbackHubs(false);
        setSearched(true);
        setActiveIndex(cached.length > 0 ? 0 : -1);
        setOpen(true);
        return;
      }

      setLoading(true);
      setSearchError(null);
      setUsingFallbackHubs(false);
      try {
        const found = await astrologyApi.geoSearch(trimmedQuery, {
          year: birthYear,
          month: birthMonth,
          day: birthDay,
        });
        if (seq !== requestSeq.current) return;
        const list = found ?? [];
        if (list.length > 0) {
          _GEO_CLIENT_CACHE.set(cacheKey, list);
        }
        setResults(list);
        setActiveIndex(list.length > 0 ? 0 : -1);
        setOpen(true);
      } catch {
        if (seq !== requestSeq.current) return;
        const offline = matchOfflineHubs(trimmedQuery);
        setResults(offline);
        setUsingFallbackHubs(offline.length > 0);
        setSearchError(copy.searchFailed);
        setActiveIndex(offline.length > 0 ? 0 : -1);
        setOpen(true);
      } finally {
        if (seq === requestSeq.current) {
          setLoading(false);
          setSearched(true);
        }
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [trimmedQuery, shouldSearch, birthYear, birthMonth, birthDay, retryNonce, copy.searchFailed]);

  // Close on an outside click so the dropdown never traps the page.
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [open]);

  const select = React.useCallback(
    (item: GeoSearchResult) => {
      const selected = toSelected(item);
      onChange(selected);
      setQuery(selected.place);
      setOpen(false);
      setResults([]);
      setSearchError(null);
      setUsingFallbackHubs(false);
      setActiveIndex(-1);
      setError(null);
    },
    [onChange],
  );

  const clear = () => {
    onChange(null);
    setQuery("");
    setResults([]);
    setSearchError(null);
    setUsingFallbackHubs(false);
    setOpen(false);
    setError(null);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!open || visibleResults.length === 0) {
      if (event.key === "ArrowDown" && visibleResults.length > 0) setOpen(true);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % visibleResults.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i - 1 + visibleResults.length) % visibleResults.length);
    } else if (event.key === "Enter") {
      // Only intercept Enter while a suggestion is highlighted, so Enter still
      // submits the form once a place has been chosen.
      if (activeIndex >= 0 && visibleResults[activeIndex]) {
        event.preventDefault();
        select(visibleResults[activeIndex]);
      }
    } else if (event.key === "Tab" && activeIndex >= 0 && visibleResults[activeIndex]) {
      select(visibleResults[activeIndex]);
    }
  };

  const useCurrentLocation = async () => {
    setLocating(true);
    setError(null);

    const tryGps = (): Promise<{ latitude: number; longitude: number }> => {
      return new Promise((resolve, reject) => {
        if (typeof window === "undefined" || !("geolocation" in navigator)) {
          return reject(new Error("unsupported"));
        }
        navigator.geolocation.getCurrentPosition(
          (pos) =>
            resolve({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            }),
          (err) => reject(err),
          { enableHighAccuracy: false, timeout: 4500, maximumAge: 300000 },
        );
      });
    };

    let coords: { latitude: number; longitude: number } | null = null;
    let placeName: string | null = null;

    try {
      coords = await tryGps();
    } catch {
      // Browser GPS unavailable or denied -> Fallback seamlessly to IP network detection
      try {
        const detected = await astrologyApi.geoDetect();
        if (detected.latitude && detected.longitude) {
          coords = { latitude: detected.latitude, longitude: detected.longitude };
          placeName = detected.city || detected.line1 || detected.display_name?.split(",")[0];
        }
      } catch (e) {
        console.warn("IP location fallback failed:", e);
      }
    }

    if (!coords) {
      setLocating(false);
      setError(copy.locationDenied);
      return;
    }

    try {
      const tz = await astrologyApi.lookupTimezone({
        latitude: coords.latitude,
        longitude: coords.longitude,
        year: birthDate.year || new Date().getFullYear(),
        month: birthDate.month || 1,
        day: birthDate.day || 1,
        hour: 12,
      });

      const label = placeName
        ? `${placeName} (${formatCoordinate(coords.latitude, true)}, ${formatCoordinate(coords.longitude, false)})`
        : `${copy.currentLocation} (${formatCoordinate(coords.latitude, true)}, ${formatCoordinate(coords.longitude, false)})`;

      onChange({
        place: placeName || label,
        displayName: label,
        latitude: coords.latitude,
        longitude: coords.longitude,
        timezoneName: tz?.timezone_name ?? null,
        timezoneOffset: tz?.timezone ?? null,
        timezoneLabel: tz?.timezone_label ?? null,
        timezoneAbbreviation: tz?.timezone_abbreviation ?? null,
        isDst: Boolean(tz?.is_dst),
      });
      setQuery(placeName || label);
      setOpen(false);
    } catch {
      setError(copy.tzUnknown);
    } finally {
      setLocating(false);
    }
  };

  const showEmptyState =
    open && searched && shouldSearch && !loading && !searchError && visibleResults.length === 0;

  return (
    <div className="space-y-2" ref={containerRef}>
      <div className="relative">
        <div
          className={`flex items-center gap-2 rounded-2xl border bg-white px-3 shadow-2xs transition-all focus-within:ring-2 ${
            invalid && !value
              ? "border-rose-400 focus-within:ring-rose-300"
              : "border-border focus-within:border-brand-500 focus-within:ring-brand-400/40"
          }`}
        >
          <Search className="size-4 shrink-0 text-brand-600" aria-hidden />
          <input
            ref={inputRef}
            id={id}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
            }
            aria-invalid={invalid && !value}
            aria-describedby={`${id}-hint`}
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (value) onChange(null);
            }}
            onFocus={() => {
              if (visibleResults.length > 0) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={copy.placeholder}
            className="min-w-0 flex-1 bg-transparent py-3 text-sm font-medium text-foreground outline-hidden placeholder:text-muted-foreground/70"
          />
          {loading && <Loader2 className="size-4 shrink-0 animate-spin text-brand-600" aria-hidden />}
          {!loading && value && (
            <Check className="size-4 shrink-0 text-emerald-600" aria-hidden />
          )}
          {!loading && (query || value) && (
            <button
              type="button"
              onClick={clear}
              aria-label={copy.clear}
              className="shrink-0 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {(open || showEmptyState) && (
          <div
            id={listboxId}
            role="listbox"
            className="absolute z-50 mt-1.5 max-h-72 w-full overflow-y-auto rounded-2xl border border-border bg-white p-1.5 shadow-xl"
          >
            {loading && visibleResults.length === 0 && (
              <p className="flex items-center gap-2 px-3 py-3 text-xs font-medium text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" /> {copy.searching}
              </p>
            )}

            {searchError && (
              <div className="mb-1 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-950">
                <span className="leading-snug">{searchError}</span>
                <button
                  type="button"
                  onClick={() => setRetryNonce((n) => n + 1)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                >
                  <RefreshCw className="size-3" />
                  {copy.retry}
                </button>
              </div>
            )}

            {usingFallbackHubs && visibleResults.length > 0 && (
              <p className="px-3 py-1 text-[11px] font-medium text-muted-foreground">
                {copy.offlineHint}
              </p>
            )}

            {showEmptyState && (
              <p className="px-3 py-3 text-xs font-medium text-muted-foreground">
                {copy.noResults}
              </p>
            )}

            {visibleResults.map((item, index) => {
              const label =
                item.place || item.city || item.display_name.split(",")[0] || item.display_name;
              const rest = item.display_name
                .split(",")
                .slice(1)
                .join(",")
                .trim();
              return (
                <button
                  key={`${item.latitude}-${item.longitude}-${index}`}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => select(item)}
                  className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    index === activeIndex ? "bg-brand-100" : "hover:bg-surface-muted"
                  }`}
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-rose-500" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {label}
                      </span>
                      {item.country && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-700">
                          <Globe2 className="size-2.5 text-stone-500" />
                          {item.country}
                        </span>
                      )}
                    </span>
                    {rest && (
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {rest}
                      </span>
                    )}
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-medium text-muted-foreground">
                      <span className="tabular-nums">
                        {formatCoordinate(item.latitude, true)} ·{" "}
                        {formatCoordinate(item.longitude, false)}
                      </span>
                      {item.timezone_label && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-brand-100 px-1.5 py-0.5 font-semibold text-brand-900">
                          <Clock className="size-2.5" />
                          {item.timezone_label}
                          {item.timezone_abbreviation ? ` ${item.timezone_abbreviation}` : ""}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={locating}
          // "Use my current location" was 19px tall — and it is the control
          // that spares someone typing their birth place by hand.
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-brand-800 transition-colors hover:bg-brand-100 disabled:opacity-60"
        >
          {locating ? (
            <Loader2 className="size-3 animate-spin" />
          ) : (
            <Navigation className="size-3" />
          )}
          {copy.useMyLocation}
        </button>

        {value && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Clock className="size-3 text-brand-600" />
            {value.timezoneName ? (
              <>
                <span className="font-semibold text-foreground">{value.timezoneName}</span>
                {value.timezoneLabel && <span className="tabular-nums">{value.timezoneLabel}</span>}
                {value.isDst && <span className="text-amber-700">· {copy.dst}</span>}
              </>
            ) : value.timezoneLabel ? (
              <span className="tabular-nums">{value.timezoneLabel}</span>
            ) : (
              <span className="text-amber-700">{copy.tzUnknown}</span>
            )}
          </span>
        )}
      </div>

      <p id={`${id}-hint`} className="text-[11px] leading-relaxed text-muted-foreground">
        {invalid && !value ? (
          <span className="font-semibold text-rose-600">{copy.required}</span>
        ) : (
          copy.hint
        )}
      </p>

      {error && <p className="text-[11px] font-semibold text-rose-600">{error}</p>}
    </div>
  );
}
