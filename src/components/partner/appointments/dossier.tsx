"use client";

/**
 * What the client's chart says, read before the session.
 *
 * The server sends the calculated facts; the sentences are written here so they read the
 * same in all three languages.
 */

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import * as React from "react";

import { pillarName, usePartnerError } from "@/components/partner/appointments/shared";
import { Alert, Badge, Button, Skeleton } from "@/components/ui";
import { appointmentApi } from "@/lib/api";
import {
  translateNakshatraName,
  translatePlanetName,
  translateRashiName,
} from "@/lib/kundli-translations";
import { istDate, pick, usePick } from "@/lib/pick-language";

type Afflicted = {
  planet: string;
  house: number;
  sign: string;
  reasons: string[];
  severity: string;
};
type House = {
  house_num: number;
  title_en: string;
  title_bn: string;
  sign: string;
  lord: string;
  occupying_planets_en: string[];
};
type PastSession = {
  appointment_id: string;
  starts_at: string;
  pillar: string;
  duration_minutes: number;
  prescribed_remedies?: {
    gemstone?: string | null;
    rudraksha?: string | null;
    mantra?: string | null;
  } | null;
  review?: { stars: number; text: string | null } | null;
};
type Dossier = {
  is_birth_details_available: boolean;
  focus_topic_key: string;
  core_identity: {
    lagna: string;
    lagna_lord: string;
    chandra_rashi: string;
    chandra_lord: string;
    nakshatra: string;
    nakshatra_lord: string;
  };
  current_vimshottari_dasha: {
    mahadasha_lord: string;
    antardasha_lord: string;
    end_date: string;
    verdict_en?: string | null;
    verdict_bn?: string | null;
    verdict_hi?: string | null;
  };
  afflicted_planets: Afflicted[];
  pillar_house_analysis: { houses_details: House[] };
  karmic_vault?: { past_sessions_count: number; timeline: PastSession[] } | null;
};

type Text = readonly [en: string, bn: string, hi: string];

/** How a weak planet tends to show itself. Signs to ask about, not conclusions. */
const SIGNS: Record<string, Text> = {
  Sun: [
    "May doubt themselves, or feel distant from seniors at work.",
    "আত্মবিশ্বাস কমতে পারে, কাজে ঊর্ধ্বতনদের সঙ্গে দূরত্ব থাকতে পারে।",
    "आत्मविश्वास में कमी या काम पर वरिष्ठों से दूरी हो सकती है।",
  ],
  Moon: [
    "May worry a lot, feel restless or sleep poorly.",
    "বেশি চিন্তা, অস্থিরতা বা ঘুমের অসুবিধা থাকতে পারে।",
    "अधिक चिंता, बेचैनी या नींद की परेशानी हो सकती है।",
  ],
  Mars: [
    "May get angry quickly, or meet hurdles near the end of a task.",
    "হঠাৎ রাগ বা কাজের শেষ দিকে বাধা আসতে পারে।",
    "जल्दी गुस्सा या काम के अंत में रुकावट आ सकती है।",
  ],
  Mercury: [
    "May find decisions, talks or agreements confusing.",
    "সিদ্ধান্ত, কথাবার্তা বা চুক্তিতে দ্বিধা থাকতে পারে।",
    "फ़ैसलों, बातचीत या समझौतों में उलझन हो सकती है।",
  ],
  Jupiter: [
    "May feel unsure about big decisions or investments.",
    "বড় সিদ্ধান্ত বা বিনিয়োগ নিয়ে অনিশ্চয়তা থাকতে পারে।",
    "बड़े फ़ैसलों या निवेश को लेकर अनिश्चितता हो सकती है।",
  ],
  Venus: [
    "May feel strain in relationships or a lack of comfort.",
    "সম্পর্কে টানাপোড়েন বা স্বাচ্ছন্দ্যের অভাব থাকতে পারে।",
    "रिश्तों में तनाव या सुख-सुविधा की कमी महसूस हो सकती है।",
  ],
  Saturn: [
    "Results may come slowly for the effort they put in.",
    "পরিশ্রমের তুলনায় ফল ধীরে আসতে পারে।",
    "मेहनत के मुकाबले फल धीरे मिल सकता है।",
  ],
  Rahu: [
    "May overthink one thing or feel suddenly confused.",
    "কোনো বিষয় নিয়ে অতিরিক্ত ভাবনা বা হঠাৎ বিভ্রান্তি আসতে পারে।",
    "किसी बात पर ज़्यादा सोच या अचानक भ्रम हो सकता है।",
  ],
  Ketu: [
    "May feel detached or lose interest in daily goals.",
    "উদাসীনতা বা রোজকার লক্ষ্যে আগ্রহ কমতে পারে।",
    "उदासीनता या रोज़ के लक्ष्यों में रुचि कम हो सकती है।",
  ],
};

