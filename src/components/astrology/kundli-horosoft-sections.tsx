"use client";

import { Component, type ReactNode, useState } from "react";
import {
  Award,
  Clock,
  Compass,
  Grid3X3,
  Layers,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import { PlanetText } from "@/components/astro/planet-text";
import type { AstrologyLanguage, KundliCalculateResult, KundliChartPlanet } from "@/types/astrology";

const pick = (lang: AstrologyLanguage, en: string, bn: string, hi: string) =>
  lang === "bn" ? bn : lang === "hi" ? hi : en;

const SIGNS_SHORT = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];
const SIGNS_EN_FULL = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
const SIGNS_BN_FULL = ["মেষ", "বৃষ", "মিথুন", "কর্কট", "সিংহ", "কন্যা", "তুলা", "বৃশ্চিক", "ধনু", "মকর", "কুম্ভ", "মীন"];
const SIGNS_HI_FULL = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];

class KundliSectionGuard extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export function houseMapToChartPlanets(
  ascSignNum: number,
  houseMap: Record<string, string[]> | undefined,
  basePlanets?: KundliChartPlanet[]
): KundliChartPlanet[] {
  if (!houseMap) return [];
  const byName = new Map<string, KundliChartPlanet>();
  for (const bp of basePlanets ?? []) {
    byName.set(bp.name, bp);
  }
  const out: KundliChartPlanet[] = [];
  const safeAsc = Math.max(1, Math.min(12, ascSignNum || 1));
  out.push({
    name: "Asc",
    symbol: "As",
    code: "Asc",
    degree: 0,
    sign_num: safeAsc,
    house_num: 1,
    d9_sign_num: safeAsc,
    d9_house_num: 1,
    is_retrograde: false,
  });
  for (let h = 1; h <= 12; h++) {
    const items = houseMap[String(h)] ?? [];
    const sNum = ((safeAsc - 1 + (h - 1)) % 12) + 1;
    for (const raw of items) {
      const clean = raw.replace("(R)", "").trim();
      if (!clean || clean === "Asc" || clean === "Lagna") continue;
      const base = byName.get(clean);
      out.push({
        name: clean,
        symbol: base?.symbol ?? clean.slice(0, 2),
        code: base?.code ?? clean.slice(0, 2),
        degree: base?.degree ?? 0,
        sign_num: sNum,
        house_num: h,
        d9_sign_num: sNum,
        d9_house_num: h,
        is_retrograde: raw.includes("(R)") || Boolean(base?.is_retrograde),
      });
    }
  }
  return out;
}

export function SudarshanChakraSvg({ result, language }: { result: KundliCalculateResult; language: AstrologyLanguage }) {
  const sc = result.sudarshan_chakra;
  if (!sc || !sc.lagna_ring || !sc.chandra_ring || !sc.surya_ring) return null;

  const size = 420;
  const cx = size / 2;
  const cy = size / 2;
  const radii = [190, 145, 100, 56]; // Outer Lagna -> Mid Chandra -> Inner Surya -> Core

  const pointAt = (r: number, deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center gap-3">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-auto drop-shadow-xs">
        <circle cx={cx} cy={cy} r={radii[0]} fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
        <circle cx={cx} cy={cy} r={radii[1]} fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
        <circle cx={cx} cy={cy} r={radii[2]} fill="#FFFFFF" stroke="#D97706" strokeWidth="1.4" />
        <circle cx={cx} cy={cy} r={radii[3]} fill="#FFF7ED" stroke="#92400E" strokeWidth="1.6" />

        {Array.from({ length: 12 }).map((_, i) => {
          const deg = i * 30 - 15;
          const pOut = pointAt(radii[0], deg);
          const pIn = pointAt(radii[3], deg);
          const midDeg = i * 30;
          const lPos = pointAt((radii[0] + radii[1]) / 2, midDeg);
          const cPos = pointAt((radii[1] + radii[2]) / 2, midDeg);
          const sPos = pointAt((radii[2] + radii[3]) / 2, midDeg);

          const lr = sc.lagna_ring?.[i];
          const cr = sc.chandra_ring?.[i];
          const sr = sc.surya_ring?.[i];

          const fmtRing = (ring?: { sign_num?: number; planets_local?: string[] }) => {
            if (!ring) return "";
            const pls = (ring.planets_local ?? []).map((x) => x.slice(0, 2)).join(" ");
            return `${ring.sign_num ?? ""} ${pls}`.trim();
          };

          return (
            <g key={`sc-sec-${i}`}>
              <line x1={pIn.x} y1={pIn.y} x2={pOut.x} y2={pOut.y} stroke="#D97706" strokeWidth="0.9" opacity="0.7" />
              <text x={lPos.x} y={lPos.y} textAnchor="middle" dominantBaseline="central" fontSize="9.5" fontWeight="700" fill="#78350F">
                {fmtRing(lr)}
              </text>
              <text x={cPos.x} y={cPos.y} textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="600" fill="#92400E">
                {fmtRing(cr)}
              </text>
              <text x={sPos.x} y={sPos.y} textAnchor="middle" dominantBaseline="central" fontSize="8.5" fontWeight="600" fill="#1E3A8A">
                {fmtRing(sr)}
              </text>
            </g>
          );
        })}

        <text x={cx} y={cy - 7} textAnchor="middle" fontSize="10" fontWeight="800" fill="#92400E">
          {pick(language, "Sudarshan", "সুদর্শন", "सुदर्शन")}
        </text>
        <text x={cx} y={cy + 8} textAnchor="middle" fontSize="8" fontWeight="600" fill="#B45309">
          {pick(language, "Lagna·Moon·Sun", "লগ্ন·চন্দ্র·সূর্য", "लग्न·चंद्र·सूर्य")}
        </text>
      </svg>
      <div className="flex flex-wrap justify-center gap-3 text-2xs font-semibold text-[#574133]">
        <span>{pick(language, "Outer: Lagna Ring", "বাইরের বলয়: লগ্ন", "बाहरी चक्र: लग्न")}</span>
        <span>·</span>
        <span>{pick(language, "Middle: Chandra Ring", "মধ্য বলয়: চন্দ্র", "मध्य चक्र: चंद्र")}</span>
        <span>·</span>
        <span>{pick(language, "Inner: Surya Ring", "ভিতরের বলয়: সূর্য", "आंतरिक चक्र: सूर्य")}</span>
      </div>
    </div>
  );
}

