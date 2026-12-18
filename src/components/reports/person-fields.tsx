"use client";

/** One person's birth details for a report order. */

import * as React from "react";
import { Building2, Calendar, ChevronDown, ChevronUp, Clock, Smartphone, User } from "lucide-react";

import { BirthPlaceField, type SelectedPlace } from "@/components/astrology/birth-place-field";
import type { AstrologyLanguage, NumerologyOptionsInput, ReportPersonInput } from "@/types";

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

export interface NumerologyExtrasDraft {
  callingNamesText: string;
  compareMobilesText: string;
  profession: string;
  targetGoal: string;
  businessName: string;
  businessIndustry: string;
  vehicleNumber: string;
  bankAccountNumber: string;
  predictionYear: number;
}

export function emptyNumerologyExtras(): NumerologyExtrasDraft {
  return {
    callingNamesText: "",
    compareMobilesText: "",
    profession: "",
    targetGoal: "general",
    businessName: "",
    businessIndustry: "technology",
    vehicleNumber: "",
    bankAccountNumber: "",
    predictionYear: new Date().getFullYear(),
  };
}

export function numerologyExtrasProblem(extras: NumerologyExtrasDraft, lang: ReportLang): string | null {
  const rawMobiles = extras.compareMobilesText
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const token of rawMobiles) {
    if (!normaliseMobile(token)) {
      return lang === "bn"
        ? `অতিরিক্ত মোবাইল নম্বর "${token}" ১০ অঙ্কের হতে হবে।`
        : lang === "hi"
          ? `अतिरिक्त मोबाइल नंबर "${token}" 10 अंकों का होना चाहिए।`
          : `Compare mobile number "${token}" must be 10 digits.`;
    }
  }
  return null;
}

export function toNumerologyOptionsInput(
  extras: NumerologyExtrasDraft,
  primaryMobile?: string,
): NumerologyOptionsInput | null {
  const callingNames = extras.callingNamesText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);
  const normPrimary = normaliseMobile(primaryMobile);
  const compareMobiles = Array.from(
    new Set(
      extras.compareMobilesText
        .split(/[,\s]+/)
        .map((s) => normaliseMobile(s.trim()))
        .filter((x): x is string => Boolean(x) && x !== normPrimary),
    ),
  ).slice(0, 5);

  const hasAny =
    callingNames.length > 0 ||
    compareMobiles.length > 0 ||
    Boolean(extras.profession.trim()) ||
    Boolean(extras.targetGoal && extras.targetGoal !== "general") ||
    Boolean(extras.businessName.trim()) ||
    Boolean(extras.vehicleNumber.trim()) ||
    Boolean(extras.bankAccountNumber.trim()) ||
    extras.predictionYear !== new Date().getFullYear();

  if (!hasAny) return null;

  return {
    calling_names: callingNames.length ? callingNames : undefined,
    compare_mobiles: compareMobiles.length ? compareMobiles : undefined,
    profession: extras.profession.trim() || undefined,
    target_goal: extras.targetGoal && extras.targetGoal !== "general" ? extras.targetGoal : undefined,
    business_name: extras.businessName.trim() || undefined,
    business_industry: extras.businessName.trim() ? extras.businessIndustry || "technology" : undefined,
    vehicle_number: extras.vehicleNumber.trim() || undefined,
    bank_account_number: extras.bankAccountNumber.trim() || undefined,
    prediction_year: extras.predictionYear,
  };
}

