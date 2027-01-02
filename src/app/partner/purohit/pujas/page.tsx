"use client";

/** The pujas a purohit offers, with their own dakshina. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BookOpenText, Pencil, Plus, Trash2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/partner/page-title";
import { PUROHIT_ME_KEY, useMyPurohitProfile } from "@/components/partner/use-partner-presence";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  ConfirmModal,
  EmptyState,
  Field,
  Input,
  LoadingBlock,
  Modal,
  Select,
  Switch,
  Textarea,
} from "@/components/ui";
import { purohitApi, type PurohitPujaItem } from "@/lib/api";
import { errorText, usePick } from "@/lib/pick-language";
import {
  PUJA_ERRORS,
  pujaDescription,
  pujaName,
  pujaSamagri,
  readyMadePujas,
  savedPujaText,
} from "@/lib/puja-i18n";

function useFailed() {
  const { t, language } = usePick();
  return (reason: unknown) =>
    toast.error(
      errorText(
        reason,
        language,
        PUJA_ERRORS,
        t("Could not save. Please try again.", "সেভ করা যায়নি। আবার চেষ্টা করুন।", "सहेजा नहीं जा सका। कृपया फिर कोशिश करें।"),
      ),
    );
}

export default function PurohitPujasPage() {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const failed = useFailed();
  const { data: profile, error } = useMyPurohitProfile();
  const [editing, setEditing] = React.useState<PurohitPujaItem | "new" | null>(null);
  const [removing, setRemoving] = React.useState<PurohitPujaItem | null>(null);

  const remove = useMutation({
    mutationFn: (id: string) => purohitApi.deleteMyPuja(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PUROHIT_ME_KEY });
      setRemoving(null);
      toast.success(t("Removed", "মুছে ফেলা হয়েছে", "हटाया गया"));
    },
    onError: failed,
  });

  const add = (
    <Button onClick={() => setEditing("new")}>
      <Plus className="size-4" />
      {t("Add a puja", "পূজা যোগ করুন", "पूजा जोड़ें")}
    </Button>
  );

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageTitle
          title={t("My pujas", "আমার পূজা", "मेरी पूजाएं")}
          text={t(
            "You decide the dakshina for each puja.",
            "প্রতিটি পূজার দক্ষিণা আপনিই ঠিক করেন।",
            "हर पूजा की दक्षिणा आप तय करते हैं।",
          )}
        />
        {profile && profile.pujas.length > 0 && add}
      </div>

      {!profile ? (
        error ? (
          <Alert tone="error">{t("Could not load your pujas.", "আপনার পূজা আনা যায়নি।", "आपकी पूजाएं नहीं मिल सकीं।")}</Alert>
        ) : (
          <LoadingBlock />
        )
      ) : profile.pujas.length === 0 ? (
        <EmptyState
          icon={BookOpenText}
          title={t("No puja added yet", "এখনো কোনো পূজা যোগ হয়নি", "अभी कोई पूजा नहीं जोड़ी गई")}
          description={t(
            "Devotees can book you only after you add a puja.",
            "পূজা যোগ করলেই ভক্তরা আপনাকে বুক করতে পারবেন।",
            "पूजा जोड़ने के बाद ही भक्त आपको बुक कर सकेंगे।",
          )}
          action={add}
        />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {profile.pujas.map((puja) => (
            <li key={puja.id}>
              <Card className="h-full">
                <CardBody className="flex h-full flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold">{pujaName(puja.puja_name, language)}</h2>
                    <Badge tone={puja.is_active ? "green" : "neutral"}>
                      {puja.is_active ? t("On", "চালু", "चालू") : t("Off", "বন্ধ", "बंद")}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold">
                    ₹{puja.price_inr.toLocaleString("en-IN")} · {puja.duration_minutes} {t("min", "মিনিট", "मिनट")}
                  </p>
                  {puja.description && (
                    <p className="line-clamp-3 text-sm text-muted-foreground">
                      {pujaDescription(puja.description, language)}
                    </p>
                  )}
                  {puja.samagri_notes && (
                    <p className="text-sm">
                      <b>{t("Samagri", "সামগ্রী", "सामग्री")}:</b> {pujaSamagri(puja.samagri_notes, language)}
                    </p>
                  )}
                  <div className="mt-auto flex gap-2 pt-1">
                    <Button size="sm" variant="secondary" onClick={() => setEditing(puja)}>
                      <Pencil className="size-4" />
                      {t("Edit", "বদলান", "बदलें")}
                    </Button>
                    <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRemoving(puja)}>
                      <Trash2 className="size-4" />
                      {t("Remove", "মুছুন", "हटाएं")}
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <PujaForm
          key={editing === "new" ? "new" : editing.id}
          puja={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmModal
        open={removing !== null}
        onClose={() => setRemoving(null)}
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing.id)}
        title={t("Remove this puja?", "এই পূজা মুছবেন?", "यह पूजा हटाएं?")}
        description={t(
          "Devotees will no longer see it. Past bookings stay.",
          "ভক্তরা এটি আর দেখবেন না। আগের বুকিং থেকে যাবে।",
          "भक्त इसे नहीं देख पाएंगे। पुरानी बुकिंग रहेंगी।",
        )}
        confirmLabel={t("Remove", "মুছুন", "हटाएं")}
      />
    </>
  );
}

function PujaForm({ puja, onClose }: { puja: PurohitPujaItem | null; onClose: () => void }) {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const failed = useFailed();
  // What is saved, in the words this purohit reads.
  const [start] = React.useState({
    name: puja ? pujaName(puja.puja_name, language) : "",
    description: puja ? pujaDescription(puja.description, language) : "",
    samagri: puja?.samagri_notes ? pujaSamagri(puja.samagri_notes, language) : "",
  });
  const [text, setText] = React.useState(start);
  const [minutes, setMinutes] = React.useState(String(puja?.duration_minutes ?? 45));
  const [price, setPrice] = React.useState(puja ? String(puja.price_inr) : "");
  const [active, setActive] = React.useState(puja?.is_active ?? true);
  const ready = readyMadePujas(language);

  const save = useMutation({
    mutationFn: () => {
      const saved = savedPujaText(text, language);
      const body = {
        // Wording that was not touched goes back exactly as it was saved.
        puja_name: puja && text.name === start.name ? puja.puja_name : saved.name,
        description: puja && text.description === start.description ? puja.description : saved.description,
        samagri_notes:
          puja && text.samagri === start.samagri ? (puja.samagri_notes ?? "") : saved.samagri,
        duration_minutes: Number(minutes),
        price_inr: Number(price),
        is_active: active,
      };
      return puja ? purohitApi.updateMyPuja(puja.id, body) : purohitApi.addMyPuja(body);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PUROHIT_ME_KEY });
      toast.success(t("Puja saved", "পূজা সেভ হয়েছে", "पूजा सहेजी गई"));
      onClose();
    },
    onError: failed,
  });

  return (
    <Modal
      open
      onClose={onClose}
      title={puja ? t("Edit puja", "পূজা বদলান", "पूजा बदलें") : t("Add a puja", "পূজা যোগ করুন", "पूजा जोड़ें")}
      footer={
        <Button form="puja-form" type="submit" className="w-full sm:w-auto" loading={save.isPending}>
          {t("Save", "সেভ করুন", "सहेजें")}
        </Button>
      }
    >
      <form
        id="puja-form"
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        {!puja && (
          <Field
            label={t("Start from a ready-made puja", "তৈরি পূজা থেকে শুরু করুন", "तैयार पूजा से शुरू करें")}
            htmlFor="ready"
          >
            <Select
              id="ready"
              defaultValue=""
              onChange={(event) => {
                const chosen = ready[Number(event.target.value)];
                if (event.target.value === "" || !chosen) return;
                setText({ name: chosen.name, description: chosen.description, samagri: chosen.samagri });
                setMinutes(String(chosen.minutes));
                setPrice(String(chosen.price));
              }}
            >
              <option value="">{t("Write my own", "নিজে লিখব", "खुद लिखूंगा")}</option>
              {ready.map((item, i) => (
                <option key={item.name} value={i}>
                  {item.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <Field label={t("Name of the puja", "পূজার নাম", "पूजा का नाम")} htmlFor="name" required>
          <Input
            id="name"
            required
            minLength={2}
            maxLength={150}
            value={text.name}
            onChange={(e) => setText({ ...text, name: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("Dakshina (₹)", "দক্ষিণা (₹)", "दक्षिणा (₹)")} htmlFor="price" required>
            <Input id="price" type="number" inputMode="numeric" required min={1} step="any" value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          <Field label={t("Minutes", "মিনিট", "मिनट")} htmlFor="minutes" required>
            <Input id="minutes" type="number" inputMode="numeric" required min={10} max={480} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          </Field>
        </div>
        <Field label={t("About this puja", "পূজার কথা", "पूजा के बारे में")} htmlFor="description">
          <Textarea
            id="description"
            rows={4}
            maxLength={1000}
            value={text.description}
            onChange={(e) => setText({ ...text, description: e.target.value })}
          />
        </Field>
        <Field
          label={t("Samagri the devotee keeps ready", "ভক্ত যে সামগ্রী তৈরি রাখবেন", "भक्त जो सामग्री तैयार रखें")}
          htmlFor="samagri"
          hint={t("Put a comma between items.", "প্রতিটির মাঝে কমা দিন।", "हर चीज़ के बीच कॉमा लगाएं।")}
        >
          <Textarea
            id="samagri"
            rows={3}
            maxLength={1000}
            value={text.samagri}
            onChange={(e) => setText({ ...text, samagri: e.target.value })}
          />
        </Field>
        <Switch
          checked={active}
          onChange={setActive}
          label={t("Devotees can book this puja", "ভক্তরা এই পূজা বুক করতে পারবেন", "भक्त यह पूजा बुक कर सकते हैं")}
        />
      </form>
    </Modal>
  );
}
