"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  BookOpen,
  Calendar,
  Compass,
  Heart,
  ShieldAlert,
  Volume2,
} from "lucide-react";
import type { AstrologyLanguage, NakshatraCalculateResult } from "@/types";
import { toLocalizedDigits } from "@/lib/kundli-translations";

function pickLang(en?: string | null, bn?: string | null, hi?: string | null, lang: AstrologyLanguage = "en"): string {
  if (lang === "bn") return bn || en || hi || "";
  if (lang === "hi") return hi || en || bn || "";
  return en || bn || hi || "";
}

export function PanchakAlertCard({
  panchakStatus,
  language,
}: {
  panchakStatus?: NakshatraCalculateResult["panchak_status"];
  language: AstrologyLanguage;
}) {
  if (!panchakStatus) return null;
  const natal = panchakStatus.natal || {};
  const today = panchakStatus.today || {};

  const renderBox = (label: string, item: Record<string, unknown>) => {
    const active = Boolean(item.is_panchak);
    const title = pickLang(
      String(item.panchak_type || ""),
      item.panchak_type_bn ? String(item.panchak_type_bn) : null,
      item.panchak_type_hi ? String(item.panchak_type_hi) : null,
      language,
    );
    const desc = pickLang(
      String(item.description || ""),
      item.description_bn ? String(item.description_bn) : null,
      item.description_hi ? String(item.description_hi) : null,
      language,
    );
    return (
      <div
        className={`rounded-2xl border p-4 ${
          active ? "border-amber-300 bg-amber-50/70" : "border-emerald-200 bg-emerald-50/50"
        }`}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600">{label}</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
              active ? "bg-amber-200 text-amber-950" : "bg-emerald-200/80 text-emerald-900"
            }`}
          >
            {title}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-stone-700">{desc}</p>
      </div>
    );
  };

  return (
    <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm space-y-4">
      <div className="flex items-center gap-3">
        <div className="size-11 rounded-2xl bg-amber-500/15 text-amber-700 flex items-center justify-center">
          <ShieldAlert className="size-6" />
        </div>
        <div>
          <h4 className="font-display text-lg sm:text-xl font-bold text-foreground">
            {language === "bn"
              ? "বৈদিক পঞ্চক বিচার (ধনিষ্ঠা ৩য় পদ – রেবতী)"
              : language === "hi"
              ? "वैदिक पंचक विचार (धनिष्ठा ३रा पाद – रेवती)"
              : "Vedic Panchak Status (Natal & Live Transit)"}
          </h4>
          <p className="text-xs text-muted-foreground">
            {language === "bn"
              ? "জন্মকালীন চন্দ্র ও আজকের গোচর চন্দ্র পঞ্চক অঞ্চলে রয়েছে কি না তাৎক্ষণিক যাচাই"
              : language === "hi"
              ? "जन्म चंद्र एवं आज के गोचर चंद्र की पंचक स्थिति का विश्लेषण"
              : "Evaluates whether Natal or Live Moon sits inside the 5-constellation Panchak zone (296°40'–360°)"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderBox(
          language === "bn" ? "জন্মকালীন পঞ্চক" : language === "hi" ? "जन्मकालीन पंचक" : "Birth Chart Panchak",
          natal,
        )}
        {renderBox(
          language === "bn" ? "আজকের গোচর পঞ্চক" : language === "hi" ? "आज का गोचर पंचक" : "Today's Transit Panchak",
          today,
        )}
      </div>
    </div>
  );
}

export function AbhijitKalachakraCard({
  abhijitStatus,
  language,
}: {
  abhijitStatus?: NakshatraCalculateResult["abhijit_status"];
  language: AstrologyLanguage;
}) {
  if (!abhijitStatus) return null;
  const note = pickLang(
    abhijitStatus.abhijit_note_en,
    abhijitStatus.abhijit_note_bn,
    abhijitStatus.abhijit_note_hi,
    language,
  );

  return (
    <div className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-card to-amber-50/40 p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
            <Compass className="size-6" />
          </div>
          <div>
            <h4 className="font-display text-lg sm:text-xl font-bold text-foreground">
              {language === "bn"
                ? "অভিজিৎ (২৮তম নক্ষত্র), অষ্টোত্তরী ও কালচক্র দশা"
                : language === "hi"
                ? "अभिजित (२८वां नक्षत्र), अष्टोत्तरी एवं कालचक्र दशा"
                : "28th Star Abhijit, Ashtottari & BPHS Kalachakra"}
            </h4>
            <p className="text-xs text-muted-foreground">{abhijitStatus.abhijit_span_label}</p>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-extrabold ${
            abhijitStatus.is_abhijit
              ? "bg-amber-500 text-stone-950"
              : "bg-slate-200 text-slate-800"
          }`}
        >
          {abhijitStatus.is_abhijit
            ? language === "bn"
              ? "অভিজিৎ যোগ সক্রিয়"
              : language === "hi"
              ? "अभिजित सक्रिय"
              : "Born in Abhijit"
            : language === "bn"
            ? "স্ট্যান্ডার্ড ২৭-নক্ষত্র"
            : language === "hi"
            ? "मानक २७-नक्षत्र"
            : "Standard 27-Star"}
        </span>
      </div>

      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">{note}</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-indigo-200/70 bg-white/80 p-3.5">
          <div className="text-[10px] font-bold uppercase text-stone-500">
            {language === "bn" ? "কালচক্র পরমায়ু ও বর্গ" : language === "hi" ? "कालचक्र वर्ग व आयु" : "Kalachakra Cycle"}
          </div>
          <div className="text-sm font-extrabold text-indigo-950 mt-1">
            {abhijitStatus.kalachakra_varga} • {toLocalizedDigits(abhijitStatus.kalachakra_paramayus, language)} {language === "bn" ? "বর্ষ" : language === "hi" ? "वर्ष" : "yrs"}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200/70 bg-white/80 p-3.5">
          <div className="text-[10px] font-bold uppercase text-stone-500">
            {language === "bn" ? "দেহ রাশি (Deha)" : language === "hi" ? "देह राशि" : "Deha Rashi (Body)"}
          </div>
          <div className="text-sm font-extrabold text-indigo-950 mt-1">
            {abhijitStatus.kalachakra_deha_local}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200/70 bg-white/80 p-3.5">
          <div className="text-[10px] font-bold uppercase text-stone-500">
            {language === "bn" ? "জীব রাশি (Jeeva)" : language === "hi" ? "जीव राशि" : "Jeeva Rashi (Soul)"}
          </div>
          <div className="text-sm font-extrabold text-indigo-950 mt-1">
            {abhijitStatus.kalachakra_jeeva_local}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200/70 bg-white/80 p-3.5">
          <div className="text-[10px] font-bold uppercase text-stone-500">
            {language === "bn" ? "অষ্টোত্তরী (১০৮ বছর)" : language === "hi" ? "अष्टोत्तरी (१०८ वर्ष)" : "Ashtottari Balance"}
          </div>
          <div className="text-sm font-extrabold text-indigo-950 mt-1">
            {abhijitStatus.ashtottari_balance_planet} ({abhijitStatus.ashtottari_balance_text})
          </div>
        </div>
      </div>
    </div>
  );
}

