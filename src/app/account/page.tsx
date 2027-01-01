"use client";

import { Camera, Check, Globe, ImageIcon, Languages, Sparkles, Trash2, Package, ArrowRight, ShieldAlert } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { useLanguage, AVAILABLE_LANGUAGES, type LanguageOption } from "@/providers/language-provider";

import {
  Alert,
  Avatar,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  Input,
  LoadingBlock,
  Select,
  Switch,
} from "@/components/ui";
import { useProfile, useUpdateProfile, PROFILE_KEY } from "@/hooks/use-profile";
import { astrologerApi, userApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { GENDER_LABELS, MARITAL_LABELS, type Gender, type MaritalStatus } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { pick } from "@/lib/pick-language";

export default function ProfilePage() {
  const { data: profile, isLoading, error } = useProfile();
  const queryClient = useQueryClient();
  const update = useUpdateProfile({ successMessage: "Profile updated." });
  const { language, setLanguage } = useLanguage();
  const [form, setForm] = React.useState({
    first_name: "",
    middle_name: "",
    last_name: "",
    phone: "",
    gender: "undisclosed" as Gender,
    marital_status: "undisclosed" as MaritalStatus,
    occupation: "",
    language: "en",
  });
  const [uploading, setUploading] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const bannerFileRef = React.useRef<HTMLInputElement>(null);

  const isAstrologer = profile?.role === "astrologer";
  const { data: astroProfile } = useQuery({
    queryKey: ["astrologer", "me"],
    queryFn: () => astrologerApi.me(),
    enabled: Boolean(isAstrologer),
  });

  const uploadBannerMutation = useMutation({
    mutationFn: (file: File) => astrologerApi.uploadBanner(file),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["astrologer", "me"] });
      toast.success("Profile card banner updated!");
    },
    onError: (err: any) => toast.error(err?.message || "Failed to upload card banner"),
  });

  const removeBannerMutation = useMutation({
    mutationFn: () => astrologerApi.removeBanner(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["astrologer", "me"] });
      toast.success("Profile card banner removed.");
    },
    onError: (err: any) => toast.error(err?.message || "Failed to remove card banner"),
  });

  // Fill the form once the profile arrives, and again if it is refetched.
  React.useEffect(() => {
    if (!profile) return;
    setForm({
      first_name: profile.first_name,
      middle_name: profile.middle_name ?? "",
      last_name: profile.last_name ?? "",
      phone: profile.phone ?? "",
      gender: profile.gender,
      marital_status: profile.marital_status,
      occupation: profile.occupation ?? "",
      language: profile.language || language || "en",
    });
  }, [profile, language]);

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    update.mutate({
      first_name: form.first_name,
      // An empty box means "remove this", which the API spells as null.
      middle_name: form.middle_name.trim() || null,
      last_name: form.last_name.trim() || null,
      phone: form.phone.trim() || null,
      gender: form.gender,
      marital_status: form.marital_status,
      occupation: form.occupation.trim() || null,
      language: form.language,
    });
    if (form.language !== language && (form.language === "bn" || form.language === "en" || form.language === "hi")) {
      void setLanguage(form.language as any, { silent: true });
    }
  }

  async function onPickAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const updated = await userApi.uploadAvatar(file);
      queryClient.setQueryData(PROFILE_KEY, updated);
      toast.success("Profile picture updated.");
    } catch (caught) {
      toast.error((caught as ApiError).message);
    } finally {
      setUploading(false);
      // Reset, so picking the same file again still fires a change event.
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function removeAvatar() {
    setUploading(true);
    try {
      const updated = await userApi.removeAvatar();
      queryClient.setQueryData(PROFILE_KEY, updated);
      toast.success("Profile picture removed.");
    } catch (caught) {
      toast.error((caught as ApiError).message);
    } finally {
      setUploading(false);
    }
  }

  if (isLoading) return <LoadingBlock label="Loading your profile…" />;
  if (error) return <Alert tone="error">{(error as ApiError).message}</Alert>;
  if (!profile) return null;

  const fieldErrors = (update.error as ApiError | null)?.fieldErrors ?? {};

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          How you appear across DivinLink.
        </p>
      </header>

      {/* ------------------------------------------------------- picture */}
      <Card>
        <CardBody className="flex items-start gap-3.5 sm:gap-5">
          <div className="relative shrink-0">
            <Avatar src={profile.avatar_url} name={profile.full_name} size="lg" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground text-base sm:text-lg truncate">{profile.full_name}</p>
            <p className="truncate text-xs sm:text-sm text-muted-foreground mt-0.5">{profile.email}</p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPickAvatar}
              />
              <Button
                variant="secondary"
                size="sm"
                loading={uploading}
                onClick={() => fileRef.current?.click()}
                className="h-8 sm:h-9 px-3 text-xs sm:text-sm"
              >
                <Camera className="size-3.5" />
                {profile.avatar_url ? "Change picture" : "Upload picture"}
              </Button>

              {profile.avatar_url && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={uploading}
                  onClick={removeAvatar}
                  className="text-danger hover:bg-danger/15 h-8 sm:h-9 px-2.5 text-xs sm:text-sm"
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </Button>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Quick Orders Tracker Banner */}
      <div className="rounded-2xl border border-amber-300/80 bg-linear-to-r from-amber-50 via-white to-stone-50 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Package className="size-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
              <span>{language === "bn" ? "প্রতিকার সামগ্রী ও লাইভ ট্র্যাকার" : language === "hi" ? "उपाय सामग्री के ऑर्डर और लाइव ट्रैकर" : "Remedy Orders & Live Vedic Tracker"}</span>
              <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                ● LIVE
              </span>
            </h3>
            <p className="text-xs text-stone-500">
              {language === "bn"
                ? "কাশীর বিশ্বনাথ ঘাটে সংকল্পের অগ্রগতি ও এয়ার কার্গো ডেলিভারি ট্র্যাক করুন"
                : language === "hi" ? "संकल्प की प्रगति और डिलीवरी ट्रैक करें" : "Track Kashi Vishwanath Pran-Pratishtha, express air cargo & doorstep delivery"}
            </p>
          </div>
        </div>

        <Link
          href="/account/orders"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs shrink-0"
        >
          <span>{language === "bn" ? "আমার অর্ডার দেখুন" : language === "hi" ? "मेरे ऑर्डर देखें" : "Track My Orders"}</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Saved PDF Reports Card */}
      <div className="rounded-2xl border border-amber-300/80 bg-linear-to-r from-[#fff8ec] via-white to-amber-50/40 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-amber-950 text-amber-200 flex items-center justify-center shrink-0 shadow-xs">
            <Sparkles className="size-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-stone-900">
              {language === "bn"
                ? "সেভ করা জ্যোতিষ PDF রিপোর্ট (Saved Reports)"
                : language === "hi"
                  ? "सेव की गई ज्योतिष रिपोर्ट्स (Saved Reports)"
                  : "Saved Vedic Reports"}
            </h3>
            <p className="text-xs text-stone-500">
              {language === "bn"
                ? "আপনার কেনা কুণ্ডলী, লাল কিতাব, মিলন ও বর্ষফল রিপোর্ট যেকোনো সময় দেখুন ও PDF ডাউনলোড করুন"
                : language === "hi"
                  ? "अपनी खरीदी हुई कुंडली, लाल किताब, मिलान और वर्षफल रिपोर्ट कभी भी देखें और डाउनलोड करें"
                  : "View your purchased Kundli, Lal Kitab, Milan & Varshphal reports anytime or download PDF"}
            </p>
          </div>
        </div>

        <Link
          href="/account/reports"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-950 hover:bg-amber-900 text-white text-xs font-bold transition-all shadow-xs shrink-0"
        >
          <span>{language === "bn" ? "রিপোর্ট দেখুন" : language === "hi" ? "रिपोर्ट देखें" : "Open Saved Reports"}</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Astrologer Blocked Seekers Quick Card */}
      {profile.role === "astrologer" && (
        <div className="rounded-2xl border border-red-300/80 bg-linear-to-r from-red-50 via-white to-stone-50 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <ShieldAlert className="size-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                <span>{language === "bn" ? "অবরুদ্ধ ক্লায়েন্টদের তালিকা" : language === "hi" ? "ब्लॉक किए गए ग्राहकों की सूची" : "Blocked Seekers & Blacklist"}</span>
                <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-300">
                  Trust & Safety
                </span>
              </h3>
              <p className="text-xs text-stone-500">
                {language === "bn"
                  ? "যেসব ক্লায়েন্টকে আপনি অশালীন আচরণের জন্য রেড-ফ্ল্যাগ বা অবরুদ্ধ করেছেন তাদের পরিচালনা করুন"
                  : language === "hi" ? "जिन ग्राहकों को आपने ब्लॉक किया है उन्हें देखें, या गलती से ब्लॉक हुए लोगों को अनब्लॉक करें" : "Review seekers blocked from scheduling with you or unblock mistakenly flagged accounts"}
              </p>
            </div>
          </div>

          <Link
            href="/account/appointments?tab=blacklist"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-xs shrink-0"
          >
            <span>{language === "bn" ? "ব্ল্যাকলিস্ট দেখুন" : language === "hi" ? "सूची देखें" : "Manage Blacklist"}</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}

      {/* Astrologer Profile Card Banner Upload & Removal */}
      {profile.role === "astrologer" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="size-4 text-amber-600" />
              <span>{language === "bn" ? "ডিরেক্টরি কার্ড ব্যানার" : language === "hi" ? "ज्योतिषी सूची का कार्ड बैनर" : "Astrologer Directory Card Banner"}</span>
            </CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            {astroProfile?.banner_image_url ? (
              <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-amber-200/80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={astroProfile.banner_image_url}
                  alt="Astrologer card banner"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex h-24 items-center justify-center rounded-2xl border border-dashed border-border bg-surface-muted text-xs text-muted-foreground">
                {language === "bn"
                  ? "এখনও কোনো কাস্টম কার্ড ব্যানার আপলোড করা হয়নি"
                  : language === "hi" ? "अभी कोई कार्ड बैनर अपलोड नहीं किया गया है" : "No custom card banner uploaded yet (using celestial gradient fallback)"}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={bannerFileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadBannerMutation.mutate(file);
                  e.target.value = "";
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                loading={uploadBannerMutation.isPending}
                onClick={() => bannerFileRef.current?.click()}
                className="gap-1.5"
              >
                <Camera className="size-3.5" />
                {astroProfile?.banner_image_url ? "Replace Banner" : "Upload Card Banner"}
              </Button>
              {astroProfile?.banner_image_url && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  loading={removeBannerMutation.isPending}
                  onClick={() => removeBannerMutation.mutate()}
                  className="text-danger hover:bg-danger/10 gap-1.5"
                >
                  <Trash2 className="size-3.5" />
                  Remove Banner
                </Button>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {/* --------------------------------------------------------- details */}
      <form onSubmit={onSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Your details</CardTitle>
          </CardHeader>

          <CardBody className="grid grid-cols-1 gap-4 pt-0 sm:grid-cols-2">
            <Field label="First name" htmlFor="first_name" required error={fieldErrors.first_name}>
              <Input
                id="first_name"
                required
                value={form.first_name}
                invalid={Boolean(fieldErrors.first_name)}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              />
            </Field>

            <Field label="Middle name" htmlFor="middle_name" error={fieldErrors.middle_name}>
              <Input
                id="middle_name"
                value={form.middle_name}
                onChange={(e) => setForm({ ...form, middle_name: e.target.value })}
              />
            </Field>

            <Field label="Last name" htmlFor="last_name" error={fieldErrors.last_name}>
              <Input
                id="last_name"
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              />
            </Field>

            <Field
              label="Phone"
              htmlFor="phone"
              error={fieldErrors.phone}
              hint={
                profile.phone && !profile.is_phone_verified
                  ? "Not verified yet"
                  : "Digits only — we strip the rest"
              }
            >
              <Input
                id="phone"
                type="tel"
                value={form.phone}
                invalid={Boolean(fieldErrors.phone)}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="98300 12345"
              />
            </Field>

            <Field label="Gender" htmlFor="gender">
              <Select
                id="gender"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
              >
                {Object.entries(GENDER_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Marital status" htmlFor="marital_status">
              <Select
                id="marital_status"
                value={form.marital_status}
                onChange={(e) =>
                  setForm({ ...form, marital_status: e.target.value as MaritalStatus })
                }
              >
                {Object.entries(MARITAL_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Occupation"
              htmlFor="occupation"
              className="sm:col-span-2"
              error={fieldErrors.occupation}
            >
              <Input
                id="occupation"
                value={form.occupation}
                onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                placeholder="Software engineer"
              />
            </Field>

            <Field label="Preferred Language" htmlFor="language" className="sm:col-span-2" hint="Central language for Kundli, Numerology, Vastu, Palm, AI readings & horoscopes.">
              <Select
                id="language"
                value={form.language}
                onChange={(e) => {
                  const val = e.target.value as "bn" | "en" | "hi";
                  setForm({ ...form, language: val });
                  void setLanguage(val);
                }}
              >
                {AVAILABLE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flagSymbol} {l.nameNative} ({l.nameEn})
                  </option>
                ))}
              </Select>
            </Field>

            <div className="sm:col-span-2">
              <Field label="Email" hint="Your sign-in address — it cannot be changed here.">
                <Input value={profile.email} disabled readOnly />
              </Field>
            </div>
          </CardBody>

          <CardFooter className="justify-end">
            <Button type="submit" loading={update.isPending} className="w-full sm:w-auto h-11 sm:h-10 text-base sm:text-sm">
              Save changes
            </Button>
          </CardFooter>
        </Card>
      </form>

      {/* --------------------------------------------------- language preference */}
      <LanguagePreferenceCard />

      {/* --------------------------------------------------- notifications */}
      <NotificationCard />
    </div>
  );
}

function NotificationCard() {
  const { data: profile } = useProfile();
  const update = useUpdateProfile({ successMessage: "Notification preferences saved." });

  if (!profile) return null;
  const prefs = profile.notifications;

  const toggle = (key: keyof typeof prefs) => (next: boolean) =>
    update.mutate({ notifications: { ...prefs, [key]: next } });

  const ROWS: { key: keyof typeof prefs; label: string; description: string }[] = [
    { key: "push", label: "Push", description: "Alerts on your phone" },
    { key: "email", label: "Email", description: "Receipts and account notices" },
    { key: "sms", label: "SMS", description: "Text messages" },
    { key: "whatsapp", label: "WhatsApp", description: "Messages on WhatsApp" },
    {
      key: "daily_horoscope",
      label: "Daily horoscope",
      description: "Your reading, every morning",
    },
    {
      key: "remedy_reminders",
      label: "Remedy reminders",
      description: "Nudges for mantras and fasting days",
    },
    { key: "marketing", label: "Offers", description: "Discounts and campaigns" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
      </CardHeader>
      <CardBody className="divide-y divide-border/60 pt-0">
        {ROWS.map((row) => (
          <div key={row.key} className="py-3 first:pt-0 last:pb-0">
            <Switch
              checked={prefs[row.key]}
              onChange={toggle(row.key)}
              disabled={update.isPending}
              label={row.label}
              description={row.description}
            />
          </div>
        ))}
      </CardBody>
    </Card>
  );
}

function LanguagePreferenceCard() {
  const { language, setLanguage } = useLanguage();

  return (
    <Card className="border-primary/20 shadow-sm overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/40 bg-muted/20">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Languages className="size-5" />
            </div>
            <div>
              <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                {pick(language, "Preferred Language", "পছন্দের ভাষা", "पसंदीदा भाषा")}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {pick(language, "All astrology tools, readings, charts and reports will open in this language.", "সব জ্যোতিষ টুল, ফলাফল, ছক ও রিপোর্ট এই ভাষায় খুলবে।", "सभी ज्योतिष टूल, फलादेश, चार्ट और रिपोर्ट इसी भाषा में खुलेंगे।")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/15 text-primary tracking-wide">
              {AVAILABLE_LANGUAGES.find((l) => l.code === language)?.nameNative || language}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardBody className="pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {AVAILABLE_LANGUAGES.map((item) => {
            const isSelected = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => void setLanguage(item.code)}
                className={`relative flex flex-col items-start p-4 rounded-xl border text-left press transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary/5 ring-2 ring-primary/25 shadow-sm"
                    : "border-border/60 hover:border-primary/40 hover:bg-muted/30"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xl" role="img" aria-label={item.nameEn}>
                      {item.flagSymbol}
                    </span>
                    <span className="font-semibold text-foreground text-sm">
                      {item.nameNative}
                    </span>
                  </div>
                  {isSelected ? (
                    <span className="size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                      <Check className="size-3 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="size-5 rounded-full border border-border/80 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground font-medium">
                  {item.nameEn} • {item.taglineNative}
                </p>
                <span className="mt-2 text-2xs text-muted-foreground/85 line-clamp-1">
                  {item.taglineEn}
                </span>
              </button>
            );
          })}
        </div>
      </CardBody>
    </Card>
  );
}
