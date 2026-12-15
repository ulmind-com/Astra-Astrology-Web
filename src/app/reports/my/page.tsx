"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, FileText, Loader2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ReportDownloadButton } from "@/components/reports/download-button";
import { REPORT_COPY, reportLang, rupees } from "@/components/reports/report-copy";
import { reportsApi } from "@/lib/api";
import { useRequireAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";

export default function MyReportsPage() {
  const { ready } = useRequireAuth({ signInPath: `/login?next=${encodeURIComponent("/reports/my")}` });
  const { language } = useLanguage();
  const lang = reportLang(language);
  const ui = REPORT_COPY[lang];
  const [page, setPage] = React.useState(1);

  const orders = useQuery({
    queryKey: ["my-report-orders", page],
    queryFn: () => reportsApi.myOrders(page),
    enabled: ready,
    refetchInterval: (q) => (q.state.data?.items.some((o) => o.stage === "preparing") ? 8000 : false),
  });
  const items = orders.data?.items ?? [];
  const meta = orders.data?.meta;

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-gradient-to-b from-[#fff8f3] to-[#fbf8f1] font-sans text-[#2a1e17]">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-amber-950">{ui.myReports}</h1>
          <Link href="/reports" className="text-xs font-bold text-amber-700">
            {ui.backToStore}
          </Link>
        </div>

        {!ready || orders.isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="size-8 animate-spin text-amber-600" />
          </div>
        ) : orders.isError ? (
          <div className="rounded-2xl border border-amber-200 bg-white p-10 text-center text-sm">
            <p>{ui.loadFailed}</p>
            <button
              type="button"
              onClick={() => orders.refetch()}
              className="mt-3 cursor-pointer rounded-full bg-amber-600 px-5 py-2 text-xs font-bold text-white"
            >
              {ui.retry}
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-white p-10 text-center">
            <FileText className="mx-auto size-10 text-amber-500" />
            <p className="mt-3 text-sm text-stone-600">{ui.emptyMine}</p>
            <Link
              href="/reports"
              className="mt-4 inline-block rounded-full bg-[#f39419] px-6 py-2.5 text-sm font-bold text-white"
            >
              {ui.browse}
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((o) => (
              <li
                key={o.id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-amber-200/80 bg-white p-4 sm:p-5"
              >
                <div className="min-w-0 flex-1">
                  <Link href={`/reports/orders/${o.id}`} className="font-bold text-amber-950 hover:underline">
                    {o.title}
                  </Link>
                  <p className="truncate text-xs text-stone-500">
                    {o.person.name}
                    {o.partner ? ` & ${o.partner.name}` : ""} · {o.order_number} · {rupees(o.amount_paise)}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-stone-700">{ui.stage[o.stage]}</p>
                </div>
                {o.can_download ? (
                  <ReportDownloadButton order={o} lang={lang} compact />
                ) : (
                  <Link
                    href={`/reports/orders/${o.id}`}
                    className="rounded-full border border-amber-300 px-4 py-2 text-xs font-bold text-amber-900"
                  >
                    {ui.view}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}

        {meta && meta.total_pages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-4 text-sm">
            <button
              type="button"
              disabled={!meta.has_prev}
              onClick={() => setPage((n) => Math.max(1, n - 1))}
              className="cursor-pointer rounded-full border border-amber-300 p-2 disabled:opacity-40"
              aria-label="previous"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span>
              {meta.page} / {meta.total_pages}
            </span>
            <button
              type="button"
              disabled={!meta.has_next}
              onClick={() => setPage((n) => n + 1)}
              className="cursor-pointer rounded-full border border-amber-300 p-2 disabled:opacity-40"
              aria-label="next"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
