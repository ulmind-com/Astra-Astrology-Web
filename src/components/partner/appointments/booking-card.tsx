"use client";

/** One booking, with everything the astrologer can do about it. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Ban,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Flag,
  Hourglass,
  ScrollText,
  Send,
  Sparkles,
  UserX,
  Video,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import {
  chamberOpen,
  isUpcoming,
  pillarName,
  refreshAppointments,
  usePartnerError,
} from "@/components/partner/appointments/shared";
import { Alert, Avatar, Badge, Button, Card, Input, Skeleton, Textarea } from "@/components/ui";
import { appointmentApi } from "@/lib/api";
import { istDate, istDateTime, istTime, usePick } from "@/lib/pick-language";
import { redFlagReason } from "@/lib/red-flag-i18n";
import { cn } from "@/lib/utils";
import type { Appointment } from "@/types";

const Dossier = dynamic(
  () => import("@/components/partner/appointments/dossier").then((m) => m.Dossier),
  { loading: () => <Skeleton className="h-64 w-full" /> },
);
const dialog = (name: "CancelDialog" | "CompleteDialog" | "RescheduleDialog" | "NoShowDialog" | "FollowUpDialog" | "PrescriptionDialog") =>
  dynamic(() => import("@/components/partner/appointments/dialogs").then((m) => m[name]));
const CancelDialog = dialog("CancelDialog");
const CompleteDialog = dialog("CompleteDialog");
const RescheduleDialog = dialog("RescheduleDialog");
const NoShowDialog = dialog("NoShowDialog");
const FollowUpDialog = dialog("FollowUpDialog");
const PrescriptionDialog = dialog("PrescriptionDialog");
const RedFlagModal = dynamic(() =>
  import("@/components/call/red-flag-modal").then((m) => m.RedFlagModal),
);
const RequestBTRModal = dynamic(() =>
  import("@/components/appointments/RequestBTRModal").then((m) => m.RequestBTRModal),
);

type OpenDialog =
  | "cancel"
  | "complete"
  | "reschedule"
  | "no-show"
  | "follow-up"
  | "prescription"
  | "red-flag"
  | "btr"
  | null;

/** Birth details were saved under different names over time. */
function birthLine(details: Record<string, unknown> | null | undefined): string {
  if (!details) return "";
  const first = (...keys: string[]) => keys.map((key) => details[key]).find(Boolean);
  return [
    first("birth_date", "date_of_birth", "dob", "date"),
    first("birth_time", "time_of_birth", "tob", "time"),
    first("birth_place", "place_of_birth", "pob", "place"),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function BookingCard({ appointment: a, now }: { appointment: Appointment; now: number }) {
  const { t, language } = usePick();
  const router = useRouter();
  const showError = usePartnerError();
  const queryClient = useQueryClient();
  const [open, setOpen] = React.useState<OpenDialog>(null);
  const [expanded, setExpanded] = React.useState(false);
  const close = () => setOpen(null);

  const startsAt = new Date(a.starts_at).getTime();
  const started = now >= startsAt;
  const upcoming = isUpcoming(a, now);
  const booked = a.status === "booked";
  const completed = a.status === "completed";
  const live = chamberOpen(a, now);
  const name = a.peer?.name || t("Client", "ক্লায়েন্ট", "क्लाइंट");
  const birth = birthLine(a.birth_details);

  const join = useMutation({
    mutationFn: () => appointmentApi.joinChamber(a.id),
    onSuccess: ({ call_id }) => router.push(`/call/${call_id}`),
    onError: showError,
  });
  const certificate = useMutation({
    mutationFn: () => appointmentApi.openCertificate(a.id),
    onError: showError,
  });

  return (
    <Card className={cn(live && "ring-2 ring-brand-400")}>
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Avatar name={name} src={a.peer?.avatar_url} className="size-12" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{name}</p>
            <p className="text-sm">
              {istDate(a.starts_at, language, { weekday: "short", day: "numeric", month: "short" })},{" "}
              <b className="tabular-nums">
                {istTime(a.starts_at)} – {istTime(a.ends_at)}
              </b>
            </p>
            <p className="text-sm text-muted-foreground">
              {[`${a.minutes} ${t("min", "মিনিট", "मिनट")}`, pillarName(a.consultation_pillar, t)]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <StatusBadge appointment={a} live={live} upcoming={upcoming} />
        </div>

        {(a.is_tatkal || a.is_private || (a.rescheduled_count ?? 0) > 0) && (
          <div className="flex flex-wrap gap-2">
            {a.is_tatkal && <Badge tone="gold">{t("Urgent", "জরুরি", "तत्काल")}</Badge>}
            {a.is_private && <Badge tone="blue">{t("Private link", "প্রাইভেট লিংক", "निजी लिंक")}</Badge>}
            {(a.rescheduled_count ?? 0) > 0 && (
              <Badge tone="neutral">{t("Moved once", "একবার সময় বদলেছে", "एक बार समय बदला")}</Badge>
            )}
          </div>
        )}

        {(a.user_note || birth) && (
          <dl className="space-y-2 rounded-xl bg-surface-muted p-3.5 text-sm">
            {a.user_note && (
              <div>
                <dt className="text-muted-foreground">
                  {t("The client's question", "ক্লায়েন্টের প্রশ্ন", "क्लाइंट का सवाल")}
                </dt>
                <dd className="whitespace-pre-line break-words">{a.user_note}</dd>
              </div>
            )}
            {birth && (
              <div>
                <dt className="text-muted-foreground">{t("Birth details", "জন্ম তথ্য", "जन्म विवरण")}</dt>
                <dd className="break-words">{birth}</dd>
              </div>
            )}
          </dl>
        )}

        {a.abuse_flagged && (
          <Alert tone="error">
            {t("You reported this client", "আপনি এই ক্লায়েন্টের নামে অভিযোগ করেছেন", "आपने इस क्लाइंट की शिकायत की")}
            {a.abuse_reason ? `: ${redFlagReason(a.abuse_reason, t)}` : ""}
          </Alert>
        )}
        {a.is_no_show && (
          <Alert tone="warning">
            {t("The client did not come.", "ক্লায়েন্ট আসেননি।", "क्लाइंट नहीं आए।")}
          </Alert>
        )}
        {a.btr_requested && !a.btr_fulfilled && (
          <Alert tone="info">
            {t(
              "Waiting for the client's correct birth time.",
              "ক্লায়েন্টের সঠিক জন্ম সময়ের অপেক্ষায়।",
              "क्लाइंट के सही जन्म समय का इंतज़ार है।",
            )}
          </Alert>
        )}

        <div className="flex flex-wrap gap-2">
          {live && (
            <Button className="w-full sm:w-auto" loading={join.isPending} onClick={() => join.mutate()}>
              <Video className="size-4" />
              {t("Enter chamber", "চেম্বারে ঢুকুন", "चैंबर में जाएं")}
            </Button>
          )}
          {booked && started && (
            <Button size="sm" variant="secondary" onClick={() => setOpen("complete")}>
              <CheckCircle2 className="size-4" />
              {t("Completed", "সম্পন্ন", "पूरा हुआ")}
            </Button>
          )}
          {booked && now >= startsAt + 10 * 60_000 && (
            <Button size="sm" variant="secondary" onClick={() => setOpen("no-show")}>
              <UserX className="size-4" />
              {t("Client absent", "ক্লায়েন্ট অনুপস্থিত", "क्लाइंट अनुपस्थित")}
            </Button>
          )}
          {(completed || (booked && started)) && (
            <Button size="sm" variant="secondary" onClick={() => setOpen("prescription")}>
              <ScrollText className="size-4" />
              {a.prescription
                ? t("Edit remedies", "প্রতিকার বদলান", "उपाय बदलें")
                : t("Write remedies", "প্রতিকার লিখুন", "उपाय लिखें")}
            </Button>
          )}
          {completed && (
            <>
              <Button size="sm" variant="secondary" onClick={() => setOpen("follow-up")}>
                <Hourglass className="size-4" />
                {t("Follow-up questions", "ফলো-আপ প্রশ্ন", "फ़ॉलो-अप सवाल")}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                loading={certificate.isPending}
                onClick={() => certificate.mutate()}
              >
                <Sparkles className="size-4" />
                {t("Certificate", "সনদপত্র", "प्रमाणपत्र")}
              </Button>
            </>
          )}
          {booked && !started && (
            <>
              <Button
                size="sm"
                variant="secondary"
                disabled={(a.rescheduled_count ?? 0) >= 1}
                onClick={() => setOpen("reschedule")}
              >
                <CalendarClock className="size-4" />
                {t("Change time", "সময় বদলান", "समय बदलें")}
              </Button>
              {!a.btr_requested && (
                <Button size="sm" variant="secondary" onClick={() => setOpen("btr")}>
                  <Hourglass className="size-4" />
                  {t("Ask for birth time", "জন্ম সময় চান", "जन्म समय पूछें")}
                </Button>
              )}
            </>
          )}
          {booked && upcoming && (
            <Button size="sm" variant="ghost" className="text-danger" onClick={() => setOpen("cancel")}>
              <Ban className="size-4" />
              {t("Cancel", "বাতিল", "रद्द करें")}
            </Button>
          )}
          {!a.abuse_flagged && (completed || (booked && started)) && (
            <Button size="sm" variant="ghost" className="text-danger" onClick={() => setOpen("red-flag")}>
              <Flag className="size-4" />
              {t("Report", "অভিযোগ", "शिकायत")}
            </Button>
          )}
        </div>

        {a.follow_up_pass_enabled && <FollowUpThread appointment={a} />}

        {a.status !== "cancelled" && (
          <div className="border-t border-border pt-2">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((value) => !value)}
              className="flex min-h-11 w-full items-center justify-between gap-2 text-left text-sm font-semibold"
            >
              {t("Client's chart and your notes", "ক্লায়েন্টের কুণ্ডলী ও আপনার নোট", "क्लाइंट की कुंडली और आपके नोट")}
              <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />
            </button>
            {expanded && (
              <div className="space-y-5 pb-2 pt-2">
                <PrivateNotes appointment={a} />
                <Dossier appointmentId={a.id} />
              </div>
            )}
          </div>
        )}
      </div>

      {open === "cancel" && <CancelDialog appointment={a} onClose={close} />}
      {open === "complete" && <CompleteDialog appointment={a} onClose={close} />}
      {open === "reschedule" && <RescheduleDialog appointment={a} onClose={close} />}
      {open === "no-show" && <NoShowDialog appointment={a} onClose={close} />}
      {open === "follow-up" && <FollowUpDialog appointment={a} onClose={close} />}
      {open === "prescription" && <PrescriptionDialog appointment={a} onClose={close} />}
      {open === "red-flag" && (
        <RedFlagModal
          isOpen
          onClose={close}
          callId=""
          appointmentId={a.id}
          clientName={a.peer?.name}
          onSuccess={() => refreshAppointments(queryClient)}
        />
      )}
      {open === "btr" && (
        <RequestBTRModal
          appointmentId={a.id}
          isOpen
          onClose={close}
          onSuccess={() => refreshAppointments(queryClient)}
        />
      )}
    </Card>
  );
}

function StatusBadge({
  appointment,
  live,
  upcoming,
}: {
  appointment: Appointment;
  live: boolean;
  upcoming: boolean;
}) {
  const { t } = usePick();
  if (live) return <Badge tone="green">{t("Live now", "এখন লাইভ", "अभी लाइव")}</Badge>;
  if (appointment.status === "completed")
    return <Badge tone="green">{t("Completed", "সম্পন্ন", "पूरा हुआ")}</Badge>;
  if (appointment.status === "cancelled")
    return <Badge tone="red">{t("Cancelled", "বাতিল", "रद्द")}</Badge>;
  if (upcoming) return <Badge tone="blue">{t("Booked", "বুক করা", "बुक")}</Badge>;
  return <Badge tone="gold">{t("Time is over", "সময় শেষ", "समय समाप्त")}</Badge>;
}

/** Notes only the astrologer sees. */
export function PrivateNotes({ appointment }: { appointment: Appointment }) {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const showError = usePartnerError();
  const saved = appointment.astrologer_private_notes ?? "";
  const [notes, setNotes] = React.useState(saved);
  const id = React.useId();
  const save = useMutation({
    mutationFn: () => appointmentApi.updatePrivateNotes(appointment.id, notes),
    onSuccess: () => {
      refreshAppointments(queryClient);
      toast.success(t("Note saved", "নোট সেভ হয়েছে", "नोट सहेजा गया"));
    },
    onError: showError,
  });
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {t("Your private notes", "আপনার ব্যক্তিগত নোট", "आपके निजी नोट")}
      </label>
      <p className="text-sm text-muted-foreground">
        {t("The client never sees these.", "ক্লায়েন্ট এগুলো কখনো দেখতে পান না।", "क्लाइंट इन्हें कभी नहीं देखते।")}
        {appointment.astrologer_private_notes_updated_at &&
          ` ${t("Last saved", "শেষ সেভ", "पिछली बार सहेजा")}: ${istDateTime(appointment.astrologer_private_notes_updated_at, language)}`}
      </p>
      <Textarea id={id} rows={3} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      <Button
        size="sm"
        variant="secondary"
        loading={save.isPending}
        disabled={notes === saved}
        onClick={() => save.mutate()}
      >
        {t("Save note", "নোট সেভ করুন", "नोट सहेजें")}
      </Button>
    </div>
  );
}

/** The client's free questions after the session, and the astrologer's answers. */
function FollowUpThread({ appointment: a }: { appointment: Appointment }) {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const showError = usePartnerError();
  const [text, setText] = React.useState("");
  const thread = a.follow_up_thread ?? [];
  const send = useMutation({
    mutationFn: () => appointmentApi.sendFollowUpMessage(a.id, text.trim()),
    onSuccess: () => {
      setText("");
      refreshAppointments(queryClient);
    },
    onError: showError,
  });
  return (
    <section className="space-y-3 rounded-xl border border-border p-3.5">
      <p className="text-sm font-semibold">
        {t("Follow-up questions", "ফলো-আপ প্রশ্ন", "फ़ॉलो-अप सवाल")}{" "}
        <span className="font-normal text-muted-foreground">
          ({a.follow_up_messages_used ?? 0}/{a.follow_up_max_messages ?? 0}
          {a.follow_up_expires_at &&
            `, ${t("until", "শেষ", "अंतिम तिथि")} ${istDate(a.follow_up_expires_at, language)}`}
          )
        </span>
      </p>
      {thread.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t("No questions yet.", "এখনো কোনো প্রশ্ন আসেনি।", "अभी कोई सवाल नहीं आया।")}
        </p>
      ) : (
        <ul className="max-h-72 space-y-2 overflow-y-auto">
          {thread.map((message) => (
            <li
              key={message.id}
              className={cn(
                "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm",
                message.sender_role === "astrologer"
                  ? "ml-auto bg-brand-200 text-brand-950"
                  : "bg-surface-muted",
              )}
            >
              <p className="whitespace-pre-line break-words">{message.text}</p>
              <p className="mt-1 text-xs opacity-70">{istDateTime(message.sent_at, language)}</p>
            </li>
          ))}
        </ul>
      )}
      {a.follow_up_pass_active && (
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (text.trim()) send.mutate();
          }}
        >
          <Input
            aria-label={t("Your answer", "আপনার উত্তর", "आपका उत्तर")}
            placeholder={t("Write an answer", "উত্তর লিখুন", "उत्तर लिखें")}
            maxLength={1000}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button
            type="submit"
            size="icon"
            loading={send.isPending}
            disabled={!text.trim()}
            aria-label={t("Send", "পাঠান", "भेजें")}
          >
            <Send className="size-4" />
          </Button>
        </form>
      )}
    </section>
  );
}
