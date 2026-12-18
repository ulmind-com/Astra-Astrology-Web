"use client";

import { Download, Loader2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { reportsApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { createSafeObjectUrl } from "@/lib/utils";
import type { ReportOrder } from "@/types";

import { REPORT_COPY, type ReportLang } from "./report-copy";

export function ReportDownloadButton({ order, lang, compact }: { order: ReportOrder; lang: ReportLang; compact?: boolean }) {
  const ui = REPORT_COPY[lang];
  const [busy, setBusy] = React.useState(false);

  async function download() {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await reportsApi.download(order.id);
      const url = createSafeObjectUrl(blob);
      if (!url) throw new Error(ui.loadFailed);
      const a = document.createElement("a");
      a.href = url;
      a.download = order.filename || `${order.order_number}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : ui.loadFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={download}
      disabled={busy}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f39419] font-bold text-white transition hover:opacity-95 disabled:opacity-60 ${
        compact ? "px-4 py-2 text-xs" : "w-full py-3.5 text-sm"
      }`}
    >
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
      {busy ? ui.downloading : ui.download}
    </button>
  );
}
