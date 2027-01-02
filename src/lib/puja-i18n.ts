import { hasBengali, pick, type ErrorTexts } from "@/lib/pick-language";
import type { AstrologyLanguage } from "@/types";

/**
 * The ready-made pujas a purohit can choose in the purohit dashboard. They are saved in
 * Bengali, so they are translated here. Whatever a purohit types is shown as typed.
 */
const TEMPLATES: Array<{
  bn: string;
  hi: string;
  en: string;
  descBn: string;
  descEn: string;
  descHi: string;
}> = [
  {
    bn: "রুদ্রাভিষেক পূজা ও শিব অর্চনা",
    en: "Rudrabhishek Puja & Shiva Archana",
    hi: "रुद्राभिषेक पूजा व शिव अर्चना",
    descBn:
      "ভগবান মহাদেবের প্রীতি কামনায় বৈদিক পঞ্চামৃত (দুগ্ধ, দধি, ঘৃত, মধু, শর্করা) দ্বারা রুদ্রসূক্ত ও নমকম-চমকম পাঠ সহকারে বিশেষ রুদ্রাভিষেক মহাযজ্ঞ।",
    descEn:
      "A special Rudrabhishek for the grace of Lord Mahadev, with Vedic panchamrit (milk, curd, ghee, honey, sugar) and the chanting of Rudra Sukta and Namakam-Chamakam.",
    descHi:
      "भगवान महादेव की कृपा के लिए वैदिक पंचामृत (दूध, दही, घी, शहद, शक्कर) से रुद्रसूक्त व नमकम-चमकम पाठ सहित विशेष रुद्राभिषेक।",
  },
  {
    bn: "শ্রী সত্যনারায়ণ পূজা ও ব্রতকথা",
    en: "Shri Satyanarayan Puja & Katha",
    hi: "श्री सत्यनारायण पूजा व व्रतकथा",
    descBn:
      "গৃহস্থে শান্তি, শ্রীবৃদ্ধি ও সাফল্য কামনায় ভগবান শ্রী সত্যনারায়ণের মহাবৈদিক পূজা, শালগ্রাম শিলা অভিষেক এবং পঞ্চ অধ্যায় ব্রতকথা শ্রবণ।",
    descEn:
      "Puja of Lord Satyanarayan for peace, prosperity and success at home, with Shaligram abhishek and the five-chapter vrat katha.",
    descHi:
      "घर में शांति, समृद्धि और सफलता के लिए भगवान श्री सत्यनारायण की पूजा, शालग्राम शिला अभिषेक और पांच अध्याय की व्रतकथा।",
  },
  {
    bn: "গৃহপ্রবেশ ও বাস্তু শান্তি পূজা",
    en: "Griha Pravesh & Vastu Shanti Puja",
    hi: "गृह प्रवेश व वास्तु शांति पूजा",
    descBn:
      "নতুন গৃহে প্রবেশকালে গ্রহদোষ ও বাস্তুদোষ নাশ, নবগ্রহ হোম, বিঘ্নহর্তা গণেশ আহ্বান এবং কুলদেবী-কুলদেবতার আশীর্বাদ কামনায় মহাশান্তি অনুষ্ঠান।",
    descEn:
      "A shanti ceremony for entering a new home: relief from graha and vastu dosha, Navagraha homa, invocation of Lord Ganesha and the blessings of the family deities.",
    descHi:
      "नए घर में प्रवेश के समय ग्रह दोष व वास्तु दोष शांति, नवग्रह होम, विघ्नहर्ता गणेश आवाहन और कुलदेवी-कुलदेवता के आशीर्वाद हेतु महाशांति अनुष्ठान।",
  },
  {
    bn: "মহামৃত্যুঞ্জয় জপ ও সংকল্প শান্তি",
    en: "Mahamrityunjaya Japa & Sankalpa Shanti",
    hi: "महामृत्युंजय जप व संकल्प शांति",
    descBn:
      "রোগমুক্তি, আরোগ্য লাভ, দীর্ঘায়ু এবং অকালমৃত্যুর ভয় দূরীকরণে রুদ্রদেবের মহাশক্তিশালী মহামৃত্যুঞ্জয় মন্ত্র জপ ও বিশেষ সংকল্প আরতি।",
    descEn:
      "Chanting of the Mahamrityunjaya mantra of Lord Rudra with a special sankalpa and aarti, as a prayer for good health, long life and freedom from fear.",
    descHi:
      "आरोग्य, दीर्घायु और भय से मुक्ति की प्रार्थना के लिए रुद्रदेव के महामृत्युंजय मंत्र का जप और विशेष संकल्प आरती।",
  },
  {
    bn: "নবগ্রহ শান্তি ও বৈদিক হোম",
    en: "Navagraha Shanti & Vedic Homa",
    hi: "नवग्रह शांति व वैदिक होम",
    descBn:
      "রাশিতে রবি, চন্দ্র, মঙ্গল, বুধ, বৃহস্পতি, শুক্র, শনি, রাহু ও কেতুর অশুভ প্রভাব প্রশমন এবং জীবনের সর্বক্ষেত্রে উন্নতি কামনায় নবগ্রহ শান্তি।",
    descEn:
      "Navagraha Shanti to calm the difficult effects of the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu, and to pray for progress in every part of life.",
    descHi:
      "सूर्य, चंद्र, मंगल, बुध, गुरु, शुक्र, शनि, राहु और केतु के अशुभ प्रभाव की शांति और जीवन के हर क्षेत्र में उन्नति के लिए नवग्रह शांति।",
  },
  {
    bn: "শ্রী মহালক্ষ্মী পূজা ও বৈভব সংকল্প",
    en: "Shri Mahalakshmi Puja & Vaibhav Sankalpa",
    hi: "श्री महालक्ष्मी पूजा व वैभव संकल्प",
    descBn:
      "গৃহস্থে অচলা লক্ষ্মীর কৃপা, ধনধান্য লাভ এবং ব্যবসা বা কর্মক্ষেত্রে শ্রীবৃদ্ধি কামনায় শ্রীসূক্ত ও কনকধারা স্তোত্র পাঠ সহকারে মহালক্ষ্মী পূজা।",
    descEn:
      "Mahalakshmi Puja with Shri Sukta and Kanakadhara Stotra, to pray for lasting prosperity at home and growth in business or work.",
    descHi:
      "घर में स्थिर लक्ष्मी की कृपा, धन-धान्य और व्यापार या कार्यक्षेत्र में वृद्धि के लिए श्रीसूक्त व कनकधारा स्तोत्र पाठ सहित महालक्ष्मी पूजा।",
  },
];

