"use client";

import * as React from "react";
import { Search, MapPin, Check, Loader2, Navigation, Globe2, RefreshCw } from "lucide-react";
import { Modal, Button } from "@/components/ui";
import { astrologyApi } from "@/lib/api";
import type { GeoSearchResult } from "@/types";

interface LocationPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (location: {
    place: string;
    latitude: number;
    longitude: number;
    timezone: number;
    timezoneName?: string | null;
  }) => void;
  currentPlace?: string;
  currentLat?: number | null;
  currentLon?: number | null;
  birthDate?: { year?: number; month?: number; day?: number };
}

export function LocationPickerModal({
  open,
  onClose,
  onSelect,
  currentPlace = "",
  currentLat,
  currentLon,
  birthDate,
}: LocationPickerModalProps) {
  const [searchQuery, setSearchQuery] = React.useState(currentPlace);
  const [loading, setLoading] = React.useState(false);
  const [searchError, setSearchError] = React.useState<string | null>(null);
  const [retryNonce, setRetryNonce] = React.useState(0);
  const [results, setResults] = React.useState<GeoSearchResult[]>([]);
  const [selectedLocation, setSelectedLocation] = React.useState<{
    place: string;
    latitude: number;
    longitude: number;
    timezone: number;
    timezoneName?: string | null;
  } | null>(
    currentLat && currentLon
      ? {
          place: currentPlace || "Selected Location",
          latitude: currentLat,
          longitude: currentLon,
          timezone: 5.5,
        }
      : null,
  );

  const birthYear = birthDate?.year;
  const birthMonth = birthDate?.month;
  const birthDay = birthDate?.day;

  // Debounced search for places
  React.useEffect(() => {
    const q = searchQuery.trim();
    if (!q || q.length < 2) {
      setResults([]);
      setSearchError(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setSearchError(null);
      try {
        const res = await astrologyApi.geoSearch(q, {
          year: birthYear,
          month: birthMonth,
          day: birthDay,
        });
        if (!cancelled) setResults(res || []);
      } catch {
        if (!cancelled) {
          setResults([]);
          setSearchError("Could not reach location server. Check your connection and retry.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, birthYear, birthMonth, birthDay, retryNonce]);

  const handleApply = () => {
    if (selectedLocation) {
      onSelect(selectedLocation);
      onClose();
    }
  };

  const handleUseCurrentLocation = async () => {
    setLoading(true);
    setSearchError(null);

    const tryGps = (): Promise<{ lat: number; lon: number }> => {
      return new Promise((resolve, reject) => {
        if (typeof window === "undefined" || !("geolocation" in navigator)) {
          return reject(new Error("unsupported"));
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
          (err) => reject(err),
          { enableHighAccuracy: false, timeout: 4500, maximumAge: 300000 },
        );
      });
    };

    let lat: number | null = null;
    let lon: number | null = null;
    let name = "Current Location";

    try {
      const pos = await tryGps();
      lat = pos.lat;
      lon = pos.lon;
    } catch {
      try {
        const detected = await astrologyApi.geoDetect();
        if (detected.latitude && detected.longitude) {
          lat = detected.latitude;
          lon = detected.longitude;
          name = detected.city || detected.line1 || "Current Location";
        }
      } catch (e) {
        console.warn("IP detect fallback failed:", e);
      }
    }

    if (lat != null && lon != null) {
      let tz = -new Date().getTimezoneOffset() / 60;
      let tzName: string | null = null;
      try {
        const resolved = await astrologyApi.lookupTimezone({
          latitude: lat,
          longitude: lon,
          year: birthYear || new Date().getFullYear(),
          month: birthMonth || 1,
          day: birthDay || 1,
          hour: 12,
        });
        if (resolved?.timezone != null) tz = resolved.timezone;
        tzName = resolved?.timezone_name ?? null;
      } catch {
        // Keep browser offset fallback
      }
      setSelectedLocation({
        place: `${name} (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`,
        latitude: lat,
        longitude: lon,
        timezone: tz,
        timezoneName: tzName,
      });
    } else {
      setSearchError("Unable to detect current location. Search by city name above.");
    }
    setLoading(false);
  };

  // Convert decimal to deg/min/dir for preview
  const formatCoord = (val: number, isLat: boolean) => {
    const dir = isLat ? (val >= 0 ? "N" : "S") : val >= 0 ? "E" : "W";
    const absVal = Math.abs(val);
    const deg = Math.floor(absVal);
    const min = Math.round((absVal - deg) * 60);
    return `${deg}° ${min}' ${dir}`;
  };

  return (
    <Modal open={open} onClose={onClose} title="Select Birth Place" size="md">
      <div className="space-y-4 pt-1">
        <p className="text-xs text-muted-foreground">
          Search your city or place of birth to accurately compute exact astronomical latitude, longitude, and timezone offset.
        </p>

        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search city, town, district, or country (e.g. Kolkata, Mumbai, London)..."
            className="w-full rounded-xl border border-border bg-card pl-9 pr-9 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-hidden focus:ring-1 focus:ring-brand-500 shadow-2xs"
          />
          {loading && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-brand-600 animate-spin" />
          )}
        </div>

        {/* Current Location button */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
          >
            <Navigation className="size-3.5" />
            <span>Use My Current GPS Location</span>
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
          {searchError && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-950">
              <span>{searchError}</span>
              <button
                type="button"
                onClick={() => setRetryNonce((n) => n + 1)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
              >
                <RefreshCw className="size-3" />
                Retry
              </button>
            </div>
          )}

          {results.length > 0 ? (
            results.map((item, idx) => {
              const isSelected =
                selectedLocation?.latitude === item.latitude &&
                selectedLocation?.longitude === item.longitude;
              return (
                <button
                  key={`${item.latitude}-${item.longitude}-${idx}`}
                  type="button"
                  onClick={() =>
                    setSelectedLocation({
                      place: item.place || item.city || item.display_name.split(",")[0] || item.display_name,
                      latitude: item.latitude,
                      longitude: item.longitude,
                      timezone: item.timezone ?? 0,
                      timezoneName: item.timezone_name ?? null,
                    })
                  }
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 text-xs ${
                    isSelected
                      ? "border-brand-500 bg-brand-500/10 text-foreground ring-1 ring-brand-500/30"
                      : "border-border/70 bg-card hover:bg-surface-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <MapPin className="size-4 shrink-0 text-brand-600 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-foreground truncate">{item.display_name}</p>
                      {item.country && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          <Globe2 className="size-2.5" />
                          {item.country}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Lat: {formatCoord(item.latitude, true)} · Lon: {formatCoord(item.longitude, false)} · {item.timezone_label ?? `UTC${(item.timezone ?? 0) >= 0 ? "+" : ""}${item.timezone ?? "?"}h`}
                    </p>
                  </div>
                  {isSelected && <Check className="size-4 text-brand-600 shrink-0 mt-0.5" />}
                </button>
              );
            })
          ) : searchQuery.trim().length >= 2 && !loading && !searchError ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              No matching locations found. Try typing city and country name (e.g. Sydney, Australia).
            </div>
          ) : (
            <div className="rounded-xl border border-border/60 bg-surface-muted/30 p-4 text-center text-xs text-muted-foreground">
              Type at least 2 characters above to search across worldwide cities (Australia, Nepal, India &amp; globally).
            </div>
          )}
        </div>

        {/* Selected Coordinates Preview Card */}
        {selectedLocation && (
          <div className="rounded-xl border border-brand-500/20 bg-brand-500/[0.04] p-3.5 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <MapPin className="size-3.5 text-brand-600" />
                <span>Selected: {selectedLocation.place}</span>
              </span>
              <span className="rounded-md bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300">
                UTC{selectedLocation.timezone >= 0 ? "+" : ""}{selectedLocation.timezone}h
              </span>
            </div>
            <div className="flex items-center gap-4 text-muted-foreground text-[11px]">
              <span>Latitude: <strong className="text-foreground">{formatCoord(selectedLocation.latitude, true)}</strong></span>
              <span>Longitude: <strong className="text-foreground">{formatCoord(selectedLocation.longitude, false)}</strong></span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" disabled={!selectedLocation} onClick={handleApply}>
            Apply Location
          </Button>
        </div>
      </div>
    </Modal>
  );
}