export function KalapurushaBodyNamaksharSection({
  bodyPart,
  namaksharSound,
  language,
}: {
  bodyPart?: NakshatraCalculateResult["kalapurusha_body_part"];
  namaksharSound?: NakshatraCalculateResult["namakshar_sound_profile"];
  language: AstrologyLanguage;
}) {
  if (!bodyPart && !namaksharSound) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {bodyPart && (
        <div className="rounded-3xl border border-rose-200/80 bg-rose-50/40 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-xl bg-rose-500/15 text-rose-700 flex items-center justify-center">
              <Activity className="size-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold text-stone-900">
                {language === "bn"
                  ? "কালপুরুষ দেহ-অঙ্গ ও স্বাস্থ্য প্রবণতা"
                  : language === "hi"
                  ? "कालपुरुष अंग एवं स्वास्थ्य संकेत"
                  : "Kalapurusha Body Seat & Medical Care"}
              </h4>
              <p className="text-xs font-bold text-rose-800">
                {pickLang(bodyPart.body_part_en, bodyPart.body_part_bn, bodyPart.body_part_hi, language)}
              </p>
            </div>
          </div>
          {bodyPart.facial_prana_bindu_en && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-rose-900 border border-rose-200">
              <span>
                {language === "bn" ? "মুখমণ্ডল প্রাণ-বিন্দু:" : language === "hi" ? "मुख प्राण-बिंदु:" : "Facial Prana Bindu:"}
              </span>
              <span>
                {language === "bn" ? bodyPart.facial_prana_bindu_bn || bodyPart.facial_prana_bindu_en : bodyPart.facial_prana_bindu_en}
              </span>
            </div>
          )}
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
            {pickLang(bodyPart.health_care_en, bodyPart.health_care_bn, bodyPart.health_care_hi, language)}
          </p>
        </div>
      )}

      {namaksharSound && (
        <div className="rounded-3xl border border-amber-300/80 bg-amber-50/40 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center">
              <Volume2 className="size-5" />
            </div>
            <div>
              <h4 className="font-display text-base font-bold text-stone-900">
                {language === "bn"
                  ? `নামাক্ষর ধ্বনি-কম্পন ("${namaksharSound.syllable}" / ${namaksharSound.initial_letter})`
                  : language === "hi"
                  ? `नामाक्षर ध्वनि-स्पंदन ("${namaksharSound.syllable}" / ${namaksharSound.initial_letter})`
                  : `Namakshar Sound Vibration ("${namaksharSound.syllable}" / ${namaksharSound.initial_letter})`}
              </h4>
              <p className="text-xs font-bold text-amber-900">
                {pickLang(namaksharSound.archetype_title_en, namaksharSound.archetype_title_bn, namaksharSound.archetype_title_hi, language)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-bold">
            <span className="rounded-lg bg-white px-2.5 py-1 border border-amber-200 text-stone-800">
              {pickLang(namaksharSound.ruling_graha_en, namaksharSound.ruling_graha_bn, namaksharSound.ruling_graha_hi, language)}
            </span>
            <span className="rounded-lg bg-white px-2.5 py-1 border border-amber-200 text-stone-800">
              {pickLang(namaksharSound.sound_element_en, namaksharSound.sound_element_bn, namaksharSound.sound_element_hi, language)}
            </span>
            <span className="rounded-lg bg-white px-2.5 py-1 border border-amber-200 text-stone-800">
              {pickLang(namaksharSound.direction_affinity_en, namaksharSound.direction_affinity_bn, namaksharSound.direction_affinity_hi, language)}
            </span>
          </div>

          <p className="text-xs text-stone-700 leading-relaxed">
            {pickLang(namaksharSound.vastu_tip_en, namaksharSound.vastu_tip_bn, namaksharSound.vastu_tip_hi, language)}
          </p>
        </div>
      )}
    </div>
  );
}