const SAMAGRI: Record<string, readonly [en: string, hi: string]> = {
  "গঙ্গাজল": ["Ganga water", "गंगाजल"],
  "কাঁচা দুধ": ["raw milk", "कच्चा दूध"],
  "দই": ["curd", "दही"],
  "খাঁটি ঘি": ["pure ghee", "शुद्ध घी"],
  "ঘি": ["ghee", "घी"],
  "মধু": ["honey", "शहद"],
  "বাতাসা": ["batasha", "बताशा"],
  "বেলপাতা (১০৮টি)": ["108 bel leaves", "108 बेलपत्र"],
  "বেলপাতা": ["bel leaves", "बेलपत्र"],
  "ধুতুরা ফুল": ["dhatura flower", "धतूरे का फूल"],
  "শ্বেত চন্দন": ["white sandalwood", "श्वेत चंदन"],
  "কর্পূর": ["camphor", "कपूर"],
  "শালগ্রাম শিলা/ছবি": ["Shaligram stone or picture", "शालग्राम शिला/चित्र"],
  "পঞ্চামৃত": ["panchamrit", "पंचामृत"],
  "সিরনি নৈবেদ্য": ["sirni offering", "सिरनी नैवेद्य"],
  "তুলসীপাতা": ["tulsi leaves", "तुलसी पत्र"],
  "কলাপাতা": ["banana leaves", "केले के पत्ते"],
  "পানের খিলি": ["folded betel leaves", "पान के बीड़े"],
  "সুপারি": ["betel nuts", "सुपारी"],
  "হরিতকী": ["haritaki", "हरीतकी"],
  "ধূপ-প্রদীপ": ["incense and lamp", "धूप-दीप"],
  "মঙ্গল ঘট": ["mangal kalash", "मंगल कलश"],
  "আম্রপল্লব": ["mango leaves", "आम के पत्ते"],
  "নারিকেল": ["coconut", "नारियल"],
  "পঞ্চশস্য": ["five grains", "पंचधान्य"],
  "যজ্ঞের সমিধ": ["samidha wood", "यज्ञ की समिधा"],
  "হলুদ সুতো": ["yellow thread", "पीला धागा"],
  "স্বস্তিক সিঁদুর": ["sindoor for the swastik", "स्वस्तिक हेतु सिंदूर"],
  "পঞ্চরত্ন": ["pancharatna", "पंचरत्न"],
  "রুদ্রাক্ষ মালা": ["rudraksha mala", "रुद्राक्ष माला"],
  "তিল ও যব": ["sesame and barley", "तिल और जौ"],
  "ঘৃত প্রদীপ": ["ghee lamp", "घी का दीपक"],
  "সাদা ফুল": ["white flowers", "सफ़ेद फूल"],
  "মিষ্টি প্রসাদ": ["sweet prasad", "मीठा प्रसाद"],
  "নবগ্রহ সমিধ কাষ্ঠ": ["Navagraha samidha wood", "नवग्रह समिधा"],
  "তিল-ঘি": ["sesame and ghee", "तिल-घी"],
  "হবন কুণ্ড/তামার থালা": ["havan kund or copper plate", "हवन कुंड/तांबे की थाली"],
  "নয় রঙের ফুল": ["flowers of nine colours", "नौ रंगों के फूल"],
  "নয়টি সুপারি": ["nine betel nuts", "नौ सुपारी"],
  "জব": ["barley", "जौ"],
  "লোবান": ["loban", "लोबान"],
  "লক্ষ্মী-গণেশ প্রতিমা/ছবি": ["Lakshmi-Ganesh idol or picture", "लक्ष्मी-गणेश प्रतिमा/चित्र"],
  "পদ্মফুল/গোলাপ": ["lotus or rose", "कमल/गुलाब"],
  "ধূপ-দীপ": ["incense and lamp", "धूप-दीप"],
  "পঞ্চ ফল": ["five fruits", "पंच फल"],
  "মিষ্টান্ন নৈবেদ্য": ["sweets offering", "मिष्ठान्न नैवेद्य"],
  "রৌপ্য/তামার মুদ্রা": ["silver or copper coin", "चांदी/तांबे का सिक्का"],
  "সিঁদুর": ["sindoor", "सिंदूर"],
  "ধনে ও চাল": ["coriander seeds and rice", "धनिया और चावल"],
  "ধূপকাঠি ও কর্পূর": ["incense sticks and camphor", "अगरबत्ती और कपूर"],
  "পানের খিলি ও সুপারি": ["betel leaves and nuts", "पान और सुपारी"],
  "ফলমূল ও মিষ্টি নৈবেদ্য": ["fruits and sweets offering", "फल और मिठाई का नैवेद्य"],
  "যজ্ঞের সমিধ ও কাষ্ঠ": ["samidha and wood for the yagna", "यज्ञ की समिधा व लकड़ी"],
  "মঙ্গল ঘট ও আম্রপল্লব": ["mangal kalash and mango leaves", "मंगल कलश और आम के पत्ते"],
};

