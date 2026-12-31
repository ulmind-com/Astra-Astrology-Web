"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  BookOpen,
  Calendar,
  ChevronDown,
  Compass,
  Heart,
  ShieldAlert,
  Sparkles,
  Volume2,
} from "lucide-react";
import type { AstrologyLanguage, NakshatraCalculateResult } from "@/types";
import { PlanetText } from "@/components/astro/planet-text";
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
  const nextWin = panchakStatus.next_window;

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
    const prohibited = item.prohibited_local ? String(item.prohibited_local) : null;
    return (
      <div
        className={`rounded-2xl border p-4 space-y-2 ${
          active ? "border-amber-300 bg-amber-50/70" : "border-emerald-200 bg-emerald-50/50"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-2xs font-bold uppercase tracking-wider text-stone-600">{label}</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-3xs font-extrabold ${
              active ? "bg-amber-200 text-amber-950" : "bg-emerald-200/80 text-emerald-900"
            }`}
          >
            {title}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-stone-700">{desc}</p>
        {active && prohibited && (
          <div className="rounded-xl bg-white/80 px-3 py-2 text-2xs font-semibold text-amber-950 border border-amber-200">
            {prohibited}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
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
                ? "জন্মকালীন চন্দ্র ও আজকের গোচর চন্দ্র পঞ্চক অঞ্চলে রয়েছে কি না ও বর্জনীয় কাজ"
                : language === "hi"
                ? "जन्म चंद्र एवं आज के गोचर चंद्र की पंचक स्थिति और वर्जित कार्य"
                : "Evaluates whether Natal or Live Moon sits inside the 5-constellation Panchak zone (296°40'–360°)"}
            </p>
          </div>
        </div>
        {nextWin && (
          <span className="rounded-xl bg-amber-100 px-3 py-1.5 text-2xs font-bold text-amber-950 border border-amber-200">
            {language === "bn"
              ? `আসন্ন পঞ্চক: ${nextWin.start_date} – ${nextWin.end_date} (${nextWin.start_type_local})`
              : language === "hi"
              ? `आगामी पंचक: ${nextWin.start_date} – ${nextWin.end_date} (${nextWin.start_type_local})`
              : `Next Panchak: ${nextWin.start_date} – ${nextWin.end_date} (${nextWin.start_type_local})`}
          </span>
        )}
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
  const [showTimelines, setShowTimelines] = React.useState(false);
  if (!abhijitStatus) return null;
  const note = pickLang(
    abhijitStatus.abhijit_note_en,
    abhijitStatus.abhijit_note_bn,
    abhijitStatus.abhijit_note_hi,
    language,
  );
  const kcList = abhijitStatus.kalachakra_mahadashas ?? [];
  const ashList = abhijitStatus.ashtottari_mahadashas ?? [];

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
          <div className="text-3xs font-bold uppercase text-stone-500">
            {language === "bn" ? "কালচক্র পরমায়ু ও বর্গ" : language === "hi" ? "कालचक्र वर्ग व आयु" : "Kalachakra Cycle"}
          </div>
          <div className="text-sm font-extrabold text-indigo-950 mt-1">
            {abhijitStatus.kalachakra_varga} • {toLocalizedDigits(abhijitStatus.kalachakra_paramayus, language)} {language === "bn" ? "বর্ষ" : language === "hi" ? "वर्ष" : "yrs"}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200/70 bg-white/80 p-3.5">
          <div className="text-3xs font-bold uppercase text-stone-500">
            {language === "bn" ? "দেহ রাশি (Deha)" : language === "hi" ? "देह राशि" : "Deha Rashi (Body)"}
          </div>
          <div className="text-sm font-extrabold text-indigo-950 mt-1">
            {abhijitStatus.kalachakra_deha_local}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200/70 bg-white/80 p-3.5">
          <div className="text-3xs font-bold uppercase text-stone-500">
            {language === "bn" ? "জীব রাশি (Jeeva)" : language === "hi" ? "जीव राशि" : "Jeeva Rashi (Soul)"}
          </div>
          <div className="text-sm font-extrabold text-indigo-950 mt-1">
            {abhijitStatus.kalachakra_jeeva_local}
          </div>
        </div>

        <div className="rounded-2xl border border-indigo-200/70 bg-white/80 p-3.5">
          <div className="text-3xs font-bold uppercase text-stone-500">
            {language === "bn" ? "অষ্টোত্তরী (১০৮ বছর)" : language === "hi" ? "अष्टोत्तरी (१०८ वर्ष)" : "Ashtottari Active"}
          </div>
          <div className="text-sm font-extrabold text-indigo-950 mt-1">
            <PlanetText>{abhijitStatus.ashtottari_active_lord || abhijitStatus.ashtottari_balance_planet}</PlanetText> ({abhijitStatus.ashtottari_balance_text})
          </div>
        </div>
      </div>

      {(kcList.length > 0 || ashList.length > 0) && (
        <div className="pt-2 border-t border-indigo-200/60">
          <button
            type="button"
            onClick={() => setShowTimelines((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-50 cursor-pointer"
          >
            <span>
              {showTimelines
                ? language === "bn"
                  ? "কালচক্র ও অষ্টোত্তরী পূর্ণ মহাদশা তালিকা লুকান"
                  : language === "hi"
                  ? "कालचक्र व अष्टोत्तरी महादशा तालिका छिपाएं"
                  : "Hide Full Kalachakra & Ashtottari Timelines"
                : language === "bn"
                ? "কালচক্র ও অষ্টোত্তরী পূর্ণ মহাদশা তালিকা দেখুন"
                : language === "hi"
                ? "कालचक्र व अष्टोत्तरी पूर्ण महादशा तालिका देखें"
                : "View Full Kalachakra & Ashtottari Timelines"}
            </span>
            <ChevronDown className={`size-3.5 transition-transform ${showTimelines ? "rotate-180" : ""}`} />
          </button>

          {showTimelines && (
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
              {kcList.length > 0 && (
                <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-2">
                  <div className="text-xs font-extrabold uppercase text-indigo-900">
                    {language === "bn" ? "কালচক্র মহাদশা (রাশি ও গতি)" : language === "hi" ? "कालचक्र महादशा (राशि व गति)" : "Kalachakra Mahadasha & Gati"}
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {kcList.map((m, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 border ${
                          m.is_current ? "border-indigo-400 bg-indigo-50 font-bold" : "border-stone-100 bg-stone-50/50"
                        }`}
                      >
                        <div>
                          <span className="text-stone-900">{m.sign_local}</span>
                          <span className="ml-1.5 text-3xs text-indigo-700">({m.gati_local})</span>
                        </div>
                        <span className="text-2xs text-stone-600">{m.start} – {m.end}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {ashList.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-white p-4 space-y-2">
                  <div className="text-xs font-extrabold uppercase text-amber-900">
                    {language === "bn" ? "১০৮-বর্ষীয় অষ্টোত্তরী মহাদশা (২৮ নক্ষত্র)" : language === "hi" ? "१०८-वर्षीय अष्टोत्तरी महादशा" : "108-Year Ashtottari Mahadasha"}
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {ashList.map((m, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 border ${
                          m.is_current ? "border-amber-400 bg-amber-50 font-bold" : "border-stone-100 bg-stone-50/50"
                        }`}
                      >
                        <span className="text-stone-900">
                          <PlanetText>{m.lord_local}</PlanetText> ({toLocalizedDigits(m.years, language)}y)
                        </span>
                        <span className="text-2xs text-stone-600">{m.start} – {m.end}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function KalapurushaBodyNamaksharSection({
  bodyPart,
  medicalProfile,
  namaksharSound,
  language,
}: {
  bodyPart?: NakshatraCalculateResult["kalapurusha_body_part"];
  medicalProfile?: NakshatraCalculateResult["medical_astro_profile"];
  namaksharSound?: NakshatraCalculateResult["namakshar_sound_profile"];
  language: AstrologyLanguage;
}) {
  if (!bodyPart && !medicalProfile && !namaksharSound) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {(bodyPart || medicalProfile) && (
        <div className="rounded-3xl border border-rose-200/80 bg-rose-50/40 p-6 shadow-sm space-y-3">
          {bodyPart && (
            <>
              <div className="flex items-center gap-2.5">
                <div className="size-10 rounded-xl bg-rose-500/15 text-rose-700 flex items-center justify-center">
                  <Activity className="size-5" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-stone-900">
                    {language === "bn"
                      ? "কালপুরুষ দেহ-অঙ্গ ও মেডিকেল জ্যোতিষ"
                      : language === "hi"
                      ? "कालपुरुष अंग एवं मेडिकल ज्योतिष"
                      : "Kalapurusha Body Seat & Medical Astrology"}
                  </h4>
                  <p className="text-xs font-bold text-rose-800">
                    {pickLang(bodyPart.body_part_en, bodyPart.body_part_bn, bodyPart.body_part_hi, language)}
                  </p>
                </div>
              </div>
              {bodyPart.facial_prana_bindu_en && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-2xs font-bold text-rose-900 border border-rose-200">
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
            </>
          )}

          {medicalProfile && (
            <div className="pt-3 border-t border-rose-200/70 space-y-2.5">
              <div className="rounded-xl bg-white/80 p-3 border border-rose-200/80 text-xs">
                <div className="font-extrabold text-rose-900 mb-0.5">
                  {language === "bn" ? "রাশিগত স্বাস্থ্য প্রকৃতি:" : language === "hi" ? "राशिगत स्वास्थ्य प्रवृत्ति:" : "Moon Rashi Medical Profile:"}
                </div>
                <div className="text-stone-700 leading-relaxed">
                  {pickLang(
                    medicalProfile.moon_rashi_medical_en,
                    medicalProfile.moon_rashi_medical_bn,
                    medicalProfile.moon_rashi_medical_hi,
                    language,
                  )}
                </div>
              </div>

              {medicalProfile.planet_alerts.map((al, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl p-3 border text-xs ${
                    al.is_activated ? "border-amber-300 bg-amber-50/70" : "border-rose-100 bg-white/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span className="text-stone-900">{al.role_local}: <PlanetText>{al.planet_local}</PlanetText></span>
                    <span className="text-3xs text-rose-800">
                      {pickLang(al.reason_en, al.reason_bn, al.reason_hi, language)}
                    </span>
                  </div>
                  <p className="mt-1 text-stone-700 leading-relaxed">
                    {pickLang(al.summary_en, al.summary_bn, al.summary_hi, language)}
                  </p>
                </div>
              ))}
            </div>
          )}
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
                  ? `নামাক্ষর ও নেম-সাউন্ড কম্পন ("${namaksharSound.syllable}" / ${namaksharSound.initial_letter})`
                  : language === "hi"
                  ? `नामाक्षर व नेम-साउंड स्पंदन ("${namaksharSound.syllable}" / ${namaksharSound.initial_letter})`
                  : `Namakshar & Vedic Sound Vibration ("${namaksharSound.syllable}" / ${namaksharSound.initial_letter})`}
              </h4>
              <p className="text-xs font-bold text-amber-900">
                {pickLang(namaksharSound.archetype_title_en, namaksharSound.archetype_title_bn, namaksharSound.archetype_title_hi, language)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-2xs font-bold">
            <span className="rounded-lg bg-white px-2.5 py-1 border border-amber-200 text-stone-800">
              <PlanetText>{pickLang(namaksharSound.ruling_graha_en, namaksharSound.ruling_graha_bn, namaksharSound.ruling_graha_hi, language)}</PlanetText>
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

          {namaksharSound.entered_first_name && (
            <div className="rounded-xl bg-white/85 border border-amber-200 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between font-bold text-stone-900">
                <span>
                  {language === "bn"
                    ? `প্রদত্ত নাম (${namaksharSound.entered_first_name}) সাউন্ড স্কোর:`
                    : language === "hi"
                    ? `प्रदत्त नाम (${namaksharSound.entered_first_name}) ध्वनि स्कोर:`
                    : `Entered Name (${namaksharSound.entered_first_name}) Vibration:`}
                </span>
                <span className="text-amber-800">
                  {toLocalizedDigits(namaksharSound.entered_sound_score ?? 75, language)}/100
                </span>
              </div>
              {namaksharSound.entered_auspicious_clusters && namaksharSound.entered_auspicious_clusters.length > 0 && (
                <div className="text-2xs text-emerald-700 font-semibold">
                  {language === "bn" ? "শুভ ধ্বনি-গুচ্ছ:" : language === "hi" ? "शुभ ध्वनि-समूह:" : "Auspicious Clusters:"}{" "}
                  {namaksharSound.entered_auspicious_clusters.join(", ")}
                </div>
              )}
              {namaksharSound.entered_inauspicious_clusters && namaksharSound.entered_inauspicious_clusters.length > 0 && (
                <div className="text-2xs text-rose-700 font-semibold">
                  {language === "bn" ? "সতর্ক ধ্বনি-গুচ্ছ:" : language === "hi" ? "सावधानी ध्वनि:" : "Caution Clusters:"}{" "}
                  {namaksharSound.entered_inauspicious_clusters.join(", ")}
                </div>
              )}
            </div>
          )}

          {namaksharSound.all_padas_resonance && namaksharSound.all_padas_resonance.length > 0 && (
            <div className="pt-2 border-t border-amber-200/60">
              <div className="text-3xs font-bold uppercase text-amber-900 mb-1.5">
                {language === "bn" ? "৪ পদের নামাক্ষর ও অধিপতি:" : language === "hi" ? "४ चरणों के नामाक्षर व स्वामी:" : "All 4 Padas Baby-Name Syllables:"}
              </div>
              <div className="grid grid-cols-2 gap-2 text-2xs">
                {namaksharSound.all_padas_resonance.map((pr) => (
                  <div key={pr.pada} className="rounded-lg bg-white/80 px-2.5 py-1.5 border border-amber-200/70">
                    <span className="font-bold text-stone-900">P{pr.pada}: &ldquo;{pr.syllable_local}&rdquo;</span>
                    <span className="text-3xs text-stone-600 line-clamp-2"><PlanetText>{pr.ruling_graha_local}</PlanetText></span>
                  </div>
                ))}
              </div>
            </div>
          )}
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
  const [filterMode, setFilterMode] = React.useState<"all" | "sarva" | "auspicious">("all");
  if (!rows || rows.length === 0) return null;

  const visible =
    filterMode === "sarva"
      ? rows.filter((r) => r.is_sarva_shreshtha)
      : filterMode === "auspicious"
      ? rows.filter((r) => r.is_auspicious)
      : rows;

  return (
    <div className="rounded-3xl border border-border/80 bg-surface-elevated p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <Calendar className="size-5 text-amber-500" />
            <span>
              {language === "bn"
                ? "আগামী ৩০ দিনের তারা বল, চন্দ্রবল ও পঞ্চক মুহূর্ত ক্যালেন্ডার"
                : language === "hi"
                ? "आगामी ३० दिनों का तारा बल, चंद्रबल व पंचक कैलेंडर"
                : "Next 30-Day Personal Tara, Chandrabala & Panchak Planner"}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {language === "bn"
              ? "আপনার নির্বাচিত অয়নামশা অনুযায়ী তারাবল, গোচর চন্দ্রবল (৪/৮/১২ বাদে শুভ) ও পঞ্চক যাচাই"
              : language === "hi"
              ? "आपके चुने अयनांश अनुसार ताराबल, चंद्रबल एवं पंचक विश्लेषण"
              : "Day-by-day lunar nakshatra transit, Chandrabala (moon house), 9-Tara favorability, and Panchak check"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", bn: "সব ৩০ দিন", hi: "सभी ३०", en: "All 30" },
              { id: "sarva", bn: "সর্বশ্রেষ্ঠ (তারা+চন্দ্র)", hi: "सर्वश्रेष्ठ", en: "Best (Tara+Chandra)" },
              { id: "auspicious", bn: "শুভ তারা", hi: "शुभ तारा", en: "Good Tara" },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilterMode(btn.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                filterMode === btn.id
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-stone-700 border-stone-200 hover:border-amber-400"
              }`}
            >
              {language === "bn" ? btn.bn : language === "hi" ? btn.hi : btn.en}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
        {visible.map((day) => {
          const wd = pickLang(day.weekday_en, day.weekday_bn, day.weekday_hi, language);
          const star = pickLang(day.moon_nakshatra_en, day.moon_nakshatra_bn, day.moon_nakshatra_hi, language);
          const rashi = pickLang(day.moon_rashi_en, day.moon_rashi_bn, day.moon_rashi_hi, language);
          const tara = pickLang(day.tara_name_en, day.tara_name_bn, day.tara_name_hi, language);
          const pName = pickLang(day.panchak_type_en, day.panchak_type_bn, day.panchak_type_hi, language);
          return (
            <div
              key={day.date_iso}
              className={`rounded-2xl border p-3 text-xs transition-all ${
                day.is_sarva_shreshtha
                  ? "border-emerald-400 bg-emerald-50/75 ring-1 ring-emerald-300/60"
                  : day.is_auspicious
                  ? "border-emerald-200 bg-emerald-50/35"
                  : "border-rose-200 bg-rose-50/45"
              }`}
            >
              <div className="flex items-center justify-between font-bold text-stone-800">
                <span>{day.date_label}</span>
                <span className="text-3xs text-stone-500">{wd}</span>
              </div>
              <div className="mt-1 font-extrabold text-stone-900 line-clamp-2" title={star}>
                {star}
              </div>
              {rashi && day.chandrabala_house != null && (
                <div className={`text-3xs font-semibold ${day.is_chandra_shuddha ? "text-stone-600" : "text-amber-700"}`}>
                  {rashi} ({toLocalizedDigits(day.chandrabala_house, language)}H)
                </div>
              )}
              <div
                className={`mt-1 text-2xs font-bold ${
                  day.is_auspicious ? "text-emerald-700" : "text-rose-700"
                }`}
              >
                {tara} ({toLocalizedDigits(day.tara_step, language)})
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {day.is_sarva_shreshtha && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-1.5 py-0.5 text-4xs font-extrabold text-white">
                    <Sparkles className="size-2.5" />
                    {language === "bn" ? "সর্বশ্রেষ্ঠ" : language === "hi" ? "सर्वश्रेष्ठ" : "Best"}
                  </span>
                )}
                {day.is_panchak && (
                  <span className="inline-block rounded bg-amber-200/80 px-1.5 py-0.5 text-4xs font-extrabold text-amber-950">
                    {pName}
                  </span>
                )}
              </div>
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
                ? "২৭ নক্ষত্রে বিবাহ ও অষ্টকূট মিলন সূচক (বেধ ও রজ্জুসহ)"
                : language === "hi"
                ? "२७ नक्षत्र विवाह एवं अष्टकूट मिलान (वेध व रज्जु सहित)"
                : "27-Star Marriage Compatibility Matrix (Ashtakoota, Vedha & Rajju)"}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {language === "bn"
              ? "আপনার জন্ম নক্ষত্রের বিপরীতে যোনি, গণ, নাড়ী, ভকূট, বেধ ও রজ্জু দোষসহ পূর্ণ ৩৬-গুণ স্ক্রিনিং"
              : language === "hi"
              ? "आपके जन्म नक्षत्र के अनुसार योनि, गण, नाड़ी, भकूट, वेध व रज्जु दोष सहित ३६-गुण मिलान"
              : "Authentic 36-Guna screening (Varna, Vashya, Tara, Yoni, Maitri, Gana, Bhakoot, Nadi + Vedha/Rajju)"}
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
              <div className="text-sm font-bold text-stone-900 line-clamp-2">{row.nakshatra_local}</div>
              <div className="text-2xs text-stone-600">
                {row.verdict} {row.doshas !== "—" ? `• ${row.doshas}` : ""}
              </div>
              {row.yoni_local && (
                <div className="text-3xs text-stone-400 line-clamp-2">
                  {row.yoni_local} · {row.nadi_local}
                </div>
              )}
            </div>
            <span
              className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-black ${
                row.gunas >= 26 && !row.has_vedha
                  ? "bg-emerald-100 text-emerald-800"
                  : row.gunas >= 18 && !row.has_vedha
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
            ? "শুধু চন্দ্র নক্ষত্র নয় — আপনার লগ্ন, সূর্য, মঙ্গল ও অন্যান্য গ্রহ যে নক্ষত্রে বসেছে তার সব প্রযোজ্য ফল"
            : language === "hi"
            ? "केवल चंद्र नक्षत्र ही नहीं — आपके लग्न, सूर्य, मंगल व अन्य ग्रहों के नक्षत्रों से सक्रिय सभी फल"
            : "All Saptarishis & classical conditions satisfied by your Lagna and other grahas beyond the Moon"}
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
                      className="rounded-md bg-indigo-50 px-2 py-0.5 text-3xs font-bold text-indigo-800 border border-indigo-200"
                    >
                      <PlanetText>{occ}</PlanetText>
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {block.techniques.map((t) => (
                  <div key={`${block.nakshatra_index}-${t.technique_no}`} className="rounded-xl bg-stone-50 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-amber-800 uppercase text-3xs">
                        {t.theme_local || t.theme}
                      </span>
                      <span className="text-3xs text-stone-400">{t.source}</span>
                    </div>
                    <p className="text-stone-800 leading-relaxed font-medium">{t.rule}</p>
                    {(t.because_local?.length ? t.because_local : t.because)?.[0] && (
                      <p className="text-2xs text-indigo-700 font-semibold">
                        ↳{" "}
                        {(t.because_local?.length ? t.because_local : t.because).map((reason, i) => (
                          <React.Fragment key={i}>
                            {i > 0 && " · "}
                            <PlanetText>{reason}</PlanetText>
                          </React.Fragment>
                        ))}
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

export function KPNakshatraProfileCard({
  profile,
  language,
}: {
  profile?: NakshatraCalculateResult["kp_nakshatra_profile"];
  language: AstrologyLanguage;
}) {
  const [showTable, setShowTable] = React.useState(true);
  if (!profile) return null;

  const points = [
    {
      key: "lagna",
      title: language === "bn" ? "লগ্ন (Ascendant)" : language === "hi" ? "लग्न (Ascendant)" : "Lagna (Ascendant)",
      data: profile.lagna,
    },
    {
      key: "moon",
      title: language === "bn" ? "চন্দ্র (Moon)" : language === "hi" ? "चंद्र (Moon)" : "Moon (Janma Tara)",
      data: profile.moon,
    },
  ];

  const fmtHouses = (hs: number[]) =>
    hs && hs.length > 0
      ? hs.map((h) => (language === "en" ? `H${h}` : toLocalizedDigits(h, language))).join(", ")
      : "—";

  return (
    <div className="rounded-3xl border border-cyan-300/70 bg-gradient-to-br from-cyan-50/60 via-white to-sky-50/40 p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-600/10 border border-cyan-300 px-2.5 py-0.5 text-3xs font-black uppercase tracking-wider text-cyan-900">
            Krishnamurti Paddhati (KP 249 Sub-Division)
          </span>
          <h4 className="font-display text-lg sm:text-xl font-bold text-stone-900 mt-1 flex items-center gap-2">
            <Compass className="size-5 text-cyan-700" />
            <span>
              {language === "bn"
                ? "কেপি নক্ষত্র → সাব-লর্ড → সাব-সাব প্রমিস ও ৯-গ্রহ সারণি"
                : language === "hi"
                ? "केपी नक्षत्र → सब-लॉर्ड → सब-सब प्रॉमिस एवं नवग्रह तालिका"
                : "KP Star-Lord → Sub-Lord → Sub-Sub Promise & 9-Graha Table"}
            </span>
          </h4>
          <p className="text-xs text-stone-500 mt-0.5">
            {language === "bn"
              ? "কেপি নিয়ম: গ্রহ উৎস দেখায়, নক্ষত্র অধিপতি (Star-Lord) ফলাফল দেয়, আর সাব-লর্ড চূড়ান্ত অনুমোদন নির্ধারণ করে"
              : language === "hi"
              ? "केपी सिद्धांत: ग्रह स्रोत, नक्षत्र स्वामी (Star-Lord) फल, तथा सब-लॉर्ड (Sub-Lord) अंतिम स्वीकृति देता है"
              : "KP Script Rule: Planet gives Source, Star-Lord delivers Result Houses, Sub-Lord gives Final Approval"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-300 bg-white px-3 py-1.5 text-xs font-bold text-cyan-900 hover:bg-cyan-50 cursor-pointer self-start sm:self-center"
        >
          <span>
            {showTable
              ? language === "bn"
                ? "৯-গ্রহ টেবিল লুকান"
                : language === "hi"
                ? "9-ग्रह तालिका छिपाएं"
                : "Hide 9-Graha Table"
              : language === "bn"
              ? "৯-গ্রহ টেবিল দেখুন"
              : language === "hi"
              ? "9-ग्रह तालिका देखें"
              : "Show 9-Graha Table"}
          </span>
          <ChevronDown className={`size-3.5 transition-transform ${showTable ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Ascendant & Moon 3-Tier Chain */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {points.map(({ key, title, data }) => (
          <div key={key} className="rounded-2xl border border-cyan-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wide text-cyan-900">{title}</span>
              <span className="text-2xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200">
                {pickLang(data.nakshatra_en, data.nakshatra_bn, data.nakshatra_hi, language)} · Pada{" "}
                {toLocalizedDigits(data.pada, language)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-stone-50 border border-stone-200 p-2.5">
                <span className="block text-3xs font-bold uppercase text-stone-500">
                  {language === "bn" ? "স্টার লর্ড" : language === "hi" ? "स्टार लॉर्ड" : "Star Lord"}
                </span>
                <span className="text-xs font-extrabold text-stone-900">
                  <PlanetText>{pickLang(data.star_lord_en, data.star_lord_bn, data.star_lord_hi, language)}</PlanetText>
                </span>
                <span className="block text-3xs font-semibold text-cyan-700 mt-0.5">
                  {fmtHouses(data.star_lord_houses)}
                </span>
              </div>
              <div className="rounded-xl bg-cyan-50 border border-cyan-300 p-2.5">
                <span className="block text-3xs font-bold uppercase text-cyan-800">
                  {language === "bn" ? "সাব-লর্ড" : language === "hi" ? "सब-लॉर्ड" : "Sub-Lord"}
                </span>
                <span className="text-xs font-extrabold text-cyan-950">
                  <PlanetText>{pickLang(data.sub_lord_en, data.sub_lord_bn, data.sub_lord_hi, language)}</PlanetText>
                </span>
                <span className="block text-3xs font-semibold text-cyan-800 mt-0.5">
                  {fmtHouses(data.sub_lord_houses)}
                </span>
              </div>
              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-2.5">
                <span className="block text-3xs font-bold uppercase text-amber-800">
                  {language === "bn" ? "সাব-সাব" : language === "hi" ? "सब-सब" : "Sub-Sub"}
                </span>
                <span className="text-xs font-extrabold text-amber-950">
                  <PlanetText>{pickLang(data.sub_sub_lord_en, data.sub_sub_lord_bn, data.sub_sub_lord_hi, language)}</PlanetText>
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed">
              {pickLang(data.promise_en, data.promise_bn, data.promise_hi, language)}
            </p>
          </div>
        ))}
      </div>

      {/* 9-Planet KP Nakshatra Table */}
      {showTable && profile.planets_table?.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-cyan-200/80 bg-white">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-cyan-50/80 text-cyan-950 border-b border-cyan-200">
                <th className="py-2.5 px-3 font-bold">{language === "bn" ? "গ্রহ" : language === "hi" ? "ग्रह" : "Graha"}</th>
                <th className="py-2.5 px-3 font-bold">{language === "bn" ? "রাশি (ভাব)" : language === "hi" ? "राशि (भाव)" : "Sign (House)"}</th>
                <th className="py-2.5 px-3 font-bold">{language === "bn" ? "নক্ষত্র / পদ" : language === "hi" ? "नक्षत्र / पाद" : "Nakshatra / Pada"}</th>
                <th className="py-2.5 px-3 font-bold">{language === "bn" ? "স্টার লর্ড" : language === "hi" ? "नक्षत्र स्वामी" : "Star Lord"}</th>
                <th className="py-2.5 px-3 font-bold">{language === "bn" ? "সাব-লর্ড" : language === "hi" ? "सब-लॉर्ड" : "Sub-Lord"}</th>
                <th className="py-2.5 px-3 font-bold">{language === "bn" ? "সাব-সাব" : language === "hi" ? "सब-सब" : "Sub-Sub"}</th>
                <th className="py-2.5 px-3 font-bold">{language === "bn" ? "কেপি কারক ভাব স্ক্রিপ্ট" : language === "hi" ? "केपी भाव स्क्रिप्ट" : "KP Signification Script"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {profile.planets_table.map((row) => (
                <tr key={row.planet} className="hover:bg-cyan-50/30">
                  <td className="py-2.5 px-3 font-extrabold text-stone-900 whitespace-nowrap">
                    <PlanetText>{pickLang(row.planet_en, row.planet_bn, row.planet_hi, language)}</PlanetText>
                    {row.is_retrograde ? <span className="ml-1 text-3xs text-rose-600">(R)</span> : null}
                  </td>
                  <td className="py-2.5 px-3 text-stone-700 whitespace-nowrap">
                    {pickLang(row.sign_en, row.sign_bn, row.sign_hi, language)} ({toLocalizedDigits(row.house, language)}) ·{" "}
                    <span className="text-2xs text-stone-500">{row.degree_formatted}</span>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-stone-800 whitespace-nowrap">
                    {pickLang(row.nakshatra_en, row.nakshatra_bn, row.nakshatra_hi, language)} · P{toLocalizedDigits(row.pada, language)}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-indigo-800 whitespace-nowrap">
                    <PlanetText>{pickLang(row.star_lord_en, row.star_lord_bn, row.star_lord_hi, language)}</PlanetText>
                  </td>
                  <td className="py-2.5 px-3 font-extrabold text-cyan-900 whitespace-nowrap">
                    <PlanetText>{pickLang(row.sub_lord_en, row.sub_lord_bn, row.sub_lord_hi, language)}</PlanetText>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-amber-800 whitespace-nowrap">
                    <PlanetText>{pickLang(row.sub_sub_lord_en, row.sub_sub_lord_bn, row.sub_sub_lord_hi, language)}</PlanetText>
                  </td>
                  <td className="py-2.5 px-3 text-2xs text-stone-600 min-w-[240px]">
                    {pickLang(row.script_en, row.script_bn, row.script_hi, language)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

