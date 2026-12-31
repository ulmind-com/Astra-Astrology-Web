import { pick, type ErrorTexts } from "@/lib/pick-language";
import type { AstrologyLanguage } from "@/types";

/** Indian states and union territories. They are saved in English, so only the label changes. */
const STATES: Record<string, readonly [bn: string, hi: string]> = {
  "Andhra Pradesh": ["অন্ধ্রপ্রদেশ", "आंध्र प्रदेश"],
  "Arunachal Pradesh": ["অরুণাচল প্রদেশ", "अरुणाचल प्रदेश"],
  Assam: ["আসাম", "असम"],
  Bihar: ["বিহার", "बिहार"],
  Chhattisgarh: ["ছত্তিশগড়", "छत्तीसगढ़"],
  Goa: ["গোয়া", "गोवा"],
  Gujarat: ["গুজরাট", "गुजरात"],
  Haryana: ["হরিয়ানা", "हरियाणा"],
  "Himachal Pradesh": ["হিমাচল প্রদেশ", "हिमाचल प्रदेश"],
  Jharkhand: ["ঝাড়খণ্ড", "झारखंड"],
  Karnataka: ["কর্ণাটক", "कर्नाटक"],
  Kerala: ["কেরল", "केरल"],
  "Madhya Pradesh": ["মধ্যপ্রদেশ", "मध्य प्रदेश"],
  Maharashtra: ["মহারাষ্ট্র", "महाराष्ट्र"],
  Manipur: ["মণিপুর", "मणिपुर"],
  Meghalaya: ["মেঘালয়", "मेघालय"],
  Mizoram: ["মিজোরাম", "मिज़ोरम"],
  Nagaland: ["নাগাল্যান্ড", "नागालैंड"],
  Odisha: ["ওড়িশা", "ओडिशा"],
  Punjab: ["পাঞ্জাব", "पंजाब"],
  Rajasthan: ["রাজস্থান", "राजस्थान"],
  Sikkim: ["সিকিম", "सिक्किम"],
  "Tamil Nadu": ["তামিলনাড়ু", "तमिलनाडु"],
  Telangana: ["তেলেঙ্গানা", "तेलंगाना"],
  Tripura: ["ত্রিপুরা", "त्रिपुरा"],
  "Uttar Pradesh": ["উত্তরপ্রদেশ", "उत्तर प्रदेश"],
  Uttarakhand: ["উত্তরাখণ্ড", "उत्तराखंड"],
  "West Bengal": ["পশ্চিমবঙ্গ", "पश्चिम बंगाल"],
  "Andaman and Nicobar Islands": ["আন্দামান ও নিকোবর দ্বীপপুঞ্জ", "अंडमान और निकोबार द्वीपसमूह"],
  Chandigarh: ["চণ্ডীগড়", "चंडीगढ़"],
  "Dadra and Nagar Haveli": ["দাদরা ও নগর হাভেলি", "दादरा और नगर हवेली"],
  "Daman and Diu": ["দমন ও দিউ", "दमन और दीव"],
  Delhi: ["দিল্লি", "दिल्ली"],
  "Jammu and Kashmir": ["জম্মু ও কাশ্মীর", "जम्मू और कश्मीर"],
  Ladakh: ["লাদাখ", "लद्दाख"],
  Lakshadweep: ["লাক্ষাদ্বীপ", "लक्षद्वीप"],
  Puducherry: ["পুদুচেরি", "पुडुचेरी"],
};

export function stateName(name: string, language: AstrologyLanguage): string {
  const hit = STATES[name];
  return hit ? pick(language, name, hit[0], hit[1]) : name;
}