// The same letter can be saved in two ways (য় as one character or two), so compare one form.
const same = (text: string) => text.normalize("NFC").replace(/\s+/g, " ").trim();
const SAMAGRI_BY_KEY = new Map(Object.entries(SAMAGRI).map(([k, v]) => [same(k), v]));

/** "বাংলা নাম (English Name)" → the part that suits the selected language. */
/** Common puja names as purohits usually type them: [English, Bengali, Hindi]. */
const COMMON_PUJAS: Array<readonly [en: string, bn: string, hi: string]> = [
  ["Lakshmi Puja", "লক্ষ্মী পূজা", "लक्ष्मी पूजा"],
  ["Saraswati Puja", "সরস্বতী পূজা", "सरस्वती पूजा"],
  ["Durga Puja", "দুর্গা পূজা", "दुर्गा पूजा"],
  ["Kali Puja", "কালী পূজা", "काली पूजा"],
  ["Ganesh Puja", "গণেশ পূজা", "गणेश पूजा"],
  ["Shiva Puja", "শিব পূজা", "शिव पूजा"],
  ["Hanuman Puja", "হনুমান পূজা", "हनुमान पूजा"],
  ["Satyanarayan Puja", "সত্যনারায়ণ পূজা", "सत्यनारायण पूजा"],
  ["Vishwakarma Puja", "বিশ্বকর্মা পূজা", "विश्वकर्मा पूजा"],
  ["Navagraha Puja", "নবগ্রহ পূজা", "नवग्रह पूजा"],
  ["Griha Pravesh", "গৃহপ্রবেশ", "गृह प्रवेश"],
  ["Rudrabhishek", "রুদ্রাভিষেক", "रुद्राभिषेक"],
];

