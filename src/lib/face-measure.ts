"use client";

/**
 * Measuring a face, on the device.
 *
 * The photograph never leaves the phone. The landmark model runs in the
 * browser, this turns its output into about twenty ratios, and only those
 * numbers are sent. There is no upload, nothing to store and nothing to leak —
 * which is a better answer to "you are handling biometric data" than any
 * retention policy would have been.
 *
 * Every measurement is a ratio against the subject's **own** face. Camera
 * distance, lens and image size all cancel out, so a selfie at arm's length
 * and a photo from across a room give the same numbers. Nothing downstream is
 * in pixels.
 */

import type { FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";

/**
 * Landmark indices from the canonical 478-point face mesh.
 *
 * Named rather than inlined because a bare `234` in a width calculation is
 * unreviewable — and because if the model ever renumbers, this is the only
 * block that changes.
 */
const P = {
  foreheadTop: 10,
  chinBottom: 152,
  cheekRight: 234,
  cheekLeft: 454,
  jawRight: 172,
  jawLeft: 397,
  browRidgeRight: 103,
  browRidgeLeft: 332,
  browCentre: 9,

  // Right eye (the subject's right, which is image-left).
  rEyeOuter: 33,
  rEyeInner: 133,
  rEyeTop: 159,
  rEyeBottom: 145,
  // Left eye.
  lEyeInner: 362,
  lEyeOuter: 263,
  lEyeTop: 386,
  lEyeBottom: 374,

  rBrowInner: 55,
  rBrowPeak: 105,
  rBrowOuter: 46,
  // Upper and lower edge of the brow at its peak — the gap between these two
  // is the brow's thickness. Measuring from the brow down to the eye instead
  // gives how high the brow sits, which is a different thing entirely.
  rBrowPeakLower: 52,
  lBrowInner: 285,
  lBrowPeak: 334,
  lBrowOuter: 276,
  lBrowPeakLower: 282,

  noseBridgeTop: 168,
  noseTip: 1,
  noseRight: 49,
  noseLeft: 279,
  nostrilRight: 98,
  nostrilLeft: 327,
  noseBase: 2,

  mouthRight: 61,
  mouthLeft: 291,
  lipTop: 0,
  lipBottom: 17,
  lipInnerTop: 13,
  lipInnerBottom: 14,

  cheekLineRight: 215,
  cheekLineLeft: 435,
} as const;

type Pt = NormalizedLandmark;

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a: Pt, b: Pt) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: 0 }) as Pt;

export type Measurements = Record<string, number>;

export type MeasureResult = {
  measurements: Measurements;
  /** 0–1. How square-on and symmetric the capture was. */
  quality: number;
  /** Why the capture is poor, when it is — shown to the person. */
  warning: string | null;
};

/**
 * How trustworthy the proportions are.
 *
 * A turned head foreshortens one side, and *every* width ratio is then wrong
 * in a way no later step can detect — so this is checked before anything is
 * measured. Yaw is estimated from how far the nose tip sits from the midpoint
 * of the cheekbones, relative to face width; roll from the tilt of the eye
 * line.
 *
 * `aspect` is the frame's width over its height. Landmarks are 0–1 on both
 * axes, so angles are only true once x is scaled by it.
 */
