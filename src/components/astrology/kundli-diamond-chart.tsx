"use client";

import * as React from "react";
import type { KundliChartPlanet } from "@/types";
import { EastChartLines, SignNumber } from "./chart-house-labels";
import {
  EAST_SIGN_FONT,
  NORTH_SIGN_FONT,
  RETROGRADE_MARK,
  SOUTH_SIGN_FONT,
  degreeRise,
  eastSignPosition,
  eastSignShape,
  formatChartDegree,
  layoutHouseLabels,
  northHouseShape,
  northSignPosition,
  southBoxShape,
  type LabelInput,
  type LabelLayout,
} from "./chart-label-layout";

export type ChartStyleType = "north" | "south" | "east" | "wheel";

interface KundliDiamondChartProps {
  title?: string;
  planets: KundliChartPlanet[];
  ascSignNum: number; // 1 (Aries) to 12 (Pisces)
  isNavamsa?: boolean;
  chartStyle?: ChartStyleType;
  className?: string;
}

// Fixed South Indian Zodiac box indices (row, col) in a 4x4 grid
// 0=Pisces, 1=Aries, 2=Taurus, 3=Gemini, 4=Cancer, 5=Leo, 6=Virgo, 7=Libra, 8=Scorpio, 9=Sagittarius, 10=Capricorn, 11=Aquarius
const SOUTH_INDIAN_SIGNS = [
  { signNum: 12, name: "Pisces", col: 0, row: 0 },
  { signNum: 1, name: "Aries", col: 1, row: 0 },
  { signNum: 2, name: "Taurus", col: 2, row: 0 },
  { signNum: 3, name: "Gemini", col: 3, row: 0 },
  { signNum: 4, name: "Cancer", col: 3, row: 1 },
  { signNum: 5, name: "Leo", col: 3, row: 2 },
  { signNum: 6, name: "Virgo", col: 3, row: 3 },
  { signNum: 7, name: "Libra", col: 2, row: 3 },
  { signNum: 8, name: "Scorpio", col: 1, row: 3 },
  { signNum: 9, name: "Sagittarius", col: 0, row: 3 },
  { signNum: 10, name: "Capricorn", col: 0, row: 2 },
  { signNum: 11, name: "Aquarius", col: 0, row: 1 },
];

const toLabels = (list: KundliChartPlanet[]): LabelInput[] =>
  list.map((p, i) => ({
    key: `${p.name}-${i}`,
    code: p.code,
    retro: Boolean(p.is_retrograde) && p.name !== "Asc",
    degree: formatChartDegree(p.degree),
  }));

