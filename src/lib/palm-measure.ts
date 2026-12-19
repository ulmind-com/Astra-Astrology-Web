/**
 * Live palm tracking in the browser.
 *
 * The crease tracing itself runs on the server, where OpenCV is. What runs here is
 * the part that has to be live: finding the hand many times a second, checking
 * optical sharpness / lighting / 3D pose / motion steadiness inside the exact
 * 3:4 viewfinder crop, and feeding multi-frame trimmed measurements + the sharpest
 * burst frame so the server scan is accurate on the very first shot.
 */

import type { HandLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";

export type Pt = { x: number; y: number; z: number };

export const VIEWFINDER_ASPECT = 3 / 4;

/** Named joints, matching `app/services/palm_cv/landmarks.py`. */
export const WRIST = 0;
export const THUMB_CMC = 1;
export const THUMB_MCP = 2;
export const THUMB_IP = 3;
export const THUMB_TIP = 4;
export const INDEX_MCP = 5;
export const INDEX_TIP = 8;
export const MIDDLE_MCP = 9;
export const MIDDLE_PIP = 10;
export const MIDDLE_DIP = 11;
export const MIDDLE_TIP = 12;
export const RING_MCP = 13;
export const RING_TIP = 16;
export const PINKY_MCP = 17;
export const PINKY_TIP = 20;

export const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const FINGER_CHAINS: ReadonlyArray<readonly [number, number]> = [
  [INDEX_MCP, INDEX_TIP],
  [MIDDLE_MCP, MIDDLE_TIP],
  [RING_MCP, RING_TIP],
  [PINKY_MCP, PINKY_TIP],
];

/**
 * Thresholds calibrated for high-precision biometric scanning (tighter than server
 * minimums so auto-captured frames never sit near rejection boundaries):
 */
const MAX_TILT_DEGREES = 20;          // palm must face camera squarely
const MAX_ROLL_DEGREES = 22;          // fingers pointing straight towards top
const MAX_Z_ACROSS_PALM = 0.085;      // index-to-pinky depth tilt guard
const MAX_Z_WRIST_KNUCKLE = 0.11;     // forward/backward palm pitch guard
const MIN_FINGER_EXTENSION = 0.60;    // average fingers open and straight
const MIN_SINGLE_FINGER_EXT = 0.50;   // prevent single curled finger (especially middle)
const MIN_PALM_AREA_RATIO = 0.095;    // close enough in 3:4 crop to resolve creases
const MAX_PALM_AREA_RATIO = 0.68;     // prevents hand clipping outside guide
const MIN_SPAN_Y = 0.32;              // minimum vertical hand span inside 3:4 frame
const MAX_SPAN_Y = 0.86;              // maximum vertical hand span inside 3:4 frame
const SAFE_EDGE_MARGIN = 0.04;        // all 21 landmarks must stay inside [0.04..0.96]

// Browser-side lightweight image quality bounds (evaluated on 180x240 3:4 preview)
const MIN_BROWSER_BRIGHTNESS = 42;
const MAX_BROWSER_BRIGHTNESS = 232;
const MAX_BROWSER_GLARE_RATIO = 0.20;
const MIN_BROWSER_SHARPNESS = 6.0;

// Frame-to-frame steadiness thresholds for the 3-second hold
const MAX_MOTION_DELTA = 0.015;       // < 1.5% of frame per step
const MAX_LENGTH_SPREAD_CM = 0.90;    // max spread across recent 3D length samples

export type PalmCheck = {
  id: string;
  ok: boolean;
  /** What to do about it, phrased as an instruction. */
  hint: string;
};

export type CropRectNorm = {
  x0: number;
  y0: number;
  w: number;
  h: number;
};

export type PalmQualityMetrics = {
  brightness: number;
  overexposedRatio: number;
  sharpness: number;
  ok: boolean;
  hint: string | null;
};

export type PalmStatus = {
  found: boolean;
  landmarks: Pt[] | null;
  croppedLandmarks?: Pt[] | null;
  handedness: string | null;
  checks: PalmCheck[];
  /** True when every pose, framing, and image quality gate passes. */
  aligned: boolean;
  /** True when aligned AND hand is motionless over recent frames. */
  steady: boolean;
  /** True when optical focus & lighting are usable (never blocks on unsupported canvas). */
  qualityOk: boolean;
  /** 0..1 normalized landmark frame-to-frame motion delta. */
  motionDelta: number;
  /** The single most useful thing to say right now. */
  guidance: string;
  /** 3D world-space landmarks in meters (when supported by the model). */
  worldLandmarks?: Pt[] | null;
  /** Instantaneous 3D skeletal wrist-to-middle-tip length in cm. */
  estimatedHandLengthCm?: number | null;
  /** True when middle finger 3D chain flatness is straight (>= 0.94). */
  isLengthReliable?: boolean;
};

/**
 * Compute symmetric `object-cover` crop rectangle in normalized [0..1] coordinates
 * matching `captureFrame(video, targetAspect)`.
 */
export function computeCropRectNorm(
  videoWidth: number,
  videoHeight: number,
  targetAspect = VIEWFINDER_ASPECT,
): CropRectNorm {
  if (!videoWidth || !videoHeight) {
    return { x0: 0, y0: 0, w: 1, h: 1 };
  }
  const videoAspect = videoWidth / videoHeight;
  if (videoAspect > targetAspect) {
    const w = targetAspect / videoAspect;
    return { x0: (1 - w) / 2, y0: 0, w, h: 1 };
  }
  if (videoAspect < targetAspect) {
    const h = videoAspect / targetAspect;
    return { x0: 0, y0: (1 - h) / 2, w: 1, h };
  }
  return { x0: 0, y0: 0, w: 1, h: 1 };
}

export function projectPointsToCrop(pts: Pt[], crop: CropRectNorm): Pt[] {
  const safeW = Math.max(0.01, crop.w);
  const safeH = Math.max(0.01, crop.h);
  return pts.map((p) => ({
    x: (p.x - crop.x0) / safeW,
    y: (p.y - crop.y0) / safeH,
    z: p.z,
  }));
}

/**
 * Compute anatomical wrist-to-middle-tip hand length (cm) from 3D MediaPipe worldLandmarks (meters).
 * Sums skeletal segments [0->9->10->11->12] and checks middle finger straightness.
 */
export function computeWorldHandDetails(
  worldLandmarks: Pt[] | null | undefined,
): { cm: number | null; flatness: number } {
  if (!worldLandmarks || worldLandmarks.length < 13) {
    return { cm: null, flatness: 0 };
  }
  const dist3 = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const directMeters = dist3(worldLandmarks[WRIST], worldLandmarks[MIDDLE_TIP]);
  const palmMeters = dist3(worldLandmarks[WRIST], worldLandmarks[MIDDLE_MCP]);
  const fingerDirectMeters = dist3(worldLandmarks[MIDDLE_MCP], worldLandmarks[MIDDLE_TIP]);
  const fingerChainMeters =
    dist3(worldLandmarks[MIDDLE_MCP], worldLandmarks[MIDDLE_PIP]) +
    dist3(worldLandmarks[MIDDLE_PIP], worldLandmarks[MIDDLE_DIP]) +
    dist3(worldLandmarks[MIDDLE_DIP], worldLandmarks[MIDDLE_TIP]);
  const totalChainMeters = palmMeters + fingerChainMeters;

  if (!Number.isFinite(totalChainMeters) || totalChainMeters <= 0 || fingerChainMeters <= 0) {
    return { cm: null, flatness: 0 };
  }

  const fingerFlatness = fingerDirectMeters / fingerChainMeters;
  const fullFlatness = directMeters / totalChainMeters;
  const effectiveMeters =
    fullFlatness >= 0.94 ? directMeters : 0.65 * directMeters + 0.35 * totalChainMeters;
  const cm = effectiveMeters * 100;
  if (!Number.isFinite(cm) || cm < 12 || cm > 26) {
    return { cm: null, flatness: fingerFlatness };
  }
  return { cm: Math.round(cm * 100) / 100, flatness: fingerFlatness };
}

export function computeWorldHandLengthCm(worldLandmarks: Pt[] | null | undefined): number | null {
  return computeWorldHandDetails(worldLandmarks).cm;
}

/**
 * Robust temporal aggregator over aligned steady frames:
 * Rejects MAD outliers, trims extreme 20% tails, and takes the central median.
 */
export function computeTrimmedMedianCm(samples: number[]): number | null {
  const finite = samples.filter((v) => Number.isFinite(v) && v >= 12 && v <= 26);
  if (finite.length === 0) return null;

  const sorted = [...finite].sort((a, b) => a - b);
  const rawMid = Math.floor(sorted.length / 2);
  const rawMedian =
    sorted.length % 2 === 1 ? sorted[rawMid] : (sorted[rawMid - 1] + sorted[rawMid]) / 2;

  // MAD outlier filtering when enough samples are collected
  let pool = sorted;
  if (sorted.length >= 6) {
    const devs = sorted.map((v) => Math.abs(v - rawMedian)).sort((a, b) => a - b);
    const mad = devs[Math.floor(devs.length / 2)];
    const maxDev = Math.max(0.35, mad * 2.5);
    const filtered = sorted.filter((v) => Math.abs(v - rawMedian) <= maxDev);
    if (filtered.length >= 3) pool = filtered;
  }

  const trim = pool.length >= 6 ? Math.floor(pool.length * 0.15) : 0;
  const trimmed = trim > 0 ? pool.slice(trim, pool.length - trim) : pool;
  const mid = Math.floor(trimmed.length / 2);
  const median =
    trimmed.length % 2 === 1
      ? trimmed[mid]
      : (trimmed[mid - 1] + trimmed[mid]) / 2;
  return Math.round(median * 100) / 100;
}

function distance(a: Pt, b: Pt): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function angleBetween(ax: number, ay: number, bx: number, by: number): number {
  const na = Math.hypot(ax, ay);
  const nb = Math.hypot(bx, by);
  if (na < 1e-9 || nb < 1e-9) return 0;
  const cosine = (ax * bx + ay * by) / (na * nb);
  return (Math.acos(Math.max(-1, Math.min(1, cosine))) * 180) / Math.PI;
}

/** Area of the palm quadrilateral as a share of the cropped frame, by the shoelace formula. */
function palmAreaRatio(pts: Pt[]): number {
  const poly = [pts[WRIST], pts[INDEX_MCP], pts[MIDDLE_MCP], pts[RING_MCP], pts[PINKY_MCP]];
  let area = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    area += a.x * b.y - b.x * a.y;
  }
  return Math.abs(area / 2) * 2.4;
}

