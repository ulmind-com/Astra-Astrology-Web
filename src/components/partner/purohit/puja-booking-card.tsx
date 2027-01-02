"use client";

/** One puja booking, with what the purohit can do about it. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Phone, Video } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { Badge, Button, Card, CardBody, ConfirmModal } from "@/components/ui";
import { purohitApi, type PujaBookingData } from "@/lib/api";
import { errorText, istDateTime, usePick } from "@/lib/pick-language";
import { gotraName, PUJA_ERRORS, pujaName, pujaReason } from "@/lib/puja-i18n";

const OPEN = ["awaiting_acceptance", "awaiting_payment", "confirmed", "in_progress"];

/** Still needs the purohit: a new request, one being paid for, or a puja that is running. */
export const isOpenPuja = (booking: PujaBookingData) => OPEN.includes(booking.status);

const TONES = {
  in_progress: "green",
  awaiting_acceptance: "gold",
  awaiting_payment: "gold",
  confirmed: "gold",
  completed: "blue",
  declined: "red",
  cancelled: "red",
  expired: "neutral",
  pending: "neutral",
} as const;

export function PujaBookingCard({ booking }: { booking: PujaBookingData }) {
  const { t, language } = usePick();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [asking, setAsking] = React.useState<"decline" | "complete" | null>(null);
  const room = `/purohit-booking/${booking.id}/room`;

  const act = useMutation({
    mutationFn: (what: "accept" | "decline" | "complete") =>
      what === "accept"
        ? purohitApi.acceptBooking(booking.id)
        : what === "decline"
          ? purohitApi.declineBooking(booking.id)
          : purohitApi.completeBooking(booking.id),
    onSuccess: (_, what) => {
      if (what === "accept") router.push(room);
      else toast.success(t("Done", "হয়ে গেছে", "हो गया"));
    },
    onError: (error) =>
      toast.error(
        errorText(
          error,
          language,
          PUJA_ERRORS,
          t("That did not work. Please try again.", "কাজটি হয়নি। আবার চেষ্টা করুন।", "यह नहीं हो सका। कृपया फिर कोशिश करें।"),
        ),
      ),
    onSettled: () => {
      setAsking(null);
      void queryClient.invalidateQueries({ queryKey: ["purohit", "me"] });
    },
  });

  const status: Record<PujaBookingData["status"], string> = {
    pending: t("Waiting", "অপেক্ষমাণ", "प्रतीक्षा में"),
    awaiting_acceptance: t("New request", "নতুন অনুরোধ", "नया अनुरोध"),
    awaiting_payment: t("Devotee is paying", "ভক্ত পেমেন্ট করছেন", "भक्त भुगतान कर रहे हैं"),
    confirmed: t("Paid, waiting for you", "পেমেন্ট হয়েছে, আপনার অপেক্ষায়", "भुगतान हुआ, आपका इंतज़ार"),
    in_progress: t("Live now", "এখন লাইভ", "अभी लाइव"),
    completed: t("Completed", "সম্পন্ন", "पूर्ण"),
    declined: t("Declined", "গ্রহণ করা হয়নি", "अस्वीकृत"),
    cancelled: t("Cancelled", "বাতিল", "रद्द"),
    expired: t("Expired", "সময় শেষ", "समय समाप्त"),
  };

  return (
    <Card>
      <CardBody className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold">{pujaName(booking.puja_name, language)}</h3>
            <p className="text-sm text-muted-foreground">
              {istDateTime(booking.created_at, language)} · #{booking.booking_number}
            </p>
          </div>
          <Badge tone={TONES[booking.status]}>{status[booking.status]}</Badge>
        </div>
        <p className="text-sm font-semibold">
          ₹{booking.amount_inr.toLocaleString("en-IN")} · {booking.puja_duration_minutes}{" "}
          {t("min", "মিনিট", "मिनट")}
        </p>

        <dl className="grid gap-x-6 gap-y-2 rounded-xl bg-surface-muted p-3.5 text-sm sm:grid-cols-2">
          <Item label={t("Sankalpa name", "সংকল্পের নাম", "संकल्प का नाम")}>{booking.sankalpa_name}</Item>
          <Item label={t("Gotra", "গোত্র", "गोत्र")}>{gotraName(booking.sankalpa_gotra, language)}</Item>
          {booking.sankalpa_nakshatra && (
            <Item label={t("Nakshatra", "নক্ষত্র", "नक्षत्र")}>{booking.sankalpa_nakshatra}</Item>
          )}
          {booking.user_phone && isOpenPuja(booking) && (
            <Item label={t("Phone", "ফোন", "फ़ोन")}>
              <a href={`tel:${booking.user_phone}`} className="inline-flex items-center gap-1.5 underline">
                <Phone className="size-3.5" />
                {booking.user_phone}
              </a>
            </Item>
          )}
          {booking.sankalpa_wish && (
            <div className="sm:col-span-2">
              <Item label={t("Prayer", "মনস্কামনা", "मनोकामना")}>{booking.sankalpa_wish}</Item>
            </div>
          )}
        </dl>

        {booking.cancel_reason && !isOpenPuja(booking) && booking.status !== "completed" && (
          <p className="text-sm text-muted-foreground">{pujaReason(booking.cancel_reason, language, "")}</p>
        )}

        <div className="flex flex-wrap gap-2">
          {(booking.status === "awaiting_acceptance" || booking.status === "confirmed") && (
            <>
              <Button className="flex-1 sm:flex-none" loading={act.isPending} onClick={() => act.mutate("accept")}>
                <Video className="size-4" />
                {t("Accept", "গ্রহণ করুন", "स्वीकार करें")}
              </Button>
              <Button variant="secondary" disabled={act.isPending} onClick={() => setAsking("decline")}>
                {t("Decline", "প্রত্যাখ্যান", "अस्वीकार")}
              </Button>
            </>
          )}
          {(booking.status === "awaiting_payment" || booking.status === "in_progress") && (
            <Button className="flex-1 sm:flex-none" onClick={() => router.push(room)}>
              <Video className="size-4" />
              {t("Open the puja room", "পূজার রুমে যান", "पूजा कक्ष में जाएं")}
            </Button>
          )}
          {booking.status === "in_progress" && (
            <Button variant="secondary" disabled={act.isPending} onClick={() => setAsking("complete")}>
              <CheckCircle2 className="size-4" />
              {t("Puja complete", "পূজা সম্পন্ন", "पूजा पूर्ण")}
            </Button>
          )}
        </div>
      </CardBody>

      <ConfirmModal
        open={asking !== null}
        onClose={() => setAsking(null)}
        loading={act.isPending}
        onConfirm={() => asking && act.mutate(asking)}
        title={
          asking === "complete"
            ? t("Is the puja complete?", "পূজা কি সম্পন্ন হয়েছে?", "क्या पूजा पूरी हो गई?")
            : t("Decline this puja?", "এই পূজা প্রত্যাখ্যান করবেন?", "यह पूजा अस्वीकार करें?")
        }
        description={
          asking === "complete"
            ? t(
                "The live room closes for both of you.",
                "দুজনের জন্যই লাইভ রুম বন্ধ হয়ে যাবে।",
                "दोनों के लिए लाइव कक्ष बंद हो जाएगा।",
              )
            : t(
                "If the devotee has paid, the full amount is returned.",
                "ভক্ত পেমেন্ট করে থাকলে পুরো টাকা ফেরত যাবে।",
                "भक्त ने भुगतान किया है तो पूरी राशि वापस जाएगी।",
              )
        }
        tone={asking === "complete" ? "primary" : "danger"}
        confirmLabel={
          asking === "complete"
            ? t("Yes, complete", "হ্যাঁ, সম্পন্ন", "हाँ, पूर्ण")
            : t("Decline", "প্রত্যাখ্যান", "अस्वीकार")
        }
      />
    </Card>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words font-medium">{children}</dd>
    </div>
  );
}