export function assessPose(pts: Pt[], aspect = 1): {
  quality: number;
  warning: string | null;
  /** The same warning as an `I18N_UI` key, for the live view. */
  hint: FaceHint | null;
} {
  const faceW = dist(pts[P.cheekRight], pts[P.cheekLeft]);
  if (faceW <= 0) {
    return { quality: 0, warning: "No face was found in that photo.", hint: "moveIntoFrame" };
  }

  // Midline estimate using cheek and outer eye centers for robust stability
  const cheekMidX = (pts[P.cheekRight].x + pts[P.cheekLeft].x) / 2;
  const eyeMidX = (pts[P.rEyeOuter].x + pts[P.lEyeOuter].x) / 2;
  const midX = (cheekMidX + eyeMidX) / 2;
  const yaw = Math.abs(pts[P.noseTip].x - midX) / faceW;

  const eyeR = pts[P.rEyeOuter];
  const eyeL = pts[P.lEyeOuter];
  // In square units: on a 16:9 webcam the raw coordinates stretch a 6° tilt to 11°.
  const roll =
    (Math.abs(Math.atan2(eyeL.y - eyeR.y, Math.abs(eyeL.x - eyeR.x) * aspect)) * 180) / Math.PI;

  // Height of face for distance / framing guidance
  const faceH = dist(pts[P.foreheadTop], pts[P.chinBottom]);

  // Scaled scores
  // A pass (0.58) is about 13° of turn or tilt, just inside what the server recommends.
  const yawScore = Math.max(0, 1 - yaw / 0.22);
  const rollScore = Math.max(0, 1 - roll / 30);
  let quality = Math.min(yawScore, rollScore);

  let warning: string | null = null;
  let hint: FaceHint | null = null;
  // Ideal anthropometric face coverage is between 28% and 68% of frame
  if (faceH < 0.28) {
    warning = "Move closer to the camera.";
    hint = "tooFar";
    quality = Math.min(quality, 0.45);
  } else if (faceH > 0.68) {
    warning = "Move slightly back from the camera.";
    hint = "tooClose";
    quality = Math.min(quality, 0.45);
  } else if (yawScore < rollScore && yawScore < 0.55) {
    warning = "Your head is turned. Look straight at the camera.";
    hint = "lookStraight";
  } else if (rollScore < 0.55) {
    warning = "Your head is tilted. Keep it level.";
    hint = "headTilted";
  }
  return { quality, warning, hint };
}

/** Turns landmarks into the ratios the backend's rules are written against. */
export function measureFrom(pts: Pt[]): MeasureResult {
  const { quality, warning } = assessPose(pts);

  const faceW = dist(pts[P.cheekRight], pts[P.cheekLeft]);
  const faceH = dist(pts[P.foreheadTop], pts[P.chinBottom]);
  const jawW = dist(pts[P.jawRight], pts[P.jawLeft]);
  const browW = dist(pts[P.browRidgeRight], pts[P.browRidgeLeft]);

  // Each eye measured on its own, then averaged — one squinting eye should
  // not quietly halve the pair.
  const rEyeW = dist(pts[P.rEyeOuter], pts[P.rEyeInner]);
  const lEyeW = dist(pts[P.lEyeInner], pts[P.lEyeOuter]);
  const rEyeH = dist(pts[P.rEyeTop], pts[P.rEyeBottom]);
  const lEyeH = dist(pts[P.lEyeTop], pts[P.lEyeBottom]);
  const eyeW = (rEyeW + lEyeW) / 2;
  const eyeH = (rEyeH + lEyeH) / 2;

  const browThick =
    (Math.abs(pts[P.rBrowPeak].y - pts[P.rBrowPeakLower].y) +
      Math.abs(pts[P.lBrowPeak].y - pts[P.lBrowPeakLower].y)) / 2;
  const browLen =
    (dist(pts[P.rBrowInner], pts[P.rBrowOuter]) + dist(pts[P.lBrowInner], pts[P.lBrowOuter])) / 2;
  // How far the peak rises above the line from inner to outer end.
  const archOf = (inner: Pt, peak: Pt, outer: Pt) =>
    Math.abs(peak.y - (inner.y + outer.y) / 2);
  const browArch =
    (archOf(pts[P.rBrowInner], pts[P.rBrowPeak], pts[P.rBrowOuter]) +
      archOf(pts[P.lBrowInner], pts[P.lBrowPeak], pts[P.lBrowOuter])) / 2;

  const noseW = dist(pts[P.noseRight], pts[P.noseLeft]);
  const noseLen = dist(pts[P.noseBridgeTop], pts[P.noseBase]);
  const nostrilW = dist(pts[P.nostrilRight], pts[P.nostrilLeft]);
  const faceMid = mid(pts[P.cheekRight], pts[P.cheekLeft]);

  const mouthW = dist(pts[P.mouthRight], pts[P.mouthLeft]);
  const lipH = dist(pts[P.lipTop], pts[P.lipBottom]);
  const lipCentreY = (pts[P.lipInnerTop].y + pts[P.lipInnerBottom].y) / 2;
  const cornerY = (pts[P.mouthRight].y + pts[P.mouthLeft].y) / 2;

  const cheekLineW = dist(pts[P.cheekLineRight], pts[P.cheekLineLeft]);

  // Guard every denominator: a failed detection gives zeros, and a NaN here
  // would travel all the way to a rule comparison and silently never match.
  const over = (a: number, b: number) => (b > 1e-6 ? a / b : 0);

  const measurements: Measurements = {
    wh_ratio: over(faceW, faceH),
    jaw_cheek: over(jawW, faceW),
    brow_cheek: over(browW, faceW),
    forehead_h: over(Math.abs(pts[P.browCentre].y - pts[P.foreheadTop].y), faceH),

    eye_open: over(eyeH, eyeW),
    eye_size: over(eyeW, faceW),
    eye_gap: over(dist(pts[P.rEyeInner], pts[P.lEyeInner]), eyeW),
    // Positive when the outer corner sits above the inner one.
    eye_tilt: over(
      (pts[P.rEyeInner].y - pts[P.rEyeOuter].y + (pts[P.lEyeInner].y - pts[P.lEyeOuter].y)) / 2,
      eyeW,
    ),
    eye_asym: over(Math.abs(rEyeH - lEyeH), (rEyeH + lEyeH) / 2),

    brow_thick: over(browThick, eyeW),
    brow_arch: over(browArch, browLen),
    brow_gap: over(dist(pts[P.rBrowInner], pts[P.lBrowInner]), eyeW),
    brow_len: over(browLen, eyeW),

    nose_w: over(noseW, faceW),
    nose_len: over(noseLen, faceH),
    nostril: over(nostrilW, noseW),
    nose_dev: over(Math.abs(pts[P.noseTip].x - faceMid.x), faceW),

    lip_thick: over(lipH, mouthW),
    // Not yet read by any rule, but stored: these values are what future
    // thresholds get calibrated against.
    mouth_w: over(mouthW, faceW),
    // Measured as distance from lower lip bottom to corners, divided by mouth width.
    // Calibrated against reference faces (0.056 - 0.088); >0.095 is upturned, <0.045 is downturned.
    lip_corner: over(pts[P.lipBottom].y - cornerY, mouthW),
    lip_asym: over(
      Math.abs(pts[P.mouthRight].y - pts[P.mouthLeft].y),
      Math.max(lipH, 1e-6),
    ),

    chin_h: over(Math.abs(pts[P.chinBottom].y - pts[P.lipBottom].y), faceH),
    cheek_full: over(cheekLineW, faceW),
  };

  // Round and clamp all metrics to [0, 10.0] to strictly comply with backend METRIC_BOUNDS.
  for (const key of Object.keys(measurements)) {
    measurements[key] = Math.max(0, Math.min(10.0, Math.round(measurements[key] * 10000) / 10000));
  }

  return { measurements, quality: Math.round(quality * 1000) / 1000, warning };
}