/** Error codes the shop's server can send. */
export const SHOP_ERRORS: ErrorTexts = {
  product_not_found: [
    "This product is no longer available.",
    "এই পণ্যটি আর পাওয়া যাচ্ছে না।",
    "यह उत्पाद अब उपलब्ध नहीं है।",
  ],
  insufficient_stock: [
    "There is not enough stock for one of the items.",
    "কোনো একটি পণ্যের পর্যাপ্ত স্টক নেই।",
    "किसी एक उत्पाद का पर्याप्त स्टॉक नहीं है।",
  ],
  coupon_invalid: [
    "This coupon is not valid.",
    "এই কুপনটি বৈধ নয়।",
    "यह कूपन मान्य नहीं है।",
  ],
  coupon_not_applicable: [
    "This coupon does not apply to your order.",
    "এই কুপনটি আপনার অর্ডারে প্রযোজ্য নয়।",
    "यह कूपन आपके ऑर्डर पर लागू नहीं है।",
  ],
  cod_disabled: [
    "Cash on delivery is not available now. Please pay online.",
    "ক্যাশ অন ডেলিভারি এখন উপলব্ধ নয়। অনলাইনে পেমেন্ট করুন।",
    "कैश ऑन डिलीवरी अभी उपलब्ध नहीं है। कृपया ऑनलाइन भुगतान करें।",
  ],
  cod_blacklisted: [
    "Cash on delivery is not available for this order. Please pay online.",
    "এই অর্ডারে ক্যাশ অন ডেলিভারি উপলব্ধ নয়। অনলাইনে পেমেন্ট করুন।",
    "इस ऑर्डर पर कैश ऑन डिलीवरी उपलब्ध नहीं है। कृपया ऑनलाइन भुगतान करें।",
  ],
  payments_unavailable: [
    "Online payment is not available now. Please try again later.",
    "অনলাইন পেমেন্ট এখন উপলব্ধ নয়। একটু পরে চেষ্টা করুন।",
    "ऑनलाइन भुगतान अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद कोशिश करें।",
  ],
  razorpay_order_failed: [
    "The payment could not be started. Please try again.",
    "পেমেন্ট শুরু করা যায়নি। আবার চেষ্টা করুন।",
    "भुगतान शुरू नहीं हो सका। कृपया दोबारा कोशिश करें।",
  ],
  cancellation_window_expired: [
    "The time to cancel this order is over. Please contact support.",
    "এই অর্ডার বাতিলের সময় পেরিয়ে গেছে। সাপোর্টে যোগাযোগ করুন।",
    "इस ऑर्डर को रद्द करने का समय बीत चुका है। कृपया सपोर्ट से संपर्क करें।",
  ],
  cancellation_disabled: [
    "This order cannot be cancelled online. Please contact support.",
    "এই অর্ডার অনলাইনে বাতিল করা যাবে না। সাপোর্টে যোগাযোগ করুন।",
    "यह ऑर्डर ऑनलाइन रद्द नहीं हो सकता। कृपया सपोर्ट से संपर्क करें।",
  ],
  cashback_already_spent: [
    "The cashback coins from this order are already used, so it cannot be cancelled online. Please contact support.",
    "এই অর্ডারের ক্যাশব্যাক কয়েন খরচ হয়ে গেছে, তাই অনলাইনে বাতিল করা যাবে না। সাপোর্টে যোগাযোগ করুন।",
    "इस ऑर्डर के कैशबैक कॉइन इस्तेमाल हो चुके हैं, इसलिए इसे ऑनलाइन रद्द नहीं किया जा सकता। कृपया सपोर्ट से संपर्क करें।",
  ],
  refund_upi_required: [
    "Please enter your UPI ID or upload a QR code for the refund.",
    "রিফান্ডের জন্য UPI ID লিখুন বা QR কোড আপলোড করুন।",
    "रिफ़ंड के लिए कृपया UPI ID लिखें या QR कोड अपलोड करें।",
  ],
  return_not_allowed: [
    "This order cannot be returned.",
    "এই অর্ডার ফেরত দেওয়া যাবে না।",
    "यह ऑर्डर वापस नहीं किया जा सकता।",
  ],
};
