"use client";

import * as React from "react";
import { Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui";
import { NameCorrectionResult } from "@/components/numerology/name-correction-result";
import { numerologyApi } from "@/lib/api";
import type {
  NameCorrectionMode,
  NameCorrectionResponse,
  NameNumberCheck,
} from "@/types/numerology";
import type { AstrologyLanguage } from "@/types";
import { NAME_CORRECTION_I18N } from "@/lib/numerology-translations";

interface NameCorrectionProps {
  initialName?: string;
  mulank?: number;
  bhagyank?: number;
  birthDate?: string;
  callingNamesCount?: number;
  language?: AstrologyLanguage;
}

const MODES: NameCorrectionMode[] = ["full_auto", "first_name", "surname", "initial_preserve"];
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** Shown until the first check tells which numbers suit this person. */
const COMMON_TARGETS = [10, 14, 15, 19, 23, 24, 27, 32, 33, 36, 37, 41, 42, 46, 50, 51, 55, 60];
const FIELD =
  "w-full h-10 px-3 rounded-xl border border-border/80 bg-surface-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30";

/** Asks for the name and the rules to follow, then shows the full name audit. */
export function NameCorrectionSection({
  initialName = "",
  mulank = 1,
  bhagyank = 1,
  birthDate = "",
  callingNamesCount = 1,
  language = "bn",
}: NameCorrectionProps) {
  const t = NAME_CORRECTION_I18N[language] || NAME_CORRECTION_I18N.en;
  const id = React.useId();
  const [name, setName] = React.useState(initialName);
  const [dob, setDob] = React.useState(birthDate);
  const [currentMulank, setCurrentMulank] = React.useState(mulank);
  const [currentBhagyank, setCurrentBhagyank] = React.useState(bhagyank);
  const [calling, setCalling] = React.useState(callingNamesCount);
  const [mode, setMode] = React.useState<NameCorrectionMode>("full_auto");
  const [target, setTarget] = React.useState<number | undefined>(undefined);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<NameCorrectionResponse | null>(null);
  const [guide, setGuide] = React.useState<NameNumberCheck[]>([]);
  const lastRequest = React.useRef(0);

  // Which numbers suit the person depends on the birth numbers, so an old guide must not stay.
  const changeBirth = (apply: () => void) => {
    apply();
    setGuide([]);
    setTarget(undefined);
  };

  /** Asks the server; a slower, older answer never replaces a newer one. */
  const check = React.useCallback(async () => {
    const request = ++lastRequest.current;
    try {
      const res = await numerologyApi.correctName({
        name: name.trim(),
        mulank: currentMulank,
        bhagyank: currentBhagyank,
        birth_date: dob || undefined,
        calling_names_count: calling,
        correction_mode: mode,
        target_compound: target,
        language,
      });
      if (request !== lastRequest.current || !res) return;
      setResult(res);
      setGuide(res.number_guide ?? []);
    } catch (err: unknown) {
      if (request === lastRequest.current) {
        toast.error(err instanceof Error && err.message ? err.message : t.failed);
      }
    } finally {
      if (request === lastRequest.current) setLoading(false);
    }
  }, [name, dob, currentMulank, currentBhagyank, calling, mode, target, language, t]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/\p{L}/u.test(name)) {
      toast.error(t.emptyNameError);
      return;
    }
    setLoading(true);
    void check();
  };

  // Show an open result again in the new language.
  const shownLanguage = React.useRef(language);
  React.useEffect(() => {
    if (shownLanguage.current === language) return;
    shownLanguage.current = language;
    if (!result || !/\p{L}/u.test(name)) return;
    const timer = setTimeout(() => void check(), 0);
    return () => clearTimeout(timer);
  }, [language, result, name, check]);

  const digitSelect = (label: string, value: number, onChange: (n: number) => void, key: string) => (
    <div className="space-y-1.5">
      <label htmlFor={`${id}-${key}`} className="text-xs font-semibold text-foreground">
        {label}
      </label>
      <select
        id={`${id}-${key}`}
        value={value}
        onChange={(e) => changeBirth(() => onChange(Number(e.target.value)))}
        className={FIELD}
      >
        {DIGITS.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-6 shadow-xs space-y-4">
        <div className="border-b border-border/70 pb-4">
          <h3 className="text-base sm:text-lg font-display font-bold text-foreground flex items-center gap-2">
            <Wand2 className="size-5 text-brand-600" />
            {t.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">{t.subtitle}</p>
        </div>

        <form
          onSubmit={submit}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="sm:col-span-2 space-y-1.5">
            <label htmlFor={`${id}-name`} className="text-xs font-semibold text-foreground">
              {t.nameLabel}
            </label>
            <input
              id={`${id}-name`}
              type="text"
              value={name}
              maxLength={100}
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              className={FIELD}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${id}-dob`} className="text-xs font-semibold text-foreground">
              {t.birthLabel}
            </label>
            <input
              id={`${id}-dob`}
              type="date"
              value={dob}
              min="1900-01-01"
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => changeBirth(() => setDob(e.target.value))}
              className={FIELD}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${id}-calling`} className="text-xs font-semibold text-foreground">
              {t.callingLabel}
            </label>
            <select
              id={`${id}-calling`}
              value={calling}
              onChange={(e) => setCalling(Number(e.target.value))}
              className={FIELD}
            >
              {[...new Set([1, 2, 3, 4, 5, 6, calling])].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          {!dob && (
            <>
              {digitSelect(t.mulank, currentMulank, setCurrentMulank, "mulank")}
              {digitSelect(t.bhagyank, currentBhagyank, setCurrentBhagyank, "bhagyank")}
              <p className="sm:col-span-2 self-end pb-2 text-xs text-muted-foreground">
                {t.birthHint}
              </p>
            </>
          )}
          <div className="space-y-1.5">
            <label htmlFor={`${id}-mode`} className="text-xs font-semibold text-foreground">
              {t.modeLabel}
            </label>
            <select
              id={`${id}-mode`}
              value={mode}
              onChange={(e) => setMode(e.target.value as NameCorrectionMode)}
              className={FIELD}
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {t.modes[m]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${id}-target`} className="text-xs font-semibold text-foreground">
              {t.targetLabel}
            </label>
            <select
              id={`${id}-target`}
              value={target ?? ""}
              onChange={(e) => setTarget(e.target.value ? Number(e.target.value) : undefined)}
              className={FIELD}
            >
              <option value="">{t.autoBest}</option>
              {guide.length > 0
                ? guide.map((g) => (
                    <option key={g.compound} value={g.compound} disabled={g.status === "blocked"}>
                      {g.compound} · {g.status_label}
                    </option>
                  ))
                : COMMON_TARGETS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
            </select>
          </div>
          <div className="sm:col-span-2 flex items-end">
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-xl font-bold text-sm"
            >
              <Sparkles className="size-4 mr-1.5" />
              {loading ? t.harmonizing : t.harmonizeBtn}
            </Button>
          </div>
        </form>
      </div>

      {result && <NameCorrectionResult result={result} t={t} />}
    </div>
  );
}
