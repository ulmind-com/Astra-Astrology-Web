"use client";

import * as React from "react";
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Smartphone,
  X,
} from "lucide-react";

import type { PalmLanguage } from "@/lib/palm-reading-translations";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "astra_screen_px_per_mm_v1";
const ISO_CARD_WIDTH_MM = 85.6;
const ISO_CARD_HEIGHT_MM = 53.98;

interface PalmScreenDpiRulerModalProps {
  open: boolean;
  onClose: () => void;
  language: PalmLanguage;
  initialHandCm?: number;
  onApplyMeasurement: (cm: number) => void;
}

const PHONE_SIZE_PRESETS = [
  { id: "compact_phone", labelEn: `Compact (~6.1")`, labelBn: `কম্প্যাক্ট (~6.1")`, labelHi: `कॉम्पैक्ट (~6.1")`, pxPerMm: 6.04 },
  { id: "standard_phone", labelEn: `Standard (~6.5")`, labelBn: `স্ট্যান্ডার্ড (~6.5")`, labelHi: `स्टैंडर्ड (~6.5")`, pxPerMm: 5.85 },
  { id: "retina_laptop", labelEn: "MacBook / Tablet", labelBn: "ট্যাব / ল্যাপটপ", labelHi: "टैब / लैपटॉप", pxPerMm: 4.47 },
  { id: "desktop_monitor", labelEn: "Desktop Monitor", labelBn: "ডেস্কটপ মনিটর", labelHi: "डेस्कटॉप मॉनिटर", pxPerMm: 3.78 },
] as const;

function clampPxPerMm(val: number): number {
  if (!Number.isFinite(val)) return 6.0;
  return Math.max(2.5, Math.min(18.0, Math.round(val * 100) / 100));
}

function estimateSmartDefaultPxPerMm(): number {
  if (typeof window === "undefined") return 5.85;
  const sw = Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight);
  const dpr = window.devicePixelRatio || 1;
  if (sw <= 480) {
    return dpr >= 2.8 ? 6.04 : 5.85;
  }
  if (sw <= 1024) return 4.47;
  return dpr >= 1.8 ? 4.47 : 3.78;
}

