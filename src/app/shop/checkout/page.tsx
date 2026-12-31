"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  CreditCard,
  FileText,
  Gift,
  Loader2,
  Lock,
  MapPin,
  Package,
  Phone,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { useQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { KundliDateInput, KundliTimeInput } from "@/components/astrology/birth-datetime-inputs";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { CouponOfferSelector } from "@/components/shop/CouponOfferSelector";
import { PrintableInvoiceModal } from "@/components/shop/PrintableInvoiceModal";
import {
  shopApi,
  type PincodeResult,
  type ShopCheckoutPayload,
  type ShopCheckoutResult,
} from "@/lib/api";
import { useCartStore, type CartItem } from "@/lib/stores/use-cart-store";
import { useAuth } from "@/providers/auth-provider";
import { errorText, usePick } from "@/lib/pick-language";
import { SHOP_ERRORS, stateName } from "@/lib/shop-i18n";

// ---------------------------------------------------------------------------
// Razorpay Script Loader
// ---------------------------------------------------------------------------
const RZP_SRC = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpay(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as any).Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RZP_SRC}"]`,
    );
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

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ShippingFormData {
  recipient_name: string;
  phone_number: string;
  alternate_phone: string;
  address_line1: string;
  address_line2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  address_type: "home" | "office";
}

interface SankalpaFormData {
  devotee_name: string;
  gotra: string;
  date_of_birth: string;
  birth_time: string;
  birth_place: string;
  special_prayer_wish: string;
}

type PaymentMethod = "razorpay" | "cod";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const indianStates = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli",
  "Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep",
  "Puducherry",
];

