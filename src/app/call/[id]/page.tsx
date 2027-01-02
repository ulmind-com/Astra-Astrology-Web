"use client";

import { Coins, Compass, Moon, Phone, PhoneOff, ShieldAlert, Sparkles, Sun, Video } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { AstroCoPilotDrawer } from "@/components/call/astro-copilot-drawer";
import { BentoVideoStudio } from "@/components/call/bento-video-studio";
import { CosmicWhiteboard } from "@/components/call/cosmic-whiteboard";
import { RedFlagModal } from "@/components/call/red-flag-modal";
import { OutOfCoins, SessionMeter } from "@/components/consult/session-meter";
import { BookedTime } from "@/components/partner/session/booked-time";
import { Alert, Avatar, Button, LoadingBlock, Modal } from "@/components/ui";
import { useCall, useCallActions, useCallHeartbeat, useCallTimer } from "@/hooks/use-call";
import { useLoopingSound } from "@/hooks/use-sound";
import { useWallet } from "@/hooks/use-wallet";
import { appointmentApi, whiteboardApi } from "@/lib/api";
import { APPOINTMENT_ERRORS, errorText, pick, usePick, type ErrorTexts, type PickText } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import { useRequireAuth } from "@/providers/auth-provider";
import { useWhiteboardEvents } from "@/providers/realtime-provider";
import {
  CALL_STATUS_LABELS,
  formatDuration,
  isCallLive,
  type AstrologyLanguage,
  type CallStatus,
} from "@/types";

// Only an astrologer needs these, so a client's browser never loads them.
const HostTools = dynamic(() =>
  import("@/components/partner/session/host-tools").then((m) => m.HostTools),
);

const CALL_ERRORS: ErrorTexts = {
  call_not_found: ["This call was not found.", "এই কলটি পাওয়া যায়নি।", "यह कॉल नहीं मिली।"],
  not_your_call: ["This is not your call.", "এটি আপনার কল নয়।", "यह आपकी कॉल नहीं है।"],
};

/** How a finished call is named on screen. The saved values stay in English. */
function callStatusLabel(status: CallStatus, t: PickText): string {
  const en = CALL_STATUS_LABELS[status];
  switch (status) {
    case "ringing":
      return t(en, "রিং হচ্ছে", "घंटी बज रही है");
    case "active":
      return t(en, "কল চলছে", "कॉल चल रही है");
    case "ended":
      return t(en, "কল শেষ হয়েছে", "कॉल समाप्त");
    case "declined":
      return t(en, "কল গ্রহণ করা হয়নি", "कॉल अस्वीकार की गई");
    case "missed":
      return t(en, "কল ধরা হয়নি", "कॉल नहीं उठाई गई");
    case "cancelled":
      return t(en, "কল বাতিল হয়েছে", "कॉल रद्द हुई");
    case "failed":
      return t(en, "কল সম্পূর্ণ হয়নি", "कॉल नहीं हो सकी");
    default:
      return en;
  }
}

const END_REASONS: Record<string, readonly [bn: string, hi: string]> = {
  "Declined by the astrologer": ["জ্যোতিষী কলটি গ্রহণ করেননি", "ज्योतिषी ने कॉल स्वीकार नहीं की"],
  "Ran out of coins": ["কয়েন শেষ হয়ে গেছে", "कॉइन ख़त्म हो गए"],
  "The booked time is over": ["বুক করা সময় শেষ হয়েছে", "बुक किया समय पूरा हो गया"],
  "Nobody answered": ["কেউ কল ধরেননি", "किसी ने कॉल नहीं उठाई"],
  "Reached the maximum call length": ["কলের সর্বোচ্চ সময় পূর্ণ হয়েছে", "कॉल की अधिकतम अवधि पूरी हो गई"],
  "Both sides stopped responding": ["দুই পক্ষের সংযোগ বিচ্ছিন্ন হয়েছে", "दोनों तरफ़ से संपर्क टूट गया"],
};

function endReasonLabel(reason: string, language: AstrologyLanguage): string {
  const known = END_REASONS[reason];
  return known ? pick(language, reason, known[0], known[1]) : reason;
}