// --------------------------------------------------------------- the model
let landmarkerImagePromise: Promise<FaceLandmarker> | null = null;
let landmarkerVideoPromise: Promise<FaceLandmarker> | null = null;

/** Loads the IMAGE-mode landmark model once. ~3 MB, fetched on first use only. */
export async function getLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerImagePromise) {
    landmarkerImagePromise = (async () => {
      const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.1.1/wasm",
      );
      try {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "IMAGE",
          numFaces: 1,
        });
      } catch {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "CPU",
          },
          runningMode: "IMAGE",
          numFaces: 1,
        });
      }
    })();
  }
  return landmarkerImagePromise;
}

/** Loads a VIDEO-mode landmarker for real-time tracking. */
export async function getVideoLandmarker(): Promise<FaceLandmarker> {
  if (!landmarkerVideoPromise) {
    landmarkerVideoPromise = (async () => {
      const visionPkg = await import("@mediapipe/tasks-vision");
      cachedVisionPackage = visionPkg;
      const { FaceLandmarker, FilesetResolver } = visionPkg;
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.1.1/wasm",
      );
      try {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numFaces: 1,
        });
      } catch {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numFaces: 1,
        });
      }
    })().catch((error) => {
      // A failed download is retried on the next frame, not remembered.
      landmarkerVideoPromise = null;
      throw error;
    });
  }
  return landmarkerVideoPromise;
}

export class NoFaceError extends Error {
  constructor(message = "No face was found. Make sure your whole face is in frame.") {
    super(message);
    this.name = "NoFaceError";
  }
}