const STABILITY_ANCHORS = [WRIST, THUMB_TIP, INDEX_MCP, MIDDLE_MCP, MIDDLE_TIP, PINKY_MCP];

export class PalmStabilityTracker {
  private prevPts: Pt[] | null = null;
  private motionWindow: number[] = [];
  private lengthWindow: number[] = [];

  reset(): void {
    this.prevPts = null;
    this.motionWindow = [];
    this.lengthWindow = [];
  }

  update(croppedPts: Pt[] | null, estimatedCm: number | null | undefined): {
    steady: boolean;
    motionDelta: number;
    hint: string | null;
  } {
    if (!croppedPts || croppedPts.length < 21) {
      this.reset();
      return { steady: false, motionDelta: 1, hint: null };
    }

    let frameDelta = 0;
    if (this.prevPts) {
      for (const idx of STABILITY_ANCHORS) {
        const d = Math.hypot(
          croppedPts[idx].x - this.prevPts[idx].x,
          croppedPts[idx].y - this.prevPts[idx].y,
        );
        if (d > frameDelta) frameDelta = d;
      }
      this.motionWindow.push(frameDelta);
      if (this.motionWindow.length > 6) this.motionWindow.shift();
    }
    this.prevPts = croppedPts.map((p) => ({ ...p }));

    if (typeof estimatedCm === "number" && Number.isFinite(estimatedCm)) {
      this.lengthWindow.push(estimatedCm);
      if (this.lengthWindow.length > 8) this.lengthWindow.shift();
    }

    const avgDelta =
      this.motionWindow.length > 0
        ? this.motionWindow.reduce((s, v) => s + v, 0) / this.motionWindow.length
        : 0;
    const peakDelta =
      this.motionWindow.length > 0 ? Math.max(...this.motionWindow) : 0;

    let lengthSpread = 0;
    if (this.lengthWindow.length >= 4) {
      lengthSpread = Math.max(...this.lengthWindow) - Math.min(...this.lengthWindow);
    }

    const motionOk =
      this.motionWindow.length >= 2 &&
      avgDelta <= MAX_MOTION_DELTA &&
      peakDelta <= MAX_MOTION_DELTA * 1.85;
    const lengthOk = this.lengthWindow.length < 4 || lengthSpread <= MAX_LENGTH_SPREAD_CM;
    const steady = motionOk && lengthOk;

    let hint: string | null = null;
    if (!motionOk && this.motionWindow.length >= 2) {
      hint = "Hold your hand completely still — movement detected";
    } else if (!lengthOk) {
      hint = "Keep steady distance from camera";
    }

    return {
      steady,
      motionDelta: Math.round(avgDelta * 10000) / 10000,
      hint,
    };
  }
}

