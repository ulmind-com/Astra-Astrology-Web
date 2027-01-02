"use client";

import { Flame } from "lucide-react";
import * as React from "react";

import { Choice } from "@/components/partner/appointments/choice";
import { PageTitle } from "@/components/partner/page-title";
import { isOpenPuja, PujaBookingCard } from "@/components/partner/purohit/puja-booking-card";
import { usePujaBookings } from "@/components/partner/purohit/use-puja-bookings";
import { Alert, EmptyState, LoadingBlock } from "@/components/ui";
import { LoadMore } from "@/components/ui/load-more";
import { usePick } from "@/lib/pick-language";

type Filter = "all" | "open" | "completed";

export default function PurohitBookingsPage() {
  const { t } = usePick();
  const [filter, setFilter] = React.useState<Filter>("all");
  const { items, isLoading, error, hasMore, isLoadingMore, loadMore } = usePujaBookings();
  const shown = items.filter((booking) =>
    filter === "open" ? isOpenPuja(booking) : filter === "completed" ? booking.status === "completed" : true,
  );

  return (
    <>
      <PageTitle title={t("Puja bookings", "পূজার বুকিং", "पूजा बुकिंग")} />
      <div className="space-y-4">
        <Choice
          label={t("Show", "দেখান", "दिखाएं")}
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: t("All", "সব", "सभी") },
            { value: "open", label: t("Active", "চলতি", "चालू") },
            { value: "completed", label: t("Completed", "সম্পন্ন", "पूर्ण") },
          ]}
        />
        {isLoading ? (
          <LoadingBlock />
        ) : error && items.length === 0 ? (
          <Alert tone="error">
            {t("Could not load your bookings.", "আপনার বুকিং আনা যায়নি।", "आपकी बुकिंग नहीं मिल सकीं।")}
          </Alert>
        ) : shown.length === 0 ? (
          <EmptyState
            icon={Flame}
            title={t("No bookings here", "এখানে কোনো বুকিং নেই", "यहां कोई बुकिंग नहीं है")}
            description={
              filter === "all"
                ? t(
                    "Stay online so devotees can ask for a puja.",
                    "অনলাইন থাকুন, তাহলে ভক্তরা পূজার অনুরোধ পাঠাতে পারবেন।",
                    "ऑनलाइन रहें ताकि भक्त पूजा का अनुरोध भेज सकें।",
                  )
                : undefined
            }
          />
        ) : (
          shown.map((booking) => <PujaBookingCard key={booking.id} booking={booking} />)
        )}
        <LoadMore hasMore={hasMore} loading={isLoadingMore} onLoadMore={loadMore} />
      </div>
    </>
  );
}