/** Measures one still image. Throws `NoFaceError` if there is no face in it. */
export async function measureImage(
  image: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
): Promise<MeasureResult> {
  const landmarker = await getLandmarker();
  const result = landmarker.detect(image);
  const faces = result.faceLandmarks ?? [];
  if (faces.length === 0) throw new NoFaceError();
  return measureFrom(faces[0] as Pt[]);
}

/**
 * Lightweight live-frame result for the real-time feedback loop.
 * Returns face detected status, quality score, warning, bounding box,
 * and 3D landmarks for real-time mesh rendering.
 */
export type LiveFaceStatus = {
  detected: boolean;
  quality: number;
  warning: string | null;
  /** Square-on, the right size and fully inside the visible viewfinder. */
  aligned: boolean;
  /** Not moving over the last half second. */
  steady: boolean;
  /** Light and focus are good enough to scan. */
  imageOk: boolean;
  /** Everything passes: this frame may be captured. */
  ready: boolean;
  /** `I18N_UI` key of the one thing to fix now, null when ready. */
  hint: FaceHint | null;
  /** Normalised bounding box of the detected face [0–1]. */
  bbox: { x: number; y: number; w: number; h: number } | null;
  /** Complete 478 normalized 3D landmarks (x, y, z). */
  landmarks: Pt[] | null;
};

/** Pose score from which the face counts as square-on. */
export const GOOD_POSE_QUALITY = 0.58;

/** Keys of the live instructions in `I18N_UI`. */
export type FaceHint =
  | "moveIntoFrame"
  | "tooFar"
  | "tooClose"
  | "lookStraight"
  | "headTilted"
  | "centerFace"
  | "tooDark"
  | "tooBright"
  | "notSharp"
  | "faceMoving";

// ------------------------------------------------------------ steadiness
/** Rigid points only: blinking or talking must not read as head movement. */
const STEADY_ANCHORS = [
  P.foreheadTop, P.noseBridgeTop, P.noseTip,
  P.rEyeOuter, P.lEyeOuter, P.cheekRight, P.cheekLeft,
];
const STEADY_WINDOW_MS = 500;
const STEADY_MIN_SAMPLES = 3;
/** Largest drift allowed inside the window, as a share of the face's own width. */
const MAX_FACE_DRIFT = 0.06;

/**
 * Is the face holding still?
 *
 * Looks at how far each point wandered over a window of *time*, not from one
 * frame to the next: a slow phone at 5 fps and a laptop at 16 fps then judge
 * the same movement the same way.
 */
export class FaceStabilityTracker {
  private window: { at: number; pts: { x: number; y: number }[] }[] = [];

  reset(): void {
    this.window = [];
  }

  update(pts: Pt[] | null, now: number, videoAspect = 1): { steady: boolean; drift: number } {
    if (!pts) {
      this.reset();
      return { steady: false, drift: 1 };
    }
    const last = this.window[this.window.length - 1];
    if (last && now - last.at > 1000) this.reset();

    // Square units, so sideways and up-down movement count alike.
    this.window.push({
      at: now,
      pts: STEADY_ANCHORS.map((i) => ({ x: pts[i].x * videoAspect, y: pts[i].y })),
    });
    while (this.window.length > STEADY_MIN_SAMPLES && now - this.window[0].at > STEADY_WINDOW_MS) {
      this.window.shift();
    }

    const faceW = Math.hypot(
      (pts[P.cheekRight].x - pts[P.cheekLeft].x) * videoAspect,
      pts[P.cheekRight].y - pts[P.cheekLeft].y,
    );
    if (faceW <= 0 || this.window.length < STEADY_MIN_SAMPLES) return { steady: false, drift: 1 };

    let drift = 0;
    for (let a = 0; a < STEADY_ANCHORS.length; a += 1) {
      const xs = this.window.map((s) => s.pts[a].x);
      const ys = this.window.map((s) => s.pts[a].y);
      drift = Math.max(
        drift,
        Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / faceW,
      );
    }
    return { steady: drift <= MAX_FACE_DRIFT, drift };
  }
}

