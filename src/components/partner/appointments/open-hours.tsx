"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Plus, Trash2, Zap } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import {
  fromIstInput,
  istDay,
  refreshAppointments,
  toIstInput,
  usePartnerError,
  WINDOWS_KEY,
} from "@/components/partner/appointments/shared";
import { Alert, Button, Card, CardBody, EmptyState, Field, Input, LoadingBlock } from "@/components/ui";
import { appointmentApi } from "@/lib/api";
import { istDate, istTime, usePick } from "@/lib/pick-language";
import type { AvailabilityWindow } from "@/types";

/** A moment a number of days from today, at an hour in Indian time. */
function istAt(days: number, hour: number): Date {
  const day = istDay(new Date(Date.now() + days * 86_400_000));
  return new Date(`${day}T${String(hour).padStart(2, "0")}:00:00+05:30`);
}

export function OpenHours() {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const showError = usePartnerError();
  const { data: windows, error } = useQuery({
    queryKey: WINDOWS_KEY,
    queryFn: () => appointmentApi.windows(),
  });

  const [from, setFrom] = React.useState(() => toIstInput(istAt(1, 17)));
  const [to, setTo] = React.useState(() => toIstInput(istAt(1, 20)));
  const start = fromIstInput(from);
  const end = fromIstInput(to);

  const add = useMutation({
    mutationFn: (range: { start: Date; end: Date }) =>
      appointmentApi.addWindow(range.start.toISOString(), range.end.toISOString()),
    onSuccess: () => {
      refreshAppointments(queryClient);
      toast.success(
        t("These hours are open for booking", "এই সময় বুকিং-এর জন্য খোলা হয়েছে", "यह समय बुकिंग के लिए खुल गया"),
      );
    },
    onError: showError,
  });
  const remove = useMutation({
    mutationFn: (id: string) => appointmentApi.removeWindow(id),
    onSuccess: () => {
      refreshAppointments(queryClient);
      toast.success(t("Hours closed", "সময় বন্ধ করা হয়েছে", "समय बंद कर दिया गया"));
    },
    onError: showError,
  });

  const presets = [
    { days: 0, from: 18, to: 21, label: t("Today 6–9 PM", "আজ সন্ধ্যা 6–9", "आज शाम 6–9") },
    { days: 1, from: 10, to: 13, label: t("Tomorrow 10 AM–1 PM", "কাল সকাল 10–1", "कल सुबह 10–1") },
    { days: 1, from: 18, to: 22, label: t("Tomorrow 6–10 PM", "কাল সন্ধ্যা 6–10", "कल शाम 6–10") },
  ];

  const byDay = new Map<string, AvailabilityWindow[]>();
  for (const window of windows ?? []) {
    const day = istDay(window.starts_at);
    byDay.set(day, [...(byDay.get(day) ?? []), window]);
  }

  const problem =
    start && end && end <= start
      ? t("The end must be after the start.", "শেষের সময় শুরুর পরে হতে হবে।", "समाप्ति का समय शुरुआत के बाद होना चाहिए।")
      : undefined;

  return (
    <Card>
      <CardBody className="space-y-6">
        <div>
          <h2 className="text-lg font-bold">{t("Open hours", "খোলা সময়", "खुला समय")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t(
              "Clients can book only inside these hours. All times are Indian time.",
              "শুধু এই সময়ের মধ্যেই ক্লায়েন্টরা বুক করতে পারবেন। সব সময় ভারতীয় সময়।",
              "क्लाइंट केवल इसी समय में बुक कर सकते हैं। सभी समय भारतीय समय हैं।",
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.label}
              size="sm"
              variant="secondary"
              onClick={() => {
                setFrom(toIstInput(istAt(preset.days, preset.from)));
                setTo(toIstInput(istAt(preset.days, preset.to)));
              }}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Field label={t("From", "শুরু", "शुरू")} htmlFor="open-from">
            <Input
              id="open-from"
              type="datetime-local"
              step={300}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </Field>
          <Field label={t("Until", "শেষ", "समाप्त")} htmlFor="open-to" error={problem}>
            <Input
              id="open-to"
              type="datetime-local"
              step={300}
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </Field>
        </div>
        <Button
          className="w-full sm:w-auto"
          loading={add.isPending}
          disabled={!start || !end || Boolean(problem)}
          onClick={() => start && end && add.mutate({ start, end })}
        >
          <Plus className="size-4" />
          {t("Open these hours", "এই সময় খুলুন", "यह समय खोलें")}
        </Button>

        <div className="space-y-4 border-t border-border pt-5">
          {error ? (
            <Alert tone="error">
              {t("Could not load your hours.", "আপনার সময় আনা যায়নি।", "आपका समय नहीं मिल सका।")}
            </Alert>
          ) : !windows ? (
            <LoadingBlock />
          ) : byDay.size === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title={t("No hours are open yet", "এখনো কোনো সময় খোলা নেই", "अभी कोई समय खुला नहीं है")}
              description={t(
                "Choose a time above so clients can book you.",
                "উপরে সময় বাছুন, তবেই ক্লায়েন্টরা বুক করতে পারবেন।",
                "ऊपर समय चुनें, तभी क्लाइंट बुक कर सकेंगे।",
              )}
            />
          ) : (
            [...byDay].map(([day, items]) => (
              <section key={day}>
                <h3 className="text-sm font-semibold">
                  {istDate(items[0].starts_at, language, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {items.map((window) => (
                    <li
                      key={window.id}
                      className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted/60 py-1 pl-3.5 pr-1 text-sm font-medium tabular-nums"
                    >
                      {window.is_tatkal && (
                        <Zap className="size-4 text-brand-700" aria-label={t("Urgent", "জরুরি", "तत्काल")} />
                      )}
                      {istTime(window.starts_at)} – {istTime(window.ends_at)}
                      <button
                        type="button"
                        onClick={() => remove.mutate(window.id)}
                        disabled={remove.isPending}
                        aria-label={t("Close these hours", "এই সময় বন্ধ করুন", "यह समय बंद करें")}
                        className="flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-danger-surface hover:text-danger disabled:opacity-50"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      </CardBody>
    </Card>
  );
}
