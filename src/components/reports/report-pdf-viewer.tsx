"use client";

import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  ScrollText,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import * as React from "react";

import { REPORT_COPY, type ReportLang } from "@/components/reports/report-copy";
import { createSafeObjectUrl } from "@/lib/utils";

type PdfJsDoc = {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfJsPage>;
  destroy: () => Promise<void> | void;
};

type PdfJsPage = {
  getViewport: (opts: { scale: number }) => { width: number; height: number };
  render: (opts: {
    canvasContext: CanvasRenderingContext2D;
    viewport: { width: number; height: number };
    transform?: number[];
  }) => { promise: Promise<void>; cancel: () => void };
};

interface ReportPdfViewerProps {
  pdfBytes: Uint8Array;
  filename: string;
  lang: ReportLang;
  title?: string;
}

function PdfPageCanvas({
  doc,
  pageNumber,
  targetWidth,
  eager,
  onVisible,
}: {
  doc: PdfJsDoc;
  pageNumber: number;
  targetWidth: number;
  eager: boolean;
  onVisible?: (page: number) => void;
}) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [inView, setInView] = React.useState(eager);
  const [rendered, setRendered] = React.useState(false);
  const [aspectRatio, setAspectRatio] = React.useState(841.89 / 595.27);

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el || eager) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (entry.intersectionRatio >= 0.35 && onVisible) {
              onVisible(pageNumber);
            }
          } else {
            // Unload canvases far outside viewport to keep mobile RAM low on 100-page PDFs
            const rect = entry.boundingClientRect;
            if (Math.abs(rect.top) > window.innerHeight * 5) {
              setInView(false);
              setRendered(false);
            }
          }
        }
      },
      { rootMargin: "700px 0px", threshold: [0, 0.35] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [eager, onVisible, pageNumber]);

  const shouldRender = eager || inView;

  React.useEffect(() => {
    if (!shouldRender || targetWidth <= 0) return;
    let cancelled = false;
    let activeTask: { promise: Promise<void>; cancel: () => void } | null = null;

    async function draw() {
      try {
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;
        const baseVp = page.getViewport({ scale: 1 });
        setAspectRatio(baseVp.height / Math.max(1, baseVp.width));

        const cssWidth = Math.max(240, targetWidth);
        const cssScale = cssWidth / Math.max(1, baseVp.width);
        const dpr = Math.min(window.devicePixelRatio || 1, 2.2);
        const viewport = page.getViewport({ scale: cssScale });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        const ctx = canvas.getContext("2d", { alpha: false });
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        activeTask = page.render({
          canvasContext: ctx,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
        });
        await activeTask.promise;
        if (!cancelled) setRendered(true);
      } catch (err: unknown) {
        const name = err && typeof err === "object" && "name" in err ? String((err as { name: string }).name) : "";
        if (name !== "RenderingCancelledException" && !cancelled) {
          // Non-fatal render glitch for a page; keep placeholder safe
        }
      }
    }

    void draw();
    return () => {
      cancelled = true;
      try {
        activeTask?.cancel();
      } catch {
        // ignore cancel error
      }
    };
  }, [doc, pageNumber, targetWidth, shouldRender]);

  const estHeight = Math.round(Math.max(240, targetWidth) * aspectRatio);

  return (
    <div
      ref={wrapRef}
      data-pdf-page={pageNumber}
      className="relative mx-auto overflow-hidden rounded-lg border border-amber-900/15 bg-[#FCF6E7] shadow-[0_12px_32px_-12px_rgba(78,18,18,0.28)]"
      style={{
        width: `${Math.max(240, targetWidth)}px`,
        minHeight: `${estHeight}px`,
      }}
    >
      {!rendered && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-[#6E1515]/70">
          <Loader2 className="size-5 animate-spin text-[#8B5A00]" />
          <span className="font-semibold">Page {pageNumber}</span>
        </div>
      )}
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}