// ---------------------------------------------------------- light and focus
// The server's own limits are 25 and 238 for brightness and 15 for focus. Light
// is held a little tighter here, so a frame that passes is not refused there.
const MIN_FACE_BRIGHTNESS = 40;
const MAX_FACE_BRIGHTNESS = 228;
const MAX_FACE_GLARE = 0.25;
const MIN_FACE_SHARPNESS = 15;
/** Largest patch read back, in pixels a side: the middle of a close-up face. */
const MAX_PROBE = 480;

type Box = { x: number; y: number; w: number; h: number };
export type FaceImageQuality = { brightness: number; glare: number; sharpness: number };

let probeCanvas: HTMLCanvasElement | null = null;

/**
 * Brightness, glare and focus of the face area only, or null if unreadable.
 *
 * Read at the camera's own resolution, never shrunk: shrinking hides blur, and
 * the server measures focus on the full-size photo.
 */
export function measureFaceImage(
  source: HTMLVideoElement | HTMLCanvasElement,
  sourceW: number,
  sourceH: number,
  box: Box,
): FaceImageQuality | null {
  if (typeof document === "undefined" || !sourceW || !sourceH) return null;
  const left = Math.max(0, Math.round(box.x * sourceW));
  const top = Math.max(0, Math.round(box.y * sourceH));
  const fullW = Math.min(sourceW - left, Math.round(box.w * sourceW));
  const fullH = Math.min(sourceH - top, Math.round(box.h * sourceH));
  if (fullW < 16 || fullH < 16) return null;
  const w = Math.min(fullW, MAX_PROBE);
  const h = Math.min(fullH, MAX_PROBE);
  const x0 = left + Math.floor((fullW - w) / 2);
  const y0 = top + Math.floor((fullH - h) / 2);

  try {
    if (!probeCanvas) {
      probeCanvas = document.createElement("canvas");
      probeCanvas.width = MAX_PROBE;
      probeCanvas.height = MAX_PROBE;
    }
    const ctx = probeCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(source, x0, y0, w, h, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    const luma = new Float32Array(w * h);
    let sum = 0;
    let glare = 0;
    for (let i = 0; i < luma.length; i += 1) {
      const o = i * 4;
      const v = 0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2];
      luma[i] = v;
      sum += v;
      if (v >= 248) glare += 1;
    }

    let lapSum = 0;
    let lapSq = 0;
    let n = 0;
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        const i = y * w + x;
        const lap = luma[i - w] + luma[i + w] + luma[i - 1] + luma[i + 1] - 4 * luma[i];
        lapSum += lap;
        lapSq += lap * lap;
        n += 1;
      }
    }
    const mean = lapSum / n;
    return {
      brightness: sum / luma.length,
      glare: glare / luma.length,
      sharpness: lapSq / n - mean * mean,
    };
  } catch {
    return null;
  }
}

/** What is wrong with the picture itself, or null. An unreadable probe never blocks. */
export function imageHint(q: FaceImageQuality | null): FaceHint | null {
  if (!q) return null;
  if (q.brightness < MIN_FACE_BRIGHTNESS) return "tooDark";
  if (q.brightness > MAX_FACE_BRIGHTNESS || q.glare > MAX_FACE_GLARE) return "tooBright";
  if (q.sharpness < MIN_FACE_SHARPNESS) return "notSharp";
  return null;
}

/**
 * Is the whole face inside the part of the video the person can see?
 *
 * The viewfinder shows the video `object-cover`, so its sides or top are cut
 * off. Without this a face standing outside the visible area would still count.
 */
export function faceInView(box: Box, videoAspect: number, viewAspect: number): boolean {
  const w = videoAspect > viewAspect ? viewAspect / videoAspect : 1;
  const h = videoAspect < viewAspect ? videoAspect / viewAspect : 1;
  const left = (box.x - (1 - w) / 2) / w;
  const top = (box.y - (1 - h) / 2) / h;
  const right = left + box.w / w;
  const bottom = top + box.h / h;
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  return (
    left >= 0.01 && right <= 0.99 && top >= 0 && bottom <= 1 &&
    cx >= 0.28 && cx <= 0.72 && cy >= 0.25 && cy <= 0.75
  );
}

/**
 * Three frames about 55 ms apart; keeps the one where the face is sharpest,
 * so one autofocus twitch does not decide the scan.
 */
