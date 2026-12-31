"use client";

import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Plus,
  RefreshCw,
  ScrollText,
  User,
  Video,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { Badge, Button, Card, LoadingBlock } from "@/components/ui";
import { LoadMore } from "@/components/ui/load-more";
import { useCursorList } from "@/hooks/use-cursor-list";
import { purohitApi, type PujaBookingData } from "@/lib/api";
import { istDateTime, usePick } from "@/lib/pick-language";
import { gotraName, pujaName, pujaStatus } from "@/lib/puja-i18n";
import { useAuth } from "@/providers/auth-provider";

export default function MyPujaBookingsPage() {
  const { isSignedIn } = useAuth();
  const { t, language } = usePick();

  const {
    items: bookings,
    isLoading,
    refetch,
    isRefetching: isFetching,
    hasMore,
    isLoadingMore,
    loadMore,
  } = useCursorList<PujaBookingData>({
    queryKey: ["my_puja_bookings"],
    fetchPage: (cursor) => purohitApi.getMyBookingsPage(cursor),
    getId: (b) => b.id,
    enabled: Boolean(isSignedIn),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-white flex items-center gap-2">
            <Flame className="size-6 text-amber-600" />
            <span>{t("My puja bookings", "আমার অনলাইন পূজা বুকিং", "मेरी ऑनलाइन पूजा बुकिंग")}</span>
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            {t("Your past and live pujas, with the link to enter the live video room.", "আপনার সম্পন্ন ও লাইভ পূজার তালিকা এবং লাইভ ভিডিও রুমে ঢোকার লিংক।", "आपकी पूरी हुई और लाइव पूजाएं, और लाइव वीडियो रूम में जाने का लिंक।")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            loading={isFetching}
            className="text-xs"
          >
            <RefreshCw className="size-3.5 mr-1" />
            {t("Refresh", "রিফ্রেশ", "रीफ़्रेश")}
          </Button>

          <Link href="/purohits">
            <Button
              variant="primary"
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
            >
              <Plus className="size-3.5 mr-1" />
              {t("Book a puja", "নতুন পূজা বুক করুন", "नई पूजा बुक करें")}
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock label={t("Loading your bookings...", "আপনার বুকিং আসছে...", "आपकी बुकिंग आ रही हैं...")} />
      ) : bookings.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-stone-300 dark:border-stone-700">
          <Flame className="size-12 text-stone-300 dark:text-stone-700 mx-auto mb-3" />
          <h3 className="text-base font-bold text-stone-800 dark:text-white">
            {t("You have no puja bookings", "আপনার কোনো পূজা বুকিং নেই", "आपकी कोई पूजा बुकिंग नहीं है")}
          </h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
            {t("Book now to do puja and sankalpa with our learned purohits on a 1-on-1 live video.", "আমাদের শাস্ত্রজ্ঞ বৈদিক পুরোহিতদের সাথে সরাসরি ১-অন-১ লাইভ ভিডিওতে পূজা ও সংকল্প গ্রহণ করতে এখনই বুক করুন।", "हमारे शास्त्रज्ञ पुरोहितों के साथ 1-ऑन-1 लाइव वीडियो पर पूजा और संकल्प के लिए अभी बुक करें।")}
          </p>
          <Link href="/purohits">
            <Button variant="primary" size="sm" className="mt-4 bg-amber-600 font-bold text-xs">
              {t("View purohits", "পুরোহিতদের তালিকা দেখুন", "पुरोहितों की सूची देखें")} &rarr;
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((b: PujaBookingData) => {
            const isLive =
              b.status === "awaiting_acceptance" ||
              b.status === "awaiting_payment" ||
              b.status === "confirmed" ||
              b.status === "in_progress";
            const isFailedOrCancelled =
              b.status === "declined" || b.status === "cancelled" || b.status === "expired";
            return (
              <Card
                key={b.id}
                className="p-5 border-2 border-stone-200 dark:border-stone-800 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5 bg-white dark:bg-stone-900"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400">
                      #{b.booking_number}
                    </span>
                    <span className="text-stone-300 dark:text-stone-700">•</span>
                    <span className="text-xs text-stone-500">
                      {istDateTime(b.created_at, language)}
                    </span>
                    <Badge
                      tone="neutral"
                      className={`text-3xs font-bold ${
                        isLive
                          ? "bg-emerald-100 text-emerald-900 border-emerald-300 animate-pulse"
                          : "bg-stone-100 text-stone-600 border-stone-200"
                      }`}
                    >
                      {pujaStatus(b.status, language)}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-white">
                      {pujaName(b.puja_name, language)}
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-stone-300">
                      {t("Purohit:", "পুরোহিত:", "पुरोहित:")} <b>{b.purohit_name}</b> |{" "}
                      {t("Duration:", "সময়কাল:", "अवधि:")} {b.puja_duration_minutes}{" "}
                      {t("minutes", "মিনিট", "मिनट")} | {t("Dakshina:", "দক্ষিণা:", "दक्षिणा:")} ₹{b.amount_inr}
                    </p>
                  </div>

                  {/* Sankalpa detail card */}
                  <div className="p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 text-xs text-amber-950 dark:text-amber-200 flex items-center gap-2 flex-wrap">
                    <ScrollText className="size-3.5 text-amber-600 shrink-0" />
                    <span>{t("Sankalpa name:", "সংকল্প নাম:", "संकल्प नाम:")} <b>{b.sankalpa_name}</b></span>
                    <span>•</span>
                    <span>{t("Gotra:", "গোত্র:", "गोत्र:")} <b>{gotraName(b.sankalpa_gotra, language)}</b></span>
                    {b.sankalpa_wish && (
                      <>
                        <span>•</span>
                        <span className="truncate max-w-[200px]">{t("Wish:", "মনস্কামনা:", "मनोकामना:")} &quot;{b.sankalpa_wish}&quot;</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 w-full md:w-auto">
                  {isLive ? (
                    <Link href={`/purohit-booking/${b.id}/room`} className="w-full md:w-auto">
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-4 shadow-md shadow-emerald-600/20"
                      >
                        <Video className="size-4 mr-1.5" />
                        {b.status === "awaiting_payment"
                          ? t("Pay and enter the room →", "পেমেন্ট করে রুমে ঢুকুন →", "भुगतान करके रूम में जाएं →")
                          : b.status === "awaiting_acceptance"
                          ? t("View request →", "অনুরোধ দেখুন →", "अनुरोध देखें →")
                          : t("Join the live video room →", "লাইভ ভিডিও রুমে যোগ দিন →", "लाइव वीडियो रूम में जुड़ें →")}
                      </Button>
                    </Link>
                  ) : isFailedOrCancelled ? (
                    <Badge tone="neutral" className="bg-rose-50 text-rose-700 border-rose-200 text-xs px-3 py-1.5 font-bold">
                      {b.payment_status === "refunded" ? t("Fully refunded", "সম্পূর্ণ রিফান্ড হয়েছে", "पूरा रिफ़ंड हो गया") : t("Cancelled / expired", "বাতিল / সময়োত্তীর্ণ", "रद्द / समय समाप्त")}
                    </Badge>
                  ) : (
                    <Badge tone="neutral" className="bg-stone-100 text-stone-600 border-stone-200 text-xs px-3 py-1.5 font-bold">
                      <CheckCircle2 className="size-3.5 mr-1 text-emerald-600 inline" />
                      {t("Puja completed", "পূজা সম্পন্ন", "पूजा पूर्ण")}
                    </Badge>
                  )}
                </div>
              </Card>
            );
          })}
          <LoadMore hasMore={hasMore} loading={isLoadingMore} onLoadMore={loadMore} />
        </div>
      )}
    </div>
  );
}