/** A first question for someone who has not been here before, by topic. */
const OPENERS: Record<string, Text> = {
  career_wealth: [
    "Have you felt blocked or delayed in work or money matters lately?",
    "কিছুদিন ধরে কাজ বা টাকা-পয়সার ব্যাপারে বাধা বা দেরি হচ্ছে কি?",
    "क्या कुछ समय से काम या पैसों के मामले में रुकावट या देरी महसूस हो रही है?",
  ],
  love_marriage: [
    "Has there been any distance or misunderstanding in your relationship lately?",
    "সম্পর্কে কি সম্প্রতি কোনো দূরত্ব বা ভুল বোঝাবুঝি হয়েছে?",
    "क्या हाल में रिश्ते में कोई दूरी या गलतफ़हमी आई है?",
  ],
  health_longevity: [
    "Have tiredness or poor sleep been troubling you lately?",
    "কিছুদিন ধরে ক্লান্তি বা ঘুমের অসুবিধা হচ্ছে কি?",
    "क्या कुछ समय से थकान या नींद की परेशानी है?",
  ],
  business_expansion: [
    "Is anything about money or partners holding your business plans back?",
    "ব্যবসার পরিকল্পনায় টাকা বা অংশীদার নিয়ে কোথাও আটকাচ্ছে কি?",
    "क्या पैसों या साझेदार को लेकर व्यापार की योजना कहीं अटक रही है?",
  ],
  dosha_graha_shanti: [
    "Do things tend to get stuck just before they are finished?",
    "কাজ কি প্রায়ই শেষ মুহূর্তে আটকে যায়?",
    "क्या काम अक्सर आखिरी समय में अटक जाता है?",
  ],
  spiritual_guidance: [
    "What are you looking for in your spiritual practice right now?",
    "আধ্যাত্মিক সাধনায় এখন আপনি কী খুঁজছেন?",
    "आध्यात्मिक साधना में अभी आप क्या खोज रहे हैं?",
  ],
};

/** Hindi house names; the server sends the English and Bengali ones. */
const HOUSES_HI: Record<number, string> = {
  1: "पहला भाव (शरीर, आत्मविश्वास)",
  2: "दूसरा भाव (धन, परिवार)",
  3: "तीसरा भाव (साहस, पहल)",
  5: "पांचवां भाव (प्रेम, बुद्धि, मंत्र)",
  6: "छठा भाव (सेवा, प्रतियोगिता, रोग)",
  7: "सातवां भाव (विवाह, साझेदारी)",
  8: "आठवां भाव (बाधाएं, परिवर्तन)",
  9: "नौवां भाव (धर्म, भाग्य, गुरु)",
  10: "दसवां भाव (कर्म, करियर)",
  11: "ग्यारहवां भाव (आय, लाभ)",
  12: "बारहवां भाव (व्यय, ध्यान, मोक्ष)",
};

const dossierKey = (id: string) => ["appointments", "dossier", id] as const;

