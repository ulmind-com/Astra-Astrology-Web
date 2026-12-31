"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  CalendarDays,
  Sparkles,
  X,
  Flame,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type { AstrologyLanguage } from "@/types";

const CALENDAR_I18N = {
  en: {
    today: "Today",
    tomorrow: "Tomorrow",
    fullMonth: "Month View",
    compactWeek: "Week View",
    selectDate: "Select Consultation Date",
    availableSlots: "Active Booking Matrix",
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    weekdaysFull: [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
    months: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    monthsShort: [
      "JAN",
      "FEB",
      "MAR",
      "APR",
      "MAY",
      "JUN",
      "JUL",
      "AUG",
      "SEP",
      "OCT",
      "NOV",
      "DEC",
    ],
    shortcutToday: "Today",
    shortcutTomorrow: "Tomorrow",
    shortcutWeekend: "This Weekend",
    prevWeek: "Previous 7 Days",
    nextWeek: "Next 7 Days",
    prevMonth: "Previous Month",
    nextMonth: "Next Month",
    close: "Close Calendar",
  },
  bn: {
    today: "আজ",
    tomorrow: "আগামীকাল",
    fullMonth: "মাসিক ক্যালেন্ডার",
    compactWeek: "সাপ্তাহিক ভিউ",
    selectDate: "পরামর্শের তারিখ নির্বাচন করুন",
    availableSlots: "লাইভ বুকিং ম্যাট্রিক্স",
    weekdays: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"],
    weekdaysFull: [
      "রবিবার",
      "সোমবার",
      "মঙ্গলবার",
      "বুধবার",
      "বৃহস্পতিবার",
      "শুক্রবার",
      "শনিবার",
    ],
    months: [
      "জানুয়ারি",
      "ফেব্রুয়ারি",
      "মার্চ",
      "এপ্রিল",
      "মে",
      "জুন",
      "জুলাই",
      "আগস্ট",
      "সেপ্টেম্বর",
      "অক্টোবর",
      "নভেম্বর",
      "ডিসেম্বর",
    ],
    monthsShort: [
      "জানু",
      "ফেব্রু",
      "মার্চ",
      "এপ্রিল",
      "মে",
      "জুন",
      "জুলাই",
      "আগস্ট",
      "সেপ্টে",
      "অক্টো",
      "নভে",
      "ডিসে",
    ],
    shortcutToday: "আজকে",
    shortcutTomorrow: "আগামীকাল",
    shortcutWeekend: "এই সপ্তাহান্তে",
    prevWeek: "পূর্ববর্তী ৭ দিন",
    nextWeek: "পরবর্তী ৭ দিন",
    prevMonth: "পূর্ববর্তী মাস",
    nextMonth: "পরবর্তী মাস",
    close: "ক্যালেন্ডার বন্ধ করুন",
  },
  hi: {
    today: "आज",
    tomorrow: "कल",
    fullMonth: "मासिक कैलेंडर",
    compactWeek: "साप्ताहिक दृश्य",
    selectDate: "परामर्श की तिथि चुनें",
    availableSlots: "लाइव बुकिंग मैट्रिक्स",
    weekdays: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
    weekdaysFull: [
      "रविवार",
      "सोमवार",
      "मंगलवार",
      "बुधवार",
      "गुरुवार",
      "शुक्रवार",
      "शनिवार",
    ],
    months: [
      "जनवरी",
      "फ़रवरी",
      "मार्च",
      "अप्रैल",
      "मई",
      "जून",
      "जुलाई",
      "अगस्त",
      "सितंबर",
      "अक्टूबर",
      "नवंबर",
      "दिसंबर",
    ],
    monthsShort: [
      "जन",
      "फ़र",
      "मार्च",
      "अप्रै",
      "मई",
      "जून",
      "जुला",
      "अग",
      "सितं",
      "अक्टू",
      "नवं",
      "दिसं",
    ],
    shortcutToday: "आज",
    shortcutTomorrow: "कल",
    shortcutWeekend: "इस सप्ताहांत",
    prevWeek: "पिछले 7 दिन",
    nextWeek: "अगले 7 दिन",
    prevMonth: "पिछला महीना",
    nextMonth: "अगला महीना",
    close: "कैलेंडर बंद करें",
  },
} as const;

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

interface AppointmentCalendarPickerProps {
  selectedDayKey: string;
  onSelectDay: (key: string) => void;
  language?: AstrologyLanguage;
  auspiciousDates?: Record<string, string>; // key -> event name
}

export function AppointmentCalendarPicker({
  selectedDayKey,
  onSelectDay,
  language = "en",
  auspiciousDates = {},
}: AppointmentCalendarPickerProps) {
  const t = CALENDAR_I18N[language] ?? CALENDAR_I18N.en;

  // Normalized today (midnight IST/local)
  const today = React.useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const todayKey = React.useMemo(() => toKey(today), [today]);

  const tomorrowKey = React.useMemo(() => {
    const tom = new Date(today);
    tom.setDate(tom.getDate() + 1);
    return toKey(tom);
  }, [today]);

  // Current selected date object
  const selectedDate = React.useMemo(() => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(selectedDayKey)) {
      return parseKey(selectedDayKey);
    }
    return today;
  }, [selectedDayKey, today]);

  // View state: Full month modal open/closed
  const [isMonthViewOpen, setIsMonthViewOpen] = React.useState(false);

  // Month navigation state for Month View
  const [viewMonthDate, setViewMonthDate] = React.useState<Date>(() => {
    return new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  });

  // Week offset state (0 = starting from today, 1 = +7 days, etc.)
  const [weekOffset, setWeekOffset] = React.useState(0);

  // Keep week view aligned when user selects a date from monthly view
  React.useEffect(() => {
    const diffTime = selectedDate.getTime() - today.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays >= 0) {
      const targetWeek = Math.floor(diffDays / 7);
      setWeekOffset(targetWeek);
    }
    setViewMonthDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  }, [selectedDate, today]);

  // 7-Day Window based on weekOffset
  const currentWeekDays = React.useMemo(() => {
    const days = [];
    const start = new Date(today);
    start.setDate(start.getDate() + weekOffset * 7);

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const key = toKey(d);
      const isPast = d.getTime() < today.getTime();
      const isToday = key === todayKey;
      const isTomorrow = key === tomorrowKey;
      const dayIndex = d.getDay(); // 0 = Sun
      const monthIndex = d.getMonth();

      days.push({
        date: d,
        key,
        dayNumber: d.getDate(),
        dayName: t.weekdays[dayIndex],
        dayNameFull: t.weekdaysFull[dayIndex],
        monthName: t.monthsShort[monthIndex],
        isPast,
        isToday,
        isTomorrow,
        auspiciousTag: auspiciousDates[key],
      });
    }
    return days;
  }, [today, weekOffset, todayKey, tomorrowKey, t, auspiciousDates]);

  // Week range label (e.g., "Nov 29 - Dec 05, 2026")
  const weekRangeLabel = React.useMemo(() => {
    if (currentWeekDays.length === 0) return "";
    const first = currentWeekDays[0];
    const last = currentWeekDays[6];
    const firstMonth = t.months[first.date.getMonth()];
    const lastMonth = t.months[last.date.getMonth()];
    const year = first.date.getFullYear();

    if (first.date.getMonth() === last.date.getMonth()) {
      return `${firstMonth} ${first.dayNumber} – ${last.dayNumber}, ${year}`;
    }
    const lastYear = last.date.getFullYear();
    if (lastYear !== year) {
      return `${firstMonth} ${first.dayNumber}, ${year} – ${lastMonth} ${last.dayNumber}, ${lastYear}`;
    }
    return `${firstMonth} ${first.dayNumber} – ${lastMonth} ${last.dayNumber}, ${year}`;
  }, [currentWeekDays, t]);

  // Monthly Calendar Grid Generator
  const monthDays = React.useMemo(() => {
    const year = viewMonthDate.getFullYear();
    const month = viewMonthDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday
    const totalDays = new Date(year, month + 1, 0).getDate(); // 28-31

    const days: Array<{
      date: Date | null;
      key: string | null;
      dayNumber: number | null;
      isPast: boolean;
      isToday: boolean;
      isSelected: boolean;
      auspiciousTag?: string;
    }> = [];

    // Leading empty slots
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({
        date: null,
        key: null,
        dayNumber: null,
        isPast: true,
        isToday: false,
        isSelected: false,
      });
    }

    // Days of current month
    for (let d = 1; d <= totalDays; d++) {
      const dateObj = new Date(year, month, d);
      const key = toKey(dateObj);
      const isPast = dateObj.getTime() < today.getTime();
      const isToday = key === todayKey;
      const isSelected = key === selectedDayKey;

      days.push({
        date: dateObj,
        key,
        dayNumber: d,
        isPast,
        isToday,
        isSelected,
        auspiciousTag: auspiciousDates[key],
      });
    }

    return days;
  }, [viewMonthDate, today, todayKey, selectedDayKey, auspiciousDates]);

  // Month navigation handlers
  const handlePrevMonth = () => {
    setViewMonthDate(
      new Date(viewMonthDate.getFullYear(), viewMonthDate.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setViewMonthDate(
      new Date(viewMonthDate.getFullYear(), viewMonthDate.getMonth() + 1, 1)
    );
  };

  const canGoPrevMonth = React.useMemo(() => {
    return (
      viewMonthDate.getFullYear() > today.getFullYear() ||
      viewMonthDate.getMonth() > today.getMonth()
    );
  }, [viewMonthDate, today]);

  // Weekend shortcut calculation
  const handleSelectWeekend = () => {
    const now = new Date(today);
    const day = now.getDay();
    const daysUntilSaturday = (6 - day + 7) % 7 || 7;
    now.setDate(now.getDate() + daysUntilSaturday);
    onSelectDay(toKey(now));
  };

  return (
    <div className="relative w-full select-none">
      {/* =========================================================================
          MAIN CALENDAR HEADER & SHORTCUT TOOLBAR
      ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
        {/* Left: Selected Date Summary & Range */}
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-900 shadow-2xs">
            <CalendarDays className="size-4 text-amber-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm sm:text-base font-black tracking-tight text-stone-900">
                {weekRangeLabel}
              </span>
              <span className="hidden sm:inline-block size-1 rounded-full bg-amber-500" />
              <span className="hidden sm:inline-block text-2xs font-bold text-amber-900/70 uppercase tracking-wider">
                {t.selectDate}
              </span>
            </div>
            <p className="text-2xs font-medium text-stone-500">
              {t.weekdaysFull[selectedDate.getDay()]},{" "}
              {t.months[selectedDate.getMonth()]} {selectedDate.getDate()},{" "}
              {selectedDate.getFullYear()}
            </p>
          </div>
        </div>

        {/* Right: Quick Shortcuts & Month Calendar Modal Toggle */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Today Shortcut */}
          <button
            type="button"
            onClick={() => {
              setWeekOffset(0);
              onSelectDay(todayKey);
            }}
            className={cn(
              "rounded-xl px-3 py-1.5 text-xs font-bold transition-all border cursor-pointer",
              selectedDayKey === todayKey
                ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                : "border-stone-200 bg-white/95 text-stone-700 hover:border-amber-400 hover:bg-amber-50/60"
            )}
          >
            {t.shortcutToday}
          </button>

          {/* Tomorrow Shortcut */}
          <button
            type="button"
            onClick={() => onSelectDay(tomorrowKey)}
            className={cn(
              "rounded-xl px-3 py-1.5 text-xs font-bold transition-all border cursor-pointer",
              selectedDayKey === tomorrowKey
                ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                : "border-stone-200 bg-white/95 text-stone-700 hover:border-amber-400 hover:bg-amber-50/60"
            )}
          >
            {t.shortcutTomorrow}
          </button>

          {/* This Weekend Shortcut */}
          <button
            type="button"
            onClick={handleSelectWeekend}
            className="hidden md:inline-flex rounded-xl border border-stone-200 bg-white/95 px-3 py-1.5 text-xs font-bold text-stone-700 hover:border-amber-400 hover:bg-amber-50/60 transition-all cursor-pointer"
          >
            {t.shortcutWeekend}
          </button>

          {/* Full Month Calendar Toggle Button */}
          <button
            type="button"
            onClick={() => setIsMonthViewOpen((v) => !v)}
            aria-expanded={isMonthViewOpen}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-black transition-all border shadow-xs cursor-pointer",
              isMonthViewOpen
                ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-700 shadow-amber-600/30"
                : "border-amber-500/30 bg-gradient-to-r from-amber-50 to-orange-50 text-amber-950 hover:border-amber-500/60 hover:shadow-sm"
            )}
          >
            <Calendar className="size-3.5 text-amber-600" />
            <span>{isMonthViewOpen ? t.compactWeek : t.fullMonth}</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          VIEW A: CLEAN 7-DAY WEEKLY CALENDAR STRIP (No ugly overflow slider)
      ========================================================================= */}
      {!isMonthViewOpen && (
        <div className="relative flex items-center gap-2">
          {/* Previous 7-Day Week Button */}
          <button
            type="button"
            onClick={() => setWeekOffset((prev) => Math.max(0, prev - 1))}
            disabled={weekOffset <= 0}
            aria-label={t.prevWeek}
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-2xl border transition-all cursor-pointer shadow-xs",
              weekOffset <= 0
                ? "opacity-40 cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400"
                : "border-amber-500/25 bg-white text-stone-700 hover:border-amber-500 hover:bg-amber-50 hover:text-amber-950 active:scale-95"
            )}
          >
            <ChevronLeft className="size-4.5" />
          </button>

          {/* 7-Column Symmetrical Week Grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 flex-1 min-w-0">
            {currentWeekDays.map((item) => {
              const isSelected = item.key === selectedDayKey;

              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={item.isPast}
                  onClick={() => onSelectDay(item.key)}
                  className={cn(
                    "group relative flex flex-col items-center justify-center py-3 px-1 sm:px-2 rounded-2xl transition-all duration-200 border select-none cursor-pointer",
                    item.isPast
                      ? "opacity-35 cursor-not-allowed border-stone-200 bg-stone-50 text-stone-400"
                      : isSelected
                      ? "bg-gradient-to-b from-[#EA580C] via-[#D97706] to-[#B45309] text-white border-[#B45309] shadow-[0_10px_25px_-5px_rgba(217,119,6,0.4)] scale-[1.03] z-10 ring-2 ring-amber-300/50"
                      : "bg-white/95 text-stone-800 border-amber-500/20 hover:border-amber-400 hover:bg-amber-50/70 hover:-translate-y-0.5 shadow-2xs"
                  )}
                >
                  {/* Day Name */}
                  <span
                    className={cn(
                      "text-3xs sm:text-2xs font-black uppercase tracking-wider",
                      isSelected ? "text-amber-100" : "text-stone-400 group-hover:text-amber-700"
                    )}
                  >
                    {item.dayName}
                  </span>

                  {/* Day Number */}
                  <span className="font-display text-lg sm:text-2xl font-black tabular-nums my-0.5 sm:my-1">
                    {item.dayNumber}
                  </span>

                  {/* Month Name */}
                  <span
                    className={cn(
                      "text-3xs font-bold uppercase",
                      isSelected ? "text-amber-100" : "text-stone-500"
                    )}
                  >
                    {item.monthName}
                  </span>

                  {/* Top Floating Badge for Today / Tomorrow */}
                  {item.isToday && (
                    <span
                      className={cn(
                        "absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap rounded-full px-2 py-0.5 text-5xs font-black uppercase tracking-wider shadow-sm ring-1 ring-white/80",
                        isSelected
                          ? "bg-white text-amber-950 font-black"
                          : "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                      )}
                    >
                      {t.today}
                    </span>
                  )}

                  {item.isTomorrow && (
                    <span
                      className={cn(
                        "absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap rounded-full px-2 py-0.5 text-5xs font-black uppercase tracking-wider shadow-sm ring-1 ring-white/80",
                        isSelected
                          ? "bg-white text-amber-950 font-black"
                          : "bg-sky-600 text-white"
                      )}
                    >
                      {t.tomorrow}
                    </span>
                  )}

                  {/* Auspicious Tithi / Muhurat Indicator Dot */}
                  {item.auspiciousTag && !isSelected && (
                    <span
                      title={item.auspiciousTag}
                      className="absolute bottom-1 size-1.5 rounded-full bg-amber-500 shadow-xs"
                    />
                  )}

                  {/* Active Bottom Indicator Dot */}
                  {isSelected && (
                    <span className="absolute bottom-1 size-1.5 rounded-full bg-white shadow-xs" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Next 7-Day Week Button */}
          <button
            type="button"
            onClick={() => setWeekOffset((prev) => prev + 1)}
            aria-label={t.nextWeek}
            className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-amber-500/25 bg-white text-stone-700 hover:border-amber-500 hover:bg-amber-50 hover:text-amber-950 active:scale-95 transition-all cursor-pointer shadow-xs"
          >
            <ChevronRight className="size-4.5" />
          </button>
        </div>
      )}

      {/* =========================================================================
          VIEW B: FULL MONTHLY CALENDAR GRID (Interactive Accordion / Modal View)
      ========================================================================= */}
      <AnimatePresence>
        {isMonthViewOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="mt-2 rounded-3xl border border-amber-500/30 bg-white/95 backdrop-blur-md p-5 sm:p-6 shadow-xl shadow-amber-900/10"
          >
            {/* Monthly Navigation Header */}
            <div className="flex items-center justify-between pb-4 border-b border-amber-500/15">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  disabled={!canGoPrevMonth}
                  aria-label={t.prevMonth}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-xl border transition-all",
                    !canGoPrevMonth
                      ? "opacity-30 cursor-not-allowed border-stone-200 text-stone-300"
                      : "border-amber-500/30 bg-white text-stone-700 hover:bg-amber-50 hover:border-amber-400"
                  )}
                >
                  <ChevronLeft className="size-4" />
                </button>

                <h3 className="font-display text-base sm:text-lg font-black text-stone-900">
                  {t.months[viewMonthDate.getMonth()]} {viewMonthDate.getFullYear()}
                </h3>

                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label={t.nextMonth}
                  className="flex size-8 items-center justify-center rounded-xl border border-amber-500/30 bg-white text-stone-700 hover:bg-amber-50 hover:border-amber-400 transition-all"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsMonthViewOpen(false)}
                className="flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-bold text-stone-600 hover:bg-stone-100 transition-colors"
              >
                <X className="size-3.5" />
                <span>{t.close}</span>
              </button>
            </div>

            {/* 7-Weekday Column Headers */}
            <div className="grid grid-cols-7 gap-1.5 pt-3 pb-1 text-center">
              {t.weekdays.map((dayName, idx) => (
                <span
                  key={dayName}
                  className={cn(
                    "text-2xs font-black uppercase tracking-wider py-1",
                    idx === 0 || idx === 6 ? "text-amber-700" : "text-stone-400"
                  )}
                >
                  {dayName}
                </span>
              ))}
            </div>

            {/* Month Days Grid */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2 pt-1">
              {monthDays.map((item, index) => {
                if (!item.date || !item.key || item.dayNumber === null) {
                  return <div key={`empty-${index}`} className="h-11 sm:h-12" />;
                }

                const isSelected = item.isSelected;
                const isPast = item.isPast;

                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={isPast}
                    onClick={() => {
                      if (!isPast && item.key) {
                        onSelectDay(item.key);
                        setIsMonthViewOpen(false);
                      }
                    }}
                    className={cn(
                      "relative flex flex-col items-center justify-center h-11 sm:h-12 rounded-xl transition-all duration-150 border select-none cursor-pointer",
                      isPast
                        ? "opacity-30 cursor-not-allowed border-transparent text-stone-400"
                        : isSelected
                        ? "bg-gradient-to-b from-[#EA580C] to-[#D97706] text-white border-[#B45309] shadow-md scale-[1.04] z-10 font-black ring-2 ring-amber-300/40"
                        : "border-stone-200/80 bg-white text-stone-800 hover:border-amber-400 hover:bg-amber-50 hover:shadow-2xs font-bold"
                    )}
                  >
                    <span className="text-xs sm:text-sm tabular-nums">
                      {item.dayNumber}
                    </span>

                    {item.isToday && (
                      <span
                        className={cn(
                          "text-5xs font-black uppercase tracking-tight -mt-0.5",
                          isSelected ? "text-amber-100" : "text-amber-600"
                        )}
                      >
                        {t.today}
                      </span>
                    )}

                    {item.auspiciousTag && !isSelected && (
                      <span
                        title={item.auspiciousTag}
                        className="size-1 rounded-full bg-amber-500 absolute bottom-1"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