const EXTRA_LABELS = {
  en: {
    toggle: "Full Numerology Profile: Calling Names, Mobile Correction Goal, Compare SIMs, Business, Vehicle & Bank",
    sub: "Fill any of these fields to include them in your PDF dossier along with automatic Lucky Mobile Number Correction suggestions.",
    goal: "Primary Focus / Mobile Correction Goal",
    calling: "Calling / Nicknames (comma-separated)",
    callingPh: "e.g. Sam, Sunny",
    compare: "Extra 10-digit Mobile Numbers to Compare",
    comparePh: "e.g. 9123456780, 9988776655",
    prof: "Profession / Career Field",
    bizName: "Business / Brand Name",
    bizPh: "e.g. Surya Ventures",
    bizInd: "Industry",
    vehicle: "Vehicle Plate Number",
    vehiclePh: "e.g. WB02AB1234",
    bank: "Bank Account Number (summed & masked)",
    bankPh: "Optional digits only",
    year: "Target Prediction Year",
  },
  bn: {
    toggle: "সম্পূর্ণ নিউমেরোলজি তথ্য: ডাকনাম, মোবাইল সংশোধন লক্ষ্য, একাধিক নম্বর, ব্যবসা, গাড়ি ও ব্যাংক",
    sub: "নিচের যেকোনো তথ্য দিন — রিপোর্টে স্বয়ংক্রিয় শুভ মোবাইল নম্বর সংশোধন পরামর্শসহ সব যুক্ত থাকবে।",
    goal: "মূল লক্ষ্য / মোবাইল কারেকশন ফোকাস",
    calling: "ডাকনাম / প্রচলিত নাম (কমা দিয়ে)",
    callingPh: "যেমন: সোনা, বাবু",
    compare: "তুলনার জন্য অতিরিক্ত ১০ অঙ্কের মোবাইল নম্বর",
    comparePh: "যেমন: 9123456780, 9988776655",
    prof: "পেশা / কর্মক্ষেত্র",
    bizName: "ব্যবসা বা ব্র্যান্ডের নাম",
    bizPh: "যেমন: Surya Ventures",
    bizInd: "ব্যবসার ধরন",
    vehicle: "গাড়ির নম্বর প্লেট",
    vehiclePh: "যেমন: WB02AB1234",
    bank: "ব্যাংক অ্যাকাউন্ট নম্বর (গোপন ও মাস্কড থাকবে)",
    bankPh: "ঐচ্ছিক অ্যাকাউন্ট অঙ্ক",
    year: "ভবিষ্যৎবাণীর বছর",
  },
  hi: {
    toggle: "पूर्ण अंक ज्योतिष विवरण: उपनाम, मोबाइल सुधार लक्ष्य, सिम तुलना, व्यवसाय, वाहन और बैंक",
    sub: "रिपोर्ट में शामिल करने के लिए ये विवरण भरें — शुभ मोबाइल नंबर सुधार सुझाव स्वचालित रूप से जुड़ेंगे।",
    goal: "मुख्य लक्ष्य / मोबाइल सुधार उद्देश्य",
    calling: "पुकारने के नाम / उपनाम (कॉमा से अलग)",
    callingPh: "जैसे: सोनू, सैम",
    compare: "तुलना के लिए अतिरिक्त 10-अंकीय मोबाइल नंबर",
    comparePh: "जैसे: 9123456780, 9988776655",
    prof: "व्यवसाय / करियर क्षेत्र",
    bizName: "व्यापार या ब्रांड का नाम",
    bizPh: "जैसे: Surya Ventures",
    bizInd: "उद्योग श्रेणी",
    vehicle: "वाहन नंबर प्लेट",
    vehiclePh: "जैसे: DL01AB1234",
    bank: "बैंक खाता संख्या (सुरक्षित और मास्क किया हुआ)",
    bankPh: "वैकल्पिक केवल अंक",
    year: "भविष्यफल वर्ष",
  },
} as const;

