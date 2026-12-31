"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  Sparkles,
  Flame,
  Plane,
  ShieldCheck,
  Coins,
  Gift,
  Star,
  ExternalLink,
  Copy,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ShoppingBag,
  MapPin,
  FileText,
  MessageSquare,
  HelpCircle,
  XCircle,
  Check,
  ArrowRight,
  PhoneCall,
  Upload,
  QrCode,
  CreditCard,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { shopApi, type ShopOrder } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { errorText, istDateTime, usePick } from "@/lib/pick-language";
import { SHOP_ERRORS } from "@/lib/shop-i18n";
import { useRequireAuth } from "@/providers/auth-provider";
import { LoadingBlock } from "@/components/ui";
import { PrintableInvoiceModal } from "@/components/shop/PrintableInvoiceModal";

function formatINR(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

type FilterTab = "all" | "active" | "delivered" | "cancelled";

const STATUS_CONFIG: Record<
  string,
  { label_bn: string; label_en: string; label_hi: string; badgeClass: string; stepIndex: number }
> = {
  placed: {
    label_bn: "অর্ডার গৃহীত",
    label_en: "Order Placed",
    label_hi: "ऑर्डर मिला",
    badgeClass: "bg-stone-100 text-stone-800 border-stone-300",
    stepIndex: 1,
  },
  confirmed: {
    label_bn: "অর্ডার নিশ্চিত",
    label_en: "Order Confirmed",
    label_hi: "ऑर्डर की पुष्टि",
    badgeClass: "bg-blue-100 text-blue-900 border-blue-300",
    stepIndex: 1,
  },
  sanctifying: {
    label_bn: "কাশীতে পূজা চলছে",
    label_en: "Consecration in Kashi",
    label_hi: "काशी में पूजा जारी",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    stepIndex: 2,
  },
  packed: {
    label_bn: "সিল ও প্যাক করা হয়েছে",
    label_en: "Wax Sealed & Packed",
    label_hi: "सील और पैक किया गया",
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-300",
    stepIndex: 2,
  },
  shipped: {
    label_bn: "এয়ার কার্গোতে পাঠানো হয়েছে",
    label_en: "Dispatched via Air Cargo",
    label_hi: "एयर कार्गो से भेजा गया",
    badgeClass: "bg-purple-100 text-purple-900 border-purple-300",
    stepIndex: 3,
  },
  out_for_delivery: {
    label_bn: "ডেলিভারির পথে",
    label_en: "Out for Delivery",
    label_hi: "डिलीवरी के रास्ते में",
    badgeClass: "bg-teal-100 text-teal-900 border-teal-300",
    stepIndex: 4,
  },
  delivered: {
    label_bn: "ডেলিভারি হয়েছে",
    label_en: "Delivered",
    label_hi: "डिलीवर हो गया",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    stepIndex: 5,
  },
  cancelled: {
    label_bn: "অর্ডার বাতিল",
    label_en: "Cancelled",
    label_hi: "ऑर्डर रद्द",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
    stepIndex: 0,
  },
  rto: {
    label_bn: "পার্সেল ফেরত গেছে (RTO)",
    label_en: "Returned to Origin (RTO)",
    label_hi: "पार्सल वापस गया (RTO)",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
    stepIndex: 0,
  },
  returned: {
    label_bn: "ফেরত সম্পন্ন",
    label_en: "Returned",
    label_hi: "वापसी पूरी",
    badgeClass: "bg-stone-200 text-stone-700 border-stone-400",
    stepIndex: 0,
  },
  expired: {
    label_bn: "পেমেন্টের সময় শেষ",
    label_en: "Payment Expired",
    label_hi: "भुगतान का समय समाप्त",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    stepIndex: 0,
  },
};

export default function MyOrdersPage() {
  const { ready, user } = useRequireAuth();
  const { t, language } = usePick();
  const queryClient = useQueryClient();

  // Filters & State
  const [activeFilter, setActiveFilter] = React.useState<FilterTab>("all");
  const [page, setPage] = React.useState(1);
  const [expandedSankalpa, setExpandedSankalpa] = React.useState<Record<string, boolean>>({});

  // Invoice Modal State
  const [invoiceModalOrder, setInvoiceModalOrder] = React.useState<ShopOrder | null>(null);
  const searchParams = useSearchParams();
  const invoiceParam = searchParams?.get("invoice") || searchParams?.get("open_invoice");

  // Refund & Cancellation Form State
  const [cancellingOrder, setCancellingOrder] = React.useState<ShopOrder | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = React.useState<boolean>(false);
  const [refundUpiId, setRefundUpiId] = React.useState<string>("");
  const [refundQrFile, setRefundQrFile] = React.useState<File | null>(null);
  const [refundQrPreview, setRefundQrPreview] = React.useState<string | null>(null);
  const [cancelReason, setCancelReason] = React.useState<string>("");
  const [isUploadingQr, setIsUploadingQr] = React.useState<boolean>(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Cancellation Grace Hours & Refund SLA Days (sensible defaults, background synced)
  const { data: bannerSettings } = useQuery({
    queryKey: ["shop_banner_settings"],
    queryFn: async () => {
      try {
        return await shopApi.getBanners();
      } catch {
        return null;
      }
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    retry: 1,
  });

  const cancellationGraceHours = bannerSettings?.cancellation_grace_hours ?? 24;
  const refundSlaDays = bannerSettings?.refund_sla_days ?? 3;

  // Fetch My Orders with resilient 5-minute cache & smooth revalidation
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["shop_orders_mine", page],
    queryFn: async () => {
      const res = await shopApi.getMyOrders(page, 20);
      return res;
    },
    enabled: ready,
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: (previousData) => previousData,
    retry: 1,
  });

  const orders = data?.items || [];

  // Auto-open invoice modal if user arrived via email invoice link (?invoice=...)
  React.useEffect(() => {
    if (!invoiceParam || !ready) return;

    const found = orders.find(
      (o) => o.order_number === invoiceParam || o.id === invoiceParam
    );
    if (found) {
      setInvoiceModalOrder(found);
      return;
    }

    shopApi
      .getOrderDetail(invoiceParam)
      .then((ord) => {
        if (ord) setInvoiceModalOrder(ord);
      })
      .catch((err) => {
        console.warn("[OrdersPage] Failed to load direct invoice order:", err);
      });
  }, [invoiceParam, ready, orders]);

  // Filter orders
  const filteredOrders = React.useMemo(() => {
    // Only display legitimate orders (either verified paid prepaid or valid Cash on Delivery)
    const validOrders = orders.filter(
      (o) => o.payment_status === "paid" || o.payment_method === "cod"
    );

    if (activeFilter === "all") return validOrders;
    if (activeFilter === "active") {
      return validOrders.filter(
        (o) => !["delivered", "cancelled", "returned", "rto", "expired"].includes(o.order_status)
      );
    }
    if (activeFilter === "delivered") {
      return validOrders.filter((o) => o.order_status === "delivered");
    }
    if (activeFilter === "cancelled") {
      return validOrders.filter((o) => ["cancelled", "returned", "rto", "expired"].includes(o.order_status));
    }
    return validOrders;
  }, [orders, activeFilter]);

  // Open Cancel Modal
  const handleOpenCancelModal = (order: ShopOrder) => {
    setCancellingOrder(order);
    setRefundUpiId("");
    setRefundQrFile(null);
    if (refundQrPreview) {
      URL.revokeObjectURL(refundQrPreview);
      setRefundQrPreview(null);
    }
    setCancelReason("");
    setCancelModalOpen(true);
  };

  const handleQrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("File size must be under 5MB.", "ফাইলের আকার 5MB-এর কম হতে হবে।", "फ़ाइल 5MB से छोटी होनी चाहिए।"));
      return;
    }
    setRefundQrFile(file);
    const objectUrl = URL.createObjectURL(file);
    setRefundQrPreview(objectUrl);
  };

  const handleRemoveQrFile = () => {
    setRefundQrFile(null);
    if (refundQrPreview) {
      URL.revokeObjectURL(refundQrPreview);
      setRefundQrPreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Cancel order mutation
  const cancelMutation = useMutation({
    mutationFn: async () => {
      if (!cancellingOrder) return;
      let qrUrl: string | undefined = undefined;
      let qrPublicId: string | undefined = undefined;

      const isPrepaid =
        cancellingOrder.payment_method === "razorpay" ||
        cancellingOrder.payment_status === "paid";

      if (isPrepaid && refundQrFile) {
        setIsUploadingQr(true);
        try {
          const uploadRes = await shopApi.uploadRefundQr(refundQrFile);
          qrUrl = uploadRes.url;
          qrPublicId = uploadRes.public_id;
        } finally {
          setIsUploadingQr(false);
        }
      }

      return await shopApi.cancelOrder(cancellingOrder.id, {
        reason: cancelReason.trim() || undefined,
        upi_id: refundUpiId.trim() || undefined,
        qr_code_url: qrUrl,
        qr_code_public_id: qrPublicId,
      });
    },
    onSuccess: (updated) => {
      if (!updated) return;
      toast.success(
        t(`Order #${updated.order_number} cancelled. Refund processing initiated.`, `অর্ডার #${updated.order_number} সফলভাবে বাতিল করা হয়েছে। রিফান্ড প্রক্রিয়া শুরু হয়েছে।`, `ऑर्डर #${updated.order_number} रद्द हो गया। रिफ़ंड की प्रक्रिया शुरू हो गई है।`)
      );
      setCancelModalOpen(false);
      setCancellingOrder(null);
      setRefundUpiId("");
      handleRemoveQrFile();
      setCancelReason("");
      queryClient.invalidateQueries({ queryKey: ["shop_orders_mine"] });
    },
    onError: (err) => {
      const msg =
        errorText(err, language, SHOP_ERRORS, t("Failed to cancel order.", "অর্ডার বাতিল করা সম্ভব হয়নি।", "ऑर्डर रद्द नहीं हो सका।"));
      toast.error(msg, { duration: 6000 });
    },
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success(t("Copied to clipboard!", "কপি করা হয়েছে!", "कॉपी हो गया!"));
  };

  const toggleSankalpa = (id: string) => {
    setExpandedSankalpa((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (!ready || isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Skeleton Header */}
        <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-stone-200" />
            <div className="space-y-1.5">
              <div className="h-5 w-48 rounded bg-stone-200" />
              <div className="h-3 w-64 rounded bg-stone-100" />
            </div>
          </div>
          <div className="h-8 w-28 rounded-xl bg-stone-200 shrink-0" />
        </div>

        {/* Skeleton Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-stone-200 bg-white p-3.5 flex items-center gap-3">
              <div className="size-10 rounded-xl bg-stone-200" />
              <div className="space-y-1">
                <div className="h-3 w-16 rounded bg-stone-200" />
                <div className="h-4 w-10 rounded bg-stone-300" />
              </div>
            </div>
          ))}
        </div>

        {/* Skeleton Tabs */}
        <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-7 rounded-lg ${idx === 0 ? "w-20 bg-amber-200" : "w-16 bg-stone-200"}`}
            />
          ))}
        </div>

        {/* Skeleton Order Cards */}
        {[1, 2].map((i) => (
          <div key={i} className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="h-4 w-36 rounded bg-stone-200" />
                <div className="h-5 w-20 rounded-full bg-stone-100" />
              </div>
              <div className="h-4 w-20 rounded bg-stone-200" />
            </div>
            <div className="flex gap-4">
              <div className="size-16 rounded-xl bg-stone-200 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-stone-200" />
                <div className="h-3 w-1/2 rounded bg-stone-100" />
                <div className="h-3 w-1/4 rounded bg-stone-100" />
              </div>
            </div>
            <div className="h-2 w-full rounded bg-stone-100" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/50 p-8 text-center space-y-4">
        <div className="mx-auto size-12 rounded-full bg-red-100 flex items-center justify-center text-red-600">
          <AlertCircle className="size-6" />
        </div>
        <div className="space-y-1">
          <h2 className="font-cinzel text-lg font-bold text-stone-900">
            {t("Could not load orders", "অর্ডার লোড করতে সমস্যা হয়েছে", "ऑर्डर नहीं खुल सके")}
          </h2>
          <p className="text-xs text-stone-600 max-w-md mx-auto">
            {t("Connecting to the server took longer than expected. Please try again.", "সার্ভারের সাথে সংযোগ স্থাপন করতে কিছুটা সময় লাগছে। দয়া করে পুনরায় চেষ্টা করুন।", "सर्वर से जुड़ने में ज़्यादा समय लग रहा है। कृपया दोबारा कोशिश करें।")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 px-5 py-2.5 text-xs font-bold text-white transition-all shadow-xs cursor-pointer"
        >
          <RotateCcw className="size-3.5" />
          {t("Retry", "পুনরায় চেষ্টা করুন", "दोबारा कोशिश करें")}
        </button>
      </div>
    );
  }

  // Summary counts
  const totalOrdersCount = orders.length;
  const activeOrdersCount = orders.filter(
    (o) => !["delivered", "cancelled", "returned", "rto", "expired"].includes(o.order_status)
  ).length;
  const totalCashbackCredited = orders.reduce(
    (acc, o) => acc + (o.cashback_coins_credited || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* ------------------------------------------------------------------- */}
      {/* 1. Header Banner */}
      {/* ------------------------------------------------------------------- */}
      <div className="rounded-2xl border border-amber-200 bg-linear-to-r from-amber-50/80 via-white to-stone-50 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="size-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs">
              <Package className="size-5" />
            </div>
            <div>
              <h1 className="font-cinzel text-lg sm:text-xl font-bold text-stone-900">
                {t("My Sacred Remedy Orders", "আমার অর্ডার", "मेरे ऑर्डर")}
              </h1>
              <p className="text-xs text-stone-500">
                {t("Vedic Consecration, Priority Air Cargo & Real-time Doorstep Tracking", "পূজা, প্যাকিং ও ডেলিভারির সব খবর", "पूजन, पैकिंग और डिलीवरी की पूरी जानकारी")}
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-all shadow-xs shrink-0"
        >
          <ShoppingBag className="size-3.5 text-amber-300" />
          <span>{t("Browse AstroStore", "স্টোর ব্রাউজ করুন", "स्टोर देखें")}</span>
        </Link>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* 2. Summary Metric Cards */}
      {/* ------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-stone-200 bg-white p-3.5 flex items-center gap-3 shadow-2xs">
          <div className="size-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700">
            <Package className="size-5" />
          </div>
          <div>
            <span className="text-2xs text-stone-500 font-medium">
              {t("Total Orders", "মোট অর্ডার", "कुल ऑर्डर")}
            </span>
            <div className="text-base font-bold text-stone-900">{totalOrdersCount}</div>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 flex items-center gap-3 shadow-2xs">
          <div className="size-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700">
            <Flame className="size-5 animate-pulse" />
          </div>
          <div>
            <span className="text-2xs text-amber-900 font-medium">
              {t("Active / In-Transit", "চলমান / পথে", "चालू / रास्ते में")}
            </span>
            <div className="text-base font-bold text-amber-900">{activeOrdersCount}</div>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 flex items-center gap-3 shadow-2xs">
          <div className="size-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
            <Coins className="size-5 text-emerald-600" />
          </div>
          <div>
            <span className="text-2xs text-emerald-900 font-medium">
              {t("Cashback Coins Earned", "প্রাপ্ত ক্যাশব্যাক কয়েন", "मिले कैशबैक कॉइन")}
            </span>
            <div className="text-base font-bold text-emerald-900">
              +{totalCashbackCredited} {t("Coins", "কয়েন", "कॉइन")}
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* 3. Filter Navigation Tabs */}
      {/* ------------------------------------------------------------------- */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeFilter === "all"
              ? "bg-amber-600 text-white shadow-2xs"
              : "text-stone-600 hover:bg-stone-100"
          }`}
        >
          {t(`All Orders (${orders.length})`, `সব অর্ডার (${orders.length})`, `सभी ऑर्डर (${orders.length})`)}
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("active")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeFilter === "active"
              ? "bg-amber-600 text-white shadow-2xs"
              : "text-stone-600 hover:bg-stone-100"
          }`}
        >
          {t(`Active (${activeOrdersCount})`, `চলমান (${activeOrdersCount})`, `चालू (${activeOrdersCount})`)}
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("delivered")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeFilter === "delivered"
              ? "bg-amber-600 text-white shadow-2xs"
              : "text-stone-600 hover:bg-stone-100"
          }`}
        >
          {t("Delivered", "ডেলিভারি হয়েছে", "डिलीवर हुए")}
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("cancelled")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeFilter === "cancelled"
              ? "bg-amber-600 text-white shadow-2xs"
              : "text-stone-600 hover:bg-stone-100"
          }`}
        >
          {t("Cancelled", "বাতিল", "रद्द")}
        </button>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* 4. Orders List or Empty State */}
      {/* ------------------------------------------------------------------- */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center space-y-4">
          <div className="size-16 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-700">
            <Package className="size-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-cinzel text-base font-bold text-stone-900">
              {t("No Orders Found", "কোনো অর্ডার পাওয়া যায়নি", "कोई ऑर्डर नहीं मिला")}
            </h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              {t("You have not placed any remedy orders yet. Explore our energised collection tailored for your Kundli.", "আপনি এখনও কোনো অর্ডার করেননি। আপনার রাশি ও গ্রহ অনুযায়ী প্রতিকার সামগ্রী দেখুন।", "आपने अभी तक कोई ऑर्डर नहीं किया है। अपनी राशि और ग्रहों के अनुसार उपाय सामग्री देखें।")}
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs"
          >
            <ShoppingBag className="size-4" />
            <span>{t("Explore Remedies", "প্রতিকার সামগ্রী দেখুন", "उपाय सामग्री देखें")}</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const statusCfg = STATUS_CONFIG[order.order_status] || {
              label_bn: order.order_status, label_hi: order.order_status,
              label_en: order.order_status,
              badgeClass: "bg-stone-100 text-stone-800",
              stepIndex: 1,
            };
            const isCancelled = order.order_status === "cancelled";
            const orderAgeHours =
              (Date.now() - new Date(order.created_at).getTime()) / (1000 * 3600);
            const isWithinGrace = orderAgeHours <= cancellationGraceHours;
            const canCancel =
              !isCancelled &&
              ["placed", "confirmed"].includes(order.order_status) &&
              isWithinGrace;
            const isCancellationExpired =
              !isCancelled &&
              ["placed", "confirmed"].includes(order.order_status) &&
              !isWithinGrace;

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-stone-200 bg-white shadow-xs overflow-hidden transition-all hover:border-amber-300 space-y-4 p-4 sm:p-5"
              >
                {/* Order Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-stone-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-stone-900 flex items-center gap-1">
                        #{order.order_number}
                        <button
                          type="button"
                          onClick={() => handleCopy(order.order_number)}
                          className="text-stone-400 hover:text-stone-700 p-0.5 cursor-pointer"
                          title={t("Copy Order ID", "অর্ডার নম্বর কপি করুন", "ऑर्डर नंबर कॉपी करें")}
                        >
                          <Copy className="size-3" />
                        </button>
                      </span>

                      {/* Status Badge */}
                      <span
                        className={`text-3xs font-extrabold px-2.5 py-0.5 rounded-full border ${statusCfg.badgeClass}`}
                      >
                        {t(statusCfg.label_en, statusCfg.label_bn, statusCfg.label_hi)}
                      </span>

                      {/* Payment Method Badge */}
                      <span className="text-3xs font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-md">
                        {order.payment_method === "razorpay"
                          ? t("Online Paid", "অনলাইনে পেমেন্ট হয়েছে", "ऑनलाइन भुगतान")
                          : t("Cash on Delivery", "ক্যাশ অন ডেলিভারি (COD)", "कैश ऑन डिलीवरी (COD)")}
                      </span>
                    </div>

                    <div className="text-2xs text-stone-500">
                      {t("Placed on:", "অর্ডার তারিখ:", "ऑर्डर की तारीख:")}{" "}
                      {istDateTime(order.created_at, language)}
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-sm font-extrabold text-stone-900">
                      {formatINR(order.grand_total)}
                    </div>
                    <div className="text-3xs text-stone-500">
                      {order.items?.length || 0} {t("items", "আইটেম", "आइटम")}
                    </div>
                  </div>
                </div>

                {/* ------------------------------------------------------------- */}
                {/* 5-Step Sacred Consecration & Logistics Progress Bar */}
                {/* ------------------------------------------------------------- */}
                {!isCancelled && (
                  <div className="rounded-xl bg-linear-to-b from-amber-50/50 to-stone-50/80 border border-amber-200/70 p-3 sm:p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-stone-800">
                      <span className="flex items-center gap-1.5 text-amber-900">
                        <Flame className="size-4 text-orange-600 animate-pulse" />
                        {t("Live Consecration & Cargo Progress", "অর্ডার কতদূর এগোল", "ऑर्डर कहां तक पहुंचा")}
                      </span>
                      {order.estimated_delivery_date && (
                        <span className="text-2xs text-emerald-800 font-semibold bg-emerald-100/70 px-2 py-0.5 rounded-md">
                          {t("Est. Delivery:", "আনুমানিক ডেলিভারি:", "अनुमानित डिलीवरी:")}{" "}
                          {order.estimated_delivery_date}
                        </span>
                      )}
                    </div>

                    {/* Progress Step Nodes */}
                    <div className="relative pt-2 pb-1">
                      <div className="grid grid-cols-5 gap-1 relative z-10 text-center">
                        {/* Step 1: Placed */}
                        <div className="space-y-1">
                          <div
                            className={`size-7 sm:size-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                              statusCfg.stepIndex >= 1
                                ? "bg-amber-600 text-white shadow-xs"
                                : "bg-stone-200 text-stone-500"
                            }`}
                          >
                            <Check className="size-3.5" />
                          </div>
                          <span className="block text-4xs sm:text-3xs font-bold text-stone-800 leading-tight">
                            {t("Confirmed", "নিশ্চিত", "पुष्टि हुई")}
                          </span>
                        </div>

                        {/* Step 2: Kashi Consecration */}
                        <div className="space-y-1">
                          <div
                            className={`size-7 sm:size-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                              statusCfg.stepIndex >= 2
                                ? "bg-amber-600 text-white shadow-xs"
                                : "bg-stone-200 text-stone-500"
                            }`}
                          >
                            <Flame className="size-3.5" />
                          </div>
                          <span className="block text-4xs sm:text-3xs font-bold text-stone-800 leading-tight">
                            {t("Kashi Pooja", "কাশীতে সংকল্প", "काशी में पूजा")}
                          </span>
                        </div>

                        {/* Step 3: Shipped */}
                        <div className="space-y-1">
                          <div
                            className={`size-7 sm:size-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                              statusCfg.stepIndex >= 3
                                ? "bg-indigo-600 text-white shadow-xs"
                                : "bg-stone-200 text-stone-500"
                            }`}
                          >
                            <Plane className="size-3.5" />
                          </div>
                          <span className="block text-4xs sm:text-3xs font-bold text-stone-800 leading-tight">
                            {t("Air Cargo", "এয়ার কার্গো", "एयर कार्गो")}
                          </span>
                        </div>

                        {/* Step 4: Out for Delivery */}
                        <div className="space-y-1">
                          <div
                            className={`size-7 sm:size-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                              statusCfg.stepIndex >= 4
                                ? "bg-teal-600 text-white shadow-xs"
                                : "bg-stone-200 text-stone-500"
                            }`}
                          >
                            <Truck className="size-3.5" />
                          </div>
                          <span className="block text-4xs sm:text-3xs font-bold text-stone-800 leading-tight">
                            {t("Out for Handover", "ডেলিভারির পথে", "डिलीवरी के रास्ते में")}
                          </span>
                        </div>

                        {/* Step 5: Delivered */}
                        <div className="space-y-1">
                          <div
                            className={`size-7 sm:size-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                              statusCfg.stepIndex >= 5
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "bg-stone-200 text-stone-500"
                            }`}
                          >
                            <ShieldCheck className="size-3.5" />
                          </div>
                          <span className="block text-4xs sm:text-3xs font-bold text-stone-800 leading-tight">
                            {t("Delivered", "ডেলিভারি হয়েছে", "डिलीवर हुए")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* Cancelled Order Refund Progress Tracker */}
                {/* ------------------------------------------------------------- */}
                {isCancelled && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3 sm:p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-stone-800">
                      <span className="flex items-center gap-1.5 text-rose-900">
                        {order.refund_status === "completed" ? (
                          <CheckCircle2 className="size-4 text-emerald-600" />
                        ) : order.payment_method === "razorpay" || order.refund_status === "pending" ? (
                          <Clock className="size-4 text-amber-600 animate-spin" />
                        ) : (
                          <XCircle className="size-4 text-rose-600" />
                        )}
                        <span>
                          {order.refund_status === "completed"
                            ? t("Refund Completed Successfully", "রিফান্ড সম্পন্ন হয়েছে", "रिफ़ंड पूरा हो गया")
                            : order.payment_method === "razorpay" || order.refund_status === "pending"
                            ? t("Refund Processing in Progress", "রিফান্ড প্রক্রিয়াধীন", "रिफ़ंड की प्रक्रिया जारी है")
                            : t("Order Cancelled", "অর্ডার বাতিল হয়েছে", "ऑर्डर रद्द हुआ")}
                        </span>
                      </span>

                      {(order.payment_method === "razorpay" || order.refund_status) && (
                        <span
                          className={`text-3xs font-extrabold px-2.5 py-0.5 rounded-full border ${
                            order.refund_status === "completed"
                              ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                              : "bg-rose-100 text-rose-900 border-rose-300"
                          }`}
                        >
                          {order.refund_status === "completed"
                            ? t("Refund Credited", "রিফান্ড জমা হয়েছে", "रिफ़ंड जमा हुआ")
                            : t(`Processing (within ${order.refund_sla_days || refundSlaDays} days)`, `প্রক্রিয়াধীন (${order.refund_sla_days || refundSlaDays} কর্মদিবসের মধ্যে)`, `जारी है (${order.refund_sla_days || refundSlaDays} कार्य दिवस में)`)}
                        </span>
                      )}
                    </div>

                    {/* Visual 3-Stage Progress Nodes (For Prepaid Orders) */}
                    {(order.payment_method === "razorpay" || order.refund_status) ? (
                      <div className="space-y-3">
                        <div className="relative pt-2 pb-1">
                          <div className="grid grid-cols-3 gap-2 relative z-10 text-center">
                            {/* Node 1: Cancelled */}
                            <div className="space-y-1">
                              <div className="size-7 sm:size-8 mx-auto rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                                <Check className="size-3.5" />
                              </div>
                              <span className="block text-4xs sm:text-3xs font-bold text-stone-800 leading-tight">
                                {t("Cancelled", "বাতিল", "रद्द")}
                              </span>
                            </div>

                            {/* Node 2: UPI / QR Verified & In Progress */}
                            <div className="space-y-1">
                              <div
                                className={`size-7 sm:size-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                  order.refund_status === "completed"
                                    ? "bg-emerald-600 text-white shadow-xs"
                                    : "bg-amber-500 text-white animate-pulse"
                                }`}
                              >
                                {order.refund_status === "completed" ? (
                                  <Check className="size-3.5" />
                                ) : (
                                  <Clock className="size-3.5" />
                                )}
                              </div>
                              <span className="block text-4xs sm:text-3xs font-bold text-stone-800 leading-tight">
                                {t("UPI Verified & Queued", "UPI পাওয়া গেছে, রিফান্ড প্রক্রিয়াধীন", "UPI मिल गई, रिफ़ंड कतार में है")}
                              </span>
                            </div>

                            {/* Node 3: Refund Credited */}
                            <div className="space-y-1">
                              <div
                                className={`size-7 sm:size-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                  order.refund_status === "completed"
                                    ? "bg-emerald-600 text-white shadow-xs"
                                    : "bg-stone-200 text-stone-500"
                                }`}
                              >
                                {order.refund_status === "completed" ? (
                                  <Check className="size-3.5" />
                                ) : (
                                  <CreditCard className="size-3.5" />
                                )}
                              </div>
                              <span className="block text-4xs sm:text-3xs font-bold text-stone-800 leading-tight">
                                {t("Refund Credited", "রিফান্ড জমা হয়েছে", "रिफ़ंड जमा हुआ")}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Detailed Card */}
                        <div
                          className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                            order.refund_status === "completed"
                              ? "bg-emerald-50/80 border-emerald-200 text-emerald-950"
                              : "bg-amber-50/80 border-amber-200 text-amber-950"
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                            <span className="font-semibold">
                              {t("Refund Amount:", "রিফান্ডের পরিমাণ:", "रिफ़ंड राशि:")}{" "}
                              <b className="font-mono text-sm text-stone-900">
                                {formatINR(order.refund_amount || order.grand_total)}
                              </b>
                            </span>
                            {order.refund_upi_id && (
                              <span className="font-mono text-2xs bg-white px-2 py-0.5 rounded border border-stone-200">
                                UPI: {order.refund_upi_id}
                              </span>
                            )}
                          </div>

                          {order.refund_status === "completed" ? (
                            <div className="space-y-1 pt-1 text-2xs text-emerald-800">
                              <p>
                                {t(`Full refund has been credited to your destination bank account.`, `আপনার ব্যাংক অ্যাকাউন্টে সম্পূর্ণ টাকা রিফান্ড পাঠানো সম্পন্ন হয়েছে।`, `पूरी राशि आपके बैंक खाते में भेज दी गई है।`)}
                              </p>
                              {order.refund_transaction_id && (
                                <div className="flex items-center gap-1.5 font-mono">
                                  <span>UTR / Ref: <b>{order.refund_transaction_id}</b></span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(order.refund_transaction_id!)}
                                    className="text-emerald-700 hover:text-emerald-900 cursor-pointer p-0.5"
                                    title={t("Copy UTR", "UTR কপি করুন", "UTR कॉपी करें")}
                                  >
                                    <Copy className="size-3" />
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : (
                            <p className="text-2xs text-amber-900 leading-relaxed">
                              {t(`The refund will be credited to your provided UPI within ${order.refund_sla_days || refundSlaDays} business days. You will receive an email confirmation once finalized.`, `আপনার দেওয়া UPI-তে ${order.refund_sla_days || refundSlaDays} কর্মদিবসের মধ্যে টাকা ফেরত যাবে। হয়ে গেলে ইমেলে জানানো হবে।`, `रिफ़ंड ${order.refund_sla_days || refundSlaDays} कार्य दिवस में आपकी दी हुई UPI पर आ जाएगा। पूरा होने पर ईमेल से सूचना मिलेगी।`)}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-white border border-stone-200 text-xs text-stone-600">
                        <p className="font-semibold text-stone-800">
                          {t("Order Cancelled", "অর্ডার বাতিল হয়েছে", "ऑर्डर रद्द हुआ")}
                        </p>
                        <p className="text-2xs text-stone-500">
                          {t("Since this was a Cash on Delivery order, no payment was taken and no refund is required.", "এটি ক্যাশ অন ডেলিভারি (COD) অর্ডার হওয়ায় কোনো অগ্রিম টাকা প্রদান করা হয়নি, তাই কোনো রিফান্ডের প্রয়োজন নেই।", "यह कैश ऑन डिलीवरी ऑर्डर था, इसलिए कोई पैसा नहीं लिया गया और रिफ़ंड की ज़रूरत नहीं है।")}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* Items List */}
                {/* ------------------------------------------------------------- */}
                <div className="space-y-2">
                  <span className="text-2xs font-bold uppercase tracking-wider text-stone-500">
                    {t("Consecrated Items:", "অর্ডারের সামগ্রী:", "ऑर्डर की सामग्री:")}
                  </span>
                  <div className="space-y-2">
                    {order.items?.map((it: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-xl border border-stone-100 bg-stone-50/60"
                      >
                        <div className="flex items-center gap-3">
                          {it.featured_image ? (
                            <div className="relative size-12 rounded-lg overflow-hidden border border-stone-200 shrink-0">
                              <Image
                                src={it.featured_image}
                                alt={it.title}
                                fill
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="size-12 rounded-lg bg-stone-200 flex items-center justify-center text-stone-500 shrink-0">
                              <Package className="size-5" />
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-xs text-stone-900">{it.title}</div>
                            <div className="text-3xs text-stone-500">
                              {t("Qty:", "পরিমাণ:", "मात्रा:")} {it.quantity} • {formatINR(it.unit_sale_price || 0)}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <div className="font-bold text-xs text-stone-900">
                            {formatINR(it.line_total || it.unit_sale_price * it.quantity)}
                          </div>
                          {order.order_status === "delivered" && it.slug && (
                            <Link
                              href={`/shop/products/${it.slug}#devotee-reviews`}
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 px-2 py-0.5 text-3xs font-bold text-amber-900 transition-colors"
                            >
                              <Star className="size-2.5 fill-amber-500 text-amber-500" />
                              <span>{t("Write Review", "রিভিউ লিখুন", "रिव्यू लिखें")}</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ------------------------------------------------------------- */}
                {/* 100% Wallet Cashback Rewards */}
                {/* ------------------------------------------------------------- */}
                {order.cashback_coins_eligible > 0 && (
                  <div className="text-xs">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-2.5 space-y-1">
                      <span className="text-3xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                        <Coins className="size-3.5 text-emerald-600" />
                        {t("100% Wallet Cashback:", "১০০% ওয়ালেট ক্যাশব্যাক:", "100% वॉलेट कैशबैक:")}
                      </span>
                      {order.cashback_coins_credited > 0 ? (
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-emerald-950">
                            ✅ +{order.cashback_coins_credited} {t("coins added to your wallet!", "কয়েন ওয়ালেটে যোগ হয়েছে!", "कॉइन वॉलेट में जुड़ गए!")}
                          </p>
                          <Link
                            href="/astrologers"
                            className="text-3xs text-emerald-800 underline font-bold flex items-center gap-0.5"
                          >
                            <span>{t("Consult now", "পরামর্শ নিন", "परामर्श लें")}</span>
                            <ArrowRight className="size-2.5" />
                          </Link>
                        </div>
                      ) : (
                        <p className="text-2xs text-emerald-900 font-medium">
                          ⏳ +{order.cashback_coins_eligible} {t("coins reserved (unlocked after delivery)", "কয়েন সংরক্ষিত (ডেলিভারির পর পাবেন)", "कॉइन सुरक्षित (डिलीवरी के बाद मिलेंगे)")}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* Devotee Vedic Sankalpa Card (Expandable) */}
                {/* ------------------------------------------------------------- */}
                {order.sankalpa && order.sankalpa.devotee_name && (
                  <div className="rounded-xl border border-stone-200 bg-stone-50/50 p-2.5 text-xs space-y-2">
                    <button
                      type="button"
                      onClick={() => toggleSankalpa(order.id)}
                      className="w-full flex items-center justify-between text-left font-bold text-stone-800 cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 text-amber-800">
                        <Sparkles className="size-3.5 text-amber-600" />
                        {t("Vedic Devotee Sankalpa Details", "সংকল্পের বিবরণ (নাম ও গোত্র)", "संकल्प का विवरण (नाम और गोत्र)")}
                      </span>
                      {expandedSankalpa[order.id] ? (
                        <ChevronUp className="size-4 text-stone-500" />
                      ) : (
                        <ChevronDown className="size-4 text-stone-500" />
                      )}
                    </button>

                    {expandedSankalpa[order.id] && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-200/80 animate-in fade-in">
                        <div>
                          <span className="text-3xs text-stone-500 block">
                            {t("Devotee Name:", "ভক্তের নাম:", "भक्त का नाम:")}
                          </span>
                          <span className="font-bold text-stone-800">
                            {order.sankalpa.devotee_name}
                          </span>
                        </div>
                        {order.sankalpa.gotra && (
                          <div>
                            <span className="text-3xs text-stone-500 block">
                              {t("Gotra:", "গোত্র:", "गोत्र:")}
                            </span>
                            <span className="font-bold text-stone-800">
                              {order.sankalpa.gotra}
                            </span>
                          </div>
                        )}
                        {order.sankalpa.birth_nakshatra && (
                          <div>
                            <span className="text-3xs text-stone-500 block">
                              {t("Nakshatra:", "জন্ম নক্ষত্র:", "जन्म नक्षत्र:")}
                            </span>
                            <span className="font-bold text-stone-800">
                              {order.sankalpa.birth_nakshatra}
                            </span>
                          </div>
                        )}
                        {order.sankalpa.specific_wish && (
                          <div className="col-span-2">
                            <span className="text-3xs text-stone-500 block">
                              {t("Prayer Intention:", "মনোকামনা:", "मनोकामना:")}
                            </span>
                            <span className="font-medium text-stone-700 italic">
                              "{order.sankalpa.specific_wish}"
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* Actions & Live Courier Tracking Button */}
                {/* ------------------------------------------------------------- */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-2 border-t border-stone-100">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-3.5 text-stone-400" />
                    <span className="text-xs text-stone-600">
                      {order.shipping_address?.city}, {order.shipping_address?.state} ({order.shipping_address?.pincode})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Live AWB Tracking Button */}
                    {order.tracking_id && (
                      <a
                        href={order.tracking_url || `https://www.delhivery.com/track/package/${order.tracking_id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-2xs"
                      >
                        <Plane className="size-3.5" />
                        <span>
                          {order.courier_partner || "Delhivery Air"} ({order.tracking_id})
                        </span>
                        <ExternalLink className="size-3" />
                      </a>
                    )}

                    {/* Support Button */}
                    <a
                      href={
                        process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP
                          ? `https://wa.me/${process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello DivinLink Support, I need an update on my Order ${order.order_number}`)}`
                          : `mailto:support@divinlink.com?subject=${encodeURIComponent(`Order Support #${order.order_number}`)}&body=${encodeURIComponent(`Hello DivinLink Support, I need an update on my Order ${order.order_number}`)}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-semibold transition-all"
                    >
                      <MessageSquare className="size-3.5 text-emerald-600" />
                      <span>{t("Support", "সহায়তা", "सहायता")}</span>
                    </a>

                    {/* Official Tax/Retail Invoice Button */}
                    <button
                      type="button"
                      onClick={() => setInvoiceModalOrder(order)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50/80 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
                      title={t("View & Print Official Invoice", "ইনভয়েস দেখুন ও প্রিন্ট করুন", "इनवॉइस देखें और प्रिंट करें")}
                    >
                      <FileText className="size-3.5 text-amber-600" />
                      <span>{t("Invoice", "ইনভয়েস", "इनवॉइस")}</span>
                    </button>

                    {/* Cancel Order Button or Expired Window */}
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => handleOpenCancelModal(order)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-all cursor-pointer"
                      >
                        <XCircle className="size-3.5" />
                        <span>{t("Cancel & Refund", "বাতিল ও রিফান্ড", "रद्द करें और रिफ़ंड लें")}</span>
                      </button>
                    )}
                    {isCancellationExpired && (
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 text-stone-500 text-2xs font-medium"
                        title={
                          t(`The ${cancellationGraceHours}-hour cancellation time is over. Please contact support for help.`, `অর্ডার বাতিলের ${cancellationGraceHours} ঘণ্টার সময় পেরিয়ে গেছে। সাহায্যের জন্য সাপোর্টে যোগাযোগ করুন।`, `ऑर्डर रद्द करने का ${cancellationGraceHours} घंटे का समय बीत चुका है। मदद के लिए सपोर्ट से संपर्क करें।`)
                        }
                      >
                        <Clock className="size-3 text-stone-400" />
                        <span>{t("Cancellation Expired", "বাতিলের সময় শেষ", "रद्द करने का समय समाप्त")}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 5. Cancellation & Refund Request Modal */}
      {/* ------------------------------------------------------------------- */}
      {cancelModalOpen && cancellingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 sm:p-6 space-y-4 shadow-xl border border-stone-200 my-8">
            <div className="flex items-start justify-between gap-3 pb-2 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                  <RotateCcw className="size-5" />
                </div>
                <div>
                  <h3 className="font-cinzel text-base font-bold text-stone-900">
                    {t("Cancel Order & Refund Request", "অর্ডার বাতিল ও রিফান্ডের আবেদন", "ऑर्डर रद्द करें और रिफ़ंड लें")}
                  </h3>
                  <p className="text-xs text-stone-500">
                    #{cancellingOrder.order_number} • {formatINR(cancellingOrder.grand_total)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCancelModalOpen(false);
                  setCancellingOrder(null);
                  handleRemoveQrFile();
                }}
                className="text-stone-400 hover:text-stone-600 p-1 rounded-lg"
              >
                <XCircle className="size-5" />
              </button>
            </div>

            {/* SLA Policy Banner */}
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <p className="font-semibold flex items-center gap-1.5 text-amber-950">
                <Sparkles className="size-3.5 text-orange-600" />
                <span>
                  {t(`Cancellation and refund rule (${cancellationGraceHours} hours):`, `বাতিল ও রিফান্ডের নিয়ম (${cancellationGraceHours} ঘণ্টা):`, `रद्द करने और रिफ़ंड का नियम (${cancellationGraceHours} घंटे):`)}
                </span>
              </p>
              <ul className="list-disc pl-4 space-y-0.5 text-2xs text-amber-900">
                <li>
                  {t(`Cancelling within ${cancellationGraceHours} hours guarantees full refund to your UPI within ${refundSlaDays} business days.`, `${cancellationGraceHours} ঘণ্টার মধ্যে বাতিল করলে পুরো টাকা ${refundSlaDays} কর্মদিবসের মধ্যে আপনার UPI-তে ফেরত যাবে।`, `${cancellationGraceHours} घंटे के अंदर रद्द करने पर पूरी राशि ${refundSlaDays} कार्य दिवस में आपकी UPI पर वापस आएगी।`)}
                </li>
                <li>
                  {t("Reserved cashback coins for this order will be automatically reversed.", "এই অর্ডারের ক্যাশব্যাক কয়েন নিজে থেকেই ফেরত নেওয়া হবে।", "इस ऑर्डर के कैशबैक कॉइन अपने आप वापस ले लिए जाएंगे।")}
                </li>
              </ul>
            </div>

            {/* Refund UPI & QR Section (Only for Paid/Prepaid Orders) */}
            {(cancellingOrder.payment_method === "razorpay" || cancellingOrder.payment_status === "paid") ? (
              <div className="space-y-3 pt-1">
                <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="size-4 text-stone-700" />
                    <span className="font-bold text-xs text-stone-900">
                      {t("Where should we refund your money? (UPI ID or QR)", "রিফান্ড কোথায় পাঠাব? (UPI ID বা QR)", "रिफ़ंड कहां भेजें? (UPI ID या QR)")}
                    </span>
                  </div>

                  {/* UPI ID Input */}
                  <div className="space-y-1">
                    <label className="text-2xs font-semibold text-stone-700 block">
                      {t("Your UPI ID:", "আপনার UPI ID:", "आपकी UPI ID:")}
                    </label>
                    <input
                      type="text"
                      value={refundUpiId}
                      onChange={(e) => setRefundUpiId(e.target.value)}
                      placeholder={t("e.g. 9876543210@paytm or yourname@okhdfcbank", "যেমন: 9876543210@paytm বা name@okhdfcbank", "जैसे: 9876543210@paytm या name@okhdfcbank")}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="h-px bg-stone-200 flex-1" />
                    <span className="text-3xs text-stone-400 uppercase font-bold">
                      {t("OR", "অথবা", "या")}
                    </span>
                    <div className="h-px bg-stone-200 flex-1" />
                  </div>

                  {/* QR Code Upload */}
                  <div className="space-y-1.5">
                    <label className="text-2xs font-semibold text-stone-700 block">
                      {t("Upload UPI Payment QR Code Screenshot:", "আপনার UPI অ্যাপের QR কোডের স্ক্রিনশট আপলোড করুন:", "अपने UPI ऐप के QR कोड का स्क्रीनशॉट अपलोड करें:")}
                    </label>

                    {refundQrPreview ? (
                      <div className="flex items-center gap-3 p-2.5 rounded-lg border border-amber-300 bg-amber-50/50">
                        <div className="relative size-16 rounded-md overflow-hidden border border-stone-200 bg-white shrink-0">
                          <Image
                            src={refundQrPreview}
                            alt={t("QR preview", "QR প্রিভিউ", "QR प्रीव्यू")}
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        </div>
                        <div className="flex-1 text-xs">
                          <p className="font-bold text-stone-800 truncate">
                            {refundQrFile?.name || "qr_code.png"}
                          </p>
                          <p className="text-3xs text-stone-500">
                            {(refundQrFile?.size ? (refundQrFile.size / 1024).toFixed(0) : 0)} KB •{" "}
                            {t("Ready to upload", "আপলোডের জন্য প্রস্তুত", "अपलोड के लिए तैयार")}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveQrFile}
                          className="p-1.5 text-stone-400 hover:text-rose-600 rounded-md"
                          title={t("Remove image", "ছবি সরান", "तस्वीर हटाएं")}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="p-4 rounded-xl border-2 border-dashed border-stone-300 hover:border-amber-400 bg-white text-center cursor-pointer transition-colors space-y-1"
                      >
                        <QrCode className="size-6 text-stone-400 mx-auto" />
                        <span className="text-xs font-semibold text-stone-700 block">
                          {t("Click to select QR Code screenshot", "QR কোডের ছবি বাছুন", "QR कोड की तस्वीर चुनें")}
                        </span>
                        <span className="text-3xs text-stone-400 block">
                          {t("PNG, JPG, WebP (max 5MB)", "PNG, JPG, WebP (সর্বোচ্চ 5MB)", "PNG, JPG, WebP (अधिकतम 5MB)")}
                        </span>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={handleQrFileChange}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Reason */}
                <div className="space-y-1">
                  <label className="text-2xs font-semibold text-stone-700 block">
                    {t("Cancellation Reason (Optional):", "বাতিলের কারণ (ঐচ্ছিক):", "रद्द करने का कारण (वैकल्पिक):")}
                  </label>
                  <input
                    type="text"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder={
                      t("e.g. Placed by mistake / Want another item", "যেমন: ভুলবশত অর্ডার করেছি / অন্য সামগ্রী নেব", "जैसे: गलती से ऑर्डर हो गया / दूसरी चीज़ चाहिए")
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            ) : (
              /* COD cancellation simple confirmation */
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 space-y-2">
                <p>
                  {t("This is a Cash on Delivery (COD) order. Cancelling will not require a monetary refund.", "এটি ক্যাশ অন ডেলিভারি (COD) অর্ডার। বাতিল করলে রিফান্ডের দরকার নেই।", "यह कैश ऑन डिलीवरी (COD) ऑर्डर है। रद्द करने पर रिफ़ंड की ज़रूरत नहीं है।")}
                </p>
                <div className="space-y-1">
                  <label className="text-2xs font-semibold text-stone-700 block">
                    {t("Cancellation Reason (Optional):", "বাতিলের কারণ (ঐচ্ছিক):", "रद्द करने का कारण (वैकल्पिक):")}
                  </label>
                  <input
                    type="text"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder={t("e.g. Address changed", "যেমন: ঠিকানা বদলে গেছে", "जैसे: पता बदल गया है")}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex gap-2 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => {
                  setCancelModalOpen(false);
                  setCancellingOrder(null);
                  handleRemoveQrFile();
                }}
                disabled={cancelMutation.isPending || isUploadingQr}
                className="flex-1 py-2.5 rounded-xl border border-stone-300 font-bold text-xs text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                {t("Keep Order", "অর্ডার থাকুক", "ऑर्डर रहने दें")}
              </button>

              <button
                type="button"
                onClick={() => {
                  const isPrepaid =
                    cancellingOrder.payment_method === "razorpay" ||
                    cancellingOrder.payment_status === "paid";
                  if (isPrepaid && !refundUpiId.trim() && !refundQrFile) {
                    toast.error(
                      t("Please enter your UPI ID or upload your QR code screenshot for the refund.", "রিফান্ডের জন্য UPI ID লিখুন বা QR কোডের স্ক্রিনশট আপলোড করুন।", "रिफ़ंड के लिए कृपया UPI ID लिखें या QR कोड का स्क्रीनशॉट अपलोड करें।")
                    );
                    return;
                  }
                  cancelMutation.mutate();
                }}
                disabled={cancelMutation.isPending || isUploadingQr}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
              >
                {cancelMutation.isPending || isUploadingQr ? (
                  <>
                    <Clock className="size-3.5 animate-spin" />
                    <span>
                      {isUploadingQr
                        ? t("Uploading QR...", "QR আপলোড হচ্ছে...", "QR अपलोड हो रहा है...")
                        : t("Cancelling...", "বাতিল হচ্ছে...", "रद्द हो रहा है...")}
                    </span>
                  </>
                ) : (
                  <span>
                    {t("Confirm Cancel & Refund", "হ্যাঁ, বাতিল ও রিফান্ড", "हां, रद्द करें और रिफ़ंड लें")}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 6. Printable Official Invoice & Packing Slip Modal */}
      {/* ------------------------------------------------------------------- */}
      <PrintableInvoiceModal
        orderKey={invoiceModalOrder?.order_number || invoiceModalOrder?.id || ""}
        orderNumber={invoiceModalOrder?.order_number || ""}
        isOpen={!!invoiceModalOrder}
        onClose={() => setInvoiceModalOrder(null)}
      />
    </div>
  );
}
