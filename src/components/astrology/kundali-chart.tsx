"use client";

import * as React from "react";
import type { ChartStyleType, PlanetPosition } from "@/types";
import { Sparkles, Sun, Moon as MoonIcon } from "lucide-react";
import { EastChartLines, HouseLabels, NorthChartLines, SignNumber, type HouseLabel } from "./chart-house-labels";
import {
  EAST_SIGN_FONT,
  NORTH_SIGN_FONT,
  eastSignPosition,
  eastSignShape,
  formatChartDegree,
  layoutHouseLabels,
  northHouseShape,
  northSignPosition,
  type HouseShape,
} from "./chart-label-layout";

interface KundaliChartProps {
  planets: PlanetPosition[];
  ascendantRashiIndex: number; // 0 to 11 (0=Aries, 1=Taurus...)
  chartStyle?: ChartStyleType;
  className?: string;
  language?: "en" | "bn" | "hi";
}

const RASHI_SHORT = [
  "Ari", "Tau", "Gem", "Can", "Leo", "Vir", "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis"
];

const RASHI_BN = [
  "মেষ", "বৃষ", "মিথুন", "কর্কট", "সিংহ", "কন্যা", "তুলা", "বৃশ্চিক", "ধনু", "মকর", "কুম্ভ", "মীন"
];

const RASHI_HI = [
  "मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"
];