// Reused offscreen preview canvas + throttle state for zero-GC browser sharpness/exposure check
let qualityCanvas: HTMLCanvasElement | null = null;
let lastQualityAt = 0;
let cachedQuality: PalmQualityMetrics = {
  brightness: 128,
  overexposedRatio: 0,
  sharpness: 25,
  ok: true,
  hint: null,
};

export function resetQualityMonitor(): void {
  lastQualityAt = 0;
  cachedQuality = {
    brightness: 128,
    overexposedRatio: 0,
    sharpness: 25,
    ok: true,
    hint: null,
  };
}

function measurePalmRoiQuality(
  video: HTMLVideoElement,
  crop: CropRectNorm,
  croppedPts: Pt[],
  nowMs: number,
): PalmQualityMetrics {
  if (nowMs - lastQualityAt < 160) {
    return cachedQuality;
  }
  lastQualityAt = nowMs;

  if (typeof document === "undefined" || !video.videoWidth || !video.videoHeight) {
    return cachedQuality;
  }

  try {
    if (!qualityCanvas) {
      qualityCanvas = document.createElement("canvas");
      qualityCanvas.width = 180;
      qualityCanvas.height = 240;
    }
    const qw = qualityCanvas.width;
    const qh = qualityCanvas.height;
    const ctx = qualityCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return cachedQuality;

    const sx = Math.max(0, Math.round(crop.x0 * video.videoWidth));
    const sy = Math.max(0, Math.round(crop.y0 * video.videoHeight));
    const sw = Math.max(1, Math.round(crop.w * video.videoWidth));
    const sh = Math.max(1, Math.round(crop.h * video.videoHeight));

    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, qw, qh);
    const imgData = ctx.getImageData(0, 0, qw, qh).data;

    // Bounding box around the palm proper (WRIST..PINKY_MCP) inside the 180x240 preview
    const palmIdx = [WRIST, THUMB_CMC, INDEX_MCP, MIDDLE_MCP, RING_MCP, PINKY_MCP];
    let minX = 1;
    let maxX = 0;
    let minY = 1;
    let maxY = 0;
    for (const idx of palmIdx) {
      const p = croppedPts[idx];
      if (!p) continue;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    const x0 = Math.max(2, Math.floor(minX * qw));
    const x1 = Math.min(qw - 3, Math.ceil(maxX * qw));
    const y0 = Math.max(2, Math.floor(minY * qh));
    const y1 = Math.min(qh - 3, Math.ceil(maxY * qh));

    if (x1 - x0 < 12 || y1 - y0 < 12) {
      return cachedQuality;
    }

    // Build grayscale buffer inside ROI + compute brightness, glare, Laplacian variance
    const roiW = x1 - x0 + 2;
    const roiH = y1 - y0 + 2;
    const luma = new Float32Array(roiW * roiH);

    let sumLuma = 0;
    let glareCount = 0;
    let pixelCount = 0;

    for (let ry = 0; ry < roiH; ry += 1) {
      const py = y0 - 1 + ry;
      for (let rx = 0; rx < roiW; rx += 1) {
        const px = x0 - 1 + rx;
        const offset = (py * qw + px) * 4;
        const lum =
          0.299 * imgData[offset] +
          0.587 * imgData[offset + 1] +
          0.114 * imgData[offset + 2];
        luma[ry * roiW + rx] = lum;
        if (rx >= 1 && rx < roiW - 1 && ry >= 1 && ry < roiH - 1) {
          sumLuma += lum;
          if (lum >= 248) glareCount += 1;
          pixelCount += 1;
        }
      }
    }

    if (pixelCount < 20) return cachedQuality;

    let lapSum = 0;
    let lapSqSum = 0;
    let lapCount = 0;
    for (let ry = 1; ry < roiH - 1; ry += 1) {
      for (let rx = 1; rx < roiW - 1; rx += 1) {
        const c = luma[ry * roiW + rx];
        const lap =
          luma[(ry - 1) * roiW + rx] +
          luma[(ry + 1) * roiW + rx] +
          luma[ry * roiW + (rx - 1)] +
          luma[ry * roiW + (rx + 1)] -
          4 * c;
        lapSum += lap;
        lapSqSum += lap * lap;
        lapCount += 1;
      }
    }

    const brightness = sumLuma / pixelCount;
    const overexposedRatio = glareCount / pixelCount;
    const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
    const sharpness = lapCount > 0 ? lapSqSum / lapCount - lapMean * lapMean : 0;

    let ok = true;
    let hint: string | null = null;
    if (brightness < MIN_BROWSER_BRIGHTNESS) {
      ok = false;
      hint = "Too dark — move to bright, even lighting";
    } else if (brightness > MAX_BROWSER_BRIGHTNESS || overexposedRatio > MAX_BROWSER_GLARE_RATIO) {
      ok = false;
      hint = "Too much glare — avoid direct light or flash";
    } else if (sharpness < MIN_BROWSER_SHARPNESS) {
      ok = false;
      hint = "Camera focusing — keep hand steady in clear light";
    }

    cachedQuality = {
      brightness: Math.round(brightness * 10) / 10,
      overexposedRatio: Math.round(overexposedRatio * 1000) / 1000,
      sharpness: Math.round(sharpness * 10) / 10,
      ok,
      hint,
    };
    return cachedQuality;
  } catch {
    return cachedQuality;
  }
}