export function KundliDiamondChart({
  title,
  planets,
  ascSignNum,
  isNavamsa = false,
  chartStyle = "north",
  className = "",
}: KundliDiamondChartProps) {
  // Group planets by house (1 to 12) for North chart
  const planetsByHouse = React.useMemo(() => {
    const map: Record<number, KundliChartPlanet[]> = {};
    for (let h = 1; h <= 12; h++) map[h] = [];

    planets.forEach((p) => {
      const targetHouse = isNavamsa ? p.d9_house_num : p.house_num;
      if (targetHouse >= 1 && targetHouse <= 12) {
        map[targetHouse].push(p);
      }
    });

    return map;
  }, [planets, isNavamsa]);

  // Group planets by sign (1 to 12) for South & East charts
  const planetsBySign = React.useMemo(() => {
    const map: Record<number, KundliChartPlanet[]> = {};
    for (let s = 1; s <= 12; s++) map[s] = [];

    planets.forEach((p) => {
      const targetSign = isNavamsa ? p.d9_sign_num : p.sign_num;
      if (targetSign >= 1 && targetSign <= 12) {
        map[targetSign].push(p);
      }
    });

    return map;
  }, [planets, isNavamsa]);

  // Label positions per house / sign box: as large as the house allows, never overlapping.
  const northLayouts = React.useMemo(() => {
    const out: Record<number, LabelLayout> = {};
    for (let h = 1; h <= 12; h++) out[h] = layoutHouseLabels(northHouseShape(h), toLabels(planetsByHouse[h]));
    return out;
  }, [planetsByHouse]);

  const southLayouts = React.useMemo(() => {
    const out: Record<number, LabelLayout> = {};
    for (const box of SOUTH_INDIAN_SIGNS) {
      out[box.signNum] = layoutHouseLabels(
        southBoxShape(box.col, box.row, box.signNum === ascSignNum),
        toLabels(planetsBySign[box.signNum]),
      );
    }
    return out;
  }, [planetsBySign, ascSignNum]);

  const eastLayouts = React.useMemo(() => {
    const out: Record<number, LabelLayout> = {};
    for (let sign = 1; sign <= 12; sign++) {
      out[sign] = layoutHouseLabels(eastSignShape(sign), toLabels(planetsBySign[sign]));
    }
    return out;
  }, [planetsBySign]);

  // Sign number inside each house: ((ascSignNum - 1 + (houseNum - 1)) % 12) + 1
  const getHouseSignNumber = (houseNum: number) => {
    return (((ascSignNum - 1) + (houseNum - 1)) % 12) + 1;
  };

  const getPlanetColor = (name: string) => {
    return name === "Asc"
      ? "#0369a1"
      : name === "Sun"
      ? "#b45309"
      : name === "Moon"
      ? "#334155"
      : name === "Mars"
      ? "#b91c1c"
      : name === "Mercury"
      ? "#047857"
      : name === "Jupiter"
      ? "#1e3a8a"
      : name === "Venus"
      ? "#4338ca"
      : name === "Saturn"
      ? "#14532d"
      : "#6b21a8";
  };

  const renderLabels = (list: KundliChartPlanet[], layout: LabelLayout, prefix: string) =>
    layout.labels.map((pos, i) => {
      const p = list[i];
      if (!p) return null;
      const degree = formatChartDegree(p.degree);
      const retro = Boolean(p.is_retrograde) && p.name !== "Asc";
      return (
        <text
          key={`${prefix}-${pos.key}`}
          x={pos.x}
          y={pos.y}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={layout.fontSize}
          fontWeight="800"
          fill={getPlanetColor(p.name)}
        >
          <title>{`${p.name}${retro ? " (R)" : ""}${degree ? ` ${degree}°` : ""}`}</title>
          {p.code}
          {retro && (
            <tspan fontSize={layout.degreeFontSize} fontWeight="bold">
              {RETROGRADE_MARK}
            </tspan>
          )}
          {degree && (
            <tspan
              dx="1"
              dy={degreeRise(layout.fontSize)}
              fontSize={layout.degreeFontSize}
              fontWeight="bold"
              fill="#64748b"
            >
              {degree}
            </tspan>
          )}
        </text>
      );
    });

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {title && (
        <div className="mb-3">
          <span className="inline-block rounded-full border border-amber-300 bg-amber-100/90 px-4 py-1 text-xs font-bold text-amber-950 shadow-2xs">
            {title}
          </span>
        </div>
      )}

      <div className="relative w-full max-w-[360px] sm:max-w-[400px] aspect-square rounded-2xl bg-white shadow-soft border border-amber-200/80 p-3">
        {chartStyle === "south" ? (
          // South Indian 4x4 Grid Chart
          <svg
            viewBox="0 0 400 400"
            className="w-full h-full select-none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="0" y="0" width="400" height="400" fill="transparent" />
            <rect x="4" y="4" width="392" height="392" fill="none" stroke="#ea580c" strokeWidth="3.5" rx="4" />
            {/* Horizontal & Vertical grid lines */}
            <line x1="4" y1="100" x2="396" y2="100" stroke="#ea580c" strokeWidth="2" />
            <line x1="4" y1="200" x2="100" y2="200" stroke="#ea580c" strokeWidth="2" />
            <line x1="300" y1="200" x2="396" y2="200" stroke="#ea580c" strokeWidth="2" />
            <line x1="4" y1="300" x2="396" y2="300" stroke="#ea580c" strokeWidth="2" />

            <line x1="100" y1="4" x2="100" y2="396" stroke="#ea580c" strokeWidth="2" />
            <line x1="200" y1="4" x2="200" y2="100" stroke="#ea580c" strokeWidth="2" />
            <line x1="200" y1="300" x2="200" y2="396" stroke="#ea580c" strokeWidth="2" />
            <line x1="300" y1="4" x2="300" y2="396" stroke="#ea580c" strokeWidth="2" />

            {/* Center Box Label */}
            <text x="200" y="195" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#c2410c">
              {isNavamsa ? "D9 NAVAMSA" : "D1 RASI"}
            </text>
            <text x="200" y="215" textAnchor="middle" fontSize="11" fill="#78716c">
              South Indian Style
            </text>

            {/* Render 12 South Indian boxes */}
            {SOUTH_INDIAN_SIGNS.map((box) => {
              const bx = box.col * 100;
              const by = box.row * 100;
              const signPlanets = planetsBySign[box.signNum] || [];
              const isAscSign = box.signNum === ascSignNum;

              return (
                <g key={`south-${box.signNum}`}>
                  {/* Ascendant line if Lagna falls in this sign */}
                  {isAscSign && (
                    <line x1={bx + 6} y1={by + 6} x2={bx + 30} y2={by + 30} stroke="#0284c7" strokeWidth="2" />
                  )}
                  {/* Sign label (in the Lagna box, to the right of the Lagna line) */}
                  <text
                    x={bx + (isAscSign ? 36 : 8)}
                    y={by + 18}
                    fontSize={SOUTH_SIGN_FONT}
                    fontWeight="bold"
                    fill="#a8a29e"
                  >
                    {box.signNum}
                  </text>
                  {isAscSign && (
                    <text
                      x={bx + 56}
                      y={by + 18}
                      fontSize={SOUTH_SIGN_FONT}
                      fontWeight="bold"
                      fill="#0284c7"
                    >
                      Asc
                    </text>
                  )}

                  {/* Planets inside this sign box */}
                  {renderLabels(signPlanets, southLayouts[box.signNum], `south-${box.signNum}`)}
                </g>
              );
            })}
          </svg>
        ) : chartStyle === "east" ? (
          // East Indian (Bengali) chart: fixed signs, Aries top middle, anticlockwise
          <svg viewBox="0 0 400 400" className="w-full h-full select-none" xmlns="http://www.w3.org/2000/svg">
            <EastChartLines stroke="#ea580c" />
            <text x="200" y="196" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#c2410c">
              {isNavamsa ? "D9 NAVAMSA" : "D1 RASI"}
            </text>
            <text x="200" y="214" textAnchor="middle" fontSize="11" fill="#78716c">
              East Indian Style
            </text>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((sign) => (
              <g key={`east-${sign}`}>
                <SignNumber at={eastSignPosition(sign)} sign={sign} size={EAST_SIGN_FONT} color="#c2410c" />
                {renderLabels(planetsBySign[sign] || [], eastLayouts[sign], `east-${sign}`)}
              </g>
            ))}
          </svg>
        ) : (
          // North Indian Diamond Chart (Default & AppliedJyotish matching Screenshot 2)
          <svg
            viewBox="0 0 400 400"
            className="w-full h-full select-none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Background fill */}
            <rect x="0" y="0" width="400" height="400" fill="transparent" />

            {/* Outer Border (Warm Orange / Amber matching screenshots) */}
            <rect
              x="4"
              y="4"
              width="392"
              height="392"
              fill="none"
              stroke="#ea580c"
              strokeWidth="3.5"
              rx="4"
            />

            {/* Two Main Diagonals */}
            <line x1="4" y1="4" x2="396" y2="396" stroke="#ea580c" strokeWidth="2.5" />
            <line x1="396" y1="4" x2="4" y2="396" stroke="#ea580c" strokeWidth="2.5" />

            {/* Inscribed Diamond: (200,4) -> (396,200) -> (200,396) -> (4,200) -> (200,4) */}
            <polygon
              points="200,4 396,200 200,396 4,200"
              fill="none"
              stroke="#ea580c"
              strokeWidth="2.5"
            />

            {/* Render Sign Numbers & Planets for each of the 12 houses */}
            {Array.from({ length: 12 }, (_, i) => i + 1).map((hNum) => {
              const signNum = getHouseSignNumber(hNum);
              const signPos = northSignPosition(hNum);
              return (
                <g key={`house-${hNum}`}>
                  {/* Sign number, just inside the house's inner corner */}
                  <text
                    x={signPos.x}
                    y={signPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={NORTH_SIGN_FONT}
                    fontWeight="800"
                    fill="#c2410c"
                    className="font-mono opacity-90"
                  >
                    {signNum}
                  </text>
                  {renderLabels(planetsByHouse[hNum] || [], northLayouts[hNum], `h${hNum}`)}
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
}
