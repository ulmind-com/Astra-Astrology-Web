"use client";

import * as React from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Info,
  Lock,
  Minus,
  Plus,
  Ruler,
  Smartphone,
  Sparkles,
  Unlock,
  User,
} from "lucide-react";

import { PalmScreenDpiRulerModal } from "@/components/palm-reading/PalmScreenDpiRulerModal";
import { palmReadingApi } from "@/lib/api";
import type { PalmLanguage } from "@/lib/palm-reading-translations";
import {
  clearPersonalHandScale,
  loadPersonalHandScale,
  savePersonalHandScale,
  type PersonalHandScaleRecord,
} from "@/lib/personal-hand-scale";
import { localizeUnits } from "@/lib/palm-localize";
import { cn } from "@/lib/utils";
import type {
  GenderHeightPrediction,
  HandSizeBand,
  HeightMeasurementSource,
  HeightPredictionResult,
} from "@/types";

interface PalmHeightPredictorCardProps {
  prediction?: HeightPredictionResult | null;
  language: PalmLanguage;
  onUpdatePrediction?: (updated: HeightPredictionResult) => void;
  defaultGender?: "female" | "male" | null;
  previewUrl?: string | null;
  fallbackOverlayUrl?: string | null;
}

function classifySizeBandLocal(handCm: number, gender: "female" | "male"): HandSizeBand {
  if (gender === "female") {
    if (handCm <= 17.75) return "petite";
    if (handCm <= 19.25) return "balanced_medium";
    return "tall_broad";
  }
  if (handCm <= 18.75) return "petite";
  if (handCm <= 20.75) return "balanced_medium";
  return "tall_broad";
}

function computeReverseExpectedCm(
  heightFt: number,
  heightIn: number,
  gender: "female" | "male",
): number {
  const totalIn = Math.max(48, Math.min(88, heightFt * 12 + heightIn));
  const baseline = gender === "female" ? 17.0 : 18.0;
  // A chart row covers two inches: 5'4" and 5'5" are the same row. A quarter
  // centimetre in between would round up to the taller row.
  return baseline + Math.floor((totalIn - 60) / 2) / 2;
}

function snapHalfCmLocal(cm: number): number {
  return Math.round(Math.floor(cm * 2.0 + 0.5 + 1e-9) / 2.0 * 10) / 10;
}

function formatFtIn(totalInches: number): { ft: number; inches: number; label: string } {
  const ft = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { ft, inches, label: `${ft}ft ${inches}"` };
}

function computeLocalGenderPrediction(
  handLengthCm: number,
  gender: "female" | "male",
): GenderHeightPrediction {
  const clamped = Math.max(12.0, Math.min(26.0, Math.round(handLengthCm * 100) / 100));
  const snapped = snapHalfCmLocal(clamped);
  const baseline = gender === "female" ? 17.0 : 18.0;
  const chartMin = gender === "female" ? 17.0 : 18.0;
  const chartMax = gender === "female" ? 20.5 : 22.5;
  const chart_status: "within_chart" | "below_chart" | "above_chart" =
    snapped < chartMin ? "below_chart" : snapped > chartMax ? "above_chart" : "within_chart";

  const minTotalIn = Math.round(60 + 4.0 * (snapped - baseline));
  const maxTotalIn = minTotalIn + 1;
  const minFmt = formatFtIn(minTotalIn);
  const maxFmt = formatFtIn(maxTotalIn);
  const height_range_ft_in = `${minFmt.label} – ${maxFmt.label}`;

  const height_min_cm = Math.round(minTotalIn * 2.54);
  const height_max_cm = Math.round(maxTotalIn * 2.54);
  const height_midpoint_in = (minTotalIn + maxTotalIn) / 2;
  const height_midpoint_cm = Math.round(height_midpoint_in * 2.54 * 10) / 10;
  const continuous_height_in = Math.round((60.5 + 4.0 * (clamped - baseline)) * 10) / 10;
  const continuous_height_cm = Math.round(continuous_height_in * 2.54 * 10) / 10;
  const height_range_cm = `${height_min_cm} – ${height_max_cm} cm`;

  const genderEn = gender === "female" ? "Female" : "Male";
  const genderBn = gender === "female" ? "নারী" : "পুরুষ";
  const genderHi = gender === "female" ? "महिला" : "पुरुष";

  return {
    gender,
    hand_length_cm: clamped,
    snapped_chart_cm: snapped,
    chart_status,
    within_chart_bounds: chart_status === "within_chart",
    height_range_ft_in,
    height_min_ft: minFmt.ft,
    height_min_in: minFmt.inches,
    height_max_ft: maxFmt.ft,
    height_max_in: maxFmt.inches,
    height_min_total_in: minTotalIn,
    height_max_total_in: maxTotalIn,
    height_midpoint_in,
    height_range_cm,
    height_min_cm,
    height_max_cm,
    height_midpoint_cm,
    continuous_height_in,
    continuous_height_cm,
    summary_en: `For a ${genderEn} palm measuring ${clamped.toFixed(1)} cm (chart step ${snapped.toFixed(1)} cm), Samudrika anthropometric calibration indicates a height between ${height_range_ft_in} (${height_range_cm}).`,
    summary_bn: `${genderBn} জাতকের হাতের দৈর্ঘ্য ${clamped.toFixed(1)} সেমি (চার্ট ধাপ ${snapped.toFixed(1)} সেমি) অনুযায়ী সামুদ্রিক বায়োমেট্রিক বিচারে আনুমানিক উচ্চতা ${height_range_ft_in} (${height_range_cm})।`,
    summary_hi: `${genderHi} हथेली की लंबाई ${clamped.toFixed(1)} सेमी (चार्ट चरण ${snapped.toFixed(1)} सेमी) के अनुसार सामुद्रिक बायोमेट्रिक गणना से अनुमानित कद ${height_range_ft_in} (${height_range_cm}) है।`,
  };
}

