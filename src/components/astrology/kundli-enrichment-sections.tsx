"use client";

import { useState } from "react";
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Grid3X3,
  Hash,
  Sparkles,
  Star,
} from "lucide-react";
import type {
  AstrologyLanguage,
  ClientNakshatraTechniqueItem,
  GrahaDrishtiHouseRow,
  JaiminiCharaKarakaInfo,
  KundliCalculateResult,
  KundliTopicReportItem,
} from "@/types/astrology";

interface Props {
  result: KundliCalculateResult;
  language: AstrologyLanguage;
}

const pick = (lang: AstrologyLanguage, en: string, bn: string, hi: string) =>
  lang === "bn" ? bn : lang === "hi" ? hi : en;

export function KundliEnrichmentSections({ result, language }: Props) {
  const [openTopic, setOpenTopic] = useState<string | null>(
    result.topic_reports?.[0]?.topic_key ?? null
  );

  const topics = result.topic_reports ?? [];
  const nsync = result.numerology_name_sync;
  const avk = result.avakhada_chakra;
  const ashtakavarga = result.ashtakavarga;
  const jaimini = result.jaimini_summary;
  const drishti = result.graha_drishti;
  const rpLagna = result.rashi_profile_lagna;
  const rpMoon = result.rashi_profile_moon;
  const kpInsights = result.kaal_purusha_insights ?? [];
  const nakTech = result.client_nakshatra_techniques;

  const hasAny =
    topics.length > 0 ||
    !!nsync ||
    !!ashtakavarga ||
    !!avk ||
    !!jaimini ||
    !!drishti ||
    kpInsights.length > 0 ||
    !!nakTech;

  if (!hasAny) return null;

  const karakaEntries: [string, JaiminiCharaKarakaInfo][] = Object.entries(
    jaimini?.chara_karakas ?? {}
  ).filter((entry): entry is [string, JaiminiCharaKarakaInfo] =>
    Boolean(entry[1] && typeof entry[1] === "object")
  );

  const matchedTechniques: ClientNakshatraTechniqueItem[] = Array.isArray(nakTech?.matched)
    ? nakTech.matched
    : [];

  return (
    <div className="space-y-8">
      {/* 1. Melooha-Style 6 Life Topic Dossiers */}
      {topics.length > 0 && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
              <Sparkles className="h-3.5 w-3.5" />
              {pick(
                language,
                "Deep Life Topic Dossiers",
                "জীবন-ক্ষেত্র বিশেষ বিশ্লেষণ",
                "जीवन-क्षेत्र विशेष विश्लेषण"
              )}
            </span>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1A10]">
              {pick(
                language,
                "Love, Wealth, Career, Health, Foreign & Spiritual Blueprints",
                "ভালোবাসা ও বিবাহ, ধন, কর্মজীবন, স্বাস্থ্য, বিদেশ ও আধ্যাত্মিক বিশ্লেষণ",
                "प्रेम, धन, करियर, स्वास्थ्य, विदेश एवं आध्यात्मिक विश्लेषण"
              )}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topics.map((topic: KundliTopicReportItem) => {
              const isOpen = openTopic === topic.topic_key;
              const pct = Math.max(0, Math.min(100, topic.strength_score ?? 70));
              return (
                <div
                  key={topic.topic_key}
                  className="rounded-2xl border border-amber-200/80 bg-amber-50/30 p-4 space-y-3 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenTopic(isOpen ? null : topic.topic_key)
                    }
                    className="w-full text-left flex items-start justify-between gap-3 cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-base font-bold text-[#2D1A10]">
                          {topic.title}
                        </h4>
                        <span className="rounded-full bg-amber-100 border border-amber-300/70 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          {pct}/100 {topic.strength_label ? `· ${topic.strength_label}` : ""}
                        </span>
                      </div>
                      {topic.subtitle && (
                        <p className="text-xs text-[#6B4E3D]">{topic.subtitle}</p>
                      )}
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-amber-800 shrink-0 mt-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-amber-800 shrink-0 mt-1" />
                    )}
                  </button>

                  <div className="h-1.5 w-full rounded-full bg-amber-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-amber-500 to-orange-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <p className="text-xs text-[#3B2314] leading-relaxed">
                    {topic.summary}
                  </p>

                  {isOpen && (
                    <div className="space-y-2.5 pt-2 border-t border-amber-200/60 text-xs">
                      {topic.highlights.length > 0 && (
                        <div>
                          <div className="font-bold text-emerald-900 mb-1">
                            {pick(language, "Key Strengths", "শুভ দিক", "शुभ संकेत")}
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 text-[#3B2314]">
                            {topic.highlights.map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {topic.watchouts.length > 0 && (
                        <div>
                          <div className="font-bold text-rose-900 mb-1">
                            {pick(language, "Caution Points", "সতর্কতা", "सावधानियां")}
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 text-[#574133]">
                            {topic.watchouts.map((w, i) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {topic.timing_window && (
                        <div className="rounded-xl bg-white/80 border border-amber-200/70 px-3 py-2 text-[#2D1A10]">
                          <span className="font-bold">
                            {pick(language, "Active Window: ", "সক্রিয় সময়: ", "सक्रिय अवधि: ")}
                          </span>
                          {topic.timing_window}
                        </div>
                      )}
                      {topic.remedy_note && (
                        <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/70 px-3 py-2 text-emerald-950">
                          <span className="font-bold">
                            {pick(language, "Remedy: ", "প্রতিকার: ", "उपाय: ")}
                          </span>
                          {topic.remedy_note}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Numerology & Name Vibration Cross-System Sync */}
      {nsync && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                <Hash className="h-3.5 w-3.5" />
                {pick(
                  language,
                  "Kundli × Numerology × Name Sync",
                  "কুণ্ডলি ও নিউমারোলজি নাম-সমন্বয়",
                  "कुंडली एवं न्यूमरोलॉजी नाम-समन्वय"
                )}
              </span>
              <h3 className="mt-1 text-xl font-serif font-bold text-[#2D1A10]">
                {pick(
                  language,
                  "Cross-System Harmony: Mulank, Bhagyank & Chaldean Sound",
                  "মূলাঙ্ক, ভাগ্যাঙ্ক ও ক্যালডিয়ান নাম-কম্পন",
                  "मूलांक, भाग्यांक एवं कैल्डियन नाम विश्लेषण"
                )}
              </h3>
            </div>
            {typeof nsync.sound_score === "number" && (
              <span className="rounded-xl bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950">
                {pick(language, "Sound Harmony", "ধ্বনি সামঞ্জস্য", "ध्वनि सामंजस्य")}: {nsync.sound_score}/100
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-3.5">
              <div className="text-[#6B4E3D] font-medium">
                {pick(language, "Mulank (Psychic)", "মূলাঙ্ক", "मूलांक")}
              </div>
              <div className="text-base font-bold text-[#2D1A10] mt-0.5">
                {nsync.mulank} {nsync.mulank_planet ? `(${nsync.mulank_planet})` : ""}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-3.5">
              <div className="text-[#6B4E3D] font-medium">
                {pick(language, "Bhagyank (Destiny)", "ভাগ্যাঙ্ক", "भाग्यांक")}
              </div>
              <div className="text-base font-bold text-[#2D1A10] mt-0.5">
                {nsync.bhagyank} {nsync.bhagyank_planet ? `(${nsync.bhagyank_planet})` : ""}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-3.5">
              <div className="text-[#6B4E3D] font-medium">
                {pick(language, "Chaldean Name", "ক্যালডিয়ান নাম সংখ্যা", "कैल्डियन नामांक")}
              </div>
              <div className="text-base font-bold text-[#2D1A10] mt-0.5">
                {nsync.compound_name || "-"} ({nsync.compound_number ?? "-"} → {nsync.name_single ?? "-"})
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl border border-amber-200/60 bg-white p-3.5 space-y-1 text-[#3B2314]">
              <div>
                <b>{pick(language, "Aligned Gems: ", "সমন্বিত রত্ন: ", "समन्वित रत्न: ")}</b>
                {nsync.aligned_gemstones.join(", ") || "-"}
              </div>
              <div>
                <b>{pick(language, "Aligned Colors: ", "শুভ রং: ", "शुभ रंग: ")}</b>
                {nsync.aligned_colors.join(", ") || "-"}
              </div>
              <div>
                <b>{pick(language, "Aligned Days & Directions: ", "শুভ দিন ও দিক: ", "शुभ वार व दिशा: ")}</b>
                {[...nsync.aligned_days, ...nsync.favorable_directions].join(", ") || "-"}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200/60 bg-amber-50/30 p-3.5 space-y-1 text-[#3B2314]">
              {nsync.sync_verdict && <p className="font-medium">{nsync.sync_verdict}</p>}
              {nsync.first_letter_note && <p className="text-[#574133]">{nsync.first_letter_note}</p>}
            </div>
          </div>
        </div>
      )}

      {/* 3. Parashari 337-Bindu Ashtakavarga Grid */}
      {ashtakavarga && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                <Grid3X3 className="h-3.5 w-3.5" />
                {pick(
                  language,
                  "Parashari Sarvashtakavarga",
                  "পরাশরী সর্বাষ্টকবর্গ (৩৩৭ বিন্দু)",
                  "पाराशरी सर्वाष्टकवर्ग (३३७ बिंदु)"
                )}
              </span>
              <h3 className="mt-1 text-xl font-serif font-bold text-[#2D1A10]">
                {pick(
                  language,
                  `12-House Bindu Strength (Total ${ashtakavarga.total_sav_bindus} Bindus)`,
                  `দ্বাদশ ভাব বিন্দু শক্তি (মোট ${ashtakavarga.total_sav_bindus} বিন্দু)`,
                  `द्वादश भाव बिंदु बल (कुल ${ashtakavarga.total_sav_bindus} बिंदु)`
                )}
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {ashtakavarga.houses_summary.map((hs) => {
              const strong = hs.sarvashtakavarga_points >= 28;
              return (
                <div
                  key={hs.house_num}
                  className={`rounded-xl border p-2.5 text-center ${
                    strong
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-amber-200/80 bg-amber-50/30"
                  }`}
                >
                  <div className="text-[11px] font-bold text-[#6B4E3D]">
                    H{hs.house_num} · {language === "bn" ? hs.sign_bn || hs.sign_name : hs.sign_name}
                  </div>
                  <div className="text-lg font-extrabold text-[#2D1A10]">
                    {hs.sarvashtakavarga_points}
                  </div>
                  <div className="text-[10px] font-semibold text-amber-900">
                    {language === "bn" ? hs.strength_bn || hs.strength : hs.strength}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Avakhada, Jaimini Karakas & Parashari Graha Drishti */}
      {(avk || karakaEntries.length > 0 || drishti?.houses) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(avk || karakaEntries.length > 0) && (
            <div className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft space-y-4">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-amber-700" />
                <h3 className="text-lg font-serif font-bold text-[#2D1A10]">
                  {pick(
                    language,
                    "Avakhada Chakra & Jaimini Chara Karakas",
                    "অবকহড়া চক্র ও জৈমিনি চর-কারক",
                    "अवकहड़ा चक्र एवं जैमिनी चर-कारक"
                  )}
                </h3>
              </div>

              {avk && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {(
                    [
                      [pick(language, "Varna", "বর্ণ", "वर्ण"), avk.varna],
                      [pick(language, "Vashya", "বশ্য", "वश्य"), avk.vashya],
                      [pick(language, "Yoni", "যোনি", "योनि"), avk.yoni],
                      [pick(language, "Gana", "গণ", "गण"), avk.gana],
                      [pick(language, "Nadi", "নাড়ি", "नाड़ी"), avk.nadi],
                      [pick(language, "Paya", "পায়া", "पाया"), avk.paya],
                      [pick(language, "Tatwa", "তত্ত্ব", "तत्व"), avk.tatwa],
                      [pick(language, "Sound", "নামাক্ষর", "नामाक्षर"), avk.name_alphabet],
                    ] as [string, unknown][]
                  ).map(([lbl, val]) => (
                    <div
                      key={lbl}
                      className="rounded-xl border border-amber-200/70 bg-amber-50/40 px-2.5 py-2"
                    >
                      <div className="text-[10px] text-[#6B4E3D]">{lbl}</div>
                      <div className="font-bold text-[#2D1A10] truncate">
                        {String(val || "-")}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {karakaEntries.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold uppercase tracking-wide text-amber-900">
                    {pick(language, "Jaimini 7 Chara Karakas", "জৈমিনি সপ্ত চর কারক", "जैमिनी ७ चर कारक")}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {karakaEntries.slice(0, 7).map(([abbr, info]) => (
                      <div
                        key={abbr}
                        className="rounded-xl border border-amber-200/60 bg-white px-2.5 py-1.5"
                      >
                        <div className="text-[10px] font-bold text-amber-800">{abbr}</div>
                        <div className="font-semibold text-[#2D1A10]">{info.planet}</div>
                        <div className="text-[10px] text-[#6B4E3D]">{info.sign}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {Array.isArray(drishti?.houses) && drishti.houses.length > 0 && (
            <div className="rounded-3xl border border-amber-200/80 bg-white p-6 shadow-soft space-y-4">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-amber-700" />
                <h3 className="text-lg font-serif font-bold text-[#2D1A10]">
                  {pick(
                    language,
                    "Parashari 12-House Graha Drishti (Aspects)",
                    "পরাশরী দ্বাদশ ভাব গ্রহ দৃষ্টি",
                    "पाराशरी द्वादश भाव ग्रह दृष्टि"
                  )}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs max-h-80 overflow-y-auto pr-1">
                {drishti.houses.map((row: GrahaDrishtiHouseRow) => (
                  <div
                    key={row.house}
                    className="rounded-xl border border-amber-200/70 bg-amber-50/30 p-2.5 space-y-0.5"
                  >
                    <div className="flex items-center justify-between font-bold text-[#2D1A10]">
                      <span>H{row.house}</span>
                      <span className="text-[10px] text-amber-900">{row.verdict}</span>
                    </div>
                    <div className="text-[11px] text-[#574133]">
                      + {(row.benefic ?? []).join(", ") || "-"} | − {(row.malefic ?? []).join(", ") || "-"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. Kaal Purusha 12-House Body/Karma & Client Rashi/Nakshatra Canon */}
      {(kpInsights.length > 0 || matchedTechniques.length > 0 || rpLagna || rpMoon) && (
        <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-8 shadow-soft space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                <Activity className="h-3.5 w-3.5" />
                {pick(
                  language,
                  "Kaal Purusha & Birth-Star Canon",
                  "কালপুরুষ ও জন্ম নক্ষত্র বিশেষ সূত্র",
                  "कालपुरुष एवं जन्म नक्षत्र विशेष सूत्र"
                )}
              </span>
              <h3 className="mt-1 text-xl font-serif font-bold text-[#2D1A10]">
                {pick(
                  language,
                  "Rashi Temperaments, Anatomical Zones & Matched Nakshatra Techniques",
                  "লগ্ন-চন্দ্র রাশি স্বভাব, কালপুরুষ অঙ্গ বিচার ও নক্ষত্র কৌশল",
                  "लग्न-चंद्र राशि स्वभाव, कालपुरुष अंग विचार एवं नक्षत्र विधियां"
                )}
              </h3>
            </div>
          </div>

          {(rpLagna || rpMoon) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                { label: pick(language, "Lagna Rashi Profile", "লগ্ন রাশি প্রকৃতি", "लग्न राशि प्रकृति"), prof: rpLagna },
                { label: pick(language, "Moon Rashi Profile", "চন্দ্র রাশি প্রকৃতি", "चंद्र राशि प्रकृति"), prof: rpMoon },
              ]
                .filter((x) => x.prof)
                .map(({ label, prof }) => {
                  const signName =
                    language === "bn"
                      ? prof?.name_bn || prof?.name_en
                      : language === "hi"
                        ? prof?.name_hi || prof?.name_en
                        : prof?.name_en;
                  const traits = Array.isArray(prof?.trait_keywords)
                    ? prof.trait_keywords.slice(0, 8).join(", ")
                    : "";
                  return (
                    <div
                      key={label}
                      className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-3.5 space-y-1"
                    >
                      <div className="font-bold text-[#2D1A10]">
                        {label}: {signName} ({prof?.lord})
                      </div>
                      {traits && <p className="text-[#574133]">{traits}</p>}
                    </div>
                  );
                })}
            </div>
          )}

          {kpInsights.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {kpInsights.slice(0, 12).map((kp) => (
                <div
                  key={kp.house_num}
                  className="rounded-2xl border border-amber-200/70 bg-white p-3 space-y-1"
                >
                  <div className="font-bold text-[#2D1A10]">
                    H{kp.house_num} · {language === "bn" ? kp.rashi_bn || kp.rashi_name : kp.rashi_name}
                  </div>
                  <div className="text-[11px] font-semibold text-amber-900">
                    {language === "bn" ? kp.body_part_bn || kp.body_part : kp.body_part}
                  </div>
                  <p className="text-[#574133] leading-relaxed">
                    {language === "bn"
                      ? kp.planetary_influence_bn || kp.planetary_influence
                      : kp.planetary_influence}
                  </p>
                </div>
              ))}
            </div>
          )}

          {matchedTechniques.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#2D1A10]">
                <Star className="h-4 w-4 text-amber-700" />
                {pick(
                  language,
                  `Matched Nakshatra Techniques (${nakTech?.nakshatra_name || ""})`,
                  `জন্ম নক্ষত্রের পরীক্ষিত সূত্র (${nakTech?.nakshatra_name || ""})`,
                  `जन्म नक्षत्र की प्रमाणित विधियां (${nakTech?.nakshatra_name || ""})`
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {matchedTechniques.map((nt, idx) => (
                  <div
                    key={`${nt.technique_no}-${idx}`}
                    className="rounded-2xl border border-amber-200/70 bg-amber-50/30 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#2D1A10]">{nt.theme}</span>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        #{nt.technique_no}
                      </span>
                    </div>
                    <p className="text-[#3B2314] leading-relaxed">{nt.rule}</p>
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
