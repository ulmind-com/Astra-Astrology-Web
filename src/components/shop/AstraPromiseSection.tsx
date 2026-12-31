"use client";

import * as React from "react";
import { Flame, ShieldCheck, Gem, Sparkles, CheckCircle2, Coins } from "lucide-react";
import { usePick } from "@/lib/pick-language";

export function AstraPromiseSection() {
  const { t } = usePick();

  const promises = [
    {
      num: "01",
      title_bn: "শীর্ষ বৈদিক পণ্ডিতদের দ্বারা প্রাণ-প্রতিষ্ঠা",
      title_en: "Charged by Top Astrologers & Pandits",
      title_hi: "शीर्ष वैदिक पंडितों द्वारा प्राण-प्रतिष्ठा",
      desc_bn:
        "কাশীর গঙ্গাতীরে শাস্ত্রীয় বৈদিক রীতি ও ১০৮ বার মহামৃত্যুঞ্জয়/গায়ত্রী মন্ত্রোচ্চারণে প্রতিটি সামগ্রী প্রাণ-প্রতিষ্ঠা ও শোধন করা হয়।",
      desc_en:
        "Every single bead, crystal and yantra is consecrated with authentic Vedic rituals and personalized Sankalpa before dispatch.",
      desc_hi: "हर मनका, क्रिस्टल और यंत्र भेजने से पहले वैदिक विधि और व्यक्तिगत संकल्प के साथ प्राण-प्रतिष्ठित किया जाता है।",
      icon: Flame,
    },
    {
      num: "02",
      title_bn: "১০০% খাঁটি ও প্রাকৃতিক উপাদান",
      title_en: "100% Natural & Authentic",
      title_hi: "100% प्राकृतिक और असली",
      desc_bn:
        "নেপালের আদি রুদ্রাক্ষ, ইতালীয় রক্তপ্রবাল ও উচ্চমানের প্রাকৃতিক ক্রিস্টাল — কোনো নকল বা সিন্থেটিক রত্নের স্থান নেই।",
      desc_en:
        "Genuine untreated stones, high-altitude Nepali beads, and sacred woods selected with utmost Vedic precision.",
      desc_hi: "असली रत्न, नेपाल के रुद्राक्ष और पवित्र लकड़ियां, वैदिक नियमों से चुनी हुई।",
      icon: Gem,
    },
    {
      num: "03",
      title_bn: "সরকারি অনুমোদিত ল্যাব টেস্ট সার্টিফিকেট",
      title_en: "Certified by Govt. Approved Labs",
      title_hi: "सरकारी मान्यता प्राप्त लैब से प्रमाणित",
      desc_bn:
        "প্রতিটি প্রিমিয়াম রত্ন ও রুদ্রাক্ষের সাথে দেওয়া হয় স্বতন্ত্র ল্যাব সার্টিফিকেট কার্ড, যা আপনি অনলাইনে কিউআর কোড দিয়ে যাচাই করতে পারবেন।",
      desc_en:
        "Eligible gemstones and sacred beads come with an individual laboratory authenticity certificate with QR verification.",
      desc_hi: "योग्य रत्नों और रुद्राक्ष के साथ लैब का सर्टिफ़िकेट कार्ड मिलता है, जिसे QR कोड से जांचा जा सकता है।",
      icon: ShieldCheck,
    },
    {
      num: "04",
      title_bn: "১০০% ওয়ালেট ক্যাশব্যাক সুবিধা",
      title_en: "100% Wallet Consultation Cashback",
      title_hi: "100% वॉलेट कैशबैक",
      desc_bn:
        "প্রিপেইড অর্ডারে প্রদেয় সম্পূর্ণ মূল্য ওয়ালেটে কয়েন হিসেবে ফেরত দেওয়া হয়, যা দিয়ে যেকোনো সময় শীর্ষ জ্যোতিষীদের সাথে ফ্রি লাইভ পরামর্শ করা যায়।",
      desc_en:
        "Get 100% of your prepaid order value back as wallet consultation coins to consult with top verified astrologers for free.",
      desc_hi: "प्रीपेड ऑर्डर की पूरी राशि कॉइन के रूप में वॉलेट में वापस मिलती है, जिससे आप ज्योतिषियों से परामर्श ले सकते हैं।",
      icon: Coins,
    },
  ];

  return (
    <div className="w-full space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase tracking-wider">
          <ShieldCheck className="size-4 text-amber-600" />
          <span>{t("The Astra Astrology Promise", "Astra Astrology-র অঙ্গীকার", "Astra Astrology का वादा")}</span>
        </div>
        <h2 className="font-cinzel text-xl sm:text-3xl font-bold text-stone-900">
          {t("Quality & Sacred Divinity in Every Piece", "প্রতিটি প্রতিকারে পবিত্রতা ও আস্থার অঙ্গীকার", "हर उपाय में पवित्रता और भरोसे का वादा")}
        </h2>
        <p className="text-xs sm:text-sm text-stone-500">
          {t("Shop with the trust of India's leading astrology ecosystem. Tested, consecrated and delivered with care.", "ভারতের অন্যতম শীর্ষ নির্ভরযোগ্য জ্যোতিষ প্ল্যাটফর্মের গ্যারান্টি সহ কেনাকাটা করুন।", "भरोसे के साथ ख़रीदें। हर सामग्री जांची हुई, प्राण-प्रतिष्ठित और सावधानी से भेजी जाती है।")}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {promises.map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.num}
              className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs hover:border-amber-400 hover:shadow-md transition-all space-y-3 relative group"
            >
              <div className="flex items-center justify-between">
                <div className="size-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-700 group-hover:scale-110 transition-transform">
                  <Icon className="size-5" />
                </div>
                <span className="font-cinzel font-black text-xl text-stone-300 group-hover:text-amber-300 transition-colors">
                  {p.num}
                </span>
              </div>

              <h4 className="font-bold text-sm text-stone-900 group-hover:text-amber-800 transition-colors">
                {t(p.title_en, p.title_bn, p.title_hi)}
              </h4>

              <p className="text-xs text-stone-600 leading-relaxed font-medium">
                {t(p.desc_en, p.desc_bn, p.desc_hi)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
