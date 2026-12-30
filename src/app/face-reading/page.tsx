"use client";

/**
 * Robust MediaPipe + OpenCV Facial Scanning System (Stages A through H).
 *
 * Provides real-time camera alignment guidance, live laser scanline, hold countdown,
 * instant OpenCV + MediaPipe 3D biometric scanning, visual landmark mesh overlay,
 * Tri-Zone timeline analysis (0-28, 28-50, 50+ yrs), Pancha Mahabhuta & Mahapurusha,
 * Kundli-Face synchronization, and multi-language
 * Vedic Samudrik Shastra interpretation (English, বাংলা, हिंदी).
 */

import { useMutation, useQuery } from "@tanstack/react-query";
import { KundliDateInput, KundliTimeInput } from "@/components/astrology/birth-datetime-inputs";
import {
  Activity,
  AlertTriangle,
  Award,
  BookOpen,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Crosshair,
  Download,
  Eye,
  Flame,
  Globe,
  Heart,
  Info,
  Layers,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Sliders,
  Sparkles,
  Upload,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  Zap,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Alert, Button, LoadingBlock } from "@/components/ui";
import { faceReadingApi } from "@/lib/api";
import { FeaturePdfButton } from "@/components/reports/feature-pdf-button";
import { endpoints } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/client";
import {
  captureBestSharpFaceFrame,
  detectFromVideo,
  drawLiveFaceMesh,
  FaceStabilityTracker,
  type LiveFaceStatus,
} from "@/lib/face-measure";
import { SteadyHold } from "@/lib/steady-hold";
import {
  type FaceReadingLanguage,
  I18N_UI,
  translateReadingSection,
} from "@/lib/face-reading-i18n";
import { cn, createSafeObjectUrl, readBlobAsDataUrl } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import type { CoupleMatchResult, FaceReading, FaceScanResponse, MoleReading } from "@/types";
import { BirthPlaceField, type SelectedPlace } from "@/components/astrology/birth-place-field";
import { NameVibrationCard } from "@/components/astro/name-vibration-card";
import { AtAGlance, digits, ElementsInWords, LifeByTopic, PlanetsOnFace } from "@/components/face-reading/face-details";
import { MolesView } from "@/components/face-reading/moles-view";
import {
  AgeRegions,
  BodyMap,
  MeasuredTraits,
  mirrorInsights,
  own,
  SelfQuestions,
  type SelfAnswers,
} from "@/components/face-reading/face-course";

type Stage = "intro" | "measuring" | "reading" | "rejected";
type ReadingTab =
  | "features"
  | "life"
  | "planets"
  | "self"
  | "body"
  | "trizone"
  | "timeline100"
  | "ayurveda"
  | "moles"
  | "couple"
  | "mahabhuta"
  | "kundlisync"
  | "forehead"
  | "remedies";

/** Target detection interval (ms) — ~16 fps, smooth and CPU-light. */
const DETECT_INTERVAL_MS = 60;

export default function FaceReadingPage() {
  const { isSignedIn, user } = useAuth();
  const [stage, setStage] = React.useState<Stage>("intro");
  const [scanResult, setScanResult] = React.useState<FaceScanResponse | null>(null);
  const [reading, setReading] = React.useState<FaceReading | null>(null);
  const [rejectedInfo, setRejectedInfo] = React.useState<{ issues: string[]; message?: string | null } | null>(null);
  const { language, setLanguage } = useLanguage();

  const accountDisplayName = React.useMemo(
    () => (user?.full_name || user?.first_name || "").trim(),
    [user?.full_name, user?.first_name],
  );
  const nameAutoSeededRef = React.useRef(false);
  const [subjectName, setSubjectName] = React.useState("");
  // Mole readings differ for men and women, so it is asked before scanning.
  const [subjectGender, setSubjectGender] = React.useState<"male" | "female" | null>(null);
  // The scanned photo, kept in memory only, for the mole confirmation step.
  const [scanPhoto, setScanPhoto] = React.useState<{ url: string; source: "camera" | "upload" } | null>(null);
  React.useEffect(() => {
    return () => {
      if (scanPhoto) URL.revokeObjectURL(scanPhoto.url);
    };
  }, [scanPhoto]);

  React.useEffect(() => {
    if (!nameAutoSeededRef.current && accountDisplayName) {
      setSubjectName((prev) => prev || accountDisplayName);
      nameAutoSeededRef.current = true;
    }
  }, [accountDisplayName]);

  // Optional Kundli-Face Synchronization State
  const [birthDetails, setBirthDetails] = React.useState<{
    dob: string;
    tob: string;
    pob: string;
    lat: number;
    lon: number;
    tz: number;
    timezone_name: string | null;
  }>({
    dob: "",
    tob: "",
    pob: "",
    lat: 0,
    lon: 0,
    tz: 5.5,
    timezone_name: null,
  });
  const [enableKundliSync, setEnableKundliSync] = React.useState(false);

  const ui = I18N_UI[language];

  const { data: availability, isLoading } = useQuery({
    queryKey: ["face-reading", "availability"],
    queryFn: () => faceReadingApi.availability(),
    enabled: isSignedIn,
  });

  const scanMutation = useMutation({
    mutationFn: ({ image, birthDetails }: { image: File | Blob | string; birthDetails?: Record<string, any> }) =>
      faceReadingApi.scan(image, birthDetails),
    onSuccess: (result) => {
      if (result.status === "REJECTED") {
        setRejectedInfo({
          issues: result.warnings && result.warnings.length > 0
            ? result.warnings
            : ["Image quality did not meet facial scanning standards."],
          message: result.error_message || "Could not detect a clear frontal face suitable for scanning.",
        });
        setStage("rejected");
        return;
      }
      setScanResult(result);
      if (result.reading) {
        setReading(result.reading);
      }
      setStage("reading");
    },
    onError: (e: ApiError) => {
      toast.error(e.message || "Face scanning failed. Please try again.");
      setStage("intro");
    },
  });

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <header className="text-center">
          <span className="medallion mx-auto flex size-16 items-center justify-center rounded-full shadow-glow">
            <ScanFace className="size-8 text-brand-900" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight text-ink-950">
            {ui.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground text-sm leading-relaxed">
            {ui.subtitle}
          </p>

          {/* Language Selector Bar */}
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-cream-200/80 p-1.5 border border-ink-900/10 shadow-sm backdrop-blur-sm">
            <span className="text-[11px] font-medium text-ink-700 pl-2 pr-1 flex items-center gap-1">
              <Globe className="size-3.5 text-brand-800" />
              {ui.langLabel}:
            </span>
            {(["bn", "hi", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLanguage(l)}
                className={cn(
                  "inline-flex min-h-9 items-center justify-center rounded-full px-3 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer",
                  language === l
                    ? "bg-white text-ink-950 shadow-sm border border-brand-300"
                    : "text-ink-700/80 hover:text-ink-950 hover:bg-white/50",
                )}
              >
                {l === "bn" ? "বাংলা" : l === "hi" ? "हिंदी" : "English"}
              </button>
            ))}
          </div>
        </header>

        {!isSignedIn ? (
          <div className="card-surface mt-8 p-8 text-center">
            <p className="text-muted-foreground">
              {language === "bn"
                ? "আপনার মুখাবয়ব বিশ্লেষণের জন্য সাইন ইন করুন।"
                : language === "hi"
                ? "मुखाकृति विश्लेषण के लिए कृपया साइन इन करें।"
                : "Sign in to have your face read."}
            </p>
            <Link href="/login?next=/face-reading" className="mt-5 inline-block">
              <Button>
                {language === "bn" ? "সাইন ইন করুন" : language === "hi" ? "साइन इन करें" : "Sign in"}
              </Button>
            </Link>
          </div>
        ) : isLoading ? (
          <LoadingBlock />
        ) : !availability?.enabled ? (
          <Alert tone="info" className="mt-8">
            {language === "bn"
              ? "মুখাবয়ব বিশ্লেষণ বর্তমানে উপলব্ধ নেই।"
              : language === "hi"
              ? "मुखाकृति विश्लेषण वर्तमान में उपलब्ध नहीं है।"
              : "Face reading is not available at the moment."}
          </Alert>
        ) : stage === "reading" && reading ? (
          <Reading
            reading={reading}
            scanResult={scanResult}
            language={language}
            photoUrl={scanPhoto?.url ?? null}
            photoSource={scanPhoto?.source ?? null}
            onAgain={() => {
              setReading(null);
              setScanResult(null);
              setScanPhoto(null);
              setStage("intro");
            }}
          />
        ) : stage === "rejected" && rejectedInfo ? (
          <RejectedView
            language={language}
            issues={rejectedInfo.issues}
            message={rejectedInfo.message}
            onRetry={() => {
              setRejectedInfo(null);
              setStage("intro");
            }}
          />
        ) : stage === "measuring" || scanMutation.isPending ? (
          <MeasuringView language={language} />
        ) : (
          <Capture
            language={language}
            coins={availability.coins}
            canAfford={availability.can_afford}
            balance={availability.balance_coins}
            busy={scanMutation.isPending}
            subjectName={subjectName}
            setSubjectName={setSubjectName}
            subjectGender={subjectGender}
            setSubjectGender={setSubjectGender}
            accountName={accountDisplayName}
            birthDetails={birthDetails}
            setBirthDetails={setBirthDetails}
            enableKundliSync={enableKundliSync}
            setEnableKundliSync={setEnableKundliSync}
            onMeasuring={() => setStage("measuring")}
            onScanImage={async (img, bDetails) => {
              const url =
                createSafeObjectUrl(img) ??
                (img instanceof Blob ? await readBlobAsDataUrl(img).catch(() => "") : "");
              if (url) {
                setScanPhoto({
                  url,
                  source: img instanceof File ? "upload" : "camera",
                });
              }
              scanMutation.mutate({ image: img, birthDetails: bDetails });
            }}
          />
        )}
      </main>
      <SiteFooter />
    </>
  );
}