export function ThirtyDayTaraCalendarCard({
  rows,
  language,
}: {
  rows?: NakshatraCalculateResult["thirty_day_tara_calendar"];
  language: AstrologyLanguage;
}) {
  const [onlyAuspicious, setOnlyAuspicious] = React.useState(false);
  if (!rows || rows.length === 0) return null;

  const visible = onlyAuspicious ? rows.filter((r) => r.is_auspicious) : rows;

  return (
    <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <Calendar className="size-5 text-amber-500" />
            <span>
              {language === "bn"
                ? "আগামী ৩০ দিনের ব্যক্তিগত তারা-মুহূর্ত ক্যালেন্ডার"
                : language === "hi"
                ? "आगामी ३० दिनों का व्यक्तिगत तारा-मुहूर्त कैलेंडर"
                : "Next 30-Day Personal Tara & Panchak Muhurat Planner"}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {language === "bn"
              ? "আপনার নির্বাচিত অয়নামশা অনুযায়ী আগামী এক মাসের শুভ ও সতর্কতার দিনসমূহ"
              : language === "hi"
              ? "आपके चुने हुए अयनांश के अनुसार आगामी एक माह के शुभ व सावधानी के दिन"
              : "Day-by-day lunar nakshatra transit, 9-Tara favorability, and Panchak check in your selected ayanamsa"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnlyAuspicious((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            onlyAuspicious
              ? "bg-emerald-600 text-white border-emerald-600"
              : "bg-white text-stone-700 border-stone-200 hover:border-amber-400"
          }`}
        >
          {onlyAuspicious
            ? language === "bn"
              ? "সব ৩০ দিন দেখান"
              : language === "hi"
              ? "सभी ३० दिन दिखाएं"
              : "Show All 30 Days"
            : language === "bn"
            ? "শুধু শুভ দিন দেখান"
            : language === "hi"
            ? "केवल शुभ दिन दिखाएं"
            : "Only Auspicious Days"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        {visible.map((day) => {
          const wd = pickLang(day.weekday_en, day.weekday_bn, day.weekday_hi, language);
          const star = pickLang(day.moon_nakshatra_en, day.moon_nakshatra_bn, day.moon_nakshatra_hi, language);
          const tara = pickLang(day.tara_name_en, day.tara_name_bn, day.tara_name_hi, language);
          const pName = pickLang(day.panchak_type_en, day.panchak_type_bn, day.panchak_type_hi, language);
          return (
            <div
              key={day.date_iso}
              className={`rounded-2xl border p-3 text-xs transition-all ${
                day.is_auspicious
                  ? "border-emerald-200 bg-emerald-50/45"
                  : "border-rose-200 bg-rose-50/45"
              }`}
            >
              <div className="flex items-center justify-between font-bold text-stone-800">
                <span>{day.date_label}</span>
                <span className="text-[10px] text-stone-500">{wd}</span>
              </div>
              <div className="mt-1 font-extrabold text-stone-900 truncate" title={star}>
                {star}
              </div>
              <div
                className={`mt-1 text-[11px] font-bold ${
                  day.is_auspicious ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {tara} ({toLocalizedDigits(day.tara_step, language)})
              </div>
              {day.is_panchak && (
                <div className="mt-1 inline-block rounded bg-amber-200/80 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-950">
                  {pName}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PartnerStarCompatibilityCard({
  milanRows,
  language,
}: {
  milanRows?: NakshatraCalculateResult["partner_compatibility"];
  language: AstrologyLanguage;
}) {
  const [filterMode, setFilterMode] = React.useState<"best" | "all">("best");
  if (!milanRows || milanRows.length === 0) return null;

  const sorted = [...milanRows].sort((a, b) => b.gunas - a.gunas);
  const shown = filterMode === "best" ? sorted.slice(0, 9) : sorted;

  return (
    <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <Heart className="size-5 text-rose-500" />
            <span>
              {language === "bn"
                ? "২৭ নক্ষত্রে বিবাহ ও জীবনসঙ্গী মিলন সূচক"
                : language === "hi"
                ? "२७ नक्षत्र विवाह एवं जीवनसाथी मिलान तालिका"
                : "27-Star Marriage Compatibility Quick Matrix"}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {language === "bn"
              ? "আপনার জন্ম নক্ষত্রের বিপরীতে কোন নক্ষত্রের পাত্র/পাত্রী উত্তম এবং কোথায় নাড়ী বা গণ দোষ হয়"
              : language === "hi"
              ? "आपके जन्म नक्षत्र के अनुसार किन नक्षत्रों से श्रेष्ठ मिलान होता है और कहाँ नाड़ी या गण दोष बनता है"
              : "Quick Ashtakoota screen (Nadi, Gana & Tara Dosha) against all 27 birth stars"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode((m) => (m === "best" ? "all" : "best"))}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border border-stone-200 bg-white hover:border-amber-400 cursor-pointer"
          >
            {filterMode === "best"
              ? language === "bn"
                ? "সব ২৭টি নক্ষত্র দেখুন"
                : language === "hi"
                ? "सभी २७ नक्षत्र देखें"
                : "View All 27 Stars"
              : language === "bn"
              ? "সেরা ৯টি দেখুন"
              : language === "hi"
              ? "शीर्ष ९ देखें"
              : "Show Top 9 Matches"}
          </button>
          <Link
            href="/kundli-matching"
            className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-[#f39419] text-stone-950 hover:bg-[#e6860c]"
          >
            {language === "bn" ? "পূর্ণ মিলন বিচার →" : language === "hi" ? "पूर्ण मिलान →" : "Full Kundli Milan →"}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {shown.map((row) => (
          <div
            key={row.nakshatra}
            className="rounded-2xl border border-stone-200/80 bg-white p-3.5 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-sm font-bold text-stone-900 truncate">{row.nakshatra_local}</div>
              <div className="text-[11px] text-stone-500">
                {row.verdict} {row.doshas !== "—" ? `• Dosha: ${row.doshas}` : "• Clean"}
              </div>
            </div>
            <span
              className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-black ${
                row.gunas >= 28
                  ? "bg-emerald-100 text-emerald-800"
                  : row.gunas >= 21
                  ? "bg-amber-100 text-amber-900"
                  : "bg-rose-100 text-rose-800"
              }`}
            >
              {toLocalizedDigits(row.gunas, language)}/36
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OtherPlanetNakshatrasCard({
  insights,
  language,
}: {
  insights?: NakshatraCalculateResult["other_planet_nakshatra_insights"];
  language: AstrologyLanguage;
}) {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm space-y-5">
      <div>
        <h3 className="font-display text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
          <BookOpen className="size-5 text-indigo-600" />
          <span>
            {language === "bn"
              ? "লগ্ন ও অন্যান্য গ্রহের নক্ষত্র থেকে বিশেষ সূত্র"
              : language === "hi"
              ? "लग्न एवं अन्य ग्रहों के नक्षत्रों से प्राप्त सूत्र"
              : "Applied Rules from Your Ascendant & Other Planets' Stars"}
          </span>
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          {language === "bn"
            ? "শুধু চন্দ্র নক্ষত্র নয় — আপনার লগ্ন, সূর্য, মঙ্গল ও অন্যান্য গ্রহ যে নক্ষত্রে বসেছে তার প্রযোজ্য ফল"
            : language === "hi"
            ? "केवल चंद्र नक्षत्र ही नहीं — आपके लग्न, सूर्य, मंगल व अन्य ग्रहों के नक्षत्रों से सक्रिय फल"
            : "Saptarishis & classical conditions satisfied by your Lagna and other grahas beyond the Moon"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((block) => {
          const starName = pickLang(block.nakshatra_name_en, block.nakshatra_name_bn, block.nakshatra_name_hi, language);
          return (
            <div key={block.nakshatra_index} className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-2">
                <div className="font-bold text-sm text-stone-900">{starName}</div>
                <div className="flex flex-wrap gap-1">
                  {block.occupants_local.map((occ, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-800 border border-indigo-200"
                    >
                      {occ}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {block.techniques.map((t) => (
                  <div key={`${block.nakshatra_index}-${t.technique_no}`} className="rounded-xl bg-stone-50 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-amber-800 uppercase text-[10px]">
                        {t.theme_local || t.theme}
                      </span>
                      <span className="text-[10px] text-stone-400">{t.source}</span>
                    </div>
                    <p className="text-stone-800 leading-relaxed font-medium">{t.rule}</p>
                    {(t.because_local?.length ? t.because_local : t.because)?.[0] && (
                      <p className="text-[11px] text-indigo-700 font-semibold">
                        ↳ {(t.because_local?.length ? t.because_local : t.because).join(" · ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