export function pujaName(name: string, language: AstrologyLanguage): string {
  const parts = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(name);
  const main = parts ? parts[1].trim() : name.trim();
  const template = TEMPLATES.find((x) => same(x.bn) === same(main));
  if (template) return pick(language, template.en, template.bn, template.hi);
  const common = COMMON_PUJAS.find((x) => x.some((n) => same(n) === same(main)));
  if (common) return pick(language, ...common);
  if (parts && main && hasBengali(main) && !hasBengali(parts[2])) {
    return language === "bn" ? main : parts[2].trim();
  }
  return name;
}

export function pujaDescription(text: string, language: AstrologyLanguage): string {
  const template = TEMPLATES.find((x) => same(x.descBn) === same(text));
  return template ? pick(language, template.descEn, template.descBn, template.descHi) : text;
}

export function pujaSamagri(text: string, language: AstrologyLanguage): string {
  if (language === "bn") return text;
  return text
    .split(",")
    .map((item) => {
      const hit = SAMAGRI_BY_KEY.get(same(item));
      return hit ? pick(language, hit[0], "", hit[1]) : item.trim();
    })
    .join(", ");
}

/** Titles the dashboard fills in by itself; a title typed by the purohit stays as typed. */
const TITLES: Record<string, readonly [bn: string, hi: string]> = {
  "vedic acharya": ["বৈদিক আচার্য", "वैदिक आचार्य"],
  "vedic purohit": ["বৈদিক পুরোহিত", "वैदिक पुरोहित"],
  "vedic acharya & purohit": ["বৈদিক আচার্য ও পুরোহিত", "वैदिक आचार्य व पुरोहित"],
  "vedic acharya & senior purohit": [
    "বৈদিক আচার্য ও জ্যেষ্ঠ পুরোহিত",
    "वैदिक आचार्य व वरिष्ठ पुरोहित",
  ],
};

export function purohitTitle(title: string | null | undefined, language: AstrologyLanguage): string {
  const text = title?.trim() || "Vedic Acharya & Purohit";
  const hit = TITLES[text.toLowerCase()];
  return hit ? pick(language, text, hit[0], hit[1]) : text;
}

/** The gotra the form starts with. Any other is shown as the devotee wrote it. */
export function gotraName(gotra: string | null | undefined, language: AstrologyLanguage): string {
  const text = gotra?.trim() || "Kashyapa";
  return text.toLowerCase() === "kashyapa" ? pick(language, "Kashyapa", "কাশ্যপ", "कश्यप") : text;
}

const STATUSES: Record<string, readonly [string, string, string]> = {
  pending: ["Pending", "অপেক্ষমাণ", "लंबित"],
  awaiting_acceptance: ["Waiting for purohit", "পুরোহিতের অপেক্ষায়", "पुरोहित की प्रतीक्षा"],
  awaiting_payment: ["Payment due", "পেমেন্ট বাকি", "भुगतान बाकी"],
  confirmed: ["Confirmed", "নিশ্চিত", "पुष्ट"],
  in_progress: ["Live now", "এখন লাইভ", "अभी लाइव"],
  completed: ["Completed", "সম্পন্ন", "पूर्ण"],
  declined: ["Declined", "গ্রহণ করা হয়নি", "अस्वीकृत"],
  cancelled: ["Cancelled", "বাতিল", "रद्द"],
  expired: ["Expired", "সময়োত্তীর্ণ", "समय समाप्त"],
};

