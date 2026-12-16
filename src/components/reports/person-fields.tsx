"use client";

/** One person's birth details for a report order. */

import * as React from "react";
import { Calendar, Clock, Smartphone, User } from "lucide-react";

import { BirthPlaceField, type SelectedPlace } from "@/components/astrology/birth-place-field";
import type { AstrologyLanguage, ReportPersonInput } from "@/types";

import { REPORT_COPY, type ReportLang } from "./report-copy";

export interface PersonDraft {
  name: string;
  gender: "male" | "female" | "other";
  day: number;
  month: number;
  year: number;
  timeKnown: boolean;
  hour12: number;
  minute: number;
  period: "AM" | "PM";
  place: SelectedPlace | null;
  /** Numerology only; older saved drafts and calculator prefills leave it out. */
  mobile?: string;
}

/** 10 digits after dropping spaces, dashes and a +91 / 0 prefix; null if that is not possible. */
export function normaliseMobile(raw: string | undefined): string | null {
  let digits = (raw ?? "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits.length === 10 ? digits : null;
}

export function emptyPerson(gender: PersonDraft["gender"] = "male"): PersonDraft {
  return {
    name: "",
    gender,
    day: 1,
    month: 1,
    year: 1995,
    timeKnown: true,
    hour12: 12,
    minute: 0,
    period: "PM",
    place: null,
    mobile: "",
  };
}

/** Problems that stop the order, or null. */
export function personProblem(p: PersonDraft, lang: ReportLang, numerology = false): string | null {
  const ui = REPORT_COPY[lang];
  if (!p.name.trim()) return ui.nameNeeded;
  const candidate = new Date(p.year, p.month - 1, p.day);
  const validCalendarDate =
    p.year >= 1900 &&
    p.month >= 1 &&
    p.month <= 12 &&
    candidate.getFullYear() === p.year &&
    candidate.getMonth() === p.month - 1 &&
    candidate.getDate() === p.day;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (!validCalendarDate || candidate > tomorrow) return ui.dateInvalid;
  if (numerology) return normaliseMobile(p.mobile) ? null : ui.mobileNeeded;
  if (!p.place) return ui.placeNeeded;
  if (!p.place.timezoneName) return ui.tzPending;
  return null;
}

export function toPersonInput(p: PersonDraft, allowUnknownTime = true, numerology = false): ReportPersonInput {
  if (numerology) {
    // Name, date of birth and mobile number are all numerology uses.
    return {
      name: p.name.trim(),
      gender: p.gender,
      day: p.day,
      month: p.month,
      year: p.year,
      time_known: false,
      hour: null,
      minute: null,
      mobile_number: normaliseMobile(p.mobile) ?? undefined,
    };
  }
  const place = p.place!;
  const effectiveTimeKnown = allowUnknownTime ? p.timeKnown : true;
  const hour12 = Number.isFinite(p.hour12) ? Math.min(12, Math.max(1, p.hour12)) : 12;
  const minute = Number.isFinite(p.minute) ? Math.min(59, Math.max(0, p.minute)) : 0;
  const hour24 = (hour12 % 12) + (p.period === "PM" ? 12 : 0);
  return {
    name: p.name.trim(),
    gender: p.gender,
    day: p.day,
    month: p.month,
    year: p.year,
    time_known: effectiveTimeKnown,
    hour: effectiveTimeKnown ? hour24 : null,
    minute: effectiveTimeKnown ? minute : null,
    place: place.displayName || place.place,
    latitude: place.latitude,
    longitude: place.longitude,
    timezone_name: place.timezoneName!,
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const INPUT =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-hidden";

function clampInt(raw: string, min: number, max: number, fallback: number): number {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function NumericDraftInput({
  value,
  min,
  max,
  fallback,
  ariaLabel,
  className,
  onCommit,
}: {
  value: number;
  min: number;
  max: number;
  fallback: number;
  ariaLabel: string;
  className: string;
  onCommit: (next: number) => void;
}) {
  const [draft, setDraft] = React.useState(String(value));
  const [focused, setFocused] = React.useState(false);

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={ariaLabel}
      value={focused ? draft : String(value)}
      onFocus={() => {
        setFocused(true);
        setDraft(String(value));
      }}
      onChange={(e) => {
        const clean = e.target.value.replace(/\D/g, "");
        setDraft(clean);
        const parsed = parseInt(clean, 10);
        if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
          onCommit(parsed);
        }
      }}
      onBlur={() => {
        setFocused(false);
        const clamped = clampInt(draft, min, max, fallback);
        setDraft(String(clamped));
        onCommit(clamped);
      }}
      className={className}
    />
  );
}

export function PersonFields({
  id,
  title,
  value,
  onChange,
  lang,
  allowUnknownTime,
  showInvalid,
  numerology = false,
}: {
  id: string;
  title: string;
  value: PersonDraft;
  onChange: (next: PersonDraft) => void;
  lang: ReportLang;
  allowUnknownTime: boolean;
  showInvalid: boolean;
  /** Ask for a mobile number instead of birth time and place. */
  numerology?: boolean;
}) {
  const ui = REPORT_COPY[lang];
  const set = <K extends keyof PersonDraft>(key: K, v: PersonDraft[K]) => onChange({ ...value, [key]: v });
  const thisYear = new Date().getFullYear();

  return (
    <fieldset className="space-y-4 rounded-2xl border border-amber-200/80 bg-white p-5 sm:p-6">
      <legend className="flex items-center gap-2 px-1 text-sm font-bold text-amber-950">
        <User className="size-4 text-amber-600" />
        {title}
      </legend>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <div>
          <label htmlFor={`${id}-name`} className="mb-1 block text-xs font-semibold text-stone-700">
            {ui.name}
          </label>
          <input
            id={`${id}-name`}
            type="text"
            autoComplete="name"
            maxLength={80}
            value={value.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={showInvalid && !value.name.trim()}
            className={INPUT}
          />
        </div>
        <div>
          <span className="mb-1 block text-xs font-semibold text-stone-700">{ui.gender}</span>
          <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label={ui.gender}>
            {(["male", "female", "other"] as const).map((g) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={value.gender === g}
                onClick={() => set("gender", g)}
                className={`cursor-pointer rounded-xl px-3 py-2.5 text-xs font-bold ${
                  value.gender === g ? "bg-amber-600 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                {ui[g]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
          <Calendar className="size-3.5 text-amber-600" />
          {ui.date}
        </span>
        <div className="grid grid-cols-3 gap-3">
          <NumericDraftInput
            value={value.day}
            min={1}
            max={31}
            fallback={1}
            ariaLabel="day"
            onCommit={(n) => set("day", n)}
            className={`${INPUT} text-center`}
          />
          <select
            aria-label="month"
            value={value.month}
            onChange={(e) => set("month", parseInt(e.target.value, 10))}
            className={INPUT}
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <NumericDraftInput
            value={value.year}
            min={1900}
            max={thisYear}
            fallback={1995}
            ariaLabel="year"
            onCommit={(n) => set("year", n)}
            className={`${INPUT} text-center`}
          />
        </div>
      </div>

      {numerology ? (
        <div>
          <label
            htmlFor={`${id}-mobile`}
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700"
          >
            <Smartphone className="size-3.5 text-amber-600" />
            {ui.mobile}
          </label>
          <input
            id={`${id}-mobile`}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={16}
            placeholder="98765 43210"
            value={value.mobile ?? ""}
            onChange={(e) => set("mobile", e.target.value)}
            aria-invalid={showInvalid && !normaliseMobile(value.mobile)}
            className={INPUT}
          />
          <p className="mt-1 text-[11px] text-stone-500">{ui.mobileHint}</p>
        </div>
      ) : (
      <>
      <div>
        <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
          <Clock className="size-3.5 text-amber-600" />
          {ui.time}
        </span>
        {(!allowUnknownTime || value.timeKnown) && (
          <div className="grid grid-cols-3 gap-3">
            <NumericDraftInput
              value={value.hour12}
              min={1}
              max={12}
              fallback={12}
              ariaLabel="hour"
              onCommit={(n) =>
                onChange({
                  ...value,
                  timeKnown: true,
                  hour12: n,
                })
              }
              className={`${INPUT} text-center`}
            />
            <NumericDraftInput
              value={value.minute}
              min={0}
              max={59}
              fallback={0}
              ariaLabel="minute"
              onCommit={(n) =>
                onChange({
                  ...value,
                  timeKnown: true,
                  minute: n,
                })
              }
              className={`${INPUT} text-center`}
            />
            <div className="grid grid-cols-2 gap-1">
              {(["AM", "PM"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChange({ ...value, timeKnown: true, period: p })}
                  className={`cursor-pointer rounded-xl py-2 text-xs font-bold ${
                    value.period === p ? "bg-amber-600 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
        {allowUnknownTime && (
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-stone-700">
            <input
              type="checkbox"
              checked={!value.timeKnown}
              onChange={(e) => set("timeKnown", !e.target.checked)}
              className="size-4 accent-amber-600"
            />
            {ui.timeUnknown}
          </label>
        )}
        {allowUnknownTime && !value.timeKnown && <p className="mt-1 text-[11px] text-amber-800">{ui.timeUnknownNote}</p>}
        {!allowUnknownTime && !value.timeKnown && <p className="mt-1 text-[11px] text-amber-800">{ui.timeDefaultHint}</p>}
      </div>

      <div>
        <span className="mb-1 block text-xs font-semibold text-stone-700">{ui.place}</span>
        <BirthPlaceField
          id={`${id}-place`}
          value={value.place}
          onChange={(place) => set("place", place)}
          birthDate={{ year: value.year, month: value.month, day: value.day }}
          language={lang as AstrologyLanguage}
          invalid={showInvalid && !value.place}
        />
      </div>
      </>
      )}
    </fieldset>
  );
}
