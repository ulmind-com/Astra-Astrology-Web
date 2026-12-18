"use client";

import { Download, Loader2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { downloadFeaturePdf } from "@/lib/api";
import { cn, createSafeObjectUrl } from "@/lib/utils";
import { useLanguage } from "@/providers/language-provider";

export type PdfLang = "en" | "bn" | "hi";

interface FeaturePdfButtonProps {
  endpoint: string;
  getPayload: (pdfLang: PdfLang) => Record<string, unknown>;
  filenamePrefix: string;
  subjectName?: string;
  label?: { en: string; bn: string; hi: string };
  compact?: boolean;
  disabled?: boolean;
  className?: string;
}

function normLang(raw: string | undefined | null): PdfLang {
  return raw === "bn" || raw === "hi" ? raw : "en";
}

export function FeaturePdfButton({
  endpoint,
  getPayload,
  filenamePrefix,
  subjectName,
  label,
  compact = false,
  disabled = false,
  className,
}: FeaturePdfButtonProps) {
  const { language } = useLanguage();
  const [pdfLang, setPdfLang] = React.useState<PdfLang>(() => normLang(language));
  const [downloading, setDownloading] = React.useState(false);

  React.useEffect(() => {
    setPdfLang(normLang(language));
  }, [language]);

  async function handleDownload() {
    if (downloading || disabled) return;
    setDownloading(true);
    try {
      const payload = getPayload(pdfLang);
      const blob = await downloadFeaturePdf(endpoint, payload);
      const url = createSafeObjectUrl(blob);
      if (!url) throw new Error("Could not prepare PDF download.");
      const a = document.createElement("a");
      a.href = url;
      const cleanPrefix = filenamePrefix.replace(/[^A-Za-z0-9_-]+/g, "_") || "Report";
      const cleanSubj = (subjectName || "").trim().replace(/[^A-Za-z0-9_-]+/g, "_");
      a.download = cleanSubj
        ? `DivinLink_${cleanPrefix}_${cleanSubj}_${pdfLang.toUpperCase()}.pdf`
        : `DivinLink_${cleanPrefix}_${pdfLang.toUpperCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(
        pdfLang === "bn"
          ? "বিস্তারিত PDF রিপোর্ট ডাউনলোড হয়েছে!"
          : pdfLang === "hi"
            ? "विस्तृत PDF रिपोर्ट डाउनलोड हो गई!"
            : "Detailed PDF report downloaded!",
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Could not generate PDF report.";
      toast.error(msg);
    } finally {
      setDownloading(false);
    }
  }

  const defaultLabel = {
    en: compact ? "PDF" : "Download PDF",
    bn: compact ? "PDF" : "PDF ডাউনলোড",
    hi: compact ? "PDF" : "PDF डाउनलोड",
  };
  const ui = label ?? defaultLabel;
  const activeUiLang = normLang(language);
  const buttonText = downloading
    ? activeUiLang === "bn"
      ? "তৈরি হচ্ছে..."
      : activeUiLang === "hi"
        ? "बन रही है..."
        : "Generating..."
    : ui[activeUiLang];

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <select
        aria-label="PDF language"
        value={pdfLang}
        onChange={(e) => setPdfLang(normLang(e.target.value))}
        disabled={downloading || disabled}
        className="h-9 rounded-lg border border-amber-500/40 bg-amber-950/20 px-2 text-xs font-medium text-amber-900 dark:bg-stone-900 dark:text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
      >
        <option value="en">EN</option>
        <option value="bn">বাংলা</option>
        <option value="hi">हिन्दी</option>
      </select>
      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading || disabled}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 px-3.5 text-xs sm:text-sm font-bold text-stone-950 shadow-sm transition-all hover:from-amber-600 hover:to-yellow-500 disabled:opacity-50 cursor-pointer",
        )}
      >
        {downloading ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Download className="size-3.5" />
        )}
        <span>{buttonText}</span>
      </button>
    </div>
  );
}
