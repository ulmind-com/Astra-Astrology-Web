"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Ticket,
  Sparkles,
  CheckCircle2,
  Tag,
  Copy,
  ChevronDown,
  ChevronUp,
  X,
  ArrowRight,
  Gift,
  Clock,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { shopApi, type ShopCouponRecommendation } from "@/lib/api";
import { usePick } from "@/lib/pick-language";

function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

interface CouponOfferSelectorProps {
  subtotal: number;
  appliedCouponCode: string | null;
  appliedDiscount: number;
  onApplyCoupon: (code: string, discount: number, message?: string) => void;
  onRemoveCoupon: () => void;
  compact?: boolean;
}

export function CouponOfferSelector({
  subtotal,
  appliedCouponCode,
  appliedDiscount,
  onApplyCoupon,
  onRemoveCoupon,
  compact = false,
}: CouponOfferSelectorProps) {
  const { t } = usePick();

  const [inputCode, setInputCode] = React.useState("");
  const [isValidating, setIsValidating] = React.useState(false);
  const [showAllOffers, setShowAllOffers] = React.useState(false);

  // Fetch smart recommended coupons for current cart subtotal
  const { data: recData, isLoading: recLoading } = useQuery({
    queryKey: ["shop_coupon_recommendations", subtotal],
    queryFn: async () => {
      if (subtotal <= 0) return null;
      try {
        const res = await shopApi.getCouponRecommendations(subtotal);
        return res;
      } catch {
        return null;
      }
    },
    enabled: subtotal > 0,
    staleTime: 60 * 1000,
  });

  const recommendations = recData?.items || [];
  const bestCouponCode = recData?.best_coupon_code;

  // Handle manual input apply
  const handleManualApply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const code = inputCode.trim().toUpperCase();
    if (!code) {
      toast.error(t("Please enter a coupon code", "অনুগ্রহ করে একটি কুপন কোড লিখুন", "कृपया कूपन कोड लिखें"));
      return;
    }

    setIsValidating(true);
    try {
      const res = await shopApi.validateCoupon(code, subtotal);
      if (res.is_valid && res.discount_amount > 0) {
        onApplyCoupon(res.code, res.discount_amount, res.message);
        toast.success(
          res.message ||
            (t(`Coupon '${res.code}' applied! ₹${res.discount_amount} saved.`, `কুপন '${res.code}' সফলভাবে প্রয়োগ হয়েছে! ₹${res.discount_amount} ছাড় পেয়েছেন।`, `कूपन '${res.code}' लग गया! ₹${res.discount_amount} की बचत।`))
        );
        setInputCode("");
      } else {
        toast.error(res.message || (t("Invalid coupon code.", "কুপনটি সঠিক নয়।", "कूपन कोड सही नहीं है।")));
      }
    } catch (err: any) {
      const msg = err?.message || (t("Failed to validate coupon.", "কুপন যাচাই করা সম্ভব হয়নি।", "कूपन की जांच नहीं हो सकी।"));
      toast.error(msg);
    } finally {
      setIsValidating(false);
    }
  };

  // Handle 1-click apply from recommendation card
  const handleSelectRecommendation = (coupon: ShopCouponRecommendation) => {
    if (!coupon.is_applicable) {
      if (coupon.reason_if_inapplicable) {
        toast.error(coupon.reason_if_inapplicable);
      }
      return;
    }
    onApplyCoupon(
      coupon.code,
      coupon.discount_amount,
      t(`Coupon '${coupon.code}' applied! You saved ₹${coupon.discount_amount}.`, `কুপন '${coupon.code}' সফলভাবে প্রয়োগ হয়েছে! ₹${coupon.discount_amount} ছাড় পেয়েছেন।`, `कूपन '${coupon.code}' लग गया! आपने ₹${coupon.discount_amount} बचाए।`)
    );
    toast.success(
      t(`Applied '${coupon.code}'! Saved ₹${coupon.discount_amount}`, `কুপন '${coupon.code}' প্রয়োগ করা হয়েছে! (সাশ্রয়: ₹${coupon.discount_amount})`, `कूपन '${coupon.code}' लग गया! ₹${coupon.discount_amount} की बचत`)
    );
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(t("Code copied!", "কোড কপি করা হয়েছে!", "कोड कॉपी हो गया!"));
  };

  return (
    <div className="space-y-3">
      {/* 1. Applied Coupon Card (If active) */}
      {appliedCouponCode && appliedDiscount > 0 ? (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-3 flex items-center justify-between gap-3 shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <CheckCircle2 className="size-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-black text-emerald-950 tracking-wider">
                  {appliedCouponCode}
                </span>
                <span className="text-3xs font-bold px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-900">
                  {t("APPLIED", "প্রযুক্ত", "लागू")}
                </span>
              </div>
              <p className="text-2xs text-emerald-800 font-medium">
                {t(`You are saving ${formatINR(appliedDiscount)} on this order!`, `আপনি এই অর্ডারে ${formatINR(appliedDiscount)} ছাড় পেয়েছেন!`, `इस ऑर्डर पर आप ${formatINR(appliedDiscount)} बचा रहे हैं!`)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRemoveCoupon}
            className="text-xs text-rose-600 hover:text-rose-800 font-bold px-2 py-1 rounded-md hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
          >
            {t("Remove", "বাতিল করুন", "हटाएं")}
          </button>
        </div>
      ) : (
        /* 2. Manual Coupon Input Box */
        <form onSubmit={handleManualApply} className="flex gap-2">
          <div className="relative flex-1">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-stone-400" />
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              placeholder={t("Enter promo or coupon code...", "কুপন বা প্রোমো কোড লিখুন...", "कूपन या प्रोमो कोड लिखें...")}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono uppercase bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={isValidating || !inputCode.trim()}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1"
          >
            {isValidating ? (
              <>
                <Loader2 className="size-3 animate-spin" />
                <span>{t("Applying...", "যাচাই হচ্ছে...", "जांच हो रही है...")}</span>
              </>
            ) : (
              <span>{t("Apply", "প্রয়োগ করুন", "लगाएं")}</span>
            )}
          </button>
        </form>
      )}

      {/* 3. Smart Recommended Offers Section */}
      {recommendations.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-2xs font-bold text-stone-700 flex items-center gap-1">
              <Sparkles className="size-3.5 text-amber-600" />
              <span>{t("Available Offers for Your Cart:", "সেরা উপলব্ধ অফারসমূহ:", "आपके कार्ट के लिए ऑफ़र:")}</span>
            </span>

            {recommendations.length > 2 && (
              <button
                type="button"
                onClick={() => setShowAllOffers(!showAllOffers)}
                className="text-3xs text-amber-800 hover:text-amber-950 font-bold flex items-center gap-0.5 cursor-pointer"
              >
                <span>
                  {showAllOffers
                    ? t("Show less", "কম দেখুন", "कम देखें")
                    : t(`View all (${recommendations.length})`, `আরও দেখুন (${recommendations.length})`, `सभी देखें (${recommendations.length})`)}
                </span>
                {showAllOffers ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
              </button>
            )}
          </div>

          <div className="space-y-2">
            {(showAllOffers ? recommendations : recommendations.slice(0, 2)).map((coupon) => {
              const isApplied = appliedCouponCode === coupon.code;
              const isBest = coupon.is_best_offer;
              const remainingToUnlock =
                coupon.min_order_amount > subtotal ? coupon.min_order_amount - subtotal : 0;

              return (
                <div
                  key={coupon.code}
                  className={`relative rounded-xl border p-3 transition-all ${
                    isApplied
                      ? "border-emerald-400 bg-emerald-50/50"
                      : isBest
                      ? "border-amber-300 bg-linear-to-r from-amber-50/80 via-white to-amber-50/30 shadow-2xs"
                      : "border-stone-200 bg-white hover:border-amber-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 flex-1">
                      {/* Badge Tags */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs font-black text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded border border-amber-200">
                          {coupon.code}
                        </span>

                        {isBest && (
                          <span className="text-4xs font-extrabold px-2 py-0.5 rounded-full bg-linear-to-r from-amber-500 to-orange-500 text-white shadow-2xs">
                            🌟 {t("Best Value", "সর্বোচ্চ সাশ্রয়", "सबसे ज़्यादा बचत")}
                          </span>
                        )}

                        {coupon.is_first_order_deal && (
                          <span className="text-4xs font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-200">
                            🎁 {t("1st Order Only", "প্রথম অর্ডার অফার", "सिर्फ़ पहले ऑर्डर पर")}
                          </span>
                        )}
                      </div>

                      <h5 className="font-bold text-xs text-stone-900 leading-snug">
                        {coupon.title}
                      </h5>

                      {coupon.description && (
                        <p className="text-3xs text-stone-500 line-clamp-1 italic">
                          {coupon.description}
                        </p>
                      )}

                      {/* Applicable savings vs Locked condition */}
                      {coupon.is_applicable && coupon.discount_amount > 0 ? (
                        <p className="text-2xs font-bold text-emerald-700">
                          {t(`Save ${formatINR(coupon.discount_amount)} on this order!`, `এই কুপনে আপনার ${formatINR(coupon.discount_amount)} সাশ্রয় হবে!`, `इस ऑर्डर पर ${formatINR(coupon.discount_amount)} बचाएं!`)}
                        </p>
                      ) : remainingToUnlock > 0 ? (
                        <p className="text-3xs text-amber-800 font-medium">
                          {t(`Add ${formatINR(remainingToUnlock)} more to unlock this deal!`, `আর মাত্র ${formatINR(remainingToUnlock)} এর সামগ্রী যোগ করলেই এই অফারটি আনলক হবে!`, `यह ऑफ़र पाने के लिए ${formatINR(remainingToUnlock)} की सामग्री और जोड़ें!`)}
                        </p>
                      ) : (
                        coupon.reason_if_inapplicable && (
                          <p className="text-3xs text-stone-400">
                            {coupon.reason_if_inapplicable}
                          </p>
                        )
                      )}
                    </div>

                    {/* Action Button */}
                    <div className="shrink-0 pt-0.5">
                      {isApplied ? (
                        <span className="text-3xs font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-md flex items-center gap-1">
                          <CheckCircle2 className="size-3" />
                          <span>{t("Applied", "প্রযুক্ত", "लागू")}</span>
                        </span>
                      ) : coupon.is_applicable ? (
                        <button
                          type="button"
                          onClick={() => handleSelectRecommendation(coupon)}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-2xs transition-all shadow-2xs cursor-pointer flex items-center gap-1"
                        >
                          <span>{t("Apply", "প্রয়োগ করুন", "लगाएं")}</span>
                          <ArrowRight className="size-3" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleCopy(coupon.code)}
                          className="px-2.5 py-1 rounded-lg border border-stone-200 text-stone-500 hover:text-stone-800 text-3xs font-semibold cursor-pointer flex items-center gap-1"
                          title={t("Copy Code", "কোড কপি করুন", "कोड कॉपी करें")}
                        >
                          <Copy className="size-2.5" />
                          <span>{t("Copy", "কপি", "कॉपी")}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