function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function CheckoutPage() {
  const router = useRouter();
  const { user, isSignedIn, loading: authLoading } = useAuth();
  const { t, language } = usePick();
  const {
    items,
    getSubtotal,
    getCashbackCoins,
    couponCode,
    discountAmount,
    setCoupon,
    clearCart,
  } = useCartStore();

  // ---- Redirect if not signed in
  React.useEffect(() => {
    if (!authLoading && !isSignedIn) {
      toast.info(
        t("Please sign in to proceed to checkout.", "চেকআউট করতে দয়া করে প্রথমে সাইন ইন করুন।", "चेकआउट के लिए कृपया पहले लॉगिन करें।"),
      );
      router.push("/login?next=/shop/checkout");
    }
  }, [authLoading, isSignedIn, router, t]);

  // ---- State
  const [shipping, setShipping] = React.useState<ShippingFormData>({
    recipient_name: "",
    phone_number: "",
    alternate_phone: "",
    address_line1: "",
    address_line2: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
    address_type: "home",
  });

  const [sankalpa, setSankalpa] = React.useState<SankalpaFormData>({
    devotee_name: "",
    gotra: "",
    date_of_birth: "",
    birth_time: "",
    birth_place: "",
    special_prayer_wish: "",
  });

  const [showSankalpa, setShowSankalpa] = React.useState(false);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("razorpay");
  const [pincodeResult, setPincodeResult] = React.useState<PincodeResult | null>(null);
  const [pincodeLoading, setPincodeLoading] = React.useState(false);
  const [pincodeError, setPincodeError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [orderSuccess, setOrderSuccess] = React.useState<ShopCheckoutResult | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = React.useState(false);
  const [activeOrder, setActiveOrder] = React.useState<ShopCheckoutResult | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const paymentStartedRef = React.useRef(false);
  const paymentCompletedRef = React.useRef(false);
  const submitLockRef = React.useRef(false);

  // ---- Pre-fill name from auth
  React.useEffect(() => {
    if (user?.full_name && !shipping.recipient_name) {
      setShipping((prev) => ({
        ...prev,
        recipient_name: user.full_name,
      }));
    }
  }, [user, shipping.recipient_name]);

  // ---- Store settings (shipping + threshold-based complimentary gift)
  const { data: shopSettings } = useQuery({
    queryKey: ["shop_public_banners"],
    queryFn: () => shopApi.getBanners(),
    staleTime: 5 * 60 * 1000,
  });

  // ---- Computed
  const subtotal = getSubtotal();
  const cashbackCoins = getCashbackCoins();
  const freeShippingThreshold = shopSettings?.free_shipping_threshold ?? 499;
  const standardShippingFee = shopSettings?.standard_shipping_fee ?? 70;
  const freeGifts: Array<{ title: string; value: number; badge?: string | null }> = [];
  const shippingFee = subtotal >= freeShippingThreshold ? 0 : standardShippingFee;
  const grandTotal = subtotal - discountAmount + shippingFee;

  // ---- Pincode debounced lookup
  const pincodeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const lookupPincode = React.useCallback(
    async (pin: string, phone?: string) => {
      if (pin.length !== 6) return;
      setPincodeLoading(true);
      try {
        const res = await shopApi.checkPincode(pin, phone || shipping.phone_number);
        setPincodeResult(res);
        if (!res.is_serviceable) {
          setPincodeError(
            t("Sorry, delivery is not available to this pincode.", "দুঃখিত, এই পিনকোডে ডেলিভারি এই মুহূর্তে উপলব্ধ নয়।", "क्षमा करें, इस पिनकोड पर अभी डिलीवरी उपलब्ध नहीं है।"),
          );
        } else {
          // Auto-fill city/state from pincode
          setShipping((prev) => ({
            ...prev,
            city: res.city || prev.city,
            state: res.state || prev.state,
          }));
          if (!res.cod_available && paymentMethod === "cod") {
            setPaymentMethod("razorpay");
          }
        }
      } catch {
        setPincodeError(
          t("Could not verify pincode.", "পিনকোড যাচাই করা যায়নি।", "पिनकोड की जांच नहीं हो सकी।"),
        );
      } finally {
        setPincodeLoading(false);
      }
    },
    [t, paymentMethod, shipping.phone_number],
  );

  const handlePincodeChange = React.useCallback(
    (val: string) => {
      const cleaned = val.replace(/\D/g, "").slice(0, 6);
      setShipping((prev) => ({ ...prev, pincode: cleaned }));
      setPincodeResult(null);
      setPincodeError(null);

      if (pincodeTimerRef.current) clearTimeout(pincodeTimerRef.current);

      if (cleaned.length === 6) {
        pincodeTimerRef.current = setTimeout(() => {
          lookupPincode(cleaned, shipping.phone_number);
        }, 500);
      }
    },
    [lookupPincode, shipping.phone_number],
  );

  // ---- Validation
  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    const req = (k: keyof ShippingFormData, label: string) => {
      if (!shipping[k]?.trim()) errors[k] = t(`${label} is required`, `${label} দিন`, `${label} लिखें`);
    };

    req("recipient_name", t("Name", "নাম", "नाम"));
    req("phone_number", t("Phone number", "ফোন নম্বর", "फ़ोन नंबर"));
    req("address_line1", t("Address", "ঠিকানা", "पता"));
    req("city", t("City", "শহর", "शहर"));
    req("state", t("State", "রাজ্য", "राज्य"));
    req("pincode", t("Pincode", "পিনকোড", "पिनकोड"));

    if (shipping.phone_number && !/^[6-9]\d{9}$/.test(shipping.phone_number)) {
      errors.phone_number = t("Enter a valid 10-digit Indian number", "সঠিক ১০ সংখ্যার ভারতীয় নম্বর দিন", "10 अंकों का सही भारतीय नंबर लिखें");
    }

    if (shipping.pincode && shipping.pincode.length !== 6) {
      errors.pincode = t("Enter a 6-digit pincode", "৬ সংখ্যার পিনকোড দিন", "6 अंकों का पिनकोड लिखें");
    }

    if (pincodeResult && !pincodeResult.is_serviceable) {
      errors.pincode = t("Delivery unavailable at this pincode", "এই পিনকোডে ডেলিভারি নেই", "इस पिनकोड पर डिलीवरी नहीं है");
    }

    if (paymentMethod === "cod" && pincodeResult && !pincodeResult.cod_available) {
      errors.pincode = t("COD not available at this pincode", "এই পিনকোডে COD উপলব্ধ নয়", "इस पिनकोड पर COD उपलब्ध नहीं है");
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ---- Place Order
  const handlePlaceOrder = async () => {
    if (submitLockRef.current || isSubmitting) return;
    if (!validate()) {
      toast.error(
        t("Please fill in all required fields.", "দয়া করে সব প্রয়োজনীয় তথ্য পূরণ করুন।", "कृपया सभी ज़रूरी जानकारी भरें।"),
      );
      return;
    }

    if (items.length === 0) {
      toast.error(t("Your cart is empty.", "আপনার কার্ট খালি।", "आपका कार्ट खाली है।"));
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    paymentStartedRef.current = false;
    paymentCompletedRef.current = false;

    try {
      const payload: ShopCheckoutPayload = {
        items: items.map((it) => ({
          product_id: it.id,
          quantity: it.quantity,
        })),
        shipping_address: {
          recipient_name: shipping.recipient_name.trim(),
          phone_number: shipping.phone_number.trim(),
          alternate_phone: shipping.alternate_phone.trim() || undefined,
          address_line1: shipping.address_line1.trim(),
          address_line2: shipping.address_line2.trim() || undefined,
          landmark: shipping.landmark.trim() || undefined,
          city: shipping.city.trim(),
          state: shipping.state.trim(),
          pincode: shipping.pincode.trim(),
          address_type: shipping.address_type,
        },
        sankalpa: showSankalpa
          ? {
              devotee_name: sankalpa.devotee_name.trim() || undefined,
              gotra: sankalpa.gotra.trim() || undefined,
              date_of_birth: sankalpa.date_of_birth || undefined,
              birth_time: sankalpa.birth_time || undefined,
              birth_place: sankalpa.birth_place.trim() || undefined,
              special_prayer_wish: sankalpa.special_prayer_wish.trim() || undefined,
            }
          : undefined,
        payment_method: paymentMethod,
        coupon_code: couponCode || undefined,
      };

      const result = await shopApi.checkout(payload);
      setActiveOrder(result);

      // ---- COD: immediate success
      if (paymentMethod === "cod") {
        clearCart();
        setOrderSuccess(result);
        setActiveOrder(null);
        submitLockRef.current = false;
        setIsSubmitting(false);
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        toast.success(
          t("✅ Order placed successfully!", "✅ অর্ডার সফলভাবে গৃহীত হয়েছে!", "✅ ऑर्डर सफलतापूर्वक हो गया!"),
        );
        return;
      }

      // ---- Razorpay online payment
      if (!result.razorpay_order_id || !result.razorpay_key_id) {
        toast.error(
          t("The payment could not be started. Please try again.", "পেমেন্ট শুরু করা যায়নি। আবার চেষ্টা করুন।", "भुगतान शुरू नहीं हो सका। कृपया दोबारा कोशिश करें।"),
        );
        submitLockRef.current = false;
        setIsSubmitting(false);
        setActiveOrder(null);
        return;
      }

      const scriptLoaded = await loadRazorpay();
      if (!scriptLoaded || !(window as any).Razorpay) {
        toast.error(
          t("Failed to load payment gateway. Check your connection.", "পেমেন্ট পেজ খোলেনি। ইন্টারনেট দেখে নিন।", "भुगतान पेज नहीं खुला। कृपया इंटरनेट जांचें।"),
        );
        submitLockRef.current = false;
        setIsSubmitting(false);
        setActiveOrder(null);
        return;
      }

      const rzp = new (window as any).Razorpay({
        key: result.razorpay_key_id,
        order_id: result.razorpay_order_id,
        amount: Math.round(result.grand_total * 100),
        currency: "INR",
        name: "DivinLink AstroStore",
        description: `Order ${result.order_number}`,
        image: "/icon.png",
        prefill: {
          name: shipping.recipient_name,
          email: user?.email || "",
          contact: shipping.phone_number,
        },
        theme: { color: "#b45309" },
        handler: async (response: {
          razorpay_order_id?: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          paymentStartedRef.current = true;
          try {
            toast.loading(
              t("Verifying payment...", "পেমেন্ট যাচাই হচ্ছে...", "भुगतान की जांच हो रही है..."),
              { id: "rzp-verify" },
            );
            const rzpOrderId =
              response.razorpay_order_id || result.razorpay_order_id || "";
            await shopApi.verifyPayment({
              order_id: result.order_id,
              razorpay_order_id: rzpOrderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            paymentCompletedRef.current = true;
            clearCart();
            setOrderSuccess(result);
            setActiveOrder(null);
            submitLockRef.current = false;
            setIsSubmitting(false);
            confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
            toast.success(
              t("✅ Payment confirmed! 100% cashback coins will be credited.", "✅ পেমেন্ট সফল! ১০০% ক্যাশব্যাক কয়েন আপনার ওয়ালেটে জমা হবে।", "✅ भुगतान सफल! 100% कैशबैक कॉइन आपके वॉलेट में जमा होंगे।"),
              { id: "rzp-verify" },
            );
          } catch (err: any) {
            console.error("[ShopCheckout] Payment verification error:", err);
            // Fallback check: Did the webhook or backend already confirm it?
            try {
              const checked = await shopApi.getOrderDetail(result.order_id);
              if (
                checked &&
                (checked.payment_status === "paid" ||
                  checked.order_status === "confirmed")
              ) {
                paymentCompletedRef.current = true;
                clearCart();
                setOrderSuccess(result);
                setActiveOrder(null);
                submitLockRef.current = false;
                setIsSubmitting(false);
                toast.success(
                  t("✅ Payment confirmed! Your order is being processed.", "✅ পেমেন্ট নিশ্চিত হয়েছে! অর্ডার প্রক্রিয়াধীন।", "✅ भुगतान की पुष्टि हो गई! आपका ऑर्डर तैयार किया जा रहा है।"),
                  { id: "rzp-verify" },
                );
                return;
              }
            } catch {
              // Ignore fallback check failure and surface primary error
            }

            const errMsg =
              errorText(err, language, SHOP_ERRORS, t("Payment verification failed. Please contact support.", "পেমেন্ট যাচাই ব্যর্থ। সাপোর্টে যোগাযোগ করুন।", "भुगतान की पुष्टि नहीं हो सकी। कृपया सपोर्ट से संपर्क करें।"));
            toast.error(errMsg, { id: "rzp-verify", duration: 6000 });
            paymentStartedRef.current = false;
            submitLockRef.current = false;
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            // Guard: If payment was completed or verification started, do NOT abort!
            if (paymentCompletedRef.current || paymentStartedRef.current) {
              return;
            }
            // Immediately inform backend to cancel the uncompleted checkout and release reserved stock
            const orderIdToAbort = result?.order_id;
            if (orderIdToAbort) {
              shopApi.abortCheckout(orderIdToAbort).catch((abortErr) => {
                console.warn("[ShopCheckout] Background abort failed:", abortErr);
              });
            }
            toast.info(
              t("Payment was not completed. Your cart items are preserved, you can retry or choose Cash on Delivery.", "পেমেন্ট বাতিল হয়েছে। আপনার কার্টের সামগ্রী সংরক্ষিত আছে, আপনি পুনরায় চেষ্টা করতে পারেন বা COD বেছে নিতে পারেন।", "भुगतान पूरा नहीं हुआ। आपका कार्ट सुरक्षित है, आप दोबारा कोशिश कर सकते हैं या कैश ऑन डिलीवरी चुन सकते हैं।"),
            );
            submitLockRef.current = false;
            setIsSubmitting(false);
            setActiveOrder(null);
          },
        },
      });

      rzp.open();
    } catch (err: any) {
      const msg =
        errorText(err, language, SHOP_ERRORS, t("Could not place order.", "অর্ডার করা যায়নি।", "ऑर्डर नहीं हो सका।"));
      toast.error(msg);
      submitLockRef.current = false;
      setIsSubmitting(false);
      setActiveOrder(null);
    }
  };

  // ---- Input change helper
  const handleShippingChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    if (name === "pincode") {
      handlePincodeChange(value);
    } else if (name === "phone_number") {
      const cleanPhone = value.replace(/\D/g, "").slice(0, 10);
      setShipping((prev) => ({ ...prev, phone_number: cleanPhone }));
      if (cleanPhone.length === 10 && shipping.pincode.length === 6) {
        if (pincodeTimerRef.current) clearTimeout(pincodeTimerRef.current);
        pincodeTimerRef.current = setTimeout(() => {
          lookupPincode(shipping.pincode, cleanPhone);
        }, 300);
      }
    } else if (name === "alternate_phone") {
      setShipping((prev) => ({ ...prev, alternate_phone: value.replace(/\D/g, "").slice(0, 10) }));
    } else {
      setShipping((prev) => ({ ...prev, [name]: value }));
    }
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSankalpaChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setSankalpa((prev) => ({ ...prev, [name]: value }));
  };

  // ---- Loading or not signed in
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <Loader2 className="size-8 text-amber-600 animate-spin" />
      </div>
    );
  }

  if (!isSignedIn) return null;

  // =========================================================================
  // ✅ ORDER SUCCESS VIEW
  // =========================================================================
  if (orderSuccess) {
    return (
      <>
        <SiteHeader />
        <CartDrawer />
        <main className="max-w-2xl mx-auto px-4 py-10 sm:py-16">
          <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 via-white to-amber-50/50 p-6 sm:p-10 text-center space-y-6 shadow-sm">
            {/* Success icon */}
            <div className="mx-auto size-20 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="size-10 text-emerald-600" />
            </div>

            <div className="space-y-1">
              <h1 className="font-cinzel text-2xl sm:text-3xl font-bold text-stone-900">
                {t("🎉 Order Placed!", "🎉 অর্ডার সফল!", "🎉 ऑर्डर हो गया!")}
              </h1>
              <p className="text-sm text-stone-600">
                {t("Your consecrated remedies will be dispatched soon.", "আপনার পবিত্র প্রতিকার সামগ্রী শীঘ্রই প্রেরণ করা হবে।", "आपकी पूजित उपाय सामग्री जल्द भेजी जाएगी।")}
              </p>
            </div>

            {/* Order details */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 text-left space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">{t("Order Number", "অর্ডার নম্বর", "ऑर्डर नंबर")}</span>
                <span className="font-bold text-stone-900">{orderSuccess.order_number}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">{t("Grand Total", "মোট", "कुल राशि")}</span>
                <span className="font-bold text-stone-900">{formatINR(orderSuccess.grand_total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">{t("Payment Method", "পেমেন্ট পদ্ধতি", "भुगतान का तरीका")}</span>
                <span className="font-semibold text-stone-800 uppercase">
                  {orderSuccess.payment_method === "razorpay" ? t("Online (Razorpay)", "অনলাইন (Razorpay)", "ऑनलाइन (Razorpay)") : t("Cash on Delivery", "ক্যাশ অন ডেলিভারি", "कैश ऑन डिलीवरी")}
                </span>
              </div>
              {orderSuccess.cashback_coins_eligible > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500 flex items-center gap-1">
                    <Coins className="size-3.5 text-amber-500" />
                    {t("Cashback Coins", "ক্যাশব্যাক কয়েন", "कैशबैक कॉइन")}
                  </span>
                  <span className="font-bold text-emerald-700">
                    +{orderSuccess.cashback_coins_eligible} {t("Coins", "কয়েন", "कॉइन")}
                  </span>
                </div>
              )}
            </div>

            {/* Email Invoice Sent Banner */}
            <div className="rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-50 to-orange-50/50 p-4 text-xs text-amber-950 flex items-start gap-3 text-left shadow-2xs">
              <span className="text-xl shrink-0">🧾</span>
              <div className="space-y-0.5">
                <p className="font-bold text-stone-900 flex items-center gap-1.5">
                  <span>{t("Official Tax Invoice Emailed", "ট্যাক্স ইনভয়েস আপনার ইমেলে পাঠানো হয়েছে", "टैक्स इनवॉइस आपके ईमेल पर भेजा गया है")}</span>
                  <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </p>
                <p className="text-stone-600 text-2xs leading-relaxed">
                  {t("A computer-generated tax bill & packing receipt has been dispatched to your email. You can also view and print it below.", "আপনার অর্ডারের বিল ইমেলে পাঠানো হয়েছে। নিচের বাটন থেকে দেখতে ও প্রিন্ট করতেও পারেন।", "आपके ऑर्डर का बिल आपके ईमेल पर भेज दिया गया है। नीचे के बटन से इसे देख और प्रिंट भी कर सकते हैं।")}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowInvoiceModal(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border-2 border-amber-500/40 bg-amber-500/10 px-6 py-3 text-sm font-bold text-amber-900 hover:bg-amber-500/20 transition-all shadow-2xs"
              >
                <FileText className="size-4 text-amber-600" />
                {t("View & Print Invoice", "ইনভয়েস দেখুন ও প্রিন্ট করুন", "इनवॉइस देखें और प्रिंट करें")}
              </button>
              <Link
                href="/account/orders"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-bold text-stone-800 hover:bg-stone-50 transition-colors"
              >
                <Package className="size-4" />
                {t("Track My Orders", "আমার অর্ডার দেখুন", "मेरे ऑर्डर देखें")}
              </Link>
            </div>

            <div>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-amber-700 hover:underline"
              >
                <ShoppingBag className="size-3.5" />
                {t("Continue Shopping for Sacred Remedies", "আরও পবিত্র প্রতিকার সামগ্রী কিনুন", "और उपाय सामग्री देखें")}
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />

        {/* Standalone Printable Invoice Modal */}
        <PrintableInvoiceModal
          orderKey={orderSuccess.order_number || orderSuccess.order_id || ""}
          orderNumber={orderSuccess.order_number || ""}
          isOpen={showInvoiceModal}
          onClose={() => setShowInvoiceModal(false)}
        />
      </>
    );
  }

  // =========================================================================
  // 🛒 EMPTY CART VIEW
  // =========================================================================
  if (items.length === 0 && !orderSuccess && !isSubmitting && !activeOrder) {
    return (
      <>
        <SiteHeader />
        <CartDrawer />
        <main className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
          <ShoppingBag className="size-16 text-stone-300 mx-auto" />
          <h1 className="font-cinzel text-xl font-bold text-stone-800">
            {t("Your Cart is Empty", "আপনার কার্ট খালি", "आपका कार्ट खाली है")}
          </h1>
          <p className="text-sm text-stone-500">
            {t("Add consecrated remedies from the shop first.", "প্রথমে শপ থেকে পবিত্র প্রতিকার সামগ্রী যোগ করুন।", "पहले शॉप से उपाय सामग्री जोड़ें।")}
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full bg-amber-600 px-6 py-3 text-sm font-bold text-white hover:bg-amber-700 transition-colors"
          >
            <ArrowLeft className="size-4" />
            {t("Back to Shop", "শপে ফিরে যান", "शॉप पर वापस जाएं")}
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  // =========================================================================
  // 🧾 CHECKOUT FORM
  // =========================================================================
  return (
    <>
      <SiteHeader />
      <CartDrawer />

      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-stone-500 mb-6">
          <Link href="/shop" className="hover:text-amber-700 transition-colors">
            {t("Shop", "শপ", "शॉप")}
          </Link>
          <span>/</span>
          <span className="text-stone-800 font-semibold">
            {t("Checkout", "চেকআউট", "चेकआउट")}
          </span>
        </nav>

        <h1 className="font-cinzel text-xl sm:text-2xl font-bold text-stone-900 mb-6 flex items-center gap-2">
          <Lock className="size-5 text-amber-700" />
          {t("Secure Checkout", "নিরাপদ চেকআউট", "सुरक्षित चेकआउट")}
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* ============ LEFT COLUMN – Forms ============ */}
          <div className="lg:col-span-2 space-y-6">
            {/* ---- SECTION 1: Shipping Address ---- */}
            <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs">
              <h2 className="font-bold text-base text-stone-900 flex items-center gap-2">
                <MapPin className="size-4 text-amber-700" />
                {t("Delivery Address", "ডেলিভারি ঠিকানা", "डिलीवरी का पता")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Recipient Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    {t("Recipient Name *", "প্রাপকের নাম *", "प्राप्तकर्ता का नाम *")}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-stone-400" />
                    <input
                      name="recipient_name"
                      value={shipping.recipient_name}
                      onChange={handleShippingChange}
                      placeholder={t("Full name", "পূর্ণ নাম", "पूरा नाम")}
                      className={`w-full rounded-xl border ${fieldErrors.recipient_name ? "border-rose-400 bg-rose-50" : "border-stone-300 bg-stone-50"} pl-10 pr-3 py-2.5 text-sm focus:border-amber-600 focus:bg-white focus:outline-none transition-colors`}
                    />
                  </div>
                  {fieldErrors.recipient_name && (
                    <p className="text-2xs text-rose-600">{fieldErrors.recipient_name}</p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    {t("Phone Number *", "ফোন নম্বর *", "फ़ोन नंबर *")}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-stone-400" />
                    <input
                      name="phone_number"
                      value={shipping.phone_number}
                      onChange={handleShippingChange}
                      placeholder="9876543210"
                      inputMode="numeric"
                      maxLength={10}
                      className={`w-full rounded-xl border ${fieldErrors.phone_number ? "border-rose-400 bg-rose-50" : "border-stone-300 bg-stone-50"} pl-10 pr-3 py-2.5 text-sm focus:border-amber-600 focus:bg-white focus:outline-none transition-colors`}
                    />
                  </div>
                  {fieldErrors.phone_number && (
                    <p className="text-2xs text-rose-600">{fieldErrors.phone_number}</p>
                  )}
                </div>

                {/* Alternate Phone */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    {t("Alternate Phone (Optional)", "বিকল্প ফোন (ঐচ্ছিক)", "दूसरा फ़ोन (वैकल्पिक)")}
                  </label>
                  <input
                    name="alternate_phone"
                    value={shipping.alternate_phone}
                    onChange={handleShippingChange}
                    placeholder={t("Optional", "ঐচ্ছিক", "वैकल्पिक")}
                    inputMode="numeric"
                    maxLength={10}
                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm focus:border-amber-600 focus:bg-white focus:outline-none transition-colors"
                  />
                </div>

                {/* Address Type */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    {t("Address Type", "ঠিকানার ধরন", "पते का प्रकार")}
                  </label>
                  <div className="flex gap-3">
                    {(["home", "office"] as const).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setShipping((p) => ({ ...p, address_type: kind }))}
                        className={`flex-1 rounded-xl border py-2.5 text-sm font-semibold transition-colors ${
                          shipping.address_type === kind
                            ? "border-amber-500 bg-amber-50 text-amber-800"
                            : "border-stone-300 bg-stone-50 text-stone-600 hover:bg-stone-100"
                        }`}
                      >
                        {kind === "home" ? (t("🏠 Home", "🏠 বাড়ি", "🏠 घर")) : (t("🏢 Office", "🏢 অফিস", "🏢 ऑफ़िस"))}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Address Line 1 */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">
                  {t("Address (Street, House No.) *", "ঠিকানা (রাস্তা, বাড়ি নং) *", "पता (सड़क, मकान नं.) *")}
                </label>
                <input
                  name="address_line1"
                  value={shipping.address_line1}
                  onChange={handleShippingChange}
                  placeholder={t("House no., Street, Area", "বাড়ি নং, রাস্তার নাম, পাড়া", "मकान नं., सड़क, इलाका")}
                  className={`w-full rounded-xl border ${fieldErrors.address_line1 ? "border-rose-400 bg-rose-50" : "border-stone-300 bg-stone-50"} px-3 py-2.5 text-sm focus:border-amber-600 focus:bg-white focus:outline-none transition-colors`}
                />
                {fieldErrors.address_line1 && (
                  <p className="text-2xs text-rose-600">{fieldErrors.address_line1}</p>
                )}
              </div>

              {/* Address Line 2 + Landmark */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    {t("Address Line 2 (Optional)", "ঠিকানা লাইন ২ (ঐচ্ছিক)", "पता लाइन 2 (वैकल्पिक)")}
                  </label>
                  <input
                    name="address_line2"
                    value={shipping.address_line2}
                    onChange={handleShippingChange}
                    placeholder={t("Floor, Flat no., etc.", "তলা, ফ্ল্যাট নং ইত্যাদি", "मंज़िल, फ़्लैट नं. आदि")}
                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm focus:border-amber-600 focus:bg-white focus:outline-none transition-colors"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    {t("Landmark (Optional)", "ল্যান্ডমার্ক (ঐচ্ছিক)", "लैंडमार्क (वैकल्पिक)")}
                  </label>
                  <input
                    name="landmark"
                    value={shipping.landmark}
                    onChange={handleShippingChange}
                    placeholder={t("Near temple / school / market", "কাছের মন্দির / স্কুল / বাজার", "पास का मंदिर / स्कूल / बाज़ार")}
                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm focus:border-amber-600 focus:bg-white focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Pincode, City, State */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Pincode */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    {t("Pincode *", "পিনকোড *", "पिनकोड *")}
                  </label>
                  <div className="relative">
                    <input
                      name="pincode"
                      value={shipping.pincode}
                      onChange={handleShippingChange}
                      placeholder="700001"
                      inputMode="numeric"
                      maxLength={6}
                      className={`w-full rounded-xl border ${fieldErrors.pincode || pincodeError ? "border-rose-400 bg-rose-50" : "border-stone-300 bg-stone-50"} px-3 py-2.5 text-sm focus:border-amber-600 focus:bg-white focus:outline-none transition-colors`}
                    />
                    {pincodeLoading && (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-amber-600 animate-spin" />
                    )}
                  </div>
                  {pincodeError && <p className="text-2xs text-rose-600">{pincodeError}</p>}
                  {fieldErrors.pincode && !pincodeError && (
                    <p className="text-2xs text-rose-600">{fieldErrors.pincode}</p>
                  )}
                  {pincodeResult?.is_serviceable && (
                    <div className="flex items-center gap-1 text-2xs text-emerald-700 font-medium">
                      <Truck className="size-3" />
                      <span>
                        {t(`Delivery in ${pincodeResult.estimated_delivery_days} days (by ${pincodeResult.estimated_delivery_date})`, `${pincodeResult.estimated_delivery_days} দিনে ডেলিভারি (${pincodeResult.estimated_delivery_date})`, `${pincodeResult.estimated_delivery_days} दिन में डिलीवरी (${pincodeResult.estimated_delivery_date} तक)`)}
                      </span>
                    </div>
                  )}
                </div>

                {/* City */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    {t("City *", "শহর *", "शहर *")}
                  </label>
                  <input
                    name="city"
                    value={shipping.city}
                    onChange={handleShippingChange}
                    placeholder={t("Kolkata", "কলকাতা", "कोलकाता")}
                    className={`w-full rounded-xl border ${fieldErrors.city ? "border-rose-400 bg-rose-50" : "border-stone-300 bg-stone-50"} px-3 py-2.5 text-sm focus:border-amber-600 focus:bg-white focus:outline-none transition-colors`}
                  />
                  {fieldErrors.city && (
                    <p className="text-2xs text-rose-600">{fieldErrors.city}</p>
                  )}
                </div>

                {/* State */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    {t("State *", "রাজ্য *", "राज्य *")}
                  </label>
                  <select
                    name="state"
                    value={shipping.state}
                    onChange={handleShippingChange}
                    className={`w-full rounded-xl border ${fieldErrors.state ? "border-rose-400 bg-rose-50" : "border-stone-300 bg-stone-50"} px-3 py-2.5 text-sm focus:border-amber-600 focus:bg-white focus:outline-none transition-colors appearance-none`}
                  >
                    <option value="">{t("Select state", "রাজ্য নির্বাচন করুন", "राज्य चुनें")}</option>
                    {indianStates.map((s) => (
                      <option key={s} value={s}>
                        {stateName(s, language)}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.state && (
                    <p className="text-2xs text-rose-600">{fieldErrors.state}</p>
                  )}
                </div>
              </div>
            </section>

            {/* ---- SECTION 2: Vedic Sankalpa (Optional Collapsible) ---- */}
            <section className="rounded-2xl border border-amber-200/70 bg-amber-50/30 overflow-hidden shadow-xs">
              <button
                type="button"
                onClick={() => setShowSankalpa((v) => !v)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-amber-50/60 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-amber-700" />
                  <span className="font-bold text-sm text-stone-900">
                    {t("Vedic Sankalpa Details (Optional)", "বৈদিক সংকল্প তথ্য (ঐচ্ছিক)", "वैदिक संकल्प की जानकारी (वैकल्पिक)")}
                  </span>
                </div>
                {showSankalpa ? (
                  <ChevronUp className="size-4 text-stone-500" />
                ) : (
                  <ChevronDown className="size-4 text-stone-500" />
                )}
              </button>
              {showSankalpa && (
                <div className="px-5 pb-5 space-y-4 border-t border-amber-200/50">
                  <p className="text-xs text-stone-500 pt-3">
                    {t("Each remedy is consecrated in your name. Provide Sankalpa details for personalized Vedic prayers.", "প্রতিটি সামগ্রী আপনার নামে প্রাণ-প্রতিষ্ঠা করে পাঠানো হয়। সংকল্প তথ্য পূরণ করলে গুরুজী আপনার নামে বিশেষ প্রার্থনা করবেন।", "हर सामग्री आपके नाम से पूजित की जाती है। संकल्प की जानकारी देने पर प्रार्थना आपके नाम से की जाएगी।")}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">
                        {t("Devotee Name", "ভক্তের নাম", "भक्त का नाम")}
                      </label>
                      <input
                        name="devotee_name"
                        value={sankalpa.devotee_name}
                        onChange={handleSankalpaChange}
                        placeholder={t("Name for the Sankalpa", "যার নামে সংকল্প হবে", "जिनके नाम से संकल्प होगा")}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-amber-600 focus:outline-none transition-colors"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">
                        {t("Gotra", "গোত্র", "गोत्र")}
                      </label>
                      <input
                        name="gotra"
                        value={sankalpa.gotra}
                        onChange={handleSankalpaChange}
                        placeholder={t("e.g., Kashyap", "যেমন: কাশ্যপ", "जैसे: कश्यप")}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-amber-600 focus:outline-none transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("Date of Birth", "জন্ম তারিখ", "जन्म तिथि")}
                      </label>
                      <KundliDateInput
                        value={sankalpa.date_of_birth}
                        onChange={(v) => setSankalpa((prev) => ({ ...prev, date_of_birth: v }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-stone-700 block">
                        {t("Birth Time", "জন্ম সময়", "जन्म समय")}
                      </label>
                      <KundliTimeInput
                        showSeconds={false}
                        value={sankalpa.birth_time}
                        onChange={(v) => setSankalpa((prev) => ({ ...prev, birth_time: v }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-700">
                        {t("Birth Place", "জন্মস্থান", "जन्म स्थान")}
                      </label>
                      <input
                        name="birth_place"
                        value={sankalpa.birth_place}
                        onChange={handleSankalpaChange}
                        placeholder={t("e.g., Kolkata, West Bengal", "যেমন: কলকাতা, পশ্চিমবঙ্গ", "जैसे: कोलकाता, पश्चिम बंगाल")}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-amber-600 focus:outline-none transition-colors"
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-semibold text-stone-700">
                        {t("Special Prayer Wish", "বিশেষ প্রার্থনা / ইচ্ছা", "विशेष प्रार्थना / मनोकामना")}
                      </label>
                      <textarea
                        name="special_prayer_wish"
                        value={sankalpa.special_prayer_wish}
                        onChange={handleSankalpaChange}
                        rows={2}
                        placeholder={t("Write your special prayer or wish...", "আপনার বিশেষ প্রার্থনা বা মনোকামনা লিখুন...", "अपनी विशेष प्रार्थना या मनोकामना लिखें...")}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm focus:border-amber-600 focus:outline-none transition-colors resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* ---- SECTION 3: Payment Method ---- */}
            <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4 shadow-xs">
              <h2 className="font-bold text-base text-stone-900 flex items-center gap-2">
                <CreditCard className="size-4 text-amber-700" />
                {t("Select Payment Method", "পেমেন্ট পদ্ধতি নির্বাচন করুন", "भुगतान का तरीका चुनें")}
              </h2>

              <div className="space-y-3">
                {/* Online */}
                <label
                  className={`flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all ${
                    paymentMethod === "razorpay"
                      ? "border-amber-500 bg-amber-50/50 shadow-sm"
                      : "border-stone-200 hover:border-stone-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="razorpay"
                    checked={paymentMethod === "razorpay"}
                    onChange={() => setPaymentMethod("razorpay")}
                    className="mt-1 accent-amber-600"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-stone-900">
                        {t("Online Payment (Razorpay)", "অনলাইন পেমেন্ট (Razorpay)", "ऑनलाइन भुगतान (Razorpay)")}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-3xs font-black text-emerald-800">
                        <Coins className="size-2.5" />
                        {t("100% CASHBACK", "১০০% ক্যাশব্যাক", "100% कैशबैक")}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500">
                      {t("UPI, Card, Netbanking — full coin cashback credited to your wallet.", "UPI, ক্রেডিট/ডেবিট কার্ড, নেটব্যাংকিং — সম্পূর্ণ কয়েন ক্যাশব্যাক ওয়ালেটে জমা হবে।", "UPI, कार्ड, नेटबैंकिंग — पूरा कॉइन कैशबैक आपके वॉलेट में।")}
                    </p>
                  </div>
                </label>

                {/* COD */}
                <label
                  className={`flex items-start gap-3 rounded-xl border-2 p-4 transition-all ${
                    paymentMethod === "cod"
                      ? "border-stone-500 bg-stone-50 shadow-sm"
                      : "border-stone-200 hover:border-stone-300"
                  } ${pincodeResult && !pincodeResult.cod_available ? "opacity-60 cursor-not-allowed bg-stone-50/50" : "cursor-pointer"}`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => {
                      if (pincodeResult && !pincodeResult.cod_available) return;
                      setPaymentMethod("cod");
                    }}
                    disabled={pincodeResult ? !pincodeResult.cod_available : false}
                    className="mt-1 accent-stone-700"
                  />
                  <div className="flex-1 space-y-1">
                    <span className="font-bold text-sm text-stone-900">
                      {t("Cash on Delivery (COD)", "ক্যাশ অন ডেলিভারি (COD)", "कैश ऑन डिलीवरी (COD)")}
                    </span>
                    <p className="text-xs text-stone-500">
                      {pincodeResult && !pincodeResult.cod_available
                        ? pincodeResult.cod_disabled_reason || (t("COD is not available at this pincode.", "এই পিনকোডে COD উপলব্ধ নয়।", "इस पिनकोड पर COD उपलब्ध नहीं है।"))
                        : t("Pay cash on delivery. Cashback not applicable.", "ডেলিভারির সময় নগদ পেমেন্ট করুন। ক্যাশব্যাক প্রযোজ্য নয়।", "डिलीवरी के समय नकद भुगतान करें। कैशबैक लागू नहीं है।")}
                    </p>
                    {pincodeResult && !pincodeResult.cod_available && pincodeResult.cod_disabled_reason && (
                      <div className="mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 leading-relaxed font-medium">
                        🛡️ {pincodeResult.cod_disabled_reason}
                      </div>
                    )}
                  </div>
                </label>
              </div>
            </section>
          </div>

          {/* ============ RIGHT COLUMN – Order Summary ============ */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 space-y-4">
              {/* Summary card */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-4">
                <h2 className="font-bold text-base text-stone-900 flex items-center gap-2">
                  <ShoppingBag className="size-4 text-amber-700" />
                  {t("Order Summary", "অর্ডার সারাংশ", "ऑर्डर सारांश")}
                  <span className="text-xs text-stone-500 font-normal">
                    ({items.length} {t(items.length === 1 ? "item" : "items", "আইটেম", "आइटम")})
                  </span>
                </h2>

                {/* Items list */}
                <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                  {items.map((item: CartItem) => (
                    <div key={item.id} className="flex gap-3 pb-3 border-b border-stone-100 last:border-0 last:pb-0">
                      <div className="relative size-16 shrink-0 rounded-lg overflow-hidden bg-stone-100 border border-stone-100">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="size-full flex items-center justify-center">
                            <Package className="size-5 text-stone-300" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <p className="text-xs font-semibold text-stone-800 line-clamp-2 leading-tight">
                          {item.title}
                        </p>
                        <p className="text-2xs text-stone-500">
                          {t("Qty:", "পরিমাণ:", "मात्रा:")} {item.quantity}
                        </p>
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm font-bold text-stone-900">
                            {formatINR(item.price * item.quantity)}
                          </span>
                          {item.mrp > item.price && (
                            <span className="text-2xs text-stone-400 line-through">
                              {formatINR(item.mrp * item.quantity)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Smart Best-Offer Coupon Selector */}
                <div className="pt-2">
                  <CouponOfferSelector
                    subtotal={subtotal}
                    appliedCouponCode={couponCode}
                    appliedDiscount={discountAmount}
                    onApplyCoupon={(code, disc) => setCoupon(code, disc)}
                    onRemoveCoupon={() => {
                      setCoupon(null, 0);
                      toast.info(t("Coupon removed", "কুপন সরানো হয়েছে", "कूपन हटाया गया"));
                    }}
                    compact={false}
                  />
                </div>

                {/* Price breakdown */}
                <div className="space-y-2 pt-2 border-t border-stone-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-500">{t("Subtotal", "সাবটোটাল", "उप-योग")}</span>
                    <span className="font-semibold text-stone-800">{formatINR(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-emerald-700">
                        {t("Coupon Discount", "কুপন ছাড়", "कूपन छूट")}
                        {couponCode && <span className="text-3xs ml-1 text-stone-400">({couponCode})</span>}
                      </span>
                      <span className="font-semibold text-emerald-700">
                        -{formatINR(discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-500">{t("Shipping", "ডেলিভারি", "डिलीवरी")}</span>
                    <span className={`font-semibold ${shippingFee === 0 ? "text-emerald-700" : "text-stone-800"}`}>
                      {shippingFee === 0 ? t("FREE", "ফ্রি", "मुफ़्त") : formatINR(shippingFee)}
                    </span>
                  </div>

                  <div className="h-px bg-stone-200" />

                  <div className="flex justify-between text-base">
                    <span className="font-bold text-stone-900">{t("Grand Total", "সর্বমোট", "कुल राशि")}</span>
                    <span className="font-extrabold text-stone-900">{formatINR(grandTotal)}</span>
                  </div>

                  {/* Cashback highlight */}
                  {paymentMethod === "razorpay" && cashbackCoins > 0 && (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
                      <Wallet className="size-4 text-emerald-600 shrink-0" />
                      <p className="text-xs text-emerald-800 font-medium">
                        {t(`Earn ${cashbackCoins} coins (₹${cashbackCoins}) wallet cashback with online payment!`, `অনলাইন পেমেন্টে ${cashbackCoins} কয়েন (₹${cashbackCoins}) ওয়ালেটে ক্যাশব্যাক!`, `ऑनलाइन भुगतान पर ${cashbackCoins} कॉइन (₹${cashbackCoins}) वॉलेट कैशबैक!`)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Place order button */}
              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={isSubmitting || items.length === 0}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-3.5 text-sm font-bold text-white hover:from-amber-700 hover:to-amber-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    {t("Processing...", "প্রক্রিয়াকরণ হচ্ছে...", "प्रक्रिया जारी है...")}
                  </>
                ) : (
                  <>
                    <Lock className="size-4" />
                    {paymentMethod === "razorpay"
                      ? t(`Pay ${formatINR(grandTotal)}`, `${formatINR(grandTotal)} পেমেন্ট করুন`, `${formatINR(grandTotal)} भुगतान करें`)
                      : t("Place Order (COD)", "অর্ডার করুন (COD)", "ऑर्डर करें (COD)")}
                  </>
                )}
              </button>

              {/* Trust badges */}
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-3xs text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="size-3 text-emerald-600" />
                  {t("100% Authentic", "১০০% খাঁটি", "100% असली")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="size-3 text-amber-600" />
                  {t("Vedic Energized", "বৈদিক পূজিত", "वैदिक पूजित")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Shield className="size-3 text-blue-600" />
                  {t("Secure Checkout", "নিরাপদ চেকআউট", "सुरक्षित चेकआउट")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