/* --------------------------------------------------------------- capture */
function Capture({
  language,
  coins,
  canAfford,
  balance,
  busy,
  subjectName,
  setSubjectName,
  subjectGender,
  setSubjectGender,
  accountName,
  birthDetails,
  setBirthDetails,
  enableKundliSync,
  setEnableKundliSync,
  onMeasuring,
  onScanImage,
}: {
  language: FaceReadingLanguage;
  coins: number;
  canAfford: boolean;
  balance: number;
  busy: boolean;
  subjectName: string;
  setSubjectName: React.Dispatch<React.SetStateAction<string>>;
  subjectGender: "male" | "female" | null;
  setSubjectGender: React.Dispatch<React.SetStateAction<"male" | "female" | null>>;
  accountName: string;
  birthDetails: { dob: string; tob: string; pob: string; lat: number; lon: number; tz: number; timezone_name: string | null };
  setBirthDetails: React.Dispatch<React.SetStateAction<{ dob: string; tob: string; pob: string; lat: number; lon: number; tz: number; timezone_name: string | null }>>;
  enableKundliSync: boolean;
  setEnableKundliSync: React.Dispatch<React.SetStateAction<boolean>>;
  onMeasuring: () => void;
  onScanImage: (fileOrBlob: File | Blob, birthDetails?: Record<string, any>) => void;
}) {
  const ui = I18N_UI[language];

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const nameBoxRef = React.useRef<HTMLDivElement>(null);
  const nameInputRef = React.useRef<HTMLInputElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const animFrameRef = React.useRef<number>(0);
  const capturingRef = React.useRef(false);
  const autoStartedRef = React.useRef(false);

  const [live, setLive] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [nameError, setNameError] = React.useState(false);
  const [modelLoading, setModelLoading] = React.useState(false);
  const [flashActive, setFlashActive] = React.useState(false);

  const [genderError, setGenderError] = React.useState(false);
  const validateSeekerName = React.useCallback((): string | null => {
    const cleaned = subjectName.trim();
    if (cleaned && !subjectGender) {
      setGenderError(true);
      nameBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error(
        language === "bn"
          ? "তিল বিচারের জন্য পুরুষ না নারী তা বেছে নিন।"
          : language === "hi"
          ? "तिल विचार के लिए पुरुष या स्त्री चुनें।"
          : "Choose man or woman: mole readings differ for each.",
      );
      return null;
    }
    if (cleaned && enableKundliSync && (!birthDetails.dob || !birthDetails.tob || !birthDetails.pob)) {
      nameBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      toast.error(
        language === "bn"
          ? "কুণ্ডলী মেলাতে জন্ম তারিখ, সঠিক জন্ম সময় ও জন্মস্থান দিন, অথবা কুণ্ডলী মেলানো বন্ধ করুন।"
          : language === "hi"
          ? "कुंडली मिलान के लिए जन्म तिथि, सही जन्म समय और जन्म स्थान दें, या कुंडली मिलान बंद करें।"
          : "For Kundli sync, enter the birth date, exact birth time and birth place, or turn Kundli sync off.",
      );
      return null;
    }
    if (cleaned) {
      setNameError(false);
      return cleaned;
    }
    setNameError(true);
    nameBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => nameInputRef.current?.focus(), 120);
    toast.error(
      language === "bn"
        ? "নামের কম্পন ও সঠিক সামুদ্রিক বিচারের জন্য অনুগ্রহ করে যার মুখ স্ক্যান করছেন তার নাম লিখুন।"
        : language === "hi"
        ? "सटीक विश्लेषण के लिए कृपया जिसका चेहरा स्कैन कर रहे हैं उसका नाम दर्ज करें।"
        : "Please enter the person's Name before scanning for Name Vibration & Samudrika insight.",
    );
    return null;
  }, [subjectName, subjectGender, language, enableKundliSync, birthDetails]);

  const buildScanMetadata = React.useCallback(
    (cleanedName: string) =>
      enableKundliSync
        ? { ...birthDetails, name: cleanedName, language, gender: subjectGender }
        : { name: cleanedName, language, gender: subjectGender },
    [enableKundliSync, birthDetails, language, subjectGender],
  );

  // Real-time feedback state
  const [faceStatus, setFaceStatus] = React.useState<LiveFaceStatus | null>(null);

  // The scan button arms the hold; the photo is taken only after the face has
  // stayed square-on, sharp and still for three seconds. The camera opens by
  // itself with the page, so holding still alone must never spend coins.
  const [armed, setArmed] = React.useState(false);
  const [hold, setHold] = React.useState<{ seconds: number; progress: number } | null>(null);
  const armedRef = React.useRef(false);
  const holdRef = React.useRef(new SteadyHold());
  const trackerRef = React.useRef(new FaceStabilityTracker());
  const statusRef = React.useRef<LiveFaceStatus | null>(null);
  const captureRef = React.useRef<() => Promise<void>>(async () => {});
  // Each camera session gets its own number, so a loop or a slow permission
  // prompt left over from an earlier one can tell it has been replaced.
  const sessionRef = React.useRef(0);

  const disarm = React.useCallback(() => {
    armedRef.current = false;
    holdRef.current.reset();
    setArmed(false);
    setHold(null);
  }, []);

  const stopCamera = React.useCallback(() => {
    sessionRef.current += 1;
    disarm();
    trackerRef.current.reset();
    statusRef.current = null;
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = 0;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    capturingRef.current = false;
    setLive(false);
    setFaceStatus(null);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [disarm]);

  React.useEffect(
    () => () => {
      autoStartedRef.current = false;
      stopCamera();
    },
    [stopCamera],
  );

  const armScan = React.useCallback(() => {
    if (capturingRef.current) return;
    if (coins > 0 && !canAfford) return;
    if (!validateSeekerName()) return;
    holdRef.current.reset();
    armedRef.current = true;
    setHold(null);
    setArmed(true);
    // The name and gender boxes sit below the camera; bring the face back into view.
    videoRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [coins, canAfford, validateSeekerName]);

  // Takes the photo once the hold completes; only the detection loop calls this.
  const doCapture = React.useCallback(async () => {
    const video = videoRef.current;
    if (!video || capturingRef.current) return;
    const validName = coins > 0 && !canAfford ? null : validateSeekerName();
    if (!validName) {
      disarm();
      return;
    }
    capturingRef.current = true;
    const session = sessionRef.current;

    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 260);

    try {
      const blob = await captureBestSharpFaceFrame(video, statusRef.current?.bbox ?? null);
      // Stopped while the frames were being taken: the person changed their mind.
      if (session !== sessionRef.current) return;
      onMeasuring();
      stopCamera();
      onScanImage(blob, buildScanMetadata(validName));
    } catch (err) {
      if (session !== sessionRef.current) return;
      capturingRef.current = false;
      disarm();
      toast.error(err instanceof Error ? err.message : "Failed to capture video frame.");
    }
  }, [coins, canAfford, validateSeekerName, disarm, onMeasuring, stopCamera, onScanImage, buildScanMetadata]);

  React.useEffect(() => {
    captureRef.current = doCapture;
  }, [doCapture]);

  // Real-time alignment & 3D facial mesh rendering loop
  const runDetectionLoop = React.useCallback((session: number) => {
    let lastDetect = 0;

    const loop = async () => {
      if (session !== sessionRef.current) return;
      if (!videoRef.current || capturingRef.current || videoRef.current.readyState < 2) {
        animFrameRef.current = requestAnimationFrame(loop);
        return;
      }

      const now = performance.now();
      if (now - lastDetect < DETECT_INTERVAL_MS) {
        animFrameRef.current = requestAnimationFrame(loop);
        return;
      }
      lastDetect = now;

      try {
        const status = await detectFromVideo(videoRef.current, now, trackerRef.current);
        if (session !== sessionRef.current) return;

        statusRef.current = status;
        setFaceStatus(status);

        if (armedRef.current && !capturingRef.current) {
          const state = holdRef.current.update(status.ready, now);
          setHold((prev) => {
            if (state.secondsLeft === null) return null;
            return prev?.seconds === state.secondsLeft && prev.progress === state.progress
              ? prev
              : { seconds: state.secondsLeft, progress: state.progress };
          });
          if (state.done) void captureRef.current();
        }

        // Continuously render 3D facial mesh markings on the mirrored canvas
        if (canvasRef.current && videoRef.current) {
          const vW = videoRef.current.videoWidth || 640;
          const vH = videoRef.current.videoHeight || 480;
          if (canvasRef.current.width !== vW || canvasRef.current.height !== vH) {
            canvasRef.current.width = vW;
            canvasRef.current.height = vH;
          }

          if (status.landmarks) {
            await drawLiveFaceMesh(canvasRef.current, status.landmarks, status.ready);
          } else {
            const ctx = canvasRef.current.getContext("2d");
            ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          }
        }
      } catch {
        // Skip occasional frame glitch
      }

      if (session !== sessionRef.current) return;
      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
  }, []);

  const startCamera = React.useCallback(async () => {
    setError(null);
    const session = ++sessionRef.current;
    try {
      setModelLoading(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      if (session !== sessionRef.current) {
        // Left the page while the permission prompt was open.
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setLive(true);
      runDetectionLoop(session);
    } catch {
      if (session !== sessionRef.current) return;
      setError(
        language === "bn"
          ? "ক্যামেরা এক্সেস করা যায়নি। অনুগ্রহ করে ব্রাউজারে ক্যামেরা পারমিশন দিন, অথবা নিচে ছবি আপলোড করুন।"
          : language === "hi"
          ? "कैमरा ऐक्सेस नहीं हो सका। कृपया ब्राउज़र में कैमरा अनुमति दें, या नीचे फोटो अपलोड करें।"
          : "Could not access camera. Please allow camera permission in your browser, or upload a photo below.",
      );
    } finally {
      setModelLoading(false);
    }
  }, [language, runDetectionLoop]);

  // Auto-start camera when the page opens so user sees live face & 3D markings immediately
  React.useEffect(() => {
    if (!autoStartedRef.current) {
      autoStartedRef.current = true;
      startCamera();
    }
  }, [startCamera]);

  function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const validName = validateSeekerName();
    if (!validName) {
      event.target.value = "";
      return;
    }
    setError(null);
    onMeasuring();
    stopCamera();
    onScanImage(file, buildScanMetadata(validName));
    event.target.value = "";
  }

  // Visual state derived from live feedback
  const isReady = Boolean(faceStatus?.ready);

  return (
    <div className="card-surface mt-6 sm:mt-8 space-y-5 sm:space-y-6 p-4 sm:p-8 rounded-2xl border border-ink-900/10 shadow-soft">
      {error && (
        <Alert tone="error" className="text-left">
          {error}
        </Alert>
      )}

      {/* Camera Live View or Idle Placeholder */}
      <div className="relative mx-auto aspect-[3/4] sm:aspect-[4/3] max-w-sm sm:max-w-md overflow-hidden rounded-2xl bg-ink-950 border-2 border-ink-900/20 shadow-inner">
        {/* Flash overlay */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 z-30 bg-white transition-opacity duration-200",
            flashActive ? "opacity-95" : "opacity-0",
          )}
        />

        <video
          ref={videoRef}
          playsInline
          muted
          className={cn(
            "size-full object-cover transition-opacity duration-300 -scale-x-100",
            live ? "opacity-100" : "opacity-0",
          )}
        />

        {/* Live 3D Facial Mesh & Biometric Wireframe Canvas */}
        <canvas
          ref={canvasRef}
          className={cn(
            "pointer-events-none absolute inset-0 size-full object-cover -scale-x-100 z-[15] transition-opacity duration-200",
            live ? "opacity-100" : "opacity-0",
          )}
        />

        {/* Biometric Laser Scanline Animation */}
        {live && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            <div className="laser-scanline" />
          </div>
        )}

        {/* Biometric Alignment Oval Overlay */}
        {live && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center p-4">
            <div
              className={cn(
                "relative aspect-[3/4] w-44 sm:w-48 rounded-[50%] border-2 transition-all duration-300",
                isReady
                  ? "border-emerald-400 shadow-[0_0_25px_rgba(52,211,153,0.55)] scale-[1.02]"
                  : faceStatus?.detected
                  ? "border-amber-400/90 shadow-[0_0_15px_rgba(251,191,36,0.35)]"
                  : "border-white/40 border-dashed",
              )}
            >
              {/* Fills around the oval as the three-second hold runs */}
              {hold && (
                <svg
                  viewBox="0 0 75 100"
                  aria-hidden
                  className="absolute -inset-1.5 size-[calc(100%+0.75rem)] overflow-visible"
                >
                  <ellipse
                    cx="37.5"
                    cy="50"
                    rx="37"
                    ry="49.5"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray="100"
                    strokeDashoffset={100 - hold.progress}
                    className="transition-[stroke-dashoffset] duration-100 ease-linear"
                  />
                </svg>
              )}
              {hold && (
                <span
                  aria-hidden
                  className="absolute inset-0 flex items-center justify-center text-6xl font-black tabular-nums text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
                >
                  {hold.seconds}
                </span>
              )}
              {/* Corner crosshairs */}
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-white/70" />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-white/70" />
              <span className="absolute top-1/2 -left-1 -translate-y-1/2 h-6 w-0.5 bg-white/70" />
              <span className="absolute top-1/2 -right-1 -translate-y-1/2 h-6 w-0.5 bg-white/70" />
            </div>

            {/* Live Alignment Feedback Pill */}
            <div className="mt-4 px-3.5 py-1.5 rounded-full backdrop-blur-md text-xs font-semibold tracking-wide transition-all duration-300 shadow-md">
              {!faceStatus ? (
                <span className="text-white/80 bg-black/60 px-3 py-1 rounded-full border border-white/20">
                  {ui.cameraStarting}
                </span>
              ) : hold ? (
                <span className="text-emerald-200 bg-emerald-950/70 px-3.5 py-1 rounded-full border border-emerald-400/30">
                  {ui.holdSteady} {hold.seconds}
                </span>
              ) : isReady ? (
                <span className="text-emerald-200 bg-emerald-950/70 px-3.5 py-1 rounded-full border border-emerald-400/30 flex items-center gap-1.5">
                  <UserCheck className="size-3.5 text-emerald-400" />
                  {armed ? ui.alignedHold : ui.alignedReady}
                </span>
              ) : (
                <span className="text-amber-200 bg-amber-950/70 px-3 py-1 rounded-full border border-amber-400/30">
                  {faceStatus.hint ? ui[faceStatus.hint] : ui.centerFace}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Camera Idle Placeholder */}
        {!live && (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center text-cream-200">
            <span className="rounded-full bg-white/10 p-4 backdrop-blur-sm">
              {modelLoading ? (
                <Loader2 className="size-8 text-amber-400 animate-spin" />
              ) : (
                <Camera className="size-8 text-cream-100" />
              )}
            </span>
            <p className="max-w-xs text-xs text-cream-200/80 leading-relaxed">
              {modelLoading ? ui.cameraStarting : ui.cameraReady}
            </p>
          </div>
        )}
      </div>

      {/* Primary Subject Name Card (Family & Individual Scanning Support) */}
      <div
        ref={nameBoxRef}
        className={cn(
          "rounded-xl border p-4 text-left space-y-2.5 shadow-xs transition-colors",
          nameError
            ? "border-rose-400 bg-rose-50/40 ring-1 ring-rose-300"
            : "border-brand-500/25 bg-gradient-to-r from-amber-50/60 via-white to-cream-50/60",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-brand-500/20 text-brand-900">
              <Users className="size-4" />
            </span>
            <div>
              <label
                htmlFor="face-seeker-name"
                className="text-xs font-bold text-ink-950 block"
              >
                {language === "bn"
                  ? "যার মুখ স্ক্যান করছেন তার নাম *"
                  : language === "hi"
                  ? "जिसका चेहरा स्कैन कर रहे हैं उसका नाम *"
                  : "Person's Full Name *"}
              </label>
              <span className="text-[11px] text-muted-foreground block">
                {language === "bn"
                  ? "নিজের অথবা পরিবারের কারও নাম দিন — নাম কম্পন ও সামুদ্রিক রিপোর্ট এই নামেই তৈরি হবে"
                  : language === "hi"
                  ? "अपना या परिवार के किसी सदस्य का नाम दर्ज करें — नाम कंपन व रिपोर्ट इसी नाम पर बनेगी"
                  : "Enter your name or a family member's name — Name Vibration & Archetype insight will be tailored for them"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {accountName && subjectName.trim() !== accountName && (
              <button
                type="button"
                onClick={() => {
                  setSubjectName(accountName);
                  if (nameError) setNameError(false);
                }}
                className="rounded-full border border-brand-300 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900 transition-colors cursor-pointer"
              >
                {language === "bn"
                  ? "আমার নিজের নাম"
                  : language === "hi"
                  ? "मेरा नाम उपयोग करें"
                  : "Use My Name"}
              </button>
            )}
            {subjectName.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSubjectName("");
                  setTimeout(() => nameInputRef.current?.focus(), 20);
                }}
                className="rounded-full border border-ink-900/15 bg-white hover:bg-cream-100 px-2.5 py-1 text-[10px] font-bold text-ink-700 transition-colors cursor-pointer"
              >
                {language === "bn"
                  ? "অন্যজনের নাম লিখুন"
                  : language === "hi"
                  ? "नया नाम लिखें"
                  : "Clear / Other Person"}
              </button>
            )}
          </div>
        </div>

        <input
          id="face-seeker-name"
          ref={nameInputRef}
          type="text"
          value={subjectName}
          onChange={(e) => {
            const val = e.target.value;
            setSubjectName(val);
            if (nameError && val.trim()) setNameError(false);
          }}
          placeholder={
            language === "bn"
              ? "যেমন: রাহুল রায় / অনন্যা সেন"
              : language === "hi"
              ? "जैसे: राहुल रॉय / अनन्या सेन"
              : "e.g. Rahul Roy / Ananya Sen"
          }
          className={cn(
            "w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs sm:text-sm font-bold text-ink-950 placeholder:font-medium placeholder:text-muted-foreground/60 focus:outline-none transition-colors",
            nameError
              ? "border-rose-400 focus:border-rose-500"
              : "border-brand-300/60 focus:border-brand-500",
          )}
        />
        {nameError && (
          <p className="text-[11px] font-semibold text-rose-700">
            {language === "bn"
              ? "স্ক্যান করার আগে অনুগ্রহ করে নাম লিখুন (যেমন: রাহুল বা পরিবারের সদস্যের নাম)।"
              : language === "hi"
              ? "स्कैन करने से पहले कृपया नाम दर्ज करें।"
              : "Please enter a name before starting camera capture or uploading a photo."}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1" role="radiogroup" aria-label="Gender">
          <span className="text-[11px] font-semibold text-ink-800">
            {language === "bn" ? "তিল বিচারের জন্য:" : language === "hi" ? "तिल विचार के लिए:" : "For the mole reading:"}
          </span>
          {(["male", "female"] as const).map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={subjectGender === g}
              onClick={() => {
                setSubjectGender(g);
                setGenderError(false);
              }}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                subjectGender === g
                  ? "border-ink-950 bg-ink-950 text-white"
                  : genderError
                  ? "border-rose-400 text-ink-900 hover:bg-rose-50"
                  : "border-ink-900/20 text-ink-900 hover:border-ink-950",
              )}
            >
              {g === "male"
                ? language === "bn" ? "পুরুষ" : language === "hi" ? "पुरुष" : "Man"
                : language === "bn" ? "নারী" : language === "hi" ? "स्त्री" : "Woman"}
            </button>
          ))}
        </div>
      </div>

      {/* Kundli Synchronization Toggle & Configuration */}
      <div className="rounded-xl border border-brand-500/20 bg-gradient-to-r from-cream-100/90 via-white to-brand-50/40 p-4 text-left space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-500/20 text-brand-900 shadow-2xs">
              <Compass className="size-4" />
            </span>
            <div>
              <span className="text-xs font-bold text-ink-950 block">
                {language === "bn"
                  ? "বৈদিক কুণ্ডলী ও লগ্ন সামঞ্জস্য (ঐচ্ছিক)"
                  : language === "hi"
                  ? "वैदिक कुंडली व लग्न संरेखण (वैकल्पिक)"
                  : "Vedic Kundli & Lagna Sync (Optional)"}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {language === "bn"
                  ? "১২টি ভাব, কালপুরুষ নক্ষত্র ও তিল বিচারের সাথে মেলবন্ধন"
                  : language === "hi"
                  ? "12 भाव, कालपुरुष नक्षत्र व तिल विचार के साथ मिलान"
                  : "Synchronize with 12 Bhavas, Kalpurush 10 Nakshatras & Til Vichar"}
              </span>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={enableKundliSync}
              onChange={(e) => setEnableKundliSync(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-10 h-5 bg-ink-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-ink-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-600"></div>
          </label>
        </div>

        {enableKundliSync && (
          <div className="pt-3 border-t border-ink-900/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="block text-[10px] font-bold uppercase text-ink-600 mb-1">
                {language === "bn" ? "জন্ম তারিখ" : language === "hi" ? "जन्म तिथि" : "Birth Date"}
              </label>
              <KundliDateInput
                compact
                value={birthDetails.dob}
                onChange={(v) => setBirthDetails((prev) => ({ ...prev, dob: v }))}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-ink-600 mb-1">
                {language === "bn" ? "জন্ম সময়" : language === "hi" ? "जन्म समय" : "Birth Time"}
              </label>
              <KundliTimeInput
                compact
                showSeconds={false}
                value={birthDetails.tob}
                onChange={(v) => setBirthDetails((prev) => ({ ...prev, tob: v }))}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase text-ink-600 mb-1">
                {language === "bn" ? "জন্মস্থান" : language === "hi" ? "जन्म स्थान" : "Birth Place"}
              </label>
              <BirthPlaceField
                id="face-reading-birth-place"
                value={
                  birthDetails.pob
                    ? {
                        place: birthDetails.pob,
                        displayName: birthDetails.pob,
                        latitude: birthDetails.lat,
                        longitude: birthDetails.lon,
                        timezoneName: birthDetails.timezone_name,
                        timezoneOffset: birthDetails.tz,
                        timezoneLabel: null,
                        timezoneAbbreviation: null,
                        isDst: false,
                      }
                    : null
                }
                onChange={(next: SelectedPlace | null) => {
                  if (!next) {
                    setBirthDetails((prev) => ({ ...prev, pob: "", timezone_name: null }));
                    return;
                  }
                  setBirthDetails((prev) => ({
                    ...prev,
                    pob: next.displayName || next.place,
                    lat: next.latitude,
                    lon: next.longitude,
                    tz: next.timezoneOffset ?? prev.tz,
                    timezone_name: next.timezoneName ?? null,
                  }));
                }}
                birthDate={(() => {
                  const [y, m, d] = (birthDetails.dob || "").split("-").map((v) => parseInt(v, 10));
                  return {
                    year: y || undefined,
                    month: m || undefined,
                    day: d || undefined,
                  };
                })()}
                language={language}
              />
            </div>
          </div>
        )}
      </div>

      {/* Wallet / Cost Pill */}
      {coins > 0 && (
        <div className="flex items-center justify-center gap-2 text-xs">
          <span className="flex items-center gap-1 text-muted-foreground">
            <Wallet className="size-3.5 text-brand-700" />
            {ui.costLabel} <strong className="text-foreground">{coins} {ui.coins}</strong>
          </span>
          <span className="text-ink-400">·</span>
          <span className="text-muted-foreground">
            {ui.balanceLabel} <strong className="text-foreground">{balance} {ui.coins}</strong>
          </span>
        </div>
      )}

      {/* Primary Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        {!live ? (
          <Button
            onClick={startCamera}
            disabled={busy || modelLoading || (coins > 0 && !canAfford)}
            className="flex-1"
          >
            {modelLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Camera className="size-4" />
            )}
            {ui.startCamera}
          </Button>
        ) : (
          <>
            <Button
              onClick={armed ? disarm : armScan}
              disabled={busy || (coins > 0 && !canAfford)}
              aria-pressed={armed}
              className={cn(
                "flex-1 transition-all h-11 text-base font-semibold",
                armed
                  ? "bg-ink-950 hover:bg-ink-900 text-white"
                  : isReady
                  ? "shadow-glow bg-emerald-600 hover:bg-emerald-700 text-white"
                  : "bg-brand-500 hover:bg-brand-600 text-ink-950",
              )}
            >
              <ScanFace className="size-5" />
              {armed ? ui.cancelScan : ui.captureReady}
            </Button>
            <Button variant="secondary" onClick={stopCamera} disabled={busy} className="h-11">
              {ui.stopCamera}
            </Button>
          </>
        )}

        <Button
          variant="secondary"
          onClick={() => {
            if (!validateSeekerName()) return;
            fileRef.current?.click();
          }}
          disabled={busy || (coins > 0 && !canAfford)}
          className="flex-1 sm:flex-initial"
        >
          <Upload className="size-4" />
          {ui.uploadPhoto}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          onChange={onFile}
          className="hidden"
        />
      </div>

      {coins > 0 && !canAfford && (
        <Alert tone="warning" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-left">
          <div className="text-sm">
            {language === "bn"
              ? `মুখাবয়ব বিশ্লেষণের জন্য আপনার ${coins} কয়েন প্রয়োজন, কিন্তু আপনার বর্তমান ব্যালেন্স ${balance} কয়েন।`
              : language === "hi"
              ? `मुखाकृति विश्लेषण के लिए आपको ${coins} कॉइन्स की आवश्यकता है, लेकिन आपका बैलेंस ${balance} कॉइन्स है।`
              : `You need ${coins} coins for a face reading, but your balance is ${balance} coins.`}
          </div>
          <Link
            href="/account/wallet"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-amber-700 press transition-colors shrink-0"
          >
            <Wallet className="size-3.5" />
            {language === "bn" ? "ওয়ালেট রিচার্জ করুন" : language === "hi" ? "वॉलेट रीचार्ज करें" : "Recharge Wallet"}
          </Link>
        </Alert>
      )}

      {/* Guidance and Quality Standards Checklist */}
      <div className="rounded-xl bg-cream-100/70 p-4 border border-ink-900/5 text-left space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-900">
          <Sparkles className="size-3.5 text-brand-700" />
          {ui.tipsTitle}
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-muted-foreground">
          <li className="flex items-start gap-1.5">
            <CheckCircle2 className="size-3.5 text-brand-600 mt-0.5 shrink-0" />
            <span>{ui.tip1}</span>
          </li>
          <li className="flex items-start gap-1.5">
            <CheckCircle2 className="size-3.5 text-brand-600 mt-0.5 shrink-0" />
            <span>{ui.tip2}</span>
          </li>
          <li className="flex items-start gap-1.5">
            <CheckCircle2 className="size-3.5 text-brand-600 mt-0.5 shrink-0" />
            <span>{ui.tip3}</span>
          </li>
          <li className="flex items-start gap-1.5">
            <CheckCircle2 className="size-3.5 text-brand-600 mt-0.5 shrink-0" />
            <span>{ui.tip4}</span>
          </li>
        </ul>

        <div className="pt-2 border-t border-ink-900/10 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Check className="size-3.5 text-emerald-600" />
            {ui.privacyNote}
          </span>
          {coins > 0 && (
            <span>
              {ui.costLabel} <strong className="text-foreground">{coins} {ui.coins}</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- rejected view */
function RejectedView({
  language,
  issues,
  message,
  onRetry,
}: {
  language: FaceReadingLanguage;
  issues: string[];
  message?: string | null;
  onRetry: () => void;
}) {
  const isBn = language === "bn";
  const isHi = language === "hi";

  return (
    <div className="card-surface mt-8 p-8 rounded-2xl border border-rose-500/20 shadow-lift text-center space-y-6">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-rose-50 border border-rose-200 shadow-sm">
        <AlertTriangle className="size-8 text-rose-600" />
      </span>

      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink-950">
          {isBn ? "স্ক্যান সম্পন্ন হয়নি" : isHi ? "स्कैन पूरा नहीं हुआ" : "Scan Unsuccessful"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
          {message || (isBn
            ? "সঠিক ফলাফলের জন্য ছবিটি প্রয়োজনীয় মান পূরণ করতে পারেনি।"
            : isHi
            ? "सटीक परिणाम के लिए छवि आवश्यक गुणवत्ता मानक को पूरा नहीं कर सकी।"
            : "The image did not meet the quality criteria required for an accurate reading.")}
        </p>
      </div>

      {issues.length > 0 && (
        <div className="bg-rose-50/60 p-4 rounded-xl text-left border border-rose-200/50 max-w-md mx-auto space-y-2">
          <p className="text-xs font-bold text-rose-900 uppercase tracking-wider">
            {isBn ? "শনাক্ত ত্রুটিসমূহ:" : isHi ? "पहचानी गई समस्याएं:" : "Detected Issues:"}
          </p>
          <ul className="text-xs text-rose-800 space-y-1.5 list-disc pl-4">
            {issues.map((issue, idx) => (
              <li key={idx}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-emerald-50/80 p-3 rounded-xl border border-emerald-200/60 max-w-md mx-auto flex items-center justify-center gap-2 text-xs font-medium text-emerald-800">
        <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
        <span>
          {isBn
            ? "আপনার ব্যালেন্স থেকে কোনো কয়েন কাটা হয়নি।"
            : isHi
            ? "आपके बैलेंस से कोई कॉइन नहीं काटा गया।"
            : "No coins were charged for this attempt."}
        </span>
      </div>

      <div className="pt-2">
        <Button onClick={onRetry} className="w-full sm:w-auto px-8">
          <RefreshCw className="size-4" />
          {isBn ? "আবার চেষ্টা করুন" : isHi ? "पुनः प्रयास करें" : "Try Again"}
        </Button>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- measuring animation view */
function MeasuringView({ language }: { language: FaceReadingLanguage }) {
  const ui = I18N_UI[language];
  const [stepIndex, setStepIndex] = React.useState(0);
  const steps = [ui.step1, ui.step2, ui.step3, ui.step4];

  React.useEffect(() => {
    const t1 = setTimeout(() => setStepIndex(1), 500);
    const t2 = setTimeout(() => setStepIndex(2), 1200);
    const t3 = setTimeout(() => setStepIndex(3), 1900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <div className="card-surface mt-8 p-8 text-center space-y-6 rounded-2xl shadow-lift border border-ink-900/10">
      <div className="relative mx-auto size-24">
        <div className="absolute inset-0 rounded-full border-2 border-brand-400/40 animate-ping" />
        <div className="relative flex size-full items-center justify-center rounded-full bg-brand-50 border-2 border-brand-300 shadow-glow">
          <ScanFace className="size-10 text-brand-800 animate-pulse" />
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink-950">
          {ui.measuringTitle}
        </h2>
        <p className="mt-2 text-sm text-brand-700 font-medium">
          {steps[stepIndex]}
        </p>
      </div>

      <div className="mx-auto max-w-sm space-y-2.5 text-left text-xs bg-cream-50 p-4 rounded-xl border border-ink-900/5">
        {steps.map((text, idx) => (
          <div
            key={idx}
            className={cn(
              "flex items-center gap-2.5 transition-all duration-300",
              idx <= stepIndex ? "text-ink-900 font-medium" : "opacity-35 text-muted-foreground",
            )}
          >
            {idx < stepIndex ? (
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
            ) : idx === stepIndex ? (
              <Loader2 className="size-4 text-brand-600 animate-spin shrink-0" />
            ) : (
              <span className="size-4 rounded-full border border-muted-foreground/30 shrink-0 inline-block" />
            )}
            <span>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- reading results */
function Reading({
  reading,
  scanResult,
  language,
  photoUrl,
  photoSource,
  onAgain,
}: {
  reading: FaceReading;
  scanResult: FaceScanResponse | null;
  language: FaceReadingLanguage;
  photoUrl: string | null;
  photoSource: "camera" | "upload" | null;
  onAgain: () => void;
}) {
  const ui = I18N_UI[language];
  const isBn = language === "bn";
  const isHi = language === "hi";

  const [activeTab, setActiveTab] = React.useState<ReadingTab>("features");
  const [viewMode, setViewMode] = React.useState<"grouped" | "primary">("grouped");
  const [showBiometrics, setShowBiometrics] = React.useState(false);
  const [pdfLang, setPdfLang] = React.useState<"en" | "bn" | "hi">(language);
  const [downloadingPdf, setDownloadingPdf] = React.useState(false);

  React.useEffect(() => {
    setPdfLang(language);
  }, [language]);

  // Group sections by canonical Vedic facial feature order
  const groupedFeatures = React.useMemo(() => {
    const order = [
      "face_shape",
      "forehead",
      "eyebrows",
      "eyes",
      "nose",
      "lips",
      "chin",
      "cheeks",
      "ears",
    ];
    const map = new Map<string, typeof reading.sections>();
    for (const s of reading.sections) {
      const list = map.get(s.feature) || [];
      list.push(s);
      map.set(s.feature, list);
    }
    return order
      .filter((f) => map.has(f))
      .map((f) => ({
        feature: f,
        items: map.get(f)!,
      }));
  }, [reading.sections]);

  const qualityScorePct = Math.round((scanResult?.quality_score ?? reading.quality) * 100);
  const isAccepted = scanResult?.status !== "RETAKE_RECOMMENDED";

  const insights = scanResult?.face_insights || reading.face_insights;
  const details = reading.face_details;
  // One switch for the whole result: right and left change together.
  const [mirrored, setMirrored] = React.useState(false);
  const toggleMirror = () => setMirrored((m) => !m);
  const [selfAnswers, setSelfAnswers] = React.useState<SelfAnswers>({ answers: {}, moles: [] });
  // The moles the person kept, once they have looked at that tab.
  const [keptMoles, setKeptMoles] = React.useState<MoleReading[] | null>(null);
  const meta = scanResult?.mole_detection;
  const knownGender = meta?.gender_assumed ? null : (meta?.gender_used ?? null);

  const triZone = scanResult?.tri_zone_analysis || reading.tri_zone_analysis;
  const mahabhuta = scanResult?.pancha_mahabhuta || reading.pancha_mahabhuta;
  const kundliSync = scanResult?.kundli_sync || reading.kundli_sync;
  const resolvedSubjectName =
    scanResult?.subject_name ||
    reading.subject_name ||
    (scanResult?.name_vibration_insight as { clean_name?: string } | undefined)?.clean_name ||
    (reading.name_vibration_insight as { clean_name?: string } | undefined)?.clean_name ||
    null;

  const measures = Object.entries(scanResult?.measurement_details ?? {}).filter(([, m]) => m.name_en);

  const tabs: Array<{ id: ReadingTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "features", label: ui.tabFeatures || (isBn ? "সামুদ্রিক লক্ষণ" : isHi ? "सामुद्रिक लक्षण" : "Features"), icon: ScanFace },
    { id: "life", label: isBn ? "জীবনের নানা দিক" : isHi ? "जीवन के पक्ष" : "Your life", icon: BookOpen },
    { id: "planets", label: isBn ? "মুখে গ্রহ" : isHi ? "चेहरे पर ग्रह" : "Planets", icon: Sparkles },
    { id: "self", label: isBn ? "আপনি বলুন" : isHi ? "आप बताएँ" : "About you", icon: UserCheck },
    { id: "body", label: isBn ? "দেহ মানচিত্র" : isHi ? "देह मानचित्र" : "Body map", icon: Activity },
    { id: "trizone", label: ui.tabTriZone || (isBn ? "ত্রিকাল ও আয়ু মণ্ডল" : isHi ? "त्रिकाल व आयु मंडल" : "Tri-Zone"), icon: Calendar },
    { id: "timeline100", label: ui.tabTimeline100 || (isBn ? "১০০ বছরের ভাগ্য চক্র" : isHi ? "100 वर्ष भाग्य चक्र" : "100-Yr Map"), icon: Clock },
    { id: "ayurveda", label: ui.tabAyurveda || (isBn ? "আয়ুর্বেদ ও ওজস তেজ" : isHi ? "आयुर्वेद व ओजस" : "Ayurveda"), icon: Activity },
    { id: "moles", label: ui.tabMoles || (isBn ? "তিল ও দাগ বিচার" : isHi ? "तिल व मस्सा" : "AI Moles"), icon: Crosshair },
    { id: "couple", label: ui.tabCouple || (isBn ? "যুগল মুখ মিলন" : isHi ? "युगल मुख मिलन" : "Couple Match"), icon: Heart },
    { id: "mahabhuta", label: ui.tabMahabhuta || (isBn ? "পঞ্চ মহাভূত ও মহাপুরুষ" : isHi ? "पंच महाभूत व महापुरुष" : "5 Elements"), icon: Flame },
    { id: "kundlisync", label: ui.tabKundliSync || (isBn ? "কুণ্ডলী-মুখ সামঞ্জস্য" : isHi ? "कुंडली संरेखण" : "Kundli Sync"), icon: Compass },
    { id: "forehead", label: ui.tabForehead || (isBn ? "সপ্তগ্রহ কপাল রেখা" : isHi ? "ललाट रेखाएं" : "Forehead Lines"), icon: Sparkles },
    { id: "remedies", label: ui.tabRemedies || (isBn ? "বৈদিক প্রতিকার ও রত্ন" : isHi ? "वैदिक उपाय व रत्न" : "Remedies"), icon: ShieldCheck },
  ];

  return (
    <div className="mt-8 space-y-6">
      {/* AI Guru Voice Audio Player */}
      <AudioGuruPlayer reading={reading} scanResult={scanResult} language={language} />

      {/* Top Header Card */}
      <div className="card-glow rounded-2xl p-4 sm:p-6 text-center space-y-4">
        <div className="inline-flex items-center gap-2 flex-wrap justify-center">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm",
              isAccepted
                ? "bg-emerald-500/15 text-emerald-800 border border-emerald-300/40"
                : "bg-amber-500/15 text-amber-800 border border-amber-300/40",
            )}
          >
            <Sparkles className="size-3.5" />
            {digits(qualityScorePct, language)}% {ui.scanPrecision}
          </span>
          {resolvedSubjectName && (
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold bg-amber-500/15 text-amber-950 border border-amber-400/40">
              <UserCheck className="size-3.5 text-amber-700" />
              {isBn ? "বিশ্লেষিত ব্যক্তি:" : isHi ? "विश्लेषित व्यक्ति:" : "Reading for:"} {resolvedSubjectName}
            </span>
          )}
          {kundliSync?.sync_available && (
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold bg-brand-500/20 text-brand-950 border border-brand-400/40">
              <Compass className="size-3.5 text-brand-800" />
              {isBn ? "বৈদিক কুণ্ডলী সামঞ্জস্য সক্রিয়" : isHi ? "वैदिक कुंडली संरेखित" : "Kundli Synchronized"}
            </span>
          )}
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink-950">
          {ui.resultsTitle}
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {digits(groupedFeatures.length, language)}
          {isBn
            ? "টি প্রধান অঙ্গের বৈদিক সামুদ্রিক শাস্ত্র ও কুষ্ঠি সমন্বিত বিশ্লেষণ"
            : isHi
            ? " मुख्य अंगों का सामुद्रिक शास्त्र व कुंडली संरेखित विश्लेषण"
            : " facial features analyzed with Samudrik Shastra"}
          {reading.coins_charged > 0 && ` · ${reading.coins_charged} ${ui.coinsDebited}`}
        </p>

        {/* Download Detailed Face Reading PDF (PyMuPDF A4 Dossier) */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <select
            aria-label="Face Reading PDF Language"
            value={pdfLang}
            onChange={(e) => setPdfLang(e.target.value as "en" | "bn" | "hi")}
            className="rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-800 cursor-pointer"
          >
            <option value="en">PDF: English</option>
            <option value="bn">PDF: বাংলা</option>
            <option value="hi">PDF: हिन्दी</option>
          </select>
          <Button
            size="sm"
            disabled={downloadingPdf}
            onClick={async () => {
              setDownloadingPdf(true);
              try {
                const payloadData: Record<string, unknown> = {
                  ...(reading as unknown as Record<string, unknown>),
                  ...(scanResult ? (scanResult as unknown as Record<string, unknown>) : {}),
                  ...(mirrored && insights ? { face_insights: mirrorInsights(insights) } : {}),
                  ...(keptMoles ? { detected_moles: keptMoles.map((m) => ({ ...m, confirmed: true })) } : {}),
                };
                const subj = resolvedSubjectName || "Seeker";
                const blob = await faceReadingApi.generatePdf({
                  reading_id: reading.id,
                  scan_data: payloadData,
                  subject_name: subj,
                  language: pdfLang,
                });
                const url = createSafeObjectUrl(blob);
                if (!url) throw new Error("Could not prepare PDF download.");
                const a = document.createElement("a");
                a.href = url;
                const safe = subj.replace(/[^A-Za-z0-9_-]+/g, "_") || "Seeker";
                a.download = `DivinLink_FaceReading_${safe}.pdf`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
                toast.success(
                  pdfLang === "bn"
                    ? "ফেস রিডিং PDF ডাউনলোড হয়েছে!"
                    : pdfLang === "hi"
                    ? "फेस रीडिंग PDF डाउनलोड हो गई!"
                    : "Face Reading PDF downloaded!",
                );
              } catch (err: any) {
                toast.error(err?.message || "Could not generate Face Reading PDF.");
              } finally {
                setDownloadingPdf(false);
              }
            }}
            className="gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-stone-950 font-bold hover:from-amber-600 hover:to-yellow-500 cursor-pointer"
          >
            {downloadingPdf ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
            {downloadingPdf
              ? isBn
                ? "PDF তৈরি হচ্ছে..."
                : isHi
                ? "PDF बन रही है..."
                : "Generating PDF..."
              : isBn
              ? "বিস্তারিত PDF ডাউনলোড"
              : isHi
              ? "विस्तृत PDF डाउनलोड"
              : "Download PDF Report"}
          </Button>
        </div>

        {/* 6-Tab Navigation Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-t border-ink-900/10 pt-3 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0",
                  isActive
                    ? "bg-brand-500 text-ink-950 shadow-sm border border-brand-400/40 font-bold"
                    : "text-ink-700 hover:text-ink-950 hover:bg-cream-200/60 bg-cream-100/50 border border-ink-900/5",
                )}
              >
                <Icon className={cn("size-3.5", isActive ? "text-ink-950" : "text-brand-700")} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------------- Tab 1: Samudrika Lakshana (Features) ---------------- */}
      {activeTab === "features" && (
        <div className="space-y-6">
          <AtAGlance details={details} insights={insights} sections={reading.sections} language={language} />

          {/* Name Vibration & Archetype Insight */}
          {(scanResult?.name_vibration_insight || reading?.name_vibration_insight) && (
            <NameVibrationCard
              data={scanResult?.name_vibration_insight || reading?.name_vibration_insight}
              language={language as "bn" | "hi" | "en"}
              subjectName={scanResult?.subject_name || reading?.subject_name}
            />
          )}

          {insights ? (
            <MeasuredTraits insights={insights} language={language} mirrored={mirrored} onMirror={toggleMirror} />
          ) : null}

          {/* View Mode Switcher */}
          <div className="flex justify-end">
            <div className="inline-flex items-center gap-1 rounded-full bg-cream-200/70 p-1 border border-ink-900/10 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("grouped")}
                className={cn(
                  "rounded-full px-3 py-1 font-semibold transition-all cursor-pointer",
                  viewMode === "grouped" ? "bg-white text-ink-950 shadow-sm" : "text-ink-700/80 hover:text-ink-950",
                )}
              >
                {isBn ? "অঙ্গভিত্তিক সম্পূর্ণ বিশ্লেষণ" : isHi ? "अंगवार विस्तृत विश्लेषण" : "Detailed by Feature"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("primary")}
                className={cn(
                  "rounded-full px-3 py-1 font-semibold transition-all cursor-pointer",
                  viewMode === "primary" ? "bg-white text-ink-950 shadow-sm" : "text-ink-700/80 hover:text-ink-950",
                )}
              >
                {isBn ? "১টি করে প্রধান লক্ষণ" : isHi ? "मुख्य लक्षण मात्र" : "Primary Traits Only"}
              </button>
            </div>
          </div>

          {/* 3D Facial Mesh Visualization Card */}
          {scanResult?.visualization_image && (
            <div className="card-surface p-6 rounded-2xl border border-ink-900/10 shadow-soft space-y-4">
              <div className="flex items-center justify-between border-b border-ink-900/10 pb-3">
                <div className="flex items-center gap-2">
                  <Eye className="size-4 text-brand-700" />
                  <h3 className="font-display text-base font-bold text-ink-950">
                    {isBn ? "মুখাবয়ব বিশ্লেষণ মানচিত্র" : isHi ? "मुखाकृति विश्लेषण मानचित्र" : "Facial Analysis Mapping"}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                <div className="relative aspect-square max-w-sm mx-auto overflow-hidden rounded-xl border border-brand-400/20 shadow-inner bg-ink-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={scanResult.visualization_image}
                    alt="Facial Analysis"
                    className="size-full object-cover"
                  />
                </div>

                <div className="space-y-3 text-xs">
                  <div className="bg-cream-100/70 p-3.5 rounded-xl border border-ink-900/5 space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-ink-900">
                      <Compass className="size-4 text-brand-700" />
                      <span>{isBn ? "মাথার অবস্থান" : isHi ? "सिर की स्थिति" : "Head Orientation"}</span>
                    </div>
                    {scanResult.head_pose ? (
                      <div className="grid grid-cols-3 gap-2 text-center pt-1">
                        <div className="bg-white p-2 rounded-lg border border-ink-900/5 shadow-2xs">
                          <div className="text-[10px] text-muted-foreground uppercase">{isBn ? "পাশে ঘোরা" : isHi ? "दाएँ-बाएँ" : "Turn"}</div>
                          <div className="text-sm font-bold text-ink-900">{scanResult.head_pose.yaw}°</div>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-ink-900/5 shadow-2xs">
                          <div className="text-[10px] text-muted-foreground uppercase">{isBn ? "উপর-নিচ" : isHi ? "ऊपर-नीचे" : "Up–down"}</div>
                          <div className="text-sm font-bold text-ink-900">{scanResult.head_pose.pitch}°</div>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-ink-900/5 shadow-2xs">
                          <div className="text-[10px] text-muted-foreground uppercase">{isBn ? "হেলানো" : isHi ? "झुकाव" : "Tilt"}</div>
                          <div className="text-sm font-bold text-ink-900">{scanResult.head_pose.roll}°</div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-muted-foreground">{isBn ? "মুখ সোজা সামনে" : isHi ? "चेहरा सीधा सामने" : "Facing straight ahead"}</div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-cream-100/70 p-3 rounded-xl border border-ink-900/5">
                      <span className="text-[10px] text-muted-foreground uppercase block">
                        {isBn ? "স্পষ্টতা" : isHi ? "स्पष्टता" : "Clarity"}
                      </span>
                      <span className="text-sm font-bold text-ink-900">
                        {qualityScorePct}%
                      </span>
                    </div>
                    <div className="bg-cream-100/70 p-3 rounded-xl border border-ink-900/5">
                      <span className="text-[10px] text-muted-foreground uppercase block">
                        {isBn ? "ফ্রেমে মুখ" : isHi ? "फ्रेम में चेहरा" : "Face in frame"}
                      </span>
                      <span className="text-sm font-bold text-ink-900">
                        {scanResult.quality_checks.face_coverage_pct >= 1
                          ? `${scanResult.quality_checks.face_coverage_pct.toFixed(1)}%`
                          : `${(scanResult.quality_checks.face_coverage_pct * 100).toFixed(1)}%`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 gap-4">
            {groupedFeatures.map(({ feature, items }) => {
              const displayItems = viewMode === "primary" ? [items[0]] : items;
              const firstTr = translateReadingSection(displayItems[0], language);

              return (
                <article
                  key={feature}
                  className="card-surface p-6 rounded-2xl border border-ink-900/10 shadow-soft hover:shadow-lift transition-shadow space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink-900/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-brand-500" />
                      <h3 className="font-display text-lg font-bold text-ink-950">
                        {firstTr.featureLabel}
                      </h3>
                    </div>
                    {firstTr.areaLabel && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-800 bg-brand-50 px-2.5 py-1 rounded-md border border-brand-200">
                        {firstTr.areaLabel}
                      </span>
                    )}
                  </div>

                  <div className="space-y-4">
                    {displayItems.map((item, idx) => {
                      const tr = translateReadingSection(item, language);

                      return (
                        <div
                          key={`${item.feature}-${item.option}-${idx}`}
                          className={cn(
                            "space-y-1.5",
                            idx > 0 && "pt-3.5 border-t border-dashed border-ink-900/10",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-display font-semibold text-ink-900 text-base">
                              {tr.label}
                            </h4>
                            {displayItems.length > 1 && (
                              <span className="text-[10px] font-semibold text-muted-foreground bg-cream-100 px-2 py-0.5 rounded">
                                {isBn ? `বৈশিষ্ট্য ${idx + 1}` : isHi ? `लक्षण ${idx + 1}` : `Aspect ${idx + 1}`}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 leading-relaxed text-sm text-ink-700">
                            {tr.meaning}
                          </p>
                          {own(item, "tip", language) ? (
                            <p className="mt-2 rounded-xl bg-brand-50 px-3.5 py-2.5 text-sm leading-relaxed text-ink-900">
                              <b>{isBn ? "করে দেখুন" : isHi ? "यह करके देखें" : "Try this"}:</b> {own(item, "tip", language)}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "life" && <LifeByTopic details={details} language={language} />}
      {activeTab === "planets" && <PlanetsOnFace details={details} language={language} />}
      {activeTab === "self" && (
        <SelfQuestions
          readingId={reading.id ?? null}
          gender={knownGender}
          language={language}
          value={selfAnswers}
          onChange={setSelfAnswers}
        />
      )}
      {activeTab === "body" && <BodyMap insights={insights} language={language} hideSigns={Boolean(details?.palaces?.length)} />}

      {/* ---------------- Tab 2: Tri-Zone Timeline ---------------- */}
      {activeTab === "trizone" && (
        <div className="space-y-6">
          {triZone ? (
            <>
              <div className="card-surface p-6 rounded-2xl border border-brand-500/20 bg-gradient-to-br from-cream-50 via-cream-100/70 to-brand-50/30 space-y-4 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-900/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-brand-500/20 text-brand-900 shadow-2xs">
                      <Calendar className="size-4.5" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-bold text-ink-950">
                        {isBn ? "ত্রিকাল ও আয়ু মণ্ডল বিশ্লেষণ (০–২৮, ২৮–৫০, ৫০+ বছর)" : isHi ? "त्रिकाल व आयु मंडल विश्लेषण" : "Tri-Zone Temporal Life-Span Balance"}
                      </h3>
                      <p className="text-[11px] text-muted-foreground">
                        {isBn ? "কপাল (পূর্বপুণ্য/বাল্যকাল), মধ্যভাগ (পুরুষার্থ/যৌবন), ও চিবুক (স্থায়িত্ব/বার্ধক্য)" : isHi ? "माथा (बचपन), मध्य भाग (युवावस्था) और ठोड़ी (बाद का जीवन)" : "Forehead (early life), middle (working years) and chin (later life)"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs px-3 py-1 rounded-full bg-white font-bold text-brand-950 border border-brand-300 shadow-2xs">
                      {triZone.ratio_str}
                    </span>
                    <span
                      className={cn(
                        "text-xs px-3 py-1 rounded-full font-bold",
                        triZone.status === "balanced"
                          ? "bg-emerald-500/15 text-emerald-900 border border-emerald-400/30"
                          : "bg-amber-500/15 text-amber-900 border border-amber-400/30",
                      )}
                    >
                      {triZone.status === "balanced"
                        ? (isBn ? "আদর্শ সমতা ত্রিকূট সমন্বয়" : isHi ? "आदर्श समता त्रिकूट" : "Harmonious Balance")
                        : (isBn ? "অঞ্চলীয় প্রভাব লক্ষণ" : isHi ? "क्षेत्रीय प्रभाव" : "Zonal Prominence")}
                    </span>
                  </div>
                </div>
                {triZone.upper_zone_source === "estimated" && (
                  <p className="text-[11px] leading-relaxed text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    {isBn
                      ? "ছবিতে চুলের রেখা স্পষ্ট দেখা যায়নি (চুল, টুপি বা ক্রপ), তাই উর্ধ্ব মণ্ডল আনুমানিক। সঠিক ফলের জন্য কপাল খোলা রেখে স্ক্যান করুন।"
                      : isHi
                      ? "फ़ोटो में हेयरलाइन स्पष्ट नहीं दिखी (बाल, टोपी या क्रॉप), इसलिए ऊपरी मंडल अनुमानित है। सटीक परिणाम के लिए माथा खुला रखकर स्कैन करें।"
                      : "The hairline was not visible (hair, a cap or cropping), so the upper zone is estimated. Scan with the forehead uncovered for an exact reading."}
                  </p>
                )}

                <div className="p-4 rounded-xl bg-white/90 border border-brand-300/30 text-xs leading-relaxed text-ink-850">
                  {isBn ? (triZone.desc_bn || triZone.desc_en) : isHi ? (triZone.desc_hi || triZone.desc_en) : triZone.desc_en}
                </div>
              </div>

              {/* 3 Era Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {triZone.eras.map((era, idx) => (
                  <div
                    key={idx}
                    className="card-surface p-5 rounded-2xl border border-ink-900/10 space-y-3 bg-white shadow-soft"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-800 bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
                        {isBn ? era.age_span_bn || era.age_span : isHi ? era.age_span_hi || era.age_span : era.age_span}
                      </span>
                      <span className="font-mono text-sm font-bold text-ink-900">
                        {era.score_pct}%
                      </span>
                    </div>
                    <h4 className="font-display text-sm font-bold text-ink-950">
                      {isBn ? era.era_name_bn || era.era_name : isHi ? era.era_name_hi || era.era_name : era.era_name}
                    </h4>
                    <div className="w-full bg-cream-200 rounded-full h-2 overflow-hidden">
                      <div
                        className={cn(
                          "h-2 rounded-full transition-all duration-500",
                          idx === 0 ? "bg-brand-600" : idx === 1 ? "bg-amber-600" : "bg-indigo-600",
                        )}
                        style={{ width: `${Math.min(era.score_pct * 2.5, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-ink-700 leading-relaxed">
                      {own(era, "forecast", language)}
                    </p>
                    {era.rulers && (
                      <div className="text-[10px] text-muted-foreground pt-1 border-t border-ink-900/5">
                        {isBn ? `অধিপতি: ${era.rulers_bn || era.rulers}` : isHi ? `स्वामी: ${era.rulers_hi || era.rulers}` : `Rulers: ${era.rulers}`}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-muted-foreground bg-cream-50 rounded-2xl border border-ink-900/10">
              {isBn ? "এই ছবি থেকে ত্রিকাল বিশ্লেষণ করা যায়নি।" : isHi ? "इस फ़ोटो से त्रिकाल विश्लेषण नहीं हो सका।" : "The three zones could not be read from this photo."}
            </div>
          )}
        </div>
      )}

      {/* ---------------- Tab: 100-Year Life Luck Age Map ---------------- */}
      {activeTab === "timeline100" && (
        <Timeline100View scanResult={scanResult} language={language} />
      )}

      {/* ---------------- Tab: Ayurvedic Tridosha & Ojas Radiance ---------------- */}
      {activeTab === "ayurveda" && (
        <AyurvedaView scanResult={scanResult} language={language} />
      )}

      {/* ---------------- Tab: AI Mole & Spot Detector ---------------- */}
      {activeTab === "moles" && (
        <MolesView
          scanResult={scanResult}
          language={language}
          photoUrl={photoUrl}
          photoSource={photoSource}
          mirrored={mirrored}
          onMirror={toggleMirror}
          onReadings={setKeptMoles}
        />
      )}

      {/* ---------------- Tab: Couple Face Compatibility ---------------- */}
      {activeTab === "couple" && (
        <CoupleMatchView scanResult={scanResult} language={language} />
      )}

      {/* ---------------- Tab 3: Pancha Mahabhuta & Mahapurusha ---------------- */}
      {activeTab === "mahabhuta" && (
        <div className="space-y-6">
          {mahabhuta ? (
            <>
              <div className="card-surface p-6 rounded-2xl border border-brand-500/20 bg-gradient-to-br from-amber-50/40 via-cream-50 to-orange-50/30 space-y-5 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/10 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-800 shadow-2xs">
                      <Flame className="size-5" />
                    </span>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-orange-900">
                        {isBn ? "প্রধান বৈদিক তত্ত্ব" : isHi ? "प्रमुख वैदिक तत्व" : "Dominant Vedic Element"}
                      </div>
                      <h3 className="font-display text-lg font-bold text-ink-950">
                        {isBn ? (mahabhuta.element_bn || mahabhuta.dominant_element) : isHi ? (mahabhuta.element_hi || mahabhuta.dominant_element) : mahabhuta.dominant_element}
                      </h3>
                    </div>
                  </div>

                  {mahabhuta.mahapurusha && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-brand-500/20 to-amber-500/20 text-brand-950 border border-brand-400/40 text-xs font-bold">
                      <Sparkles className="size-3.5 text-brand-800" />
                      <span>{isBn ? mahabhuta.mahapurusha_bn || mahabhuta.mahapurusha : isHi ? mahabhuta.mahapurusha_hi || mahabhuta.mahapurusha : mahabhuta.mahapurusha}</span>
                    </div>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-ink-800 p-3.5 rounded-xl bg-white/80 border border-brand-200/40">
                  {isBn ? (mahabhuta.traits_bn || mahabhuta.traits_en) : isHi ? (mahabhuta.traits_hi || mahabhuta.traits_en) : mahabhuta.traits_en}
                </p>

                {/* 5 Element Meters */}
                <div className="space-y-2.5 pt-1">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-ink-600">
                    {isBn ? "পঞ্চ মহাভূত শতাংশ বিভাজন" : isHi ? "पंच महाभूत प्रतिशत विभाजन" : "Pancha Mahabhuta Distribution"}
                  </h5>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                    {/* Fire */}
                    <div className="p-3 rounded-xl bg-white border border-rose-200/60 shadow-2xs text-center space-y-1">
                      <span className="text-[10px] font-bold text-rose-700 uppercase block">{isBn ? "অগ্নি (মঙ্গল)" : isHi ? "अग्नि (मंगल)" : "Fire (Mars)"}</span>
                      <div className="text-base font-bold text-rose-950">{elementScore(mahabhuta.scores, "fire")}%</div>
                      <div className="w-full bg-rose-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-rose-500 h-1.5 rounded-full" style={{ width: `${elementScore(mahabhuta.scores, "fire")}%` }} />
                      </div>
                    </div>

                    {/* Earth */}
                    <div className="p-3 rounded-xl bg-white border border-emerald-200/60 shadow-2xs text-center space-y-1">
                      <span className="text-[10px] font-bold text-emerald-700 uppercase block">{isBn ? "পৃথিবী (বুধ)" : isHi ? "पृथ्वी (बुध)" : "Earth (Mercury)"}</span>
                      <div className="text-base font-bold text-emerald-950">{elementScore(mahabhuta.scores, "earth")}%</div>
                      <div className="w-full bg-emerald-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${elementScore(mahabhuta.scores, "earth")}%` }} />
                      </div>
                    </div>

                    {/* Water */}
                    <div className="p-3 rounded-xl bg-white border border-sky-200/60 shadow-2xs text-center space-y-1">
                      <span className="text-[10px] font-bold text-sky-700 uppercase block">{isBn ? "জল (শুক্র)" : isHi ? "जल (शुक्र)" : "Water (Venus)"}</span>
                      <div className="text-base font-bold text-sky-950">{elementScore(mahabhuta.scores, "water")}%</div>
                      <div className="w-full bg-sky-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-sky-500 h-1.5 rounded-full" style={{ width: `${elementScore(mahabhuta.scores, "water")}%` }} />
                      </div>
                    </div>

                    {/* Air */}
                    <div className="p-3 rounded-xl bg-white border border-violet-200/60 shadow-2xs text-center space-y-1">
                      <span className="text-[10px] font-bold text-violet-700 uppercase block">{isBn ? "বায়ু (শনি)" : isHi ? "वायु (शनि)" : "Air (Saturn)"}</span>
                      <div className="text-base font-bold text-violet-950">{elementScore(mahabhuta.scores, "air")}%</div>
                      <div className="w-full bg-violet-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-violet-500 h-1.5 rounded-full" style={{ width: `${elementScore(mahabhuta.scores, "air")}%` }} />
                      </div>
                    </div>

                    {/* Ether */}
                    <div className="p-3 rounded-xl bg-white border border-amber-200/60 shadow-2xs text-center space-y-1">
                      <span className="text-[10px] font-bold text-amber-700 uppercase block">{isBn ? "আকাশ (বৃহস্পতি)" : isHi ? "आकाश (बृहस्पति)" : "Ether (Jupiter)"}</span>
                      <div className="text-base font-bold text-amber-950">{elementScore(mahabhuta.scores, "ether")}%</div>
                      <div className="w-full bg-amber-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${elementScore(mahabhuta.scores, "ether")}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <ElementsInWords details={details} language={language} />
            </>
          ) : (
            <div className="p-8 text-center text-muted-foreground bg-cream-50 rounded-2xl border border-ink-900/10">
              {isBn ? "পঞ্চ মহাভূত গণনা উপলব্ধ নেই।" : isHi ? "पंच महाभूत गणना उपलब्ध नहीं है।" : "The five elements could not be read from this photo."}
            </div>
          )}
        </div>
      )}

      {/* ---------------- Tab 4: Kundli-Face Alignment ---------------- */}
      {activeTab === "kundlisync" && (
        <div className="space-y-6">
          {/* Name Vibration & Archetype Insight */}
          {(scanResult?.name_vibration_insight || reading?.name_vibration_insight) && (
            <NameVibrationCard
              data={scanResult?.name_vibration_insight || reading?.name_vibration_insight}
              language={language as "bn" | "hi" | "en"}
              subjectName={scanResult?.subject_name || reading?.subject_name}
            />
          )}

          {kundliSync?.sync_available ? (
            <>
              {/* Lagna & Lagna Lord Banner */}
              <div className="card-surface p-6 rounded-2xl border border-brand-500/20 bg-gradient-to-br from-cream-50 via-cream-100/70 to-brand-50/30 space-y-4 shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/10 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-brand-500/20 text-brand-900 shadow-2xs">
                      <Compass className="size-5" />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-brand-900">
                        {isBn ? "মুখ ও কুণ্ডলীর মিল" : isHi ? "मुख और कुंडली का मेल" : "Face and Kundli together"}
                      </div>
                      <h3 className="font-display text-lg font-bold text-ink-950">
                        {isBn ? kundliSync.ascendant_sign_bn : isHi ? kundliSync.ascendant_sign_hi : kundliSync.ascendant_sign} ({isBn ? `লগ্নেশ: ${kundliSync.ascendant_lord_bn || kundliSync.ascendant_lord}` : isHi ? `लग्नेश: ${kundliSync.ascendant_lord_hi || kundliSync.ascendant_lord}` : `Lagna Lord: ${kundliSync.ascendant_lord}`})
                      </h3>
                    </div>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full font-bold bg-brand-500/15 text-brand-950 border border-brand-400/30">
                    {isBn ? "শাস্ত্রীয় বৈদিক সূত্র" : isHi ? "शास्त्रीय वैदिक सूत्र" : "Classical Vedic Rules"}
                  </span>
                </div>

                {/* Birth Time Rectification (Lagna Alignment / Nashta Jataka) */}
                {scanResult?.birth_rectification && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-50/80 via-white to-brand-50/60 border border-indigo-200/80 space-y-2.5 shadow-2xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 pb-2">
                      <div className="flex items-center gap-2">
                        <Award className="size-4 text-indigo-700" />
                        <h4 className="font-display text-xs font-bold text-indigo-950 uppercase tracking-wide">
                          {isBn ? "নষ্ট জাতক ও জন্মসময় পরিশোধন" : isHi ? "नष्ट जातक व जन्म समय शोधन" : "Birth Time Rectification (Nashta Jataka)"}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-mono font-bold text-indigo-900 bg-indigo-100 px-2.5 py-0.5 rounded-full border border-indigo-200">
                          {scanResult.birth_rectification.match_confidence_pct}% {isBn ? "লগ্ন সংগতি" : isHi ? "लग्न मेल" : "Lagna fit"}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {scanResult.birth_rectification.is_exact_match
                            ? (isBn ? "মুখ লগ্নের সাথে সংগত" : isHi ? "चेहरा लग्न से संगत" : "Face agrees with lagna")
                            : scanResult.birth_rectification.suggested_lagna && scanResult.birth_rectification.suggested_offset_minutes
                            ? (isBn
                                ? `যাচাই করুন: ${Math.abs(scanResult.birth_rectification.suggested_offset_minutes)} মিনিট ${scanResult.birth_rectification.suggested_offset_minutes < 0 ? "আগে" : "পরে"}`
                                : isHi
                                ? `जाँचें: ${Math.abs(scanResult.birth_rectification.suggested_offset_minutes)} मिनट ${scanResult.birth_rectification.suggested_offset_minutes < 0 ? "पहले" : "बाद"}`
                                : `Check: ${Math.abs(scanResult.birth_rectification.suggested_offset_minutes)} min ${scanResult.birth_rectification.suggested_offset_minutes < 0 ? "earlier" : "later"}`)
                            : (isBn ? "মুখ পুরো মেলে না" : isHi ? "चेहरा पूरी तरह मेल नहीं खाता" : "Face fits only partly")}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-ink-850">
                      {isBn
                        ? scanResult.birth_rectification.rectification_guidance_bn
                        : isHi
                        ? scanResult.birth_rectification.rectification_guidance_hi
                        : scanResult.birth_rectification.rectification_guidance_en}
                    </p>
                  </div>
                )}

                {/* Lagna Physiognomy & First House Conjunction */}
                {kundliSync.first_house_conjunction && (
                  <div className="p-4 rounded-xl bg-white/90 border border-brand-300/30 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Sparkles className="size-4 text-brand-700" />
                      <h4 className="font-display text-sm font-bold text-ink-950">
                        {isBn ? kundliSync.first_house_conjunction.title_bn : isHi ? kundliSync.first_house_conjunction.title_hi : kundliSync.first_house_conjunction.title_en}
                      </h4>
                    </div>
                    <p className="text-xs leading-relaxed text-ink-800">
                      {isBn ? kundliSync.first_house_conjunction.meaning_bn : isHi ? kundliSync.first_house_conjunction.meaning_hi : kundliSync.first_house_conjunction.meaning_en}
                    </p>
                  </div>
                )}

                {/* Kalpurush 10 Nakshatras Highlight */}
                {kundliSync.kalpurush_highlight && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50 to-brand-50/50 border border-amber-300/40 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                        <BookOpen className="size-3.5 text-amber-800" />
                        {isBn ? "কালপুরুষের মুখস্থ ১০ নক্ষত্র চক্র" : isHi ? "कालपुरुष का मुखस्थ 10 नक्षत्र चक्र" : "Kalpurush 10 Nakshatras on Face"}
                      </span>
                      <span className="text-[11px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                        {(isBn ? kundliSync.kalpurush_highlight.nakshatra_bn : isHi ? kundliSync.kalpurush_highlight.nakshatra_hi : "") || kundliSync.kalpurush_highlight.nakshatra} ({isBn ? "অধিপতি:" : isHi ? "स्वामी:" : "Lord:"} {(isBn ? kundliSync.kalpurush_highlight.lord_bn : isHi ? kundliSync.kalpurush_highlight.lord_hi : "") || kundliSync.kalpurush_highlight.lord})
                      </span>
                    </div>
                    <p className="text-xs text-ink-800 leading-relaxed">
                      {isBn ? kundliSync.kalpurush_highlight.explanation_bn : isHi ? (kundliSync.kalpurush_highlight.explanation_hi || kundliSync.kalpurush_highlight.explanation_en) : kundliSync.kalpurush_highlight.explanation_en}
                    </p>
                  </div>
                )}
              </div>

              {/* 12 Bhavas to 12 Face Zones Grid */}
              {kundliSync.house_correlations && kundliSync.house_correlations.length > 0 && (
                <div className="card-surface p-6 rounded-2xl border border-ink-900/10 space-y-4 shadow-soft">
                  <div className="flex items-center justify-between border-b border-ink-900/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Layers className="size-4 text-brand-700" />
                      <h3 className="font-display text-base font-bold text-ink-950">
                        {isBn ? "১২টি ভাব ও মুখের অঙ্গের বৈদিক অবস্থান" : isHi ? "12 भाव व चेहरे के अंगों का संरेखण" : "12 Bhavas to Face Zones Correlation"}
                      </h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                    {kundliSync.house_correlations.map((h) => (
                      <div
                        key={h.house}
                        className="p-3.5 rounded-xl bg-white border border-ink-900/10 shadow-2xs space-y-2 hover:border-brand-400 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex size-6 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-900">
                            {h.house}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wide text-brand-800 bg-brand-50 px-2 py-0.5 rounded">
                            {isBn ? h.face_part_bn : isHi ? (h.face_part_hi || h.face_part) : h.face_part}
                          </span>
                        </div>
                        <div>
                          <div className="font-bold text-ink-950 text-xs">
                            {isBn ? h.house_name_bn : isHi ? (h.house_name_hi || h.house_name) : h.house_name}
                          </div>
                          {h.planets_occupying && (
                            <div className="text-[10px] text-amber-800 font-semibold mt-0.5">
                              {isBn ? `অবস্থিত গ্রহ: ${h.planets_occupying_bn || h.planets_occupying}` : isHi ? `स्थित ग्रह: ${h.planets_occupying_hi || h.planets_occupying}` : `Occupying: ${h.planets_occupying}`}
                            </div>
                          )}
                        </div>
                        <p className="text-[11px] text-ink-700 leading-relaxed border-t border-ink-900/5 pt-1.5">
                          {isBn ? h.significance_bn : isHi ? (h.significance_hi || h.significance_en) : h.significance_en}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Til & Masaka Vichar (moles & marks by planet) */}
              {kundliSync.til_masaka && kundliSync.til_masaka.length > 0 && (
                <div className="card-surface p-6 rounded-2xl border border-ink-900/10 space-y-4 shadow-soft">
                  <div className="flex items-center justify-between border-b border-ink-900/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Zap className="size-4 text-brand-700" />
                      <h3 className="font-display text-base font-bold text-ink-950">
                        {isBn ? "তিল ও মসক বিচার (মুখের চিহ্নের সাথে শরীরের মিল)" : isHi ? "तिल व मसक विचार (चेहरे के निशान से शरीर का संरेखण)" : "Til & Masaka Vichar (Facial Marks to Body Alignment)"}
                      </h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {kundliSync.til_masaka.map((til, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-white border border-ink-900/10 shadow-2xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-ink-900 text-xs">
                            {isBn ? til.zone_bn : isHi ? (til.zone_hi || til.zone_en) : til.zone_en}
                          </span>
                          <span className="text-[10px] font-bold text-brand-800 bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
                            {(isBn ? til.planet_bn : isHi ? til.planet_hi : "") || til.planet}
                          </span>
                        </div>
                        <div className="text-[11px] text-brand-950 font-medium">
                          {isBn ? til.type_bn : isHi ? (til.type_hi || til.type_en) : til.type_en}
                        </div>
                        <p className="text-[11px] text-ink-700 leading-relaxed pt-1 border-t border-ink-900/5">
                          {isBn ? til.body_correlation_bn : isHi ? (til.body_correlation_hi || til.body_correlation_en) : til.body_correlation_en}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="card-surface p-8 text-center space-y-4 rounded-2xl border border-brand-400/30 bg-gradient-to-br from-cream-50 to-brand-50/20 shadow-soft">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-500/15 text-brand-900">
                <Compass className="size-7" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-ink-950">
                  {isBn ? "বৈদিক কুণ্ডলী সামঞ্জস্য সংযুক্ত করুন" : isHi ? "वैदिक कुंडली संरेखण जोड़ें" : "Enable Vedic Kundli Synchronization"}
                </h3>
                <p className="mt-1.5 text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                  {isBn
                    ? "আপনার জন্ম তারিখ ও সময় প্রদান করে স্ক্যান করলে ১২টি ভাব, লগ্ন ও কালপুরুষের নক্ষত্র সমন্বিত জ্যোতিষীয় সামঞ্জস্য উন্মোচিত হবে।"
                    : isHi
                    ? "अपनी जन्म तिथि व समय दर्ज करके स्कैन करने पर 12 भाव, लग्न व कालपुरुष नक्षत्रों का मिलान प्राप्त होगा।"
                    : "Enter your birth details before scanning to see the correlation with 12 Bhavas, Lagna Lord, and Kalpurush Nakshatras."}
                </p>
              </div>
              <Button onClick={onAgain} variant="secondary">
                <RefreshCw className="size-4" />
                {isBn ? "নতুন স্ক্যানে জন্ম বিবরণ যোগ করুন" : isHi ? "नए स्कैन में जन्म विवरण जोड़ें" : "Scan Again with Birth Details"}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ---------------- Tab 5: Planetary Forehead Lines ---------------- */}
      {activeTab === "forehead" && (
        <div className="space-y-6">
          <div className="card-surface p-6 rounded-2xl border border-brand-500/20 shadow-soft bg-gradient-to-br from-cream-50 via-cream-100/60 to-brand-50/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-900/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-brand-500/20 text-brand-900 shadow-2xs">
                  <Sparkles className="size-4.5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-ink-950">
                    {isBn
                      ? "কপালের রেখা ও গ্রহীয় ভাঁজ বিশ্লেষণ"
                      : isHi
                      ? "माथे की रेखाएं व ग्रह सिलवटें विश्लेषण"
                      : "Forehead Lines & Planetary Folds Analysis"}
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    {isBn
                      ? "বৈদিক সমুদ্র শাস্ত্র গ্রহীয় রেখা বিশ্লেষণ (শনি, বৃহস্পতি, মঙ্গল, সূর্য, চন্দ্র, শুক্র, বুধ)"
                      : isHi
                      ? "वैदिक सामुद्रिक शास्त्र ग्रहीय रेखा विश्लेषण"
                      : "Vedic Samudrika Shastra planetary crease line biometrics"}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold bg-brand-500/15 text-brand-900 border border-brand-400/30">
                {scanResult?.forehead_lines_count === 0
                  ? (isBn ? "মসৃণ কপাল (০টি রেখা)" : isHi ? "चिकना माथा (0 रेखाएं)" : "Smooth Forehead (0 lines)")
                  : `${scanResult?.forehead_lines_count || 0} ${isBn ? "টি গ্রহীয় রেখা সনাক্ত" : isHi ? "ग्रहीय रेखाएं मिलीं" : "Planetary Lines Detected"}`}
              </span>
            </div>

            {/* Shastra Interpretation Box */}
            {scanResult?.forehead_lines_shastra && (
              <div className="p-4 rounded-xl bg-white/90 border border-brand-300/30 shadow-xs space-y-1.5">
                <h4 className="font-display text-sm font-bold text-brand-950 flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-brand-600" />
                  {own(scanResult.forehead_lines_shastra, "title", language)}
                </h4>
                <p className="text-xs leading-relaxed text-ink-800">
                  {own(scanResult.forehead_lines_shastra, "meaning", language)}
                </p>
              </div>
            )}

            {/* Individual Detected Planetary Lines Grid */}
            {scanResult?.forehead_lines_data && scanResult.forehead_lines_data.length > 0 && (
              <div className="space-y-2 pt-1">
                <h5 className="text-[11px] font-bold uppercase tracking-wider text-ink-600">
                  {isBn ? "সনাক্তকৃত গ্রহীয় রেখাসমূহ" : isHi ? "पहचानी गई ग्रहीय रेखाएं" : "Identified Planetary Tracks"}
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {scanResult.forehead_lines_data.map((lineTrack, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-white/80 border border-ink-900/5 text-xs shadow-2xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex size-5 items-center justify-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-900">
                          {i + 1}
                        </span>
                        <div>
                          <div className="font-bold text-ink-900">{(isBn ? lineTrack.planet_name_bn : isHi ? lineTrack.planet_name_hi : "") || lineTrack.planet_name}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {lineTrack.is_continuous
                                  ? isBn ? "অখণ্ড" : isHi ? "अखंड" : "Unbroken"
                                  : isBn ? "খণ্ডিত" : isHi ? "खंडित" : "Broken"}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-50 text-brand-800 border border-brand-200">
                          {Math.round(lineTrack.prominence * 100)}% {isBn ? "গভীরতা" : isHi ? "गहराई" : "depth"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {(insights?.forehead?.lines ?? []).map((l) => (
              <div key={l.planet} className="rounded-xl border border-ink-900/10 bg-white p-4">
                <h4 className="font-display text-sm font-bold text-ink-950">
                  {own(l, "name", language)} ·{" "}
                  {l.clear ? (isBn ? "স্পষ্ট" : isHi ? "स्पष्ट" : "clear") : isBn ? "ভাঙা" : isHi ? "टूटी" : "broken"}
                </h4>
                {own(l, "about", language) ? <p className="text-xs text-muted-foreground">{own(l, "about", language)}</p> : null}
                <p className="mt-1 text-sm leading-relaxed text-ink-700">{own(l, "text", language)}</p>
                {own(l, "more", language) ? (
                  <p className="mt-1 text-sm leading-relaxed text-ink-700">{own(l, "more", language)}</p>
                ) : null}
              </div>
            ))}
            {(insights?.forehead?.combos ?? []).filter((c) => c.id !== "none" || !scanResult?.forehead_lines_shastra).map((c) => (
              <div key={c.id} className="rounded-xl border border-brand-300/60 bg-brand-50/60 p-4">
                <h4 className="font-display text-sm font-bold text-ink-950">{own(c, "title", language)}</h4>
                <p className="mt-1 text-sm leading-relaxed text-ink-800">{own(c, "text", language)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- Tab 6: Vedic Remedies & Gemstones ---------------- */}
      {activeTab === "remedies" && (
        <div className="space-y-6">
          <div className="card-surface p-6 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-cream-50 via-emerald-50/20 to-brand-50/30 space-y-4 shadow-soft">
            <div className="flex items-center justify-between border-b border-ink-900/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-800 shadow-2xs">
                  <ShieldCheck className="size-4.5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-ink-950">
                    {isBn ? "সামুদ্রিক ও বৈদিক শাস্ত্রীয় প্রতিকার" : isHi ? "सामुद्रिक व वैदिक उपाय" : "Classical Vedic Remedies & Upayas"}
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    {isBn ? "আপনার মুখ ও জন্মকুণ্ডলী যা চায়" : isHi ? "आपके चेहरे और जन्म कुंडली के अनुसार" : "From what your face and birth chart show"}
                  </p>
                </div>
              </div>
            </div>

            {(insights?.remedies ?? []).length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {(insights?.remedies ?? []).map((r) => (
                  <div key={r.id} className="rounded-xl border border-ink-900/10 bg-white p-4 shadow-2xs">
                    <h4 className="font-display text-sm font-bold text-ink-950">{own(r, "title", language)}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-ink-700">{own(r, "text", language)}</p>
                    {r.steps?.length ? (
                      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-ink-800">
                        {r.steps.map((s, i) => (
                          <li key={i}>{own(s, "text", language)}</li>
                        ))}
                      </ol>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
            {kundliSync?.remedies && kundliSync.remedies.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {kundliSync.remedies.map((rem, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-white border border-ink-900/10 shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {(isBn ? rem.category_bn : isHi ? rem.category_hi : "") || rem.category}
                      </span>
                      {rem.gemstone && (
                        <span className="text-[11px] font-bold text-brand-900 bg-brand-50 px-2 py-0.5 rounded">
                          {(isBn ? rem.gemstone_bn : isHi ? rem.gemstone_hi : "") || rem.gemstone}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-800 leading-relaxed">
                      {isBn ? rem.upaya_bn || rem.upaya_en : isHi ? rem.upaya_hi || rem.upaya_en : rem.upaya_en}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Expandable Technical Biometric Ratios */}
      {measures.length > 0 && (
        <div className="card-surface p-4 rounded-xl border border-ink-900/10 text-xs">
          <button
            type="button"
            onClick={() => setShowBiometrics(!showBiometrics)}
            className="flex w-full items-center justify-between font-semibold text-ink-800 hover:text-ink-950"
          >
            <span className="flex items-center gap-1.5">
              <Info className="size-4 text-brand-700" />
              {isBn
                ? `${digits(measures.length, "bn")}টি মাপ দেখুন`
                : isHi
                ? `${measures.length} माप देखें`
                : `View ${measures.length} measurements`}
            </span>
            {showBiometrics ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>

          {showBiometrics && (
            <div className="mt-3 pt-3 border-t border-ink-900/10 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-ink-900/10 text-[10px] uppercase text-muted-foreground">
                    <th className="py-1.5 pr-2">{isBn ? "পরিমাপ" : isHi ? "माप" : "Metric"}</th>
                    <th className="py-1.5 px-2">{isBn ? "মান" : isHi ? "मान" : "Value"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/5 text-[11px]">
                  {measures.map(([key, item]) => (
                    <tr key={key} className="hover:bg-cream-100/50">
                      <td className="py-1.5 pr-2 font-medium text-ink-900">{own(item, "name", language)}</td>
                      <td className="py-1.5 px-2 font-mono font-bold text-ink-950">{item.value.toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <p className="px-2 text-center text-xs leading-relaxed text-muted-foreground">
        {ui.disclaimer}
      </p>

      <Button variant="secondary" onClick={onAgain} className="w-full">
        <RefreshCw className="size-4" />
        {ui.readAnother}
      </Button>
    </div>
  );
}


/* --------------------------------------------------------------- AI Guru Voice Player */
function AudioGuruPlayer({
  reading,
  scanResult,
  language,
}: {
  reading: FaceReading;
  scanResult: FaceScanResponse | null;
  language: FaceReadingLanguage;
}) {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isPaused, setIsPaused] = React.useState(false);
  const [supported, setSupported] = React.useState(true);

  React.useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handlePlay = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    window.speechSynthesis.cancel();

    // Speak only what this scan found; a part it could not read is left out.
    const isBn = language === "bn";
    const isHi = language === "hi";
    const element = scanResult?.pancha_mahabhuta;
    const elementName = isBn ? element?.element_bn : isHi ? element?.element_hi : element?.dominant_element;
    const ayurveda = scanResult?.ayurvedic_prakriti;
    const prakriti = isBn ? ayurveda?.prakriti_type_bn : isHi ? ayurveda?.prakriti_type_hi : ayurveda?.prakriti_type;
    const traits = (scanResult?.face_insights?.traits ?? []).slice(0, 4);
    const script = [
      isBn ? "নমস্কার। আপনার মুখের বিশ্লেষণ তৈরি।" : isHi ? "नमस्ते। आपके चेहरे का विश्लेषण तैयार है।" : "Namaste. Your face reading is ready.",
      elementName &&
        (isBn ? `আপনার প্রধান তত্ত্ব ${elementName}।` : isHi ? `आपका प्रमुख तत्व ${elementName} है।` : `Your main element is ${elementName}.`),
      prakriti &&
        (isBn
          ? `মুখের গড়ন অনুযায়ী আপনার প্রকৃতি ${prakriti}।`
          : isHi
            ? `चेहरे की बनावट के अनुसार आपकी प्रकृति ${prakriti} है।`
            : `From your face shape, your Ayurvedic type is ${prakriti}.`),
      own(scanResult?.tri_zone_analysis, "desc", language),
      ...traits.map((t) => own(t, "text", language)),
    ]
      .filter(Boolean)
      .join(" ");

    const utterance = new SpeechSynthesisUtterance(script);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const targetLang = isBn ? "bn" : isHi ? "hi" : "en";
    utterance.lang = isBn ? "bn-IN" : isHi ? "hi-IN" : "en-IN";
    const voice = voices.find((v) => v.lang.toLowerCase().startsWith(targetLang));
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      setIsPlaying(false);
    }
  };

  const handleStop = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  if (!supported) return null;

  const isBn = language === "bn";
  const isHi = language === "hi";

  return (
    <div className="rounded-xl border border-brand-400/30 bg-gradient-to-r from-amber-500/10 via-cream-100/80 to-brand-500/10 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-brand-500 text-ink-950 shadow-sm">
          {isPlaying ? <Volume2 className="size-4.5 animate-pulse" /> : <VolumeX className="size-4.5" />}
        </span>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-ink-950">
              {isBn ? "এআই শাস্ত্রজ্ঞ গুরুর কন্ঠে শুনুন" : isHi ? "एआई शास्त्रीय गुरु की वाणी में सुनें" : "AI Guru Audio Narration"}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            {isBn
              ? "মুখাবয়বের মূল সারসংক্ষেপ ও শাস্ত্রীয় ভবিষ্যদ্বাণী অডিও শুনুন"
              : isHi
              ? "मुखाकृति का मुख्य सारांश व भविष्यवाणी ऑडियो में सुनें"
              : "Listen to the executive voice summary of your Vedic face reading"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {isPlaying ? (
          <>
            <button
              type="button"
              onClick={handlePause}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold shadow-xs hover:bg-amber-700 cursor-pointer"
            >
              <Pause className="size-3.5" />
              <span>{isBn ? "থামান" : isHi ? "रोकें" : "Pause"}</span>
            </button>
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cream-200 text-ink-800 text-xs font-semibold hover:bg-cream-300 cursor-pointer"
            >
              <span>{isBn ? "বন্ধ করুন" : isHi ? "बंद" : "Stop"}</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handlePlay}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-500 text-ink-950 text-xs font-bold shadow-xs hover:bg-brand-600 cursor-pointer"
          >
            <Play className="size-3.5 fill-current" />
            <span>{isPaused ? (isBn ? "চালু রাখুন" : isHi ? "जारी रखें" : "Resume") : (isBn ? "প্লে করুন" : isHi ? "सुनें" : "Play Guru Audio")}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- 100-Year Life Timeline View */
/** The server names them "Agni (Fire)"; look the element up by its English word. */
function elementScore(scores: Record<string, number> | undefined, key: string) {
  return Object.entries(scores ?? {}).find(([k]) => k.toLowerCase().includes(key))?.[1] ?? 0;
}

function Timeline100View({
  scanResult,
  language,
}: {
  scanResult: FaceScanResponse | null;
  language: FaceReadingLanguage;
}) {
  const isBn = language === "bn";
  const isHi = language === "hi";

  const summary = scanResult?.timeline_100_summary;
  const timelineGender = summary?.gender === "female" ? "female" : "male";
  const readingId = scanResult?.reading?.id ?? null;
  const insights = scanResult?.face_insights;
  const [selectedAge, setSelectedAge] = React.useState<number>(summary?.age ?? 28);
  const [activeInfo, setActiveInfo] = React.useState<any>(scanResult?.timeline_100_summary || null);
  const [loadingAge, setLoadingAge] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    const fetchAgeForecast = async () => {
      setLoadingAge(true);
      try {
        const res = await faceReadingApi.timelineAge(selectedAge, timelineGender, readingId);
        if (!cancelled && res) {
          setActiveInfo(res);
        }
      } catch {
        // Keep the last real forecast on screen rather than inventing one.
        if (!cancelled) {
          toast.error(
            isBn
              ? "এই বয়সের পূর্বাভাস আনা যায়নি। আবার চেষ্টা করুন।"
              : isHi
              ? "इस आयु का पूर्वानुमान नहीं मिल सका। फिर से प्रयास करें।"
              : "Could not load the forecast for this age. Please try again.",
          );
        }
      } finally {
        if (!cancelled) setLoadingAge(false);
      }
    };

    const id = setTimeout(() => void fetchAgeForecast(), 250);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [selectedAge, timelineGender, readingId, isBn, isHi]);

  return (
    <div className="space-y-6">
      {/* Interactive Age Slider Card */}
      <div className="card-surface p-6 rounded-2xl border border-brand-500/20 bg-gradient-to-br from-cream-50 via-cream-100/70 to-brand-50/30 space-y-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-500/20 text-brand-900 shadow-2xs">
              <Clock className="size-5" />
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-brand-900">
                {isBn ? "১০০ বছরের বৈদিক আয়ু ও ভাগ্য চক্র" : isHi ? "100 वर्षीय वैदिक आयु व भाग्य चक्र" : "100-Year Life Luck Age Map"}
              </div>
              <h3 className="font-display text-lg font-bold text-ink-950">
                {isBn ? `বয়স নির্বাচন করুন: ${selectedAge} বছর` : isHi ? `आयु चुनें: ${selectedAge} वर्ष` : `Selected Age: ${selectedAge} Years`}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-sm px-3.5 py-1 rounded-full bg-brand-500 font-bold text-ink-950 shadow-sm border border-brand-400">
              {isBn ? `বয়স ${selectedAge}` : isHi ? `आयु ${selectedAge}` : `Age ${selectedAge}`}
            </span>
          </div>
        </div>

        {/* Slider Control */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>{isBn ? "১ বছর (শৈশব)" : isHi ? "1 वर्ष (शैशव)" : "1 Year (Childhood)"}</span>
            <span>{isBn ? "৫০ বছর (মধ্যবয়স)" : isHi ? "50 वर्ष (मध्यावस्था)" : "50 Years (Midlife)"}</span>
            <span>{isBn ? "১০০ বছর (পূর্ণায়ু)" : isHi ? "100 वर्ष (दीर्घायु)" : "100 Years (Longevity)"}</span>
          </div>
          <input
            type="range"
            min={1}
            max={100}
            value={selectedAge}
            onChange={(e) => setSelectedAge(Number(e.target.value))}
            className="w-full accent-brand-600 h-2 bg-cream-200 rounded-lg cursor-pointer"
          />
        </div>

        {/* Selected Age Forecast Box */}
        <div className="p-4 rounded-xl bg-white border border-brand-300/40 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-900/10 pb-2">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-brand-600 animate-ping" />
              <span className="font-bold text-ink-950 text-sm">
                {isBn ? (activeInfo?.epoch_name_bn || "বর্তমান ভাগ্য মণ্ডল") : isHi ? (activeInfo?.epoch_name_hi || "वर्तमान भाग्य मंडल") : (activeInfo?.epoch_name_en || "Active Age Zone")}
              </span>
            </div>
            {activeInfo?.governor_planet && (
              <span className="text-[11px] font-bold text-brand-900 bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
                {isBn ? "অধিপতি গ্রহ" : isHi ? "स्वामी ग्रह" : "Ruled by"}: {own(activeInfo, "governor", language) || activeInfo.governor_planet}
              </span>
            )}
          </div>

          <p className="text-xs text-ink-800 leading-relaxed">
            {loadingAge
              ? (isBn ? "গণনা করা হচ্ছে…" : isHi ? "गणना हो रही है…" : "Calculating forecast…")
              : (isBn ? (activeInfo?.prediction_bn || activeInfo?.prediction_en) : isHi ? (activeInfo?.prediction_hi || activeInfo?.prediction_en) : activeInfo?.prediction_en)}
          </p>
        </div>
      </div>

      {insights ? <AgeRegions insights={insights} language={language} /> : null}
    </div>
  );
}

/* --------------------------------------------------------------- Ayurvedic Tridosha View */
function AyurvedaView({
  scanResult,
  language,
}: {
  scanResult: FaceScanResponse | null;
  language: FaceReadingLanguage;
}) {
  const isBn = language === "bn";
  const isHi = language === "hi";
  const ayurveda = scanResult?.ayurvedic_prakriti;

  if (!ayurveda) {
    return (
      <div className="card-surface p-8 text-center text-muted-foreground rounded-2xl border border-ink-900/10">
        {isBn ? "এই ছবি থেকে আয়ুর্বেদিক প্রকৃতি জানা যায়নি।" : isHi ? "इस फ़ोटो से आयुर्वेदिक प्रकृति नहीं मिल सकी।" : "The Ayurvedic type could not be read from this photo."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner with Dominant Prakriti & Ojas */}
      <div className="card-surface p-6 rounded-2xl border border-brand-500/20 bg-gradient-to-br from-cream-50 via-cream-100/70 to-brand-50/30 space-y-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-500/20 text-brand-900 shadow-2xs">
              <Activity className="size-5" />
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-brand-900">
                {isBn ? "মুখাবয়ব থেকে নির্ণীত প্রকৃত সংবিধান" : isHi ? "मुखाकृति से निर्धारित त्रिदोष प्रकृति" : "Facial Constitutional Prakriti"}
              </div>
              <h3 className="font-display text-lg font-bold text-ink-950">
                {isBn ? ayurveda.constitution_bn : isHi ? ayurveda.constitution_hi : ayurveda.constitution_en}
              </h3>
            </div>
          </div>

          {typeof ayurveda.ojas_score === "number" && (
            <div className="flex items-center gap-2">
              <span className="text-xs px-3 py-1 rounded-full font-bold bg-emerald-500/15 text-emerald-900 border border-emerald-300">
                {isBn ? `ওজস তেজ: ${ayurveda.ojas_score}%` : isHi ? `ओजस तेज: ${ayurveda.ojas_score}%` : `Ojas Radiance: ${ayurveda.ojas_score}%`}
              </span>
            </div>
          )}
          {ayurveda.basis_note_en && (
            <p className="basis-full text-[11px] leading-relaxed text-ink-700">
              {isBn ? ayurveda.basis_note_bn : isHi ? ayurveda.basis_note_hi : ayurveda.basis_note_en}
            </p>
          )}
        </div>

        {/* 3 Doshas Distribution Meter */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink-700">
            {isBn ? "ত্রিদোষ শতকরা বিন্যাস" : isHi ? "त्रिदोष प्रतिशत वितरण" : "Tridosha Balance Distribution"}
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Vata */}
            <div className="p-3.5 rounded-xl bg-white border border-sky-200/70 shadow-2xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-900">{isBn ? "বাত (বায়ু)" : isHi ? "वात (वायु)" : "Vata (Air)"}</span>
                <span className="font-mono text-sm font-bold text-sky-950">{ayurveda.vata_percentage}%</span>
              </div>
              <div className="w-full bg-sky-100 rounded-full h-2 overflow-hidden">
                <div className="bg-sky-500 h-2 rounded-full" style={{ width: `${ayurveda.vata_percentage}%` }} />
              </div>
              <p className="text-[10px] text-muted-foreground">
                {isBn ? "চঞ্চল চোখ, পাতলা ঠোঁট, পরিবর্তনশীলতা" : isHi ? "गति, तेज़ सोच, फुर्ती" : "Movement, quick thinking, agility"}
              </p>
            </div>

            {/* Pitta */}
            <div className="p-3.5 rounded-xl bg-white border border-rose-200/70 shadow-2xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-900">{isBn ? "পিত্ত (অগ্নি)" : isHi ? "पित्त (अग्नि)" : "Pitta (Fire)"}</span>
                <span className="font-mono text-sm font-bold text-rose-950">{ayurveda.pitta_percentage}%</span>
              </div>
              <div className="w-full bg-rose-100 rounded-full h-2 overflow-hidden">
                <div className="bg-rose-500 h-2 rounded-full" style={{ width: `${ayurveda.pitta_percentage}%` }} />
              </div>
              <p className="text-[10px] text-muted-foreground">
                {isBn ? "তীক্ষ্ণ দৃষ্টি, লালচে আভা, মেধা ও তেজ" : isHi ? "तेज, पैनी दृष्टि, पाचन" : "Intensity, sharp vision, metabolism"}
              </p>
            </div>

            {/* Kapha */}
            <div className="p-3.5 rounded-xl bg-white border border-emerald-200/70 shadow-2xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">{isBn ? "কফ (মাটি ও জল)" : isHi ? "कफ (पृथ्वी)" : "Kapha (Earth)"}</span>
                <span className="font-mono text-sm font-bold text-emerald-950">{ayurveda.kapha_percentage}%</span>
              </div>
              <div className="w-full bg-emerald-100 rounded-full h-2 overflow-hidden">
                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${ayurveda.kapha_percentage}%` }} />
              </div>
              <p className="text-[10px] text-muted-foreground">
                {isBn ? "উজ্জ্বল ত্বক, স্নেহপূর্ণ দৃষ্টি, স্থিরতা ও সহন" : isHi ? "स्थिरता, सहनशक्ति, पोषण" : "Stability, endurance, nourishment"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Ahara & Vihara Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Diet / Ahara */}
        <div className="card-surface p-5 rounded-2xl border border-emerald-200 bg-white shadow-soft space-y-3">
          <div className="flex items-center gap-2 border-b border-ink-900/10 pb-2.5">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <Sparkles className="size-4" />
            </span>
            <h4 className="font-display text-sm font-bold text-ink-950">
              {isBn ? "আহার পরামর্শ" : isHi ? "आहार निर्देश" : "Dietary Regimen (Ahara)"}
            </h4>
          </div>
          <p className="text-xs text-ink-800 leading-relaxed">
            {isBn ? ayurveda.diet_advice_bn : isHi ? ayurveda.diet_advice_hi : ayurveda.diet_advice_en}
          </p>
        </div>

        {/* Lifestyle / Vihara */}
        <div className="card-surface p-5 rounded-2xl border border-brand-200 bg-white shadow-soft space-y-3">
          <div className="flex items-center gap-2 border-b border-ink-900/10 pb-2.5">
            <span className="flex size-7 items-center justify-center rounded-lg bg-brand-100 text-brand-800">
              <ShieldCheck className="size-4" />
            </span>
            <h4 className="font-display text-sm font-bold text-ink-950">
              {isBn ? "বিহার ও জীবনচর্যা" : isHi ? "विहार व दिनचर्या" : "Lifestyle & Daily Flow (Vihara)"}
            </h4>
          </div>
          <p className="text-xs text-ink-800 leading-relaxed">
            {isBn ? ayurveda.lifestyle_advice_bn : isHi ? ayurveda.lifestyle_advice_hi : ayurveda.lifestyle_advice_en}
          </p>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- Couple Face Matching View */
function CoupleMatchView({
  scanResult,
  language,
}: {
  scanResult: FaceScanResponse | null;
  language: FaceReadingLanguage;
}) {
  const isBn = language === "bn";
  const isHi = language === "hi";

  const fileARef = React.useRef<HTMLInputElement>(null);
  const fileBRef = React.useRef<HTMLInputElement>(null);

  const [partnerAImg, setPartnerAImg] = React.useState<string | null>(scanResult?.visualization_image || null);
  const [partnerBImg, setPartnerBImg] = React.useState<string | null>(null);
  const [partnerABlob, setPartnerABlob] = React.useState<File | null>(null);
  const [partnerBBlob, setPartnerBBlob] = React.useState<File | null>(null);
  // Optional: the couple text for two face shapes needs a man and a woman.
  const meta = scanResult?.mole_detection;
  const [genders, setGenders] = React.useState<{ a: "male" | "female" | null; b: "male" | "female" | null }>(() => {
    const a = meta?.gender_assumed ? null : (meta?.gender_used ?? null);
    return { a, b: a ? (a === "male" ? "female" : "male") : null };
  });
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<CoupleMatchResult | null>(null);

  const handlePartnerAFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPartnerABlob(file);
      const url = createSafeObjectUrl(file) ?? (await readBlobAsDataUrl(file).catch(() => ""));
      if (url) setPartnerAImg(url);
    }
  };

  const handlePartnerBFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPartnerBBlob(file);
      const url = createSafeObjectUrl(file) ?? (await readBlobAsDataUrl(file).catch(() => ""));
      if (url) setPartnerBImg(url);
    }
  };

  const handleRunMatch = async () => {
    if (!partnerBBlob) {
      toast.error(
        isBn ? "সঙ্গীর একটি স্পষ্ট সামনে-মুখ ছবি দিন।" : isHi ? "साथी की एक स्पष्ट सामने से ली गई फ़ोटो दें।" : "Add a clear front-facing photo of your partner.",
      );
      return;
    }
    setLoading(true);
    try {
      const payload: Parameters<typeof faceReadingApi.coupleMatch>[0] = {
        partner_b_image: await fileToBase64(partnerBBlob),
        partner_a_gender: genders.a,
        partner_b_gender: genders.b,
      };
      if (partnerABlob) {
        // a new photo for partner A replaces this scan
        payload.partner_a_image = await fileToBase64(partnerABlob);
      } else if (scanResult?.measurement_details) {
        // the scan's own measurements; the overlay image is never re-scanned
        const mObj: Record<string, number> = {};
        for (const [k, v] of Object.entries(scanResult.measurement_details)) {
          mObj[k] = v.value;
        }
        payload.partner_a_measurements = mObj;
      }

      const res = await faceReadingApi.coupleMatch(payload);
      setResult(res);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "";
      toast.error(msg || (isBn ? "যুগল মিলন সম্পন্ন হতে পারেনি।" : isHi ? "युगल मिलान पूरा नहीं हो सका।" : "Couple matching analysis failed."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="card-surface p-6 rounded-2xl border border-brand-500/20 bg-gradient-to-br from-cream-50 via-rose-50/20 to-brand-50/30 space-y-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/10 pb-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-800 shadow-2xs">
              <Heart className="size-5" />
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-900">
                {isBn ? "বৈদিক সামুদ্রিক যুগল মুখ মিলন" : isHi ? "वैदिक सामुद्रिक युगल मुख मिलन" : "Vedic Couple Face Compatibility"}
              </div>
              <h3 className="font-display text-lg font-bold text-ink-950">
                {isBn ? "দুটি মুখের জ্যামিতি ও মানসিক স্বভাবের মেলবন্ধন" : isHi ? "दो मुखाकृतियों का सामंजस्य व संबंध मिलान" : "Facial Harmony, Synastry & Marital Alignment"}
              </h3>
            </div>
          </div>

          <span className="text-xs px-3 py-1 rounded-full font-bold bg-rose-500/15 text-rose-950 border border-rose-300">
            {isBn ? "যুগল সামুদ্রিক মেলবন্ধন" : isHi ? "युगल सामुद्रिक मिलान" : "Bilateral Compatibility"}
          </span>
        </div>

        {/* Dual Upload Box */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Partner A */}
          <div className="p-4 rounded-xl bg-white border border-ink-900/10 text-center space-y-3 shadow-2xs">
            <span className="text-xs font-bold text-ink-950 block">
              {isBn ? "সঙ্গী ১ (আপনি)" : isHi ? "साथी 1 (आप)" : "Partner A (You)"}
            </span>
            <div className="relative aspect-square max-w-[160px] mx-auto rounded-xl overflow-hidden bg-ink-950/5 border border-dashed border-ink-900/20 flex items-center justify-center">
              {partnerAImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={partnerAImg} alt="Partner A" className="size-full object-cover" />
              ) : (
                <Users className="size-8 text-muted-foreground/40" />
              )}
            </div>
            <button
              type="button"
              onClick={() => fileARef.current?.click()}
              className="text-xs font-semibold text-brand-800 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg border border-brand-200 cursor-pointer inline-flex items-center gap-1.5"
            >
              <Upload className="size-3.5" />
              <span>{isBn ? "ছবি পরিবর্তন করুন" : isHi ? "फ़ोटो बदलें" : "Upload Photo"}</span>
            </button>
            <input ref={fileARef} type="file" accept="image/*" onChange={handlePartnerAFile} className="hidden" />
              <GenderChoice value={genders.a} language={language} onChange={(g) => setGenders((p) => ({ ...p, a: g }))} />
          </div>

          {/* Partner B */}
          <div className="p-4 rounded-xl bg-white border border-ink-900/10 text-center space-y-3 shadow-2xs">
            <span className="text-xs font-bold text-ink-950 block">
              {isBn ? "সঙ্গী ২ (জীবনসঙ্গী)" : isHi ? "साथी 2 (जीवनसाथी)" : "Partner B (Partner)"}
            </span>
            <div className="relative aspect-square max-w-[160px] mx-auto rounded-xl overflow-hidden bg-ink-950/5 border border-dashed border-ink-900/20 flex items-center justify-center">
              {partnerBImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={partnerBImg} alt="Partner B" className="size-full object-cover" />
              ) : (
                <div className="p-4 text-center">
                  <Users className="size-8 text-muted-foreground/40 mx-auto" />
                  <span className="text-[10px] text-muted-foreground block mt-1">
                    {isBn ? "সঙ্গীর ছবি আপলোড করুন" : isHi ? "साथी की फ़ोटो जोड़ें" : "Upload Partner Photo"}
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileBRef.current?.click()}
              className="text-xs font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg border border-rose-200 cursor-pointer inline-flex items-center gap-1.5"
            >
              <Upload className="size-3.5" />
              <span>{isBn ? "সঙ্গীর ছবি নির্বাচন করুন" : isHi ? "साथी की फ़ोटो चुनें" : "Upload Photo"}</span>
            </button>
            <input ref={fileBRef} type="file" accept="image/*" onChange={handlePartnerBFile} className="hidden" />
              <GenderChoice value={genders.b} language={language} onChange={(g) => setGenders((p) => ({ ...p, b: g }))} />
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 text-center">
          <Button
            onClick={handleRunMatch}
            disabled={loading || !partnerBBlob}
            className="w-full sm:w-auto px-8 bg-rose-600 hover:bg-rose-700 text-white font-bold"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Heart className="size-4 fill-current" />}
            <span>{isBn ? "যুগল মুখ মিলন বিশ্লেষণ করুন" : isHi ? "युगल मुख मिलन विश्लेषण करें" : "Analyze Couple Compatibility"}</span>
          </Button>
        </div>
      </div>

      {/* Match Results Display */}
      {result && (
        <div className="card-surface p-6 rounded-2xl border border-rose-300/40 bg-white space-y-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-900/10 pb-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-900">
                {isBn ? "মুখ মিলন ফলাফল" : isHi ? "मुख मिलन परिणाम" : "Mukha Milan Results"}
              </div>
              <h3 className="font-display text-xl font-bold text-ink-950">
                {isBn
                  ? (result.is_harmonious ? "উচ্চ সামঞ্জস্য ও রাজযোটক" : "সাধারণ সমন্বয়")
                  : isHi
                  ? (result.is_harmonious ? "उच्च सामंजस्य एवं राजयोटक" : "मध्यम सामंजस्य")
                  : (result.is_harmonious ? "High Harmony & Natural Alignment" : "Moderate Alignment")}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-lg font-bold px-4 py-1.5 rounded-full bg-rose-50 text-rose-950 border border-rose-300 shadow-2xs">
                {result.overall_compatibility_score}% {isBn ? "মিল" : isHi ? "मेल" : "Match"}
              </span>
              <FeaturePdfButton
                endpoint={endpoints.faceReading.coupleMatchPdf}
                filenamePrefix="CoupleMukhaMilan"
                subjectName="Couple_Match"
                compact
                getPayload={(pdfLang) => ({
                  match_data: result as unknown as Record<string, unknown>,
                  partner_a_name: "Partner A",
                  partner_b_name: "Partner B",
                  language: pdfLang,
                })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-cream-50 border border-ink-900/5 space-y-1">
              <div className="text-muted-foreground font-semibold">{isBn ? "যোগাযোগ ও মতৈক্য" : isHi ? "संवाद व विचार सामंजस्य" : "Communication Harmony"}</div>
              <div className="text-base font-bold text-ink-950">{result.communication_harmony_score}%</div>
              <div className="w-full bg-cream-200 rounded-full h-1.5 overflow-hidden">
                <div className="bg-brand-600 h-1.5 rounded-full" style={{ width: `${result.communication_harmony_score}%` }} />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-cream-50 border border-ink-900/5 space-y-1">
              <div className="text-muted-foreground font-semibold">{isBn ? "ভাগ্য ও জীবনের লক্ষ্য মেলবন্ধন" : isHi ? "भाग्य व जीवन लक्ष्य मिलान" : "Destiny Alignment"}</div>
              <div className="text-base font-bold text-ink-950">{result.destiny_alignment_score}%</div>
              <div className="w-full bg-cream-200 rounded-full h-1.5 overflow-hidden">
                <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${result.destiny_alignment_score}%` }} />
              </div>
            </div>
          </div>

          {result.element_pair ? (
            <div className="space-y-1.5 rounded-xl border border-brand-300/60 bg-brand-50/60 p-4">
              <h4 className="font-display text-sm font-bold text-ink-950">
                {isBn ? "দুই মুখের গড়ন একসঙ্গে" : isHi ? "दोनों चेहरों की बनावट साथ में" : "Your face shapes together"}
              </h4>
              <p className="text-xs text-muted-foreground">
                {own(result.element_pair, "a_name", language)} · {own(result.element_pair, "b_name", language)}
              </p>
              <p className="text-sm leading-relaxed text-ink-800">{own(result.element_pair, "text", language)}</p>
              {own(result.element_pair, "couple", language) ? (
                <p className="text-sm leading-relaxed text-ink-800">{own(result.element_pair, "couple", language)}</p>
              ) : null}
            </div>
          ) : null}

          {/* Strengths */}
          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-ink-950 uppercase tracking-wide text-[11px]">
              {isBn ? "সম্পর্কের প্রধান শক্তিমত্তা" : isHi ? "संबंध की प्रमुख शक्तियां" : "Key Relationship Strengths"}
            </h4>
            <div className="space-y-1.5">
              {(isBn ? result.strengths_bn : isHi ? result.strengths_hi : result.strengths_en).map((s, idx) => (
                <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-cream-50 text-ink-800">
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>

          {((isBn ? result.challenges_bn : isHi ? result.challenges_hi : result.challenges_en) ?? []).length > 0 && (
            <div className="p-4 rounded-xl bg-white border border-amber-200 text-xs space-y-2">
              <h4 className="font-bold text-ink-950 uppercase tracking-wide text-[11px]">
                {isBn ? "যেখানে যত্ন দরকার" : isHi ? "जहाँ ध्यान देना है" : "Where to take care"}
              </h4>
              <div className="space-y-1.5">
                {((isBn ? result.challenges_bn : isHi ? result.challenges_hi : result.challenges_en) ?? []).map((c, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-amber-50/60 text-ink-800">
                    <Info className="size-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Advice */}
          <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200/60 text-xs space-y-1.5">
            <h4 className="font-bold text-rose-950 flex items-center gap-1.5">
              <Sparkles className="size-4 text-rose-700" />
              <span>{isBn ? "শাস্ত্রীয় দাম্পত্য পরামর্শ" : isHi ? "शास्त्रीय दांपत्य परामर्श" : "Vedic Harmonizing Advice"}</span>
            </h4>
            <p className="text-ink-800 leading-relaxed">
              {isBn ? result.harmonizing_advice_bn : isHi ? result.harmonizing_advice_hi : result.harmonizing_advice_en}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function GenderChoice({
  value,
  language,
  onChange,
}: {
  value: "male" | "female" | null;
  language: FaceReadingLanguage;
  onChange: (g: "male" | "female" | null) => void;
}) {
  const label = (g: "male" | "female") =>
    g === "male" ? { en: "Man", bn: "পুরুষ", hi: "पुरुष" }[language] : { en: "Woman", bn: "নারী", hi: "महिला" }[language];
  return (
    <div className="flex justify-center gap-2">
      {(["male", "female"] as const).map((g) => (
        <button
          key={g}
          type="button"
          aria-pressed={value === g}
          onClick={() => onChange(value === g ? null : g)}
          className={cn(
            "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold text-ink-900",
            value === g ? "border-brand-500 bg-brand-100" : "border-ink-900/15 bg-white hover:border-ink-900/40",
          )}
        >
          {label(g)}
        </button>
      ))}
    </div>
  );
}

/* Helper to convert file to base64 */
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}
