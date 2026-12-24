"use client";

import * as React from "react";
import { AlertTriangle, CalendarClock, Check, Eye, EyeOff, Minus, Plane, Sun } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PalmForeignTravel } from "@/types";

type Lang = "en" | "bn" | "hi";

const COPY = {
  en: {
    title: "Foreign Travel, Visa & Global Settlement",
    index: "Travel sign index",
    signs: "Palm signs checked",
    found: "Found",
    absent: "Not present",
    not_visible: "Not visible in photo",
    seen: (a: number, b: number) => `${a} of ${b} areas of the palm were clear enough to read`,
    lines: "Travel lines and likely age",
    purposes: "Likely purpose",
    chart: "What the birth chart says",
    rising: "Rising sign",
    moon: "Moon sign",
    chartIndex: "Chart index",
    windows: "Supportive periods",
    transit: "Saturn and Jupiter also support",
    cautions: "Take care",
    remedies: "Remedy and next step",
    eye: "Check these on your own hand",
    eyeNote: "A phone photo cannot settle these fine signs, so they are not part of the index.",
    more: "See full details",
    none: "This scan has no travel reading. Please scan your palm again.",
  },
  bn: {
    title: "বিদেশ যাত্রা, ভিসা ও প্রবাস যোগ",
    index: "ভ্রমণ চিহ্ন সূচক",
    signs: "হাতে যেসব চিহ্ন দেখা হয়েছে",
    found: "পাওয়া গেছে",
    absent: "নেই",
    not_visible: "ছবিতে দেখা যায়নি",
    seen: (a: number, b: number) =>
      `তালুর ${b.toLocaleString("bn")}টি অংশের মধ্যে ${a.toLocaleString("bn")}টি পড়ার মতো স্পষ্ট ছিল`,
    lines: "ভ্রমণ রেখা ও সম্ভাব্য বয়স",
    purposes: "সম্ভাব্য উদ্দেশ্য",
    chart: "জন্মকুণ্ডলী কী বলে",
    rising: "লগ্ন",
    moon: "চন্দ্র রাশি",
    chartIndex: "কুণ্ডলী সূচক",
    windows: "সহায়ক সময়",
    transit: "শনি ও বৃহস্পতির গোচরও সহায়ক",
    cautions: "সতর্কতা",
    remedies: "প্রতিকার ও পরের পদক্ষেপ",
    eye: "নিজের হাতে মিলিয়ে দেখুন",
    eyeNote: "ফোনের ছবিতে এই সূক্ষ্ম চিহ্ন নিশ্চিত করা যায় না, তাই সূচকে ধরা হয়নি।",
    more: "বিস্তারিত দেখুন",
    none: "এই স্ক্যানে বিদেশ যাত্রার ফল নেই। হাতটি আবার স্ক্যান করুন।",
  },
  hi: {
    title: "विदेश यात्रा, वीज़ा और प्रवास योग",
    index: "यात्रा चिह्न सूचकांक",
    signs: "हाथ में जाँचे गए चिह्न",
    found: "मिला",
    absent: "नहीं है",
    not_visible: "फ़ोटो में नहीं दिखा",
    seen: (a: number, b: number) => `हथेली के ${b} में से ${a} भाग पढ़ने लायक़ स्पष्ट थे`,
    lines: "यात्रा रेखाएँ और संभावित आयु",
    purposes: "संभावित उद्देश्य",
    chart: "जन्म कुंडली क्या कहती है",
    rising: "लग्न",
    moon: "चंद्र राशि",
    chartIndex: "कुंडली सूचकांक",
    windows: "सहायक समय",
    transit: "शनि और गुरु का गोचर भी सहायक",
    cautions: "सावधानी",
    remedies: "उपाय और अगला क़दम",
    eye: "अपने हाथ में स्वयं देखें",
    eyeNote: "फ़ोन की फ़ोटो से ये सूक्ष्म चिह्न पक्के नहीं होते, इसलिए सूचकांक में नहीं जोड़े गए।",
    more: "पूरा विवरण देखें",
    none: "इस स्कैन में विदेश यात्रा का फल नहीं है। हथेली फिर से स्कैन करें।",
  },
} as const;

