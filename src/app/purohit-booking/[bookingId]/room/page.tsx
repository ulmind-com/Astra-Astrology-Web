"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Clock, CreditCard, Flame, Flower2, ScrollText, ShieldCheck, Wallet } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { BentoVideoStudio } from "@/components/call/bento-video-studio";
import { Badge, Button, LoadingBlock } from "@/components/ui";
import { purohitApi, walletApi, type PujaBookingData } from "@/lib/api";
import { errorText, usePick } from "@/lib/pick-language";
import { gotraName, PUJA_ERRORS, pujaName, pujaReason } from "@/lib/puja-i18n";
import { useRequireAuth } from "@/providers/auth-provider";
import { usePlatform, useRealtime } from "@/providers/realtime-provider";

const RZP_SRC = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpay(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as any).Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${RZP_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const s = document.createElement("script");
    s.src = RZP_SRC;
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function DevoteePujaVideoRoomPage() {
  const params = useParams<{ bookingId: string }>();
  const router = useRouter();
  const { ready, user } = useRequireAuth();
  const queryClient = useQueryClient();
  const bookingId = params?.bookingId || "";
  const platform = usePlatform();
  const coinsPerRupee = platform?.coins_per_rupee ?? 1;
  const { t, language } = usePick();

  const [showSankalpaDrawer, setShowSankalpaDrawer] = React.useState(false);
  const [pushpanjaliPetals, setPushpanjaliPetals] = React.useState<{ id: number; left: number }[]>([]);
  const [consecratedModalOpen, setConsecratedModalOpen] = React.useState(false);
  const [remainingSeconds, setRemainingSeconds] = React.useState<number | null>(null);
  const [slaSeconds, setSlaSeconds] = React.useState<number | null>(null);
  const [isPayingRazorpay, setIsPayingRazorpay] = React.useState(false);
  const { onPujaEvent } = useRealtime();

  const {
    data: booking,
    isLoading,
    error,
    refetch,
  } = useQuery<PujaBookingData>({
    queryKey: ["purohit_booking_token", bookingId],
    queryFn: async () => {
      const res = await purohitApi.getRoomToken(bookingId);
      return ((res as any)?.data !== undefined ? (res as any).data : res) as PujaBookingData;
    },
    enabled: ready && Boolean(bookingId),
    refetchOnWindowFocus: false,
    refetchInterval: (q) => {
      const st = q.state.data?.status;
      return st === "awaiting_acceptance" || st === "awaiting_payment" || st === "confirmed" ? 2500 : false;
    },
    staleTime: 5 * 1000,
  });

  const { data: walletSummary } = useQuery({
    queryKey: ["wallet", "summary"],
    queryFn: () => walletApi.summary(),
    enabled: ready && booking?.status === "awaiting_payment",
  });
  const wData = walletSummary?.wallet as
    | { balance_coins: number; available_coins?: number; blocked_coins?: number }
    | undefined;
  const walletBalanceCoins =
    wData?.available_coins ??
    Math.max(0, (wData?.balance_coins ?? 0) - (wData?.blocked_coins ?? 0));

  // Preload Razorpay script while awaiting acceptance/payment
  React.useEffect(() => {
    if (booking?.status === "awaiting_acceptance" || booking?.status === "awaiting_payment") {
      void loadRazorpay();
    }
  }, [booking?.status]);

  const cancelMutation = useMutation({
    mutationFn: async () => purohitApi.cancelBooking(bookingId),
    onSuccess: (updated) => {
      toast.info(pujaReason(updated?.cancel_reason, language, t("The request was cancelled.", "অনুরোধ বাতিল করা হয়েছে।", "अनुरोध रद्द कर दिया गया है।")));
      void refetch();
      router.replace("/purohits");
    },
    onError: (err) => {
      toast.error(errorText(err, language, PUJA_ERRORS, t("The request could not be cancelled", "অনুরোধ বাতিল করা যায়নি", "अनुरोध रद्द नहीं हो सका")));
    },
  });

  const walletPayMutation = useMutation({
    mutationFn: async () => {
      const res = await purohitApi.payWallet(bookingId);
      return ((res as any)?.data !== undefined ? (res as any).data : res) as PujaBookingData;
    },
    onSuccess: () => {
      toast.success(t("Wallet payment done! Entering the live puja room...", "ওয়ালেট পেমেন্ট সম্পন্ন! লাইভ পূজা রুমে প্রবেশ করা হচ্ছে...", "वॉलेट से भुगतान हो गया! लाइव पूजा रूम खुल रहा है..."));
      void queryClient.invalidateQueries({ queryKey: ["wallet", "summary"] });
      void refetch();
    },
    onError: (err) => {
      toast.error(errorText(err, language, PUJA_ERRORS, t("The wallet payment failed", "ওয়ালেট পেমেন্ট হয়নি", "वॉलेट से भुगतान नहीं हो सका")));
      void refetch();
    },
  });

  const handleRazorpayPay = async () => {
    if (!booking || slaSeconds === 0) return;
    setIsPayingRazorpay(true);
    try {
      const orderRes = await purohitApi.createPaymentOrder(booking.id);
      const orderBooking = ((orderRes as any)?.data !== undefined ? (orderRes as any).data : orderRes) as PujaBookingData;
      if (!orderBooking?.razorpay_order_id || !orderBooking?.razorpay_key_id) {
        toast.error(t("The payment could not be started.", "পেমেন্ট শুরু করা যায়নি।", "भुगतान शुरू नहीं हो सका।"));
        setIsPayingRazorpay(false);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded || !(window as any).Razorpay) {
        toast.error(t("The payment page did not open. Please check your internet.", "পেমেন্টের পেজ খোলেনি। ইন্টারনেট সংযোগ দেখে নিন।", "भुगतान पेज नहीं खुला। कृपया इंटरनेट जांचें।"));
        setIsPayingRazorpay(false);
        return;
      }

      const rzp = new (window as any).Razorpay({
        key: orderBooking.razorpay_key_id,
        order_id: orderBooking.razorpay_order_id,
        amount: Math.round(orderBooking.amount_inr * 100),
        currency: "INR",
        name: "DivinLink Vedic Purohit",
        description: `${pujaName(orderBooking.puja_name, language)} (${orderBooking.booking_number})`,
        image: "/icon.png",
        prefill: {
          name: orderBooking.sankalpa_name || user?.full_name || "",
          email: user?.email || "",
          contact: (user as any)?.phone || "",
        },
        theme: { color: "#059669" },
        handler: async (response: {
          razorpay_order_id?: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            toast.loading(t("Verifying the payment...", "পেমেন্ট যাচাই হচ্ছে...", "भुगतान की जांच हो रही है..."), { id: "puja-pay-verify" });
            const verifiedRes = await purohitApi.verifyPayment(orderBooking.id, {
              razorpay_order_id: response.razorpay_order_id || orderBooking.razorpay_order_id || "",
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            const verified = ((verifiedRes as any)?.data !== undefined ? (verifiedRes as any).data : verifiedRes) as PujaBookingData;
            toast.dismiss("puja-pay-verify");
            if (verified?.status === "cancelled" || verified?.payment_status === "refunded") {
              toast.error(
                pujaReason(
                  verified?.cancel_reason,
                  language,
                  t(
                    "The time ran out, so your full payment has been refunded.",
                    "সময়সীমা শেষ হয়ে যাওয়ায় আপনার সম্পূর্ণ টাকা রিফান্ড করা হয়েছে।",
                    "समय समाप्त होने के कारण आपका पूरा पैसा वापस कर दिया गया है।",
                  ),
                ),
              );
            } else {
              toast.success(t("Payment done! Entering the live room...", "পেমেন্ট সম্পন্ন! লাইভ রুমে প্রবেশ করছেন...", "भुगतान हो गया! लाइव रूम खुल रहा है..."));
            }
            void refetch();
          } catch (err) {
            toast.dismiss("puja-pay-verify");
            toast.error(errorText(err, language, PUJA_ERRORS, t("The payment could not be verified", "পেমেন্ট যাচাই করা যায়নি", "भुगतान की जांच नहीं हो सकी")));
            void refetch();
          } finally {
            setIsPayingRazorpay(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsPayingRazorpay(false);
          },
        },
      });
      rzp.on("payment.failed", (resp: any) => {
        setIsPayingRazorpay(false);
        toast.error((language === "en" && resp?.error?.description) ||
            t(
              "The payment failed.",
              "পেমেন্ট হয়নি। আবার চেষ্টা করুন।",
              "भुगतान नहीं हो सका। कृपया दोबारा कोशिश करें।",
            ));
      });
      rzp.open();
    } catch (err) {
      setIsPayingRazorpay(false);
      toast.error(errorText(err, language, PUJA_ERRORS, t("The payment could not be started", "পেমেন্ট শুরু করা যায়নি", "भुगतान शुरू नहीं हो सका")));
      void refetch();
    }
  };

  const completeMutation = useMutation({
    mutationFn: async () => purohitApi.completeBooking(bookingId),
    onSuccess: () => {
      setConsecratedModalOpen(true);
      toast.success(t("The puja is complete!", "পবিত্র পূজা সফলভাবে সম্পন্ন হয়েছে!", "पवित्र पूजा सफलतापूर्वक संपन्न हुई!"));
      queryClient.invalidateQueries({ queryKey: ["purohit_booking_token", bookingId] });
      queryClient.invalidateQueries({ queryKey: ["purohits_list"] });
    },
    onError: (err) => {
      toast.error(errorText(err, language, PUJA_ERRORS, t("The puja could not be marked complete", "পূজা সম্পন্ন হিসেবে চিহ্নিত করা যায়নি", "पूजा पूर्ण के रूप में दर्ज नहीं हो सकी")));
    },
  });

  React.useEffect(() => {
    return onPujaEvent((msg) => {
      if (String(msg.data.booking?.id) !== bookingId) return;
      if (msg.data.event === "puja_accepted_for_payment") {
        toast.success(t("The purohit accepted! Pay within 90 seconds to enter the room.", "পুরোহিতজী অনুরোধ গ্রহণ করেছেন! ৯০ সেকেন্ডের মধ্যে পেমেন্ট করে রুমে ঢুকুন।", "पुरोहित जी ने अनुरोध स्वीकार कर लिया है! 90 सेकंड में भुगतान करके रूम में जाएं।"));
        void refetch();
      } else if (msg.data.event === "puja_accepted") {
        toast.success(t("The live puja room is starting!", "লাইভ পূজা রুম শুরু হচ্ছে!", "लाइव पूजा रूम शुरू हो रहा है!"));
        void refetch();
      } else if (msg.data.event === "puja_declined" || msg.data.event === "puja_expired") {
        toast.error(
          pujaReason(
            msg.data.booking?.cancel_reason,
            language,
            t(
              "The purohit could not accept the request or the time ran out.",
              "পুরোহিত অনুরোধটি গ্রহণ করতে পারেননি বা সময় শেষ হয়েছে।",
              "पुरोहित अनुरोध स्वीकार नहीं कर सके या समय समाप्त हो गया।",
            ),
          ),
        );
        void refetch();
      } else if (msg.data.event === "puja_ended") {
        setConsecratedModalOpen(true);
        void queryClient.invalidateQueries({ queryKey: ["purohit_booking_token", bookingId] });
      }
    });
  }, [bookingId, language, onPujaEvent, queryClient, refetch, t]);

  // Countdown for 45s Accept SLA & 90s Payment Window
  React.useEffect(() => {
    const targetIso =
      booking?.status === "awaiting_acceptance"
        ? booking.accept_expires_at
        : booking?.status === "awaiting_payment"
        ? booking.payment_expires_at
        : null;
    if (!targetIso) {
      setSlaSeconds(null);
      return;
    }
    const ms = Date.parse(targetIso);
    if (Number.isNaN(ms)) return;
    const tick = () => {
      const s = Math.max(0, Math.floor((ms - Date.now()) / 1000));
      setSlaSeconds(s);
      if (s === 0) void refetch();
    };
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, [booking?.status, booking?.accept_expires_at, booking?.payment_expires_at, refetch]);

  React.useEffect(() => {
    if (!booking?.expires_at || booking.status !== "in_progress") return;
    const expiryMs = Date.parse(booking.expires_at);
    if (Number.isNaN(expiryMs)) return;

    const tick = () => {
      const secs = Math.max(0, Math.floor((expiryMs - Date.now()) / 1000));
      setRemainingSeconds(secs);
      if (secs === 0 && !consecratedModalOpen) {
        setConsecratedModalOpen(true);
        toast.info(t("The puja time is complete.", "নির্ধারিত পূজার সময় সম্পূর্ণ হয়েছে।", "पूजा का निर्धारित समय पूरा हुआ।"));
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [booking?.expires_at, booking?.status, consecratedModalOpen, t]);

  const handleOfferPushpanjali = () => {
    const newPetals = Array.from({ length: 15 }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 80 + 10,
    }));
    setPushpanjaliPetals((prev) => [...prev, ...newPetals]);
    toast.success(`🌸 ${t("Your pushpanjali has been offered!", "দেবতার শ্রীচরণে আপনার পুষ্পাঞ্জলি নিবেদন হয়েছে!", "देवता के श्रीचरणों में आपकी पुष्पांजलि अर्पित हुई!")}`);
    setTimeout(() => {
      setPushpanjaliPetals((prev) => prev.filter((p) => !newPetals.some((np) => np.id === p.id)));
    }, 3500);
  };

  if (!ready || isLoading) {
    return (
      <div className="min-h-screen bg-[#061311] flex items-center justify-center text-white p-4">
        <LoadingBlock label={t("Connecting to the puja room...", "পূজার রুমে সংযোগ করা হচ্ছে...", "पूजा रूम से जोड़ा जा रहा है...")} />
      </div>
    );
  }

  const preLiveState =
    booking?.status === "awaiting_acceptance" || booking?.status === "awaiting_payment";

  if (error || !booking || (!preLiveState && booking.status !== "confirmed" && (!booking.zego_token || !booking.zego_app_id)) || !user?.id) {
    return (
      <div className="min-h-screen bg-[#061311] flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="max-w-md w-full rounded-3xl bg-[#0B1E1B] border border-[#1E3B36] p-7 space-y-4 shadow-2xl">
          <div className="size-16 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 mx-auto">
            <Flame className="size-8" />
          </div>
          <h2 className="text-xl font-bold font-serif text-emerald-200">
            {t("This request has ended or was cancelled", "অনুরোধ বাতিল বা সমাপ্ত হয়েছে", "अनुरोध रद्द या समाप्त हो गया है")}
          </h2>
          <p className="text-xs text-stone-300 leading-relaxed">
            {pujaReason(
              booking?.cancel_reason ??
                errorText(
                  error,
                  language,
                  PUJA_ERRORS,
                  t(
                    "This puja request or its time has ended. If you paid, the full amount is refunded automatically.",
                    "এই পূজার অনুরোধ বা সময়সীমা শেষ হয়েছে। টাকা কাটা হয়ে থাকলে সম্পূর্ণ টাকা নিজে থেকেই রিফান্ড হবে।",
                    "यह पूजा अनुरोध या इसका समय समाप्त हो गया है। यदि पैसा कटा है तो पूरी राशि अपने आप वापस हो जाएगी।",
                  ),
                ),
              language,
              "",
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/purohits">
              <Button variant="primary" size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold">
                {t("See other purohits", "অন্য পুরোহিত দেখুন", "दूसरे पुरोहित देखें")} &rarr;
              </Button>
            </Link>
            <Link href="/account/purohit-bookings">
              <Button variant="ghost" size="sm" className="border bg-[#0E2421] text-white border-[#1E3B36]">
                <ArrowLeft className="size-4 mr-1.5" />
                {t("My bookings", "আমার বুকিং", "मेरी बुकिंग")}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPurohit =
    user.id === booking.purohit_user_id || user.id === booking.purohit_id;
  const isCompleted = booking.status === "completed";
  const puja = pujaName(booking.puja_name, language);
  const pujaLine = `${puja} (${booking.puja_duration_minutes} ${t("min", "মিনিট", "मिनट")})`;
  const gotra = gotraName(booking.sankalpa_gotra, language);

  // Pay-After-Accept Phase 1: Waiting for Purohit acceptance (₹0 charged yet)
  if (booking.status === "awaiting_acceptance" && !isPurohit) {
    const secs = slaSeconds ?? 45;
    return (
      <div className="min-h-screen bg-[#061311] flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="max-w-md w-full rounded-3xl bg-[#0B1E1B] border border-[#1E3B36] p-7 space-y-5 shadow-2xl">
          <div className="size-16 rounded-full bg-emerald-500/15 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-300 animate-pulse">
            <Flame className="size-8" />
          </div>
          <div className="space-y-2">
            <Badge tone="neutral" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 text-xs font-bold font-mono">
              <Clock className="size-3.5 mr-1 inline" />
              {t(
                `Waiting: ${secs} seconds · ₹0 charged`,
                `অপেক্ষা: ${secs} সেকেন্ড · ₹0 কাটা হয়েছে`,
                `प्रतीक्षा: ${secs} सेकंड · ₹0 कटा`,
              )}
            </Badge>
            <h2 className="text-xl font-bold font-serif text-emerald-200">
              {t(
                `Request sent to ${booking.purohit_name}`,
                `${booking.purohit_name}-কে অনুরোধ পাঠানো হয়েছে`,
                `${booking.purohit_name} को अनुरोध भेज दिया गया है`,
              )}
            </h2>
            <p className="text-xs text-stone-300 leading-relaxed">
              {t(
                `You can pay ₹${booking.amount_inr} here only after the purohit accepts. If the purohit is busy, the request is cancelled and nothing is charged.`,
                `পুরোহিতজী অনুরোধ গ্রহণ করলে তবেই এখানে ₹${booking.amount_inr} পেমেন্ট করার অপশন আসবে। তিনি ব্যস্ত থাকলে কোনো টাকা কাটা ছাড়াই অনুরোধ বাতিল হবে।`,
                `पुरोहित जी के स्वीकार करने पर ही यहां ₹${booking.amount_inr} के भुगतान का विकल्प आएगा। वे व्यस्त हों तो बिना पैसा कटे अनुरोध रद्द हो जाएगा।`,
              )}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[#0E2421] border border-[#1E3B36] text-xs text-stone-300 text-left space-y-1">
            <div><span className="text-stone-400">{t("Puja:", "পূজা:", "पूजा:")}</span> <b>{pujaLine}</b></div>
            <div><span className="text-stone-400">{t("Sankalpa name:", "সংকল্প নাম:", "संकल्प नाम:")}</span> <b>{booking.sankalpa_name}</b></div>
            <div><span className="text-stone-400">{t("Gotra:", "গোত্র:", "गोत्र:")}</span> <b>{gotra}</b></div>
            <div><span className="text-stone-400">{t("Request number:", "অনুরোধ নম্বর:", "अनुरोध संख्या:")}</span> <span className="font-mono">{booking.booking_number}</span></div>
          </div>
          <div className="flex justify-center gap-3 pt-1">
            <Button
              variant="ghost"
              size="sm"
              loading={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
              className="border border-rose-500/40 text-rose-300 hover:bg-rose-950/40 text-xs font-bold"
            >
              {t("Cancel request", "অনুরোধ বাতিল করুন", "अनुरोध रद्द करें")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              className="border border-emerald-500/40 text-emerald-200 hover:bg-emerald-950/50 text-xs"
            >
              {t("Refresh", "রিফ্রেশ", "रीफ़्रेश")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Pay-After-Accept Phase 2: Purohit ACCEPTED -> 90s Checkout Screen
  if (booking.status === "awaiting_payment" && !isPurohit) {
    const secs = slaSeconds ?? 90;
    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    const coinsRequired = Math.max(1, Math.round(booking.amount_inr * coinsPerRupee));
    const canAffordWallet = walletBalanceCoins >= coinsRequired;
    const windowClosed = secs === 0;

    return (
      <div className="min-h-screen bg-[#061311] flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="max-w-md w-full rounded-3xl bg-[#0B1E1B] border-2 border-emerald-400/50 p-7 space-y-5 shadow-2xl">
          <div className="size-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-300">
            <ShieldCheck className="size-8" />
          </div>
          <div className="space-y-2">
            <Badge
              tone="neutral"
              className={`text-xs font-extrabold font-mono ${
                secs <= 20
                  ? "bg-rose-500/25 text-rose-200 border-rose-400 animate-pulse"
                  : "bg-emerald-500/20 text-emerald-300 border-emerald-400/50"
              }`}
            >
              <Clock className="size-3.5 mr-1 inline" />
              {t("Time left to pay:", "পেমেন্টের বাকি সময়:", "भुगतान का बचा समय:")} {mm}:{ss}
            </Badge>
            <h2 className="text-xl font-bold font-serif text-emerald-200">
              {t(
                `${booking.purohit_name} is ready!`,
                `${booking.purohit_name} প্রস্তুত আছেন!`,
                `${booking.purohit_name} तैयार हैं!`,
              )}
            </h2>
            <p className="text-xs text-stone-300 leading-relaxed">
              {windowClosed
                ? t("The 90 seconds to pay are over.", "৯০ সেকেন্ডের পেমেন্ট সময়সীমা শেষ হয়েছে।", "भुगतान के 90 सेकंड समाप्त हो गए हैं।")
                : t(
                    `Pay the ₹${booking.amount_inr} dakshina now to enter the live room for ${pujaLine}.`,
                    `এখনই ₹${booking.amount_inr} দক্ষিণা দিয়ে ${pujaLine}-এর লাইভ রুমে প্রবেশ করুন।`,
                    `अभी ₹${booking.amount_inr} दक्षिणा देकर ${pujaLine} के लाइव रूम में जाएं।`,
                  )}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#0E2421] border border-[#1E3B36] text-xs text-stone-300 text-left space-y-1">
            <div className="flex justify-between">
              <span className="text-stone-400">{t("Puja:", "পূজা:", "पूजा:")}</span>
              <b>{pujaLine}</b>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-400">{t("Dakshina:", "দক্ষিণা:", "दक्षिणा:")}</span>
              <b className="text-amber-300 text-sm">₹{booking.amount_inr}</b>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-400">{t("Sankalpa name:", "সংকল্প নাম:", "संकल्प नाम:")}</span>
              <b>{booking.sankalpa_name} ({gotra})</b>
            </div>
          </div>

          <div className="space-y-2.5">
            <Button
              variant="primary"
              size="md"
              disabled={windowClosed || isPayingRazorpay || walletPayMutation.isPending}
              loading={isPayingRazorpay}
              onClick={handleRazorpayPay}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#061311] font-extrabold text-sm py-3 shadow-lg shadow-emerald-500/25"
            >
              <CreditCard className="size-4 mr-2" />
              {windowClosed ? t("Time is over", "সময় শেষ হয়েছে", "समय समाप्त") : `${t("Pay by UPI / card", "UPI / কার্ড দিয়ে পেমেন্ট করুন", "UPI / कार्ड से भुगतान करें")} (₹${booking.amount_inr})`}
            </Button>

            <Button
              variant="ghost"
              size="md"
              disabled={windowClosed || !canAffordWallet || isPayingRazorpay || walletPayMutation.isPending}
              loading={walletPayMutation.isPending}
              onClick={() => walletPayMutation.mutate()}
              className="w-full border border-emerald-500/40 bg-[#0E2421] hover:bg-[#14332E] text-emerald-200 font-bold text-xs py-2.5"
            >
              <Wallet className="size-4 mr-2 text-amber-300" />
              {t(
                `Pay from wallet (${coinsRequired} coins · balance: ${walletBalanceCoins})`,
                `ওয়ালেট থেকে পেমেন্ট করুন (${coinsRequired} কয়েন · ব্যালেন্স: ${walletBalanceCoins})`,
                `वॉलेट से भुगतान करें (${coinsRequired} कॉइन · बैलेंस: ${walletBalanceCoins})`,
              )}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              loading={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
              className="w-full text-stone-400 hover:text-rose-300 text-xs"
            >
              {t("Cancel and go back to the list", "বাতিল করে তালিকায় ফিরুন", "रद्द करके सूची पर लौटें")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Legacy pre-paid waiting screen while awaiting Purohit to accept
  if (booking.status === "confirmed" && !isPurohit) {
    return (
      <div className="min-h-screen bg-[#061311] flex flex-col items-center justify-center p-6 text-center text-white">
        <div className="max-w-md w-full rounded-3xl bg-[#0B1E1B] border border-[#1E3B36] p-7 space-y-5 shadow-2xl">
          <div className="size-16 rounded-full bg-emerald-500/15 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-300 animate-pulse">
            <Flame className="size-8" />
          </div>
          <div className="space-y-2">
            <Badge tone="neutral" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 text-xs font-bold">
              {t("Paid", "পেমেন্ট সম্পন্ন", "भुगतान हो गया")} · ₹{booking.amount_inr}
            </Badge>
            <h2 className="text-xl font-bold font-serif text-emerald-200">
              {t(
                `Puja request sent to ${booking.purohit_name}`,
                `${booking.purohit_name}-কে পূজার অনুরোধ পাঠানো হয়েছে`,
                `${booking.purohit_name} को पूजा का अनुरोध भेज दिया गया है`,
              )}
            </h2>
            <p className="text-xs text-stone-300 leading-relaxed">
              {t(
                `The live room for ${pujaLine} starts as soon as the purohit accepts. If the purohit does not join, you get a full refund automatically.`,
                `পুরোহিতজী গ্রহণ করলেই ${pujaLine}-এর লাইভ ভিডিও রুম শুরু হবে। তিনি যুক্ত না হলে সম্পূর্ণ টাকা নিজে থেকেই রিফান্ড হবে।`,
                `पुरोहित जी के स्वीकार करते ही ${pujaLine} का लाइव वीडियो रूम शुरू होगा। वे न जुड़ें तो पूरा पैसा अपने आप वापस हो जाएगा।`,
              )}
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-1">
            <Button
              variant="ghost"
              size="sm"
              loading={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
              className="border border-rose-500/40 text-rose-300 hover:bg-rose-950/40 text-xs font-bold"
            >
              {t("Cancel and get a refund", "বাতিল করে রিফান্ড নিন", "रद्द करके रिफ़ंड लें")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              className="border border-emerald-500/40 text-emerald-200 hover:bg-emerald-950/50 text-xs"
            >
              {t("Refresh", "রিফ্রেশ", "रीफ़्रेश")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const credentials = {
    app_id: booking.zego_app_id ?? 0,
    token: booking.zego_token ?? "",
    room_id: booking.room_id,
    user_id: user.id,
    user_name: user.full_name || (isPurohit ? `Purohit ${booking.purohit_name}` : booking.sankalpa_name || t("Devotee", "ভক্ত", "भक्त")),
  };

  const timerText =
    remainingSeconds !== null && !isCompleted
      ? `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}`
      : isCompleted
      ? t("COMPLETED", "সম্পন্ন", "पूर्ण")
      : `${booking.puja_duration_minutes}:00`;

  const peerUserId = isPurohit ? booking.user_id : booking.purohit_user_id;
  const peerName = isPurohit ? booking.sankalpa_name || booking.user_name : booking.purohit_name;
  const peerRoleLabel = isPurohit ? t("Devotee", "যজমান / ভক্ত", "यजमान / भक्त") : t("Purohit", "বৈদিক পুরোহিত", "वैदिक पुरोहित");

  return (
    <>
      <BentoVideoStudio
        credentials={credentials}
        sessionId={booking.id}
        peerUserId={peerUserId}
        peerName={peerName}
        peerRoleLabel={peerRoleLabel}
        selfName={user.full_name || booking.sankalpa_name || t("You", "আপনি", "आप")}
        selfRoleLabel={isPurohit
          ? t("Purohit", "পুরোহিত", "पुरोहित")
          : t("Devotee", "যজমান", "यजमान")}
        selfAvatarUrl={user.avatar_url}
        title={puja}
        subtitle={`${t("Purohit:", "পুরোহিত:", "पुरोहित:")} ${booking.purohit_name} · ${t("Booking", "বুকিং", "बुकिंग")} #${booking.booking_number}`}
        timerText={timerText}
        timerWarning={remainingSeconds !== null && remainingSeconds <= 120}
        onLeave={() => router.push(isPurohit ? "/partner/purohit" : "/purohits")}
        checklistTitle={t("Preparing for the puja", "ভক্তের পূজা প্রস্তুতি", "पूजा की तैयारी")}
        initialTasks={[
          { id: "seat", label: t("Sit on a clean asana facing east or north", "পূর্ব বা উত্তর মুখে শুদ্ধ আসনে বসা", "पूर्व या उत्तर मुख होकर शुद्ध आसन पर बैठना"), defaultDone: true },
          { id: "diya", label: t("Light the ghee lamp and incense", "ঘৃত প্রদীপ ও ধূপ প্রজ্বলন করা", "घी का दीपक और धूप जलाना") },
          { id: "water", label: t("Keep water for achaman and flowers ready", "আচমনীয় জল ও পুষ্প-পাত্র প্রস্তুত রাখা", "आचमन का जल और फूल तैयार रखना") },
          { id: "sankalpa", label: `${t("Take the sankalpa", "সংকল্প গ্রহণ", "संकल्प लेना")} (${booking.sankalpa_name})` },
          { id: "aarti", label: t("Offer pushpanjali and receive blessings", "পুষ্পাঞ্জলি ও আশীর্বাদ গ্রহণ", "पुष्पांजलि और आशीर्वाद ग्रहण") },
        ]}
        leftExtra={
          <div className="space-y-1 text-2xs text-emerald-100/80">
            <p><span className="text-emerald-300 font-bold">{t("Sankalpa name:", "সংকল্প নাম:", "संकल्प नाम:")}</span> {booking.sankalpa_name}</p>
            <p><span className="text-emerald-300 font-bold">{t("Gotra:", "গোত্র:", "गोत्र:")}</span> {gotra}</p>
          </div>
        }
        headerActions={
          <div className="flex items-center gap-2">
            {!isPurohit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleOfferPushpanjali}
                className="border border-pink-400/40 bg-pink-500/15 text-pink-200 hover:bg-pink-500/25 text-xs font-bold"
              >
                <Flower2 className="size-3.5 mr-1 text-pink-300" />
                {t("Pushpanjali", "পুষ্পাঞ্জলি", "पुष्पांजलि")}
              </Button>
            )}
            {isPurohit && !isCompleted && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (confirm(t("Are you sure the puja is complete?", "আপনি কি নিশ্চিত যে পূজা সম্পূর্ণ হয়েছে?", "क्या आप निश्चित हैं कि पूजा पूरी हो गई है?"))) {
                    completeMutation.mutate();
                  }
                }}
                loading={completeMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
              >
                <CheckCircle2 className="size-3.5 mr-1" />
                {t("Complete", "সম্পন্ন করুন", "पूर्ण करें")}
              </Button>
            )}
          </div>
        }
        sideActions={[
          {
            id: "pushpanjali",
            icon: <Flower2 className="size-4 text-pink-300" />,
            title: t("Offer pushpanjali", "পুষ্পাঞ্জলি নিবেদন", "पुष्पांजलि अर्पण"),
            onClick: handleOfferPushpanjali,
          },
          {
            id: "sankalpa",
            icon: <ScrollText className="size-4" />,
            title: t("Sankalpa details", "সংকল্পের বিবরণ", "संकल्प का विवरण"),
            active: showSankalpaDrawer,
            onClick: () => setShowSankalpaDrawer((v) => !v),
          },
        ]}
        onToggleToolsDrawer={() => setShowSankalpaDrawer((v) => !v)}
        toolsDrawerActive={showSankalpaDrawer}
        bottomBannerText={`"ॐ सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके..." — ${t(
          `${booking.purohit_name} is performing ${puja} live in the name of ${booking.sankalpa_name}, gotra ${gotra}.`,
          `${booking.purohit_name} ${booking.sankalpa_name}-এর নামে ও ${gotra} গোত্রে লাইভ ${puja} পরিচালনা করছেন।`,
          `${booking.purohit_name} ${booking.sankalpa_name} के नाम और ${gotra} गोत्र से लाइव ${puja} करा रहे हैं।`,
        )}`}
        stageOverlay={
          pushpanjaliPetals.length > 0 ? (
            <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
              {pushpanjaliPetals.map((petal) => (
                <div
                  key={petal.id}
                  style={{
                    left: `${petal.left}%`,
                    animationDuration: `${2 + (petal.id % 10) / 10}s`,
                  }}
                  className="absolute -top-6 text-xl animate-fall"
                >
                  🌸
                </div>
              ))}
            </div>
          ) : undefined
        }
        rightDrawer={
          showSankalpaDrawer ? (
            <aside className="absolute right-0 top-0 bottom-0 w-full sm:w-80 bg-[#0A1A18]/95 backdrop-blur-xl border-l border-[#1E3B36] p-4 z-30 flex flex-col gap-3 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#1E3B36] pb-2">
                <span className="text-xs font-bold text-emerald-300">{t("Sankalpa details", "বৈদিক সংকল্প ও তথ্য", "संकल्प का विवरण")}</span>
                <button
                  type="button"
                  onClick={() => setShowSankalpaDrawer(false)}
                  className="text-xs text-stone-400 hover:text-white cursor-pointer"
                >
                  {t("Close", "বন্ধ করুন", "बंद करें")} &times;
                </button>
              </div>
              <div className="rounded-xl bg-[#0F2623] border border-[#244741] p-3 text-xs space-y-1.5">
                <p><span className="text-stone-400">{t("Devotee:", "যজমান:", "यजमान:")}</span> <b className="text-amber-200">{booking.sankalpa_name}</b></p>
                <p><span className="text-stone-400">{t("Gotra:", "গোত্র:", "गोत्र:")}</span> <b>{gotra}</b></p>
                {booking.sankalpa_wish && <p className="italic text-emerald-200/80">&quot;{booking.sankalpa_wish}&quot;</p>}
              </div>
            </aside>
          ) : undefined
        }
      />

      {consecratedModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#0B1E1B] border-2 border-emerald-500/50 p-6 text-center shadow-2xl space-y-4 text-white">
            <div className="size-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="size-8" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-xl font-bold text-emerald-200">
                {t("The puja is complete!", "পবিত্র পূজা সফলভাবে সম্পন্ন হয়েছে!", "पवित्र पूजा सफलतापूर्वक संपन्न हुई!")}
              </h3>
              <p className="text-xs text-stone-300">
                {t(
                  `${puja} for ${booking.sankalpa_name} is complete. May the blessings of the divine be with you always.`,
                  `${booking.sankalpa_name}-এর উদ্দেশ্যে অনুষ্ঠিত ${puja} সম্পূর্ণ হয়েছে। দেব-দেবীর আশীর্বাদ সর্বদা আপনার সঙ্গে থাকুক।`,
                  `${booking.sankalpa_name} के लिए ${puja} संपन्न हुई। देवी-देवताओं का आशीर्वाद सदा आपके साथ रहे।`,
                )}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-black/40 border border-emerald-500/20 text-xs text-amber-200 font-serif">
              "ॐ द्यौः शान्तिरन्तरिक्षं शान्तिः... ॐ शान्तिः शान्तिः शान्तिः॥"
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => router.push(isPurohit ? "/partner/purohit" : "/purohits")}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-2"
            >
              {isPurohit
                ? t("Back to dashboard", "ড্যাশবোর্ডে ফিরুন", "डैशबोर्ड पर लौटें")
                : t("Receive blessings and finish", "আশীর্বাদ গ্রহণ করে সমাপ্ত করুন", "आशीर्वाद लेकर समाप्त करें")}
            </Button>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes fall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(85vh) rotate(360deg); opacity: 0; }
        }
        .animate-fall {
          animation: fall linear forwards;
        }
      `}</style>
    </>
  );
}
