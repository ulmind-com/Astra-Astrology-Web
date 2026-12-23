"use client";

import { Calendar, Clock } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Shared Kundli-style Birth / Event Date Input (`dd / mm / yyyy`)
 * Supports both split `(day, month, year)` props AND ISO string `(value, onChange)`.
 * ------------------------------------------------------------------------- */

export interface KundliDateInputProps {
  /** ISO date string `"YYYY-MM-DD"` (used when split props are omitted). */
  value?: string;
  onChange?: (isoDate: string) => void;
  /** Split field mode (exact match for Kundli / KP / Dasha forms). */
  day?: string;
  month?: string;
  year?: string;
  onDayChange?: (day: string) => void;
  onMonthChange?: (month: string) => void;
  onYearChange?: (year: string) => void;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
  /** Optional class override on inner wrapper. */
  ariaLabelPrefix?: string;
}

function parseIsoDate(iso: string | undefined): { d: string; m: string; y: string } {
  if (!iso) return { d: "", m: "", y: "" };
  const match = iso.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return { d: "", m: "", y: "" };
  return {
    y: match[1],
    m: match[2].padStart(2, "0"),
    d: match[3].padStart(2, "0"),
  };
}

function buildValidIso(dRaw: string, mRaw: string, yRaw: string): string | null {
  if (yRaw.length !== 4 || !mRaw || !dRaw) return null;
  const yNum = Number.parseInt(yRaw, 10);
  const mNum = Number.parseInt(mRaw, 10);
  const dNum = Number.parseInt(dRaw, 10);
  if (
    Number.isNaN(yNum) ||
    Number.isNaN(mNum) ||
    Number.isNaN(dNum) ||
    yNum < 1800 ||
    yNum > 2200 ||
    mNum < 1 ||
    mNum > 12 ||
    dNum < 1 ||
    dNum > 31
  ) {
    return null;
  }
  return `${String(yNum).padStart(4, "0")}-${String(mNum).padStart(2, "0")}-${String(dNum).padStart(2, "0")}`;
}

