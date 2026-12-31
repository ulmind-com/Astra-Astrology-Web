"use client";

import * as React from "react";
import {
  Truck,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RefreshCw,
  X,
  Flame,
  Plane,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Coins,
  Gift,
  Check,
  Ban,
} from "lucide-react";
import { shopApi, type PincodeResult } from "@/lib/api";
import { usePick } from "@/lib/pick-language";
import { stateName } from "@/lib/shop-i18n";

interface ProductPincodeEstimatorProps {
  salePrice: number;
  cashbackPercent?: number | null;
  freeGiftTitle?: string | null;
  freeGiftValue?: number | null;
}

const POPULAR_PINCODES = [
  { code: "700001", city_bn: "কলকাতা", city_en: "Kolkata", city_hi: "कोलकाता" },
  { code: "221001", city_bn: "বারাণসী", city_en: "Varanasi", city_hi: "वाराणसी" },
  { code: "110001", city_bn: "দিল্লি", city_en: "Delhi", city_hi: "दिल्ली" },
  { code: "400001", city_bn: "মুম্বাই", city_en: "Mumbai", city_hi: "मुंबई" },
  { code: "560001", city_bn: "বেঙ্গালুরু", city_en: "Bengaluru", city_hi: "बेंगलुरु" },
];

const FALLBACK_STATE_MAP: Record<string, { city_bn: string; city_en: string; city_hi: string; state_bn: string; state_en: string }> = {
  "11": { city_bn: "নতুন দিল্লি", city_en: "New Delhi", city_hi: "नई दिल्ली", state_bn: "দিল্লি", state_en: "Delhi" },
  "12": { city_bn: "গুরুগ্রাম", city_en: "Gurugram", city_hi: "गुरुग्राम", state_bn: "হরিয়ানা", state_en: "Haryana" },
  "20": { city_bn: "আলিগড়", city_en: "Aligarh", city_hi: "अलीगढ़", state_bn: "উত্তর প্রদেশ", state_en: "Uttar Pradesh" },
  "21": { city_bn: "বারাণসী", city_en: "Varanasi", city_hi: "वाराणसी", state_bn: "উত্তর প্রদেশ", state_en: "Uttar Pradesh" },
  "22": { city_bn: "লখনউ", city_en: "Lucknow", city_hi: "लखनऊ", state_bn: "উত্তর প্রদেশ", state_en: "Uttar Pradesh" },
  "30": { city_bn: "জয়পুর", city_en: "Jaipur", city_hi: "जयपुर", state_bn: "রাজস্থান", state_en: "Rajasthan" },
  "38": { city_bn: "আহমেদাবাদ", city_en: "Ahmedabad", city_hi: "अहमदाबाद", state_bn: "গুজরাট", state_en: "Gujarat" },
  "40": { city_bn: "মুম্বাই", city_en: "Mumbai", city_hi: "मुंबई", state_bn: "মহারাষ্ট্র", state_en: "Maharashtra" },
  "56": { city_bn: "বেঙ্গালুরু", city_en: "Bengaluru", city_hi: "बेंगलुरु", state_bn: "কর্ণাটক", state_en: "Karnataka" },
  "60": { city_bn: "চেন্নাই", city_en: "Chennai", city_hi: "चेन्नई", state_bn: "তামিলনাড়ু", state_en: "Tamil Nadu" },
  "70": { city_bn: "কলকাতা", city_en: "Kolkata", city_hi: "कोलकाता", state_bn: "পশ্চিমবঙ্গ", state_en: "West Bengal" },
  "71": { city_bn: "হাওড়া", city_en: "Howrah", city_hi: "हावड़ा", state_bn: "পশ্চিমবঙ্গ", state_en: "West Bengal" },
  "72": { city_bn: "মেদিনীপুর", city_en: "Midnapore", city_hi: "मेदिनीपुर", state_bn: "পশ্চিমবঙ্গ", state_en: "West Bengal" },
  "73": { city_bn: "শিলিগুড়ি", city_en: "Siliguri", city_hi: "सिलीगुड़ी", state_bn: "পশ্চিমবঙ্গ", state_en: "West Bengal" },
  "74": { city_bn: "নদিয়া", city_en: "Nadia", city_hi: "नदिया", state_bn: "পশ্চিমবঙ্গ", state_en: "West Bengal" },
  "75": { city_bn: "ভুবনেশ্বর", city_en: "Bhubaneswar", city_hi: "भुवनेश्वर", state_bn: "ওড়িশা", state_en: "Odisha" },
  "78": { city_bn: "গুয়াহাটি", city_en: "Guwahati", city_hi: "गुवाहाटी", state_bn: "আসাম", state_en: "Assam" },
  "80": { city_bn: "পাটনা", city_en: "Patna", city_hi: "पटना", state_bn: "বিহার", state_en: "Bihar" },
  "83": { city_bn: "রাঁচি", city_en: "Ranchi", city_hi: "रांची", state_bn: "ঝাড়খণ্ড", state_en: "Jharkhand" },
};

