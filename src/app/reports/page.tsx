"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, FileText, Languages, Loader2 } from "lucide-react";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { LANGUAGE_NAMES, REPORT_COPY, reportLang, rupees } from "@/components/reports/report-copy";
import { reportsApi } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";

export default function ReportStorePage() {
  const { language } = useLanguage();
  const lang = reportLang(language);
  const ui = REPORT_COPY[lang];
  const { isSignedIn } = useAuth();
  const products = useQuery({
    queryKey: ["report-products", lang],
    queryFn: () => reportsApi.listProducts(lang),
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-b from-[#fff8f3] to-[#fbf8f1] font-sans text-[#2a1e17]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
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
        ) : !products.data?.length ? (
          <p className="rounded-2xl border border-amber-200 bg-white p-10 text-center text-sm text-stone-600">
            {ui.noProducts}
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.data.map((p) => {
              const off = p.mrp_paise ? Math.round((1 - p.price_paise / p.mrp_paise) * 100) : 0;
              return (
                <Link
                  key={p.slug}
                  href={`/reports/${p.slug}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-amber-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  {p.cover_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover_image_url} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100">
                      <FileText className="size-12 text-amber-600" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-bold text-amber-950">{p.title}</h2>
                    <p className="mt-1 line-clamp-2 text-sm text-stone-600">{p.subtitle}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" />
                        {ui.delivery(p.delivery_minutes)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Languages className="size-3.5" />
                        {p.languages.map((l) => LANGUAGE_NAMES[l] ?? l).join(", ")}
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
