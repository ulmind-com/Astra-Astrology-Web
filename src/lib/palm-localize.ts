import type { PalmReadingSection } from "@/types";

type Lang = "en" | "bn" | "hi";

/** Findings in the page language; the server sends all three with every scan. */
export function localizePalmSections<T extends { sections: PalmReadingSection[] }>(
  result: T | null,
  lang: Lang,
): T | null {
  if (!result || lang === "en") return result;
  return {
    ...result,
    sections: (result.sections ?? []).map((section) => ({
      ...section,
      ...(section.translations?.[lang] ?? {}),
    })),
  };
}
