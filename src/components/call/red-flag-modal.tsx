"use client";

import { AlertTriangle, Flag, Loader2, ShieldAlert, X } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { Button, Modal } from "@/components/ui";
import { appointmentApi, callApi } from "@/lib/api";
import { usePick } from "@/lib/pick-language";
import { RED_FLAG_REASONS, redFlagReason } from "@/lib/red-flag-i18n";
import { cn } from "@/lib/utils";

interface RedFlagModalProps {
  isOpen: boolean;
  onClose: () => void;
  callId: string;
  appointmentId?: string | null;
  clientName?: string | null;
  onSuccess?: () => void;
  theme?: "light" | "dark";
}

export function RedFlagModal({
  isOpen,
  onClose,
  callId,
  appointmentId,
  clientName,
  onSuccess,
  theme = "light",
}: RedFlagModalProps) {
  const { t } = usePick();
  const [selectedReason, setSelectedReason] = React.useState<string>(RED_FLAG_REASONS[0].id);
  const [notes, setNotes] = React.useState("");
  const [blacklistClient, setBlacklistClient] = React.useState(true);
  const [terminateCall, setTerminateCall] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      reason: selectedReason,
      notes: notes.trim() || undefined,
      blacklist_client: blacklistClient,
      terminate_call: terminateCall,
    };

    try {
      if (appointmentId) {
        await appointmentApi.redFlag(appointmentId, payload);
      } else {
        await callApi.redFlag(callId, payload);
      }

      toast.error(t("Session terminated and red-flagged. Escrow compensation secured.", "অভিযোগ জমা হয়েছে ও সেশন শেষ করা হয়েছে। আপনার ফি সুরক্ষিত।", "शिकायत दर्ज हो गई और सत्र समाप्त कर दिया गया। आपकी फ़ीस सुरक्षित है।"), {
        description: blacklistClient
          ? t(
              `${clientName || "Client"} has been permanently added to your personal blacklist.`,
              `${clientName || "ক্লায়েন্ট"}-কে আপনার ব্লক তালিকায় রাখা হয়েছে।`,
              `${clientName || "क्लाइंट"} को आपकी ब्लॉक सूची में डाल दिया गया है।`,
            )
          : t("Trust & Safety incident report filed.", "অভিযোগ জমা হয়েছে।", "शिकायत दर्ज हो गई।"),
        duration: 5000,
      });

      onSuccess?.();
      onClose();
    } catch (err: any) {
      toast.error(err?.message || t("Failed to submit red-flag report. Please try again.", "অভিযোগ জমা দেওয়া যায়নি। আবার চেষ্টা করুন।", "शिकायत दर्ज नहीं हो सकी। फिर कोशिश करें।"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={isOpen} onClose={onClose} title={t("Report & Red-Flag Session", "সেশন নিয়ে অভিযোগ", "सत्र की शिकायत")}>
      <div
        className={cn(
          "relative max-w-lg w-full rounded-2xl p-6 shadow-2xl transition-all border",
          theme === "dark"
            ? "bg-neutral-900 border-red-900/40 text-neutral-100"
            : "bg-white border-red-200 text-neutral-900",
        )}
      >
        {/* Header Badge & Title */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30">
              <ShieldAlert className="size-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-red-600 text-white text-3xs font-bold px-2 py-0.5 tracking-wider uppercase">
                  {t("Zero Tolerance", "জিরো টলারেন্স", "ज़ीरो टॉलरेंस")}
                </span>
                <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                  {t("Trust & Safety Protection", "নিরাপত্তা ও সুরক্ষা", "सुरक्षा और भरोसा")}
                </span>
              </div>
              <h3 className="text-lg font-bold font-serif mt-0.5">
                {t("Report & Red-Flag Session", "সেশন নিয়ে অভিযোগ", "सत्र की शिकायत")}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors"
          >
            <X className="size-4.5" />
          </button>
        </div>

        {/* Protection Guarantee Advisory */}
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-800 dark:text-red-200 leading-relaxed">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="size-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
            <div>
              <strong className="font-semibold">{t("Astrologer Protection Protocol:", "জ্যোতিষীর সুরক্ষা:", "ज्योतिषी की सुरक्षा:")}</strong>
              <p className="mt-0.5 text-red-700/90 dark:text-red-300/90 text-2xs">
                {t(
                  <>Upon confirming this report, the live consultation room closes immediately. Your consultation escrow fee is <strong>100% captured as guaranteed earned compensation</strong>, an audit case is logged, and this client is permanently blocked from booking your schedule.</>,
                  <>অভিযোগ নিশ্চিত করলে লাইভ রুম সঙ্গে সঙ্গে বন্ধ হবে। আপনার জমা থাকা ফি <strong>১০০% আপনার আয় হিসেবে ধরা হবে</strong>, অভিযোগটি নথিভুক্ত হবে, আর এই ক্লায়েন্ট আর আপনাকে বুক করতে পারবেন না।</>,
                  <>शिकायत की पुष्टि करते ही लाइव रूम तुरंत बंद हो जाएगा। आपकी जमा फ़ीस <strong>100% आपकी कमाई मानी जाएगी</strong>, शिकायत दर्ज होगी और यह क्लाइंट फिर आपको बुक नहीं कर सकेगा।</>,
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Reporting Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-2">
              {t("Primary Misconduct Reason *", "অভিযোগের মূল কারণ *", "शिकायत का मुख्य कारण *")}
            </label>
            <div className="space-y-2">
              {RED_FLAG_REASONS.map((r) => (
                <label
                  key={r.id}
                  className={cn(
                    "flex items-center gap-3 p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all",
                    selectedReason === r.id
                      ? "border-red-500 bg-red-500/10 text-red-900 dark:text-red-100 font-semibold"
                      : "border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 text-neutral-700 dark:text-neutral-300",
                  )}
                >
                  <input
                    type="radio"
                    name="red_flag_reason"
                    value={r.id}
                    checked={selectedReason === r.id}
                    onChange={() => setSelectedReason(r.id)}
                    className="accent-red-600 size-3.5"
                  />
                  <span>{redFlagReason(r.id, t)}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 mb-1.5">
              {t("Incident Context / Notes (Confidential)", "ঘটনার বিবরণ (গোপনীয়)", "घटना का विवरण (गोपनीय)")}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("Describe what occurred (e.g. repeated profanity, inappropriate visual conduct, intimidation)...", "কী ঘটেছে লিখুন (যেমন: গালিগালাজ, অশালীন আচরণ, হুমকি)...", "क्या हुआ लिखें (जैसे: अपशब्द, अनुचित व्यवहार, धमकी)...")}
              className={cn(
                "w-full rounded-xl border p-2.5 text-xs transition-colors outline-none",
                theme === "dark"
                  ? "bg-neutral-950 border-neutral-800 text-neutral-100 placeholder:text-neutral-600 focus:border-red-500"
                  : "bg-neutral-50 border-neutral-200 text-neutral-900 placeholder:text-neutral-400 focus:border-red-500",
              )}
            />
          </div>

          {/* Action Checkboxes */}
          <div className="space-y-2 pt-1 border-t border-neutral-200 dark:border-neutral-800">
            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={blacklistClient}
                onChange={(e) => setBlacklistClient(e.target.checked)}
                className="accent-red-600 size-4 rounded"
              />
              <span className="text-neutral-800 dark:text-neutral-200">
                {t(
                  <>Permanently add {clientName ? <strong>{clientName}</strong> : "this seeker"} to personal Blacklist</>,
                  <>{clientName ? <><strong>{clientName}</strong>-কে</> : "এই ক্লায়েন্টকে"} স্থায়ীভাবে ব্লক করুন</>,
                  <>{clientName ? <><strong>{clientName}</strong> को</> : "इस क्लाइंट को"} हमेशा के लिए ब्लॉक करें</>,
                )}
              </span>
            </label>

            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={terminateCall}
                onChange={(e) => setTerminateCall(e.target.checked)}
                className="accent-red-600 size-4 rounded"
              />
              <span className="text-neutral-800 dark:text-neutral-200">
                {t("Terminate live call room immediately on submission", "জমা দিলেই কল সঙ্গে সঙ্গে শেষ করুন", "जमा करते ही कॉल तुरंत समाप्त करें")}
              </span>
            </label>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={submitting}
              className="text-xs"
            >
              {t("Cancel / Stay in Session", "বাতিল / সেশনে থাকুন", "रद्द करें / सत्र में रहें")}
            </Button>

            <Button
              type="submit"
              size="sm"
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                  {t("Red-Flagging Session…", "জমা হচ্ছে…", "जमा हो रहा है…")}
                </>
              ) : (
                <>
                  <Flag className="size-3.5 mr-1.5" />
                  {t("Confirm Red-Flag & Terminate", "অভিযোগ জমা দিয়ে কল শেষ করুন", "शिकायत दर्ज करके कॉल समाप्त करें")}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
