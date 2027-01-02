"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { toast } from "sonner";

import { Choice } from "@/components/partner/appointments/choice";
import { CARD_KEY, money, refreshAppointments, usePartnerError } from "@/components/partner/appointments/shared";
import { Alert, Button, Card, CardBody, Field, Input, LoadingBlock, Switch } from "@/components/ui";
import { appointmentApi } from "@/lib/api";
import { usePick } from "@/lib/pick-language";
import type { AppointmentCard } from "@/types";

export function PriceCard() {
  const { t } = usePick();
  const { data: card, error } = useQuery({ queryKey: CARD_KEY, queryFn: appointmentApi.card });
  if (error) {
    return (
      <Alert tone="error">
        {t("Could not load your fees.", "আপনার ফি আনা যায়নি।", "आपकी फ़ीस नहीं मिल सकी।")}
      </Alert>
    );
  }
  if (!card) return <LoadingBlock />;
  return <PriceForm card={card} />;
}

function PriceForm({ card }: { card: AppointmentCard }) {
  const { t } = usePick();
  const queryClient = useQueryClient();
  const showError = usePartnerError();

  const [rupees, setRupees] = React.useState(String(card.price_paise / 100));
  const [block, setBlock] = React.useState(String(card.block_minutes));
  const [cancelWindow, setCancelWindow] = React.useState(card.cancellation_window_minutes ?? 30);
  const [buffer, setBuffer] = React.useState(card.buffer_minutes ?? 10);
  const [followUp, setFollowUp] = React.useState(card.follow_up_enabled ?? true);
  const [followUpDays, setFollowUpDays] = React.useState(card.follow_up_window_days ?? 7);
  const [followUpMax, setFollowUpMax] = React.useState(card.follow_up_max_messages ?? 3);
  const [tatkal, setTatkal] = React.useState(card.tatkal_enabled ?? true);
  const [multiplier, setMultiplier] = React.useState(card.tatkal_default_multiplier ?? 1.5);

  const save = useMutation({
    mutationFn: appointmentApi.updateCard,
    onSuccess: (updated) => {
      queryClient.setQueryData(CARD_KEY, updated);
      refreshAppointments(queryClient);
      toast.success(t("Saved", "সেভ হয়েছে", "सहेजा गया"));
    },
    onError: showError,
  });

  const price = Number(rupees);
  const minutes = Number(block);
  const valid = price > 0 && Number.isInteger(minutes) && minutes >= 5 && minutes % 5 === 0;
  const min = t("min", "মিনিট", "मिनट");
  const perMinutes = (list: number[]) => list.map((m) => ({ value: m, label: `${m} ${min}` }));

  return (
    <Card>
      <CardBody className="space-y-6">
        <Switch
          checked={card.enabled}
          disabled={save.isPending}
          onChange={(enabled) => save.mutate({ enabled })}
          label={t("Take bookings", "বুকিং নেওয়া চালু", "बुकिंग लेना चालू")}
          description={
            card.enabled
              ? t(
                  "Clients can book your open hours.",
                  "ক্লায়েন্টরা আপনার খোলা সময় বুক করতে পারবেন।",
                  "क्लाइंट आपका खुला समय बुक कर सकते हैं।",
                )
              : t(
                  "Your calendar is hidden from clients.",
                  "আপনার ক্যালেন্ডার ক্লায়েন্টদের কাছে লুকানো আছে।",
                  "आपका कैलेंडर क्लाइंट से छिपा है।",
                )
          }
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("Fee (₹)", "ফি (₹)", "फ़ीस (₹)")} htmlFor="fee" required>
            <Input
              id="fee"
              type="number"
              inputMode="decimal"
              min={1}
              value={rupees}
              onChange={(e) => setRupees(e.target.value)}
            />
          </Field>
          <Field
            label={t("For how many minutes", "কত মিনিটের জন্য", "कितने मिनट के लिए")}
            htmlFor="block"
            hint={t("In steps of 5", "৫ মিনিটের ধাপে", "5 मिनट के अंतर में")}
            required
          >
            <Input
              id="block"
              type="number"
              inputMode="numeric"
              min={5}
              step={5}
              value={block}
              onChange={(e) => setBlock(e.target.value)}
            />
          </Field>
        </div>

        {valid && (
          <dl className="grid grid-cols-3 gap-3 rounded-xl bg-surface-muted p-4 text-center">
            {[15, 30, 60].map((m) => (
              <div key={m}>
                <dt className="text-sm text-muted-foreground">
                  {m} {min}
                </dt>
                <dd className="font-semibold tabular-nums">
                  {money(Math.round((price * 100 * m) / minutes))}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <Choice
          label={t("A client can cancel within", "ক্লায়েন্ট বাতিল করতে পারবেন", "क्लाइंट रद्द कर सकते हैं")}
          hint={t(
            "Counted from the moment they book.",
            "বুক করার সময় থেকে গোনা হয়।",
            "बुक करने के समय से गिना जाता है।",
          )}
          value={cancelWindow}
          options={perMinutes([15, 30, 45, 60, 120])}
          onChange={setCancelWindow}
        />
        <Choice
          label={t("Rest after each session", "প্রতি সেশনের পর বিরতি", "हर सत्र के बाद विराम")}
          value={buffer}
          options={[
            { value: 0, label: t("None", "নেই", "नहीं") },
            ...perMinutes([5, 10, 15, 20]),
          ]}
          onChange={setBuffer}
        />

        <div className="space-y-4 border-t border-border pt-5">
          <Switch
            checked={followUp}
            onChange={setFollowUp}
            label={t("Free follow-up questions", "বিনামূল্যে ফলো-আপ প্রশ্ন", "मुफ़्त फ़ॉलो-अप सवाल")}
            description={t(
              "After a session the client can ask a few questions about the remedies.",
              "সেশনের পর ক্লায়েন্ট প্রতিকার নিয়ে কয়েকটি প্রশ্ন করতে পারবেন।",
              "सत्र के बाद क्लाइंट उपायों पर कुछ सवाल पूछ सकते हैं।",
            )}
          />
          {followUp && (
            <>
              <Choice
                label={t("Open for", "কত দিন খোলা", "कितने दिन खुला")}
                value={followUpDays}
                options={[3, 5, 7, 10, 14].map((d) => ({
                  value: d,
                  label: `${d} ${t("days", "দিন", "दिन")}`,
                }))}
                onChange={setFollowUpDays}
              />
              <Choice
                label={t("Questions allowed", "কয়টি প্রশ্ন", "कितने सवाल")}
                value={followUpMax}
                options={[1, 2, 3, 5].map((n) => ({ value: n, label: String(n) }))}
                onChange={setFollowUpMax}
              />
            </>
          )}
        </div>

        <div className="space-y-4 border-t border-border pt-5">
          <Switch
            checked={tatkal}
            onChange={setTatkal}
            label={t("Urgent (Tatkal) sessions", "জরুরি (তৎকাল) সেশন", "तत्काल सत्र")}
            description={t(
              "Urgent hours cost more than your usual fee.",
              "জরুরি সময়ের ফি সাধারণ ফি-র চেয়ে বেশি।",
              "तत्काल समय की फ़ीस सामान्य से अधिक होती है।",
            )}
          />
          {tatkal && (
            <Choice
              label={t("Urgent fee", "জরুরি ফি", "तत्काल फ़ीस")}
              value={multiplier}
              options={[1.25, 1.5, 1.75, 2, 2.5, 3].map((m) => ({
                value: m,
                label: valid ? `${m}× · ${money(Math.round(price * 100 * m))}` : `${m}×`,
              }))}
              onChange={setMultiplier}
            />
          )}
        </div>

        <Button
          className="w-full sm:w-auto"
          loading={save.isPending}
          disabled={!valid}
          onClick={() =>
            save.mutate({
              price_paise: Math.round(price * 100),
              block_minutes: minutes,
              cancellation_window_minutes: cancelWindow,
              buffer_minutes: buffer,
              follow_up_enabled: followUp,
              follow_up_window_days: followUpDays,
              follow_up_max_messages: followUpMax,
              tatkal_enabled: tatkal,
              tatkal_default_multiplier: multiplier,
            })
          }
        >
          {t("Save fees", "ফি সেভ করুন", "फ़ीस सहेजें")}
        </Button>
      </CardBody>
    </Card>
  );
}
