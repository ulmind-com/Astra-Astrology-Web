"use client";

import { ChevronLeft, ChevronRight, Eye, X } from "lucide-react";
import * as React from "react";

/**
 * Thumbnail strip of real sample PDF pages with an accessible modal viewer
 * so buyers can inspect the layout and charts before purchasing.
 */
export function ReportSampleGallery({
  pages,
  title,
  hint,
}: {
  pages: string[];
  title: string;
  hint: string;
}) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      else if (e.key === "ArrowLeft") setActiveIndex((i) => (i === null ? null : (i - 1 + pages.length) % pages.length));
      else if (e.key === "ArrowRight") setActiveIndex((i) => (i === null ? null : (i + 1) % pages.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, pages.length]);

  if (!pages.length) return null;

  return (
    <div className="rounded-2xl border border-amber-200/80 bg-white p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold text-amber-950">{title}</h2>
        <span className="text-[11px] text-stone-500">{hint}</span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {pages.map((src, idx) => (
          <button
            key={src}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative shrink-0 cursor-pointer overflow-hidden rounded-xl border border-amber-200 bg-stone-50 shadow-xs transition hover:border-amber-500"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Sample page ${idx + 1}`} loading="lazy" className="h-60 w-auto object-cover" />
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-amber-950/75 py-1.5 text-[11px] font-bold text-amber-100 opacity-90 transition group-hover:bg-amber-950/90">
              <Eye className="size-3.5" />
              Page {idx + 1} / {pages.length}
            </span>
          </button>
        ))}
      </div>

      {activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setActiveIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-3xl flex-col items-center gap-3 rounded-2xl bg-stone-900 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between text-xs font-semibold text-amber-200">
              <span>
                {title} · {activeIndex + 1} / {pages.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="cursor-pointer rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
                aria-label="Close preview"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="relative flex w-full flex-1 items-center justify-center overflow-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pages[activeIndex]}
                alt={`Sample page ${activeIndex + 1}`}
                className="max-h-[78vh] w-auto rounded-lg bg-white shadow-lg"
              />
            </div>
            {pages.length > 1 && (
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex - 1 + pages.length) % pages.length)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-white hover:bg-white/20"
                >
                  <ChevronLeft className="size-4" /> Prev
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % pages.length)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-white hover:bg-white/20"
                >
                  Next <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
