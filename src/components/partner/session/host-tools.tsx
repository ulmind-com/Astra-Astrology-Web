"use client";

/** What an astrologer can do inside an appointment's call: more time, and the client's chart. */

import { useMutation, useQuery } from "@tanstack/react-query";
import { BookOpenText, TimerReset } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { PrivateNotes } from "@/components/partner/appointments/booking-card";
import { Choice } from "@/components/partner/appointments/choice";
import { Dossier } from "@/components/partner/appointments/dossier";
import { usePartnerError } from "@/components/partner/appointments/shared";
import { Button, LoadingBlock, Modal } from "@/components/ui";
import { appointmentApi } from "@/lib/api";
import { usePick } from "@/lib/pick-language";

const BUTTON =
  "flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-white/15 disabled:opacity-60";

export function HostTools({
  appointmentId,
  offerStatus,
  onOffered,
}: {
  appointmentId: string;
  offerStatus: string | undefined;
  onOffered: () => void;
}) {
  const { t } = usePick();
  const showError = usePartnerError();
  const [open, setOpen] = React.useState<"time" | "chart" | null>(null);
  const [minutes, setMinutes] = React.useState(10);
  const waiting = offerStatus === "pending";

  const { data: appointment } = useQuery({
    queryKey: ["appointments", "detail", appointmentId],
    queryFn: () => appointmentApi.get(appointmentId),
    enabled: open === "chart",
  });
  const offer = useMutation({
    mutationFn: () => appointmentApi.offerExtension(appointmentId, minutes),
    onSuccess: () => {
      setOpen(null);
      onOffered();
      toast.success(
        t("Asked the client for more time.", "ক্লায়েন্টকে সময় বাড়ানোর প্রস্তাব পাঠানো হয়েছে।", "क्लाइंट को समय बढ़ाने का प्रस्ताव भेजा गया।"),
      );
    },
    onError: showError,
  });

  // Tells the astrologer what the client chose, once, when the answer arrives.
  const previous = React.useRef(offerStatus);
  React.useEffect(() => {
    if (previous.current === "pending" && offerStatus === "accepted") {
      toast.success(t("The client agreed. Time added.", "ক্লায়েন্ট রাজি। সময় বেড়েছে।", "क्लाइंट मान गए। समय बढ़ गया।"));
    } else if (previous.current === "pending" && offerStatus === "declined") {
      toast.info(t("The client did not want more time.", "ক্লায়েন্ট সময় বাড়াতে চাননি।", "क्लाइंट समय नहीं बढ़ाना चाहते।"));
    }
    previous.current = offerStatus;
  }, [offerStatus, t]);

  return (
    <>
      <button
        type="button"
        className={BUTTON}
        aria-label={t("Chart and notes", "কুণ্ডলী ও নোট", "कुंडली और नोट")}
        onClick={() => setOpen("chart")}
      >
        <BookOpenText className="size-3.5" />
        <span className="hidden sm:inline">{t("Chart and notes", "কুণ্ডলী ও নোট", "कुंडली और नोट")}</span>
      </button>
      <button
        type="button"
        className={BUTTON}
        aria-label={t("Add time", "সময় বাড়ান", "समय बढ़ाएं")}
        disabled={waiting}
        onClick={() => setOpen("time")}
      >
        <TimerReset className="size-3.5" />
        <span className="hidden sm:inline">
          {waiting
            ? t("Waiting for the client", "ক্লায়েন্টের উত্তরের অপেক্ষায়", "क्लाइंट के जवाब का इंतज़ार")
            : t("Add time", "সময় বাড়ান", "समय बढ़ाएं")}
        </span>
      </button>

      <Modal
        open={open === "time"}
        onClose={() => setOpen(null)}
        title={t("Add more time", "সময় বাড়ান", "समय बढ़ाएं")}
        description={t(
          "The client sees the extra fee and decides.",
          "ক্লায়েন্ট বাড়তি ফি দেখে সিদ্ধান্ত নেবেন।",
          "क्लाइंट अतिरिक्त फ़ीस देखकर तय करेंगे।",
        )}
        footer={
          <Button className="w-full sm:w-auto" loading={offer.isPending} onClick={() => offer.mutate()}>
            {t("Ask the client", "ক্লায়েন্টকে জানান", "क्लाइंट से पूछें")}
          </Button>
        }
      >
        <Choice
          label={t("How much more", "কতটা বাড়াবেন", "कितना बढ़ाएं")}
          value={minutes}
          options={[5, 10, 15, 30].map((m) => ({ value: m, label: `${m} ${t("min", "মিনিট", "मिनट")}` }))}
          onChange={setMinutes}
        />
      </Modal>

      <Modal
        open={open === "chart"}
        onClose={() => setOpen(null)}
        size="lg"
        title={t("Client's chart and your notes", "ক্লায়েন্টের কুণ্ডলী ও আপনার নোট", "क्लाइंट की कुंडली और आपके नोट")}
      >
        {appointment ? (
          <div className="space-y-6 text-foreground">
            <PrivateNotes key={appointment.id} appointment={appointment} />
            <Dossier appointmentId={appointmentId} />
          </div>
        ) : (
          <LoadingBlock />
        )}
      </Modal>
    </>
  );
}