export default function CallPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { ready, user } = useRequireAuth();
  const { t, language } = usePick();

  const { data, isLoading, error, refetch } = useCall(ready ? id : null);
  const { end } = useCallActions();

  const call = data?.call;
  const live = call ? isCallLive(call.status) : false;
  const connected = call?.status === "active";
  const isVideo = call?.mode === "video";

  useCallHeartbeat(id, live);
  const seconds = useCallTimer(call?.started_at);

  const { data: walletData } = useWallet(Boolean(ready));
  const [extensionActionLoading, setExtensionActionLoading] = React.useState(false);
  const [extensionDismissed, setExtensionDismissed] = React.useState(false);

  const extensionOffer = call?.extension_offer;
  const balanceCoins = walletData?.wallet?.available_coins ?? call?.billing?.balance_coins ?? 0;
  const neededCoins = extensionOffer?.cost_coins ?? 0;
  const canAfford = balanceCoins >= neededCoins;

  const [whiteboardOpen, setWhiteboardOpen] = React.useState(false);
  const [copilotOpen, setCopilotOpen] = React.useState(false);
  const [redFlagOpen, setRedFlagOpen] = React.useState(false);

  // An astrologer who calls a colleague is the client on that call, so the role alone is not enough.
  const isAstrologer =
    (Boolean(user) && user?.id === call?.astrologer_user_id) || user?.role === "admin";
  /** Where this person goes when there is nothing left to do here. */
  const exit = isAstrologer ? "/partner/appointments" : "/astrologers";

  const isExtensionPending = Boolean(
    !isAstrologer &&
    call?.appointment_id &&
    extensionOffer?.status === "pending" &&
    !extensionDismissed
  );

  // Theme State (Supports Ultra Pro Light & Dark)
  const [theme, setTheme] = React.useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("astra_call_theme");
      if (saved === "light" || saved === "dark") return saved;
    }
    return "light";
  });

  const toggleTheme = React.useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        localStorage.setItem("astra_call_theme", next);
        localStorage.setItem("astra_whiteboard_theme", next);
      }
      return next;
    });
  }, []);

  useWhiteboardEvents(
    React.useCallback(
      (event) => {
        if (event.type === "whiteboard_event" || event.type === "whiteboard_sync") {
          const payload = event.data;
          if (payload.call_id === id && typeof payload.is_open === "boolean") {
            setWhiteboardOpen(payload.is_open);
            if (payload.is_open && !isAstrologer) {
              toast.info(t("Astrologer opened the Cosmic Whiteboard ✨", "জ্যোতিষী কসমিক হোয়াইটবোর্ড খুলেছেন ✨", "ज्योतिषी ने कॉस्मिक व्हाइटबोर्ड खोला ✨"));
            }
          }
        }
      },
      [id, t, isAstrologer],
    ),
  );

  /** The board the astrologer opens or closes does the same on the client's screen. */
  const showWhiteboard = React.useCallback(
    (open: boolean) => {
      setWhiteboardOpen(open);
      if (isAstrologer) void whiteboardApi.sync(id, { is_open: open }).catch(() => {});
    },
    [id, isAstrologer],
  );

  // The caller hears the same tone while they wait, so "ringing…" on screen is
  // backed by something audible. It stops the moment the astrologer answers.
  useLoopingSound("ring", call?.status === "ringing");

  // The other side may hang up, or the call may time out. Once it is over
  // there is nothing left on this screen worth looking at.
  React.useEffect(() => {
    if (call && !isCallLive(call.status)) {
      const timer = setTimeout(() => router.replace(exit), 3000);
      return () => clearTimeout(timer);
    }
  }, [call, router, exit]);

  const hangUp = React.useCallback(() => end.mutate({ id }), [end, id]);

  if (!ready || isLoading) return <LoadingBlock label={t("Connecting…", "সংযোগ হচ্ছে…", "जोड़ा जा रहा है…")} />;
  if (error) {
    return (
      <div className="mx-auto max-w-md p-6">
        <Alert tone="error">
          {errorText(
            error,
            language,
            CALL_ERRORS,
            t("Could not open this call.", "এই কলটি খোলা যায়নি।", "यह कॉल नहीं खुल सकी।"),
          )}
        </Alert>
      </div>
    );
  }
  if (!call) return null;

  const Icon = isVideo ? Video : Phone;
  const peerLabel =
    call.peer?.name ||
    (isAstrologer ? t("Seeker", "ক্লায়েন্ট", "क्लाइंट") : t("Vedic Astrologer", "বৈদিক জ্যোতিষী", "वैदिक ज्योतिषी"));

  return (
    <div
      className={cn(
        "relative flex h-dvh flex-col transition-colors duration-300",
        theme === "dark"
          ? "bg-night-950 text-white"
          : "bg-gradient-to-br from-[#fcf9f2] via-[#f7ece4] to-[#ede3cf] text-[#1d1a1c]",
      )}
    >
      {connected && data?.credentials ? (
        <BentoVideoStudio
          credentials={data.credentials}
          sessionId={id}
          peerUserId={isAstrologer ? call.user_id : call.astrologer_user_id}
          peerName={call.peer?.name || (isAstrologer ? t("Seeker", "ক্লায়েন্ট", "क्लाइंट") : t("Vedic Astrologer", "বৈদিক জ্যোতিষী", "वैदिक ज्योतिषी"))}
          peerRoleLabel={isAstrologer ? t("Seeker · Client", "ক্লায়েন্ট", "क्लाइंट") : t("Vedic Astrologer", "বৈদিক জ্যোতিষী", "वैदिक ज्योतिषी")}
          peerAvatarUrl={call.peer?.avatar_url}
          selfName={user?.full_name || (isAstrologer ? t("Astrologer", "জ্যোতিষী", "ज्योतिषी") : t("You", "আপনি", "आप"))}
          selfRoleLabel={isAstrologer ? t("Astrologer (Host)", "জ্যোতিষী (হোস্ট)", "ज्योतिषी (होस्ट)") : t("Seeker", "ক্লায়েন্ট", "क्लाइंट")}
          selfAvatarUrl={user?.avatar_url}
          title={isVideo ? t("Sacred 1:1 Video Consultation", "১:১ ভিডিও পরামর্শ", "1:1 वीडियो परामर्श") : t("Sacred Voice Consultation", "ভয়েস পরামর্শ", "वॉइस परामर्श")}
          subtitle={`${call.peer?.name || t("Consultation", "পরামর্শ", "परामर्श")} · ${t("Live Room", "লাইভ রুম", "लाइव रूम")}`}
          timerText={formatDuration(seconds)}
          audioOnly={!isVideo}
          onLeave={hangUp}
          checklistTitle={t("Consultation Checklist", "পরামর্শের তালিকা", "परामर्श सूची")}
          initialTasks={[
            { id: "lagna", label: t("Confirm Birth Details & Lagna Chart", "জন্ম তথ্য ও লগ্ন কুণ্ডলী মিলিয়ে নেওয়া", "जन्म विवरण और लग्न कुंडली की पुष्टि"), defaultDone: true },
            { id: "dasha", label: t("Review Current Mahadasha & Transits", "চলতি মহাদশা ও গোচর দেখা", "चालू महादशा और गोचर देखना") },
            { id: "prashna", label: t("Address Key Life Questions & Prashna", "মূল প্রশ্নগুলোর উত্তর", "मुख्य सवालों के जवाब") },
            { id: "remedy", label: t("Prescribe Vedic Remedies & Mantras", "বৈদিক প্রতিকার ও মন্ত্র বলা", "वैदिक उपाय और मंत्र बताना") },
            { id: "wrapup", label: t("Summarize Actionable Guidance", "শেষে করণীয় গুছিয়ে বলা", "अंत में करने योग्य बातें बताना") },
          ]}
          leftExtra={
            call.billing && isAstrologer ? (
              <div className="mt-1">
                <BookedTime
                  bookedMinutes={call.billing.requested_minutes}
                  elapsedSeconds={seconds}
                  onDark
                />
              </div>
            ) : call.billing ? (
              <div className="mt-1">
                <SessionMeter
                  sessionId={id}
                  kind="call"
                  billing={call.billing}
                  elapsedSeconds={seconds}
                  onDark={true}
                  onExtended={() => refetch()}
                />
              </div>
            ) : null
          }
          headerActions={
            <>
              <button
                type="button"
                onClick={() => setCopilotOpen((v) => !v)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all border",
                  copilotOpen
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-white/10 hover:bg-white/15 text-amber-200 border-white/15",
                )}
              >
                <Compass className="size-3.5" />
                <span className="hidden sm:inline">{t("Astro Co-Pilot", "অ্যাস্ট্রো কো-পাইলট", "एस्ट्रो को-पायलट")}</span>
              </button>
              <button
                type="button"
                onClick={() => showWhiteboard(!whiteboardOpen)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all border",
                  whiteboardOpen
                    ? "bg-teal-400 text-slate-950 border-teal-300"
                    : "bg-white/10 hover:bg-white/15 text-teal-200 border-white/15",
                )}
              >
                <Sparkles className="size-3.5" />
                <span className="hidden sm:inline">{t("Whiteboard", "হোয়াইটবোর্ড", "व्हाइटबोर्ड")}</span>
              </button>
              {isAstrologer && call.appointment_id && (
                <HostTools
                  appointmentId={call.appointment_id}
                  offerStatus={extensionOffer?.status}
                  onOffered={() => void refetch()}
                />
              )}
              {isAstrologer && (
                <button
                  type="button"
                  onClick={() => setRedFlagOpen(true)}
                  className="flex items-center gap-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/30 px-3 py-1.5 text-xs font-bold text-rose-200 transition-all"
                  title={t("Report misconduct, capture fee and blacklist client", "অসদাচরণের অভিযোগ জানান ও ক্লায়েন্টকে ব্লক করুন", "दुर्व्यवहार की शिकायत करें और क्लाइंट को ब्लॉक करें")}
                >
                  <ShieldAlert className="size-3.5" />
                  <span className="hidden md:inline">{t("Report Abuse", "অভিযোগ", "शिकायत")}</span>
                </button>
              )}
            </>
          }
          sideActions={[
            {
              id: "copilot",
              icon: <Compass className="size-4" />,
              title: t("Astro Co-Pilot", "অ্যাস্ট্রো কো-পাইলট", "एस्ट्रो को-पायलट"),
              active: copilotOpen,
              onClick: () => setCopilotOpen((v) => !v),
            },
            {
              id: "whiteboard",
              icon: <Sparkles className="size-4" />,
              title: t("Cosmic Whiteboard", "কসমিক হোয়াইটবোর্ড", "कॉस्मिक व्हाइटबोर्ड"),
              active: whiteboardOpen,
              onClick: () => showWhiteboard(!whiteboardOpen),
            },
          ]}
          onToggleToolsDrawer={() => showWhiteboard(!whiteboardOpen)}
          toolsDrawerActive={whiteboardOpen || copilotOpen}
          bottomBannerText={isAstrologer ? t(
            `Live consultation with ${peerLabel}.`,
            `${peerLabel}-এর সঙ্গে লাইভ পরামর্শ চলছে।`,
            `${peerLabel} के साथ लाइव परामर्श चल रहा है।`,
          ) : t(
            `Live 1:1 consultation with ${peerLabel}. Ask freely about your Kundali, Dasha periods, career, relationships and remedies.`,
            `${peerLabel}-এর সঙ্গে লাইভ পরামর্শ। কুণ্ডলী, দশা, কর্মজীবন, সম্পর্ক ও প্রতিকার নিয়ে খোলা মনে প্রশ্ন করুন।`,
            `${peerLabel} के साथ लाइव परामर्श। कुंडली, दशा, करियर, रिश्तों और उपायों के बारे में खुलकर पूछें।`,
          )}
        />
      ) : !connected ? (
        <div
          className={cn(
            "absolute inset-0 transition-opacity",
            theme === "dark"
              ? "bg-cosmos"
              : "bg-[radial-gradient(ellipse_at_center,rgba(250,151,21,0.18)_0%,rgba(245,235,215,0.85)_60%,rgba(237,227,207,1)_100%)]",
          )}
        />
      ) : null}

      {connected && (
        <div className="relative z-[55]">
          <CosmicWhiteboard
            callId={id}
            peerUserId={isAstrologer ? call.user_id : call.astrologer_user_id}
            role={isAstrologer ? "astrologer" : "seeker"}
            isOpen={whiteboardOpen}
            onClose={() => showWhiteboard(false)}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
          <AstroCoPilotDrawer
            callId={id}
            isOpen={copilotOpen}
            onClose={() => setCopilotOpen(false)}
            theme={theme}
            appointmentId={call.appointment_id}
            userRole={isAstrologer ? "astrologer" : "user"}
          />
          {isAstrologer && (
            <RedFlagModal
              isOpen={redFlagOpen}
              onClose={() => setRedFlagOpen(false)}
              callId={id}
              appointmentId={call.appointment_id}
              clientName={call.peer?.name}
              theme={theme}
              onSuccess={() => {
                hangUp();
                router.replace("/partner/appointments?tab=blocked");
              }}
            />
          )}
        </div>
      )}

      {/* ------------------------------------------------- pre-connect overlay */}
      {connected ? null : (
        /* ------------------------------------------ ringing / finished */
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
          {live ? (
            <>
              <span className="relative flex size-32 items-center justify-center">
                <span
                  className={cn(
                    "absolute inset-0 animate-ping rounded-full",
                    theme === "dark" ? "bg-white/10" : "bg-amber-400/25",
                  )}
                />
                <Avatar
                  src={call.peer?.avatar_url}
                  name={call.peer?.name}
                  size="xl"
                  className={cn(
                    "relative",
                    theme === "light" && "ring-4 ring-amber-400/40 shadow-xl",
                  )}
                />
              </span>

              <div>
                <p className={cn("text-xl font-bold", theme === "dark" ? "text-white" : "text-[#1d1a1c]")}>
                  {call.peer?.name}
                </p>
                <p
                  className={cn(
                    "mt-1.5 flex items-center justify-center gap-2 text-sm font-semibold",
                    theme === "dark" ? "text-white/60" : "text-[#8b5e0a]",
                  )}
                >
                  <Icon className="size-4" />
                  {isVideo
                    ? t("Video call · ringing…", "ভিডিও কল · রিং হচ্ছে…", "वीडियो कॉल · घंटी बज रही है…")
                    : t("Voice call · ringing…", "ভয়েস কল · রিং হচ্ছে…", "वॉइस कॉल · घंटी बज रही है…")}
                </p>
              </div>

              <p className={cn("max-w-xs text-xs", theme === "dark" ? "text-white/40" : "text-[#5c5156] font-medium")}>
                {t("We will connect you the moment they answer. Keep this screen open.", "কল ধরলেই আপনাকে যুক্ত করা হবে। এই স্ক্রিনটি খোলা রাখুন।", "कॉल उठाते ही आपको जोड़ दिया जाएगा। यह स्क्रीन खुली रखें।")}
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all border shadow-xs",
                    theme === "dark"
                      ? "bg-night-900/90 border-white/20 text-amber-300 hover:bg-night-800"
                      : "bg-white/95 border-[#f4bc74] text-amber-900 hover:bg-[#fdf0e7]",
                  )}
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="size-3.5 text-amber-400" />
                      <span>{t("Light Mode", "লাইট মোড", "लाइट मोड")}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="size-3.5 text-indigo-600" />
                      <span>{t("Dark Mode", "ডার্ক মোড", "डार्क मोड")}</span>
                    </>
                  )}
                </button>

                <Button
                  onClick={hangUp}
                  disabled={end.isPending}
                  className="bg-rose-600 text-white hover:bg-rose-500 shadow-sm font-bold"
                >
                  <PhoneOff className="size-4 mr-1" />
                  {t("Cancel", "বাতিল", "रद्द करें")}
                </Button>
              </div>
            </>
          ) : (
            call.end_reason === "Ran out of coins" && !isAstrologer ? (
              <div className={cn("rounded-2xl p-6", theme === "dark" ? "bg-white/5" : "bg-white/90 border border-[#f6c98f] shadow-md")}>
                <OutOfCoins onBack={() => router.replace("/astrologers")} />
              </div>
            ) : (
            <>
              <span
                className={cn(
                  "flex size-20 items-center justify-center rounded-full",
                  theme === "dark" ? "bg-white/10 text-white" : "bg-amber-100 text-amber-900 border border-amber-300/60 shadow-md",
                )}
              >
                <PhoneOff className="size-8 text-rose-500" />
              </span>
              <div>
                <p className={cn("text-xl font-bold", theme === "dark" ? "text-white" : "text-[#1d1a1c]")}>
                  {callStatusLabel(call.status, t)}
                </p>
                {call.duration_seconds > 0 && (
                  <p
                    className={cn(
                      "mt-1 text-sm font-semibold",
                      theme === "dark" ? "text-white/60" : "text-[#5c5156]",
                    )}
                  >
                    {formatDuration(call.duration_seconds)}
                  </p>
                )}
                {call.end_reason && (
                  <p className={cn("mt-1 text-xs", theme === "dark" ? "text-white/40" : "text-[#8b6a1a]")}>
                    {endReasonLabel(call.end_reason, language)}
                  </p>
                )}
              </div>
              <Button
                variant="secondary"
                onClick={() => router.replace(exit)}
                className={cn(
                  "font-bold shadow-xs",
                  theme === "light" && "bg-white border-[#f4bc74] text-amber-950 hover:bg-[#fdf0e7]",
                )}
              >
                {isAstrologer
                  ? t("Back to appointments", "অ্যাপয়েন্টমেন্টে ফিরুন", "अपॉइंटमेंट पर लौटें")
                  : t("Back to Astrologers", "জ্যোতিষীদের তালিকায় ফিরুন", "ज्योतिषियों की सूची पर जाएं")}
              </Button>
            </>
            )
          )}
        </div>
      )}

      {/* In-Chamber Consultation Extension Offer Modal */}
      {isExtensionPending && extensionOffer && (
        <Modal
          open={isExtensionPending}
          onClose={() => setExtensionDismissed(true)}
          title={t("Extend this consultation?", "সেশনের সময় বাড়ানোর প্রস্তাব", "सत्र का समय बढ़ाने का प्रस्ताव")}
          description={t(`${call.peer?.name || "The astrologer"} would like to extend this session by ${extensionOffer.extra_minutes || 10} minutes.`, `${call.peer?.name || "জ্যোতিষী"} সেশনটি আরও ${extensionOffer.extra_minutes || 10} মিনিট বাড়াতে চান।`, `${call.peer?.name || "ज्योतिषी"} इस सत्र को ${extensionOffer.extra_minutes || 10} मिनट और बढ़ाना चाहते हैं।`)}
          footer={
            <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 w-full">
              <Button
                variant="secondary"
                disabled={extensionActionLoading}
                onClick={async () => {
                  setExtensionActionLoading(true);
                  try {
                    await appointmentApi.extensionAction(call.appointment_id!, "decline");
                    setExtensionDismissed(true);
                    toast.info(t("Extension declined. The session will end at its current time.", "সময় বাড়ানোর প্রস্তাব বাতিল হয়েছে। সেশন আগের সময়েই শেষ হবে।", "समय बढ़ाने का प्रस्ताव अस्वीकार किया गया। सत्र अपने तय समय पर समाप्त होगा।"));
                    refetch();
                  } catch (err) {
                    toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("Failed to decline extension.", "প্রস্তাব বাতিল করা যায়নি।", "प्रस्ताव अस्वीकार नहीं हो सका।")));
                  } finally {
                    setExtensionActionLoading(false);
                  }
                }}
                className="w-full sm:w-auto"
              >
                {t("No, end at the current time", "না, আগের সময়েই শেষ হোক", "नहीं, तय समय पर ही समाप्त हो")}
              </Button>

              {canAfford ? (
                <Button
                  variant="primary"
                  disabled={extensionActionLoading}
                  onClick={async () => {
                    setExtensionActionLoading(true);
                    try {
                      await appointmentApi.extensionAction(call.appointment_id!, "accept");
                      toast.success(t(`The session was extended by ${extensionOffer.extra_minutes || 10} minutes!`, `সেশনের সময় ${extensionOffer.extra_minutes || 10} মিনিট বাড়ানো হয়েছে!`, `सत्र ${extensionOffer.extra_minutes || 10} मिनट बढ़ा दिया गया!`));
                      refetch();
                    } catch (err) {
                      toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("The extension could not be confirmed.", "সময় বাড়ানো যায়নি।", "समय नहीं बढ़ाया जा सका।")));
                    } finally {
                      setExtensionActionLoading(false);
                    }
                  }}
                  className="w-full sm:w-auto font-bold bg-amber-500 hover:bg-amber-400 text-slate-950"
                >
                  <Sparkles className="size-3.5 mr-1 text-slate-950" />
                  {extensionActionLoading ? t("Adding...", "যুক্ত হচ্ছে...", "जुड़ रहा है...") : t(`Accept +${extensionOffer.extra_minutes || 10} min`, `সম্মতি দিন (+${extensionOffer.extra_minutes || 10} মিনিট)`, `सहमति दें (+${extensionOffer.extra_minutes || 10} मिनट)`)}
                </Button>
              ) : (
                <Link
                  href="/account/wallet"
                  target="_blank"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Coins className="size-3.5 mr-1" />
                  {t(`Recharge wallet (${neededCoins} coins)`, `ওয়ালেট রিচার্জ করুন (${neededCoins} কয়েন)`, `वॉलेट रिचार्ज करें (${neededCoins} कॉइन)`)}
                </Link>
              )}
            </div>
          }
        >
          <div className="space-y-3.5 py-2 text-xs text-slate-800">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-amber-200/60">
                <span className="text-slate-600">{t("Extra time:", "অতিরিক্ত সময়:", "अतिरिक्त समय:")}</span>
                <span className="font-extrabold text-amber-950 text-sm">{t(`+${extensionOffer.extra_minutes || 10} minutes`, `+${extensionOffer.extra_minutes || 10} মিনিট`, `+${extensionOffer.extra_minutes || 10} मिनट`)}</span>
              </div>
              <div className="flex items-center justify-between text-xs py-2 border-b border-amber-200/60">
                <span className="text-slate-600">{t("Extension fee:", "ফি:", "फ़ीस:")}</span>
                <span className="font-extrabold text-amber-950">{t(`${extensionOffer.cost_coins} coins (₹${Math.round(extensionOffer.cost_paise / 100)})`, `${extensionOffer.cost_coins} কয়েন (₹${Math.round(extensionOffer.cost_paise / 100)})`, `${extensionOffer.cost_coins} कॉइन (₹${Math.round(extensionOffer.cost_paise / 100)})`)}</span>
              </div>
              <div className="flex items-center justify-between text-xs pt-2">
                <span className="text-slate-600">{t("Your balance:", "আপনার ব্যালেন্স:", "आपका बैलेंस:")}</span>
                <span className={cn("font-bold", canAfford ? "text-emerald-700" : "text-rose-600")}>
                  {balanceCoins} {t("coins", "কয়েন", "कॉइन")} {canAfford ? t("✓ enough", "✓ পর্যাপ্ত", "✓ पर्याप्त") : t("✗ not enough", "✗ অপর্যাপ্ত", "✗ कम")}
                </span>
              </div>
            </div>

            {!canAfford && (
              <Alert tone="warning">
                {t("Your wallet does not have enough coins. Recharge in a new tab and come back to accept, or decline to end at the current time.", "আপনার ওয়ালেটে পর্যাপ্ত কয়েন নেই। নতুন ট্যাবে রিচার্জ করে ফিরে এসে সম্মতি দিন, অথবা আগের সময়েই শেষ করুন।", "आपके वॉलेट में पर्याप्त कॉइन नहीं हैं। नए टैब में रिचार्ज करके वापस आएं और सहमति दें, या तय समय पर ही समाप्त करें।")}
              </Alert>
            )}

            <p className="text-2xs text-slate-500 italic">
              {t("* If you accept, the call continues without a break and the extra time is added automatically.", "* সম্মতি দিলে কল থামবে না, অতিরিক্ত সময় নিজে থেকেই যুক্ত হবে।", "* सहमति देने पर कॉल बिना रुके चलती रहेगी और अतिरिक्त समय अपने आप जुड़ जाएगा।")}
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