export function KundliDateInput({
  value,
  onChange,
  day,
  month,
  year,
  onDayChange,
  onMonthChange,
  onYearChange,
  id,
  required = false,
  disabled = false,
  compact = false,
  className,
  ariaLabelPrefix = "Date",
}: KundliDateInputProps) {
  const isSplit =
    day !== undefined ||
    month !== undefined ||
    year !== undefined ||
    onDayChange !== undefined;

  const [draft, setDraft] = React.useState(() => parseIsoDate(value));

  React.useEffect(() => {
    if (isSplit) return;
    const parsed = parseIsoDate(value);
    setDraft((prev) => {
      const currentIso = buildValidIso(prev.d, prev.m, prev.y);
      if (value && currentIso === value) return prev;
      if (!value && !prev.d && !prev.m && !prev.y) return prev;
      if (!value) return { d: "", m: "", y: "" };
      return parsed;
    });
  }, [isSplit, value]);

  const dayRef = React.useRef<HTMLInputElement>(null);
  const monthRef = React.useRef<HTMLInputElement>(null);
  const yearRef = React.useRef<HTMLInputElement>(null);

  const curD = isSplit ? day ?? "" : draft.d;
  const curM = isSplit ? month ?? "" : draft.m;
  const curY = isSplit ? year ?? "" : draft.y;

  const commitDraft = (nextD: string, nextM: string, nextY: string) => {
    if (isSplit) {
      if (nextD !== (day ?? "")) onDayChange?.(nextD);
      if (nextM !== (month ?? "")) onMonthChange?.(nextM);
      if (nextY !== (year ?? "")) onYearChange?.(nextY);
      return;
    }
    setDraft({ d: nextD, m: nextM, y: nextY });
    if (!nextD && !nextM && !nextY) {
      onChange?.("");
      return;
    }
    const iso = buildValidIso(nextD, nextM, nextY);
    if (iso) onChange?.(iso);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text").trim();
    const ymd = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (ymd) {
      e.preventDefault();
      commitDraft(ymd[3].padStart(2, "0"), ymd[2].padStart(2, "0"), ymd[1]);
      return;
    }
    const dmy = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (dmy) {
      e.preventDefault();
      commitDraft(dmy[1].padStart(2, "0"), dmy[2].padStart(2, "0"), dmy[3]);
    }
  };

  return (
    <div
      id={id}
      className={cn(
        "relative border border-stone-200 hover:border-stone-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 bg-white flex items-center gap-2 transition-all shadow-2xs",
        compact ? "rounded-xl px-2.5 py-1.5 min-h-9" : "rounded-2xl px-3 py-2 min-h-11",
        disabled && "opacity-60 pointer-events-none bg-stone-50",
        className,
      )}
    >
      <Calendar className={cn("text-stone-400 shrink-0", compact ? "size-3.5" : "size-4")} />
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1.45fr] gap-1 flex-1 items-center min-w-0">
        <input
          ref={dayRef}
          type="text"
          inputMode="numeric"
          maxLength={2}
          required={required}
          disabled={disabled}
          value={curD}
          aria-label={`${ariaLabelPrefix} day`}
          onPaste={handlePaste}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
            commitDraft(digits, curM, curY);
            if (digits.length === 2) monthRef.current?.focus();
          }}
          placeholder="dd"
          className={cn(
            "w-full min-w-[24px] text-center font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400",
            compact ? "text-xs" : "text-xs sm:text-sm",
          )}
        />
        <span className="text-stone-300 select-none font-bold">/</span>
        <input
          ref={monthRef}
          type="text"
          inputMode="numeric"
          maxLength={2}
          required={required}
          disabled={disabled}
          value={curM}
          aria-label={`${ariaLabelPrefix} month`}
          onPaste={handlePaste}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !curM) dayRef.current?.focus();
          }}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
            commitDraft(curD, digits, curY);
            if (digits.length === 2) yearRef.current?.focus();
          }}
          placeholder="mm"
          className={cn(
            "w-full min-w-[24px] text-center font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400",
            compact ? "text-xs" : "text-xs sm:text-sm",
          )}
        />
        <span className="text-stone-300 select-none font-bold">/</span>
        <input
          ref={yearRef}
          type="text"
          inputMode="numeric"
          maxLength={4}
          required={required}
          disabled={disabled}
          value={curY}
          aria-label={`${ariaLabelPrefix} year`}
          onPaste={handlePaste}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !curY) monthRef.current?.focus();
          }}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
            commitDraft(curD, curM, digits);
          }}
          placeholder="yyyy"
          className={cn(
            "w-full min-w-[40px] text-center font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400",
            compact ? "text-xs" : "text-xs sm:text-sm",
          )}
        />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Shared Kundli-style Birth / Event Time Input (`HH : MM (: SS) [AM/PM]`)
 * Supports both split `(hour, minute, second?, period)` props AND 24h string `(value, onChange)`.
 * ------------------------------------------------------------------------- */

export interface KundliTimeInputProps {
  /** 24-hour time string `"HH:MM"` or `"HH:MM:SS"` (used when split props are omitted). */
  value?: string;
  onChange?: (time24: string) => void;
  /** Split 12-hour fields (exact match for Kundli / KP / Dasha forms). */
  hour?: string;
  minute?: string;
  second?: string;
  period?: "AM" | "PM";
  onHourChange?: (hour: string) => void;
  onMinuteChange?: (minute: string) => void;
  onSecondChange?: (second: string) => void;
  onPeriodChange?: (period: "AM" | "PM") => void;
  /** Show seconds field (`SS`). Defaults to true when `second` prop passed or string has `:SS`. */
  showSeconds?: boolean;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
  ariaLabelPrefix?: string;
}