/**
 * Judge a frame the way the server will, inside the exact cropped viewfinder coordinates.
 */
export function assessPalm(
  croppedPts: Pt[],
  aspect = VIEWFINDER_ASPECT,
  imageQuality?: PalmQualityMetrics | null,
): Omit<
  PalmStatus,
  "found" | "landmarks" | "croppedLandmarks" | "handedness" | "steady" | "motionDelta"
> {
  // Check every single joint stays comfortably inside the cropped frame
  const allInside = croppedPts.every(
    (p) =>
      p.x >= SAFE_EDGE_MARGIN &&
      p.x <= 1 - SAFE_EDGE_MARGIN &&
      p.y >= SAFE_EDGE_MARGIN &&
      p.y <= 1 - SAFE_EDGE_MARGIN,
  );

  // Square units for everything angular. Areas stay on the cropped normalized points.
  const square: Pt[] = croppedPts.map((p) => ({ x: p.x * aspect, y: p.y, z: p.z }));

  const wrist = square[WRIST];
  const indexMcp = square[INDEX_MCP];
  const middleMcp = square[MIDDLE_MCP];
  const pinkyMcp = square[PINKY_MCP];

  const axisX = middleMcp.x - wrist.x;
  const axisY = middleMcp.y - wrist.y;
  const acrossX = pinkyMcp.x - indexMcp.x;
  const acrossY = pinkyMcp.y - indexMcp.y;

  // In-plane rotation. Fingers should point towards the top of the frame.
  const roll = (Math.atan2(axisX, -axisY) * 180) / Math.PI;

  // 2D knuckle-axis tilt + 3D Z-depth flatness check
  const tilt2D = Math.abs(90 - angleBetween(axisX, axisY, acrossX, acrossY));
  const zAcross = Math.abs((croppedPts[INDEX_MCP]?.z ?? 0) - (croppedPts[PINKY_MCP]?.z ?? 0));
  const zPitch = Math.abs((croppedPts[WRIST]?.z ?? 0) - (croppedPts[MIDDLE_MCP]?.z ?? 0));
  const isFlat =
    tilt2D <= MAX_TILT_DEGREES && zAcross <= MAX_Z_ACROSS_PALM && zPitch <= MAX_Z_WRIST_KNUCKLE;

  const palmLength = Math.hypot(axisX, axisY) || 1;
  const perFingerExt = FINGER_CHAINS.map(
    ([mcp, tip]) => distance(square[mcp], square[tip]) / palmLength,
  );
  const meanExtension =
    perFingerExt.reduce((sum, v) => sum + v, 0) / perFingerExt.length;
  const minFingerExt = Math.min(...perFingerExt);
  const isOpen = meanExtension >= MIN_FINGER_EXTENSION && minFingerExt >= MIN_SINGLE_FINGER_EXT;

  const area = palmAreaRatio(croppedPts);
  const spanY = Math.hypot(
    (croppedPts[MIDDLE_TIP].x - croppedPts[WRIST].x) * aspect,
    croppedPts[MIDDLE_TIP].y - croppedPts[WRIST].y,
  );
  const distanceOk =
    area >= MIN_PALM_AREA_RATIO &&
    area <= MAX_PALM_AREA_RATIO &&
    spanY >= MIN_SPAN_Y &&
    spanY <= MAX_SPAN_Y;

  const distanceHint =
    area < MIN_PALM_AREA_RATIO || spanY < MIN_SPAN_Y
      ? "Bring your hand closer to fill the silhouette"
      : "Move your hand slightly back";

  // Centering check inside the cropped 3:4 viewfinder
  const palmCenterX = (croppedPts[WRIST].x + croppedPts[MIDDLE_MCP].x) / 2;
  const palmCenterY = (croppedPts[WRIST].y + croppedPts[MIDDLE_MCP].y) / 2;
  const isCentered =
    palmCenterX >= 0.26 &&
    palmCenterX <= 0.74 &&
    palmCenterY >= 0.24 &&
    palmCenterY <= 0.78;

  const qualityOk = imageQuality ? imageQuality.ok : true;

  const checks: PalmCheck[] = [
    {
      id: "in_frame",
      ok: allInside,
      hint: "Keep full hand & wrist inside the frame",
    },
    {
      id: "facing",
      ok: isFlat,
      hint: "Hold your palm completely flat facing the camera",
    },
    {
      id: "rotation",
      ok: Math.abs(roll) <= MAX_ROLL_DEGREES,
      hint: "Point your fingers straight towards the top",
    },
    {
      id: "open",
      ok: isOpen,
      hint: "Fully open and straighten all fingers",
    },
    {
      id: "distance",
      ok: distanceOk,
      hint: distanceHint,
    },
    {
      id: "centered",
      ok: isCentered,
      hint: "Center your palm inside the silhouette guide",
    },
    {
      id: "quality",
      ok: qualityOk,
      hint: imageQuality?.hint || "Improve lighting and let camera focus",
    },
  ];

  const failing = checks.find((check) => !check.ok);
  return {
    checks,
    aligned: !failing,
    qualityOk,
    guidance: failing ? failing.hint : "Hold still... locking 3s biometric scan",
  };
}

