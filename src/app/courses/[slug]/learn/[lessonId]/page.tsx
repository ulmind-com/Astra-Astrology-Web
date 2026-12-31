"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  ListVideo,
  Lock,
  Menu,
  MessageSquare,
  MessageSquareQuote,
  PartyPopper,
  PlayCircle,
  Save,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { Alert, Avatar, Badge, Button, EmptyState, LoadingBlock, Modal } from "@/components/ui";
import { fireCelestialConfetti } from "@/components/ui/confetti";
import { courseApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { errorText, istDate, usePick, type ErrorTexts } from "@/lib/pick-language";
import { useAuth } from "@/providers/auth-provider";
import type { CourseDetail, CourseLesson, CourseQuestion, CourseQuestionAnswer, CourseSection, LessonStreamData } from "@/types";

const LESSON_ERRORS: ErrorTexts = {
  sign_in_required: [
    "Please sign in to continue.",
    "এগোতে সাইন ইন করুন।",
    "आगे बढ़ने के लिए साइन इन करें।",
  ],
  enrollment_expired: [
    "Your access to this course has expired.",
    "এই কোর্সে আপনার মেয়াদ শেষ হয়ে গেছে।",
    "इस कोर्स में आपकी पहुंच की अवधि समाप्त हो गई है।",
  ],
  not_enrolled: [
    "You are not enrolled in this course.",
    "আপনি এই কোর্সে ভর্তি নন।",
    "आप इस कोर्स में नामांकित नहीं हैं।",
  ],
  course_not_found: ["Course not found.", "কোর্সটি পাওয়া যায়নি।", "कोर्स नहीं मिला।"],
};

/** Shown to the student as written, unlike an unexpected failure. */
class FormError extends Error {}

export default function LessonClassroomPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isSignedIn } = useAuth();
  const { t, language } = usePick();

  const failureText = React.useCallback(
    (err: unknown, fallback: string) =>
      err instanceof FormError ? err.message : errorText(err, language, LESSON_ERRORS, fallback),
    [language],
  );

  const slug = String(params.slug);
  const lessonId = String(params.lessonId);

  const [activeTab, setActiveTab] = React.useState<"overview" | "curriculum" | "jigyasa" | "notes">("overview");
  const [qaSort, setQaSort] = React.useState<"newest" | "timestamp" | "upvotes">("newest");
  const [isAskingQuestion, setIsAskingQuestion] = React.useState(false);
  const [qTitle, setQTitle] = React.useState("");
  const [qContent, setQContent] = React.useState("");
  const [qUseTimestamp, setQUseTimestamp] = React.useState(true);
  const [qMinutes, setQMinutes] = React.useState(0);
  const [qSeconds, setQSeconds] = React.useState(0);
  const [replyingToQId, setReplyingToQId] = React.useState<string | null>(null);
  const [replyContent, setReplyContent] = React.useState("");
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [expandedSections, setExpandedSections] = React.useState<Record<string, boolean>>({});
  const [watermarkPos, setWatermarkPos] = React.useState<{ top: string; left: string }>({
    top: "18%",
    left: "12%",
  });
  const [showCertificateModal, setShowCertificateModal] = React.useState(false);
  const [issuedCertId, setIssuedCertId] = React.useState<string | null>(null);
  const [issuedCertUrl, setIssuedCertUrl] = React.useState<string | null>(null);
  const [isUpdatingProgress, setIsUpdatingProgress] = React.useState(false);

  // Video Player & Interactive Seek References
  const iframeRef = React.useRef<HTMLIFrameElement | null>(null);
  const playerContainerRef = React.useRef<HTMLDivElement | null>(null);
  const currentPlayheadRef = React.useRef<number>(0);
  // Held in a ref next to the playhead so the completion handler can read
  // both without taking a dependency on the lesson object.
  const lessonDurationRef = React.useRef<number>(0);
  const lastReportedTimeRef = React.useRef<number>(0);
  const activePresenceSecondsRef = React.useRef<number>(0);
  const hasNotifiedResume = React.useRef<boolean>(false);

  // Student Personal Study Notebook States
  const [notesSubTab, setNotesSubTab] = React.useState<"master" | "personal">("master");
  const [personalNotes, setPersonalNotes] = React.useState<string>("");
  const [notesSavedStatus, setNotesSavedStatus] = React.useState<string>("");

  // 1. Fetch Course Detail for curriculum syllabus
  const {
    data: course,
    isLoading: isCourseLoading,
    isError: isCourseError,
  } = useQuery({
    queryKey: ["course-detail", slug],
    queryFn: () => courseApi.getCourseDetail(slug),
    enabled: Boolean(slug),
  });

  // Compute Flattened Lessons for Navigation & Enrollment Gate
  const flattenedLessons = React.useMemo(() => {
    if (!course?.sections) return [];
    const list: (CourseLesson & { sectionTitle: string })[] = [];
    course.sections.forEach((sec) => {
      sec.lessons?.forEach((les) => {
        list.push({ ...les, sectionTitle: sec.title });
      });
    });
    return list;
  }, [course]);

  const currentIndex = flattenedLessons.findIndex((l) => l.id === lessonId);
  const currentLesson = flattenedLessons[currentIndex];
  const prevLesson = currentIndex > 0 ? flattenedLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < flattenedLessons.length - 1
      ? flattenedLessons[currentIndex + 1]
      : null;

  const isFreePreview = Boolean(currentLesson?.is_free_preview);
  const hasAccess = Boolean(course?.is_enrolled || isFreePreview);

  // 2. Fetch Lesson Stream with signed token & dynamic watermark (only if enrolled or free preview)
  const {
    data: streamData,
    isLoading: isStreamLoading,
    isError: isStreamError,
    error: streamError,
    refetch: refetchStream,
  } = useQuery({
    queryKey: ["lesson-stream", course?.id, lessonId],
    queryFn: () => {
      if (!course) throw new Error("Course not loaded");
      return courseApi.getLessonStream(course.id, lessonId);
    },
    enabled: Boolean(course?.id && lessonId && hasAccess),
    // The signed URL expires. Bunny then serves its own 403 page inside the
    // player — which is the "403" students were reporting. Coming back to
    // the tab is the moment a stale one would be used, so refresh then.
    refetchOnWindowFocus: true,
    staleTime: 5 * 60 * 1000,
  });

  // The src is pinned for as long as one lesson is on screen. A refreshed URL
  // is a different string, and handing it to the iframe would reload the
  // player and throw away the student's place in the video. The fresh one is
  // picked up the next time they open a lesson, which is when it is needed.
  const [pinnedEmbedUrl, setPinnedEmbedUrl] = React.useState<string | null>(null);
  React.useEffect(() => {
    setPinnedEmbedUrl(null);
  }, [lessonId]);
  React.useEffect(() => {
    if (streamData?.embed_url) {
      setPinnedEmbedUrl((current) => current ?? streamData.embed_url);
    }
  }, [streamData?.embed_url]);

  // Load personal notes for this lesson from localStorage
  const personalStorageKey = `divinlink_notes_${course?.id || ""}_${lessonId}`;
  React.useEffect(() => {
    if (typeof window !== "undefined" && course?.id && lessonId) {
      const saved = localStorage.getItem(`divinlink_notes_${course.id}_${lessonId}`);
      setPersonalNotes(saved || "");
    }
  }, [course?.id, lessonId]);

  // Save personal notes
  const handleSavePersonalNotes = (content: string) => {
    setPersonalNotes(content);
    if (typeof window !== "undefined" && course?.id && lessonId) {
      localStorage.setItem(personalStorageKey, content);
      setNotesSavedStatus(t("Auto-saved ✓", "সেভ হয়েছে ✓", "सेव हो गया ✓"));
      setTimeout(() => setNotesSavedStatus(""), 2000);
    }
  };

  // Insert current playback timestamp into personal study notes
  const handleInsertTimestampToNotes = () => {
    const curSecs = currentPlayheadRef.current || 0;
    const m = String(Math.floor(curSecs / 60)).padStart(2, "0");
    const s = String(curSecs % 60).padStart(2, "0");
    const tag = `\n[⏱️ ${m}:${s}] - `;
    const updated = personalNotes ? `${personalNotes}${tag}` : tag;
    handleSavePersonalNotes(updated);
    toast.success(t(`Time tag [${m}:${s}] added to your notes!`, `নোটে [${m}:${s}] সময় যুক্ত হয়েছে!`, `नोट में [${m}:${s}] समय जुड़ गया!`));
  };

  // Download personal notes as a study text file
  const handleDownloadNotes = () => {
    if (!personalNotes.trim()) {
      toast.error(t("Your notebook is empty!", "আপনার নোটবুক ফাঁকা!", "आपकी नोटबुक ख़ाली है!"));
      return;
    }
    const header = `DIVINLINK GURUKUL — SACRED STUDY NOTEBOOK\nMasterclass: ${course?.title || ""}\nLesson ID: ${lessonId}\nDate: ${new Date().toLocaleDateString("en-IN")}\n\n----------------------------------------\n\n`;
    const blob = new Blob([header + personalNotes], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DivinLink_Notes_${lessonId.slice(-6)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("Notebook downloaded!", "নোটবুক ডাউনলোড হয়েছে!", "नोटबुक डाउनलोड हो गई!"));
  };

  // Interactive Video Seek to specified seconds (Player.js API & Bunny postMessage)
  const handleSeekTo = (seconds: number, formattedTime?: string) => {
    if (iframeRef.current?.contentWindow) {
      // 1. Standard Player.js command supported by Bunny Stream
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: "command", method: "setCurrentTime", value: seconds }),
        "*"
      );
      // 2. Play command to ensure video starts immediately
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: "command", method: "play", value: null }),
        "*"
      );
      // 3. Fallback seek command
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: "seek", value: seconds }),
        "*"
      );

      const displayTime =
        formattedTime ||
        `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

      toast.info(t(`Video moved to ${displayTime} ⏱️`, `ভিডিও ${displayTime}-এ গেছে ⏱️`, `वीडियो ${displayTime} पर आ गया ⏱️`), {
        id: "seek-toast",
        duration: 2500,
      });

      // Smoothly scroll video player into view on mobile or long page
      playerContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  // 3. Fetch Lesson Questions (Gurukul Jigyasa Forum)
  const {
    data: questions = [],
    isLoading: isQuestionsLoading,
    refetch: refetchQuestions,
  } = useQuery({
    queryKey: ["lesson-questions", course?.id, lessonId, qaSort],
    queryFn: () => {
      if (!course?.id) return [];
      return courseApi.getQuestions(course.id, lessonId, { sort: qaSort });
    },
    enabled: Boolean(course?.id && lessonId),
  });

  // Q&A Mutations
  const askQuestionMutation = useMutation({
    mutationFn: async () => {
      if (!course?.id) throw new Error("Course not loaded");
      if (!course.is_enrolled) {
        throw new FormError(t("Please enroll in this course to participate in Gurukul Jigyasa Q&A.", "প্রশ্ন করতে আগে এই কোর্সে ভর্তি হোন।", "सवाल पूछने के लिए पहले इस कोर्स में नामांकन करें।"));
      }
      if (!qTitle.trim()) throw new FormError(t("Please enter a question title", "প্রশ্নের শিরোনাম লিখুন", "सवाल का शीर्षक लिखें"));
      if (!qContent.trim()) throw new FormError(t("Please describe your question", "প্রশ্নটি বিস্তারিত লিখুন", "अपना सवाल विस्तार से लिखें"));

      const totalSecs = qUseTimestamp ? Math.max(0, qMinutes * 60 + qSeconds) : 0;
      return courseApi.askQuestion(course.id, lessonId, {
        title: qTitle.trim(),
        content: qContent.trim(),
        timestamp_seconds: totalSecs,
      });
    },
    onSuccess: () => {
      toast.success(t("Question posted to Gurukul Jigyasa!", "আপনার প্রশ্ন জমা হয়েছে!", "आपका सवाल जमा हो गया!"));
      setQTitle("");
      setQContent("");
      setIsAskingQuestion(false);
      queryClient.invalidateQueries({ queryKey: ["lesson-questions", course?.id, lessonId] });
    },
    onError: (err: any) => {
      toast.error(failureText(err, t("Failed to post question.", "প্রশ্ন জমা দেওয়া যায়নি।", "सवाल जमा नहीं हो सका।")));
    },
  });

  const upvoteMutation = useMutation({
    mutationFn: async (questionId: string) => courseApi.upvoteQuestion(questionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson-questions", course?.id, lessonId] });
    },
    onError: (err: any) => {
      toast.error(failureText(err, t("Failed to upvote.", "ভোট দেওয়া যায়নি।", "वोट नहीं दिया जा सका।")));
    },
  });

  const answerMutation = useMutation({
    mutationFn: async (questionId: string) => {
      if (!replyContent.trim()) throw new FormError(t("Please write a reply before posting", "আগে উত্তর লিখুন", "पहले जवाब लिखें"));
      return courseApi.answerQuestion(questionId, replyContent.trim());
    },
    onSuccess: () => {
      toast.success(t("Reply submitted to discussion thread!", "আপনার উত্তর জমা হয়েছে!", "आपका जवाब जमा हो गया!"));
      setReplyContent("");
      setReplyingToQId(null);
      queryClient.invalidateQueries({ queryKey: ["lesson-questions", course?.id, lessonId] });
    },
    onError: (err: any) => {
      toast.error(failureText(err, t("Failed to post reply.", "উত্তর জমা দেওয়া যায়নি।", "जवाब जमा नहीं हो सका।")));
    },
  });

  // Expand all sections initially
  React.useEffect(() => {
    if (course?.sections) {
      const initial: Record<string, boolean> = {};
      course.sections.forEach((s) => {
        initial[s.id] = true;
      });
      setExpandedSections(initial);
    }
  }, [course]);

  // Anti-Piracy Watermark Movement (Constrained safely so it never clips off mobile screens)
  React.useEffect(() => {
    const timer = setInterval(() => {
      const randomTop = Math.floor(Math.random() * 55) + 15; // 15% to 70%
      const randomLeft = Math.floor(Math.random() * 32) + 8; // 8% to 40% (Guaranteed 100% visible on mobile!)
      setWatermarkPos({ top: `${randomTop}%`, left: `${randomLeft}%` });
    }, 12000);
    return () => clearInterval(timer);
  }, []);

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [id]: prev[id] === undefined ? false : !prev[id],
    }));
  };

  const progressLockRef = React.useRef(false);
  const handleMarkComplete = React.useCallback(async () => {
    if (!course || !course.is_enrolled || isUpdatingProgress || progressLockRef.current) return;
    progressLockRef.current = true;
    try {
      setIsUpdatingProgress(true);
      // Determine effective watch position: max of reported playhead and active presence time
      const watchSecs = Math.max(currentPlayheadRef.current, activePresenceSecondsRef.current);
      const duration =
        lessonDurationRef.current ||
        (currentLesson?.duration_minutes ? currentLesson.duration_minutes * 60 : 0);

      const res = await courseApi.updateProgress(course.id, lessonId, {
        watched_seconds: Math.round(watchSecs),
        total_seconds: duration || Math.round(watchSecs),
        mark_completed: true,
      });

      // The server decides whether it counts. Marking the lesson done here
      // regardless would show a tick the next refresh takes away again.
      if (!res.is_lesson_completed) {
        toast.info(
          (language === "en" && res.message) ||
            t("Please watch a little more of this lesson before marking it complete.", "সম্পন্ন করার আগে লেসনটি আরও একটু দেখুন।", "पूरा करने से पहले इस पाठ को थोड़ा और देखें।"),
        );
        return;
      }

      queryClient.setQueryData(["course-detail", slug], (old: any) => {
        if (!old) return old;
        const newSections = old.sections?.map((sec: any) => ({
          ...sec,
          lessons: sec.lessons?.map((les: any) =>
            les.id === lessonId ? { ...les, is_completed: true } : les
          ),
        }));
        return {
          ...old,
          user_progress_percent: res.progress_percent ?? old.user_progress_percent,
          sections: newSections,
        };
      });

      toast.success(t("Lesson completed!", "লেসন সম্পন্ন হয়েছে!", "पाठ पूरा हुआ!"));
      await queryClient.invalidateQueries({ queryKey: ["course-detail", slug] });

      if (res.certificate_issued) {
        if (res.certificate_id) {
          setIssuedCertId(res.certificate_id);
        }
        if (res.certificate_url) {
          setIssuedCertUrl(res.certificate_url);
        }
        setShowCertificateModal(true);
        fireCelestialConfetti();
      } else if (nextLesson) {
        router.push(`/courses/${slug}/learn/${nextLesson.id}`);
      }
    } catch (err) {
      toast.error(failureText(err, t("Failed to save lesson progress.", "লেসনের অগ্রগতি সেভ করা যায়নি।", "पाठ की प्रगति सेव नहीं हो सकी।")));
    } finally {
      progressLockRef.current = false;
      setIsUpdatingProgress(false);
    }
  }, [course, failureText, isUpdatingProgress, language, lessonId, nextLesson, queryClient, router, slug, t]);

  React.useEffect(() => {
    lessonDurationRef.current = (currentLesson?.duration_minutes || 0) * 60;
  }, [currentLesson?.duration_minutes]);

  // Sync active presence seconds from previously saved progress
  React.useEffect(() => {
    activePresenceSecondsRef.current = streamData?.last_watched_seconds ?? 0;
  }, [lessonId, streamData?.last_watched_seconds]);

  // Active classroom presence ticker (increments while student is actively on the tab)
  React.useEffect(() => {
    const ticker = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        activePresenceSecondsRef.current += 1;
      }
    }, 1000);
    return () => clearInterval(ticker);
  }, [lessonId]);

  // Listen for Bunny Stream and YouTube Player API messages
  React.useEffect(() => {
    const handlePlayerMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;

        // 1. YouTube IFrame Player API progress & duration delivery
        if (data?.event === "infoDelivery" && data?.info) {
          if (typeof data.info.currentTime === "number" && data.info.currentTime > 0) {
            currentPlayheadRef.current = Math.floor(data.info.currentTime);
          }
          if (
            typeof data.info.duration === "number" &&
            data.info.duration > 0 &&
            !lessonDurationRef.current
          ) {
            lessonDurationRef.current = Math.floor(data.info.duration);
          }
          if (data.info.playerState === 0 && currentLesson && !currentLesson.is_completed) {
            handleMarkComplete();
          }
        }

        // 2. YouTube onStateChange ended (0 = ENDED)
        if (data?.event === "onStateChange" && data?.info === 0) {
          if (currentLesson && !currentLesson.is_completed) {
            handleMarkComplete();
          }
        }

        // 3. Bunny Stream playback progress update
        if (data?.event === "timeupdate" || data?.type === "timeupdate") {
          const secs = Math.floor(
            data?.value?.seconds || data?.value?.currentTime || data?.data?.currentTime || 0
          );
          if (secs > 0) {
            currentPlayheadRef.current = secs;
          }
        }

        // 4. Bunny Stream ended
        if (data?.event === "ended" || data?.type === "ended" || data?.name === "ended") {
          if (currentLesson && !currentLesson.is_completed) {
            handleMarkComplete();
          }
        }
      } catch {
        // Ignore non-JSON postMessages
      }
    };
    window.addEventListener("message", handlePlayerMessage);
    return () => window.removeEventListener("message", handlePlayerMessage);
  }, [currentLesson, handleMarkComplete]);

  // Periodic YouTube listening handshake to ensure YouTube sends postMessage updates
  React.useEffect(() => {
    const handshakeTimer = setInterval(() => {
      if (iframeRef.current?.contentWindow) {
        try {
          iframeRef.current.contentWindow.postMessage(
            JSON.stringify({ event: "listening" }),
            "*"
          );
        } catch {}
      }
    }, 4000);
    return () => clearInterval(handshakeTimer);
  }, [lessonId]);

  // Periodic watch progress sync every 25 seconds
  React.useEffect(() => {
    const syncInterval = setInterval(() => {
      const watchSecs = Math.max(currentPlayheadRef.current, activePresenceSecondsRef.current);
      const duration =
        lessonDurationRef.current ||
        (currentLesson?.duration_minutes ? currentLesson.duration_minutes * 60 : 0) ||
        3600;

      if (
        course?.id &&
        course?.is_enrolled &&
        lessonId &&
        watchSecs > 5 &&
        Math.abs(watchSecs - lastReportedTimeRef.current) >= 15
      ) {
        lastReportedTimeRef.current = watchSecs;
        courseApi.updateProgress(course.id, lessonId, {
          watched_seconds: Math.round(watchSecs),
          total_seconds: duration,
          mark_completed: false,
        }).catch(() => {});
      }
    }, 25000);
    return () => clearInterval(syncInterval);
  }, [course?.id, course?.is_enrolled, currentLesson?.duration_minutes, lessonId]);

  // User notification when video resumes from prior session
  React.useEffect(() => {
    if (
      streamData?.last_watched_seconds &&
      streamData.last_watched_seconds > 5 &&
      !streamData.is_completed &&
      !hasNotifiedResume.current
    ) {
      hasNotifiedResume.current = true;
      const m = Math.floor(streamData.last_watched_seconds / 60);
      const s = streamData.last_watched_seconds % 60;
      toast.info(t(`Resumed from where you stopped (${m}m ${s}s) ⏱️`, `যেখানে থেমেছিলেন (${m} মি. ${s} সে.) সেখান থেকে শুরু ⏱️`, `जहां रुके थे (${m} मि. ${s} से.) वहीं से शुरू ⏱️`), {
        duration: 3500,
        id: "resume-toast",
      });
    }
  }, [streamData, t]);

  if (isCourseLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoadingBlock label={t("Entering DivinLink Gurukul classroom…", "ক্লাসরুম খোলা হচ্ছে…", "क्लासरूम खुल रहा है…")} />
      </div>
    );
  }

  if (isCourseError || !course) {
    return (
      <div className="flex h-screen flex-col items-center justify-center p-6 text-center">
        <EmptyState
          icon={GraduationCap}
          title={t("Masterclass Not Found", "কোর্সটি পাওয়া যায়নি", "कोर्स नहीं मिला")}
          description={t("Unable to load this course room.", "ক্লাসরুমটি খোলা যায়নি।", "क्लासरूम नहीं खुल सका।")}
          action={
            <Link href="/courses">
              <Button>{t("Back to Courses", "কোর্সের তালিকায় ফিরুন", "कोर्स सूची पर जाएं")}</Button>
            </Link>
          }
        />
      </div>
    );
  }

  // Graceful Enrollment Gate: If student is not enrolled and this is not a free preview, guide them cleanly to enroll
  if (course && !course.is_enrolled && !isFreePreview) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 selection:bg-brand-500/20">
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-brand-500/30 bg-surface p-8 text-center shadow-elevation">
          <div className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-brand-500/10 blur-2xl" />
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600 ring-8 ring-brand-500/5">
            <Lock className="size-8" />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            <span>{t("Enrolled Students Only", "শুধু ভর্তি হওয়া শিক্ষার্থীদের জন্য", "केवल नामांकित छात्रों के लिए")}</span>
          </div>

          <h2 className="mt-3 font-serif text-2xl font-bold tracking-tight text-foreground">
            {t("Enrollment Required", "ভর্তি হতে হবে", "नामांकन ज़रूरी है")}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {t(
              <>This course, <strong className="text-foreground">{course.title}</strong>, is for enrolled students. Enroll now to unlock all video lessons, notes, question support and your certificate.</>,
              <><strong className="text-foreground">{course.title}</strong> কোর্সটি শুধু ভর্তি হওয়া শিক্ষার্থীদের জন্য। এখনই ভর্তি হলে সব ভিডিও, নোট, প্রশ্নোত্তর ও সার্টিফিকেট পাবেন।</>,
              <><strong className="text-foreground">{course.title}</strong> कोर्स केवल नामांकित छात्रों के लिए है। अभी नामांकन करें और सभी वीडियो, नोट, सवाल-जवाब और प्रमाणपत्र पाएं।</>,
            )}
          </p>

          <div className="mt-6 rounded-xl border border-border/80 bg-surface-muted/50 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{t("Masterclass Investment", "কোর্সের ফি", "कोर्स की फ़ीस")}</span>
              <span className="text-lg font-bold text-foreground">
                {course.price === 0 ? t("Free Access", "বিনামূল্যে", "मुफ़्त") : `₹${course.price.toLocaleString("en-IN")}`}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href={`/courses/${slug}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-soft transition-all hover:bg-brand-700"
            >
              <Sparkles className="size-4" />
              <span>{t("Enroll Now to Unlock Masterclass", "এখনই ভর্তি হোন", "अभी नामांकन करें")}</span>
            </Link>
            <Link
              href="/courses"
              className="inline-flex w-full items-center justify-center rounded-xl border border-border bg-surface py-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <span>{t("Explore Gurukul Catalog", "সব কোর্স দেখুন", "सभी कोर्स देखें")}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalLessonsCount = flattenedLessons.length;
  const completedLessonsCount = flattenedLessons.filter((l) => l.is_completed).length;
  const computedProgressPercent =
    totalLessonsCount > 0
      ? Math.round((completedLessonsCount / totalLessonsCount) * 100)
      : 0;
  const overallProgress = Math.min(
    100,
    Math.max(Math.round(course.user_progress_percent || 0), computedProgressPercent)
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Free Preview Banner for Un-enrolled viewers */}
      {isFreePreview && !course.is_enrolled && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
            <Sparkles className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              {t(
                <>You are viewing a <strong>free preview lesson</strong>. Enroll now to unlock all {totalLessonsCount} lessons, notes and the certificate.</>,
                <>এটি একটি <strong>ফ্রি প্রিভিউ লেসন</strong>। এখনই ভর্তি হলে {totalLessonsCount}টি লেসন, নোট ও সার্টিফিকেট পাবেন।</>,
                <>यह एक <strong>मुफ़्त प्रीव्यू पाठ</strong> है। अभी नामांकन करें और सभी {totalLessonsCount} पाठ, नोट और प्रमाणपत्र पाएं।</>,
              )}
            </span>
          </div>
          <Link
            href={`/courses/${slug}`}
            className="shrink-0 rounded-lg bg-brand-600 px-3 py-1 font-bold text-white shadow-2xs transition-colors hover:bg-brand-700"
          >
            {t("Enroll in Course", "ভর্তি হোন", "नामांकन करें")}
          </Link>
        </div>
      )}

      {/* Top Classroom Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/70 bg-surface px-4 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/courses/${slug}`}
            className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:bg-surface-muted hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span className="hidden sm:inline">{t("Course Overview", "কোর্সের পাতা", "कोर्स का पेज")}</span>
          </Link>
          <div className="h-4 w-px bg-border/60" />
          <h1 className="truncate font-serif text-sm font-bold text-foreground">
            {course.title}
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* Progress Indicator */}
          <div className="hidden items-center gap-2 md:flex">
            <span className="text-xs text-muted-foreground font-medium">{t("Progress", "অগ্রগতি", "प्रगति")}</span>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full bg-brand-600 transition-all duration-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            <span className="text-xs font-bold text-foreground tabular-nums">
              {overallProgress}%
            </span>
          </div>

          {/* Toggle Sidebar Button */}
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted"
          >
            <ListVideo className="size-4 text-brand-600" />
            <span className="hidden sm:inline">{sidebarOpen ? t("Hide Syllabus", "পাঠ্যক্রম লুকান", "पाठ्यक्रम छिपाएं") : t("View Syllabus", "পাঠ্যক্রম দেখুন", "पाठ्यक्रम देखें")}</span>
          </button>
        </div>
      </header>

      {/* Main Classroom Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column: Video Player & Study Tabs */}
        <div className="flex flex-1 flex-col overflow-y-auto">
          {/* Player Container */}
          <div ref={playerContainerRef} className="relative aspect-video w-full max-h-[68vh] bg-black">
            {isStreamLoading ? (
              <div className="flex h-full w-full items-center justify-center">
                <LoadingBlock label={t("Preparing secure video stream…", "ভিডিও প্রস্তুত হচ্ছে…", "वीडियो तैयार हो रहा है…")} />
              </div>
            ) : isStreamError || !streamData ? (
              (() => {
                // Three different reasons, and telling them apart matters: a
                // student whose session ended used to be told to enroll in a
                // course they had already paid for, so they tried to buy it
                // twice.
                const code =
                  streamError instanceof ApiError ? streamError.code : undefined;
                const needsSignIn =
                  (!isSignedIn && !isFreePreview) ||
                  (streamError instanceof ApiError &&
                    streamError.status === 401 &&
                    (code === "sign_in_required" ||
                      code === "token_expired" ||
                      code === "invalid_token"));
                const isExpired =
                  Boolean(course?.is_expired) ||
                  (streamError instanceof ApiError &&
                    (code === "enrollment_expired" ||
                      (streamError.status === 403 &&
                        String(streamError.message).toLowerCase().includes("expired"))));
                const notEnrolled =
                  (!course?.is_enrolled && !isFreePreview) ||
                  (streamError instanceof ApiError && streamError.status === 403);

                return (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
                    <Lock className="size-12 text-brand-400 opacity-60 mb-2" />
                    <p className="text-base font-semibold">
                      {needsSignIn
                        ? t("Please sign in", "সাইন ইন করুন", "कृपया साइन इन करें")
                        : isExpired
                          ? t("Course Enrollment Expired", "কোর্সের মেয়াদ শেষ", "कोर्स की अवधि समाप्त")
                          : t("Protected Lesson", "সুরক্ষিত লেসন", "सुरक्षित पाठ")}
                    </p>
                    <p className="text-xs text-white/70 max-w-sm mt-1">
                      {needsSignIn
                        ? t("Your session has ended. Sign in again to carry on watching — your enrollment is safe.", "আপনার সেশন শেষ হয়ে গেছে। দেখা চালিয়ে যেতে আবার সাইন ইন করুন, আপনার ভর্তি ঠিক আছে।", "आपका सत्र समाप्त हो गया है। देखना जारी रखने के लिए फिर साइन इन करें, आपका नामांकन सुरक्षित है।")
                        : isExpired
                          ? t("Your access to this course has expired. Renew your enrollment to continue learning.", "এই কোর্সে আপনার মেয়াদ শেষ। শেখা চালিয়ে যেতে আবার ভর্তি হোন।", "इस कोर्स में आपकी अवधि समाप्त हो गई है। सीखना जारी रखने के लिए नवीनीकरण करें।")
                          : notEnrolled || !hasAccess
                            ? t("You need to enroll in this course to access this lesson.", "এই লেসন দেখতে কোর্সে ভর্তি হতে হবে।", "यह पाठ देखने के लिए कोर्स में नामांकन करें।")
                            : t("Unable to load this video right now. Please try again in a moment.", "ভিডিওটি এখন চালানো যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।", "वीडियो अभी नहीं चल पा रहा है। थोड़ी देर बाद फिर कोशिश करें।")}
                    </p>
                    {needsSignIn ? (
                      <Link
                        href={`/login?next=/courses/${slug}/learn/${lessonId}`}
                        className="mt-4"
                      >
                        <Button size="sm">{t("Sign in again", "আবার সাইন ইন করুন", "फिर साइन इन करें")}</Button>
                      </Link>
                    ) : isExpired ? (
                      <Link href={`/courses/${slug}`} className="mt-4">
                        <Button size="sm">{t("Renew Access", "আবার ভর্তি হোন", "नवीनीकरण करें")}</Button>
                      </Link>
                    ) : notEnrolled || !hasAccess ? (
                      <Link href={`/courses/${slug}`} className="mt-4">
                        <Button size="sm">{t("Enroll Now to Unlock", "এখনই ভর্তি হোন", "अभी नामांकन करें")}</Button>
                      </Link>
                    ) : (
                      <Button size="sm" className="mt-4" onClick={() => refetchStream()}>
                        {t("Try again", "আবার চেষ্টা করুন", "फिर कोशिश करें")}
                      </Button>
                    )}
                  </div>
                );
              })()
            ) : (
              <div className="relative h-full w-full overflow-hidden">
                {/* Bunny Stream Secure Iframe Player */}
                <iframe
                  ref={iframeRef}
                  src={pinnedEmbedUrl ?? streamData.embed_url}
                  loading="eager"
                  className="h-full w-full border-0 select-none"
                  allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture;"
                  allowFullScreen
                  referrerPolicy="origin"
                />

                {/* Dynamic Anti-Piracy Watermark (Safe on mobile screens) */}
                {streamData.watermark_text && (
                  <div
                    className="pointer-events-none absolute select-none max-w-[72%] sm:max-w-[48%] truncate whitespace-nowrap text-4xs sm:text-2xs font-mono font-bold tracking-wider text-white/45 bg-black/35 px-2.5 py-0.5 rounded-full border border-white/10 backdrop-blur-[1px] transition-all duration-1000"
                    style={{
                      top: watermarkPos.top,
                      left: watermarkPos.left,
                      textShadow: "0 1px 2px rgba(0,0,0,0.8)",
                    }}
                  >
                    {streamData.watermark_text}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Lesson Navigation & Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 bg-surface px-6 py-3.5">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                {currentLesson?.sectionTitle || t("Module Lesson", "কোর্সের লেসন", "कोर्स का पाठ")}
              </p>
              <h2 className="font-serif text-lg font-bold text-foreground">
                {currentLesson?.title || t("Lesson", "লেসন", "पाठ")}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {prevLesson && (
                <Link
                  href={`/courses/${slug}/learn/${prevLesson.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-muted"
                >
                  <ChevronLeft className="size-4" />
                  <span>{t("Previous", "আগের", "पिछला")}</span>
                </Link>
              )}

              <Button
                size="sm"
                className="gap-1.5 shadow-soft"
                onClick={handleMarkComplete}
                disabled={isUpdatingProgress}
              >
                <CheckCircle2 className="size-4" />
                <span>{currentLesson?.is_completed ? t("Completed (Next)", "সম্পন্ন (পরের লেসন)", "पूरा (अगला)") : t("Mark Complete & Next", "সম্পন্ন করে পরেরটিতে যান", "पूरा करें और आगे बढ़ें")}</span>
              </Button>

              {nextLesson && (
                <Link
                  href={`/courses/${slug}/learn/${nextLesson.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-muted"
                >
                  <span>{t("Next", "পরের", "अगला")}</span>
                  <ChevronRight className="size-4" />
                </Link>
              )}
            </div>
          </div>

          {/* Tabs: Overview | Curriculum | Q&A Forum | Notes */}
          <div className="flex-1 p-6">
            <div className="flex items-center gap-2 sm:gap-6 border-b border-border/60 pb-2 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider pb-1 whitespace-nowrap transition-colors ${
                  activeTab === "overview"
                    ? "border-b-2 border-brand-600 text-brand-600"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="size-4" />
                <span>{t("Overview", "সারসংক্ষেপ", "सारांश")}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("curriculum")}
                className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider pb-1 whitespace-nowrap transition-colors ${
                  activeTab === "curriculum"
                    ? "border-b-2 border-brand-600 text-brand-600"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <ListVideo className="size-4" />
                <span>{t("Curriculum", "পাঠ্যক্রম", "पाठ्यक्रम")}</span>
                {course?.total_lessons ? (
                  <span className="rounded-full bg-brand-500/10 px-1.5 py-0.2 text-3xs font-semibold text-brand-600">
                    {course.total_lessons}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("jigyasa")}
                className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider pb-1 whitespace-nowrap transition-colors ${
                  activeTab === "jigyasa"
                    ? "border-b-2 border-brand-600 text-brand-600"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <MessageSquareQuote className="size-4" />
                <span>{t("Q&A", "প্রশ্নোত্তর", "सवाल-जवाब")} ({questions.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("notes")}
                className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider pb-1 whitespace-nowrap transition-colors ${
                  activeTab === "notes"
                    ? "border-b-2 border-brand-600 text-brand-600"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <FileText className="size-4" />
                <span>{t("Notes & Study", "নোট", "नोट")}</span>
                {personalNotes.trim() && (
                  <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                )}
              </button>
            </div>

            <div className="mt-5">
              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-6 animate-in fade-in-50 duration-200">
                  {/* Lesson Meta Banner */}
                  <div className="rounded-2xl border border-border/80 bg-surface p-5 shadow-2xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-brand-600 font-semibold">
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-500/10 px-2.5 py-0.5 text-2xs">
                            {currentLesson?.sectionTitle || t("Module", "অধ্যায়", "अध्याय")}
                          </span>
                          {currentLesson?.duration_minutes ? (
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <Clock className="size-3" />
                              {t(`${currentLesson.duration_minutes} min lecture`, `${currentLesson.duration_minutes} মিনিটের লেকচার`, `${currentLesson.duration_minutes} मिनट का लेक्चर`)}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="font-serif text-lg font-bold text-foreground">
                          {currentLesson?.title || course?.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        {currentLesson?.is_completed ? (
                          <Badge tone="green" className="gap-1 text-xs">
                            <CheckCircle2 className="size-3.5" />
                            <span>{t("Completed", "সম্পন্ন", "पूरा")}</span>
                          </Badge>
                        ) : (
                          <Badge tone="gold" className="gap-1 text-xs">
                            <Clock className="size-3.5" />
                            <span>{t("In progress", "চলছে", "जारी")}</span>
                          </Badge>
                        )}

                        {isFreePreview && (
                          <Badge tone="brand" className="text-2xs">
                            {t("Free Preview", "ফ্রি প্রিভিউ", "मुफ़्त प्रीव्यू")}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Lesson Description or Summary */}
                    {currentLesson?.summary ? (
                      <div className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                        {currentLesson.summary}
                      </div>
                    ) : course?.description ? (
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                        {course.description}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground italic">
                        {t("There is no written introduction for this lesson. Please watch the video.", "এই লেসনের কোনো লিখিত ভূমিকা নেই। ভিডিওটি মন দিয়ে দেখুন।", "इस पाठ का कोई लिखित परिचय नहीं है। वीडियो ध्यान से देखें।")}
                      </p>
                    )}

                    {/* Downloadable Resources attached to this lesson */}
                    {streamData?.resources && streamData.resources.length > 0 && (
                      <div className="pt-3 border-t border-border/50 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-bold text-foreground">
                          <span className="flex items-center gap-1.5">
                            <Download className="size-3.5 text-brand-600" />
                            <span>{t("Study resources", "এই লেসনের পড়ার উপকরণ", "इस पाठ की अध्ययन सामग्री")} ({streamData.resources.length})</span>
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {streamData.resources.map((res, idx) => (
                            <a
                              key={idx}
                              href={res.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between rounded-xl border border-border bg-surface-muted/40 p-3 transition-colors hover:border-brand-500/50 hover:bg-surface-muted"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <FileText className="size-4 text-brand-600 shrink-0" />
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-foreground">{res.title}</p>
                                  <span className="text-3xs uppercase text-muted-foreground font-mono">
                                    {res.type}
                                  </span>
                                </div>
                              </div>
                              <Download className="size-3.5 text-muted-foreground shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* What You'll Learn in this Course */}
                  {course?.what_you_will_learn && course.what_you_will_learn.length > 0 && (
                    <div className="rounded-2xl border border-border/80 bg-surface p-5 shadow-2xs space-y-3">
                      <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                        <Sparkles className="size-4 text-brand-600" />
                        <span>{t("What you will learn", "কোর্সে যা শিখবেন", "कोर्स में क्या सीखेंगे")}</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {course.what_you_will_learn.map((item, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                            <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Instructor Profile Card */}
                  {course && (
                    <div className="rounded-2xl border border-border/80 bg-surface p-5 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                          <GraduationCap className="size-4 text-brand-600" />
                          <span>{t("About the instructor", "প্রশিক্ষকের পরিচয়", "प्रशिक्षक का परिचय")}</span>
                        </h4>
                        <span className="rounded-full bg-brand-500/10 px-2 py-0.5 text-3xs font-bold text-brand-600">
                          {t("Gurukul faculty", "গুরুকুলের শিক্ষক", "गुरुकुल के शिक्षक")}
                        </span>
                      </div>

                      <div className="flex items-center gap-3.5 pt-1">
                        <Avatar
                          src={course.instructor_avatar}
                          name={course.instructor_name}
                          className="size-12 rounded-xl text-sm font-bold shadow-2xs"
                        />
                        <div className="min-w-0">
                          <h5 className="text-sm font-bold text-foreground">{course.instructor_name}</h5>
                          <p className="text-xs text-brand-600 font-medium">{course.instructor_title}</p>
                          <p className="text-2xs text-muted-foreground mt-0.5">
                            {t("Astrology teacher • DivinLink Gurukul", "জ্যোতিষ শিক্ষক • DivinLink গুরুকুল", "ज्योतिष शिक्षक • DivinLink गुरुकुल")}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Next Lesson Preview Banner */}
                  {nextLesson && (
                    <div className="rounded-2xl border border-brand-500/30 bg-brand-500/5 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <span className="text-3xs uppercase font-bold text-brand-600 tracking-wider">
                          {t("Up next", "পরের লেকচার", "अगला लेक्चर")}
                        </span>
                        <p className="text-xs font-bold text-foreground">{nextLesson.title}</p>
                        <span className="text-2xs text-muted-foreground">
                          {nextLesson.duration_minutes} {t("min", "মিনিট", "मिनट")} • {nextLesson.sectionTitle}
                        </span>
                      </div>

                      <Link
                        href={`/courses/${slug}/learn/${nextLesson.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-soft hover:bg-brand-700 transition-colors"
                      >
                        <span>{t("Go to next lesson", "পরের লেসনে যান", "अगले पाठ पर जाएं")}</span>
                        <ChevronRight className="size-4" />
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: CURRICULUM */}
              {activeTab === "curriculum" && (
                <div className="space-y-4 animate-in fade-in-50 duration-200">
                  {/* Progress Bar & Header */}
                  <div className="rounded-2xl border border-border/80 bg-surface p-4 shadow-2xs space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-foreground flex items-center gap-2">
                        <ListVideo className="size-4 text-brand-600" />
                        <span>{t("Full curriculum", "কোর্সের পাঠ্যক্রম", "कोर्स का पाठ्यक्रम")}</span>
                      </span>
                      <span className="font-mono font-semibold text-brand-600">
                        {flattenedLessons.filter((l) => l.is_completed).length} / {flattenedLessons.length} {t("completed", "সম্পন্ন", "पूरे")} ({course?.user_progress_percent || 0}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full bg-brand-600 transition-all duration-300 rounded-full"
                        style={{ width: `${course?.user_progress_percent || 0}%` }}
                      />
                    </div>
                  </div>

                  {/* Section Accordions */}
                  <div className="space-y-3">
                    {course?.sections?.map((section: CourseSection, sIdx: number) => {
                      const isExpanded = expandedSections[section.id] !== false;
                      const completedInSection = section.lessons.filter((l) => l.is_completed).length;

                      return (
                        <div
                          key={section.id}
                          className="rounded-2xl border border-border/80 bg-surface overflow-hidden shadow-2xs"
                        >
                          <button
                            type="button"
                            onClick={() => toggleSection(section.id)}
                            className="flex w-full items-center justify-between bg-surface-muted/50 px-4 py-3 text-left hover:bg-surface-muted transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <ChevronDown
                                className={`size-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              />
                              <span className="truncate text-xs font-bold text-foreground">
                                {t("Section", "অধ্যায়", "अध्याय")} {sIdx + 1}: {section.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 text-xs">
                              <span className="text-2xs text-muted-foreground font-mono">
                                {completedInSection}/{section.lessons.length} {t("completed", "সম্পন্ন", "पूरे")}
                              </span>
                            </div>
                          </button>

                          {isExpanded && (
                            <div className="divide-y divide-border/40">
                              {section.lessons.map((lesson: CourseLesson, lIdx: number) => {
                                const isCurrent = lesson.id === lessonId;
                                return (
                                  <Link
                                    key={lesson.id}
                                    href={`/courses/${slug}/learn/${lesson.id}`}
                                    className={`flex items-center justify-between gap-3 px-4 py-3 text-xs transition-colors ${
                                      isCurrent
                                        ? "bg-brand-500/10 border-l-4 border-brand-600 text-brand-600 font-semibold"
                                        : "hover:bg-surface-muted text-foreground"
                                    }`}
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div className="shrink-0">
                                        {lesson.is_completed ? (
                                          <CheckCircle2 className="size-4 text-emerald-600" />
                                        ) : isCurrent ? (
                                          <PlayCircle className="size-4 text-brand-600 animate-pulse" />
                                        ) : (
                                          <Circle className="size-3.5 text-muted-foreground/60" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="truncate leading-snug">
                                          {sIdx + 1}.{lIdx + 1} {lesson.title}
                                        </p>
                                        <div className="flex items-center gap-2 text-3xs text-muted-foreground mt-0.5">
                                          {lesson.duration_minutes > 0 && (
                                            <span>{lesson.duration_minutes} {t("min", "মিনিট", "मिनट")}</span>
                                          )}
                                          {lesson.is_free_preview && (
                                            <span className="text-amber-600 font-medium">{t("Free Preview", "ফ্রি প্রিভিউ", "मुफ़्त प्रीव्यू")}</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                      {isCurrent ? (
                                        <span className="rounded-full bg-brand-600 px-2 py-0.5 text-3xs font-bold text-white shadow-2xs">
                                          {t("Current", "চলছে", "जारी")}
                                        </span>
                                      ) : (
                                        <ChevronRight className="size-3.5 text-muted-foreground/60" />
                                      )}
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: Q&A FORUM (GURUKUL JIGYASA) */}
              {activeTab === "jigyasa" && (
                <div className="space-y-6">
                  {/* Top Bar: Title, Sort & Ask Button */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-4">
                    <div>
                      <h3 className="font-serif text-base font-bold text-foreground flex items-center gap-2">
                        <MessageSquareQuote className="size-5 text-amber-600" />
                        {t("Lesson questions", "গুরুকুল জিজ্ঞাসা", "गुरुकुल जिज्ञासा")}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {t("If any moment of the video is unclear, ask here. Teachers and astrologers answer.", "ভিডিওর কোনো অংশ বুঝতে অসুবিধা হলে প্রশ্ন করুন, আচার্য ও জ্যোতিষীরা উত্তর দেবেন।", "वीडियो का कोई हिस्सा समझ न आए तो यहां पूछें, आचार्य और ज्योतिषी जवाब देंगे।")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      {/* Sort Selector */}
                      <select
                        value={qaSort}
                        onChange={(e) => setQaSort(e.target.value as any)}
                        className="rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground outline-none focus:border-brand-500"
                      >
                        <option value="newest">{t("Newest", "নতুন প্রশ্ন আগে", "नए सवाल पहले")}</option>
                        <option value="timestamp">{t("By video time", "ভিডিওর সময় অনুযায়ী", "वीडियो के समय अनुसार")}</option>
                        <option value="upvotes">{t("Most upvoted", "জনপ্রিয় প্রশ্ন", "लोकप्रिय सवाल")}</option>
                      </select>

                      <Button
                        size="sm"
                        onClick={() => setIsAskingQuestion(!isAskingQuestion)}
                        className="gap-1.5 text-xs shadow-soft"
                      >
                        <HelpCircle className="size-3.5" />
                        <span>{isAskingQuestion ? t("Cancel", "বাতিল করুন", "रद्द करें") : t("Ask a question", "প্রশ্ন করুন", "सवाल पूछें")}</span>
                      </Button>
                    </div>
                  </div>

                  {/* Ask Question Collapsible Card */}
                  {isAskingQuestion && (
                    <div className="rounded-2xl border-2 border-brand-500/30 bg-brand-500/5 p-5 space-y-4 shadow-sm animate-in fade-in-50 duration-200">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                          <HelpCircle className="size-4 text-brand-600" />
                          {t("Write your question", "আপনার প্রশ্ন লিখুন", "अपना सवाल लिखें")}
                        </h4>
                        <span className="text-2xs text-muted-foreground font-medium">
                          {t("Classmates and teachers can reply", "সহপাঠী ও আচার্যরা উত্তর দিতে পারবেন", "सहपाठी और आचार्य जवाब दे सकते हैं")}
                        </span>
                      </div>

                      {/* Question Title */}
                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          {t("Question title *", "প্রশ্নের শিরোনাম *", "सवाल का शीर्षक *")}
                        </label>
                        <input
                          type="text"
                          value={qTitle}
                          onChange={(e) => setQTitle(e.target.value)}
                          placeholder={t("e.g. What does Rahu in the 7th house with Jupiter's aspect mean for married life?", "যেমন: ৭ম ভাবে রাহু ও বৃহস্পতির দৃষ্টি থাকলে বৈবাহিক জীবনে কী প্রভাব পড়বে?", "जैसे: सातवें भाव में राहु और गुरु की दृष्टि हो तो वैवाहिक जीवन पर क्या असर होगा?")}
                          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-brand-500"
                        />
                      </div>

                      {/* Question Description */}
                      <div>
                        <label className="block text-xs font-bold text-foreground mb-1">
                          {t("Details *", "বিস্তারিত *", "विस्तार से *")}
                        </label>
                        <textarea
                          rows={3}
                          value={qContent}
                          onChange={(e) => setQContent(e.target.value)}
                          placeholder={t("Describe which part of the video was unclear...", "ভিডিওর কোন অংশটি বুঝতে অসুবিধা হয়েছে লিখুন...", "वीडियो का कौन सा हिस्सा समझ नहीं आया, लिखें...")}
                          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-brand-500 resize-y"
                        />
                      </div>

                      {/* Video Timestamp Binding */}
                      <div className="rounded-xl border border-border/80 bg-surface/80 p-3.5">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-foreground">
                            <input
                              type="checkbox"
                              checked={qUseTimestamp}
                              onChange={(e) => setQUseTimestamp(e.target.checked)}
                              className="rounded border-border text-brand-600 focus:ring-brand-500"
                            />
                            <span>{t("Link to a moment in the video", "ভিডিওর নির্দিষ্ট সময়ের সঙ্গে যুক্ত করুন", "वीडियो के किसी पल से जोड़ें")}</span>
                          </label>
                        </div>

                        {qUseTimestamp && (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/50 text-xs">
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min={0}
                                  max={300}
                                  value={qMinutes}
                                  onChange={(e) => setQMinutes(Math.max(0, parseInt(e.target.value) || 0))}
                                  className="w-16 rounded-lg border border-border bg-surface px-2 py-1 text-xs text-center font-mono font-bold"
                                />
                                <span className="text-muted-foreground font-medium">{t("min", "মিনিট", "मिनट")}</span>
                              </div>
                              <span className="font-bold text-muted-foreground">:</span>
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min={0}
                                  max={59}
                                  value={qSeconds}
                                  onChange={(e) => setQSeconds(Math.min(59, Math.max(0, parseInt(e.target.value) || 0)))}
                                  className="w-16 rounded-lg border border-border bg-surface px-2 py-1 text-xs text-center font-mono font-bold"
                                />
                                <span className="text-muted-foreground font-medium">{t("sec", "সেকেন্ড", "सेकंड")}</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const cur = currentPlayheadRef.current || 0;
                                setQMinutes(Math.floor(cur / 60));
                                setQSeconds(cur % 60);
                                toast.success(t("Current video time added ⏱️", "ভিডিওর এখনকার সময় যুক্ত হয়েছে ⏱️", "वीडियो का मौजूदा समय जुड़ गया ⏱️"));
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-2xs font-semibold text-amber-600 hover:bg-amber-500/20 transition-colors"
                            >
                              <Clock className="size-3" />
                              <span>{t("Use current time", "এখনকার সময় নিন", "मौजूदा समय लें")}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex justify-end gap-2 pt-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsAskingQuestion(false)}
                          disabled={askQuestionMutation.isPending}
                        >
                          {t("Cancel", "বাতিল", "रद्द करें")}
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => askQuestionMutation.mutate()}
                          disabled={askQuestionMutation.isPending || !qTitle.trim() || !qContent.trim()}
                          className="bg-brand-600 hover:bg-brand-700 text-white gap-1.5"
                        >
                          <Send className="size-3.5" />
                          <span>{askQuestionMutation.isPending ? t("Posting...", "জমা হচ্ছে...", "जमा हो रहा है...") : t("Post question", "প্রশ্ন জমা দিন", "सवाल जमा करें")}</span>
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Question Feed */}
                  {isQuestionsLoading ? (
                    <LoadingBlock label={t("Loading questions...", "প্রশ্নগুলো আনা হচ্ছে...", "सवाल लोड हो रहे हैं...")} />
                  ) : questions.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border/80 p-8 text-center bg-surface/40">
                      <MessageSquareQuote className="size-10 text-muted-foreground/40 mx-auto mb-2" />
                      <h4 className="text-sm font-bold text-foreground">{t("No questions on this lesson yet", "এই লেসনে এখনো কোনো প্রশ্ন নেই", "इस पाठ पर अभी कोई सवाल नहीं है")}</h4>
                      <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
                        {t("If a calculation or verse was hard to follow, be the first to ask.", "কোনো গণনা বা শ্লোক বুঝতে অসুবিধা হলে প্রথম প্রশ্নটি আপনিই করুন।", "कोई गणना या श्लोक समझ न आया हो तो पहला सवाल आप पूछें।")}
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setIsAskingQuestion(true)}
                        className="mt-4 gap-1.5 text-xs text-brand-600"
                      >
                        <HelpCircle className="size-3.5" />
                        <span>{t("Ask the first question", "প্রথম প্রশ্ন করুন", "पहला सवाल पूछें")}</span>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {questions.map((q: CourseQuestion) => (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-border/80 bg-surface p-5 shadow-soft transition-all duration-200 hover:border-brand-500/40"
                        >
                          {/* Header: Timestamp Tag, Badges & Author */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {q.timestamp_seconds > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => handleSeekTo(q.timestamp_seconds, q.timestamp_formatted)}
                                  className="group inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 px-2.5 py-0.5 text-2xs font-mono font-bold text-amber-700 dark:text-amber-300 border border-amber-500/30 transition-all hover:scale-105 active:scale-95 shadow-2xs"
                                  title={t("Play the video from this moment", "ভিডিওর এই মুহূর্ত থেকে চালান", "वीडियो इसी पल से चलाएं")}
                                >
                                  <PlayCircle className="size-3 text-amber-600 group-hover:scale-110 transition-transform" />
                                  <span>{q.timestamp_formatted}</span>
                                  <span className="text-4xs font-sans font-medium opacity-80 underline decoration-amber-500/40">
                                    {t("(play)", "(চালান)", "(चलाएं)")}
                                  </span>
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-muted/60 px-2 py-0.5 text-3xs font-medium text-muted-foreground">
                                  {t("General question", "সাধারণ প্রশ্ন", "सामान्य सवाल")}
                                </span>
                              )}

                              {q.has_official_answer && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-2xs font-bold text-emerald-600 border border-emerald-500/20">
                                  <ShieldCheck className="size-3.5 text-emerald-600" />
                                  <span>{t("Answered by a teacher", "আচার্য উত্তর দিয়েছেন", "आचार्य ने जवाब दिया")}</span>
                                </span>
                              )}

                              {q.is_resolved && (
                                <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-3xs font-bold text-blue-600">
                                  {t("✓ Solved", "✓ সমাধান হয়েছে", "✓ हल हो गया")}
                                </span>
                              )}
                            </div>

                            {/* Author & Date */}
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Avatar
                                src={q.user_avatar}
                                name={q.user_name}
                                className="size-5 text-3xs"
                              />
                              <span className="font-semibold text-foreground">{q.user_name}</span>
                              <span>•</span>
                              <span className="text-2xs">
                                {istDate(q.created_at, language, {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            </div>
                          </div>

                          {/* Question Body */}
                          <div className="py-3 space-y-1.5">
                            <h4 className="text-sm font-bold text-foreground leading-snug">
                              {q.title}
                            </h4>
                            <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed">
                              {q.content}
                            </p>
                          </div>

                          {/* Footer Action Bar: Upvote, Reply Toggle, Answer Count */}
                          <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs">
                            <div className="flex items-center gap-3">
                              {/* Upvote Button */}
                              <button
                                type="button"
                                onClick={() => upvoteMutation.mutate(q.id)}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                                  q.is_upvoted_by_me
                                    ? "bg-brand-600 text-white"
                                    : "bg-surface-muted text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                <ThumbsUp className="size-3.5" />
                                <span>{q.upvote_count}</span>
                              </button>

                              {/* Reply Button */}
                              <button
                                type="button"
                                onClick={() =>
                                  setReplyingToQId(replyingToQId === q.id ? null : q.id)
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-brand-600 transition-colors"
                              >
                                <MessageSquare className="size-3.5" />
                                <span>{t("Reply", "উত্তর দিন", "जवाब दें")} ({q.answers?.length || 0})</span>
                              </button>
                            </div>
                          </div>

                          {/* Discussion Answers Thread */}
                          {q.answers && q.answers.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-border/60 space-y-3 pl-2 sm:pl-4">
                              {q.answers.map((ans: CourseQuestionAnswer) => (
                                <div
                                  key={ans.id}
                                  className={`rounded-xl p-3.5 transition-colors ${
                                    ans.is_official
                                      ? "border-2 border-emerald-500/30 bg-emerald-500/5 shadow-sm"
                                      : "border border-border/60 bg-surface-muted/40"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 mb-2">
                                    <div className="flex items-center gap-2">
                                      <Avatar
                                        src={ans.user_avatar}
                                        name={ans.user_name}
                                        className="size-5 text-3xs"
                                      />
                                      <span className="text-xs font-bold text-foreground">
                                        {ans.user_name}
                                      </span>
                                      {ans.is_official ? (
                                        <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-4xs font-bold uppercase text-white tracking-wider">
                                          <ShieldCheck className="size-2.5" />
                                          {t("Teacher's answer", "আচার্যের উত্তর", "आचार्य का जवाब")}
                                        </span>
                                      ) : (
                                        <span className="rounded bg-muted px-1.5 py-0.2 text-4xs font-medium text-muted-foreground">
                                          {t("Classmate", "সহপাঠী", "सहपाठी")}
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-3xs text-muted-foreground">
                                      {istDate(ans.created_at, language, {
                                        month: "short",
                                        day: "numeric",
                                      })}
                                    </span>
                                  </div>
                                  <p className="text-xs text-foreground whitespace-pre-line leading-relaxed">
                                    {ans.content}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Reply Input Box */}
                          {replyingToQId === q.id && (
                            <div className="mt-4 pt-3 border-t border-border/60 space-y-2 animate-in fade-in-50">
                              <textarea
                                rows={2}
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                placeholder={t("Write your answer or thoughts...", "আপনার উত্তর বা মতামত লিখুন...", "अपना जवाब या विचार लिखें...")}
                                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-brand-500 resize-y"
                              />
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setReplyingToQId(null);
                                    setReplyContent("");
                                  }}
                                  className="text-xs"
                                >
                                  {t("Cancel", "বাতিল", "रद्द करें")}
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => answerMutation.mutate(q.id)}
                                  disabled={answerMutation.isPending || !replyContent.trim()}
                                  className="bg-brand-600 hover:bg-brand-700 text-white text-xs gap-1"
                                >
                                  <Send className="size-3" />
                                  <span>{answerMutation.isPending ? t("Posting...", "জমা হচ্ছে...", "जमा हो रहा है...") : t("Post reply", "উত্তর জমা দিন", "जवाब जमा करें")}</span>
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: NOTES */}
              {activeTab === "notes" && (
                <div className="space-y-4">
                  {/* Notes Sub-Navigation: Master Notes vs Personal Notebook */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setNotesSubTab("master")}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          notesSubTab === "master"
                            ? "bg-brand-500/15 text-brand-600 border border-brand-500/30 shadow-2xs"
                            : "text-muted-foreground hover:text-foreground hover:bg-surface-muted"
                        }`}
                      >
                        <BookOpen className="size-3.5" />
                        <span>{t("Lecture notes", "আচার্যের পাঠ নোট", "आचार्य के नोट")}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setNotesSubTab("personal")}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          notesSubTab === "personal"
                            ? "bg-amber-500/15 text-amber-600 border border-amber-500/30 shadow-2xs"
                            : "text-muted-foreground hover:text-foreground hover:bg-surface-muted"
                        }`}
                      >
                        <Edit3 className="size-3.5" />
                        <span>{t("My notebook", "আমার খাতা", "मेरी नोटबुक")}</span>
                        {personalNotes.trim() && (
                          <span className="size-1.5 rounded-full bg-amber-500 animate-pulse" />
                        )}
                      </button>
                    </div>

                    {notesSubTab === "personal" && (
                      <div className="flex items-center gap-2">
                        {notesSavedStatus && (
                          <span className="text-3xs font-mono text-emerald-600 font-semibold animate-in fade-in">
                            {notesSavedStatus}
                          </span>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleInsertTimestampToNotes}
                          className="gap-1 text-2xs h-8 px-2.5 text-amber-600 border-amber-500/30 hover:bg-amber-500/10"
                          title={t("Add the current video time to your notes", "ভিডিওর এখনকার সময় নোটে যুক্ত করুন", "वीडियो का मौजूदा समय नोट में जोड़ें")}
                        >
                          <Clock className="size-3" />
                          <span>{t("+ Time tag", "+ সময় যোগ", "+ समय जोड़ें")}</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleDownloadNotes}
                          className="gap-1 text-2xs h-8 px-2.5"
                          title={t("Download notebook", "নোটবুক ডাউনলোড করুন", "नोटबुक डाउनलोड करें")}
                        >
                          <Download className="size-3" />
                          <span>{t("Download", "ডাউনলোড", "डाउनलोड")}</span>
                        </Button>
                      </div>
                    )}
                  </div>

                  {notesSubTab === "master" ? (
                    <div>
                      {streamData?.notes_markdown ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-line text-muted-foreground leading-relaxed p-4 rounded-2xl bg-surface border border-border/70 shadow-2xs">
                          {streamData.notes_markdown}
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-border/80 p-8 text-center bg-surface/40">
                          <BookOpen className="size-10 text-muted-foreground/30 mx-auto mb-2" />
                          <p className="text-xs text-muted-foreground italic">
                            {t("The teacher has not added notes for this lesson. Please watch the video.", "এই লেসনে আচার্যের কোনো নোট নেই। ভিডিওটি মন দিয়ে দেখুন।", "इस पाठ में आचार्य के नोट नहीं हैं। वीडियो ध्यान से देखें।")}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Personal Study Notebook */
                    <div className="space-y-3 animate-in fade-in-50 duration-200">
                      <div className="rounded-2xl border border-border/80 bg-surface p-4 shadow-soft space-y-3">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground flex items-center gap-1.5">
                            <Sparkles className="size-3.5 text-amber-500" />
                            {t("Private notebook", "ব্যক্তিগত নোটবুক", "निजी नोटबुक")}
                          </span>
                          <span className="text-2xs font-mono">
                            {t(`${personalNotes.length} characters • saved automatically`, `${personalNotes.length} অক্ষর • নিজে থেকেই সেভ হয়`, `${personalNotes.length} अक्षर • अपने आप सेव होता है`)}
                          </span>
                        </div>

                        <textarea
                          rows={8}
                          value={personalNotes}
                          onChange={(e) => handleSavePersonalNotes(e.target.value)}
                          placeholder={t("Write the key rules, verses or your own thoughts from this lesson... (e.g. [⏱️ 02:15] what to check when Saturn is in the 7th house...)", "এই লেসনের মূল সূত্র, শ্লোক বা নিজের ভাবনা লিখে রাখুন... (যেমন: [⏱️ 02:15] ৭ম ভাবে শনি থাকলে যা খেয়াল রাখতে হবে...)", "इस पाठ के मुख्य सूत्र, श्लोक या अपने विचार लिखें... (जैसे: [⏱️ 02:15] सातवें भाव में शनि हो तो क्या देखना है...)")}
                          className="w-full rounded-xl border border-border bg-background/60 p-3.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-amber-500/60 focus:ring-2 focus:ring-amber-500/10 resize-y leading-relaxed font-sans"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-2xs text-muted-foreground border-t border-border/40">
                          <span className="italic">
                            {t("💡 Tip: tap \"+ Time tag\" while the video plays to add the current time to your notes.", "💡 টিপ: ভিডিও চলার সময় \"+ সময় যোগ\" চাপলে এখনকার সময় নোটে বসে যাবে।", "💡 सुझाव: वीडियो चलते समय \"+ समय जोड़ें\" दबाने पर मौजूदा समय नोट में जुड़ जाएगा।")}
                          </span>
                          {personalNotes && (
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(t("Delete your personal notes for this lesson?", "এই লেসনের ব্যক্তিগত নোট মুছে ফেলবেন?", "क्या इस पाठ के निजी नोट हटाने हैं?"))) {
                                  handleSavePersonalNotes("");
                                }
                              }}
                              className="text-red-500 hover:underline flex items-center gap-1 text-2xs"
                            >
                              <Trash2 className="size-3" />
                              <span>{t("Delete notes", "নোট মুছুন", "नोट हटाएं")}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Curriculum Drawer */}
        {sidebarOpen && (
          <aside className="w-80 shrink-0 border-l border-border/70 bg-surface/50 overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-3 bg-surface">
              <h3 className="font-serif text-sm font-bold text-foreground">
                {t("Course Curriculum", "কোর্সের পাঠ্যক্রম", "कोर्स का पाठ्यक्रम")}
              </h3>
              <span className="text-xs text-muted-foreground">
                {t(`${course.total_lessons} lessons`, `${course.total_lessons} টি লেসন`, `${course.total_lessons} पाठ`)}
              </span>
            </div>

            <div className="flex-1 divide-y divide-border/60">
              {course.sections.map((section: CourseSection) => {
                const isExpanded = expandedSections[section.id] !== false;
                return (
                  <div key={section.id}>
                    <button
                      type="button"
                      onClick={() => toggleSection(section.id)}
                      className="flex w-full items-center justify-between bg-surface-muted/60 px-4 py-2.5 text-left hover:bg-surface-muted"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <ChevronDown
                          className={`size-3.5 text-muted-foreground shrink-0 transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                        <span className="truncate text-xs font-bold text-foreground">
                          {section.title}
                        </span>
                      </div>
                      <span className="text-2xs text-muted-foreground shrink-0">
                        {section.lessons.length}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="divide-y divide-border/40">
                        {section.lessons.map((lesson: CourseLesson) => {
                          const isCurrent = lesson.id === lessonId;
                          return (
                            <Link
                              key={lesson.id}
                              href={`/courses/${slug}/learn/${lesson.id}`}
                              className={`flex items-start gap-3 px-4 py-3 text-xs transition-colors ${
                                isCurrent
                                  ? "bg-brand-500/10 border-l-2 border-brand-600 text-brand-600 font-semibold"
                                  : "hover:bg-surface-muted text-foreground"
                              }`}
                            >
                              <div className="mt-0.5 shrink-0">
                                {lesson.is_completed ? (
                                  <CheckCircle2 className="size-4 text-emerald-600" />
                                ) : isCurrent ? (
                                  <PlayCircle className="size-4 text-brand-600 animate-pulse" />
                                ) : (
                                  <Circle className="size-3.5 text-muted-foreground/60" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 leading-snug">{lesson.title}</p>
                                {lesson.duration_minutes > 0 && (
                                  <span className="text-3xs text-muted-foreground mt-0.5 block">
                                    {t(`${lesson.duration_minutes} min`, `${lesson.duration_minutes} মিনিট`, `${lesson.duration_minutes} मिनट`)}
                                  </span>
                                )}
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}
      </div>

      {/* Graduation Certificate Congratulatory Modal */}
      {showCertificateModal && (
        <Modal
          open={showCertificateModal}
          onClose={() => setShowCertificateModal(false)}
          title={t("Congratulations, Vedic Scholar!", "অভিনন্দন!", "बधाई हो!")}
        >
          <div className="space-y-4 py-3 text-center">
            <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500/20 via-yellow-500/30 to-amber-600/20 text-amber-600 ring-8 ring-amber-500/10 shadow-lg">
              <Award className="size-10 animate-pulse text-amber-500" />
            </div>

            <div className="space-y-1">
              <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                {t("DivinLink Gurukul Consecrated Award", "DivinLink গুরুকুলের সম্মাননা", "DivinLink गुरुकुल सम्मान")}
              </span>
              <h3 className="font-serif text-2xl font-bold text-foreground">
                {t("You Have Mastered the Entire Course!", "আপনি পুরো কোর্স শেষ করেছেন!", "आपने पूरा कोर्स पूरा कर लिया!")}
              </h3>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed max-w-md mx-auto">
              {t(
                <>You have completed all the lessons in <strong className="text-foreground">{course.title}</strong>. Your certificate has been issued with a verification link.</>,
                <>আপনি <strong className="text-foreground">{course.title}</strong> কোর্সের সব লেসন শেষ করেছেন। যাচাইযোগ্য লিংক-সহ আপনার সার্টিফিকেট তৈরি হয়েছে।</>,
                <>आपने <strong className="text-foreground">{course.title}</strong> के सभी पाठ पूरे कर लिए हैं। जांच लिंक के साथ आपका प्रमाणपत्र जारी हो गया है।</>,
              )}
            </p>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 justify-center">
              <span className="text-base">✉️</span>
              <span>
                {t("The certificate and its verification link have been sent to your registered email.", "আপনার ইমেইলে সার্টিফিকেট ও যাচাইয়ের লিংক পাঠানো হয়েছে।", "आपके ईमेल पर प्रमाणपत्र और जांच का लिंक भेज दिया गया है।")}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-2 pt-2">
              <Link
                href={issuedCertUrl || `/verify/certificate/${issuedCertId || course.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="w-full sm:w-auto gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md">
                  <Award className="size-4" />
                  <span>{t("View & Print Certificate", "সার্টিফিকেট দেখুন ও প্রিন্ট করুন", "प्रमाणपत्र देखें और प्रिंट करें")}</span>
                </Button>
              </Link>
              <Link href="/account/courses">
                <Button variant="outline" className="w-full sm:w-auto gap-2">
                  <span>{t("My Enrolled Courses", "আমার কোর্সগুলো", "मेरे कोर्स")}</span>
                </Button>
              </Link>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

