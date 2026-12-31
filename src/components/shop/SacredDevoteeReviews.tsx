"use client";

import * as React from "react";
import Image from "next/image";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import confetti from "canvas-confetti";
import {
  Star,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ThumbsUp,
  Image as ImageIcon,
  Upload,
  X,
  Loader2,
  MessageSquare,
  Sparkles,
  ChevronDown,
  Filter,
  Flame,
  Camera,
  Check,
} from "lucide-react";
import { toast } from "sonner";

import {
  shopApi,
  type ShopProduct,
  type ProductReviewItem,
  type ProductReviewCreateInput,
} from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { usePick } from "@/lib/pick-language";

interface SacredDevoteeReviewsProps {
  product: ShopProduct;
}

const RATING_LABELS_BN: Record<number, string> = {
  1: "১/৫ - আশানুরূপ নয়",
  2: "২/৫ - মোটামুটি",
  3: "৩/৫ - সন্তোষজনক",
  4: "৪/৫ - অত্যন্ত ভালো ও ফলপ্রসূ",
  5: "৫/৫ - স্বর্গীয়, সিদ্ধ ও অলৌকিক অনুভূতি",
};

const RATING_LABELS_EN: Record<number, string> = {
  1: "1/5 - Below Expectations",
  2: "2/5 - Fair",
  3: "3/5 - Good",
  4: "4/5 - Very Good & Positive",
  5: "5/5 - Divine, Siddh & Highly Potent",
};

const RATING_LABELS_HI: Record<number, string> = {
  1: "1/5 - उम्मीद से कम",
  2: "2/5 - ठीक-ठाक",
  3: "3/5 - अच्छा",
  4: "4/5 - बहुत अच्छा",
  5: "5/5 - दिव्य और बहुत प्रभावी",
};

