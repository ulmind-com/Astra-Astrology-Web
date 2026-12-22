export type PreviewUnlockTool = "kundli" | "kundli_matching" | "numerology" | "lal_kitab";

export interface PreviewUnlockDraft<T = unknown> {
  tool: PreviewUnlockTool;
  payload: T;
  action: "unlock" | "pdf";
  extra?: Record<string, unknown>;
  ts: number;
}

const KEY_PREFIX = "dl_preview_unlock_draft:";
const TTL_MS = 30 * 60 * 1000;

export function savePreviewDraft<T>(
  tool: PreviewUnlockTool,
  payload: T,
  action: "unlock" | "pdf" = "unlock",
  extra?: Record<string, unknown>,
): void {
  if (typeof window === "undefined") return;
  try {
    const entry: PreviewUnlockDraft<T> = {
      tool,
      payload,
      action,
      extra,
      ts: Date.now(),
    };
    window.sessionStorage.setItem(`${KEY_PREFIX}${tool}`, JSON.stringify(entry));
  } catch {
    // ignore storage quota errors
  }
}

export function peekPreviewDraft<T = unknown>(
  tool: PreviewUnlockTool,
): PreviewUnlockDraft<T> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(`${KEY_PREFIX}${tool}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PreviewUnlockDraft<T>;
    if (!parsed || typeof parsed.ts !== "number" || Date.now() - parsed.ts > TTL_MS) {
      window.sessionStorage.removeItem(`${KEY_PREFIX}${tool}`);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function consumePreviewDraft<T = unknown>(
  tool: PreviewUnlockTool,
): PreviewUnlockDraft<T> | null {
  const draft = peekPreviewDraft<T>(tool);
  if (draft && typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(`${KEY_PREFIX}${tool}`);
    } catch {
      // ignore
    }
  }
  return draft;
}