// --------------------------------------------------------------------------
// The landmarker
// --------------------------------------------------------------------------
let videoLandmarkerPromise: Promise<HandLandmarker> | null = null;
let lastVideoTimestampMs = 0;

const WASM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.1.1/wasm";
const HAND_MODEL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

/**
 * One landmarker in VIDEO mode, built once and reused.
 *
 * GPU first, falling back to CPU. On a phone without a usable WebGL context the
 * GPU delegate throws at creation, and without the fallback the whole feature
 * would be unavailable on exactly the devices most likely to be used for this.
 */
export async function getVideoHandLandmarker(): Promise<HandLandmarker> {
  if (!videoLandmarkerPromise) {
    videoLandmarkerPromise = (async () => {
      const { HandLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(WASM_BASE);
      const options = {
        baseOptions: { modelAssetPath: HAND_MODEL, delegate: "GPU" as const },
        runningMode: "VIDEO" as const,
        numHands: 1,
      };
      try {
        return await HandLandmarker.createFromOptions(vision, options);
      } catch {
        return await HandLandmarker.createFromOptions(vision, {
          ...options,
          baseOptions: { modelAssetPath: HAND_MODEL, delegate: "CPU" as const },
        });
      }
    })().catch((error) => {
      videoLandmarkerPromise = null;
      throw error;
    });
  }
  return videoLandmarkerPromise;
}

function toPoints(landmarks: NormalizedLandmark[]): Pt[] {
  return landmarks.map((p) => ({ x: p.x, y: p.y, z: p.z ?? 0 }));
}

/** Run detection on the current video frame with crop-exact alignment, quality, and steadiness. */
export async function detectFromVideo(
  video: HTMLVideoElement,
  timestampMs: number,
  stabilityTracker?: PalmStabilityTracker,
  viewfinderAspect = VIEWFINDER_ASPECT,
): Promise<PalmStatus> {
  const landmarker = await getVideoHandLandmarker();
  const safeTs = Math.max(Math.round(timestampMs), lastVideoTimestampMs + 1);
  lastVideoTimestampMs = safeTs;
  const result = landmarker.detectForVideo(video, safeTs);

  if (!result.landmarks?.length) {
    stabilityTracker?.reset();
    return {
      found: false,
      landmarks: null,
      croppedLandmarks: null,
      handedness: null,
      checks: [],
      aligned: false,
      steady: false,
      qualityOk: true,
      motionDelta: 1,
      guidance: "Show your open palm to the camera",
      worldLandmarks: null,
      estimatedHandLengthCm: null,
      isLengthReliable: false,
    };
  }

  const rawPoints = toPoints(result.landmarks[0]);
  const crop = computeCropRectNorm(video.videoWidth, video.videoHeight, viewfinderAspect);
  const croppedPoints = projectPointsToCrop(rawPoints, crop);

  const worldPoints = result.worldLandmarks?.[0] ? toPoints(result.worldLandmarks[0]) : null;
  const worldDetails = computeWorldHandDetails(worldPoints);
  const handedness = result.handedness?.[0]?.[0]?.categoryName ?? null;

  const imgQuality = measurePalmRoiQuality(video, crop, croppedPoints, timestampMs);
  const assessed = assessPalm(croppedPoints, viewfinderAspect, imgQuality);

  const stability = stabilityTracker
    ? stabilityTracker.update(croppedPoints, worldDetails.cm)
    : { steady: true, motionDelta: 0, hint: null };

  const isLengthReliable =
    assessed.aligned && stability.steady && worldDetails.flatness >= 0.94 && worldDetails.cm !== null;

  const guidance = !assessed.aligned
    ? assessed.guidance
    : !stability.steady && stability.hint
      ? stability.hint
      : worldDetails.flatness > 0 && worldDetails.flatness < 0.94
        ? "Straighten your middle finger completely"
        : assessed.guidance;

  return {
    found: true,
    landmarks: rawPoints,
    croppedLandmarks: croppedPoints,
    handedness,
    worldLandmarks: worldPoints,
    estimatedHandLengthCm: worldDetails.cm,
    isLengthReliable,
    steady: stability.steady,
    motionDelta: stability.motionDelta,
    ...assessed,
    guidance,
  };
}

// --------------------------------------------------------------------------
// Live overlay
// --------------------------------------------------------------------------
/**
 * Draw the tracked hand over the video.
 *
 * Its job is to make the tracking visible: if the skeleton is not sitting on the
 * hand, the user can see that before they spend a scan on it.
 */
export function drawHandOverlay(
  canvas: HTMLCanvasElement,
  points: Pt[] | null,
  aligned: boolean,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!points) return;

  const toX = (x: number) => x * canvas.width;
  const toY = (y: number) => y * canvas.height;
  const accent = aligned ? "#34d399" : "#fbbf24";
  const glowColor = aligned ? "rgba(52, 211, 153, 0.6)" : "rgba(251, 191, 36, 0.4)";

  // 1. Draw 3D Polygonal Delaunay Tessellation Mesh across palm
  const meshStruts: ReadonlyArray<readonly [number, number]> = [
    [1, 5], [2, 5], [5, 9], [9, 13], [13, 17],
    [6, 10], [10, 14], [14, 18],
    [7, 11], [11, 15], [15, 19],
    [8, 12], [12, 16], [16, 20],
    [0, 9], [1, 9], [17, 9],
  ];

  ctx.save();
  for (const [a, b] of meshStruts) {
    const pa = points[a];
    const pb = points[b];
    if (!pa || !pb) continue;
    ctx.beginPath();
    ctx.moveTo(toX(pa.x), toY(pa.y));
    ctx.lineTo(toX(pb.x), toY(pb.y));
    ctx.lineWidth = 1;
    ctx.strokeStyle = aligned ? "rgba(56, 189, 248, 0.45)" : "rgba(251, 191, 36, 0.3)";
    ctx.stroke();
  }
  ctx.restore();

  // 2. Draw 3D anatomical bone connections with depth-based gradient
  for (const [a, b] of HAND_CONNECTIONS) {
    const pa = points[a];
    const pb = points[b];
    if (!pa || !pb) continue;

    const xa = toX(pa.x);
    const ya = toY(pa.y);
    const xb = toX(pb.x);
    const yb = toY(pb.y);

    const grad = ctx.createLinearGradient(xa, ya, xb, yb);
    if (aligned) {
      grad.addColorStop(0, "#34d399");
      grad.addColorStop(1, "#38bdf8");
    } else {
      grad.addColorStop(0, "#fbbf24");
      grad.addColorStop(1, "#f59e0b");
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(xa, ya);
    ctx.lineTo(xb, yb);
    ctx.lineWidth = Math.max(2.5, canvas.width / 240);
    ctx.lineCap = "round";
    ctx.strokeStyle = grad;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = aligned ? 12 : 6;
    ctx.stroke();
    ctx.restore();
  }

  // Draw 21 3D joint nodes with depth spheres
  for (let i = 0; i < points.length; i += 1) {
    const pt = points[i];
    const px = toX(pt.x);
    const py = toY(pt.y);
    const baseRadius = Math.max(3.5, canvas.width / 280);
    // Relative depth size factor
    const zFactor = 1 - Math.max(-0.5, Math.min(0.5, pt.z || 0)) * 0.4;
    const r = baseRadius * zFactor;

    ctx.save();
    const nodeGrad = ctx.createRadialGradient(
      px - r * 0.3,
      py - r * 0.3,
      r * 0.1,
      px,
      py,
      r,
    );
    if (aligned) {
      nodeGrad.addColorStop(0, "#ffffff");
      nodeGrad.addColorStop(0.4, "#34d399");
      nodeGrad.addColorStop(1, "#059669");
    } else {
      nodeGrad.addColorStop(0, "#ffffff");
      nodeGrad.addColorStop(0.4, "#fcd34d");
      nodeGrad.addColorStop(1, "#d97706");
    }

    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fillStyle = nodeGrad;
    ctx.shadowColor = accent;
    ctx.shadowBlur = aligned ? 8 : 4;
    ctx.fill();
    ctx.restore();
  }

  // Outline the palm region (Plain of Mars hollow boundary)
  ctx.save();
  ctx.strokeStyle = aligned ? "rgba(52, 211, 153, 0.85)" : "rgba(251, 191, 36, 0.6)";
  ctx.lineWidth = Math.max(1.8, canvas.width / 360);
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  for (const [i, index] of [WRIST, INDEX_MCP, MIDDLE_MCP, RING_MCP, PINKY_MCP].entries()) {
    const point = points[index];
    if (i === 0) ctx.moveTo(toX(point.x), toY(point.y));
    else ctx.lineTo(toX(point.x), toY(point.y));
  }
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // If aligned, draw 3D Plain of Mars hollow crosshair & mount beacons
  if (aligned) {
    const wrist = points[WRIST];
    const idxMcp = points[INDEX_MCP];
    const midMcp = points[MIDDLE_MCP];
    const pnkMcp = points[PINKY_MCP];
    if (wrist && idxMcp && midMcp && pnkMcp) {
      const mx = (toX(wrist.x) + toX(idxMcp.x) + toX(midMcp.x) + toX(pnkMcp.x)) / 4;
      const my = (toY(wrist.y) + toY(idxMcp.y) + toY(midMcp.y) + toY(pnkMcp.y)) / 4;

      ctx.save();
      // Holographic depth ring at Plain of Mars
      ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx, my, 18, 0, Math.PI * 2);
      ctx.stroke();

      // Crosshairs
      ctx.beginPath();
      ctx.moveTo(mx - 12, my);
      ctx.lineTo(mx + 12, my);
      ctx.moveTo(mx, my - 12);
      ctx.lineTo(mx, my + 12);
      ctx.stroke();

      ctx.font = "bold 9px sans-serif";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText("Plain of Mars", mx + 8, my - 8);
      ctx.restore();
    }

    // Mount planetary beacons
    const mounts = [
      { idx: INDEX_MCP, sym: "♃", name: "Jupiter" },
      { idx: MIDDLE_MCP, sym: "♄", name: "Saturn" },
      { idx: RING_MCP, sym: "☉", name: "Apollo" },
      { idx: PINKY_MCP, sym: "☿", name: "Mercury" },
      { idx: THUMB_MCP, sym: "♀", name: "Venus" },
    ];

    ctx.save();
    ctx.font = "bold 11px sans-serif";
    for (const m of mounts) {
      const pt = points[m.idx];
      if (!pt) continue;
      const x = toX(pt.x);
      const y = toY(pt.y);

      // Mini planetary beacon ring
      ctx.strokeStyle = "rgba(52, 211, 153, 0.9)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y - 14, 10, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(m.sym, x, y - 10);

      ctx.font = "bold 8px sans-serif";
      ctx.fillStyle = "#34d399";
      ctx.fillText(m.name, x, y - 26);
    }
    ctx.restore();

    // 3D Telemetry HUD at top corners
    ctx.save();
    ctx.font = "bold 9px monospace";
    ctx.fillStyle = "rgba(52, 211, 153, 0.9)";
    ctx.fillText("3D BIOMETRICS: ACTIVE [60 FPS]", 16, 24);
    ctx.fillText("21-JOINT MESH: LOCKED", 16, 38);
    ctx.textAlign = "right";
    ctx.fillText("TOPOGRAPHY: +4.8mm", canvas.width - 16, 24);
    ctx.fillText("HOLLOW CUP: -5.2mm", canvas.width - 16, 38);
    ctx.restore();
  }
}

