"use client";

/** Tells an astrologer, once per booking, that an appointment starts in five minutes. */

import { useQuery } from "@tanstack/react-query";
import * as React from "react";
import { toast } from "sonner";

import { useAlertOn } from "@/hooks/use-sound";
import { appointmentApi } from "@/lib/api";
import { usePick } from "@/lib/pick-language";

const WARN_MINUTES = 5;
const TICK_MS = 20_000;

export function AppointmentReminder() {
  const { t } = usePick();
  const { data: bookings } = useQuery({
    queryKey: ["appointments", "schedule", "upcoming"],
    queryFn: () => appointmentApi.schedule(true),
    refetchInterval: 60_000,
    refetchIntervalInBackground: true,
  });

  const [dueId, setDueId] = React.useState<string | null>(null);
  const announced = React.useRef<Set<string>>(new Set());

  React.useEffect(() => {
    const check = () => {
      const now = Date.now();
      const soon = (bookings ?? []).find((booking) => {
        const away = (new Date(booking.starts_at).getTime() - now) / 60_000;
        return (
          booking.status === "booked" &&
          away > 0 &&
          away <= WARN_MINUTES &&
          !announced.current.has(booking.id)
        );
      });
      if (!soon) return;
      announced.current.add(soon.id);
      setDueId(soon.id);

      const minutes = Math.max(1, Math.round((new Date(soon.starts_at).getTime() - now) / 60_000));
      toast.info(
        t(
          `Appointment in ${minutes} min`,
          `${minutes} মিনিট পরে অ্যাপয়েন্টমেন্ট`,
          `${minutes} मिनट में अपॉइंटमेंट`,
        ),
        {
          description: `${soon.peer?.name ?? t("Client", "ক্লায়েন্ট", "क्लाइंट")} · ${soon.minutes} ${t("min", "মিনিট", "मिनट")}`,
          duration: 15_000,
        },
      );
    };
    check();
    const timer = window.setInterval(check, TICK_MS);
    return () => window.clearInterval(timer);
  }, [bookings, t]);

  useAlertOn("notify", dueId);
  return null;
}