export function pujaStatus(status: string, language: AstrologyLanguage): string {
  const hit = STATUSES[status];
  return hit ? pick(language, hit[0], hit[1], hit[2]) : status;
}

// ------------------------------------------------------------------ server messages
const REASONS: Array<readonly [match: RegExp, en: string, bn: string, hi: string]> = [
  [
    /৪৫ সেকেন্ড/,
    "The purohit did not accept within 45 seconds. Nothing was charged.",
    "পুরোহিতজী ৪৫ সেকেন্ডের মধ্যে অনুরোধ গ্রহণ করেননি। কোনো টাকা কাটা হয়নি।",
    "पुरोहित जी ने 45 सेकंड में अनुरोध स्वीकार नहीं किया। कोई पैसा नहीं कटा।",
  ],
  [
    /৯০ সেকেন্ড.*রিফান্ড/,
    "The 90-second payment window ended or the purohit went offline. You have received a full refund.",
    "৯০ সেকেন্ডের পেমেন্ট সময় শেষ হয়ে যাওয়ায় বা পুরোহিত অফলাইন হওয়ায় সম্পূর্ণ টাকা রিফান্ড করা হয়েছে।",
    "90 सेकंड की भुगतान अवधि समाप्त होने या पुरोहित के ऑफ़लाइन होने के कारण पूरा पैसा वापस कर दिया गया है।",
  ],
  [
    /৯০ সেকেন্ড/,
    "The 90-second payment window has ended.",
    "৯০ সেকেন্ডের পেমেন্ট সময়সীমা শেষ হয়েছে।",
    "90 सेकंड की भुगतान अवधि समाप्त हो गई है।",
  ],
  [
    /৬০ সেকেন্ড|did not join within/i,
    "The purohit did not join the video room in time. You have received a full refund.",
    "পুরোহিত সময়মতো ভিডিও রুমে যোগ দেননি। সম্পূর্ণ টাকা রিফান্ড করা হয়েছে।",
    "पुरोहित समय पर वीडियो रूम में नहीं आए। पूरा पैसा वापस कर दिया गया है।",
  ],
  [
    /অন্য পূজায় যুক্ত/,
    "The purohit has already joined another puja. You have received a full refund.",
    "পুরোহিত ইতিমধ্যে অন্য পূজায় যুক্ত হয়ে গেছেন। সম্পূর্ণ টাকা রিফান্ড করা হয়েছে।",
    "पुरोहित पहले ही दूसरी पूजा में जुड़ चुके हैं। पूरा पैसा वापस कर दिया गया है।",
  ],
  [
    /অফলাইন.*রিফান্ড/,
    "The purohit went offline. You have received a full refund.",
    "পুরোহিত অফলাইন হয়ে গেছেন। সম্পূর্ণ টাকা রিফান্ড করা হয়েছে।",
    "पुरोहित ऑफ़लाइन हो गए हैं। पूरा पैसा वापस कर दिया गया है।",
  ],
  [
    /অফলাইন|went offline/i,
    "The purohit went offline, so the request was cancelled.",
    "পুরোহিত অফলাইন হয়ে যাওয়ায় অনুরোধ বাতিল হয়েছে।",
    "पुरोहित के ऑफ़लाइन होने के कारण अनुरोध रद्द हो गया है।",
  ],
  [
    /ব্যস্ত থাকায় অনুরোধ প্রত্যাখ্যান/,
    "The purohit is busy right now and could not take the request.",
    "পুরোহিত এই মুহূর্তে ব্যস্ত থাকায় অনুরোধ গ্রহণ করতে পারেননি।",
    "पुरोहित अभी व्यस्त हैं, इसलिए अनुरोध स्वीकार नहीं कर सके।",
  ],
  [
    /^ভক্ত অনুরোধ.*রিফান্ড/,
    "The request was cancelled. You have received a full refund.",
    "অনুরোধ বাতিল হয়েছে। সম্পূর্ণ টাকা রিফান্ড করা হয়েছে।",
    "अनुरोध रद्द हो गया है। पूरा पैसा वापस कर दिया गया है।",
  ],
  [
    /^ভক্ত অনুরোধ/,
    "The request was cancelled. Nothing was charged.",
    "অনুরোধ বাতিল হয়েছে। কোনো টাকা কাটা হয়নি।",
    "अनुरोध रद्द हो गया है। कोई पैसा नहीं कटा।",
  ],
  [
    /duration completed|allocated time|has completed/i,
    "The time for this puja has ended.",
    "এই পূজার নির্ধারিত সময় সম্পূর্ণ হয়েছে।",
    "इस पूजा का निर्धारित समय पूरा हो गया है।",
  ],
];

