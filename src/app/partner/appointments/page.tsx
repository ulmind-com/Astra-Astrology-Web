"use client";

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";

import { Bookings } from "@/components/partner/appointments/bookings";
import { PageTitle } from "@/components/partner/page-title";
import { LoadingBlock } from "@/components/ui";
import { usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";

const loading = () => <LoadingBlock />;
const PriceCard = dynamic(
  () => import("@/components/partner/appointments/price-card").then((m) => m.PriceCard),
  { loading },
);
const OpenHours = dynamic(
  () => import("@/components/partner/appointments/open-hours").then((m) => m.OpenHours),
  { loading },
);
const BrahmaPauseControlCard = dynamic(
  () =>
    import("@/components/appointments/BrahmaPauseControlCard").then((m) => m.BrahmaPauseControlCard),
  { loading },
);
const AuspiciousDaySurgeCard = dynamic(
  () =>
    import("@/components/appointments/AuspiciousDaySurgeCard").then((m) => m.AuspiciousDaySurgeCard),
  { loading },
);
const GoogleCalendarIntegrationCard = dynamic(
  () =>
    import("@/components/appointments/GoogleCalendarIntegrationCard").then(
      (m) => m.GoogleCalendarIntegrationCard,
    ),
  { loading },
);
const PrivateLinksManager = dynamic(
  () => import("@/components/appointments/PrivateLinksManager").then((m) => m.PrivateLinksManager),
  { loading },
);
const BlockedSeekersCard = dynamic(
  () => import("@/components/appointments/BlockedSeekersCard").then((m) => m.BlockedSeekersCard),
  { loading },
);

const TABS = ["bookings", "hours", "fees", "links", "blocked"] as const;
type Tab = (typeof TABS)[number];

export default function PartnerAppointmentsPage() {
  return (
    <React.Suspense fallback={<LoadingBlock />}>
      <Appointments />
    </React.Suspense>
  );
}

function Appointments() {
  const { t } = usePick();
  const router = useRouter();
  const params = useSearchParams();

  const asked = params.get("tab");
  // Google sends the astrologer back here with an answer the calendar card has to read.
  const fromGoogle = params.has("code") || params.has("error");
  const tab: Tab = fromGoogle ? "hours" : (TABS.find((id) => id === asked) ?? "bookings");

  const labels: Record<Tab, string> = {
    bookings: t("Bookings", "বুকিং", "बुकिंग"),
    hours: t("Open hours", "খোলা সময়", "खुला समय"),
    fees: t("Fees", "ফি", "फ़ीस"),
    links: t("Private links", "প্রাইভেট লিংক", "निजी लिंक"),
    blocked: t("Blocked", "ব্লক করা", "ब्लॉक"),
  };

  return (
    <>
      <PageTitle
        title={t("Appointments", "অ্যাপয়েন্টমেন্ট", "अपॉइंटमेंट")}
        text={t(
          "Your bookings, open hours and fees.",
          "আপনার বুকিং, খোলা সময় ও ফি।",
          "आपकी बुकिंग, खुला समय और फ़ीस।",
        )}
      />
      <div role="tablist" className="scrollbar-none mb-5 flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => router.replace(`/partner/appointments?tab=${id}`, { scroll: false })}
            className={cn(
              "min-h-11 shrink-0 border-b-2 px-3.5 text-sm font-semibold",
              tab === id
                ? "border-brand-500 text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {labels[id]}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={labels[tab]} className="space-y-5">
        {tab === "bookings" && <Bookings />}
        {tab === "hours" && (
          <>
            <OpenHours />
            <BrahmaPauseControlCard />
            <GoogleCalendarIntegrationCard />
          </>
        )}
        {tab === "fees" && (
          <>
            <PriceCard />
            <AuspiciousDaySurgeCard />
          </>
        )}
        {tab === "links" && <PrivateLinksManager />}
        {tab === "blocked" && <BlockedSeekersCard />}
      </div>
    </>
  );
}