export function KundliHorosoftSections({
  result,
  language,
}: {
  result: KundliCalculateResult;
  language: AstrologyLanguage;
}) {
  const [activeDashaSys, setActiveDashaSys] = useState<"yogini" | "chara" | "kalachakra" | "ashtottari">("yogini");
  const [selectedBavPlanet, setSelectedBavPlanet] = useState<string>("Sun");
  const [sahamQuery, setSahamQuery] = useState<string>("");

  const shadbala = result.shadbala;
  const vimsopaka = result.vimsopaka_bala ?? [];
  const maitri = result.panchadha_maitri;
  const upagrahas = result.upagrahas;
  const arudha = result.arudha_charts;
  const ghat = result.ghat_chakra;
  const prastara = result.prastarashtakavarga;
  const tarabala = result.tarabala_chakra;
  const kala = result.kalachakra_dasha;
  const ash = result.ashtottari_dasha;
  const jaimini = result.jaimini_summary;
  const nakPred = result.nakshatra_predictive_insights ?? [];
  const nakClassical = result.client_nakshatra_techniques?.classical_techniques ?? [];
  const tajika = result.tajika_annual;
  const bnn = result.bnn_natal_analysis;

  const dashaTabs = [
    { key: "yogini" as const, label: pick(language, "Yogini Dasha (36y)", "যোগিনী দশা (৩৬বর্ষ)", "योगिनी दशा (36 वर्ष)") },
    { key: "chara" as const, label: pick(language, "Jaimini Chara Dasha", "জৈমিনি চর দশা", "जैमिनी चर दशा") },
    { key: "kalachakra" as const, label: pick(language, "Kalachakra (85y)", "কালচক্র দশা (৮৫বর্ষ)", "कालचक्र दशा (85 वर्ष)") },
    { key: "ashtottari" as const, label: pick(language, "Ashtottari (108y)", "অষ্টোত্তরী দশা (১০৮বর্ষ)", "अष्टोत्तरी दशा (108 वर्ष)") },
  ];

  const yoginiList = Array.isArray(jaimini?.yogini_dasha) ? (jaimini.yogini_dasha as Array<Record<string, unknown>>) : [];
  const charaObj = (jaimini?.chara_dasha ?? {}) as Record<string, unknown>;
  const charaPeriods = Array.isArray(charaObj.periods)
    ? (charaObj.periods as Array<Record<string, unknown>>)
    : Array.isArray(charaObj.mahadashas)
      ? (charaObj.mahadashas as Array<Record<string, unknown>>)
      : [];

  const filteredSahams = (Array.isArray(tajika?.sahams) ? tajika.sahams : []).filter((s) => {
    const q = sahamQuery.trim().toLowerCase();
    if (!q) return true;
    return String(s.name ?? "").toLowerCase().includes(q) || String(s.significance ?? "").toLowerCase().includes(q);
  });

  const prastaraPlanets = Object.keys(prastara?.prastara ?? {});
  const rawPrastaraEntry = prastara?.prastara?.[selectedBavPlanet];
  const curPrastaraRows: Array<{ contributor?: string; contributor_local?: string; bits?: number[] }> =
    Array.isArray(rawPrastaraEntry)
      ? (rawPrastaraEntry as Array<{ contributor?: string; contributor_local?: string; bits?: number[] }>)
      : Array.isArray(rawPrastaraEntry?.rows)
        ? rawPrastaraEntry.rows
        : [];

  return (
    <KundliSectionGuard>
    <div className="space-y-8">
      {/* A. Shadbala (6 Components + Ishta/Kashta), Vimsopaka Bala & Panchadha Maitri */}
      {(shadbala || vimsopaka.length > 0 || maitri) && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-amber-800">
              <Award className="h-3.5 w-3.5" />
              {pick(language, "BPHS Strength Analytics", "পরাশরী বল ও মৈত্রী বিশ্লেষণ", "पाराशरी षड्बल एवं मैत्री विश्लेषण")}
            </span>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1A10]">
              {pick(
                language,
                "Shadbala (6-Fold), Vimsopaka Bala & Panchadha Maitri",
                "ষড়বল (৬-উপাদান), বিংশোপক বল ও পঞ্চধা মৈত্রী চক্র",
                "षड्बल (6 घटक), विशोपक बल एवं पंचधा मैत्री चक्र"
              )}
            </h3>
          </div>

          {shadbala && (
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-100/90 text-amber-950 font-bold border-b border-amber-200">
                    <th className="py-2.5 px-3 text-left">{pick(language, "Planet", "গ্রহ", "ग्रह")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Sthana", "স্থান", "स्थान")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Dig", "দিক", "दिक्")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Kaala", "কাল", "काल")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Chesta", "চেষ্টা", "चेष्टा")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Naisargika", "নৈসর্গিক", "नैसर्गिक")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Drik", "দৃক", "दृक्")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Rupas (Req)", "রূপা (আবশ্যক)", "रूपा (आवश्यक)")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Ratio / Rank", "অনুপাত / স্থান", "अनुपात / रैंक")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Ishta / Kashta", "ইষ্ট / কষ্ট", "इष्ट / कष्ट")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].map((pl) => {
                    const row = shadbala[pl];
                    if (!row) return null;
                    return (
                      <tr key={pl} className="hover:bg-amber-50/40">
                        <td className="py-2 px-3 font-bold text-[#2D1A10]"><PlanetText>{String(row.planet_local ?? pl)}</PlanetText></td>
                        <td className="py-2 px-2 text-center">{String(row.sthana)}</td>
                        <td className="py-2 px-2 text-center">{String(row.dig)}</td>
                        <td className="py-2 px-2 text-center">{String(row.kaala)}</td>
                        <td className="py-2 px-2 text-center">{String(row.chesta)}</td>
                        <td className="py-2 px-2 text-center">{String(row.naisargika)}</td>
                        <td className="py-2 px-2 text-center">{String(row.drik)}</td>
                        <td className="py-2 px-2 text-center font-semibold">
                          {String(row.total_rupas)} <span className="text-[#6B4E3D]">({String(row.required_rupas)})</span>
                        </td>
                        <td className="py-2 px-2 text-center font-bold text-amber-900">
                          {String(row.strength_ratio)}x · #{String(row.rank)}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <span className="text-emerald-700 font-semibold">{String(row.ishta_phala)}</span> /{" "}
                          <span className="text-rose-700">{String(row.kashta_phala)}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {vimsopaka.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-50 text-amber-950 font-bold border-b border-amber-200">
                    <th className="py-2.5 px-3 text-left">{pick(language, "Vimsopaka Bala", "বিংশোপক বল", "विशोपक बल")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Shadvarga (6)", "ষড়বর্গ (৬)", "षड्वर्ग (6)")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Saptavarga (7)", "সপ্তবর্গ (৭)", "सप्तवर्ग (7)")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Dashavarga (10)", "দশবর্গ (১০)", "दशवर्ग (10)")}</th>
                    <th className="py-2.5 px-2 text-center">{pick(language, "Shodashvarga (16)", "ষোড়শবর্গ (১৬)", "षोडशवर्ग (16)")}</th>
                    <th className="py-2.5 px-2 text-center">%</th>
                    <th className="py-2.5 px-3 text-left">{pick(language, "Verdict", "বিচার", "निर्णय")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {vimsopaka.map((vr, i) => (
                    <tr key={`vim-${i}`} className="hover:bg-amber-50/40">
                      <td className="py-2 px-3 font-bold text-[#2D1A10]"><PlanetText>{String(vr.planet_local ?? vr.planet)}</PlanetText></td>
                      <td className="py-2 px-2 text-center">{String(vr.shadvarga)} / 20</td>
                      <td className="py-2 px-2 text-center">{String(vr.saptavarga)} / 20</td>
                      <td className="py-2 px-2 text-center">{String(vr.dashavarga)} / 20</td>
                      <td className="py-2 px-2 text-center font-semibold">{String(vr.shodashvarga)} / 20</td>
                      <td className="py-2 px-2 text-center font-bold text-amber-900">{String(vr.percent)}%</td>
                      <td className="py-2 px-3">{String(vr.verdict)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {maitri?.rows && maitri.rows.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-2xs border-collapse">
                <thead>
                  <tr className="bg-amber-100/70 text-amber-950 font-bold border-b border-amber-200">
                    <th className="py-2 px-3 text-left">{pick(language, "Panchadha Maitri", "পঞ্চধা মৈত্রী", "पंचधा मैत्री")}</th>
                    {(maitri.planets ?? ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]).map((p) => (
                      <th key={p} className="py-2 px-2 text-center">{p}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {maitri.rows.map((row) => (
                    <tr key={row.planet}>
                      <td className="py-1.5 px-3 font-bold text-[#2D1A10]"><PlanetText>{row.planet_local ?? row.planet}</PlanetText></td>
                      {(maitri.planets ?? ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]).map((p2) => (
                        <td key={p2} className="py-1.5 px-2 text-center">{row.relations?.[p2] ?? "—"}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* B. Bhinnashtakavarga 8x12 Prastara Grid & Shodhya Pinda */}
      {prastara && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-amber-800">
                <Grid3X3 className="h-3.5 w-3.5" />
                {pick(language, "Prastarashtakavarga & Shodhana", "প্রস্তারাষ্টকবর্গ ও শোধ্য পিণ্ড", "प्रस्ताराष्टकवर्ग व शोध्य पिंड")}
              </span>
              <h3 className="mt-1 text-xl font-serif font-bold text-[#2D1A10]">
                {pick(language, "Bhinnashtakavarga Contributor Grid & Pinda Reductions", "ভিন্নাষ্টকবর্গ বিন্দু বিভাজন ও পিণ্ড", "भिन्नाष्टकवर्ग एवं त्रिकोण-एकाधिपत्य शोधन")}
              </h3>
            </div>
            {typeof prastara.total_shodhya_pinda === "number" && (
              <span className="rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950">
                {pick(language, "Total Shodhya Pinda:", "মোট শোধ্য পিণ্ড:", "कुल शोध्य पिंड:")} {prastara.total_shodhya_pinda}
              </span>
            )}
          </div>

          {prastaraPlanets.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {prastaraPlanets.map((pl) => (
                  <button
                    key={pl}
                    type="button"
                    onClick={() => setSelectedBavPlanet(pl)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold border cursor-pointer transition-colors ${
                      selectedBavPlanet === pl
                        ? "bg-amber-600 text-white border-amber-600"
                        : "bg-amber-50 text-amber-950 border-amber-200 hover:bg-amber-100"
                    }`}
                  >
                    {pl}
                  </button>
                ))}
              </div>
              <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-amber-100/80 text-amber-950 border-b border-amber-200">
                      <th className="py-2 px-3 text-left">{pick(language, "Contributor", "যোগদানকারী", "योगदाता")}</th>
                      {SIGNS_SHORT.map((s) => (
                        <th key={s} className="py-2 px-1.5 text-center">{s}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100">
                    {curPrastaraRows.map((row, idx) => {
                      const bits = Array.isArray(row?.bits) ? row.bits : [];
                      const lbl = String(row?.contributor_local ?? row?.contributor ?? "");
                      return (
                        <tr key={`pr-${idx}`}>
                          <td className="py-1.5 px-3 font-semibold text-[#2D1A10]">{lbl}</td>
                          {bits.map((b: number, bi: number) => (
                            <td key={bi} className={`py-1.5 px-1.5 text-center ${b ? "font-bold text-emerald-700" : "text-slate-400"}`}>
                              {b}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {Array.isArray(prastara.pinda) && prastara.pinda.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-50 text-amber-950 font-bold border-b border-amber-200">
                    <th className="py-2 px-3 text-left">{pick(language, "Planet", "গ্রহ", "ग्रह")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Total BAV", "মোট বিন্দু", "कुल बिंदु")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Rashi Pinda", "রাশি পিণ্ড", "राशि पिंड")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Graha Pinda", "গ্রহ পিণ্ড", "ग्रह पिंड")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Shodhya Pinda", "শোধ্য পিণ্ড", "शोध्य पिंड")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {prastara.pinda.map((pr, idx) => (
                    <tr key={`pinda-${idx}`}>
                      <td className="py-2 px-3 font-bold text-[#2D1A10]"><PlanetText>{String(pr.planet_local ?? pr.planet)}</PlanetText></td>
                      <td className="py-2 px-2 text-center">{String(pr.total_bindus)}</td>
                      <td className="py-2 px-2 text-center">{String(pr.rashi_pinda)}</td>
                      <td className="py-2 px-2 text-center">{String(pr.graha_pinda)}</td>
                      <td className="py-2 px-2 text-center font-bold text-amber-900">{String(pr.shodhya_pinda)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* C. 4-System Dasha Explorer: Yogini, Jaimini Chara, Kalachakra (85y), Ashtottari (108y) */}
      {(yoginiList.length > 0 || charaPeriods.length > 0 || kala || ash) && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-amber-800">
              <Clock className="h-3.5 w-3.5" />
              {pick(language, "Multi-System Dasha Explorer", "বহু-পদ্ধতি দশা চয়নক", "बहु-प्रणाली दशा विश्लेषण")}
            </span>
            <h3 className="text-xl font-serif font-bold text-[#2D1A10]">
              {pick(language, "Yogini, Jaimini Chara, Kalachakra (85y) & Ashtottari (108y)", "যোগিনী, চর, কালচক্র (৮৫বর্ষ) ও অষ্টোত্তরী (১০৮বর্ষ) দশা", "योगिनी, चर, कालचक्र (85 वर्ष) एवं अष्टोत्तरी (108 वर्ष) दशा")}
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {dashaTabs.map((dt) => (
              <button
                key={dt.key}
                type="button"
                onClick={() => setActiveDashaSys(dt.key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold border cursor-pointer transition-all ${
                  activeDashaSys === dt.key
                    ? "bg-amber-600 text-white border-amber-600 shadow-xs"
                    : "bg-amber-50/70 text-amber-950 border-amber-200 hover:bg-amber-100"
                }`}
              >
                {dt.label}
              </button>
            ))}
          </div>

          {activeDashaSys === "yogini" && yoginiList.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-100/80 text-amber-950 border-b border-amber-200">
                    <th className="py-2 px-3 text-left">{pick(language, "Yogini", "যোগিনী", "योगिनी")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Lord", "অধিপতি", "स्वामी")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Years", "বর্ষ", "वर्ष")}</th>
                    <th className="py-2 px-3 text-center">{pick(language, "Start", "শুরু", "प्रारंभ")}</th>
                    <th className="py-2 px-3 text-center">{pick(language, "End", "শেষ", "समाप्ति")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {yoginiList.slice(0, 16).map((y, idx) => {
                    const yogName =
                      language === "bn"
                        ? (y.name_bn ?? y.name)
                        : language === "hi"
                          ? (y.name_hi ?? y.name)
                          : (y.name ?? y.yogini);
                    const sDt = String(y.start ?? y.start_date ?? "").slice(0, 10);
                    const eDt = String(y.end ?? y.end_date ?? "").slice(0, 10);
                    return (
                      <tr key={`yog-${idx}`} className={y.is_current ? "bg-amber-50/80 font-bold" : ""}>
                        <td className="py-2 px-3">{String(yogName ?? "")}</td>
                        <td className="py-2 px-2 text-center"><PlanetText>{String(y.lord_local ?? y.lord ?? "")}</PlanetText></td>
                        <td className="py-2 px-2 text-center">{String(y.years ?? "")}</td>
                        <td className="py-2 px-3 text-center">{sDt}</td>
                        <td className="py-2 px-3 text-center">{eDt}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeDashaSys === "chara" && charaPeriods.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-100/80 text-amber-950 border-b border-amber-200">
                    <th className="py-2 px-3 text-left">{pick(language, "Rashi", "রাশি", "राशि")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Years", "বর্ষ", "वर्ष")}</th>
                    <th className="py-2 px-3 text-center">{pick(language, "Start", "শুরু", "प्रारंभ")}</th>
                    <th className="py-2 px-3 text-center">{pick(language, "End", "শেষ", "समाप्ति")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {charaPeriods.map((c, idx) => {
                    const sIdx = Number(c.sign ?? 0);
                    const signFallback =
                      sIdx >= 1 && sIdx <= 12
                        ? pick(language, SIGNS_EN_FULL[sIdx - 1], SIGNS_BN_FULL[sIdx - 1], SIGNS_HI_FULL[sIdx - 1])
                        : String(c.sign ?? "");
                    const sDt = String(c.start ?? c.start_date ?? "").slice(0, 10);
                    const eDt = String(c.end ?? c.end_date ?? "").slice(0, 10);
                    return (
                      <tr key={`ch-${idx}`} className={c.is_current ? "bg-amber-50/80 font-bold" : ""}>
                        <td className="py-2 px-3">{String(c.sign_local ?? signFallback)}</td>
                        <td className="py-2 px-2 text-center">{String(c.years ?? "")}</td>
                        <td className="py-2 px-3 text-center">{sDt}</td>
                        <td className="py-2 px-3 text-center">{eDt}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeDashaSys === "kalachakra" && kala && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1 font-semibold">
                  {kala.nakshatra_local} P{kala.pada} · {kala.varga}
                </span>
                <span className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1 font-semibold">
                  Paramayus: {kala.paramayus}y
                </span>
                <span className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1 font-semibold">
                  Deha: {kala.deha_local} · Jeeva: {kala.jeeva_local}
                </span>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-amber-100/80 text-amber-950 border-b border-amber-200">
                      <th className="py-2 px-3 text-left">{pick(language, "Sign", "রাশি", "राशि")}</th>
                      <th className="py-2 px-2 text-center">{pick(language, "Years", "বর্ষ", "वर्ष")}</th>
                      <th className="py-2 px-3 text-center">{pick(language, "Start", "শুরু", "प्रारंभ")}</th>
                      <th className="py-2 px-3 text-center">{pick(language, "End", "শেষ", "समाप्ति")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-amber-100">
                    {(kala.mahadashas ?? []).map((km, idx) => (
                      <tr key={`kc-${idx}`} className={km.is_current ? "bg-amber-50/90 font-bold" : ""}>
                        <td className="py-2 px-3">{String(km.sign_local ?? km.sign)}</td>
                        <td className="py-2 px-2 text-center">{String(km.years)}</td>
                        <td className="py-2 px-3 text-center">{String(km.start)}</td>
                        <td className="py-2 px-3 text-center">{String(km.end)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeDashaSys === "ashtottari" && ash && (
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-100/80 text-amber-950 border-b border-amber-200">
                    <th className="py-2 px-3 text-left">{pick(language, "Planet", "গ্রহ", "ग्रह")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Years", "বর্ষ", "वर्ष")}</th>
                    <th className="py-2 px-3 text-center">{pick(language, "Start", "শুরু", "प्रारंभ")}</th>
                    <th className="py-2 px-3 text-center">{pick(language, "End", "শেষ", "समाप्ति")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {(ash.mahadashas ?? []).map((am, idx) => (
                    <tr key={`ash-${idx}`} className={am.is_current ? "bg-amber-50/90 font-bold" : ""}>
                      <td className="py-2 px-3"><PlanetText>{String(am.lord_local ?? am.lord)}</PlanetText></td>
                      <td className="py-2 px-2 text-center">{String(am.years)}</td>
                      <td className="py-2 px-3 text-center">{String(am.start)}</td>
                      <td className="py-2 px-3 text-center">{String(am.end)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* D. 11 Upagrahas, Vishesh Lagnas, Arudha Padas (AL-A12) & Ghat Chakra */}
      {(upagrahas || arudha || ghat) && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-amber-800">
              <Layers className="h-3.5 w-3.5" />
              {pick(language, "Upagrahas, Arudha Padas & Ghat Chakra", "উপগ্রহ, আরূঢ় পদ ও ঘাত চক্র", "उपग्रह, आरूढ़ पद एवं घात चक्र")}
            </span>
            <h3 className="text-xl font-serif font-bold text-[#2D1A10]">
              {pick(language, "11 Vedic Upagrahas, Special Lagnas (BL/HL/GL/Indu) & Ghat Shield", "১১টি উপগ্রহ, বিশেষ লগ্ন ও মুহূর্ত ঘাত চক্র", "11 उपग्रह, विशेष लग्न व मुहूर्त घात चक्र")}
            </h3>
          </div>

          {upagrahas?.rows && upagrahas.rows.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-100/80 text-amber-950 border-b border-amber-200">
                    <th className="py-2 px-3 text-left">{pick(language, "Upagraha", "উপগ্রহ", "उपग्रह")}</th>
                    <th className="py-2 px-3 text-left">{pick(language, "Sign & Deg", "রাশি ও অংশ", "राशि व अंश")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "House", "ভাব", "भाव")}</th>
                    <th className="py-2 px-3 text-left">{pick(language, "Nakshatra", "নক্ষত্র", "नक्षत्र")}</th>
                    <th className="py-2 px-3 text-left">{pick(language, "Basis", "ভিত্তি", "आधार")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {upagrahas.rows.map((u, idx) => (
                    <tr key={`up-${idx}`}>
                      <td className="py-2 px-3 font-bold text-[#2D1A10]">{String(u.name_local ?? u.name)}</td>
                      <td className="py-2 px-3">{String(u.sign_local ?? u.sign)} {String(u.degree_formatted)}</td>
                      <td className="py-2 px-2 text-center font-bold text-amber-900">H{String(u.house)}</td>
                      <td className="py-2 px-3">{String(u.nakshatra_local ?? u.nakshatra)} P{String(u.pada)}</td>
                      <td className="py-2 px-3 text-[#6B4E3D]">{String(u.basis)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {arudha && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {arudha.arudhas && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 text-xs">
                  {arudha.arudhas.map((a) => (
                    <div key={a.code} className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-2.5 text-center">
                      <div className="font-bold text-amber-900">{a.code}</div>
                      <div className="font-semibold text-[#2D1A10]">{a.sign_local ?? a.sign}</div>
                      <div className="text-2xs text-[#6B4E3D]">H{a.placed_in_house}</div>
                    </div>
                  ))}
                </div>
              )}
              {arudha.vishesh_lagnas && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {arudha.vishesh_lagnas.map((vl) => (
                    <div key={vl.code} className="rounded-xl border border-amber-200/70 bg-amber-50/30 p-2.5">
                      <div className="font-bold text-amber-900">{vl.name_local ?? vl.code}</div>
                      <div className="font-semibold text-[#2D1A10]">{vl.sign_local ?? vl.sign}</div>
                      <div className="text-3xs text-[#6B4E3D]">{vl.degree}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {ghat && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              {[
                [pick(language, "Ghat Maasa", "ঘাত মাস", "घात मास"), ghat.maasa],
                [pick(language, "Ghat Tithi", "ঘাত তিথি", "घात तिथि"), ghat.tithi],
                [pick(language, "Ghat Vara", "ঘাত বার", "घात वार"), ghat.vara],
                [pick(language, "Ghat Nakshatra", "ঘাত নক্ষত্র", "घात नक्षत्र"), ghat.nakshatra],
                [pick(language, "Ghat Yoga", "ঘাত যোগ", "घात योग"), ghat.yoga],
                [pick(language, "Ghat Karana", "ঘাত করণ", "घात करण"), ghat.karana],
                [pick(language, "Ghat Prahara", "ঘাত প্রহর", "घात प्रहर"), ghat.prahara],
                [pick(language, "Ghat Chandra", "ঘাত চন্দ্র", "घात चंद्र"), ghat.chandra],
              ].map(([k, v]) => (
                <div key={String(k)} className="rounded-xl border border-rose-200/70 bg-rose-50/30 p-3">
                  <div className="text-2xs text-rose-800 font-semibold">{k}</div>
                  <div className="font-bold text-[#2D1A10] mt-0.5">{v ?? "—"}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* E. Tarabala 9-Tara & Quick 27-Star Milan + Nakshatra Insights + Rule #38 */}
      {(tarabala || nakPred.length > 0 || nakClassical.length > 0 || result.siddh_sutras?.birth_time_sun_check) && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-amber-800">
              <Users className="h-3.5 w-3.5" />
              {pick(language, "Tarabala, Partner Milan & Birth-Time Check", "তারাবল, নক্ষত্র মিলন ও জন্মসময় যাচাই", "ताराबल, नक्षत्र मिलान एवं जन्म-समय जांच")}
            </span>
          </div>

          {result.siddh_sutras?.birth_time_sun_check && (
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 text-xs space-y-1">
              <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4" />
                {pick(language, "Siddh Sutra #38: Surya–Bhava Birth Time Check", "সিদ্ধ সূত্র #৩৮: সূর্য-ভাব জন্মসময় যাচাই", "सिद्ध सूत्र #38: सूर्य-भाव जन्म समय सत्यापन")}
              </div>
              <p className="text-[#2D1A10]">{result.siddh_sutras.birth_time_sun_check.note}</p>
            </div>
          )}

          {nakPred.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {nakPred.map((np, i) => (
                <div key={`np-${i}`} className="rounded-xl border border-amber-200/70 bg-amber-50/30 p-3 space-y-1">
                  <div className="font-bold text-[#2D1A10]">
                    <PlanetText>{np.planet}</PlanetText>: {np.nakshatra} (P{np.pada} · {np.rule_title})
                  </div>
                  <p className="text-[#4A3326]">{np.prediction}</p>
                </div>
              ))}
            </div>
          )}

          {nakClassical.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-amber-900">
                {pick(language, "Classical BPHS Canon (Mula–Revati)", "শাস্ত্রীয় নক্ষত্র সূত্র (মূলা–রেবতী)", "शास्त्रीय नक्षत्र सूत्र (मूल–रेवती)")}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                {nakClassical.map((ct, i) => (
                  <div key={`nc-${i}`} className="rounded-xl border border-amber-200/70 bg-white p-3 space-y-1">
                    <div className="font-bold text-amber-900">{ct.theme_local || ct.theme}</div>
                    <p className="text-[#3B2314]">{ct.rule}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tarabala?.milan_table && (
            <details className="rounded-2xl border border-amber-200/80 bg-amber-50/20 p-4">
              <summary className="text-xs font-bold text-[#2D1A10] cursor-pointer">
                {pick(language, "View 27-Nakshatra Quick Compatibility (Milan) Table", "২৭-নক্ষত্র বিবাহ মিলন সারণি দেখুন", "27-नक्षत्र विवाह मिलान सारिणी देखें")}
              </summary>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs">
                {tarabala.milan_table.map((m, idx) => (
                  <div key={`mil-${idx}`} className="rounded-lg bg-white border border-amber-200/70 p-2">
                    <div className="font-bold text-[#2D1A10]">{m.nakshatra_local ?? m.nakshatra}</div>
                    <div className="text-amber-900 font-semibold">{m.gunas}/36 · {m.verdict}</div>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      )}

      {/* F. Extended Tajika (40 Sahams, Harsha Bala, Tripataki) & BNN Degree Sequence / Progressions */}
      {(tajika?.sahams || tajika?.harsha_bala || bnn?.degree_sequence || bnn?.age_cycle_progressions) && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-6">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-amber-800">
              <Compass className="h-3.5 w-3.5" />
              {pick(language, "Tajika Sahams, Harsha Bala & BNN Age Cycles", "তাজিক ৪০ সহম, হর্ষ বল ও BNN যুগচক্র", "ताजिक 40 सहम, हर्ष बल व BNN प्रगति चक्र")}
            </span>
          </div>

          {Array.isArray(bnn?.degree_sequence) && bnn.degree_sequence.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-amber-200/80">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-100/80 text-amber-950 border-b border-amber-200">
                    <th className="py-2 px-3 text-left">{pick(language, "Graha (Deg)", "গ্রহ (অংশ)", "ग्रह (अंश)")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Behind (12th)", "পিছনে (১২শ)", "पीछे (12वाँ)")}</th>
                    <th className="py-2 px-2 text-center">{pick(language, "Forward (2nd)", "সামনে (২য়)", "आगे (2रा)")}</th>
                    <th className="py-2 px-3 text-left">{pick(language, "BNN Sequence Note", "নাড়ী গতি নির্দেশ", "BNN दिशा संकेत")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {bnn.degree_sequence.map((dr, idx) => (
                    <tr key={`deg-${idx}`}>
                      <td className="py-2 px-3 font-bold text-[#2D1A10]">
                        <PlanetText>{String(dr.planet_local ?? dr.planet)}</PlanetText> ({String(dr.degree_in_sign)}° {String(dr.sign_local)})
                      </td>
                      <td className="py-2 px-2 text-center"><PlanetText>{String(dr.behind_planet_local ?? "—")}</PlanetText></td>
                      <td className="py-2 px-2 text-center"><PlanetText>{String(dr.forward_planet_local ?? "—")}</PlanetText></td>
                      <td className="py-2 px-3 text-[#4A3326]">{String(dr.direction_note ?? "")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {Array.isArray(bnn?.age_cycle_progressions?.jupiter_12y_cycles) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {bnn.age_cycle_progressions.jupiter_12y_cycles.map((ag, i) => (
                <div
                  key={`ag-${i}`}
                  className={`rounded-2xl border p-3.5 space-y-1 ${
                    ag.is_current ? "border-amber-500 bg-amber-50/70" : "border-amber-200/70 bg-amber-50/20"
                  }`}
                >
                  <div className="font-bold text-amber-950 flex items-center justify-between">
                    <span>{pick(language, `Jupiter Round ${ag.round}`, `বৃহস্পতি চক্র ${ag.round}`, `गुरु चक्र ${ag.round}`)}</span>
                    <span className="text-2xs">{String(ag.age_range)}</span>
                  </div>
                  <div className="font-semibold text-[#2D1A10]">
                    {String(ag.progressed_sign)} · <PlanetText>{String(ag.activated_planets_local)}</PlanetText>
                  </div>
                  <p className="text-[#574133]">{String(ag.theme)}</p>
                </div>
              ))}
            </div>
          )}

          {Array.isArray(tajika?.sahams) && tajika.sahams.length > 0 && (
            <details className="rounded-2xl border border-amber-200/80 bg-amber-50/20 p-4">
              <summary className="text-xs font-bold text-[#2D1A10] cursor-pointer flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                  {pick(language, "Explore All 40 Tajika Sahams & Harsha Bala", "৪০টি তাজিক সহম ও হর্ষ বল দেখুন", "40 ताजिक सहम व हर्ष बल देखें")}
                </span>
              </summary>
              <div className="mt-3 space-y-3">
                <input
                  type="text"
                  value={sahamQuery}
                  onChange={(e) => setSahamQuery(e.target.value)}
                  placeholder={pick(language, "Filter Sahams (e.g. Rajya, Vivaha, Artha)...", "সহম খুঁজুন...", "सहम खोजें...")}
                  className="w-full rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs max-h-80 overflow-y-auto pr-1">
                  {filteredSahams.map((sh, i) => (
                    <div key={`sh-${i}`} className="rounded-xl bg-white border border-amber-200/70 p-2.5">
                      <div className="font-bold text-[#2D1A10]">{String(sh.name)}</div>
                      <div className="text-amber-900 font-semibold">
                        {String(sh.position_local ?? sh.position)} (<PlanetText>{String(sh.lord_local ?? sh.lord)}</PlanetText>)
                      </div>
                      <div className="text-2xs text-[#6B4E3D]">{String(sh.significance)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </details>
          )}
        </div>
      )}
    </div>
    </KundliSectionGuard>
  );
}
