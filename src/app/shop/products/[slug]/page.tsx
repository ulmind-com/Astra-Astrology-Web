"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import confetti from "canvas-confetti";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Coins,
  Copy,
  Flame,
  Gift,
  Heart,
  HelpCircle,
  Info,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Package,
  Plus,
  RefreshCw,
  Share2,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { SacredImageGallery } from "@/components/shop/SacredImageGallery";
import { CashbackConsultationBridge } from "@/components/shop/CashbackConsultationBridge";
import { SacredSpecificationsGrid } from "@/components/shop/SacredSpecificationsGrid";
import { ProductPincodeEstimator } from "@/components/shop/ProductPincodeEstimator";
import { AstraPromiseSection } from "@/components/shop/AstraPromiseSection";
import { SacredDevoteeReviews } from "@/components/shop/SacredDevoteeReviews";
import { CardTilt } from "@/components/ui/card-tilt";
import { DivinLinkQrCard } from "@/components/ui/divinlink-qr-card";
import { shopApi, type ShopProduct } from "@/lib/api";
import { useCartStore } from "@/lib/stores/use-cart-store";
import { usePick } from "@/lib/pick-language";

function formatINR(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = usePick();

  const rawSlug = typeof params?.slug === "string" ? params.slug : Array.isArray(params?.slug) ? params.slug[0] : "";
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {}

  const { addItem, openCart } = useCartStore();

  // State
  const [quantity, setQuantity] = React.useState<number>(1);
  const [activeTab, setActiveTab] = React.useState<"description" | "rituals" | "certificate">("description");

  // Fetch product detail from API with resilient fallback
  const {
    data: product,
    isLoading,
    isError,
  } = useQuery<ShopProduct | null>({
    queryKey: ["shop_product_detail", slug],
    queryFn: async () => {
      if (!slug) return null;
      try {
        const res = await shopApi.getProductDetail(slug);
        if (res && (res.id || res.title)) return res;
      } catch (err) {
        console.warn("Direct getProductDetail failed, attempting fallback:", err);
      }
      try {
        const catalog = await shopApi.getProducts({ limit: 100 });
        const cleanSlug = slug.toLowerCase().trim();
        const match = (catalog.items || []).find(
          (item) =>
            item.slug?.toLowerCase() === cleanSlug ||
            item.id === slug ||
            item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === cleanSlug
        );
        if (match) return match;
      } catch (err2) {
        console.warn("Catalog fallback search failed:", err2);
      }
      return null;
    },
    staleTime: 5 * 60 * 1000,
    retry: 2,
    enabled: Boolean(slug),
  });

  // Fetch related products
  const { data: relatedData } = useQuery({
    queryKey: ["shop_related_products", product?.category_id],
    queryFn: async () => {
      if (!product?.category_id) return null;
      try {
        const res = await shopApi.getProducts({
          category_id: product.category_id,
          limit: 4,
        });
        return res;
      } catch {
        return null;
      }
    },
    enabled: Boolean(product?.category_id),
  });

  const relatedProducts = (relatedData?.items || []).filter((p) => p.id !== product?.id).slice(0, 4);

  // Pricing calculations
  const mrp = product?.mrp || 0;
  const salePrice = product?.sale_price || 0;
  const discountPercent =
    product?.discount_percent ||
    (mrp > salePrice ? Math.round(((mrp - salePrice) / mrp) * 100) : 0);
  const savings = mrp > salePrice ? mrp - salePrice : 0;
  const freeGiftBadge = product?.free_gift_badge || "";
  const effectiveCashback = product?.cashback_percent ?? 100;
  const cashbackCoins = Math.round(salePrice * (effectiveCashback / 100));

  // Add to cart handler
  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    toast.success(
      t(`${product.title} added to cart!`, `${product.title} কার্টে যোগ করা হয়েছে!`, `${product.title} कार्ट में जोड़ा गया!`)
    );
    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
    } catch {}
  };

  // Buy now handler
  const handleBuyNow = () => {
    if (!product) return;
    addItem(product, quantity);
    router.push("/shop/checkout");
  };

  // Share handler
  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.title || t("DivinLink Remedy", "DivinLink প্রতিকার", "DivinLink उपाय"),
          text: product?.short_description || t("Check out this consecrated Vedic remedy at DivinLink!", "DivinLink-এ এই প্রাণ-প্রতিষ্ঠিত বৈদিক প্রতিকারটি দেখুন!", "DivinLink पर यह प्राण-प्रतिष्ठित वैदिक उपाय देखें!"),
          url,
        });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("Product link copied to clipboard!", "লিঙ্ক কপি করা হয়েছে!", "लिंक कॉपी हो गया!"));
    } catch {
      toast.info(url);
    }
  };

  // ---------------------------------------------------------------------------
  // Loading & 404 Not Found States
  // ---------------------------------------------------------------------------
  if (isLoading && !product) {
    return (
      <>
        <SiteHeader />
        <CartDrawer />
        <main className="max-w-6xl mx-auto px-4 py-20 text-center space-y-4">
          <Loader2 className="size-10 text-amber-600 animate-spin mx-auto" />
          <h2 className="font-cinzel text-lg font-bold text-stone-800">
            {t("Loading Sacred Remedy Details...", "পবিত্র প্রতিকারের বিবরণ লোড হচ্ছে...", "उपाय का विवरण लोड हो रहा है...")}
          </h2>
          <p className="text-xs text-stone-500">
            {t("Please wait a moment.", "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।", "कृपया थोड़ा इंतज़ार करें।")}
          </p>
        </main>
        <SiteFooter />
      </>
    );
  }

  if (!product || isError) {
    return (
      <>
        <SiteHeader />
        <CartDrawer />
        <main className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
          <div className="size-20 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-700">
            <Package className="size-10 text-amber-600" />
          </div>
          <h1 className="font-cinzel text-2xl font-bold text-stone-900">
            {t("Remedy Not Found", "প্রতিকার সামগ্রীটি খুঁজে পাওয়া যায়নি", "यह उपाय सामग्री नहीं मिली")}
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
            {t("The consecrated remedy or crystal you are looking for is either unavailable or has been removed.", "আপনি যে রত্ন বা প্রতিকারটি খুঁজছেন তা বর্তমানে উপলব্ধ নেই অথবা সরিয়ে নেওয়া হয়েছে।", "आप जो रत्न या उपाय खोज रहे हैं, वह अभी उपलब्ध नहीं है या हटा दिया गया है।")}
          </p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-3 text-sm transition-colors shadow-sm"
            >
              <ArrowLeft className="size-4" />
              <span>{t("Return to AstroStore", "সমস্ত প্রতিকার দেখুন (শপ)", "शॉप पर वापस जाएं")}</span>
            </Link>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  // ---------------------------------------------------------------------------
  // Main Product Detail View
  // ---------------------------------------------------------------------------
  return (
    <>
      <SiteHeader />
      <CartDrawer />

      <main className="max-w-6xl mx-auto px-4 py-4 sm:py-8 space-y-12">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-stone-500 overflow-x-auto whitespace-nowrap py-1">
          <Link href="/" className="hover:text-amber-700 transition-colors">
            {t("Home", "হোম", "होम")}
          </Link>
          <ChevronRight className="size-3 text-stone-400 shrink-0" />
          <Link href="/shop" className="hover:text-amber-700 transition-colors">
            {t("Shop", "শপ", "शॉप")}
          </Link>
          {product.category_slug && (
            <>
              <ChevronRight className="size-3 text-stone-400 shrink-0" />
              <Link
                href={`/shop?category=${product.category_slug}`}
                className="hover:text-amber-700 transition-colors capitalize"
              >
                {product.category_slug.replace(/-/g, " ")}
              </Link>
            </>
          )}
          <ChevronRight className="size-3 text-stone-400 shrink-0" />
          <span className="text-stone-900 font-semibold truncate max-w-[200px] sm:max-w-xs">
            {product.title}
          </span>
        </nav>

        {/* ================================================================= */}
        {/* Main Product Showcase: Left Gallery + Right Purchase Box */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* ================= Left: Sacred Image Gallery ================= */}
          <div className="lg:col-span-6 space-y-4">
            <SacredImageGallery
              title={product.title}
              images={product.images || []}
              featuredImage={product.featured_image}
              discountPercent={discountPercent}
              cashbackPercent={effectiveCashback}
              isEnergized={product.is_energized}
              freeGiftBadge={freeGiftBadge}
              onShare={handleShare}
            />

            {/* Trust Guarantee Micro-Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              <div className="rounded-2xl border border-stone-200 bg-white p-2.5 text-center space-y-1 shadow-2xs">
                <ShieldCheck className="size-4 text-emerald-600 mx-auto" />
                <p className="text-3xs font-bold text-stone-800">{t("100% Genuine", "১০০% খাঁটি", "100% असली")}</p>
                <p className="text-4xs text-stone-500">{t("Lab Certified", "ল্যাব প্রমাণিত", "लैब प्रमाणित")}</p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-2.5 text-center space-y-1 shadow-2xs">
                <Flame className="size-4 text-amber-600 mx-auto" />
                <p className="text-3xs font-bold text-stone-800">{t("Consecrated", "প্রাণ-প্রতিষ্ঠিত", "प्राण-प्रतिष्ठित")}</p>
                <p className="text-4xs text-stone-500">{t("Kashi Pandits", "কাশীর পুরোহিত দ্বারা", "काशी के पंडितों द्वारा")}</p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-2.5 text-center space-y-1 shadow-2xs">
                <Truck className="size-4 text-blue-600 mx-auto" />
                <p className="text-3xs font-bold text-stone-800">{t("Free Shipping", "ফ্রি ডেলিভারি", "मुफ़्त डिलीवरी")}</p>
                <p className="text-4xs text-stone-500">{t("Orders > ₹499", "₹৪৯৯ এর উপরে", "₹499 से ऊपर")}</p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-2.5 text-center space-y-1 shadow-2xs">
                <RefreshCw className="size-4 text-purple-600 mx-auto" />
                <p className="text-3xs font-bold text-stone-800">{t("Safe Transit", "সুরক্ষিত প্যাকেজিং", "सुरक्षित पैकेजिंग")}</p>
                <p className="text-4xs text-stone-500">{t("Transit Insured", "ক্ষতিহীন রিপ্লেসমেন্ট", "बीमित डिलीवरी")}</p>
              </div>
            </div>

            {/* QR Code Authenticity & Kashi Consecration Card */}
            <DivinLinkQrCard
              title={t("Scan QR for 100% Authenticity", "QR কোড দিয়ে আসল প্রতিকার যাচাই", "QR कोड से असली उपाय जांचें")}
              badgeText={t("Lab Verified", "ল্যাব ভেরিফায়েড", "लैब सत्यापित")}
              description={
                t("Each parcel comes with a govt-approved lab certified holographic tamper-evident seal.", "প্রতিটি পার্সেলের বাক্সে থাকবে সরকারি ল্যাব সার্টিফাইড হলোগ্রাফিক কিউআর কোড সিলমোহর।", "हर पार्सल पर सरकारी मान्यता प्राप्त लैब की होलोग्राफ़िक सील होती है।")
              }
              metaText={`${t("Cert ID:", "সার্টিফিকেট আইডি:", "सर्टिफ़िकेट आईडी:")} #${product.sku || "ASTR-7089"} • ${t("Kashi Energized", "কাশীর প্রাণ-প্রতিষ্ঠা", "काशी में प्राण-प्रतिष्ठित")}`}
            />
          </div>

          {/* ================= Right: Product Information & Purchase Box ================= */}
          <div className="lg:col-span-6 space-y-4">
            {/* Rating & SKU Header */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <a
                href="#devotee-reviews"
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 hover:border-amber-400 px-3 py-1 text-xs font-bold text-amber-900 transition-colors"
              >
                {product.review_count && product.review_count > 0 ? (
                  <>
                    <Star className="size-3.5 fill-amber-500 text-amber-500" />
                    <span>{(product.average_rating || 5.0).toFixed(1)}</span>
                    <span className="text-stone-400 font-normal">|</span>
                    <span className="text-stone-600 font-medium">
                      {product.review_count} {t("reviews", "ভক্ত রিভিউ", "समीक्षाएं")}
                    </span>
                  </>
                ) : (
                  <span className="text-amber-800 font-semibold">
                    {t("New Remedy (Be first to review)", "নতুন প্রতিকার (প্রথম রিভিউ দিন)", "नया उपाय (पहली समीक्षा आप लिखें)")}
                  </span>
                )}
              </a>
              <span className="text-2xs font-mono text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-md">
                SKU: {product.sku}
              </span>
            </div>

            {/* Product Title */}
            <div className="space-y-1">
              <h1 className="font-cinzel text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
                {product.title}
              </h1>
              {product.short_description && (
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-medium">
                  {product.short_description}
                </p>
              )}
            </div>

            {/* Price Box */}
            <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/70 via-stone-50 to-white p-3.5 sm:p-4 space-y-2">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-extrabold text-2xl sm:text-3xl text-stone-950">
                  {formatINR(salePrice)}
                </span>
                {mrp > salePrice && (
                  <span className="text-sm sm:text-base text-stone-400 line-through">
                    {formatINR(mrp)}
                  </span>
                )}
                {savings > 0 && (
                  <span className="rounded-md bg-rose-100 border border-rose-200 px-2 py-0.5 text-xs font-black text-rose-800">
                    {discountPercent}% OFF • {t(`Save ${formatINR(savings)}`, `বাঁচান ${formatINR(savings)}`, `${formatINR(savings)} की बचत`)}
                  </span>
                )}
              </div>
              <p className="text-2xs text-stone-500">
                {t("Inclusive of all taxes • Free express shipping on orders over ₹499", "সকল কর অন্তর্ভুক্ত • ₹৪৯৯+ অর্ডারে ফ্রি এক্সপ্রেস ডেলিভারি", "सभी कर शामिल • ₹499 से ऊपर के ऑर्डर पर मुफ़्त एक्सप्रेस डिलीवरी")}
              </p>
            </div>

            {/* PRIMARY PURCHASE SECTION: Prominently Above The Fold */}
            <div className="rounded-2xl border-2 border-amber-500/30 bg-amber-50/20 p-4 space-y-3.5 shadow-xs">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-stone-700">{t("Quantity:", "পরিমাণ:", "मात्रा:")}</span>
                  <div className="inline-flex items-center rounded-xl border border-stone-300 bg-white shadow-xs">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="p-2 text-stone-600 hover:text-amber-800 disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-9 text-center font-bold text-xs text-stone-900">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(product.stock_quantity || 10, q + 1))}
                      disabled={quantity >= (product.stock_quantity || 10)}
                      className="p-2 text-stone-600 hover:text-amber-800 disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-2xs font-medium">
                  {product.in_stock ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                      {t("In Stock • Ships in 24h", "স্টকে আছে • ২৪ ঘণ্টায় পাঠানো হয়", "स्टॉक में • 24 घंटे में रवाना")}
                    </span>
                  ) : (
                    <span className="text-rose-600 font-bold bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full">
                      {t("Out of Stock", "স্টক শেষ", "स्टॉक ख़त्म")}
                    </span>
                  )}
                </div>
              </div>

              {/* Main Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!product.in_stock}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-amber-600 bg-white hover:bg-amber-50 text-amber-900 font-bold py-3.5 px-4 text-sm shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-98"
                >
                  <ShoppingBag className="size-4 text-amber-700" />
                  <span>{t("Add to Cart", "কার্টে যোগ করুন", "कार्ट में डालें")}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!product.in_stock}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-700 to-yellow-700 hover:from-amber-700 hover:to-yellow-800 text-white font-extrabold py-3.5 px-4 text-sm shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-98"
                >
                  <Zap className="size-4 fill-amber-300 text-amber-300" />
                  <span>{t("Buy Now (Fast Checkout)", "এখনই কিনুন (সরাসরি চেকআউট)", "अभी ख़रीदें (सीधे चेकआउट)")}</span>
                </button>
              </div>

              {/* Free Gift Assurance Pill */}
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 flex items-center gap-2 text-xs font-bold text-amber-950">
                <Gift className="size-4 text-amber-600 shrink-0" />
                <span className="truncate">
                  {freeGiftBadge || (t("Includes Free Gift: Selenite Plate", "সাথে ফ্রি উপহার: খাঁটি সেলিনাইট ক্রিস্টাল প্লেট (মূল্য ₹৭২৯)", "साथ में मुफ़्त उपहार: सेलेनाइट प्लेट"))}
                </span>
              </div>

              {/* Pincode Delivery Estimator directly beneath Add to Cart & Buy Now */}
              <ProductPincodeEstimator
                salePrice={salePrice}
                cashbackPercent={effectiveCashback}
                freeGiftTitle={product.free_gift_title}
                freeGiftValue={product.free_gift_value}
              />
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* Full-Width Section: 100% Wallet Cashback to Astrologer Bridge     */}
        {/* ================================================================= */}
        <section className="space-y-4">
          <CashbackConsultationBridge
            productTitle={product.title}
            mrp={mrp}
            salePrice={salePrice}
            cashbackPercent={effectiveCashback}
            freeGiftTitle={product.free_gift_title}
            freeGiftValue={product.free_gift_value}
            freeGiftBadge={product.free_gift_badge}
            categorySlug={product.category_slug}
          />
        </section>

        {/* ================================================================= */}
        {/* Full-Width Section: Sacred Vedic & Astrological Specifications */}
        {/* ================================================================= */}
        <section className="space-y-4">
          <div className="border-b border-amber-200/80 pb-3">
            <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-stone-900 flex items-center gap-2">
              <Sparkles className="size-5 text-amber-600" />
              <span>{t("Sacred Vedic Shakti & Astrological Identity", "শাস্ত্রীয় শক্তিসূচক ও জ্যোতিষ পরিচয়", "शास्त्रीय शक्ति और ज्योतिष परिचय")}</span>
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              {t("Canonical scriptural analysis of planetary resonance, Beej Mantra, and zodiac affinity.", "বৈদিক ধর্মশাস্ত্র অনুযায়ী গ্রহ, রাশি, মন্ত্র এবং শক্তিতত্ত্বের বিস্তারিত বিশ্লেষণ।", "शास्त्रों के अनुसार ग्रह, राशि और बीज मंत्र का विस्तृत विश्लेषण।")}
            </p>
          </div>

          <SacredSpecificationsGrid
            rulingPlanet={product.ruling_planet}
            deity={product.deity}
            crystalType={product.crystal_type}
            beejMantra={product.beej_mantra}
            recommendedRashis={product.recommended_for_rashis}
            productTitle={product.title}
            categorySlug={product.category_slug}
          />
        </section>

        {/* ================================================================= */}
        {/* Middle Section: Detailed Information & Ritual Tabs */}
        {/* ================================================================= */}
        <section className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-8 shadow-xs space-y-6">
          {/* Tabs Navigation */}
          <div className="flex border-b border-stone-200 gap-6 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab("description")}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "description"
                  ? "border-amber-600 text-amber-900"
                  : "border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              {t("About Remedy", "বিস্তারিত বিবরণ", "विस्तृत विवरण")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("rituals")}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "rituals"
                  ? "border-amber-600 text-amber-900"
                  : "border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              {t("Wearing Rituals & Guidelines", "ধারণ বিধি ও নিয়ম", "धारण विधि और नियम")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("certificate")}
              className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === "certificate"
                  ? "border-amber-600 text-amber-900"
                  : "border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              {t("Authenticity & Lab Certificate", "ল্যাব সার্টিফিকেট ও বিশুদ্ধতা", "लैब सर्टिफ़िकेट और शुद्धता")}
            </button>
          </div>

          {/* Tab 1: Detailed Description */}
          {activeTab === "description" && (
            <div className="space-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed">
              <div className="prose prose-stone max-w-none">
                <p className="whitespace-pre-line font-medium">
                  {product.detailed_description || product.short_description}
                </p>
              </div>

              {/* Core Benefits List */}
              {product.benefits && product.benefits.length > 0 && (
                <div className="rounded-2xl bg-amber-50/50 border border-amber-200/70 p-4 space-y-2.5 mt-4">
                  <h4 className="font-bold text-xs sm:text-sm text-amber-950 flex items-center gap-1.5">
                    <Sparkles className="size-4 text-amber-600" />
                    <span>{t("Key Benefits & Spiritual Influence:", "প্রধান সুফল ও আধ্যাত্মিক প্রভাব:", "मुख्य लाभ और आध्यात्मिक प्रभाव:")}</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {product.benefits.map((b, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-stone-800">
                        <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Rashis */}
              {product.recommended_for_rashis && product.recommended_for_rashis.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h4 className="font-bold text-xs text-stone-800">
                    {t("Recommended for Zodiac Signs:", "উপযুক্ত রাশি ও লগ্ন:", "उपयुक्त राशि और लग्न:")}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {product.recommended_for_rashis.map((r, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-stone-100 border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-700 capitalize"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Wearing Rituals & Guidelines */}
          {activeTab === "rituals" && (
            <div className="space-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed">
              <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-3">
                <h4 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                  <Flame className="size-4 text-amber-700" />
                  <span>{t("Canonical Vedic Wearing Method", "শাস্ত্রীয় ধারণ বিধি ও প্রণালী", "शास्त्रीय धारण विधि")}</span>
                </h4>
                <p className="text-xs text-stone-600">
                  {product.wear_instructions ||
                    (t("1. Bathe and wear clean clothes on an auspicious morning (Monday/Tuesday).\n2. Purify with Gangajal or raw milk and offer prayers to Lord Shiva or your Ishta Devata.\n3. Chant the Beej Mantra 108 times before wearing.\n4. Store safely in a clean sacred pouch or altar when not in use.", "১. শুভ তিথি বা সোমবার/মঙ্গলবার প্রাতঃকালে স্নান সেরে শুদ্ধ বস্ত্র পরিধান করুন।\n২. গঙ্গাজল অথবা কাঁচা দুধে ধুয়ে শিবলিঙ্গ বা ইষ্টদেবতার চরণে স্পর্শ করান।\n৩. প্রদীপ ও ধূপ জ্বালিয়ে ১০৮ বার বীজ মন্ত্র জপ করে ধারণ করুন।\n৪. রাতে ঘুমানোর সময় বা অপবিত্র স্থানে যাওয়ার সময় খুলে রাখা শ্রেয়।", "1. शुभ तिथि या सोमवार/मंगलवार की सुबह स्नान करके साफ़ कपड़े पहनें।\n2. गंगाजल या कच्चे दूध से शुद्ध करके भगवान शिव या अपने इष्टदेव को अर्पित करें।\n3. धारण करने से पहले बीज मंत्र का 108 बार जप करें।\n4. न पहनने पर साफ़ पवित्र थैली या पूजा स्थान में रखें।"))}
                </p>
              </div>

              {/* Cleansing & Purity Maintenance */}
              <div className="rounded-2xl bg-amber-50/60 border border-amber-200 p-4 space-y-2">
                <h5 className="font-bold text-xs text-amber-950 flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-amber-700" />
                  <span>{t("Maintaining Sacred Purity & Divine Energy", "প্রতিকার পবিত্র ও জাগ্রত রাখার নিয়ম", "उपाय को पवित्र और जाग्रत रखने के नियम")}</span>
                </h5>
                <p className="text-xs text-stone-600">
                  {t("Place your sacred crystal or rudraksha under overnight Full Moon light or cleanse with Gangajal and sacred incense smoke to dispel stagnant energies and sustain divine resonance.", "প্রতি অমাবস্যা ও পূর্ণিমার রাতে প্রতিকারটি পূর্ণিমার চাঁদের আলোয় রেখে দিলে অথবা গঙ্গাজল ও ধূপ-দীপের পবিত্র ধোঁয়ায় স্পর্শ করালে এর নেতিবাচক শক্তি দূর হয় এবং ইতিবাচক তেজ পুনঃস্থাপিত হয়।", "पूर्णिमा की रात अपने क्रिस्टल या रुद्राक्ष को चांदनी में रखें, या गंगाजल और धूप के धुएं से शुद्ध करें। इससे नकारात्मक ऊर्जा दूर होती है और शुभ ऊर्जा बनी रहती है।")}
                </p>
              </div>
            </div>
          )}

          {/* Tab 3: Lab Certificate & Authenticity */}
          {activeTab === "certificate" && (
            <div className="space-y-4 text-xs sm:text-sm text-stone-700">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="size-6 text-emerald-700" />
                  <div>
                    <h4 className="font-bold text-sm text-emerald-950">
                      {product.lab_certificate_name || t("Govt. Approved Gemological Laboratory Certified", "সরকার অনুমোদিত রত্ন ল্যাবে প্রমাণিত", "सरकारी मान्यता प्राप्त रत्न लैब से प्रमाणित")}
                    </h4>
                    <p className="text-2xs text-emerald-800">
                      {t("100% genuine and verified. Sourced from natural geographical origins.", "১০০% খাঁটি ও প্রকৃত আদি উৎস থেকে সংগৃহীত। প্রতিটি সামগ্রী ল্যাবে পরীক্ষিত।", "100% असली और सत्यापित। प्राकृतिक मूल स्थानों से लाया गया।")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-xl bg-white border border-emerald-200 p-3">
                    <p className="text-3xs text-stone-500 font-semibold">{t("Certificate Status", "সার্টিফিকেট স্টেটাস", "सर्टिफ़िकेट की स्थिति")}</p>
                    <p className="font-extrabold text-emerald-800 text-sm">✓ {t("Certified & Sealed", "প্রমাণিত ও সিলমোহরযুক্ত", "प्रमाणित और सीलबंद")}</p>
                  </div>
                  <div className="rounded-xl bg-white border border-emerald-200 p-3">
                    <p className="text-3xs text-stone-500 font-semibold">{t("Testing Lab", "পরীক্ষাগার", "जांच लैब")}</p>
                    <p className="font-bold text-stone-800 text-xs truncate">{product.lab_certificate_name || t("Govt. Approved Lab", "সরকার অনুমোদিত ল্যাব", "सरकारी मान्यता प्राप्त लैब")}</p>
                  </div>
                  <div className="rounded-xl bg-white border border-emerald-200 p-3">
                    <p className="text-3xs text-stone-500 font-semibold">{t("Consecration", "প্রাণ-প্রতিষ্ঠা", "प्राण-प्रतिष्ठा")}</p>
                    <p className="font-bold text-stone-800 text-xs">{t("Kashi Ghat Energized", "কাশীর পুরোহিত দ্বারা", "काशी के पंडितों द्वारा")}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* DivinLink Sacred Promise Guarantee */}
        {/* ================================================================= */}
        <AstraPromiseSection />

        {/* ================================================================= */}
        {/* Verified Devotee Reviews & Ratings */}
        {/* ================================================================= */}
        <SacredDevoteeReviews product={product} />

        {/* ================================================================= */}
        {/* Related / Recommended Remedies Grid */}
        {/* ================================================================= */}
        {relatedProducts.length > 0 && (
          <section className="space-y-5 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-cinzel text-lg sm:text-xl font-bold text-stone-900">
                  {t("You May Also Benefit From", "সম্পর্কিত অন্যান্য বৈদিক প্রতিকার", "ये उपाय भी आपके काम आ सकते हैं")}
                </h3>
                <p className="text-xs text-stone-500">
                  {t("Consecrated remedies aligned with similar spiritual vibrations.", "একই গ্রহ ও শক্তির সাথে সামঞ্জস্যপূর্ণ প্রাণ-প্রতিষ্ঠিত সামগ্রী।", "इसी ग्रह और शक्ति से जुड़ी प्राण-प्रतिष्ठित सामग्री।")}
                </p>
              </div>
              <Link
                href="/shop"
                className="text-xs font-bold text-amber-800 hover:text-amber-900 inline-flex items-center gap-1"
              >
                <span>{t("View All", "সব দেখুন", "सभी देखें")}</span>
                <ChevronRight className="size-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((p) => {
                const relHref = `/shop/products/${encodeURIComponent(p.slug || p.id)}`;
                return (
                  <CardTilt key={p.id} className="h-full">
                    <div className="h-full rounded-3xl border border-stone-200 bg-white p-3.5 shadow-xs hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between group">
                      <div className="space-y-2">
                        <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-stone-100 border border-stone-100">
                          <Link href={relHref}>
                            {p.featured_image ? (
                              <Image
                                src={p.featured_image}
                                alt={p.title}
                                fill
                                sizes="(max-width: 768px) 100vw, 25vw"
                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                                unoptimized
                              />
                            ) : (
                              <div className="size-full flex items-center justify-center text-stone-300">
                                <ShoppingBag className="size-8" />
                              </div>
                            )}
                          </Link>
                          {p.discount_percent > 0 && (
                            <span className="absolute top-2 left-2 bg-rose-600 text-white text-4xs font-black px-1.5 py-0.5 rounded shadow-xs">
                              {p.discount_percent}% OFF
                            </span>
                          )}
                        </div>

                        <Link
                          href={relHref}
                          className="font-bold text-xs text-stone-900 line-clamp-2 hover:text-amber-700 transition-colors block pt-1"
                        >
                          {p.title}
                        </Link>
                      </div>

                      <div className="pt-2 mt-2 border-t border-stone-100 flex items-center justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="font-extrabold text-sm text-stone-900">{formatINR(p.sale_price)}</span>
                          {p.mrp > p.sale_price && (
                            <span className="text-3xs text-stone-400 line-through">{formatINR(p.mrp)}</span>
                          )}
                        </div>
                        <Link
                          href={relHref}
                          className="rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold px-3 py-1 text-2xs transition-colors"
                        >
                          {t("View", "দেখুন", "देखें")}
                        </Link>
                      </div>
                    </div>
                  </CardTilt>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* =================================================================== */}
      {/* Mobile Sticky Bottom CTA Bar */}
      {/* =================================================================== */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 p-3 sm:hidden shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-2xs text-stone-500 font-medium truncate">{product.title}</p>
            <div className="flex items-baseline gap-1.5">
              <span className="font-extrabold text-base text-stone-900">{formatINR(salePrice)}</span>
              {mrp > salePrice && (
                <span className="text-xs text-stone-400 line-through">{formatINR(mrp)}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={!product.in_stock}
            className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold px-5 py-2.5 text-xs shadow-md transition-colors disabled:opacity-50 shrink-0"
          >
            {t("Buy Now", "এখনই কিনুন", "अभी ख़रीदें")}
          </button>
        </div>
      </div>

      <SiteFooter />
    </>
  );
}
