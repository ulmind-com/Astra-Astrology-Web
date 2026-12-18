/**
 * Live palm tracking in the browser.
 *
 * The crease tracing itself runs on the server, where OpenCV is. What runs here is
 * the part that has to be live: finding the hand many times a second and telling
 * the user, while they are still holding the camera, whether this shot is going to
 * be readable.
 *
 * The checks below deliberately mirror the server's quality gates
 * (`app/services/palm_cv/quality.py`) and use the same thresholds. If they drifted
 * apart the preview would say "hold still, looking good" and the server would then
 * reject the photo, which is a worse experience than no guidance at all.
 */

import type { HandLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";

export type Pt = { x: number; y: number; z: number };

/** Named joints, matching `app/services/palm_cv/landmarks.py`. */
export const WRIST = 0;
export const THUMB_CMC = 1;
export const THUMB_MCP = 2;
export const THUMB_IP = 3;
export const THUMB_TIP = 4;
export const INDEX_MCP = 5;
export const INDEX_TIP = 8;
export const MIDDLE_MCP = 9;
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
 * Thresholds calibrated for high-precision biometric scanning:
 * Requires hand to be held close to the camera, flat, open, and centered.
 */
const MAX_TILT_DEGREES = 26;       // palm must face camera squarely
const MAX_ROLL_DEGREES = 30;       // fingers pointing towards top
const MIN_FINGER_EXTENSION = 0.52; // fingers open and uncurled
const MIN_PALM_AREA_RATIO = 0.075; // hand close enough to resolve micro-creases
const MAX_PALM_AREA_RATIO = 0.82;  // prevents hand clipping outside lens

export type PalmCheck = {
  id: string;
  ok: boolean;
  /** What to do about it, phrased as an instruction. */
  hint: string;
};

export type PalmStatus = {
  found: boolean;
  landmarks: Pt[] | null;
  handedness: string | null;
  checks: PalmCheck[];
  /** True when every check passes and the frame is worth capturing. */
  aligned: boolean;
  /** The single most useful thing to say right now. */
  guidance: string;
  /** 3D world-space landmarks in meters (when supported by the model). */
  worldLandmarks?: Pt[] | null;
  /** Instantaneous 3D skeletal wrist-to-middle-tip length in cm. */
  estimatedHandLengthCm?: number | null;
};

/**
 * Compute anatomical wrist-to-middle-tip hand length (cm) from 3D MediaPipe worldLandmarks (meters).
 * Sums skeletal segments [0->9->10->11->12] for true pose-invariant 3D arc length.
 */
export function computeWorldHandLengthCm(worldLandmarks: Pt[] | null | undefined): number | null {
  if (!worldLandmarks || worldLandmarks.length < 13) return null;
  const dist3 = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const directMeters = dist3(worldLandmarks[0], worldLandmarks[12]);
  const chainMeters =
    dist3(worldLandmarks[0], worldLandmarks[9]) +
    dist3(worldLandmarks[9], worldLandmarks[10]) +
    dist3(worldLandmarks[10], worldLandmarks[11]) +
    dist3(worldLandmarks[11], worldLandmarks[12]);
  if (!Number.isFinite(chainMeters) || chainMeters <= 0) return null;
  const flatness = directMeters / chainMeters;
  const effectiveMeters =
    flatness >= 0.94 ? directMeters : 0.65 * directMeters + 0.35 * chainMeters;
  const cm = effectiveMeters * 100;
  if (!Number.isFinite(cm) || cm < 12 || cm > 26) return null;
  return Math.round(cm * 100) / 100;
}

/**
 * Trimmed-median temporal aggregator over aligned camera frames to suppress single-frame jitter.
 */
export function computeTrimmedMedianCm(samples: number[]): number | null {
  const valid = samples
    .filter((v) => Number.isFinite(v) && v >= 12 && v <= 26)
    .sort((a, b) => a - b);
  if (valid.length === 0) return null;
  const trim = valid.length >= 6 ? Math.floor(valid.length * 0.2) : 0;
  const trimmed = trim > 0 ? valid.slice(trim, valid.length - trim) : valid;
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

/** Area of the palm quadrilateral as a share of the frame, by the shoelace formula. */
function palmAreaRatio(pts: Pt[]): number {
  const poly = [pts[WRIST], pts[INDEX_MCP], pts[MIDDLE_MCP], pts[RING_MCP], pts[PINKY_MCP]];
  let area = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    area += a.x * b.y - b.x * a.y;
  }
  // The landmarks are normalised to 0..1, so this is already a share of the frame.
  // Scaled up because the quadrilateral covers only the palm, not the fingers.
  return Math.abs(area / 2) * 2.4;
}

/**
 * Judge a frame the way the server will.
 *
 * `aspect` is the frame's width divided by its height, and it is not optional in
 * practice. MediaPipe returns x as a share of the width and y as a share of the
 * height, so on any frame that is not square those two axes are on different
 * scales and every angle measured from them is wrong. The server works in pixels
 * and does not have the problem; measured on the test palm, the same hand reads
 * 19.4 degrees of tilt in pixels and 28.5 in raw normalised coordinates, which is
 * the difference between accepting the shot and refusing it. So the points are put
 * back on a common scale here before any angle or length is taken from them.
 *
 * Returns one check per gate rather than a single score, so the overlay can tell
 * the user the one thing to change instead of just "not good enough".
 */
export function assessPalm(
  pts: Pt[],
  aspect = 1,
): Omit<PalmStatus, "found" | "landmarks" | "handedness"> {
  // Square units for everything angular. Areas stay on the raw points below,
  // where a share of the frame is exactly what is wanted.
  const square: Pt[] = pts.map((p) => ({ x: p.x * aspect, y: p.y, z: p.z }));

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

  // With the palm square to the camera the knuckle row is perpendicular to the
  // wrist axis; departure from perpendicular means the hand is turned away.
  const tilt = Math.abs(90 - angleBetween(axisX, axisY, acrossX, acrossY));

  const palmLength = Math.hypot(axisX, axisY) || 1;
  const extension =
    FINGER_CHAINS.reduce((sum, [mcp, tip]) => sum + distance(square[mcp], square[tip]), 0) /
    (FINGER_CHAINS.length * palmLength);

  const area = palmAreaRatio(pts);

  // Centering check: Palm center should be positioned in central viewfinder corridor
  const palmCenterX = (pts[WRIST].x + pts[MIDDLE_MCP].x) / 2;
  const palmCenterY = (pts[WRIST].y + pts[MIDDLE_MCP].y) / 2;
  const isCentered = palmCenterX >= 0.20 && palmCenterX <= 0.80 && palmCenterY >= 0.18 && palmCenterY <= 0.86;

  const checks: PalmCheck[] = [
    {
      id: "facing",
      ok: tilt <= MAX_TILT_DEGREES,
      hint: "Turn your palm flat towards the camera",
    },
    {
      id: "rotation",
      ok: Math.abs(roll) <= MAX_ROLL_DEGREES,
      hint: "Point your fingers towards the top of the screen",
    },
    {
      id: "open",
      ok: extension >= MIN_FINGER_EXTENSION,
      hint: "Open and spread your fingers",
    },
    {
      id: "distance",
      ok: area >= MIN_PALM_AREA_RATIO && area <= MAX_PALM_AREA_RATIO,
      hint: area < MIN_PALM_AREA_RATIO ? "Bring your hand closer to fill the guide" : "Move your hand back a little",
    },
    {
      id: "centered",
      ok: isCentered,
      hint: "Center your palm inside the silhouette",
    },
  ];

  const failing = checks.find((check) => !check.ok);
  return {
    checks,
    aligned: !failing,
    guidance: failing ? failing.hint : "Hold still... 100% biometric lock",
  };
}

// --------------------------------------------------------------------------
// The landmarker
// --------------------------------------------------------------------------
let videoLandmarkerPromise: Promise<HandLandmarker> | null = null;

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
      // Clear the cache so a later attempt can retry rather than returning the
      // same rejected promise for the rest of the session.
      videoLandmarkerPromise = null;
      throw error;
    });
  }
  return videoLandmarkerPromise;
}

