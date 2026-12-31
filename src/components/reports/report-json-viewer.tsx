"use client";

import { PlanetText } from "@/components/astro/planet-text";
import * as React from "react";

type AnyRec = Record<string, unknown>;

function asRec(val: unknown): AnyRec | null {
  return val && typeof val === "object" && !Array.isArray(val) ? (val as AnyRec) : null;
}

function asArr(val: unknown): unknown[] {
  return Array.isArray(val) ? val : [];
}

function str(val: unknown, fallback = "—"): string {
  if (val === null || val === undefined || val === "") return fallback;
  return String(val);
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-amber-200/80 bg-white p-5 shadow-2xs space-y-3">
      <h2 className="text-base font-bold text-amber-950 border-b border-amber-100 pb-2">{title}</h2>
      {children}
    </section>
  );
}

/**
 * Renders the saved pure-JSON report snapshot directly inside User Profile (/account/reports/[id]),
 * covering kundli, lal_kitab, milan, varshphal and numerology without storing any PDF file in the database.
 */
export function ReportJsonViewer({
  template,
  data,
}: {
  template: string;
  data: Record<string, unknown>;
}) {
  if (template === "kundli") {
    const kd = asRec(data.kundli) ?? {};
    const ap = asRec(kd.astro_positions) ?? {};
    const pi = asRec(kd.planetary_info) ?? {};
    const cd = asRec(kd.current_dasha) ?? asRec(kd.dasha_summary) ?? asRec(data.dasha);
    const gc = asRec(data.gochar);
    const kp = asRec(data.kp);
    const planets = asArr(kd.planets_table).map(asRec).filter(Boolean) as AnyRec[];
    const SIGN_LIST = [
      "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
      "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
    ];
    const ascSignIdx = SIGN_LIST.findIndex((s) => s.toLowerCase() === str(ap.asc, "").toLowerCase());
    const saturnStatus = asRec(gc?.sade_sati) ?? asRec(gc?.saturn_status);
    const mahadashaLord = str(cd?.mahadasha || cd?.mahadasha_lord, "");
    const antardashaLord = str(cd?.antardasha || cd?.antardasha_lord, "");
    const topics = asArr(kd.topic_reports).map(asRec).filter(Boolean) as AnyRec[];
    const siddh = asRec(kd.siddh_sutras);
    const remedies = asArr(siddh?.remedies).map(asRec).filter(Boolean) as AnyRec[];

    return (
      <div className="space-y-4">
        <SectionCard title="Chart Overview & Running Dasha">
          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <div className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-2xs font-semibold text-stone-500">Ascendant / Moon Sign</div>
              <div className="font-bold text-amber-950">
                {str(ap.asc)} / {str(pi.rasi || pi.moon_sign)}
              </div>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-2xs font-semibold text-stone-500">Janma Nakshatra</div>
              <div className="font-bold text-amber-950">
                {str(pi.nakshatra)} (Pada {str(pi.pada || pi.charan, "-")})
              </div>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-2xs font-semibold text-stone-500">Active Mahadasha</div>
              <div className="font-bold text-amber-950">
                <PlanetText>{cd && (mahadashaLord || antardashaLord)
                  ? `${mahadashaLord || "—"} / ${antardashaLord || "—"}`
                  : "—"}</PlanetText>
              </div>
            </div>
          </div>
          {gc && (
            <p className="text-xs text-stone-600">
              Gochar Transit Score: <b className="text-amber-900">{str(gc.overall_score)}/100</b>
              {saturnStatus?.label || saturnStatus?.phase_label || saturnStatus?.status
                ? ` · ${str(saturnStatus.label || saturnStatus.phase_label || saturnStatus.status)}`
                : ""}
            </p>
          )}
          {kp && asArr(kp.cusps).length > 0 && (
            <p className="text-xs text-stone-600">
              KP Cusps & 4-Fold Significators included ({asArr(kp.cusps).length} cusps saved).
            </p>
          )}
        </SectionCard>

        {planets.length > 0 && (
          <SectionCard title="Planetary Positions">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500">
                    <th className="py-1.5 pr-3">Planet</th>
                    <th className="py-1.5 pr-3">Sign</th>
                    <th className="py-1.5 pr-3">Degree</th>
                    <th className="py-1.5 pr-3">Nakshatra</th>
                    <th className="py-1.5">House</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {planets.slice(0, 12).map((pl, idx) => {
                    const pSign = str(pl.sign || pl.rasi, "");
                    const pSignIdx = SIGN_LIST.findIndex((s) => s.toLowerCase() === pSign.toLowerCase());
                    const derivedHouse =
                      pl.house ??
                      pl.house_num ??
                      (ascSignIdx >= 0 && pSignIdx >= 0
                        ? ((pSignIdx - ascSignIdx + 12) % 12) + 1
                        : undefined);
                    return (
                      <tr key={idx}>
                        <td className="py-1.5 pr-3 font-semibold text-amber-950"><PlanetText>{str(pl.name)}</PlanetText></td>
                        <td className="py-1.5 pr-3">{str(pl.sign || pl.rasi)}</td>
                        <td className="py-1.5 pr-3 tabular-nums">{str(pl.full_degree_formatted || pl.degree)}</td>
                        <td className="py-1.5 pr-3">{str(pl.nakshatra)}</td>
                        <td className="py-1.5">{str(derivedHouse)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>
        )}

        {topics.length > 0 && (
          <SectionCard title="Life Domain Analysis">
            <div className="grid gap-3 sm:grid-cols-2">
              {topics.map((tp, idx) => (
                <div key={idx} className="rounded-xl border border-stone-200 p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-amber-950">{str(tp.title)}</span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bold text-amber-900">
                      {str(tp.strength_score)}/100
                    </span>
                  </div>
                  {Boolean(tp.summary) && <p className="text-stone-600 leading-relaxed">{str(tp.summary)}</p>}
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {remedies.length > 0 && (
          <SectionCard title="Personalized Remedies (Saved Highlights)">
            <ul className="space-y-2 text-xs text-stone-700">
              {remedies.slice(0, 8).map((rm, idx) => (
                <li key={idx} className="rounded-lg bg-stone-50 p-2.5">
                  <b className="text-amber-950"><PlanetText>{str(rm.title || rm.planet)}</PlanetText>:</b> {str(rm.description)}
                </li>
              ))}
            </ul>
          </SectionCard>
        )}
      </div>
    );
  }

  if (template === "lal_kitab") {
    const rep = asRec(data.report) ?? {};
    const natal = asRec(rep.natal) ?? {};
    const planets = asArr(natal.planets).map(asRec).filter(Boolean) as AnyRec[];
    const topRemedies = asArr(natal.top_remedies).map(asRec).filter(Boolean) as AnyRec[];
    const debts = asArr(natal.debts).map(asRec).filter(Boolean) as AnyRec[];
    const varsh = asRec(rep.varshphal);

    return (
      <div className="space-y-4">
        <SectionCard title="Lal Kitab Tewa & Karmic Debts (Rin)">
          <p className="text-sm text-stone-700">
            Ascendant: <b>{str(rep.ascendant_sign)}</b> ({str(rep.ascendant_degree)}°)
            {varsh ? ` · Varshphal Year ${str(varsh.year)}` : ""}
          </p>
          {debts.length > 0 ? (
            <ul className="space-y-2 text-xs">
              {debts.map((d, idx) => (
                <li key={idx} className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                  <div className="font-bold text-amber-950">{str(d.name)}</div>
                  <p className="mt-0.5 text-stone-700">{str(d.remedy)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-emerald-700 font-semibold">No major active Lal Kitab karmic debt detected.</p>
          )}
        </SectionCard>

        {topRemedies.length > 0 && (
          <SectionCard title="Priority Lal Kitab Remedies (Upay)">
            <ul className="space-y-2 text-xs">
              {topRemedies.map((r, idx) => (
                <li key={idx} className="rounded-xl bg-stone-50 p-3">
                  <b className="text-amber-950">#{str(r.rank)} {str(r.name)} (H{str(r.house)}):</b>{" "}
                  <span className="text-stone-700">{str(r.remedy)}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        )}

        {planets.length > 0 && (
          <SectionCard title="House Placement Breakdown">
            <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
              {planets.map((pl, idx) => (
                <div key={idx} className="rounded-xl border border-stone-200 p-3">
                  <div className="font-bold text-amber-950">
                    <PlanetText>{str(pl.name)}</PlanetText> — H{str(pl.house)} ({str(pl.dignity_name)})
                  </div>
                  <p className="mt-1 text-stone-600">{str(pl.title || pl.nature)}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    );
  }

  if (template === "milan") {
    const m = asRec(data.matching) ?? {};
    const kootas = asArr(m.ashtakoot_points || m.kootas).map(asRec).filter(Boolean) as AnyRec[];
    const bnnGroom = asArr(data.bnn_groom).map(asRec).filter(Boolean) as AnyRec[];
    const bnnBride = asArr(data.bnn_bride).map(asRec).filter(Boolean) as AnyRec[];

    return (
      <div className="space-y-4">
        <SectionCard title="Ashtakoot Compatibility Score">
          <div className="flex flex-wrap items-center gap-4">
            <div className="rounded-2xl bg-amber-100 px-5 py-3 text-center">
              <div className="text-2xl font-black text-amber-950">
                {str(m.total_received)} / {str(m.total_out_of, "36")}
              </div>
              <div className="text-2xs font-bold text-amber-800">{str(m.overall_verdict || m.verdict)}</div>
            </div>
            {Boolean(m.classical_recommendation) && (
              <p className="flex-1 text-xs leading-relaxed text-stone-700">{str(m.classical_recommendation)}</p>
            )}
          </div>
          {kootas.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2 text-xs pt-2">
              {kootas.map((k, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2">
                  <span className="font-semibold text-stone-800">{str(k.attribute || k.name || k.koota)}</span>
                  <span className="font-bold text-amber-900">
                    {str(k.received)} / {str(k.out_of)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {(bnnGroom.length > 0 || bnnBride.length > 0) && (
          <SectionCard title="Bhrigu Nandi Nadi Marriage Insights">
            <ul className="space-y-2 text-xs text-stone-700">
              {[...bnnGroom, ...bnnBride].slice(0, 8).map((ins, idx) => (
                <li key={idx} className="rounded-lg bg-stone-50 p-2.5">
                  <b className="text-amber-950">{str(ins.headline)}:</b> {str(ins.detail)}
                </li>
              ))}
            </ul>
          </SectionCard>
        )}
      </div>
    );
  }

  if (template === "numerology") {
    return <NumerologyView data={data} />;
  }

  // Varshphal
  const months = asArr(data.months).map(asRec).filter(Boolean) as AnyRec[];
  const varshas = asArr(data.varshas).map(asRec).filter(Boolean) as AnyRec[];
  const latestChart = varshas.length > 0 ? asRec(varshas[varshas.length - 1]?.chart) : null;

  return (
    <div className="space-y-4">
      <SectionCard title={`Varshphal ${str(data.year)} Overview`}>
        {latestChart && (
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-stone-500">Year Lagna</div>
              <div className="font-bold text-amber-950">{str(latestChart.varsha_lagna_sign)}</div>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-stone-500">Year Lord</div>
              <div className="font-bold text-amber-950"><PlanetText>{str(latestChart.year_lord)}</PlanetText></div>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-stone-500">Muntha</div>
              <div className="font-bold text-amber-950">
                {str(latestChart.muntha_sign)} (H{str(latestChart.muntha_house)})
              </div>
            </div>
          </div>
        )}
      </SectionCard>

      {months.length > 0 && (
        <SectionCard title="Month-by-Month Outlook (12 Months)">
          <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-4 text-xs">
            {months.map((m, idx) => (
              <div key={idx} className="rounded-xl border border-stone-200 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-950">Month {str(m.month)}</span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-3xs font-bold uppercase text-amber-900">
                    {str(m.band)}
                  </span>
                </div>
                <p className="mt-1 text-2xs text-stone-600">
                  Mudda Lords: <PlanetText>{asArr(m.lords).map((l) => String(l)).join(", ") || "—"}</PlanetText>
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}

const NUM_LABELS = {
  en: {
    core: "Your Core Numbers",
    mulank: "Mulank",
    bhagyank: "Bhagyank",
    kua: "Kua",
    year: "Personal Year",
    name: "Name Number",
    mobile: "Mobile Total",
    grid: "Vedic Lo Shu Grid",
    yogas: "Grid Yogas Formed",
    dasha: "Numerology Dasha (running now)",
    calling: "Calling Names",
    compare: "Mobile Number Comparison",
    business: "Business & Brand Name Alignment",
    assets: "Vehicle & Bank Audit",
    best: "Best",
    to: "to",
    pdf: "Download the PDF for the full reading: name corrections, mobile pairs and remedies.",
  },
  bn: {
    core: "আপনার মূল সংখ্যা",
    mulank: "মূলাঙ্ক",
    bhagyank: "ভাগ্যাঙ্ক",
    kua: "কুয়া",
    year: "ব্যক্তিগত বর্ষ",
    name: "নামাঙ্ক",
    mobile: "মোবাইল যোগফল",
    grid: "বৈদিক লো শু গ্রিড",
    yogas: "গ্রিডে গঠিত যোগ",
    dasha: "নিউমেরোলজি দশা (চলছে)",
    calling: "ডাকনাম বিশ্লেষণ",
    compare: "মোবাইল নম্বর তুলনা",
    business: "ব্যবসা ও ব্র্যান্ড নাম বিচার",
    assets: "গাড়ি ও ব্যাংক অডিট",
    best: "সেরা",
    to: "থেকে",
    pdf: "নাম সংশোধন, মোবাইলের অঙ্কজোড়া ও প্রতিকারসহ সম্পূর্ণ বিশ্লেষণের জন্য PDF ডাউনলোড করুন।",
  },
  hi: {
    core: "आपके मूल अंक",
    mulank: "मूलांक",
    bhagyank: "भाग्यांक",
    kua: "कुआ",
    year: "व्यक्तिगत वर्ष",
    name: "नामांक",
    mobile: "मोबाइल योग",
    grid: "वैदिक लो शु ग्रिड",
    yogas: "ग्रिड में बने योग",
    dasha: "अंक दशा (चल रही)",
    calling: "उपनाम विश्लेषण",
    compare: "मोबाइल नंबर तुलना",
    business: "व्यवसाय व ब्रांड नाम मिलान",
    assets: "वाहन व बैंक ऑडिट",
    best: "सर्वश्रेष्ठ",
    to: "से",
    pdf: "नाम सुधार, मोबाइल अंक जोड़े और उपायों सहित पूरे विश्लेषण के लिए PDF डाउनलोड करें।",
  },
} as const;

/** Numerology snapshot: numbers, grid, yogas and the running dasha in the report's language. */
function NumerologyView({ data }: { data: Record<string, unknown> }) {
  const lang = data.language === "bn" || data.language === "hi" ? data.language : "en";
  const L = NUM_LABELS[lang];
  const pick = (rec: AnyRec, key: string) => str(rec[`${key}_${lang}`] ?? rec[`${key}_en`]);
  const nd = asRec(data.numerology) ?? {};
  const vedic = asRec(nd.vedic_numerology) ?? {};
  const name = asRec(nd.name_analysis) ?? {};
  const mobile = asRec(nd.mobile_analysis);
  const cells = asArr(vedic.grid_cells).map(asRec).filter(Boolean) as AnyRec[];
  const yogas = (asArr(vedic.yogas).map(asRec).filter(Boolean) as AnyRec[]).filter((y) => y.is_active);
  const current = (asArr(vedic.dasha_cycle).map(asRec).filter(Boolean) as AnyRec[]).find((d) => d.is_current);
  const currentAd = current
    ? (asArr(current.antardashas).map(asRec).filter(Boolean) as AnyRec[]).find((d) => d.is_current)
    : undefined;
  const callingNames = asArr(data.calling_names).map(asRec).filter(Boolean) as AnyRec[];
  const mobileComp = asRec(data.mobile_comparison);
  const compItems = mobileComp ? (asArr(mobileComp.items).map(asRec).filter(Boolean) as AnyRec[]) : [];
  const biz = asRec(data.business_analysis);
  const veh = asRec(data.vehicle_audit);
  const bnk = asRec(data.bank_audit);

  const tiles: [string, unknown][] = [
    [L.mulank, asRec(nd.mulank)?.number],
    [L.bhagyank, asRec(nd.bhagyank)?.number],
    [L.kua, nd.kua_number],
    [`${L.year} ${str(data.year, "")}`.trim(), nd.year_prediction_number],
    [L.name, name.compound_number ? `${str(name.compound_number)} / ${str(name.single_number)}` : undefined],
  ];
  if (mobile) tiles.push([L.mobile, `${str(mobile.compound_number)} / ${str(mobile.single_digit)}`]);

  return (
    <div className="space-y-4">
      <SectionCard title={L.core}>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 text-xs">
          {tiles.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-stone-500">{label}</div>
              <div className="text-lg font-black text-amber-950">{str(value)}</div>
            </div>
          ))}
        </div>
      </SectionCard>

      {cells.length > 0 && (
        <SectionCard title={`${L.grid} (${str(vedic.grid_sequence)})`}>
          <div className="mx-auto grid max-w-xs grid-cols-3 gap-1.5">
            {cells.map((c, idx) => (
              <div
                key={idx}
                className={`rounded-lg border p-2 text-center ${
                  Number(c.count) > 0 ? "border-amber-300 bg-amber-50" : "border-dashed border-stone-300 bg-stone-50"
                }`}
              >
                <div className="text-lg font-black text-amber-950">{Number(c.count) > 0 ? str(c.repeated) : "—"}</div>
                <div className="text-3xs text-stone-600">
                  {str(c.digit)} · <PlanetText>{pick(c, "planet")}</PlanetText>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {yogas.length > 0 && (
        <SectionCard title={L.yogas}>
          <ul className="space-y-2 text-xs">
            {yogas.map((y, idx) => (
              <li key={idx} className="rounded-xl bg-stone-50 p-3">
                <b className="text-amber-950">{pick(y, "name")}</b>
                <p className="mt-0.5 text-stone-700">{pick(y, "desc")}</p>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {current && (
        <SectionCard title={L.dasha}>
          <p className="text-sm text-stone-700">
            <b className="text-amber-950"><PlanetText>{pick(current, "planet")}</PlanetText></b> ({str(current.number)}) ·{" "}
            {str(current.start_date)} {L.to} {str(current.end_date)}
          </p>
          {currentAd && (
            <p className="text-xs text-stone-600">
              <PlanetText>{pick(currentAd, "planet")}</PlanetText> ({str(currentAd.number)}) · {str(currentAd.start_date)} {L.to}{" "}
              {str(currentAd.end_date)} · {pick(currentAd, "synergy")}
            </p>
          )}
        </SectionCard>
      )}

      {callingNames.length > 0 && (
        <SectionCard title={L.calling}>
          <div className="grid gap-2 sm:grid-cols-2 text-xs">
            {callingNames.map((cn, idx) => (
              <div key={idx} className="rounded-xl bg-amber-50/60 p-3">
                <b className="text-amber-950">{str(cn.name)}</b> · {str(cn.compound_number)} / {str(cn.single_number)}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {compItems.length > 0 && (
        <SectionCard title={L.compare}>
          <div className="space-y-2 text-xs">
            {compItems.map((it, idx) => (
              <div key={idx} className="flex items-center justify-between rounded-xl bg-stone-50 p-3">
                <span>
                  <b className="text-amber-950">{str(it.mobile_number)}</b> ({str(it.compound_number)} / {str(it.single_digit)})
                  {String(it.mobile_number) === String(mobileComp?.best_number) && (
                    <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-3xs font-bold text-emerald-800">
                      {L.best}
                    </span>
                  )}
                </span>
                <span className="font-bold text-amber-900">{str(it.compatibility_score)}/99</span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {biz && (
        <SectionCard title={L.business}>
          <p className="text-sm text-stone-700">
            <b className="text-amber-950">{str(biz.brand_name)}</b> ({str(biz.industry)}) · {str(biz.chaldean_compound)} / {str(biz.single_digit)} ·{" "}
            {str(biz.industry_fit_score)}/100
          </p>
        </SectionCard>
      )}

      {(veh || bnk) && (
        <SectionCard title={L.assets}>
          <div className="space-y-2 text-xs text-stone-700">
            {veh && (
              <p>
                <b className="text-amber-950">{str(veh.input_string)}</b> · {str(veh.compound_number)} / {str(veh.single_digit)}
              </p>
            )}
            {bnk && (
              <p>
                <b className="text-amber-950">{str(bnk.masked_account ?? bnk.input_string)}</b> · {str(bnk.compound_number)} / {str(bnk.single_digit)}
              </p>
            )}
          </div>
        </SectionCard>
      )}

      <p className="text-xs text-stone-500">{L.pdf}</p>
    </div>
  );
}
