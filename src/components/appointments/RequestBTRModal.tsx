"use client";

/**
 * Astrologer's Request Birth Time Rectification (BTR) Modal.
 *
 * Allows astrologers to formally request birth time clarification / rectification
 * from the client, with customizable presets (Cusp Lagna, Navamsha D9, Hospital slip).
 */

import { Clock, Info, Loader2, Sparkles } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { Button, Modal } from "@/components/ui";
import { appointmentApi } from "@/lib/api";
import { APPOINTMENT_ERRORS, errorText, usePick } from "@/lib/pick-language";

const BTR_PRESET_NOTES = {
  en: [
    "The ascendant is close to a sign change, so the exact minute and dates of major life events are needed.",
    "Please give the dates of 3-4 major life events, for a precise Navamsha (D9) and dasha calculation.",
    "Please check the exact minute on the hospital slip or the family horoscope.",
    "The birth time is a round figure (such as 12:00 or 5:30). Please confirm the exact time.",
  ],
  bn: [
    "লগ্ন রাশি বদলের কাছাকাছি, তাই সঠিক মিনিট ও প্রধান জীবন ঘটনার সময় প্রয়োজন।",
    "নবাংশ (D9) ও দশার সূক্ষ্ম গণনার জন্য ৩-৪টি প্রধান জীবন ঘটনার তারিখ দিন।",
    "হাসপাতালের স্লিপ বা পরিবারের কোষ্ঠি দেখে সঠিক মিনিট যাচাই করুন।",
    "জন্ম সময়টি রাউন্ড ফিগারে (যেমন ১২:০০ বা ৫:৩০)। সঠিক সময়টি নিশ্চিত করুন।",
  ],
  hi: [
    "लग्न राशि बदलने के बहुत पास है, इसलिए सही मिनट और जीवन की बड़ी घटनाओं का समय चाहिए।",
    "नवांश (D9) और दशा की सूक्ष्म गणना के लिए 3-4 बड़ी जीवन घटनाओं की तारीखें दें।",
    "अस्पताल की पर्ची या परिवार की कुंडली देखकर सही मिनट की जांच करें।",
    "जन्म समय राउंड फ़िगर में है (जैसे 12:00 या 5:30)। कृपया सही समय की पुष्टि करें।",
  ],
};

export interface RequestBTRModalProps {
  appointmentId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function RequestBTRModal({
  appointmentId,
  isOpen,
  onClose,
  onSuccess,
}: RequestBTRModalProps) {
  const { t, language } = usePick();
  const [note, setNote] = React.useState(BTR_PRESET_NOTES[language][0]);
  const [submitting, setSubmitting] = React.useState(false);

  if (!isOpen || !appointmentId) return null;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!appointmentId) return;

    setSubmitting(true);
    try {
      await appointmentApi.requestBtr(appointmentId, note.trim() || undefined);
      toast.success(
        t("The request to confirm the birth time has been sent to the client.", "জন্মসময় নিশ্চিত করার অনুরোধ ক্লায়েন্টকে পাঠানো হয়েছে।", "जन्म समय की पुष्टि का अनुरोध क्लाइंट को भेज दिया गया।"),
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("The request could not be sent.", "অনুরোধ পাঠানো যায়নি।", "अनुरोध नहीं भेजा जा सका।")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={
        t("Ask to confirm the birth time (BTR)", "জন্মসময় নিশ্চিত করার অনুরোধ (BTR)", "जन्म समय की पुष्टि का अनुरोध (BTR)")
      }
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 w-full">
          <Button variant="secondary" onClick={onClose} disabled={submitting} className="w-full sm:w-auto">
            {t("Cancel", "বাতিল", "रद्द करें")}
          </Button>
          <Button
            onClick={() => handleSubmit()}
            disabled={submitting}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-md cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                {t("Sending...", "অনুরোধ পাঠানো হচ্ছে...", "भेजा जा रहा है...")}
              </>
            ) : (
              <>
                <Sparkles className="size-4 mr-2" />
                {t("Send request", "অনুরোধ পাঠান", "अनुरोध भेजें")}
              </>
            )}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 py-1 text-xs">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 dark:border-indigo-500/20 dark:bg-indigo-950/20 p-3 text-slate-700 dark:text-slate-300 leading-relaxed">
          <p>
            {t("The client gets an email and a message in the app to fill in 4-5 major life events and the exact birth time.", "ক্লায়েন্ট ইমেইল ও অ্যাপে বার্তা পাবেন, যেখানে তাঁরা জীবনের ৪-৫টি প্রধান ঘটনা (বিবাহ, প্রথম চাকরি ইত্যাদি) ও সঠিক জন্মসময় লিখতে পারবেন।", "क्लाइंट को ईमेल और ऐप पर सूचना मिलेगी, जहां वे जीवन की 4-5 बड़ी घटनाएं (विवाह, पहली नौकरी आदि) और सही जन्म समय लिख सकेंगे।")}
          </p>
        </div>

        <div>
          <label className="block text-2xs font-semibold text-foreground mb-1.5">
            {t("Pick a reason:", "তৈরি কারণ বেছে নিন:", "तैयार कारण चुनें:")}
          </label>
          <div className="flex flex-col gap-1.5">
            {BTR_PRESET_NOTES[language].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setNote(p)}
                className={`text-left rounded-xl border p-2.5 transition-all text-2xs ${
                  note === p
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 font-semibold text-indigo-950 dark:text-indigo-200"
                    : "border-border hover:bg-muted/50 text-muted-foreground"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-2xs font-semibold text-foreground mb-1">
            {t("Note for the client:", "ক্লায়েন্টের জন্য বার্তা:", "क्लाइंट के लिए संदेश:")}
          </label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            placeholder={t("e.g. Your ascendant is at the edge of Gemini and Cancer...", "যেমন: আপনার লগ্ন মিথুন ও কর্কটের সংযোগস্থলে...", "जैसे: आपका लग्न मिथुन और कर्क की सीमा पर है...")}
          />
        </div>
      </form>
    </Modal>
  );
}