export function PalmHeightPredictorCard({
  prediction,
  language,
  onUpdatePrediction,
  defaultGender,
  previewUrl,
  fallbackOverlayUrl,
}: PalmHeightPredictorCardProps) {
  const units = (text: string) => localizeUnits(text, language);
  const cm = units("0 cm").slice(2);
  const initialCm =
    prediction?.hand_length_cm ?? prediction?.cv_estimated_hand_length_cm ?? 18.5;
  const initialGender: "female" | "male" =
    prediction?.selected_gender ?? defaultGender ?? "male";

  const [handCm, setHandCm] = React.useState<number>(initialCm);
  const [selectedGender, setSelectedGender] = React.useState<"female" | "male">(
    initialGender,
  );
  const [isCalibrating, setIsCalibrating] = React.useState(false);
  const [showChart, setShowChart] = React.useState(false);
  const [showPinVisual, setShowPinVisual] = React.useState(
    Boolean(prediction?.reference_object?.detected),
  );
  const [showReverseCheck, setShowReverseCheck] = React.useState(false);
  const [dpiModalOpen, setDpiModalOpen] = React.useState(false);
  const [localSourceOverride, setLocalSourceOverride] =
    React.useState<HeightMeasurementSource | null>(null);
  const [revFt, setRevFt] = React.useState<number>(5);
  const [revIn, setRevIn] = React.useState<number>(6);
  const [savedScale, setSavedScale] = React.useState<PersonalHandScaleRecord | null>(null);

  React.useEffect(() => {
    setSavedScale(loadPersonalHandScale());
  }, []);

  // Sync if a fresh scan comes in
  React.useEffect(() => {
    if (prediction?.hand_length_cm) {
      setHandCm(prediction.hand_length_cm);
      setLocalSourceOverride(null);
    }
    if (prediction?.selected_gender) {
      setSelectedGender(prediction.selected_gender);
    }
    if (prediction?.reference_object?.detected) {
      setShowPinVisual(true);
    }
  }, [
    prediction?.hand_length_cm,
    prediction?.selected_gender,
    prediction?.reference_object?.detected,
  ]);

  // Trigger authoritative backend recalibration cleanly when user changes cm or gender
  const syncWithBackend = React.useCallback(
    async (
      cmVal: number,
      genderVal: "female" | "male",
      sourceOverride?: HeightMeasurementSource | null,
    ) => {
      setIsCalibrating(true);
      const apiSource =
        sourceOverride === "screen_dpi_calibrated" ||
        sourceOverride === "pin_calibrated" ||
        sourceOverride === "personal_scale_locked" ||
        sourceOverride === "manual_calibrated"
          ? sourceOverride
          : "manual_calibrated";
      try {
        const res = await palmReadingApi.predictHeight({
          hand_length_cm: cmVal,
          gender: genderVal,
          measurement_source: apiSource,
        });
        if (res && onUpdatePrediction) {
          onUpdatePrediction({
            ...res,
            cv_estimated_hand_length_cm:
              prediction?.cv_estimated_hand_length_cm ?? res.cv_estimated_hand_length_cm,
            burst_hand_length_cm:
              prediction?.burst_hand_length_cm ?? res.burst_hand_length_cm,
            burst_sample_count:
              prediction?.burst_sample_count ?? res.burst_sample_count,
            boundary_refinement_factor:
              prediction?.boundary_refinement_factor ?? res.boundary_refinement_factor,
            wrist_pin_norm: prediction?.wrist_pin_norm ?? res.wrist_pin_norm,
            knuckle_pin_norm: prediction?.knuckle_pin_norm ?? res.knuckle_pin_norm,
            middle_tip_pin_norm: prediction?.middle_tip_pin_norm ?? res.middle_tip_pin_norm,
          });
        }
      } catch {
        // Formula parity fallback keeps UI responsive even offline
      } finally {
        setIsCalibrating(false);
      }
    },
    [
      onUpdatePrediction,
      prediction?.boundary_refinement_factor,
      prediction?.burst_hand_length_cm,
      prediction?.burst_sample_count,
      prediction?.cv_estimated_hand_length_cm,
      prediction?.knuckle_pin_norm,
      prediction?.middle_tip_pin_norm,
      prediction?.wrist_pin_norm,
    ],
  );

  const handleCmChange = (
    nextCm: number,
    triggerApi = true,
    sourceOverride: HeightMeasurementSource = "manual_calibrated",
  ) => {
    const safe = Math.max(14.0, Math.min(25.0, Math.round(nextCm * 10) / 10));
    setHandCm(safe);
    setLocalSourceOverride(sourceOverride);
    if (triggerApi) {
      void syncWithBackend(safe, selectedGender, sourceOverride);
    }
  };

  const handleGenderChange = (nextGender: "female" | "male") => {
    setSelectedGender(nextGender);
    // The same hand read for the other gender: the length, and how it was
    // measured, stay as they are.
    const next = prediction?.predictions_by_gender?.[nextGender];
    if (prediction && next && !localSourceOverride) {
      onUpdatePrediction?.({
        ...prediction,
        selected_gender: nextGender,
        primary_prediction: next,
      });
    } else if (localSourceOverride) {
      void syncWithBackend(handCm, nextGender, localSourceOverride);
    }
  };

  // Prefer backend prediction when matching current UI state, else exact client mirror
  const activePred: GenderHeightPrediction = React.useMemo(() => {
    const backendPred = prediction?.predictions_by_gender?.[selectedGender];
    if (
      backendPred &&
      Math.abs((prediction?.hand_length_cm ?? 0) - handCm) < 0.05
    ) {
      return backendPred;
    }
    return computeLocalGenderPrediction(handCm, selectedGender);
  }, [prediction, selectedGender, handCm]);

  const effectiveSource: HeightMeasurementSource =
    localSourceOverride ?? prediction?.measurement_source ?? "cv_estimated_3d";
  const isEstimate =
    effectiveSource === "cv_estimated_3d" || effectiveSource === "cv_burst_3d";
  /** Nothing was measured, so there is no height to show until a length is entered. */
  const noHeight = !localSourceOverride && !prediction?.available;
  const activeSizeBand: HandSizeBand =
    activePred.size_band ?? classifySizeBandLocal(handCm, selectedGender);
  const reverseExpectedCm = React.useMemo(
    () => computeReverseExpectedCm(revFt, revIn, selectedGender),
    [revFt, revIn, selectedGender],
  );
  const reverseDeltaCm = Math.round((handCm - reverseExpectedCm) * 10) / 10;
  const photoSrc = previewUrl || fallbackOverlayUrl || null;
  const hasPins = Boolean(prediction?.wrist_pin_norm && prediction?.middle_tip_pin_norm);

  const chartRows = React.useMemo(() => {
    const refRows = prediction?.chart_reference?.[selectedGender];
    if (refRows && refRows.length > 0) return refRows;
    const steps =
      selectedGender === "female"
        ? [17.0, 17.5, 18.0, 18.5, 19.0, 19.5, 20.0, 20.5]
        : [18.0, 18.5, 19.0, 19.5, 20.0, 20.5, 21.0, 21.5, 22.0, 22.5];
    return steps.map((cm) => {
      const p = computeLocalGenderPrediction(cm, selectedGender);
      return {
        hand_length_cm: cm,
        height_range_ft_in: p.height_range_ft_in,
        height_range_cm: p.height_range_cm,
      };
    });
  }, [prediction?.chart_reference, selectedGender]);

  const titleText =
    language === "bn"
      ? "সামুদ্রিক হস্ত-দৈর্ঘ্য থেকে উচ্চতা নির্ণয়"
      : language === "hi"
        ? "सामुद्रिक हथेली लंबाई से कद (हाइट) गणना"
        : "Samudrika Hand-Length Height Predictor";

  const subtitleText =
    language === "bn"
      ? "হাতের দৈর্ঘ্য (সেমি) ও লিঙ্গ অনুযায়ী ব্যক্তির আনুমানিক উচ্চতা বিচার"
      : language === "hi"
        ? "हथेली की लंबाई (सेमी) व लिंग के आधार पर व्यक्ति के कद का सटीक आकलन"
        : "Anthropometric physical height correlation derived from palm length & gender";

  const summary =
    language === "bn"
      ? activePred.summary_bn
      : language === "hi"
        ? activePred.summary_hi
        : activePred.summary_en;

  const serverNote =
    language === "bn"
      ? prediction?.calibration_note_bn
      : language === "hi"
        ? prediction?.calibration_note_hi
        : prediction?.calibration_note_en;

  const calNote =
    noHeight || effectiveSource.startsWith("reference_")
      ? serverNote
      : effectiveSource === "screen_dpi_calibrated"
      ? language === "bn"
        ? "ফোনের স্ক্রিন রুলার দিয়ে সাব-মিলিমিটার নির্ভুলতায় মাপা হয়েছে (১০০% চার্ট সামঞ্জস্য)।"
        : language === "hi"
          ? "स्क्रीन रूलर द्वारा सब-मिलीमीटर सटीकता से मापा गया (100% चार्ट सटीकता)।"
          : "Measured with True-DPI Screen-to-Card Calibration for sub-millimeter chart accuracy."
      : effectiveSource === "personal_scale_locked"
        ? language === "bn"
          ? "ছবির অনুমান আপনার সেভ করা মাপ দিয়ে শুধরে নেওয়া হয়েছে। প্রতিটি ছবিতে সামান্য কম-বেশি হতে পারে।"
          : language === "hi"
            ? "फोटो का अनुमान आपके सहेजे गए माप से सुधारा गया है। हर फोटो में थोड़ा कम-ज़्यादा हो सकता है।"
            : "The photo estimate, corrected with the measurement you saved. It can still vary a little from photo to photo."
      : effectiveSource === "manual_calibrated" || effectiveSource === "pin_calibrated"
        ? language === "bn"
          ? "আপনার প্রদত্ত সঠিক হাতের মাপ অনুযায়ী ক্যালিব্রেটেড (চার্টের সাথে ১০০% সামঞ্জস্যপূর্ণ)।"
          : language === "hi"
            ? "आपके द्वारा दिए गए सटीक हाथ के माप के आधार पर कैलिब्रेटेड (100% चार्ट सटीकता)।"
            : "Calibrated using your exact wrist-to-middle-tip hand length (100% chart fidelity)."
        : serverNote;

  const isCalibrated =
    effectiveSource === "manual_calibrated" ||
    effectiveSource === "screen_dpi_calibrated" ||
    effectiveSource === "pin_calibrated" ||
    effectiveSource === "personal_scale_locked" ||
    effectiveSource === "reference_card_calibrated" ||
    effectiveSource === "reference_coin_calibrated";

  return (
    <div className="relative overflow-hidden rounded-3xl border border-amber-200/90 bg-gradient-to-br from-[#fffaf2] via-white to-amber-50/50 p-5 sm:p-6 shadow-sm">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-3xs font-black uppercase tracking-wider text-amber-800">
              <Ruler className="size-3 text-amber-600" />
              {language === "bn"
                ? "বায়োমেট্রিক উচ্চতা সূত্র"
                : language === "hi"
                  ? "बायोमेट्रिक कद सूत्र"
                  : "Anthropometric Height"}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-3xs font-bold border",
                isCalibrated
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-300",
              )}
            >
              <Sparkles className="size-2.5" />
              {effectiveSource === "reference_card_calibrated"
                ? language === "bn"
                  ? "কার্ড লক (±০.৩ সেমি)"
                  : language === "hi"
                    ? "कार्ड लॉक (±0.3 सेमी)"
                    : "Card Locked (±0.3 cm)"
                : effectiveSource === "reference_coin_calibrated"
                  ? language === "bn"
                    ? "কয়েন মাপ (±০.৫ সেমি)"
                    : language === "hi"
                      ? "सिक्का माप (±0.5 सेमी)"
                      : "Coin scale (±0.5 cm)"
                  : effectiveSource === "screen_dpi_calibrated"
                    ? language === "bn"
                      ? "স্ক্রিন মাপ"
                      : language === "hi"
                        ? "स्क्रीन माप"
                        : "True-DPI Screen Exact"
                    : effectiveSource === "personal_scale_locked"
                      ? language === "bn"
                        ? "ফোন স্কেল লক"
                        : language === "hi"
                          ? "फोन स्केल लॉक"
                          : "Phone Scale Locked"
                    : isCalibrated
                      ? language === "bn"
                        ? "১০০% ক্যালিব্রেটেড মাপ"
                        : language === "hi"
                          ? "100% कैलिब्रेटेड"
                          : "Calibrated Exact"
                      : noHeight
                        ? language === "bn"
                          ? "মাপা হয়নি"
                          : language === "hi"
                            ? "नापा नहीं गया"
                            : "Not measured"
                        : language === "bn"
                          ? "ছবি থেকে অনুমান"
                          : language === "hi"
                            ? "फोटो से अनुमान"
                            : "Estimated from photo"}
            </span>
            {prediction?.boundary_refinement_factor &&
              prediction.boundary_refinement_factor > 1.001 && (
                <span className="inline-flex items-center rounded-full border border-amber-200 bg-white px-2 py-0.5 text-3xs font-bold text-amber-800 tabular-nums">
                  +{Math.round((prediction.boundary_refinement_factor - 1) * 1000) / 10}%{" "}
                  {language === "bn" ? "স্কিন-এজ" : language === "hi" ? "त्वचा-किनारा" : "skin-edge"}
                </span>
              )}
          </div>
          <h4 className="text-lg font-black text-foreground tracking-tight">
            {titleText}
          </h4>
          <p className="text-xs text-muted-foreground">{subtitleText}</p>
        </div>

        {/* Gender Segmented Toggle */}
        <div className="inline-flex items-center rounded-2xl border border-amber-200/80 bg-white p-1 shadow-2xs shrink-0 self-start">
          <button
            type="button"
            onClick={() => handleGenderChange("female")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer",
              selectedGender === "female"
                ? "bg-amber-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <User className="size-3.5" />
            {language === "bn" ? "নারী" : language === "hi" ? "महिला" : "Female"}
          </button>
          <button
            type="button"
            onClick={() => handleGenderChange("male")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer",
              selectedGender === "male"
                ? "bg-amber-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <User className="size-3.5" />
            {language === "bn" ? "পুরুষ" : language === "hi" ? "पुरुष" : "Male"}
          </button>
        </div>
      </div>

      {/* Primary Hero Metric + Interactive Controls */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Predicted Height Result Card */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-amber-300/70 bg-gradient-to-br from-[#2b1708] via-[#3c210b] to-[#1d1107] p-5 text-white shadow-md">
          <div className="flex items-center justify-between text-2xs font-bold uppercase tracking-wider text-amber-200/80">
            <span>
              {language === "bn"
                ? "আনুমানিক উচ্চতা"
                : language === "hi"
                  ? "अनुमानित कद"
                  : "Predicted Height"}
            </span>
            <span
              className={cn(
                "rounded-full bg-white/10 px-2 py-0.5 text-3xs text-amber-200",
                noHeight && "hidden",
              )}
            >
              {activePred.snapped_chart_cm.toFixed(1)} {cm}{" "}
              {language === "bn" ? "চার্ট" : language === "hi" ? "चार्ट" : "step"}
            </span>
          </div>

          <div className="my-3">
            <div className="text-3xl sm:text-4xl font-black tracking-tight text-amber-300 tabular-nums">
              {noHeight ? "—" : `${isEstimate ? "≈ " : ""}${units(activePred.height_range_ft_in)}`}
            </div>
            {!noHeight && isEstimate && activePred.likely_range_ft_in ? (
              <div className="mt-1.5 text-xs font-bold text-amber-100">
                {language === "bn"
                  ? "হতে পারে: "
                  : language === "hi"
                    ? "हो सकता है: "
                    : "Could be: "}
                {units(activePred.likely_range_ft_in)}
              </div>
            ) : null}
            <div
              className={cn(
                "mt-1.5 flex flex-wrap items-center gap-2 text-xs text-amber-100/90",
                (noHeight || isEstimate) && "hidden",
              )}
            >
              <span className="font-bold">{units(activePred.height_range_cm)}</span>
              <span className="text-amber-300/50">•</span>
              <span>
                {language === "bn"
                  ? `সূক্ষ্ম মান: ~${activePred.continuous_height_cm} সেমি`
                  : language === "hi"
                    ? `सटीक मान: ~${activePred.continuous_height_cm} सेमी`
                    : `Point est: ~${activePred.continuous_height_cm} cm`}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-white/10 px-3 py-2 text-2xs leading-relaxed text-amber-100/90 backdrop-blur-xs">
            {units((noHeight ? calNote : summary) ?? "")}
          </div>
        </div>

        {/* Right: Hand Length Interactive Calibrator */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-amber-200/80 bg-white/90 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-black text-foreground">
                {language === "bn"
                  ? "হাতের দৈর্ঘ্য পরিমাপ (কব্জি → মধ্যমা)"
                  : language === "hi"
                    ? "हथेली की लंबाई (कलाई → मध्यमा)"
                    : "Hand Length (Wrist Crease → Middle Tip)"}
              </p>
              <p className="text-2xs text-muted-foreground mt-0.5">
                {prediction?.cv_estimated_hand_length_cm && !noHeight
                  ? language === "bn"
                    ? `৩ডি স্ক্যান অনুমান: ${prediction.cv_estimated_hand_length_cm} সেমি`
                    : language === "hi"
                      ? `3D स्कैन अनुमान: ${prediction.cv_estimated_hand_length_cm} सेमी`
                      : `3D AI Scan baseline: ${prediction.cv_estimated_hand_length_cm} cm`
                  : null}
              </p>
            </div>

            {/* Stepper + Direct cm Readout */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleCmChange(handCm - 0.5)}
                className="flex size-8 items-center justify-center rounded-xl border border-amber-200 bg-amber-50/80 text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
                aria-label="Decrease hand length by 0.5 cm"
              >
                <Minus className="size-3.5" />
              </button>
              <div className="flex items-baseline gap-1 rounded-xl border border-amber-300 bg-white px-3 py-1.5 shadow-2xs">
                <input
                  type="number"
                  step="0.5"
                  min="14"
                  max="25"
                  value={noHeight ? "" : handCm}
                  placeholder="—"
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (!Number.isNaN(v)) {
                      setHandCm(v);
                      setLocalSourceOverride("manual_calibrated");
                    }
                  }}
                  onBlur={() => {
                    if (localSourceOverride) handleCmChange(handCm, true);
                  }}
                  className="w-14 bg-transparent text-center text-sm font-black text-foreground tabular-nums focus:outline-none"
                  aria-label="Hand length in centimeters"
                />
                <span className="text-2xs font-bold text-muted-foreground">{cm}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCmChange(handCm + 0.5)}
                className="flex size-8 items-center justify-center rounded-xl border border-amber-200 bg-amber-50/80 text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
                aria-label="Increase hand length by 0.5 cm"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Slider + True-DPI Screen Calibrator Trigger */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-3xs font-bold uppercase tracking-wider text-muted-foreground">
                {language === "bn"
                  ? "দ্রুত মাপ স্লাইডার (০.১ / ০.৫ সেমি)"
                  : language === "hi"
                    ? "त्वरित माप स्लाइडर"
                    : "Quick Fine Slider"}
              </span>
              <button
                type="button"
                onClick={() => setDpiModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1 text-2xs font-black text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                <Smartphone className="size-3.5 text-emerald-600" />
                {language === "bn"
                  ? "ফোনের স্ক্রিনে মাপুন"
                  : language === "hi"
                    ? "स्क्रीन पर मापें"
                    : "Measure on Screen (True-DPI)"}
              </button>
            </div>
            <input
              type="range"
              min={16.0}
              max={23.0}
              step={0.1}
              value={Math.max(16.0, Math.min(23.0, handCm))}
              onChange={(e) => handleCmChange(parseFloat(e.target.value), false)}
              onMouseUp={() => void syncWithBackend(handCm, selectedGender, "manual_calibrated")}
              onTouchEnd={() => void syncWithBackend(handCm, selectedGender, "manual_calibrated")}
              className="w-full accent-amber-600 cursor-pointer"
              aria-label="Calibrate hand length slider"
            />
            <div className="flex justify-between text-3xs font-bold text-muted-foreground tabular-nums">
              <span>16.0 {cm}</span>
              <span>18.0 {cm}</span>
              <span>20.0 {cm}</span>
              <span>22.0 {cm}</span>
              <span>23.0 {cm}</span>
            </div>
          </div>

          {/* Calibration Status Note */}
          <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50/50 p-3 text-2xs leading-relaxed text-amber-950">
            <Info className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span>{calNote}</span>
              {isCalibrating && (
                <span className="ml-2 text-3xs font-bold text-amber-700 animate-pulse">
                  Syncing...
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Tools Row: Pin Overlay, Reverse Height Check & Whiteboard Chart */}
      <div className="mt-4 border-t border-amber-200/60 pt-3 space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setShowPinVisual((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 hover:text-amber-700 transition-colors cursor-pointer"
          >
            <Crosshair className="size-3.5 text-amber-600" />
            <span>
              {language === "bn"
                ? "হাতের পিন ও সাইজ গাইড দেখুন"
                : language === "hi"
                  ? "हथेली पिन व साइज़ गाइड देखें"
                  : "Anatomical Pins & Size Band"}
            </span>
            {showPinVisual ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setShowReverseCheck((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 hover:text-amber-700 transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="size-3.5 text-amber-600" />
            <span>
              {language === "bn"
                ? "জানা উচ্চতা দিয়ে যাচাই"
                : language === "hi"
                  ? "ज्ञात कद से जांचें"
                  : "Verify via Known Height"}
            </span>
            {showReverseCheck ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setShowChart((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 hover:text-amber-700 transition-colors cursor-pointer"
          >
            <Compass className="size-3.5 text-amber-600" />
            <span>
              {language === "bn"
                ? `সম্পূর্ণ সামুদ্রিক উচ্চতা চার্ট (${selectedGender === "female" ? "নারী" : "পুরুষ"})`
                : language === "hi"
                  ? `पूर्ण सामुद्रिक कद चार्ट (${selectedGender === "female" ? "महिला" : "पुरुष"})`
                  : `Reference Chart (${selectedGender === "female" ? "Female" : "Male"})`}
            </span>
            {showChart ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>
        </div>

        {/* 1. Anatomical Pin Overlay + Size Band Visual Guide */}
        {showPinVisual && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 rounded-2xl border border-amber-200/70 bg-white p-4">
            {photoSrc ? (
              <div className="md:col-span-5 flex flex-col items-center justify-center rounded-xl border border-amber-200 bg-[#1a1109] p-2">
                <div className="relative inline-block overflow-hidden rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoSrc}
                    alt="Annotated palm span"
                    className="block max-h-60 w-auto max-w-full"
                  />
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 size-full"
                  >
                    {prediction?.reference_object?.detected &&
                      prediction.reference_object.quad_norm &&
                      prediction.reference_object.quad_norm.length === 4 && (
                        <polygon
                          points={prediction.reference_object.quad_norm
                            .map((pt) => `${pt[0] * 100},${pt[1] * 100}`)
                            .join(" ")}
                          fill="rgba(16, 185, 129, 0.18)"
                          stroke="#10b981"
                          strokeWidth="1.2"
                        />
                      )}
                    {prediction?.reference_object?.detected &&
                      prediction.reference_object.center_norm &&
                      prediction.reference_object.bbox_norm && (
                        <ellipse
                          cx={prediction.reference_object.center_norm[0] * 100}
                          cy={prediction.reference_object.center_norm[1] * 100}
                          rx={(prediction.reference_object.bbox_norm[2] * 100) / 2}
                          ry={(prediction.reference_object.bbox_norm[3] * 100) / 2}
                          fill="rgba(16, 185, 129, 0.18)"
                          stroke="#10b981"
                          strokeWidth="1.2"
                        />
                      )}
                    {hasPins &&
                      prediction?.wrist_pin_norm &&
                      prediction?.middle_tip_pin_norm && (
                        <>
                          <line
                            x1={prediction.wrist_pin_norm[0] * 100}
                            y1={prediction.wrist_pin_norm[1] * 100}
                            x2={prediction.middle_tip_pin_norm[0] * 100}
                            y2={prediction.middle_tip_pin_norm[1] * 100}
                            stroke="#34d399"
                            strokeWidth="1.0"
                            strokeDasharray="2 1.5"
                          />
                          <circle
                            cx={prediction.wrist_pin_norm[0] * 100}
                            cy={prediction.wrist_pin_norm[1] * 100}
                            r="2.4"
                            fill="#38bdf8"
                            stroke="#ffffff"
                            strokeWidth="0.8"
                          />
                          {prediction.knuckle_pin_norm && (
                            <circle
                              cx={prediction.knuckle_pin_norm[0] * 100}
                              cy={prediction.knuckle_pin_norm[1] * 100}
                              r="1.9"
                              fill="#fbbf24"
                              stroke="#ffffff"
                              strokeWidth="0.7"
                            />
                          )}
                          <circle
                            cx={prediction.middle_tip_pin_norm[0] * 100}
                            cy={prediction.middle_tip_pin_norm[1] * 100}
                            r="2.4"
                            fill="#34d399"
                            stroke="#ffffff"
                            strokeWidth="0.8"
                          />
                        </>
                      )}
                  </svg>
                </div>
                <div className="mt-2 flex w-full flex-wrap justify-between gap-1 rounded-lg bg-black/70 px-2.5 py-1 text-3xs font-bold text-white">
                  <span className="text-sky-300">● {language === "bn" ? "কব্জির ভাঁজ" : language === "hi" ? "कलाई की रेखा" : "Wrist crease"}</span>
                  {prediction?.reference_object?.detected && (
                    <span className="text-emerald-300">
                      ■ {prediction.reference_object.type === "iso_card"
                        ? language === "bn" ? "কার্ড" : language === "hi" ? "कार्ड" : "Card"
                        : language === "bn" ? "কয়েন" : language === "hi" ? "सिक्का" : "Coin"} (
                      {prediction.reference_object.px_per_cm} {language === "bn" ? "পিক্সেল" : language === "hi" ? "पिक्सेल" : "px"}/{cm})
                    </span>
                  )}
                  <span className="text-emerald-300">● {language === "bn" ? "আঙুলের ডগা" : language === "hi" ? "उंगली का सिरा" : "Tip"}{noHeight ? "" : ` (${handCm.toFixed(1)} ${cm})`}</span>
                </div>
              </div>
            ) : null}

            <div className={cn("space-y-3", photoSrc ? "md:col-span-7" : "md:col-span-12")}>
              <div className="text-xs font-black text-foreground">
                {language === "bn"
                  ? "হাতের আকারের শ্রেণিবিভাগ (ছোট / মাঝারি / বড়)"
                  : language === "hi"
                    ? "हथेली आकार वर्ग (छोटी / मध्यम / बड़ी)"
                    : "Hand Size-Band Classification"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    {
                      id: "petite" as HandSizeBand,
                      title: language === "bn" ? "ক্ষুদ্র / সরু" : language === "hi" ? "छोटा / पतला" : "Petite",
                      range: selectedGender === "female" ? "≤ 17.5 cm" : "≤ 18.5 cm",
                      height: selectedGender === "female" ? `5ft 0"–5ft 3"` : `5ft 0"–5ft 3"`,
                    },
                    {
                      id: "balanced_medium" as HandSizeBand,
                      title: language === "bn" ? "সুষম / মাঝারি" : language === "hi" ? "संतुलित / मध्यम" : "Balanced Medium",
                      range: selectedGender === "female" ? "18.0–19.0 cm" : "19.0–20.5 cm",
                      height: selectedGender === "female" ? `5ft 4"–5ft 9"` : `5ft 4"–5ft 11"`,
                    },
                    {
                      id: "tall_broad" as HandSizeBand,
                      title: language === "bn" ? "দীর্ঘ / প্রশস্ত" : language === "hi" ? "लंबा / चौड़ा" : "Tall & Broad",
                      range: selectedGender === "female" ? "≥ 19.5 cm" : "≥ 21.0 cm",
                      height: selectedGender === "female" ? `5ft 10"–6ft 3"` : `6ft 0"–6ft 7"`,
                    },
                  ] as const
                ).map((band) => {
                  const isActive = !noHeight && activeSizeBand === band.id;
                  return (
                    <div
                      key={band.id}
                      className={cn(
                        "rounded-xl border p-3 transition-all",
                        isActive
                          ? "border-emerald-400 bg-emerald-50/70 shadow-2xs"
                          : "border-border bg-surface-muted/40 opacity-75",
                      )}
                    >
                      <div className="flex items-center justify-between text-2xs font-black">
                        <span>{band.title}</span>
                        {isActive && <CheckCircle2 className="size-3.5 text-emerald-600" />}
                      </div>
                      <div className="mt-1 text-xs font-bold text-amber-900 tabular-nums">
                        {units(band.range)}
                      </div>
                      <div className="text-3xs text-muted-foreground tabular-nums">
                        {units(band.height)}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-2xs text-muted-foreground leading-relaxed">
                {language === "bn"
                  ? "টিপস: স্কেল দিয়ে কব্জির মূল ভাঁজ থেকে মধ্যমা আঙুলের ডগা পর্যন্ত সোজাসুজি মাপলে সবচেয়ে নিখুঁত ফলাফল পাবেন।"
                  : language === "hi" ? "सुझाव: कलाई की मुख्य रेखा से मध्यमा उंगली के सिरे तक सीधा नापें।" : "Tip: Always measure straight from the proximal wrist flexion crease to the fleshy tip of the middle finger."}
              </p>
            </div>
          </div>
        )}

        {/* 2. Height Reverse-Verification Calculator */}
        {showReverseCheck && (
          <div className="rounded-2xl border border-amber-200/70 bg-white p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h5 className="text-xs font-black text-foreground">
                  {language === "bn"
                    ? "আপনি নিজের সঠিক উচ্চতা জানলে মিলিয়ে যাচাই করুন"
                    : language === "hi"
                      ? "अपना ज्ञात कद चुनकर हथेली की लंबाई सत्यापित करें"
                      : "Reverse Verification: Check Expected Palm Length From Known Height"}
                </h5>
                <p className="text-2xs text-muted-foreground">
                  {language === "bn"
                    ? "আপনার জানা উচ্চতা নির্বাচন করলে সামুদ্রিক চার্ট অনুযায়ী হাতের প্রত্যাশিত দৈর্ঘ্য দেখাবে।"
                    : language === "hi" ? "अपना असली कद चुनें, सामुद्रिक चार्ट के अनुसार हाथ की अपेक्षित लंबाई दिखेगी।" : "Select your actual height below to compare your scanned palm span against the canonical Samudrika ratio."}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  aria-label="Known height feet"
                  value={revFt}
                  onChange={(e) => setRevFt(Number(e.target.value))}
                  className="rounded-xl border border-amber-200 bg-amber-50/40 px-2.5 py-1.5 text-xs font-bold"
                >
                  {[4, 5, 6, 7].map((ft) => (
                    <option key={ft} value={ft}>
                      {ft} {language === "bn" ? "ফুট" : language === "hi" ? "फुट" : "ft"}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Known height inches"
                  value={revIn}
                  onChange={(e) => setRevIn(Number(e.target.value))}
                  className="rounded-xl border border-amber-200 bg-amber-50/40 px-2.5 py-1.5 text-xs font-bold"
                >
                  {Array.from({ length: 12 }).map((_, inch) => (
                    <option key={inch} value={inch}>
                      {inch} {language === "bn" ? "ইঞ্চি" : language === "hi" ? "इंच" : "in"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-100 bg-[#fffaf2] p-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-muted-foreground">
                  {language === "bn" ? "প্রত্যাশিত হাতের দৈর্ঘ্য:" : language === "hi" ? "हाथ की अपेक्षित लंबाई:" : "Expected Samudrika Palm Length:"}{" "}
                </span>
                <strong className="text-amber-900 tabular-nums">
                  {reverseExpectedCm.toFixed(1)} {cm}
                </strong>
                <span
                  className={cn(
                    "ml-2 inline-flex rounded-full px-2 py-0.5 text-3xs font-bold tabular-nums",
                    Math.abs(reverseDeltaCm) <= 0.5
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-900",
                  )}
                >
                  Δ {reverseDeltaCm >= 0 ? `+${reverseDeltaCm}` : reverseDeltaCm} {cm}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCmChange(reverseExpectedCm, true, "manual_calibrated")}
                  className="rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-2xs font-bold text-amber-900 hover:bg-amber-50 transition-colors cursor-pointer"
                >
                  {language === "bn"
                    ? `${reverseExpectedCm.toFixed(1)} সেমি সেট করুন`
                    : language === "hi" ? `${reverseExpectedCm.toFixed(1)} सेमी सेट करें` : `Sync ${reverseExpectedCm.toFixed(1)} cm`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const baseRaw =
                      prediction?.burst_hand_length_cm ??
                      prediction?.cv_estimated_hand_length_cm ??
                      handCm;
                    const rec = savePersonalHandScale(baseRaw, reverseExpectedCm);
                    if (rec) {
                      setSavedScale(rec);
                      handleCmChange(reverseExpectedCm, true, "personal_scale_locked");
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-2xs font-black text-white shadow-2xs hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  <Lock className="size-3" />
                  {language === "bn"
                    ? "ভবিষ্যতের জন্য ফোন স্কেল লক করুন"
                    : language === "hi"
                      ? "भविष्य के लिए फोन स्केल लॉक करें"
                      : "Lock Phone Scale Forever"}
                </button>
              </div>
            </div>
            {savedScale && (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-2xs text-emerald-900">
                <span>
                  <Lock className="inline size-3 mr-1 text-emerald-700" />
                  {language === "bn"
                    ? `পার্সোনাল স্কেল অ্যাক্টিভ: ×${savedScale.scaleFactor.toFixed(3)} (${savedScale.calibratedCm.toFixed(1)} সেমি বেসলাইন)`
                    : language === "hi" ? `निजी स्केल चालू: ×${savedScale.scaleFactor.toFixed(3)} (आधार ${savedScale.calibratedCm.toFixed(1)} सेमी)` : `Personal Scale Active: ×${savedScale.scaleFactor.toFixed(3)} (${savedScale.calibratedCm.toFixed(1)} cm baseline)`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearPersonalHandScale();
                    setSavedScale(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-0.5 text-3xs font-bold text-rose-700 border border-rose-200 hover:bg-rose-50 cursor-pointer"
                >
                  <Unlock className="size-2.5" />
                  {language === "bn" ? "রিসেট" : language === "hi" ? "रीसेट" : "Reset"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. Whiteboard Reference Chart Table */}
        {showChart && (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-amber-200/70 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-amber-50/80 text-3xs font-black uppercase tracking-wider text-amber-900">
                <tr>
                  <th className="px-4 py-2.5">
                    {language === "bn" ? "হাতের দৈর্ঘ্য" : language === "hi" ? "हथेली की लंबाई" : "Hand Length"}
                  </th>
                  <th className="px-4 py-2.5">
                    {language === "bn" ? "উচ্চতা (ফিট + ইঞ্চি)" : language === "hi" ? "कद (फीट + इंच)" : "Height (ft & in)"}
                  </th>
                  <th className="px-4 py-2.5">
                    {language === "bn" ? "মেট্রিক (সেমি)" : language === "hi" ? "मेट्रिक (सेमी)" : "Metric (cm)"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-100">
                {chartRows.map((row) => {
                  const isMatch = Math.abs(row.hand_length_cm - activePred.snapped_chart_cm) < 0.01;
                  return (
                    <tr
                      key={row.hand_length_cm}
                      onClick={() => handleCmChange(row.hand_length_cm, true)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-amber-50/60",
                        isMatch && "bg-amber-100/70 font-bold text-amber-950",
                      )}
                    >
                      <td className="px-4 py-2 tabular-nums">
                        {row.hand_length_cm.toFixed(1)} {cm}
                        {isMatch && (
                          <span className="ml-2 inline-block rounded-full bg-amber-600 px-2 py-0.5 text-4xs font-black text-white">
                            {language === "bn" ? "ম্যাচ" : language === "hi" ? "मिलान" : "Match"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2 tabular-nums">{units(row.height_range_ft_in)}</td>
                      <td className="px-4 py-2 tabular-nums text-muted-foreground">{units(row.height_range_cm)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* True-DPI Screen-to-Card Calibrator & Direct Touch Ruler Modal */}
      <PalmScreenDpiRulerModal
        open={dpiModalOpen}
        onClose={() => setDpiModalOpen(false)}
        language={language}
        initialHandCm={handCm}
        onApplyMeasurement={(measuredCm) => {
          handleCmChange(measuredCm, true, "screen_dpi_calibrated");
        }}
      />
    </div>
  );
}