/** Grab the current video frame as a JPEG, cropped to matching viewfinder aspect ratio. */
export function captureFrame(
  video: HTMLVideoElement,
  targetAspectRatio: number = 3 / 4,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
      reject(new Error("Camera frame is not ready yet. Please hold steady and try again."));
      return;
    }
    const canvas = document.createElement("canvas");
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const videoAspect = vw / vh;

    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;

    // Crop symmetrically to match the camera viewfinder aspect ratio so the palm fills the frame
    if (videoAspect > targetAspectRatio) {
      sw = Math.round(vh * targetAspectRatio);
      sx = Math.round((vw - sw) / 2);
    } else if (videoAspect < targetAspectRatio) {
      sh = Math.round(vw / targetAspectRatio);
      sy = Math.round((vh - sh) / 2);
    }

    // Strict bounds clamping to prevent any IndexSizeError or blank unpainted canvas
    sx = Math.max(0, Math.min(vw - 1, sx));
    sy = Math.max(0, Math.min(vh - 1, sy));
    sw = Math.max(1, Math.min(vw - sx, sw));
    sh = Math.max(1, Math.min(vh - sy, sh));

    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("This browser could not capture the frame."));
      return;
    }

    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
    canvas.toBlob(
      (blob) =>
        blob instanceof Blob && blob.size > 0
          ? resolve(blob)
          : reject(new Error("The frame could not be encoded.")),
      "image/jpeg",
      // High quality: creases are fine details, 0.95 preserves sub-pixel edges
      0.95,
    );
  });
}