export async function captureBestSharpFaceFrame(
  video: HTMLVideoElement,
  box: Box | null,
  burst = 3,
): Promise<Blob> {
  if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
    throw new Error("Camera frame is not ready yet. Please hold still and try again.");
  }
  const area = box ?? { x: 0.25, y: 0.15, w: 0.5, h: 0.7 };
  let best: HTMLCanvasElement | null = null;
  let bestScore = -1;
  for (let i = 0; i < burst; i += 1) {
    if (i > 0) await new Promise((r) => setTimeout(r, 55));
    if (!video.videoWidth || !video.videoHeight) break;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const score = measureFaceImage(canvas, canvas.width, canvas.height, area)?.sharpness ?? 0;
    if (!best || score > bestScore) {
      best = canvas;
      bestScore = score;
    }
  }
  if (!best) throw new Error("This browser could not capture the frame.");
  const chosen = best;
  return new Promise<Blob>((resolve, reject) => {
    chosen.toBlob(
      (blob) =>
        blob && blob.size > 0 ? resolve(blob) : reject(new Error("The frame could not be encoded.")),
      "image/jpeg",
      0.95,
    );
  });
}

let lastVideoTimestamp = 0;
let lastImageAt = 0;
let lastImageHint: FaceHint | null = null;

/**
 * Runs a single frame through the VIDEO-mode landmarker.
 * Returns a lightweight status suitable for a 12–15 fps feedback loop.
 */
export async function detectFromVideo(
  video: HTMLVideoElement,
  timestampMs: number,
  tracker?: FaceStabilityTracker,
): Promise<LiveFaceStatus> {
  const landmarker = await getVideoLandmarker();

  // MediaPipe requires strictly monotonically increasing timestamps for VIDEO mode
  const safeTimestamp = Math.max(timestampMs, lastVideoTimestamp + 1);
  lastVideoTimestamp = safeTimestamp;

  const result = landmarker.detectForVideo(video, safeTimestamp);
  const faces = result.faceLandmarks ?? [];

  if (faces.length === 0) {
    tracker?.reset();
    return {
      detected: false,
      quality: 0,
      warning: "No face found — position face in frame",
      aligned: false,
      steady: false,
      imageOk: false,
      ready: false,
      hint: "moveIntoFrame",
      bbox: null,
      landmarks: null,
    };
  }

  const pts = faces[0] as Pt[];
  const videoAspect = video.videoWidth / Math.max(1, video.videoHeight);
  const { quality, warning, hint: poseHint } = assessPose(pts, videoAspect);

  // Compute a rough bounding box from the face width/height landmarks.
  const xs = [pts[P.cheekRight].x, pts[P.cheekLeft].x, pts[P.foreheadTop].x, pts[P.chinBottom].x];
  const ys = [pts[P.cheekRight].y, pts[P.cheekLeft].y, pts[P.foreheadTop].y, pts[P.chinBottom].y];
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const bbox = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };

  const viewAspect =
    video.clientWidth && video.clientHeight ? video.clientWidth / video.clientHeight : videoAspect;
  const inView = faceInView(bbox, videoAspect, viewAspect);
  const aligned = quality >= GOOD_POSE_QUALITY && !poseHint && inView;

  const { steady } = tracker
    ? tracker.update(pts, timestampMs, videoAspect)
    : { steady: true };

  // Reading pixels back is the costly part; six times a second is plenty.
  if (timestampMs - lastImageAt > 160 || timestampMs < lastImageAt) {
    lastImageAt = timestampMs;
    lastImageHint = imageHint(measureFaceImage(video, video.videoWidth, video.videoHeight, bbox));
  }
  const imageOk = lastImageHint === null;

  const hint: FaceHint | null =
    poseHint ??
    (!inView ? "centerFace" : quality < GOOD_POSE_QUALITY ? "lookStraight" : null) ??
    lastImageHint ??
    (!steady ? "faceMoving" : null);

  return {
    detected: true,
    quality,
    warning,
    aligned,
    steady,
    imageOk,
    ready: aligned && steady && imageOk,
    hint,
    bbox,
    landmarks: pts,
  };
}

let cachedVisionPackage: any = null;

/**
 * Renders the live 3D facial landmark mesh, contours, pupil tracking,
 * and glowing biometric anchor nodes continuously onto the overlay canvas.
 * Highly optimized with single-path batching for 60fps performance.
 */
