"use client";

/**
 * The long form of a face reading: life by topic, the planets, the areas of
 * life, the two halves and how the face compares with others.
 *
 * Everything is worked out and worded on the server for this one face. A part
 * that could not be read from the photo is left out.
 */

import { Briefcase, Brain, Coins, Heart, type LucideIcon } from "lucide-react";
import * as React from "react";

import { own } from "@/components/face-reading/face-course";
import { cn } from "@/lib/utils";
import type { FaceDetails, FaceInsights, FaceReadingSection } from "@/types";

type Lang = "en" | "bn" | "hi";
const t3 = (lang: Lang, en: string, bn: string, hi: string) => (lang === "bn" ? bn : lang === "hi" ? hi : en);
export const digits = (n: number, lang: Lang) => (lang === "bn" ? n.toLocaleString("bn-BD") : String(n));

const CARD = "rounded-2xl border border-ink-900/10 bg-white p-4 sm:p-5 shadow-soft";
const STATE = {
  clear: { dot: "bg-emerald-600", chip: "bg-emerald-50 text-emerald-900 border-emerald-200" },
  normal: { dot: "bg-amber-500", chip: "bg-amber-50 text-amber-900 border-amber-200" },
  dull: { dot: "bg-orange-700", chip: "bg-orange-50 text-orange-900 border-orange-200" },
} as const;

const TOPIC_ICON: Record<string, LucideIcon> = { mind: Brain, work: Briefcase, money: Coins, love: Heart };
const PLANET_COLOUR: Record<string, string> = {
  sun: "#f59e0b",
  moon: "#94a3b8",
  mars: "#dc2626",
  mercury: "#16a34a",
  jupiter: "#ca8a04",
  venus: "#db2777",
  saturn: "#475569",
};

function Heading({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <div>
      <h3 className="font-display text-lg font-bold text-ink-950">{children}</h3>
      {note ? <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{note}</p> : null}
    </div>
  );
}

function Nothing({ language }: { language: Lang }) {
  return (
    <p className={cn(CARD, "text-center text-sm text-muted-foreground")}>
      {t3(
        language,
        "This part could not be read from the photo. Scan again in even daylight.",
        "এই অংশ ছবি থেকে পড়া যায়নি। সমান দিনের আলোয় আবার স্ক্যান করুন।",
        "यह भाग फ़ोटो से नहीं पढ़ा जा सका। समान दिन की रोशनी में फिर स्कैन करें।",
      )}
    </p>
  );
}