export function PalmScreenDpiRulerModal({
  open,
  onClose,
  language,
  initialHandCm = 18.5,
  onApplyMeasurement,
}: PalmScreenDpiRulerModalProps) {
  const cm = language === "bn" ? "সেমি" : language === "hi" ? "सेमी" : "cm";
  const mm = language === "bn" ? "মিমি" : language === "hi" ? "मिमी" : "mm";
  const [pxPerMm, setPxPerMm] = React.useState<number>(6.0);
  const [hasSavedCalibration, setHasSavedCalibration] = React.useState(false);
  const [step, setStep] = React.useState<"calibrate" | "measure">("calibrate");

  const [rulerMode, setRulerMode] = React.useState<"direct" | "split_10cm">("split_10cm");
  const [directCm, setDirectCm] = React.useState<number>(
    Math.max(12.0, Math.min(24.0, Math.round(initialHandCm * 10) / 10)),
  );
  const [remainderCm, setRemainderCm] = React.useState<number>(
    Math.max(2.0, Math.min(14.0, Math.round((initialHandCm - 10.0) * 10) / 10)),
  );

  const rulerAreaRef = React.useRef<HTMLDivElement>(null);
  const draggingRef = React.useRef(false);
  const [rulerWidthPx, setRulerWidthPx] = React.useState<number>(320);

  React.useEffect(() => {
    if (!open) return;
    setDirectCm(Math.max(12.0, Math.min(24.0, Math.round(initialHandCm * 10) / 10)));
    setRemainderCm(Math.max(2.0, Math.min(14.0, Math.round((initialHandCm - 10.0) * 10) / 10)));
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseFloat(saved);
        if (Number.isFinite(parsed) && parsed >= 2.5 && parsed <= 18.0) {
          setPxPerMm(clampPxPerMm(parsed));
          setHasSavedCalibration(true);
          setStep("measure");
          return;
        }
      }
    } catch {
      // Ignore storage failures
    }
    // Open directly in touch ruler using smart device heuristic + 1-tap presets!
    setPxPerMm(estimateSmartDefaultPxPerMm());
    setHasSavedCalibration(false);
    setStep("measure");
  }, [open, initialHandCm]);

  React.useEffect(() => {
    if (!open) return;
    const node = rulerAreaRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const updateWidth = () => {
      const w = node.clientWidth;
      if (w > 0) setRulerWidthPx(w);
    };
    updateWidth();
    const obs = new ResizeObserver(updateWidth);
    obs.observe(node);
    return () => obs.disconnect();
  }, [open, step]);

  const maxVisibleCm = React.useMemo(() => {
    const pxPerCm = pxPerMm * 10;
    return Math.max(5, Math.floor(((rulerWidthPx - 24) / pxPerCm) * 10) / 10);
  }, [rulerWidthPx, pxPerMm]);

  React.useEffect(() => {
    if (maxVisibleCm >= 23.0) {
      setRulerMode("direct");
    } else {
      setRulerMode("split_10cm");
    }
  }, [maxVisibleCm]);

  if (!open) return null;

  const estimatedPpi = Math.round(pxPerMm * 25.4);
  const activeMeasuredCm =
    rulerMode === "direct"
      ? Math.round(directCm * 10) / 10
      : Math.round((10.0 + remainderCm) * 10) / 10;

  const handleSaveCalibration = () => {
    const safe = clampPxPerMm(pxPerMm);
    setPxPerMm(safe);
    setHasSavedCalibration(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(safe));
    } catch {
      // Non-fatal
    }
    setStep("measure");
  };

  const handleApply = () => {
    const clamped = Math.max(12.0, Math.min(25.0, activeMeasuredCm));
    onApplyMeasurement(clamped);
    onClose();
  };

  const updateMeasurementFromClientX = (clientX: number, targetEl: HTMLDivElement) => {
    const rect = targetEl.getBoundingClientRect();
    const xPx = Math.max(0, Math.min(rect.width, clientX - rect.left - 12));
    const tappedCm = xPx / (pxPerMm * 10);
    if (rulerMode === "direct") {
      setDirectCm(Math.max(12.0, Math.min(24.0, Math.round(tappedCm * 10) / 10)));
    } else {
      setRemainderCm(Math.max(2.0, Math.min(14.0, Math.round(tappedCm * 10) / 10)));
    }
  };

  const handleRulerTap = (e: React.MouseEvent<HTMLDivElement>) => {
    updateMeasurementFromClientX(e.clientX, e.currentTarget);
  };

  const handleApplyPreset = (presetPxPerMm: number) => {
    const safe = clampPxPerMm(presetPxPerMm);
    setPxPerMm(safe);
    setHasSavedCalibration(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(safe));
    } catch {
      // Non-fatal
    }
  };

  const spanMaxCm = rulerMode === "direct" ? 24 : 14;
  const activeBarCm = rulerMode === "direct" ? directCm : remainderCm;
  const tickCount = spanMaxCm + 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-amber-200 bg-white p-5 sm:p-6 shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-3 border-b border-amber-100 pb-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-800">
              <Smartphone className="size-3 text-amber-600" />
              {language === "bn"
                ? "স্ক্রিন রুলার ক্যালিব্রেটর"
                : language === "hi"
                  ? "स्क्रीन रूलर कैलिब्रेटर"
                  : "True-DPI Screen Ruler Calibrator"}
            </span>
            <h3 className="text-lg font-black text-foreground">
              {step === "calibrate"
                ? language === "bn"
                  ? "ধাপ ১: আপনার স্ক্রিন একবার কার্ড দিয়ে মেলান"
                  : language === "hi"
                    ? "चरण 1: अपने स्क्रीन को एक बार कार्ड से मिलाएं"
                    : "Step 1: Calibrate Screen PPI Once Using Any Card"
                : language === "bn"
                  ? "ধাপ ২: ফোনের স্ক্রিনেই হাতের মাপ নিন (০.১ সেমি)"
                  : language === "hi"
                    ? "चरण 2: स्क्रीन पर ही हथेली मापें (0.1 सेमी)"
                    : "Step 2: Measure Your Palm Directly on Screen (0.1 cm)"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl border border-border p-1.5 text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Step Navigation Pills */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-amber-200/80 bg-amber-50/50 p-1">
            <button
              type="button"
              onClick={() => setStep("calibrate")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-all cursor-pointer",
                step === "calibrate"
                  ? "bg-amber-600 text-white shadow-2xs"
                  : "text-amber-900 hover:bg-amber-100/60",
              )}
            >
              <CreditCard className="size-3.5" />
              {language === "bn" ? "১. কার্ড ক্যালিব্রেশন" : language === "hi" ? "1. कार्ड कैलिब्रेशन" : "1. Card DPI Setup"}
            </button>
            <button
              type="button"
              onClick={() => setStep("measure")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-all cursor-pointer",
                step === "measure"
                  ? "bg-amber-600 text-white shadow-2xs"
                  : "text-amber-900 hover:bg-amber-100/60",
              )}
            >
              <Ruler className="size-3.5" />
              {language === "bn" ? "২. হাতের মাপ" : language === "hi" ? "2. हथेली माप" : "2. Touch Ruler"}
            </button>
          </div>

          <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
            {hasSavedCalibration ? "✓ " : ""}
            {estimatedPpi} PPI ({pxPerMm.toFixed(2)} px/mm)
          </span>
        </div>

        {step === "calibrate" ? (
          <div className="mt-4 space-y-4">
            <p className="text-xs leading-relaxed text-muted-foreground">
              {language === "bn"
                ? "যেকোনো একটি স্ট্যান্ডার্ড এটিএম / ডেবিট / আধার কার্ড (85.6 মিমি × 54.0 মিমি) স্ক্রিনের বক্সটির ওপর ধরে স্লাইডার সরান যাতে বক্সটি কার্ডের ঠিক সমান হয়। একবার সেভ করলে আপনার ফোনের স্ক্রিন স্থায়ী স্কেল হয়ে যাবে।"
                : language === "hi"
                  ? "अपना कोई भी एटीएम / डेबिट / आधार कार्ड (85.6 मिमी × 54.0 मिमी) स्क्रीन बॉक्स पर रखें और स्लाइडर से बॉक्स को कार्ड के बिल्कुल बराबर मिलाएं।"
                  : "Hold any standard ATM, Debit, Credit, or ID card (85.6 × 54.0 mm) gently against your screen and slide until this rectangle matches your physical card size."}
            </p>

            {/* Virtual Card Target */}
            <div className="flex justify-center overflow-x-auto rounded-2xl border border-amber-200/80 bg-[#fffaf2] p-4">
              <div
                style={{
                  width: `${Math.round(ISO_CARD_WIDTH_MM * pxPerMm)}px`,
                  height: `${Math.round(ISO_CARD_HEIGHT_MM * pxPerMm)}px`,
                }}
                className="relative shrink-0 rounded-xl border-2 border-amber-600 bg-gradient-to-br from-[#2b1708] via-[#41250e] to-[#1d1107] p-3 text-white shadow-lg flex flex-col justify-between transition-all duration-75"
              >
                <div className="flex items-center justify-between text-[10px] font-black tracking-wider text-amber-200">
                  <span>{language === "bn" ? "কার্ডের আসল মাপ" : language === "hi" ? "कार्ड का असली माप" : "Standard card size"}</span>
                  <span>85.6 × 54.0 {mm}</span>
                </div>
                <div className="h-6 w-9 rounded-md border border-amber-300/60 bg-amber-400/20" />
                <div className="text-[10px] font-bold text-white/80">
                  {language === "bn"
                    ? "আপনার কার্ডের মাপ এখানে মেলান"
                    : language === "hi"
                      ? "अपने कार्ड का आकार यहाँ मिलाएं"
                      : "Align physical card edge to this border"}
                </div>
              </div>
            </div>

            {/* Calibration Slider */}
            <div className="rounded-2xl border border-border bg-surface-muted/40 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>
                  {language === "bn"
                    ? "স্ক্রিন স্কেল সূক্ষ্ম নিয়ন্ত্রণ"
                    : language === "hi"
                      ? "स्क्रीन स्केल सूक्ष्म नियंत्रण"
                      : "Fine-tune Screen Scale"}
                </span>
                <span className="tabular-nums text-amber-800">{pxPerMm.toFixed(2)} px/mm</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setPxPerMm((v) => clampPxPerMm(v - 0.05))}
                  aria-label="Decrease px per mm"
                  className="flex size-8 items-center justify-center rounded-xl border border-amber-200 bg-white text-foreground hover:bg-amber-50 cursor-pointer"
                >
                  <Minus className="size-3.5" />
                </button>
                <input
                  type="range"
                  min={2.5}
                  max={15.0}
                  step={0.05}
                  value={pxPerMm}
                  onChange={(e) => setPxPerMm(clampPxPerMm(parseFloat(e.target.value)))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setPxPerMm((v) => clampPxPerMm(v + 0.05))}
                  aria-label="Increase px per mm"
                  className="flex size-8 items-center justify-center rounded-xl border border-amber-200 bg-white text-foreground hover:bg-amber-50 cursor-pointer"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleSaveCalibration}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-black text-white shadow-sm hover:bg-amber-700 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="size-4" />
                {language === "bn"
                  ? "ক্যালিব্রেশন সেভ করে হাত মাপুন"
                  : language === "hi"
                    ? "कैलिब्रेशन सहेजें व हाथ मापें"
                    : "Save Screen Calibration & Measure"}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* 1-Tap Device Size Presets (Zero Card Needed!) */}
            <div className="rounded-2xl border border-amber-200/70 bg-white p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-black text-foreground">
                  {language === "bn"
                    ? "১-ট্যাপ ডিভাইস সাইজ প্রিসেট (কার্ড ছাড়াই):"
                    : language === "hi"
                      ? "1-टैप डिवाइस साइज़ प्रीसेट (बिना कार्ड):"
                      : "1-Tap Screen Preset (Zero Card Needed):"}
                </span>
                <button
                  type="button"
                  onClick={() => setStep("calibrate")}
                  className="text-[11px] font-bold text-amber-700 hover:underline cursor-pointer"
                >
                  {language === "bn" ? "কার্ড দিয়ে সূক্ষ্ম মেলান →" : language === "hi" ? "एटीएम कार्ड से सटीक मिलाएँ →" : "Fine-tune with ATM Card →"}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PHONE_SIZE_PRESETS.map((preset) => {
                  const isActive = Math.abs(pxPerMm - preset.pxPerMm) < 0.08;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(preset.pxPerMm)}
                      className={cn(
                        "rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer",
                        isActive
                          ? "border-emerald-500 bg-emerald-600 text-white"
                          : "border-amber-200 bg-amber-50/50 text-amber-950 hover:bg-amber-100/70",
                      )}
                    >
                      {language === "bn" ? preset.labelBn : language === "hi" ? preset.labelHi : preset.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mode Switcher: Direct (Desktop/Tablet) vs 2-Step 10 cm (Phone) */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/50 p-3">
              <div className="text-[11px] font-bold text-amber-950">
                {rulerMode === "split_10cm"
                  ? language === "bn"
                    ? "মোবাইল ২-ধাপ মোড (প্রথমে কব্জি থেকে ১০ সেমি দাগ দিন, তারপর বাকি অংশ মাপুন)"
                    : language === "hi"
                      ? "फोन 2-स्टेप मोड (पहले कलाई से 10 सेमी निशान लगाएं, फिर शेष मापें)"
                      : "Phone 2-Step Mode: First mark 10 cm from wrist crease, then measure remainder from 10 cm mark"
                  : language === "bn"
                    ? "ডাইরেক্ট ফুল-স্প্যান রুলার (কব্জি ০ সেমি-তে রেখে মধ্যমার ডগায় ট্যাপ করুন)"
                    : language === "hi"
                      ? "डायरेक्ट फुल रूलर (कलाई 0 सेमी पर रखकर मध्यमा की नोक पर टैप करें)"
                      : "Direct Full Ruler: Place wrist crease at 0 cm and tap beneath your middle fingertip"}
              </div>
              <div className="inline-flex rounded-lg border border-amber-200 bg-white p-0.5 text-[11px] font-bold shrink-0">
                <button
                  type="button"
                  onClick={() => setRulerMode("split_10cm")}
                  className={cn(
                    "rounded-md px-2.5 py-1 cursor-pointer transition-colors",
                    rulerMode === "split_10cm" ? "bg-amber-600 text-white" : "text-muted-foreground",
                  )}
                >
                  {language === "bn" ? "২-ধাপ (১০ সেমি+)" : language === "hi" ? "2 चरण (10 सेमी+)" : "2-Step Phone (10cm+)"}
                </button>
                <button
                  type="button"
                  onClick={() => setRulerMode("direct")}
                  className={cn(
                    "rounded-md px-2.5 py-1 cursor-pointer transition-colors",
                    rulerMode === "direct" ? "bg-amber-600 text-white" : "text-muted-foreground",
                  )}
                >
                  {language === "bn" ? "সম্পূর্ণ রুলার" : language === "hi" ? "पूरा रूलर" : "Full Span"}
                </button>
              </div>
            </div>

            {/* Live True-DPI Physical Ruler Canvas (Supports 1-Finger Drag!) */}
            <div
              ref={rulerAreaRef}
              onClick={handleRulerTap}
              onPointerDown={(e) => {
                draggingRef.current = true;
                updateMeasurementFromClientX(e.clientX, e.currentTarget);
              }}
              onPointerMove={(e) => {
                if (draggingRef.current) {
                  updateMeasurementFromClientX(e.clientX, e.currentTarget);
                }
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              onPointerLeave={() => {
                draggingRef.current = false;
              }}
              style={{ touchAction: "none" }}
              className="relative overflow-x-auto rounded-2xl border border-amber-300 bg-[#1f1309] p-3 text-white select-none cursor-ew-resize shadow-inner"
            >
              <div
                style={{ width: `${Math.round(spanMaxCm * pxPerMm * 10 + 24)}px` }}
                className="relative h-28"
              >
                {/* Reference Pin Line at 10 cm in Phone Mode */}
                {rulerMode === "split_10cm" && (
                  <div
                    style={{ left: `${Math.round(10 * pxPerMm * 10)}px` }}
                    className="absolute top-0 bottom-0 z-10 w-0.5 bg-sky-400/90"
                  >
                    <span className="absolute -bottom-0.5 -translate-x-1/2 rounded bg-sky-500 px-1.5 py-0.5 text-[9px] font-black text-white whitespace-nowrap">
                      10.0 {cm}
                    </span>
                  </div>
                )}

                {/* Highlighted Active Measurement Bar */}
                <div
                  style={{ width: `${Math.round(activeBarCm * pxPerMm * 10)}px` }}
                  className="absolute left-0 top-9 bottom-6 rounded-r-lg bg-emerald-500/35 border-r-2 border-emerald-400 transition-all duration-75"
                >
                  <span className="absolute -right-8 -top-5 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-black text-white shadow">
                    {activeMeasuredCm.toFixed(1)} {cm}
                  </span>
                </div>

                {/* Ruler Ticks */}
                <div className="relative h-9 border-b border-amber-300/40">
                  {Array.from({ length: tickCount }).map((_, cmIdx) => (
                    <React.Fragment key={cmIdx}>
                      <div
                        style={{ left: `${Math.round(cmIdx * pxPerMm * 10)}px` }}
                        className="absolute top-0 flex flex-col items-start"
                      >
                        <div className="h-5 w-[1.5px] bg-amber-300" />
                        <span className="mt-0.5 -translate-x-1/2 text-[9px] font-black text-amber-200 tabular-nums">
                          {rulerMode === "split_10cm" ? `+${cmIdx}` : cmIdx}
                        </span>
                      </div>
                      {cmIdx < tickCount - 1 && (
                        <div
                          style={{ left: `${Math.round((cmIdx + 0.5) * pxPerMm * 10)}px` }}
                          className="absolute top-0 h-3 w-px bg-amber-300/55"
                        />
                      )}
                    </React.Fragment>
                  ))}
                </div>

                <div className="mt-9 text-[10px] font-semibold text-amber-100/80">
                  {rulerMode === "split_10cm"
                    ? language === "bn"
                      ? "নোট: ১০ সেমি রেফারেন্স লাইনের ওপর কব্জির +১০ সেমি চিহ্ন বসিয়ে আঙুলের ডগায় ট্যাপ করুন।"
                      : language === "hi" ? "हथेली का 10 सेमी वाला निशान बाएँ किनारे (0) पर रखें और मध्यमा के सिरे के नीचे टैप करें।" : "Align your 10 cm palm mark at the left edge (0) and tap under your middle fingertip."
                    : language === "bn"
                      ? "নোট: বাম প্রান্তের ০ চিহ্নে কব্জির প্রথম ভাঁজ বসিয়ে মধ্যমা আঙুলের ডগায় ট্যাপ করুন।"
                      : language === "hi" ? "कलाई की पहली रेखा बाएँ किनारे (0) पर रखें और मध्यमा के सिरे के नीचे टैप करें।" : "Place wrist crease at left edge (0) and tap beneath your middle fingertip."}
                </div>
              </div>
            </div>

            {/* Fine +/- Control & Result Readout */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-[#fffaf2] p-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {language === "bn" ? "মাপা হাতের দৈর্ঘ্য" : language === "hi" ? "मापी गई हथेली लंबाई" : "Measured Span"}
                </div>
                <div className="text-2xl font-black text-amber-900 tabular-nums">
                  {activeMeasuredCm.toFixed(1)} {cm}
                </div>
              </div>

              <div className="flex flex-1 max-w-xs items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    rulerMode === "direct"
                      ? setDirectCm((v) => Math.max(12.0, Math.round((v - 0.1) * 10) / 10))
                      : setRemainderCm((v) => Math.max(2.0, Math.round((v - 0.1) * 10) / 10))
                  }
                  aria-label="Decrease 0.1 cm"
                  className="flex size-8 items-center justify-center rounded-xl border border-amber-200 bg-white hover:bg-amber-50 cursor-pointer"
                >
                  <Minus className="size-3.5" />
                </button>
                <input
                  type="range"
                  min={rulerMode === "direct" ? 12.0 : 2.0}
                  max={rulerMode === "direct" ? 24.0 : 14.0}
                  step={0.1}
                  value={activeBarCm}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (rulerMode === "direct") setDirectCm(v);
                    else setRemainderCm(v);
                  }}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() =>
                    rulerMode === "direct"
                      ? setDirectCm((v) => Math.min(24.0, Math.round((v + 0.1) * 10) / 10))
                      : setRemainderCm((v) => Math.min(14.0, Math.round((v + 0.1) * 10) / 10))
                  }
                  aria-label="Increase 0.1 cm"
                  className="flex size-8 items-center justify-center rounded-xl border border-amber-200 bg-white hover:bg-amber-50 cursor-pointer"
                >
                  <Plus className="size-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep("calibrate")}
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-50 cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  {language === "bn" ? "কার্ড" : language === "hi" ? "कार्ड" : "Card"}
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
                >
                  <CheckCircle2 className="size-3.5" />
                  {language === "bn" ? "প্রয়োগ করুন" : language === "hi" ? "लागू करें" : "Apply"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