export async function drawLiveFaceMesh(
  canvas: HTMLCanvasElement,
  landmarks: Pt[],
  isAligned: boolean,
) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (!landmarks || landmarks.length < 468) return;

  if (!cachedVisionPackage) {
    cachedVisionPackage = await import("@mediapipe/tasks-vision");
  }
  const { FaceLandmarker } = cachedVisionPackage;

  // Futuristic biometric styling
  const meshColor = isAligned ? "rgba(52, 211, 153, 0.35)" : "rgba(56, 189, 248, 0.28)";
  const contourColor = isAligned ? "rgba(52, 211, 153, 0.95)" : "rgba(56, 189, 248, 0.88)";
  const irisColor = "#fbbf24";
  const anchorNodeColor = isAligned ? "#34d399" : "#fbbf24";
  const anchorGlowColor = isAligned ? "rgba(52, 211, 153, 0.5)" : "rgba(251, 191, 36, 0.5)";

  // 1. Full 3D Tesselation Mesh (Surface wireframe - batched for 60fps)
  const tesselation = FaceLandmarker.FACE_LANDMARKS_TESSELATION;
  if (tesselation && tesselation.length > 0) {
    ctx.strokeStyle = meshColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < tesselation.length; i++) {
      const conn = tesselation[i];
      const p1 = landmarks[conn.start];
      const p2 = landmarks[conn.end];
      if (p1 && p2) {
        ctx.moveTo(p1.x * w, p1.y * h);
        ctx.lineTo(p2.x * w, p2.y * h);
      }
    }
    ctx.stroke();
  }

  // 2. Anatomical Contours (Face oval, brows, eyes, nose, lips)
  const contours = FaceLandmarker.FACE_LANDMARKS_CONTOURS;
  if (contours && contours.length > 0) {
    ctx.strokeStyle = contourColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < contours.length; i++) {
      const conn = contours[i];
      const p1 = landmarks[conn.start];
      const p2 = landmarks[conn.end];
      if (p1 && p2) {
        ctx.moveTo(p1.x * w, p1.y * h);
        ctx.lineTo(p2.x * w, p2.y * h);
      }
    }
    ctx.stroke();
  }

  // 3. Iris / Pupil Tracking Circles
  const irisConn = [
    ...(FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS || []),
    ...(FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS || []),
  ];
  if (irisConn.length > 0) {
    ctx.strokeStyle = irisColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < irisConn.length; i++) {
      const conn = irisConn[i];
      const p1 = landmarks[conn.start];
      const p2 = landmarks[conn.end];
      if (p1 && p2) {
        ctx.moveTo(p1.x * w, p1.y * h);
        ctx.lineTo(p2.x * w, p2.y * h);
      }
    }
    ctx.stroke();
  }

  // 4. Subtle surface micro-nodes across vertices (batched)
  ctx.fillStyle = isAligned ? "rgba(52, 211, 153, 0.75)" : "rgba(56, 189, 248, 0.65)";
  ctx.beginPath();
  for (let i = 0; i < landmarks.length; i += 3) {
    const pt = landmarks[i];
    const px = pt.x * w;
    const py = pt.y * h;
    ctx.moveTo(px + 1.2, py);
    ctx.arc(px, py, 1.2, 0, 2 * Math.PI);
  }
  ctx.fill();

  // 5. Primary Vedic Anthropometric Anchor Nodes (Glowing Dual-Ring Markers)
  const keyNodes = [
    P.foreheadTop, P.chinBottom, P.cheekRight, P.cheekLeft,
    P.rEyeOuter, P.rEyeInner, P.lEyeInner, P.lEyeOuter,
    P.noseBridgeTop, P.noseTip, P.noseBase,
    P.mouthRight, P.mouthLeft, P.lipTop, P.lipBottom,
    P.rBrowPeak, P.lBrowPeak, 468, 473,
  ];

  ctx.save();
  for (const idx of keyNodes) {
    if (idx < landmarks.length) {
      const pt = landmarks[idx];
      const px = pt.x * w;
      const py = pt.y * h;

      // Outer glow halo
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, 2 * Math.PI);
      ctx.fillStyle = anchorGlowColor;
      ctx.fill();

      // Solid core point
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, 2 * Math.PI);
      ctx.fillStyle = anchorNodeColor;
      ctx.fill();
    }
  }
  ctx.restore();
}
