"use client";

/** The small windows an astrologer answers to change one booking. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { toast } from "sonner";

import { Choice } from "@/components/partner/appointments/choice";
import {
  fromIstInput,
  refreshAppointments,
  toIstInput,
  usePartnerError,
} from "@/components/partner/appointments/shared";
import { Alert, Button, Field, Input, Modal, Textarea } from "@/components/ui";
import { appointmentApi } from "@/lib/api";
import { usePick } from "@/lib/pick-language";
import type { Appointment } from "@/types";

type DialogProps = { appointment: Appointment; onClose: () => void };

/** One change to a booking: run it, refresh the lists, say so, close. */
function useChange(run: () => Promise<Appointment>, done: string, onClose: () => void) {
  const queryClient = useQueryClient();
  const showError = usePartnerError();
  return useMutation({
    mutationFn: run,
    onSuccess: () => {
      refreshAppointments(queryClient);
      toast.success(done);
      onClose();
    },
    onError: showError,
  });
}

function Actions({
  onClose,
  onConfirm,
  label,
  pending,
  disabled,
  danger,
}: {
  onClose: () => void;
  onConfirm: () => void;
  label: string;
  pending: boolean;
  disabled?: boolean;
  danger?: boolean;
}) {
  const { t } = usePick();
  return (
    <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
      <Button variant="secondary" onClick={onClose} disabled={pending}>
        {t("Go back", "ফিরে যান", "वापस जाएं")}
      </Button>
      <Button
        variant={danger ? "danger" : "primary"}
        loading={pending}
        disabled={disabled}
        onClick={onConfirm}
      >
        {label}
      </Button>
    </div>
  );
}

export function CancelDialog({ appointment, onClose }: DialogProps) {
  const { t } = usePick();
  const change = useChange(
    () => appointmentApi.cancel(appointment.id, "Cancelled by the astrologer"),
    t(
      "Cancelled. The client gets a full refund.",
      "বাতিল হয়েছে। ক্লায়েন্ট পুরো টাকা ফেরত পাবেন।",
      "रद्द हो गया। क्लाइंट को पूरा पैसा वापस मिलेगा।",
    ),
    onClose,
  );
  return (
    <Modal
      open
      onClose={onClose}
      title={t("Cancel this booking?", "এই বুকিং বাতিল করবেন?", "यह बुकिंग रद्द करें?")}
      footer={
        <Actions
          onClose={onClose}
          onConfirm={() => change.mutate()}
          label={t("Cancel booking", "বুকিং বাতিল করুন", "बुकिंग रद्द करें")}
          pending={change.isPending}
          danger
        />
      }
    >
      <p>
        {t(
          "The client is told and gets all their coins back.",
          "ক্লায়েন্টকে জানানো হবে এবং তাঁর সব কয়েন ফেরত যাবে।",
          "क्लाइंट को बताया जाएगा और उनके सभी कॉइन वापस मिलेंगे।",
        )}
      </p>
    </Modal>
  );
}

export function CompleteDialog({ appointment, onClose }: DialogProps) {
  const { t } = usePick();
  const change = useChange(
    () => appointmentApi.complete(appointment.id),
    t(
      "Completed. The fee is added to your earnings.",
      "সম্পন্ন হয়েছে। ফি আপনার আয়ে যোগ হয়েছে।",
      "पूरा हुआ। फ़ीस आपकी कमाई में जुड़ गई।",
    ),
    onClose,
  );
  return (
    <Modal
      open
      onClose={onClose}
      title={t("Is this session finished?", "এই সেশন কি শেষ হয়েছে?", "क्या यह सत्र पूरा हो गया?")}
      footer={
        <Actions
          onClose={onClose}
          onConfirm={() => change.mutate()}
          label={t("Mark completed", "সম্পন্ন করুন", "पूरा करें")}
          pending={change.isPending}
        />
      }
    >
      <p>
        {t(
          `The held fee (${appointment.held_coins ?? 0} coins) moves to your earnings. This cannot be undone.`,
          `আটকে রাখা ফি (${appointment.held_coins ?? 0} কয়েন) আপনার আয়ে যাবে। এটি আর ফেরানো যাবে না।`,
          `रोकी गई फ़ीस (${appointment.held_coins ?? 0} कॉइन) आपकी कमाई में जाएगी। इसे वापस नहीं किया जा सकता।`,
        )}
      </p>
    </Modal>
  );
}

