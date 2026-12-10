"use client";

import { Button } from "./button";
import { useLanguage } from "@/providers/language-provider";

/** "Show more" under a list that loads one page at a time. Renders nothing at the end. */
export function LoadMore({
  hasMore,
  loading,
  onLoadMore,
  className,
}: {
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
  className?: string;
}) {
  const { language } = useLanguage();
  if (!hasMore) return null;
  const label = language === "bn" ? "আরও দেখুন" : language === "hi" ? "और देखें" : "Show more";
  return (
    <div className={className ?? "flex justify-center pt-3"}>
      <Button variant="secondary" size="sm" onClick={onLoadMore} loading={loading}>
        {label}
      </Button>
    </div>
  );
}
