"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Clock, Loader2, RotateCcw, XCircle } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";

import { ReportDownloadButton } from "@/components/reports/download-button";
import { priceLabel, REPORT_COPY, reportLang } from "@/components/reports/report-copy";
import { ReportJsonViewer } from "@/components/reports/report-json-viewer";
import { reportsApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { useLanguage } from "@/providers/language-provider";
import type { ReportOrderStage } from "@/types";

const ReportPdfViewer = dynamic(
  () => import("@/components/reports/report-pdf-viewer").then((m) => m.ReportPdfViewer),
  { ssr: false },
);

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

  // Fetch exact compiled PDF bytes once when report is ready so the inline viewer matches downloaded PDF pixel-for-pixel
  const pdfQuery = useQuery({
    queryKey: ["report-order-pdf", id],
    queryFn: async () => {
      const blob = await reportsApi.download(id);
      return new Uint8Array(await blob.arrayBuffer());
    },
    enabled: Boolean(id && o?.stage === "ready" && o?.can_download),
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 2,
  });

  // Fallback JSON query only when PDF bytes fail or cannot be downloaded
  const savedData = useQuery({
    queryKey: ["report-order-data", id],
    queryFn: () => reportsApi.getOrderData(id),
    enabled: Boolean(id && o?.stage === "ready" && (!o?.can_download || pdfQuery.isError)),
    staleTime: 10 * 60 * 1000,
  });

  const icon =
    o?.stage === "ready" ? (
      <CheckCircle2 className="size-8 text-green-600 shrink-0" />
    ) : o && ["payment_failed", "expired", "failed"].includes(o.stage) ? (
      <XCircle className="size-10 text-red-500" />
    ) : o && ["refund_in_progress", "refunded"].includes(o.stage) ? (
      <RotateCcw className="size-10 text-amber-600" />
    ) : (
      <Loader2 className="size-10 animate-spin text-amber-600" />
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/account/reports" className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:underline">
          <ArrowLeft className="size-3.5" />
          {ui.myReports}
        </Link>
        {o?.can_download && <ReportDownloadButton order={o} lang={lang} compact />}
      </div>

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
      ) : o.stage === "ready" ? (
        <>
          {/* Compact Order Meta Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-white px-5 py-3.5 shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              {icon}
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold text-amber-950">{o.title}</h1>
                <p className="truncate text-xs text-stone-500">
                  {o.person.name}
                  {o.partner ? ` & ${o.partner.name}` : ""} · {o.order_number} · {priceLabel(o.amount_paise, lang, o.amount_coins)}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-green-50 border border-green-200 px-3 py-1 text-[11px] font-bold text-green-700">
              {ui.stage[o.stage]}
            </span>
          </div>

          {/* Pixel-Exact PDF Page Viewer */}
          {pdfQuery.isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#C4963B]/50 bg-[#FAF4E6] py-20 text-sm font-semibold text-[#6E1515]">
              <Loader2 className="size-8 animate-spin text-[#8B5A00]" />
              <span>{ui.pdfLoading}</span>
            </div>
          ) : pdfQuery.data ? (
            <ReportPdfViewer
              pdfBytes={pdfQuery.data}
              filename={o.filename || `${o.order_number}.pdf`}
              lang={lang}
              title={o.title}
            />
          ) : savedData.data?.report_data ? (
            <ReportJsonViewer template={o.template} data={savedData.data.report_data} />
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center text-sm">
              <p>{ui.loadFailed}</p>
              <button
                type="button"
                onClick={() => pdfQuery.refetch()}
                className="mt-3 cursor-pointer rounded-full bg-amber-600 px-5 py-2 text-xs font-bold text-white"
              >
                {ui.retry}
              </button>
            </div>
          )}
        </>
      ) : (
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
      )}
    </div>
  );
}
