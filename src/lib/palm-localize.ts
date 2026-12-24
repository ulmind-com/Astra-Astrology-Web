type Lang = "en" | "bn" | "hi";

function localizeNode(node: unknown, lang: Lang): unknown {
  if (Array.isArray(node)) {
    // Landmarks and line paths are long lists of numbers with nothing to translate.
    const first = node[0];
    if (typeof first === "number" || Array.isArray(first)) return node;
    return node.map((item) => localizeNode(item, lang));
  }
  if (!node || typeof node !== "object") return node;

  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(node)) out[key] = localizeNode(value, lang);

  const suffix = `_${lang}`;
  for (const [key, value] of Object.entries(node)) {
    if (!key.endsWith(suffix)) continue;
    const empty = !value || (Array.isArray(value) && value.length === 0);
    if (!empty) out[key.slice(0, -suffix.length)] = value;
  }
  const words = (out.translations as Partial<Record<Lang, object>> | undefined)?.[lang];
  return words ? { ...out, ...words } : out;
}

/**
 * A scan in the page language. The server sends every text `x` with `x_bn` and
 * `x_hi` beside it; this puts the right one in `x`, so the page just reads `x`.
 */
export function localizePalmScan<T extends object>(result: T, lang: Lang): T {
  return localizeNode(result, lang) as T;
}

/** Feet, inches, centimetres and millimetres in the reader's script. */
export function localizeUnits(text: string, lang: Lang): string {
  if (lang === "en") return text;
  const [foot, inch, cm, mm] =
    lang === "bn" ? ["ফুট", "ইঞ্চি", "সেমি", "মিমি"] : ["फुट", "इंच", "सेमी", "मिमी"];
  return text
    .replace(/(\d+)\s*ft\s*(\d+)\s*(?:"|in\b)/g, `$1 ${foot} $2 ${inch}`)
    .replace(/(\d)\s*cm\b/g, `$1 ${cm}`)
    .replace(/(\d)\s*mm\b/g, `$1 ${mm}`);
}
