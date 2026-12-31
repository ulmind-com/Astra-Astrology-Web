"use client";

import * as React from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Copy,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import type { NAME_CORRECTION_I18N } from "@/lib/numerology-translations";
import { cn } from "@/lib/utils";
import { PlanetText } from "@/components/astro/planet-text";
import type {
  LetterSoundProfile,
  NameAudit,
  NameCorrectionResponse,
  NameCorrectionSuggestion,
  NameLetterTile,
  NameMissingNumber,
  NameNumberCheck,
  NameNumberStatus,
  NamePartCheck,
  NameSutraItem,
} from "@/types/numerology";

type Texts = (typeof NAME_CORRECTION_I18N)["en"];

const GOOD = "border-emerald-500/30 bg-emerald-500/10 text-emerald-800";
const MID = "border-amber-500/40 bg-amber-500/10 text-amber-900";
const BAD = "border-rose-500/30 bg-rose-500/10 text-rose-800";
const STATUS_TONE: Record<NameNumberStatus, string> = {
  best: GOOD,
  safe: GOOD,
  caution: MID,
  blocked: BAD,
};
const PART_TONE = { good: GOOD, mid: "border-border bg-surface-muted/40 text-foreground", bad: BAD };
const VERDICT_TONE = { keep: GOOD, improve: MID, change: BAD };

function Card({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs space-y-4">
      <h4 className="text-sm font-bold text-foreground">{title}</h4>
      {children}
    </section>
  );
}

function Pill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold", tone)}>
      {children}
    </span>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

