"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Info,
  Loader2,
  Moon,
  Power,
  RefreshCw,
  Sparkles,
  Sun,
  TrendingUp,
  Zap,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { Badge, Button } from "@/components/ui";
import { KundliDateInput } from "@/components/astrology/birth-datetime-inputs";
import { appointmentApi, astrologerApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { usePick } from "@/lib/pick-language";
import type { AuspiciousTransitInfo, AuspiciousTransitSurgeResult } from "@/types";

function getTodayString(): string {
  // Format as YYYY-MM-DD in local time
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** The server names these days in English and Bengali; this is the Hindi, by its event key. */
const DAY_HI: Record<string, { name: string; remedy: string; reason: string }> = {
  surya_grahan: {
    name: "सूर्य ग्रहण",
    remedy: "ग्रहण दोष शांति, रक्षा कवच और मंत्र साधना",
    reason: "सूर्य ग्रहण के दिन ग्रह शांति और रक्षा कवच से जुड़े परामर्श की मांग सामान्य दिनों से बहुत ज़्यादा रहती है।",
  },
  chandra_grahan: {
    name: "चंद्र ग्रहण",
    remedy: "चंद्र दोष शांति, मन की शांति और आध्यात्मिक साधना",
    reason: "चंद्र ग्रहण के समय मन की शांति और चंद्र उपायों से जुड़े परामर्श की मांग बढ़ जाती है।",
  },
  amavasya: {
    name: "अमावस्या",
    remedy: "कालसर्प दोष, पितृ तर्पण और राहु-केतु शांति",
    reason: "अमावस्या पर कालसर्प और पितृ दोष के उपायों की मांग सामान्य दिनों से ज़्यादा रहती है।",
  },
  purnima: {
    name: "पूर्णिमा",
    remedy: "सत्यनारायण पूजा, चंद्र शांति और पारिवारिक समृद्धि",
    reason: "पूर्णिमा पर समृद्धि, रिश्तों और मन की शांति से जुड़े परामर्श की मांग बढ़ती है।",
  },
  shani_pradosh: {
    name: "शनि प्रदोष",
    remedy: "शनि साढ़े साती और ढैया शांति, महामृत्युंजय जप और शिव कृपा",
    reason: "शनिवार को त्रयोदशी पड़ने से शनि प्रदोष बनता है। इस दिन शनि से जुड़े उपायों की मांग बहुत रहती है।",
  },
  ekadashi: {
    name: "एकादशी व्रत",
    remedy: "श्री विष्णु पूजा, व्रत संकल्प और आत्मिक कल्याण",
    reason: "एकादशी पर व्रत और गुरु-विष्णु से जुड़े उपायों की मांग बढ़ती है।",
  },
  guru_pushya: {
    name: "गुरु पुष्य योग",
    remedy: "रत्न धारण, सोने की ख़रीद और धन संकल्प",
    reason: "गुरुवार को पुष्य नक्षत्र होने से बना यह योग रत्न धारण और धन के उपायों के लिए बहुत शुभ माना जाता है।",
  },
  ravi_pushya: {
    name: "रवि पुष्य योग",
    remedy: "सूर्य उपाय, माणिक धारण और सम्मान प्राप्ति",
    reason: "रविवार को पुष्य नक्षत्र होने से बना यह योग सूर्य के उपायों के लिए बहुत शुभ माना जाता है।",
  },
  pradosh: {
    name: "प्रदोष व्रत",
    remedy: "भगवान शिव की पूजा और मन-शरीर की शांति",
    reason: "त्रयोदशी के प्रदोष काल में शिव पूजा और ग्रह शांति से जुड़े परामर्श की मांग बढ़ती है।",
  },
  shivratri: {
    name: "मासिक शिवरात्रि",
    remedy: "रुद्राभिषेक, शनि-राहु शांति और रक्षा कवच",
    reason: "मासिक शिवरात्रि पर रुद्राभिषेक और ग्रह शांति से जुड़े परामर्श की मांग बढ़ती है।",
  },
};

export function AuspiciousDaySurgeCard() {
  const { user } = useAuth();
  const { t } = usePick();
  const queryClient = useQueryClient();

  const [selectedDate, setSelectedDate] = React.useState<string>(getTodayString);
  const [multiplier, setMultiplier] = React.useState<number>(1.5);
  const [customTitle, setCustomTitle] = React.useState<string>("");
  const [openSurgeWindow, setOpenSurgeWindow] = React.useState<boolean>(true);
  const [fromTime, setFromTime] = React.useState<string>("10:00");
  const [toTime, setToTime] = React.useState<string>("22:00");

  const isAstrologerRole =
    user?.role === "astrologer" ||
    user?.role === "admin" ||
    user?.role === "super_admin";

  // 1. Fetch transit details for selected date
  const {
    data: transit,
    isLoading: isTransitLoading,
    refetch: refetchTransit,
  } = useQuery<AuspiciousTransitInfo>({
    queryKey: ["auspicious-transit", selectedDate],
    queryFn: () => appointmentApi.getAuspiciousTransit(selectedDate),
    enabled: Boolean(isAstrologerRole),
    staleTime: 60 * 1000,
  });

  // 2. Fetch astrologer profile to inspect tatkal defaults
  const { data: astroProfile } = useQuery({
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
  });

  // 3. Fetch astrologer's day slots to see if surge is currently active for selected date
  const { data: daySlots, isLoading: isDaySlotsLoading } = useQuery({
    queryKey: ["appointments", "day-view", user?.id, selectedDate],
    queryFn: async () => {
      if (!user?.id) return null;
      try {
        return await appointmentApi.day(user.id, selectedDate);
      } catch {
        return null;
      }
    },
    enabled: Boolean(isAstrologerRole && user?.id),
    staleTime: 15 * 1000,
  });

  // Check if any tatkal window on this day currently has surge active
  const isSurgeCurrentlyActive = Boolean(
    daySlots?.tatkal_windows && daySlots.tatkal_windows.length > 0
  );

  const activeMultiplier = React.useMemo(() => {
    const tatkalWin = daySlots?.tatkal_windows?.[0];
    if (tatkalWin && tatkalWin.tatkal_multiplier) {
      return tatkalWin.tatkal_multiplier;
    }
    return multiplier;
  }, [daySlots, multiplier]);

  // Set recommended multiplier whenever transit changes
  React.useEffect(() => {
    if (transit?.recommended_multiplier && transit.recommended_multiplier > 1.0) {
      setMultiplier(transit.recommended_multiplier);
    }
  }, [transit]);

  // Activate Mutation
  const activateMutation = useMutation({
    mutationFn: () =>
      appointmentApi.activateAuspiciousSurge({
        day: selectedDate,
        multiplier,
        custom_title: customTitle.trim() || undefined,
        open_surge_window: openSurgeWindow,
        from_time: fromTime,
        to_time: toTime,
      }),
    onSuccess: (res: AuspiciousTransitSurgeResult) => {
      toast.success(
        res.message ||
          (t(`Surge Pricing (${multiplier}x) activated successfully!`, `তৎকাল সার্জ (${multiplier}x) সফলভাবে সক্রিয় করা হয়েছে!`, `तत्काल दर (${multiplier}x) चालू हो गई!`))
      );
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["astrologer", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["auspicious-transit", selectedDate] });
    },
    onError: (err: any) => {
      const msg = err?.message || (t("Failed to activate surge pricing.", "সার্জ সক্রিয় করতে ব্যর্থ হয়েছে।", "तत्काल दर चालू नहीं हो सकी।"));
      toast.error(msg);
    },
  });

  // Deactivate Mutation
  const deactivateMutation = useMutation({
    mutationFn: () => appointmentApi.deactivateAuspiciousSurge(selectedDate),
    onSuccess: (res) => {
      toast.success(
        res.message ||
          (t("Surge pricing deactivated. Standard rates restored.", "তৎকাল সার্জ নিষ্ক্রিয় করা হয়েছে ও স্বাভাবিক রেট পুনঃস্থাপিত হয়েছে।", "तत्काल दर बंद कर दी गई। सामान्य फ़ीस फिर लागू है।"))
      );
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["astrologer", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["auspicious-transit", selectedDate] });
    },
    onError: (err: any) => {
      const msg = err?.message || (t("Failed to deactivate surge pricing.", "সার্জ নিষ্ক্রিয় করতে ব্যর্থ হয়েছে।", "तत्काल दर बंद नहीं हो सकी।"));
      toast.error(msg);
    },
  });

  if (!isAstrologerRole) {
    return null;
  }

  const isAuspicious = Boolean(transit?.is_auspicious_transit_day);
  const dayHi = transit?.event_key ? DAY_HI[transit.event_key] : undefined;
  const isPending = activateMutation.isPending || deactivateMutation.isPending;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border p-5 sm:p-6 transition-all duration-300 shadow-sm",
        isAuspicious
          ? "border-amber-500/40 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-purple-950/20 shadow-amber-500/5 ring-1 ring-amber-500/20"
          : "border-border bg-card/60"
      )}
    >
      {/* Background celestial glow decoration */}
      {isAuspicious && (
        <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-amber-500/10 blur-3xl" />
      )}

      {/* Header bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-border/60">
        <div className="flex items-start sm:items-center gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl",
              isAuspicious
                ? "bg-gradient-to-tr from-amber-500 to-amber-400 text-white shadow-md shadow-amber-500/20 animate-pulse"
                : "bg-surface-muted text-muted-foreground"
            )}
          >
            {transit?.event_key?.includes("grahan") ? (
              <Moon className="size-5" />
            ) : transit?.event_key?.includes("pushya") ? (
              <Sparkles className="size-5" />
            ) : isAuspicious ? (
              <Flame className="size-5" />
            ) : (
              <Sun className="size-5" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg text-foreground">
                {t("Auspicious Transit Tatkal Surge", "শুভ তিথিতে তৎকাল সার্জ প্রাইসিং", "शुभ तिथि पर तत्काल दर")}
              </h3>
              {isAuspicious ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30">
                  <Sparkles className="size-3" />
                  {transit?.demand_factor} {t("Demand Surge", "প্রতিকার চাহিদা সার্জ", "ज़्यादा मांग")}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {t("Regular Transit", "স্বাভাবিক তিথি", "सामान्य तिथि")}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("1-Click activate +25% or +50% sacred Tatkal consultation rates during peak spiritual demand", "অমাবস্যা, পূর্ণিমা, শনি প্রদোষ বা গ্রহণ লগ্নে ১-ক্লিকে ২৫% বা ৫০% প্রিমিয়াম রেট নির্ধারণ করুন", "अमावस्या, पूर्णिमा या ग्रहण जैसे दिनों में एक क्लिक से 25% या 50% अधिक फ़ीस लागू करें")}
            </p>
          </div>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <KundliDateInput
            compact
            value={selectedDate}
            onChange={(v) => v && setSelectedDate(v)}
          />
          <button
            type="button"
            onClick={() => refetchTransit()}
            disabled={isTransitLoading}
            className="rounded-lg border border-border bg-background p-1.5 text-muted-foreground hover:text-foreground transition-colors"
            title={t("Refresh Transit Calculation", "তিথি আবার গণনা করুন", "तिथि की गणना फिर से करें")}
          >
            <RefreshCw className={cn("size-3.5", isTransitLoading && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Transit Insight Card */}
      <div className="mt-4">
        {isTransitLoading ? (
          <div className="flex items-center gap-2 py-3 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-amber-500" />
            <span>{t("Calculating Vedic planetary transit...", "বৈদিক ট্রানজিট ও তিথি গণনা করা হচ্ছে...", "तिथि और गोचर की गणना हो रही है...")}</span>
          </div>
        ) : transit ? (
          <div
            className={cn(
              "rounded-xl p-3.5 sm:p-4 text-xs transition-colors",
              isAuspicious
                ? "bg-amber-500/10 border border-amber-500/20 text-amber-950 dark:text-amber-100"
                : "bg-surface-muted/50 border border-border/50 text-foreground"
            )}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-amber-500/10">
              <div className="flex items-center gap-2 font-semibold">
                <span className="size-2 rounded-full bg-amber-500 animate-ping" />
                <span className="text-sm">
                  {t(transit.event_name_en || "Sacred Transit", transit.event_name_bn || "শুভ লগ্ন", dayHi?.name || transit.event_name_en || "शुभ दिन")}
                </span>
                <span className="text-muted-foreground font-normal">
                  ({t(transit.paksha_en, transit.paksha_bn || transit.paksha_en, transit.paksha_en === "Shukla Paksha" ? "शुक्ल पक्ष" : transit.paksha_en === "Krishna Paksha" ? "कृष्ण पक्ष" : transit.paksha_en)} • {t("Tithi", "তিথি", "तिथि")} {transit.tithi_num})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xs text-muted-foreground">
                  {t("Recommended Surge:", "সুপারিশকৃত রেট:", "सुझाई गई दर:")}
                </span>
                <Badge tone="gold" className="font-bold">
                  {transit.recommended_multiplier}x
                </Badge>
              </div>
            </div>

            {transit.spiritual_reason_bn && (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                <strong className="text-foreground">{t("Spiritual Significance: ", "আধ্যাত্মিক তাৎপর্য: ", "आध्यात्मिक महत्व: ")}</strong>
                {t(transit.spiritual_reason_en, transit.spiritual_reason_bn, dayHi?.reason || transit.spiritual_reason_en)}
              </p>
            )}

            {transit.remedy_focus_bn && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-2xs font-medium text-foreground">
                  {t("High-Demand Remedies:", "উচ্চ চাহিদাসম্পন্ন প্রতিকারসমূহ:", "ज़्यादा मांग वाले उपाय:")}
                </span>
                <span className="inline-block rounded-md bg-amber-500/15 px-2 py-0.5 text-2xs font-semibold text-amber-800 dark:text-amber-200">
                  {t(transit.remedy_focus_en || transit.remedy_focus_bn, transit.remedy_focus_bn, dayHi?.remedy || transit.remedy_focus_en)}
                </span>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Surge Controls Form */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-3 border-t border-border/40">
        {/* Left Column: Multiplier Chips */}
        <div className="md:col-span-7 space-y-2">
          <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <TrendingUp className="size-3.5 text-amber-600 dark:text-amber-400" />
            <span>{t("Select Tatkal Surge Multiplier:", "তৎকাল প্রিমিয়াম রেট সিলেক্ট করুন:", "तत्काल दर चुनें:")}</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { val: 1.25, label: "+25% (1.25x)", noteBn: "হালকা বৃদ্ধি", noteHi: "हल्की बढ़ोतरी" },
              { val: 1.5, label: "+50% (1.50x)", noteBn: "প্রস্তাবিত", noteHi: "सुझाया गया" },
              { val: 2.0, label: "+100% (2.00x)", noteBn: "মহাযোগ প্রিমিয়াম", noteHi: "महायोग प्रीमियम" },
            ].map((opt) => {
              const isSelected = multiplier === opt.val;
              return (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setMultiplier(opt.val)}
                  className={cn(
                    "flex flex-col items-start rounded-xl px-3 py-2 text-left transition-all border cursor-pointer",
                    isSelected
                      ? "border-amber-500 bg-amber-500/15 text-amber-900 dark:text-amber-100 ring-2 ring-amber-500/30"
                      : "border-border bg-background hover:bg-surface-muted text-muted-foreground"
                  )}
                >
                  <span className="text-xs font-bold text-foreground">{opt.label}</span>
                  <span className="text-3xs text-muted-foreground">{t(`${opt.val}x standard rate`, opt.noteBn, opt.noteHi)}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Options */}
          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={openSurgeWindow}
                onChange={(e) => setOpenSurgeWindow(e.target.checked)}
                className="size-3.5 rounded border-border text-amber-500 focus:ring-amber-500"
              />
              <span>
                {t("Auto-open Tatkal availability window if none exists today", "স্লট না থাকলে তাৎক্ষণিক ইমার্জেন্সি উইন্ডো খুলুন (10:00 - 22:00 IST)", "आज कोई स्लॉट न हो तो तुरंत समय खोलें (10:00 - 22:00 IST)")}
              </span>
            </label>
          </div>
        </div>

        {/* Right Column: 1-Click Action Buttons & Current Status */}
        <div className="md:col-span-5 flex flex-col justify-end gap-2.5 sm:border-l sm:border-border/40 sm:pl-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{t("Surge Status:", "সার্জ স্ট্যাটাস:", "दर की स्थिति:")}</span>
            {isSurgeCurrentlyActive ? (
              <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                <Zap className="size-3.5 fill-amber-500 text-amber-500" />
                {t(`Active (${activeMultiplier}x Rate)`, `সক্রিয় (${activeMultiplier}x রেট)`, `चालू (${activeMultiplier}x दर)`)}
              </span>
            ) : (
              <span className="text-muted-foreground font-medium">
                {t("Standard Rate (1.0x)", "স্বাভাবিক মূল্যমান (1.0x)", "सामान्य दर (1.0x)")}
              </span>
            )}
          </div>

          {/* Action Trigger Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              type="button"
              variant={isAuspicious ? "primary" : "secondary"}
              disabled={isPending}
              onClick={() => activateMutation.mutate()}
              className={cn(
                "flex-1 items-center justify-center gap-1.5 shadow-sm font-semibold",
                isAuspicious && "bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white"
              )}
            >
              {activateMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Zap className="size-4 fill-current" />
              )}
              <span>
                {t(`1-Click Activate ${multiplier}x Surge`, `১-ক্লিকে ${multiplier}x সার্জ চালু করুন`, `${multiplier}x दर चालू करें`)}
              </span>
            </Button>

            {isSurgeCurrentlyActive && (
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => deactivateMutation.mutate()}
                className="items-center justify-center gap-1 border-border hover:bg-surface-muted text-muted-foreground hover:text-foreground text-xs"
                title={t("Deactivate Surge and revert to 1.0x standard card rate", "তৎকাল রেট বন্ধ করে স্বাভাবিক রেটে ফিরুন", "तत्काल दर बंद करके सामान्य फ़ीस पर लौटें")}
              >
                {deactivateMutation.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Power className="size-3.5 text-rose-500" />
                )}
                <span>{t("Revert Standard", "স্বাভাবিক রেটে ফেরান", "सामान्य दर पर लौटें")}</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