export function SacredDevoteeReviews({ product }: SacredDevoteeReviewsProps) {
  const { user, isSignedIn } = useAuth();
  const { t } = usePick();
  const queryClient = useQueryClient();

  // Filters & Pagination State
  const [page, setPage] = React.useState<number>(1);
  const [ratingFilter, setRatingFilter] = React.useState<number | undefined>(undefined);
  const [sortBy, setSortBy] = React.useState<string>("recent");

  // Review Modal State
  const [isModalOpen, setIsModalOpen] = React.useState<boolean>(false);
  const [starRating, setStarRating] = React.useState<number>(5);
  const [hoverRating, setHoverRating] = React.useState<number>(0);
  const [headline, setHeadline] = React.useState<string>("");
  const [comment, setComment] = React.useState<string>("");
  const [images, setImages] = React.useState<string[]>([]);
  const [isUploadingPhoto, setIsUploadingPhoto] = React.useState<boolean>(false);
  const [lightboxImage, setLightboxImage] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // 1. Fetch Reviews & Rating Breakdown
  const { data: reviewData, isLoading, isFetching } = useQuery({
    queryKey: ["shop_product_reviews", product.slug, page, ratingFilter, sortBy],
    queryFn: async () => {
      return await shopApi.getProductReviews(product.slug, {
        page,
        limit: 8,
        rating: ratingFilter,
        sort: sortBy,
      });
    },
    enabled: Boolean(product.slug),
  });

  // 2. Fetch Review Eligibility for logged-in user
  const { data: eligibility, isLoading: eligLoading, refetch: refetchEligibility } = useQuery({
    queryKey: ["shop_review_eligibility", product.slug, user?.id],
    queryFn: async () => {
      if (!isSignedIn) return null;
      try {
        return await shopApi.checkReviewEligibility(product.slug);
      } catch {
        return null;
      }
    },
    enabled: Boolean(product.slug && isSignedIn),
  });

  const reviews = reviewData?.items || [];
  const totalReviews = reviewData?.total || 0;
  const avgRating = totalReviews > 0 ? (reviewData?.average_rating || product.average_rating || 0) : 0;
  const breakdown = reviewData?.breakdown;
  const totalPages = reviewData?.pages || 1;

  // Handle Submit Review Mutation
  const submitMutation = useMutation({
    mutationFn: async (payload: ProductReviewCreateInput) => {
      return await shopApi.submitProductReview(product.slug, payload);
    },
    onSuccess: () => {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
      });
      toast.success(
        t("Thank you! Your verified devotee review has been submitted.", "ধন্যবাদ! আপনার রিভিউ জমা হয়েছে।", "धन्यवाद! आपकी समीक्षा जमा हो गई है।")
      );
      setIsModalOpen(false);
      setHeadline("");
      setComment("");
      setImages([]);
      queryClient.invalidateQueries({ queryKey: ["shop_product_reviews", product.slug] });
      queryClient.invalidateQueries({ queryKey: ["shop_product_detail", product.slug] });
      refetchEligibility();
    },
    onError: (err: any) => {
      toast.error(err?.message || (t("Failed to submit review.", "রিভিউ জমা দেওয়া সম্ভব হয়নি।", "समीक्षा जमा नहीं हो सकी।")));
    },
  });

  // Handle Photo Upload
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length >= 3) {
      toast.error(t("Maximum 3 photos allowed.", "সর্বোচ্চ ৩টি ছবি আপলোড করা যাবে।", "ज़्यादा से ज़्यादा 3 तस्वीरें लगा सकते हैं।"));
      return;
    }

    const file = files[0];
    if (file.size > 8 * 1024 * 1024) {
      toast.error(t("Photo size must be under 8MB.", "ছবির সাইজ ৮ মেগাবাইটের কম হতে হবে।", "तस्वीर 8MB से छोटी होनी चाहिए।"));
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const res = await shopApi.uploadReviewPhoto(file);
      setImages((prev) => [...prev, res.url]);
      toast.success(t("Photo uploaded successfully.", "ছবি আপলোড সম্পন্ন হয়েছে।", "तस्वीर अपलोड हो गई।"));
    } catch (err: any) {
      toast.error(err?.message || (t("Failed to upload photo.", "ছবি আপলোড ব্যর্থ হয়েছে।", "तस्वीर अपलोड नहीं हो सकी।")));
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Handle Helpful Upvote
  const handleHelpfulClick = async (reviewId: string) => {
    if (!isSignedIn) {
      toast.info(t("Please sign in to vote helpful.", "ভোট দিতে দয়া করে সাইন ইন করুন।", "वोट देने के लिए साइन इन करें।"));
      return;
    }

    try {
      await shopApi.toggleReviewHelpful(reviewId);
      queryClient.invalidateQueries({ queryKey: ["shop_product_reviews", product.slug] });
    } catch (err: any) {
      toast.error(err?.message || t("Failed to update vote.", "ভোট দেওয়া যায়নি।", "वोट नहीं हो सका।"));
    }
  };

  const handleOpenReviewModal = () => {
    if (!isSignedIn) {
      toast.info(
        t("Please sign in to submit a review.", "রিভিউ লিখতে অনুগ্রহ করে আপনার একাউন্টে সাইন ইন করুন।", "समीक्षा लिखने के लिए साइन इन करें।")
      );
      return;
    }

    if (eligibility?.already_reviewed) {
      toast.info(
        t("You have already reviewed this product.", "আপনি ইতিমধ্যে এই প্রতিকারের জন্য রিভিউ জমা দিয়েছেন।", "आप इस उत्पाद की समीक्षा पहले ही लिख चुके हैं।")
      );
      return;
    }

    if (!eligibility?.can_review) {
      toast.error(
        eligibility?.reason ||
          (t("Only verified buyers with a delivered order can review this remedy.", "শুধুমাত্র যে সকল ভক্তদের কাছে এই প্রতিকারটি সফলভাবে ডেলিভারি হয়েছে, কেবল তারাই রিভিউ দিতে পারেন।", "सिर्फ़ वही ख़रीदार समीक्षा लिख सकते हैं जिन्हें यह उपाय मिल चुका है।"))
      );
      return;
    }

    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 5) {
      toast.error(
        t("Please write a review of at least 5 characters.", "অনুগ্রহ করে অন্তত ৫ অক্ষরের রিভিউ লিখুন।", "कृपया कम से कम 5 अक्षरों की समीक्षा लिखें।")
      );
      return;
    }

    submitMutation.mutate({
      rating: starRating,
      title: headline.trim() || undefined,
      comment: comment.trim(),
      images,
    });
  };

  return (
    <section id="devotee-reviews" className="space-y-6 pt-4">
      {/* =================================================================== */}
      {/* 1. Header with Temple Aesthetics */}
      {/* =================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-amber-900/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-amber-500 animate-ping" />
            <h3 className="font-cinzel text-lg sm:text-xl font-bold text-stone-900 flex items-center gap-2">
              <span>{t("Sacred Devotee Blessings & Reviews", "ভক্তদের দিব্য অভিজ্ঞতা ও রেটিং", "ग्राहकों के अनुभव और रेटिंग")}</span>
            </h3>
          </div>
          <p className="text-xs text-stone-500 pt-0.5">
            {t("Genuine testimonials from devotees whose consecrated orders have been successfully delivered", "কাশীর পণ্ডিতদের দ্বারা সিদ্ধ প্রতিকার ধারণের পর ভক্তদের প্রত্যক্ষ অনুভূতি ও সত্য প্রমাণ", "उन ग्राहकों के अनुभव जिन्हें उनका ऑर्डर मिल चुका है")}
          </p>
        </div>

        {/* Write Review CTA Button */}
        <div>
          <button
            type="button"
            onClick={handleOpenReviewModal}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-amber-600 to-amber-700 px-5 py-2.5 text-xs font-bold text-white hover:from-amber-700 hover:to-amber-800 transition-all shadow-md hover:shadow-lg cursor-pointer"
          >
            <Star className="size-4 fill-amber-300 text-amber-300" />
            <span>{t("Write a Devotee Review", "আপনার রিভিউ লিখুন", "अपनी समीक्षा लिखें")}</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. Rating Summary & Progress Breakdown Card */}
      {/* =================================================================== */}
      <div className="rounded-3xl border border-amber-200/80 bg-linear-to-br from-amber-50/60 via-white to-amber-50/40 p-5 sm:p-6 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Big Score Display */}
          <div className="md:col-span-4 text-center md:text-left space-y-1.5 md:border-r border-amber-900/10 md:pr-6">
            <div className="flex items-baseline justify-center md:justify-start gap-2">
              <span className="font-cinzel text-4xl sm:text-5xl font-black text-amber-950">
                {totalReviews > 0 ? avgRating.toFixed(1) : "—"}
              </span>
              <span className="text-stone-400 text-lg font-bold">/ 5.0</span>
            </div>

            {/* Stars */}
            <div className="flex items-center justify-center md:justify-start gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`size-4 ${
                    totalReviews > 0 && s <= Math.round(avgRating)
                      ? "text-amber-500 fill-amber-500"
                      : "text-stone-200 fill-stone-100"
                  }`}
                />
              ))}
            </div>

            <p className="text-xs font-bold text-stone-700 pt-0.5">
              {totalReviews > 0
                ? t(`Based on ${totalReviews} verified devotee review${totalReviews > 1 ? "s" : ""}`, `মোট ${totalReviews} জন যাচাইকৃত ভক্তের রেটিং`, `कुल ${totalReviews} सत्यापित समीक्षाएं`)
                : t("No customer reviews yet", "এখনও কোনো রিভিউ যুক্ত হয়নি", "अभी कोई समीक्षा नहीं है")}
            </p>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-3xs font-bold text-emerald-800">
              <ShieldCheck className="size-3.5 text-emerald-600" />
              <span>{t("100% Verified Buyer Guarantee", "১০০% যাচাইকৃত ক্রেতা গ্যারান্টি", "सिर्फ़ सत्यापित ख़रीदारों की समीक्षा")}</span>
            </div>
          </div>

          {/* Breakdown Bars */}
          <div className="md:col-span-8 space-y-2">
            {[5, 4, 3, 2, 1].map((r) => {
              const count =
                r === 5
                  ? breakdown?.stars_5 || 0
                  : r === 4
                  ? breakdown?.stars_4 || 0
                  : r === 3
                  ? breakdown?.stars_3 || 0
                  : r === 2
                  ? breakdown?.stars_2 || 0
                  : breakdown?.stars_1 || 0;

              const pct =
                r === 5
                  ? breakdown?.stars_5_pct || 0
                  : r === 4
                  ? breakdown?.stars_4_pct || 0
                  : r === 3
                  ? breakdown?.stars_3_pct || 0
                  : r === 2
                  ? breakdown?.stars_2_pct || 0
                  : breakdown?.stars_1_pct || 0;

              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRatingFilter(ratingFilter === r ? undefined : r);
                    setPage(1);
                  }}
                  className={`w-full flex items-center gap-3 text-xs group text-left cursor-pointer rounded-lg p-1 -m-1 transition-colors ${
                    ratingFilter === r ? "bg-amber-100/70" : "hover:bg-amber-50/50"
                  }`}
                >
                  <span className="w-12 font-bold text-stone-700 flex items-center gap-1 shrink-0">
                    <span>{r}</span>
                    <Star className="size-3 fill-amber-500 text-amber-500" />
                  </span>

                  <div className="flex-1 h-2 rounded-full bg-stone-200 overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-amber-400 to-amber-600 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <span className="w-10 text-right font-semibold text-stone-500 text-2xs shrink-0">
                    {pct}%
                  </span>
                  <span className="w-8 text-right text-stone-400 text-3xs shrink-0">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. Filter Navigation & Sort Bar */}
      {/* =================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setRatingFilter(undefined);
              setPage(1);
            }}
            className={`rounded-xl px-3 py-1.5 font-bold transition-all cursor-pointer ${
              ratingFilter === undefined
                ? "bg-amber-600 text-white shadow-xs"
                : "bg-white border border-stone-200 text-stone-700 hover:border-amber-400"
            }`}
          >
            {t("All Reviews", "সমস্ত রিভিউ", "सभी समीक्षाएं")} ({totalReviews})
          </button>
          {[5, 4, 3].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRatingFilter(ratingFilter === r ? undefined : r);
                setPage(1);
              }}
              className={`flex items-center gap-1 rounded-xl px-3 py-1.5 font-bold transition-all cursor-pointer ${
                ratingFilter === r
                  ? "bg-amber-600 text-white shadow-xs"
                  : "bg-white border border-stone-200 text-stone-700 hover:border-amber-400"
              }`}
            >
              <span>{r}</span>
              <Star className="size-3 fill-amber-400 text-amber-400" />
            </button>
          ))}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-stone-500 font-medium">{t("Sort By:", "ক্রমানুসার:", "क्रम:")}</span>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 font-bold text-stone-800 focus:border-amber-500 focus:outline-none transition-colors"
          >
            <option value="recent">{t("Most Recent", "সর্বশেষ", "सबसे नई")}</option>
            <option value="highest">{t("Highest Rating", "সর্বোচ্চ রেটিং", "सबसे ऊंची रेटिंग")}</option>
            <option value="lowest">{t("Lowest Rating", "সর্বনিম্ন রেটিং", "सबसे कम रेटिंग")}</option>
            <option value="helpful">{t("Most Helpful", "সবচেয়ে সহায়ক", "सबसे उपयोगी")}</option>
          </select>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4. Reviews List */}
      {/* =================================================================== */}
      {isLoading ? (
        <div className="py-16 text-center text-xs text-stone-500">
          <Loader2 className="size-6 animate-spin text-amber-600 mx-auto mb-2" />
          <span>{t("Loading devotee reviews...", "ভক্ত রিভিউ লোড হচ্ছে...", "समीक्षाएं लोड हो रही हैं...")}</span>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-10 text-center space-y-3">
          <div className="size-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Sparkles className="size-6" />
          </div>
          <h4 className="font-bold text-sm text-stone-900">
            {ratingFilter
              ? t(`No ${ratingFilter}-star reviews found`, `${ratingFilter} স্টার রেটিংয়ের কোনো রিভিউ নেই`, `${ratingFilter} स्टार की कोई समीक्षा नहीं है`)
              : t("Be the first verified devotee to share your blessing!", "এখনও এই প্রতিকারের কোনো রিভিউ নেই", "इस उपाय की अभी कोई समीक्षा नहीं है")}
          </h4>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            {t("Purchased this consecrated remedy? Once your parcel arrives at your doorstep, leave a review to inspire fellow devotees.", "আপনি যদি এই পণ্যটি কিনে থাকেন, তবে ডেলিভারি পাওয়ার পর আপনার অভিজ্ঞতা শেয়ার করুন।", "यह उपाय ख़रीदा है? पार्सल मिलने के बाद अपना अनुभव साझा करें।")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-3xl border border-stone-200/90 bg-white p-5 shadow-xs hover:border-amber-400/80 transition-all flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                {/* Devotee Info Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="size-9 rounded-full bg-linear-to-br from-amber-400 to-amber-600 text-white font-black text-xs flex items-center justify-center shadow-xs">
                      {rev.author_name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-stone-900">{rev.author_name}</span>
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 text-4xs font-extrabold text-emerald-800">
                          <Check className="size-2.5 text-emerald-600 stroke-[3]" />
                          <span>{t("Verified Buyer", "যাচাইকৃত ক্রেতা", "सत्यापित ख़रीदार")}</span>
                        </span>
                      </div>
                      <p className="text-3xs text-stone-400">
                        {new Date(rev.created_at).toLocaleDateString(
                          t("en-IN", "bn-IN", "hi-IN"),
                          { day: "numeric", month: "short", year: "numeric" }
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Stars Row */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`size-3.5 ${
                          s <= rev.rating
                            ? "text-amber-500 fill-amber-500"
                            : "text-stone-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Headline */}
                {rev.title && (
                  <h5 className="font-bold text-xs text-stone-900 pt-1">
                    &ldquo;{rev.title}&rdquo;
                  </h5>
                )}

                {/* Comment */}
                <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap">
                  {rev.comment}
                </p>

                {/* Uploaded Devotee Parcel Photos */}
                {rev.images && rev.images.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {rev.images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setLightboxImage(img)}
                        className="relative size-14 rounded-xl overflow-hidden border border-amber-200 bg-stone-100 hover:scale-105 transition-transform cursor-pointer"
                      >
                        <Image
                          src={img}
                          alt={t("Devotee parcel photo", "ক্রেতার পাঠানো ছবি", "ग्राहक की भेजी तस्वीर")}
                          fill
                          sizes="56px"
                          className="object-cover"
                          unoptimized
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Helpful Action */}
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-2xs text-stone-500">
                <button
                  type="button"
                  onClick={() => handleHelpfulClick(rev.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors cursor-pointer ${
                    rev.is_helpful_by_me
                      ? "bg-amber-100 text-amber-900 font-bold"
                      : "hover:bg-stone-100 text-stone-600"
                  }`}
                >
                  <ThumbsUp
                    className={`size-3 ${
                      rev.is_helpful_by_me ? "fill-amber-600 text-amber-600" : ""
                    }`}
                  />
                  <span>
                    {t("Helpful", "সহায়ক", "उपयोगी")}{" "}
                    {rev.helpful_count > 0 && `(${rev.helpful_count})`}
                  </span>
                </button>

                <span className="text-3xs text-emerald-700 font-semibold flex items-center gap-1">
                  <ShieldCheck className="size-3" />
                  <span>{t("Delivered Order", "প্রমাণিত বিতরণ", "डिलीवर हो चुका")}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =================================================================== */}
      {/* 5. Pagination */}
      {/* =================================================================== */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-stone-100 text-xs">
          <span className="text-stone-500">
            {t(`Page ${page} of ${totalPages} (${totalReviews} reviews)`, `পৃষ্ঠা ${page} / ${totalPages} (মোট ${totalReviews}টি রিভিউ)`, `पेज ${page} / ${totalPages} (${totalReviews} समीक्षाएं)`)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 font-bold text-stone-700 hover:border-amber-400 disabled:opacity-40 transition-colors cursor-pointer"
            >
              {t("Previous", "পূর্ববর্তী", "पिछला")}
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 font-bold text-stone-700 hover:border-amber-400 disabled:opacity-40 transition-colors cursor-pointer"
            >
              {t("Next", "পরবর্তী", "अगला")}
            </button>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* Review Submission Modal */}
      {/* =================================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl border border-amber-300 bg-[#fffdfa] p-6 shadow-2xl space-y-4 my-8">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
            >
              <X className="size-5" />
            </button>

            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-3xs font-bold text-emerald-800 mb-1">
                <ShieldCheck className="size-3 text-emerald-600" />
                <span>{t("Verified Buyer Review", "যাচাইকৃত ক্রেতা রিভিউ", "सत्यापित ख़रीदार की समीक्षा")}</span>
              </div>
              <h3 className="font-cinzel text-lg font-bold text-stone-900">
                {t("Share Your Sacred Experience", "আপনার পবিত্র অনুভূতি প্রকাশ করুন", "अपना अनुभव साझा करें")}
              </h3>
              <p className="text-xs text-stone-500">
                {product.title}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Star Rating Selector */}
              <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-2 text-center">
                <span className="text-xs font-bold text-stone-700 block">
                  {t("Rate Your Consecrated Remedy:", "প্রতিকারের সামগ্রিক রেটিং দিন:", "उपाय को रेटिंग दें:")}
                </span>

                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onMouseEnter={() => setHoverRating(s)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setStarRating(s)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      aria-label={t(`Rate ${s} stars`, `${s} স্টার দিন`, `${s} स्टार दें`)}
                    >
                      <Star
                        className={`size-7 sm:size-8 ${
                          s <= (hoverRating || starRating)
                            ? "text-amber-500 fill-amber-500 drop-shadow-xs"
                            : "text-stone-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <p className="text-xs font-bold text-amber-900">
                  {t(RATING_LABELS_EN[hoverRating || starRating], RATING_LABELS_BN[hoverRating || starRating], RATING_LABELS_HI[hoverRating || starRating])}
                </p>
              </div>

              {/* Headline */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">
                  {t("Review Headline (Optional)", "রিভিউয়ের শিরোনাম (ঐচ্ছিক)", "समीक्षा का शीर्षक (वैकल्पिक)")}
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder={
                    t("e.g. Authentic Rudraksha with profound calming energy", "যেমন: অসাধারণ খাঁটি রুদ্রাক্ষ ও মানসিক শান্তি", "जैसे: असली रुद्राक्ष, मन को शांति मिली")
                  }
                  maxLength={150}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs text-stone-900 focus:border-amber-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Detailed Testimony */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-700">
                  {t("Detailed Experience & Feedback *", "বিস্তারিত অভিজ্ঞতা ও অনুভূতি *", "विस्तार से अपना अनुभव *")}
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    t("Share how wearing this Siddh remedy influenced your energy, the packaging, authenticity certificate, etc...", "পণ্যটির গুণগত মান, কাশীর প্রাণ-প্রতিষ্ঠার অনুভূতি এবং ধারণ করার পর আপনার জীবনের পরিবর্তন সম্পর্কে লিখুন...", "उपाय की गुणवत्ता, पैकिंग, सर्टिफ़िकेट और पहनने के बाद का अनुभव लिखें...")
                  }
                  rows={4}
                  required
                  minLength={5}
                  maxLength={3000}
                  className="w-full rounded-xl border border-stone-200 bg-white p-3 text-xs text-stone-900 focus:border-amber-500 focus:outline-none transition-colors resize-none"
                />
              </div>

              {/* Upload Parcel/Item Proof Photos */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                    <Camera className="size-3.5 text-amber-600" />
                    <span>{t("Add Photos of Your Received Item (Max 3)", "প্রাপ্ত সামগ্রীর ছবি যোগ করুন (সর্বোচ্চ ৩টি)", "मिले हुए सामान की तस्वीरें जोड़ें (अधिकतम 3)")}</span>
                  </label>
                  <span className="text-2xs text-stone-400 font-semibold">{images.length}/3</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {images.map((img, i) => (
                    <div
                      key={i}
                      className="relative size-16 rounded-xl overflow-hidden border border-amber-300 group"
                    >
                      <Image
                        src={img}
                        alt={t("Upload preview", "ছবির প্রিভিউ", "तस्वीर का प्रीव्यू")}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(i)}
                        className="absolute top-1 right-1 size-5 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black transition-colors cursor-pointer"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}

                  {images.length < 3 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingPhoto}
                      className="size-16 rounded-xl border-2 border-dashed border-stone-300 hover:border-amber-500 bg-stone-50 hover:bg-amber-50/50 flex flex-col items-center justify-center text-stone-500 hover:text-amber-700 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isUploadingPhoto ? (
                        <Loader2 className="size-4 animate-spin text-amber-600" />
                      ) : (
                        <>
                          <Upload className="size-4 mb-0.5" />
                          <span className="text-4xs font-bold">{t("Upload", "ছবি দিন", "अपलोड")}</span>
                        </>
                      )}
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitMutation.isPending || !comment.trim()}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-amber-600 to-amber-700 px-6 py-3 text-xs font-bold text-white hover:from-amber-700 hover:to-amber-800 disabled:opacity-50 transition-all shadow-md cursor-pointer"
                >
                  {submitMutation.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>{t("Submitting...", "জমা হচ্ছে...", "जमा हो रही है...")}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="size-4 text-amber-300" />
                      <span>{t("Publish Verified Review", "রিভিউ প্রকাশ করুন", "समीक्षा प्रकाशित करें")}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* Lightbox Photo Preview */}
      {/* =================================================================== */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-xl max-h-[85vh] w-full bg-white rounded-3xl overflow-hidden p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 z-10 size-8 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors"
            >
              <X className="size-4" />
            </button>
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-stone-950">
              <Image
                src={lightboxImage}
                alt={t("Enlarged devotee review photo", "ক্রেতার ছবি বড় করে", "ग्राहक की बड़ी तस्वीर")}
                fill
                className="object-contain"
                unoptimized
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
