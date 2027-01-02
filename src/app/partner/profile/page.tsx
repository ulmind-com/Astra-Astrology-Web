"use client";

/** The astrologer's own public profile. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";

import { PageTitle } from "@/components/partner/page-title";
import { PictureButtons } from "@/components/partner/profile/picture";
import {
  ASTROLOGER_ME_KEY,
  useAstrologerAvailability,
  useMyAstrologerProfile,
} from "@/components/partner/use-partner-presence";
import {
  Alert,
  Avatar,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  ConfirmModal,
  Field,
  Input,
  LoadingBlock,
  Switch,
  Textarea,
} from "@/components/ui";
import { astrologerApi } from "@/lib/api";
import {
  errorText,
  FOCUS_AREA_NAMES,
  focusAreaName,
  skillName,
  spokenLanguageName,
  usePick,
} from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import { SKILL_LABELS, type AstrologerProfile, type Skill } from "@/types";

const MAX_GALLERY = 12;
const MAX_BYTES = 10 * 1024 * 1024;
const LANGUAGES = [
  "Bengali", "English", "Hindi", "Sanskrit", "Odia", "Assamese", "Maithili", "Gujarati",
  "Marathi", "Punjabi", "Tamil", "Telugu", "Kannada", "Malayalam", "Urdu", "Nepali",
];

function useProfileError() {
  const { t, language } = usePick();
  return (error: unknown) =>
    toast.error(
      errorText(
        error,
        language,
        {},
        t("Could not save. Please try again.", "সেভ করা যায়নি। আবার চেষ্টা করুন।", "सहेजा नहीं जा सका। कृपया फिर कोशिश करें।"),
      ),
    );
}

export default function PartnerProfilePage() {
  const { t } = usePick();
  const { data: profile, error } = useMyAstrologerProfile();
  return (
    <>
      <PageTitle
        title={t("My profile", "আমার প্রোফাইল", "मेरी प्रोफ़ाइल")}
        text={t(
          "This is what clients see before they choose you.",
          "আপনাকে বেছে নেওয়ার আগে ক্লায়েন্টরা এটাই দেখেন।",
          "आपको चुनने से पहले क्लाइंट यही देखते हैं।",
        )}
      />
      {profile ? (
        <Profile key={profile.id} profile={profile} />
      ) : error ? (
        <Alert tone="error">
          {t("Could not load your profile.", "আপনার প্রোফাইল আনা যায়নি।", "आपकी प्रोफ़ाइल नहीं मिल सकी।")}
        </Alert>
      ) : (
        <LoadingBlock />
      )}
    </>
  );
}

function Profile({ profile }: { profile: AstrologerProfile }) {
  const { t } = usePick();
  return (
    <div className="space-y-5">
      {profile.must_change_password && (
        <Alert
          tone="warning"
          title={t("You still use your first password", "আপনি এখনো প্রথম পাসওয়ার্ড ব্যবহার করছেন", "आप अभी भी पहला पासवर्ड इस्तेमाल कर रहे हैं")}
        >
          <Link href="/partner/security" className="font-semibold underline">
            {t("Set your own password", "নিজের পাসওয়ার্ড দিন", "अपना पासवर्ड बनाएं")}
          </Link>
        </Alert>
      )}
      <Availability profile={profile} />
      <Pictures profile={profile} />
      <Details profile={profile} />
      <Link
        href={`/astrologers/${profile.slug}`}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline"
      >
        {t("See your page as clients do", "ক্লায়েন্টরা যেভাবে দেখেন সেভাবে দেখুন", "अपना पेज क्लाइंट की तरह देखें")}
        <ExternalLink className="size-4" />
      </Link>
    </div>
  );
}

function Availability({ profile }: { profile: AstrologerProfile }) {
  const { t } = usePick();
  const showError = useProfileError();
  const change = useAstrologerAvailability();
  const { availability, modes_enabled } = profile;
  const modes = [
    {
      key: "is_available_for_chat",
      mode: "chat",
      label: t("Chat", "চ্যাট", "चैट"),
    },
    {
      key: "is_available_for_call",
      mode: "call",
      label: t("Voice call", "ভয়েস কল", "वॉइस कॉल"),
    },
    {
      key: "is_available_for_video",
      mode: "video",
      label: t("Video call", "ভিডিও কল", "वीडियो कॉल"),
    },
  ] as const;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("What you take", "কী কী নেবেন", "आप क्या लेंगे")}</CardTitle>
      </CardHeader>
      <CardBody className="space-y-4 pt-0">
        {modes.map(({ key, mode, label }) => {
          // Video has to be switched on for the astrologer by the DivinLink team first.
          const locked = mode === "video" && !modes_enabled.includes("video");
          return (
            <Switch
              key={key}
              checked={availability[key] && !locked}
              disabled={change.isPending || locked}
              onChange={(next) => change.mutate({ [key]: next }, { onError: showError })}
              label={label}
              description={
                locked
                  ? t(
                      "Ask the DivinLink team to switch this on.",
                      "এটি চালু করতে DivinLink টিমকে জানান।",
                      "इसे चालू कराने के लिए DivinLink टीम से कहें।",
                    )
                  : undefined
              }
            />
          );
        })}
      </CardBody>
    </Card>
  );
}

function Pictures({ profile }: { profile: AstrologerProfile }) {
  const { t } = usePick();
  const queryClient = useQueryClient();
  const showError = useProfileError();
  const [removing, setRemoving] = React.useState<string | null>(null);

  const change = useMutation({
    mutationFn: ({ run }: { what: string; run: () => Promise<unknown> }) => run(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ASTROLOGER_ME_KEY });
      setRemoving(null);
      toast.success(t("Saved", "সেভ হয়েছে", "सहेजा गया"));
    },
    onError: showError,
  });
  const busy = change.isPending ? change.variables.what : null;

  function pick(what: string, file: File, send: (file: File) => Promise<unknown>) {
    if (!file.type.startsWith("image/") || file.size > MAX_BYTES) {
      toast.error(
        t("Choose a picture under 10 MB.", "10 MB-র কম মাপের ছবি দিন।", "10 MB से छोटी तस्वीर चुनें।"),
      );
      return;
    }
    change.mutate({ what, run: () => send(file) });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Pictures", "ছবি", "तस्वीरें")}</CardTitle>
      </CardHeader>
      <CardBody className="space-y-6 pt-0">
        <div className="flex items-center gap-4">
          <Avatar name={profile.display_name} src={profile.profile_image_url} className="size-20" />
          <div className="space-y-2">
            <p className="font-semibold">{t("Your photo", "আপনার ছবি", "आपकी फ़ोटो")}</p>
            <PictureButtons
              hasPicture={Boolean(profile.profile_image_url)}
              busy={busy === "photo"}
              onPick={(file) => pick("photo", file, astrologerApi.uploadImage)}
              onRemove={() => change.mutate({ what: "photo", run: astrologerApi.removeImage })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="font-semibold">{t("Cover picture", "কভার ছবি", "कवर तस्वीर")}</p>
          <p className="text-sm text-muted-foreground">
            {t("Wide pictures look best, such as 1200 × 480.", "চওড়া ছবি ভালো দেখায়, যেমন 1200 × 480।", "चौड़ी तस्वीर अच्छी लगती है, जैसे 1200 × 480।")}
          </p>
          {profile.banner_image_url && (
            // eslint-disable-next-line @next/next/no-img-element -- uploaded, any size
            <img
              src={profile.banner_image_url}
              alt=""
              className="aspect-[5/2] w-full max-w-xl rounded-xl border border-border object-cover"
            />
          )}
          <PictureButtons
            hasPicture={Boolean(profile.banner_image_url)}
            busy={busy === "banner"}
            onPick={(file) => pick("banner", file, astrologerApi.uploadBanner)}
            onRemove={() => change.mutate({ what: "banner", run: astrologerApi.removeBanner })}
          />
        </div>

        <div className="space-y-2">
          <p className="font-semibold">
            {t("Gallery", "গ্যালারি", "गैलरी")} ({profile.gallery.length}/{MAX_GALLERY})
          </p>
          {profile.gallery.length > 0 && (
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {profile.gallery.map((image) => (
                <li key={image.public_id} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- uploaded, any size */}
                  <img
                    src={image.url}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full rounded-xl border border-border object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setRemoving(image.public_id)}
                    aria-label={t("Remove this picture", "এই ছবি মুছুন", "यह तस्वीर हटाएं")}
                    className="absolute right-1 top-1 flex size-9 items-center justify-center rounded-full bg-surface/90 text-danger shadow-sm"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {profile.gallery.length < MAX_GALLERY && (
            <PictureButtons
              hasPicture={false}
              busy={busy === "gallery"}
              onPick={(file) => pick("gallery", file, astrologerApi.addGalleryImage)}
            />
          )}
        </div>
      </CardBody>
      <ConfirmModal
        open={removing !== null}
        onClose={() => setRemoving(null)}
        loading={busy === "remove"}
        onConfirm={() =>
          removing &&
          change.mutate({ what: "remove", run: () => astrologerApi.removeGalleryImage(removing) })
        }
        title={t("Remove this picture?", "এই ছবি মুছবেন?", "यह तस्वीर हटाएं?")}
        confirmLabel={t("Remove", "মুছুন", "हटाएं")}
      />
    </Card>
  );
}

