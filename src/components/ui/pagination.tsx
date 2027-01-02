"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "./button";
import { usePick } from "@/lib/pick-language";
import type { PageMeta } from "@/types";

export function Pagination({
  meta,
  onPage,
}: {
  meta: PageMeta;
  onPage: (page: number) => void;
}) {
  const { t } = usePick();
  if (meta.total_pages <= 1) return null;

  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <p className="text-sm text-muted-foreground">
        <span className="font-medium tabular-nums text-foreground">
          {from}–{to}
        </span>{" "}
        {t("of", "/ মোট", "/ कुल")}{" "}
        <span className="font-medium tabular-nums text-foreground">{meta.total}</span>
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={!meta.has_prev}
          onClick={() => onPage(meta.page - 1)}
        >
          <ChevronLeft className="size-4" />
          {t("Previous", "আগের", "पिछला")}
        </Button>
        <span className="px-1 text-sm text-muted-foreground">
          {meta.page} / {meta.total_pages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={!meta.has_next}
          onClick={() => onPage(meta.page + 1)}
        >
          {t("Next", "পরের", "अगला")}
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