function parse24hTime(raw: string | undefined): {
  h: string;
  m: string;
  s: string;
  p: "AM" | "PM";
} {
  if (!raw) return { h: "", m: "", s: "", p: "PM" };
  const ampmMatch = raw.trim().match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?\s*(AM|PM)$/i);
  if (ampmMatch) {
    return {
      h: String(Math.min(12, Math.max(1, Number.parseInt(ampmMatch[1], 10) || 12))).padStart(2, "0"),
      m: String(Math.min(59, Math.max(0, Number.parseInt(ampmMatch[2], 10) || 0))).padStart(2, "0"),
      s: ampmMatch[3] ? String(Math.min(59, Math.max(0, Number.parseInt(ampmMatch[3], 10) || 0))).padStart(2, "0") : "00",
      p: ampmMatch[4].toUpperCase() as "AM" | "PM",
    };
  }
  const m24 = raw.trim().match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (!m24) return { h: "", m: "", s: "", p: "PM" };
  const h24 = Math.min(23, Math.max(0, Number.parseInt(m24[1], 10) || 0));
  const min = Math.min(59, Math.max(0, Number.parseInt(m24[2], 10) || 0));
  const sec = m24[3] ? Math.min(59, Math.max(0, Number.parseInt(m24[3], 10) || 0)) : 0;
  const p: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    h: String(h12).padStart(2, "0"),
    m: String(min).padStart(2, "0"),
    s: String(sec).padStart(2, "0"),
    p,
  };
}