export function ReportPdfViewer({ pdfBytes, filename, lang, title }: ReportPdfViewerProps) {
  const ui = REPORT_COPY[lang];
  const containerRef = React.useRef<HTMLDivElement>(null);
  const scrollWrapRef = React.useRef<HTMLDivElement>(null);

  const [doc, setDoc] = React.useState<PdfJsDoc | null>(null);
  const [numPages, setNumPages] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const [mode, setMode] = React.useState<"scroll" | "single">("scroll");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageInput, setPageInput] = React.useState("1");
  const [zoom, setZoom] = React.useState(1);
  const [fullscreen, setFullscreen] = React.useState(false);
  const [containerWidth, setContainerWidth] = React.useState(760);

  // Measure available reader width dynamically
  React.useEffect(() => {
    const el = scrollWrapRef.current;
    if (!el) return;
    const measure = () => {
      const inner = Math.max(260, el.clientWidth - (fullscreen ? 40 : 28));
      setContainerWidth(Math.min(inner, fullscreen ? 920 : 800));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fullscreen]);

  // Load pdfjs-dist purely in browser & parse PDF bytes
  React.useEffect(() => {
    let cancelled = false;
    let loadedDoc: PdfJsDoc | null = null;

    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        // Pass a fresh copy because pdf.js transfers the underlying buffer to its worker
        const task = pdfjs.getDocument({ data: pdfBytes.slice() });
        const pdfDoc = (await task.promise) as unknown as PdfJsDoc;
        if (cancelled) {
          void pdfDoc.destroy();
          return;
        }
        loadedDoc = pdfDoc;
        setDoc(pdfDoc);
        setNumPages(pdfDoc.numPages);
        setCurrentPage(1);
        setPageInput("1");
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : ui.loadFailed);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
      if (loadedDoc) {
        void loadedDoc.destroy();
      }
    };
  }, [pdfBytes, ui.loadFailed]);

  const goToPage = React.useCallback(
    (target: number) => {
      if (numPages <= 0) return;
      const clamped = Math.max(1, Math.min(numPages, target));
      setCurrentPage(clamped);
      setPageInput(String(clamped));
      if (mode === "scroll" && scrollWrapRef.current) {
        const pageEl = scrollWrapRef.current.querySelector<HTMLElement>(`[data-pdf-page="${clamped}"]`);
        if (pageEl) {
          pageEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    },
    [mode, numPages],
  );

  // Keyboard shortcuts for single page & Escape fullscreen
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && fullscreen) {
        setFullscreen(false);
      } else if (mode === "single" && e.key === "ArrowRight") {
        goToPage(currentPage + 1);
      } else if (mode === "single" && e.key === "ArrowLeft") {
        goToPage(currentPage - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentPage, fullscreen, goToPage, mode]);

  const handleDirectDownload = () => {
    const copyBytes = new Uint8Array(pdfBytes.byteLength);
    copyBytes.set(pdfBytes);
    const blob = new Blob([copyBytes.buffer], { type: "application/pdf" });
    const url = createSafeObjectUrl(blob);
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const handleVisibleChange = React.useCallback((pg: number) => {
    setCurrentPage((prev) => {
      if (prev === pg) return prev;
      setPageInput(String(pg));
      return pg;
    });
  }, []);

  const targetWidth = Math.round(containerWidth * zoom);

  return (
    <div
      ref={containerRef}
      className={
        fullscreen
          ? "fixed inset-0 z-50 flex flex-col bg-[#2A1510]/95 backdrop-blur-sm"
          : "overflow-hidden rounded-2xl border border-[#C4963B]/60 bg-[#FAF4E6] shadow-md"
      }
    >
      {/* Royal Maroon-Gold Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C4963B]/50 bg-[#6E1515] px-3 py-2.5 text-white sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="hidden truncate text-xs font-bold text-[#FBF2DC] md:inline max-w-[200px]">
            {title || filename}
          </span>
          {/* Quick Jump Cover / Index */}
          {numPages >= 2 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => goToPage(1)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  currentPage === 1 ? "bg-[#F39419] text-white" : "bg-white/10 text-[#FBF2DC] hover:bg-white/20"
                }`}
              >
                {ui.pdfCoverBtn}
              </button>
              <button
                type="button"
                onClick={() => goToPage(2)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  currentPage === 2 ? "bg-[#F39419] text-white" : "bg-white/10 text-[#FBF2DC] hover:bg-white/20"
                }`}
              >
                {ui.pdfTocBtn}
              </button>
            </div>
          )}
        </div>

        {/* Center Page Navigation */}
        {numPages > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => goToPage(currentPage - 1)}
              className="cursor-pointer rounded-full bg-white/10 p-1.5 hover:bg-white/20 disabled:opacity-35"
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" />
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = parseInt(pageInput, 10);
                if (!Number.isNaN(parsed)) goToPage(parsed);
              }}
              className="flex items-center gap-1 text-xs font-semibold text-[#FBF2DC]"
            >
              <input
                type="number"
                min={1}
                max={numPages}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={() => {
                  const parsed = parseInt(pageInput, 10);
                  if (!Number.isNaN(parsed)) goToPage(parsed);
                  else setPageInput(String(currentPage));
                }}
                aria-label="Page number"
                className="w-11 rounded bg-white/15 px-1.5 py-0.5 text-center text-xs font-bold text-white outline-hidden focus:ring-1 focus:ring-[#F39419]"
              />
              <span>/ {numPages}</span>
            </form>
            <button
              type="button"
              disabled={currentPage >= numPages}
              onClick={() => goToPage(currentPage + 1)}
              className="cursor-pointer rounded-full bg-white/10 p-1.5 hover:bg-white/20 disabled:opacity-35"
              aria-label="Next page"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        )}

        {/* Right Controls: Mode, Zoom, Fullscreen, Direct Download */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center rounded-full bg-black/25 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setMode("scroll")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition ${
                mode === "scroll" ? "bg-[#F39419] text-white" : "text-[#FBF2DC]/80 hover:text-white"
              }`}
            >
              <ScrollText className="size-3" />
              <span className="hidden sm:inline">{ui.pdfScrollMode}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("single")}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 transition ${
                mode === "single" ? "bg-[#F39419] text-white" : "text-[#FBF2DC]/80 hover:text-white"
              }`}
            >
              <BookOpen className="size-3" />
              <span className="hidden sm:inline">{ui.pdfSingleMode}</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-1 rounded-full bg-white/10 px-1.5 py-0.5">
            <button
              type="button"
              disabled={zoom <= 0.7}
              onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
              className="cursor-pointer p-1 hover:text-[#F39419] disabled:opacity-35"
              aria-label="Zoom out"
            >
              <ZoomOut className="size-3.5" />
            </button>
            <span className="min-w-[36px] text-center text-[11px] font-bold">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              disabled={zoom >= 1.75}
              onClick={() => setZoom((z) => Math.min(1.75, +(z + 0.15).toFixed(2)))}
              className="cursor-pointer p-1 hover:text-[#F39419] disabled:opacity-35"
              aria-label="Zoom in"
            >
              <ZoomIn className="size-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            title={fullscreen ? ui.pdfExitFullscreen : ui.pdfFullscreen}
            aria-label={fullscreen ? ui.pdfExitFullscreen : ui.pdfFullscreen}
            className="cursor-pointer rounded-full bg-white/10 p-1.5 hover:bg-white/20"
          >
            {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>

          <button
            type="button"
            onClick={handleDirectDownload}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F39419] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:opacity-95"
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">{ui.download}</span>
          </button>
        </div>
      </div>

      {/* PDF Canvas Viewport */}
      <div
        ref={scrollWrapRef}
        className={`overflow-auto px-3 py-5 sm:px-5 ${
          fullscreen ? "flex-1" : "max-h-[82vh] bg-[#efe5d2]"
        }`}
      >
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm font-semibold text-[#6E1515]">
            <Loader2 className="size-8 animate-spin text-[#8B5A00]" />
            <span>{ui.pdfLoading}</span>
          </div>
        ) : loadError || !doc ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-center text-sm text-[#6E1515]">
            <p>{loadError || ui.loadFailed}</p>
            <button
              type="button"
              onClick={handleDirectDownload}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F39419] px-5 py-2 text-xs font-bold text-white"
            >
              <RefreshCw className="size-3.5" />
              {ui.download}
            </button>
          </div>
        ) : mode === "single" ? (
          <div className="flex flex-col items-center gap-4">
            <PdfPageCanvas
              key={`single-${currentPage}-${targetWidth}`}
              doc={doc}
              pageNumber={currentPage}
              targetWidth={targetWidth}
              eager
            />
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => goToPage(currentPage - 1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C4963B] bg-white px-4 py-1.5 text-xs font-bold text-[#6E1515] hover:bg-[#FBF2DC] disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
                Prev
              </button>
              <span className="text-xs font-bold text-[#4E1212]">{ui.pdfPageOf(currentPage, numPages)}</span>
              <button
                type="button"
                disabled={currentPage >= numPages}
                onClick={() => goToPage(currentPage + 1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C4963B] bg-white px-4 py-1.5 text-xs font-bold text-[#6E1515] hover:bg-[#FBF2DC] disabled:opacity-40"
              >
                Next
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5">
            {Array.from({ length: numPages }, (_, i) => i + 1).map((pg) => (
              <PdfPageCanvas
                key={`scroll-${pg}`}
                doc={doc}
                pageNumber={pg}
                targetWidth={targetWidth}
                eager={pg <= 2}
                onVisible={handleVisibleChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
