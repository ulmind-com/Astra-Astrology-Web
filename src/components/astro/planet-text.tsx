import { Fragment, type ReactNode } from "react";

import type { PlanetId } from "@/components/annual/planet-art";
import { cn } from "@/lib/utils";

/**
 * A planet's picture in front of its name, the way the App shows it.
 *
 * Keep the name rules in step with the backend's `planet_marks.py`, which does the same
 * for the PDFs.
 */
const NAMES: Record<PlanetId, readonly string[]> = {
  sun: ["sun", "surya", "সূর্য", "রবি", "सूर्य", "रवि"],
  moon: ["moon", "chandra", "চন্দ্র", "চাঁদ", "चन्द्र", "चंद्र", "चन्द्रमा", "चंद्रमा"],
  mars: ["mars", "mangal", "মঙ্গল", "मंगल"],
  mercury: ["mercury", "budh", "budha", "বুধ", "बुध"],
  jupiter: ["jupiter", "guru", "brihaspati", "বৃহস্পতি", "গুরু", "बृहस्पति", "गुरु"],
  venus: ["venus", "shukra", "শুক্র", "शुक्र"],
  saturn: ["saturn", "shani", "শনি", "शनि"],
  rahu: ["rahu", "রাহু", "राहु"],
  ketu: ["ketu", "কেতু", "केतु"],
};

const ID_BY_NAME = new Map<string, PlanetId>(
  (Object.keys(NAMES) as PlanetId[]).flatMap((id) => NAMES[id].map((name) => [name, id] as const)),
);

// A letter, digit or Indic vowel sign right after a name means it is another word (মঙ্গলবার, Sunday).
const WORD = "A-Za-z0-9_\\u0900-\\u0963\\u0966-\\u097f\\u0980-\\u09ff\\u200c\\u200d";
const NAME = `(?:${[...ID_BY_NAME.keys()].sort((a, b) => b.length - a.length).join("|")})(?![${WORD}])`;
const NOTE = "(?:\\s*(?:\\((?!\\s*\\d)[^()]{1,24}\\)|\\*|℞|®))?";
const SEP = "\\s*(?:,|/|\\||•|·|\\+|&|>|→|➔|->|↔|›|–|—|-|;|ও|এবং|और|व|एवं|and)\\s*";
const NAMES_IN_A_ROW = `^\\s*${NAME}${NOTE}(?:${SEP}${NAME}${NOTE})*`;
const LIST = new RegExp(`${NAMES_IN_A_ROW}\\s*[:।.]?\\s*$`, "i");
// Bracketed notes are matched first and left alone: in "Saturn (Shani)" the second name is the
// same planet and needs no second picture. (No lookbehind: Safari before 16.4 cannot load it.)
const EACH = new RegExp(`(\\([^()]*\\)|${NAME})`, "gi");
const LEAD = new RegExp(NAMES_IN_A_ROW, "i");
// "Sun sign", "Moon phase", "Sun line" and dates are not about the planet as a graha.
const OTHER_SENSE =
  /^\s*(?:[,\-–]\s*)?(?:[0-9০-৯०-९]|(?:signs?|rashi|phases?|lines?|signature|finger|mount|rise|set)\b|রাশি|রেখা|আঙুল|পর্বত|চিহ্ন|राशि|रेखा|उंगली|पर्वत|चिह्न|चिन्ह|ও নিরাপত্তা|ও কল্যাণ|হোক|কামনা|कामना)/i;
/** Longer than this after the name, it is a sentence and not a label. */
const LABEL_MAX = 70;

/** The small round picture alone, as tall as the text it stands in unless given a `size-*` class. */
export function PlanetMark({ planet, className }: { planet: PlanetId; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/planets/small/${planet}.webp`}
      alt=""
      width={128}
      height={128}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("inline-block size-[1.4em] shrink-0 align-[-0.32em]", className)}
    />
  );
}

function Named({ planet, name, stacked }: { planet: PlanetId; name: string; stacked?: boolean }) {
  return (
    <span className="whitespace-nowrap">
      <PlanetMark planet={planet} className={stacked ? "mx-auto mb-0.5 block size-[1.7em]" : "mr-[0.35em]"} />
      {name}
    </span>
  );
}

/**
 * Writes a planet label ("শনি", "Sun, Moon", "Venus Mahadasha") with each planet's picture
 * before its name. Any other text comes out exactly as it went in.
 * `stacked` puts the picture above the name, for boxes too narrow for both side by side.
 */
export function PlanetText({ children, stacked }: { children: ReactNode; stacked?: boolean }) {
  if (typeof children !== "string") return children;

  const names = LIST.test(children) ? children : (LEAD.exec(children)?.[0] ?? "");
  const rest = children.slice(names.length);
  if (!names || rest.length > LABEL_MAX || OTHER_SENSE.test(rest)) return children;

  return (
    <span>
      {names.split(EACH).map((part, i) => {
        const planet = i % 2 ? ID_BY_NAME.get(part.toLowerCase()) : undefined;
        return planet ? (
          <Named key={i} planet={planet} name={part} stacked={stacked} />
        ) : (
          <Fragment key={i}>{part}</Fragment>
        );
      })}
      {rest}
    </span>
  );
}