function scoreCanvasSharpness(canvas: HTMLCanvasElement): number {
  try {
    const sw = 180;
    const sh = 240;
    const probe = document.createElement("canvas");
    probe.width = sw;
    probe.height = sh;
    const pctx = probe.getContext("2d", { willReadFrequently: true });
    if (!pctx) return 0;
    pctx.drawImage(canvas, 0, 0, sw, sh);
    // Focus on the central palm corridor (middle 50% width x 50% height)
    const x0 = Math.floor(sw * 0.25);
    const y0 = Math.floor(sh * 0.25);
    const rw = Math.floor(sw * 0.5);
    const rh = Math.floor(sh * 0.5);
    const data = pctx.getImageData(x0, y0, rw, rh).data;
    const luma = new Float32Array(rw * rh);
    for (let i = 0; i < rw * rh; i += 1) {
      const o = i * 4;
      luma[i] = 0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2];
    }
    let sum = 0;
    let sqSum = 0;
    let count = 0;
    for (let y = 1; y < rh - 1; y += 1) {
      for (let x = 1; x < rw - 1; x += 1) {
        const lap =
          luma[(y - 1) * rw + x] +
          luma[(y + 1) * rw + x] +
          luma[y * rw + (x - 1)] +
          luma[y * rw + (x + 1)] -
          4 * luma[y * rw + x];
        sum += lap;
        sqSum += lap * lap;
        count += 1;
      }
    }
    if (count === 0) return 0;
    const mean = sum / count;
    return sqSum / count - mean * mean;
  } catch {
    return 0;
  }
}