/** What leads on this face and what asks for care, before any detail. */
export function AtAGlance({
  details,
  insights,
  sections,
  language,
}: {
  details: FaceDetails | null | undefined;
  insights: FaceInsights | null | undefined;
  sections: FaceReadingSection[];
  language: Lang;
}) {
  if (!details) return null;
  const names = (rows: object[]) => rows.map((r) => own(r, "name", language)).join(", ");
  const planets = details.planets ?? [];
  const palaces = details.palaces ?? [];
  const rows: [string, string][] = [
    [
      t3(language, "Face shape", "মুখের আকৃতি", "चेहरे का आकार"),
      own(sections.find((s) => s.feature === "face_shape"), "label", language) ||
        (language === "en" ? (sections.find((s) => s.feature === "face_shape")?.label ?? "") : ""),
    ],
    [
      t3(language, "Strongest feature", "সবচেয়ে জোরালো অঙ্গ", "सबसे प्रभावी अंग"),
      own(insights?.traits?.find((t) => t.topic === "standout"), "title", language),
    ],
    [t3(language, "Leading planets", "প্রধান গ্রহ", "प्रमुख ग्रह"), names(planets.filter((p) => p.role === "lead" || p.role === "second"))],
    [t3(language, "Two halves of the face", "মুখের দুই দিক", "चेहरे के दोनों पक्ष"), own(details.symmetry, "title", language)],
    [t3(language, "Bright areas of life now", "এখন উজ্জ্বল দিক", "अभी उजले पक्ष"), names(palaces.filter((p) => p.state === "clear").slice(0, 4))],
    [t3(language, "Areas asking for care", "যত্ন চায় যে দিক", "देखभाल चाहने वाले पक्ष"), names(palaces.filter((p) => p.state === "dull").slice(0, 4))],
  ];
  const shown = rows.filter(([, v]) => v);
  if (shown.length < 2) return null;
  return (
    <section className="rounded-2xl border border-brand-300/60 bg-brand-50/60 p-4 sm:p-5 shadow-soft">
      <h3 className="font-display text-lg font-bold text-ink-950">{t3(language, "At a glance", "এক নজরে", "एक नज़र में")}</h3>
      <dl className="mt-3 grid gap-x-8 sm:grid-cols-2">
        {shown.map(([k, v]) => (
          <div key={k} className="border-b border-ink-900/10 py-2.5">
            <dt className="text-xs text-ink-700">{k}</dt>
            <dd className="mt-0.5 text-sm font-semibold leading-relaxed text-ink-950">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Work, money, love and mind, each read from the features that speak of it. */
export function LifeByTopic({ details, language }: { details: FaceDetails | null | undefined; language: Lang }) {
  const topics = details?.topics ?? [];
  const palaces = details?.palaces ?? [];
  const symmetry = details?.symmetry;
  if (!topics.length && !palaces.length && !symmetry) return <Nothing language={language} />;
  return (
    <div className="space-y-8">
      {topics.map((topic) => {
        const Icon = TOPIC_ICON[topic.id] ?? Brain;
        return (
          <section key={topic.id} className={CARD}>
            <h3 className="flex items-center gap-2.5 font-display text-lg font-bold text-ink-950">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-900">
                <Icon className="size-4.5" />
              </span>
              {own(topic, "title", language)}
            </h3>
            <ul className="mt-3 divide-y divide-ink-900/10">
              {topic.items.map((i) => (
                <li key={i.key} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                  <div>
                    <p className="text-sm font-semibold text-ink-950">{own(i, "feature", language)}</p>
                    <p className="text-xs text-muted-foreground">{own(i, "option", language)}</p>
                  </div>
                  <p className="text-sm leading-relaxed text-ink-800">{own(i, "text", language)}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {palaces.length ? (
        <section className="space-y-4">
          <Heading
            note={t3(
              language,
              "Read from the skin in this photo. Light, sleep and health change it, so look again after some weeks.",
              "এই ছবির ত্বক দেখে পড়া। আলো, ঘুম ও স্বাস্থ্যে তা বদলায়, তাই কয়েক সপ্তাহ পরে আবার দেখুন।",
              "इस फ़ोटो की त्वचा से पढ़ा गया। रोशनी, नींद और सेहत से यह बदलता है, इसलिए कुछ हफ़्तों बाद फिर देखें।",
            )}
          >
            {t3(language, "Areas of life on the face", "মুখে জীবনের নানা দিক", "चेहरे पर जीवन के पक्ष")}
          </Heading>
          <div className="grid gap-3 sm:grid-cols-2">
            {palaces.map((p) => {
              const tone = STATE[p.state] ?? STATE.normal;
              return (
                <article key={p.id} className={CARD}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-base font-semibold text-ink-950">{own(p, "name", language)}</h4>
                      <p className="text-xs text-muted-foreground">{own(p, "place", language)}</p>
                    </div>
                    <span className={cn("shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold", tone.chip)}>
                      {p.state === "clear"
                        ? t3(language, "Clear", "পরিষ্কার", "साफ़")
                        : p.state === "dull"
                          ? t3(language, "Needs care", "যত্ন দরকার", "देखभाल चाहिए")
                          : t3(language, "Ordinary", "স্বাভাবিক", "सामान्य")}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-brand-800">{own(p, "governs", language)}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-800">{own(p, "text", language)}</p>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {symmetry ? (
        <section className="space-y-4">
          <Heading>{t3(language, "The two halves of your face", "মুখের দুই অর্ধেক", "चेहरे के दो आधे")}</Heading>
          <div className={CARD}>
            <h4 className="font-display text-base font-semibold text-ink-950">{own(symmetry, "title", language)}</h4>
            <p className="mt-1 text-sm leading-relaxed text-ink-800">{own(symmetry, "text", language)}</p>
            {symmetry.parts.length ? (
              <ul className="mt-3 space-y-2 border-t border-ink-900/10 pt-3">
                {symmetry.parts.map((p) => (
                  <li key={p.id} className="text-sm leading-relaxed text-ink-800">
                    <span className="font-semibold text-ink-950">{own(p, "name", language)}:</span> {own(p, "text", language)}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Bar({ percent, colour }: { percent: number; colour?: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-900/10" aria-hidden>
      <div
        className={cn("h-full rounded-full", !colour && "bg-brand-500")}
        style={{ width: `${percent}%`, ...(colour ? { backgroundColor: colour } : {}) }}
      />
    </div>
  );
}

export function PlanetsOnFace({ details, language }: { details: FaceDetails | null | undefined; language: Lang }) {
  const planets = details?.planets ?? [];
  const measures = details?.measures ?? [];
  if (!planets.length && !measures.length) return <Nothing language={language} />;
  const role = {
    lead: t3(language, "Strongest on your face", "আপনার মুখে সবচেয়ে জোরালো", "आपके चेहरे पर सबसे प्रबल"),
    second: t3(language, "Second strongest", "দ্বিতীয় জোরালো", "दूसरा प्रबल"),
    quiet: t3(language, "Quiet on your face; it grows with practice", "আপনার মুখে মৃদু; চর্চায় বাড়ে", "आपके चेहरे पर मंद; अभ्यास से बढ़ता है"),
    other: "",
  };
  const lines = [
    ["nature", t3(language, "Nature", "স্বভাব", "स्वभाव")],
    ["work", t3(language, "Work", "কাজ", "काम")],
    ["care", t3(language, "Take care", "খেয়াল রাখুন", "ध्यान रखें")],
    ["practice", t3(language, "Practice", "অভ্যাস", "अभ्यास")],
  ] as const;
  const main = planets.filter((p) => p.role !== "other");
  const rest = planets.filter((p) => p.role === "other");
  return (
    <div className="space-y-8">
      {planets.length ? (
        <section className="space-y-4">
          <Heading note={own(details, "planet_note", language)}>
            {t3(language, "Planets on your face", "আপনার মুখে গ্রহের প্রভাব", "आपके चेहरे पर ग्रहों का प्रभाव")}
          </Heading>
          {main.map((p) => (
            <article key={p.id} className={CARD}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 size-9 shrink-0 rounded-full" style={{ backgroundColor: PLANET_COLOUR[p.id] }} aria-hidden />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-display text-base font-semibold text-ink-950">{own(p, "name", language)}</h4>
                    <span className="text-sm font-bold text-ink-950">{digits(p.percent, language)}%</span>
                  </div>
                  <p className="text-xs font-semibold text-brand-800">{role[p.role]}</p>
                </div>
              </div>
              <div className="mt-3">
                <Bar percent={p.percent} colour={PLANET_COLOUR[p.id]} />
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {t3(language, "Seen in", "যেখানে দেখা যায়", "कहाँ दिखता है")}: {own(p, "part", language)}
              </p>
              <dl className="mt-2 grid gap-x-8 sm:grid-cols-2">
                {lines.map(([key, label]) => (
                  <div key={key} className="border-t border-ink-900/10 py-2.5">
                    <dt className="text-xs font-bold text-ink-700">{label}</dt>
                    <dd className="mt-0.5 text-sm leading-relaxed text-ink-900">{own(p, key, language)}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
          {rest.length ? (
            <ul className={cn(CARD, "divide-y divide-ink-900/10 py-1 sm:py-2")}>
              {rest.map((p) => (
                <li key={p.id} className="py-3">
                  <div className="flex items-center gap-2.5 text-sm">
                    <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: PLANET_COLOUR[p.id] }} aria-hidden />
                    <span className="flex-1 font-semibold text-ink-950">{own(p, "name", language)}</span>
                    <span className="font-bold text-ink-950">{digits(p.percent, language)}%</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-ink-800">{own(p, "nature", language)}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {measures.length ? (
        <section className="space-y-4">
          <Heading
            note={t3(
              language,
              "Out of 100 measured faces, how many are below yours. 50 is the middle.",
              "মাপা ১০০টি মুখের মধ্যে কতগুলি আপনার চেয়ে কম। ৫০ মানে মাঝামাঝি।",
              "मापे गए 100 चेहरों में कितने आपसे कम हैं। 50 यानी बीच में।",
            )}
          >
            {t3(language, "How your face compares", "অন্যদের তুলনায় আপনার মুখ", "दूसरों की तुलना में आपका चेहरा")}
          </Heading>
          <ul className={cn(CARD, "grid gap-x-8 sm:grid-cols-2")}>
            {measures.map((m) => (
              <li key={m.id} className="border-b border-ink-900/10 py-3">
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-semibold text-ink-950">{own(m, "name", language)}</span>
                  <span className="font-bold text-ink-950">{digits(m.percent, language)}</span>
                </div>
                <Bar percent={m.percent} />
                <p className="mt-1.5 text-xs leading-relaxed text-ink-700">{own(m, "text", language)}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/** The five elements in words, strongest first. */
export function ElementsInWords({ details, language }: { details: FaceDetails | null | undefined; language: Lang }) {
  const elements = details?.elements ?? [];
  if (!elements.length) return null;
  return (
    <section className="space-y-4">
      <Heading
        note={t3(
          language,
          "50% is an ordinary face; more means this element is stronger in you.",
          "৫০% মানে সাধারণ মুখ; বেশি মানে এই তত্ত্ব আপনার মধ্যে বেশি জোরালো।",
          "50% यानी सामान्य चेहरा; अधिक यानी यह तत्व आपमें अधिक प्रबल है।",
        )}
      >
        {t3(language, "What each element says", "প্রতিটি তত্ত্ব যা বলে", "हर तत्व क्या कहता है")}
      </Heading>
      <div className="grid gap-3 sm:grid-cols-2">
        {elements.map((e) => (
          <article key={e.id} className={CARD}>
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="font-display text-base font-semibold text-ink-950">{own(e, "name", language)}</h4>
              <span className="text-sm font-bold text-ink-950">{digits(e.score, language)}%</span>
            </div>
            <p className="text-xs text-muted-foreground">{own(e, "about", language)}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-800">{own(e, "text", language)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
