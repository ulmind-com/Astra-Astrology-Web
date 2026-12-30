"use client";

/**
 * What the face measurements add to a scan: traits read from the photo, skin
 * signs, the health map and energy centres, and the questions about what a
 * front photo cannot show (hair, ears, teeth, moles on the body).
 *
 * All wording comes from the server in three languages; a part the server did
 * not send is left out rather than filled in.
 */

import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown, FlipHorizontal2, Loader2 } from "lucide-react";
import * as React from "react";

import { faceReadingApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { FaceInsights } from "@/types";

type Lang = "en" | "bn" | "hi";
const t3 = (lang: Lang, en: string, bn: string, hi: string) => (lang === "bn" ? bn : lang === "hi" ? hi : en);

/** `own(row, "title", "bn")` reads `title_bn`, falling back to English. */
export function own(row: object | null | undefined, key: string, lang: Lang): string {
  const r = (row ?? {}) as Record<string, unknown>;
  return String(r[`${key}_${lang}`] || r[`${key}_en`] || "");
}

const TONE = { clear: "text-emerald-800", normal: "text-amber-800", dull: "text-orange-900" } as const;
const DOT = { clear: "bg-emerald-600", normal: "bg-amber-500", dull: "bg-orange-700" } as const;

const CARD = "rounded-2xl border border-ink-900/10 bg-white p-4 sm:p-5 shadow-soft";

function Title({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <div>
      <h3 className="font-display text-lg font-bold text-ink-950">{children}</h3>
      {note ? <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{note}</p> : null}
    </div>
  );
}

/** The same traits with right and left exchanged, for a selfie saved mirrored. */
export function mirrorInsights(insights: FaceInsights): FaceInsights {
  return {
    ...insights,
    traits: (insights.traits ?? []).map((t) =>
      t.mirror_text_en
        ? {
            ...t,
            title_en: t.mirror_title_en ?? t.title_en,
            title_bn: t.mirror_title_bn ?? t.title_bn,
            title_hi: t.mirror_title_hi ?? t.title_hi,
            text_en: t.mirror_text_en,
            text_bn: t.mirror_text_bn ?? t.text_bn,
            text_hi: t.mirror_text_hi ?? t.text_hi,
          }
        : t,
    ),
  };
}

export function MeasuredTraits({
  insights,
  language,
  mirrored,
  onMirror,
}: {
  insights: FaceInsights;
  language: Lang;
  mirrored: boolean;
  onMirror: () => void;
}) {
  const canMirror = (insights.traits ?? []).some((t) => t.mirror_text_en);
  const traits = (mirrored ? mirrorInsights(insights) : insights).traits ?? [];
  if (!traits.length) return null;
  return (
    <section className="space-y-4">
      <Title
        note={t3(
          language,
          "Only what stands out on this face is read; ordinary measures are left out.",
          "এই মুখে যা আলাদা করে চোখে পড়ে শুধু তা-ই পড়া হয়; সাধারণ মাপ বাদ থাকে।",
          "इस चेहरे में जो अलग दिखता है केवल वही पढ़ा जाता है; सामान्य माप छोड़ दिए जाते हैं।",
        )}
      >
        {t3(language, "Your face, measured", "আপনার মুখের মাপ যা বলে", "आपके चेहरे का माप क्या कहता है")}
      </Title>
      {canMirror ? (
        <button
          type="button"
          role="switch"
          aria-checked={mirrored}
          onClick={onMirror}
          className={cn(
            "flex w-full cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition-colors",
            mirrored ? "border-ink-950 bg-ink-950 text-white" : "border-ink-900/15 bg-white text-ink-900 hover:border-ink-900/40",
          )}
        >
          <FlipHorizontal2 className="size-4 shrink-0" />
          {mirrored
            ? t3(language, "Right and left swapped for a mirrored selfie", "উল্টানো সেলফির জন্য ডান-বাম বদলানো হয়েছে", "उल्टी सेल्फ़ी के लिए दायाँ-बायाँ बदला गया")
            : t3(language, "Is this selfie mirrored? Click to swap right and left", "সেলফিটি কি আয়নার মতো উল্টানো? ডান-বাম বদলাতে চাপুন", "क्या यह सेल्फ़ी उल्टी है? दायाँ-बायाँ बदलने के लिए दबाएँ")}
        </button>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {traits.map((t) => (
          <article key={t.id} className={CARD}>
            <p className="text-xs font-bold text-brand-800">{own(t, "topic", language)}</p>
            <h4 className="mt-0.5 font-display text-base font-semibold text-ink-950">{own(t, "title", language)}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{own(t, "text", language)}</p>
            {own(t, "more", language) ? (
              <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{own(t, "more", language)}</p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export function AgeRegions({ insights, language }: { insights: FaceInsights; language: Lang }) {
  const ages = insights.ages ?? [];
  if (!ages.length) return null;
  return (
    <section className="space-y-4">
      <Title>{t3(language, "Life by area of the face", "মুখের কোন অংশে কোন বয়স", "चेहरे का कौन-सा भाग कौन-सी आयु")}</Title>
      <ol className="space-y-3 border-l-2 border-ink-900/10 pl-5">
        {ages.map((a) => (
          <li key={a.id} className={cn(CARD, "relative")}>
            <span className={cn("absolute -left-[27px] top-5 size-3 rounded-full ring-4 ring-background", DOT[a.state] ?? DOT.normal)} />
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="text-brand-800">
                {a.from_age != null
                  ? t3(language, `Age ${a.from_age}–${a.to_age}`, `${a.from_age}–${a.to_age} বছর`, `${a.from_age}–${a.to_age} वर्ष`)
                  : t3(language, "Whole life", "সারা জীবন", "पूरा जीवन")}
              </span>
              <span className={TONE[a.state] ?? TONE.normal}>
                {a.state === "clear"
                  ? t3(language, "Clear", "পরিষ্কার", "साफ़")
                  : a.state === "dull"
                    ? t3(language, "Needs care", "যত্ন দরকার", "देखभाल चाहिए")
                    : t3(language, "Normal", "স্বাভাবিক", "सामान्य")}
              </span>
            </div>
            <h4 className="mt-0.5 font-display text-base font-semibold text-ink-950">{own(a, "name", language)}</h4>
            <p className="text-xs text-muted-foreground">{own(a, "theme", language)}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{own(a, "text", language)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function BodyMap({
  insights,
  language,
  hideSigns = false,
}: {
  insights: FaceInsights | null | undefined;
  language: Lang;
  /** Set when the areas of life already read the same skin more fully. */
  hideSigns?: boolean;
}) {
  const signs = hideSigns ? [] : (insights?.skin_signs ?? []);
  const health = insights?.health;
  const zones = [...(health?.zones ?? [])].sort((a, b) => Number(b.flag) - Number(a.flag));
  const chakras = [...(insights?.chakras ?? [])].sort((a, b) => Number(b.flag) - Number(a.flag));
  if (!signs.length && !zones.length && !chakras.length) {
    return (
      <p className={cn(CARD, "text-center text-sm text-muted-foreground")}>
        {t3(
          language,
          "The skin could not be seen clearly in this photo. Scan again in even daylight.",
          "এই ছবিতে ত্বক পরিষ্কার দেখা যায়নি। সমান দিনের আলোয় আবার স্ক্যান করুন।",
          "इस फ़ोटो में त्वचा साफ़ नहीं दिखी। समान दिन की रोशनी में फिर स्कैन करें।",
        )}
      </p>
    );
  }
  return (
    <div className="space-y-8">
      {signs.length ? (
        <section className="space-y-4">
          <Title>{t3(language, "What your skin shows", "ত্বক যা দেখাচ্ছে", "त्वचा क्या दिखाती है")}</Title>
          <div className="grid gap-3 sm:grid-cols-2">
            {signs.map((x) => (
              <article key={x.id} className={CARD}>
                <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-ink-950">
                  <span className={cn("size-2.5 shrink-0 rounded-full", DOT[x.state] ?? DOT.normal)} />
                  {own(x, "title", language)}
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{own(x, "text", language)}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
      {zones.length ? (
        <section className="space-y-4">
          <Title note={own(health, "note", language)}>
            {t3(language, "Body parts on the face", "মুখে শরীরের অংশ", "चेहरे पर शरीर के अंग")}
          </Title>
          <div className={CARD}>
            {zones.some((z) => z.flag) ? (
              <p className="mb-3 text-sm leading-relaxed text-ink-800">{own(health, "hint", language)}</p>
            ) : null}
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {zones.map((z) => (
                <li key={z.id} className="border-b border-ink-900/10 py-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    <span className={cn("size-2.5 shrink-0 rounded-full", z.flag ? "bg-orange-700" : "bg-ink-900/15")} />
                    <span className="flex-1 font-semibold text-ink-900">{own(z, "area", language)}</span>
                    <span className={cn("text-right text-xs font-semibold", z.flag ? "text-orange-900" : "text-muted-foreground")}>
                      {own(z, "organ", language)}
                    </span>
                  </div>
                  {own(z, "sign", language) ? (
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-700">
                      <b>{t3(language, "What may show", "কী দেখা যেতে পারে", "क्या दिख सकता है")}:</b> {own(z, "sign", language)}
                    </p>
                  ) : null}
                  {own(z, "care", language) ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-700">
                      <b>{t3(language, "What helps", "কী করলে ভালো", "क्या लाभ देता है")}:</b> {own(z, "care", language)}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      {chakras.length ? (
        <section className="space-y-4">
          <Title>{t3(language, "Energy centres on the face", "মুখের চক্র", "चेहरे के चक्र")}</Title>
          <div className="grid gap-3 sm:grid-cols-2">
            {chakras.map((c) => (
              <article key={c.id} className={cn(CARD, "flex gap-3.5")}>
                <span
                  className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border-2"
                  style={{ borderColor: c.color, backgroundColor: `${c.color}22` }}
                >
                  <span className="size-3.5 rounded-full" style={{ backgroundColor: c.color }} />
                </span>
                <div>
                  <h4 className="font-display text-sm font-semibold text-ink-950">{own(c, "name", language)}</h4>
                  <p className="text-xs text-muted-foreground">
                    {own(c, "place", language)} · {own(c, "theme", language)}
                  </p>
                  {c.flag ? (
                    <p className="mt-1 text-xs font-bold text-orange-900">
                      {t3(language, "Looks dull here: start with this one", "এই জায়গা মলিন দেখাচ্ছে: এটি দিয়ে শুরু করুন", "यह जगह मलिन दिख रही है: इसी से शुरू करें")}
                    </p>
                  ) : null}
                  {own(c, "balanced", language) ? (
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                      <b>{t3(language, "In balance", "ভারসাম্যে", "संतुलन में")}:</b> {own(c, "balanced", language)}
                    </p>
                  ) : null}
                  {own(c, "low", language) ? (
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-700">
                      <b>{t3(language, "When low", "কমে গেলে", "कम होने पर")}:</b> {own(c, "low", language)}
                    </p>
                  ) : null}
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                    <b>{t3(language, "Care", "যত্ন", "देखभाल")}:</b> {own(c, "care", language)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export type SelfAnswers = { answers: Record<string, string>; moles: string[] };

export function SelfQuestions({
  readingId,
  gender,
  language,
  value,
  onChange,
}: {
  readingId: string | null;
  gender: "male" | "female" | null;
  language: Lang;
  value: SelfAnswers;
  onChange: (v: SelfAnswers) => void;
}) {
  const [asked, setAsked] = React.useState(value);
  const catalogue = useQuery({
    queryKey: ["face-reading", "traits"],
    queryFn: () => faceReadingApi.traits(),
    staleTime: Infinity,
  });

  // The last answer wins, so a quick run of clicks makes one request.
  React.useEffect(() => {
    const id = setTimeout(() => setAsked(value), 450);
    return () => clearTimeout(id);
  }, [value]);

  const count = Object.keys(asked.answers).length + asked.moles.length;
  const [everAsked, setEverAsked] = React.useState(count > 0);
  if (count > 0 && !everAsked) setEverAsked(true);

  const reading = useQuery({
    queryKey: ["face-reading", "self", readingId, gender, asked],
    queryFn: () =>
      faceReadingApi.interpretTraits({ answers: asked.answers, body_moles: asked.moles, gender, reading_id: readingId }),
    // Clearing every answer must also clear what was saved for the PDF.
    enabled: count > 0 || everAsked,
    staleTime: 0,
    gcTime: 0,
    placeholderData: (prev) => prev,
    retry: 1,
  });

  const cat = catalogue.data;
  const results = count > 0 ? (reading.data ?? []) : [];
  const choose = (q: string, opt: string) => {
    const answers = { ...value.answers };
    if (answers[q] === opt) delete answers[q];
    else answers[q] = opt;
    onChange({ ...value, answers });
  };
  const toggleMole = (id: string) =>
    onChange({ ...value, moles: value.moles.includes(id) ? value.moles.filter((m) => m !== id) : [...value.moles, id] });

  return (
    <div className="space-y-4">
      <Title
        note={t3(
          language,
          "A front photo does not show hair, ears, teeth or moles on the body. Choose only what is true for you; it is free and goes into your PDF.",
          "সামনের ছবিতে চুল, কান, দাঁত বা শরীরের তিল দেখা যায় না। যেটুকু আপনার সঙ্গে মেলে শুধু তা-ই বাছুন; এটি বিনামূল্যে, আর আপনার PDF-এও থাকবে।",
          "सामने की फ़ोटो में बाल, कान, दाँत या शरीर के तिल नहीं दिखते। केवल वही चुनें जो आप पर सही हो; यह निःशुल्क है और आपकी PDF में भी आएगा।",
        )}
      >
        {t3(language, "What the photo can't see", "ছবি যা দেখতে পায় না", "जो फ़ोटो नहीं देख पाती")}
      </Title>

      {catalogue.isLoading ? <Loader2 className="mx-auto size-5 animate-spin text-brand-700" /> : null}
      {catalogue.isError ? (
        <Retry onClick={() => void catalogue.refetch()}>
          {t3(language, "Could not load the questions. Click to try again.", "প্রশ্নগুলো আনা যায়নি। আবার চেষ্টা করতে চাপুন।", "प्रश्न नहीं मिल सके। फिर प्रयास के लिए दबाएँ।")}
        </Retry>
      ) : null}

      {(cat?.groups ?? []).map((g) => {
        const questions = (cat?.questions ?? []).filter((q) => q.group === g.id);
        if (!questions.length) return null;
        return (
          <Group key={g.id} title={own(g, "name", language)} n={questions.filter((q) => value.answers[q.id]).length}>
            {questions.map((q) => (
              <div key={q.id} className="space-y-2">
                <p className="text-sm font-semibold text-ink-900">{own(q, "question", language)}</p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((o) => (
                    <Chip key={o.id} on={value.answers[q.id] === o.id} onClick={() => choose(q.id, o.id)}>
                      {own(o, "name", language)}
                    </Chip>
                  ))}
                </div>
              </div>
            ))}
          </Group>
        );
      })}
      {cat?.body_moles.length ? (
        <Group
          title={t3(language, "Moles on the ears, neck and body", "কান, ঘাড় ও শরীরের তিল", "कान, गर्दन और शरीर के तिल")}
          n={value.moles.length}
        >
          <div className="flex flex-wrap gap-2">
            {cat.body_moles.map((m) => (
              <Chip key={m.id} on={value.moles.includes(m.id)} onClick={() => toggleMole(m.id)}>
                {own(m, "name", language)}
              </Chip>
            ))}
          </div>
        </Group>
      ) : null}

      {reading.isError && count > 0 ? (
        <Retry onClick={() => void reading.refetch()}>
          {t3(language, "Could not read your answers. Click to try again.", "আপনার উত্তরের ফল আনা যায়নি। আবার চেষ্টা করতে চাপুন।", "आपके उत्तरों का फल नहीं मिल सका। फिर प्रयास के लिए दबाएँ।")}
        </Retry>
      ) : null}
      {results.length ? (
        <section className="space-y-3" aria-live="polite">
          <h4 className="font-display text-base font-bold text-ink-950">
            {t3(language, "Your answers say", "আপনার উত্তর যা বলে", "आपके उत्तर क्या कहते हैं")}
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {results.map((r) => (
              <article key={r.id} className="rounded-2xl border border-brand-300/60 bg-brand-50/60 p-4">
                {own(r, "question", language) ? <p className="text-xs text-muted-foreground">{own(r, "question", language)}</p> : null}
                <h5 className="font-display text-sm font-semibold text-ink-950">{own(r, "title", language)}</h5>
                <p className="mt-1 text-sm leading-relaxed text-ink-800">{own(r, "text", language)}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Group({ title, n, children }: { title: string; n: number; children: React.ReactNode }) {
  return (
    <details className={cn(CARD, "group")}>
      <summary className="flex cursor-pointer list-none items-center gap-2 font-display text-sm font-semibold text-ink-950 [&::-webkit-details-marker]:hidden">
        <span className="flex-1">{title}</span>
        {n > 0 ? <span className="rounded-full bg-brand-200 px-2 py-0.5 text-xs font-bold text-ink-950">{n}</span> : null}
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-4 space-y-5">{children}</div>
    </details>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-left text-xs font-medium text-ink-900 transition-colors",
        on ? "border-brand-500 bg-brand-100 font-bold" : "border-ink-900/15 bg-white hover:border-ink-900/40",
      )}
    >
      {on ? <Check className="size-3.5 shrink-0" /> : null}
      {children}
    </button>
  );
}

function Retry({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cn(CARD, "w-full cursor-pointer text-left text-sm text-red-700")}>
      {children}
    </button>
  );
}