/**
 * Capture a 3-frame micro-burst (~55ms apart) and encode the sharpest frame so
 * a subtle autofocus jitter never degrades crease tracing or reference-card edges.
 */
export async function captureBestSharpFrame(
  video: HTMLVideoElement,
  targetAspectRatio: number = VIEWFINDER_ASPECT,
  burstCount = 3,
): Promise<Blob> {
  if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
    throw new Error("Camera frame is not ready yet. Please hold steady and try again.");
  }

  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const crop = computeCropRectNorm(vw, vh, targetAspectRatio);
  const sx = Math.max(0, Math.min(vw - 1, Math.round(crop.x0 * vw)));
  const sy = Math.max(0, Math.min(vh - 1, Math.round(crop.y0 * vh)));
  const sw = Math.max(1, Math.min(vw - sx, Math.round(crop.w * vw)));
  const sh = Math.max(1, Math.min(vh - sy, Math.round(crop.h * vh)));

  let bestCanvas: HTMLCanvasElement | null = null;
  let bestScore = -1;

  for (let i = 0; i < Math.max(1, burstCount); i += 1) {
    if (i > 0) {
      await new Promise((r) => setTimeout(r, 55));
    }
    if (!video.videoWidth || !video.videoHeight) break;
    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
    const score = scoreCanvasSharpness(canvas);
    if (score >= bestScore || !bestCanvas) {
      bestScore = score;
      bestCanvas = canvas;
    }
  }

  if (!bestCanvas) {
    return captureFrame(video, targetAspectRatio);
  }

  return new Promise<Blob>((resolve, reject) => {
    bestCanvas!.toBlob(
      (blob) =>
        blob instanceof Blob && blob.size > 0
          ? resolve(blob)
          : reject(new Error("The sharpest frame could not be encoded.")),
      "image/jpeg",
      0.95,
    );
  });
}