export function Dossier({ appointmentId }: { appointmentId: string }) {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const showError = usePartnerError();
  const [refreshing, setRefreshing] = React.useState(false);

  const { data, error } = useQuery({
    queryKey: dossierKey(appointmentId),
    queryFn: () => appointmentApi.getPreflight(appointmentId) as Promise<Dossier>,
    staleTime: 5 * 60_000,
  });

  async function recalculate() {
    setRefreshing(true);
    try {
      queryClient.setQueryData(
        dossierKey(appointmentId),
        await appointmentApi.getPreflight(appointmentId, true),
      );
    } catch (caught) {
      showError(caught);
    } finally {
      setRefreshing(false);
    }
  }

  if (error) {
    return (
      <Alert tone="error">
        {t("Could not read this chart.", "এই কুণ্ডলী আনা যায়নি।", "यह कुंडली नहीं मिल सकी।")}
      </Alert>
    );
  }
  if (!data) return <Skeleton className="h-64 w-full" />;

  const planet = (name: string) => translatePlanetName(name, language);
  const sign = (name: string) => translateRashiName(name, language);
  const lord = t("Lord", "অধিপতি", "स्वामी");
  const identity = data.core_identity;
  const dasha = data.current_vimshottari_dasha;
  const verdict = pick(language, dasha.verdict_en, dasha.verdict_bn, dasha.verdict_hi);
  const past = data.karmic_vault?.timeline ?? [];
  const last = past[0];

  const reason = (text: string, house: number): string => {
    if (text.includes("Debilitated")) return t("Debilitated", "নীচস্থ", "नीच");
    if (text.includes("Combust")) return t("Combust", "অস্তমিত", "अस्त");
    if (text.includes("Trik"))
      return t(
        `Retrograde in house ${house}`,
        `${house} নম্বর ভাবে বক্রী`,
        `भाव ${house} में वक्री`,
      );
    if (text.includes("Retrograde")) return t("Retrograde", "বক্রী", "वक्री");
    return t(`In house ${house}`, `${house} নম্বর ভাবে`, `भाव ${house} में`);
  };

  const opener = last
    ? t(
        `Last time, on ${istDate(last.starts_at, "en")}, we spoke about ${pillarName(last.pillar, t)}. How have things been since then?`,
        `গতবার ${istDate(last.starts_at, "bn")} তারিখে আমরা ${pillarName(last.pillar, t)} নিয়ে কথা বলেছিলাম। তারপর থেকে কেমন চলছে?`,
        `पिछली बार ${istDate(last.starts_at, "hi")} को हमने ${pillarName(last.pillar, t)} पर बात की थी। तब से कैसा चल रहा है?`,
      )
    : pick(language, ...(OPENERS[data.focus_topic_key] ?? OPENERS.career_wealth));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone={data.is_birth_details_available ? "green" : "gold"}>
          {data.is_birth_details_available
            ? t("From the birth chart", "জন্ম কুণ্ডলী থেকে", "जन्म कुंडली से")
            : t(
                "From the booking time (no birth details)",
                "বুকিং-এর সময় থেকে (জন্ম তথ্য নেই)",
                "बुकिंग के समय से (जन्म विवरण नहीं)",
              )}
        </Badge>
        <Button size="sm" variant="ghost" loading={refreshing} onClick={() => void recalculate()}>
          <RefreshCw className="size-4" />
          {t("Calculate again", "আবার গণনা করুন", "फिर गणना करें")}
        </Button>
      </div>

      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          [t("Lagna", "লগ্ন", "लग्न"), sign(identity.lagna), identity.lagna_lord],
          [t("Moon sign", "চন্দ্র রাশি", "चंद्र राशि"), sign(identity.chandra_rashi), identity.chandra_lord],
          [
            t("Nakshatra", "নক্ষত্র", "नक्षत्र"),
            translateNakshatraName(identity.nakshatra, language),
            identity.nakshatra_lord,
          ],
        ].map(([label, value, ruler]) => (
          <div key={label} className="rounded-xl bg-surface-muted p-3.5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 font-bold">{value}</dd>
            <dd className="text-sm text-muted-foreground">
              {lord}: {planet(ruler)}
            </dd>
          </div>
        ))}
      </dl>

      <section>
        <h4 className="font-semibold">{t("Current dasha", "চলতি দশা", "वर्तमान दशा")}</h4>
        <p className="mt-1 text-sm">
          {planet(dasha.mahadasha_lord)} {t("Mahadasha", "মহাদশা", "महादशा")} ·{" "}
          {planet(dasha.antardasha_lord)} {t("Antardasha", "অন্তর্দশা", "अंतर्दशा")}
          {dasha.end_date && (
            <span className="text-muted-foreground">
              {" "}
              ({t("until", "পর্যন্ত", "तक")} {dasha.end_date})
            </span>
          )}
        </p>
        {verdict && <p className="mt-1 text-sm text-muted-foreground">{verdict}</p>}
      </section>

      {data.afflicted_planets.length > 0 && (
        <section>
          <h4 className="font-semibold">{t("Weak planets", "দুর্বল গ্রহ", "कमज़ोर ग्रह")}</h4>
          <ul className="mt-2 space-y-2">
            {data.afflicted_planets.map((item) => (
              <li key={item.planet} className="rounded-xl border border-border p-3.5 text-sm">
                <p className="flex flex-wrap items-center gap-2">
                  <b>{planet(item.planet)}</b>
                  <span className="text-muted-foreground">
                    {sign(item.sign)} · {t("House", "ভাব", "भाव")} {item.house}
                  </span>
                  {item.reasons.map((text) => (
                    <Badge key={text} tone={item.severity === "high" ? "red" : "gold"}>
                      {reason(text, item.house)}
                    </Badge>
                  ))}
                </p>
                {SIGNS[item.planet] && <p className="mt-1.5">{pick(language, ...SIGNS[item.planet])}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h4 className="font-semibold">
          {t("Houses for this topic", "এই বিষয়ের ভাব", "इस विषय के भाव")}
        </h4>
        <ul className="mt-2 divide-y divide-border rounded-xl border border-border text-sm">
          {data.pillar_house_analysis.houses_details.map((house) => (
            <li key={house.house_num} className="p-3.5">
              <p className="font-medium">
                {pick(language, house.title_en, house.title_bn, HOUSES_HI[house.house_num] ?? house.title_en)}
              </p>
              <p className="text-muted-foreground">
                {sign(house.sign)} · {lord}: {planet(house.lord)}
                {house.occupying_planets_en.length > 0 &&
                  ` · ${t("Planets here", "এখানে গ্রহ", "यहां ग्रह")}: ${house.occupying_planets_en
                    .map((text) => planet(text.split(" (")[0]))
                    .join(", ")}`}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl bg-brand-100 p-4 text-brand-950">
        <h4 className="text-sm font-semibold">
          {t("A question to begin with", "শুরুতে যা জিজ্ঞাসা করতে পারেন", "शुरुआत में यह पूछ सकते हैं")}
        </h4>
        <p className="mt-1">{opener}</p>
      </section>

      {past.length > 0 && (
        <section>
          <h4 className="font-semibold">
            {t("Earlier sessions with you", "আপনার সঙ্গে আগের সেশন", "आपके साथ पिछले सत्र")} ({past.length})
          </h4>
          <ul className="mt-2 space-y-2 text-sm">
            {past.map((session) => {
              const remedies = [
                session.prescribed_remedies?.gemstone,
                session.prescribed_remedies?.rudraksha,
                session.prescribed_remedies?.mantra,
              ].filter(Boolean);
              return (
                <li key={session.appointment_id} className="rounded-xl border border-border p-3.5">
                  <p className="font-medium">
                    {istDate(session.starts_at, language)} · {pillarName(session.pillar, t)} ·{" "}
                    {session.duration_minutes} {t("min", "মিনিট", "मिनट")}
                  </p>
                  {remedies.length > 0 && (
                    <p className="text-muted-foreground">
                      {t("Remedies", "প্রতিকার", "उपाय")}: {remedies.join(", ")}
                    </p>
                  )}
                  {session.review?.text && (
                    <p className="text-muted-foreground">
                      {session.review.stars}★ “{session.review.text}”
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
