"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Clock, Loader2, RotateCcw, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { ReportDownloadButton } from "@/components/reports/download-button";
import { priceLabel, REPORT_COPY, reportLang } from "@/components/reports/report-copy";
import { ReportJsonViewer } from "@/components/reports/report-json-viewer";
import { reportsApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { useLanguage } from "@/providers/language-provider";
import type { ReportOrderStage } from "@/types";

const MOVING: ReportOrderStage[] = ["awaiting_payment", "preparing", "refund_in_progress"];

export default function AccountSavedReportDetailPage() {
  const params = useParams<{ id: string }>();
  const id = String(params.id ?? "");
  const { language } = useLanguage();
  const lang = reportLang(language);
  const ui = REPORT_COPY[lang];

  const order = useQuery({
    queryKey: ["report-order", id],
    queryFn: () => reportsApi.getOrder(id),
    enabled: Boolean(id),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 3,
    refetchInterval: (q) => {
      const stage = q.state.data?.stage;
      if (!stage || !MOVING.includes(stage)) return false;
      return stage === "refund_in_progress" ? 30000 : 3000;
    },
    refetchIntervalInBackground: false,
  });

  const o = order.data;
  const savedData = useQuery({
    queryKey: ["report-order-data", id],
    queryFn: () => reportsApi.getOrderData(id),
    enabled: Boolean(id && o?.stage === "ready"),
    staleTime: 10 * 60 * 1000,
  });

  const icon =
    o?.stage === "ready" ? (
      <CheckCircle2 className="size-10 text-green-600" />
    ) : o && ["payment_failed", "expired", "failed"].includes(o.stage) ? (
      <XCircle className="size-10 text-red-500" />
    ) : o && ["refund_in_progress", "refunded"].includes(o.stage) ? (
      <RotateCcw className="size-10 text-amber-600" />
    ) : (
      <Loader2 className="size-10 animate-spin text-amber-600" />
    );

  return (
    <div className="space-y-6">
      <Link href="/account/reports" className="inline-flex items-center gap-1 text-xs font-bold text-amber-800">
        <ArrowLeft className="size-3.5" />
        {ui.myReports}
      </Link>

      {order.isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="size-8 animate-spin text-amber-600" />
        </div>
      ) : order.isError || !o ? (
        <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center text-sm">
          <p>{ui.loadFailed}</p>
          <button
            type="button"
            onClick={() => order.refetch()}
            className="mt-3 cursor-pointer rounded-full bg-amber-600 px-5 py-2 text-xs font-bold text-white"
          >
            {ui.retry}
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-5 rounded-3xl border border-amber-200/80 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col items-center text-center">
              {icon}
              <h1 className="mt-3 text-xl font-bold text-amber-950">{ui.stage[o.stage]}</h1>
              <p className="mt-2 text-sm text-stone-600">{ui.stageNote[o.stage]}</p>
              {o.stage === "preparing" && o.queue_position != null && (
                <p className="mt-2 inline-flex items-center gap-1 text-xs text-stone-500">
                  <Clock className="size-3.5" />
                  {ui.queue(o.queue_position)}
                </p>
              )}
            </div>

            {o.can_download && <ReportDownloadButton order={o} lang={lang} />}

            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-2xl bg-stone-50 p-4 text-sm">
              <dt className="text-stone-500">{ui.orderTitle}</dt>
              <dd className="font-semibold">{o.title}</dd>
              <dt className="text-stone-500">{ui.name}</dt>
              <dd>
                {o.person.name}
                {o.partner ? ` & ${o.partner.name}` : ""}
              </dd>
              <dt className="text-stone-500">{ui.orderNo}</dt>
              <dd className="font-mono text-xs">{o.order_number}</dd>
              <dt className="text-stone-500">{ui.amount}</dt>
              <dd>{priceLabel(o.amount_paise, lang, o.amount_coins)}</dd>
              {o.paid_at && (
                <>
                  <dt className="text-stone-500">{ui.paidOn}</dt>
                  <dd>{new Date(o.paid_at).toLocaleString()}</dd>
                </>
              )}
              <dt className="text-stone-500">{ui.email}</dt>
              <dd className="break-all">{o.email}</dd>
            </dl>

            {["payment_failed", "expired", "failed"].includes(o.stage) && (
              <Link
                href={`/shop/reports/${o.product_slug}`}
                className="block rounded-full border border-amber-300 py-3 text-center text-sm font-bold text-amber-900 hover:bg-amber-50"
              >
                {ui.retry}
              </Link>
            )}
          </div>

          {/* Saved JSON Report Reader */}
          {o.stage === "ready" && (
            <div className="space-y-4">
              {savedData.isLoading ? (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-white p-8 text-xs text-stone-500">
                  <Loader2 className="size-4 animate-spin text-amber-600" />
                  Loading saved report data…
                </div>
              ) : savedData.data?.report_data ? (
                <ReportJsonViewer template={o.template} data={savedData.data.report_data} />
              ) : null}
            </div>
          )}
        </>
      )}
    </div>
  );
}