/** Each letter with its value, grouped by word, and the sum the reader can check. */
function LetterTiles({ letters, t }: { letters: NameLetterTile[]; t: Texts }) {
  const words = React.useMemo(() => {
    const out: NameLetterTile[][] = [];
    for (const tile of letters) (out[tile.word] ??= []).push(tile);
    return out.filter(Boolean);
  }, [letters]);
  const sums = words.map((w) => w.reduce((n, x) => n + x.value, 0));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {words.map((word, wi) => (
          <div key={wi} className="flex flex-wrap gap-1.5">
            {word.map((x, i) => (
              <div
                key={i}
                className="min-w-14 rounded-lg border border-border/80 bg-surface-muted/40 px-1.5 py-1 text-center"
              >
                <div className="text-sm font-bold text-foreground">
                  {x.letter} <span className="text-brand-600">{x.value}</span>
                </div>
                <div className="text-2xs leading-tight text-muted-foreground"><PlanetText>{x.planet}</PlanetText></div>
                <div className="text-2xs leading-tight text-muted-foreground">{x.element}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {t.total}: {sums.length > 1 ? `${sums.join(" + ")} = ` : ""}
        <strong className="text-foreground">{sums.reduce((a, b) => a + b, 0)}</strong>
      </p>
    </div>
  );
}

function Parts({ parts, t }: { parts: NamePartCheck[]; t: Texts }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {parts.map((p, i) => (
        <div key={i} className="rounded-xl border border-border/80 p-3 text-xs space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-muted-foreground">{p.role}</div>
              <div className="text-sm font-bold text-foreground">{p.text}</div>
            </div>
            <Pill tone={PART_TONE[p.tone]}>
              {p.compound} / {p.root}
            </Pill>
          </div>
          <div className="text-muted-foreground"><PlanetText>{p.planet}</PlanetText></div>
          <div className="text-muted-foreground">
            {t.withMulank}: <span className="text-foreground">{p.relation_mulank}</span>
          </div>
          <div className="text-muted-foreground">
            {t.withBhagyank}: <span className="text-foreground">{p.relation_bhagyank}</span>
          </div>
          {p.notes.length > 0 && <List items={p.notes} />}
        </div>
      ))}
    </div>
  );
}

function AuditCard({ audit, t }: { audit: NameAudit; t: Texts }) {
  return (
    <>
      <Card title={t.currentName}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-bold text-foreground break-words">
              {audit.spelling}
            </div>
            <div className="mt-2">
              <Pill tone={VERDICT_TONE[audit.verdict_key]}>{audit.verdict}</Pill>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted-foreground">{t.nameNumber}</div>
            <div className="text-2xl font-bold text-brand-600">{audit.compound}</div>
            <div className="text-xs text-muted-foreground">
              {t.root} {audit.root} · <PlanetText>{audit.planet}</PlanetText>
            </div>
          </div>
        </div>
        <List items={audit.reasons} />
        <div className="rounded-xl bg-surface-muted/40 p-3 text-xs leading-relaxed">
          <strong>{audit.compound_title}:</strong> {audit.compound_meaning}
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            [t.withMulank, audit.relation_mulank],
            [t.withBhagyank, audit.relation_bhagyank],
            [t.soundScore, `${audit.sound_score} / 100`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-border/80 p-3">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 text-sm font-bold text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="space-y-2">
          <h5 className="text-xs font-bold text-foreground">{t.letterTitle}</h5>
          <LetterTiles letters={audit.letters} t={t} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h5 className="text-xs font-bold text-foreground">{t.badSounds}</h5>
            {audit.bad_sounds.length === 0 ? (
              <p className={cn("flex items-center gap-2 rounded-xl border p-3 text-xs", GOOD)}>
                <CheckCircle2 className="size-4 shrink-0" />
                {t.noBadSounds}
              </p>
            ) : (
              audit.bad_sounds.map((x) => (
                <div key={x.cluster} className={cn("rounded-xl border p-3 text-xs space-y-1", BAD)}>
                  <div className="flex items-center gap-1.5 font-bold">
                    <ShieldAlert className="size-4 shrink-0" />
                    {x.cluster} · {x.category}
                  </div>
                  <p>{x.meaning}</p>
                  <p>
                    <strong>{t.remedy}:</strong> {x.remedy}
                  </p>
                </div>
              ))
            )}
          </div>
          {audit.good_sounds.length > 0 && (
            <div className="space-y-2">
              <h5 className="text-xs font-bold text-foreground">{t.goodSounds}</h5>
              {audit.good_sounds.map((x) => (
                <div key={x.cluster} className={cn("rounded-xl border p-3 text-xs space-y-1", GOOD)}>
                  <div className="font-bold">
                    {x.cluster} · {x.category}
                  </div>
                  <p>{x.meaning}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        {audit.notes.map((n) => (
          <p key={n} className="text-xs text-muted-foreground">
            {n}
          </p>
        ))}
      </Card>
      <Card title={t.partsTitle}>
        <Parts parts={audit.parts} t={t} />
      </Card>
    </>
  );
}

function Missing({ items, t }: { items: NameMissingNumber[]; t: Texts }) {
  return (
    <Card title={t.missingTitle}>
      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">{t.noMissing}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((m) => (
            <div key={m.digit} className="rounded-xl border border-border/80 p-3 text-xs space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-foreground">
                  {m.digit} · <PlanetText>{m.planet}</PlanetText>
                </span>
                <Pill tone={m.supplied ? GOOD : MID}>
                  {m.supplied ? t.supplied : t.stillMissing}
                  {m.supplied_by.length > 0 && ` (${m.supplied_by.join(", ")})`}
                </Pill>
              </div>
              <p className="leading-relaxed">{m.effect}</p>
              <p className="text-muted-foreground">
                {t.carriedBy}: {m.letters.length ? m.letters.join(", ") : t.onlyNine}
              </p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function SuggestionCard({
  s,
  before,
  t,
}: {
  s: NameCorrectionSuggestion;
  before?: number;
  t: Texts;
}) {
  const check = s.number_check;
  const weak = (s.parts ?? []).filter((p) => p.weakens).map((p) => p.text);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(s.suggested_spelling);
      toast.success(t.copiedToast(s.suggested_spelling));
    } catch {
      toast.error(t.copyFailed);
    }
  };
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-surface p-5 shadow-xs text-xs leading-relaxed">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          {s.is_current && <div className="font-semibold text-emerald-700">{t.keepCard}</div>}
          <div className="text-lg sm:text-xl font-bold text-foreground break-words">
            {s.suggested_spelling}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {check ? (
              <Pill tone={STATUS_TONE[check.status]}>{check.status_label}</Pill>
            ) : (
              <Pill tone={GOOD}>{s.compound_quality}</Pill>
            )}
            {!s.is_current && s.pronunciation_label && (
              <Pill tone={PART_TONE.mid}>{s.pronunciation_label}</Pill>
            )}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-2xl font-bold text-brand-600">{s.new_compound}</div>
          <div className="text-muted-foreground">
            {t.root} {s.new_single_digit}
          </div>
        </div>
      </div>

      {s.changes && s.changes.length > 0 && (
        <p>
          <strong>{t.changesLabel}:</strong>{" "}
          {s.changes
            .map((c) => `${c.sign === "+" ? "+" : "−"}${c.letter} (${c.value}, ${c.planet}, ${c.element})`)
            .join("; ")}
        </p>
      )}
      <p>
        <strong>{t.whyLabel}:</strong> {check ? check.reasons.join(" ") : s.why_auspicious}
      </p>
      <p>
        <strong>
          {t.meaningLabel}: {s.compound_title}
        </strong>{" "}
        {s.compound_meaning}
      </p>
      <p>
        {s.sound_harmony}
        {before !== undefined && s.sound_score !== undefined && !s.is_current && (
          <>
            {" "}
            <strong>
              {t.soundScore}: {before} → {s.sound_score}
            </strong>
          </>
        )}
      </p>
      {s.fills_missing && s.fills_missing.length > 0 && (
        <p>
          <strong>{t.fillsMissing}:</strong> {s.fills_missing.join(", ")}
        </p>
      )}
      {weak.length > 0 && (
        <p className="text-amber-900">
          <strong>{t.weakens}:</strong> {weak.join(", ")}
        </p>
      )}
      {(s.warnings ?? []).map((w) => (
        <p key={w} className="flex items-start gap-1.5 text-amber-900">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
          {w}
        </p>
      ))}

      {s.letters && s.letters.length > 0 && (
        <details className="group rounded-xl border border-border/80 p-3">
          <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-foreground">
            {t.detailsBtn}
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-3 space-y-4">
            <LetterTiles letters={s.letters} t={t} />
            <Parts parts={s.parts ?? []} t={t} />
          </div>
        </details>
      )}
      <button
        type="button"
        onClick={copy}
        className="mt-auto inline-flex h-9 items-center gap-1.5 self-start rounded-lg border border-border/80 px-3 font-semibold text-foreground hover:bg-surface-muted/60"
      >
        <Copy className="size-3.5" />
        {t.copyBtn}
      </button>
    </article>
  );
}

function NumberGuide({ guide, t }: { guide: NameNumberCheck[]; t: Texts }) {
  const [open, setOpen] = React.useState<number | null>(null);
  const groups = (["best", "safe", "caution", "blocked"] as const)
    .map((status) => ({ status, items: guide.filter((g) => g.status === status) }))
    .filter((g) => g.items.length > 0);
  const picked = guide.find((g) => g.compound === open);
  return (
    <Card title={t.guideTitle}>
      <p className="text-xs text-muted-foreground">{t.guideHint}</p>
      {groups.map(({ status, items }) => (
        <div key={status} className="space-y-2">
          <div className="text-xs font-semibold text-foreground">{items[0].status_label}</div>
          <div className="flex flex-wrap gap-2">
            {items.map((g) => (
              <button
                key={g.compound}
                type="button"
                aria-pressed={open === g.compound}
                onClick={() => setOpen(open === g.compound ? null : g.compound)}
                className={cn(
                  "h-9 min-w-11 rounded-lg border px-2 text-sm font-bold",
                  STATUS_TONE[status],
                  open === g.compound && "ring-2 ring-brand-500",
                )}
              >
                {g.compound}
              </button>
            ))}
          </div>
          {picked?.status === status && (
            <div className="rounded-xl bg-surface-muted/40 p-3 text-xs space-y-1.5" role="status">
              <strong>
                {picked.compound} · {picked.title}
              </strong>
              <List items={picked.reasons} />
            </div>
          )}
        </div>
      ))}
    </Card>
  );
}

function Sutras({ items, t }: { items: NameSutraItem[]; t: Texts }) {
  const ordered = [...items].sort((a, b) => Number(b.about_spelling) - Number(a.about_spelling));
  return (
    <Card title={t.sutrasTitle}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {ordered.map((s) => (
          <div
            key={s.id}
            className={cn("rounded-xl border p-3 text-xs leading-relaxed space-y-1.5", s.tone === "good" ? GOOD : MID)}
          >
            <div className="text-sm font-bold">{s.title}</div>
            <p>{s.text}</p>
            {s.guidance && (
              <p>
                <strong>{t.remedy}:</strong> {s.guidance}
              </p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

function FirstLetter({ profile, t }: { profile: LetterSoundProfile; t: Texts }) {
  const l = t.firstLetter;
  const rows = [
    [l.nature, profile.personality_vibration],
    [l.habits, profile.behavioral_quirks],
    [l.bedroom, profile.vastu_bedroom_rule],
    [l.posture, profile.seating_posture_rule],
    [l.health, profile.health_tendency],
    [l.family, profile.progeny_family_rule],
    [l.direction, profile.direction_affinity],
    [l.warning, profile.correction_warning],
  ].filter(([, v]) => v);
  return (
    <Card title={t.firstLetterTitle(profile.letter)}>
      <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
        {rows.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-border/80 p-3">
            <dt className="font-bold text-foreground">{k}</dt>
            <dd className="mt-1">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function NameCorrectionResult({ result, t }: { result: NameCorrectionResponse; t: Texts }) {
  const { audit } = result;
  const steps = result.activation_steps ?? [];
  return (
    <div className="space-y-6">
      {result.notice && (
        <p className={cn("rounded-xl border p-3 text-xs", MID)}>{result.notice}</p>
      )}
      {audit ? (
        <AuditCard audit={audit} t={t} />
      ) : (
        <Card title={t.currentName}>
          <div className="text-xl font-bold text-foreground">{result.original_name}</div>
          <p className="text-xs">
            {t.nameNumber}: <strong>{result.original_compound}</strong> · {result.original_quality}
          </p>
          <p className="text-xs">
            {result.negative_syllables.length
              ? `${t.badSounds}: ${result.negative_syllables.join(", ")}`
              : t.noBadSounds}
          </p>
        </Card>
      )}

      {result.birth_date && <Missing items={result.missing_numbers ?? []} t={t} />}

      <section className="space-y-3">
        <h4 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
          <Sparkles className="size-4 text-brand-600" />
          {t.suggestionsTitle}
        </h4>
        {result.target_notice && (
          <p className={cn("rounded-xl border p-3 text-xs leading-relaxed", MID)}>
            {result.target_notice}
          </p>
        )}
        {result.suggestions.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {result.suggestions.map((s) => (
              <SuggestionCard
                key={s.suggested_spelling}
                s={s}
                before={audit?.sound_score}
                t={t}
              />
            ))}
          </div>
        ) : (
          !result.target_notice && (
            <p className="rounded-2xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
              {t.noSuggestions}
            </p>
          )
        )}
      </section>

      {result.number_guide && result.number_guide.length > 0 && (
        <NumberGuide guide={result.number_guide} t={t} />
      )}
      {result.sutras && result.sutras.length > 0 && <Sutras items={result.sutras} t={t} />}
      {result.first_letter && <FirstLetter profile={result.first_letter} t={t} />}

      <section className={cn("rounded-2xl border p-5 text-xs leading-relaxed space-y-3", MID)}>
        <h4 className="flex items-center gap-2 text-sm font-bold">
          <BookOpen className="size-4" />
          {t.stepsTitle}
        </h4>
        {steps.length > 0 ? (
          <ol className="list-decimal space-y-1.5 pl-4">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        ) : (
          <p>{result.general_guidance}</p>
        )}
      </section>
      <p className="text-xs text-muted-foreground">{t.disclaimer}</p>
    </div>
  );
}
