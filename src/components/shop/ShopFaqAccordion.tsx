"use client";

import * as React from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { usePick } from "@/lib/pick-language";

export function ShopFaqAccordion() {
  const { t } = usePick();
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  const faqs = [
    {
      q_bn: "১০০% ওয়ালেট ক্যাশব্যাক কীভাবে কাজ করে?",
      q_en: "How does the 100% Wallet Cashback offer work?",
      q_hi: "100% वॉलेट कैशबैक कैसे काम करता है?",
      a_bn: "আপনি যখন কোনো সামগ্রীর জন্য অনলাইনে প্রিপেইড পেমেন্ট (UPI, কার্ড বা নেটব্যাঙ্কিং) সম্পন্ন করবেন, পেমেন্ট নিশ্চিত হওয়ার সাথে সাথেই পুরো টাকার সমপরিমাণ কয়েন আপনার Astra Astrology ওয়ালেটে স্বয়ংক্রিয়ভাবে ক্রেডিট হয়ে যাবে। সেই কয়েন দিয়ে আপনি সরাসরি প্ল্যাটফর্মের শীর্ষ জ্যোতিষীদের সাথে লাইভ চ্যাট বা কল কনসালটেশন করতে পারবেন।",
      a_en: "When you place a prepaid order online using UPI, Cards or Net Banking, 100% of the purchase amount is instantly credited back as coins into your Astra Astrology Wallet. You can use these coins anytime to consult certified Vedic astrologers via live chat or call.",
      a_hi: "जब आप UPI, कार्ड या नेट बैंकिंग से प्रीपेड ऑर्डर करते हैं, तो पूरी राशि के बराबर कॉइन आपके Astra Astrology वॉलेट में जमा हो जाते हैं। इन कॉइन से आप कभी भी ज्योतिषियों से लाइव चैट या कॉल पर परामर्श ले सकते हैं।",
    },
    {
      q_bn: "প্রাণ-প্রতিষ্ঠা ও ব্যক্তিগত সংকল্প কীভাবে সম্পন্ন করা হয়?",
      q_en: "How is Vedic Prana-Pratishtha and personal Sankalpa performed?",
      q_hi: "प्राण-प्रतिष्ठा और व्यक्तिगत संकल्प कैसे किया जाता है?",
      a_bn: "চেকআউটের সময় আপনি ক্রেতার নাম, গোত্র ও জন্মতারিখ প্রদান করতে পারেন। কাশীর গঙ্গাতীরে বৈদিক পুরোহিতরা আপনার সেই নাম ও গোত্র উচ্চারণ করে সংকল্প বাক্য পাঠ করেন এবং মহামৃত্যুঞ্জয় মন্ত্রে সামগ্রীটি প্রাণ-প্রতিষ্ঠা করে পবিত্র শোধন সম্পন্ন করেন।",
      a_en: "During checkout, you can enter the devotee's Name, Gotra and Date of Birth. Vedic priests on the banks of Varanasi invoke these details in an authentic Sankalpa ritual, chanting consecrated mantras before securely packing the item.",
      a_hi: "चेकआउट के समय आप नाम, गोत्र और जन्म तिथि लिख सकते हैं। वाराणसी के गंगा तट पर वैदिक पुरोहित इसी नाम और गोत्र से संकल्प लेते हैं और मंत्रोच्चार के साथ सामग्री की प्राण-प्रतिष्ठा करके उसे पैक करते हैं।",
    },
    {
      q_bn: "প্রতিকার বা রত্ন-ক্রিস্টাল কীভাবে ঘরে বসে নিত্য রিচার্জ ও শুদ্ধ রাখা যায়?",
      q_en: "How can I cleanse and recharge my sacred crystal at home?",
      q_hi: "घर पर क्रिस्टल या रुद्राक्ष को शुद्ध और रिचार्ज कैसे करें?",
      a_bn: "অমাবস্যা বা পূর্ণিমার রাতে প্রতিকারটি চাঁদের স্নিগ্ধ আলোয় রেখে দিলে অথবা গঙ্গাজল ও ধূপের পবিত্র ধোঁয়ায় স্পর্শ করালে তার নেতিবাচক শক্তি দূর হয়ে শুভ শক্তির প্রবাহ অটুট থাকে। সেলিনাইট প্লেট বা তামার পাত্রেও এটি পবিত্রভাবে সংরক্ষণ করা যায়।",
      a_en: "Exposing your sacred crystal or rudraksha beads to overnight moonlight on Full Moon nights, or gently wafting sacred incense smoke around them cleanses accumulated energies and keeps their spiritual vibrations resonant.",
      a_hi: "पूर्णिमा की रात क्रिस्टल या रुद्राक्ष को चांदनी में रखें, या पवित्र धूप के धुएं से शुद्ध करें। इससे जमा हुई नकारात्मक ऊर्जा दूर होती है और शुभ ऊर्जा बनी रहती है।",
    },
    {
      q_bn: "আমি কি সরকারি ল্যাব টেস্ট সার্টিফিকেট পাব?",
      q_en: "Do products come with Government Approved Lab Certification?",
      q_hi: "क्या सरकारी मान्यता प्राप्त लैब का सर्टिफ़िकेट मिलता है?",
      a_bn: "হ্যাঁ, আমাদের প্রতিটি মূল্যবান রত্ন ও রুদ্রাক্ষের সাথে সরকার অনুমোদিত জেমোলজিক্যাল ল্যাব টেস্ট কার্ড প্রদান করা হয়। সার্টিফিকেটে নির্দিষ্ট রিপোর্ট নম্বর ও কিউআর কোড থাকে যার মাধ্যমে আপনি যেকোনো সময় রত্নের সত্যতা ও প্রাকৃতিক গুণাগুণ যাচাই করতে পারবেন।",
      a_en: "Yes! All eligible gemstones and sacred rudraksha beads are tested in government-recognized gemological laboratories and come with an authenticity certificate card featuring a unique report number and QR verification.",
      a_hi: "हां। योग्य रत्नों और रुद्राक्ष की जांच सरकारी मान्यता प्राप्त रत्न लैब में होती है। साथ में सर्टिफ़िकेट कार्ड मिलता है, जिसमें रिपोर्ट नंबर और QR कोड होता है।",
    },
    {
      q_bn: "ডেলিভারি হতে কত দিন সময় লাগে এবং ক্যাশ অন ডেলিভারি কি উপলব্ধ?",
      q_en: "What is the delivery timeline and is Cash on Delivery available?",
      q_hi: "डिलीवरी में कितने दिन लगते हैं और क्या कैश ऑन डिलीवरी है?",
      a_bn: "সারা ভারতে সাধারণত ৩ থেকে ৫ কার্যদিবসের মধ্যে ব্লুডার্ট বা দিল্লিভারি এক্সপ্রেস কুরিয়ারের মাধ্যমে ডেলিভারি করা হয়। ক্যাশ অন ডেলিভারি (COD) উপলব্ধ রয়েছে। তবে ১০০% ওয়ালেট ক্যাশব্যাক পেতে প্রিপেইড পেমেন্ট বাঞ্ছনীয়।",
      a_en: "Orders are dispatched via express couriers (BlueDart, Delhivery) and typically arrive within 3-5 business days across India. Cash on Delivery (COD) is supported pan-India.",
      a_hi: "ऑर्डर BlueDart और Delhivery जैसे एक्सप्रेस कूरियर से भेजे जाते हैं और भारत में आमतौर पर 3 से 5 कार्य दिवस में पहुंचते हैं। पूरे भारत में कैश ऑन डिलीवरी (COD) उपलब्ध है।",
    },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase tracking-wider">
          <HelpCircle className="size-4 text-amber-600" />
          <span>{t("Frequently Asked Questions", "সাধারণ জিজ্ঞাসা", "अक्सर पूछे जाने वाले सवाल")}</span>
        </div>
        <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-stone-900">
          {t("Everything You Need to Know", "সাধারণ জিজ্ঞাসা ও উত্তর", "आम सवाल और उनके जवाब")}
        </h2>
      </div>

      <div className="space-y-3">
        {faqs.map((f, i) => {
          const isOpen = openIndex === i;
          return (
            <div
              key={i}
              className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-2xs transition-all"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="w-full p-4 sm:p-5 text-left font-bold text-xs sm:text-sm text-stone-900 flex items-center justify-between gap-4 hover:bg-stone-50 transition-colors cursor-pointer"
              >
                <span>{t(f.q_en, f.q_bn, f.q_hi)}</span>
                <ChevronDown
                  className={`size-4 text-stone-400 shrink-0 transition-transform duration-300 ${
                    isOpen ? "rotate-180 text-amber-700" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-xs text-stone-600 leading-relaxed font-medium border-t border-stone-100 pt-3 animate-in fade-in duration-200">
                  {t(f.a_en, f.a_bn, f.a_hi)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
