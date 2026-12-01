export const PERSONAL_HAND_SCALE_KEY = "astra_personal_hand_scale_v1";

export interface PersonalHandScaleRecord {
  scaleFactor: number;
  rawCm: number;
  calibratedCm: number;
  updatedAt: number;
}

export function clampScaleFactor(factor: number): number {
  if (!Number.isFinite(factor)) return 1.0;
  return Math.max(0.82, Math.min(1.22, Math.round(factor * 1000) / 1000));
}

export function loadPersonalHandScale(): PersonalHandScaleRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PERSONAL_HAND_SCALE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersonalHandScaleRecord>;
    if (
      typeof parsed?.scaleFactor === "number" &&
      Number.isFinite(parsed.scaleFactor) &&
      parsed.scaleFactor >= 0.82 &&
      parsed.scaleFactor <= 1.22
    ) {
      return {
        scaleFactor: clampScaleFactor(parsed.scaleFactor),
        rawCm: typeof parsed.rawCm === "number" ? parsed.rawCm : 19.0,
        calibratedCm: typeof parsed.calibratedCm === "number" ? parsed.calibratedCm : 19.0,
        updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : Date.now(),
      };
    }
  } catch {
    // Ignore storage corruption
  }
  return null;
}

export function savePersonalHandScale(
  rawAiCm: number,
  expectedTrueCm: number,
): PersonalHandScaleRecord | null {
  if (!Number.isFinite(rawAiCm) || !Number.isFinite(expectedTrueCm) || rawAiCm <= 5) {
    return null;
  }
  const scaleFactor = clampScaleFactor(expectedTrueCm / rawAiCm);
  const record: PersonalHandScaleRecord = {
    scaleFactor,
    rawCm: Math.round(rawAiCm * 100) / 100,
    calibratedCm: Math.round(expectedTrueCm * 100) / 100,
    updatedAt: Date.now(),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PERSONAL_HAND_SCALE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage failures
    }
  }
  return record;
}

export function clearPersonalHandScale(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PERSONAL_HAND_SCALE_KEY);
  } catch {
    // Non-fatal
  }
}
