"use client";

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
 * covering kundli, lal_kitab, milan, and varshphal without storing any PDF file in the database.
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
    const cd = asRec(kd.current_dasha);
    const gc = asRec(data.gochar);
    const kp = asRec(data.kp);
    const planets = asArr(kd.planets_table).map(asRec).filter(Boolean) as AnyRec[];
    const topics = asArr(kd.topic_reports).map(asRec).filter(Boolean) as AnyRec[];
    const siddh = asRec(kd.siddh_sutras);
    const remedies = asArr(siddh?.remedies).map(asRec).filter(Boolean) as AnyRec[];

    return (
      <div className="space-y-4">
        <SectionCard title="Chart Overview & Running Dasha">
          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <div className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-[11px] font-semibold text-stone-500">Ascendant / Moon Sign</div>
              <div className="font-bold text-amber-950">
                {str(ap.asc)} / {str(pi.rasi || pi.moon_sign)}
              </div>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-[11px] font-semibold text-stone-500">Janma Nakshatra</div>
              <div className="font-bold text-amber-950">
                {str(pi.nakshatra)} (Pada {str(pi.pada || pi.charan, "-")})
              </div>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3">
              <div className="text-[11px] font-semibold text-stone-500">Active Mahadasha</div>
              <div className="font-bold text-amber-950">
                {cd ? `${str(cd.mahadasha)} / ${str(cd.antardasha)}` : "—"}
              </div>
            </div>
          </div>
          {gc && (
            <p className="text-xs text-stone-600">
              Gochar Transit Score: <b className="text-amber-900">{str(gc.overall_score)}/100</b>
              {asRec(gc.sade_sati)?.label ? ` · ${str(asRec(gc.sade_sati)?.label)}` : ""}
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
                  {planets.slice(0, 12).map((pl, idx) => (
                    <tr key={idx}>
                      <td className="py-1.5 pr-3 font-semibold text-amber-950">{str(pl.name)}</td>
                      <td className="py-1.5 pr-3">{str(pl.sign || pl.rasi)}</td>
                      <td className="py-1.5 pr-3 tabular-nums">{str(pl.full_degree_formatted || pl.degree)}</td>
                      <td className="py-1.5 pr-3">{str(pl.nakshatra)}</td>
                      <td className="py-1.5">{str(pl.house)}</td>
                    </tr>
                  ))}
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
                  <b className="text-amber-950">{str(rm.title || rm.planet)}:</b> {str(rm.description)}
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
                    {str(pl.name)} — H{str(pl.house)} ({str(pl.dignity_name)})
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
              <div className="text-[11px] font-bold text-amber-800">{str(m.overall_verdict || m.verdict)}</div>
            </div>
            {Boolean(m.classical_recommendation) && (
              <p className="flex-1 text-xs leading-relaxed text-stone-700">{str(m.classical_recommendation)}</p>
            )}
          </div>
          {kootas.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2 text-xs pt-2">
              {kootas.map((k, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2">
                  <span className="font-semibold text-stone-800">{str(k.name || k.koota)}</span>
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
              <div className="font-bold text-amber-950">{str(latestChart.year_lord)}</div>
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
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                    {str(m.band)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-stone-600">
                  Mudda Lords: {asArr(m.lords).map((l) => String(l)).join(", ") || "—"}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