function to24hString(
  hRaw: string,
  mRaw: string,
  sRaw: string,
  p: "AM" | "PM",
  includeSeconds: boolean,
): string | null {
  if (!hRaw) return null;
  const h12 = Number.parseInt(hRaw, 10);
  const min = mRaw ? Number.parseInt(mRaw, 10) : 0;
  const sec = sRaw ? Number.parseInt(sRaw, 10) : 0;
  if (Number.isNaN(h12) || Number.isNaN(min) || Number.isNaN(sec)) return null;
  if (h12 < 1 || h12 > 12 || min < 0 || min > 59 || sec < 0 || sec > 59) return null;
  let h24 = h12 % 12;
  if (p === "PM") h24 += 12;
  const base = `${String(h24).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
  return includeSeconds ? `${base}:${String(sec).padStart(2, "0")}` : base;
}

export function KundliTimeInput({
  value,
  onChange,
  hour,
  minute,
  second,
  period,
  onHourChange,
  onMinuteChange,
  onSecondChange,
  onPeriodChange,
  showSeconds,
  id,
  required = false,
  disabled = false,
  compact = false,
  className,
  ariaLabelPrefix = "Time",
}: KundliTimeInputProps) {
  const isSplit =
    hour !== undefined ||
    minute !== undefined ||
    onHourChange !== undefined;

  const hasSec = showSeconds ?? (isSplit ? onSecondChange !== undefined || second !== undefined : true);

  const [draft, setDraft] = React.useState(() => parse24hTime(value));

  React.useEffect(() => {
    if (isSplit) return;
    const parsed = parse24hTime(value);
    setDraft((prev) => {
      const current24 = to24hString(prev.h, prev.m, prev.s, prev.p, Boolean(value && value.split(":").length === 3));
      if (value && current24 === value) return prev;
      if (!value && !prev.h && !prev.m) return prev;
      if (!value) return { h: "", m: "", s: "", p: prev.p };
      return parsed;
    });
  }, [isSplit, value]);

  const hourRef = React.useRef<HTMLInputElement>(null);
  const minRef = React.useRef<HTMLInputElement>(null);
  const secRef = React.useRef<HTMLInputElement>(null);

  const curH = isSplit ? hour ?? "" : draft.h;
  const curM = isSplit ? minute ?? "" : draft.m;
  const curS = isSplit ? second ?? "" : draft.s;
  const curP = isSplit ? period ?? "PM" : draft.p;

  const commit = (nh: string, nm: string, ns: string, np: "AM" | "PM") => {
    if (isSplit) {
      if (nh !== (hour ?? "")) onHourChange?.(nh);
      if (nm !== (minute ?? "")) onMinuteChange?.(nm);
      if (hasSec && ns !== (second ?? "")) onSecondChange?.(ns);
      if (period === undefined || np !== period) onPeriodChange?.(np);
      return;
    }
    setDraft({ h: nh, m: nm, s: ns, p: np });
    if (!nh && !nm) {
      onChange?.("");
      return;
    }
    const wantSec = Boolean(value && value.split(":").length === 3);
    const out = to24hString(nh, nm || "00", ns || "00", np, wantSec);
    if (out) onChange?.(out);
  };

  return (
    <div
      id={id}
      className={cn(
        "relative border border-stone-200 hover:border-stone-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20 bg-white flex items-center gap-2 transition-all shadow-2xs",
        compact ? "rounded-xl px-2.5 py-1.5 min-h-9" : "rounded-2xl px-3 py-2 min-h-11",
        disabled && "opacity-60 pointer-events-none bg-stone-50",
        className,
      )}
    >
      <Clock className={cn("text-stone-400 shrink-0", compact ? "size-3.5" : "size-4")} />
      <div
        className={cn(
          "grid gap-1 flex-1 items-center min-w-0",
          hasSec
            ? "grid-cols-[1fr_auto_1fr_auto_1fr_auto]"
            : "grid-cols-[1fr_auto_1fr_auto]",
        )}
      >
        <input
          ref={hourRef}
          type="text"
          inputMode="numeric"
          maxLength={2}
          required={required}
          disabled={disabled}
          value={curH}
          aria-label={`${ariaLabelPrefix} hour`}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
            commit(digits, curM, curS, curP);
            if (digits.length === 2) minRef.current?.focus();
          }}
          placeholder="HH"
          className={cn(
            "w-full min-w-[24px] text-center font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400",
            compact ? "text-xs" : "text-xs sm:text-sm",
          )}
        />
        <span className="text-stone-300 select-none font-bold">:</span>
        <input
          ref={minRef}
          type="text"
          inputMode="numeric"
          maxLength={2}
          disabled={disabled}
          value={curM}
          aria-label={`${ariaLabelPrefix} minute`}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !curM) hourRef.current?.focus();
          }}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
            commit(curH, digits, curS, curP);
            if (hasSec && digits.length === 2) secRef.current?.focus();
          }}
          placeholder="MM"
          className={cn(
            "w-full min-w-[24px] text-center font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400",
            compact ? "text-xs" : "text-xs sm:text-sm",
          )}
        />
        {hasSec && (
          <>
            <span className="text-stone-300 select-none font-bold">:</span>
            <input
              ref={secRef}
              type="text"
              inputMode="numeric"
              maxLength={2}
              disabled={disabled}
              value={curS}
              aria-label={`${ariaLabelPrefix} second`}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !curS) minRef.current?.focus();
              }}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
                commit(curH, curM, digits, curP);
              }}
              placeholder="SS"
              className={cn(
                "w-full min-w-[24px] text-center font-semibold text-stone-900 bg-transparent outline-none placeholder:text-stone-400",
                compact ? "text-xs" : "text-xs sm:text-sm",
              )}
            />
          </>
        )}
        <select
          aria-label={`${ariaLabelPrefix} AM or PM`}
          disabled={disabled}
          value={curP}
          onChange={(e) => commit(curH, curM, curS, e.target.value as "AM" | "PM")}
          className={cn(
            "text-center font-bold text-stone-800 bg-stone-100 rounded-lg py-1 px-2 outline-none cursor-pointer",
            compact ? "text-[11px]" : "text-xs",
          )}
        >
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </select>
      </div>
    </div>
  );
}