export function NumerologyExtraFields({
  value,
  onChange,
  lang,
}: {
  value: NumerologyExtrasDraft;
  onChange: (next: NumerologyExtrasDraft) => void;
  lang: ReportLang;
}) {
  const [open, setOpen] = React.useState(true);
  const L = EXTRA_LABELS[lang];
  const set = <K extends keyof NumerologyExtrasDraft>(key: K, v: NumerologyExtrasDraft[K]) =>
    onChange({ ...value, [key]: v });
  const baseYear = new Date().getFullYear();

  return (
    <div className="rounded-2xl border border-amber-200/80 bg-white p-4 sm:p-5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 text-left"
      >
        <div className="flex items-start gap-2.5">
          <Building2 className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <div>
            <p className="text-xs sm:text-sm font-bold text-amber-950">{L.toggle}</p>
            <p className="text-[11px] text-stone-500">{L.sub}</p>
          </div>
        </div>
        {open ? <ChevronUp className="size-4 shrink-0 text-amber-700" /> : <ChevronDown className="size-4 shrink-0 text-amber-700" />}
      </button>

      {open && (
        <div className="mt-4 space-y-3 border-t border-amber-100 pt-4 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="num-calling" className="mb-1 block font-semibold text-stone-700">
                {L.calling}
              </label>
              <input
                id="num-calling"
                type="text"
                maxLength={120}
                placeholder={L.callingPh}
                value={value.callingNamesText}
                onChange={(e) => set("callingNamesText", e.target.value)}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor="num-goal" className="mb-1 block font-semibold text-stone-700">
                {L.goal}
              </label>
              <select
                id="num-goal"
                value={value.targetGoal}
                onChange={(e) => set("targetGoal", e.target.value)}
                className={INPUT}
              >
                <option value="general">All-Round Balance + Mobile Correction</option>
                <option value="wealth">Wealth &amp; Money Flow</option>
                <option value="business">Business Growth</option>
                <option value="career">Job / Promotion / Govt</option>
                <option value="marriage">Marriage &amp; Relationships</option>
                <option value="foreign">Foreign Settlement / Travel</option>
                <option value="education">Education &amp; Research</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="num-compare" className="mb-1 block font-semibold text-stone-700">
                {L.compare}
              </label>
              <input
                id="num-compare"
                type="text"
                maxLength={100}
                placeholder={L.comparePh}
                value={value.compareMobilesText}
                onChange={(e) => set("compareMobilesText", e.target.value)}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor="num-prof" className="mb-1 block font-semibold text-stone-700">
                {L.prof}
              </label>
              <select
                id="num-prof"
                value={value.profession}
                onChange={(e) => set("profession", e.target.value)}
                className={INPUT}
              >
                <option value="">—</option>
                <option value="it">IT / Tech</option>
                <option value="business">Business / Trade</option>
                <option value="finance">Finance / Banking</option>
                <option value="medicine">Healthcare / Medicine</option>
                <option value="real_estate">Real Estate</option>
                <option value="luxury">Luxury / Creative</option>
                <option value="education">Education / Advisory</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="num-biz" className="mb-1 block font-semibold text-stone-700">
                {L.bizName}
              </label>
              <input
                id="num-biz"
                type="text"
                maxLength={100}
                placeholder={L.bizPh}
                value={value.businessName}
                onChange={(e) => set("businessName", e.target.value)}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor="num-ind" className="mb-1 block font-semibold text-stone-700">
                {L.bizInd}
              </label>
              <select
                id="num-ind"
                value={value.businessIndustry}
                onChange={(e) => set("businessIndustry", e.target.value)}
                className={INPUT}
              >
                <option value="technology">Technology & Software</option>
                <option value="finance">Banking & Finance</option>
                <option value="luxury_fashion">Luxury, Fashion & Media</option>
                <option value="real_estate">Real Estate & Construction</option>
                <option value="health">Healthcare & Wellness</option>
                <option value="food">Food & Hospitality</option>
                <option value="education">Education & Coaching</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="num-vehicle" className="mb-1 block font-semibold text-stone-700">
                {L.vehicle}
              </label>
              <input
                id="num-vehicle"
                type="text"
                maxLength={32}
                placeholder={L.vehiclePh}
                value={value.vehicleNumber}
                onChange={(e) => set("vehicleNumber", e.target.value)}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor="num-bank" className="mb-1 block font-semibold text-stone-700">
                {L.bank}
              </label>
              <input
                id="num-bank"
                type="text"
                inputMode="numeric"
                maxLength={32}
                placeholder={L.bankPh}
                value={value.bankAccountNumber}
                onChange={(e) => set("bankAccountNumber", e.target.value)}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor="num-year" className="mb-1 block font-semibold text-stone-700">
                {L.year}
              </label>
              <select
                id="num-year"
                value={value.predictionYear}
                onChange={(e) => set("predictionYear", parseInt(e.target.value, 10))}
                className={INPUT}
              >
                {[baseYear - 1, baseYear, baseYear + 1, baseYear + 2, baseYear + 3].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
