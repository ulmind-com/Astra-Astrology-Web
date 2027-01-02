"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  ExternalLink,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { appointmentApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { istDateTime, usePick, type PickText } from "@/lib/pick-language";
import type { AstrologyLanguage } from "@/types";

export function GoogleIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        fill="#EA4335"
      />
    </svg>
  );
}

function formatRelativeTime(
  isoString: string | null | undefined,
  t: PickText,
  language: AstrologyLanguage,
): string {
  if (!isoString) return t("Never synced", "এখনও সিঙ্ক হয়নি", "अभी सिंक नहीं हुआ");
  try {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);

    if (diffMin < 1) {
      return t("Just now", "এইমাত্র", "अभी-अभी");
    }
    if (diffMin < 60) {
      return t(`${diffMin} min ago`, `${diffMin} মিনিট আগে`, `${diffMin} मिनट पहले`);
    }
    if (diffHour < 24) {
      return t(`${diffHour}h ago`, `${diffHour} ঘণ্টা আগে`, `${diffHour} घंटे पहले`);
    }
    return istDateTime(isoString, language, { month: "short", day: "numeric" });
  } catch {
    return t("Recently", "সম্প্রতি", "हाल ही में");
  }
}

export function GoogleCalendarIntegrationCard() {
  const { user } = useAuth();
  const { t, language } = usePick();
  const queryClient = useQueryClient();

  const [isConnecting, setIsConnecting] = React.useState(false);
  const [disconnectConfirmOpen, setDisconnectConfirmOpen] = React.useState(false);

  // Status Query: automatically checks if the astrologer has calendar linked
  const {
    data: googleSync,
    isLoading: statusLoading,
    error: statusError,
  } = useQuery({
    queryKey: ["google_calendar_status"],
    queryFn: async () => {
      try {
        return await appointmentApi.getGoogleCalendarStatus();
      } catch (err: any) {
        // If 403 Forbidden, user is a seeker without an astrologer profile
        if (err instanceof ApiError && err.status === 403) {
          return null;
        }
        throw err;
      }
    },
    staleTime: 60 * 1000,
    retry: false,
  });

  // Google's code works once, so a language change must not run the callback again.
  const tRef = React.useRef(t);
  // The server's own error texts are in English.
  const isEnglish = React.useRef(language === "en");
  React.useEffect(() => {
    tRef.current = t;
    isEnglish.current = language === "en";
  }, [t, language]);

  // Handle OAuth Redirect Callback (?code=... or ?error=...)
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const error = params.get("error");

    if (error) {
      toast.error(
        tRef.current("Google Calendar authorization was cancelled.", "Google ক্যালেন্ডার যুক্ত করা বাতিল হয়েছে।", "Google कैलेंडर जोड़ना रद्द किया गया।")
      );
      const url = new URL(window.location.href);
      url.searchParams.delete("error");
      url.searchParams.delete("error_description");
      window.history.replaceState({}, document.title, url.pathname);
      return;
    }

    if (code) {
      setIsConnecting(true);
      const redirectUri = `${window.location.origin}${window.location.pathname}`;
      toast.loading(
        tRef.current("Connecting Google Calendar...", "গুগল ক্যালেন্ডার সংযুক্ত হচ্ছে...", "Google कैलेंडर जुड़ रहा है..."),
        { id: "gcal-connecting" }
      );

      appointmentApi
        .googleCalendarCallback(code, redirectUri)
        .then((res) => {
          toast.success(
            tRef.current(`✅ Google Calendar connected (${res.email})! 2-way sync is active.`, `✅ Google ক্যালেন্ডার যুক্ত হয়েছে (${res.email})!`, `✅ Google कैलेंडर जुड़ गया (${res.email})!`),
            { id: "gcal-connecting" }
          );
          void queryClient.invalidateQueries({ queryKey: ["google_calendar_status"] });
          void queryClient.invalidateQueries({ queryKey: ["appointments", "mine"] });
        })
        .catch((err: any) => {
          toast.error(
            (isEnglish.current && err?.message) || (tRef.current("Could not connect Google Calendar. Please try again.", "গুগল ক্যালেন্ডার কানেক্ট করা যায়নি। অনুগ্রহ করে পুনরায় চেষ্টা করুন।", "Google कैलेंडर नहीं जुड़ सका। कृपया दोबारा कोशिश करें।")),
            { id: "gcal-connecting" }
          );
        })
        .finally(() => {
          setIsConnecting(false);
          const url = new URL(window.location.href);
          url.searchParams.delete("code");
          url.searchParams.delete("scope");
          url.searchParams.delete("state");
          window.history.replaceState({}, document.title, url.pathname);
        });
    }
  }, [queryClient]);

  // Connect click handler
  const handleConnectGoogle = async () => {
    setIsConnecting(true);
    try {
      const redirectUri =
        typeof window !== "undefined"
          ? `${window.location.origin}${window.location.pathname}`
          : undefined;
      const res = await appointmentApi.getGoogleCalendarAuthUrl(redirectUri);
      if (res?.auth_url) {
        window.location.href = res.auth_url;
      } else {
        toast.error(
          t("The Google link could not be opened.", "Google-এর লিংক খোলা যায়নি।", "Google का लिंक नहीं खुल सका।")
        );
        setIsConnecting(false);
      }
    } catch (err: any) {
      toast.error(
        (isEnglish.current && err?.message) || (t("Failed to initiate Google Calendar connection.", "সংযোগ স্থাপন করতে সমস্যা হয়েছে।", "Google कैलेंडर नहीं जुड़ सका।"))
      );
      setIsConnecting(false);
    }
  };

  // Manual Sync Mutation
  const syncMutation = useMutation({
    mutationFn: () => appointmentApi.syncGoogleCalendar(),
    onSuccess: (data) => {
      toast.success(
        data.message ||
          (t(`✅ Google Calendar synced! ${data.busy_count} busy times blocked.`, `✅ Google ক্যালেন্ডার সিঙ্ক হয়েছে! ${data.busy_count}টি ব্যস্ত সময় ব্লক করা হয়েছে।`, `✅ Google कैलेंडर सिंक हो गया! ${data.busy_count} व्यस्त समय ब्लॉक किए गए।`))
      );
      void queryClient.invalidateQueries({ queryKey: ["google_calendar_status"] });
      void queryClient.invalidateQueries({ queryKey: ["appointments", "mine"] });
    },
    onError: (err: any) => {
      toast.error(
        (isEnglish.current && err?.message) || (t("Failed to sync with Google Calendar.", "সিঙ্ক করতে ব্যর্থ হয়েছে।", "Google कैलेंडर से सिंक नहीं हो सका।"))
      );
    },
  });

  // Disconnect Mutation
  const disconnectMutation = useMutation({
    mutationFn: () => appointmentApi.disconnectGoogleCalendar(),
    onSuccess: () => {
      toast.success(
        t("Google Calendar disconnected successfully.", "গুগল ক্যালেন্ডারের সংযোগ বিচ্ছিন্ন করা হয়েছে।", "Google कैलेंडर हटा दिया गया है।")
      );
      setDisconnectConfirmOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["google_calendar_status"] });
      void queryClient.invalidateQueries({ queryKey: ["appointments", "mine"] });
    },
    onError: (err: any) => {
      toast.error(
        (isEnglish.current && err?.message) || (t("Failed to disconnect Google Calendar.", "সংযোগ বিচ্ছিন্ন করা সম্ভব হয়নি।", "Google कैलेंडर नहीं हटाया जा सका।"))
      );
    },
  });

  // Do not render if the user is definitely a seeker without astrologer/admin privileges
  const isAstrologerRole =
    user?.role === "astrologer" ||
    user?.role === "admin" ||
    user?.role === "super_admin";

  if (!isAstrologerRole && googleSync === null && !statusLoading) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/50 p-4 sm:p-5 shadow-xs transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Left Info Column */}
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-xl bg-white border border-indigo-100 shadow-2xs shrink-0">
              <GoogleIcon className="size-4" />
            </div>

            <h3 className="font-cinzel text-sm sm:text-base font-bold text-stone-900 tracking-tight flex items-center gap-1.5">
              <span>{t("Google Calendar sync", "Google ক্যালেন্ডার সিঙ্ক", "Google कैलेंडर सिंक")}</span>
            </h3>

            {googleSync?.connected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 border border-emerald-300 px-2.5 py-0.5 text-2xs font-bold text-emerald-900 shadow-2xs">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{t("Auto-Sync Enabled", "অটো-সিঙ্ক চালু", "ऑटो-सिंक चालू")}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/80 border border-amber-300 px-2.5 py-0.5 text-2xs font-semibold text-amber-900 shadow-2xs">
                <Zap className="size-3 text-amber-600" />
                <span>{t("Prevents double booking", "একই সময়ে দুই বুকিং আটকায়", "दोहरी बुकिंग से बचाव")}</span>
              </span>
            )}
          </div>

          <p className="text-xs text-stone-600 leading-relaxed max-w-2xl">
            {googleSync?.connected
              ? t("Slots here are blocked automatically when your Google Calendar is busy.", "আপনার Google ক্যালেন্ডারের ব্যস্ত সময়ে এখানকার স্লট নিজে থেকেই ব্লক থাকে।", "आपके Google कैलेंडर के व्यस्त समय में यहां के स्लॉट अपने आप ब्लॉक रहते हैं।")
              : t("Connect your Google Calendar so consultation slots are blocked automatically during your personal appointments.", "Google ক্যালেন্ডার যুক্ত করুন, যাতে আপনার ব্যক্তিগত কাজের সময় পরামর্শের স্লট নিজে থেকেই ব্লক হয়।", "Google कैलेंडर जोड़ें, ताकि आपके निजी काम के समय परामर्श के स्लॉट अपने आप ब्लॉक हो जाएं।")}
          </p>

          {/* Connected Details Pill Strip */}
          {googleSync?.connected && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-2xs font-medium text-stone-600">
              {googleSync.email && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/90 border border-stone-200 px-2 py-0.5 text-stone-800 shadow-2xs">
                  <span className="text-stone-400">Google:</span>
                  <strong className="font-semibold">{googleSync.email}</strong>
                </span>
              )}

              <span className="inline-flex items-center gap-1 rounded-lg bg-purple-100/80 border border-purple-200 px-2 py-0.5 text-purple-900 font-semibold shadow-2xs">
                <ShieldCheck className="size-3 text-purple-700" />
                <span>
                  {t(`${googleSync.busy_count} busy times blocked`, `${googleSync.busy_count}টি ব্যস্ত সময় ব্লক`, `${googleSync.busy_count} व्यस्त समय ब्लॉक`)}
                </span>
              </span>

              <span className="inline-flex items-center gap-1 text-2xs text-stone-500">
                <Clock className="size-3 text-stone-400" />
                <span>
                  {t("Last synced:", "শেষ সিঙ্ক:", "पिछला सिंक:")}{" "}
                  <strong>{formatRelativeTime(googleSync.last_synced_at, t, language)}</strong>
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Right Actions Column */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 sm:self-center">
          {statusLoading || isConnecting ? (
            <div className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white/80 px-4 py-2 text-xs font-semibold text-stone-600 shadow-2xs">
              <Loader2 className="size-4 animate-spin text-amber-600" />
              <span>{t("Checking sync...", "পরীক্ষা হচ্ছে...", "जांच हो रही है...")}</span>
            </div>
          ) : googleSync?.connected ? (
            <>
              {/* Sync Now Button */}
              <button
                type="button"
                onClick={() => syncMutation.mutate()}
                disabled={syncMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 hover:text-indigo-900 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                title="Refresh busy periods from Google Calendar"
              >
                <RefreshCw
                  className={cn("size-3.5 text-indigo-600", syncMutation.isPending && "animate-spin")}
                />
                <span>
                  {syncMutation.isPending
                    ? t("Syncing...", "সিঙ্ক হচ্ছে...", "सिंक हो रहा है...")
                    : t("Sync Now", "এখনই সিঙ্ক করুন", "अभी सिंक करें")}
                </span>
              </button>

              {/* Disconnect Button */}
              <button
                type="button"
                onClick={() => setDisconnectConfirmOpen(true)}
                disabled={disconnectMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                title="Disconnect Google Calendar"
              >
                <Trash2 className="size-3 text-rose-500" />
                <span>{t("Disconnect", "সংযোগ সরান", "हटाएं")}</span>
              </button>
            </>
          ) : (
            /* Connect Button */
            <button
              type="button"
              onClick={handleConnectGoogle}
              disabled={isConnecting}
              className="inline-flex items-center gap-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white px-4 py-2.5 text-xs font-bold transition-all shadow-xs cursor-pointer hover:shadow-md disabled:opacity-60"
            >
              <GoogleIcon className="size-4" />
              <span>
                {isConnecting
                  ? t("Connecting...", "সংযোগ স্থাপন হচ্ছে...", "जुड़ रहा है...")
                  : t("Connect with Google Calendar", "Google ক্যালেন্ডার যুক্ত করুন", "Google कैलेंडर जोड़ें")}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Disconnect Confirmation Modal */}
      {disconnectConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="size-10 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="size-5" />
              </div>
              <div>
                <h4 className="font-cinzel text-base font-bold text-stone-900">
                  {t("Disconnect Google Calendar", "Google ক্যালেন্ডার সরান", "Google कैलेंडर हटाएं")}
                </h4>
                <p className="text-xs text-stone-500">
                  {t("Sync will stop", "সিঙ্ক বন্ধ হয়ে যাবে", "सिंक बंद हो जाएगा")}
                </p>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              {t("Do you want to disconnect Google Calendar? Slots will no longer be blocked when you are busy, so you may get two bookings at the same time.", "আপনি কি Google ক্যালেন্ডার সরাতে চান? এরপর আপনার ব্যস্ত সময়ে স্লট আর ব্লক হবে না, ফলে একই সময়ে দুটি বুকিং হতে পারে।", "क्या आप Google कैलेंडर हटाना चाहते हैं? इसके बाद आपके व्यस्त समय में स्लॉट ब्लॉक नहीं होंगे और एक ही समय पर दो बुकिंग हो सकती हैं।")}
            </p>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDisconnectConfirmOpen(false)}
                disabled={disconnectMutation.isPending}
                className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                {t("Cancel", "বাতিল", "रद्द करें")}
              </button>
              <button
                type="button"
                onClick={() => disconnectMutation.mutate()}
                disabled={disconnectMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {disconnectMutation.isPending && <Loader2 className="size-3.5 animate-spin" />}
                <span>{t("Yes, Disconnect", "হ্যাঁ, সরান", "हां, हटाएं")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
