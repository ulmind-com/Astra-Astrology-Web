"use client";

/** The purohit's desk: online or not, what is waiting right now, and how things stand. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Flame } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { PageTitle } from "@/components/partner/page-title";
import { PictureButtons } from "@/components/partner/profile/picture";
import { isOpenPuja, PujaBookingCard } from "@/components/partner/purohit/puja-booking-card";
import { usePujaBookings } from "@/components/partner/purohit/use-puja-bookings";
import {
  PUROHIT_ME_KEY,
  useMyPurohitProfile,
  usePartnerPresence,
} from "@/components/partner/use-partner-presence";
import {
  Alert,
  Avatar,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
  LoadingBlock,
  Switch,
} from "@/components/ui";
import { purohitApi } from "@/lib/api";
import { errorText, spokenLanguageList, usePick } from "@/lib/pick-language";
import { PUJA_ERRORS, purohitTitle } from "@/lib/puja-i18n";

export default function PurohitDeskPage() {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const { data: profile, error } = useMyPurohitProfile();
  const presence = usePartnerPresence("purohit");
  const bookings = usePujaBookings();
  const open = bookings.items.filter(isOpenPuja);

  const failed = (reason: unknown) =>
    toast.error(
      errorText(
        reason,
        language,
        PUJA_ERRORS,
        t("Could not save. Please try again.", "সেভ করা যায়নি। আবার চেষ্টা করুন।", "सहेजा नहीं जा सका। कृपया फिर कोशिश करें।"),
      ),
    );
  const photo = useMutation({
    mutationFn: purohitApi.uploadMyAvatar,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PUROHIT_ME_KEY });
      toast.success(t("Photo saved", "ছবি সেভ হয়েছে", "फ़ोटो सहेजी गई"));
    },
    onError: failed,
  });

  if (!profile) {
    return error ? (
      <Alert tone="error">
        {t("Could not load your desk.", "আপনার ডেস্ক আনা যায়নি।", "आपका डेस्क नहीं मिल सका।")}
      </Alert>
    ) : (
      <LoadingBlock />
    );
  }

  const done = profile.total_pujas_performed;
  const facts = [
    { label: t("Pujas you offer", "যত পূজা করান", "आपकी पूजाएं"), value: profile.pujas.filter((p) => p.is_active).length, href: "/partner/purohit/pujas" },
    { label: t("Pujas completed", "সম্পন্ন পূজা", "पूर्ण पूजाएं"), value: done, href: "/partner/purohit/bookings" },
    // A new profile starts with a made-up 5.0, so a rating shows only after a real puja.
    { label: t("Rating", "রেটিং", "रेटिंग"), value: done > 0 && profile.rating > 0 ? `${profile.rating.toFixed(1)} ★` : "-" },
  ];

  return (
    <>
      <PageTitle
        title={`${t("Namaskar", "নমস্কার", "नमस्कार")}, ${profile.display_name}`}
      />
      <div className="space-y-5">
        <Card>
          <CardBody>
            <Switch
              checked={profile.is_online}
              disabled={presence.change.isPending}
              onChange={(next) => presence.change.mutate(next, { onError: failed })}
              label={
                profile.is_busy
                  ? t("You are in a puja now", "আপনি এখন একটি পূজায় আছেন", "आप अभी एक पूजा में हैं")
                  : profile.is_online
                    ? t("You are online", "আপনি অনলাইন", "आप ऑनलाइन हैं")
                    : t("You are offline", "আপনি অফলাইন", "आप ऑफ़लाइन हैं")
              }
              description={
                profile.is_online
                  ? t(
                      "Devotees can ask for a puja now. Keep this page open to hear the ring.",
                      "ভক্তরা এখনই পূজার অনুরোধ পাঠাতে পারেন। রিং শুনতে এই পেজ খোলা রাখুন।",
                      "भक्त अभी पूजा का अनुरोध भेज सकते हैं। घंटी सुनने के लिए यह पेज खुला रखें।",
                    )
                  : t(
                      "Switch on to take live pujas.",
                      "লাইভ পূজা নিতে এটি চালু করুন।",
                      "लाइव पूजा लेने के लिए इसे चालू करें।",
                    )
              }
            />
          </CardBody>
        </Card>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t("Right now", "এই মুহূর্তে", "अभी")}</h2>
          {bookings.isLoading ? (
            <LoadingBlock />
          ) : open.length === 0 ? (
            <EmptyState
              icon={Flame}
              title={t("No puja is waiting", "কোনো পূজা অপেক্ষায় নেই", "कोई पूजा प्रतीक्षा में नहीं है")}
            />
          ) : (
            open.map((booking) => <PujaBookingCard key={booking.id} booking={booking} />)
          )}
        </section>

        <ul className="grid grid-cols-3 gap-3">
          {facts.map(({ label, value, href }) => {
            const body = (
              <>
                <span className="block text-2xl font-bold tabular-nums">{value}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{label}</span>
              </>
            );
            const box = "block h-full rounded-2xl border border-border bg-surface p-4";
            return (
              <li key={label}>
                {href ? (
                  <Link href={href} className={`${box} hover:bg-surface-muted`}>
                    {body}
                  </Link>
                ) : (
                  <div className={box}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>

        <Card>
          <CardHeader>
            <CardTitle>{t("What devotees see", "ভক্তরা যা দেখেন", "भक्त क्या देखते हैं")}</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4 pt-0">
            <div className="flex items-center gap-4">
              <Avatar name={profile.display_name} src={profile.avatar_url} className="size-20" />
              <div className="min-w-0 space-y-2">
                <p className="font-semibold">{purohitTitle(profile.title, language)}</p>
                <PictureButtons
                  hasPicture={Boolean(profile.avatar_url)}
                  busy={photo.isPending}
                  onPick={(file) => {
                    if (file.type.startsWith("image/") && file.size <= 10 * 1024 * 1024) photo.mutate(file);
                    else toast.error(t("Choose a picture under 10 MB.", "10 MB-র কম মাপের ছবি দিন।", "10 MB से छोटी तस्वीर चुनें।"));
                  }}
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {profile.experience_years} {t("years of experience", "বছরের অভিজ্ঞতা", "साल का अनुभव")}
              {profile.languages.length > 0 && ` · ${spokenLanguageList(profile.languages, language)}`}
            </p>
            {profile.bio && <p className="whitespace-pre-wrap text-sm leading-relaxed">{profile.bio}</p>}
            <p className="text-sm text-muted-foreground">
              {t(
                "To change your name, title or introduction, write to the DivinLink team.",
                "নাম, উপাধি বা পরিচয় বদলাতে DivinLink টিমকে জানান।",
                "नाम, उपाधि या परिचय बदलने के लिए DivinLink टीम को लिखें।",
              )}
            </p>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
