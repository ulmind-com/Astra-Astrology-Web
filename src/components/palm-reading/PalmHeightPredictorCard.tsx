"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Info,
  Minus,
  Plus,
  Ruler,
  Sparkles,
  User,
} from "lucide-react";

import { palmReadingApi } from "@/lib/api";
import type { PalmLanguage } from "@/lib/palm-reading-translations";
import { cn } from "@/lib/utils";
import type { GenderHeightPrediction, HeightPredictionResult } from "@/types";

interface PalmHeightPredictorCardProps {
  prediction?: HeightPredictionResult | null;
  language: PalmLanguage;
  onUpdatePrediction?: (updated: HeightPredictionResult) => void;
  defaultGender?: "female" | "male" | null;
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
}: PalmHeightPredictorCardProps) {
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
  const [userAdjusted, setUserAdjusted] = React.useState(false);

  // Sync if a fresh scan comes in
  React.useEffect(() => {
    if (prediction?.hand_length_cm) {
      setHandCm(prediction.hand_length_cm);
      setUserAdjusted(false);
    }
    if (prediction?.selected_gender) {
      setSelectedGender(prediction.selected_gender);
    }
  }, [prediction?.hand_length_cm, prediction?.selected_gender]);

  // Trigger authoritative backend recalibration cleanly when user changes cm or gender
  const syncWithBackend = React.useCallback(
    async (cmVal: number, genderVal: "female" | "male") => {
      setIsCalibrating(true);
      try {
        const res = await palmReadingApi.predictHeight({
          hand_length_cm: cmVal,
          gender: genderVal,
        });
        if (res && onUpdatePrediction) {
          onUpdatePrediction({
            ...res,
            cv_estimated_hand_length_cm:
              prediction?.cv_estimated_hand_length_cm ?? res.cv_estimated_hand_length_cm,
          });
        }
      } catch {
        // Formula parity fallback keeps UI responsive even offline
      } finally {
        setIsCalibrating(false);
      }
    },
    [onUpdatePrediction, prediction?.cv_estimated_hand_length_cm],
  );

  const handleCmChange = (nextCm: number, triggerApi = true) => {
    const safe = Math.max(14.0, Math.min(25.0, Math.round(nextCm * 10) / 10));
    setHandCm(safe);
    setUserAdjusted(true);
    if (triggerApi) {
      void syncWithBackend(safe, selectedGender);
    }
  };

  const handleGenderChange = (nextGender: "female" | "male") => {
    setSelectedGender(nextGender);
    setUserAdjusted(true);
    void syncWithBackend(handCm, nextGender);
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

  const effectiveSource = userAdjusted
    ? "manual_calibrated"
    : prediction?.measurement_source ?? "cv_estimated_3d";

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

  const calNote =
    effectiveSource === "manual_calibrated"
      ? language === "bn"
        ? "আপনার প্রদত্ত সঠিক হাতের মাপ অনুযায়ী ক্যালিব্রেটেড (চার্টের সাথে ১০০% সামঞ্জস্যপূর্ণ)।"
        : language === "hi"
          ? "आपके द्वारा दिए गए सटीक हाथ के माप के आधार पर कैलिब्रेटेड (100% चार्ट सटीकता)।"
          : "Calibrated using your exact wrist-to-middle-tip hand length (100% chart fidelity)."
      : language === "bn"
        ? prediction?.calibration_note_bn ||
          "৩ডি বায়োমেট্রিক ল্যান্ডমার্ক থেকে অনুমিত। নিখুঁত ফলাফলের জন্য স্কেলে মেপে নিচের স্লাইডার থেকে মিলিয়ে নিন।"
        : language === "hi"
          ? prediction?.calibration_note_hi ||
            "3D बायोमेट्रिक लैंडमार्क से अनुमानित। सटीक परिणाम के लिए स्केल से मापकर नीचे समायोजित करें।"
          : prediction?.calibration_note_en ||
            "Estimated from 3D palm landmarks. Adjust with the ruler slider below for 100% physical calibration.";

  return (
    <div className="relative overflow-hidden rounded-3xl border border-amber-200/90 bg-gradient-to-br from-[#fffaf2] via-white to-amber-50/50 p-5 sm:p-6 shadow-sm">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-amber-800">
              <Ruler className="size-3 text-amber-600" />
              {language === "bn"
                ? "বায়োমেট্রিক উচ্চতা সূত্র"
                : language === "hi"
                  ? "बायोमेट्रिक कद सूत्र"
                  : "Anthropometric Height"}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border",
                effectiveSource === "manual_calibrated"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-sky-50 text-sky-700 border-sky-200",
              )}
            >
              <Sparkles className="size-2.5" />
              {effectiveSource === "manual_calibrated"
                ? language === "bn"
                  ? "১০০% ক্যালিব্রেটেড মাপ"
                  : language === "hi"
                    ? "100% कैलिब्रेटेड"
                    : "Calibrated Exact"
                : language === "bn"
                  ? "৩ডি এআই অনুমান"
                  : language === "hi"
                    ? "3D AI अनुमानित"
                    : "3D AI Estimated"}
            </span>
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
            {language === "bn" ? "নারী (F)" : language === "hi" ? "महिला (F)" : "Female"}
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
            {language === "bn" ? "পুরুষ (M)" : language === "hi" ? "पुरुष (M)" : "Male"}
          </button>
        </div>
      </div>

      {/* Primary Hero Metric + Interactive Controls */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Predicted Height Result Card */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-amber-300/70 bg-gradient-to-br from-[#2b1708] via-[#3c210b] to-[#1d1107] p-5 text-white shadow-md">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-200/80">
            <span>
              {language === "bn"
                ? "আনুমানিক উচ্চতা"
                : language === "hi"
                  ? "अनुमानित कद"
                  : "Predicted Height"}
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-amber-200">
              {activePred.snapped_chart_cm.toFixed(1)} cm{" "}
              {language === "bn" ? "চার্ট" : language === "hi" ? "चार्ट" : "step"}
            </span>
          </div>

          <div className="my-3">
            <div className="text-3xl sm:text-4xl font-black tracking-tight text-amber-300 tabular-nums">
              {activePred.height_range_ft_in}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-amber-100/90">
              <span className="font-bold">{activePred.height_range_cm}</span>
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

          <div className="rounded-xl bg-white/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100/90 backdrop-blur-xs">
            {summary}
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
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {prediction?.cv_estimated_hand_length_cm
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
                  value={handCm}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (!Number.isNaN(v)) {
                      setHandCm(v);
                    }
                  }}
                  onBlur={() => handleCmChange(handCm, true)}
                  className="w-14 bg-transparent text-center text-sm font-black text-foreground tabular-nums focus:outline-none"
                  aria-label="Hand length in centimeters"
                />
                <span className="text-[11px] font-bold text-muted-foreground">cm</span>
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

          {/* Slider */}
          <div className="space-y-1.5">
            <input
              type="range"
              min={16.0}
              max={23.0}
              step={0.5}
              value={Math.max(16.0, Math.min(23.0, handCm))}
              onChange={(e) => handleCmChange(parseFloat(e.target.value), false)}
              onMouseUp={() => void syncWithBackend(handCm, selectedGender)}
              onTouchEnd={() => void syncWithBackend(handCm, selectedGender)}
              className="w-full accent-amber-600 cursor-pointer"
              aria-label="Calibrate hand length slider"
            />
            <div className="flex justify-between text-[10px] font-bold text-muted-foreground tabular-nums">
              <span>16.0 cm</span>
              <span>18.0 cm</span>
              <span>20.0 cm</span>
              <span>22.0 cm</span>
              <span>23.0 cm</span>
            </div>
          </div>

          {/* Calibration Status Note */}
          <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50/50 p-3 text-[11px] leading-relaxed text-amber-950">
            <Info className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span>{calNote}</span>
              {isCalibrating && (
                <span className="ml-2 text-[10px] font-bold text-amber-700 animate-pulse">
                  Syncing...
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Full Whiteboard Chart Reference */}
      <div className="mt-4 border-t border-amber-200/60 pt-3">
        <button
          type="button"
          onClick={() => setShowChart((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 hover:text-amber-700 transition-colors cursor-pointer"
        >
          <Compass className="size-3.5 text-amber-600" />
          <span>
            {language === "bn"
              ? `সম্পূর্ণ সামুদ্রিক উচ্চতা চার্ট দেখুন (${selectedGender === "female" ? "নারী" : "পুরুষ"})`
              : language === "hi"
                ? `पूर्ण सामुद्रिक कद चार्ट देखें (${selectedGender === "female" ? "महिला" : "पुरुष"})`
                : `View Complete Anthropometric Reference Chart (${selectedGender === "female" ? "Female" : "Male"})`}
          </span>
          {showChart ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
        </button>

        {showChart && (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-amber-200/70 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-amber-50/80 text-[10px] font-black uppercase tracking-wider text-amber-900">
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
                        {row.hand_length_cm.toFixed(1)} cm
                        {isMatch && (
                          <span className="ml-2 inline-block rounded-full bg-amber-600 px-2 py-0.5 text-[9px] font-black text-white">
                            {language === "bn" ? "ম্যাচ" : language === "hi" ? "मिलान" : "Match"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2 tabular-nums">{row.height_range_ft_in}</td>
                      <td className="px-4 py-2 tabular-nums text-muted-foreground">{row.height_range_cm}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