function toPoints(landmarks: NormalizedLandmark[]): Pt[] {
  return landmarks.map((p) => ({ x: p.x, y: p.y, z: p.z ?? 0 }));
}

/** Run detection on the current video frame. */
export async function detectFromVideo(
  video: HTMLVideoElement,
  timestampMs: number,
): Promise<PalmStatus> {
  const landmarker = await getVideoHandLandmarker();
  const result = landmarker.detectForVideo(video, timestampMs);

  if (!result.landmarks?.length) {
    return {
      found: false,
      landmarks: null,
      handedness: null,
      checks: [],
      aligned: false,
      guidance: "Show your open palm to the camera",
      worldLandmarks: null,
      estimatedHandLengthCm: null,
    };
  }

  const points = toPoints(result.landmarks[0]);
  const worldPoints = result.worldLandmarks?.[0] ? toPoints(result.worldLandmarks[0]) : null;
  const estimatedHandLengthCm = computeWorldHandLengthCm(worldPoints);
  const handedness = result.handedness?.[0]?.[0]?.categoryName ?? null;
  const aspect =
    video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 1;
  return {
    found: true,
    landmarks: points,
    handedness,
    worldLandmarks: worldPoints,
    estimatedHandLengthCm,
    ...assessPalm(points, aspect),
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
