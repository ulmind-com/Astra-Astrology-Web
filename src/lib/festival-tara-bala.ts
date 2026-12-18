export const RASHI_NAMES_TRI = [
  { en: "Aries (Mesha)", bn: "মেষ রাশি", hi: "मेष राशि" },
  { en: "Taurus (Vrishabha)", bn: "বৃষ রাশি", hi: "वृषभ राशि" },
  { en: "Gemini (Mithuna)", bn: "মিথুন রাশি", hi: "मिथुन राशि" },
  { en: "Cancer (Karkata)", bn: "কর্কট রাশি", hi: "कर्क राशि" },
  { en: "Leo (Simha)", bn: "সিংহ রাশি", hi: "सिंह राशि" },
  { en: "Virgo (Kanya)", bn: "কন্যা রাশি", hi: "कन्या राशि" },
  { en: "Libra (Tula)", bn: "তুলা রাশি", hi: "तुला राशि" },
  { en: "Scorpio (Vrishchika)", bn: "বৃশ্চিক রাশি", hi: "वृश्चिक राशि" },
  { en: "Sagittarius (Dhanu)", bn: "ধনু রাশি", hi: "धनु राशि" },
  { en: "Capricorn (Makara)", bn: "মকর রাশি", hi: "मकर राशि" },
  { en: "Aquarius (Kumbha)", bn: "কুম্ভ রাশি", hi: "कुंभ राशि" },
  { en: "Pisces (Meena)", bn: "মীন রাশি", hi: "मीन राशि" },
] as const;

export const NAKSHATRA_NAMES_TRI = [
  { en: "Ashwini", bn: "অশ্বিনী", hi: "अश्विनी" },
  { en: "Bharani", bn: "ভরণী", hi: "भरणी" },
  { en: "Krittika", bn: "কৃত্তিকা", hi: "कृत्तिका" },
  { en: "Rohini", bn: "রোহিণী", hi: "रोहिणी" },
  { en: "Mrigashira", bn: "মৃগশিরা", hi: "मृगशिरा" },
  { en: "Ardra", bn: "আর্দ্রা", hi: "आर्द्रा" },
  { en: "Punarvasu", bn: "পুনর্বসু", hi: "पुनर्वसु" },
  { en: "Pushya", bn: "পুষ্যা", hi: "पुष्य" },
  { en: "Ashlesha", bn: "অশ্লেষা", hi: "आश्लेषा" },
  { en: "Magha", bn: "মঘা", hi: "मघा" },
  { en: "Purva Phalguni", bn: "পূর্বফাল্গুনী", hi: "पूर्व फाल्गुनी" },
  { en: "Uttara Phalguni", bn: "উত্তরফাল্গুনী", hi: "उत्तर फाल्गुनी" },
  { en: "Hasta", bn: "হস্তা", hi: "हस्त" },
  { en: "Chitra", bn: "চিত্রা", hi: "चित्रा" },
  { en: "Swati", bn: "স্বাতী", hi: "स्वाती" },
  { en: "Vishakha", bn: "বিশাখা", hi: "विशाखा" },
  { en: "Anuradha", bn: "অনুরাধা", hi: "अनुराधा" },
  { en: "Jyeshtha", bn: "জ্যেষ্ঠা", hi: "ज्येष्ठा" },
  { en: "Mula", bn: "মূলা", hi: "मूल" },
  { en: "Purva Ashadha", bn: "পূর্বাষাঢ়া", hi: "पूर्वाषाढ़ा" },
  { en: "Uttara Ashadha", bn: "উত্তরাষাঢ়া", hi: "उत्तराषाढ़ा" },
  { en: "Shravana", bn: "শ্রবণা", hi: "श्रवण" },
  { en: "Dhanishta", bn: "ধনিষ্ঠা", hi: "धनिष्ठा" },
  { en: "Shatabhisha", bn: "শতভিষা", hi: "शतभिषा" },
  { en: "Purva Bhadrapada", bn: "পূর্বভাদ্রপদ", hi: "पूर्व भाद्रपद" },
  { en: "Uttara Bhadrapada", bn: "উত্তরভাদ্রপদ", hi: "उत्तर भाद्रपद" },
  { en: "Revati", bn: "রেবতী", hi: "रेवती" },
] as const;

export const BENGALI_FESTIVAL_IDS = new Set<string>([
  "pohela-boishakh",
  "nil-shashthi",
  "charak-puja",
  "jamai-shashthi",
  "jagannath-rath-yatra",
  "vipattarini-vrat",
  "vipattarini-vrat-2",
  "mahalaya",
  "maha-sashthi",
  "maha-saptami",
  "durga-puja",
  "maha-navami",
  "dussehra-vijayadashami",
  "kojagari-lakshmi-puja",
  "kali-puja",
  "bhai-dooj",
]);

