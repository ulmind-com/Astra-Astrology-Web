"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Eye, FileText, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";

import { ReportDownloadButton } from "@/components/reports/download-button";
import { priceLabel, REPORT_COPY, reportLang } from "@/components/reports/report-copy";
import { reportsApi } from "@/lib/api";
import { useLanguage } from "@/providers/language-provider";
import type { ReportOrder } from "@/types";

export default function AccountSavedReportsPage() {
  const { language } = useLanguage();
  const lang = reportLang(language);
  const ui = REPORT_COPY[lang];
  const queryClient = useQueryClient();
  const [page, setPage] = React.useState(1);
  const [confirmTarget, setConfirmTarget] = React.useState<ReportOrder | null>(null);

  const orders = useQuery({
    queryKey: ["my-report-orders", page],
    queryFn: () => reportsApi.myOrders(page),
    refetchInterval: (q) => (q.state.data?.items.some((o) => o.stage === "preparing") ? 8000 : false),
  });
  const items = orders.data?.items ?? [];
  const meta = orders.data?.meta;

  const deleteMutation = useMutation({
    mutationFn: (orderId: string) => reportsApi.deleteOrder(orderId),
    onSuccess: () => {
      toast.success(ui.deleteSuccess);
      const isLastOnPage = items.length <= 1 && page > 1;
      setConfirmTarget(null);
      if (isLastOnPage) {
        setPage((p) => Math.max(1, p - 1));
      }
      queryClient.invalidateQueries({ queryKey: ["my-report-orders"] });
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error && err.message ? err.message : ui.deleteFailed;
      toast.error(msg);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-amber-950">{ui.myReports}</h1>
          <p className="mt-0.5 text-xs text-stone-500">
            {lang === "bn"
              ? "আপনার কেনা সব রিপোর্ট JSON ফরম্যাটে এখানে সেভ থাকে — যেকোনো সময় দেখুন বা PDF ডাউনলোড করুন।"
              : lang === "hi"
                ? "आपकी खरीदी सभी रिपोर्ट यहाँ JSON रूप में सहेजी रहती हैं — कभी भी देखें या PDF डाउनलोड करें।"
                : "Your purchased astrology reports are saved securely in your profile — view online anytime or download PDF."}
          </p>
        </div>
        <Link
          href="/shop#pdf-reports"
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-50"
        >
          {ui.browse}
        </Link>
      </div>

      {orders.isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-8 animate-spin text-amber-600" />
        </div>
      ) : orders.isError ? (
        <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center text-sm">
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
            href="/shop#pdf-reports"
            className="mt-4 inline-block rounded-full bg-[#f39419] px-6 py-2.5 text-sm font-bold text-white"
          >
            {ui.browse}
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((o) => {
            const isPreparing = o.stage === "preparing";
            const isDeletingThis = deleteMutation.isPending && confirmTarget?.id === o.id;
            return (
              <li
                key={o.id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-amber-200/80 bg-white p-4 sm:p-5 shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <Link href={`/account/reports/${o.id}`} className="font-bold text-amber-950 hover:underline">
                    {o.title}
                  </Link>
                  <p className="truncate text-xs text-stone-500">
                    {o.person.name}
                    {o.partner ? ` & ${o.partner.name}` : ""} · {o.order_number} · {priceLabel(o.amount_paise, lang, o.amount_coins)}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-stone-700">{ui.stage[o.stage]}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/account/reports/${o.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-50"
                  >
                    <Eye className="size-3.5" />
                    {ui.view}
                  </Link>
                  {o.can_download && <ReportDownloadButton order={o} lang={lang} compact />}
                  <button
                    type="button"
                    disabled={isPreparing || isDeletingThis}
                    onClick={() => setConfirmTarget(o)}
                    aria-label={`${ui.deleteReport} ${o.title}`}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-200 bg-red-50/70 px-3.5 py-2 text-xs font-bold text-red-700 transition-colors hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {isDeletingThis ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                    <span>{ui.deleteReport}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {meta && meta.total_pages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm">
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

      {confirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-saved-report-title"
          onClick={() => {
            if (!deleteMutation.isPending) setConfirmTarget(null);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                <Trash2 className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="delete-saved-report-title" className="text-base font-bold text-stone-900">
                  {ui.deleteConfirmTitle}
                </h2>
                <p className="mt-1 text-xs font-semibold text-amber-900 truncate">
                  {confirmTarget.title} · {confirmTarget.person.name}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">
                  {ui.deleteConfirmBody}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => setConfirmTarget(null)}
                className="cursor-pointer rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                {ui.deleteCancel}
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(confirmTarget.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-red-700 disabled:opacity-60"
              >
                {deleteMutation.isPending && <Loader2 className="size-3.5 animate-spin" />}
                {deleteMutation.isPending ? ui.deleting : ui.deleteConfirmAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