export function KundaliChart({
  planets,
  ascendantRashiIndex,
  chartStyle = "north_indian",
  className = "",
  language = "en",
}: KundaliChartProps) {
  // Theme state: "parchment" (warm sacred gold) or "cosmic" (deep midnight gold)
  const [theme, setTheme] = React.useState<"parchment" | "cosmic">("parchment");

  // Map planets to houses (1 to 12)
  const planetsByHouse = React.useMemo(() => {
    const map: Record<number, PlanetPosition[]> = {};
    for (let h = 1; h <= 12; h++) map[h] = [];
    for (const p of planets) {
      if (p.house >= 1 && p.house <= 12) {
        map[p.house].push(p);
      }
    }
    return map;
  }, [planets]);

  // Map planets to zodiac signs (0 to 11) for South Indian chart
  const planetsBySign = React.useMemo(() => {
    const map: Record<number, PlanetPosition[]> = {};
    for (let s = 0; s < 12; s++) map[s] = [];
    for (const p of planets) {
      if (p.sign_index >= 0 && p.sign_index < 12) {
        map[p.sign_index].push(p);
      }
    }
    return map;
  }, [planets]);

  // Sign number inside each house in North Indian chart (1=Aries to 12=Pisces)
  const getHouseRashiNum = (houseNum: number) => {
    return ((ascendantRashiIndex + (houseNum - 1)) % 12) + 1;
  };

  const getAscendantLabel = () => {
    if (language === "bn") return "লগ্ন";
    if (language === "hi") return "लग्न";
    return "Lagna (Asc)";
  };

  // Theme styling tokens
  const isCosmic = theme === "cosmic";
  const bgFill = isCosmic ? "#0d111c" : "#fffef7";
  const strokeColor = isCosmic ? "#eab308" : "#c59b27";
  const strokeSubtle = isCosmic ? "rgba(234, 179, 8, 0.35)" : "rgba(197, 155, 39, 0.45)";
  const textColor = isCosmic ? "#fef08a" : "#78350f";
  const ascColor = isCosmic ? "#f59e0b" : "#991b1b";

  const toHouseLabels = (list: PlanetPosition[]): HouseLabel[] =>
    list.map((p) => ({
      key: p.name,
      name: p.name,
      code: p.name === "Asc" || p.name === "Ascendant" ? "Asc" : p.name.slice(0, 2),
      retro: p.is_retrograde && !p.name.startsWith("Asc"),
      degree: formatChartDegree(p.degree_in_sign),
      color: p.name === "Moon" ? (isCosmic ? "#fbbf24" : "#b45309") : isCosmic ? "#fef3c7" : "#1c1917",
    }));

  /** The Lagna house names itself in one line at the top; planets keep clear of it. */
  const withLagnaMark = (shape: HouseShape, mark: { x: number; y: number }): HouseShape => ({
    ...shape,
    avoid: [...shape.avoid, { x0: mark.x - 36, x1: mark.x + 36, y0: mark.y - 9, y1: mark.y + 9 }],
  });

  const renderHouse = (
    key: string,
    list: PlanetPosition[],
    shape: HouseShape,
    sign: { at: { x: number; y: number }; number: number; size: number },
    lagnaMark: { x: number; y: number } | null,
  ) => {
    const labels = toHouseLabels(list);
    return (
      <g key={key}>
        <SignNumber at={sign.at} sign={sign.number} size={sign.size} color={textColor} />
        {lagnaMark && (
          <text
            x={lagnaMark.x}
            y={lagnaMark.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="11"
            fontWeight="800"
            fill={ascColor}
          >
            {getAscendantLabel()}
          </text>
        )}
        <HouseLabels
          labels={labels}
          layout={layoutHouseLabels(lagnaMark ? withLagnaMark(shape, lagnaMark) : shape, labels)}
          degreeColor={isCosmic ? "#fcd34d" : "#64748b"}
        />
      </g>
    );
  };

  const renderPlanetBadges = (list: PlanetPosition[]) => {
    if (!list || list.length === 0) return null;
    return (
      <div className="flex flex-wrap items-center justify-center gap-1 max-w-[95%]">
        {list.map((p) => {
          const isMoon = p.name === "Moon";
          return (
            <span
              key={p.name}
              className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-4xs font-bold tabular-nums shadow-xs transition-transform ${
                isMoon
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white ring-1 ring-amber-300 font-black scale-105"
                  : isCosmic
                  ? "bg-slate-800/90 text-amber-100 border border-amber-500/30"
                  : "bg-white text-ink-950 border border-amber-300/80 shadow-2xs"
              }`}
            >
              <span>{p.name.slice(0, 2)}</span>
              <span className={`text-5xs ${isMoon ? "text-amber-100" : isCosmic ? "text-amber-300/80" : "text-ink-600"}`}>
                {Math.floor(p.degree_in_sign)}°
              </span>
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Chart Theme & Style Bar */}
      <div className="flex items-center justify-between px-2 text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground font-semibold">
          <Sparkles className="size-3.5 text-amber-500" />
          <span>
            {chartStyle === "north_indian"
              ? "North Indian (Diamond)"
              : chartStyle === "south_indian"
              ? "South Indian (Fixed Grid)"
              : "East Indian (Bengali)"}
          </span>
        </div>

        {/* Theme Mode Toggle (Parchment vs Cosmic) */}
        <div className="flex items-center gap-1 rounded-xl bg-surface-muted p-1 border border-border/70 text-2xs font-semibold">
          <button
            type="button"
            onClick={() => setTheme("parchment")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
              !isCosmic
                ? "bg-white text-amber-900 shadow-2xs font-bold border border-amber-200"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sun className="size-3 text-amber-500" />
            <span>Parchment</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme("cosmic")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-all ${
              isCosmic
                ? "bg-slate-900 text-amber-300 shadow-2xs font-bold border border-amber-500/40"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <MoonIcon className="size-3 text-amber-400" />
            <span>Cosmic</span>
          </button>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
          CHART RENDERER
      --------------------------------------------------------------------- */}
      <div
        className={`relative w-full max-w-[440px] aspect-square mx-auto rounded-2xl overflow-hidden select-none border-2 transition-colors duration-200 ${
          isCosmic
            ? "bg-[#0d111c] border-amber-500/60 shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
            : "bg-[#fefaf8] border-amber-400/80 shadow-[0_8px_30px_rgba(217,119,6,0.12)]"
        }`}
      >
        {/* ===================================================================
            1. NORTH INDIAN DIAMOND CHART
        =================================================================== */}
        {chartStyle === "north_indian" && (
          <svg viewBox="0 0 400 400" className="w-full h-full">
            <rect x="0" y="0" width="400" height="400" fill={bgFill} />
            <NorthChartLines stroke={strokeColor} width={2} />
            {Array.from({ length: 12 }, (_, i) => i + 1).map((h) =>
              renderHouse(
                `north-${h}`,
                planetsByHouse[h],
                northHouseShape(h),
                { at: northSignPosition(h), number: getHouseRashiNum(h), size: NORTH_SIGN_FONT },
                h === 1 ? { x: 200, y: 58 } : null,
              ),
            )}
          </svg>
        )}

        {/* ===================================================================
            2. SOUTH INDIAN SQUARE CHART
        =================================================================== */}
        {chartStyle === "south_indian" && (
          <div className="grid grid-cols-4 grid-rows-4 w-full h-full p-1.5">
            {[
              11, 0, 1, 2,   // Top: Pisces, Aries, Taurus, Gemini
              10, -1, -1, 3, // Row 2: Aquarius, center, center, Cancer
              9, -1, -1, 4,  // Row 3: Capricorn, center, center, Leo
              8, 7, 6, 5,    // Bottom: Sagittarius, Scorpio, Libra, Virgo
            ].map((signIdx, idx) => {
              if (signIdx === -1) {
                if (idx === 5) {
                  return (
                    <div
                      key="center-area"
                      className="col-span-2 row-span-2 flex flex-col items-center justify-center p-3 text-center border-2 border-dashed rounded-xl"
                      style={{
                        borderColor: strokeSubtle,
                        backgroundColor: isCosmic ? "rgba(13, 17, 28, 0.6)" : "rgba(255, 254, 247, 0.7)",
                      }}
                    >
                      <span className="text-xs font-bold" style={{ color: textColor }}>South Indian</span>
                      <span className="text-3xs opacity-75" style={{ color: textColor }}>Fixed Zodiac Grid</span>
                      <span className="mt-1 text-2xs font-extrabold" style={{ color: ascColor }}>
                        {getAscendantLabel()}: {RASHI_SHORT[ascendantRashiIndex]}
                      </span>
                    </div>
                  );
                }
                return null;
              }

              const isAscendant = signIdx === ascendantRashiIndex;
              const signPlanets = planetsBySign[signIdx] || [];

              return (
                <div
                  key={idx}
                  className="p-1 flex flex-col justify-between border transition-colors rounded-sm"
                  style={{
                    borderColor: strokeSubtle,
                    backgroundColor: isAscendant
                      ? isCosmic ? "rgba(234, 179, 8, 0.12)" : "rgba(217, 119, 6, 0.08)"
                      : "transparent",
                  }}
                >
                  <div className="flex items-center justify-between text-4xs font-bold">
                    <span style={{ color: textColor }}>{RASHI_SHORT[signIdx]}</span>
                    {isAscendant && (
                      <span className="font-extrabold uppercase text-5xs" style={{ color: ascColor }}>
                        ASC
                      </span>
                    )}
                  </div>
                  <div className="my-auto flex flex-wrap gap-0.5 justify-center">
                    {renderPlanetBadges(signPlanets)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ===================================================================
            3. EAST INDIAN (BENGALI) CHART
        =================================================================== */}
        {chartStyle === "east_indian" && (
          <>
            <svg viewBox="0 0 400 400" className="w-full h-full">
              <rect x="0" y="0" width="400" height="400" fill={bgFill} />
              <EastChartLines stroke={strokeColor} width={1.8} />
              {/* Fixed signs: Aries top middle, then anticlockwise */}
              {Array.from({ length: 12 }, (_, i) => i + 1).map((sign) =>
                renderHouse(
                  `east-${sign}`,
                  planetsBySign[sign - 1],
                  eastSignShape(sign),
                  { at: eastSignPosition(sign), number: sign, size: EAST_SIGN_FONT },
                  null,
                ),
              )}
            </svg>

            {/* Center Label */}
            <div className="absolute top-[35%] left-[35%] w-[30%] h-[30%] flex flex-col items-center justify-center p-1 text-center pointer-events-none">
              <span className="text-xs font-bold" style={{ color: textColor }}>East Indian</span>
              <span className="text-3xs opacity-75" style={{ color: textColor }}>{language === "bn" ? "বাংলা ঐতিহ্যবাহী ছক" : language === "hi" ? "पारंपरिक बंगाली कुंडली" : "Traditional Bengali chart"}</span>
              <span className="mt-1 text-2xs font-extrabold" style={{ color: ascColor }}>
                {getAscendantLabel()}: {language === "bn" ? RASHI_BN[ascendantRashiIndex] : RASHI_SHORT[ascendantRashiIndex]}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
