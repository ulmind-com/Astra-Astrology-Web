"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Clock, FileText, HelpCircle, Languages, Sparkles } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { LANGUAGE_NAMES, priceLabel, REPORT_COPY, reportLang, rupees } from "@/components/reports/report-copy";
import {
  matchesReportCategory,
  QUICK_FINDER_QUESTIONS,
  REPORT_CATEGORY_TABS,
  reportDepthLabel,
  resolveReportCover,
  type ReportCategoryId,
} from "@/components/reports/report-meta";
import { reportsApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";

/**
 * Personalised Vedic PDF Reports showcase embedded directly inside /shop (#pdf-reports).
 */
export function ShopPdfReportsSection() {
  const { language } = useLanguage();
  const lang = reportLang(language);
  const ui = REPORT_COPY[lang];
  const { isSignedIn } = useAuth();
  const [category, setCategory] = React.useState<ReportCategoryId>("all");

  const products = useQuery({
    queryKey: ["report-products", lang],
    queryFn: () => reportsApi.listProducts(lang),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const activeProducts = React.useMemo(() => products.data ?? [], [products.data]);
  const visibleTabs = React.useMemo(
    () =>
      REPORT_CATEGORY_TABS.filter(
        (tab) => tab.id === "all" || activeProducts.some((p) => matchesReportCategory(p, tab.id)),
      ),
    [activeProducts],
  );
  const filteredProducts = React.useMemo(
    () => activeProducts.filter((p) => matchesReportCategory(p, category)),
    [activeProducts, category],
  );
  const activeSlugs = React.useMemo(() => new Set(activeProducts.map((p) => p.slug)), [activeProducts]);
  const visibleQuestions = React.useMemo(
    () => QUICK_FINDER_QUESTIONS.filter((q) => activeSlugs.has(q.slug)),
    [activeSlugs],
  );

  if (!products.isLoading && !products.isError && activeProducts.length === 0) {
    return null;
  }

  return (
    <section
      id="pdf-reports"
      className="scroll-mt-24 space-y-6 rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-[#fffaf2] via-white to-[#fff5e4] p-5 sm:p-8 shadow-sm"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-amber-200/70 pb-5">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
            <Sparkles className="size-3.5 text-amber-600" />
            <span>
              {lang === "bn"
                ? "ডিজিটাল ও প্রিন্ট-রেডি ডসিয়ার"
                : lang === "hi"
                  ? "डिजिटल एवं प्रिंट-रेडी रिपोर्ट"
                  : "Digital & Print-Ready Dossiers"}
            </span>
          </div>
          <h2 className="mt-1 font-serif text-2xl font-black tracking-tight text-amber-950 sm:text-3xl">
            {ui.storeTitle}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-stone-600">{ui.storeLead}</p>
        </div>

        {isSignedIn && (
          <Link
            href="/account/reports"
            className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white px-4 py-2 text-xs font-bold text-amber-900 shadow-2xs transition hover:bg-amber-50"
          >
            <FileText className="size-4 text-amber-700" />
            {ui.myReports}
          </Link>
        )}
      </div>

      {/* Problem-Based Quick Finder */}
      {visibleQuestions.length > 0 && (
        <div className="rounded-2xl border border-amber-200/80 bg-white/90 p-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
            <HelpCircle className="size-4 text-amber-600" />
            <span>{ui.finderTitle}</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleQuestions.map((q) => (
              <Link
                key={q.id}
                href={`/shop/reports/${q.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-amber-100 bg-amber-50/60 p-3 text-left transition hover:border-amber-400 hover:bg-amber-50"
              >
                <p className="text-xs font-semibold leading-snug text-stone-800">{q.question[lang]}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-amber-800">
                  <span>{q.badge[lang]}</span>
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      {visibleTabs.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="PDF report categories">
          {visibleTabs.map((tab) => {
            const selected = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setCategory(tab.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition ${
                  selected
                    ? "bg-amber-950 text-amber-100 shadow-xs"
                    : "border border-amber-200 bg-white text-stone-700 hover:border-amber-400 hover:bg-amber-50"
                }`}
              >
                {tab.label[lang]}
              </button>
            );
          })}
        </div>
      )}

      {products.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl border border-amber-200/70 bg-white/70" />
          ))}
        </div>
      ) : products.isError ? (
        <div className="rounded-2xl border border-red-200 bg-white p-6 text-center text-sm">
          <p>{ui.loadFailed}</p>
          <button
            type="button"
            onClick={() => products.refetch()}
            className="mt-3 cursor-pointer rounded-full bg-amber-600 px-5 py-2 text-xs font-bold text-white"
          >
            {ui.retry}
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((p) => {
            const off = p.mrp_paise ? Math.round((1 - p.price_paise / p.mrp_paise) * 100) : 0;
            const cover = resolveReportCover(p);
            const depth = reportDepthLabel(p, lang);
            return (
              <Link
                key={p.slug}
                href={`/shop/reports/${p.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-amber-200/90 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:border-amber-400 hover:shadow-md"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-amber-950">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover}
                      alt={p.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100">
                      <FileText className="size-10 text-amber-700" />
                    </div>
                  )}
                  {depth && (
                    <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-bold text-amber-200 backdrop-blur-xs">
                      <Sparkles className="size-2.5" />
                      {depth}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-base font-bold text-amber-950 line-clamp-1">{p.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600">{p.subtitle}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] text-stone-600">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
                      <Languages className="size-3" />
                      {p.languages.map((l) => LANGUAGE_NAMES[l] ?? l).join(" / ")}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
                      <CheckCircle2 className="size-3" />
                      {ui.instantPdfBadge}
                    </span>
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-3">
                    <div>
                      <span className="text-lg font-black text-amber-950">{priceLabel(p.price_paise, lang, p.price_coins)}</span>
                      {p.mrp_paise && !p.price_coins && (
                        <span className="ml-1.5 text-[11px] text-stone-500">
                          <s>{rupees(p.mrp_paise)}</s> · {ui.off(off)}
                        </span>
                      )}
                      <p className="flex items-center gap-1 text-[10px] text-stone-500">
                        <Clock className="size-2.5" />
                        {ui.delivery(p.delivery_minutes)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f39419] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs transition group-hover:bg-amber-600">
                      {ui.orderNow}
                      <ArrowRight className="size-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
