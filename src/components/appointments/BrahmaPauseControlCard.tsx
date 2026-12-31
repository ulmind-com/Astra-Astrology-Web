"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Clock,
  ShieldAlert,
  CalendarDays,
  Sparkles,
  Info,
  CheckCircle2,
  X,
  PlayCircle,
  PauseCircle,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { Button, Modal } from "@/components/ui";
import { useAuth } from "@/providers/auth-provider";
import { istDateTime, usePick } from "@/lib/pick-language";
import { appointmentApi, astrologerApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { AstrologerProfile } from "@/types";

interface BrahmaPauseOption {
  hours: number;
  label_bn: string;
  label_en: string;
  label_hi: string;
  desc_bn: string;
  desc_en: string;
  desc_hi: string;
}

const PAUSE_OPTIONS: BrahmaPauseOption[] = [
  {
    hours: 0.5,
    label_bn: "৩০ মিনিট",
    label_en: "30 Mins",
    label_hi: "30 मिनट",
    desc_bn: "জরুরি সংক্ষিপ্ত বিরতি",
    desc_en: "Quick emergency break",
    desc_hi: "छोटा आपातकालीन ब्रेक",
  },
  {
    hours: 1,
    label_bn: "১ ঘণ্টা",
    label_en: "1 Hour",
    label_hi: "1 घंटा",
    desc_bn: "সংক্ষিপ্ত জরুরি বিরতি",
    desc_en: "Short emergency",
    desc_hi: "थोड़ी देर का ब्रेक",
  },
  {
    hours: 2,
    label_bn: "২ ঘণ্টা",
    label_en: "2 Hours",
    label_hi: "2 घंटे",
    desc_bn: "ব্যক্তিগত জরুরি কাজ",
    desc_en: "Urgent personal task",
    desc_hi: "ज़रूरी निजी काम",
  },
  {
    hours: 3,
    label_bn: "৩ ঘণ্টা (ডিফল্ট)",
    label_en: "3 Hours (Default)",
    label_hi: "3 घंटे (सामान्य)",
    desc_bn: "স্ট্যান্ডার্ড জরুরি বিরতি",
    desc_en: "Standard pause",
    desc_hi: "सामान्य ब्रेक",
  },
  {
    hours: 4,
    label_bn: "৪ ঘণ্টা",
    label_en: "4 Hours",
    label_hi: "4 घंटे",
    desc_bn: "অর্ধ দিবস / বিশেষ পুজো",
    desc_en: "Half-day break",
    desc_hi: "आधा दिन",
  },
  {
    hours: 6,
    label_bn: "৬ ঘণ্টা",
    label_en: "6 Hours",
    label_hi: "6 घंटे",
    desc_bn: "দীক্ষা বা পুজো অনুষ্ঠান",
    desc_en: "Spiritual rites",
    desc_hi: "पूजा या अनुष्ठान",
  },
  {
    hours: 12,
    label_bn: "১২ ঘণ্টা",
    label_en: "12 Hours",
    label_hi: "12 घंटे",
    desc_bn: "পূর্ণ দিবস স্থগিত",
    desc_en: "Full daytime pause",
    desc_hi: "पूरा दिन",
  },
  {
    hours: 24,
    label_bn: "২৪ ঘণ্টা",
    label_en: "24 Hours",
    label_hi: "24 घंटे",
    desc_bn: "পূর্ণ দিন ও রাত",
    desc_en: "Full day & night",
    desc_hi: "पूरा दिन और रात",
  },
];

export function BrahmaPauseControlCard() {
  const { user } = useAuth();
  const { t, language } = usePick();
  const queryClient = useQueryClient();

  const [openModal, setOpenModal] = React.useState(false);
  const [selectedDuration, setSelectedDuration] = React.useState<number>(3);
  const [pauseReason, setPauseReason] = React.useState("");

  const isAstrologerRole =
    user?.role === "astrologer" ||
    user?.role === "admin" ||
    user?.role === "super_admin";

  const { data: profile, isLoading } = useQuery<AstrologerProfile | null>({
    queryKey: ["astrologer", "me"],
    queryFn: async () => {
      try {
        return await astrologerApi.me();
      } catch (err: any) {
        if (err instanceof ApiError && (err.status === 403 || err.status === 404)) {
          return null;
        }
        throw err;
      }
    },
    enabled: Boolean(isAstrologerRole),
    staleTime: 30 * 1000,
    retry: false,
  });

  const isPaused = Boolean(
    profile?.brahma_pause_until &&
      new Date(profile.brahma_pause_until).getTime() > Date.now()
  );
  const pausedUntil = profile?.brahma_pause_until
    ? istDateTime(profile.brahma_pause_until, language)
    : "";

  const activateMutation = useMutation({
    mutationFn: () =>
      appointmentApi.activateBrahmaPause({
        duration_hours: selectedDuration,
        reason: pauseReason.trim() || null,
      }),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["astrologer", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["appointments", "mine"] });
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
      setOpenModal(false);
      setPauseReason("");
      const untilStr = istDateTime(res.pause_until, language);
      toast.success(
        t(
          `🕊️ Brahma Pause activated until ${untilStr}. ${res.affected_appointments_count} affected client(s) notified with 1-click rescue options.`,
          `🕊️ ব্রহ্মা পজ চালু হয়েছে (${untilStr} পর্যন্ত)। বুকিং থাকা ${res.affected_appointments_count} জন ক্লায়েন্টকে জানানো হয়েছে।`,
          `🕊️ ब्रह्म पॉज़ चालू (${untilStr} तक)। बुकिंग वाले ${res.affected_appointments_count} क्लाइंट को सूचना भेज दी गई है।`,
        )
      );
    },
    onError: (err: any) => {
      toast.error(
        err?.message ||
          (t("Failed to activate Brahma Pause.", "ব্রহ্মা পজ সক্রিয় করতে ব্যর্থ হয়েছে।", "ब्रह्म पॉज़ चालू नहीं हो सका।"))
      );
    },
  });

  const resumeMutation = useMutation({
    mutationFn: () => appointmentApi.resumeBrahmaPause(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["astrologer", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["appointments", "mine"] });
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success(
        t("✅ Brahma Pause ended successfully. Normal schedule restored!", "✅ ব্রহ্মা পজ সমাপ্ত হয়েছে! আপনার নিয়মিত সময়সূচী পুনরায় সক্রিয় করা হয়েছে।", "✅ ब्रह्म पॉज़ समाप्त। आपका सामान्य समय फिर चालू है!")
      );
    },
    onError: (err: any) => {
      toast.error(
        err?.message ||
          (t("Failed to end Brahma Pause.", "বিরতি সমাপ্ত করতে ব্যর্থ হয়েছে।", "ब्रह्म पॉज़ समाप्त नहीं हो सका।"))
      );
    },
  });

  // Non-astrologer devotees do not see astrologer break controls
  if (!isAstrologerRole || (!profile && !isLoading)) {
    return null;
  }

  return (
    <>
      {/* ------------------------------------------------------------- */}
      {/* Active Brahma Pause Banner (Emergency Offline State)          */}
      {/* ------------------------------------------------------------- */}
      {isPaused ? (
        <div className="rounded-2xl sm:rounded-3xl border-2 border-purple-400 bg-gradient-to-r from-purple-100/90 via-amber-50/80 to-purple-100/90 p-4 sm:p-6 shadow-md animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-purple-700 text-white shadow-md">
                <span className="text-xl">🕊️</span>
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-cinzel text-sm sm:text-base font-bold text-purple-950">
                    {t("Brahma Pause Emergency Break is Active", "জরুরি ব্রহ্মা পজ সক্রিয় রয়েছে", "आपातकालीन ब्रह्म पॉज़ चालू है")}
                  </h3>
                  <span className="rounded-full bg-purple-200 border border-purple-300 px-2.5 py-0.5 text-3xs font-black uppercase tracking-wider text-purple-950 animate-pulse">
                    {t("Live Offline", "লাইভ অফলাইন", "लाइव ऑफ़लाइन")}
                  </span>
                </div>

                <p className="text-xs text-purple-900 leading-relaxed font-medium max-w-2xl">
                  {t(
                    `Emergency shield active until ${pausedUntil}. Booked clients have been notified with complimentary 1-click reschedule or 100% refund.`,
                    `${pausedUntil} পর্যন্ত চালু থাকবে। এই সময়ে যাঁদের বুকিং আছে, তাঁদের বিনামূল্যে নতুন সময় অথবা ১০০% ওয়ালেট রিফান্ডের সুযোগ জানানো হয়েছে।`,
                    `${pausedUntil} तक चालू रहेगा। इस समय की बुकिंग वाले क्लाइंट को मुफ़्त नया समय या 100% रिफ़ंड का विकल्प भेजा गया है।`,
                  )}
                  {profile?.brahma_pause_reason ? (
                    <span className="block mt-1 font-semibold text-purple-950">
                      {t("Reason: ", "কারণ: ", "कारण: ")} &ldquo;{profile.brahma_pause_reason}&rdquo;
                    </span>
                  ) : null}
                </p>
              </div>
            </div>

            <Button
              size="sm"
              disabled={resumeMutation.isPending}
              onClick={() => resumeMutation.mutate()}
              className="bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shrink-0 shadow-sm cursor-pointer self-start sm:self-center"
            >
              <PlayCircle className="size-4 mr-1.5" />
              {resumeMutation.isPending
                ? t("Resuming...", "চালু করা হচ্ছে...", "चालू हो रहा है...")
                : t("End Pause & Resume Schedule", "বিরতি শেষ করে শিডিউল চালু করুন", "पॉज़ समाप्त करके समय चालू करें")}
            </Button>
          </div>
        </div>
      ) : (
        /* ----------------------------------------------------------- */
        /* Normal Standby Card (Trigger Button to Activate Break)      */
        /* ----------------------------------------------------------- */
        <div className="rounded-2xl border border-purple-200/90 bg-gradient-to-br from-purple-50/70 via-white to-pink-50/40 p-4 sm:p-5 shadow-xs transition-all">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-xl bg-purple-100 text-purple-700 border border-purple-200 shadow-2xs shrink-0">
                  <PauseCircle className="size-4" />
                </div>

                <h3 className="font-cinzel text-sm sm:text-base font-bold text-stone-900 tracking-tight flex items-center gap-1.5">
                  <span>
                    {t("Brahma Pause & Seeker Auto-Rescue Engine", "ব্রহ্মা পজ ও ক্লায়েন্ট সহায়তা", "ब्रह्म पॉज़ और क्लाइंट सहायता")}
                  </span>
                </h3>

                <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 border border-purple-200 px-2.5 py-0.5 text-3xs font-bold text-purple-900 shadow-2xs">
                  <ShieldAlert className="size-3 text-purple-600" />
                  <span>{t("Emergency Break Control", "জরুরি বিরতি", "आपातकालीन ब्रेक")}</span>
                </span>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed max-w-2xl">
                {t("Activate an emergency pause from 30 mins up to 24 hours. Impacted clients are automatically shielded and offered 1-click complimentary rescheduling or 100% instant wallet refund.", "৩০ মিনিট থেকে ২৪ ঘণ্টা পর্যন্ত জরুরি বিরতি নিন। এই সময়ে যাঁদের বুকিং আছে, তাঁরা নিজে থেকেই বিনামূল্যে নতুন সময় অথবা ১০০% ওয়ালেট রিফান্ডের সুযোগ পাবেন।", "30 मिनट से 24 घंटे तक का आपातकालीन ब्रेक लें। इस समय की बुकिंग वाले क्लाइंट को अपने आप मुफ़्त नया समय या 100% वॉलेट रिफ़ंड का विकल्प मिलता है।")}
              </p>
            </div>

            <Button
              size="sm"
              onClick={() => setOpenModal(true)}
              className="bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shrink-0 shadow-xs cursor-pointer self-start sm:self-center"
            >
              <PauseCircle className="size-4 mr-1.5" />
              <span>{t("🚨 Activate Brahma Pause", "🚨 ব্রহ্মা পজ চালু করুন", "🚨 ब्रह्म पॉज़ चालू करें")}</span>
            </Button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* Brahma Pause Modal (Duration & Reason Selector)               */}
      {/* ------------------------------------------------------------- */}
      {openModal && (
        <Modal
          open={openModal}
          onClose={() => setOpenModal(false)}
          title={
            t("🚨 Activate Brahma Pause (Emergency Break)", "🚨 ব্রহ্মা পজ চালু করুন (জরুরি বিরতি)", "🚨 ब्रह्म पॉज़ चालू करें (आपातकालीन ब्रेक)")
          }
        >
          <div className="space-y-4 py-1 text-xs">
            <p className="text-stone-600 leading-relaxed">
              {t("Select the emergency pause duration. Your live status will go offline and impacted seekers will automatically receive complimentary rescue options.", "জরুরি পরিস্থিতিতে আপনার সেশন স্থগিত রাখতে সময় বেছে নিন। এই সময়ে আপনার লাইভ কল অফলাইনে চলে যাবে এবং বুকড ক্লায়েন্টদের স্বয়ংক্রিয়ভাবে বিকল্প অপশন পাঠানো হবে।", "ब्रेक की अवधि चुनें। आप लाइव से ऑफ़लाइन हो जाएंगे और इस समय की बुकिंग वाले क्लाइंट को अपने आप विकल्प भेजे जाएंगे।")}
            </p>

            {/* Duration Selector */}
            <div>
              <label className="block text-2xs font-bold text-stone-800 mb-2">
                {t("Select Pause Duration *", "বিরতির সময়কাল নির্বাচন করুন *", "ब्रेक की अवधि चुनें *")}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PAUSE_OPTIONS.map((opt) => {
                  const isSelected = selectedDuration === opt.hours;
                  return (
                    <button
                      key={opt.hours}
                      type="button"
                      onClick={() => setSelectedDuration(opt.hours)}
                      className={`rounded-xl p-2.5 text-center transition-all border cursor-pointer ${
                        isSelected
                          ? "bg-purple-50 border-purple-500 ring-2 ring-purple-500/20 text-purple-950 font-bold"
                          : "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100"
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {t(opt.label_en, opt.label_bn, opt.label_hi)}
                      </p>
                      <p className="text-3xs text-stone-500 mt-0.5">
                        {t(opt.desc_en, opt.desc_bn, opt.desc_hi)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reason Textarea */}
            <div>
              <label className="block text-2xs font-bold text-stone-800 mb-1">
                {t("Reason / Note for Clients (Optional)", "কারণ বা ক্লায়েন্টের জন্য বার্তা (ঐচ্ছিক)", "कारण या क्लाइंट के लिए संदेश (वैकल्पिक)")}
              </label>
              <textarea
                rows={2}
                placeholder={
                  t("e.g. Unforeseen personal emergency / Sacred temple rites", "যেমন: জরুরি পারিবারিক পরিস্থিতি / বিশেষ মন্দির পূজা ও সাধনা", "जैसे: अचानक पारिवारिक ज़रूरत / मंदिर में विशेष पूजा")
                }
                value={pauseReason}
                onChange={(e) => setPauseReason(e.target.value)}
                maxLength={200}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
              <p className="text-3xs text-stone-400 text-right mt-0.5">
                {pauseReason.length}/200
              </p>
            </div>

            {/* Auto-Rescue Explanatory Box */}
            <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-3 space-y-1.5 text-amber-950">
              <div className="flex items-center gap-1.5 font-bold text-xs text-amber-900">
                <Sparkles className="size-3.5 text-amber-600 shrink-0" />
                <span>
                  {t("Client Auto-Rescue Protocol:", "ক্লায়েন্টের জন্য কী হবে:", "क्लाइंट के लिए क्या होगा:")}
                </span>
              </div>
              <ul className="text-2xs space-y-1 list-disc pl-4 text-stone-700">
                <li>
                  {t("Affected clients instantly receive an email and in-app notification.", "বুকড ক্লায়েন্টদের তৎক্ষণাৎ ইমেইল ও রিয়েলটাইম নোটিফিকেশন পাঠানো হবে।", "प्रभावित क्लाइंट को तुरंत ईमेल और नोटिफ़िकेशन मिलेगा।")}
                </li>
                <li>
                  {t("Clients can shift to another slot for free with 1-click reschedule.", "তারা ১-ক্লিকে অন্য যেকোনো উন্মুক্ত স্লটে ফ্রিতে রিশিডিউল করতে পারবেন।", "वे एक क्लिक से मुफ़्त में दूसरा समय चुन सकेंगे।")}
                </li>
                <li>
                  {t("Or receive a 100% instant full refund back to their wallet balance.", "অথবা তাৎক্ষণিক ১০০% রিফান্ড গ্রহণ করে ওয়ালেটে কয়েন ফেরত নিতে পারবেন।", "या पूरी राशि तुरंत अपने वॉलेट में वापस ले सकेंगे।")}
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-100">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpenModal(false)}
                disabled={activateMutation.isPending}
              >
                {t("Cancel", "বাতিল", "रद्द करें")}
              </Button>
              <Button
                size="sm"
                disabled={activateMutation.isPending}
                onClick={() => activateMutation.mutate()}
                className="bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-xs"
              >
                {activateMutation.isPending
                  ? t("Activating...", "সক্রিয় করা হচ্ছে...", "चालू हो रहा है...")
                  : t("Confirm & Activate", "ব্রহ্মা পজ নিশ্চিত করুন", "पुष्टि करके चालू करें")}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