export function RescheduleDialog({ appointment, onClose }: DialogProps) {
  const { t } = usePick();
  const [when, setWhen] = React.useState(() =>
    toIstInput(new Date(new Date(appointment.starts_at).getTime() + 86_400_000)),
  );
  const [reason, setReason] = React.useState("");
  const date = fromIstInput(when);
  const change = useChange(
    () => appointmentApi.reschedule(appointment.id, date!.toISOString(), reason.trim() || undefined),
    t(
      "Moved. The client has been told.",
      "সময় বদলানো হয়েছে। ক্লায়েন্টকে জানানো হয়েছে।",
      "समय बदल गया। क्लाइंट को बता दिया गया।",
    ),
    onClose,
  );
  return (
    <Modal
      open
      onClose={onClose}
      title={t("Move to another time", "অন্য সময়ে সরান", "दूसरे समय पर ले जाएं")}
      description={t(
        "Allowed once per booking, at no extra cost to the client.",
        "প্রতি বুকিং-এ একবার করা যায়, ক্লায়েন্টের বাড়তি খরচ নেই।",
        "हर बुकिंग में एक बार, क्लाइंट पर कोई अतिरिक्त खर्च नहीं।",
      )}
      footer={
        <Actions
          onClose={onClose}
          onConfirm={() => change.mutate()}
          label={t("Move booking", "সময় বদলান", "समय बदलें")}
          pending={change.isPending}
          disabled={!date}
        />
      }
    >
      <div className="space-y-4">
        <Field
          label={t("New time (Indian time)", "নতুন সময় (ভারতীয় সময়)", "नया समय (भारतीय समय)")}
          htmlFor="new-time"
          hint={t(
            "It must be inside your open hours.",
            "এটি আপনার খোলা সময়ের মধ্যে হতে হবে।",
            "यह आपके खुले समय के अंदर होना चाहिए।",
          )}
          required
        >
          <Input
            id="new-time"
            type="datetime-local"
            step={300}
            value={when}
            onChange={(e) => setWhen(e.target.value)}
          />
        </Field>
        <Field label={t("Reason (optional)", "কারণ (ঐচ্ছিক)", "कारण (वैकल्पिक)")} htmlFor="move-reason">
          <Textarea
            id="move-reason"
            rows={2}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
      </div>
    </Modal>
  );
}

