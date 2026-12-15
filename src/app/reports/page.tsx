"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Clock, FileText, HelpCircle, Languages, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { LANGUAGE_NAMES, REPORT_COPY, reportLang, rupees } from "@/components/reports/report-copy";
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

export default function ReportStorePage() {
  const { language } = useLanguage();
  const lang = reportLang(language);
  const ui = REPORT_COPY[lang];
  const { isSignedIn } = useAuth();
  const [category, setCategory] = React.useState<ReportCategoryId>("all");

  const products = useQuery({
    queryKey: ["report-products", lang],
    queryFn: () => reportsApi.listProducts(lang),
    staleTime: 5 * 60 * 1000,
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

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-b from-[#fff8f3] to-[#fbf8f1] font-sans text-[#2a1e17]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold text-amber-950 sm:text-4xl">{ui.storeTitle}</h1>
            <p className="mt-2 text-sm text-stone-600 sm:text-base">{ui.storeLead}</p>
          </div>
          {isSignedIn && (
            <Link
              href="/reports/my"
              className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-50"
            >
              <FileText className="size-4" />
              {ui.myReports}
            </Link>
          )}
        </div>

        {/* Interactive Problem-Based Quick Finder */}
        {visibleQuestions.length > 0 && (
          <section className="mb-6 rounded-2xl border border-amber-200/80 bg-white p-4 shadow-2xs">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
              <HelpCircle className="size-4 text-amber-600" />
              <span>{ui.finderTitle}</span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {visibleQuestions.map((q) => (
                <Link
                  key={q.id}
                  href={`/reports/${q.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-amber-100 bg-amber-50/50 p-3 text-left transition hover:border-amber-400 hover:bg-amber-50"
                >
                  <p className="text-xs font-semibold leading-snug text-stone-800">{q.question[lang]}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-amber-800">
                    <span>{q.badge[lang]}</span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Problem Category Filter Tabs */}
        {visibleTabs.length > 1 && (
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Report categories">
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
          <div className="flex justify-center py-20">
            <Loader2 className="size-8 animate-spin text-amber-600" />
          </div>
        ) : products.isError ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center text-sm">
            <p>{ui.loadFailed}</p>
            <button
              type="button"
              onClick={() => products.refetch()}
              className="mt-3 cursor-pointer rounded-full bg-amber-600 px-5 py-2 text-xs font-bold text-white"
            >
              {ui.retry}
            </button>
          </div>
        ) : !filteredProducts.length ? (
          <p className="rounded-2xl border border-amber-200 bg-white p-10 text-center text-sm text-stone-600">
            {ui.noProducts}
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((p) => {
              const off = p.mrp_paise ? Math.round((1 - p.price_paise / p.mrp_paise) * 100) : 0;
              const cover = resolveReportCover(p);
              const depth = reportDepthLabel(p, lang);
              return (
                <Link
                  key={p.slug}
                  href={`/reports/${p.slug}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-amber-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-amber-950">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover}
                        alt={p.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100">
                        <FileText className="size-12 text-amber-600" />
                      </div>
                    )}
                    {depth && (
                      <span className="absolute left-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-xs">
                        <Sparkles className="size-3" />
                        {depth}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-bold text-amber-950">{p.title}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-stone-600">{p.subtitle}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-stone-600">
                      <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5">
                        <Clock className="size-3 text-amber-700" />
                        {ui.delivery(p.delivery_minutes)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-900">
                        <Languages className="size-3" />
                        {p.languages.map((l) => LANGUAGE_NAMES[l] ?? l).join(" / ")}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-800">
                        <CheckCircle2 className="size-3" />
                        {ui.instantPdfBadge}
                      </span>
                    </div>
                    <div className="mt-auto flex items-end justify-between pt-4">
                      <div>
                        <span className="text-xl font-black text-amber-950">{rupees(p.price_paise)}</span>
                        {p.mrp_paise && (
                          <span className="ml-2 text-xs text-stone-500">
                            {ui.mrp} <s>{rupees(p.mrp_paise)}</s> · {ui.off(off)}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 group-hover:gap-2">
                        {ui.view}
                        <ArrowRight className="size-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