const TARA_NAMES = [
  { en: "Janma", bn: "জন্ম তারা", hi: "जन्म तारा", good: false },
  { en: "Sampat", bn: "সম্পৎ তারা", hi: "संपत् तारा", good: true },
  { en: "Vipat", bn: "বিপৎ তারা", hi: "विपत् तारा", good: false },
  { en: "Kshema", bn: "ক্ষেম তারা", hi: "क्षेम तारा", good: true },
  { en: "Pratyari", bn: "প্রত্যরি তারা", hi: "प्रत्यरि तारा", good: false },
  { en: "Sadhana", bn: "সাধনা তারা", hi: "साधना तारा", good: true },
  { en: "Naidhana", bn: "নৈধন তারা", hi: "नैधन तारा", good: false },
  { en: "Mitra", bn: "মিত্র তারা", hi: "मित्र तारा", good: true },
  { en: "Parama Mitra", bn: "পরমমিত্র তারা", hi: "परममित्र तारा", good: true },
] as const;

export interface PersonalTaraBalaTip {
  isAuspicious: boolean;
  badge: string;
  tip: string;
}

/**
 * Computes classical Tarabala & Chandrabala guidance for a festival's prevailing Nakshatra & Moon sign.
 */
export function computePersonalTaraTip(
  festNakIdx: number | undefined,
  festMoonRashiIdx: number | undefined,
  birthNakIdx: number | null,
  birthRashiIdx: number | null,
  lang: "en" | "bn" | "hi",
): PersonalTaraBalaTip | null {
  if (birthNakIdx === null && birthRashiIdx === null) return null;

  const isBn = lang === "bn";
  const isHi = lang === "hi";
  const parts: string[] = [];
  let isAuspicious = true;

  if (birthNakIdx !== null && festNakIdx !== undefined) {
    const taraSlot = (festNakIdx - birthNakIdx + 27) % 9;
    const tInfo = TARA_NAMES[taraSlot];
    if (!tInfo.good) isAuspicious = false;
    const tName = tInfo[lang];
    parts.push(
      tInfo.good
        ? isBn
          ? `${tName} (শুভ তারা: দান, সঙ্কল্প ও পূজায় দ্বিগুণ ফল)`
          : isHi
          ? `${tName} (शुभ तारा: पूजा व संकल्प हेतु उत्तम फल)`
          : `${tName} (Auspicious Tara: Ideal for Puja & Sankalpa)`
        : isBn
        ? `${tName} (সাবধানতা: শান্ত হয়ে ইষ্টমন্ত্র ও গায়ত্রী জপ করুন)`
        : isHi
        ? `${tName} (सावधानी: शांति व मंत्र जाप के साथ व्रत करें)`
        : `${tName} (Caution Tara: Perform calm prayer & Mantra Japa)`,
    );
  }

  if (birthRashiIdx !== null && festMoonRashiIdx !== undefined) {
    const chandraHouse = ((festMoonRashiIdx - birthRashiIdx + 12) % 12) + 1;
    const is8th = chandraHouse === 8;
    const isCautionHouse = chandraHouse === 4 || chandraHouse === 8 || chandraHouse === 12;
    if (isCautionHouse) isAuspicious = false;
    const houseNote = is8th
      ? isBn
        ? `চন্দ্রাষ্টম (${chandraHouse}ম চন্দ্র — বিতর্ক এড়িয়ে শিব-জল অর্পণ করুন)`
        : isHi
        ? `चंद्राष्टम (${chandraHouse}वां चंद्र — विवाद टालें व शिव अभिषेक करें)`
        : `Chandrashtama (${chandraHouse}th Moon — avoid disputes, offer Shiva Jala)`
      : isCautionHouse
      ? isBn
        ? `চন্দ্রবল ${chandraHouse}ম (শান্তচিত্তে ব্রত ও দান করুন)`
        : isHi
        ? `चंद्रबल ${chandraHouse}वां (धैर्यपूर्वक पूजा-दान करें)`
        : `Moon ${chandraHouse}th (Practice mindful prayer & charity)`
      : isBn
      ? `শুভ চন্দ্রবল (${chandraHouse}ম স্থানে)`
      : isHi
      ? `शुभ चंद्रबल (${chandraHouse}वां भाव)`
      : `Shubha Chandra Bala (${chandraHouse}th house)`;
    parts.push(houseNote);
  }

  if (parts.length === 0) return null;
  const badge = isAuspicious
    ? isBn ? "আপনার জন্য শুভ যোগ" : isHi ? "आपके लिए शुभ" : "Auspicious For You"
    : isBn ? "ব্যক্তিগত সতর্কতা" : isHi ? "व्यक्तिगत सावधानी" : "Personal Caution";

  return { isAuspicious, badge, tip: parts.join(" · ") };
}