/** Why a puja request ended. A reason typed by the purohit is shown as typed. */
export function pujaReason(
  reason: string | null | undefined,
  language: AstrologyLanguage,
  fallback: string,
): string {
  const text = reason?.normalize("NFC").trim();
  if (!text) return fallback;
  const hit = REASONS.find(([match]) => new RegExp(match.source.normalize("NFC"), match.flags).test(text));
  return hit ? pick(language, hit[1], hit[2], hit[3]) : text;
}

const OFFLINE_NOW = [
  "This purohit is offline now. Please choose an online purohit.",
  "এই পুরোহিত এখন অফলাইন। অনলাইনে থাকা অন্য পুরোহিত বেছে নিন।",
  "यह पुरोहित अभी ऑफ़लाइन हैं। कृपया ऑनलाइन पुरोहित चुनें।",
] as const;

const PAYMENT_NOT_CONFIRMED = [
  "The payment could not be confirmed. If money was deducted, please contact support.",
  "পেমেন্ট নিশ্চিত করা যায়নি। টাকা কেটে থাকলে সাপোর্টে যোগাযোগ করুন।",
  "भुगतान की पुष्टि नहीं हो सकी। यदि पैसा कट गया है तो सपोर्ट से संपर्क करें।",
] as const;

const PAYMENT_UNAVAILABLE = [
  "Payment could not be started. Please try your wallet or try again shortly.",
  "পেমেন্ট শুরু করা যায়নি। ওয়ালেট দিয়ে চেষ্টা করুন বা একটু পরে আবার দেখুন।",
  "भुगतान शुरू नहीं हो सका। कृपया वॉलेट से कोशिश करें या थोड़ी देर बाद दोबारा देखें।",
] as const;

const NO_ACCESS = [
  "This booking belongs to another account.",
  "এই বুকিংটি অন্য অ্যাকাউন্টের।",
  "यह बुकिंग किसी दूसरे खाते की है।",
] as const;

const PUJA_OVER = [
  "This live puja has ended.",
  "এই লাইভ পূজা শেষ হয়েছে।",
  "यह लाइव पूजा समाप्त हो गई है।",
] as const;

