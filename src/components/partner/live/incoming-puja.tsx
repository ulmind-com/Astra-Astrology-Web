"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Flame, Hourglass } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { LiveCard } from "@/components/partner/live/live-card";
import { Button } from "@/components/ui";
import { useLoopingSound } from "@/hooks/use-sound";
import { purohitApi } from "@/lib/api";
import { errorText, usePick } from "@/lib/pick-language";
import { gotraName, PUJA_ERRORS, pujaName } from "@/lib/puja-i18n";
import { useRealtime } from "@/providers/realtime-provider";

export const PUROHIT_ACTIVE_KEY = ["purohit", "me", "active"] as const;

/** Whole seconds until a deadline, ticking; null when there is none. */
function useSecondsLeft(deadline: string | null | undefined): number | null {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    if (!deadline) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [deadline]);
  const end = deadline ? Date.parse(deadline) : Number.NaN;
  return Number.isNaN(end) ? null : Math.max(0, Math.floor((end - now) / 1000));
}

/** Puja requests waiting for this purohit, and devotees who are paying right now. */
export function IncomingPuja() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { onPujaEvent } = useRealtime();
  const { t, language } = usePick();

  const { data: booking } = useQuery({
    queryKey: PUROHIT_ACTIVE_KEY,
    queryFn: purohitApi.getActivePurohitBooking,
    refetchInterval: 8_000,
    refetchIntervalInBackground: true,
  });

  const refresh = React.useCallback(
    () => void queryClient.invalidateQueries({ queryKey: ["purohit", "me"] }),
    [queryClient],
  );
  React.useEffect(() => onPujaEvent(refresh), [onPujaEvent, refresh]);

  const ringing = booking?.status === "awaiting_acceptance" || booking?.status === "confirmed";
  const paying = booking?.status === "awaiting_payment";
  useLoopingSound("ring", ringing);

  const left = useSecondsLeft(
    booking?.status === "awaiting_acceptance"
      ? booking.accept_expires_at
      : paying
        ? booking.payment_expires_at
        : null,
  );

  const failed = (error: unknown) => {
    refresh();
    toast.error(
      errorText(
        error,
        language,
        PUJA_ERRORS,
        t(
          "That did not work. Please try again.",
          "কাজটি হয়নি। আবার চেষ্টা করুন।",
          "यह नहीं हो सका। कृपया फिर कोशिश करें।",
        ),
      ),
    );
  };

  const accept = useMutation({
    mutationFn: (id: string) => purohitApi.acceptBooking(id),
    onSuccess: (accepted) => {
      refresh();
      router.push(`/purohit-booking/${accepted.id}/room`);
    },
    onError: failed,
  });
  const decline = useMutation({
    mutationFn: (id: string) => purohitApi.declineBooking(id),
    onSuccess: refresh,
    onError: failed,
  });

  if (!booking) return null;
  const room = `/purohit-booking/${booking.id}/room`;
  const seconds = left === null ? null : t(`${left}s`, `${left} সে.`, `${left} से.`);

  if (paying && pathname !== room) {
    return (
      <div className="fixed inset-x-4 bottom-20 z-[70] rounded-2xl border border-border bg-surface p-4 shadow-2xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-80">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Hourglass className="size-4 text-brand-700" />
          {t("The devotee is paying", "ভক্ত পেমেন্ট করছেন", "भक्त भुगतान कर रहे हैं")}
          <span className="ml-auto tabular-nums">{seconds}</span>
        </p>
        <p className="mt-1 truncate text-sm text-muted-foreground">
          {pujaName(booking.puja_name, language)} · {booking.sankalpa_name}
        </p>
        <Button size="sm" className="mt-3 w-full" onClick={() => router.push(room)}>
          {t("Open the puja room", "পূজার রুমে যান", "पूजा कक्ष में जाएं")}
        </Button>
      </div>
    );
  }

  if (!ringing) return null;

  const paid = booking.status === "confirmed";
  return (
    <LiveCard
      icon={Flame}
      kind={`${t("Live puja request", "লাইভ পূজার অনুরোধ", "लाइव पूजा का अनुरोध")}${seconds ? ` · ${seconds}` : ""}`}
      name={pujaName(booking.puja_name, language)}
      detail={`${booking.puja_duration_minutes} ${t("min", "মিনিট", "मिनट")} · ₹${booking.amount_inr}`}
      declineLabel={t("Decline", "প্রত্যাখ্যান", "अस्वीकार")}
      acceptLabel={t("Accept", "গ্রহণ করুন", "स्वीकार करें")}
      declining={decline.isPending}
      accepting={accept.isPending}
      onDecline={() => decline.mutate(booking.id)}
      onAccept={() => accept.mutate(booking.id)}
    >
      <p>
        <b>{booking.sankalpa_name}</b> · {t("Gotra", "গোত্র", "गोत्र")}:{" "}
        {gotraName(booking.sankalpa_gotra, language)}
      </p>
      {booking.sankalpa_wish && (
        <p className="rounded-xl bg-surface-muted p-3">{booking.sankalpa_wish}</p>
      )}
      <p className="text-muted-foreground">
        {paid
          ? t(
              "The devotee has paid. The live room opens when you accept.",
              "ভক্ত পেমেন্ট করেছেন। গ্রহণ করলেই লাইভ রুম খুলবে।",
              "भक्त ने भुगतान कर दिया है। स्वीकार करते ही लाइव कक्ष खुलेगा।",
            )
          : t(
              "After you accept, the devotee has a short time to pay and join the room.",
              "গ্রহণ করার পর ভক্ত অল্প সময়ের মধ্যে পেমেন্ট করে রুমে আসবেন।",
              "स्वीकार करने के बाद भक्त थोड़े समय में भुगतान करके कक्ष में आएंगे।",
            )}
      </p>
    </LiveCard>
  );
}
