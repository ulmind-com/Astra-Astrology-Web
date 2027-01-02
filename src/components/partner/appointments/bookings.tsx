"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarCheck } from "lucide-react";
import * as React from "react";

import { BookingCard } from "@/components/partner/appointments/booking-card";
import { isUpcoming, istDay, SCHEDULE_KEY, usePartnerError } from "@/components/partner/appointments/shared";
import { Alert, EmptyState, Skeleton } from "@/components/ui";
import { LoadMore } from "@/components/ui/load-more";
import { appointmentApi } from "@/lib/api";
import { usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import type { Appointment } from "@/types";

type Filter = "upcoming" | "today" | "past" | "all";

export function Bookings() {
  const { t } = usePick();
  const showError = usePartnerError();
  const [filter, setFilter] = React.useState<Filter>("upcoming");
  const [now, setNow] = React.useState(() => Date.now());
  const [older, setOlder] = React.useState<Appointment[]>([]);
  /** Undefined until an older page was asked for; null once there are no more. */
  const [olderCursor, setOlderCursor] = React.useState<string | null | undefined>();
  const [loadingOlder, setLoadingOlder] = React.useState(false);

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const { data: first, error } = useQuery({
    queryKey: SCHEDULE_KEY,
    queryFn: () => appointmentApi.schedulePage(false),
    refetchInterval: 15_000,
  });

  const items = React.useMemo(() => {
    const fresh = first?.items ?? [];
    const seen = new Set(fresh.map((a) => a.id));
    return [...fresh, ...older.filter((a) => !seen.has(a.id))];
  }, [first, older]);

  const nextCursor = olderCursor === undefined ? (first?.nextCursor ?? null) : olderCursor;

  async function loadOlder() {
    if (!nextCursor) return;
    setLoadingOlder(true);
    try {
      const page = await appointmentApi.schedulePage(false, nextCursor);
      setOlder((current) => [...current, ...page.items]);
      setOlderCursor(page.hasMore ? page.nextCursor : null);
    } catch (caught) {
      showError(caught);
    } finally {
      setLoadingOlder(false);
    }
  }

  const today = istDay(new Date(now));
  const soonestFirst = (a: Appointment, b: Appointment) => a.starts_at.localeCompare(b.starts_at);
  const newestFirst = (a: Appointment, b: Appointment) => b.starts_at.localeCompare(a.starts_at);
  const lists: Record<Filter, Appointment[]> = {
    upcoming: items.filter((a) => isUpcoming(a, now)).sort(soonestFirst),
    today: items.filter((a) => istDay(a.starts_at) === today).sort(soonestFirst),
    past: items.filter((a) => !isUpcoming(a, now)).sort(newestFirst),
    all: [...items].sort(newestFirst),
  };
  const filters: { id: Filter; label: string }[] = [
    { id: "upcoming", label: t("Upcoming", "আসন্ন", "आने वाली") },
    { id: "today", label: t("Today", "আজ", "आज") },
    { id: "past", label: t("Past", "আগের", "पिछली") },
    { id: "all", label: t("All", "সব", "सभी") },
  ];
  const shown = lists[filter];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("Bookings", "বুকিং", "बुकिंग")}>
        {filters.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={cn(
              "min-h-10 rounded-full border px-4 text-sm font-medium",
              filter === id
                ? "border-ink-900 bg-ink-900 text-white"
                : "border-border bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
            {first && id !== "all" && ` (${lists[id].length})`}
          </button>
        ))}
      </div>

      {error && !first ? (
        <Alert tone="error">
          {t("Could not load your bookings.", "আপনার বুকিং আনা যায়নি।", "आपकी बुकिंग नहीं मिल सकीं।")}
        </Alert>
      ) : !first ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      ) : shown.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={t("No bookings here", "এখানে কোনো বুকিং নেই", "यहां कोई बुकिंग नहीं है")}
          description={t(
            "Open some hours so clients can book you.",
            "কিছু সময় খুলে রাখুন, তাহলে ক্লায়েন্টরা বুক করতে পারবেন।",
            "कुछ समय खोलें ताकि क्लाइंट बुक कर सकें।",
          )}
        />
      ) : (
        shown.map((a) => <BookingCard key={a.id} appointment={a} now={now} />)
      )}

      {filter !== "upcoming" && (
        <LoadMore
          hasMore={Boolean(nextCursor)}
          loading={loadingOlder}
          onLoadMore={() => void loadOlder()}
        />
      )}
    </div>
  );
}
