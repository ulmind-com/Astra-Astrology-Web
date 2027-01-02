"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CalendarDays,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  Flame,
  Gem,
  Lock,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Video,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import {
  Avatar,
  Badge,
  Button,
  ConfirmModal,
  EmptyState,
  LoadingBlock,
  Modal,
} from "@/components/ui";
import { appointmentApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import {
  APPOINTMENT_ERRORS,
  errorText,
  istDate,
  istTime,
  usePick,
  type PickText,
} from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import type { Appointment, AppointmentStatus, VedicPrescription } from "@/types";
import { GoogleCalendarIntegrationCard } from "@/components/appointments/GoogleCalendarIntegrationCard";
import { AuspiciousDaySurgeCard } from "@/components/appointments/AuspiciousDaySurgeCard";
import { BrahmaPauseControlCard } from "@/components/appointments/BrahmaPauseControlCard";
import { BTRLifeEventsModal } from "@/components/appointments/BTRLifeEventsModal";
import { RequestBTRModal } from "@/components/appointments/RequestBTRModal";
import { PrivateLinksManager } from "@/components/appointments/PrivateLinksManager";
import { BlockedSeekersCard } from "@/components/appointments/BlockedSeekersCard";
import { useAuth } from "@/providers/auth-provider";

const KEY = ["appointments", "mine"] as const;

function rupees(paise: number): string {
  return (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

const PILLAR_LABELS: Record<string, { bn: string; hi: string; en: string; icon: string }> = {
  career_wealth: { bn: "কর্মজীবন ও ধনসম্পদ", hi: "करियर और धन", en: "Career & Wealth", icon: "💼" },
  love_marriage: { bn: "প্রেম ও বিবাহ মিলন", hi: "विवाह व प्रेम संबंध", en: "Love & Kundali Milan", icon: "💍" },
  health_longevity: { bn: "স্বাস্থ্য ও দীর্ঘায়ু", hi: "स्वास्थ्य व आरोग्यता", en: "Health & Vitality", icon: "🌿" },
  dosha_graha_shanti: { bn: "গ্রহশান্তি ও কালসর্প দোষ", hi: "दोष निवारण व शांति", en: "Graha Shanti & Doshas", icon: "🔥" },
  business_expansion: { bn: "ব্যবসা ও বাণিজ্য বিস্তার", hi: "व्यापार व निवेश", en: "Business & Investments", icon: "📈" },
  spiritual_guidance: { bn: "আধ্যাত্মিক সাধনা ও জ্ঞান", hi: "अध्यात्म व मोक्ष", en: "Spiritual Path & Moksha", icon: "🕉️" },
};

const STATUS_LABELS: Record<AppointmentStatus, readonly [en: string, bn: string, hi: string]> = {
  booked: ["Booked", "বুক করা", "बुक है"],
  cancelled: ["Cancelled", "বাতিল", "रद्द"],
  completed: ["Completed", "সম্পন্ন", "पूर्ण"],
  missed: ["Missed", "অনুপস্থিত", "अनुपस्थित"],
};

function formatCountdown(
  targetTime: number,
  now: number,
  t: PickText,
): { label: string; isLive: boolean } {
  const diff = targetTime - now;
  if (diff <= 0) {
    // If started within last 60 minutes
    if (diff > -60 * 60_000) {
      return { label: `🔴 ${t("Live now", "লাইভ চলছে", "अभी लाइव")}`, isLive: true };
    }
    return { label: t("Completed", "সম্পন্ন", "पूर्ण"), isLive: false };
  }
  const hours = Math.floor(diff / 3600_000);
  const minutes = Math.floor((diff % 3600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  if (hours > 24) {
    const days = Math.floor(hours / 24);
    const h = hours % 24;
    return {
      label: t(`${days}d ${h}h left`, `${days} দিন ${h} ঘণ্টা বাকি`, `${days} दिन ${h} घंटे बाकी`),
      isLive: false,
    };
  }
  if (hours > 0) {
    return {
      label: t(
        `${hours}h ${minutes}m left`,
        `${hours} ঘণ্টা ${minutes} মিনিট বাকি`,
        `${hours} घंटे ${minutes} मिनट बाकी`,
      ),
      isLive: false,
    };
  }
  return {
    label: t(
      `Starts in ${minutes}m ${seconds}s`,
      `${minutes} মিনিট ${seconds} সেকেন্ডে শুরু`,
      `${minutes} मिनट ${seconds} सेकंड में शुरू`,
    ),
    isLive: minutes <= 15,
  };
}

function SessionTimer({ startsAt }: { startsAt: string }) {
  const target = React.useMemo(() => new Date(startsAt).getTime(), [startsAt]);
  const { t } = usePick();
  const [now, setNow] = React.useState(Date.now());

  React.useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { label, isLive } = formatCountdown(target, now, t);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums shadow-2xs",
        isLive
          ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/30 animate-pulse"
          : "bg-amber-500/10 text-amber-800 dark:text-amber-200 border border-amber-500/30",
      )}
    >
      <Clock className="size-3" />
      <span>{label}</span>
    </span>
  );
}

function getGoogleCalendarUrl(a: Appointment, t: PickText): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const toUtcStr = (date: Date) =>
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(
      date.getUTCHours(),
    )}${pad(date.getUTCMinutes())}00Z`;

  const start = toUtcStr(new Date(a.starts_at));
  const end = toUtcStr(new Date(a.ends_at));
  const astroName = a.peer?.name || t("Astrologer", "জ্যোতিষী", "ज्योतिषी");
  const topic = a.consultation_pillar ? PILLAR_LABELS[a.consultation_pillar] : undefined;
  const pillar = topic
    ? t(topic.en, topic.bn, topic.hi)
    : t("Vedic astrology", "বৈদিক জ্যোতিষ", "वैदिक ज्योतिष");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${t("Astrology consultation", "জ্যোতিষ পরামর্শ", "ज्योतिष परामर्श")}: ${astroName}`,
    dates: `${start}/${end}`,
    details: `${pillar} · ${astroName}\n${t(
      "Join from:",
      "যোগ দিন:",
      "यहां से जुड़ें:",
    )} https://divinlink.com/account/appointments`,
    location: "DivinLink",
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function VedicPrescriptionCard({ prescription }: { prescription: VedicPrescription }) {
  const { t } = usePick();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    const none = t("None", "নেই", "नहीं");
    const text = [
      `--- ${t("DIVINLINK VEDIC PRESCRIPTION", "DIVINLINK বৈদিক প্রেসক্রিপশন", "DIVINLINK वैदिक उपाय पत्र")} ---`,
      `${t("Gemstone", "রত্ন", "रत्न")}: ${prescription.gemstone || none}`,
      `${t("Rudraksha", "রুদ্রাক্ষ", "रुद्राक्ष")}: ${prescription.rudraksha || none}`,
      `${t("Mantra", "মন্ত্র", "मंत्र")}: ${
        prescription.mantra
          ? `${prescription.mantra} (${prescription.mantra_count || 108} ${t("times", "বার", "बार")})`
          : none
      }`,
      `${t("Daan / remedy", "দান / প্রতিকার", "दान / उपाय")}: ${prescription.daan_remedy || none}`,
      `${t("Notes", "নোট", "नोट")}: ${prescription.astrologer_notes || none}`,
    ].join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(t("Prescription copied!", "প্রেসক্রিপশন কপি হয়েছে!", "उपाय पत्र कॉपी हो गया!"));
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-4 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/5 via-amber-500/10 to-orange-500/5 p-4 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300">
            <FileText className="size-4" />
          </div>
          <div>
            <h4 className="font-display font-bold text-sm text-foreground">
              {t("Sacred Vedic Prescription & Remedial Sheet", "পবিত্র বৈদিক প্রেসক্রিপশন ও প্রতিকার নির্দেশিকা", "पवित्र वैदिक परामर्श व उपाय पत्र")}
            </h4>
            <p className="text-3xs text-muted-foreground">
              {t("Remedies and mantras given by your astrologer", "আপনার জ্যোতিষীর দেওয়া প্রতিকার ও মন্ত্র", "आपके ज्योतिषी के बताए उपाय और मंत्र")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-2xs font-semibold text-foreground hover:bg-surface-muted transition-all shadow-2xs cursor-pointer"
        >
          <Copy className="size-3 text-muted-foreground" />
          <span>{copied ? t("Copied", "কপি হয়েছে", "कॉपी हो गया") : t("Copy", "কপি করুন", "कॉपी करें")}</span>
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {prescription.gemstone && (
          <div className="rounded-xl border border-amber-500/20 bg-card/80 p-3">
            <p className="text-3xs uppercase font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <Gem className="size-3" />
              <span>{t("Gemstone", "রত্ন", "रत्न")}</span>
            </p>
            <p className="mt-1 font-semibold text-foreground text-xs">{prescription.gemstone}</p>
          </div>
        )}

        {prescription.rudraksha && (
          <div className="rounded-xl border border-amber-500/20 bg-card/80 p-3">
            <p className="text-3xs uppercase font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="size-3" />
              <span>{t("Rudraksha", "রুদ্রাক্ষ", "रुद्राक्ष")}</span>
            </p>
            <p className="mt-1 font-semibold text-foreground text-xs">{prescription.rudraksha}</p>
          </div>
        )}

        {prescription.mantra && (
          <div className="sm:col-span-2 rounded-xl border border-amber-500/20 bg-card/80 p-3">
            <p className="text-3xs uppercase font-bold text-amber-700 dark:text-amber-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Flame className="size-3" />
                <span>{t("Mantra", "মন্ত্র", "मंत्र")}</span>
              </span>
              {prescription.mantra_count && (
                <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-3xs font-bold text-amber-800 dark:text-amber-200">
                  {prescription.mantra_count} {t("times japa", "বার জপ", "बार जप")}
                </span>
              )}
            </p>
            <p className="mt-1.5 font-display font-medium text-amber-900 dark:text-amber-100 text-xs italic bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
              “{prescription.mantra}”
            </p>
          </div>
        )}

        {prescription.daan_remedy && (
          <div className="sm:col-span-2 rounded-xl border border-amber-500/20 bg-card/80 p-3">
            <p className="text-3xs uppercase font-bold text-amber-700 dark:text-amber-300">
              {t("Daan and remedies", "দান ও প্রতিকার", "दान और उपाय")}
            </p>
            <p className="mt-1 font-medium text-foreground text-xs">{prescription.daan_remedy}</p>
          </div>
        )}

        {prescription.astrologer_notes && (
          <div className="sm:col-span-2 rounded-xl border border-amber-500/20 bg-card/80 p-3">
            <p className="text-3xs uppercase font-bold text-amber-700 dark:text-amber-300">
              {t("Advice from your astrologer", "জ্যোতিষীর বিশেষ পরামর্শ", "ज्योतिषी की विशेष सलाह")}
            </p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
              {prescription.astrologer_notes}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function VedicRemedyFollowUpCard({
  appointment,
  currentUser,
  onMessageSent,
}: {
  appointment: Appointment;
  currentUser?: any;
  onMessageSent: () => void;
}) {
  const { t, language } = usePick();
  const [questionText, setQuestionText] = React.useState("");
  const [sending, setSending] = React.useState(false);

  const isAstrologer =
    currentUser?.role === "astrologer" || currentUser?.id === appointment.astrologer_user_id;

  const isExpired = appointment.follow_up_expires_at
    ? new Date() > new Date(appointment.follow_up_expires_at)
    : false;
  const maxMessages = appointment.follow_up_max_messages || 2;
  const usedMessages = appointment.follow_up_messages_used || 0;
  const remainingQuestions = Math.max(0, maxMessages - usedMessages);
  const isExhausted = remainingQuestions <= 0;

  const remainingHours = appointment.follow_up_expires_at
    ? Math.max(0, Math.ceil((new Date(appointment.follow_up_expires_at).getTime() - Date.now()) / (3600 * 1000)))
    : 24;

  const handleSend = async () => {
    if (!questionText.trim()) return;
    setSending(true);
    try {
      await appointmentApi.sendFollowUpMessage(appointment.id, questionText.trim());
      setQuestionText("");
      toast.success(
        isAstrologer
          ? (t("Answer delivered to client!", "ক্লায়েন্টের কাছে উত্তর পাঠানো হয়েছে!", "क्लाइंट को उत्तर भेज दिया गया!"))
          : (t("Your question has been sent to Panditji!", "আপনার প্রশ্ন পণ্ডিতজীর কাছে পাঠানো হয়েছে!", "आपका प्रश्न पंडितजी को भेज दिया गया!"))
      );
      onMessageSent();
    } catch (err: any) {
      toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("Your message could not be sent.", "আপনার বার্তা পাঠানো যায়নি।", "आपका संदेश नहीं भेजा जा सका।")));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-4 rounded-2xl border-2 border-emerald-500/40 bg-gradient-to-br from-emerald-500/5 via-teal-500/5 to-emerald-500/10 p-4 sm:p-5 shadow-xs">
      {/* Header Banner & Green Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-emerald-500/20">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-500/30">
            <Sparkles className="size-4.5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-display font-bold text-sm text-foreground">
                {t("Complimentary Remedy Clarification", "পরিপূরক রেমিডি স্পষ্টীকরণ পাস", "निःशुल्क उपाय स्पष्टीकरण पास")}
              </h4>
              {/* Requested Green Badge */}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-3xs font-bold shadow-xs">
                <span className="size-1.5 rounded-full bg-white animate-pulse" />
                <span>
                  {remainingHours <= 24
                    ? (t("Valid for 24 hours", "মেয়াদ ২৪ ঘণ্টা", "24 घंटे तक मान्य"))
                    : (t(`Valid for ${Math.ceil(remainingHours / 24)} days`, `মেয়াদ ${Math.ceil(remainingHours / 24)} দিন`, `${Math.ceil(remainingHours / 24)} दिन तक मान्य`))}
                </span>
              </span>
            </div>
            <p className="text-3xs text-muted-foreground mt-0.5">
              {t("Ask Panditji if anything about your remedies is unclear, such as the day to wear a gemstone or how to do the japa.", "প্রতিকার বুঝতে অসুবিধা হলে (রত্ন ধারণের দিন, মন্ত্র জপের নিয়ম ইত্যাদি) সরাসরি পণ্ডিতজীকে প্রশ্ন করুন।", "उपाय समझने में दिक्कत हो (रत्न पहनने का दिन, मंत्र जप का नियम आदि) तो सीधे पंडितजी से पूछें।")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isExpired ? (
            <span className="rounded-lg bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 text-2xs font-bold text-rose-700 dark:text-rose-300">
              {t("Expired", "মেয়াদ শেষ", "समय समाप्त")}
            </span>
          ) : isExhausted && !isAstrologer ? (
            <span className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-2xs font-bold text-amber-800 dark:text-amber-300">
              {t("All questions used", "সব প্রশ্ন করা হয়ে গেছে", "सभी प्रश्न पूछे जा चुके")}
            </span>
          ) : (
            <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-2xs font-bold text-emerald-800 dark:text-emerald-200">
              {remainingQuestions} {t("questions left", "টি প্রশ্ন বাকি", "प्रश्न बाकी")}
            </span>
          )}
        </div>
      </div>

      {appointment.follow_up_expires_at && !isExpired && (
        <div className="text-2xs text-emerald-900 dark:text-emerald-200 font-medium mt-2.5 flex items-center justify-between bg-emerald-500/10 rounded-xl px-3 py-1.5 border border-emerald-500/20">
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>
              {t("Time left:", "অবশিষ্ট সময়:", "बचा समय:")}{" "}
              <strong className="text-emerald-800 dark:text-emerald-100">
                {remainingHours <= 24
                  ? `${remainingHours} ${t("hours", "ঘণ্টা", "घंटे")}`
                  : `${Math.ceil(remainingHours / 24)} ${t("days", "দিন", "दिन")}`}
              </strong>
            </span>
          </span>
          <span>
            {usedMessages}/{maxMessages} {t("questions used", "প্রশ্ন করা হয়েছে", "प्रश्न पूछे गए")}
          </span>
        </div>
      )}

      {/* Messages Thread */}
      {appointment.follow_up_thread && appointment.follow_up_thread.length > 0 && (
        <div className="mt-3 space-y-2.5 rounded-xl bg-card/90 p-3.5 border border-emerald-500/20 max-h-60 overflow-y-auto">
          {appointment.follow_up_thread.map((msg) => {
            const isSeeker = msg.sender_role === "user";
            return (
              <div
                key={msg.id}
                className={cn(
                  "rounded-2xl p-3 text-xs max-w-[88%] shadow-2xs",
                  isSeeker
                    ? "ml-auto bg-emerald-600 text-white rounded-br-xs"
                    : "mr-auto bg-surface border border-emerald-500/30 text-foreground rounded-bl-xs"
                )}
              >
                <div
                  className={cn(
                    "flex items-center justify-between gap-2 text-3xs mb-1 font-bold",
                    isSeeker ? "text-emerald-100" : "text-emerald-700 dark:text-emerald-300"
                  )}
                >
                  <span className="flex items-center gap-1">
                    {isSeeker ? (
                      t("👤 You", "👤 আপনি", "👤 आप")
                    ) : (
                      <>
                        <Sparkles className="size-3 text-amber-500" />
                        <span>{msg.sender_name}</span>
                      </>
                    )}
                  </span>
                  <span className="opacity-80">
                    {istTime(msg.sent_at)}
                  </span>
                </div>
                <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Question / Reply Submission Input */}
      {(!isExpired && (!isExhausted || isAstrologer)) ? (
        <div className="mt-3.5 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder={
                isAstrologer
                  ? (t("Write your answer to the client...", "ক্লায়েন্টকে উত্তর লিখুন...", "क्लाइंट के लिए उत्तर लिखें..."))
                  : (t("Ask about your remedies (e.g. which finger and which day for the gemstone?)...", "প্রতিকার বিষয়ে প্রশ্ন লিখুন (যেমন: রত্নটি কোন আঙুলে এবং কোন দিন পরব?)...", "उपाय के बारे में प्रश्न लिखें (जैसे: रत्न किस उंगली में और किस दिन पहनूं?)..."))
              }
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              className="flex-1 rounded-xl border-2 border-emerald-400 dark:border-emerald-600 bg-background px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
            />
            <Button
              size="sm"
              disabled={sending || !questionText.trim()}
              onClick={handleSend}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 px-4 py-2.5 rounded-xl shadow-xs cursor-pointer"
            >
              {sending
                ? (t("Sending...", "পাঠানো হচ্ছে...", "भेजा जा रहा है..."))
                : isAstrologer
                ? (t("Send Answer", "উত্তর পাঠান", "उत्तर भेजें"))
                : (t("Ask Question", "প্রশ্ন পাঠান", "प्रश्न भेजें"))}
            </Button>
          </div>
          <p className="text-3xs text-muted-foreground italic flex items-center gap-1">
            <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              {t("These questions are free. No coins are deducted from your wallet.", "এই প্রশ্নগুলো বিনামূল্যে। আপনার ওয়ালেট থেকে কোনো কয়েন কাটা হবে না।", "ये प्रश्न निःशुल्क हैं। आपके वॉलेट से कोई कॉइन नहीं कटेगा।")}
            </span>
          </p>
        </div>
      ) : (
        <div className="mt-3 p-3 rounded-xl bg-muted/60 border border-border text-center text-xs text-muted-foreground">
          {isExpired
            ? (t("The time for free questions on this consultation is over.", "এই সেশনের বিনামূল্যে প্রশ্ন করার সময় শেষ হয়েছে।", "इस सेशन के निःशुल्क प्रश्नों का समय समाप्त हो गया है।"))
            : (t("You have used all the free questions for this consultation.", "এই সেশনের সব বিনামূল্যের প্রশ্ন আপনি করে ফেলেছেন।", "आप इस सेशन के सभी निःशुल्क प्रश्न पूछ चुके हैं।"))}
        </div>
      )}
    </div>
  );
}

export default function MyAppointmentsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, language } = usePick();
  const { user } = useAuth();
  const isAstrologerUser =
    user?.role === "astrologer" ||
    user?.role === "admin" ||
    user?.role === "super_admin";

  const [selectedTab, setSelectedTab] = React.useState<"appointments" | "private-links" | "blacklist">(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("tab") === "blacklist") return "blacklist";
      if (sp.get("tab") === "private-links") return "private-links";
    }
    return "appointments";
  });

  const [cancelling, setCancelling] = React.useState<string | null>(null);
  const [joiningChamberId, setJoiningChamberId] = React.useState<string | null>(null);
  const [rescueModalOpen, setRescueModalOpen] = React.useState(false);
  const [rescueAppointment, setRescueAppointment] = React.useState<Appointment | null>(null);
  const [rescueNewTime, setRescueNewTime] = React.useState("");
  const [rescuingId, setRescuingId] = React.useState<string | null>(null);

  // Complimentary Follow-up Pass issuance state
  const [issuingPassAppointment, setIssuingPassAppointment] = React.useState<Appointment | null>(null);
  const [passHours, setPassHours] = React.useState<number>(24);
  const [passMaxMessages, setPassMaxMessages] = React.useState<number>(2);
  const [passNotes, setPassNotes] = React.useState<string>("");
  const [issuingPass, setIssuingPass] = React.useState<boolean>(false);

  const handleIssuePass = async () => {
    if (!issuingPassAppointment) return;
    setIssuingPass(true);
    try {
      await appointmentApi.issueFollowUpPass(issuingPassAppointment.id, {
        window_hours: passHours,
        max_messages: passMaxMessages,
        notes: passNotes.trim() || undefined,
      });
      toast.success(
        t("Free follow-up pass issued!", "ক্লায়েন্টকে বিনামূল্যে ফলো-আপ পাস দেওয়া হয়েছে!", "क्लाइंट को निःशुल्क फ़ॉलो-अप पास दे दिया गया!")
      );
      setIssuingPassAppointment(null);
      void queryClient.invalidateQueries({ queryKey: KEY });
    } catch (err: any) {
      toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("The follow-up pass could not be issued.", "ফলো-আপ পাস দেওয়া যায়নি।", "फ़ॉलो-अप पास नहीं दिया जा सका।")));
    } finally {
      setIssuingPass(false);
    }
  };

  // Birth Time Rectification (BTR) state
  const [btrAppt, setBtrAppt] = React.useState<Appointment | null>(null);
  const [requestBtrApptId, setRequestBtrApptId] = React.useState<string | null>(null);

  const handleBrahmaPauseRefund = async (appointmentId: string) => {
    setRescuingId(appointmentId);
    try {
      await appointmentApi.brahmaPauseAction(appointmentId, {
        action: "refund",
        reason: "Seeker opted for 100% instant refund during Brahma Pause",
      });
      void queryClient.invalidateQueries({ queryKey: KEY });
      toast.success(
        t("The full amount is back in your wallet.", "সম্পূর্ণ অর্থ আপনার ওয়ালেটে ফেরত দেওয়া হয়েছে।", "पूरी राशि आपके वॉलेट में वापस कर दी गई है।"),
      );
    } catch (err: any) {
      toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("The refund could not be processed. Please try again.", "রিফান্ড করা যায়নি। আবার চেষ্টা করুন।", "रिफ़ंड नहीं हो सका। कृपया दोबारा कोशिश करें।")));
    } finally {
      setRescuingId(null);
    }
  };

  const handleBrahmaPauseReschedule = async () => {
    if (!rescueAppointment || !rescueNewTime) return;
    setRescuingId(rescueAppointment.id);
    try {
      await appointmentApi.brahmaPauseAction(rescueAppointment.id, {
        action: "reschedule",
        new_starts_at: new Date(rescueNewTime).toISOString(),
        reason: "Seeker complimentary reschedule during Brahma Pause",
      });
      void queryClient.invalidateQueries({ queryKey: KEY });
      setRescueModalOpen(false);
      setRescueAppointment(null);
      toast.success(
        t("Your appointment has been rescheduled at no extra fee.", "কোনো বাড়তি ফি ছাড়াই অ্যাপয়েন্টমেন্টের সময় বদলানো হয়েছে।", "अपॉइंटमेंट का समय बिना अतिरिक्त शुल्क के बदल दिया गया है।"),
      );
    } catch (err: any) {
      toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("Could not reschedule. Please pick a time when the astrologer is available.", "সময় বদলানো যায়নি। জ্যোতিষীর খোলা সময়ের মধ্যে একটি স্লট বেছে নিন।", "समय नहीं बदला जा सका। कृपया ज्योतिषी के खुले समय में से कोई स्लॉट चुनें।")));
    } finally {
      setRescuingId(null);
    }
  };

  const handleEnterChamber = async (appointmentId: string) => {
    setJoiningChamberId(appointmentId);
    try {
      const res = await appointmentApi.joinChamber(appointmentId);
      if (res?.call_id) {
        router.push(`/call/${res.call_id}`);
      } else {
        toast.error(t("The consultation room could not be opened.", "পরামর্শ রুম খোলা যায়নি।", "परामर्श रूम नहीं खुल सका।"));
      }
    } catch (err: any) {
      toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("Could not enter the room. Please try again.", "রুমে ঢোকা যায়নি। আবার চেষ্টা করুন।", "रूम में नहीं जा सके। कृपया दोबारा कोशिश करें।")));
    } finally {
      setJoiningChamberId(null);
    }
  };

  const { data, isLoading } = useQuery({
    queryKey: KEY,
    queryFn: () => appointmentApi.mine(false),
  });

  const cancel = useMutation({
    mutationFn: (id: string) => appointmentApi.cancel(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: KEY });
      setCancelling(null);
      toast.success(
        t("Appointment cancelled successfully.", "অ্যাপয়েন্টমেন্ট সফলভাবে বাতিল করা হয়েছে।", "अपॉइंटमेंट रद्द कर दिया गया है।"),
      );
    },
    onError: (e: ApiError) => {
      setCancelling(null);
      toast.error(
        errorText(
          e,
          language,
          APPOINTMENT_ERRORS,
          t(
            "The appointment could not be cancelled.",
            "অ্যাপয়েন্টমেন্ট বাতিল করা যায়নি।",
            "अपॉइंटमेंट रद्द नहीं हो सका।",
          ),
        ),
      );
    },
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
            {t("My Appointments", "আমার পরামর্শ অ্যাপয়েন্টমেন্ট", "मेरे परामर्श अपॉइंटमेंट")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("Your booked consultations, soonest first, with their live status.", "আপনার বুক করা সব পরামর্শ ও তাদের এখনকার অবস্থা।", "आपके बुक किए सभी परामर्श और उनकी अभी की स्थिति।")}
          </p>
        </div>

        <Link href="/appointments">
          <Button size="sm" className="text-xs font-semibold">
            <Sparkles className="size-3.5 mr-1" />
            {t("Book New Slot", "নতুন স্লট বুক করুন", "नया स्लॉट बुक करें")}
          </Button>
        </Link>
      </header>

      {/* Astrologer Portal Navigation Tabs */}
      {isAstrologerUser && (
        <div className="flex items-center gap-2 border-b border-border/80 pb-3">
          <button
            type="button"
            onClick={() => {
              setSelectedTab("appointments");
              if (typeof window !== "undefined") {
                const url = new URL(window.location.href);
                url.searchParams.delete("tab");
                window.history.replaceState({}, "", url.toString());
              }
            }}
            className={cn(
              "flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer",
              selectedTab === "appointments"
                ? "bg-brand-600 text-white shadow-xs"
                : "bg-surface-muted text-muted-foreground hover:bg-surface hover:text-foreground border border-border/50"
            )}
          >
            <CalendarDays className="size-3.5" />
            <span>{t("Consultations & Schedule", "পরামর্শ সেশন ও বুকিং", "परामर्श और बुकिंग")}</span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.2 text-3xs font-black",
                selectedTab === "appointments" ? "bg-white/20 text-white" : "bg-muted text-foreground"
              )}
            >
              {data?.length ?? 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedTab("private-links");
              if (typeof window !== "undefined") {
                const url = new URL(window.location.href);
                url.searchParams.set("tab", "private-links");
                window.history.replaceState({}, "", url.toString());
              }
            }}
            className={cn(
              "flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer",
              selectedTab === "private-links"
                ? "bg-amber-600 text-white shadow-xs"
                : "bg-surface-muted text-muted-foreground hover:bg-surface hover:text-foreground border border-border/50"
            )}
          >
            <Lock className="size-3.5" />
            <span>{t("Private Links", "প্রাইভেট লিংক", "निजी लिंक")}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedTab("blacklist");
              if (typeof window !== "undefined") {
                const url = new URL(window.location.href);
                url.searchParams.set("tab", "blacklist");
                window.history.replaceState({}, "", url.toString());
              }
            }}
            className={cn(
              "flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer",
              selectedTab === "blacklist"
                ? "bg-red-600 text-white shadow-xs"
                : "bg-surface-muted text-muted-foreground hover:bg-surface hover:text-foreground border border-border/50"
            )}
          >
            <ShieldAlert className="size-3.5" />
            <span>{t("Blocked clients", "ব্লক করা ক্লায়েন্ট", "ब्लॉक किए गए क्लाइंट")}</span>
          </button>
        </div>
      )}

      {selectedTab === "blacklist" ? (
        <BlockedSeekersCard />
      ) : selectedTab === "private-links" ? (
        <PrivateLinksManager />
      ) : (
        <>
          {/* Two-Way Google Calendar 2-Way Sync Integration */}
          <GoogleCalendarIntegrationCard />

          {/* Auspicious Transit Tatkal Surge Pricing (Amavasya, Purnima, Pradosh, Grahan) */}
          <AuspiciousDaySurgeCard />

          {/* 1-Click Tatkal VIP Emergency 15-Min Window (AUD-006) */}
          {user?.role === "astrologer" && <TatkalQuickWindowCard />}

          {/* Astrologer Emergency Break & Seeker Auto-Rescue Engine */}
          <BrahmaPauseControlCard />

      {isLoading ? (
        <LoadingBlock label={t("Loading your appointments...", "আপনার অ্যাপয়েন্টমেন্ট আসছে...", "आपके अपॉइंटमेंट आ रहे हैं...")} />
      ) : !data?.length ? (
        <EmptyState
          icon={CalendarDays}
          title={t("No appointments yet", "কোনো অ্যাপয়েন্টমেন্ট বুকিং নেই", "अभी कोई अपॉइंटमेंट नहीं है")}
          description={
            t("Book a time with an astrologer instead of waiting in line.", "অপেক্ষা না করে জ্যোতিষীর সাথে ১-অন-১ পরামর্শের সময় ঠিক করুন।", "कतार में रुके बिना ज्योतिषी के साथ 1-ऑन-1 परामर्श का समय तय करें।")
          }
          action={
            <Link href="/appointments">
              <Button>{t("Find an Astrologer", "জ্যোতিষী খুঁজুন", "ज्योतिषी खोजें")}</Button>
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {data.map((a: Appointment) => {
            const starts = new Date(a.starts_at);
            const now = Date.now();
            const startsMs = starts.getTime();
            const endsMs = startsMs + a.minutes * 60_000;
            const upcoming = a.status === "booked" && endsMs > now;
            const isLiveWindow = a.status === "booked" && startsMs - now <= 15 * 60_000 && endsMs >= now;

            const pillar = a.consultation_pillar ? PILLAR_LABELS[a.consultation_pillar] : null;
            const pillarText = pillar
              ? t(pillar.en, pillar.bn, pillar.hi)
              : null;

            return (
              <li
                key={a.id}
                className={cn(
                  "rounded-2xl border bg-card p-5 shadow-2xs transition-all",
                  isLiveWindow
                    ? "border-brand-500/60 ring-2 ring-brand-500/20 bg-brand-500/[0.02]"
                    : "border-border/80",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <Avatar src={a.peer?.avatar_url} name={a.peer?.name} size="lg" />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-display font-bold text-base text-foreground">
                          {a.peer?.name ?? t("Astrologer", "জ্যোতিষী", "ज्योतिषी")}
                        </p>
                        <Badge tone={a.status === "booked" ? "green" : "neutral"}>
                          {t(...STATUS_LABELS[a.status])}
                        </Badge>
                        {(a.follow_up_pass_active || (a.follow_up_pass_enabled && a.follow_up_expires_at && new Date(a.follow_up_expires_at) > new Date())) && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-2xs font-bold text-emerald-700 dark:text-emerald-300 shadow-2xs">
                            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>
                              {(() => {
                                const remainingHours = a.follow_up_expires_at
                                  ? Math.max(0, Math.ceil((new Date(a.follow_up_expires_at).getTime() - Date.now()) / (3600 * 1000)))
                                  : 24;
                                const days = Math.ceil(remainingHours / 24);
                                return remainingHours <= 24
                                  ? t(
                                      "Free remedy questions (open for 24h)",
                                      "বিনামূল্যে প্রতিকারের প্রশ্ন (২৪ ঘণ্টা খোলা)",
                                      "निःशुल्क उपाय प्रश्न (24 घंटे खुला)",
                                    )
                                  : t(
                                      `Free remedy questions (${days} days left)`,
                                      `বিনামূল্যে প্রতিকারের প্রশ্ন (${days} দিন বাকি)`,
                                      `निःशुल्क उपाय प्रश्न (${days} दिन बाकी)`,
                                    );
                              })()}
                            </span>
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-muted-foreground flex flex-wrap items-center gap-2">
                        <span>
                          {istDate(a.starts_at, language, {
                            weekday: "short",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                        <span>•</span>
                        <span className="font-semibold text-foreground tabular-nums">
                          {istTime(a.starts_at)}
                        </span>
                        <span>•</span>
                        <span>{a.minutes} {t("minute session", "মিনিটের সেশন", "मिनट का सेशन")}</span>
                      </p>
                    </div>
                  </div>

                  {/* Realtime Status / Countdown / Enter Chamber Action */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    {upcoming && <SessionTimer startsAt={a.starts_at} />}

                    {upcoming && (
                      <a
                        href={getGoogleCalendarUrl(a, t)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-surface-muted/60 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-muted hover:border-amber-500/40 transition-all cursor-pointer shadow-2xs"
                        title={t("Add to Google Calendar", "Google ক্যালেন্ডারে যোগ করুন", "Google कैलेंडर में जोड़ें")}
                      >
                        <span>📅 {t("Add to calendar", "ক্যালেন্ডারে যোগ করুন", "कैलेंडर में जोड़ें")}</span>
                      </a>
                    )}

                    {isLiveWindow && (
                      <Button
                        size="sm"
                        disabled={joiningChamberId === a.id}
                        onClick={() => handleEnterChamber(a.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md cursor-pointer"
                      >
                        <Video className="size-3.5 mr-1" />
                        {joiningChamberId === a.id
                          ? (t("Connecting...", "প্রবেশ করা হচ্ছে...", "जुड़ रहा है..."))
                          : (t("Enter the consultation room", "পরামর্শ রুমে প্রবেশ করুন", "परामर्श रूम में जाएं"))}
                      </Button>
                    )}
                  </div>
                </div>

                {/* Consultation Details Badges */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2 pt-3 border-t border-border/60 text-xs">
                  {pillar && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-muted px-2.5 py-1 font-medium text-foreground border border-border/50">
                      <span>{pillar.icon}</span>
                      <span>{pillarText}</span>
                    </span>
                  )}

                  {a.muhurat_type && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-800 dark:text-amber-200 border border-amber-500/30">
                      <Sparkles className="size-3 text-amber-600" />
                      <span>{a.muhurat_type}</span>
                    </span>
                  )}

                  {Boolean(a.cosmic_synergy_score) && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-500/10 to-orange-500/15 border border-amber-500/30 px-2.5 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                      <Sparkles className="size-3 text-amber-500" />
                      <span>{a.cosmic_synergy_score}% {t("compatibility", "মিল", "सामंजस्य")}</span>
                    </span>
                  )}

                  {Boolean(a.rescheduled_count && a.rescheduled_count > 0) && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-800 dark:text-sky-200 border border-sky-500/30">
                      <CalendarDays className="size-3 text-sky-600" />
                      <span>{t("Rescheduled", "সময় বদলানো হয়েছে", "समय बदला गया")}</span>
                    </span>
                  )}

                  {a.is_no_show && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-800 dark:text-rose-300 border border-rose-500/30">
                      <AlertCircle className="size-3 text-rose-600" />
                      <span>{t("Missed", "অনুপস্থিত", "अनुपस्थित")}</span>
                    </span>
                  )}

                  {a.btr_fulfilled && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-200 border border-emerald-500/30">
                      <Clock className="size-3 text-emerald-600" />
                      <span>{t("Birth Time Rectified ✓", "জন্মসময় সংশোধিত ✓", "जन्म समय संशोधित ✓")}</span>
                    </span>
                  )}

                  {a.abuse_flagged && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-800 dark:text-rose-300 border border-rose-500/30">
                      <AlertCircle className="size-3 text-rose-600" />
                      <span>{t("Ended for a policy reason", "নীতিমালার কারণে সমাপ্ত", "नियम के कारण समाप्त")}</span>
                    </span>
                  )}
                </div>

                {/* Brahma Pause Seeker Rescue Action Alert */}
                {a.brahma_pause_affected && a.status === "booked" && (
                  <div className="mt-3.5 rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-orange-500/15 p-4 text-xs shadow-2xs space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold text-sm">
                          ⏸
                        </span>
                        <div>
                          <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                            <span>{t("Your astrologer is on an emergency break", "জ্যোতিষী জরুরি বিরতিতে আছেন", "ज्योतिषी आपातकालीन विराम पर हैं")}</span>
                            <span className="text-3xs uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/40">
                              {t("Please choose", "আপনার সিদ্ধান্ত দরকার", "आपका निर्णय चाहिए")}
                            </span>
                          </h4>
                          <p className="mt-0.5 text-2xs text-muted-foreground leading-relaxed">
                            {t(`Your astrologer is on an emergency break${a.brahma_pause_reason ? ` ("${a.brahma_pause_reason}")` : ""}. You can move to another time for free or take a full refund now.`, `আপনার জ্যোতিষী এখন জরুরি বিরতিতে আছেন${a.brahma_pause_reason ? ` ("${a.brahma_pause_reason}")` : ""}। আপনি বিনা খরচে অন্য সময় বেছে নিতে পারেন অথবা সম্পূর্ণ টাকা সঙ্গে সঙ্গে ফেরত নিতে পারেন।`, `आपके ज्योतिषी अभी आपातकालीन विराम पर हैं${a.brahma_pause_reason ? ` ("${a.brahma_pause_reason}")` : ""}। आप बिना शुल्क दूसरा समय चुन सकते हैं या पूरा पैसा तुरंत वापस ले सकते हैं।`)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        size="sm"
                        disabled={rescuingId === a.id}
                        onClick={() => {
                          setRescueAppointment(a);
                          const next = new Date(a.starts_at);
                          next.setDate(next.getDate() + 1);
                          const pad = (n: number) => String(n).padStart(2, "0");
                          const localIso = `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}T${pad(next.getHours())}:${pad(next.getMinutes())}`;
                          setRescueNewTime(localIso);
                          setRescueModalOpen(true);
                        }}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-xs"
                      >
                        <CalendarDays className="size-3.5 mr-1.5" />
                        {t("Reschedule for free", "বিনা খরচে সময় বদলান", "बिना शुल्क समय बदलें")}
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        disabled={rescuingId === a.id}
                        onClick={() => handleBrahmaPauseRefund(a.id)}
                        className="border-rose-500/40 text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 font-semibold text-xs"
                      >
                        {rescuingId === a.id
                          ? (t("Refunding...", "ফেরত দেওয়া হচ্ছে...", "वापस किया जा रहा है..."))
                          : (t("Get a full refund", "সম্পূর্ণ রিফান্ড নিন", "पूरा रिफ़ंड लें"))}
                      </Button>
                    </div>

                    <p className="text-3xs text-muted-foreground/80 italic">
                      {t("💡 If you don't choose, the full amount is refunded automatically 10 minutes before the session.", "💡 কোনো বিকল্প বেছে না নিলে সেশনের ১০ মিনিট আগে সম্পূর্ণ টাকা নিজে থেকেই ফেরত হবে।", "💡 कोई विकल्प न चुनने पर सेशन से 10 मिनट पहले पूरी राशि अपने आप वापस हो जाएगी।")}
                    </p>
                  </div>
                )}

                {/* Birth Time Rectification (BTR) Request Alert */}
                {a.btr_requested && !a.btr_fulfilled && a.status === "booked" && (
                  <div className="mt-3.5 rounded-2xl border border-sky-500/40 bg-gradient-to-r from-sky-500/15 via-sky-500/10 to-indigo-500/15 p-4 text-xs shadow-2xs space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-sky-700 dark:text-sky-300 font-bold text-sm">
                          ⏳
                        </span>
                        <div>
                          <h4 className="font-bold text-foreground text-sm flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span>
                              {t("Please confirm your birth time (BTR)", "সঠিক জন্মসময় নিশ্চিত করার অনুরোধ (BTR)", "सही जन्म समय की पुष्टि का अनुरोध (BTR)")}
                            </span>
                            <span className="text-3xs uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-800 dark:text-sky-200 border border-sky-500/40">
                              {t("Please update", "তথ্য দেওয়া ভালো", "जानकारी दें")}
                            </span>
                          </h4>
                          <p className="mt-0.5 text-2xs text-muted-foreground leading-relaxed">
                            {t(`The astrologer has asked you to confirm your birth time${a.btr_request_note ? `: "${a.btr_request_note}"` : "."}`, `কুণ্ডলীর সঠিক বিচারের জন্য জ্যোতিষী আপনার জন্মসময় নিশ্চিত করতে বলেছেন${a.btr_request_note ? `: "${a.btr_request_note}"` : "।"}`, `कुंडली के सही विश्लेषण के लिए ज्योतिषी ने आपके जन्म समय की पुष्टि मांगी है${a.btr_request_note ? `: "${a.btr_request_note}"` : "।"}`)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        size="sm"
                        onClick={() => setBtrAppt(a)}
                        className="h-auto min-h-9 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-xs"
                      >
                        <Clock className="size-3.5 mr-1.5" />
                        {t("Update birth details and life events", "জন্ম বিবরণ ও জীবন ঘটনা লিখুন", "जन्म विवरण और घटनाएं भरें")}
                      </Button>
                    </div>
                  </div>
                )}

                {/* Abuse Flag Notice */}
                {a.abuse_flagged && (
                  <div className="mt-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs space-y-1">
                    <div className="flex items-center gap-2 font-bold text-rose-900 dark:text-rose-200">
                      <AlertCircle className="size-4 text-rose-600" />
                      <span>{t("Conduct notice", "আচরণবিধি সংক্রান্ত নোটিশ", "आचरण संबंधी सूचना")}</span>
                    </div>
                    <p className="text-2xs text-muted-foreground leading-relaxed">
                      {t(`The astrologer ended this session because of a conduct violation (${a.abuse_reason || "Misconduct"}).`, `নীতিমালা লঙ্ঘনের কারণে জ্যোতিষী এই সেশনটি শেষ করেছেন (${a.abuse_reason || "অশোভন আচরণ"})।`, `नियम के उल्लंघन के कारण ज्योतिषी ने यह सेशन समाप्त किया (${a.abuse_reason || "अनुचित आचरण"})।`)}
                    </p>
                  </div>
                )}

                {/* Financial & Escrow Summary */}
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 rounded-xl bg-surface-muted/60 p-3.5 text-xs border border-border/50">
                  <div className="flex items-center gap-1.5">
                    <dt className="text-muted-foreground">{t("Total fee:", "মোট ফি:", "कुल शुल्क:")}</dt>
                    <dd className="font-bold tabular-nums text-foreground">₹{rupees(a.price_paise)}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="text-muted-foreground">{t("Booking deposit:", "বুকিং আমানত:", "बुकिंग जमा राशि:")}</dt>
                    <dd className="font-semibold tabular-nums text-brand-600 dark:text-brand-400">
                      ₹{rupees(a.deposit_paise)} ({a.deposit_coins} {t("coins", "কয়েন", "कॉइन")})
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <dt className="text-muted-foreground">{t("On hold:", "জমা রাখা:", "रोकी गई राशि:")}</dt>
                    <dd className="font-bold tabular-nums text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                      <span>{a.held_coins ?? 0} {t("coins", "কয়েন", "कॉइन")}</span>
                      {a.held_status === "held" && (
                        <span className="text-4xs uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 border border-indigo-500/20">
                          {t("On hold", "জমা রাখা", "रोका गया")}
                        </span>
                      )}
                      {a.held_status === "captured" && (
                        <span className="text-4xs uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
                          {t("Paid", "পরিশোধিত", "भुगतान हुआ")}
                        </span>
                      )}
                      {a.held_status === "released" && (
                        <span className="text-4xs uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-500/10 text-slate-700 border border-slate-500/20">
                          {t("Refunded", "ফেরত হয়েছে", "वापस हुआ")}
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>

                {/* Post-Consultation Sacred Vedic Prescription */}
                {a.prescription && (
                  <VedicPrescriptionCard prescription={a.prescription} />
                )}

                {/* Divya Paramarsha Official Sacred Certificate */}
                {a.status === "completed" && (
                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-orange-500/10 p-4 shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-lg border border-amber-500/30">
                        ॐ
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-foreground">
                          {t("Divya Paramarsha certificate", "দিব্য পরামর্শ সনদপত্র", "दिव्य परामर्श प्रमाणपत्र")}
                        </h4>
                        <p className="text-2xs text-muted-foreground">
                          {t("Digital certificate with the session's remedies, gemstone and mantra", "সেশনের প্রতিকার, রত্ন ও মন্ত্রের ডিজিটাল সনদ", "सेशन के उपाय, रत्न और मंत्र का डिजिटल प्रमाणपत्र")}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        appointmentApi.openCertificate(a.id).catch(() =>
                          toast.error(
                            t(
                              "Could not open the certificate. Please allow pop-ups and try again.",
                              "সনদপত্র খোলা যায়নি। পপ-আপ চালু করে আবার চেষ্টা করুন।",
                              "प्रमाणपत्र नहीं खुल सका। पॉप-अप चालू करके फिर कोशिश करें।",
                            ),
                          ),
                        );
                      }}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm shrink-0"
                    >
                      <FileText className="size-3.5 mr-1.5" />
                      {t("View and print", "সনদপত্র দেখুন ও প্রিন্ট করুন", "प्रमाणपत्र देखें और प्रिंट करें")}
                    </Button>
                  </div>
                )}

                {/* Complimentary Remedy Follow-up Window */}
                {(Boolean(a.follow_up_pass_active) || Boolean(a.follow_up_pass_enabled)) && (
                  <VedicRemedyFollowUpCard
                    appointment={a}
                    currentUser={user}
                    onMessageSent={() => void queryClient.invalidateQueries({ queryKey: KEY })}
                  />
                )}

                {/* Astrologer Issue Follow-up Pass Action */}
                {(user?.role === "astrologer" || user?.id === a.astrologer_user_id) && a.status === "completed" && (
                  <div className="mt-3 flex justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setPassHours(24);
                        setPassMaxMessages(2);
                        setPassNotes("");
                        setIssuingPassAppointment(a);
                      }}
                      className="border-emerald-500/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/10 text-xs font-bold"
                    >
                      <Sparkles className="size-3.5 mr-1.5 text-emerald-600" />
                      {a.follow_up_pass_enabled
                        ? (t("Extend or change follow-up pass", "ফলো-আপ পাস বাড়ান বা বদলান", "फ़ॉलो-अप पास बढ़ाएं या बदलें"))
                        : (t("Give a 24h follow-up pass", "২৪ ঘণ্টার ফলো-আপ পাস দিন", "24 घंटे का फ़ॉलो-अप पास दें"))}
                    </Button>
                  </div>
                )}

                {/* Missed Consultation (Client No-Show) Alert */}
                {a.is_no_show && (
                  <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4 text-xs space-y-1">
                    <div className="flex items-center gap-2 font-bold text-rose-900 dark:text-rose-200">
                      <AlertCircle className="size-4 text-rose-600" />
                      <span>{t("Missed consultation", "সেশনে অনুপস্থিতির নোটিশ", "सेशन में अनुपस्थिति की सूचना")}</span>
                    </div>
                    <p className="text-2xs text-muted-foreground leading-relaxed">
                      {t(`The astrologer waited in the room for ${a.no_show_wait_minutes || 15} minutes. As per the policy, the session was closed and the fee was charged.`, `জ্যোতিষী রুমে ${a.no_show_wait_minutes || 15} মিনিট অপেক্ষা করেছিলেন। নিয়ম অনুযায়ী সেশনটি বন্ধ করা হয়েছে এবং নির্ধারিত ফি কাটা হয়েছে।`, `ज्योतिषी ने रूम में ${a.no_show_wait_minutes || 15} मिनट प्रतीक्षा की। नियम के अनुसार सेशन बंद कर दिया गया और निर्धारित शुल्क काट लिया गया।`)}
                    </p>
                  </div>
                )}

                {/* Cancellation Grace Window & Policy Trigger */}
                {upcoming && (
                  <div className="mt-3.5 pt-3 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="text-2xs text-muted-foreground flex items-center gap-1.5">
                      {a.can_cancel ? (
                        <>
                          <Clock className="size-3.5 text-amber-600 shrink-0" />
                          <span>
                            {t(a.cancel_deadline
                                  ? `Cancel before ${istTime(a.cancel_deadline)} to get the held coins back.`
                                  : `Cancel within ${a.cancellation_window_minutes ?? 30} minutes of booking to get the held coins back.`, a.cancel_deadline
                                  ? `${istTime(a.cancel_deadline)} পর্যন্ত বাতিল করলে জমা রাখা কয়েন ফেরত পাবেন।`
                                  : `বুকিংয়ের ${a.cancellation_window_minutes ?? 30} মিনিট পর্যন্ত বাতিল করলে জমা রাখা কয়েন ফেরত পাবেন।`, a.cancel_deadline
                                  ? `${istTime(a.cancel_deadline)} तक रद्द करने पर रोके गए कॉइन वापस मिलेंगे।`
                                  : `बुकिंग के ${a.cancellation_window_minutes ?? 30} मिनट तक रद्द करने पर रोके गए कॉइन वापस मिलेंगे।`)}
                          </span>
                        </>
                      ) : (
                        <>
                          <Lock className="size-3.5 text-slate-400 shrink-0" />
                          <span className="text-slate-500">
                            {t(`The time to cancel (${a.cancellation_window_minutes ?? 30} minutes) has passed. Your slot is confirmed.`, `বাতিলের সময় (${a.cancellation_window_minutes ?? 30} মিনিট) পেরিয়ে গেছে। আপনার স্লটটি নিশ্চিত।`, `रद्द करने का समय (${a.cancellation_window_minutes ?? 30} मिनट) निकल चुका है। आपका स्लॉट पक्का है।`)}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="text-xs"
                        onClick={() => setBtrAppt(a)}
                      >
                        <Clock className="size-3.5 mr-1 text-amber-500" />
                        {a.btr_fulfilled
                          ? (t("View birth time and events", "জন্মসময় ও ঘটনা দেখুন", "जन्म समय और घटनाएं देखें"))
                          : (t("Birth time and life events", "জন্মসময় ও জীবন ঘটনা", "जन्म समय और घटनाएं"))}
                      </Button>

                      {user?.role === "astrologer" && !a.btr_fulfilled && (
                        <Button
                          variant="secondary"
                          size="sm"
                          className="text-xs text-indigo-600 hover:text-indigo-700"
                          onClick={() => setRequestBtrApptId(a.id)}
                        >
                          <Clock className="size-3.5 mr-1 text-indigo-500" />
                          {t("Ask to confirm birth time", "জন্মসময় নিশ্চিত করতে বলুন", "जन्म समय की पुष्टि मांगें")}
                        </Button>
                      )}

                      {a.can_cancel && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-danger hover:bg-danger/10"
                          onClick={() => setCancelling(a.id)}
                        >
                          {t("Cancel Appointment", "অ্যাপয়েন্টমেন্ট বাতিল করুন", "अपॉइंटमेंट रद्द करें")}
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {(() => {
        const cancellingAppt = data?.find((x: Appointment) => x.id === cancelling);
        return (
          <ConfirmModal
            open={Boolean(cancelling)}
            onClose={() => setCancelling(null)}
            onConfirm={() => cancelling && cancel.mutate(cancelling)}
            title={t("Cancel this appointment?", "অ্যাপয়েন্টমেন্ট বাতিল করবেন?", "यह अपॉइंटमेंट रद्द करें?")}
            description={
              t(`Are you sure? The ${cancellingAppt?.held_coins ?? 0} coins on hold go back to your wallet at once. The booking deposit of ${cancellingAppt?.deposit_coins ?? 0} coins is not refundable.`, `আপনি কি নিশ্চিত? বাতিল করলে জমা রাখা ${cancellingAppt?.held_coins ?? 0} কয়েন সঙ্গে সঙ্গে আপনার ওয়ালেটে ফেরত আসবে। তবে বুকিংয়ের ${cancellingAppt?.deposit_coins ?? 0} কয়েন আমানত ফেরতযোগ্য নয়।`, `क्या आप निश्चित हैं? रद्द करने पर रोके गए ${cancellingAppt?.held_coins ?? 0} कॉइन तुरंत आपके वॉलेट में वापस आ जाएंगे। बुकिंग की ${cancellingAppt?.deposit_coins ?? 0} कॉइन जमा राशि वापस नहीं होती।`)
            }
            confirmLabel={t("Yes, cancel", "হ্যাঁ, বাতিল করুন", "हां, रद्द करें")}
            loading={cancel.isPending}
          />
        );
      })()}

      {rescueModalOpen && rescueAppointment && (
        <Modal
          open={rescueModalOpen}
          onClose={() => {
            setRescueModalOpen(false);
            setRescueAppointment(null);
          }}
          title={t("Free reschedule", "বিনামূল্যে নতুন সময়", "बिना शुल्क नया समय")}
        >
          <div className="space-y-4 text-xs">
            <p className="text-muted-foreground leading-relaxed">
              {t("Pick a new date and time. There is no extra fee.", "জ্যোতিষীর বিরতির কারণে বাড়তি ফি ছাড়াই নতুন তারিখ ও সময় বেছে নিতে পারেন।", "ज्योतिषी के विराम के कारण आप बिना अतिरिक्त शुल्क के नई तारीख और समय चुन सकते हैं।")}
            </p>

            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                {t("New date and time", "পরামর্শের নতুন তারিখ ও সময়", "परामर्श की नई तारीख और समय")}
              </label>
              <input
                type="datetime-local"
                value={rescueNewTime}
                onChange={(e) => setRescueNewTime(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setRescueModalOpen(false);
                  setRescueAppointment(null);
                }}
              >
                {t("Cancel", "বাতিল", "रद्द करें")}
              </Button>
              <Button
                size="sm"
                disabled={!rescueNewTime || Boolean(rescuingId)}
                onClick={handleBrahmaPauseReschedule}
                className="bg-brand-600 hover:bg-brand-700 text-white font-semibold"
              >
                {rescuingId === rescueAppointment.id
                  ? (t("Rescheduling...", "সংরক্ষণ করা হচ্ছে...", "सहेजा जा रहा है..."))
                  : (t("Confirm new time", "নতুন সময় নিশ্চিত করুন", "नया समय पक्का करें"))}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Birth Time Rectification (BTR) & Life Events Modal */}
      <BTRLifeEventsModal
        appointment={btrAppt}
        isOpen={Boolean(btrAppt)}
        onClose={() => setBtrAppt(null)}
        onSuccess={() => {
          void queryClient.invalidateQueries({ queryKey: KEY });
        }}
      />

      {/* Astrologer Request BTR Modal */}
      <RequestBTRModal
        appointmentId={requestBtrApptId}
        isOpen={Boolean(requestBtrApptId)}
        onClose={() => setRequestBtrApptId(null)}
        onSuccess={() => {
          void queryClient.invalidateQueries({ queryKey: KEY });
        }}
      />

      {/* Astrologer Issue Follow-Up Pass Modal */}
      {issuingPassAppointment && (
        <Modal
          open={Boolean(issuingPassAppointment)}
          onClose={() => setIssuingPassAppointment(null)}
          title={
            t("Give a free follow-up pass", "বিনামূল্যে ফলো-আপ পাস দিন", "निःशुल्क फ़ॉलो-अप पास दें")
          }
        >
          <div className="space-y-4 text-xs">
            <p className="text-muted-foreground leading-relaxed">
              {t("After the session, the client can ask a few questions about the remedies for free until the time ends.", "সেশনের পর ক্লায়েন্ট নির্দিষ্ট সময় পর্যন্ত প্রতিকার নিয়ে কয়েকটি প্রশ্ন বিনা খরচে করতে পারবেন।", "सेशन के बाद क्लाइंट तय समय तक उपाय के बारे में कुछ प्रश्न बिना शुल्क पूछ सकेंगे।")}
            </p>

            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                {t("How long the pass stays open", "পাসের মেয়াদ", "पास का समय")}
              </label>
              <select
                value={passHours}
                onChange={(e) => setPassHours(Number(e.target.value))}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value={24}>{t("24 Hours (Standard)", "২৪ ঘণ্টা (প্রস্তাবিত)", "24 घंटे (सुझाया गया)")}</option>
                <option value={48}>{t("48 Hours (2 Days)", "৪৮ ঘণ্টা (২ দিন)", "48 घंटे (2 दिन)")}</option>
                <option value={72}>{t("72 Hours (3 Days)", "৭২ ঘণ্টা (৩ দিন)", "72 घंटे (3 दिन)")}</option>
                <option value={168}>{t("7 Days (1 Week)", "৭ দিন (১ সপ্তাহ)", "7 दिन (1 सप्ताह)")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                {t("Maximum questions", "সর্বোচ্চ প্রশ্ন", "अधिकतम प्रश्न")}
              </label>
              <select
                value={passMaxMessages}
                onChange={(e) => setPassMaxMessages(Number(e.target.value))}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value={1}>{t("1 Question", "১টি প্রশ্ন", "1 प्रश्न")}</option>
                <option value={2}>{t("2 Questions (Standard)", "২টি প্রশ্ন (প্রস্তাবিত)", "2 प्रश्न (सुझाया गया)")}</option>
                <option value={3}>{t("3 Questions", "৩টি প্রশ্ন", "3 प्रश्न")}</option>
                <option value={5}>{t("5 Questions", "৫টি প্রশ্ন", "5 प्रश्न")}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                {t("Note (optional)", "বিশেষ নোট (ঐচ্ছিক)", "विशेष नोट (वैकल्पिक)")}
              </label>
              <textarea
                value={passNotes}
                onChange={(e) => setPassNotes(e.target.value)}
                placeholder={
                  t("e.g. Feel free to ask how to wear the gemstone or do the japa.", "যেমন: রত্ন ধারণ বা মন্ত্র জপের নিয়ম নিয়ে প্রশ্ন করতে পারেন।", "जैसे: रत्न पहनने या मंत्र जप के नियम के बारे में पूछ सकते हैं।")
                }
                rows={3}
                className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIssuingPassAppointment(null)}
              >
                {t("Cancel", "বাতিল", "रद्द करें")}
              </Button>
              <Button
                size="sm"
                disabled={issuingPass}
                onClick={handleIssuePass}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                {issuingPass
                  ? (t("Issuing...", "দেওয়া হচ্ছে...", "दिया जा रहा है..."))
                  : (t("Activate Pass", "পাস চালু করুন", "पास चालू करें"))}
              </Button>
            </div>
          </div>
        </Modal>
      )}
        </>
      )}
    </div>
  );
}

function TatkalQuickWindowCard() {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const [multiplier, setMultiplier] = React.useState<number>(1.5);
  const [activeUntil, setActiveUntil] = React.useState<number | null>(null);
  const [now, setNow] = React.useState<number>(() => Date.now());

  React.useEffect(() => {
    if (!activeUntil) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [activeUntil]);

  const mutation = useMutation({
    mutationFn: () =>
      appointmentApi.openTatkalWindow({
        starts_at: new Date().toISOString(),
        minutes: 15,
        multiplier,
        custom_title: "VIP Emergency Tatkal Slot (15m)",
        is_private: false,
      }),
    onSuccess: (win) => {
      const endsMs = new Date(win.ends_at).getTime();
      setActiveUntil(Number.isFinite(endsMs) ? endsMs : Date.now() + 15 * 60_000);
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
      toast.success(
        t(`15-Minute Tatkal VIP Window (${multiplier}x) is now LIVE!`, `১৫ মিনিটের তৎকাল ভিআইপি স্লট (${multiplier}x) চালু হয়েছে!`, `15 मिनट का तत्काल वीआईपी स्लॉट (${multiplier}x) चालू हो गया!`)
      );
    },
    onError: (err: any) => toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("The Tatkal slot could not be opened.", "তৎকাল স্লট খোলা যায়নি।", "तत्काल स्लॉट नहीं खुल सका।"))),
  });

  const remainingMs = activeUntil ? Math.max(0, activeUntil - now) : 0;
  const isLive = remainingMs > 0;
  const mins = Math.floor(remainingMs / 60_000);
  const secs = Math.floor((remainingMs % 60_000) / 1000);

  return (
    <div className="rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-50 via-yellow-50/70 to-white p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="size-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
          <Zap className="size-5 fill-white" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-sm text-stone-900">
              {t("1-click Tatkal slot (15 min)", "১-ক্লিক তৎকাল স্লট (১৫ মিনিট)", "1-क्लिक तत्काल स्लॉट (15 मिनट)")}
            </h3>
            {isLive && (
              <Badge tone="gold">
                {t("LIVE", "লাইভ", "लाइव")} · {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
              </Badge>
            )}
          </div>
          <p className="text-xs text-stone-600 mt-0.5">
            {t("Open a 15-minute VIP slot now at a priority rate.", "অগ্রাধিকার মূল্যে ১৫ মিনিটের ভিআইপি স্লট এখনই খুলুন।", "प्राथमिकता दर पर 15 मिनट का वीआईपी स्लॉट तुरंत खोलें।")}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <div className="inline-flex rounded-xl border border-amber-300 bg-white p-0.5 text-xs">
          {[1.5, 2.0].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMultiplier(m)}
              className={cn(
                "rounded-lg px-2.5 py-1 font-bold transition-colors cursor-pointer",
                multiplier === m ? "bg-amber-500 text-white" : "text-stone-600 hover:bg-amber-50"
              )}
            >
              {m}x
            </button>
          ))}
        </div>
        <Button
          size="sm"
          loading={mutation.isPending}
          onClick={() => mutation.mutate()}
          className="gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold"
        >
          <Zap className="size-3.5" />
          <span>
            {isLive
              ? t("Open a new one", "নতুন তৎকাল স্লট", "नया तत्काल स्लॉट")
              : t("Start Tatkal (15 min)", "তৎকাল চালু করুন", "तत्काल चालू करें")}
          </span>
        </Button>
      </div>
    </div>
  );
}