/** The server sends every text as `key`, `key_bn` and `key_hi`. */
function tr(item: object | null | undefined, key: string, lang: Lang): string {
  const row = (item ?? {}) as Record<string, unknown>;
  return String((lang === "en" ? row[key] : row[`${key}_${lang}`]) || row[key] || "");
}

const digits = (n: number, lang: Lang) => (lang === "bn" ? n.toLocaleString("bn") : String(n));

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-white p-5 shadow-xs">
      <h4 className="mb-3 text-sm font-bold text-foreground">{title}</h4>
      {children}
    </section>
  );
}

function Summary({ data, lang }: { data: PalmForeignTravel; lang: Lang }) {
  const t = COPY[lang];
  return (
    <>
      <p className="flex items-center gap-2 text-xs font-bold text-brand-800">
        <Plane className="size-4 shrink-0" aria-hidden />
        {t.title}
      </p>
      <h3 className="mt-2 text-lg font-bold text-foreground">{tr(data, "verdict_title", lang)}</h3>
      {data.index !== null && (
        <div className="mt-3">
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="text-muted-foreground">{t.index}</span>
            <span className="font-bold tabular-nums text-foreground">
              {digits(data.index, lang)}/{digits(100, lang)} · {tr(data, "level_label", lang)}
            </span>
          </div>
          <div
            role="meter"
            aria-label={t.index}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={data.index}
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-muted"
          >
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${data.index}%` }} />
          </div>
        </div>
      )}
      <p className="mt-3 text-sm leading-relaxed text-foreground">{tr(data, "verdict_text", lang)}</p>
    </>
  );
}

/** Short card for the overview tab. */
export function ForeignTravelCard({
  data,
  language,
  onOpen,
}: {
  data?: PalmForeignTravel | null;
  language: Lang;
  onOpen: () => void;
}) {
  if (!data?.verdict) return null;
  return (
    <div className="rounded-3xl border border-brand-200 bg-white p-5 shadow-xs">
      <Summary data={data} lang={language} />
      <button
        type="button"
        onClick={onOpen}
        className="mt-4 cursor-pointer rounded-xl border border-border px-4 py-2 text-xs font-bold text-foreground hover:bg-surface"
      >
        {COPY[language].more}
      </button>
    </div>
  );
}

const STATE_STYLE = {
  found: { icon: Check, className: "bg-emerald-50 text-emerald-800" },
  absent: { icon: Minus, className: "bg-surface-muted text-muted-foreground" },
  not_visible: { icon: EyeOff, className: "bg-amber-50 text-amber-900" },
} as const;

export function ForeignTravelView({
  data,
  language: lang,
}: {
  data?: PalmForeignTravel | null;
  language: Lang;
}) {
  const t = COPY[lang];
  if (!data?.verdict) {
    return (
      <p className="rounded-3xl border border-border bg-white p-6 text-center text-sm text-muted-foreground">
        {t.none}
      </p>
    );
  }
  const kundli = data.kundli;
  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-brand-200 bg-white p-5 shadow-xs">
        <Summary data={data} lang={lang} />
        {tr(data, "agreement_text", lang) && (
          <p className="mt-3 rounded-2xl bg-brand-50 p-3 text-xs leading-relaxed text-brand-950">
            {tr(data, "agreement_text", lang)}
          </p>
        )}
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          {t.seen(data.areas_seen, data.areas_total) + (lang === "en" ? "." : "।")}{" "}
          {tr(data, "disclaimer", lang)}
        </p>
      </section>

      <Panel title={t.signs}>
        <ul className="divide-y divide-border">
          {data.signs.map((sign) => {
            const { icon: Icon, className } = STATE_STYLE[sign.state] ?? STATE_STYLE.not_visible;
            return (
              <li key={sign.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">{tr(sign, "title", lang)}</span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold",
                      className,
                    )}
                  >
                    <Icon className="size-3" aria-hidden />
                    {t[sign.state] ?? t.not_visible}
                    {sign.points > 0 && <span className="tabular-nums">+{digits(sign.points, lang)}</span>}
                  </span>
                </div>
                {sign.state === "found" && (
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {tr(sign, "meaning", lang)}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>

      {data.travel_lines.length > 0 && (
        <Panel title={t.lines}>
          <ul className="space-y-2 text-xs leading-relaxed text-foreground">
            {data.travel_lines.map((line, i) => (
              <li key={i}>
                <b>{tr(line, "period_label", lang)}</b>: {tr(line, "direction_label", lang)}
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {data.purposes.length > 0 && (
        <Panel title={t.purposes}>
          <div className="flex flex-wrap gap-2">
            {data.purposes.map((p) => (
              <span key={p.id} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-900">
                {tr(p, "label", lang)}
              </span>
            ))}
          </div>
        </Panel>
      )}

      <Panel title={t.chart}>
        {kundli.status === "ok" && (
          <>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>
                <Sun className="mr-1 inline size-3.5" aria-hidden />
                {t.rising}: <b className="text-foreground">{tr(kundli, "lagna", lang)}</b>
              </span>
              <span>
                {t.moon}: <b className="text-foreground">{tr(kundli, "moon_sign", lang)}</b>
              </span>
              <span>
                {t.chartIndex}:{" "}
                <b className="tabular-nums text-foreground">
                  {digits(kundli.index ?? 0, lang)}/{digits(100, lang)} · {tr(kundli, "level_label", lang)}
                </b>
              </span>
            </p>
            {(kundli.yogas ?? []).length > 0 && (
              <ul className="mt-3 space-y-3">
                {(kundli.yogas ?? []).map((yoga) => (
                  <li key={yoga.id} className="text-xs leading-relaxed">
                    <b className="text-foreground">{tr(yoga, "title", lang)}</b>
                    <span className="mt-0.5 block text-muted-foreground">{tr(yoga, "meaning", lang)}</span>
                  </li>
                ))}
              </ul>
            )}
            {(kundli.windows ?? []).length > 0 && (
              <div className="mt-4">
                <h5 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <CalendarClock className="size-3.5" aria-hidden />
                  {t.windows}
                </h5>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {(kundli.windows ?? []).map((w) => (
                    <li key={w.start} className="rounded-2xl border border-border p-3 text-xs">
                      <b className="text-foreground">{tr(w, "label", lang)}</b>
                      <span className="block text-muted-foreground">{tr(w, "dasha", lang)}</span>
                      {w.transit_support && (
                        <span className="mt-1 block font-bold text-emerald-800">{t.transit}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
        {tr(kundli, "message", lang) && (
          <p className="text-xs leading-relaxed text-foreground">{tr(kundli, "message", lang)}</p>
        )}
      </Panel>

      {data.cautions.length > 0 && (
        <section className="rounded-3xl border border-amber-300 bg-amber-50/50 p-5">
          <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-950">
            <AlertTriangle className="size-4" aria-hidden />
            {t.cautions}
          </h4>
          <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-amber-950">
            {data.cautions.map((c, i) => (
              <li key={i}>{tr(c, "text", lang)}</li>
            ))}
          </ul>
        </section>
      )}

      {data.remedies.length > 0 && (
        <Panel title={t.remedies}>
          <ul className="list-disc space-y-2 pl-4 text-xs leading-relaxed text-foreground">
            {data.remedies.map((r, i) => (
              <li key={i}>{tr(r, "text", lang)}</li>
            ))}
          </ul>
        </Panel>
      )}

      {data.check_by_eye.length > 0 && (
        <details className="rounded-3xl border border-border bg-white p-5 shadow-xs">
          <summary className="cursor-pointer text-sm font-bold text-foreground">
            <Eye className="mr-2 inline size-4" aria-hidden />
            {t.eye}
          </summary>
          <p className="mt-2 text-xs text-muted-foreground">{t.eyeNote}</p>
          <ul className="mt-3 space-y-3">
            {data.check_by_eye.map((item, i) => (
              <li key={i} className="text-xs leading-relaxed">
                <b className="text-foreground">{tr(item, "title", lang)}</b>
                <span className="mt-0.5 block text-muted-foreground">{tr(item, "meaning", lang)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
