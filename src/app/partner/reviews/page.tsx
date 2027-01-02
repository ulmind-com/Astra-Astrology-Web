"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { MessageSquareQuote, Star } from "lucide-react";
import * as React from "react";

import { PageTitle } from "@/components/partner/page-title";
import { Alert, Avatar, Card, CardBody, EmptyState, LoadingBlock, Select } from "@/components/ui";
import { LoadMore } from "@/components/ui/load-more";
import { reviewApi } from "@/lib/api";
import { istDate, usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import type { Review } from "@/types";

const PAGE = 50;

export default function PartnerReviewsPage() {
  const { t, language } = usePick();
  const [kind, setKind] = React.useState<Review["kind"] | "">("");
  const [stars, setStars] = React.useState(0);

  const { data, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: ["reviews", "partner"],
    queryFn: ({ pageParam }) => reviewApi.myReviews({ skip: pageParam, limit: PAGE }),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
      return last.items.length > 0 && loaded < last.total ? loaded : undefined;
    },
  });

  const kinds: Record<Review["kind"], string> = {
    chat: t("Chat", "চ্যাট", "चैट"),
    call: t("Voice call", "ভয়েস কল", "वॉइस कॉल"),
    video: t("Video call", "ভিডিও কল", "वीडियो कॉल"),
    appointment: t("Appointment", "অ্যাপয়েন্টমেন্ট", "अपॉइंटमेंट"),
  };

  const title = <PageTitle title={t("Reviews", "রিভিউ", "रिव्यू")} />;
  if (error) {
    return (
      <>
        {title}
        <Alert tone="error">
          {t("Could not load your reviews.", "আপনার রিভিউ আনা যায়নি।", "आपके रिव्यू नहीं मिल सके।")}
        </Alert>
      </>
    );
  }
  if (!data) {
    return (
      <>
        {title}
        <LoadingBlock />
      </>
    );
  }

  const { summary } = data.pages[0];
  const all = data.pages.flatMap((page) => page.items);
  const shown = all.filter((r) => (!kind || r.kind === kind) && (!stars || r.stars === stars));

  return (
    <div className="space-y-5">
      {title}
      {summary.count === 0 ? (
        <EmptyState
          icon={MessageSquareQuote}
          title={t("No reviews yet", "এখনো কোনো রিভিউ নেই", "अभी कोई रिव्यू नहीं है")}
          description={t(
            "Clients can review you after a session.",
            "সেশনের পর ক্লায়েন্টরা রিভিউ দিতে পারেন।",
            "सत्र के बाद क्लाइंट रिव्यू दे सकते हैं।",
          )}
        />
      ) : (
        <>
          <Card>
            <CardBody className="grid items-center gap-6 sm:grid-cols-[auto_1fr]">
              <div className="text-center">
                <p className="text-5xl font-bold tabular-nums">{summary.average.toFixed(1)}</p>
                <Stars count={Math.round(summary.average)} />
                <p className="mt-1 text-sm text-muted-foreground">
                  {summary.count} {t("reviews", "টি রিভিউ", "रिव्यू")}
                </p>
              </div>
              <ul className="space-y-1">
                {[5, 4, 3, 2, 1].map((n) => {
                  const count = summary.breakdown[n] ?? 0;
                  return (
                    <li key={n}>
                      <button
                        type="button"
                        aria-pressed={stars === n}
                        onClick={() => setStars(stars === n ? 0 : n)}
                        className={cn(
                          "flex min-h-8 w-full items-center gap-3 rounded-lg px-2 text-sm",
                          stars === n && "bg-brand-100",
                        )}
                      >
                        <span className="w-8 shrink-0 tabular-nums">{n} ★</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                          <span
                            className="block h-full rounded-full bg-brand-400"
                            style={{ width: `${(count / summary.count) * 100}%` }}
                          />
                        </span>
                        <span className="w-8 shrink-0 text-right tabular-nums text-muted-foreground">{count}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </CardBody>
          </Card>

          <Select
            className="sm:w-56"
            aria-label={t("Kind of session", "সেশনের ধরন", "सत्र का प्रकार")}
            value={kind}
            onChange={(e) => setKind(e.target.value as Review["kind"] | "")}
          >
            <option value="">{t("All sessions", "সব সেশন", "सभी सत्र")}</option>
            {Object.entries(kinds).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>

          {shown.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground">
              {t("No reviews match.", "এমন কোনো রিভিউ নেই।", "ऐसा कोई रिव्यू नहीं है।")}
            </p>
          ) : (
            <ul className="space-y-3">
              {shown.map((review) => {
                const name = review.author_name || t("Client", "ক্লায়েন্ট", "क्लाइंट");
                return (
                  <li key={review.id}>
                    <Card className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={name} src={review.author_avatar_url} className="size-10" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{name}</p>
                          <p className="text-sm text-muted-foreground">
                            {kinds[review.kind]} · {istDate(review.created_at, language)}
                          </p>
                        </div>
                        <Stars count={review.stars} />
                      </div>
                      {review.text && <p className="mt-3 whitespace-pre-line break-words">{review.text}</p>}
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
          <LoadMore
            hasMore={hasNextPage}
            loading={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
          />
        </>
      )}
    </div>
  );
}

function Stars({ count }: { count: number }) {
  return (
    <span role="img" aria-label={`${count} / 5`} className="inline-flex shrink-0 gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn("size-4", n <= count ? "fill-brand-400 text-brand-500" : "text-border-strong")}
        />
      ))}
    </span>
  );
}