export function ProductPincodeEstimator({
  salePrice,
  cashbackPercent = 100,
  freeGiftTitle,
  freeGiftValue = 729,
}: ProductPincodeEstimatorProps) {
  const { t, language } = usePick();

  const [pincode, setPincode] = React.useState<string>("");
  const [loading, setLoading] = React.useState<boolean>(false);
  const [result, setResult] = React.useState<PincodeResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [showDetails, setShowDetails] = React.useState<boolean>(false);
  const [isEditing, setIsEditing] = React.useState<boolean>(false);

  // Load saved pincode from localStorage on mount
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const savedPin = localStorage.getItem("divinlink_shop_pincode") || "700001";
      setPincode(savedPin);
      performCheck(savedPin, false);
    }
  }, []);

  const performCheck = async (pin: string, notifyError = true) => {
    const clean = pin.replace(/\D/g, "").slice(0, 6);
    if (clean.length !== 6) {
      if (notifyError) {
        setError(t("Please enter a valid 6-digit PIN code.", "অনুগ্রহ করে ৬ ডিজিটের সঠিক পিনকোড দিন।", "कृपया सही 6 अंकों का पिनकोड लिखें।"));
      }
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await shopApi.checkPincode(clean);
      setResult(res);
      setIsEditing(false);
      if (typeof window !== "undefined") {
        localStorage.setItem("divinlink_shop_pincode", clean);
      }
      if (!res.is_serviceable) {
        setError(
          t("Sorry, delivery is currently not serviceable to this PIN code.", "দুঃখিত, এই পিনকোডে আপাতত ডেলিভারি সক্রিয় নেই।", "माफ़ करें, इस पिनकोड पर अभी डिलीवरी नहीं होती।")
        );
      }
    } catch {
      // Graceful offline fallback
      const prefix = clean.slice(0, 2);
      const fallback = FALLBACK_STATE_MAP[prefix] || {
        city_bn: "আপনার এলাকা",
        city_en: "Your City",
        city_hi: "आपका शहर",
        state_bn: "ভারত",
        state_en: "India",
      };
      const estDays = ["70", "71", "21", "22", "11", "40", "56"].includes(prefix) ? 3 : 4;
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + estDays);

      const fallbackResult: PincodeResult = {
        pincode: clean,
        city: t(fallback.city_en, fallback.city_bn, fallback.city_hi),
        state: t(fallback.state_en, fallback.state_bn, stateName(fallback.state_en, language)),
        is_serviceable: true,
        cod_available: true,
        estimated_delivery_days: estDays,
        estimated_delivery_date: targetDate.toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "short",
        }),
      };
      setResult(fallbackResult);
      setIsEditing(false);
      if (typeof window !== "undefined") {
        localStorage.setItem("divinlink_shop_pincode", clean);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSelect = (code: string) => {
    setPincode(code);
    performCheck(code, false);
  };

  const deliveryDayString = React.useMemo(() => {
    if (!result?.estimated_delivery_date) {
      const d = new Date();
      d.setDate(d.getDate() + 3);
      return d.toLocaleDateString(t("en-IN", "bn-IN", "hi-IN"), { weekday: "long", day: "numeric", month: "short" });
    }
    return result.estimated_delivery_date;
  }, [result, t]);

  const giftTitle =
    freeGiftTitle || t("Selenite Crystal Plate", "খাঁটি সেলিনাইট ক্রিস্টাল প্লেট", "सेलेनाइट क्रिस्टल प्लेट");
  const cashbackCoins = Math.round(salePrice * ((cashbackPercent ?? 100) / 100));

  return (
    <div className="rounded-2xl border border-amber-200/90 bg-gradient-to-b from-amber-50/50 via-white to-stone-50/80 p-4 sm:p-5 shadow-sm space-y-3.5 transition-all">
      {/* Label / Prompt Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-lg bg-amber-500/10 border border-amber-400/40 flex items-center justify-center text-amber-700 shrink-0">
            <Truck className="size-4 text-amber-700" />
          </div>
          <div>
            <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
              <span>
                {t("Enter Pincode to check delivery date & COD availability", "ডেলিভারি তারিখ ও COD যাচাই করতে পিনকোড দিন", "डिलीवरी की तारीख और COD जानने के लिए पिनकोड लिखें")}
              </span>
            </span>
          </div>
        </div>

        {result && !isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-2xs font-bold text-amber-700 hover:text-amber-900 underline cursor-pointer shrink-0"
          >
            {t("Change", "পরিবর্তন করুন", "बदलें")}
          </button>
        )}
      </div>

      {/* Input Form & Buttons */}
      {(!result || isEditing) ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-amber-600" />
              <input
                type="text"
                value={pincode}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setPincode(val);
                  setError(null);
                  if (val.length === 6) {
                    performCheck(val, false);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") performCheck(pincode, true);
                }}
                placeholder={t("Enter 6-digit Pincode (e.g. 700001)", "৬ ডিজিটের পিনকোড (যেমন: 700001)", "6 अंकों का पिनकोड (जैसे 700001)")}
                maxLength={6}
                inputMode="numeric"
                className="w-full rounded-xl border border-stone-300 bg-white pl-9 pr-8 py-2 text-xs font-medium text-stone-900 focus:border-amber-600 focus:ring-1 focus:ring-amber-500 focus:outline-none transition-all placeholder:text-stone-400 shadow-xs"
              />
              {pincode && (
                <button
                  type="button"
                  onClick={() => {
                    setPincode("");
                    setError(null);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => performCheck(pincode, true)}
              disabled={loading || pincode.length !== 6}
              className="rounded-xl bg-gradient-to-r from-amber-700 to-stone-900 hover:from-amber-800 hover:to-black disabled:opacity-50 text-white font-bold px-4 py-2 text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              {loading ? (
                <>
                  <RefreshCw className="size-3.5 animate-spin" />
                  <span>{t("Checking...", "যাচাই...", "जांच हो रही है...")}</span>
                </>
              ) : (
                <>
                  <Sparkles className="size-3.5 text-amber-300" />
                  <span>{t("Check", "চেক করুন", "जांचें")}</span>
                </>
              )}
            </button>
          </div>

          {/* Quick city tags */}
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
            <span className="text-3xs text-stone-500 font-medium">
              {t("Quick:", "জনপ্রিয়:", "जल्दी चुनें:")}
            </span>
            {POPULAR_PINCODES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => handleQuickSelect(item.code)}
                className="text-3xs px-2 py-0.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-amber-50 hover:border-amber-300 text-stone-600 hover:text-amber-900 transition-all cursor-pointer"
              >
                {t(item.city_en, item.city_bn, item.city_hi)}
              </button>
            ))}
          </div>

          {error && (
            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs animate-in fade-in">
              <AlertCircle className="size-3.5 shrink-0" />
              <p className="text-2xs font-medium">{error}</p>
            </div>
          )}
        </div>
      ) : null}

      {/* Verified Delivery Result Card (Matches Exact Spec) */}
      {result && result.is_serviceable && !isEditing && (
        <div className="space-y-2.5 animate-in fade-in slide-in-from-top-1">
          {/* Main Primary Result Banner */}
          <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-3 text-stone-900 shadow-xs">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-xs font-extrabold text-stone-900 leading-snug">
                  {t(
                    <>
                      Delivering to <span className="text-emerald-800 font-bold">{result.city}</span> by{" "}
                      <span className="text-amber-900 font-black">{deliveryDayString}</span>,{" "}
                      <span className="text-emerald-700 font-bold">Free Delivery</span>{" "}
                      {result.cod_available ? (
                        <span className="text-stone-800">& COD Available</span>
                      ) : (
                        <span className="text-rose-700 font-medium">(COD Not Available • Prepaid Only)</span>
                      )}
                    </>,
                    <>
                      <span className="text-emerald-800">{result.city}</span>-তে ডেলিভারি{" "}
                      <span className="text-amber-900 font-black">{deliveryDayString}</span>-এর মধ্যে,{" "}
                      <span className="text-emerald-700 font-bold">ফ্রি ডেলিভারি</span>{" "}
                      {result.cod_available ? (
                        <span className="text-stone-800">& ক্যাশ অন ডেলিভারি (COD) উপলব্ধ</span>
                      ) : (
                        <span className="text-rose-700 font-medium">(প্রিপেইড অর্ডার উপলব্ধ)</span>
                      )}
                    </>,
                    <>
                      <span className="text-emerald-800 font-bold">{result.city}</span> में डिलीवरी{" "}
                      <span className="text-amber-900 font-black">{deliveryDayString}</span> तक,{" "}
                      <span className="text-emerald-700 font-bold">मुफ़्त डिलीवरी</span>{" "}
                      {result.cod_available ? (
                        <span className="text-stone-800">और कैश ऑन डिलीवरी (COD) उपलब्ध</span>
                      ) : (
                        <span className="text-rose-700 font-medium">(सिर्फ़ प्रीपेड, COD नहीं)</span>
                      )}
                    </>,
                  )}
                </div>

                <div className="text-2xs text-stone-600 flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-medium text-stone-500">PIN: {result.pincode}</span>
                  <span>•</span>
                  <span>{result.state}</span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold">
                    {t(`Est. ${result.estimated_delivery_days || 3} business days`, `আনুমানিক ${result.estimated_delivery_days || 3} কর্মদিবস`, `लगभग ${result.estimated_delivery_days || 3} कार्य दिवस`)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Value Badges Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-2xs">
            {/* Free Delivery */}
            <div className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white p-2">
              <Check className="size-3.5 text-emerald-600 shrink-0" />
              <span className="font-semibold text-stone-800">
                {t("Free Delivery (Save ₹70)", "ফ্রি ডেলিভারি (₹৭০ ছাড়)", "मुफ़्त डिलीवरी (₹70 की बचत)")}
              </span>
            </div>

            {/* COD Status (Controlled by Admin ShopCMS) */}
            <div
              className={`flex items-center gap-1.5 rounded-lg border p-2 ${
                result.cod_available
                  ? "border-emerald-200 bg-white text-stone-800"
                  : "border-amber-200 bg-amber-50/70 text-amber-900"
              }`}
            >
              {result.cod_available ? (
                <>
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span className="font-semibold text-stone-800">
                    {t("Cash on Delivery Available", "ক্যাশ অন ডেলিভারি চালু", "कैश ऑन डिलीवरी उपलब्ध")}
                  </span>
                </>
              ) : (
                <>
                  <Ban className="size-3.5 text-amber-600 shrink-0" />
                  <span className="font-semibold text-amber-800" title={result.cod_disabled_reason || ""}>
                    {t("Prepaid Only (COD Off)", "শুধু প্রিপেইড (COD বন্ধ)", "सिर्फ़ प्रीपेड (COD बंद)")}
                  </span>
                </>
              )}
            </div>

            {/* Express Consecration */}
            <div className="col-span-2 sm:col-span-1 flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white p-2">
              <Flame className="size-3.5 text-orange-600 shrink-0" />
              <span className="font-semibold text-stone-800">
                {t("Dispatched in 24h", "কাশী থেকে ২৪ ঘণ্টায় ডিসপ্যাচ", "24 घंटे में रवाना")}
              </span>
            </div>
          </div>

          {/* Collapsible Details Drawer for Kashi Consecration Journey */}
          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="w-full flex items-center justify-between text-2xs font-semibold text-stone-600 hover:text-stone-900 pt-1 border-t border-stone-200/80 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="size-3 text-amber-600" />
              {t("View Sacred Consecration & Express Timeline", "কাশীর প্রাণ-প্রতিষ্ঠা ও এক্সপ্রেস পরিবহন বিবরণ দেখুন", "प्राण-प्रतिष्ठा और डिलीवरी का विवरण देखें")}
            </span>
            {showDetails ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>

          {showDetails && (
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3 space-y-2 text-xs animate-in fade-in">
              <div className="flex items-start gap-2">
                <Flame className="size-3.5 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-stone-900">
                    {t("Step 1: Kashi Consecration (Today)", "ধাপ ১: কাশীর ঘাটে বৈদিক অভিষেক (আজ)", "चरण 1: काशी में प्राण-प्रतिष्ठा (आज)")}
                  </span>
                  <p className="text-2xs text-stone-600">
                    {t("Consecrated with Holy Ganga Jal & personalized Sankalpa in your name & Gotra.", "পবিত্র গঙ্গাজল ও পঞ্চামৃতে আপনার নাম-গোত্রে সংকল্প পাঠ এবং প্রামাণ্য ল্যাব সিলমোহর।", "पवित्र गंगाजल से, आपके नाम और गोत्र के संकल्प के साथ प्राण-प्रतिष्ठा।")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Plane className="size-3.5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-stone-900">
                    {t("Step 2: Express Air Cargo (Tomorrow)", "ধাপ ২: এয়ার এক্সপ্রেস পরিবহন (আগামীকাল)", "चरण 2: एयर एक्सप्रेस से रवाना (कल)")}
                  </span>
                  <p className="text-2xs text-stone-600">
                    {t("Tamper-proof insured air cargo packaging from Varanasi hub.", "বারাণসী বিমানবন্দর হয়ে প্রিমিয়াম সুরক্ষিত প্যাকেটে দ্রুত প্রেরণ।", "वाराणसी से सुरक्षित और बीमित पैकिंग में भेजा जाता है।")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Gift className="size-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-stone-900">
                    {t("Step 3: Doorstep Delivery & Free Gift", "ধাপ ৩: দোরগোড়ায় ডেলিভারি ও উপহার", "चरण 3: घर पर डिलीवरी और मुफ़्त उपहार")}
                  </span>
                  <p className="text-2xs text-stone-600">
                    {t(`Includes complimentary ${giftTitle} (Value ₹${freeGiftValue}) + ₹${cashbackCoins} Divine Coins.`, `বিনামূল্যে ${giftTitle} (মূল্য ₹${freeGiftValue}) এবং ₹${cashbackCoins} ক্যাশব্যাক পয়েন্ট।`, `साथ में मुफ़्त ${giftTitle} (क़ीमत ₹${freeGiftValue}) और ₹${cashbackCoins} कैशबैक कॉइन।`)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
