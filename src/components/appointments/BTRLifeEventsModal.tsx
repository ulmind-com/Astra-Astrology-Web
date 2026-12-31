"use client";

/**
 * Birth Time Rectification (BTR) Life-Events Modal.
 *
 * Allows clients to submit exact birth time along with 4-5 major historical
 * life events (marriage, career, illness/surgery, siblings, higher education)
 * so that the consulting astrologer can verify and rectify the exact degree of
 * the Lagna (Ascendant) and Navamsha (D9) chart before/during consultation.
 */

import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Heart,
  HelpCircle,
  Info,
  Loader2,
  MapPin,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { Button, Modal } from "@/components/ui";
import { KundliDateInput } from "@/components/astrology/birth-datetime-inputs";
import { appointmentApi } from "@/lib/api";
import { APPOINTMENT_ERRORS, errorText, usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import type { Appointment } from "@/types";

const POPULAR_CITIES = [
  "Kolkata",
  "Howrah",
  "Siliguri",
  "Dhaka",
  "New Delhi",
  "Mumbai",
  "Bengaluru",
  "Patna",
  "Guwahati",
];

export interface BTRLifeEventsModalProps {
  appointment?: Appointment | null;
  appointmentId?: string | null;
  initialBirthDetails?: {
    date_of_birth?: string;
    time_of_birth?: string;
    place_of_birth?: string;
    client_btr_notes?: string;
  };
  requestNote?: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function BTRLifeEventsModal({
  appointment,
  appointmentId,
  initialBirthDetails,
  requestNote,
  isOpen,
  onClose,
  onSuccess,
}: BTRLifeEventsModalProps) {
  const { t, language } = usePick();
  // The labels saved inside the notes stay in Bengali or English, so old notes keep opening.
  const savedLabel = (en: string, bn: string) => (language === "bn" ? bn : en);
  const targetId = appointment?.id || appointmentId;

  const [birthDate, setBirthDate] = React.useState("");
  const [birthTime, setBirthTime] = React.useState("");
  const [birthPlace, setBirthPlace] = React.useState("");

  // 5 Major Historical Life Events for Vedic Rectification
  const [eventMarriage, setEventMarriage] = React.useState("");
  const [eventCareer, setEventCareer] = React.useState("");
  const [eventAccident, setEventAccident] = React.useState("");
  const [eventSibling, setEventSibling] = React.useState("");
  const [eventEducation, setEventEducation] = React.useState("");
  const [additionalNotes, setAdditionalNotes] = React.useState("");

  const [submitting, setSubmitting] = React.useState(false);

  // Initialize form when appointment or initialBirthDetails change
  React.useEffect(() => {
    const b = appointment?.birth_details || initialBirthDetails || {};
    setBirthDate(b.date_of_birth || (b as any).dob || "");
    setBirthTime(b.time_of_birth || (b as any).tob || "");
    setBirthPlace(b.place_of_birth || (b as any).pob || (b as any).place || "");

    const rawNotes = b.client_btr_notes || "";
    if (rawNotes.includes("[BTR Life Events]")) {
      const extract = (label: string) => {
        const match = rawNotes.match(new RegExp(`• ${label}:\\s*(.*?)(?=\\n|$)`));
        return match ? match[1].trim() : "";
      };
      setEventMarriage(extract("বিবাহ/সম্পর্ক") || extract("Marriage"));
      setEventCareer(extract("প্রথম চাকরি/ক্যারিয়ার") || extract("First Job"));
      setEventAccident(extract("দুর্ঘটনা/অস্ত্রোপচার") || extract("Accident/Surgery"));
      setEventSibling(extract("ভাই/বোনের জন্ম") || extract("Sibling"));
      setEventEducation(extract("উচ্চশিক্ষা/বিদেশ") || extract("Education"));

      const addlMatch = rawNotes.match(/(?:অতিরিক্ত বিবরণ|Additional Notes):\s*([\s\S]*)$/);
      setAdditionalNotes(addlMatch ? addlMatch[1].trim() : "");
    } else {
      setAdditionalNotes(rawNotes);
    }
  }, [appointment, initialBirthDetails]);

  if (!isOpen || !targetId) return null;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!birthDate.trim()) {
      toast.error(t("Please enter birth date.", "দয়া করে জন্মতারিখ নির্বাচন করুন।", "कृपया जन्म तारीख चुनें।"));
      return;
    }
    if (!birthTime.trim()) {
      toast.error(t("Please enter birth time.", "দয়া করে আনুমানিক বা সঠিক জন্মসময় লিখুন।", "कृपया सही या अनुमानित जन्म समय लिखें।"));
      return;
    }
    if (!birthPlace.trim()) {
      toast.error(t("Please enter birth place.", "দয়া করে জন্মস্থান লিখুন।", "कृपया जन्म स्थान लिखें।"));
      return;
    }

    // Build structured notes
    const events: string[] = [];
    if (eventMarriage.trim()) {
      events.push(`• ${savedLabel("Marriage", "বিবাহ/সম্পর্ক")}: ${eventMarriage.trim()}`);
    }
    if (eventCareer.trim()) {
      events.push(`• ${savedLabel("First Job", "প্রথম চাকরি/ক্যারিয়ার")}: ${eventCareer.trim()}`);
    }
    if (eventAccident.trim()) {
      events.push(`• ${savedLabel("Accident/Surgery", "দুর্ঘটনা/অস্ত্রোপচার")}: ${eventAccident.trim()}`);
    }
    if (eventSibling.trim()) {
      events.push(`• ${savedLabel("Sibling", "ভাই/বোনের জন্ম")}: ${eventSibling.trim()}`);
    }
    if (eventEducation.trim()) {
      events.push(`• ${savedLabel("Education", "উচ্চশিক্ষা/বিদেশ")}: ${eventEducation.trim()}`);
    }

    let compiledNotes = "";
    if (events.length > 0) {
      compiledNotes = `[BTR Life Events]\n${events.join("\n")}`;
      if (additionalNotes.trim()) {
        compiledNotes += `\n${savedLabel("Additional Notes", "অতিরিক্ত বিবরণ")}: ${additionalNotes.trim()}`;
      }
    } else {
      compiledNotes = additionalNotes.trim();
    }

    setSubmitting(true);
    try {
      await appointmentApi.updateBtr(targetId, {
        birth_date: birthDate.trim(),
        birth_time: birthTime.trim(),
        birth_place: birthPlace.trim(),
        notes: compiledNotes || undefined,
      });

      toast.success(
        t("Birth details and life events saved. The astrologer has been told.", "জন্ম বিবরণ ও জীবন ঘটনা সংরক্ষণ হয়েছে। জ্যোতিষীকে জানানো হয়েছে।", "जन्म विवरण और जीवन की घटनाएं सहेजी गईं। ज्योतिषी को सूचना दे दी गई है।"),
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(errorText(err, language, APPOINTMENT_ERRORS, t("The details could not be saved.", "তথ্য সংরক্ষণ করা যায়নি।", "जानकारी सहेजी नहीं जा सकी।")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={
        t("Exact birth time and life events (BTR)", "সঠিক জন্মসময় ও জীবন ঘটনা (BTR)", "सही जन्म समय और जीवन की घटनाएं (BTR)")
      }
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 w-full">
          <Button variant="secondary" onClick={onClose} disabled={submitting} className="w-full sm:w-auto">
            {t("Cancel", "বাতিল", "रद्द करें")}
          </Button>
          <Button
            onClick={() => handleSubmit()}
            disabled={submitting}
            className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-md cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 mr-2 animate-spin" />
                {t("Saving...", "সংরক্ষণ করা হচ্ছে...", "सहेजा जा रहा है...")}
              </>
            ) : (
              <>
                <Sparkles className="size-4 mr-2" />
                {t("Save details", "বিবরণ সংরক্ষণ করুন", "विवरण सहेजें")}
              </>
            )}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto px-1 py-1 text-xs">
        {/* Astrologer Request Note Banner */}
        {(appointment?.btr_request_note || requestNote) && (
          <div className="rounded-2xl border border-sky-400/40 bg-sky-50/80 dark:bg-sky-950/40 p-3.5 space-y-1">
            <div className="flex items-center gap-2 text-sky-800 dark:text-sky-200 font-bold">
              <Info className="size-4 shrink-0 text-sky-600 dark:text-sky-400" />
              <span>{t("Note from the astrologer", "জ্যোতিষীর বার্তা", "ज्योतिषी का संदेश")}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-2xs pl-6">
              “{appointment?.btr_request_note || requestNote}”
            </p>
          </div>
        )}

        {/* Explanatory Box */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 dark:border-amber-500/20 dark:bg-amber-950/20 p-3 text-slate-700 dark:text-slate-300 leading-relaxed">
          <p>
            {t("Even a few minutes can change divisional charts such as the Navamsha. With the dates of 4-5 major life events, the astrologer can compare your dasha timeline and work out the right ascendant and birth time.", "কয়েক মিনিটের তফাতেও নবাংশের মতো বর্গ কুণ্ডলী বদলে যেতে পারে। জীবনের ৪-৫টি প্রধান ঘটনার সময় জানালে জ্যোতিষী দশার সাথে মিলিয়ে সঠিক লগ্ন ও জন্মসময় বিচার করতে পারবেন।", "कुछ मिनट के अंतर से भी नवांश जैसी वर्ग कुंडलियां बदल सकती हैं। जीवन की 4-5 बड़ी घटनाओं का समय बताने पर ज्योतिषी दशा से मिलान करके सही लग्न और जन्म समय का अनुमान लगा सकते हैं।")}
          </p>
        </div>

        {/* Section 1: Basic Rectified Parameters */}
        <div className="space-y-3 rounded-2xl border border-border p-3.5 bg-background">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5 uppercase tracking-wider text-amber-700 dark:text-amber-400">
            <Compass className="size-3.5" />
            <span>{t("1. Birth details", "১. জন্ম বিবরণ", "1. जन्म विवरण")}</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-2xs font-semibold text-foreground mb-1">
                {t("Date of Birth *", "জন্ম তারিখ *", "जन्म तारीख *")}
              </label>
              <KundliDateInput
                compact
                value={birthDate}
                onChange={setBirthDate}
              />
            </div>

            <div>
              <label className="block text-2xs font-semibold text-foreground mb-1">
                {t("Exact / Approx Birth Time *", "সঠিক / আনুমানিক জন্ম সময় *", "सही / अनुमानित जन्म समय *")}
              </label>
              <input
                type="text"
                required
                placeholder={t("e.g. 06:45 AM or 18:45", "যেমন: 06:45 AM বা 18:45", "जैसे: 06:45 AM या 18:45")}
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-2xs font-semibold text-foreground mb-1">
              {t("Birthplace (City, District, Country) *", "জন্মস্থান (শহর, জেলা, দেশ) *", "जन्म स्थान (शहर, ज़िला, देश) *")}
            </label>
            <input
              type="text"
              required
              placeholder={t(
                "e.g. Kolkata, West Bengal, India",
                "যেমন: কলকাতা, পশ্চিমবঙ্গ, ভারত",
                "जैसे: कोलकाता, पश्चिम बंगाल, भारत",
              )}
              value={birthPlace}
              onChange={(e) => setBirthPlace(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            {/* Quick city suggestions */}
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {POPULAR_CITIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBirthPlace(c)}
                  className="rounded-full border border-amber-300/60 bg-amber-50/40 dark:border-white/10 dark:bg-white/5 px-2 py-0.5 text-3xs text-slate-700 dark:text-slate-300 hover:bg-amber-100 dark:hover:bg-white/10"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Section 2: Historical Life Events */}
        <div className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-50/30 dark:bg-amber-950/20 p-3.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5 uppercase tracking-wider">
              <Sparkles className="size-3.5 text-amber-500" />
              <span>
                {t("2. Major life events (4-5)", "২. জীবনের প্রধান ঘটনা (৪-৫টি)", "2. जीवन की बड़ी घटनाएं (4-5)")}
              </span>
            </h4>
            <span className="text-3xs text-amber-700/80 dark:text-amber-400 font-medium">
              {t("Helps check the ascendant", "লগ্ন যাচাইয়ে সহায়ক", "लग्न की जांच में सहायक")}
            </span>
          </div>

          <div className="space-y-2.5">
            {/* Event 1: Marriage / Relationship */}
            <div>
              <label className="block text-2xs font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                <Heart className="size-3 text-rose-500" />
                <span>
                  {t("Event 1: Marriage or major relationship", "ঘটনা ১: বিবাহ বা প্রধান সম্পর্কের সূচনা", "घटना 1: विवाह या प्रमुख रिश्ते की शुरुआत")}
                </span>
              </label>
              <input
                type="text"
                placeholder={t("e.g. 12 Dec 2018 or Nov 2018", "যেমন: ১২ ডিসেম্বর ২০১৮ বা নভেম্বর ২০১৮", "जैसे: 12 दिसंबर 2018 या नवंबर 2018")}
                value={eventMarriage}
                onChange={(e) => setEventMarriage(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Event 2: Career / First Job */}
            <div>
              <label className="block text-2xs font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                <Briefcase className="size-3 text-indigo-500" />
                <span>
                  {t("Event 2: First job or major career change", "ঘটনা ২: প্রথম চাকরি বা কর্মজীবনের বড় মোড়", "घटना 2: पहली नौकरी या करियर का बड़ा मोड़")}
                </span>
              </label>
              <input
                type="text"
                placeholder={t("e.g. Joined first job in Aug 2016", "যেমন: আগস্ট ২০১৬-তে প্রথম চাকরি", "जैसे: अगस्त 2016 में पहली नौकरी")}
                value={eventCareer}
                onChange={(e) => setEventCareer(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Event 3: Major Illness / Surgery / Accident */}
            <div>
              <label className="block text-2xs font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                <ShieldAlert className="size-3 text-amber-500" />
                <span>
                  {t("Event 3: Major accident, surgery or serious illness", "ঘটনা ৩: বড় দুর্ঘটনা, অস্ত্রোপচার বা গুরুতর অসুস্থতা", "घटना 3: बड़ी दुर्घटना, ऑपरेशन या गंभीर बीमारी")}
                </span>
              </label>
              <input
                type="text"
                placeholder={t("e.g. May 2012 fracture or surgery", "যেমন: মে ২০১২-তে হাড় ভাঙা বা অস্ত্রোপচার", "जैसे: मई 2012 में हड्डी टूटना या ऑपरेशन")}
                value={eventAccident}
                onChange={(e) => setEventAccident(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Event 4: Sibling Birth / Major Family Milestone */}
            <div>
              <label className="block text-2xs font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                <Users className="size-3 text-emerald-500" />
                <span>
                  {t("Event 4: Birth of a sibling or major family event", "ঘটনা ৪: ভাই বা বোনের জন্ম / পরিবারের বড় ঘটনা", "घटना 4: भाई-बहन का जन्म या परिवार की बड़ी घटना")}
                </span>
              </label>
              <input
                type="text"
                placeholder={t("e.g. Younger brother born 15 Mar 1998", "যেমন: ১৫ মার্চ ১৯৯৮ ছোট ভাইয়ের জন্ম", "जैसे: 15 मार्च 1998 को छोटे भाई का जन्म")}
                value={eventSibling}
                onChange={(e) => setEventSibling(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Event 5: Higher Education / Foreign Travel */}
            <div>
              <label className="block text-2xs font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                <GraduationCap className="size-3 text-cyan-500" />
                <span>
                  {t("Event 5: Higher education or moving abroad", "ঘটনা ৫: উচ্চশিক্ষা বা প্রথম বিদেশ যাত্রা", "घटना 5: उच्च शिक्षा या पहली विदेश यात्रा")}
                </span>
              </label>
              <input
                type="text"
                placeholder={t("e.g. Completed Masters 2020", "যেমন: ২০২০-তে মাস্টার্স সম্পূর্ণ", "जैसे: 2020 में मास्टर्स पूरा")}
                value={eventEducation}
                onChange={(e) => setEventEducation(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Additional Notes / Source */}
        <div>
          <label className="block text-2xs font-semibold text-foreground mb-1">
            {t("More details (e.g. hospital record, approximate time)", "অতিরিক্ত তথ্য (যেমন হাসপাতালের রেকর্ড, আনুমানিক সময়)", "अतिरिक्त जानकारी (जैसे अस्पताल का रिकॉर्ड, अनुमानित समय)")}
          </label>
          <textarea
            rows={2}
            placeholder={
              t("e.g. As per hospital birth record, born between 5:30 AM and 5:45 AM.", "যেমন: হাসপাতালের রেকর্ড অনুযায়ী জন্ম ভোর ৫:৩০ থেকে ৫:৪৫-এর মধ্যে।", "जैसे: अस्पताल के रिकॉर्ड के अनुसार जन्म सुबह 5:30 से 5:45 के बीच।")
            }
            value={additionalNotes}
            onChange={(e) => setAdditionalNotes(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
          />
        </div>
      </form>
    </Modal>
  );
}
