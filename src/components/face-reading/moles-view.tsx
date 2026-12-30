"use client";

/**
 * Moles (til) — the user confirms what the detector found before anything is
 * read.
 *
 * Why a confirmation step: a camera cannot tell a mole from a freckle, a
 * shadow or a bindi with certainty, and a reading built on a mark the person
 * does not have is the first thing anyone notices. So the photo is shown with
 * numbered markers:
 *
 *   - "likely" moles start selected; tapping a marker removes it;
 *   - "possible" spots start unselected and are asked about;
 *   - a probable bindi/tilak, and marks with dermatology warning signs, are
 *     never read;
 *   - "Add a mole" lets the user tap anywhere on the face (ears included);
 *   - "Flip" undoes a mirrored selfie, which would otherwise swap right and
 *     left and with it every reading that depends on the side.
 *
 * Readings come from the server's mole table (`/face-reading/moles/interpret`)
 * for whatever is selected, so they always match the gender and orientation
 * shown here.
 */

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AlertTriangle, FlipHorizontal2, Info, Plus, ScanSearch, X } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { own } from "@/components/face-reading/face-course";
import { faceReadingApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { DetectedMole, FaceScanResponse, MoleAnchor, MoleColour, MoleReading } from "@/types";

type Lang = "en" | "bn" | "hi";
type Gender = "male" | "female";

interface Item {
  key: string;
  zone_id: string;
  chart_point?: string;
  x_norm: number;
  y_norm: number;
  colour: MoleColour | null;
  twin: boolean;
  medical_flag: boolean;
  cosmetic_suspect: boolean;
  detection: "likely" | "possible" | "added";
  diameter_mm?: number;
}

const T = {
  title: { en: "Moles (Til)", bn: "তিল বিচার", hi: "तिल विचार" },
  intro: {
    en: "Check the marks we found on your photo. Tap a number to remove it, or add any mole we missed. Only the moles you keep are read.",
    bn: "আপনার ছবিতে পাওয়া দাগগুলো দেখে নিন। কোনো নম্বরে চাপ দিলে সেটি বাদ যাবে, আর বাদ পড়া তিল যোগ করতে পারেন। শুধু যেগুলো রাখবেন সেগুলোরই বিচার হবে।",
    hi: "आपकी फ़ोटो में मिले निशान देखें। किसी नंबर पर टैप करें तो वह हट जाएगा, और छूटा हुआ तिल जोड़ सकते हैं। केवल रखे गए तिलों का विचार होगा।",
  },
  add: { en: "Add a mole", bn: "তিল যোগ করুন", hi: "तिल जोड़ें" },
  adding: { en: "Tap the mole on your face", bn: "মুখের তিলের উপর চাপ দিন", hi: "चेहरे पर तिल वाली जगह टैप करें" },
  done: { en: "Done", bn: "হয়েছে", hi: "हो गया" },
  flip: { en: "Flip photo", bn: "ছবি উল্টান", hi: "फ़ोटो पलटें" },
  flipped: { en: "Photo flipped", bn: "ছবি উল্টানো হয়েছে", hi: "फ़ोटो पलटी गई" },
  mirrorAsk: {
    en: "Is this a front-camera selfie? Many phones save selfies mirrored, which swaps your right and left. If your parting or a mole looks on the wrong side, flip the photo.",
    bn: "এটি কি সামনের ক্যামেরার সেলফি? অনেক ফোন সেলফি আয়নার মতো উল্টে সেভ করে, তাতে ডান-বাম বদলে যায়। সিঁথি বা তিল ভুল দিকে দেখালে ছবি উল্টে দিন।",
    hi: "क्या यह सामने के कैमरे की सेल्फ़ी है? कई फ़ोन सेल्फ़ी को उल्टा सेव करते हैं, जिससे दायाँ-बायाँ बदल जाता है। माँग या तिल गलत तरफ़ दिखे तो फ़ोटो पलटें।",
  },
  readingFor: { en: "Reading for", bn: "বিচার", hi: "विचार" },
  male: { en: "Man", bn: "পুরুষ", hi: "पुरुष" },
  female: { en: "Woman", bn: "নারী", hi: "स्त्री" },
  genderAssumed: {
    en: "Choose who this reading is for: men and women read the right and left side differently.",
    bn: "কার জন্য বিচার তা বেছে নিন: পুরুষ ও নারীর ক্ষেত্রে ডান-বাম দিকের ফল আলাদা।",
    hi: "चुनें कि विचार किसके लिए है: पुरुष और स्त्री के लिए दाएँ-बाएँ का फल अलग होता है।",
  },
  isMole: { en: "Is this a mole?", bn: "এটি কি তিল?", hi: "क्या यह तिल है?" },
  yes: { en: "Yes, read it", bn: "হ্যাঁ, বিচার করুন", hi: "हाँ, विचार करें" },
  remove: { en: "Not a mole", bn: "তিল নয়", hi: "तिल नहीं" },
  restore: { en: "It is a mole", bn: "এটি তিল", hi: "यह तिल है" },
  bindi: { en: "Bindi or tilak?", bn: "টিপ বা তিলক?", hi: "बिंदी या तिलक?" },
  medical: { en: "See a dermatologist", bn: "চর্মরোগ বিশেষজ্ঞ দেখান", hi: "त्वचा विशेषज्ञ को दिखाएँ" },
  none: {
    en: "No mole found. If you have one, add it with the button above.",
    bn: "কোনো তিল পাওয়া যায়নি। থাকলে উপরের বোতাম দিয়ে যোগ করুন।",
    hi: "कोई तिल नहीं मिला। हो तो ऊपर के बटन से जोड़ें।",
  },
  lowRes: {
    en: "Your face is too small in this photo to find moles automatically. Tap “Add a mole” to mark yours, or scan again closer to the camera.",
    bn: "এই ছবিতে মুখ খুব ছোট, তাই স্বয়ংক্রিয়ভাবে তিল খোঁজা যায়নি। “তিল যোগ করুন” চেপে নিজে চিহ্নিত করুন, বা ক্যামেরার কাছে এসে আবার স্ক্যান করুন।",
    hi: "इस फ़ोटो में चेहरा बहुत छोटा है, इसलिए तिल अपने-आप नहीं मिले। “तिल जोड़ें” से खुद चिह्नित करें या कैमरे के पास आकर फिर स्कैन करें।",
  },
  noPhoto: {
    en: "The photo is not available any more, so moles can't be marked here. Scan again to check your moles.",
    bn: "ছবিটি আর নেই, তাই এখানে তিল চিহ্নিত করা যাবে না। তিল দেখতে আবার স্ক্যান করুন।",
    hi: "फ़ोटो अब उपलब्ध नहीं है, इसलिए यहाँ तिल चिह्नित नहीं हो सकते। तिल देखने के लिए फिर स्कैन करें।",
  },
  tapFace: { en: "Tap on the face", bn: "মুখের উপর চাপ দিন", hi: "चेहरे पर टैप करें" },
  sideRule: {
    en: "Traditional rule: moles on the right side favour men, on the left side women. Sides are your own right and left.",
    bn: "প্রচলিত নিয়ম: পুরুষের ডান দিকের ও নারীর বাম দিকের তিল শুভ। দিক মানে আপনার নিজের ডান-বাম।",
    hi: "पारंपरिक नियम: पुरुषों के दाईं ओर और स्त्रियों के बाईं ओर का तिल शुभ। दिशा यानी आपका अपना दायाँ-बायाँ।",
  },
  source: {
    en: "Meanings from DivinLink's mole table, under review by our astrologer.",
    bn: "অর্থ ডিভিনলিংকের তিল-সারণি থেকে; আমাদের জ্যোতিষী এটি পর্যালোচনা করছেন।",
    hi: "अर्थ डिविनलिंक की तिल-सारणी से; हमारे ज्योतिषी इसकी समीक्षा कर रहे हैं।",
  },
  sizeMm: { en: "mm", bn: "মিমি", hi: "मिमी" },
  colour: {
    black: { en: "dark", bn: "গাঢ়", hi: "गहरा" },
    brown: { en: "brown", bn: "বাদামি", hi: "भूरा" },
    red: { en: "reddish", bn: "লালচে", hi: "लाल" },
  },
  added: { en: "added by you", bn: "আপনি যোগ করেছেন", hi: "आपने जोड़ा" },
} as const;

const NO_MOLES: MoleReading[] = [];

const tr = (s: { en: string; bn: string; hi: string }, lang: Lang) => s[lang] ?? s.en;

function fromDetected(m: DetectedMole, i: number): Item {
  return {
    key: `d${i}`,
    zone_id: m.zone_id,
    chart_point: m.chart_point ?? undefined,
    x_norm: m.x_norm,
    y_norm: m.y_norm,
    colour: m.colour ?? null,
    twin: Boolean(m.twin),
    medical_flag: Boolean(m.medical_flag),
    cosmetic_suspect: Boolean(m.cosmetic_suspect),
    detection: m.detection ?? "likely",
    diameter_mm: m.diameter_mm,
  };
}

export function MolesView({
  scanResult,
  language,
  photoUrl,
  photoSource,
  mirrored,
  onMirror,
  onReadings,
}: {
  scanResult: FaceScanResponse | null;
  language: Lang;
  photoUrl: string | null;
  photoSource: "camera" | "upload" | null;
  mirrored: boolean;
  onMirror: () => void;
  /** The moles the person kept, as read. */
  onReadings?: (readings: MoleReading[]) => void;
}) {
  const detected = React.useMemo(() => scanResult?.detected_moles ?? [], [scanResult]);
  const anchors: MoleAnchor[] = React.useMemo(() => scanResult?.mole_anchors ?? [], [scanResult]);
  const meta = scanResult?.mole_detection ?? {};

  const [items, setItems] = React.useState<Item[]>(() => detected.map(fromDetected));
  const [kept, setKept] = React.useState<Set<string>>(
    () => new Set(detected.map((m, i) => (m.preselected ? `d${i}` : "")).filter(Boolean)),
  );
  const [gender, setGender] = React.useState<Gender>(meta.gender_used === "female" ? "female" : "male");
  const [adding, setAdding] = React.useState(false);
  const [natural, setNatural] = React.useState<{ w: number; h: number } | null>(null);
  const addCount = React.useRef(0);
  const imgRef = React.useRef<HTMLImageElement>(null);

  // A cached photo can finish loading before React attaches onLoad, which
  // would leave its size unknown and tap-to-add dead; read it either way.
  const readSize = React.useCallback(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setNatural({ w: img.naturalWidth, h: img.naturalHeight });
    }
  }, []);
  React.useEffect(() => {
    const id = requestAnimationFrame(readSize);
    return () => cancelAnimationFrame(id);
  }, [photoUrl, readSize]);

  const keptItems = items.filter((it) => kept.has(it.key));
  const payload = keptItems.map((it) => ({
    zone_id: it.zone_id,
    chart_point: it.chart_point,
    colour: it.colour,
    twin: it.twin,
    medical_flag: it.medical_flag,
  }));

  const { data: readings, isFetching, isPlaceholderData } = useQuery({
    queryKey: ["face-reading", "moles", gender, mirrored, payload],
    queryFn: () => faceReadingApi.interpretMoles({ moles: payload, gender, mirrored }),
    enabled: payload.length > 0,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  });

  // Nothing kept is an answer too: the PDF then lists no mole.
  const settled = payload.length === 0 ? NO_MOLES : readings?.length === payload.length && !isPlaceholderData ? readings : null;
  React.useEffect(() => {
    if (settled) onReadings?.(settled);
  }, [settled, onReadings]);

  const readingFor = (key: string): MoleReading | undefined => {
    const idx = keptItems.findIndex((it) => it.key === key);
    return idx >= 0 && readings && readings.length === keptItems.length ? readings[idx] : undefined;
  };

  const toggle = (key: string) =>
    setKept((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // Tap-to-add: nearest mole location to the tap, in image pixels.
  const onPhotoClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!adding || !natural || anchors.length === 0) return;
    const box = e.currentTarget.getBoundingClientRect();
    let fx = (e.clientX - box.left) / box.width;
    const fy = (e.clientY - box.top) / box.height;
    if (mirrored) fx = 1 - fx; // the photo is shown flipped; anchors are in its own frame
    let best: MoleAnchor | null = null;
    let bestD = Infinity;
    for (const a of anchors) {
      const d = Math.hypot((a.x_norm - fx) * natural.w, (a.y_norm - fy) * natural.h);
      if (d < bestD) {
        bestD = d;
        best = a;
      }
    }
    // Further than ~a fifth of the face from any location: not on the face.
    const faceSpan = Math.max(...anchors.map((a) => a.x_norm)) - Math.min(...anchors.map((a) => a.x_norm));
    if (!best || bestD > faceSpan * natural.w * 0.22) {
      toast.error(tr(T.tapFace, language));
      return;
    }
    addCount.current += 1;
    const key = `u${addCount.current}`;
    setItems((prev) => [
      ...prev,
      {
        key,
        zone_id: best!.zone_id,
        x_norm: fx,
        y_norm: fy,
        colour: null,
        twin: false,
        medical_flag: false,
        cosmetic_suspect: false,
        detection: "added",
      },
    ]);
    setKept((prev) => new Set(prev).add(key));
  };

  const removeAdded = (key: string) => {
    setItems((prev) => prev.filter((it) => it.key !== key));
    setKept((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  };

  const number = (key: string) => items.findIndex((it) => it.key === key) + 1;
  const keptReadable = keptItems.filter((it) => !it.medical_flag && !it.cosmetic_suspect);
  const notRead = items.filter((it) => it.medical_flag || it.cosmetic_suspect);
  const offered = items.filter((it) => !kept.has(it.key) && !it.medical_flag && !it.cosmetic_suspect);

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl text-ink-950">{tr(T.title, language)}</h3>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-ink-700">{tr(T.intro, language)}</p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-[#f5ece8] p-1" role="radiogroup" aria-label={tr(T.readingFor, language)}>
            <span className="px-2 text-[11px] font-semibold text-ink-700">{tr(T.readingFor, language)}</span>
            {(["male", "female"] as const).map((g) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={gender === g}
                onClick={() => setGender(g)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  gender === g ? "bg-white text-ink-950 shadow-sm" : "text-ink-700 hover:text-ink-950",
                )}
              >
                {tr(g === "male" ? T.male : T.female, language)}
              </button>
            ))}
          </div>
        </div>

        {meta.gender_assumed && (
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
            <Info className="mt-0.5 size-4 shrink-0" />
            {tr(T.genderAssumed, language)}
          </p>
        )}

        {photoSource === "upload" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-900/10 bg-white px-3 py-2.5">
            <p className="flex max-w-xl items-start gap-2 text-xs text-ink-800">
              <FlipHorizontal2 className="mt-0.5 size-4 shrink-0 text-amber-700" />
              {tr(T.mirrorAsk, language)}
            </p>
            <button
              type="button"
              onClick={onMirror}
              aria-pressed={mirrored}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                mirrored ? "bg-ink-950 text-white" : "border border-ink-950 text-ink-950 hover:bg-ink-950 hover:text-white",
              )}
            >
              <FlipHorizontal2 className="size-3.5" />
              {tr(mirrored ? T.flipped : T.flip, language)}
            </button>
          </div>
        )}

        {photoUrl ? (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAdding((a) => !a)}
                  aria-pressed={adding}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    adding ? "bg-[#f39419] text-white" : "border border-ink-950 text-ink-950 hover:bg-ink-950 hover:text-white",
                  )}
                >
                  {adding ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
                  {tr(adding ? T.done : T.add, language)}
                </button>
                {photoSource === "camera" && (
                  <button
                    type="button"
                    onClick={onMirror}
                    aria-pressed={mirrored}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-ink-700 hover:bg-[#f5ece8]"
                  >
                    <FlipHorizontal2 className="size-3.5" />
                    {tr(mirrored ? T.flipped : T.flip, language)}
                  </button>
                )}
                {adding && <span className="text-xs font-medium text-amber-800">{tr(T.adding, language)}</span>}
              </div>

              <div
                className={cn(
                  "relative overflow-hidden rounded-xl bg-ink-950/5 select-none",
                  adding && "cursor-crosshair ring-2 ring-[#f39419]",
                  mirrored && "-scale-x-100",
                )}
                onClick={onPhotoClick}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL of the user's own photo */}
                <img
                  ref={imgRef}
                  src={photoUrl}
                  alt=""
                  className="block h-auto w-full"
                  onLoad={readSize}
                  draggable={false}
                />
                {items.map((it) => {
                  const on = kept.has(it.key);
                  const odd = it.medical_flag || it.cosmetic_suspect;
                  return (
                    <button
                      key={it.key}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!adding) toggle(it.key);
                      }}
                      aria-pressed={on}
                      aria-label={`${number(it.key)}`}
                      className={cn(
                        "absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[11px] font-bold transition-transform hover:scale-110",
                        on && !odd && "bg-[#f39419] text-white shadow-[0_0_0_3px_rgba(255,255,255,0.9)]",
                        !on && !odd && "border-2 border-dashed border-white bg-ink-950/40 text-white",
                        odd && "border-2 border-white bg-sky-600 text-white",
                      )}
                      style={{ left: `${it.x_norm * 100}%`, top: `${it.y_norm * 100}%` }}
                    >
                      <span className={cn(mirrored && "-scale-x-100")}>{number(it.key)}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">{tr(T.sideRule, language)}</p>
            </div>

            <div className="space-y-3">
              {meta.status === "low_resolution" && (
                <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-900">{tr(T.lowRes, language)}</p>
              )}

              {keptReadable.length === 0 && meta.status !== "low_resolution" && (
                <p className="rounded-xl bg-white px-4 py-5 text-center text-xs text-muted-foreground">{tr(T.none, language)}</p>
              )}

              {keptReadable.map((it) => {
                const r = readingFor(it.key);
                return (
                  <article key={it.key} className="rounded-xl border border-ink-900/10 bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#f39419] text-[11px] font-bold text-white">
                          {number(it.key)}
                        </span>
                        <span className="text-sm font-semibold text-ink-950">
                          {r ? (language === "bn" ? r.name_bn : language === "hi" ? r.name_hi : r.name_en) : "…"}
                        </span>
                      </div>
                      {r && (
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                            r.polarity === "favourable" && "bg-emerald-50 text-emerald-800",
                            r.polarity === "mixed" && "bg-amber-50 text-amber-800",
                            r.polarity === "neutral" && "bg-[#f5ece8] text-ink-800",
                          )}
                        >
                          {tr(r.polarity_label, language)}
                        </span>
                      )}
                    </div>
                    <p className={cn("mt-2 text-[13px] leading-relaxed text-ink-800", isFetching && "opacity-60")}>
                      {r ? (language === "bn" ? r.interpretation_bn : language === "hi" ? r.interpretation_hi : r.interpretation_en) : "…"}
                    </p>
                    {r && own(r, "chart", language) ? (
                      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-800">{own(r, "chart", language)}</p>
                    ) : null}
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      {it.colour && <span>{tr(T.colour[it.colour], language)}</span>}
                      {it.diameter_mm ? <span>~{it.diameter_mm} {tr(T.sizeMm, language)}</span> : null}
                      {it.detection === "added" && <span>{tr(T.added, language)}</span>}
                      <button
                        type="button"
                        onClick={() => (it.detection === "added" ? removeAdded(it.key) : toggle(it.key))}
                        className="ml-auto font-semibold text-ink-800 underline-offset-2 hover:underline"
                      >
                        {tr(T.remove, language)}
                      </button>
                    </div>
                  </article>
                );
              })}

              {offered.map((it) => (
                <div key={it.key} className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-ink-900/20 bg-white/70 px-4 py-3">
                  <span className="flex items-center gap-2.5 text-xs text-ink-800">
                    <span className="flex size-6 items-center justify-center rounded-full bg-ink-950/50 text-[11px] font-bold text-white">
                      {number(it.key)}
                    </span>
                    {tr(it.detection === "possible" ? T.isMole : T.restore, language)}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggle(it.key)}
                    className="rounded-full border border-ink-950 px-3 py-1 text-[11px] font-semibold text-ink-950 transition-colors hover:bg-ink-950 hover:text-white"
                  >
                    {tr(it.detection === "possible" ? T.yes : T.restore, language)}
                  </button>
                </div>
              ))}

              {notRead.map((it) => (
                <div key={it.key} className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
                    {number(it.key)}
                  </span>
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-1.5 font-semibold">
                      {it.medical_flag ? <AlertTriangle className="size-3.5" /> : <ScanSearch className="size-3.5" />}
                      {tr(it.medical_flag ? T.medical : T.bindi, language)}
                    </p>
                    <p className="leading-relaxed">
                      {(() => {
                        const m = detected.find((d, i) => `d${i}` === it.key);
                        if (!m) return null;
                        return language === "bn" ? m.interpretation_bn : language === "hi" ? m.interpretation_hi : m.interpretation_en;
                      })()}
                    </p>
                    {it.cosmetic_suspect && (
                      <button
                        type="button"
                        onClick={() => {
                          setItems((prev) => prev.map((x) => (x.key === it.key ? { ...x, cosmetic_suspect: false } : x)));
                          setKept((prev) => new Set(prev).add(it.key));
                        }}
                        className="rounded-full border border-sky-700 px-3 py-1 font-semibold text-sky-900 hover:bg-sky-700 hover:text-white"
                      >
                        {tr(T.restore, language)}
                      </button>
                    )}
                  </div>
                </div>
              ))}

              <p className="text-[11px] text-muted-foreground">{tr(T.source, language)}</p>
            </div>
          </div>
        ) : (
          <p className="rounded-xl bg-white px-4 py-5 text-center text-xs text-muted-foreground">{tr(T.noPhoto, language)}</p>
        )}
      </div>
    </div>
  );
}
