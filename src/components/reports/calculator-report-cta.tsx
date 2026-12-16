"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, FileText, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import { reportsApi } from "@/lib/api";
import { saveReportPrefill, type ReportPrefillPayload } from "@/lib/report-prefill";
import { priceLabel, REPORT_COPY, reportLang } from "./report-copy";
import { reportDepthLabel } from "./report-meta";

/**
 * Context-aware 1-click CTA placed on calculator result views
 * (/kundli, /lal-kitab, /kundli-matching, /annual-horoscope) so visitors can
 * jump straight to the matching paid PDF report with birth details prefilled.
 */
export function CalculatorReportCta({
  slug,
  lang,
  buildPrefill,
  highlight,
}: {
  slug: "kundli-report" | "lal-kitab-report" | "kundli-milan-report" | "varshphal-2027" | "numerology-report";
  lang: string;
  buildPrefill: () => Omit<ReportPrefillPayload, "targetSlug"> | null;
  highlight?: {
    en: string;
    bn: string;
    hi: string;
  };
}) {
  const router = useRouter();
  const rLang = reportLang(lang);
  const ui = REPORT_COPY[rLang];

  const { data: product } = useQuery({
    queryKey: ["report-product", slug, rLang],
    queryFn: () => reportsApi.getProduct(slug, rLang),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  if (!product) return null;
  const depth = reportDepthLabel(product, rLang);
  const subtitle = highlight ? highlight[rLang] : product.subtitle;

  function onOrderClick() {
    const prefill = buildPrefill();
    if (prefill) {
      saveReportPrefill({ ...prefill, targetSlug: slug, reportLanguage: rLang });
    }
    router.push(`/shop/reports/${slug}?prefill=1`);
  }

  return (
    <div className="print:hidden rounded-2xl border-2 border-amber-300/90 bg-gradient-to-r from-[#fff8ec] via-white to-[#fff5e4] p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm">
            <FileText className="size-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                <Sparkles className="size-3" />
                {depth || "PDF"}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="size-3.5" />
                {rLang === "bn"
                  ? "তথ্য অটো-ফিল থাকবে"
                  : rLang === "hi"
                    ? "जन्म विवरण पहले से भरा होगा"
                    : "Details pre-filled from this chart"}
              </span>
            </div>
            <h3 className="mt-1 text-base font-extrabold text-amber-950">{product.title}</h3>
            <p className="mt-0.5 text-xs text-stone-600">{subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOrderClick}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f39419] to-amber-600 px-5 py-3 text-xs sm:text-sm font-black text-white shadow-md shadow-orange-500/20 transition hover:opacity-95"
        >
          <span>
            {ui.orderNow} ({priceLabel(product.price_paise, rLang, product.price_coins)})
          </span>
          <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