export const PUJA_ERRORS: ErrorTexts = {
  active_unpaid_request_exists: [
    "You already have a puja request in progress. Finish or cancel it before sending a new one.",
    "আপনার একটি পূজার অনুরোধ চলছে। সেটি সম্পন্ন বা বাতিল না হওয়া পর্যন্ত নতুন অনুরোধ পাঠানো যাবে না।",
    "आपका एक पूजा अनुरोध पहले से चल रहा है। उसे पूरा या रद्द करने के बाद ही नया अनुरोध भेजें।",
  ],
  puja_request_cooldown: [
    "New requests are paused for a while because accepted pujas were not paid for. Please try again later.",
    "পুরোহিত গ্রহণ করার পর পেমেন্ট না হওয়ায় নতুন অনুরোধ কিছুক্ষণ বন্ধ আছে। পরে আবার চেষ্টা করুন।",
    "स्वीकृत पूजाओं का भुगतान न होने के कारण नए अनुरोध कुछ समय के लिए रुके हैं। कृपया बाद में कोशिश करें।",
  ],
  purohit_not_found: ["Purohit not found.", "পুরোহিতকে খুঁজে পাওয়া যায়নি।", "पुरोहित नहीं मिले।"],
  purohit_unverified: [
    "This purohit is not verified yet.",
    "এই পুরোহিত এখনও যাচাইকৃত নন।",
    "यह पुरोहित अभी सत्यापित नहीं हैं।",
  ],
  self_booking_forbidden: [
    "You cannot book a puja with your own account.",
    "নিজের অ্যাকাউন্টের সাথে পূজা বুক করা যায় না।",
    "अपने ही खाते से पूजा बुक नहीं की जा सकती।",
  ],
  purohit_offline: OFFLINE_NOW,
  purohit_busy: [
    "This purohit is busy with another puja. Please choose another online purohit.",
    "এই পুরোহিত অন্য পূজায় ব্যস্ত। অনলাইনে থাকা অন্য পুরোহিত বেছে নিন।",
    "यह पुरोहित दूसरी पूजा में व्यस्त हैं। कृपया दूसरे ऑनलाइन पुरोहित चुनें।",
  ],
  puja_unavailable: [
    "This puja is not available right now.",
    "এই পূজাটি এখন উপলব্ধ নয়।",
    "यह पूजा अभी उपलब्ध नहीं है।",
  ],
  booking_not_found: ["Booking not found.", "বুকিংটি খুঁজে পাওয়া যায়নি।", "बुकिंग नहीं मिली।"],
  access_denied: NO_ACCESS,
  invalid_booking_state: [
    "This request has expired or was cancelled.",
    "এই অনুরোধের সময় শেষ হয়েছে বা এটি বাতিল হয়েছে।",
    "यह अनुरोध समाप्त या रद्द हो चुका है।",
  ],
  payment_window_closed: [
    "The payment time for this puja has ended or the request was cancelled.",
    "এই পূজার পেমেন্টের সময়সীমা শেষ হয়েছে বা অনুরোধ বাতিল হয়েছে।",
    "इस पूजा के भुगतान का समय समाप्त हो गया है या अनुरोध रद्द हो चुका है।",
  ],
  insufficient_balance: [
    "Your wallet balance is not enough. Please recharge or pay by UPI / card.",
    "ওয়ালেটে পর্যাপ্ত কয়েন নেই। রিচার্জ করুন বা UPI / কার্ড দিয়ে পেমেন্ট করুন।",
    "वॉलेट में पर्याप्त कॉइन नहीं हैं। रिचार्ज करें या UPI / कार्ड से भुगतान करें।",
  ],
  payments_unavailable: PAYMENT_UNAVAILABLE,
  payment_order_failed: PAYMENT_UNAVAILABLE,
  payment_fetch_failed: PAYMENT_NOT_CONFIRMED,
  payment_not_captured: PAYMENT_NOT_CONFIRMED,
  order_mismatch: PAYMENT_NOT_CONFIRMED,
  amount_mismatch: PAYMENT_NOT_CONFIRMED,
  invalid_signature: PAYMENT_NOT_CONFIRMED,
  payment_not_paid: [
    "Complete the payment before entering the live room.",
    "লাইভ রুমে ঢোকার আগে পেমেন্ট সম্পূর্ণ করুন।",
    "लाइव रूम में जाने से पहले भुगतान पूरा करें।",
  ],
  payment_required: [
    "Complete the payment before entering the live room.",
    "লাইভ রুমে ঢোকার আগে পেমেন্ট সম্পূর্ণ করুন।",
    "लाइव रूम में जाने से पहले भुगतान पूरा करें।",
  ],
  puja_cancelled: [
    "This puja was cancelled. If you paid, the full amount has been refunded.",
    "এই পূজা বাতিল হয়েছে। টাকা দিয়ে থাকলে সম্পূর্ণ রিফান্ড করা হয়েছে।",
    "यह पूजा रद्द हो गई है। यदि भुगतान किया था तो पूरा पैसा वापस कर दिया गया है।",
  ],
  puja_expired: PUJA_OVER,
  puja_completed: PUJA_OVER,
};