function Details({ profile }: { profile: AstrologerProfile }) {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const showError = useProfileError();
  const [form, setForm] = React.useState({
    first_name: profile.first_name,
    last_name: profile.last_name ?? "",
    display_name: profile.display_name,
    phone: profile.phone ?? "",
    experience_years: String(profile.experience_years),
    tagline: profile.tagline ?? "",
    bio: profile.bio ?? "",
  });
  const [skills, setSkills] = React.useState<Skill[]>(profile.skills);
  const [languages, setLanguages] = React.useState(profile.languages);
  const [areas, setAreas] = React.useState(profile.specialisations);
  const [qualifications, setQualifications] = React.useState(profile.qualifications);

  const save = useMutation({
    mutationFn: () =>
      astrologerApi.updateMe({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim() || null,
        display_name: form.display_name.trim(),
        phone: form.phone.trim() || null,
        experience_years: Number(form.experience_years || 0),
        tagline: form.tagline.trim() || null,
        bio: form.bio.trim() || null,
        skills,
        languages,
        specialisations: areas,
        qualifications,
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(ASTROLOGER_ME_KEY, updated);
      toast.success(t("Profile saved", "প্রোফাইল সেভ হয়েছে", "प्रोफ़ाइल सहेजी गई"));
    },
    onError: showError,
  });

  const field = (key: keyof typeof form) => ({
    id: key,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((current) => ({ ...current, [key]: e.target.value })),
  });

  return (
    <Card>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <CardHeader>
          <CardTitle>{t("About you", "আপনার পরিচয়", "आपके बारे में")}</CardTitle>
        </CardHeader>
        <CardBody className="space-y-6 pt-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("First name", "নাম", "पहला नाम")} htmlFor="first_name" required>
              <Input {...field("first_name")} required maxLength={60} />
            </Field>
            <Field label={t("Last name", "পদবি", "उपनाम")} htmlFor="last_name">
              <Input {...field("last_name")} maxLength={60} />
            </Field>
            <Field label={t("Name clients see", "ক্লায়েন্টরা যে নাম দেখেন", "क्लाइंट जो नाम देखते हैं")} htmlFor="display_name" required>
              <Input {...field("display_name")} required maxLength={120} />
            </Field>
            <Field label={t("Years of experience", "কত বছরের অভিজ্ঞতা", "कितने साल का अनुभव")} htmlFor="experience_years">
              <Input {...field("experience_years")} type="number" inputMode="numeric" min={0} max={90} />
            </Field>
            <Field label={t("Phone", "ফোন", "फ़ोन")} htmlFor="phone" hint={t("Clients never see this.", "ক্লায়েন্টরা এটি দেখেন না।", "क्लाइंट इसे नहीं देखते।")}>
              <Input {...field("phone")} type="tel" minLength={4} maxLength={20} />
            </Field>
            <Field label={t("Email", "ইমেইল", "ईमेल")} htmlFor="email" hint={t("You sign in with this, so it cannot be changed here.", "এটি দিয়ে সাইন ইন করেন, তাই এখানে বদলানো যায় না।", "इसी से साइन इन करते हैं, इसलिए यहां नहीं बदल सकते।")}>
              <Input id="email" value={profile.email ?? ""} disabled />
            </Field>
          </div>
          <Field label={t("One-line introduction", "এক লাইনে পরিচয়", "एक पंक्ति में परिचय")} htmlFor="tagline">
            <Input {...field("tagline")} maxLength={200} />
          </Field>
          <Field label={t("About you", "আপনার কথা", "अपने बारे में")} htmlFor="bio">
            <Textarea {...field("bio")} rows={6} maxLength={5000} />
          </Field>

          <Chips
            label={t("What you practise", "যা যা বিচার করেন", "आप क्या करते हैं")}
            all={Object.keys(SKILL_LABELS) as Skill[]}
            chosen={skills}
            onChange={setSkills}
            name={(skill) => skillName(skill, language)}
          />
          <Chips
            label={t("Languages you speak", "যে ভাষায় কথা বলেন", "आप कौन सी भाषाएं बोलते हैं")}
            all={LANGUAGES}
            chosen={languages}
            onChange={setLanguages}
            name={(name) => spokenLanguageName(name, language)}
          />
          <Chips
            label={t("Topics you help with", "যে বিষয়ে সাহায্য করেন", "आप किन विषयों में मदद करते हैं")}
            all={FOCUS_AREA_NAMES}
            chosen={areas}
            onChange={setAreas}
            name={(name) => focusAreaName(name, language)}
          />
          <Qualifications items={qualifications} onChange={setQualifications} />

          <Button type="submit" className="w-full sm:w-auto" loading={save.isPending}>
            {t("Save profile", "প্রোফাইল সেভ করুন", "प्रोफ़ाइल सहेजें")}
          </Button>
        </CardBody>
      </form>
    </Card>
  );
}

/** Choices to switch on and off. Anything saved that is not on our list stays and can be removed. */
function Chips<T extends string>({
  label,
  all,
  chosen,
  onChange,
  name,
}: {
  label: string;
  all: T[];
  chosen: T[];
  onChange: (next: T[]) => void;
  name: (value: T) => string;
}) {
  const id = React.useId();
  // Compared by what is shown: older profiles saved the same thing under another spelling.
  const shown = new Map(chosen.map((value) => [name(value), value]));
  for (const value of all) if (!shown.has(name(value))) shown.set(name(value), value);
  return (
    <div>
      <p id={id} className="text-sm font-semibold">
        {label}
      </p>
      <div role="group" aria-labelledby={id} className="mt-2 flex flex-wrap gap-2">
        {[...shown].map(([text, value]) => {
          const on = chosen.includes(value);
          return (
            <button
              key={text}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? chosen.filter((v) => v !== value) : [...chosen, value])}
              className={cn(
                "min-h-10 rounded-full border px-4 text-sm font-medium",
                on
                  ? "border-brand-500 bg-brand-300 text-brand-950"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground",
              )}
            >
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Qualifications({ items, onChange }: { items: string[]; onChange: (next: string[]) => void }) {
  const { t } = usePick();
  const [text, setText] = React.useState("");
  const add = () => {
    const value = text.trim();
    if (value && !items.includes(value)) onChange([...items, value]);
    setText("");
  };
  return (
    <div>
      <Field label={t("Qualifications", "শিক্ষা ও উপাধি", "योग्यताएं")} htmlFor="qualification">
        <div className="flex gap-2">
          <Input
            id="qualification"
            value={text}
            maxLength={120}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
          />
          <Button
            variant="secondary"
            size="icon"
            type="button"
            onClick={add}
            disabled={!text.trim() || items.length >= 30}
            aria-label={t("Add", "যোগ করুন", "जोड़ें")}
          >
            <Plus className="size-4" />
          </Button>
        </div>
      </Field>
      {items.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item} className="flex items-center rounded-full bg-surface-muted pl-3.5 text-sm">
              {item}
              <button
                type="button"
                onClick={() => onChange(items.filter((value) => value !== item))}
                aria-label={`${t("Remove", "মুছুন", "हटाएं")}: ${item}`}
                className="flex size-9 items-center justify-center rounded-full text-muted-foreground hover:text-danger"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