export function NoShowDialog({ appointment, onClose }: DialogProps) {
  const { t } = usePick();
  const [note, setNote] = React.useState("");
  const change = useChange(
    () => appointmentApi.markNoShow(appointment.id, note.trim() || undefined),
    t(
      "Closed as absent. The fee is added to your earnings.",
      "অনুপস্থিত হিসেবে বন্ধ হয়েছে। ফি আপনার আয়ে যোগ হয়েছে।",
      "अनुपस्थित मानकर बंद हुआ। फ़ीस आपकी कमाई में जुड़ गई।",
    ),
    onClose,
  );
  return (
    <Modal
      open
      onClose={onClose}
      title={t("The client did not come?", "ক্লায়েন্ট আসেননি?", "क्लाइंट नहीं आए?")}
      footer={
        <Actions
          onClose={onClose}
          onConfirm={() => change.mutate()}
          label={t("Mark as absent", "অনুপস্থিত জানান", "अनुपस्थित बताएं")}
          pending={change.isPending}
          danger
        />
      }
    >
      <div className="space-y-4">
        <Alert tone="warning">
          {t(
            "Confirm only if you waited at least 10 minutes in the chamber. The client is charged and the session closes.",
            "চেম্বারে অন্তত ১০ মিনিট অপেক্ষা করে থাকলে তবেই জানান। ক্লায়েন্টের ফি কাটা হবে ও সেশন বন্ধ হবে।",
            "चैंबर में कम से कम 10 मिनट इंतज़ार किया हो तभी बताएं। क्लाइंट की फ़ीस कटेगी और सत्र बंद होगा।",
          )}
        </Alert>
        <Field label={t("Note (optional)", "নোট (ঐচ্ছিক)", "नोट (वैकल्पिक)")} htmlFor="absent-note">
          <Input id="absent-note" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

export function FollowUpDialog({ appointment, onClose }: DialogProps) {
  const { t } = usePick();
  const [days, setDays] = React.useState(appointment.follow_up_window_days || 7);
  const [questions, setQuestions] = React.useState(appointment.follow_up_max_messages || 3);
  const [note, setNote] = React.useState(appointment.follow_up_notes ?? "");
  const change = useChange(
    () =>
      appointmentApi.issueFollowUpPass(appointment.id, {
        window_days: days,
        max_messages: questions,
        notes: note.trim() || undefined,
      }),
    t("Follow-up questions are open", "ফলো-আপ প্রশ্ন চালু হয়েছে", "फ़ॉलो-अप सवाल चालू हुए"),
    onClose,
  );
  return (
    <Modal
      open
      onClose={onClose}
      title={t("Free follow-up questions", "বিনামূল্যে ফলো-আপ প্রশ্ন", "मुफ़्त फ़ॉलो-अप सवाल")}
      description={t(
        "The client can ask about the remedies without paying.",
        "ক্লায়েন্ট বিনা খরচে প্রতিকার নিয়ে প্রশ্ন করতে পারবেন।",
        "क्लाइंट बिना खर्च उपायों पर सवाल पूछ सकते हैं।",
      )}
      footer={
        <Actions
          onClose={onClose}
          onConfirm={() => change.mutate()}
          label={t("Save", "সেভ করুন", "सहेजें")}
          pending={change.isPending}
        />
      }
    >
      <div className="space-y-5">
        <Choice
          label={t("Open for", "কত দিন খোলা", "कितने दिन खुला")}
          value={days}
          options={[3, 5, 7, 10, 14, 21].map((d) => ({
            value: d,
            label: `${d} ${t("days", "দিন", "दिन")}`,
          }))}
          onChange={setDays}
        />
        <Choice
          label={t("Questions allowed", "কয়টি প্রশ্ন", "कितने सवाल")}
          value={questions}
          options={[1, 2, 3, 5].map((n) => ({ value: n, label: String(n) }))}
          onChange={setQuestions}
        />
        <Field
          label={t("Note for the client (optional)", "ক্লায়েন্টের জন্য নোট (ঐচ্ছিক)", "क्लाइंट के लिए नोट (वैकल्पिक)")}
          htmlFor="pass-note"
        >
          <Input id="pass-note" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

const EMPTY = {
  gemstone: "",
  rudraksha: "",
  mantra: "",
  daan_remedy: "",
  sankalpa: "",
  astrologer_notes: "",
};

/** The longest text the server accepts for each field. */
const MAX_LENGTH: Record<keyof typeof EMPTY, number> = {
  gemstone: 200,
  rudraksha: 200,
  mantra: 500,
  daan_remedy: 300,
  sankalpa: 500,
  astrologer_notes: 2000,
};

export function PrescriptionDialog({ appointment, onClose }: DialogProps) {
  const { t } = usePick();
  const saved = appointment.prescription;
  const [form, setForm] = React.useState(() => ({
    gemstone: saved?.gemstone ?? EMPTY.gemstone,
    rudraksha: saved?.rudraksha ?? EMPTY.rudraksha,
    mantra: saved?.mantra ?? EMPTY.mantra,
    daan_remedy: saved?.daan_remedy ?? EMPTY.daan_remedy,
    sankalpa: saved?.sankalpa ?? EMPTY.sankalpa,
    astrologer_notes: saved?.astrologer_notes ?? EMPTY.astrologer_notes,
  }));
  const [count, setCount] = React.useState(String(saved?.mantra_count ?? 108));
  const clean = (value: string) => value.trim() || null;
  const filled = Object.values(form).some((value) => value.trim());
  const change = useChange(
    () =>
      appointmentApi.updatePrescription(appointment.id, {
        gemstone: clean(form.gemstone),
        rudraksha: clean(form.rudraksha),
        mantra: clean(form.mantra),
        mantra_count: form.mantra.trim() ? Number(count) || null : null,
        daan_remedy: clean(form.daan_remedy),
        sankalpa: clean(form.sankalpa),
        astrologer_notes: clean(form.astrologer_notes),
      }),
    t(
      "Saved. The client can see it now.",
      "সেভ হয়েছে। ক্লায়েন্ট এখন দেখতে পাবেন।",
      "सहेजा गया। क्लाइंट अब देख सकते हैं।",
    ),
    onClose,
  );
  const text = (key: keyof typeof form) => ({
    id: `rx-${key}`,
    value: form[key],
    maxLength: MAX_LENGTH[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((current) => ({ ...current, [key]: e.target.value })),
  });
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={t("Remedies for the client", "ক্লায়েন্টের প্রতিকার", "क्लाइंट के उपाय")}
      description={t(
        "Fill only what you advise. The client sees exactly what you write.",
        "যা পরামর্শ দিচ্ছেন শুধু তা-ই লিখুন। ক্লায়েন্ট হুবহু এটাই দেখবেন।",
        "जो सलाह दे रहे हैं केवल वही लिखें। क्लाइंट यही देखेंगे।",
      )}
      footer={
        <Actions
          onClose={onClose}
          onConfirm={() => change.mutate()}
          label={t("Save remedies", "প্রতিকার সেভ করুন", "उपाय सहेजें")}
          pending={change.isPending}
          disabled={!filled && !saved}
        />
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("Gemstone", "রত্ন", "रत्न")} htmlFor="rx-gemstone">
          <Input {...text("gemstone")} />
        </Field>
        <Field label={t("Rudraksha", "রুদ্রাক্ষ", "रुद्राक्ष")} htmlFor="rx-rudraksha">
          <Input {...text("rudraksha")} />
        </Field>
        <Field label={t("Mantra", "মন্ত্র", "मंत्र")} htmlFor="rx-mantra">
          <Input {...text("mantra")} />
        </Field>
        <Field label={t("Times to chant", "কতবার জপ", "कितनी बार जप")} htmlFor="rx-count">
          <Input
            id="rx-count"
            type="number"
            inputMode="numeric"
            min={1}
            value={count}
            onChange={(e) => setCount(e.target.value)}
          />
        </Field>
        <Field label={t("Charity or ritual", "দান বা পূজা", "दान या पूजा")} htmlFor="rx-daan_remedy">
          <Input {...text("daan_remedy")} />
        </Field>
        <Field label={t("Sankalpa", "সংকল্প", "संकल्प")} htmlFor="rx-sankalpa">
          <Input {...text("sankalpa")} />
        </Field>
        <Field
          className="sm:col-span-2"
          label={t("Your advice", "আপনার পরামর্শ", "आपकी सलाह")}
          htmlFor="rx-astrologer_notes"
        >
          <Textarea rows={4} {...text("astrologer_notes")} />
        </Field>
      </div>
    </Modal>
  );
}