/**
 * The server searches the names as saved (Bengali and English). A search typed in Hindi is
 * turned into the saved Bengali name of the matching ready-made puja.
 */
export function pujaSearchTerm(query: string): string {
  const text = same(query);
  if (!/[\u0900-\u097F]/.test(text)) return query.trim();
  return TEMPLATES.find((x) => same(x.hi).includes(text))?.bn ?? query.trim();
}

/** Length, fee and samagri the ready-made pujas start with, in the order of TEMPLATES. */
const TEMPLATE_DEFAULTS: Array<{ minutes: number; price: number; samagri: string[] }> = [
  { minutes: 60, price: 501, samagri: ["গঙ্গাজল", "কাঁচা দুধ", "দই", "খাঁটি ঘি", "মধু", "বাতাসা", "বেলপাতা (১০৮টি)", "ধুতুরা ফুল", "শ্বেত চন্দন", "কর্পূর"] },
  { minutes: 75, price: 701, samagri: ["শালগ্রাম শিলা/ছবি", "পঞ্চামৃত", "সিরনি নৈবেদ্য", "তুলসীপাতা", "কলাপাতা", "পানের খিলি", "সুপারি", "হরিতকী", "ধূপ-প্রদীপ"] },
  { minutes: 90, price: 1100, samagri: ["মঙ্গল ঘট", "আম্রপল্লব", "নারিকেল", "পঞ্চশস্য", "যজ্ঞের সমিধ", "ঘি", "হলুদ সুতো", "স্বস্তিক সিঁদুর", "পঞ্চরত্ন"] },
  { minutes: 45, price: 551, samagri: ["রুদ্রাক্ষ মালা", "গঙ্গাজল", "তিল ও যব", "ঘৃত প্রদীপ", "বেলপাতা", "শ্বেত চন্দন", "সাদা ফুল", "মিষ্টি প্রসাদ"] },
  { minutes: 60, price: 801, samagri: ["নবগ্রহ সমিধ কাষ্ঠ", "তিল-ঘি", "হবন কুণ্ড/তামার থালা", "নয় রঙের ফুল", "নয়টি সুপারি", "জব", "লোবান", "কর্পূর"] },
  { minutes: 45, price: 501, samagri: ["লক্ষ্মী-গণেশ প্রতিমা/ছবি", "পদ্মফুল/গোলাপ", "ধূপ-দীপ", "পঞ্চ ফল", "মিষ্টান্ন নৈবেদ্য", "রৌপ্য/তামার মুদ্রা", "সিঁদুর", "ধনে ও চাল"] },
];

/** The ready-made pujas as a purohit sees them in the puja form. */
export function readyMadePujas(language: AstrologyLanguage) {
  return TEMPLATE_DEFAULTS.map(({ minutes, price, samagri }, i) => ({
    name: pick(language, TEMPLATES[i].en, TEMPLATES[i].bn, TEMPLATES[i].hi),
    description: pick(language, TEMPLATES[i].descEn, TEMPLATES[i].descBn, TEMPLATES[i].descHi),
    minutes,
    price,
    samagri: pujaSamagri(samagri.join(", "), language),
  }));
}

/**
 * Turns what the form shows back into the form that is saved. Ready-made wording goes back to
 * Bengali, which is what every other screen translates from; anything else is saved as typed.
 */
export function savedPujaText(
  shown: { name: string; description: string; samagri: string },
  language: AstrologyLanguage,
) {
  const name = TEMPLATES.find(
    (x) => same(pick(language, x.en, x.bn, x.hi)) === same(shown.name),
  );
  const description = TEMPLATES.find(
    (x) => same(pick(language, x.descEn, x.descBn, x.descHi)) === same(shown.description),
  );
  const samagri = shown.samagri
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const hit = Object.entries(SAMAGRI).find(
        ([bn, [en, hi]]) => same(pick(language, en, bn, hi)) === same(item),
      );
      return hit ? hit[0] : item;
    });
  return {
    name: name ? `${name.bn} (${name.en})` : shown.name.trim(),
    description: description ? description.descBn : shown.description.trim(),
    samagri: samagri.join(", "),
  };
}
