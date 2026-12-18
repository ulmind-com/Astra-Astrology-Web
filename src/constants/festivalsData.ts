/**
 * Authentic Vedic Festivals Calendar Master Data (2025 - 2029)
 * Precomputed directly using Drik Ganita Ephemeris (Lahiri Ayanamsha, Kolkata IST)
 * Zero dependency, instant offline fallback, accurate Adhika Masa & Vyapti dates.
 */

export type StaticFestivalCategory =
  | "major"
  | "vrat"
  | "jayanti"
  | "ekadashi"
  | "pradosh"
  | "sankranti"
  | "purnima"
  | "amavasya"
  | "eclipse";

export interface StaticFestivalItem {
  id: string;
  name: Record<string, string>;
  dateStr: string;
  date: Record<string, string>;
  dayOfWeek: Record<string, string>;
  tithi: Record<string, string>;
  tithi_window?: string;
  category: StaticFestivalCategory;
  badge: Record<string, string>;
  accentColor: string;
  muhurat: Record<string, string>;
  parana?: Record<string, string>;
  hindu_month?: Record<string, string>;
  samvat_info?: string;
  nakshatra?: Record<string, string>;
  nakshatra_index?: number;
  moon_rashi_index?: number;
  calculation_basis?: string;
  remedy?: Record<string, string>;
  caution?: Record<string, string>;
  is_adhika?: boolean;
  shloka: string;
  desc: Record<string, string>;
  rituals: Record<string, string[]>;
}

export const VEDIC_FESTIVALS_BY_YEAR: Record<number, StaticFestivalItem[]> = {
  "2025": [
    {
      "id": "makar-sankranti",
      "name": {
        "en": "Makar Sankranti (Pongal)",
        "bn": "মকর সংক্রান্তি (পৌষ পার্বণ)",
        "hi": "मकर संक्रांति"
      },
      "dateStr": "2025-01-14",
      "date": {
        "en": "January 14, 2025",
        "bn": "১৪ জানুয়ারি, ২০২৫",
        "hi": "१४ जनवरी २०२५"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Solar Ingress into Capricorn (Uttarayan)",
        "bn": "সূর্যের মকর রাশিতে উত্তরায়ণ প্রবেশ",
        "hi": "सूर्य का मकर राशि में उत्तरायण प्रवेश"
      },
      "tithi_window": "Sankranti: 8:55 AM",
      "category": "major",
      "badge": {
        "en": "Harvest & Solar",
        "bn": "সূর্য সংক্রান্তি",
        "hi": "सौर पर्व"
      },
      "accentColor": "#F59E0B",
      "muhurat": {
        "en": "Punya Kaal: 8:55 AM – 5:12 PM (Ingress 8:55 AM)",
        "bn": "পুণ্যকাল: 8:55 AM – 5:12 PM (সংক্রান্তি 8:55 AM)",
        "hi": "पुण्य काल: 8:55 AM – 5:12 PM (संक्रांति 8:55 AM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Pausha",
        "bn": "পৌষ",
        "hi": "पौष"
      },
      "samvat_info": "Vikram Samvat 2081 · Shaka 1946 · বঙ্গাব্দ 1431",
      "nakshatra": {
        "en": "Punarvasu",
        "bn": "পুনর্বসু",
        "hi": "पुनर्वसु"
      },
      "nakshatra_index": 6,
      "moon_rashi_index": 3,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Lal Kitab & Sutra Remedy: Offer copper-vessel Surya Arghya with red sandalwood and donate black sesame + jaggery to elders.",
        "bn": "সিদ্ধ সূত্র ও লাল কিতাব উপায়: তামার পাত্রে সূর্যার্ঘ্য ও কালো তিল-গুড় দান সূর্য ও শনি দোষ প্রশমন করে।",
        "hi": "सिद्ध सूत्र व लाल किताब उपाय: तांबे के लोटे से सूर्य अर्घ्य व काले तिल-गुड़ का दान सूर्य-शनि दोष शांत करता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ सूर्याय नमः आदित्याय विद्महे प्रभाकराय धीमहि ॥",
      "desc": {
        "en": "Sacred solar ingress into Makara (Capricorn) marking Uttarayan, the auspicious northern journey of the Sun. Celebrated with holy river dips, charity of sesame (til) & jaggery, and harvest feasts.",
        "bn": "সূর্যদেবের মকর রাশিতে উত্তরায়ণ গমন। পুণ্যস্নান, তিল-গুড় দান, পৌষ পার্বণের নতুন ধানের পিঠেপুলি উৎসব এবং শুভ সূচনা।",
        "hi": "सूर्यदेव का मकर राशि में प्रवेश और उत्तरायण का शुभारंभ। गंगा स्नान, तिल-गुड़ दान और नव अन्न का पावन उत्सव।"
      },
      "rituals": {
        "en": [
          "Holy bath at dawn with sesame seeds in water",
          "Surya Arghya in a copper Kalash facing East",
          "Donate Til, jaggery, khichdi, and warm clothes",
          "Share sesame-jaggery sweets for goodwill"
        ],
        "bn": [
          "প্রাতঃকালে স্নানের জলে কালো তিল মিশিয়ে পুণ্যস্নান",
          "তামার পাত্রে রক্তচন্দন ও লাল ফুল দিয়ে সূর্যার্ঘ্য",
          "তিল, গুড়, খিচুড়ি ও শীতবস্ত্র দান",
          "পৌষ পার্বণের পিঠেপুলি ও তিলকুট ভক্ষণ"
        ],
        "hi": [
          "प्रातः जल में तिल डालकर पवित्र स्नान",
          "तांबे के पात्र में रोली व लाल पुष्प डालकर सूर्य को अर्घ्य",
          "तिल, गुड़, खिचड़ी व ऊनी वस्त्रों का दान",
          "तिल-गुड़ प्रसाद का वितरण"
        ]
      }
    },
    {
      "id": "vasant-panchami",
      "name": {
        "en": "Saraswati Puja (Vasant Panchami)",
        "bn": "সরস্বতী পূজা (বসন্ত পঞ্চমী)",
        "hi": "सरस्वती पूजा (बसंत पंचमी)"
      },
      "dateStr": "2025-02-02",
      "date": {
        "en": "February 2, 2025",
        "bn": "২ ফেব্রুয়ারি, ২০২৫",
        "hi": "२ फ़रवरी २०२५"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Magha Shukla Panchami",
        "bn": "মাঘ শুক্ল পঞ্চমী",
        "hi": "माघ शुक्ल पंचमी"
      },
      "tithi_window": "9:14 AM – 6:53 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wisdom & Arts",
        "bn": "বিদ্যা ও কলা",
        "hi": "विद्या व ज्ञान"
      },
      "accentColor": "#EAB308",
      "muhurat": {
        "en": "Madhyahna Puja: 10:43 AM – 12:57 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:43 AM – 12:57 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:43 AM – 12:57 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2081 · Shaka 1946 · বঙ্গাব্দ 1431",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Budha & Guru Strength (Sutra): Keep North-East study desk bright & clean; offer yellow flowers for focus and speech clarity.",
        "bn": "বুধ ও বৃহস্পতি বলবর্ধক উপায়: ঈশান কোণে পড়ার টেবিল পরিষ্কার রেখে মা সরস্বতীকে পলাশ ও হলুদ ফুল নিবেদন করুন।",
        "hi": "बुध व गुरु बल उपाय: ईशान कोण में अध्ययन कक्ष स्वच्छ रखकर मां सरस्वती को पीले पुष्प अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ ऐं सरस्वत्यै नमः । या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता ॥",
      "desc": {
        "en": "Adoration of Goddess Saraswati, divine embodiment of wisdom, music, arts, and speech. Marks the arrival of Spring and Vidyarambha (Haathe-khori) for young learners.",
        "bn": "জ্ঞান, বিদ্যা, সুর ও শিল্পের দেবী মা সরস্বতীর মহতী আরাধনা। বসন্ত ঋতুর আবাহন ও শিশুদের বিদ্যারম্ভ বা হাতেখড়ির পুণ্য তিথি।",
        "hi": "विद्या, बुद्धि, वाणी और संगीत की अधिष्ठात्री मां सरस्वती का पावन आविर्भाव दिवस। विद्यारंभ संस्कार और पीले वस्त्र धारण का विधान।"
      },
      "rituals": {
        "en": [
          "Wear yellow or white sattvic garments",
          "Offer marigold, Palash blooms, and Ber fruit",
          "Bless books, pens, and musical instruments at the altar",
          "Initiate Haathe-khori for young children"
        ],
        "bn": [
          "হলুদ বা শ্বেত বসন পরিধান করে মাতৃবন্দনা",
          "পলাশ ফুল, গাঁদা ও কুল ফল নিবেদন করে পুষ্পাঞ্জলি",
          "বই, খাতা, কলম ও বাদ্যযন্ত্র দেবীর চরণে স্থাপন",
          "শিশুদের শুভ হাতেখড়ি অনুষ্ঠান"
        ],
        "hi": [
          "पीले या श्वेत वस्त्र पहनकर देवी सरस्वती का पूजन",
          "पीले गेंदे के पुष्प, पलाश व बेर अर्पित करें",
          "पुस्तकें, कलम व वाद्य यंत्रों का पूजन",
          "बच्चों का विद्यारंभ संस्कार करें"
        ]
      }
    },
    {
      "id": "maha-shivaratri",
      "name": {
        "en": "Maha Shivaratri",
        "bn": "মহা শিবরাত্রি",
        "hi": "महाशिवरात्रि"
      },
      "dateStr": "2025-02-26",
      "date": {
        "en": "February 26, 2025",
        "bn": "২৬ ফেব্রুয়ারি, ২০২৫",
        "hi": "२६ फ़रवरी २०२५"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Krishna Chaturdashi (Nishita Kaal)",
        "bn": "কৃষ্ণ চতুর্দশী (নিশীথ কাল)",
        "hi": "कृष्ण चतुर्दशी (निशीथ काल)"
      },
      "tithi_window": "11:08 AM – 8:55 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Supreme Vrat",
        "bn": "মহাব্রত",
        "hi": "महाव्रत"
      },
      "accentColor": "#6366F1",
      "muhurat": {
        "en": "Nishita Kaal: 11:25 PM – 12:13 AM (+1d)",
        "bn": "নিশীথ কাল পূজা: 11:25 PM – 12:13 AM (+1d)",
        "hi": "निशीथ काल पूजा: 11:25 PM – 12:13 AM (+1d)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2081 · Shaka 1946 · বঙ্গাব্দ 1431",
      "nakshatra": {
        "en": "Dhanishta",
        "bn": "ধনিষ্ঠা",
        "hi": "धनिष्ठा"
      },
      "nakshatra_index": 22,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon, Rahu & Saturn Shield (Sutra #441): Offer raw milk + water on Shivling with 3-leaf Belpatra and chant Om Namah Shivaya 108x.",
        "bn": "চন্দ্র, রাহু ও শনি শান্তি (সূত্র #৪৪১): শিবলিঙ্গে কাঁচা দুধ-জল ও অখণ্ড বেলপাতা অর্পণ করে ১০৮ বার 'ওঁ নমঃ শিবায়' জপ করুন।",
        "hi": "चंद्र, राहु व शनि शांति (सूत्र #441): शिवलिंग पर कच्चा दूध-जल व अखंड बेलपत्र चढ़ाकर 'ॐ नमः शिवाय' की 1 माला जपें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥",
      "desc": {
        "en": "Cosmic night of Lord Shiva and Mata Parvati's sacred union. Observed with fasting, four-prahara Rudrabhishek, and Maha Mrityunjaya chanting during Nishita Kaal.",
        "bn": "দেবাদিদেব মহাদেব ও মা পার্বতীর দিব্য মিলন রাত্রি। অহোরাত্র উপবাস, চার প্রহরে শিবলিঙ্গে পঞ্চামৃত অভিষেক ও মহামৃত্যুঞ্জয় জপ।",
        "hi": "देवाधिदेव महादेव और माता पार्वती के दिव्य विवाह की परम पावन महारात्रि। निर्जला व्रत, चारों प्रहर रुद्राभिषेक एवं महामृत्युंजय मंत्र जप।"
      },
      "rituals": {
        "en": [
          "Observe Nirjala or Phalahar fast across day and night",
          "Perform 4-Prahara Shivling Abhishek (Milk, Curd, Ghee, Honey, Ganga jal)",
          "Offer unbroken 3-leaf Belpatra and white sandalwood",
          "Chant Maha Mrityunjaya Mantra in Nishita Kaal"
        ],
        "bn": [
          "দিন-রাত্রি নির্জলা বা ফলাহার ব্রত পালন",
          "চার প্রহরে দুধ, দধি, ঘৃত, মধু ও গঙ্গাজলে অভিষেক",
          "অখণ্ড ত্রিপত্র বেলপাতা, ধুতরো ও শ্বেতচন্দন অর্পণ",
          "নিশীথ কালে রুদ্রাভিষেক ও মহামৃত্যুঞ্জয় জপ"
        ],
        "hi": [
          "अहोरात्र निर्जला अथवा फलाहार व्रत का संकल्प",
          "चारों प्रहर शिवलिंग का पंचामृत से अभिषेक",
          "अखंड बिल्वपत्र, भस्म व श्वेत चंदन अर्पण",
          "निशीथ काल में महामृत्युंजय जप व आरती"
        ]
      }
    },
    {
      "id": "holi",
      "name": {
        "en": "Holi & Dol Yatra",
        "bn": "দোলযাত্রা ও হোলি (রঙোৎসব)",
        "hi": "होली एवं धुलेंडी"
      },
      "dateStr": "2025-03-14",
      "date": {
        "en": "March 14, 2025",
        "bn": "১৪ মার্চ, ২০২৫",
        "hi": "१४ मार्च २०२५"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Phalguna Purnima",
        "bn": "ফাল্গুনী পূর্ণিমা",
        "hi": "फाल्गुन पूर्णिमा"
      },
      "tithi_window": "10:36 AM – 12:24 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Festival of Colors",
        "bn": "রঙের মহোৎসব",
        "hi": "रंगोत्सव"
      },
      "accentColor": "#EC4899",
      "muhurat": {
        "en": "Auspicious Morning: 5:46 AM – 8:46 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:46 AM – 8:46 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:46 AM – 8:46 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2081 · Shaka 1946 · বঙ্গাব্দ 1431",
      "nakshatra": {
        "en": "Purva Phalguni",
        "bn": "পূর্বফল্গুনী",
        "hi": "पूर्व फाल्गुनी"
      },
      "nakshatra_index": 10,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Chandra & Mangal Harmony (Siddh Sutra): Light camphor & offer coconut in Holika fire for mental clarity and obstacle removal.",
        "bn": "সিদ্ধ সূত্র উপায়: হোলিকা অগ্নিতে কর্পূর ও নারকেল আহুতি দিয়ে পূর্ণিমার চন্দ্রকে পায়েস অর্পণ করলে মানসিক অস্থিরতা দূর হয়।",
        "hi": "सिद्ध सूत्र उपाय: होलिका अग्नि में कपूर व नारियल अर्पित कर पूर्णिमा की चंद्र-कृपा से मानसिक शांति प्राप्त होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ राधे राधे गोविन्द गोविन्द राधे । वन्दे वृन्दावनचरं वन्दे गोपीमनोहरम् ॥",
      "desc": {
        "en": "Celebration of divine love of Sri Radha-Krishna (Dolotsav), Holika Dahan on the previous evening avoiding Bhadra, and joyous spring colors.",
        "bn": "শ্রীশ্রী রাধাকৃষ্ণের দোলপূর্ণিমা মহোৎসব। অশুভ শক্তির বিনাশে আগের সন্ধ্যায় ভদ্রামুক্ত কালে চাঁচর/হোলিকা দহন ও পরদিন আবির উৎসব।",
        "hi": "भक्त प्रह्लाद की भक्ति की विजय, भद्रा-रहित प्रदोष में होलिका दहन और अगले दिन राधा-कृष्ण का पावन रंगोत्सव।"
      },
      "rituals": {
        "en": [
          "Perform Holika Dahan on the preceding evening outside Bhadra Kaal",
          "Offer first organic Abir at the feet of Sri Radha-Krishna",
          "Play respectfully with herbal colors and flower petals",
          "Share sweets and seek blessings of elders"
        ],
        "bn": [
          "পূর্ব সন্ধ্যায় ভদ্রা কাল এড়িয়ে হোলিকা দহন বা চাঁচর",
          "রাধাকৃষ্ণের চরণে পবিত্র আবির ও দোল নিবেদন",
          "ভেষজ আবির ও ফুলে প্রীতি বিনিময়",
          "মালপোয়া ও মিষ্টি বিতরণ করে গুরুজনদের প্রণাম"
        ],
        "hi": [
          "पूर्व संध्या में भद्रा त्यागकर होलिका दहन पूजन",
          "राधा-कृष्ण को प्रथम अबीर-गुलाल अर्पित करें",
          "हर्बल गुलाल से सौहार्दपूर्ण होली खेलें",
          "गुझिया व ठंडाई का पारंपरिक प्रसाद बांटें"
        ]
      }
    },
    {
      "id": "chaitra-navratri",
      "name": {
        "en": "Chaitra Navratri, Ugadi & Gudi Padwa",
        "bn": "বাসন্তী নবরাত্রি ও হিন্দু নবসংবৎসর",
        "hi": "चैत्र नवरात्रि, गुड़ी पड़वा एवं नवसंवत्सर"
      },
      "dateStr": "2025-03-30",
      "date": {
        "en": "March 30, 2025",
        "bn": "৩০ মার্চ, ২০২৫",
        "hi": "३० मार्च २०२५"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Pratipada",
        "bn": "চৈত্র শুক্লা প্রতিপদ",
        "hi": "चैत्र शुक्ल प्रतिपदा"
      },
      "tithi_window": "4:27 PM – 12:49 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vedic New Year",
        "bn": "নব সংবৎসর",
        "hi": "नव संवत्सर"
      },
      "accentColor": "#F97316",
      "muhurat": {
        "en": "Auspicious Morning: 5:30 AM – 8:30 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:30 AM – 8:30 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:30 AM – 8:30 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1431",
      "nakshatra": {
        "en": "Revati",
        "bn": "রেবতী",
        "hi": "रेवती"
      },
      "nakshatra_index": 26,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Lagna & New Year Sankalp: Consume neem leaves + mishri at dawn (Ugadi/Gudi Padwa) and keep North-East sacred corner lit.",
        "bn": "নববর্ষ উপায়: প্রাতঃকালে নিমপাতা-মিশ্রি গ্রহণ ও ঈশান কোণে ঘটস্থাপন বছরভর আরোগ্য ও সুরক্ষা দেয়।",
        "hi": "नववर्ष उपाय: प्रातः नीम की कोंपलें व मिश्री ग्रहण कर ईशान कोण में घटस्थापना करने से वर्षभर आरोग्य रहता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ प्रथमं शैलपुत्री च द्वितीयं ब्रह्मचारिणी । तृतीयं चन्द्रघण्टेति कूष्माण्डेति चतुर्थकम् ॥",
      "desc": {
        "en": "Dawn of the Hindu Lunisolar New Year (Vikram Samvat & Shaka Samvat) and first day of 9-night Navadurga worship with Kalash Ghatasthapana.",
        "bn": "হিন্দু নব-সংবৎসরের শুভ সূচনা এবং মা দুর্গার নয় রূপের বাসন্তী নবরাত্রি আরাধনা। ঘটস্থাপন ও চণ্ডীপাঠের নয় পবিত্র দিন।",
        "hi": "हिंदू नव संवत्सर (विक्रम संवत) का शुभारंभ एवं शक्ति स्वरूपा मां दुर्गा की घटस्थापना सहित नौ दिवसीय उपासना।"
      },
      "rituals": {
        "en": [
          "Establish Kalash (Ghatasthapana) after morning bath",
          "Light unbroken Akhand Jyoti for 9 nights",
          "Recite Durga Saptashati / Chandi Path daily",
          "Maintain sattvic fasting diet"
        ],
        "bn": [
          "প্রাতঃস্নানের পর ঘটস্থাপন ও নবপত্রিকা পূজা",
          "নয় দিন অখণ্ড প্রদীপ প্রজ্জ্বলন",
          "দৈনিক শ্রীশ্রী চণ্ডীপাঠ ও নবদুর্গা বন্দনা",
          "সাত্ত্বিক নিরামিষ ব্রত পালন"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "नौ दिनों तक अखंड ज्योति प्रज्वलित रखें",
          "प्रतिदिन दुर्गा सप्तशती का पाठ करें",
          "सात्विक फलाहार व्रत रखें"
        ]
      }
    },
    {
      "id": "ram-navami",
      "name": {
        "en": "Sri Ram Navami",
        "bn": "শ্রীরাম নবমী",
        "hi": "श्री राम नवमी"
      },
      "dateStr": "2025-04-06",
      "date": {
        "en": "April 6, 2025",
        "bn": "৬ এপ্রিল, ২০২৫",
        "hi": "६ अप्रैल २०२५"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Navami (Madhyahna)",
        "bn": "চৈত্র শুক্লা নবমী (মধ্যাহ্ন)",
        "hi": "चैत्र शुक्ल नवमी (मध्याह्न)"
      },
      "tithi_window": "7:26 PM – 7:23 PM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Divine Avatar",
        "bn": "অবতার জয়ন্তী",
        "hi": "अवतार जयंती"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Madhyahna Puja: 10:24 AM – 12:54 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:24 AM – 12:54 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:24 AM – 12:54 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1431",
      "nakshatra": {
        "en": "Pushya",
        "bn": "পুষ্যা",
        "hi": "पुष्य"
      },
      "nakshatra_index": 7,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya & Dharma Alignment (Sutra): Recite Sri Rama Raksha Stotra or Sundarkand at noon to stabilize leadership and family peace.",
        "bn": "ধর্ম ও সূর্য বল বৃদ্ধি: মধ্যাহ্নে শ্রীরাম রক্ষা স্তোত্র বা সুন্দরকাণ্ড পাঠ কর্মক্ষেত্রে মর্যাদা ও গৃহে শান্তি আনে।",
        "hi": "सूर्य व धर्म बल उपाय: मध्याह्न में राम रक्षा स्तोत्र या सुंदरकांड पाठ नेतृत्व व पारिवारिक सुख बढ़ाता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ श्री रामचन्द्र कृपालु भजु मन हरण भवभय दारुणम् । नवकञ्ज लोचन कञ्ज मुख करकञ्ज पद कञ्जारुणम् ॥",
      "desc": {
        "en": "Noon birth anniversary of Maryada Purushottam Lord Sri Rama, seventh avatar of Vishnu, marking the auspicious culmination of Chaitra Navratri.",
        "bn": "মর্যাদা পুরুষোত্তম ভগবান শ্রীরামচন্দ্রের অযোধ্যায় মধ্যাহ্নকালে শুভ আবির্ভাব তিথি ও বাসন্তী নবরাত্রির মহাপূর্ণাহুতি।",
        "hi": "मर्यादा पुरुषोत्तम भगवान श्री राम का मध्याह्न काल में प्राकट्य दिवस और चैत्र नवरात्रि हवन-कन्या पूजन।"
      },
      "rituals": {
        "en": [
          "Perform Panchamrit Abhishek of Sri Rama at midday",
          "Recite Rama Raksha Stotra or Sundarkand",
          "Honor 9 young girls in Kanya Pujan",
          "Share Panakam & prasad with devotees"
        ],
        "bn": [
          "মধ্যাহ্নে পঞ্চামৃত ও তুলসীজলে রামলালার অভিষেক",
          "শ্রীরাম রক্ষা স্তোত্র ও সুন্দরকাণ্ড পাঠ",
          "কুমারী পূজা ও অন্নদান",
          "পায়েস ও পঞ্চামৃত প্রসাদ বিতরণ"
        ],
        "hi": [
          "दोपहर 12 बजे पंचामृत अभिषेक व श्रृंगार",
          "राम रक्षा स्तोत्र या सुंदरकांड का पाठ",
          "नौ कन्याओं का पूजन एवं भोजन",
          "पंजीरी व पंचामृत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "hanuman-jayanti",
      "name": {
        "en": "Hanuman Jayanti",
        "bn": "হনুমান জয়ন্তী",
        "hi": "हनुमान जयंती"
      },
      "dateStr": "2025-04-12",
      "date": {
        "en": "April 12, 2025",
        "bn": "১২ এপ্রিল, ২০২৫",
        "hi": "१२ अप्रैल २०२५"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Purnima",
        "bn": "চৈত্র শুক্লা পূর্ণিমা",
        "hi": "चैत्र शुक्ल पूर्णिमा"
      },
      "tithi_window": "3:22 AM – 5:52 AM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Strength & Devotion",
        "bn": "বজরংবলী",
        "hi": "संकटमोचन"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:18 AM – 8:18 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:18 AM – 8:18 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:18 AM – 8:18 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1431",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Manglik Relief (Lal Kitab): Offer jasmine oil + sindoor Chola to Hanumanji and distribute sweet boondi.",
        "bn": "শনি ও মাঙ্গলিক দোষ শান্তি: চামেলি তেল-সিঁদুর অর্পণ করে সুন্দরকাণ্ড বা হনুমান চালিশা পাঠ করুন।",
        "hi": "शनि व मंगल दोष शांति: चमेली तेल व सिंदूर का चोला अर्पित कर सुंदरकांड या हनुमान चालीसा पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ अतुलितबलधामं हेमशैलाभदेहं दनुजवनकृशानुं ज्ञानिनामग्रगण्यम् ॥",
      "desc": {
        "en": "Birth celebration of Lord Hanuman (Sankatmochan), the invincible symbol of courage, selfless service, and protection against Saturn/Mars afflictions.",
        "bn": "সঙ্কটমোচন শ্রীহনুমানের পুণ্য আবির্ভাব তিথি — শনি-মঙ্গল পীড়া নিবারণ এবং অসীম সাহস ও ভক্তির উৎস।",
        "hi": "संकटमोचन श्री हनुमान जी का प्राकट्य उत्सव — शनि व मंगल दोष निवारण तथा अपार बल, बुद्धि व भक्ति का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Chant Hanuman Chalisa & Bajrang Baan at dawn",
          "Offer saffron sindoor, jasmine oil & sweet boondi",
          "Recite Sundarkand chapter of Ramcharitmanas",
          "Distribute prasad and help elders"
        ],
        "bn": [
          "প্রভাতে হনুমান চালিশা ও সুন্দরকাণ্ড পাঠ",
          "সিঁদুর-তেল ও লাড্ডু ভোগ নিবেদন",
          "রামনাম সংকীর্তন",
          "দুঃস্থদের মিষ্টি ও অন্ন দান"
        ],
        "hi": [
          "प्रातः हनुमान चालीसा व सुंदरकांड पाठ",
          "चमेली तेल, सिंदूर व बूंदी के लड्डू का भोग",
          "श्री राम नाम कीर्तन",
          "जरूरतमंदों को प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "nil-shashthi",
      "name": {
        "en": "Nil Shashthi (Nil Puja)",
        "bn": "নীলষষ্ঠী ও নীলপূজা",
        "hi": "नील षष्ठी (बंगाल लोकपर्व)"
      },
      "dateStr": "2025-04-12",
      "date": {
        "en": "April 12, 2025",
        "bn": "১২ এপ্রিল, ২০২৫",
        "hi": "१२ अप्रैल २०२५"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Chaitra Sankranti Purva Dina",
        "bn": "চৈত্র সংক্রান্তির পূর্বদিন (শিব-নীলাবতী ব্রত)",
        "hi": "चैत्र संक्रांति पूर्व दिवस"
      },
      "tithi_window": "5:55 PM – 8:19 PM",
      "category": "vrat",
      "badge": {
        "en": "Children & Shiva Vrat",
        "bn": "সন্তান মঙ্গল ব্রত",
        "hi": "संतान कल्याण व्रत"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Evening Pradosh Puja: 5:55 PM – 8:19 PM",
        "bn": "সন্ধ্যা প্রদোষ নীলপূজা: 5:55 PM – 8:19 PM",
        "hi": "प्रदोष शिव पूजा: 5:55 PM – 8:19 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1431",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shiva & Progeny Shield: Mothers observe fast, light ghee diya on Shivling in evening, and offer Bilva leaves & Sabudana/fruits.",
        "bn": "সন্তান রক্ষা ও চন্দ্র-শনি শান্তি: সন্ধ্যায় শিবলিঙ্গে নীলকণ্ঠ/আকন্দ ফুল, বেলপাতা ও ঘিয়ের প্রদীপ দিয়ে মায়েরা সন্তানের মঙ্গলকামনা করেন।",
        "hi": "संतान रक्षा उपाय: प्रदोष काल में शिवलिंग पर बेलपत्र, आक पुष्प व घी का दीपक अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नीलकण्ठाय शर्वाय विरुपाक्षाय ते नमः ॥",
      "desc": {
        "en": "Beloved Bengali maternal fast observed one day before Chaitra Sankranti/Charak, worshipping Lord Shiva and Nilavati for the health and longevity of children.",
        "bn": "সন্তানের দীর্ঘায়ু ও মঙ্গল কামনায় বাংলার ঘরে ঘরে পালিত মায়েদের পবিত্র নীলষষ্ঠী ব্রত; সারা দিন উপবাস রেখে সন্ধ্যায় শিব-মাথায় জল ঢেলে প্রদীপ জ্বালানো হয়।",
        "hi": "संतान की दीर्घायु व आरोग्य के लिए चैत्र माह के अंत में भगवान शिव व नीलवती की विशेष आराधना।"
      },
      "rituals": {
        "en": [
          "Observe daytime fast for children's wellbeing",
          "Pour Ganges water & milk on Shivling in Pradosh Kaal",
          "Light earthen diya beside Shiva & break fast with non-grain fruit meal"
        ],
        "bn": [
          "সন্তানের মঙ্গলকামনায় নির্জলা বা ফলাহার উপবাস",
          "সন্ধ্যায় শিবলিঙ্গে জল-দুধ ও বেলপাতা অর্পণ করে প্রদীপ জ্বালানো",
          "সাবু, ফল ও মিষ্টান্ন দিয়ে ব্রত ভঙ্গ"
        ],
        "hi": [
          "संतान कल्याण हेतु दिन भर व्रत",
          "प्रदोष काल में शिवलिंग अभिषेक व दीप प्रज्वलन",
          "सात्विक फलाहार से पारण"
        ]
      }
    },
    {
      "id": "charak-puja",
      "name": {
        "en": "Charak Puja & Chaitra Sankranti (Gajan)",
        "bn": "চড়ক পূজা ও চৈত্র সংক্রান্তি (গাজন)",
        "hi": "चड़क पूजा व चैत्र संक्रांति"
      },
      "dateStr": "2025-04-13",
      "date": {
        "en": "April 13, 2025",
        "bn": "১৩ এপ্রিল, ২০২৫",
        "hi": "१३ अप्रैल २०२५"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Last Day of Chaitra (Sankranti)",
        "bn": "চৈত্র সংক্রান্তি ও গাজন সমাপ্তি",
        "hi": "चैत्र माह का अंतिम दिन (संक्रांति)"
      },
      "tithi_window": "5:18 AM – 5:56 PM",
      "category": "major",
      "badge": {
        "en": "Shiva Gajan",
        "bn": "চৈত্র সংক্রান্তি",
        "hi": "चैत्र संक्रांति"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sankranti & Puja Kaal: 5:18 AM – 5:56 PM",
        "bn": "সংক্রান্তি ও চড়ক পূজা: 5:18 AM – 5:56 PM",
        "hi": "पुण्य व गजन काल: 5:18 AM – 5:56 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1431",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 6,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Year-End Karmic Cleansing & Shani Relief: Take Chhatu/Neem-bitter herbs cleanly, donate earthen water pots, and chant Om Namah Shivaya.",
        "bn": "বর্ষশেষের শুদ্ধি ও শনি শান্তি: ছাতু-গুড়, নিম ও তিক্ত শাক সেবন এবং গাজন সন্ন্যাসীদের জল-দান পুরোনো বছর-দোষ কাটায়।",
        "hi": "वर्षांत शुद्धि व शनि शांति: सत्तू-गुड़ व नीम सेवन तथा शिव पूजन से पुरानी नकारात्मकता समाप्त होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । ॐ नमः शिवाय ॥",
      "desc": {
        "en": "Closing day of the Bengali solar year (Chaitra Sankranti) and culmination of Shiva Gajan rituals welcoming the New Year with purification and austerity.",
        "bn": "বাংলা সনের শেষ দিন চৈত্র সংক্রান্তি ও শিবের গাজন-চড়ক উৎসব। পুরাতন বছরের সব গ্লানি দূর করে নববর্ষ বরণের পবিত্র প্রস্তুতি।",
        "hi": "सौर वर्ष का अंतिम दिन व भगवान शिव के गजन-चड़क अनुष्ठान का समापन पर्व।"
      },
      "rituals": {
        "en": [
          "Purify home & sprinkle holy water before New Year",
          "Participate in Shiva Gajan & temple arati",
          "Eat traditional bitter/herbal meal (Panta/Chhatu) & donate water pots"
        ],
        "bn": [
          "ঘরদোর ধুয়ে-মুছে নতুন বছরের জন্য শুদ্ধিকরণ",
          "শিব-মন্দিরে গাজন ও চড়ক পূজা দর্শন",
          "তিক্ত ব্যঞ্জন, ছাতু-গুড় গ্রহণ ও জলদান"
        ],
        "hi": [
          "गृह शुद्धि व नवीन वर्ष का स्वागत",
          "शिव मंदिर में गजन-आरती व दर्शन",
          "पारंपरिक आहार व जल पात्र दान"
        ]
      }
    },
    {
      "id": "pohela-boishakh",
      "name": {
        "en": "Pohela Boishakh & Baisakhi (Mesha Sankranti)",
        "bn": "পয়লা বৈশাখ (শুভ নববর্ষ)",
        "hi": "बैसाखी एवं पोहेला बैसाख (मेष संक्रांति)"
      },
      "dateStr": "2025-04-14",
      "date": {
        "en": "April 14, 2025",
        "bn": "১৪ এপ্রিল, ২০২৫",
        "hi": "१४ अप्रैल २०२५"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Mesha Sankranti / 1st Boishakh",
        "bn": "মেষ সংক্রান্তি / ১লা বৈশাখ",
        "hi": "मेष संक्रांति / वैसाख प्रारंभ"
      },
      "tithi_window": "Sankranti: 3:21 AM",
      "category": "major",
      "badge": {
        "en": "Cultural New Year",
        "bn": "শুভ নববর্ষ",
        "hi": "नववर्ष"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Punya Kaal: 5:17 AM – 5:56 PM (Ingress 3:21 AM)",
        "bn": "পুণ্যকাল: 5:17 AM – 5:56 PM (সংক্রান্তি 3:21 AM)",
        "hi": "पुण्य काल: 5:17 AM – 5:56 PM (संक्रांति 3:21 AM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Swati",
        "bn": "স্বাতী",
        "hi": "स्वाति"
      },
      "nakshatra_index": 14,
      "moon_rashi_index": 6,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Vyapar & Budha-Shukra Boost: Draw Swastika with vermilion on fresh ledger/notebook and feed green fodder or sweets.",
        "bn": "ব্যবসা উন্নতি উপায়: নতুন খাতায় সিঁদুর দিয়ে স্বস্তিক এঁকে গণেশ-লক্ষ্মী বন্দনা অর্থনৈতিক সমৃদ্ধি আনে।",
        "hi": "व्यापार वृद्धि उपाय: नए बहीखाते पर रोली से स्वास्तिक बनाकर गणेश-लक्ष्मी पूजन से स्थिर समृद्धि मिलती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ गं गणपतये नमः । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Bengali New Year (Noboborsho) and Baisakhi following Mesha Sankranti. Traders inaugurate Haalkhata account books with Lakshmi-Ganesh Puja.",
        "bn": "বাঙালির প্রাণের মহোৎসব শুভ নববর্ষ। নতুন লাল খেরোর খাতা বা হালখাতা উন্মোচন, সিদ্ধিদাতা গণেশ ও মা লক্ষ্মীর আরাধনা।",
        "hi": "सौर नववर्ष व वैसाखी पर्व। व्यापारी प्रतिष्ठानों में नवीन बहीखाता पूजन, गणेश-लक्ष्मी अर्चना और सुख-समृद्धि की कामना।"
      },
      "rituals": {
        "en": [
          "Morning elders' blessings and temple darshan",
          "Haalkhata ledger consecration with Swastika",
          "Wear fresh traditional clothes",
          "Exchange festive sweets & greetings"
        ],
        "bn": [
          "প্রভাতে গুরুজনদের প্রণাম ও মন্দির দর্শন",
          "লাল খেরোর খাতায় স্বস্তিক এঁকে হালখাতা পূজা",
          "নতুন বস্ত্র পরিধান",
          "মিষ্টিমুখ ও 'শুভ নববর্ষ' বিনিময়"
        ],
        "hi": [
          "प्रातः बड़ों का आशीर्वाद व मंदिर दर्शन",
          "नवीन बहीखाते पर स्वास्तिक बनाकर पूजन",
          "नए पारंपरिक वस्त्र धारण",
          "मिष्ठान्न वितरण व शुभकामनाएं"
        ]
      }
    },
    {
      "id": "akshaya-tritiya",
      "name": {
        "en": "Akshaya Tritiya",
        "bn": "অক্ষয় তৃতীয়া",
        "hi": "अक्षय तृतीया (आखा तीज)"
      },
      "dateStr": "2025-04-30",
      "date": {
        "en": "April 30, 2025",
        "bn": "৩০ এপ্রিল, ২০২৫",
        "hi": "३० अप्रैल २०२५"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Vaishakha Shukla Tritiya",
        "bn": "বৈশাখ শুক্লা তৃতীয়া",
        "hi": "वैशाख शुक्ल तृतीया"
      },
      "tithi_window": "5:31 PM – 2:12 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Eternal Prosperity",
        "bn": "অক্ষয় সমৃদ্ধি",
        "hi": "अबूझ मुहूर्त"
      },
      "accentColor": "#CA8A04",
      "muhurat": {
        "en": "Auspicious Morning: 5:04 AM – 8:04 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:04 AM – 8:04 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:04 AM – 8:04 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Rohini",
        "bn": "রোহিণী",
        "hi": "रोहिणी"
      },
      "nakshatra_index": 3,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shukra & Guru Abundance (Lal Kitab): Donate cool drinking water pot (Ghada), rice, and barley; keep silver coin cleanly in North vault.",
        "bn": "লক্ষ্মী ও বৃহস্পতি কৃপা: জলভরা মাটির কলসি, চাল ও যব দান এবং উত্তর দিকের আলমারিতে রূপোর কয়েন স্থাপন করুন।",
        "hi": "लक्ष्मी व गुरु कृपा: जल से भरा मिट्टी का घड़ा, चावल व जौ दान करें तथा उत्तर दिशा की तिजोरी में चांदी का सिक्का रखें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते वासुदेवाय । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Unfailing Abujh Muhurat consecrated by Lord Vishnu & Goddess Lakshmi. Charity, new business launches, property purchases, and gold multiply eternally.",
        "bn": "অক্ষয় পুণ্য ও সমৃদ্ধির সর্বশ্রেষ্ঠ তিথি। এই দিনে দান, স্বর্ণ ক্রয় ও নতুন শুভ সূচনা চিরস্থায়ী ফল প্রদান করে।",
        "hi": "अक्षय पुण्य और धन-समृद्धि का सर्वसिद्ध अबूझ मुहूर्त। स्वर्ण खरीद, नवीन व्यापार, दान एवं परशुराम जयंती का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Worship Lord Vishnu & Mahalakshmi at dawn",
          "Buy gold, silver, or sacred utensils",
          "Donate water pots, fans, and food to travelers",
          "Launch auspicious contracts or investments"
        ],
        "bn": [
          "শ্রীবিষ্ণু ও মা লক্ষ্মীর চরণে পদ্ম ও তুলসী অর্পণ",
          "স্বর্ণ বা রৌপ্য অলঙ্কার ক্রয়",
          "জলভরা কলসি, ছাতা ও খাদ্য দান",
          "নতুন ব্যবসা বা গৃহ-সঙ্কল্প শুরু"
        ],
        "hi": [
          "श्री विष्णु-लक्ष्मी पूजन व कनकधारा स्तोत्र पाठ",
          "सोने-चांदी या नए पात्रों का क्रय",
          "जल का घड़ा, पंखा, छाता व अन्न दान",
          "नए कार्य व निवेश का अबूझ मुहूर्त"
        ]
      }
    },
    {
      "id": "vat-savitri",
      "name": {
        "en": "Vat Savitri Vrat & Savitri Amavasya",
        "bn": "সাবিত্রী ব্রত ও বট সাবিত্রী অমাবস্যা",
        "hi": "वट सावित्री व्रत (ज्येष्ठ अमावस्या)"
      },
      "dateStr": "2025-05-26",
      "date": {
        "en": "May 26, 2025",
        "bn": "২৬ মে, ২০২৫",
        "hi": "२६ मई २०२५"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Jyeshtha Amavasya (Savitri Vrat)",
        "bn": "জ্যৈষ্ঠ কৃষ্ণা চতুর্দশী-অমাবস্যা (সাবিত্রী ব্রত)",
        "hi": "ज्येष्ठ कृष्ण अमावस्या (वट सावित्री)"
      },
      "tithi_window": "12:12 PM – 8:32 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Marital Longevity",
        "bn": "সাবিত্রী ব্রত",
        "hi": "वट सावित्री"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:53 PM – 3:34 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:53 PM – 3:34 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:53 PM – 3:34 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Krittika",
        "bn": "কৃত্তিকা",
        "hi": "कृत्तिका"
      },
      "nakshatra_index": 2,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani, Pitru & Marital Harmony: Wrap raw cotton thread 7 times around a Banyan (Vat) tree, offer Pitru Tarpan, and light a mustard-oil diya in the evening.",
        "bn": "শনি-পিতৃ ও দাম্পত্য সুরক্ষা: বটগাছের তলায় কাঁচা সুতো বেঁধে জল অর্পণ ও সন্ধ্যায় অশ্বত্থ বা বটমূলে প্রদীপ জ্বালান।",
        "hi": "शनि व अखंड सौभाग्य उपाय: बरगद वृक्ष पर कच्चा सूत 7 बार लपेटकर जल अर्पित करें व सायंकाल दीपक जलाएं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वट वृक्ष महाभाग महापाप विनाशन । सावित्री सहितं देवं ब्रह्म-विष्णु-शिवं भजे ॥",
      "desc": {
        "en": "Sacred observance honoring Sati Savitri's devotion that restored Satyavan's life from Yama. Married women worship the Banyan tree (Vat Vriksha) for marital longevity and Shani-Pitru peace.",
        "bn": "সতী সাবিত্রীর অটল ব্রতের পুণ্য তিথি। বটবৃক্ষ মূলে পূজা ও হলুদ-সাদা সুতো পরিক্রমার মাধ্যমে স্বামীর দীর্ঘায়ু ও পারিবারিক কল্যাণ কামনা করা হয়।",
        "hi": "सती सावित्री की अखंड पतिव्रता भक्ति का पावन पर्व। वट (बरगद) वृक्ष की पूजा व सात परिक्रमा कर सौभाग्य व दीर्घायु की कामना की जाती है।"
      },
      "rituals": {
        "en": [
          "Bathe cleanly & wear traditional red/yellow attire",
          "Worship Banyan tree with sandalwood, vermilion, seasonal mangoes & soaked gram",
          "Tie raw cotton thread around trunk 7 times",
          "Recite Savitri-Satyavan Katha and donate summer fruits/fan"
        ],
        "bn": [
          "স্নান সেরে বটবৃক্ষ বা সাবিত্রী ঘট স্থাপন",
          "আম-জাম-কাঁঠাল, ভেজানো ছোলা ও সিঁদুর নিবেদন",
          "বটগাছে কাঁচা সুতো জড়িয়ে সাতবার পরিক্রমা",
          "সাবিত্রী-সত্যবান ব্রতকথা শ্রবণ ও ফল দান"
        ],
        "hi": [
          "स्नान के बाद लाल या पीले वस्त्र धारण करें",
          "वट वृक्ष को जल, चंदन, भीगा चना व आम अर्पित करें",
          "कच्चा सूत लपेटकर 7 परिक्रमा करें",
          "वट सावित्री कथा सुनें व पंखा-फल दान करें"
        ]
      }
    },
    {
      "id": "jamai-shashthi",
      "name": {
        "en": "Jamai Shashthi & Aranya Shashthi",
        "bn": "জামাই ষষ্ঠী (অরণ্য ষষ্ঠী)",
        "hi": "अरण्य षष्ठी (जमाई षष्ठी)"
      },
      "dateStr": "2025-06-01",
      "date": {
        "en": "June 1, 2025",
        "bn": "১ জুন, ২০২৫",
        "hi": "१ जून २०२५"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Jyeshtha Shukla Shashthi",
        "bn": "জ্যৈষ্ঠ শুক্লা ষষ্ঠী",
        "hi": "ज्येष्ठ शुक्ल षष्ठी"
      },
      "tithi_window": "8:15 PM – 8:00 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Family & Progeny",
        "bn": "পারিবারিক বন্ধন",
        "hi": "पारिवारिक पर्व"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Auspicious Morning: 4:51 AM – 7:51 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:51 AM – 7:51 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:51 AM – 7:51 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Jyeshtha",
        "bn": "জ্যৈষ্ঠ",
        "hi": "ज्येष्ठ"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Ashlesha",
        "bn": "অশ্লেষা",
        "hi": "आश्लेषा"
      },
      "nakshatra_index": 8,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Putrakaraka Blessing: Tie turmeric-dyed sacred thread (Shaat) and offer seasonal mango/jackfruit to elders.",
        "bn": "সন্তান ও দাম্পত্য মঙ্গল: মা ষষ্ঠীর হলুদ সুতো ধারণ করে আম-জাম-কাঁঠাল ও তালের পাখা দিয়ে আশীর্বাদ গ্রহণ করুন।",
        "hi": "संतान व सुख उपाय: माता षष्ठी को मौसमी फल अर्पित कर बड़ों से रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ षष्ठी देव्यै नमस्तस्यै वरेण्यै वरदायै च ॥",
      "desc": {
        "en": "Revered Bengali family observance honoring Devi Shashthi (guardian of children and progeny) alongside warm family feasts welcoming daughters and sons-in-law.",
        "bn": "সন্তান ও পরিবারের মঙ্গল কামনায় মা ষষ্ঠীর পবিত্র ব্রত এবং কন্যা-জামাতার দীর্ঘায়ু ও সৌভাগ্য কামনায় হলুদ সুতো (ষাট বাঁধা) ও উৎসবের ভোজ।",
        "hi": "संतान व परिवार के कल्याण की अधिष्ठात्री माता षष्ठी की आराधना और परिवार मिलन का पावन लोकपर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aranya Shashthi Puja under banyan/sacred altar",
          "Tie turmeric-dipped cotton thread blessing children & son-in-law",
          "Cool with hand-held palm fan chanting 'Shaat'",
          "Share traditional seasonal mango & sweets feast"
        ],
        "bn": [
          "বটতলা বা গৃহমন্দিরে মা ষষ্ঠীর অরণ্যষষ্ঠী পূজা",
          "হলুদ সুতো (ষাট) বেঁধে দূর্বা-ধান দিয়ে আশীর্বাদ",
          "তালপাতার পাখার হাওয়া ও ফোঁটা প্রদান",
          "আম-জাম-লিচু-কাঁঠাল ও প্রীতিভোজ"
        ],
        "hi": [
          "माता षष्ठी का पूजन कर परिवार कल्याण की प्रार्थना",
          "हल्दी रंगे रक्षासूत्र बांधना",
          "बड़ों से आशीर्वाद ग्रहण",
          "मौसमी फल व पारंपरिक भोजन"
        ]
      }
    },
    {
      "id": "jagannath-rath-yatra",
      "name": {
        "en": "Jagannath Rath Yatra",
        "bn": "শ্রীজগন্নাথ রথযাত্রা",
        "hi": "जगन्नाथ रथयात्रा"
      },
      "dateStr": "2025-06-27",
      "date": {
        "en": "June 27, 2025",
        "bn": "২৭ জুন, ২০২৫",
        "hi": "२७ जून २०२५"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Dwitiya",
        "bn": "আষাঢ় শুক্লা দ্বিতীয়া",
        "hi": "आषाढ़ शुक्ल द्वितीया"
      },
      "tithi_window": "1:25 PM – 11:19 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Chariot",
        "bn": "মহাপ্রভুর রথ",
        "hi": "रथोत्सव"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 4:54 AM – 7:54 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:54 AM – 7:54 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:54 AM – 7:54 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Punarvasu",
        "bn": "পুনর্বসু",
        "hi": "पुनर्वसु"
      },
      "nakshatra_index": 6,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitra & Moksha Grace: Chant 'Jai Jagannath' offering Tulsi-malpua prasad and feeding pilgrims.",
        "bn": "গুরু কৃপা ও পাপক্ষয়: তুলসীপত্রসহ মালপোয়া/গজা নিবেদন ও 'জয় জগন্নাথ' কীর্তনে গৃহের অশান্তি দূর হয়।",
        "hi": "गुरु व भक्ति कृपा: तुलसी दल सहित मालपुआ/खाजा का भोग लगाकर महाप्रसाद बांटें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रथे तु वामनं दृष्ट्वा पुनर्जन्म न विद्यते । ॐ जगन्नाथाय नमः ॥",
      "desc": {
        "en": "Lord Jagannath, Balabhadra, and Devi Subhadra ride grand wooden chariots to Gundicha Temple. Beholding the Lord on His chariot grants spiritual liberation.",
        "bn": "শ্রীক্ষেত্র পুরী ও সর্বত্র মহাপ্রভু জগন্নাথ, বলভদ্র ও মা সুভদ্রার রাজকীয় রথযাত্রা। রথের রশি স্পর্শ করা পরম সৌভাগ্যের প্রতীক।",
        "hi": "पुरी सहित सर्वत्र महाप्रभु जगन्नाथ, बलभद्र व देवी सुभद्रा की भव्य रथयात्रा। रथ के दर्शन और रस्सी खींचने से मोक्ष प्राप्ति।"
      },
      "rituals": {
        "en": [
          "Pull the chariot ropes chanting 'Jai Jagannath'",
          "Offer Chhappan Bhog, Malpua & Khaja",
          "Sing Harinam Sankirtan with Mridanga",
          "Receive & distribute Mahaprasad"
        ],
        "bn": [
          "ভক্তিভরে রথের পবিত্র রশি টানা",
          "৫৬ ভোগ, মালপোয়া ও খাজা-গজা নিবেদন",
          "মৃদঙ্গ-করতাল সহ হরিনাম সংকীর্তন",
          "ভক্তদের মধ্যে মহাপ্রসাদ বিতরণ"
        ],
        "hi": [
          "भक्तिपूर्वक रथ की रस्सी खींचना",
          "छप्पन भोग, मालपुआ व खाजा अर्पण",
          "भजन-संकीर्तन में सहभागिता",
          "महाप्रसाद ग्रहण व वितरण"
        ]
      }
    },
    {
      "id": "vipattarini-vrat",
      "name": {
        "en": "Bipattarini Devi Vrat (Saturday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (শনিবার)",
        "hi": "मां विपत्तारिणी व्रत (शनिवार)"
      },
      "dateStr": "2025-06-28",
      "date": {
        "en": "June 28, 2025",
        "bn": "২৮ জুন, ২০২৫",
        "hi": "२८ जून २०२५"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "4:54 AM – 8:24 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 4:54 AM – 8:24 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 4:54 AM – 8:24 AM",
        "hi": "प्रातः देवी पूजन: 4:54 AM – 8:24 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Pushya",
        "bn": "পুষ্যা",
        "hi": "पुष्य"
      },
      "nakshatra_index": 7,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "vipattarini-vrat-2",
      "name": {
        "en": "Bipattarini Devi Vrat (Tuesday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (মঙ্গলবার)",
        "hi": "मां विपत्तारिणी व्रत (मंगलवार)"
      },
      "dateStr": "2025-07-01",
      "date": {
        "en": "July 1, 2025",
        "bn": "১ জুলাই, ২০২৫",
        "hi": "१ जुलाई २०२५"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "4:55 AM – 8:25 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 4:55 AM – 8:25 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 4:55 AM – 8:25 AM",
        "hi": "प्रातः देवी पूजन: 4:55 AM – 8:25 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Purva Phalguni",
        "bn": "পূর্বফল্গুনী",
        "hi": "पूर्व फाल्गुनी"
      },
      "nakshatra_index": 10,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "vipattarini-vrat-3",
      "name": {
        "en": "Bipattarini Devi Vrat (Saturday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (শনিবার)",
        "hi": "मां विपत्तारिणी व्रत (शनिवार)"
      },
      "dateStr": "2025-07-05",
      "date": {
        "en": "July 5, 2025",
        "bn": "৫ জুলাই, ২০২৫",
        "hi": "५ जुलाई २०२५"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "4:56 AM – 8:26 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 4:56 AM – 8:26 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 4:56 AM – 8:26 AM",
        "hi": "प्रातः देवी पूजन: 4:56 AM – 8:26 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Swati",
        "bn": "স্বাতী",
        "hi": "स्वाति"
      },
      "nakshatra_index": 14,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "guru-purnima",
      "name": {
        "en": "Guru Purnima (Vyasa Puja)",
        "bn": "গুরু পূর্ণিমা (ব্যাস পূজা)",
        "hi": "गुरु पूर्णिमा (व्यास पूजा)"
      },
      "dateStr": "2025-07-10",
      "date": {
        "en": "July 10, 2025",
        "bn": "১০ জুলাই, ২০২৫",
        "hi": "१० जुलाई २०२५"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Purnima",
        "bn": "আষাঢ়ী পূর্ণিমা",
        "hi": "आषाढ़ पूर्णिमा"
      },
      "tithi_window": "1:37 AM – 2:06 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Spiritual Grace",
        "bn": "গুরু কৃপা",
        "hi": "गुरु कृपा"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Auspicious Morning: 4:58 AM – 7:58 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:58 AM – 7:58 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:58 AM – 7:58 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Moon Balance (Siddh Sutra #56): Apply saffron/turmeric tilak, offer yellow sweets/kheer to Guru/elders.",
        "bn": "বৃহস্পতি ও চন্দ্র শান্তি (সূত্র #৫৬): কপালে কেশর-হলুদের তিলক পরুন এবং গুরু বা গুরুজনকে হলুদ মিষ্টি ও পায়েস অর্পণ করুন।",
        "hi": "गुरु व चंद्र बल (सूत्र #56): माथे पर हल्दी-केसर का तिलक लगाएं व गुरुजनों को पीली मिठाई व खीर भेंट करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः । गुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥",
      "desc": {
        "en": "Reverent gratitude to spiritual teachers and Maharishi Veda Vyasa, compiler of the four Vedas, Brahma Sutras, and Mahabharata.",
        "bn": "অজ্ঞানতার অন্ধকার দূরকারী সদগুরুর শ্রীচরণে প্রণতি এবং মহর্ষি বেদব্যাসের পুণ্য জন্মজয়ন্তী উৎসব।",
        "hi": "सद्गुरु के प्रति कृतज्ञता व समर्पण का महापर्व तथा महामुनि महर्षि वेदव्यास जी का पावन प्राकट्य दिवस।"
      },
      "rituals": {
        "en": [
          "Perform Guru Paduka Puja with sandalwood",
          "Offer yellow cloth, fruits & Dakshina",
          "Chant Guru Gita & meditate in silence",
          "Seek Guru's blessings for righteous conduct"
        ],
        "bn": [
          "শ্রীগুরু পাদুকায় চন্দন ও পুষ্পাঞ্জলি",
          "বস্ত্র, ফলমূল ও গুরুদক্ষিণা অর্পণ",
          "গুরুগীতা পাঠ ও জপ-ধ্যান",
          "সদগুরু ও পিতামাতার চরণস্পর্শ"
        ],
        "hi": [
          "गुरु पादुका पूजन कर चरणामृत लें",
          "पीले वस्त्र, फल व गुरु दक्षिणा भेंट करें",
          "गुरु गीता व गुरु मंत्र का जप",
          "बड़ों व शिक्षकों का सम्मान करें"
        ]
      }
    },
    {
      "id": "raksha-bandhan",
      "name": {
        "en": "Raksha Bandhan (Jhulan Purnima)",
        "bn": "রাখীবন্ধন ও ঝুলন পূর্ণিমা",
        "hi": "रक्षाबंधन (श्रावणी पूर्णिमा)"
      },
      "dateStr": "2025-08-09",
      "date": {
        "en": "August 9, 2025",
        "bn": "৯ আগস্ট, ২০২৫",
        "hi": "९ अगस्त २०२५"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Shravana Shukla Purnima",
        "bn": "শ্রাবণী পূর্ণিমা",
        "hi": "श्रावण पूर्णिमा"
      },
      "tithi_window": "2:12 PM – 1:25 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Bond",
        "bn": "স্নেহের বন্ধন",
        "hi": "रक्षा सूत्र"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Aparahna Muhurat: 1:00 PM – 1:25 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 1:00 PM – 1:25 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 1:00 PM – 1:25 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Mars Shield (Siddh Sutra): Tie sacred silk/cotton Rakhi avoiding Bhadra Kaal; offer kheer to Moon in evening.",
        "bn": "চন্দ্র-মঙ্গল সমন্বয়: ভদ্রা বর্জন করে রাখী বাঁধুন ও সন্ধ্যায় চন্দ্রকে পায়েস ভোগ দিয়ে পরিবারের শান্তি কামনা করুন।",
        "hi": "चंद्र-मंगल संतुलन: भद्रा त्यागकर रक्षासूत्र बांधें व संध्या में चंद्रमा को खीर अर्पित करें।"
      },
      "caution": {
        "en": "Bhadra (Vishti Karana) Caution: 2:12 PM – 1:52 AM (+1d). Tie Rakhi / light Holika strictly after Bhadra concludes.",
        "bn": "ভদ্রা কাল (বিষ্টি করণ) সতর্কতা: 2:12 PM – 1:52 AM (+1d)। এই সময় এড়িয়ে রাখী বা হোলিকা দহন করুন।",
        "hi": "भद्रा (विष्टि करण) सावधानी: 2:12 PM – 1:52 AM (+1d)। भद्रा समाप्ति के उपरांत ही राखी या होलिका दहन शुभ है।"
      },
      "is_adhika": false,
      "shloka": "॥ येन बद्धो बली राजा दानवेन्द्रो महाबलः । तेन त्वामनुबध्नामि रक्षे मा चल मा चल ॥",
      "desc": {
        "en": "Celebration of sacred love and lifelong protection between brothers and sisters, strictly performed after Bhadra Kaal ends, alongside Shravani Upakarma.",
        "bn": "ভাই-বোনের স্নেহ ও সুরক্ষার পবিত্র বন্ধন এবং শ্রীরাধাকৃষ্ণের ঝুলন যাত্রার পূর্ণিমা। ভদ্রা কাল বর্জন করে রাখীবন্ধন শাস্ত্রসম্মত।",
        "hi": "भाई-बहन के असीम स्नेह, विश्वास और रक्षासूत्र का पावन पर्व — भद्रा काल का त्याग कर शुभ अपराह्न/प्रदोष में राखी बांधी जाती है।"
      },
      "rituals": {
        "en": [
          "Verify Bhadra Kaal has ended before tying Rakhi",
          "Prepare Aarti thali with Roli, Akshat, Diya & Sweets",
          "Apply Tilak, tie Rakhi on right wrist & perform Aarti",
          "Exchange blessings and protective gifts"
        ],
        "bn": [
          "ভদ্রা কাল শেষ হওয়ার পর রাখী বাঁধার প্রস্তুতি",
          "থালিতে চন্দন, ধান-দূর্বা, প্রদীপ ও মিষ্টি সাজান",
          "ভাইয়ের কপালে তিলক পরিয়ে ডান হাতে রাখী বাঁধুন",
          "মিষ্টিমুখ ও আশীর্বাদ বিনিময়"
        ],
        "hi": [
          "भद्रा काल समाप्ति की पुष्टि के बाद ही राखी बांधें",
          "रोली, अक्षत, दीपक व मिष्ठान्न से आरती थाल सजाएं",
          "भाई को तिलक कर दाहिने हाथ में राखी बांधें",
          "मिष्ठान्न व रक्षा का संकल्प साझा करें"
        ]
      }
    },
    {
      "id": "krishna-janmashtami",
      "name": {
        "en": "Sri Krishna Janmashtami",
        "bn": "শ্রীকৃষ্ণ জন্মাষ্টমী",
        "hi": "श्री कृष्ण जन्माष्टमी"
      },
      "dateStr": "2025-08-15",
      "date": {
        "en": "August 15, 2025",
        "bn": "১৫ আগস্ট, ২০২৫",
        "hi": "१५ अगस्त २०२५"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Krishna Ashtami (Nishita Kaal)",
        "bn": "কৃষ্ণাষ্টমী (নিশীথ কাল)",
        "hi": "कृष्ण अष्टमी (निशीथ काल)"
      },
      "tithi_window": "11:50 PM – 9:35 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Lord of Gita",
        "bn": "ভগবান শ্রীকৃষ্ণ",
        "hi": "नंदलाल"
      },
      "accentColor": "#06B6D4",
      "muhurat": {
        "en": "Nishita Kaal: 11:17 PM – 12:05 AM (+1d)",
        "bn": "নিশীথ কাল পূজা: 11:17 PM – 12:05 AM (+1d)",
        "hi": "निशीथ काल पूजा: 11:17 PM – 12:05 AM (+1d)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Bharani",
        "bn": "ভরণী",
        "hi": "भरणी"
      },
      "nakshatra_index": 1,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Progeny Blessing (Sutra): Offer Tulsi leaf with Makhan-Mishri & silver flute to Bal Gopal for children's wellbeing.",
        "bn": "সন্তান ও চন্দ্র কৃপা: নাড়ুগোপালকে তুলসীপত্রসহ মাখন-মিশ্রি নিবেদন করলে গৃহে সুখ ও সন্তানের উন্নতি হয়।",
        "hi": "संतान व चंद्र बल: बाल गोपाल को तुलसी दल सहित माखन-मिश्री अर्पित करने से संतान व पारिवारिक सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वसुदेवसुतं देवं कंसचाणूरमर्दनम् । देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम् ॥",
      "desc": {
        "en": "Midnight incarnation of Lord Sri Krishna (8th avatar of Vishnu and speaker of the Bhagavad Gita). Celebrated with fasting till Nishita Kaal, Jhula, and Panchamrit Abhishek.",
        "bn": "ভগবান শ্রীকৃষ্ণের মথুরায় গভীর নিশীথে পুণ্য আবির্ভাব তিথি। সারাদিন উপবাস, মধ্যরাত্রিতে গোপাল অভিষেক, ঝুলন ও মাখন-মিশ্রি ভোগ।",
        "hi": "रोहिणी संयोग और निशीथ काल में भगवान श्री कृष्ण का पावन प्राकट्य। दिनभर व्रत, मध्यरात्रि पंचामृत अभिषेक और माखन-मिश्री भोग।"
      },
      "rituals": {
        "en": [
          "Fast calmly through daytime till midnight Janmotsav",
          "Abhishek of Bal Gopal with Panchamrit using conch shell",
          "Offer Makhan, Mishri, Dhaniya Panjiri & Tulsi",
          "Chant Hare Krishna Mahamantra & Gita Chapter 4"
        ],
        "bn": [
          "মধ্যরাত্রি পর্যন্ত উপবাস ও হরিনাম সংকীর্তন",
          "শঙ্খ দিয়ে গোপালের পঞ্চামৃত অভিষেক",
          "তুলসীসহ মাখন-মিশ্রি ও তালক্ষীর ভোগ",
          "হরে কৃষ্ণ মহামন্ত্র ও গীতা চতুর্থ অধ্যায় পাঠ"
        ],
        "hi": [
          "मध्यरात्रि तक व्रत व कृष्ण भजन कीर्तन",
          "शंख द्वारा पंचामृत व गंगाजल अभिषेक",
          "तुलसी दल सहित माखन-मिश्री व धनिए की पंजीरी भोग",
          "हरे कृष्ण महामंत्र जप व आरती"
        ]
      }
    },
    {
      "id": "ganesh-chaturthi",
      "name": {
        "en": "Ganesh Chaturthi (Vinayaka Chavithi)",
        "bn": "শ্রীগণেশ চতুর্থী",
        "hi": "गणेश चतुर्थी (विनायक चतुर्थी)"
      },
      "dateStr": "2025-08-27",
      "date": {
        "en": "August 27, 2025",
        "bn": "২৭ আগস্ট, ২০২৫",
        "hi": "२७ अगस्त २०२५"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Bhadrapada Shukla Chaturthi (Madhyahna)",
        "bn": "ভাদ্র শুক্লা চতুর্থী (মধ্যাহ্ন)",
        "hi": "भाद्रपद शुक्ल चतुर्थी (मध्याह्न)"
      },
      "tithi_window": "1:55 PM – 3:44 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vighnaharta",
        "bn": "বিঘ্নহর্তা গণেশ",
        "hi": "विघ्नहर्ता"
      },
      "accentColor": "#EF4444",
      "muhurat": {
        "en": "Madhyahna Puja: 10:21 AM – 12:54 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:21 AM – 12:54 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:21 AM – 12:54 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Ketu & Obstacle Removal (Lal Kitab + Sutra): Recite Ganapati Atharvashirsha and avoid moon-sighting at night on Shukla Chaturthi.",
        "bn": "কেতু ও বাধা-নাশ উপায়: ২১টি দূর্বা নিবেদন করে গণপতি অথর্বশীর্ষ পাঠ এবং আজ রাতে চন্দ্রদর্শন বর্জন শাস্ত্রসম্মত।",
        "hi": "केतु व विघ्न निवारण: 21 दूर्वा अर्पित कर गणपति अथर्वशीर्ष पाठ करें और भाद्रपद शुक्ल चतुर्थी को चंद्र दर्शन से बचें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
      "desc": {
        "en": "Midday advent of Lord Ganesha, remover of all obstacles and lord of wisdom. Devotees perform Pranapratistha of eco-friendly clay idols with 21 Durva grass blades & Modak.",
        "bn": "সিদ্ধিদাতা ও বিঘ্নহর্তা শ্রীগণেশের মধ্যাহ্ন আবির্ভাব। মৃন্ময় মূর্তি প্রতিষ্ঠা, ২১টি দূর্বা, রক্তজবা ও মোদক নিবেদনের মহোৎসব।",
        "hi": "बुद्धि व रिद्धि-सिद्धि के दाता भगवान श्री गणेश का प्राकट्य दिवस। मिट्टी की प्रतिमा की प्राण-प्रतिष्ठा, 21 दूर्वा व मोदक अर्पण।"
      },
      "rituals": {
        "en": [
          "Install clay Ganesha idol facing East in Madhyahna",
          "Offer 21 fresh Durva grass blades & red hibiscus",
          "Present steamed Modakas & Laddoos",
          "Recite Ganapati Atharvashirsha Upanishad"
        ],
        "bn": [
          "মধ্যাহ্নে পূর্বমুখী মাটির গণেশ মূর্তি স্থাপন",
          "২১টি দূর্বাঘাস ও লাল জবাফুল সমর্পণ",
          "মোদক, লাড্ডু ও পঞ্চামৃত ভোগ",
          "গণপতি অথর্বশীর্ষ ও সঙ্কটনাশন স্তোত্র পাঠ"
        ],
        "hi": [
          "मध्याह्न काल में मिट्टी के गणेश की स्थापना",
          "21 दूर्वा दल व लाल गुड़हल अर्पित करें",
          "मोदक व लड्डू का भोग लगाएं",
          "गणपति अथर्वशीर्ष का पाठ करें"
        ]
      }
    },
    {
      "id": "mahalaya",
      "name": {
        "en": "Mahalaya (Sarvapitri Amavasya)",
        "bn": "মহালয়া (সর্বপিতৃ অমাবস্যা)",
        "hi": "महालय (सर्वपितृ अमावस्या)"
      },
      "dateStr": "2025-09-21",
      "date": {
        "en": "September 21, 2025",
        "bn": "২১ সেপ্টেম্বর, ২০২৫",
        "hi": "२१ सितंबर २०२५"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Pitru Paksha Amavasya (Debipaksha Eve)",
        "bn": "মহালয়া অমাবস্যা (দেবীপক্ষের সূচনা)",
        "hi": "सर्वपितृ अमावस्या (पितृ विसर्जन)"
      },
      "tithi_window": "12:17 AM – 1:24 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Pitru Tarpan & Devi",
        "bn": "পিতৃতর্পণ ও দেবীপক্ষ",
        "hi": "पितृपक्ष समापन"
      },
      "accentColor": "#475569",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:42 PM – 3:08 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:42 PM – 3:08 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:42 PM – 3:08 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Uttara Phalguni",
        "bn": "উত্তরফল্গুনী",
        "hi": "उत्तर फाल्गुनी"
      },
      "nakshatra_index": 11,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitru Dosha & Surya-Rahu Pacification: Offer black sesame + Kusha water facing South in Aparahna and feed crows/cows.",
        "bn": "পিতৃদোষ ও রাহু-সূর্য শান্তি: অপরাহ্নে দক্ষিণমুখী হয়ে কুশ-তিল-জল তর্পণ ও কাক/গরুকে অন্নদান পিতৃআশীর্বাদ এনে দেয়।",
        "hi": "पितृदोष व राहु शांति: दक्षिणमुखी होकर तिल-कुश जल से तर्पण करें व कौवे-गाय को ग्रास दें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु मातृरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Culmination of 16-day Pitru Paksha with sacred ancestor Tarpan and Chandi Path heralding Devi Paksha & Durga Puja across Bengal and India.",
        "bn": "পিতৃপক্ষের সমাপ্তি ও দেবীপক্ষের শুভ সূচনা। ভোরবেলা পবিত্র নদীতে তর্পণ, চণ্ডীপাঠ এবং মা দুর্গার আগমনী আবাহন।",
        "hi": "सोलह दिवसीय पितृपक्ष का समापन, समस्त पूर्वजों का तर्पण-श्राद्ध और शक्ति आराधना के नवरात्र पर्व का पावन प्रवेश द्वार।"
      },
      "rituals": {
        "en": [
          "Offer Pitru Tarpan with water & black sesame facing South",
          "Listen to or recite Mahishasura Mardini / Chandi Path at dawn",
          "Donate food, cloth & ghee to needy in ancestors' honor",
          "Light evening earthen lamp outdoors guiding ancestors"
        ],
        "bn": [
          "প্রভাতে নদী বা জলাশয়ে পিতৃপুরুষদের উদ্দেশ্যে তিল-জল তর্পণ",
          "ভোরবেলা শ্রীশ্রী চণ্ডীপাঠ ও মহিষাসুরমর্দিনী শ্রবণ",
          "পিতৃপুরুষের নামে অন্ন-বস্ত্র দান",
          "সন্ধ্যায় গৃহপ্রাঙ্গণে প্রদীপ প্রজ্জ্বলন"
        ],
        "hi": [
          "दक्षिण दिशा की ओर मुख कर पितरों को तिल-जल तर्पण",
          "ब्राह्मण व जरूरतमंदों को सात्विक भोजन व दान",
          "गाय, कुत्ते व कौवे को पंचबलि ग्रास दें",
          "सायंकाल मुख्य द्वार पर पितृ-दीप जलाएं"
        ]
      }
    },
    {
      "id": "sharad-navratri",
      "name": {
        "en": "Sharad Navratri (Ghatasthapana)",
        "bn": "শারদীয়া নবরাত্রি ও কল্পারম্ভ",
        "hi": "शारदीय नवरात्रि (घटस्थापना)"
      },
      "dateStr": "2025-09-22",
      "date": {
        "en": "September 22, 2025",
        "bn": "২২ সেপ্টেম্বর, ২০২৫",
        "hi": "२२ सितंबर २०२५"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Pratipada",
        "bn": "আশ্বিন শুক্লা প্রতিপদ",
        "hi": "अश्विन शुक्ल प्रतिपदा"
      },
      "tithi_window": "1:24 AM – 2:56 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Nine Nights of Shakti",
        "bn": "নবরাত্রি সূচনা",
        "hi": "नवरात्रि आरंभ"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Auspicious Morning: 5:25 AM – 8:25 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:25 AM – 8:25 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:25 AM – 8:25 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Uttara Phalguni",
        "bn": "উত্তরফল্গুনী",
        "hi": "उत्तर फाल्गुनी"
      },
      "nakshatra_index": 11,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Navagraha & Shukra Strength: Light pure ghee lamp daily and recite Argala Stotram / Siddha Kunjika Stotra.",
        "bn": "নবগ্রহ ও শুক্র সুরক্ষা: প্রতিদিন সন্ধ্যায় ঘিয়ের প্রদীপ জ্বালিয়ে অর্গলা স্তোত্র ও দেবী কবচ পাঠ করুন।",
        "hi": "नवग्रह व शक्ति रक्षा: प्रतिदिन शुद्ध घी की अखंड ज्योत व अर्गला/कुंजिका स्तोत्र का पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Beginning of nine auspicious nights honoring the Navadurga forms of Adi Shakti with Kalash Ghatasthapana, fasting, and Devi Mahatmyam.",
        "bn": "আদি শক্তি মা দুর্গার শারদীয়া নবরাত্রি ও প্রতিপদ কল্পারম্ভ। কলস স্থাপন, নয় দিনের শুদ্ধ সাধনা ও চণ্ডীপাঠের সূচনা।",
        "hi": "आदिशक्ति मां दुर्गा के नौ स्वरूपों की महा-आराधना का शुभारंभ। शुभ मुहूर्त में कलश स्थापना, जौ बोना व नौ दिवसीय व्रत।"
      },
      "rituals": {
        "en": [
          "Perform Ghatasthapana with barley seeds & holy water",
          "Light Akhand Jyoti in South-East or altar center",
          "Worship Shailputri Maa on Day 1",
          "Observe sattvic diet avoiding tamasic foods"
        ],
        "bn": [
          "শুদ্ধ ঘটে গঙ্গাজল ও পঞ্চপল্লব সহ ঘটস্থাপন",
          "প্রদীপ প্রজ্জ্বলন ও চণ্ডীপাঠ সূচনা",
          "প্রথমা তিথিতে শৈলপুত্রী দেবীর পূজা",
          "সাত্ত্বিক ও সংযমী আহার"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "अखंड ज्योत प्रज्वलित कर शैलपुत्री पूजन करें",
          "दुर्गा सप्तशती पाठ आरंभ करें",
          "सात्विक फलाहार व्रत का संकल्प लें"
        ]
      }
    },
    {
      "id": "maha-sashthi",
      "name": {
        "en": "Durga Puja Maha Sashthi (Bodhon)",
        "bn": "শারদীয়া মহাষষ্ঠী ও দেবী বোধন",
        "hi": "दुर्गा पूजा महाषष्ठी व बिल्व निमंत्रण"
      },
      "dateStr": "2025-09-27",
      "date": {
        "en": "September 27, 2025",
        "bn": "২৭ সেপ্টেম্বর, ২০২৫",
        "hi": "२७ सितंबर २०२५"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Sashthi",
        "bn": "আশ্বিন শুক্লা মহাষষ্ঠী",
        "hi": "अश्विन शुक्ल षष्ठी"
      },
      "tithi_window": "12:04 PM – 2:27 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Devi Bodhon",
        "bn": "মহাষষ্ঠী বোধন",
        "hi": "महाषष्ठी"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:39 PM – 3:03 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:39 PM – 3:03 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:39 PM – 3:03 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Anuradha",
        "bn": "অনুরাধা",
        "hi": "अनुराधा"
      },
      "nakshatra_index": 16,
      "moon_rashi_index": 7,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Devi Grace & Family Harmony: Offer Bilva leaves, red sandalwood, and yellow/red sacred thread at evening Bodhon.",
        "bn": "মা দুর্গার বোধন আশীর্বাদ: সন্ধ্যায় বিল্ববৃক্ষ বা প্রতিমার সম্মুখে প্রদীপ, লাল সুতো ও চন্দন অর্পণ করে পারিবারিক শান্তি প্রার্থনা করুন।",
        "hi": "माता कृपा उपाय: सायंकाल बेल वृक्ष व देवी के समक्ष घी का दीपक, रोली व चंदन अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ बेलवृक्ष समाश्रित्य स्थिता त्वं परमेश्वरि । देवि श्रीदुर्गे महामाये गृहाणार्घ्यं नमोऽस्तु ते ॥",
      "desc": {
        "en": "Welcoming Maa Durga to Earth with Kalparambha, Bilva Nimantran (invoking Devi under the Bilva tree), and sacred evening Bodhon & Amantran.",
        "bn": "বিল্ববৃক্ষ তলে দেবীর বোধন, অধিবাস ও আমন্ত্রণের মাধ্যমে শারদীয়া দুর্গোৎসবের পুণ্য সূচনা — ঢাকের বাদ্য ও শঙ্খধ্বনিতে মহামায়ার আবাহন।",
        "hi": "बिल्व वृक्ष के नीचे देवी बोधन, कल्पारंभ और आमंत्रण के साथ दुर्गा पूजा महापर्व का भव्य शुभारंभ।"
      },
      "rituals": {
        "en": [
          "Perform Kalparambha & Devi Bodhon in evening",
          "Invite Maa Durga at Bilva tree (Amantran & Adhivas)",
          "Tie yellow Shashthi Devi thread around children's wrist"
        ],
        "bn": [
          "সকালে কল্পারম্ভ ও সন্ধ্যায় বেলতলায় দেবী বোধন",
          "আমন্ত্রণ ও অধিবাস পূজা",
          "সন্তানদের মঙ্গলে ষষ্ঠী সূত্র ধারণ ও চণ্ডীপাঠ"
        ],
        "hi": [
          "कल्पारंभ व संध्या बिल्व निमंत्रण",
          "देवी बोधन व अधिवास पूजन",
          "बच्चों व परिवार के कल्याण की प्रार्थना"
        ]
      }
    },
    {
      "id": "maha-saptami",
      "name": {
        "en": "Durga Puja Maha Saptami (Navapatrika)",
        "bn": "শারদীয়া মহাসপ্তমী ও নবপত্রিকা প্রবেশ",
        "hi": "दुर्गा पूजा महासप्तमी व नवपत्रिका"
      },
      "dateStr": "2025-09-29",
      "date": {
        "en": "September 29, 2025",
        "bn": "২৯ সেপ্টেম্বর, ২০২৫",
        "hi": "२९ सितंबर २०२५"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Saptami",
        "bn": "আশ্বিন শুক্লা মহাসপ্তমী",
        "hi": "अश्विन शुक्ल सप्तमी"
      },
      "tithi_window": "2:27 PM – 4:32 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Pran Pratishtha",
        "bn": "নবপত্রিকা স্নান",
        "hi": "महासप्तमी"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:27 AM – 8:27 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:27 AM – 8:27 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:27 AM – 8:27 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Mula",
        "bn": "মূলা",
        "hi": "मूल"
      },
      "nakshatra_index": 18,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Planetary Balance via 9 Plants: Offer 9 seasonal fruits/flowers at Saptami morning Anjali to harmonize all 9 Navagrahas.",
        "bn": "নবগ্রহ শান্তি (নবপত্রিকা দর্শন): মহাসপ্তমীর সকালে নবপত্রিকা দর্শন ও অঞ্জলি নবগ্রহের অশুভ প্রভাব দূর করে।",
        "hi": "नवग्रह संतुलन: महासप्तमी प्रातः नवपत्रिका दर्शन व 9 प्रकार के फल-पुष्प अर्पण से नवग्रह शांत होते हैं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नवपत्रिका वासिन्यै श्रीदुर्गायै नमो नमः ॥",
      "desc": {
        "en": "Morning river bath of Navapatrika (nine sacred plants symbolizing nine forms of Durga — 'Kolabou'), followed by Chakshu Daan and Pran Pratishtha.",
        "bn": "প্রভাতে গঙ্গাতীরে কলাবউ বা নবপত্রিকা স্নান, চক্ষুদান ও প্রাণপ্রতিষ্ঠার মধ্য দিয়ে মৃন্ময়ী প্রতিমায় চিন্ময়ী মায়ের আবির্ভাব ও অঞ্জলি।",
        "hi": "प्रातः नवपत्रिका (नौ दिव्य वनस्पतियों) के महास्नान व प्राण-प्रतिष्ठा द्वारा मां दुर्गा के विग्रह में चैतन्य आवहन।"
      },
      "rituals": {
        "en": [
          "Perform sacred river/pond bath of Navapatrika at dawn",
          "Complete Chakshu Daan & Pran Pratishtha of Maa Durga",
          "Offer Maha Saptami Pushpanjali"
        ],
        "bn": [
          "প্রভাতে নবপত্রিকা (কলাবউ) স্নান ও স্থাপন",
          "চক্ষুদান, প্রাণপ্রতিষ্ঠা ও সপ্তমী বিহিত পূজা",
          "প্রভাতে পুষ্পাঞ্জলি ও ভোগ নিবেদন"
        ],
        "hi": [
          "प्रातः नवपत्रिका महास्नान व स्थापना",
          "देवी नेत्रदान एवं प्राण-प्रतिष्ठा",
          "सप्तमी पुष्पांजलि व भोग अर्पण"
        ]
      }
    },
    {
      "id": "durga-puja",
      "name": {
        "en": "Durga Puja Maha Ashtami & Sandhi Puja",
        "bn": "মহাষ্টমী ও সন্ধিপূজা (৪৮ মিনিট সন্ধিক্ষণ)",
        "hi": "दुर्गा महाष्टमी एवं संधि पूजा"
      },
      "dateStr": "2025-09-30",
      "date": {
        "en": "September 30, 2025",
        "bn": "৩০ সেপ্টেম্বর, ২০২৫",
        "hi": "३० सितंबर २०२५"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Ashtami & Sandhi Kaal",
        "bn": "আশ্বিন শুক্লা মহাষ্টমী ও সন্ধিক্ষণ",
        "hi": "अश्विन शुक्ल महाष्टमी एवं संधि काल"
      },
      "tithi_window": "4:32 PM – 6:06 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Mahishasura Mardini",
        "bn": "মহাষ্টমী ও সন্ধিপূজা",
        "hi": "महाष्टमी पर्व"
      },
      "accentColor": "#BE123C",
      "muhurat": {
        "en": "Sandhi Puja (48m): 5:42 PM – 6:30 PM",
        "bn": "সন্ধিপূজা ক্ষণ (৪৮ মি.): 5:42 PM – 6:30 PM",
        "hi": "संधि पूजा (48 मिनट): 5:42 PM – 6:30 PM"
      },
      "parana": {
        "en": "Sashthi: Sep 28 · Saptami: Sep 29 · Ashtami: Sep 30 · Navami: Oct 01 · Dashami: Oct 02",
        "bn": "মহাষষ্ঠী: Sep 28 · মহাসপ্তমী: Sep 29 · মহাষ্টমী: Sep 30 · মহানবমী: Oct 01 · বিজয়া: Oct 02",
        "hi": "महाषष्ठी: Sep 28 · महासप्तमी: Sep 29 · महाष्टमी: Sep 30 · महानवमी: Oct 01 · विजयादशमी: Oct 02"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Ketu & Fear Removal (Sutra): Light lotus/108 lamps during exact Sandhi Kaal and offer red hibiscus to Devi.",
        "bn": "রাহু-কেতু ও বাধা ধ্বংস: সন্ধিপূজার ৪৮ মিনিটের সন্ধিক্ষণে প্রদীপ প্রজ্জ্বলন ও রক্তজবা পুষ্পাঞ্জলি অসীম সুরক্ষা দেয়।",
        "hi": "राहु-केतु व संकट निवारण: संधि काल के 48 मिनट में दीप जलाकर देवी को लाल गुड़हल अर्पित करने से अभय प्राप्त होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके । शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥",
      "desc": {
        "en": "Pinnacle of Durga Puja featuring Maha Ashtami Pushpanjali, Kumari Puja, and the sacred 48-minute Sandhi Puja at the exact astronomical Ashtami–Navami junction.",
        "bn": "শারদীয়া দুর্গোৎসবের সর্বশ্রেষ্ঠ ক্ষণ মহাষ্টমী। প্রভাতে অঞ্জলি, কুমারী পূজা এবং অষ্টমী-নবমীর নিখুঁত ৪৮ মিনিটের সন্ধিক্ষণে ১০৮ পদ্মে সন্ধিপূজা।",
        "hi": "शारदीय दुर्गा पूजा का चरम पर्व महाष्टमी व कन्या पूजन। अष्टमी-नवमी के सटीक 48 मिनट के संधिकाल में 108 कमल व दीपों से संधि पूजा।"
      },
      "rituals": {
        "en": [
          "Morning fast & Maha Ashtami Pushpanjali with Bilva leaves",
          "Perform Kumari Puja honoring young girls",
          "Light 108 earthen lamps & offer 108 lotuses at exact Sandhi Puja window",
          "Perform Dhunuchi Arati in evening"
        ],
        "bn": [
          "মহাষ্টমীর সকালে উপবাস থেকে বেলপাতা-ফুলে পুষ্পাঞ্জলি",
          "কুমারী পূজা ও মাতৃবন্দনা",
          "ঠিক সন্ধিক্ষণের ৪৮ মিনিটে ১০৮ প্রদীপ ও ১০৮ পদ্মে চামুণ্ডা পূজা",
          "সন্ধ্যায় ধুনুচি আরতি"
        ],
        "hi": [
          "महाष्टमी व्रत एवं बेलपत्र से पुष्पांजलि",
          "कन्या पूजन व भोजन अर्पण",
          "सटीक संधि पूजा समय में 108 दीप व कमल अर्पण",
          "मां दुर्गा की भव्य संध्या आरती"
        ]
      }
    },
    {
      "id": "maha-navami",
      "name": {
        "en": "Durga Puja Maha Navami (Homa & Yajna)",
        "bn": "শারদীয়া মহানবমী ও মহাযজ্ঞ",
        "hi": "दुर्गा महानवमी व हवन"
      },
      "dateStr": "2025-10-01",
      "date": {
        "en": "October 1, 2025",
        "bn": "১ অক্টোবর, ২০২৫",
        "hi": "१ अक्टूबर २०२५"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Navami",
        "bn": "আশ্বিন শুক্লা মহানবমী",
        "hi": "अश्विन शुक्ल नवमी"
      },
      "tithi_window": "6:06 PM – 7:01 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Maha Homa & Yajna",
        "bn": "মহানবমী যজ্ঞ",
        "hi": "महानवमी"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 5:27 AM – 8:27 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:27 AM – 8:27 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:27 AM – 8:27 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mars & Ketu Fire Purification: Perform or attend Navami Homa with pure cow ghee, sesame & Bilva wood; honor young girls with sweets.",
        "bn": "মঙ্গল ও কেতু শুদ্ধি: মহানবমীর হোমযজ্ঞে বেলকাঠ-ঘি-তিল আহুতি এবং কুমারী কন্যাদের মিষ্টি ও বস্ত্র দান কর্মবাধা কাটায়।",
        "hi": "मंगल व केतु शुद्धि: महानवमी हवन में गाय का घी, तिल व बेल समिधा अर्पित कर कन्या पूजन करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमस्ते शरण्ये शिवे सानुकम्पे नमस्ते जगद्व्यापिके विश्वरूपे ॥",
      "desc": {
        "en": "Ninth day of Shakti worship featuring Maha Navami Pushpanjali, Kanya Pujan (for Siddhidatri Maa), and the grand sacred Homa (fire sacrifice).",
        "bn": "শারদীয়া দুর্গোৎসবের নবমী তিথি — প্রভাতে মহানবমী পূজা, কুমারী/কন্যা পূজন, ১০৮ বলিদান-হোমযজ্ঞ ও সন্ধ্যায় আরতি।",
        "hi": "मां सिद्धिदात्री की आराधना का पावन महानवमी पर्व। प्रातः कन्या पूजन, चंडी हवन (महायज्ञ) एवं भव्य आरती।"
      },
      "rituals": {
        "en": [
          "Perform Maha Navami Pushpanjali & Devi Stuti",
          "Conduct Kanya Pujan (honoring nine girls)",
          "Offer Purnahuti in sacred Maha Navami Homa"
        ],
        "bn": [
          "প্রভাতে মহানবমীর বিহিত পূজা ও পুষ্পাঞ্জলি",
          "বেলকাঠ ও শুদ্ধ ঘিতে হোম-যজ্ঞ ও পূর্ণাহুতি",
          "নবমীর মহাভোগ ও সন্ধ্যায় আরতি"
        ],
        "hi": [
          "महानवमी विशेष पूजन व पुष्पांजलि",
          "नौ कन्याओं का पूजन व भोज",
          "हवन में पूर्णाहुति व महाआरती"
        ]
      }
    },
    {
      "id": "dussehra-vijayadashami",
      "name": {
        "en": "Bijoya Dashami & Dussehra",
        "bn": "বিজয়া দশমী ও দশেরা",
        "hi": "विजयादशमी एवं दशहरा"
      },
      "dateStr": "2025-10-02",
      "date": {
        "en": "October 2, 2025",
        "bn": "২ অক্টোবর, ২০২৫",
        "hi": "२ अक्टूबर २०२५"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Dashami (Aparahna)",
        "bn": "আশ্বিন শুক্লা দশমী",
        "hi": "अश्विन शुक्ल दशमी"
      },
      "tithi_window": "7:01 PM – 7:11 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Triumph of Dharma",
        "bn": "শুভ বিজয়া",
        "hi": "विजय पर्व"
      },
      "accentColor": "#B91C1C",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:37 PM – 3:00 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:37 PM – 3:00 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:37 PM – 3:00 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Victory Yoga (Aparahna): Worship Shami tree leaves and perform Aparajita Devi prayer in Aparahna.",
        "bn": "শনি ও কর্ম-বিজয় উপায়: অপরাহ্নে অপরাজিতা পূজা ও শমীপত্র অর্পণ নতুন কর্মে সাফল্য এনে দেয়।",
        "hi": "शनि व विजय योग: अपराह्न में शमी वृक्ष और अपराजिता देवी की पूजा करियर व कार्यों में विजय दिलाती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रामो राजमणिः सदा विजयते रामं रमेशं भजे ॥",
      "desc": {
        "en": "Culmination of Durga Puja and Navratri celebrating Goddess Durga's victory over Mahishasura and Lord Rama's triumph over Ravana. Observed with Sindoor Khela, Shastra Puja & Bijoya greetings.",
        "bn": "মা দুর্গার দেবীবরণ, সিঁদুর খেলা, বিসর্জন এবং বিজয়া দশমীর প্রীতি কোলাকুলি ও গুরুজন প্রণামের মহোৎসব।",
        "hi": "भगवान श्री राम की रावण पर विजय, अपराजिता व शस्त्र पूजन, सिंदूर खेला और बड़ों से विजया का आशीर्वाद लेने का महापर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aparajita Puja & Shami tree worship in Aparahna",
          "Married women perform Sindoor Khela before Visarjan",
          "Seek elders' blessings (Pronam) & exchange sweets",
          "Burn symbolic effigies of ego (Ravana Dahan)"
        ],
        "bn": [
          "অপরাহ্নে অপরাজিতা দেবী পূজা ও দর্পণ বিসর্জন",
          "দেবীবরণ ও সিঁদুর খেলা",
          "গুরুজনদের প্রণাম ও ছোটদের স্নেহাশীষ",
          "বিজয়ার কোলাকুলি ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "अपराह्न में शस्त्र व अपराजिता देवी पूजन",
          "सिंदूर खेला व मां की विदाई",
          "शमी पत्र धारण व बड़ों का चरण स्पर्श",
          "रावण दहन कर असत्य पर सत्य की विजय स्मरण"
        ]
      }
    },
    {
      "id": "kojagari-lakshmi-puja",
      "name": {
        "en": "Kojagari Lakshmi Puja & Sharad Purnima",
        "bn": "কোজাগরী লক্ষ্মীপূজা (শারদ পূর্ণিমা)",
        "hi": "शरद पूर्णिमा (कोजागरी लक्ष्मी पूजा)"
      },
      "dateStr": "2025-10-06",
      "date": {
        "en": "October 6, 2025",
        "bn": "৬ অক্টোবর, ২০২৫",
        "hi": "६ अक्टूबर २०२५"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Ashvina Purnima (Midnight Vigil)",
        "bn": "আশ্বিন কোজাগরী পূর্ণিমা",
        "hi": "अश्विन शरद पूर्णिमा"
      },
      "tithi_window": "12:24 PM – 9:17 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wealth & Moon Nectar",
        "bn": "ধনলক্ষ্মী পূজা",
        "hi": "अमृत वर्षा"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Nishita Kaal: 11:00 PM – 11:48 PM",
        "bn": "নিশীথ কাল পূজা: 11:00 PM – 11:48 PM",
        "hi": "निशीथ काल पूजा: 11:00 PM – 11:48 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Lakshmi Siddhi (Sutra #56): Place cow-milk Kheer under moonlight in a silver/clean vessel and eat next morning for vitality.",
        "bn": "চন্দ্র-লক্ষ্মী যোগ (সূত্র #৫৬): খোলা আকাশের নিচে চন্দ্রালোকে পায়েস রেখে পরদিন গ্রহণ করলে চন্দ্রদোষ নাশ ও স্বাস্থ্য-ধন বৃদ্ধি হয়।",
        "hi": "चंद्र-लक्ष्मी उपाय (सूत्र #56): चांदनी रात में खुले आकाश के नीचे खीर रखकर प्रातः प्रसाद ग्रहण करने से आरोग्य व धन बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॐ महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Sacred full moon night of Goddess Mahalakshmi ('Ko Jagarti? — Who stays awake?'). Moon showers 16 kalas of healing nectar onto kheer placed beneath open moonlight.",
        "bn": "বাঙালির ঘরে ঘরে কোজাগরী মা লক্ষ্মীর আরাধনা ও আলপনা। শাস্ত্রমতে আজ ১৬ কলায় পূর্ণ চন্দ্রের অমৃতকণা বর্ষিত হয়।",
        "hi": "मां महालक्ष्मी के रात्रि जागरण की कोजागरी पूर्णिमा। सोलह कलाओं से युक्त चंद्रमा की चांदनी में खीर रखने से आरोग्य व अमृत कृपा मिलती है।"
      },
      "rituals": {
        "en": [
          "Draw rice-flour Alpona & Lakshmi footprints at doorway",
          "Worship Goddess Lakshmi at Nishita / evening with Kauri & owl emblem",
          "Offer coconut laddoo (Narkel Naru), paddy stalks & Kheer",
          "Leave Kheer under open moonlight"
        ],
        "bn": [
          "দরজায় চালের গুঁড়োর আলপনা ও লক্ষ্মীর পদচিহ্ন অঙ্কন",
          "প্রদোষ ও নিশীথে লক্ষ্মী পাঁচালী পাঠ ও পূজা",
          "নারকেল নাড়ু, খই, মুড়কি ও পায়েস ভোগ",
          "চন্দ্রালোকে পায়েস স্থাপন"
        ],
        "hi": [
          "प्रवेश द्वार पर स्वास्तिक व मां लक्ष्मी के पदचिह्न बनाएं",
          "रात्रि में महालक्ष्मी स्तोत्र व कनकधारा पाठ",
          "चांदनी में गाय के दूध की खीर रखें",
          "रात्रि जागरण कर दीप दान करें"
        ]
      }
    },
    {
      "id": "karwa-chauth",
      "name": {
        "en": "Karwa Chauth",
        "bn": "করবা চৌথ ব্রত",
        "hi": "करवा चौथ व्रत"
      },
      "dateStr": "2025-10-10",
      "date": {
        "en": "October 10, 2025",
        "bn": "১০ অক্টোবর, ২০২৫",
        "hi": "१० अक्टूबर २०२५"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Krishna Chaturthi (Chandrodaya)",
        "bn": "কৃষ্ণা চতুর্থী (চন্দ্রোদয়)",
        "hi": "कार्तिक कृष्ण चतुर्थी (चंद्रोदय)"
      },
      "tithi_window": "10:54 PM – 7:39 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Marital Harmony",
        "bn": "দাম্পত্য ব্রত",
        "hi": "अखंड सौभाग्य"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Puja: 5:15 PM – 6:45 PM · Moonrise: 7:42 PM",
        "bn": "সন্ধ্যা পূজা: 5:15 PM – 6:45 PM · চন্দ্রোদয়: 7:42 PM",
        "hi": "पूजा: 5:15 PM – 6:45 PM · चंद्रोदय: 7:42 PM"
      },
      "parana": {
        "en": "Moonrise (Arghya): 7:42 PM",
        "bn": "চন্দ্রোদয় ও অর্ঘ্য: 7:42 PM",
        "hi": "चंद्रोदय व अर्घ्य: 7:42 PM"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Krittika",
        "bn": "কৃত্তিকা",
        "hi": "कृत्तिका"
      },
      "nakshatra_index": 2,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Venus & Moon Harmony: Offer Arghya to rising Moon through sieve with raw milk & white flowers for relationship harmony.",
        "bn": "শুক্র ও চন্দ্র মঙ্গল: চন্দ্রোদয়ের পর চালুনি ও কাঁচা দুধের অর্ঘ্যে দাম্পত্য সম্পর্ক মধুর ও স্থায়ী হয়।",
        "hi": "शुक्र व चंद्र बल: चंद्रोदय पर चलनी से चंद्र दर्शन कर कच्चे दूध से अर्घ्य देने से दांपत्य प्रेम प्रगाढ़ होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमः शिवायै शर्वाण्यै सौभाग्यं सन्ततिं शुभाम् । प्रयच्छ भक्तियुक्तानां नारीणां हरवल्लभे ॥",
      "desc": {
        "en": "Sacred Nirjala fast observed by married women from sunrise until Moonrise for spouse's longevity, marital bliss, and Goddess Chauth Mata / Shiva-Parvati blessings.",
        "bn": "দাম্পত্য কল্যাণ ও স্বামীর দীর্ঘায়ু কামনায় চন্দ্রোদয় পর্যন্ত নির্জলা উপবাস ও সন্ধ্যায় চন্দ্রকে অর্ঘ্য দানের পবিত্র ব্রত।",
        "hi": "पति की दीर्घायु और अखंड सौभाग्य के लिए सूर्योदय से चंद्रोदय तक निर्जला व्रत एवं चंद्रमा को अर्घ्य देने का पावन पर्व।"
      },
      "rituals": {
        "en": [
          "Take dawn Sargi meal before sunrise",
          "Listen to Karwa Chauth Vrat Katha in afternoon",
          "Break fast only after local Moonrise sight & Arghya",
          "Seek spouse & elders' blessings"
        ],
        "bn": [
          "সূর্যোদয়ের পূর্বে সরগী গ্রহণ করে নির্জলা সংকল্প",
          "বিকেলে করবা চৌথ ব্রতকথা শ্রবণ",
          "স্থানীয় চন্দ্রোদয়ের পর চন্দ্রার্ঘ্য দিয়ে উপবাস ভঙ্গ",
          "গুরুজনদের প্রণাম"
        ],
        "hi": [
          "सूर्योदय पूर्व सरगी ग्रहण कर व्रत संकल्प",
          "सायंकाल करवा चौथ व्रत कथा का श्रवण",
          "स्थानीय चंद्रोदय उपरांत अर्घ्य देकर व्रत खोलें",
          "बड़ों के चरण स्पर्श कर आशीर्वाद लें"
        ]
      }
    },
    {
      "id": "dhanteras",
      "name": {
        "en": "Dhanteras (Dhanvantari Trayodashi)",
        "bn": "ধনতেরাস (ধন্বন্তরি ত্রয়োদশী)",
        "hi": "धनतेरस (धन्वंतरि जयंती)"
      },
      "dateStr": "2025-10-18",
      "date": {
        "en": "October 18, 2025",
        "bn": "১৮ অক্টোবর, ২০২৫",
        "hi": "१८ अक्टूबर २०२५"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Krishna Trayodashi (Pradosh)",
        "bn": "কৃষ্ণা ত্রয়োদশী (প্রদোষ কাল)",
        "hi": "कार्तिक कृष्ण त्रयोदशी (प्रदोष)"
      },
      "tithi_window": "12:19 PM – 1:52 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Health & Wealth",
        "bn": "ধন ও আরোগ্য",
        "hi": "धन एवं आरोग्य"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 5:09 PM – 7:33 PM",
        "bn": "প্রদোষ কাল পূজা: 5:09 PM – 7:33 PM",
        "hi": "प्रदोष काल पूजा: 5:09 PM – 7:33 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Uttara Phalguni",
        "bn": "উত্তরফল্গুনী",
        "hi": "उत्तर फाल्गुनी"
      },
      "nakshatra_index": 11,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Health & Wealth Protection (Lal Kitab): Light 4-wick mustard-oil Yama Deepam outside doorway facing South in Pradosh Kaal.",
        "bn": "আরোগ্য ও অর্থ রক্ষা: প্রদোষ কালে ঘরের বাইরে দক্ষিণমুখী চৌমুখী প্রদীপ (যমদীপ) জ্বালিয়ে ধনে বীজ ও ধাতু ক্রয় করুন।",
        "hi": "आरोग्य व धन रक्षा: प्रदोष काल में मुख्य द्वार के बाहर दक्षिणमुखी चौमुखी यम दीपक प्रज्वलित करें व साबुत धनिया खरीदें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते महासुदर्शनाय वासुदेवाय धन्वन्तरये ॥",
      "desc": {
        "en": "Commencement of the 5-day Deepavali festival honoring Lord Dhanvantari (God of Ayurveda), Kubera, and Yama Deepam for health and prosperity.",
        "bn": "দীপাবলি পঞ্চোৎসবের প্রথম দিন — আয়ুর্বেদের জনক ভগবান ধন্বন্তরি ও কুবেরের পূজা, স্বর্ণ-রৌপ্য-পাত্র ক্রয় এবং দক্ষিণমুখী যমদীপ দান।",
        "hi": "पंचदिवसीय दीपोत्सव का प्रथम दिन — आरोग्य देवता भगवान धन्वंतरि व कुबेर जी का पूजन, शुभ धातु क्रय व यम दीपदान।"
      },
      "rituals": {
        "en": [
          "Perform Dhanvantari & Kubera Puja during Pradosh Kaal",
          "Purchase brass/silver utensil, gold, or coriander seeds",
          "Light South-facing 4-wick Yama Deepam outdoors",
          "Prepare clean home entrance for Diwali"
        ],
        "bn": [
          "প্রদোষ কালে ধন্বন্তরি, লক্ষ্মী ও কুবেরের পূজা",
          "পিতল/রুপোর পাত্র, স্বর্ণ বা গোটা ধনে ক্রয়",
          "সন্ধ্যায় বাইরে দক্ষিণমুখী যমপ্রদীপ প্রজ্জ্বলন",
          "ঘর আলোকসজ্জার প্রস্তুতি"
        ],
        "hi": [
          "प्रदोष काल में धन्वंतरि व कुबेर पूजन",
          "सोना-चांदी, पीतल के बर्तन या धनिया क्रय करें",
          "दक्षिण दिशा की ओर यम दीपदान करें",
          "दीपोत्सव की स्वच्छता व सजावट"
        ]
      }
    },
    {
      "id": "diwali",
      "name": {
        "en": "Diwali (Lakshmi-Ganesha Puja)",
        "bn": "দীপাবলি ও মহালক্ষ্মী পূজা",
        "hi": "दीपावली (महालक्ष्मी पूजन)"
      },
      "dateStr": "2025-10-20",
      "date": {
        "en": "October 20, 2025",
        "bn": "২০ অক্টোবর, ২০২৫",
        "hi": "२० अक्टूबर २०२५"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Kartika Amavasya (Pradosh Kaal)",
        "bn": "কার্তিক অমাবস্যা (প্রদোষ কাল)",
        "hi": "कार्तिक अमावस्या (प्रदोष काल)"
      },
      "tithi_window": "3:45 PM – 5:55 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Festival of Lights",
        "bn": "আলোর মহোৎসব",
        "hi": "दीपोत्सव"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 5:07 PM – 7:31 PM",
        "bn": "প্রদোষ কাল পূজা: 5:07 PM – 7:31 PM",
        "hi": "प्रदोष काल पूजा: 5:07 PM – 7:31 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Sarva-Graha Illumination (Siddh Sutra): Light earthen ghee/mustard diyas in every corner and keep a clay piggy bank in the West direction.",
        "bn": "সর্বগ্রহ ও লক্ষ্মী কৃপা: প্রতিটি ঘরে ঘিয়ের প্রদীপ ও পশ্চিম কোণে মাটির ভাঁড়ে সঞ্চয় স্থাপন করলে অর্থ-স্থায়িত্ব বাড়ে।",
        "hi": "लक्ष्मी-गणेश सिद्धि: घर के हर कोने में घी/तिल के दीपक जलाएं तथा पश्चिम दिशा में मिट्टी की गुल्लक में धन संचय प्रारंभ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ तमसो मा ज्योतिर्गमय । ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॥",
      "desc": {
        "en": "Grand Festival of Lights celebrating Lord Rama's return to Ayodhya and Pradosh Kaal Lakshmi-Ganesha-Kuber Puja for auspicious wealth and wisdom.",
        "bn": "তমসো মা জ্যোতির্গময় — প্রদোষ কালে মা মহালক্ষ্মী, গণেশ ও কুবের পূজা এবং গৃহ জুড়ে সারিবদ্ধ দীপাবলির প্রদীপ প্রজ্বলন।",
        "hi": "श्री राम के अयोध्या आगमन का महापर्व। प्रदोष व स्थिर लग्न में महालक्ष्मी, गणेश व कुबेर पूजन तथा संपूर्ण घर का दीप-अलंकृतीकरण।"
      },
      "rituals": {
        "en": [
          "Illuminate residence with rows of earthen oil/ghee Diyas",
          "Perform Lakshmi-Ganesha-Kuber Puja in Pradosh Kaal",
          "Recite Shri Suktam & Kanakadhara Stotram",
          "Draw door rangoli/Alpona & share sweets"
        ],
        "bn": [
          "ঘরের সর্বত্র সারি সারি মাটির প্রদীপ প্রজ্বলন",
          "প্রদোষে অলক্ষ্মী বিদায় ও লক্ষ্মী-গণেশ পূজা",
          "শ্রীসূক্ত ও লক্ষ্মী পাঁচালি পাঠ",
          "দরজায় আলপনা ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "प्रदोष व स्थिर लग्न में लक्ष्मी-गणेश-कुबेर पूजन",
          "घर के प्रत्येक कोने में मिट्टी के दीपक प्रज्वलित करें",
          "द्वार पर शुभ लाभ, स्वास्तिक व रंगोली सजाएं",
          "श्री सूक्त व आरती उपरांत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "kali-puja",
      "name": {
        "en": "Shyama Kali Puja (Nishita Kaal)",
        "bn": "শ্রীশ্রী শ্যামা কালীপূজা (নিশীথ কাল)",
        "hi": "श्यामा काली पूजा (निशीथ काल)"
      },
      "dateStr": "2025-10-20",
      "date": {
        "en": "October 20, 2025",
        "bn": "২০ অক্টোবর, ২০২৫",
        "hi": "२० अक्टूबर २०२५"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Amavasya Nishita Kaal (Shyama Puja)",
        "bn": "অমাবস্যা নিশীথ কাল (শ্যামা পূজা)",
        "hi": "अमावस्या निशीथ काल (काली पूजा)"
      },
      "tithi_window": "3:45 PM – 5:55 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Shyama Puja",
        "bn": "শ্যামা কালীপূজা",
        "hi": "निशीथ काली"
      },
      "accentColor": "#7C3AED",
      "muhurat": {
        "en": "Nishita Kaal: 10:57 PM – 11:45 PM",
        "bn": "নিশীথ কাল পূজা: 10:57 PM – 11:45 PM",
        "hi": "निशीथ काल पूजा: 10:57 PM – 11:45 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Shani & Fear Removal (Lal Kitab): Offer 108 red hibiscus garland & mustard-oil lamp in Nishita Kaal; recite Kali Kavach.",
        "bn": "রাহু-শনি ও অশুভ নাশ: নিশীথ কালে ১০৮ রক্তজবার মালা ও সর্ষের তেলের প্রদীপ নিবেদন করে কালী কবচ পাঠ করুন।",
        "hi": "राहु-शनि व भय मुक्ति: निशीथ काल में मां काली को लाल गुड़हल की माला व सरसों के तेल का दीप अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ क्रीं कालिकायै नमः । जयन्ती मङ्गला काली भद्रकाली कपालिनी ॥",
      "desc": {
        "en": "Revered Bengali & Tantrik worship of Dakshina Kali performed strictly in midnight Nishita Kaal when Amavasya prevails at midnight, destroying fear, Rahu-Shani affliction, and darkness.",
        "bn": "বাঙালির অন্যতম শ্রেষ্ঠ মহোৎসব — অমাবস্যার নিশীথ কালে মা শ্যামা কালীর মহাপূজা, ১০৮ প্রদীপ ও রক্তজবা অর্পণ, চণ্ডীপাঠ ও অঞ্জলি।",
        "hi": "बंगाल व तंत्र परंपरा की पावन निशीथ काली पूजा। अमावस्या की अर्धरात्रि में मां दक्षिणा काली की अर्चना राहु-शनि व सर्वबाधा का नाश करती है।"
      },
      "rituals": {
        "en": [
          "Fast during daytime & purify puja altar",
          "Worship Dakshina Kali strictly in midnight Nishita Kaal",
          "Offer red hibiscus flowers, sweets & lotus",
          "Chant Kali Sahasranama or Adya Stotram"
        ],
        "bn": [
          "দিনের বেলা উপবাস ও নিশীথে মহাপূজার সংকল্প",
          "রক্তজবা মালা, বেলপাতা ও কারণ/পঞ্চমকার ভোগ অর্পণ",
          "চৌদ্দ শাক ও চৌদ্দ প্রদীপ (ভূত চতুর্দশী পূর্বদিন) পালন",
          "নিশীথে পুষ্পাঞ্জলি ও আরতি"
        ],
        "hi": [
          "दिन में उपवास व रात्रि निशीथ काल में महापूजा",
          "लाल गुड़हल की माला व नैवेद्य अर्पण",
          "काली सहस्रनाम व स्तोत्र पाठ",
          "अर्धरात्रि आरती व प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "bhai-dooj",
      "name": {
        "en": "Bhai Dooj (Bhai Phonta / Yama Dwitiya)",
        "bn": "ভাইফোঁটা (ভ্রাতৃদ্বিতীয়া)",
        "hi": "भाई दूज (यम द्वितीया)"
      },
      "dateStr": "2025-10-23",
      "date": {
        "en": "October 23, 2025",
        "bn": "২৩ অক্টোবর, ২০২৫",
        "hi": "२३ अक्टूबर २०२५"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Kartika Shukla Dwitiya",
        "bn": "কার্তিক শুক্লা ভ্রাতৃদ্বিতীয়া",
        "hi": "कार्तिक शुक्ल द्वितीया"
      },
      "tithi_window": "8:17 PM – 10:47 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sibling Grace",
        "bn": "ভ্রাতৃদ্বিতীয়া",
        "hi": "भ्रातृ स्नेह"
      },
      "accentColor": "#0EA5E9",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:29 PM – 2:47 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:29 PM – 2:47 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:29 PM – 2:47 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Vishakha",
        "bn": "বিশাখা",
        "hi": "विशाखा"
      },
      "nakshatra_index": 15,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Yama & Mars Shield: Apply white sandalwood + kajal/curd Phonta in Aparahna and exchange gifts harmoniously.",
        "bn": "দীর্ঘায়ু ও ভ্রাতৃ-মঙ্গল: অপরাহ্নে শ্বেতচন্দন, দই ও কাজলের ফোঁটা দিয়ে প্রীতি-উপহার বিনিময় করুন।",
        "hi": "यम-यमुना कृपा: अपराह्न मुहूर्त में चंदन-रोली तिलक कर मिष्ठान्न व उपहार आदान-प्रदान करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা ॥",
      "desc": {
        "en": "Sacred day honoring brother-sister love and Yama-Yamuna's blessing. Sisters apply sandalwood/kajal/yogurt tilak (Phonta) praying for their brothers' immortality.",
        "bn": "ভাইয়ের দীর্ঘায়ু কামনায় বোনদের চন্দন-দই-কাজলের ফোঁটা দান ('ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা') ও আনন্দভোজ।",
        "hi": "यम और यमुना के स्नेह से जुड़ा पावन भ्रातृद्वितीया पर्व। बहनें भाई के मस्तक पर रोली-अक्षत का तिलक कर दीर्घायु की प्रार्थना करती हैं।"
      },
      "rituals": {
        "en": [
          "Perform Bhai Phonta / Tikka ritual during Aparahna",
          "Place paddy, Durva & diya around brother's seat",
          "Apply sandalwood, yogurt & kajal tilak",
          "Serve festive lunch & exchange heartfelt gifts"
        ],
        "bn": [
          "অপরাহ্নে আসনে ধান-দূর্বা, শঙ্খ ও প্রদীপ স্থাপন",
          "চন্দন, দই ও কাজল দিয়ে ভাইয়ের কপালে ফোঁটা",
          "ভাই ও বোনদের প্রীতি-উপহার বিনিময়",
          "মধ্যাহ্নভোজ ও মিষ্টিমুখ"
        ],
        "hi": [
          "अपराह्न में भाई को आसन पर बैठाकर आरती व तिलक करें",
          "रोली, अक्षत व गोला भेंट करें",
          "मिष्ठान्न खिलाकर दीर्घायु की कामना करें",
          "स्नेहपूर्ण उपहार दें"
        ]
      }
    },
    {
      "id": "chhath-puja",
      "name": {
        "en": "Chhath Puja (Surya Shashthi)",
        "bn": "ছট পূজা (সূর্য ষষ্ঠী)",
        "hi": "छठ पूजा (सूर्य षष्ठी)"
      },
      "dateStr": "2025-10-27",
      "date": {
        "en": "October 27, 2025",
        "bn": "২৭ অক্টোবর, ২০২৫",
        "hi": "२७ अक्टूबर २०२५"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Kartika Shukla Shashthi",
        "bn": "কার্তিক শুক্লা ষষ্ঠী",
        "hi": "कार्तिक शुक्ल षष्ठी"
      },
      "tithi_window": "6:05 AM – 8:00 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Sun God Worship",
        "bn": "সূর্যদেব ও ছটী মাইয়া",
        "hi": "महापर्व छठ"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sandhya Arghya: 5:02 PM | Usha Arghya (Next Day): 5:38 AM",
        "bn": "সন্ধ্যা অর্ঘ্য: 5:02 PM | ঊষা অর্ঘ্য (পরদিন): 5:38 AM",
        "hi": "संध्या अर्घ्य: 5:02 PM | उषा अर्घ्य (अगले दिन): 5:38 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya, Health & Progeny Blessing (Sutra): Offer raw cow milk + water Arghya standing in river/pond facing Sun cleanly.",
        "bn": "সূর্য, স্বাস্থ্য ও সন্তান মঙ্গল: সূর্যকে কাঁচা দুধ ও জলের অর্ঘ্য নিবেদন করলে নেত্র, অস্থি ও সন্তান-ভাগ্য সুদৃঢ় হয়।",
        "hi": "सूर्य, स्वास्थ्य व संतान कृपा: जल में खड़े होकर सूर्य को कच्चे दूध व जल का अर्घ्य देने से आरोग्य व संतान सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ एहि सूर्य सहस्त्रांशो तेजोराशे जगत्पते । अनुकम्पय मां भक्त्या गृहाणार्घ्यं दिवाकर ॥",
      "desc": {
        "en": "Four-day Vedic mahaparva dedicated to Surya Bhagavan and Chhathi Maiya featuring 36-hour Nirjala fast and Arghya to both setting and next morning's rising Sun.",
        "bn": "প্রত্যক্ষ দেবতা সূর্য ও ছটী মাইয়ার চার দিনের মহাব্রত — নহায়-খায়, খরনা, অস্তগামী সূর্যকে সন্ধ্যা অর্ঘ্য ও পরদিন প্রভাতে উদীয়মান সূর্যকে ঊষা অর্ঘ্য।",
        "hi": "प्रत्यक्ष देव भगवान सूर्य व छठी मइया की उपासना का चार दिवसीय महापर्व — नहाय-खाय, खरना, सायंकालीन अर्घ्य एवं उषा अर्घ्य।"
      },
      "rituals": {
        "en": [
          "Four-day austerity: Nahay-Khay, Kharna, Sandhya & Usha Arghya",
          "Prepare pure Thekua in ghee & jaggery on clean stove",
          "Arrange seasonal fruits & sugarcane in bamboo Soop",
          "Offer Arghya to setting & next morning's rising Sun"
        ],
        "bn": [
          "চার দিনের সংযম: নহায়-খায়, খরনা, সন্ধ্যা অর্ঘ্য ও ঊষা অর্ঘ্য",
          "শুদ্ধ ঘি ও গুড়ে পবিত্র ঠেকুয়া প্রসাদ",
          "বাঁশের ডালা ও কুলোয় ফল, আখ ও প্রদীপ সাজানো",
          "জলে দাঁড়িয়ে অস্ত ও উদয়কালীন সূর্যার্ঘ্য"
        ],
        "hi": [
          "चार दिवसीय व्रत: नहाय-खाय, खरना, संध्या व उषा अर्घ्य",
          "शुद्ध घी व गुड़ से पवित्र ठेकुआ प्रसाद निर्माण",
          "बांस के सूप व दउरा में फल व गन्ना सजाएं",
          "अस्ताचल व उदीयमान सूर्य को अर्घ्य"
        ]
      }
    },
    {
      "id": "devutthana-ekadashi",
      "name": {
        "en": "Devutthana (Prabodhini) Ekadashi & Tulsi Vivah",
        "bn": "দেবউত্থান একাদশী ও তুলসী বিবাহ",
        "hi": "देवउठनी एकादशी एवं तुलसी विवाह"
      },
      "dateStr": "2025-11-02",
      "date": {
        "en": "November 2, 2025",
        "bn": "২ নভেম্বর, ২০২৫",
        "hi": "२ नवंबर २०२५"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Kartika Shukla Ekadashi",
        "bn": "কার্তিক শুক্লা একাদশী",
        "hi": "कार्तिक शुक्ल एकादशी"
      },
      "tithi_window": "9:12 AM – 7:32 AM (+1d)",
      "category": "ekadashi",
      "badge": {
        "en": "Auspicious Awakened",
        "bn": "মহা একাদশী",
        "hi": "तुलसी विवाह"
      },
      "accentColor": "#10B981",
      "muhurat": {
        "en": "Puja Window: 5:41 AM – 7:41 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 5:41 AM – 7:41 AM",
        "hi": "प्रातः पूजा मुहूर्त: 5:41 AM – 7:41 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 5:41 AM – 7:32 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 5:41 AM – 7:32 AM",
        "hi": "द्वादशी पारण (अगले दिन): 5:41 AM – 7:32 AM"
      },
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Purva Bhadrapada",
        "bn": "পূর্বভাদ্রপদ",
        "hi": "पूर्वभाद्रपद"
      },
      "nakshatra_index": 24,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Vishnu & Marital Harmony: Light ghee lamp beneath Tulsi plant in evening and break fast in next morning's Parana window.",
        "bn": "বিষ্ণু ও দাম্পত্য মঙ্গল: সন্ধ্যায় তুলসী তলায় ঘিয়ের প্রদীপ জ্বালিয়ে পরদিন নির্দিষ্ট দ্বাদশী পারণ সময়ে ব্রত ভঙ্গ করুন।",
        "hi": "विष्णु व दांपत्य कृपा: संध्या में तुलसी जी के समक्ष घी का दीपक जलाकर अगले दिन शुभ पारण काल में व्रत खोलें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ उत्तिष्ठोत्तिष्ठ गोविन्द त्यज निद्रां जगत्पते । त्वयि सुप्ते जगत्सुप्तमुत्थिते चोत्थितं जगत् ॥",
      "desc": {
        "en": "Lord Vishnu awakens from Chaturmas cosmic slumber. Devotees perform Tulsi Vivah with Lord Shaligram, unlocking auspicious marriage & Griha Pravesh muhurats.",
        "bn": "চাতুর্মাস্যের পর শ্রীশ্রী হরির যোগনিদ্রা ভঙ্গ। তুলসী মঞ্চে শালগ্রাম শিলার সাথে তুলসী দেবীর বিবাহ ও শুভ মাঙ্গলিক কাজের সূচনা।",
        "hi": "चार माह के चातुर्मास पश्चात भगवान विष्णु का जागरण। तुलसी-शालिग्राम विवाह तथा सभी मांगलिक विवाह मुहूर्तों का पुनरारंभ।"
      },
      "rituals": {
        "en": [
          "Wake Lord Vishnu chanting awakening shlokas & blowing conch",
          "Solemnize Tulsi–Shaligram wedding",
          "Offer sugarcane, Ber & seasonal produce",
          "Observe grain-free fast & break at Parana time"
        ],
        "bn": [
          "শঙ্খ ও ঘণ্টা বাজিয়ে নারায়ণের জাগরণ বন্দনা",
          "তুলসী মঞ্চ সাজিয়ে শালগ্রাম-তুলসী বিবাহ",
          "আখ, পানিফল ও ফলমূল নিবেদন",
          "অন্ন-বর্জিত উপবাস ও পরদিন পারণ"
        ],
        "hi": [
          "शंख-घंटा ध्वनि से श्रीहरि का जागरण",
          "तुलसी-शालिग्राम मंगल विवाह",
          "गन्ना, सिंघाड़ा व आंवला अर्पण",
          "अन्न त्याग व्रत व पारण समय में फलाहार समाप्त"
        ]
      }
    },
    {
      "id": "gita-jayanti",
      "name": {
        "en": "Gita Jayanti (Mokshada Ekadashi)",
        "bn": "গীতা জয়ন্তী (মোক্ষদা একাদশী)",
        "hi": "गीता जयंती (मोक्षदा एकादशी)"
      },
      "dateStr": "2025-12-01",
      "date": {
        "en": "December 1, 2025",
        "bn": "১ ডিসেম্বর, ২০২৫",
        "hi": "१ दिसंबर २०२५"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Margashirsha Shukla Ekadashi",
        "bn": "অগ্রহায়ণ (মার্গশীর্ষ) শুক্লা একাদশী",
        "hi": "मार्गशीर्ष शुक्ल एकादशी"
      },
      "tithi_window": "9:29 PM – 7:01 PM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Eternal Wisdom",
        "bn": "গীতা জয়ন্তী",
        "hi": "गीता ज्ञान"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Puja Window: 5:59 AM – 7:59 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 5:59 AM – 7:59 AM",
        "hi": "प्रातः पूजा मुहूर्त: 5:59 AM – 7:59 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 6:00 AM – 8:21 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 6:00 AM – 8:21 AM",
        "hi": "द्वादशी पारण (अगले दिन): 6:00 AM – 8:21 AM"
      },
      "hindu_month": {
        "en": "Margashirsha",
        "bn": "অগ্রহায়ণ",
        "hi": "मार्गशीर्ष"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Revati",
        "bn": "রেবতী",
        "hi": "रेवती"
      },
      "nakshatra_index": 26,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Dharma Clarity: Recite Bhagavad Gita Chapter 12/15 and gift a Gita book to a sincere student.",
        "bn": "ধর্ম ও গুরু-কৃপা: শ্রীমদ্ভগবদ্গীতার দ্বাদশ বা পঞ্চদশ অধ্যায় পাঠ এবং গীতা গ্রন্থ দান মানসিক দ্বন্দ্ব ও পিতৃ-বাধা দূর করে।",
        "hi": "धर्म व ज्ञान बल: श्रीमद्भगवद्गीता के 12वें या 15वें अध्याय का पाठ व पुस्तक भेंट करने से पितृ व निर्णय बाधा दूर होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ यदा यदा हि धर्मस्य ग्लानिर्भवति भारत । अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥",
      "desc": {
        "en": "Sacred anniversary of the Bhagavad Gita revealed by Lord Krishna to Arjuna at Kurukshetra, coinciding with Mokshada Ekadashi.",
        "bn": "কুরুক্ষেত্র রণাঙ্গনে ভগবান শ্রীকৃষ্ণের মুখনিঃসৃত অমর শ্রীমদ্ভগবদ্গীতা উপদেশের শুভ আবির্ভাব তিথি ও মোক্ষদা একাদশী।",
        "hi": "कुरुक्षेत्र में भगवान श्री कृष्ण द्वारा अर्जुन को दिए गए श्रीमद्भगवद्गीता उपदेश का पावन प्राकट्य दिवस एवं मोक्षदा एकादशी व्रत।"
      },
      "rituals": {
        "en": [
          "Worship the sacred Bhagavad Gita with flowers & lamp",
          "Recite all 18 chapters or selected Gita verses",
          "Observe Ekadashi fast for ancestors' liberation",
          "Share copies of the Gita with students"
        ],
        "bn": [
          "পুষ্প-চন্দনে শ্রীমদ্ভগবদ্গীতা গ্রন্থ পূজা",
          "গীতা অধ্যায় পাঠ ও শ্রবণ",
          "একাদশীর অন্নহীন ব্রত পালন ও পরদিন পারণ",
          "ভক্ত ও শিক্ষার্থীদের গীতা উপহার দান"
        ],
        "hi": [
          "गीता ग्रंथ का रोली-चंदन से पूजन",
          "श्रीमद्भगवद्गीता के अध्यायों का सस्वर पाठ",
          "पितरों की शांति हेतु एकादशी उपवास व पारण",
          "विद्यार्थियों को गीता भेंट करें"
        ]
      }
    }
  ],
  "2026": [
    {
      "id": "makar-sankranti",
      "name": {
        "en": "Makar Sankranti (Pongal)",
        "bn": "মকর সংক্রান্তি (পৌষ পার্বণ)",
        "hi": "मकर संक्रांति"
      },
      "dateStr": "2026-01-14",
      "date": {
        "en": "January 14, 2026",
        "bn": "১৪ জানুয়ারি, ২০২৬",
        "hi": "१४ जनवरी २०२६"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Solar Ingress into Capricorn (Uttarayan)",
        "bn": "সূর্যের মকর রাশিতে উত্তরায়ণ প্রবেশ",
        "hi": "सूर्य का मकर राशि में उत्तरायण प्रवेश"
      },
      "tithi_window": "Sankranti: 3:07 PM",
      "category": "major",
      "badge": {
        "en": "Harvest & Solar",
        "bn": "সূর্য সংক্রান্তি",
        "hi": "सौर पर्व"
      },
      "accentColor": "#F59E0B",
      "muhurat": {
        "en": "Punya Kaal: 3:07 PM – 5:12 PM (Ingress 3:07 PM)",
        "bn": "পুণ্যকাল: 3:07 PM – 5:12 PM (সংক্রান্তি 3:07 PM)",
        "hi": "पुण्य काल: 3:07 PM – 5:12 PM (संक्रांति 3:07 PM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Pausha",
        "bn": "পৌষ",
        "hi": "पौष"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Anuradha",
        "bn": "অনুরাধা",
        "hi": "अनुराधा"
      },
      "nakshatra_index": 16,
      "moon_rashi_index": 7,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Lal Kitab & Sutra Remedy: Offer copper-vessel Surya Arghya with red sandalwood and donate black sesame + jaggery to elders.",
        "bn": "সিদ্ধ সূত্র ও লাল কিতাব উপায়: তামার পাত্রে সূর্যার্ঘ্য ও কালো তিল-গুড় দান সূর্য ও শনি দোষ প্রশমন করে।",
        "hi": "सिद्ध सूत्र व लाल किताब उपाय: तांबे के लोटे से सूर्य अर्घ्य व काले तिल-गुड़ का दान सूर्य-शनि दोष शांत करता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ सूर्याय नमः आदित्याय विद्महे प्रभाकराय धीमहि ॥",
      "desc": {
        "en": "Sacred solar ingress into Makara (Capricorn) marking Uttarayan, the auspicious northern journey of the Sun. Celebrated with holy river dips, charity of sesame (til) & jaggery, and harvest feasts.",
        "bn": "সূর্যদেবের মকর রাশিতে উত্তরায়ণ গমন। পুণ্যস্নান, তিল-গুড় দান, পৌষ পার্বণের নতুন ধানের পিঠেপুলি উৎসব এবং শুভ সূচনা।",
        "hi": "सूर्यदेव का मकर राशि में प्रवेश और उत्तरायण का शुभारंभ। गंगा स्नान, तिल-गुड़ दान और नव अन्न का पावन उत्सव।"
      },
      "rituals": {
        "en": [
          "Holy bath at dawn with sesame seeds in water",
          "Surya Arghya in a copper Kalash facing East",
          "Donate Til, jaggery, khichdi, and warm clothes",
          "Share sesame-jaggery sweets for goodwill"
        ],
        "bn": [
          "প্রাতঃকালে স্নানের জলে কালো তিল মিশিয়ে পুণ্যস্নান",
          "তামার পাত্রে রক্তচন্দন ও লাল ফুল দিয়ে সূর্যার্ঘ্য",
          "তিল, গুড়, খিচুড়ি ও শীতবস্ত্র দান",
          "পৌষ পার্বণের পিঠেপুলি ও তিলকুট ভক্ষণ"
        ],
        "hi": [
          "प्रातः जल में तिल डालकर पवित्र स्नान",
          "तांबे के पात्र में रोली व लाल पुष्प डालकर सूर्य को अर्घ्य",
          "तिल, गुड़, खिचड़ी व ऊनी वस्त्रों का दान",
          "तिल-गुड़ प्रसाद का वितरण"
        ]
      }
    },
    {
      "id": "vasant-panchami",
      "name": {
        "en": "Saraswati Puja (Vasant Panchami)",
        "bn": "সরস্বতী পূজা (বসন্ত পঞ্চমী)",
        "hi": "सरस्वती पूजा (बसंत पंचमी)"
      },
      "dateStr": "2026-01-23",
      "date": {
        "en": "January 23, 2026",
        "bn": "২৩ জানুয়ারি, ২০২৬",
        "hi": "२३ जनवरी २०२६"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Magha Shukla Panchami",
        "bn": "মাঘ শুক্ল পঞ্চমী",
        "hi": "माघ शुक्ल पंचमी"
      },
      "tithi_window": "2:28 AM – 1:46 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wisdom & Arts",
        "bn": "বিদ্যা ও কলা",
        "hi": "विद्या व ज्ञान"
      },
      "accentColor": "#EAB308",
      "muhurat": {
        "en": "Madhyahna Puja: 10:42 AM – 12:54 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:42 AM – 12:54 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:42 AM – 12:54 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Purva Bhadrapada",
        "bn": "পূর্বভাদ্রপদ",
        "hi": "पूर्वभाद्रपद"
      },
      "nakshatra_index": 24,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Budha & Guru Strength (Sutra): Keep North-East study desk bright & clean; offer yellow flowers for focus and speech clarity.",
        "bn": "বুধ ও বৃহস্পতি বলবর্ধক উপায়: ঈশান কোণে পড়ার টেবিল পরিষ্কার রেখে মা সরস্বতীকে পলাশ ও হলুদ ফুল নিবেদন করুন।",
        "hi": "बुध व गुरु बल उपाय: ईशान कोण में अध्ययन कक्ष स्वच्छ रखकर मां सरस्वती को पीले पुष्प अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ ऐं सरस्वत्यै नमः । या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता ॥",
      "desc": {
        "en": "Adoration of Goddess Saraswati, divine embodiment of wisdom, music, arts, and speech. Marks the arrival of Spring and Vidyarambha (Haathe-khori) for young learners.",
        "bn": "জ্ঞান, বিদ্যা, সুর ও শিল্পের দেবী মা সরস্বতীর মহতী আরাধনা। বসন্ত ঋতুর আবাহন ও শিশুদের বিদ্যারম্ভ বা হাতেখড়ির পুণ্য তিথি।",
        "hi": "विद्या, बुद्धि, वाणी और संगीत की अधिष्ठात्री मां सरस्वती का पावन आविर्भाव दिवस। विद्यारंभ संस्कार और पीले वस्त्र धारण का विधान।"
      },
      "rituals": {
        "en": [
          "Wear yellow or white sattvic garments",
          "Offer marigold, Palash blooms, and Ber fruit",
          "Bless books, pens, and musical instruments at the altar",
          "Initiate Haathe-khori for young children"
        ],
        "bn": [
          "হলুদ বা শ্বেত বসন পরিধান করে মাতৃবন্দনা",
          "পলাশ ফুল, গাঁদা ও কুল ফল নিবেদন করে পুষ্পাঞ্জলি",
          "বই, খাতা, কলম ও বাদ্যযন্ত্র দেবীর চরণে স্থাপন",
          "শিশুদের শুভ হাতেখড়ি অনুষ্ঠান"
        ],
        "hi": [
          "पीले या श्वेत वस्त्र पहनकर देवी सरस्वती का पूजन",
          "पीले गेंदे के पुष्प, पलाश व बेर अर्पित करें",
          "पुस्तकें, कलम व वाद्य यंत्रों का पूजन",
          "बच्चों का विद्यारंभ संस्कार करें"
        ]
      }
    },
    {
      "id": "maha-shivaratri",
      "name": {
        "en": "Maha Shivaratri",
        "bn": "মহা শিবরাত্রি",
        "hi": "महाशिवरात्रि"
      },
      "dateStr": "2026-02-15",
      "date": {
        "en": "February 15, 2026",
        "bn": "১৫ ফেব্রুয়ারি, ২০২৬",
        "hi": "१५ फ़रवरी २०२६"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Krishna Chaturdashi (Nishita Kaal)",
        "bn": "কৃষ্ণ চতুর্দশী (নিশীথ কাল)",
        "hi": "कृष्ण चतुर्दशी (निशीथ काल)"
      },
      "tithi_window": "5:05 PM – 5:34 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Supreme Vrat",
        "bn": "মহাব্রত",
        "hi": "महाव्रत"
      },
      "accentColor": "#6366F1",
      "muhurat": {
        "en": "Nishita Kaal: 11:26 PM – 12:14 AM (+1d)",
        "bn": "নিশীথ কাল পূজা: 11:26 PM – 12:14 AM (+1d)",
        "hi": "निशीथ काल पूजा: 11:26 PM – 12:14 AM (+1d)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon, Rahu & Saturn Shield (Sutra #441): Offer raw milk + water on Shivling with 3-leaf Belpatra and chant Om Namah Shivaya 108x.",
        "bn": "চন্দ্র, রাহু ও শনি শান্তি (সূত্র #৪৪১): শিবলিঙ্গে কাঁচা দুধ-জল ও অখণ্ড বেলপাতা অর্পণ করে ১০৮ বার 'ওঁ নমঃ শিবায়' জপ করুন।",
        "hi": "चंद्र, राहु व शनि शांति (सूत्र #441): शिवलिंग पर कच्चा दूध-जल व अखंड बेलपत्र चढ़ाकर 'ॐ नमः शिवाय' की 1 माला जपें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥",
      "desc": {
        "en": "Cosmic night of Lord Shiva and Mata Parvati's sacred union. Observed with fasting, four-prahara Rudrabhishek, and Maha Mrityunjaya chanting during Nishita Kaal.",
        "bn": "দেবাদিদেব মহাদেব ও মা পার্বতীর দিব্য মিলন রাত্রি। অহোরাত্র উপবাস, চার প্রহরে শিবলিঙ্গে পঞ্চামৃত অভিষেক ও মহামৃত্যুঞ্জয় জপ।",
        "hi": "देवाधिदेव महादेव और माता पार्वती के दिव्य विवाह की परम पावन महारात्रि। निर्जला व्रत, चारों प्रहर रुद्राभिषेक एवं महामृत्युंजय मंत्र जप।"
      },
      "rituals": {
        "en": [
          "Observe Nirjala or Phalahar fast across day and night",
          "Perform 4-Prahara Shivling Abhishek (Milk, Curd, Ghee, Honey, Ganga jal)",
          "Offer unbroken 3-leaf Belpatra and white sandalwood",
          "Chant Maha Mrityunjaya Mantra in Nishita Kaal"
        ],
        "bn": [
          "দিন-রাত্রি নির্জলা বা ফলাহার ব্রত পালন",
          "চার প্রহরে দুধ, দধি, ঘৃত, মধু ও গঙ্গাজলে অভিষেক",
          "অখণ্ড ত্রিপত্র বেলপাতা, ধুতরো ও শ্বেতচন্দন অর্পণ",
          "নিশীথ কালে রুদ্রাভিষেক ও মহামৃত্যুঞ্জয় জপ"
        ],
        "hi": [
          "अहोरात्र निर्जला अथवा फलाहार व्रत का संकल्प",
          "चारों प्रहर शिवलिंग का पंचामृत से अभिषेक",
          "अखंड बिल्वपत्र, भस्म व श्वेत चंदन अर्पण",
          "निशीथ काल में महामृत्युंजय जप व आरती"
        ]
      }
    },
    {
      "id": "holi",
      "name": {
        "en": "Holi & Dol Yatra",
        "bn": "দোলযাত্রা ও হোলি (রঙোৎসব)",
        "hi": "होली एवं धुलेंडी"
      },
      "dateStr": "2026-03-03",
      "date": {
        "en": "March 3, 2026",
        "bn": "৩ মার্চ, ২০২৬",
        "hi": "३ मार्च २०२६"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Phalguna Purnima",
        "bn": "ফাল্গুনী পূর্ণিমা",
        "hi": "फाल्गुन पूर्णिमा"
      },
      "tithi_window": "5:56 PM – 5:07 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Festival of Colors",
        "bn": "রঙের মহোৎসব",
        "hi": "रंगोत्सव"
      },
      "accentColor": "#EC4899",
      "muhurat": {
        "en": "Auspicious Morning: 5:56 AM – 8:56 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:56 AM – 8:56 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:56 AM – 8:56 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2082 · Shaka 1947 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Magha",
        "bn": "মঘা",
        "hi": "मघा"
      },
      "nakshatra_index": 9,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Chandra & Mangal Harmony (Siddh Sutra): Light camphor & offer coconut in Holika fire for mental clarity and obstacle removal.",
        "bn": "সিদ্ধ সূত্র উপায়: হোলিকা অগ্নিতে কর্পূর ও নারকেল আহুতি দিয়ে পূর্ণিমার চন্দ্রকে পায়েস অর্পণ করলে মানসিক অস্থিরতা দূর হয়।",
        "hi": "सिद्ध सूत्र उपाय: होलिका अग्नि में कपूर व नारियल अर्पित कर पूर्णिमा की चंद्र-कृपा से मानसिक शांति प्राप्त होती है।"
      },
      "caution": {
        "en": "Bhadra (Vishti Karana) Caution: 5:56 PM – 5:28 AM (+1d). Tie Rakhi / light Holika strictly after Bhadra concludes.",
        "bn": "ভদ্রা কাল (বিষ্টি করণ) সতর্কতা: 5:56 PM – 5:28 AM (+1d)। এই সময় এড়িয়ে রাখী বা হোলিকা দহন করুন।",
        "hi": "भद्रा (विष्टि करण) सावधानी: 5:56 PM – 5:28 AM (+1d)। भद्रा समाप्ति के उपरांत ही राखी या होलिका दहन शुभ है।"
      },
      "is_adhika": false,
      "shloka": "॥ राधे राधे गोविन्द गोविन्द राधे । वन्दे वृन्दावनचरं वन्दे गोपीमनोहरम् ॥",
      "desc": {
        "en": "Celebration of divine love of Sri Radha-Krishna (Dolotsav), Holika Dahan on the previous evening avoiding Bhadra, and joyous spring colors.",
        "bn": "শ্রীশ্রী রাধাকৃষ্ণের দোলপূর্ণিমা মহোৎসব। অশুভ শক্তির বিনাশে আগের সন্ধ্যায় ভদ্রামুক্ত কালে চাঁচর/হোলিকা দহন ও পরদিন আবির উৎসব।",
        "hi": "भक्त प्रह्लाद की भक्ति की विजय, भद्रा-रहित प्रदोष में होलिका दहन और अगले दिन राधा-कृष्ण का पावन रंगोत्सव।"
      },
      "rituals": {
        "en": [
          "Perform Holika Dahan on the preceding evening outside Bhadra Kaal",
          "Offer first organic Abir at the feet of Sri Radha-Krishna",
          "Play respectfully with herbal colors and flower petals",
          "Share sweets and seek blessings of elders"
        ],
        "bn": [
          "পূর্ব সন্ধ্যায় ভদ্রা কাল এড়িয়ে হোলিকা দহন বা চাঁচর",
          "রাধাকৃষ্ণের চরণে পবিত্র আবির ও দোল নিবেদন",
          "ভেষজ আবির ও ফুলে প্রীতি বিনিময়",
          "মালপোয়া ও মিষ্টি বিতরণ করে গুরুজনদের প্রণাম"
        ],
        "hi": [
          "पूर्व संध्या में भद्रा त्यागकर होलिका दहन पूजन",
          "राधा-कृष्ण को प्रथम अबीर-गुलाल अर्पित करें",
          "हर्बल गुलाल से सौहार्दपूर्ण होली खेलें",
          "गुझिया व ठंडाई का पारंपरिक प्रसाद बांटें"
        ]
      }
    },
    {
      "id": "chaitra-navratri",
      "name": {
        "en": "Chaitra Navratri, Ugadi & Gudi Padwa",
        "bn": "বাসন্তী নবরাত্রি ও হিন্দু নবসংবৎসর",
        "hi": "चैत्र नवरात्रि, गुड़ी पड़वा एवं नवसंवत्सर"
      },
      "dateStr": "2026-03-19",
      "date": {
        "en": "March 19, 2026",
        "bn": "১৯ মার্চ, ২০২৬",
        "hi": "१९ मार्च २०२६"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Pratipada",
        "bn": "চৈত্র শুক্লা প্রতিপদ",
        "hi": "चैत्र शुक्ल प्रतिपदा"
      },
      "tithi_window": "6:53 AM – 4:52 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vedic New Year",
        "bn": "নব সংবৎসর",
        "hi": "नव संवत्सर"
      },
      "accentColor": "#F97316",
      "muhurat": {
        "en": "Auspicious Morning: 5:41 AM – 8:41 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:41 AM – 8:41 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:41 AM – 8:41 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Lagna & New Year Sankalp: Consume neem leaves + mishri at dawn (Ugadi/Gudi Padwa) and keep North-East sacred corner lit.",
        "bn": "নববর্ষ উপায়: প্রাতঃকালে নিমপাতা-মিশ্রি গ্রহণ ও ঈশান কোণে ঘটস্থাপন বছরভর আরোগ্য ও সুরক্ষা দেয়।",
        "hi": "नववर्ष उपाय: प्रातः नीम की कोंपलें व मिश्री ग्रहण कर ईशान कोण में घटस्थापना करने से वर्षभर आरोग्य रहता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ प्रथमं शैलपुत्री च द्वितीयं ब्रह्मचारिणी । तृतीयं चन्द्रघण्टेति कूष्माण्डेति चतुर्थकम् ॥",
      "desc": {
        "en": "Dawn of the Hindu Lunisolar New Year (Vikram Samvat & Shaka Samvat) and first day of 9-night Navadurga worship with Kalash Ghatasthapana.",
        "bn": "হিন্দু নব-সংবৎসরের শুভ সূচনা এবং মা দুর্গার নয় রূপের বাসন্তী নবরাত্রি আরাধনা। ঘটস্থাপন ও চণ্ডীপাঠের নয় পবিত্র দিন।",
        "hi": "हिंदू नव संवत्सर (विक्रम संवत) का शुभारंभ एवं शक्ति स्वरूपा मां दुर्गा की घटस्थापना सहित नौ दिवसीय उपासना।"
      },
      "rituals": {
        "en": [
          "Establish Kalash (Ghatasthapana) after morning bath",
          "Light unbroken Akhand Jyoti for 9 nights",
          "Recite Durga Saptashati / Chandi Path daily",
          "Maintain sattvic fasting diet"
        ],
        "bn": [
          "প্রাতঃস্নানের পর ঘটস্থাপন ও নবপত্রিকা পূজা",
          "নয় দিন অখণ্ড প্রদীপ প্রজ্জ্বলন",
          "দৈনিক শ্রীশ্রী চণ্ডীপাঠ ও নবদুর্গা বন্দনা",
          "সাত্ত্বিক নিরামিষ ব্রত পালন"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "नौ दिनों तक अखंड ज्योति प्रज्वलित रखें",
          "प्रतिदिन दुर्गा सप्तशती का पाठ करें",
          "सात्विक फलाहार व्रत रखें"
        ]
      }
    },
    {
      "id": "ram-navami",
      "name": {
        "en": "Sri Ram Navami",
        "bn": "শ্রীরাম নবমী",
        "hi": "श्री राम नवमी"
      },
      "dateStr": "2026-03-26",
      "date": {
        "en": "March 26, 2026",
        "bn": "২৬ মার্চ, ২০২৬",
        "hi": "२६ मार्च २०२६"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Navami (Madhyahna)",
        "bn": "চৈত্র শুক্লা নবমী (মধ্যাহ্ন)",
        "hi": "चैत्र शुक्ल नवमी (मध्याह्न)"
      },
      "tithi_window": "11:49 AM – 10:07 AM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Divine Avatar",
        "bn": "অবতার জয়ন্তী",
        "hi": "अवतार जयंती"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Madhyahna Puja: 11:49 AM – 12:55 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 11:49 AM – 12:55 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 11:49 AM – 12:55 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Ardra",
        "bn": "আর্দ্রা",
        "hi": "आर्द्रा"
      },
      "nakshatra_index": 5,
      "moon_rashi_index": 2,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya & Dharma Alignment (Sutra): Recite Sri Rama Raksha Stotra or Sundarkand at noon to stabilize leadership and family peace.",
        "bn": "ধর্ম ও সূর্য বল বৃদ্ধি: মধ্যাহ্নে শ্রীরাম রক্ষা স্তোত্র বা সুন্দরকাণ্ড পাঠ কর্মক্ষেত্রে মর্যাদা ও গৃহে শান্তি আনে।",
        "hi": "सूर्य व धर्म बल उपाय: मध्याह्न में राम रक्षा स्तोत्र या सुंदरकांड पाठ नेतृत्व व पारिवारिक सुख बढ़ाता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ श्री रामचन्द्र कृपालु भजु मन हरण भवभय दारुणम् । नवकञ्ज लोचन कञ्ज मुख करकञ्ज पद कञ्जारुणम् ॥",
      "desc": {
        "en": "Noon birth anniversary of Maryada Purushottam Lord Sri Rama, seventh avatar of Vishnu, marking the auspicious culmination of Chaitra Navratri.",
        "bn": "মর্যাদা পুরুষোত্তম ভগবান শ্রীরামচন্দ্রের অযোধ্যায় মধ্যাহ্নকালে শুভ আবির্ভাব তিথি ও বাসন্তী নবরাত্রির মহাপূর্ণাহুতি।",
        "hi": "मर्यादा पुरुषोत्तम भगवान श्री राम का मध्याह्न काल में प्राकट्य दिवस और चैत्र नवरात्रि हवन-कन्या पूजन।"
      },
      "rituals": {
        "en": [
          "Perform Panchamrit Abhishek of Sri Rama at midday",
          "Recite Rama Raksha Stotra or Sundarkand",
          "Honor 9 young girls in Kanya Pujan",
          "Share Panakam & prasad with devotees"
        ],
        "bn": [
          "মধ্যাহ্নে পঞ্চামৃত ও তুলসীজলে রামলালার অভিষেক",
          "শ্রীরাম রক্ষা স্তোত্র ও সুন্দরকাণ্ড পাঠ",
          "কুমারী পূজা ও অন্নদান",
          "পায়েস ও পঞ্চামৃত প্রসাদ বিতরণ"
        ],
        "hi": [
          "दोपहर 12 बजे पंचामृत अभिषेक व श्रृंगार",
          "राम रक्षा स्तोत्र या सुंदरकांड का पाठ",
          "नौ कन्याओं का पूजन एवं भोजन",
          "पंजीरी व पंचामृत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "hanuman-jayanti",
      "name": {
        "en": "Hanuman Jayanti",
        "bn": "হনুমান জয়ন্তী",
        "hi": "हनुमान जयंती"
      },
      "dateStr": "2026-04-02",
      "date": {
        "en": "April 2, 2026",
        "bn": "২ এপ্রিল, ২০২৬",
        "hi": "२ अप्रैल २०२६"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Purnima",
        "bn": "চৈত্র শুক্লা পূর্ণিমা",
        "hi": "चैत्र शुक्ल पूर्णिमा"
      },
      "tithi_window": "7:06 AM – 7:41 AM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Strength & Devotion",
        "bn": "বজরংবলী",
        "hi": "संकटमोचन"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:28 AM – 8:28 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:28 AM – 8:28 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:28 AM – 8:28 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Manglik Relief (Lal Kitab): Offer jasmine oil + sindoor Chola to Hanumanji and distribute sweet boondi.",
        "bn": "শনি ও মাঙ্গলিক দোষ শান্তি: চামেলি তেল-সিঁদুর অর্পণ করে সুন্দরকাণ্ড বা হনুমান চালিশা পাঠ করুন।",
        "hi": "शनि व मंगल दोष शांति: चमेली तेल व सिंदूर का चोला अर्पित कर सुंदरकांड या हनुमान चालीसा पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ अतुलितबलधामं हेमशैलाभदेहं दनुजवनकृशानुं ज्ञानिनामग्रगण्यम् ॥",
      "desc": {
        "en": "Birth celebration of Lord Hanuman (Sankatmochan), the invincible symbol of courage, selfless service, and protection against Saturn/Mars afflictions.",
        "bn": "সঙ্কটমোচন শ্রীহনুমানের পুণ্য আবির্ভাব তিথি — শনি-মঙ্গল পীড়া নিবারণ এবং অসীম সাহস ও ভক্তির উৎস।",
        "hi": "संकटमोचन श्री हनुमान जी का प्राकट्य उत्सव — शनि व मंगल दोष निवारण तथा अपार बल, बुद्धि व भक्ति का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Chant Hanuman Chalisa & Bajrang Baan at dawn",
          "Offer saffron sindoor, jasmine oil & sweet boondi",
          "Recite Sundarkand chapter of Ramcharitmanas",
          "Distribute prasad and help elders"
        ],
        "bn": [
          "প্রভাতে হনুমান চালিশা ও সুন্দরকাণ্ড পাঠ",
          "সিঁদুর-তেল ও লাড্ডু ভোগ নিবেদন",
          "রামনাম সংকীর্তন",
          "দুঃস্থদের মিষ্টি ও অন্ন দান"
        ],
        "hi": [
          "प्रातः हनुमान चालीसा व सुंदरकांड पाठ",
          "चमेली तेल, सिंदूर व बूंदी के लड्डू का भोग",
          "श्री राम नाम कीर्तन",
          "जरूरतमंदों को प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "nil-shashthi",
      "name": {
        "en": "Nil Shashthi (Nil Puja)",
        "bn": "নীলষষ্ঠী ও নীলপূজা",
        "hi": "नील षष्ठी (बंगाल लोकपर्व)"
      },
      "dateStr": "2026-04-13",
      "date": {
        "en": "April 13, 2026",
        "bn": "১৩ এপ্রিল, ২০২৬",
        "hi": "१३ अप्रैल २०२६"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Chaitra Sankranti Purva Dina",
        "bn": "চৈত্র সংক্রান্তির পূর্বদিন (শিব-নীলাবতী ব্রত)",
        "hi": "चैत्र संक्रांति पूर्व दिवस"
      },
      "tithi_window": "5:56 PM – 8:20 PM",
      "category": "vrat",
      "badge": {
        "en": "Children & Shiva Vrat",
        "bn": "সন্তান মঙ্গল ব্রত",
        "hi": "संतान कल्याण व्रत"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Evening Pradosh Puja: 5:56 PM – 8:20 PM",
        "bn": "সন্ধ্যা প্রদোষ নীলপূজা: 5:56 PM – 8:20 PM",
        "hi": "प्रदोष शिव पूजा: 5:56 PM – 8:20 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1432",
      "nakshatra": {
        "en": "Shatabhisha",
        "bn": "শতভিষা",
        "hi": "शतभिषा"
      },
      "nakshatra_index": 23,
      "moon_rashi_index": 10,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shiva & Progeny Shield: Mothers observe fast, light ghee diya on Shivling in evening, and offer Bilva leaves & Sabudana/fruits.",
        "bn": "সন্তান রক্ষা ও চন্দ্র-শনি শান্তি: সন্ধ্যায় শিবলিঙ্গে নীলকণ্ঠ/আকন্দ ফুল, বেলপাতা ও ঘিয়ের প্রদীপ দিয়ে মায়েরা সন্তানের মঙ্গলকামনা করেন।",
        "hi": "संतान रक्षा उपाय: प्रदोष काल में शिवलिंग पर बेलपत्र, आक पुष्प व घी का दीपक अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नीलकण्ठाय शर्वाय विरुपाक्षाय ते नमः ॥",
      "desc": {
        "en": "Beloved Bengali maternal fast observed one day before Chaitra Sankranti/Charak, worshipping Lord Shiva and Nilavati for the health and longevity of children.",
        "bn": "সন্তানের দীর্ঘায়ু ও মঙ্গল কামনায় বাংলার ঘরে ঘরে পালিত মায়েদের পবিত্র নীলষষ্ঠী ব্রত; সারা দিন উপবাস রেখে সন্ধ্যায় শিব-মাথায় জল ঢেলে প্রদীপ জ্বালানো হয়।",
        "hi": "संतान की दीर्घायु व आरोग्य के लिए चैत्र माह के अंत में भगवान शिव व नीलवती की विशेष आराधना।"
      },
      "rituals": {
        "en": [
          "Observe daytime fast for children's wellbeing",
          "Pour Ganges water & milk on Shivling in Pradosh Kaal",
          "Light earthen diya beside Shiva & break fast with non-grain fruit meal"
        ],
        "bn": [
          "সন্তানের মঙ্গলকামনায় নির্জলা বা ফলাহার উপবাস",
          "সন্ধ্যায় শিবলিঙ্গে জল-দুধ ও বেলপাতা অর্পণ করে প্রদীপ জ্বালানো",
          "সাবু, ফল ও মিষ্টান্ন দিয়ে ব্রত ভঙ্গ"
        ],
        "hi": [
          "संतान कल्याण हेतु दिन भर व्रत",
          "प्रदोष काल में शिवलिंग अभिषेक व दीप प्रज्वलन",
          "सात्विक फलाहार से पारण"
        ]
      }
    },
    {
      "id": "charak-puja",
      "name": {
        "en": "Charak Puja & Chaitra Sankranti (Gajan)",
        "bn": "চড়ক পূজা ও চৈত্র সংক্রান্তি (গাজন)",
        "hi": "चड़क पूजा व चैत्र संक्रांति"
      },
      "dateStr": "2026-04-14",
      "date": {
        "en": "April 14, 2026",
        "bn": "১৪ এপ্রিল, ২০২৬",
        "hi": "१४ अप्रैल २०२६"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Last Day of Chaitra (Sankranti)",
        "bn": "চৈত্র সংক্রান্তি ও গাজন সমাপ্তি",
        "hi": "चैत्र माह का अंतिम दिन (संक्रांति)"
      },
      "tithi_window": "5:17 AM – 5:56 PM",
      "category": "major",
      "badge": {
        "en": "Shiva Gajan",
        "bn": "চৈত্র সংক্রান্তি",
        "hi": "चैत्र संक्रांति"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sankranti & Puja Kaal: 5:17 AM – 5:56 PM",
        "bn": "সংক্রান্তি ও চড়ক পূজা: 5:17 AM – 5:56 PM",
        "hi": "पुण्य व गजन काल: 5:17 AM – 5:56 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Shatabhisha",
        "bn": "শতভিষা",
        "hi": "शतभिषा"
      },
      "nakshatra_index": 23,
      "moon_rashi_index": 10,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Year-End Karmic Cleansing & Shani Relief: Take Chhatu/Neem-bitter herbs cleanly, donate earthen water pots, and chant Om Namah Shivaya.",
        "bn": "বর্ষশেষের শুদ্ধি ও শনি শান্তি: ছাতু-গুড়, নিম ও তিক্ত শাক সেবন এবং গাজন সন্ন্যাসীদের জল-দান পুরোনো বছর-দোষ কাটায়।",
        "hi": "वर्षांत शुद्धि व शनि शांति: सत्तू-गुड़ व नीम सेवन तथा शिव पूजन से पुरानी नकारात्मकता समाप्त होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । ॐ नमः शिवाय ॥",
      "desc": {
        "en": "Closing day of the Bengali solar year (Chaitra Sankranti) and culmination of Shiva Gajan rituals welcoming the New Year with purification and austerity.",
        "bn": "বাংলা সনের শেষ দিন চৈত্র সংক্রান্তি ও শিবের গাজন-চড়ক উৎসব। পুরাতন বছরের সব গ্লানি দূর করে নববর্ষ বরণের পবিত্র প্রস্তুতি।",
        "hi": "सौर वर्ष का अंतिम दिन व भगवान शिव के गजन-चड़क अनुष्ठान का समापन पर्व।"
      },
      "rituals": {
        "en": [
          "Purify home & sprinkle holy water before New Year",
          "Participate in Shiva Gajan & temple arati",
          "Eat traditional bitter/herbal meal (Panta/Chhatu) & donate water pots"
        ],
        "bn": [
          "ঘরদোর ধুয়ে-মুছে নতুন বছরের জন্য শুদ্ধিকরণ",
          "শিব-মন্দিরে গাজন ও চড়ক পূজা দর্শন",
          "তিক্ত ব্যঞ্জন, ছাতু-গুড় গ্রহণ ও জলদান"
        ],
        "hi": [
          "गृह शुद्धि व नवीन वर्ष का स्वागत",
          "शिव मंदिर में गजन-आरती व दर्शन",
          "पारंपरिक आहार व जल पात्र दान"
        ]
      }
    },
    {
      "id": "pohela-boishakh",
      "name": {
        "en": "Pohela Boishakh & Baisakhi (Mesha Sankranti)",
        "bn": "পয়লা বৈশাখ (শুভ নববর্ষ)",
        "hi": "बैसाखी एवं पोहेला बैसाख (मेष संक्रांति)"
      },
      "dateStr": "2026-04-15",
      "date": {
        "en": "April 15, 2026",
        "bn": "১৫ এপ্রিল, ২০২৬",
        "hi": "१५ अप्रैल २०२६"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Mesha Sankranti / 1st Boishakh",
        "bn": "মেষ সংক্রান্তি / ১লা বৈশাখ",
        "hi": "मेष संक्रांति / वैसाख प्रारंभ"
      },
      "tithi_window": "Sankranti: 9:32 AM",
      "category": "major",
      "badge": {
        "en": "Cultural New Year",
        "bn": "শুভ নববর্ষ",
        "hi": "नववर्ष"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Punya Kaal: 5:16 AM – 9:16 AM (Ingress 9:32 AM)",
        "bn": "পুণ্যকাল: 5:16 AM – 9:16 AM (সংক্রান্তি 9:32 AM)",
        "hi": "पुण्य काल: 5:16 AM – 9:16 AM (संक्रांति 9:32 AM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Shatabhisha",
        "bn": "শতভিষা",
        "hi": "शतभिषा"
      },
      "nakshatra_index": 23,
      "moon_rashi_index": 10,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Vyapar & Budha-Shukra Boost: Draw Swastika with vermilion on fresh ledger/notebook and feed green fodder or sweets.",
        "bn": "ব্যবসা উন্নতি উপায়: নতুন খাতায় সিঁদুর দিয়ে স্বস্তিক এঁকে গণেশ-লক্ষ্মী বন্দনা অর্থনৈতিক সমৃদ্ধি আনে।",
        "hi": "व्यापार वृद्धि उपाय: नए बहीखाते पर रोली से स्वास्तिक बनाकर गणेश-लक्ष्मी पूजन से स्थिर समृद्धि मिलती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ गं गणपतये नमः । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Bengali New Year (Noboborsho) and Baisakhi following Mesha Sankranti. Traders inaugurate Haalkhata account books with Lakshmi-Ganesh Puja.",
        "bn": "বাঙালির প্রাণের মহোৎসব শুভ নববর্ষ। নতুন লাল খেরোর খাতা বা হালখাতা উন্মোচন, সিদ্ধিদাতা গণেশ ও মা লক্ষ্মীর আরাধনা।",
        "hi": "सौर नववर्ष व वैसाखी पर्व। व्यापारी प्रतिष्ठानों में नवीन बहीखाता पूजन, गणेश-लक्ष्मी अर्चना और सुख-समृद्धि की कामना।"
      },
      "rituals": {
        "en": [
          "Morning elders' blessings and temple darshan",
          "Haalkhata ledger consecration with Swastika",
          "Wear fresh traditional clothes",
          "Exchange festive sweets & greetings"
        ],
        "bn": [
          "প্রভাতে গুরুজনদের প্রণাম ও মন্দির দর্শন",
          "লাল খেরোর খাতায় স্বস্তিক এঁকে হালখাতা পূজা",
          "নতুন বস্ত্র পরিধান",
          "মিষ্টিমুখ ও 'শুভ নববর্ষ' বিনিময়"
        ],
        "hi": [
          "प्रातः बड़ों का आशीर्वाद व मंदिर दर्शन",
          "नवीन बहीखाते पर स्वास्तिक बनाकर पूजन",
          "नए पारंपरिक वस्त्र धारण",
          "मिष्ठान्न वितरण व शुभकामनाएं"
        ]
      }
    },
    {
      "id": "akshaya-tritiya",
      "name": {
        "en": "Akshaya Tritiya",
        "bn": "অক্ষয় তৃতীয়া",
        "hi": "अक्षय तृतीया (आखा तीज)"
      },
      "dateStr": "2026-04-20",
      "date": {
        "en": "April 20, 2026",
        "bn": "২০ এপ্রিল, ২০২৬",
        "hi": "२० अप्रैल २०२६"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Vaishakha Shukla Tritiya",
        "bn": "বৈশাখ শুক্লা তৃতীয়া",
        "hi": "वैशाख शुक्ल तृतीया"
      },
      "tithi_window": "10:49 AM – 7:28 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Eternal Prosperity",
        "bn": "অক্ষয় সমৃদ্ধি",
        "hi": "अबूझ मुहूर्त"
      },
      "accentColor": "#CA8A04",
      "muhurat": {
        "en": "Auspicious Morning: 5:12 AM – 8:12 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:12 AM – 8:12 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:12 AM – 8:12 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Rohini",
        "bn": "রোহিণী",
        "hi": "रोहिणी"
      },
      "nakshatra_index": 3,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shukra & Guru Abundance (Lal Kitab): Donate cool drinking water pot (Ghada), rice, and barley; keep silver coin cleanly in North vault.",
        "bn": "লক্ষ্মী ও বৃহস্পতি কৃপা: জলভরা মাটির কলসি, চাল ও যব দান এবং উত্তর দিকের আলমারিতে রূপোর কয়েন স্থাপন করুন।",
        "hi": "लक्ष्मी व गुरु कृपा: जल से भरा मिट्टी का घड़ा, चावल व जौ दान करें तथा उत्तर दिशा की तिजोरी में चांदी का सिक्का रखें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते वासुदेवाय । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Unfailing Abujh Muhurat consecrated by Lord Vishnu & Goddess Lakshmi. Charity, new business launches, property purchases, and gold multiply eternally.",
        "bn": "অক্ষয় পুণ্য ও সমৃদ্ধির সর্বশ্রেষ্ঠ তিথি। এই দিনে দান, স্বর্ণ ক্রয় ও নতুন শুভ সূচনা চিরস্থায়ী ফল প্রদান করে।",
        "hi": "अक्षय पुण्य और धन-समृद्धि का सर्वसिद्ध अबूझ मुहूर्त। स्वर्ण खरीद, नवीन व्यापार, दान एवं परशुराम जयंती का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Worship Lord Vishnu & Mahalakshmi at dawn",
          "Buy gold, silver, or sacred utensils",
          "Donate water pots, fans, and food to travelers",
          "Launch auspicious contracts or investments"
        ],
        "bn": [
          "শ্রীবিষ্ণু ও মা লক্ষ্মীর চরণে পদ্ম ও তুলসী অর্পণ",
          "স্বর্ণ বা রৌপ্য অলঙ্কার ক্রয়",
          "জলভরা কলসি, ছাতা ও খাদ্য দান",
          "নতুন ব্যবসা বা গৃহ-সঙ্কল্প শুরু"
        ],
        "hi": [
          "श्री विष्णु-लक्ष्मी पूजन व कनकधारा स्तोत्र पाठ",
          "सोने-चांदी या नए पात्रों का क्रय",
          "जल का घड़ा, पंखा, छाता व अन्न दान",
          "नए कार्य व निवेश का अबूझ मुहूर्त"
        ]
      }
    },
    {
      "id": "vat-savitri",
      "name": {
        "en": "Vat Savitri Vrat & Savitri Amavasya",
        "bn": "সাবিত্রী ব্রত ও বট সাবিত্রী অমাবস্যা",
        "hi": "वट सावित्री व्रत (ज्येष्ठ अमावस्या)"
      },
      "dateStr": "2026-05-16",
      "date": {
        "en": "May 16, 2026",
        "bn": "১৬ মে, ২০২৬",
        "hi": "१६ मई २०२६"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Jyeshtha Amavasya (Savitri Vrat)",
        "bn": "জ্যৈষ্ঠ কৃষ্ণা চতুর্দশী-অমাবস্যা (সাবিত্রী ব্রত)",
        "hi": "ज्येष्ठ कृष्ण अमावस्या (वट सावित्री)"
      },
      "tithi_window": "5:11 AM – 1:31 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Marital Longevity",
        "bn": "সাবিত্রী ব্রত",
        "hi": "वट सावित्री"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:52 PM – 3:31 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:52 PM – 3:31 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:52 PM – 3:31 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Bharani",
        "bn": "ভরণী",
        "hi": "भरणी"
      },
      "nakshatra_index": 1,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani, Pitru & Marital Harmony: Wrap raw cotton thread 7 times around a Banyan (Vat) tree, offer Pitru Tarpan, and light a mustard-oil diya in the evening.",
        "bn": "শনি-পিতৃ ও দাম্পত্য সুরক্ষা: বটগাছের তলায় কাঁচা সুতো বেঁধে জল অর্পণ ও সন্ধ্যায় অশ্বত্থ বা বটমূলে প্রদীপ জ্বালান।",
        "hi": "शनि व अखंड सौभाग्य उपाय: बरगद वृक्ष पर कच्चा सूत 7 बार लपेटकर जल अर्पित करें व सायंकाल दीपक जलाएं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वट वृक्ष महाभाग महापाप विनाशन । सावित्री सहितं देवं ब्रह्म-विष्णु-शिवं भजे ॥",
      "desc": {
        "en": "Sacred observance honoring Sati Savitri's devotion that restored Satyavan's life from Yama. Married women worship the Banyan tree (Vat Vriksha) for marital longevity and Shani-Pitru peace.",
        "bn": "সতী সাবিত্রীর অটল ব্রতের পুণ্য তিথি। বটবৃক্ষ মূলে পূজা ও হলুদ-সাদা সুতো পরিক্রমার মাধ্যমে স্বামীর দীর্ঘায়ু ও পারিবারিক কল্যাণ কামনা করা হয়।",
        "hi": "सती सावित्री की अखंड पतिव्रता भक्ति का पावन पर्व। वट (बरगद) वृक्ष की पूजा व सात परिक्रमा कर सौभाग्य व दीर्घायु की कामना की जाती है।"
      },
      "rituals": {
        "en": [
          "Bathe cleanly & wear traditional red/yellow attire",
          "Worship Banyan tree with sandalwood, vermilion, seasonal mangoes & soaked gram",
          "Tie raw cotton thread around trunk 7 times",
          "Recite Savitri-Satyavan Katha and donate summer fruits/fan"
        ],
        "bn": [
          "স্নান সেরে বটবৃক্ষ বা সাবিত্রী ঘট স্থাপন",
          "আম-জাম-কাঁঠাল, ভেজানো ছোলা ও সিঁদুর নিবেদন",
          "বটগাছে কাঁচা সুতো জড়িয়ে সাতবার পরিক্রমা",
          "সাবিত্রী-সত্যবান ব্রতকথা শ্রবণ ও ফল দান"
        ],
        "hi": [
          "स्नान के बाद लाल या पीले वस्त्र धारण करें",
          "वट वृक्ष को जल, चंदन, भीगा चना व आम अर्पित करें",
          "कच्चा सूत लपेटकर 7 परिक्रमा करें",
          "वट सावित्री कथा सुनें व पंखा-फल दान करें"
        ]
      }
    },
    {
      "id": "jamai-shashthi",
      "name": {
        "en": "Jamai Shashthi & Aranya Shashthi",
        "bn": "জামাই ষষ্ঠী (অরণ্য ষষ্ঠী)",
        "hi": "अरण्य षष्ठी (जमाई षष्ठी)"
      },
      "dateStr": "2026-06-20",
      "date": {
        "en": "June 20, 2026",
        "bn": "২০ জুন, ২০২৬",
        "hi": "२० जून २०२६"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Jyeshtha Shukla Shashthi",
        "bn": "জ্যৈষ্ঠ শুক্লা ষষ্ঠী",
        "hi": "ज्येष्ठ शुक्ल षष्ठी"
      },
      "tithi_window": "5:00 PM – 3:47 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Family & Progeny",
        "bn": "পারিবারিক বন্ধন",
        "hi": "पारिवारिक पर्व"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Auspicious Morning: 4:52 AM – 7:52 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:52 AM – 7:52 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:52 AM – 7:52 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Jyeshtha",
        "bn": "জ্যৈষ্ঠ",
        "hi": "ज्येष्ठ"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Magha",
        "bn": "মঘা",
        "hi": "मघा"
      },
      "nakshatra_index": 9,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Putrakaraka Blessing: Tie turmeric-dyed sacred thread (Shaat) and offer seasonal mango/jackfruit to elders.",
        "bn": "সন্তান ও দাম্পত্য মঙ্গল: মা ষষ্ঠীর হলুদ সুতো ধারণ করে আম-জাম-কাঁঠাল ও তালের পাখা দিয়ে আশীর্বাদ গ্রহণ করুন।",
        "hi": "संतान व सुख उपाय: माता षष्ठी को मौसमी फल अर्पित कर बड़ों से रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ षष्ठी देव्यै नमस्तस्यै वरेण्यै वरदायै च ॥",
      "desc": {
        "en": "Revered Bengali family observance honoring Devi Shashthi (guardian of children and progeny) alongside warm family feasts welcoming daughters and sons-in-law.",
        "bn": "সন্তান ও পরিবারের মঙ্গল কামনায় মা ষষ্ঠীর পবিত্র ব্রত এবং কন্যা-জামাতার দীর্ঘায়ু ও সৌভাগ্য কামনায় হলুদ সুতো (ষাট বাঁধা) ও উৎসবের ভোজ।",
        "hi": "संतान व परिवार के कल्याण की अधिष्ठात्री माता षष्ठी की आराधना और परिवार मिलन का पावन लोकपर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aranya Shashthi Puja under banyan/sacred altar",
          "Tie turmeric-dipped cotton thread blessing children & son-in-law",
          "Cool with hand-held palm fan chanting 'Shaat'",
          "Share traditional seasonal mango & sweets feast"
        ],
        "bn": [
          "বটতলা বা গৃহমন্দিরে মা ষষ্ঠীর অরণ্যষষ্ঠী পূজা",
          "হলুদ সুতো (ষাট) বেঁধে দূর্বা-ধান দিয়ে আশীর্বাদ",
          "তালপাতার পাখার হাওয়া ও ফোঁটা প্রদান",
          "আম-জাম-লিচু-কাঁঠাল ও প্রীতিভোজ"
        ],
        "hi": [
          "माता षष्ठी का पूजन कर परिवार कल्याण की प्रार्थना",
          "हल्दी रंगे रक्षासूत्र बांधना",
          "बड़ों से आशीर्वाद ग्रहण",
          "मौसमी फल व पारंपरिक भोजन"
        ]
      }
    },
    {
      "id": "jagannath-rath-yatra",
      "name": {
        "en": "Jagannath Rath Yatra",
        "bn": "শ্রীজগন্নাথ রথযাত্রা",
        "hi": "जगन्नाथ रथयात्रा"
      },
      "dateStr": "2026-07-16",
      "date": {
        "en": "July 16, 2026",
        "bn": "১৬ জুলাই, ২০২৬",
        "hi": "१६ जुलाई २०२६"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Dwitiya",
        "bn": "আষাঢ় শুক্লা দ্বিতীয়া",
        "hi": "आषाढ़ शुक्ल द्वितीया"
      },
      "tithi_window": "11:51 AM – 8:53 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Chariot",
        "bn": "মহাপ্রভুর রথ",
        "hi": "रथोत्सव"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 5:00 AM – 8:00 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:00 AM – 8:00 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:00 AM – 8:00 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Ashlesha",
        "bn": "অশ্লেষা",
        "hi": "आश्लेषा"
      },
      "nakshatra_index": 8,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitra & Moksha Grace: Chant 'Jai Jagannath' offering Tulsi-malpua prasad and feeding pilgrims.",
        "bn": "গুরু কৃপা ও পাপক্ষয়: তুলসীপত্রসহ মালপোয়া/গজা নিবেদন ও 'জয় জগন্নাথ' কীর্তনে গৃহের অশান্তি দূর হয়।",
        "hi": "गुरु व भक्ति कृपा: तुलसी दल सहित मालपुआ/खाजा का भोग लगाकर महाप्रसाद बांटें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रथे तु वामनं दृष्ट्वा पुनर्जन्म न विद्यते । ॐ जगन्नाथाय नमः ॥",
      "desc": {
        "en": "Lord Jagannath, Balabhadra, and Devi Subhadra ride grand wooden chariots to Gundicha Temple. Beholding the Lord on His chariot grants spiritual liberation.",
        "bn": "শ্রীক্ষেত্র পুরী ও সর্বত্র মহাপ্রভু জগন্নাথ, বলভদ্র ও মা সুভদ্রার রাজকীয় রথযাত্রা। রথের রশি স্পর্শ করা পরম সৌভাগ্যের প্রতীক।",
        "hi": "पुरी सहित सर्वत्र महाप्रभु जगन्नाथ, बलभद्र व देवी सुभद्रा की भव्य रथयात्रा। रथ के दर्शन और रस्सी खींचने से मोक्ष प्राप्ति।"
      },
      "rituals": {
        "en": [
          "Pull the chariot ropes chanting 'Jai Jagannath'",
          "Offer Chhappan Bhog, Malpua & Khaja",
          "Sing Harinam Sankirtan with Mridanga",
          "Receive & distribute Mahaprasad"
        ],
        "bn": [
          "ভক্তিভরে রথের পবিত্র রশি টানা",
          "৫৬ ভোগ, মালপোয়া ও খাজা-গজা নিবেদন",
          "মৃদঙ্গ-করতাল সহ হরিনাম সংকীর্তন",
          "ভক্তদের মধ্যে মহাপ্রসাদ বিতরণ"
        ],
        "hi": [
          "भक्तिपूर्वक रथ की रस्सी खींचना",
          "छप्पन भोग, मालपुआ व खाजा अर्पण",
          "भजन-संकीर्तन में सहभागिता",
          "महाप्रसाद ग्रहण व वितरण"
        ]
      }
    },
    {
      "id": "vipattarini-vrat",
      "name": {
        "en": "Bipattarini Devi Vrat (Saturday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (শনিবার)",
        "hi": "मां विपत्तारिणी व्रत (शनिवार)"
      },
      "dateStr": "2026-07-18",
      "date": {
        "en": "July 18, 2026",
        "bn": "১৮ জুলাই, ২০২৬",
        "hi": "१८ जुलाई २०२६"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "5:01 AM – 8:31 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 5:01 AM – 8:31 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 5:01 AM – 8:31 AM",
        "hi": "प्रातः देवी पूजन: 5:01 AM – 8:31 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Purva Phalguni",
        "bn": "পূর্বফল্গুনী",
        "hi": "पूर्व फाल्गुनी"
      },
      "nakshatra_index": 10,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "vipattarini-vrat-2",
      "name": {
        "en": "Bipattarini Devi Vrat (Tuesday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (মঙ্গলবার)",
        "hi": "मां विपत्तारिणी व्रत (मंगलवार)"
      },
      "dateStr": "2026-07-21",
      "date": {
        "en": "July 21, 2026",
        "bn": "২১ জুলাই, ২০২৬",
        "hi": "२१ जुलाई २०२६"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "5:03 AM – 8:33 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 5:03 AM – 8:33 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 5:03 AM – 8:33 AM",
        "hi": "प्रातः देवी पूजन: 5:03 AM – 8:33 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "guru-purnima",
      "name": {
        "en": "Guru Purnima (Vyasa Puja)",
        "bn": "গুরু পূর্ণিমা (ব্যাস পূজা)",
        "hi": "गुरु पूर्णिमा (व्यास पूजा)"
      },
      "dateStr": "2026-07-29",
      "date": {
        "en": "July 29, 2026",
        "bn": "২৯ জুলাই, ২০২৬",
        "hi": "२९ जुलाई २०२६"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Purnima",
        "bn": "আষাঢ়ী পূর্ণিমা",
        "hi": "आषाढ़ पूर्णिमा"
      },
      "tithi_window": "6:19 PM – 8:05 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Spiritual Grace",
        "bn": "গুরু কৃপা",
        "hi": "गुरु कृपा"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Auspicious Morning: 5:06 AM – 8:06 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:06 AM – 8:06 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:06 AM – 8:06 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Moon Balance (Siddh Sutra #56): Apply saffron/turmeric tilak, offer yellow sweets/kheer to Guru/elders.",
        "bn": "বৃহস্পতি ও চন্দ্র শান্তি (সূত্র #৫৬): কপালে কেশর-হলুদের তিলক পরুন এবং গুরু বা গুরুজনকে হলুদ মিষ্টি ও পায়েস অর্পণ করুন।",
        "hi": "गुरु व चंद्र बल (सूत्र #56): माथे पर हल्दी-केसर का तिलक लगाएं व गुरुजनों को पीली मिठाई व खीर भेंट करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः । गुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥",
      "desc": {
        "en": "Reverent gratitude to spiritual teachers and Maharishi Veda Vyasa, compiler of the four Vedas, Brahma Sutras, and Mahabharata.",
        "bn": "অজ্ঞানতার অন্ধকার দূরকারী সদগুরুর শ্রীচরণে প্রণতি এবং মহর্ষি বেদব্যাসের পুণ্য জন্মজয়ন্তী উৎসব।",
        "hi": "सद्गुरु के प्रति कृतज्ञता व समर्पण का महापर्व तथा महामुनि महर्षि वेदव्यास जी का पावन प्राकट्य दिवस।"
      },
      "rituals": {
        "en": [
          "Perform Guru Paduka Puja with sandalwood",
          "Offer yellow cloth, fruits & Dakshina",
          "Chant Guru Gita & meditate in silence",
          "Seek Guru's blessings for righteous conduct"
        ],
        "bn": [
          "শ্রীগুরু পাদুকায় চন্দন ও পুষ্পাঞ্জলি",
          "বস্ত্র, ফলমূল ও গুরুদক্ষিণা অর্পণ",
          "গুরুগীতা পাঠ ও জপ-ধ্যান",
          "সদগুরু ও পিতামাতার চরণস্পর্শ"
        ],
        "hi": [
          "गुरु पादुका पूजन कर चरणामृत लें",
          "पीले वस्त्र, फल व गुरु दक्षिणा भेंट करें",
          "गुरु गीता व गुरु मंत्र का जप",
          "बड़ों व शिक्षकों का सम्मान करें"
        ]
      }
    },
    {
      "id": "raksha-bandhan",
      "name": {
        "en": "Raksha Bandhan (Jhulan Purnima)",
        "bn": "রাখীবন্ধন ও ঝুলন পূর্ণিমা",
        "hi": "रक्षाबंधन (श्रावणी पूर्णिमा)"
      },
      "dateStr": "2026-08-28",
      "date": {
        "en": "August 28, 2026",
        "bn": "২৮ আগস্ট, ২০২৬",
        "hi": "२८ अगस्त २०२६"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Shravana Shukla Purnima",
        "bn": "শ্রাবণী পূর্ণিমা",
        "hi": "श्रावण पूर्णिमा"
      },
      "tithi_window": "9:09 AM – 9:48 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Bond",
        "bn": "স্নেহের বন্ধন",
        "hi": "रक्षा सूत्र"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Bhadra-Free Purnima Muhurat: 5:17 AM – 9:48 AM",
        "bn": "ভদ্রা-মুক্ত পূর্ণিমা মুহূর্ত: 5:17 AM – 9:48 AM",
        "hi": "भद्रा-मुक्त पूर्णिमा मुहूर्त: 5:17 AM – 9:48 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Shatabhisha",
        "bn": "শতভিষা",
        "hi": "शतभिषा"
      },
      "nakshatra_index": 23,
      "moon_rashi_index": 10,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Mars Shield (Siddh Sutra): Tie sacred silk/cotton Rakhi avoiding Bhadra Kaal; offer kheer to Moon in evening.",
        "bn": "চন্দ্র-মঙ্গল সমন্বয়: ভদ্রা বর্জন করে রাখী বাঁধুন ও সন্ধ্যায় চন্দ্রকে পায়েস ভোগ দিয়ে পরিবারের শান্তি কামনা করুন।",
        "hi": "चंद्र-मंगल संतुलन: भद्रा त्यागकर रक्षासूत्र बांधें व संध्या में चंद्रमा को खीर अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ येन बद्धो बली राजा दानवेन्द्रो महाबलः । तेन त्वामनुबध्नामि रक्षे मा चल मा चल ॥",
      "desc": {
        "en": "Celebration of sacred love and lifelong protection between brothers and sisters, strictly performed after Bhadra Kaal ends, alongside Shravani Upakarma.",
        "bn": "ভাই-বোনের স্নেহ ও সুরক্ষার পবিত্র বন্ধন এবং শ্রীরাধাকৃষ্ণের ঝুলন যাত্রার পূর্ণিমা। ভদ্রা কাল বর্জন করে রাখীবন্ধন শাস্ত্রসম্মত।",
        "hi": "भाई-बहन के असीम स्नेह, विश्वास और रक्षासूत्र का पावन पर्व — भद्रा काल का त्याग कर शुभ अपराह्न/प्रदोष में राखी बांधी जाती है।"
      },
      "rituals": {
        "en": [
          "Verify Bhadra Kaal has ended before tying Rakhi",
          "Prepare Aarti thali with Roli, Akshat, Diya & Sweets",
          "Apply Tilak, tie Rakhi on right wrist & perform Aarti",
          "Exchange blessings and protective gifts"
        ],
        "bn": [
          "ভদ্রা কাল শেষ হওয়ার পর রাখী বাঁধার প্রস্তুতি",
          "থালিতে চন্দন, ধান-দূর্বা, প্রদীপ ও মিষ্টি সাজান",
          "ভাইয়ের কপালে তিলক পরিয়ে ডান হাতে রাখী বাঁধুন",
          "মিষ্টিমুখ ও আশীর্বাদ বিনিময়"
        ],
        "hi": [
          "भद्रा काल समाप्ति की पुष्टि के बाद ही राखी बांधें",
          "रोली, अक्षत, दीपक व मिष्ठान्न से आरती थाल सजाएं",
          "भाई को तिलक कर दाहिने हाथ में राखी बांधें",
          "मिष्ठान्न व रक्षा का संकल्प साझा करें"
        ]
      }
    },
    {
      "id": "krishna-janmashtami",
      "name": {
        "en": "Sri Krishna Janmashtami",
        "bn": "শ্রীকৃষ্ণ জন্মাষ্টমী",
        "hi": "श्री कृष्ण जन्माष्टमी"
      },
      "dateStr": "2026-09-04",
      "date": {
        "en": "September 4, 2026",
        "bn": "৪ সেপ্টেম্বর, ২০২৬",
        "hi": "४ सितंबर २०२६"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Krishna Ashtami (Nishita Kaal)",
        "bn": "কৃষ্ণাষ্টমী (নিশীথ কাল)",
        "hi": "कृष्ण अष्टमी (निशीथ काल)"
      },
      "tithi_window": "2:25 AM – 12:14 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Lord of Gita",
        "bn": "ভগবান শ্রীকৃষ্ণ",
        "hi": "नंदलाल"
      },
      "accentColor": "#06B6D4",
      "muhurat": {
        "en": "Nishita Kaal: 11:11 PM – 11:59 PM",
        "bn": "নিশীথ কাল পূজা: 11:11 PM – 11:59 PM",
        "hi": "निशीथ काल पूजा: 11:11 PM – 11:59 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Mrigashira",
        "bn": "মৃগশিরা",
        "hi": "मृगशिरा"
      },
      "nakshatra_index": 4,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Progeny Blessing (Sutra): Offer Tulsi leaf with Makhan-Mishri & silver flute to Bal Gopal for children's wellbeing.",
        "bn": "সন্তান ও চন্দ্র কৃপা: নাড়ুগোপালকে তুলসীপত্রসহ মাখন-মিশ্রি নিবেদন করলে গৃহে সুখ ও সন্তানের উন্নতি হয়।",
        "hi": "संतान व चंद्र बल: बाल गोपाल को तुलसी दल सहित माखन-मिश्री अर्पित करने से संतान व पारिवारिक सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वसुदेवसुतं देवं कंसचाणूरमर्दनम् । देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम् ॥",
      "desc": {
        "en": "Midnight incarnation of Lord Sri Krishna (8th avatar of Vishnu and speaker of the Bhagavad Gita). Celebrated with fasting till Nishita Kaal, Jhula, and Panchamrit Abhishek.",
        "bn": "ভগবান শ্রীকৃষ্ণের মথুরায় গভীর নিশীথে পুণ্য আবির্ভাব তিথি। সারাদিন উপবাস, মধ্যরাত্রিতে গোপাল অভিষেক, ঝুলন ও মাখন-মিশ্রি ভোগ।",
        "hi": "रोहिणी संयोग और निशीथ काल में भगवान श्री कृष्ण का पावन प्राकट्य। दिनभर व्रत, मध्यरात्रि पंचामृत अभिषेक और माखन-मिश्री भोग।"
      },
      "rituals": {
        "en": [
          "Fast calmly through daytime till midnight Janmotsav",
          "Abhishek of Bal Gopal with Panchamrit using conch shell",
          "Offer Makhan, Mishri, Dhaniya Panjiri & Tulsi",
          "Chant Hare Krishna Mahamantra & Gita Chapter 4"
        ],
        "bn": [
          "মধ্যরাত্রি পর্যন্ত উপবাস ও হরিনাম সংকীর্তন",
          "শঙ্খ দিয়ে গোপালের পঞ্চামৃত অভিষেক",
          "তুলসীসহ মাখন-মিশ্রি ও তালক্ষীর ভোগ",
          "হরে কৃষ্ণ মহামন্ত্র ও গীতা চতুর্থ অধ্যায় পাঠ"
        ],
        "hi": [
          "मध्यरात्रि तक व्रत व कृष्ण भजन कीर्तन",
          "शंख द्वारा पंचामृत व गंगाजल अभिषेक",
          "तुलसी दल सहित माखन-मिश्री व धनिए की पंजीरी भोग",
          "हरे कृष्ण महामंत्र जप व आरती"
        ]
      }
    },
    {
      "id": "ganesh-chaturthi",
      "name": {
        "en": "Ganesh Chaturthi (Vinayaka Chavithi)",
        "bn": "শ্রীগণেশ চতুর্থী",
        "hi": "गणेश चतुर्थी (विनायक चतुर्थी)"
      },
      "dateStr": "2026-09-14",
      "date": {
        "en": "September 14, 2026",
        "bn": "১৪ সেপ্টেম্বর, ২০২৬",
        "hi": "१४ सितंबर २०२६"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Bhadrapada Shukla Chaturthi (Madhyahna)",
        "bn": "ভাদ্র শুক্লা চতুর্থী (মধ্যাহ্ন)",
        "hi": "भाद्रपद शुक्ल चतुर्थी (मध्याह्न)"
      },
      "tithi_window": "7:07 AM – 7:44 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vighnaharta",
        "bn": "বিঘ্নহর্তা গণেশ",
        "hi": "विघ्नहर्ता"
      },
      "accentColor": "#EF4444",
      "muhurat": {
        "en": "Madhyahna Puja: 10:18 AM – 12:45 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:18 AM – 12:45 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:18 AM – 12:45 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Ketu & Obstacle Removal (Lal Kitab + Sutra): Recite Ganapati Atharvashirsha and avoid moon-sighting at night on Shukla Chaturthi.",
        "bn": "কেতু ও বাধা-নাশ উপায়: ২১টি দূর্বা নিবেদন করে গণপতি অথর্বশীর্ষ পাঠ এবং আজ রাতে চন্দ্রদর্শন বর্জন শাস্ত্রসম্মত।",
        "hi": "केतु व विघ्न निवारण: 21 दूर्वा अर्पित कर गणपति अथर्वशीर्ष पाठ करें और भाद्रपद शुक्ल चतुर्थी को चंद्र दर्शन से बचें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
      "desc": {
        "en": "Midday advent of Lord Ganesha, remover of all obstacles and lord of wisdom. Devotees perform Pranapratistha of eco-friendly clay idols with 21 Durva grass blades & Modak.",
        "bn": "সিদ্ধিদাতা ও বিঘ্নহর্তা শ্রীগণেশের মধ্যাহ্ন আবির্ভাব। মৃন্ময় মূর্তি প্রতিষ্ঠা, ২১টি দূর্বা, রক্তজবা ও মোদক নিবেদনের মহোৎসব।",
        "hi": "बुद्धि व रिद्धि-सिद्धि के दाता भगवान श्री गणेश का प्राकट्य दिवस। मिट्टी की प्रतिमा की प्राण-प्रतिष्ठा, 21 दूर्वा व मोदक अर्पण।"
      },
      "rituals": {
        "en": [
          "Install clay Ganesha idol facing East in Madhyahna",
          "Offer 21 fresh Durva grass blades & red hibiscus",
          "Present steamed Modakas & Laddoos",
          "Recite Ganapati Atharvashirsha Upanishad"
        ],
        "bn": [
          "মধ্যাহ্নে পূর্বমুখী মাটির গণেশ মূর্তি স্থাপন",
          "২১টি দূর্বাঘাস ও লাল জবাফুল সমর্পণ",
          "মোদক, লাড্ডু ও পঞ্চামৃত ভোগ",
          "গণপতি অথর্বশীর্ষ ও সঙ্কটনাশন স্তোত্র পাঠ"
        ],
        "hi": [
          "मध्याह्न काल में मिट्टी के गणेश की स्थापना",
          "21 दूर्वा दल व लाल गुड़हल अर्पित करें",
          "मोदक व लड्डू का भोग लगाएं",
          "गणपति अथर्वशीर्ष का पाठ करें"
        ]
      }
    },
    {
      "id": "mahalaya",
      "name": {
        "en": "Mahalaya (Sarvapitri Amavasya)",
        "bn": "মহালয়া (সর্বপিতৃ অমাবস্যা)",
        "hi": "महालय (सर्वपितृ अमावस्या)"
      },
      "dateStr": "2026-10-10",
      "date": {
        "en": "October 10, 2026",
        "bn": "১০ অক্টোবর, ২০২৬",
        "hi": "१० अक्टूबर २०२६"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Pitru Paksha Amavasya (Debipaksha Eve)",
        "bn": "মহালয়া অমাবস্যা (দেবীপক্ষের সূচনা)",
        "hi": "सर्वपितृ अमावस्या (पितृ विसर्जन)"
      },
      "tithi_window": "9:36 PM – 9:20 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Pitru Tarpan & Devi",
        "bn": "পিতৃতর্পণ ও দেবীপক্ষ",
        "hi": "पितृपक्ष समापन"
      },
      "accentColor": "#475569",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:33 PM – 2:55 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:33 PM – 2:55 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:33 PM – 2:55 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitru Dosha & Surya-Rahu Pacification: Offer black sesame + Kusha water facing South in Aparahna and feed crows/cows.",
        "bn": "পিতৃদোষ ও রাহু-সূর্য শান্তি: অপরাহ্নে দক্ষিণমুখী হয়ে কুশ-তিল-জল তর্পণ ও কাক/গরুকে অন্নদান পিতৃআশীর্বাদ এনে দেয়।",
        "hi": "पितृदोष व राहु शांति: दक्षिणमुखी होकर तिल-कुश जल से तर्पण करें व कौवे-गाय को ग्रास दें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु मातृरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Culmination of 16-day Pitru Paksha with sacred ancestor Tarpan and Chandi Path heralding Devi Paksha & Durga Puja across Bengal and India.",
        "bn": "পিতৃপক্ষের সমাপ্তি ও দেবীপক্ষের শুভ সূচনা। ভোরবেলা পবিত্র নদীতে তর্পণ, চণ্ডীপাঠ এবং মা দুর্গার আগমনী আবাহন।",
        "hi": "सोलह दिवसीय पितृपक्ष का समापन, समस्त पूर्वजों का तर्पण-श्राद्ध और शक्ति आराधना के नवरात्र पर्व का पावन प्रवेश द्वार।"
      },
      "rituals": {
        "en": [
          "Offer Pitru Tarpan with water & black sesame facing South",
          "Listen to or recite Mahishasura Mardini / Chandi Path at dawn",
          "Donate food, cloth & ghee to needy in ancestors' honor",
          "Light evening earthen lamp outdoors guiding ancestors"
        ],
        "bn": [
          "প্রভাতে নদী বা জলাশয়ে পিতৃপুরুষদের উদ্দেশ্যে তিল-জল তর্পণ",
          "ভোরবেলা শ্রীশ্রী চণ্ডীপাঠ ও মহিষাসুরমর্দিনী শ্রবণ",
          "পিতৃপুরুষের নামে অন্ন-বস্ত্র দান",
          "সন্ধ্যায় গৃহপ্রাঙ্গণে প্রদীপ প্রজ্জ্বলন"
        ],
        "hi": [
          "दक्षिण दिशा की ओर मुख कर पितरों को तिल-जल तर्पण",
          "ब्राह्मण व जरूरतमंदों को सात्विक भोजन व दान",
          "गाय, कुत्ते व कौवे को पंचबलि ग्रास दें",
          "सायंकाल मुख्य द्वार पर पितृ-दीप जलाएं"
        ]
      }
    },
    {
      "id": "sharad-navratri",
      "name": {
        "en": "Sharad Navratri (Ghatasthapana)",
        "bn": "শারদীয়া নবরাত্রি ও কল্পারম্ভ",
        "hi": "शारदीय नवरात्रि (घटस्थापना)"
      },
      "dateStr": "2026-10-11",
      "date": {
        "en": "October 11, 2026",
        "bn": "১১ অক্টোবর, ২০২৬",
        "hi": "११ अक्टूबर २०२६"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Pratipada",
        "bn": "আশ্বিন শুক্লা প্রতিপদ",
        "hi": "अश्विन शुक्ल प्रतिपदा"
      },
      "tithi_window": "9:20 PM – 9:31 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Nine Nights of Shakti",
        "bn": "নবরাত্রি সূচনা",
        "hi": "नवरात्रि आरंभ"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Auspicious Morning: 5:31 AM – 8:31 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:31 AM – 8:31 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:31 AM – 8:31 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Navagraha & Shukra Strength: Light pure ghee lamp daily and recite Argala Stotram / Siddha Kunjika Stotra.",
        "bn": "নবগ্রহ ও শুক্র সুরক্ষা: প্রতিদিন সন্ধ্যায় ঘিয়ের প্রদীপ জ্বালিয়ে অর্গলা স্তোত্র ও দেবী কবচ পাঠ করুন।",
        "hi": "नवग्रह व शक्ति रक्षा: प्रतिदिन शुद्ध घी की अखंड ज्योत व अर्गला/कुंजिका स्तोत्र का पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Beginning of nine auspicious nights honoring the Navadurga forms of Adi Shakti with Kalash Ghatasthapana, fasting, and Devi Mahatmyam.",
        "bn": "আদি শক্তি মা দুর্গার শারদীয়া নবরাত্রি ও প্রতিপদ কল্পারম্ভ। কলস স্থাপন, নয় দিনের শুদ্ধ সাধনা ও চণ্ডীপাঠের সূচনা।",
        "hi": "आदिशक्ति मां दुर्गा के नौ स्वरूपों की महा-आराधना का शुभारंभ। शुभ मुहूर्त में कलश स्थापना, जौ बोना व नौ दिवसीय व्रत।"
      },
      "rituals": {
        "en": [
          "Perform Ghatasthapana with barley seeds & holy water",
          "Light Akhand Jyoti in South-East or altar center",
          "Worship Shailputri Maa on Day 1",
          "Observe sattvic diet avoiding tamasic foods"
        ],
        "bn": [
          "শুদ্ধ ঘটে গঙ্গাজল ও পঞ্চপল্লব সহ ঘটস্থাপন",
          "প্রদীপ প্রজ্জ্বলন ও চণ্ডীপাঠ সূচনা",
          "প্রথমা তিথিতে শৈলপুত্রী দেবীর পূজা",
          "সাত্ত্বিক ও সংযমী আহার"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "अखंड ज्योत प्रज्वलित कर शैलपुत्री पूजन करें",
          "दुर्गा सप्तशती पाठ आरंभ करें",
          "सात्विक फलाहार व्रत का संकल्प लें"
        ]
      }
    },
    {
      "id": "maha-sashthi",
      "name": {
        "en": "Durga Puja Maha Sashthi (Bodhon)",
        "bn": "শারদীয়া মহাষষ্ঠী ও দেবী বোধন",
        "hi": "दुर्गा पूजा महाषष्ठी व बिल्व निमंत्रण"
      },
      "dateStr": "2026-10-16",
      "date": {
        "en": "October 16, 2026",
        "bn": "১৬ অক্টোবর, ২০২৬",
        "hi": "१६ अक्टूबर २०२६"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Sashthi",
        "bn": "আশ্বিন শুক্লা মহাষষ্ঠী",
        "hi": "अश्विन शुक्ल षष्ठी"
      },
      "tithi_window": "3:25 AM – 5:54 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Devi Bodhon",
        "bn": "মহাষষ্ঠী বোধন",
        "hi": "महाषष्ठी"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:31 PM – 2:51 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:31 PM – 2:51 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:31 PM – 2:51 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Mula",
        "bn": "মূলা",
        "hi": "मूल"
      },
      "nakshatra_index": 18,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Devi Grace & Family Harmony: Offer Bilva leaves, red sandalwood, and yellow/red sacred thread at evening Bodhon.",
        "bn": "মা দুর্গার বোধন আশীর্বাদ: সন্ধ্যায় বিল্ববৃক্ষ বা প্রতিমার সম্মুখে প্রদীপ, লাল সুতো ও চন্দন অর্পণ করে পারিবারিক শান্তি প্রার্থনা করুন।",
        "hi": "माता कृपा उपाय: सायंकाल बेल वृक्ष व देवी के समक्ष घी का दीपक, रोली व चंदन अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ बेलवृक्ष समाश्रित्य स्थिता त्वं परमेश्वरि । देवि श्रीदुर्गे महामाये गृहाणार्घ्यं नमोऽस्तु ते ॥",
      "desc": {
        "en": "Welcoming Maa Durga to Earth with Kalparambha, Bilva Nimantran (invoking Devi under the Bilva tree), and sacred evening Bodhon & Amantran.",
        "bn": "বিল্ববৃক্ষ তলে দেবীর বোধন, অধিবাস ও আমন্ত্রণের মাধ্যমে শারদীয়া দুর্গোৎসবের পুণ্য সূচনা — ঢাকের বাদ্য ও শঙ্খধ্বনিতে মহামায়ার আবাহন।",
        "hi": "बिल्व वृक्ष के नीचे देवी बोधन, कल्पारंभ और आमंत्रण के साथ दुर्गा पूजा महापर्व का भव्य शुभारंभ।"
      },
      "rituals": {
        "en": [
          "Perform Kalparambha & Devi Bodhon in evening",
          "Invite Maa Durga at Bilva tree (Amantran & Adhivas)",
          "Tie yellow Shashthi Devi thread around children's wrist"
        ],
        "bn": [
          "সকালে কল্পারম্ভ ও সন্ধ্যায় বেলতলায় দেবী বোধন",
          "আমন্ত্রণ ও অধিবাস পূজা",
          "সন্তানদের মঙ্গলে ষষ্ঠী সূত্র ধারণ ও চণ্ডীপাঠ"
        ],
        "hi": [
          "कल्पारंभ व संध्या बिल्व निमंत्रण",
          "देवी बोधन व अधिवास पूजन",
          "बच्चों व परिवार के कल्याण की प्रार्थना"
        ]
      }
    },
    {
      "id": "maha-saptami",
      "name": {
        "en": "Durga Puja Maha Saptami (Navapatrika)",
        "bn": "শারদীয়া মহাসপ্তমী ও নবপত্রিকা প্রবেশ",
        "hi": "दुर्गा पूजा महासप्तमी व नवपत्रिका"
      },
      "dateStr": "2026-10-18",
      "date": {
        "en": "October 18, 2026",
        "bn": "১৮ অক্টোবর, ২০২৬",
        "hi": "१८ अक्टूबर २०२६"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Saptami",
        "bn": "আশ্বিন শুক্লা মহাসপ্তমী",
        "hi": "अश्विन शुक्ल सप्तमी"
      },
      "tithi_window": "5:54 AM – 8:28 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Pran Pratishtha",
        "bn": "নবপত্রিকা স্নান",
        "hi": "महासप्तमी"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:33 AM – 8:33 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:33 AM – 8:33 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:33 AM – 8:33 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Planetary Balance via 9 Plants: Offer 9 seasonal fruits/flowers at Saptami morning Anjali to harmonize all 9 Navagrahas.",
        "bn": "নবগ্রহ শান্তি (নবপত্রিকা দর্শন): মহাসপ্তমীর সকালে নবপত্রিকা দর্শন ও অঞ্জলি নবগ্রহের অশুভ প্রভাব দূর করে।",
        "hi": "नवग्रह संतुलन: महासप्तमी प्रातः नवपत्रिका दर्शन व 9 प्रकार के फल-पुष्प अर्पण से नवग्रह शांत होते हैं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नवपत्रिका वासिन्यै श्रीदुर्गायै नमो नमः ॥",
      "desc": {
        "en": "Morning river bath of Navapatrika (nine sacred plants symbolizing nine forms of Durga — 'Kolabou'), followed by Chakshu Daan and Pran Pratishtha.",
        "bn": "প্রভাতে গঙ্গাতীরে কলাবউ বা নবপত্রিকা স্নান, চক্ষুদান ও প্রাণপ্রতিষ্ঠার মধ্য দিয়ে মৃন্ময়ী প্রতিমায় চিন্ময়ী মায়ের আবির্ভাব ও অঞ্জলি।",
        "hi": "प्रातः नवपत्रिका (नौ दिव्य वनस्पतियों) के महास्नान व प्राण-प्रतिष्ठा द्वारा मां दुर्गा के विग्रह में चैतन्य आवहन।"
      },
      "rituals": {
        "en": [
          "Perform sacred river/pond bath of Navapatrika at dawn",
          "Complete Chakshu Daan & Pran Pratishtha of Maa Durga",
          "Offer Maha Saptami Pushpanjali"
        ],
        "bn": [
          "প্রভাতে নবপত্রিকা (কলাবউ) স্নান ও স্থাপন",
          "চক্ষুদান, প্রাণপ্রতিষ্ঠা ও সপ্তমী বিহিত পূজা",
          "প্রভাতে পুষ্পাঞ্জলি ও ভোগ নিবেদন"
        ],
        "hi": [
          "प्रातः नवपत्रिका महास्नान व स्थापना",
          "देवी नेत्रदान एवं प्राण-प्रतिष्ठा",
          "सप्तमी पुष्पांजलि व भोग अर्पण"
        ]
      }
    },
    {
      "id": "durga-puja",
      "name": {
        "en": "Durga Puja Maha Ashtami & Sandhi Puja",
        "bn": "মহাষ্টমী ও সন্ধিপূজা (৪৮ মিনিট সন্ধিক্ষণ)",
        "hi": "दुर्गा महाष्टमी एवं संधि पूजा"
      },
      "dateStr": "2026-10-19",
      "date": {
        "en": "October 19, 2026",
        "bn": "১৯ অক্টোবর, ২০২৬",
        "hi": "१९ अक्टूबर २०२६"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Ashtami & Sandhi Kaal",
        "bn": "আশ্বিন শুক্লা মহাষ্টমী ও সন্ধিক্ষণ",
        "hi": "अश्विन शुक्ल महाष्टमी एवं संधि काल"
      },
      "tithi_window": "8:28 AM – 10:52 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Mahishasura Mardini",
        "bn": "মহাষ্টমী ও সন্ধিপূজা",
        "hi": "महाष्टमी पर्व"
      },
      "accentColor": "#BE123C",
      "muhurat": {
        "en": "Sandhi Puja (48m): 10:28 AM – 11:16 AM",
        "bn": "সন্ধিপূজা ক্ষণ (৪৮ মি.): 10:28 AM – 11:16 AM",
        "hi": "संधि पूजा (48 मिनट): 10:28 AM – 11:16 AM"
      },
      "parana": {
        "en": "Sashthi: Oct 16 · Saptami: Oct 18 · Ashtami: Oct 19 · Navami: Oct 20 · Dashami: Oct 21",
        "bn": "মহাষষ্ঠী: Oct 16 · মহাসপ্তমী: Oct 18 · মহাষ্টমী: Oct 19 · মহানবমী: Oct 20 · বিজয়া: Oct 21",
        "hi": "महाषष्ठी: Oct 16 · महासप्तमी: Oct 18 · महाष्टमी: Oct 19 · महानवमी: Oct 20 · विजयादशमी: Oct 21"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Ketu & Fear Removal (Sutra): Light lotus/108 lamps during exact Sandhi Kaal and offer red hibiscus to Devi.",
        "bn": "রাহু-কেতু ও বাধা ধ্বংস: সন্ধিপূজার ৪৮ মিনিটের সন্ধিক্ষণে প্রদীপ প্রজ্জ্বলন ও রক্তজবা পুষ্পাঞ্জলি অসীম সুরক্ষা দেয়।",
        "hi": "राहु-केतु व संकट निवारण: संधि काल के 48 मिनट में दीप जलाकर देवी को लाल गुड़हल अर्पित करने से अभय प्राप्त होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके । शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥",
      "desc": {
        "en": "Pinnacle of Durga Puja featuring Maha Ashtami Pushpanjali, Kumari Puja, and the sacred 48-minute Sandhi Puja at the exact astronomical Ashtami–Navami junction.",
        "bn": "শারদীয়া দুর্গোৎসবের সর্বশ্রেষ্ঠ ক্ষণ মহাষ্টমী। প্রভাতে অঞ্জলি, কুমারী পূজা এবং অষ্টমী-নবমীর নিখুঁত ৪৮ মিনিটের সন্ধিক্ষণে ১০৮ পদ্মে সন্ধিপূজা।",
        "hi": "शारदीय दुर्गा पूजा का चरम पर्व महाष्टमी व कन्या पूजन। अष्टमी-नवमी के सटीक 48 मिनट के संधिकाल में 108 कमल व दीपों से संधि पूजा।"
      },
      "rituals": {
        "en": [
          "Morning fast & Maha Ashtami Pushpanjali with Bilva leaves",
          "Perform Kumari Puja honoring young girls",
          "Light 108 earthen lamps & offer 108 lotuses at exact Sandhi Puja window",
          "Perform Dhunuchi Arati in evening"
        ],
        "bn": [
          "মহাষ্টমীর সকালে উপবাস থেকে বেলপাতা-ফুলে পুষ্পাঞ্জলি",
          "কুমারী পূজা ও মাতৃবন্দনা",
          "ঠিক সন্ধিক্ষণের ৪৮ মিনিটে ১০৮ প্রদীপ ও ১০৮ পদ্মে চামুণ্ডা পূজা",
          "সন্ধ্যায় ধুনুচি আরতি"
        ],
        "hi": [
          "महाष्टमी व्रत एवं बेलपत्र से पुष्पांजलि",
          "कन्या पूजन व भोजन अर्पण",
          "सटीक संधि पूजा समय में 108 दीप व कमल अर्पण",
          "मां दुर्गा की भव्य संध्या आरती"
        ]
      }
    },
    {
      "id": "dussehra-vijayadashami",
      "name": {
        "en": "Bijoya Dashami & Dussehra",
        "bn": "বিজয়া দশমী ও দশেরা",
        "hi": "विजयादशमी एवं दशहरा"
      },
      "dateStr": "2026-10-20",
      "date": {
        "en": "October 20, 2026",
        "bn": "২০ অক্টোবর, ২০২৬",
        "hi": "२० अक्टूबर २०२६"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Dashami (Aparahna)",
        "bn": "আশ্বিন শুক্লা দশমী",
        "hi": "अश्विन शुक्ल दशमी"
      },
      "tithi_window": "12:50 PM – 2:12 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Triumph of Dharma",
        "bn": "শুভ বিজয়া",
        "hi": "विजय पर्व"
      },
      "accentColor": "#B91C1C",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:50 PM – 2:49 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:50 PM – 2:49 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:50 PM – 2:49 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Victory Yoga (Aparahna): Worship Shami tree leaves and perform Aparajita Devi prayer in Aparahna.",
        "bn": "শনি ও কর্ম-বিজয় উপায়: অপরাহ্নে অপরাজিতা পূজা ও শমীপত্র অর্পণ নতুন কর্মে সাফল্য এনে দেয়।",
        "hi": "शनि व विजय योग: अपराह्न में शमी वृक्ष और अपराजिता देवी की पूजा करियर व कार्यों में विजय दिलाती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रामो राजमणिः सदा विजयते रामं रमेशं भजे ॥",
      "desc": {
        "en": "Culmination of Durga Puja and Navratri celebrating Goddess Durga's victory over Mahishasura and Lord Rama's triumph over Ravana. Observed with Sindoor Khela, Shastra Puja & Bijoya greetings.",
        "bn": "মা দুর্গার দেবীবরণ, সিঁদুর খেলা, বিসর্জন এবং বিজয়া দশমীর প্রীতি কোলাকুলি ও গুরুজন প্রণামের মহোৎসব।",
        "hi": "भगवान श्री राम की रावण पर विजय, अपराजिता व शस्त्र पूजन, सिंदूर खेला और बड़ों से विजया का आशीर्वाद लेने का महापर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aparajita Puja & Shami tree worship in Aparahna",
          "Married women perform Sindoor Khela before Visarjan",
          "Seek elders' blessings (Pronam) & exchange sweets",
          "Burn symbolic effigies of ego (Ravana Dahan)"
        ],
        "bn": [
          "অপরাহ্নে অপরাজিতা দেবী পূজা ও দর্পণ বিসর্জন",
          "দেবীবরণ ও সিঁদুর খেলা",
          "গুরুজনদের প্রণাম ও ছোটদের স্নেহাশীষ",
          "বিজয়ার কোলাকুলি ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "अपराह्न में शस्त्र व अपराजिता देवी पूजन",
          "सिंदूर खेला व मां की विदाई",
          "शमी पत्र धारण व बड़ों का चरण स्पर्श",
          "रावण दहन कर असत्य पर सत्य की विजय स्मरण"
        ]
      }
    },
    {
      "id": "maha-navami",
      "name": {
        "en": "Durga Puja Maha Navami (Homa & Yajna)",
        "bn": "শারদীয়া মহানবমী ও মহাযজ্ঞ",
        "hi": "दुर्गा महानवमी व हवन"
      },
      "dateStr": "2026-10-20",
      "date": {
        "en": "October 20, 2026",
        "bn": "২০ অক্টোবর, ২০২৬",
        "hi": "२० अक्टूबर २०२६"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Navami",
        "bn": "আশ্বিন শুক্লা মহানবমী",
        "hi": "अश्विन शुक्ल नवमी"
      },
      "tithi_window": "10:52 AM – 12:50 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Maha Homa & Yajna",
        "bn": "মহানবমী যজ্ঞ",
        "hi": "महानवमी"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 5:34 AM – 8:34 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:34 AM – 8:34 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:34 AM – 8:34 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mars & Ketu Fire Purification: Perform or attend Navami Homa with pure cow ghee, sesame & Bilva wood; honor young girls with sweets.",
        "bn": "মঙ্গল ও কেতু শুদ্ধি: মহানবমীর হোমযজ্ঞে বেলকাঠ-ঘি-তিল আহুতি এবং কুমারী কন্যাদের মিষ্টি ও বস্ত্র দান কর্মবাধা কাটায়।",
        "hi": "मंगल व केतु शुद्धि: महानवमी हवन में गाय का घी, तिल व बेल समिधा अर्पित कर कन्या पूजन करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमस्ते शरण्ये शिवे सानुकम्पे नमस्ते जगद्व्यापिके विश्वरूपे ॥",
      "desc": {
        "en": "Ninth day of Shakti worship featuring Maha Navami Pushpanjali, Kanya Pujan (for Siddhidatri Maa), and the grand sacred Homa (fire sacrifice).",
        "bn": "শারদীয়া দুর্গোৎসবের নবমী তিথি — প্রভাতে মহানবমী পূজা, কুমারী/কন্যা পূজন, ১০৮ বলিদান-হোমযজ্ঞ ও সন্ধ্যায় আরতি।",
        "hi": "मां सिद्धिदात्री की आराधना का पावन महानवमी पर्व। प्रातः कन्या पूजन, चंडी हवन (महायज्ञ) एवं भव्य आरती।"
      },
      "rituals": {
        "en": [
          "Perform Maha Navami Pushpanjali & Devi Stuti",
          "Conduct Kanya Pujan (honoring nine girls)",
          "Offer Purnahuti in sacred Maha Navami Homa"
        ],
        "bn": [
          "প্রভাতে মহানবমীর বিহিত পূজা ও পুষ্পাঞ্জলি",
          "বেলকাঠ ও শুদ্ধ ঘিতে হোম-যজ্ঞ ও পূর্ণাহুতি",
          "নবমীর মহাভোগ ও সন্ধ্যায় আরতি"
        ],
        "hi": [
          "महानवमी विशेष पूजन व पुष्पांजलि",
          "नौ कन्याओं का पूजन व भोज",
          "हवन में पूर्णाहुति व महाआरती"
        ]
      }
    },
    {
      "id": "kojagari-lakshmi-puja",
      "name": {
        "en": "Kojagari Lakshmi Puja & Sharad Purnima",
        "bn": "কোজাগরী লক্ষ্মীপূজা (শারদ পূর্ণিমা)",
        "hi": "शरद पूर्णिमा (कोजागरी लक्ष्मी पूजा)"
      },
      "dateStr": "2026-10-25",
      "date": {
        "en": "October 25, 2026",
        "bn": "২৫ অক্টোবর, ২০২৬",
        "hi": "२५ अक्टूबर २०२६"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Ashvina Purnima (Midnight Vigil)",
        "bn": "আশ্বিন কোজাগরী পূর্ণিমা",
        "hi": "अश्विन शरद पूर्णिमा"
      },
      "tithi_window": "11:56 AM – 9:41 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wealth & Moon Nectar",
        "bn": "ধনলক্ষ্মী পূজা",
        "hi": "अमृत वर्षा"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Nishita Kaal: 10:56 PM – 11:44 PM",
        "bn": "নিশীথ কাল পূজা: 10:56 PM – 11:44 PM",
        "hi": "निशीथ काल पूजा: 10:56 PM – 11:44 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Ashwini",
        "bn": "অশ্বিনী",
        "hi": "अश्विनी"
      },
      "nakshatra_index": 0,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Lakshmi Siddhi (Sutra #56): Place cow-milk Kheer under moonlight in a silver/clean vessel and eat next morning for vitality.",
        "bn": "চন্দ্র-লক্ষ্মী যোগ (সূত্র #৫৬): খোলা আকাশের নিচে চন্দ্রালোকে পায়েস রেখে পরদিন গ্রহণ করলে চন্দ্রদোষ নাশ ও স্বাস্থ্য-ধন বৃদ্ধি হয়।",
        "hi": "चंद्र-लक्ष्मी उपाय (सूत्र #56): चांदनी रात में खुले आकाश के नीचे खीर रखकर प्रातः प्रसाद ग्रहण करने से आरोग्य व धन बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॐ महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Sacred full moon night of Goddess Mahalakshmi ('Ko Jagarti? — Who stays awake?'). Moon showers 16 kalas of healing nectar onto kheer placed beneath open moonlight.",
        "bn": "বাঙালির ঘরে ঘরে কোজাগরী মা লক্ষ্মীর আরাধনা ও আলপনা। শাস্ত্রমতে আজ ১৬ কলায় পূর্ণ চন্দ্রের অমৃতকণা বর্ষিত হয়।",
        "hi": "मां महालक्ष्मी के रात्रि जागरण की कोजागरी पूर्णिमा। सोलह कलाओं से युक्त चंद्रमा की चांदनी में खीर रखने से आरोग्य व अमृत कृपा मिलती है।"
      },
      "rituals": {
        "en": [
          "Draw rice-flour Alpona & Lakshmi footprints at doorway",
          "Worship Goddess Lakshmi at Nishita / evening with Kauri & owl emblem",
          "Offer coconut laddoo (Narkel Naru), paddy stalks & Kheer",
          "Leave Kheer under open moonlight"
        ],
        "bn": [
          "দরজায় চালের গুঁড়োর আলপনা ও লক্ষ্মীর পদচিহ্ন অঙ্কন",
          "প্রদোষ ও নিশীথে লক্ষ্মী পাঁচালী পাঠ ও পূজা",
          "নারকেল নাড়ু, খই, মুড়কি ও পায়েস ভোগ",
          "চন্দ্রালোকে পায়েস স্থাপন"
        ],
        "hi": [
          "प्रवेश द्वार पर स्वास्तिक व मां लक्ष्मी के पदचिह्न बनाएं",
          "रात्रि में महालक्ष्मी स्तोत्र व कनकधारा पाठ",
          "चांदनी में गाय के दूध की खीर रखें",
          "रात्रि जागरण कर दीप दान करें"
        ]
      }
    },
    {
      "id": "karwa-chauth",
      "name": {
        "en": "Karwa Chauth",
        "bn": "করবা চৌথ ব্রত",
        "hi": "करवा चौथ व्रत"
      },
      "dateStr": "2026-10-29",
      "date": {
        "en": "October 29, 2026",
        "bn": "২৯ অক্টোবর, ২০২৬",
        "hi": "२९ अक्टूबर २०२६"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Krishna Chaturthi (Chandrodaya)",
        "bn": "কৃষ্ণা চতুর্থী (চন্দ্রোদয়)",
        "hi": "कार्तिक कृष्ण चतुर्थी (चंद्रोदय)"
      },
      "tithi_window": "1:07 AM – 10:10 PM",
      "category": "vrat",
      "badge": {
        "en": "Marital Harmony",
        "bn": "দাম্পত্য ব্রত",
        "hi": "अखंड सौभाग्य"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Puja: 5:01 PM – 6:31 PM · Moonrise: 7:42 PM",
        "bn": "সন্ধ্যা পূজা: 5:01 PM – 6:31 PM · চন্দ্রোদয়: 7:42 PM",
        "hi": "पूजा: 5:01 PM – 6:31 PM · चंद्रोदय: 7:42 PM"
      },
      "parana": {
        "en": "Moonrise (Arghya): 7:42 PM",
        "bn": "চন্দ্রোদয় ও অর্ঘ্য: 7:42 PM",
        "hi": "चंद्रोदय व अर्घ्य: 7:42 PM"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Mrigashira",
        "bn": "মৃগশিরা",
        "hi": "मृगशिरा"
      },
      "nakshatra_index": 4,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Venus & Moon Harmony: Offer Arghya to rising Moon through sieve with raw milk & white flowers for relationship harmony.",
        "bn": "শুক্র ও চন্দ্র মঙ্গল: চন্দ্রোদয়ের পর চালুনি ও কাঁচা দুধের অর্ঘ্যে দাম্পত্য সম্পর্ক মধুর ও স্থায়ী হয়।",
        "hi": "शुक्र व चंद्र बल: चंद्रोदय पर चलनी से चंद्र दर्शन कर कच्चे दूध से अर्घ्य देने से दांपत्य प्रेम प्रगाढ़ होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमः शिवायै शर्वाण्यै सौभाग्यं सन्ततिं शुभाम् । प्रयच्छ भक्तियुक्तानां नारीणां हरवल्लभे ॥",
      "desc": {
        "en": "Sacred Nirjala fast observed by married women from sunrise until Moonrise for spouse's longevity, marital bliss, and Goddess Chauth Mata / Shiva-Parvati blessings.",
        "bn": "দাম্পত্য কল্যাণ ও স্বামীর দীর্ঘায়ু কামনায় চন্দ্রোদয় পর্যন্ত নির্জলা উপবাস ও সন্ধ্যায় চন্দ্রকে অর্ঘ্য দানের পবিত্র ব্রত।",
        "hi": "पति की दीर्घायु और अखंड सौभाग्य के लिए सूर्योदय से चंद्रोदय तक निर्जला व्रत एवं चंद्रमा को अर्घ्य देने का पावन पर्व।"
      },
      "rituals": {
        "en": [
          "Take dawn Sargi meal before sunrise",
          "Listen to Karwa Chauth Vrat Katha in afternoon",
          "Break fast only after local Moonrise sight & Arghya",
          "Seek spouse & elders' blessings"
        ],
        "bn": [
          "সূর্যোদয়ের পূর্বে সরগী গ্রহণ করে নির্জলা সংকল্প",
          "বিকেলে করবা চৌথ ব্রতকথা শ্রবণ",
          "স্থানীয় চন্দ্রোদয়ের পর চন্দ্রার্ঘ্য দিয়ে উপবাস ভঙ্গ",
          "গুরুজনদের প্রণাম"
        ],
        "hi": [
          "सूर्योदय पूर्व सरगी ग्रहण कर व्रत संकल्प",
          "सायंकाल करवा चौथ व्रत कथा का श्रवण",
          "स्थानीय चंद्रोदय उपरांत अर्घ्य देकर व्रत खोलें",
          "बड़ों के चरण स्पर्श कर आशीर्वाद लें"
        ]
      }
    },
    {
      "id": "dhanteras",
      "name": {
        "en": "Dhanteras (Dhanvantari Trayodashi)",
        "bn": "ধনতেরাস (ধন্বন্তরি ত্রয়োদশী)",
        "hi": "धनतेरस (धन्वंतरि जयंती)"
      },
      "dateStr": "2026-11-06",
      "date": {
        "en": "November 6, 2026",
        "bn": "৬ নভেম্বর, ২০২৬",
        "hi": "६ नवंबर २०२६"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Krishna Trayodashi (Pradosh)",
        "bn": "কৃষ্ণা ত্রয়োদশী (প্রদোষ কাল)",
        "hi": "कार्तिक कृष्ण त्रयोदशी (प्रदोष)"
      },
      "tithi_window": "10:31 AM – 10:48 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Health & Wealth",
        "bn": "ধন ও আরোগ্য",
        "hi": "धन एवं आरोग्य"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 4:56 PM – 7:20 PM",
        "bn": "প্রদোষ কাল পূজা: 4:56 PM – 7:20 PM",
        "hi": "प्रदोष काल पूजा: 4:56 PM – 7:20 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Health & Wealth Protection (Lal Kitab): Light 4-wick mustard-oil Yama Deepam outside doorway facing South in Pradosh Kaal.",
        "bn": "আরোগ্য ও অর্থ রক্ষা: প্রদোষ কালে ঘরের বাইরে দক্ষিণমুখী চৌমুখী প্রদীপ (যমদীপ) জ্বালিয়ে ধনে বীজ ও ধাতু ক্রয় করুন।",
        "hi": "आरोग्य व धन रक्षा: प्रदोष काल में मुख्य द्वार के बाहर दक्षिणमुखी चौमुखी यम दीपक प्रज्वलित करें व साबुत धनिया खरीदें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते महासुदर्शनाय वासुदेवाय धन्वन्तरये ॥",
      "desc": {
        "en": "Commencement of the 5-day Deepavali festival honoring Lord Dhanvantari (God of Ayurveda), Kubera, and Yama Deepam for health and prosperity.",
        "bn": "দীপাবলি পঞ্চোৎসবের প্রথম দিন — আয়ুর্বেদের জনক ভগবান ধন্বন্তরি ও কুবেরের পূজা, স্বর্ণ-রৌপ্য-পাত্র ক্রয় এবং দক্ষিণমুখী যমদীপ দান।",
        "hi": "पंचदिवसीय दीपोत्सव का प्रथम दिन — आरोग्य देवता भगवान धन्वंतरि व कुबेर जी का पूजन, शुभ धातु क्रय व यम दीपदान।"
      },
      "rituals": {
        "en": [
          "Perform Dhanvantari & Kubera Puja during Pradosh Kaal",
          "Purchase brass/silver utensil, gold, or coriander seeds",
          "Light South-facing 4-wick Yama Deepam outdoors",
          "Prepare clean home entrance for Diwali"
        ],
        "bn": [
          "প্রদোষ কালে ধন্বন্তরি, লক্ষ্মী ও কুবেরের পূজা",
          "পিতল/রুপোর পাত্র, স্বর্ণ বা গোটা ধনে ক্রয়",
          "সন্ধ্যায় বাইরে দক্ষিণমুখী যমপ্রদীপ প্রজ্জ্বলন",
          "ঘর আলোকসজ্জার প্রস্তুতি"
        ],
        "hi": [
          "प्रदोष काल में धन्वंतरि व कुबेर पूजन",
          "सोना-चांदी, पीतल के बर्तन या धनिया क्रय करें",
          "दक्षिण दिशा की ओर यम दीपदान करें",
          "दीपोत्सव की स्वच्छता व सजावट"
        ]
      }
    },
    {
      "id": "diwali",
      "name": {
        "en": "Diwali (Lakshmi-Ganesha Puja)",
        "bn": "দীপাবলি ও মহালক্ষ্মী পূজা",
        "hi": "दीपावली (महालक्ष्मी पूजन)"
      },
      "dateStr": "2026-11-08",
      "date": {
        "en": "November 8, 2026",
        "bn": "৮ নভেম্বর, ২০২৬",
        "hi": "८ नवंबर २०२६"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Kartika Amavasya (Pradosh Kaal)",
        "bn": "কার্তিক অমাবস্যা (প্রদোষ কাল)",
        "hi": "कार्तिक अमावस्या (प्रदोष काल)"
      },
      "tithi_window": "11:28 AM – 12:32 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Festival of Lights",
        "bn": "আলোর মহোৎসব",
        "hi": "दीपोत्सव"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 4:55 PM – 7:19 PM",
        "bn": "প্রদোষ কাল পূজা: 4:55 PM – 7:19 PM",
        "hi": "प्रदोष काल पूजा: 4:55 PM – 7:19 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Swati",
        "bn": "স্বাতী",
        "hi": "स्वाति"
      },
      "nakshatra_index": 14,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Sarva-Graha Illumination (Siddh Sutra): Light earthen ghee/mustard diyas in every corner and keep a clay piggy bank in the West direction.",
        "bn": "সর্বগ্রহ ও লক্ষ্মী কৃপা: প্রতিটি ঘরে ঘিয়ের প্রদীপ ও পশ্চিম কোণে মাটির ভাঁড়ে সঞ্চয় স্থাপন করলে অর্থ-স্থায়িত্ব বাড়ে।",
        "hi": "लक्ष्मी-गणेश सिद्धि: घर के हर कोने में घी/तिल के दीपक जलाएं तथा पश्चिम दिशा में मिट्टी की गुल्लक में धन संचय प्रारंभ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ तमसो मा ज्योतिर्गमय । ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॥",
      "desc": {
        "en": "Grand Festival of Lights celebrating Lord Rama's return to Ayodhya and Pradosh Kaal Lakshmi-Ganesha-Kuber Puja for auspicious wealth and wisdom.",
        "bn": "তমসো মা জ্যোতির্গময় — প্রদোষ কালে মা মহালক্ষ্মী, গণেশ ও কুবের পূজা এবং গৃহ জুড়ে সারিবদ্ধ দীপাবলির প্রদীপ প্রজ্বলন।",
        "hi": "श्री राम के अयोध्या आगमन का महापर्व। प्रदोष व स्थिर लग्न में महालक्ष्मी, गणेश व कुबेर पूजन तथा संपूर्ण घर का दीप-अलंकृतीकरण।"
      },
      "rituals": {
        "en": [
          "Illuminate residence with rows of earthen oil/ghee Diyas",
          "Perform Lakshmi-Ganesha-Kuber Puja in Pradosh Kaal",
          "Recite Shri Suktam & Kanakadhara Stotram",
          "Draw door rangoli/Alpona & share sweets"
        ],
        "bn": [
          "ঘরের সর্বত্র সারি সারি মাটির প্রদীপ প্রজ্বলন",
          "প্রদোষে অলক্ষ্মী বিদায় ও লক্ষ্মী-গণেশ পূজা",
          "শ্রীসূক্ত ও লক্ষ্মী পাঁচালি পাঠ",
          "দরজায় আলপনা ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "प्रदोष व स्थिर लग्न में लक्ष्मी-गणेश-कुबेर पूजन",
          "घर के प्रत्येक कोने में मिट्टी के दीपक प्रज्वलित करें",
          "द्वार पर शुभ लाभ, स्वास्तिक व रंगोली सजाएं",
          "श्री सूक्त व आरती उपरांत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "kali-puja",
      "name": {
        "en": "Shyama Kali Puja (Nishita Kaal)",
        "bn": "শ্রীশ্রী শ্যামা কালীপূজা (নিশীথ কাল)",
        "hi": "श्यामा काली पूजा (निशीथ काल)"
      },
      "dateStr": "2026-11-08",
      "date": {
        "en": "November 8, 2026",
        "bn": "৮ নভেম্বর, ২০২৬",
        "hi": "८ नवंबर २०२६"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Amavasya Nishita Kaal (Shyama Puja)",
        "bn": "অমাবস্যা নিশীথ কাল (শ্যামা পূজা)",
        "hi": "अमावस्या निशीथ काल (काली पूजा)"
      },
      "tithi_window": "11:28 AM – 12:32 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Shyama Puja",
        "bn": "শ্যামা কালীপূজা",
        "hi": "निशीथ काली"
      },
      "accentColor": "#7C3AED",
      "muhurat": {
        "en": "Nishita Kaal: 10:56 PM – 11:44 PM",
        "bn": "নিশীথ কাল পূজা: 10:56 PM – 11:44 PM",
        "hi": "निशीथ काल पूजा: 10:56 PM – 11:44 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Swati",
        "bn": "স্বাতী",
        "hi": "स्वाति"
      },
      "nakshatra_index": 14,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Shani & Fear Removal (Lal Kitab): Offer 108 red hibiscus garland & mustard-oil lamp in Nishita Kaal; recite Kali Kavach.",
        "bn": "রাহু-শনি ও অশুভ নাশ: নিশীথ কালে ১০৮ রক্তজবার মালা ও সর্ষের তেলের প্রদীপ নিবেদন করে কালী কবচ পাঠ করুন।",
        "hi": "राहु-शनि व भय मुक्ति: निशीथ काल में मां काली को लाल गुड़हल की माला व सरसों के तेल का दीप अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ क्रीं कालिकायै नमः । जयन्ती मङ्गला काली भद्रकाली कपालिनी ॥",
      "desc": {
        "en": "Revered Bengali & Tantrik worship of Dakshina Kali performed strictly in midnight Nishita Kaal when Amavasya prevails at midnight, destroying fear, Rahu-Shani affliction, and darkness.",
        "bn": "বাঙালির অন্যতম শ্রেষ্ঠ মহোৎসব — অমাবস্যার নিশীথ কালে মা শ্যামা কালীর মহাপূজা, ১০৮ প্রদীপ ও রক্তজবা অর্পণ, চণ্ডীপাঠ ও অঞ্জলি।",
        "hi": "बंगाल व तंत्र परंपरा की पावन निशीथ काली पूजा। अमावस्या की अर्धरात्रि में मां दक्षिणा काली की अर्चना राहु-शनि व सर्वबाधा का नाश करती है।"
      },
      "rituals": {
        "en": [
          "Fast during daytime & purify puja altar",
          "Worship Dakshina Kali strictly in midnight Nishita Kaal",
          "Offer red hibiscus flowers, sweets & lotus",
          "Chant Kali Sahasranama or Adya Stotram"
        ],
        "bn": [
          "দিনের বেলা উপবাস ও নিশীথে মহাপূজার সংকল্প",
          "রক্তজবা মালা, বেলপাতা ও কারণ/পঞ্চমকার ভোগ অর্পণ",
          "চৌদ্দ শাক ও চৌদ্দ প্রদীপ (ভূত চতুর্দশী পূর্বদিন) পালন",
          "নিশীথে পুষ্পাঞ্জলি ও আরতি"
        ],
        "hi": [
          "दिन में उपवास व रात्रि निशीथ काल में महापूजा",
          "लाल गुड़हल की माला व नैवेद्य अर्पण",
          "काली सहस्रनाम व स्तोत्र पाठ",
          "अर्धरात्रि आरती व प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "bhai-dooj",
      "name": {
        "en": "Bhai Dooj (Bhai Phonta / Yama Dwitiya)",
        "bn": "ভাইফোঁটা (ভ্রাতৃদ্বিতীয়া)",
        "hi": "भाई दूज (यम द्वितीया)"
      },
      "dateStr": "2026-11-11",
      "date": {
        "en": "November 11, 2026",
        "bn": "১১ নভেম্বর, ২০২৬",
        "hi": "११ नवंबर २०२६"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Kartika Shukla Dwitiya",
        "bn": "কার্তিক শুক্লা ভ্রাতৃদ্বিতীয়া",
        "hi": "कार्तिक शुक्ल द्वितीया"
      },
      "tithi_window": "2:00 PM – 3:53 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sibling Grace",
        "bn": "ভ্রাতৃদ্বিতীয়া",
        "hi": "भ्रातृ स्नेह"
      },
      "accentColor": "#0EA5E9",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:27 PM – 2:40 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:27 PM – 2:40 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:27 PM – 2:40 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Jyeshtha",
        "bn": "জ্যেষ্ঠা",
        "hi": "ज्येष्ठा"
      },
      "nakshatra_index": 17,
      "moon_rashi_index": 7,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Yama & Mars Shield: Apply white sandalwood + kajal/curd Phonta in Aparahna and exchange gifts harmoniously.",
        "bn": "দীর্ঘায়ু ও ভ্রাতৃ-মঙ্গল: অপরাহ্নে শ্বেতচন্দন, দই ও কাজলের ফোঁটা দিয়ে প্রীতি-উপহার বিনিময় করুন।",
        "hi": "यम-यमुना कृपा: अपराह्न मुहूर्त में चंदन-रोली तिलक कर मिष्ठान्न व उपहार आदान-प्रदान करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা ॥",
      "desc": {
        "en": "Sacred day honoring brother-sister love and Yama-Yamuna's blessing. Sisters apply sandalwood/kajal/yogurt tilak (Phonta) praying for their brothers' immortality.",
        "bn": "ভাইয়ের দীর্ঘায়ু কামনায় বোনদের চন্দন-দই-কাজলের ফোঁটা দান ('ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা') ও আনন্দভোজ।",
        "hi": "यम और यमुना के स्नेह से जुड़ा पावन भ्रातृद्वितीया पर्व। बहनें भाई के मस्तक पर रोली-अक्षत का तिलक कर दीर्घायु की प्रार्थना करती हैं।"
      },
      "rituals": {
        "en": [
          "Perform Bhai Phonta / Tikka ritual during Aparahna",
          "Place paddy, Durva & diya around brother's seat",
          "Apply sandalwood, yogurt & kajal tilak",
          "Serve festive lunch & exchange heartfelt gifts"
        ],
        "bn": [
          "অপরাহ্নে আসনে ধান-দূর্বা, শঙ্খ ও প্রদীপ স্থাপন",
          "চন্দন, দই ও কাজল দিয়ে ভাইয়ের কপালে ফোঁটা",
          "ভাই ও বোনদের প্রীতি-উপহার বিনিময়",
          "মধ্যাহ্নভোজ ও মিষ্টিমুখ"
        ],
        "hi": [
          "अपराह्न में भाई को आसन पर बैठाकर आरती व तिलक करें",
          "रोली, अक्षत व गोला भेंट करें",
          "मिष्ठान्न खिलाकर दीर्घायु की कामना करें",
          "स्नेहपूर्ण उपहार दें"
        ]
      }
    },
    {
      "id": "chhath-puja",
      "name": {
        "en": "Chhath Puja (Surya Shashthi)",
        "bn": "ছট পূজা (সূর্য ষষ্ঠী)",
        "hi": "छठ पूजा (सूर्य षष्ठी)"
      },
      "dateStr": "2026-11-15",
      "date": {
        "en": "November 15, 2026",
        "bn": "১৫ নভেম্বর, ২০২৬",
        "hi": "१५ नवंबर २०२६"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Kartika Shukla Shashthi",
        "bn": "কার্তিক শুক্লা ষষ্ঠী",
        "hi": "कार्तिक शुक्ल षष्ठी"
      },
      "tithi_window": "11:24 PM – 2:01 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Sun God Worship",
        "bn": "সূর্যদেব ও ছটী মাইয়া",
        "hi": "महापर्व छठ"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sandhya Arghya: 4:53 PM | Usha Arghya (Next Day): 5:49 AM",
        "bn": "সন্ধ্যা অর্ঘ্য: 4:53 PM | ঊষা অর্ঘ্য (পরদিন): 5:49 AM",
        "hi": "संध्या अर्घ्य: 4:53 PM | उषा अर्घ्य (अगले दिन): 5:49 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya, Health & Progeny Blessing (Sutra): Offer raw cow milk + water Arghya standing in river/pond facing Sun cleanly.",
        "bn": "সূর্য, স্বাস্থ্য ও সন্তান মঙ্গল: সূর্যকে কাঁচা দুধ ও জলের অর্ঘ্য নিবেদন করলে নেত্র, অস্থি ও সন্তান-ভাগ্য সুদৃঢ় হয়।",
        "hi": "सूर्य, स्वास्थ्य व संतान कृपा: जल में खड़े होकर सूर्य को कच्चे दूध व जल का अर्घ्य देने से आरोग्य व संतान सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ एहि सूर्य सहस्त्रांशो तेजोराशे जगत्पते । अनुकम्पय मां भक्त्या गृहाणार्घ्यं दिवाकर ॥",
      "desc": {
        "en": "Four-day Vedic mahaparva dedicated to Surya Bhagavan and Chhathi Maiya featuring 36-hour Nirjala fast and Arghya to both setting and next morning's rising Sun.",
        "bn": "প্রত্যক্ষ দেবতা সূর্য ও ছটী মাইয়ার চার দিনের মহাব্রত — নহায়-খায়, খরনা, অস্তগামী সূর্যকে সন্ধ্যা অর্ঘ্য ও পরদিন প্রভাতে উদীয়মান সূর্যকে ঊষা অর্ঘ্য।",
        "hi": "प्रत्यक्ष देव भगवान सूर्य व छठी मइया की उपासना का चार दिवसीय महापर्व — नहाय-खाय, खरना, सायंकालीन अर्घ्य एवं उषा अर्घ्य।"
      },
      "rituals": {
        "en": [
          "Four-day austerity: Nahay-Khay, Kharna, Sandhya & Usha Arghya",
          "Prepare pure Thekua in ghee & jaggery on clean stove",
          "Arrange seasonal fruits & sugarcane in bamboo Soop",
          "Offer Arghya to setting & next morning's rising Sun"
        ],
        "bn": [
          "চার দিনের সংযম: নহায়-খায়, খরনা, সন্ধ্যা অর্ঘ্য ও ঊষা অর্ঘ্য",
          "শুদ্ধ ঘি ও গুড়ে পবিত্র ঠেকুয়া প্রসাদ",
          "বাঁশের ডালা ও কুলোয় ফল, আখ ও প্রদীপ সাজানো",
          "জলে দাঁড়িয়ে অস্ত ও উদয়কালীন সূর্যার্ঘ্য"
        ],
        "hi": [
          "चार दिवसीय व्रत: नहाय-खाय, खरना, संध्या व उषा अर्घ्य",
          "शुद्ध घी व गुड़ से पवित्र ठेकुआ प्रसाद निर्माण",
          "बांस के सूप व दउरा में फल व गन्ना सजाएं",
          "अस्ताचल व उदीयमान सूर्य को अर्घ्य"
        ]
      }
    },
    {
      "id": "devutthana-ekadashi",
      "name": {
        "en": "Devutthana (Prabodhini) Ekadashi & Tulsi Vivah",
        "bn": "দেবউত্থান একাদশী ও তুলসী বিবাহ",
        "hi": "देवउठनी एकादशी एवं तुलसी विवाह"
      },
      "dateStr": "2026-11-21",
      "date": {
        "en": "November 21, 2026",
        "bn": "২১ নভেম্বর, ২০২৬",
        "hi": "२१ नवंबर २०२६"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Kartika Shukla Ekadashi",
        "bn": "কার্তিক শুক্লা একাদশী",
        "hi": "कार्तिक शुक्ल एकादशी"
      },
      "tithi_window": "7:16 AM – 6:32 AM (+1d)",
      "category": "ekadashi",
      "badge": {
        "en": "Auspicious Awakened",
        "bn": "মহা একাদশী",
        "hi": "तुलसी विवाह"
      },
      "accentColor": "#10B981",
      "muhurat": {
        "en": "Puja Window: 5:52 AM – 7:52 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 5:52 AM – 7:52 AM",
        "hi": "प्रातः पूजा मुहूर्त: 5:52 AM – 7:52 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 5:53 AM – 6:32 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 5:53 AM – 6:32 AM",
        "hi": "द्वादशी पारण (अगले दिन): 5:53 AM – 6:32 AM"
      },
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Vishnu & Marital Harmony: Light ghee lamp beneath Tulsi plant in evening and break fast in next morning's Parana window.",
        "bn": "বিষ্ণু ও দাম্পত্য মঙ্গল: সন্ধ্যায় তুলসী তলায় ঘিয়ের প্রদীপ জ্বালিয়ে পরদিন নির্দিষ্ট দ্বাদশী পারণ সময়ে ব্রত ভঙ্গ করুন।",
        "hi": "विष्णु व दांपत्य कृपा: संध्या में तुलसी जी के समक्ष घी का दीपक जलाकर अगले दिन शुभ पारण काल में व्रत खोलें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ उत्तिष्ठोत्तिष्ठ गोविन्द त्यज निद्रां जगत्पते । त्वयि सुप्ते जगत्सुप्तमुत्थिते चोत्थितं जगत् ॥",
      "desc": {
        "en": "Lord Vishnu awakens from Chaturmas cosmic slumber. Devotees perform Tulsi Vivah with Lord Shaligram, unlocking auspicious marriage & Griha Pravesh muhurats.",
        "bn": "চাতুর্মাস্যের পর শ্রীশ্রী হরির যোগনিদ্রা ভঙ্গ। তুলসী মঞ্চে শালগ্রাম শিলার সাথে তুলসী দেবীর বিবাহ ও শুভ মাঙ্গলিক কাজের সূচনা।",
        "hi": "चार माह के चातुर्मास पश्चात भगवान विष्णु का जागरण। तुलसी-शालिग्राम विवाह तथा सभी मांगलिक विवाह मुहूर्तों का पुनरारंभ।"
      },
      "rituals": {
        "en": [
          "Wake Lord Vishnu chanting awakening shlokas & blowing conch",
          "Solemnize Tulsi–Shaligram wedding",
          "Offer sugarcane, Ber & seasonal produce",
          "Observe grain-free fast & break at Parana time"
        ],
        "bn": [
          "শঙ্খ ও ঘণ্টা বাজিয়ে নারায়ণের জাগরণ বন্দনা",
          "তুলসী মঞ্চ সাজিয়ে শালগ্রাম-তুলসী বিবাহ",
          "আখ, পানিফল ও ফলমূল নিবেদন",
          "অন্ন-বর্জিত উপবাস ও পরদিন পারণ"
        ],
        "hi": [
          "शंख-घंटा ध्वनि से श्रीहरि का जागरण",
          "तुलसी-शालिग्राम मंगल विवाह",
          "गन्ना, सिंघाड़ा व आंवला अर्पण",
          "अन्न त्याग व्रत व पारण समय में फलाहार समाप्त"
        ]
      }
    },
    {
      "id": "gita-jayanti",
      "name": {
        "en": "Gita Jayanti (Mokshada Ekadashi)",
        "bn": "গীতা জয়ন্তী (মোক্ষদা একাদশী)",
        "hi": "गीता जयंती (मोक्षदा एकादशी)"
      },
      "dateStr": "2026-12-20",
      "date": {
        "en": "December 20, 2026",
        "bn": "২০ ডিসেম্বর, ২০২৬",
        "hi": "२० दिसंबर २०२६"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Margashirsha Shukla Ekadashi",
        "bn": "অগ্রহায়ণ (মার্গশীর্ষ) শুক্লা একাদশী",
        "hi": "मार्गशीर्ष शुक्ल एकादशी"
      },
      "tithi_window": "10:09 PM – 8:15 PM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Eternal Wisdom",
        "bn": "গীতা জয়ন্তী",
        "hi": "गीता ज्ञान"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Puja Window: 6:11 AM – 8:11 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 6:11 AM – 8:11 AM",
        "hi": "प्रातः पूजा मुहूर्त: 6:11 AM – 8:11 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 6:11 AM – 8:32 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 6:11 AM – 8:32 AM",
        "hi": "द्वादशी पारण (अगले दिन): 6:11 AM – 8:32 AM"
      },
      "hindu_month": {
        "en": "Margashirsha",
        "bn": "অগ্রহায়ণ",
        "hi": "मार्गशीर्ष"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Ashwini",
        "bn": "অশ্বিনী",
        "hi": "अश्विनी"
      },
      "nakshatra_index": 0,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Dharma Clarity: Recite Bhagavad Gita Chapter 12/15 and gift a Gita book to a sincere student.",
        "bn": "ধর্ম ও গুরু-কৃপা: শ্রীমদ্ভগবদ্গীতার দ্বাদশ বা পঞ্চদশ অধ্যায় পাঠ এবং গীতা গ্রন্থ দান মানসিক দ্বন্দ্ব ও পিতৃ-বাধা দূর করে।",
        "hi": "धर्म व ज्ञान बल: श्रीमद्भगवद्गीता के 12वें या 15वें अध्याय का पाठ व पुस्तक भेंट करने से पितृ व निर्णय बाधा दूर होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ यदा यदा हि धर्मस्य ग्लानिर्भवति भारत । अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥",
      "desc": {
        "en": "Sacred anniversary of the Bhagavad Gita revealed by Lord Krishna to Arjuna at Kurukshetra, coinciding with Mokshada Ekadashi.",
        "bn": "কুরুক্ষেত্র রণাঙ্গনে ভগবান শ্রীকৃষ্ণের মুখনিঃসৃত অমর শ্রীমদ্ভগবদ্গীতা উপদেশের শুভ আবির্ভাব তিথি ও মোক্ষদা একাদশী।",
        "hi": "कुरुक्षेत्र में भगवान श्री कृष्ण द्वारा अर्जुन को दिए गए श्रीमद्भगवद्गीता उपदेश का पावन प्राकट्य दिवस एवं मोक्षदा एकादशी व्रत।"
      },
      "rituals": {
        "en": [
          "Worship the sacred Bhagavad Gita with flowers & lamp",
          "Recite all 18 chapters or selected Gita verses",
          "Observe Ekadashi fast for ancestors' liberation",
          "Share copies of the Gita with students"
        ],
        "bn": [
          "পুষ্প-চন্দনে শ্রীমদ্ভগবদ্গীতা গ্রন্থ পূজা",
          "গীতা অধ্যায় পাঠ ও শ্রবণ",
          "একাদশীর অন্নহীন ব্রত পালন ও পরদিন পারণ",
          "ভক্ত ও শিক্ষার্থীদের গীতা উপহার দান"
        ],
        "hi": [
          "गीता ग्रंथ का रोली-चंदन से पूजन",
          "श्रीमद्भगवद्गीता के अध्यायों का सस्वर पाठ",
          "पितरों की शांति हेतु एकादशी उपवास व पारण",
          "विद्यार्थियों को गीता भेंट करें"
        ]
      }
    }
  ],
  "2027": [
    {
      "id": "makar-sankranti",
      "name": {
        "en": "Makar Sankranti (Pongal)",
        "bn": "মকর সংক্রান্তি (পৌষ পার্বণ)",
        "hi": "मकर संक्रांति"
      },
      "dateStr": "2027-01-15",
      "date": {
        "en": "January 15, 2027",
        "bn": "১৫ জানুয়ারি, ২০২৭",
        "hi": "१५ जनवरी २०२७"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Solar Ingress into Capricorn (Uttarayan)",
        "bn": "সূর্যের মকর রাশিতে উত্তরায়ণ প্রবেশ",
        "hi": "सूर्य का मकर राशि में उत्तरायण प्रवेश"
      },
      "tithi_window": "Sankranti: 9:10 PM",
      "category": "major",
      "badge": {
        "en": "Harvest & Solar",
        "bn": "সূর্য সংক্রান্তি",
        "hi": "सौर पर्व"
      },
      "accentColor": "#F59E0B",
      "muhurat": {
        "en": "Punya Kaal: 6:18 AM – 10:18 AM (Ingress 9:10 PM)",
        "bn": "পুণ্যকাল: 6:18 AM – 10:18 AM (সংক্রান্তি 9:10 PM)",
        "hi": "पुण्य काल: 6:18 AM – 10:18 AM (संक्रांति 9:10 PM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Pausha",
        "bn": "পৌষ",
        "hi": "पौष"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Lal Kitab & Sutra Remedy: Offer copper-vessel Surya Arghya with red sandalwood and donate black sesame + jaggery to elders.",
        "bn": "সিদ্ধ সূত্র ও লাল কিতাব উপায়: তামার পাত্রে সূর্যার্ঘ্য ও কালো তিল-গুড় দান সূর্য ও শনি দোষ প্রশমন করে।",
        "hi": "सिद्ध सूत्र व लाल किताब उपाय: तांबे के लोटे से सूर्य अर्घ्य व काले तिल-गुड़ का दान सूर्य-शनि दोष शांत करता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ सूर्याय नमः आदित्याय विद्महे प्रभाकराय धीमहि ॥",
      "desc": {
        "en": "Sacred solar ingress into Makara (Capricorn) marking Uttarayan, the auspicious northern journey of the Sun. Celebrated with holy river dips, charity of sesame (til) & jaggery, and harvest feasts.",
        "bn": "সূর্যদেবের মকর রাশিতে উত্তরায়ণ গমন। পুণ্যস্নান, তিল-গুড় দান, পৌষ পার্বণের নতুন ধানের পিঠেপুলি উৎসব এবং শুভ সূচনা।",
        "hi": "सूर्यदेव का मकर राशि में प्रवेश और उत्तरायण का शुभारंभ। गंगा स्नान, तिल-गुड़ दान और नव अन्न का पावन उत्सव।"
      },
      "rituals": {
        "en": [
          "Holy bath at dawn with sesame seeds in water",
          "Surya Arghya in a copper Kalash facing East",
          "Donate Til, jaggery, khichdi, and warm clothes",
          "Share sesame-jaggery sweets for goodwill"
        ],
        "bn": [
          "প্রাতঃকালে স্নানের জলে কালো তিল মিশিয়ে পুণ্যস্নান",
          "তামার পাত্রে রক্তচন্দন ও লাল ফুল দিয়ে সূর্যার্ঘ্য",
          "তিল, গুড়, খিচুড়ি ও শীতবস্ত্র দান",
          "পৌষ পার্বণের পিঠেপুলি ও তিলকুট ভক্ষণ"
        ],
        "hi": [
          "प्रातः जल में तिल डालकर पवित्र स्नान",
          "तांबे के पात्र में रोली व लाल पुष्प डालकर सूर्य को अर्घ्य",
          "तिल, गुड़, खिचड़ी व ऊनी वस्त्रों का दान",
          "तिल-गुड़ प्रसाद का वितरण"
        ]
      }
    },
    {
      "id": "vasant-panchami",
      "name": {
        "en": "Saraswati Puja (Vasant Panchami)",
        "bn": "সরস্বতী পূজা (বসন্ত পঞ্চমী)",
        "hi": "सरस्वती पूजा (बसंत पंचमी)"
      },
      "dateStr": "2027-02-11",
      "date": {
        "en": "February 11, 2027",
        "bn": "১১ ফেব্রুয়ারি, ২০২৭",
        "hi": "११ फ़रवरी २०२७"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Magha Shukla Panchami",
        "bn": "মাঘ শুক্ল পঞ্চমী",
        "hi": "माघ शुक्ल पंचमी"
      },
      "tithi_window": "3:05 AM – 3:18 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wisdom & Arts",
        "bn": "বিদ্যা ও কলা",
        "hi": "विद्या व ज्ञान"
      },
      "accentColor": "#EAB308",
      "muhurat": {
        "en": "Madhyahna Puja: 10:42 AM – 12:58 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:42 AM – 12:58 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:42 AM – 12:58 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Revati",
        "bn": "রেবতী",
        "hi": "रेवती"
      },
      "nakshatra_index": 26,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Budha & Guru Strength (Sutra): Keep North-East study desk bright & clean; offer yellow flowers for focus and speech clarity.",
        "bn": "বুধ ও বৃহস্পতি বলবর্ধক উপায়: ঈশান কোণে পড়ার টেবিল পরিষ্কার রেখে মা সরস্বতীকে পলাশ ও হলুদ ফুল নিবেদন করুন।",
        "hi": "बुध व गुरु बल उपाय: ईशान कोण में अध्ययन कक्ष स्वच्छ रखकर मां सरस्वती को पीले पुष्प अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ ऐं सरस्वत्यै नमः । या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता ॥",
      "desc": {
        "en": "Adoration of Goddess Saraswati, divine embodiment of wisdom, music, arts, and speech. Marks the arrival of Spring and Vidyarambha (Haathe-khori) for young learners.",
        "bn": "জ্ঞান, বিদ্যা, সুর ও শিল্পের দেবী মা সরস্বতীর মহতী আরাধনা। বসন্ত ঋতুর আবাহন ও শিশুদের বিদ্যারম্ভ বা হাতেখড়ির পুণ্য তিথি।",
        "hi": "विद्या, बुद्धि, वाणी और संगीत की अधिष्ठात्री मां सरस्वती का पावन आविर्भाव दिवस। विद्यारंभ संस्कार और पीले वस्त्र धारण का विधान।"
      },
      "rituals": {
        "en": [
          "Wear yellow or white sattvic garments",
          "Offer marigold, Palash blooms, and Ber fruit",
          "Bless books, pens, and musical instruments at the altar",
          "Initiate Haathe-khori for young children"
        ],
        "bn": [
          "হলুদ বা শ্বেত বসন পরিধান করে মাতৃবন্দনা",
          "পলাশ ফুল, গাঁদা ও কুল ফল নিবেদন করে পুষ্পাঞ্জলি",
          "বই, খাতা, কলম ও বাদ্যযন্ত্র দেবীর চরণে স্থাপন",
          "শিশুদের শুভ হাতেখড়ি অনুষ্ঠান"
        ],
        "hi": [
          "पीले या श्वेत वस्त्र पहनकर देवी सरस्वती का पूजन",
          "पीले गेंदे के पुष्प, पलाश व बेर अर्पित करें",
          "पुस्तकें, कलम व वाद्य यंत्रों का पूजन",
          "बच्चों का विद्यारंभ संस्कार करें"
        ]
      }
    },
    {
      "id": "maha-shivaratri",
      "name": {
        "en": "Maha Shivaratri",
        "bn": "মহা শিবরাত্রি",
        "hi": "महाशिवरात्रि"
      },
      "dateStr": "2027-03-06",
      "date": {
        "en": "March 6, 2027",
        "bn": "৬ মার্চ, ২০২৭",
        "hi": "६ मार्च २०२७"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Krishna Chaturdashi (Nishita Kaal)",
        "bn": "কৃষ্ণ চতুর্দশী (নিশীথ কাল)",
        "hi": "कृष्ण चतुर्दशी (निशीथ काल)"
      },
      "tithi_window": "12:04 PM – 1:46 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Supreme Vrat",
        "bn": "মহাব্রত",
        "hi": "महाव्रत"
      },
      "accentColor": "#6366F1",
      "muhurat": {
        "en": "Nishita Kaal: 11:23 PM – 12:11 AM (+1d)",
        "bn": "নিশীথ কাল পূজা: 11:23 PM – 12:11 AM (+1d)",
        "hi": "निशीथ काल पूजा: 11:23 PM – 12:11 AM (+1d)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Dhanishta",
        "bn": "ধনিষ্ঠা",
        "hi": "धनिष्ठा"
      },
      "nakshatra_index": 22,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon, Rahu & Saturn Shield (Sutra #441): Offer raw milk + water on Shivling with 3-leaf Belpatra and chant Om Namah Shivaya 108x.",
        "bn": "চন্দ্র, রাহু ও শনি শান্তি (সূত্র #৪৪১): শিবলিঙ্গে কাঁচা দুধ-জল ও অখণ্ড বেলপাতা অর্পণ করে ১০৮ বার 'ওঁ নমঃ শিবায়' জপ করুন।",
        "hi": "चंद्र, राहु व शनि शांति (सूत्र #441): शिवलिंग पर कच्चा दूध-जल व अखंड बेलपत्र चढ़ाकर 'ॐ नमः शिवाय' की 1 माला जपें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥",
      "desc": {
        "en": "Cosmic night of Lord Shiva and Mata Parvati's sacred union. Observed with fasting, four-prahara Rudrabhishek, and Maha Mrityunjaya chanting during Nishita Kaal.",
        "bn": "দেবাদিদেব মহাদেব ও মা পার্বতীর দিব্য মিলন রাত্রি। অহোরাত্র উপবাস, চার প্রহরে শিবলিঙ্গে পঞ্চামৃত অভিষেক ও মহামৃত্যুঞ্জয় জপ।",
        "hi": "देवाधिदेव महादेव और माता पार्वती के दिव्य विवाह की परम पावन महारात्रि। निर्जला व्रत, चारों प्रहर रुद्राभिषेक एवं महामृत्युंजय मंत्र जप।"
      },
      "rituals": {
        "en": [
          "Observe Nirjala or Phalahar fast across day and night",
          "Perform 4-Prahara Shivling Abhishek (Milk, Curd, Ghee, Honey, Ganga jal)",
          "Offer unbroken 3-leaf Belpatra and white sandalwood",
          "Chant Maha Mrityunjaya Mantra in Nishita Kaal"
        ],
        "bn": [
          "দিন-রাত্রি নির্জলা বা ফলাহার ব্রত পালন",
          "চার প্রহরে দুধ, দধি, ঘৃত, মধু ও গঙ্গাজলে অভিষেক",
          "অখণ্ড ত্রিপত্র বেলপাতা, ধুতরো ও শ্বেতচন্দন অর্পণ",
          "নিশীথ কালে রুদ্রাভিষেক ও মহামৃত্যুঞ্জয় জপ"
        ],
        "hi": [
          "अहोरात्र निर्जला अथवा फलाहार व्रत का संकल्प",
          "चारों प्रहर शिवलिंग का पंचामृत से अभिषेक",
          "अखंड बिल्वपत्र, भस्म व श्वेत चंदन अर्पण",
          "निशीथ काल में महामृत्युंजय जप व आरती"
        ]
      }
    },
    {
      "id": "holi",
      "name": {
        "en": "Holi & Dol Yatra",
        "bn": "দোলযাত্রা ও হোলি (রঙোৎসব)",
        "hi": "होली एवं धुलेंडी"
      },
      "dateStr": "2027-03-22",
      "date": {
        "en": "March 22, 2027",
        "bn": "২২ মার্চ, ২০২৭",
        "hi": "२२ मार्च २०२७"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Phalguna Purnima",
        "bn": "ফাল্গুনী পূর্ণিমা",
        "hi": "फाल्गुन पूर्णिमा"
      },
      "tithi_window": "6:22 PM – 4:13 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Festival of Colors",
        "bn": "রঙের মহোৎসব",
        "hi": "रंगोत्सव"
      },
      "accentColor": "#EC4899",
      "muhurat": {
        "en": "Auspicious Morning: 5:39 AM – 8:39 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:39 AM – 8:39 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:39 AM – 8:39 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2083 · Shaka 1948 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Uttara Phalguni",
        "bn": "উত্তরফল্গুনী",
        "hi": "उत्तर फाल्गुनी"
      },
      "nakshatra_index": 11,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Chandra & Mangal Harmony (Siddh Sutra): Light camphor & offer coconut in Holika fire for mental clarity and obstacle removal.",
        "bn": "সিদ্ধ সূত্র উপায়: হোলিকা অগ্নিতে কর্পূর ও নারকেল আহুতি দিয়ে পূর্ণিমার চন্দ্রকে পায়েস অর্পণ করলে মানসিক অস্থিরতা দূর হয়।",
        "hi": "सिद्ध सूत्र उपाय: होलिका अग्नि में कपूर व नारियल अर्पित कर पूर्णिमा की चंद्र-कृपा से मानसिक शांति प्राप्त होती है।"
      },
      "caution": {
        "en": "Bhadra (Vishti Karana) Caution: 6:22 PM – 5:15 AM (+1d). Tie Rakhi / light Holika strictly after Bhadra concludes.",
        "bn": "ভদ্রা কাল (বিষ্টি করণ) সতর্কতা: 6:22 PM – 5:15 AM (+1d)। এই সময় এড়িয়ে রাখী বা হোলিকা দহন করুন।",
        "hi": "भद्रा (विष्टि करण) सावधानी: 6:22 PM – 5:15 AM (+1d)। भद्रा समाप्ति के उपरांत ही राखी या होलिका दहन शुभ है।"
      },
      "is_adhika": false,
      "shloka": "॥ राधे राधे गोविन्द गोविन्द राधे । वन्दे वृन्दावनचरं वन्दे गोपीमनोहरम् ॥",
      "desc": {
        "en": "Celebration of divine love of Sri Radha-Krishna (Dolotsav), Holika Dahan on the previous evening avoiding Bhadra, and joyous spring colors.",
        "bn": "শ্রীশ্রী রাধাকৃষ্ণের দোলপূর্ণিমা মহোৎসব। অশুভ শক্তির বিনাশে আগের সন্ধ্যায় ভদ্রামুক্ত কালে চাঁচর/হোলিকা দহন ও পরদিন আবির উৎসব।",
        "hi": "भक्त प्रह्लाद की भक्ति की विजय, भद्रा-रहित प्रदोष में होलिका दहन और अगले दिन राधा-कृष्ण का पावन रंगोत्सव।"
      },
      "rituals": {
        "en": [
          "Perform Holika Dahan on the preceding evening outside Bhadra Kaal",
          "Offer first organic Abir at the feet of Sri Radha-Krishna",
          "Play respectfully with herbal colors and flower petals",
          "Share sweets and seek blessings of elders"
        ],
        "bn": [
          "পূর্ব সন্ধ্যায় ভদ্রা কাল এড়িয়ে হোলিকা দহন বা চাঁচর",
          "রাধাকৃষ্ণের চরণে পবিত্র আবির ও দোল নিবেদন",
          "ভেষজ আবির ও ফুলে প্রীতি বিনিময়",
          "মালপোয়া ও মিষ্টি বিতরণ করে গুরুজনদের প্রণাম"
        ],
        "hi": [
          "पूर्व संध्या में भद्रा त्यागकर होलिका दहन पूजन",
          "राधा-कृष्ण को प्रथम अबीर-गुलाल अर्पित करें",
          "हर्बल गुलाल से सौहार्दपूर्ण होली खेलें",
          "गुझिया व ठंडाई का पारंपरिक प्रसाद बांटें"
        ]
      }
    },
    {
      "id": "chaitra-navratri",
      "name": {
        "en": "Chaitra Navratri, Ugadi & Gudi Padwa",
        "bn": "বাসন্তী নবরাত্রি ও হিন্দু নবসংবৎসর",
        "hi": "चैत्र नवरात्रि, गुड़ी पड़वा एवं नवसंवत्सर"
      },
      "dateStr": "2027-04-07",
      "date": {
        "en": "April 7, 2027",
        "bn": "৭ এপ্রিল, ২০২৭",
        "hi": "७ अप्रैल २०२७"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Pratipada",
        "bn": "চৈত্র শুক্লা প্রতিপদ",
        "hi": "चैत्र शुक्ल प्रतिपदा"
      },
      "tithi_window": "5:21 AM – 4:29 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vedic New Year",
        "bn": "নব সংবৎসর",
        "hi": "नव संवत्सर"
      },
      "accentColor": "#F97316",
      "muhurat": {
        "en": "Auspicious Morning: 5:23 AM – 8:23 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:23 AM – 8:23 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:23 AM – 8:23 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Revati",
        "bn": "রেবতী",
        "hi": "रेवती"
      },
      "nakshatra_index": 26,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Lagna & New Year Sankalp: Consume neem leaves + mishri at dawn (Ugadi/Gudi Padwa) and keep North-East sacred corner lit.",
        "bn": "নববর্ষ উপায়: প্রাতঃকালে নিমপাতা-মিশ্রি গ্রহণ ও ঈশান কোণে ঘটস্থাপন বছরভর আরোগ্য ও সুরক্ষা দেয়।",
        "hi": "नववर्ष उपाय: प्रातः नीम की कोंपलें व मिश्री ग्रहण कर ईशान कोण में घटस्थापना करने से वर्षभर आरोग्य रहता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ प्रथमं शैलपुत्री च द्वितीयं ब्रह्मचारिणी । तृतीयं चन्द्रघण्टेति कूष्माण्डेति चतुर्थकम् ॥",
      "desc": {
        "en": "Dawn of the Hindu Lunisolar New Year (Vikram Samvat & Shaka Samvat) and first day of 9-night Navadurga worship with Kalash Ghatasthapana.",
        "bn": "হিন্দু নব-সংবৎসরের শুভ সূচনা এবং মা দুর্গার নয় রূপের বাসন্তী নবরাত্রি আরাধনা। ঘটস্থাপন ও চণ্ডীপাঠের নয় পবিত্র দিন।",
        "hi": "हिंदू नव संवत्सर (विक्रम संवत) का शुभारंभ एवं शक्ति स्वरूपा मां दुर्गा की घटस्थापना सहित नौ दिवसीय उपासना।"
      },
      "rituals": {
        "en": [
          "Establish Kalash (Ghatasthapana) after morning bath",
          "Light unbroken Akhand Jyoti for 9 nights",
          "Recite Durga Saptashati / Chandi Path daily",
          "Maintain sattvic fasting diet"
        ],
        "bn": [
          "প্রাতঃস্নানের পর ঘটস্থাপন ও নবপত্রিকা পূজা",
          "নয় দিন অখণ্ড প্রদীপ প্রজ্জ্বলন",
          "দৈনিক শ্রীশ্রী চণ্ডীপাঠ ও নবদুর্গা বন্দনা",
          "সাত্ত্বিক নিরামিষ ব্রত পালন"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "नौ दिनों तक अखंड ज्योति प्रज्वलित रखें",
          "प्रतिदिन दुर्गा सप्तशती का पाठ करें",
          "सात्विक फलाहार व्रत रखें"
        ]
      }
    },
    {
      "id": "nil-shashthi",
      "name": {
        "en": "Nil Shashthi (Nil Puja)",
        "bn": "নীলষষ্ঠী ও নীলপূজা",
        "hi": "नील षष्ठी (बंगाल लोकपर्व)"
      },
      "dateStr": "2027-04-13",
      "date": {
        "en": "April 13, 2027",
        "bn": "১৩ এপ্রিল, ২০২৭",
        "hi": "१३ अप्रैल २०२७"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Chaitra Sankranti Purva Dina",
        "bn": "চৈত্র সংক্রান্তির পূর্বদিন (শিব-নীলাবতী ব্রত)",
        "hi": "चैत्र संक्रांति पूर्व दिवस"
      },
      "tithi_window": "5:56 PM – 8:20 PM",
      "category": "vrat",
      "badge": {
        "en": "Children & Shiva Vrat",
        "bn": "সন্তান মঙ্গল ব্রত",
        "hi": "संतान कल्याण व्रत"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Evening Pradosh Puja: 5:56 PM – 8:20 PM",
        "bn": "সন্ধ্যা প্রদোষ নীলপূজা: 5:56 PM – 8:20 PM",
        "hi": "प्रदोष शिव पूजा: 5:56 PM – 8:20 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1433",
      "nakshatra": {
        "en": "Punarvasu",
        "bn": "পুনর্বসু",
        "hi": "पुनर्वसु"
      },
      "nakshatra_index": 6,
      "moon_rashi_index": 2,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shiva & Progeny Shield: Mothers observe fast, light ghee diya on Shivling in evening, and offer Bilva leaves & Sabudana/fruits.",
        "bn": "সন্তান রক্ষা ও চন্দ্র-শনি শান্তি: সন্ধ্যায় শিবলিঙ্গে নীলকণ্ঠ/আকন্দ ফুল, বেলপাতা ও ঘিয়ের প্রদীপ দিয়ে মায়েরা সন্তানের মঙ্গলকামনা করেন।",
        "hi": "संतान रक्षा उपाय: प्रदोष काल में शिवलिंग पर बेलपत्र, आक पुष्प व घी का दीपक अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नीलकण्ठाय शर्वाय विरुपाक्षाय ते नमः ॥",
      "desc": {
        "en": "Beloved Bengali maternal fast observed one day before Chaitra Sankranti/Charak, worshipping Lord Shiva and Nilavati for the health and longevity of children.",
        "bn": "সন্তানের দীর্ঘায়ু ও মঙ্গল কামনায় বাংলার ঘরে ঘরে পালিত মায়েদের পবিত্র নীলষষ্ঠী ব্রত; সারা দিন উপবাস রেখে সন্ধ্যায় শিব-মাথায় জল ঢেলে প্রদীপ জ্বালানো হয়।",
        "hi": "संतान की दीर्घायु व आरोग्य के लिए चैत्र माह के अंत में भगवान शिव व नीलवती की विशेष आराधना।"
      },
      "rituals": {
        "en": [
          "Observe daytime fast for children's wellbeing",
          "Pour Ganges water & milk on Shivling in Pradosh Kaal",
          "Light earthen diya beside Shiva & break fast with non-grain fruit meal"
        ],
        "bn": [
          "সন্তানের মঙ্গলকামনায় নির্জলা বা ফলাহার উপবাস",
          "সন্ধ্যায় শিবলিঙ্গে জল-দুধ ও বেলপাতা অর্পণ করে প্রদীপ জ্বালানো",
          "সাবু, ফল ও মিষ্টান্ন দিয়ে ব্রত ভঙ্গ"
        ],
        "hi": [
          "संतान कल्याण हेतु दिन भर व्रत",
          "प्रदोष काल में शिवलिंग अभिषेक व दीप प्रज्वलन",
          "सात्विक फलाहार से पारण"
        ]
      }
    },
    {
      "id": "charak-puja",
      "name": {
        "en": "Charak Puja & Chaitra Sankranti (Gajan)",
        "bn": "চড়ক পূজা ও চৈত্র সংক্রান্তি (গাজন)",
        "hi": "चड़क पूजा व चैत्र संक्रांति"
      },
      "dateStr": "2027-04-14",
      "date": {
        "en": "April 14, 2027",
        "bn": "১৪ এপ্রিল, ২০২৭",
        "hi": "१४ अप्रैल २०२७"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Last Day of Chaitra (Sankranti)",
        "bn": "চৈত্র সংক্রান্তি ও গাজন সমাপ্তি",
        "hi": "चैत्र माह का अंतिम दिन (संक्रांति)"
      },
      "tithi_window": "5:17 AM – 5:56 PM",
      "category": "major",
      "badge": {
        "en": "Shiva Gajan",
        "bn": "চৈত্র সংক্রান্তি",
        "hi": "चैत्र संक्रांति"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sankranti & Puja Kaal: 5:17 AM – 5:56 PM",
        "bn": "সংক্রান্তি ও চড়ক পূজা: 5:17 AM – 5:56 PM",
        "hi": "पुण्य व गजन काल: 5:17 AM – 5:56 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Punarvasu",
        "bn": "পুনর্বসু",
        "hi": "पुनर्वसु"
      },
      "nakshatra_index": 6,
      "moon_rashi_index": 3,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Year-End Karmic Cleansing & Shani Relief: Take Chhatu/Neem-bitter herbs cleanly, donate earthen water pots, and chant Om Namah Shivaya.",
        "bn": "বর্ষশেষের শুদ্ধি ও শনি শান্তি: ছাতু-গুড়, নিম ও তিক্ত শাক সেবন এবং গাজন সন্ন্যাসীদের জল-দান পুরোনো বছর-দোষ কাটায়।",
        "hi": "वर्षांत शुद्धि व शनि शांति: सत्तू-गुड़ व नीम सेवन तथा शिव पूजन से पुरानी नकारात्मकता समाप्त होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । ॐ नमः शिवाय ॥",
      "desc": {
        "en": "Closing day of the Bengali solar year (Chaitra Sankranti) and culmination of Shiva Gajan rituals welcoming the New Year with purification and austerity.",
        "bn": "বাংলা সনের শেষ দিন চৈত্র সংক্রান্তি ও শিবের গাজন-চড়ক উৎসব। পুরাতন বছরের সব গ্লানি দূর করে নববর্ষ বরণের পবিত্র প্রস্তুতি।",
        "hi": "सौर वर्ष का अंतिम दिन व भगवान शिव के गजन-चड़क अनुष्ठान का समापन पर्व।"
      },
      "rituals": {
        "en": [
          "Purify home & sprinkle holy water before New Year",
          "Participate in Shiva Gajan & temple arati",
          "Eat traditional bitter/herbal meal (Panta/Chhatu) & donate water pots"
        ],
        "bn": [
          "ঘরদোর ধুয়ে-মুছে নতুন বছরের জন্য শুদ্ধিকরণ",
          "শিব-মন্দিরে গাজন ও চড়ক পূজা দর্শন",
          "তিক্ত ব্যঞ্জন, ছাতু-গুড় গ্রহণ ও জলদান"
        ],
        "hi": [
          "गृह शुद्धि व नवीन वर्ष का स्वागत",
          "शिव मंदिर में गजन-आरती व दर्शन",
          "पारंपरिक आहार व जल पात्र दान"
        ]
      }
    },
    {
      "id": "pohela-boishakh",
      "name": {
        "en": "Pohela Boishakh & Baisakhi (Mesha Sankranti)",
        "bn": "পয়লা বৈশাখ (শুভ নববর্ষ)",
        "hi": "बैसाखी एवं पोहेला बैसाख (मेष संक्रांति)"
      },
      "dateStr": "2027-04-15",
      "date": {
        "en": "April 15, 2027",
        "bn": "১৫ এপ্রিল, ২০২৭",
        "hi": "१५ अप्रैल २०२७"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Mesha Sankranti / 1st Boishakh",
        "bn": "মেষ সংক্রান্তি / ১লা বৈশাখ",
        "hi": "मेष संक्रांति / वैसाख प्रारंभ"
      },
      "tithi_window": "Sankranti: 3:28 PM",
      "category": "major",
      "badge": {
        "en": "Cultural New Year",
        "bn": "শুভ নববর্ষ",
        "hi": "नववर्ष"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Punya Kaal: 5:16 AM – 9:16 AM (Ingress 3:28 PM)",
        "bn": "পুণ্যকাল: 5:16 AM – 9:16 AM (সংক্রান্তি 3:28 PM)",
        "hi": "पुण्य काल: 5:16 AM – 9:16 AM (संक्रांति 3:28 PM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Pushya",
        "bn": "পুষ্যা",
        "hi": "पुष्य"
      },
      "nakshatra_index": 7,
      "moon_rashi_index": 3,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Vyapar & Budha-Shukra Boost: Draw Swastika with vermilion on fresh ledger/notebook and feed green fodder or sweets.",
        "bn": "ব্যবসা উন্নতি উপায়: নতুন খাতায় সিঁদুর দিয়ে স্বস্তিক এঁকে গণেশ-লক্ষ্মী বন্দনা অর্থনৈতিক সমৃদ্ধি আনে।",
        "hi": "व्यापार वृद्धि उपाय: नए बहीखाते पर रोली से स्वास्तिक बनाकर गणेश-लक्ष्मी पूजन से स्थिर समृद्धि मिलती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ गं गणपतये नमः । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Bengali New Year (Noboborsho) and Baisakhi following Mesha Sankranti. Traders inaugurate Haalkhata account books with Lakshmi-Ganesh Puja.",
        "bn": "বাঙালির প্রাণের মহোৎসব শুভ নববর্ষ। নতুন লাল খেরোর খাতা বা হালখাতা উন্মোচন, সিদ্ধিদাতা গণেশ ও মা লক্ষ্মীর আরাধনা।",
        "hi": "सौर नववर्ष व वैसाखी पर्व। व्यापारी प्रतिष्ठानों में नवीन बहीखाता पूजन, गणेश-लक्ष्मी अर्चना और सुख-समृद्धि की कामना।"
      },
      "rituals": {
        "en": [
          "Morning elders' blessings and temple darshan",
          "Haalkhata ledger consecration with Swastika",
          "Wear fresh traditional clothes",
          "Exchange festive sweets & greetings"
        ],
        "bn": [
          "প্রভাতে গুরুজনদের প্রণাম ও মন্দির দর্শন",
          "লাল খেরোর খাতায় স্বস্তিক এঁকে হালখাতা পূজা",
          "নতুন বস্ত্র পরিধান",
          "মিষ্টিমুখ ও 'শুভ নববর্ষ' বিনিময়"
        ],
        "hi": [
          "प्रातः बड़ों का आशीर्वाद व मंदिर दर्शन",
          "नवीन बहीखाते पर स्वास्तिक बनाकर पूजन",
          "नए पारंपरिक वस्त्र धारण",
          "मिष्ठान्न वितरण व शुभकामनाएं"
        ]
      }
    },
    {
      "id": "ram-navami",
      "name": {
        "en": "Sri Ram Navami",
        "bn": "শ্রীরাম নবমী",
        "hi": "श्री राम नवमी"
      },
      "dateStr": "2027-04-15",
      "date": {
        "en": "April 15, 2027",
        "bn": "১৫ এপ্রিল, ২০২৭",
        "hi": "१५ अप्रैल २०२७"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Navami (Madhyahna)",
        "bn": "চৈত্র শুক্লা নবমী (মধ্যাহ্ন)",
        "hi": "चैत्र शुक्ल नवमी (मध्याह्न)"
      },
      "tithi_window": "3:24 PM – 1:21 PM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Divine Avatar",
        "bn": "অবতার জয়ন্তী",
        "hi": "अवतार जयंती"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Madhyahna Puja: 10:20 AM – 12:52 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:20 AM – 12:52 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:20 AM – 12:52 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Ashlesha",
        "bn": "অশ্লেষা",
        "hi": "आश्लेषा"
      },
      "nakshatra_index": 8,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya & Dharma Alignment (Sutra): Recite Sri Rama Raksha Stotra or Sundarkand at noon to stabilize leadership and family peace.",
        "bn": "ধর্ম ও সূর্য বল বৃদ্ধি: মধ্যাহ্নে শ্রীরাম রক্ষা স্তোত্র বা সুন্দরকাণ্ড পাঠ কর্মক্ষেত্রে মর্যাদা ও গৃহে শান্তি আনে।",
        "hi": "सूर्य व धर्म बल उपाय: मध्याह्न में राम रक्षा स्तोत्र या सुंदरकांड पाठ नेतृत्व व पारिवारिक सुख बढ़ाता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ श्री रामचन्द्र कृपालु भजु मन हरण भवभय दारुणम् । नवकञ्ज लोचन कञ्ज मुख करकञ्ज पद कञ्जारुणम् ॥",
      "desc": {
        "en": "Noon birth anniversary of Maryada Purushottam Lord Sri Rama, seventh avatar of Vishnu, marking the auspicious culmination of Chaitra Navratri.",
        "bn": "মর্যাদা পুরুষোত্তম ভগবান শ্রীরামচন্দ্রের অযোধ্যায় মধ্যাহ্নকালে শুভ আবির্ভাব তিথি ও বাসন্তী নবরাত্রির মহাপূর্ণাহুতি।",
        "hi": "मर्यादा पुरुषोत्तम भगवान श्री राम का मध्याह्न काल में प्राकट्य दिवस और चैत्र नवरात्रि हवन-कन्या पूजन।"
      },
      "rituals": {
        "en": [
          "Perform Panchamrit Abhishek of Sri Rama at midday",
          "Recite Rama Raksha Stotra or Sundarkand",
          "Honor 9 young girls in Kanya Pujan",
          "Share Panakam & prasad with devotees"
        ],
        "bn": [
          "মধ্যাহ্নে পঞ্চামৃত ও তুলসীজলে রামলালার অভিষেক",
          "শ্রীরাম রক্ষা স্তোত্র ও সুন্দরকাণ্ড পাঠ",
          "কুমারী পূজা ও অন্নদান",
          "পায়েস ও পঞ্চামৃত প্রসাদ বিতরণ"
        ],
        "hi": [
          "दोपहर 12 बजे पंचामृत अभिषेक व श्रृंगार",
          "राम रक्षा स्तोत्र या सुंदरकांड का पाठ",
          "नौ कन्याओं का पूजन एवं भोजन",
          "पंजीरी व पंचामृत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "hanuman-jayanti",
      "name": {
        "en": "Hanuman Jayanti",
        "bn": "হনুমান জয়ন্তী",
        "hi": "हनुमान जयंती"
      },
      "dateStr": "2027-04-20",
      "date": {
        "en": "April 20, 2027",
        "bn": "২০ এপ্রিল, ২০২৭",
        "hi": "२० अप्रैल २०२७"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Purnima",
        "bn": "চৈত্র শুক্লা পূর্ণিমা",
        "hi": "चैत्र शुक्ल पूर्णिमा"
      },
      "tithi_window": "4:51 AM – 3:57 AM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Strength & Devotion",
        "bn": "বজরংবলী",
        "hi": "संकटमोचन"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:12 AM – 8:12 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:12 AM – 8:12 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:12 AM – 8:12 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Manglik Relief (Lal Kitab): Offer jasmine oil + sindoor Chola to Hanumanji and distribute sweet boondi.",
        "bn": "শনি ও মাঙ্গলিক দোষ শান্তি: চামেলি তেল-সিঁদুর অর্পণ করে সুন্দরকাণ্ড বা হনুমান চালিশা পাঠ করুন।",
        "hi": "शनि व मंगल दोष शांति: चमेली तेल व सिंदूर का चोला अर्पित कर सुंदरकांड या हनुमान चालीसा पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ अतुलितबलधामं हेमशैलाभदेहं दनुजवनकृशानुं ज्ञानिनामग्रगण्यम् ॥",
      "desc": {
        "en": "Birth celebration of Lord Hanuman (Sankatmochan), the invincible symbol of courage, selfless service, and protection against Saturn/Mars afflictions.",
        "bn": "সঙ্কটমোচন শ্রীহনুমানের পুণ্য আবির্ভাব তিথি — শনি-মঙ্গল পীড়া নিবারণ এবং অসীম সাহস ও ভক্তির উৎস।",
        "hi": "संकटमोचन श्री हनुमान जी का प्राकट्य उत्सव — शनि व मंगल दोष निवारण तथा अपार बल, बुद्धि व भक्ति का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Chant Hanuman Chalisa & Bajrang Baan at dawn",
          "Offer saffron sindoor, jasmine oil & sweet boondi",
          "Recite Sundarkand chapter of Ramcharitmanas",
          "Distribute prasad and help elders"
        ],
        "bn": [
          "প্রভাতে হনুমান চালিশা ও সুন্দরকাণ্ড পাঠ",
          "সিঁদুর-তেল ও লাড্ডু ভোগ নিবেদন",
          "রামনাম সংকীর্তন",
          "দুঃস্থদের মিষ্টি ও অন্ন দান"
        ],
        "hi": [
          "प्रातः हनुमान चालीसा व सुंदरकांड पाठ",
          "चमेली तेल, सिंदूर व बूंदी के लड्डू का भोग",
          "श्री राम नाम कीर्तन",
          "जरूरतमंदों को प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "akshaya-tritiya",
      "name": {
        "en": "Akshaya Tritiya",
        "bn": "অক্ষয় তৃতীয়া",
        "hi": "अक्षय तृतीया (आखा तीज)"
      },
      "dateStr": "2027-05-09",
      "date": {
        "en": "May 9, 2027",
        "bn": "৯ মে, ২০২৭",
        "hi": "९ मई २०२७"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Vaishakha Shukla Tritiya",
        "bn": "বৈশাখ শুক্লা তৃতীয়া",
        "hi": "वैशाख शुक्ल तृतीया"
      },
      "tithi_window": "11:43 AM – 9:03 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Eternal Prosperity",
        "bn": "অক্ষয় সমৃদ্ধি",
        "hi": "अबूझ मुहूर्त"
      },
      "accentColor": "#CA8A04",
      "muhurat": {
        "en": "Auspicious Morning: 4:59 AM – 7:59 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:59 AM – 7:59 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:59 AM – 7:59 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Mrigashira",
        "bn": "মৃগশিরা",
        "hi": "मृगशिरा"
      },
      "nakshatra_index": 4,
      "moon_rashi_index": 2,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shukra & Guru Abundance (Lal Kitab): Donate cool drinking water pot (Ghada), rice, and barley; keep silver coin cleanly in North vault.",
        "bn": "লক্ষ্মী ও বৃহস্পতি কৃপা: জলভরা মাটির কলসি, চাল ও যব দান এবং উত্তর দিকের আলমারিতে রূপোর কয়েন স্থাপন করুন।",
        "hi": "लक्ष्मी व गुरु कृपा: जल से भरा मिट्टी का घड़ा, चावल व जौ दान करें तथा उत्तर दिशा की तिजोरी में चांदी का सिक्का रखें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते वासुदेवाय । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Unfailing Abujh Muhurat consecrated by Lord Vishnu & Goddess Lakshmi. Charity, new business launches, property purchases, and gold multiply eternally.",
        "bn": "অক্ষয় পুণ্য ও সমৃদ্ধির সর্বশ্রেষ্ঠ তিথি। এই দিনে দান, স্বর্ণ ক্রয় ও নতুন শুভ সূচনা চিরস্থায়ী ফল প্রদান করে।",
        "hi": "अक्षय पुण्य और धन-समृद्धि का सर्वसिद्ध अबूझ मुहूर्त। स्वर्ण खरीद, नवीन व्यापार, दान एवं परशुराम जयंती का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Worship Lord Vishnu & Mahalakshmi at dawn",
          "Buy gold, silver, or sacred utensils",
          "Donate water pots, fans, and food to travelers",
          "Launch auspicious contracts or investments"
        ],
        "bn": [
          "শ্রীবিষ্ণু ও মা লক্ষ্মীর চরণে পদ্ম ও তুলসী অর্পণ",
          "স্বর্ণ বা রৌপ্য অলঙ্কার ক্রয়",
          "জলভরা কলসি, ছাতা ও খাদ্য দান",
          "নতুন ব্যবসা বা গৃহ-সঙ্কল্প শুরু"
        ],
        "hi": [
          "श्री विष्णु-लक्ष्मी पूजन व कनकधारा स्तोत्र पाठ",
          "सोने-चांदी या नए पात्रों का क्रय",
          "जल का घड़ा, पंखा, छाता व अन्न दान",
          "नए कार्य व निवेश का अबूझ मुहूर्त"
        ]
      }
    },
    {
      "id": "vat-savitri",
      "name": {
        "en": "Vat Savitri Vrat & Savitri Amavasya",
        "bn": "সাবিত্রী ব্রত ও বট সাবিত্রী অমাবস্যা",
        "hi": "वट सावित्री व्रत (ज्येष्ठ अमावस्या)"
      },
      "dateStr": "2027-06-04",
      "date": {
        "en": "June 4, 2027",
        "bn": "৪ জুন, ২০২৭",
        "hi": "४ जून २०२७"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Jyeshtha Amavasya (Savitri Vrat)",
        "bn": "জ্যৈষ্ঠ কৃষ্ণা চতুর্দশী-অমাবস্যা (সাবিত্রী ব্রত)",
        "hi": "ज्येष्ठ कृष्ण अमावस्या (वट सावित्री)"
      },
      "tithi_window": "4:05 AM – 1:10 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Marital Longevity",
        "bn": "সাবিত্রী ব্রত",
        "hi": "वट सावित्री"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:55 PM – 3:37 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:55 PM – 3:37 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:55 PM – 3:37 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Rohini",
        "bn": "রোহিণী",
        "hi": "रोहिणी"
      },
      "nakshatra_index": 3,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani, Pitru & Marital Harmony: Wrap raw cotton thread 7 times around a Banyan (Vat) tree, offer Pitru Tarpan, and light a mustard-oil diya in the evening.",
        "bn": "শনি-পিতৃ ও দাম্পত্য সুরক্ষা: বটগাছের তলায় কাঁচা সুতো বেঁধে জল অর্পণ ও সন্ধ্যায় অশ্বত্থ বা বটমূলে প্রদীপ জ্বালান।",
        "hi": "शनि व अखंड सौभाग्य उपाय: बरगद वृक्ष पर कच्चा सूत 7 बार लपेटकर जल अर्पित करें व सायंकाल दीपक जलाएं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वट वृक्ष महाभाग महापाप विनाशन । सावित्री सहितं देवं ब्रह्म-विष्णु-शिवं भजे ॥",
      "desc": {
        "en": "Sacred observance honoring Sati Savitri's devotion that restored Satyavan's life from Yama. Married women worship the Banyan tree (Vat Vriksha) for marital longevity and Shani-Pitru peace.",
        "bn": "সতী সাবিত্রীর অটল ব্রতের পুণ্য তিথি। বটবৃক্ষ মূলে পূজা ও হলুদ-সাদা সুতো পরিক্রমার মাধ্যমে স্বামীর দীর্ঘায়ু ও পারিবারিক কল্যাণ কামনা করা হয়।",
        "hi": "सती सावित्री की अखंड पतिव्रता भक्ति का पावन पर्व। वट (बरगद) वृक्ष की पूजा व सात परिक्रमा कर सौभाग्य व दीर्घायु की कामना की जाती है।"
      },
      "rituals": {
        "en": [
          "Bathe cleanly & wear traditional red/yellow attire",
          "Worship Banyan tree with sandalwood, vermilion, seasonal mangoes & soaked gram",
          "Tie raw cotton thread around trunk 7 times",
          "Recite Savitri-Satyavan Katha and donate summer fruits/fan"
        ],
        "bn": [
          "স্নান সেরে বটবৃক্ষ বা সাবিত্রী ঘট স্থাপন",
          "আম-জাম-কাঁঠাল, ভেজানো ছোলা ও সিঁদুর নিবেদন",
          "বটগাছে কাঁচা সুতো জড়িয়ে সাতবার পরিক্রমা",
          "সাবিত্রী-সত্যবান ব্রতকথা শ্রবণ ও ফল দান"
        ],
        "hi": [
          "स्नान के बाद लाल या पीले वस्त्र धारण करें",
          "वट वृक्ष को जल, चंदन, भीगा चना व आम अर्पित करें",
          "कच्चा सूत लपेटकर 7 परिक्रमा करें",
          "वट सावित्री कथा सुनें व पंखा-फल दान करें"
        ]
      }
    },
    {
      "id": "jamai-shashthi",
      "name": {
        "en": "Jamai Shashthi & Aranya Shashthi",
        "bn": "জামাই ষষ্ঠী (অরণ্য ষষ্ঠী)",
        "hi": "अरण्य षष्ठी (जमाई षष्ठी)"
      },
      "dateStr": "2027-06-10",
      "date": {
        "en": "June 10, 2027",
        "bn": "১০ জুন, ২০২৭",
        "hi": "१० जून २०२७"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Jyeshtha Shukla Shashthi",
        "bn": "জ্যৈষ্ঠ শুক্লা ষষ্ঠী",
        "hi": "ज्येष्ठ शुक्ल षष्ठी"
      },
      "tithi_window": "9:35 AM – 7:12 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Family & Progeny",
        "bn": "পারিবারিক বন্ধন",
        "hi": "पारिवारिक पर्व"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Auspicious Morning: 4:51 AM – 7:51 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:51 AM – 7:51 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:51 AM – 7:51 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Jyeshtha",
        "bn": "জ্যৈষ্ঠ",
        "hi": "ज्येष्ठ"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Magha",
        "bn": "মঘা",
        "hi": "मघा"
      },
      "nakshatra_index": 9,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Putrakaraka Blessing: Tie turmeric-dyed sacred thread (Shaat) and offer seasonal mango/jackfruit to elders.",
        "bn": "সন্তান ও দাম্পত্য মঙ্গল: মা ষষ্ঠীর হলুদ সুতো ধারণ করে আম-জাম-কাঁঠাল ও তালের পাখা দিয়ে আশীর্বাদ গ্রহণ করুন।",
        "hi": "संतान व सुख उपाय: माता षष्ठी को मौसमी फल अर्पित कर बड़ों से रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ षष्ठी देव्यै नमस्तस्यै वरेण्यै वरदायै च ॥",
      "desc": {
        "en": "Revered Bengali family observance honoring Devi Shashthi (guardian of children and progeny) alongside warm family feasts welcoming daughters and sons-in-law.",
        "bn": "সন্তান ও পরিবারের মঙ্গল কামনায় মা ষষ্ঠীর পবিত্র ব্রত এবং কন্যা-জামাতার দীর্ঘায়ু ও সৌভাগ্য কামনায় হলুদ সুতো (ষাট বাঁধা) ও উৎসবের ভোজ।",
        "hi": "संतान व परिवार के कल्याण की अधिष्ठात्री माता षष्ठी की आराधना और परिवार मिलन का पावन लोकपर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aranya Shashthi Puja under banyan/sacred altar",
          "Tie turmeric-dipped cotton thread blessing children & son-in-law",
          "Cool with hand-held palm fan chanting 'Shaat'",
          "Share traditional seasonal mango & sweets feast"
        ],
        "bn": [
          "বটতলা বা গৃহমন্দিরে মা ষষ্ঠীর অরণ্যষষ্ঠী পূজা",
          "হলুদ সুতো (ষাট) বেঁধে দূর্বা-ধান দিয়ে আশীর্বাদ",
          "তালপাতার পাখার হাওয়া ও ফোঁটা প্রদান",
          "আম-জাম-লিচু-কাঁঠাল ও প্রীতিভোজ"
        ],
        "hi": [
          "माता षष्ठी का पूजन कर परिवार कल्याण की प्रार्थना",
          "हल्दी रंगे रक्षासूत्र बांधना",
          "बड़ों से आशीर्वाद ग्रहण",
          "मौसमी फल व पारंपरिक भोजन"
        ]
      }
    },
    {
      "id": "jagannath-rath-yatra",
      "name": {
        "en": "Jagannath Rath Yatra",
        "bn": "শ্রীজগন্নাথ রথযাত্রা",
        "hi": "जगन्नाथ रथयात्रा"
      },
      "dateStr": "2027-07-05",
      "date": {
        "en": "July 5, 2027",
        "bn": "৫ জুলাই, ২০২৭",
        "hi": "५ जुलाई २०२७"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Dwitiya",
        "bn": "আষাঢ় শুক্লা দ্বিতীয়া",
        "hi": "आषाढ़ शुक्ल द्वितीया"
      },
      "tithi_window": "4:51 AM – 1:14 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Chariot",
        "bn": "মহাপ্রভুর রথ",
        "hi": "रथोत्सव"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 4:56 AM – 7:56 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:56 AM – 7:56 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:56 AM – 7:56 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Punarvasu",
        "bn": "পুনর্বসু",
        "hi": "पुनर्वसु"
      },
      "nakshatra_index": 6,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitra & Moksha Grace: Chant 'Jai Jagannath' offering Tulsi-malpua prasad and feeding pilgrims.",
        "bn": "গুরু কৃপা ও পাপক্ষয়: তুলসীপত্রসহ মালপোয়া/গজা নিবেদন ও 'জয় জগন্নাথ' কীর্তনে গৃহের অশান্তি দূর হয়।",
        "hi": "गुरु व भक्ति कृपा: तुलसी दल सहित मालपुआ/खाजा का भोग लगाकर महाप्रसाद बांटें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रथे तु वामनं दृष्ट्वा पुनर्जन्म न विद्यते । ॐ जगन्नाथाय नमः ॥",
      "desc": {
        "en": "Lord Jagannath, Balabhadra, and Devi Subhadra ride grand wooden chariots to Gundicha Temple. Beholding the Lord on His chariot grants spiritual liberation.",
        "bn": "শ্রীক্ষেত্র পুরী ও সর্বত্র মহাপ্রভু জগন্নাথ, বলভদ্র ও মা সুভদ্রার রাজকীয় রথযাত্রা। রথের রশি স্পর্শ করা পরম সৌভাগ্যের প্রতীক।",
        "hi": "पुरी सहित सर्वत्र महाप्रभु जगन्नाथ, बलभद्र व देवी सुभद्रा की भव्य रथयात्रा। रथ के दर्शन और रस्सी खींचने से मोक्ष प्राप्ति।"
      },
      "rituals": {
        "en": [
          "Pull the chariot ropes chanting 'Jai Jagannath'",
          "Offer Chhappan Bhog, Malpua & Khaja",
          "Sing Harinam Sankirtan with Mridanga",
          "Receive & distribute Mahaprasad"
        ],
        "bn": [
          "ভক্তিভরে রথের পবিত্র রশি টানা",
          "৫৬ ভোগ, মালপোয়া ও খাজা-গজা নিবেদন",
          "মৃদঙ্গ-করতাল সহ হরিনাম সংকীর্তন",
          "ভক্তদের মধ্যে মহাপ্রসাদ বিতরণ"
        ],
        "hi": [
          "भक्तिपूर्वक रथ की रस्सी खींचना",
          "छप्पन भोग, मालपुआ व खाजा अर्पण",
          "भजन-संकीर्तन में सहभागिता",
          "महाप्रसाद ग्रहण व वितरण"
        ]
      }
    },
    {
      "id": "vipattarini-vrat",
      "name": {
        "en": "Bipattarini Devi Vrat (Tuesday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (মঙ্গলবার)",
        "hi": "मां विपत्तारिणी व्रत (मंगलवार)"
      },
      "dateStr": "2027-07-06",
      "date": {
        "en": "July 6, 2027",
        "bn": "৬ জুলাই, ২০২৭",
        "hi": "६ जुलाई २०२७"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "4:56 AM – 8:26 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 4:56 AM – 8:26 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 4:56 AM – 8:26 AM",
        "hi": "प्रातः देवी पूजन: 4:56 AM – 8:26 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Pushya",
        "bn": "পুষ্যা",
        "hi": "पुष्य"
      },
      "nakshatra_index": 7,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "vipattarini-vrat-2",
      "name": {
        "en": "Bipattarini Devi Vrat (Saturday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (শনিবার)",
        "hi": "मां विपत्तारिणी व्रत (शनिवार)"
      },
      "dateStr": "2027-07-10",
      "date": {
        "en": "July 10, 2027",
        "bn": "১০ জুলাই, ২০২৭",
        "hi": "१० जुलाई २०२७"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "4:58 AM – 8:28 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 4:58 AM – 8:28 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 4:58 AM – 8:28 AM",
        "hi": "प्रातः देवी पूजन: 4:58 AM – 8:28 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "vipattarini-vrat-3",
      "name": {
        "en": "Bipattarini Devi Vrat (Tuesday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (মঙ্গলবার)",
        "hi": "मां विपत्तारिणी व्रत (मंगलवार)"
      },
      "dateStr": "2027-07-13",
      "date": {
        "en": "July 13, 2027",
        "bn": "১৩ জুলাই, ২০২৭",
        "hi": "१३ जुलाई २०२७"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "4:59 AM – 8:29 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 4:59 AM – 8:29 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 4:59 AM – 8:29 AM",
        "hi": "प्रातः देवी पूजन: 4:59 AM – 8:29 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Vishakha",
        "bn": "বিশাখা",
        "hi": "विशाखा"
      },
      "nakshatra_index": 15,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "guru-purnima",
      "name": {
        "en": "Guru Purnima (Vyasa Puja)",
        "bn": "গুরু পূর্ণিমা (ব্যাস পূজা)",
        "hi": "गुरु पूर्णिमा (व्यास पूजा)"
      },
      "dateStr": "2027-07-18",
      "date": {
        "en": "July 18, 2027",
        "bn": "১৮ জুলাই, ২০২৭",
        "hi": "१८ जुलाई २०२७"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Purnima",
        "bn": "আষাঢ়ী পূর্ণিমা",
        "hi": "आषाढ़ पूर्णिमा"
      },
      "tithi_window": "6:48 PM – 9:14 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Spiritual Grace",
        "bn": "গুরু কৃপা",
        "hi": "गुरु कृपा"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Auspicious Morning: 5:01 AM – 8:01 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:01 AM – 8:01 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:01 AM – 8:01 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Moon Balance (Siddh Sutra #56): Apply saffron/turmeric tilak, offer yellow sweets/kheer to Guru/elders.",
        "bn": "বৃহস্পতি ও চন্দ্র শান্তি (সূত্র #৫৬): কপালে কেশর-হলুদের তিলক পরুন এবং গুরু বা গুরুজনকে হলুদ মিষ্টি ও পায়েস অর্পণ করুন।",
        "hi": "गुरु व चंद्र बल (सूत्र #56): माथे पर हल्दी-केसर का तिलक लगाएं व गुरुजनों को पीली मिठाई व खीर भेंट करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः । गुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥",
      "desc": {
        "en": "Reverent gratitude to spiritual teachers and Maharishi Veda Vyasa, compiler of the four Vedas, Brahma Sutras, and Mahabharata.",
        "bn": "অজ্ঞানতার অন্ধকার দূরকারী সদগুরুর শ্রীচরণে প্রণতি এবং মহর্ষি বেদব্যাসের পুণ্য জন্মজয়ন্তী উৎসব।",
        "hi": "सद्गुरु के प्रति कृतज्ञता व समर्पण का महापर्व तथा महामुनि महर्षि वेदव्यास जी का पावन प्राकट्य दिवस।"
      },
      "rituals": {
        "en": [
          "Perform Guru Paduka Puja with sandalwood",
          "Offer yellow cloth, fruits & Dakshina",
          "Chant Guru Gita & meditate in silence",
          "Seek Guru's blessings for righteous conduct"
        ],
        "bn": [
          "শ্রীগুরু পাদুকায় চন্দন ও পুষ্পাঞ্জলি",
          "বস্ত্র, ফলমূল ও গুরুদক্ষিণা অর্পণ",
          "গুরুগীতা পাঠ ও জপ-ধ্যান",
          "সদগুরু ও পিতামাতার চরণস্পর্শ"
        ],
        "hi": [
          "गुरु पादुका पूजन कर चरणामृत लें",
          "पीले वस्त्र, फल व गुरु दक्षिणा भेंट करें",
          "गुरु गीता व गुरु मंत्र का जप",
          "बड़ों व शिक्षकों का सम्मान करें"
        ]
      }
    },
    {
      "id": "raksha-bandhan",
      "name": {
        "en": "Raksha Bandhan (Jhulan Purnima)",
        "bn": "রাখীবন্ধন ও ঝুলন পূর্ণিমা",
        "hi": "रक्षाबंधन (श्रावणी पूर्णिमा)"
      },
      "dateStr": "2027-08-17",
      "date": {
        "en": "August 17, 2027",
        "bn": "১৭ আগস্ট, ২০২৭",
        "hi": "१७ अगस्त २०२७"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Shravana Shukla Purnima",
        "bn": "শ্রাবণী পূর্ণিমা",
        "hi": "श्रावण पूर्णिमा"
      },
      "tithi_window": "10:29 AM – 12:58 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Bond",
        "bn": "স্নেহের বন্ধন",
        "hi": "रक्षा सूत्र"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:57 PM – 12:58 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:57 PM – 12:58 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:57 PM – 12:58 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Dhanishta",
        "bn": "ধনিষ্ঠা",
        "hi": "धनिष्ठा"
      },
      "nakshatra_index": 22,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Mars Shield (Siddh Sutra): Tie sacred silk/cotton Rakhi avoiding Bhadra Kaal; offer kheer to Moon in evening.",
        "bn": "চন্দ্র-মঙ্গল সমন্বয়: ভদ্রা বর্জন করে রাখী বাঁধুন ও সন্ধ্যায় চন্দ্রকে পায়েস ভোগ দিয়ে পরিবারের শান্তি কামনা করুন।",
        "hi": "चंद्र-मंगल संतुलन: भद्रा त्यागकर रक्षासूत्र बांधें व संध्या में चंद्रमा को खीर अर्पित करें।"
      },
      "caution": {
        "en": "Bhadra (Vishti Karana) Caution: 10:29 AM – 11:45 PM. Tie Rakhi / light Holika strictly after Bhadra concludes.",
        "bn": "ভদ্রা কাল (বিষ্টি করণ) সতর্কতা: 10:29 AM – 11:45 PM। এই সময় এড়িয়ে রাখী বা হোলিকা দহন করুন।",
        "hi": "भद्रा (विष्टि करण) सावधानी: 10:29 AM – 11:45 PM। भद्रा समाप्ति के उपरांत ही राखी या होलिका दहन शुभ है।"
      },
      "is_adhika": false,
      "shloka": "॥ येन बद्धो बली राजा दानवेन्द्रो महाबलः । तेन त्वामनुबध्नामि रक्षे मा चल मा चल ॥",
      "desc": {
        "en": "Celebration of sacred love and lifelong protection between brothers and sisters, strictly performed after Bhadra Kaal ends, alongside Shravani Upakarma.",
        "bn": "ভাই-বোনের স্নেহ ও সুরক্ষার পবিত্র বন্ধন এবং শ্রীরাধাকৃষ্ণের ঝুলন যাত্রার পূর্ণিমা। ভদ্রা কাল বর্জন করে রাখীবন্ধন শাস্ত্রসম্মত।",
        "hi": "भाई-बहन के असीम स्नेह, विश्वास और रक्षासूत्र का पावन पर्व — भद्रा काल का त्याग कर शुभ अपराह्न/प्रदोष में राखी बांधी जाती है।"
      },
      "rituals": {
        "en": [
          "Verify Bhadra Kaal has ended before tying Rakhi",
          "Prepare Aarti thali with Roli, Akshat, Diya & Sweets",
          "Apply Tilak, tie Rakhi on right wrist & perform Aarti",
          "Exchange blessings and protective gifts"
        ],
        "bn": [
          "ভদ্রা কাল শেষ হওয়ার পর রাখী বাঁধার প্রস্তুতি",
          "থালিতে চন্দন, ধান-দূর্বা, প্রদীপ ও মিষ্টি সাজান",
          "ভাইয়ের কপালে তিলক পরিয়ে ডান হাতে রাখী বাঁধুন",
          "মিষ্টিমুখ ও আশীর্বাদ বিনিময়"
        ],
        "hi": [
          "भद्रा काल समाप्ति की पुष्टि के बाद ही राखी बांधें",
          "रोली, अक्षत, दीपक व मिष्ठान्न से आरती थाल सजाएं",
          "भाई को तिलक कर दाहिने हाथ में राखी बांधें",
          "मिष्ठान्न व रक्षा का संकल्प साझा करें"
        ]
      }
    },
    {
      "id": "krishna-janmashtami",
      "name": {
        "en": "Sri Krishna Janmashtami",
        "bn": "শ্রীকৃষ্ণ জন্মাষ্টমী",
        "hi": "श्री कृष्ण जन्माष्टमी"
      },
      "dateStr": "2027-08-24",
      "date": {
        "en": "August 24, 2027",
        "bn": "২৪ আগস্ট, ২০২৭",
        "hi": "२४ अगस्त २०२७"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Krishna Ashtami (Nishita Kaal)",
        "bn": "কৃষ্ণাষ্টমী (নিশীথ কাল)",
        "hi": "कृष्ण अष्टमी (निशीथ काल)"
      },
      "tithi_window": "8:25 PM – 7:20 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Lord of Gita",
        "bn": "ভগবান শ্রীকৃষ্ণ",
        "hi": "नंदलाल"
      },
      "accentColor": "#06B6D4",
      "muhurat": {
        "en": "Nishita Kaal: 11:15 PM – 12:03 AM (+1d)",
        "bn": "নিশীথ কাল পূজা: 11:15 PM – 12:03 AM (+1d)",
        "hi": "निशीथ काल पूजा: 11:15 PM – 12:03 AM (+1d)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Krittika",
        "bn": "কৃত্তিকা",
        "hi": "कृत्तिका"
      },
      "nakshatra_index": 2,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Progeny Blessing (Sutra): Offer Tulsi leaf with Makhan-Mishri & silver flute to Bal Gopal for children's wellbeing.",
        "bn": "সন্তান ও চন্দ্র কৃপা: নাড়ুগোপালকে তুলসীপত্রসহ মাখন-মিশ্রি নিবেদন করলে গৃহে সুখ ও সন্তানের উন্নতি হয়।",
        "hi": "संतान व चंद्र बल: बाल गोपाल को तुलसी दल सहित माखन-मिश्री अर्पित करने से संतान व पारिवारिक सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वसुदेवसुतं देवं कंसचाणूरमर्दनम् । देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम् ॥",
      "desc": {
        "en": "Midnight incarnation of Lord Sri Krishna (8th avatar of Vishnu and speaker of the Bhagavad Gita). Celebrated with fasting till Nishita Kaal, Jhula, and Panchamrit Abhishek.",
        "bn": "ভগবান শ্রীকৃষ্ণের মথুরায় গভীর নিশীথে পুণ্য আবির্ভাব তিথি। সারাদিন উপবাস, মধ্যরাত্রিতে গোপাল অভিষেক, ঝুলন ও মাখন-মিশ্রি ভোগ।",
        "hi": "रोहिणी संयोग और निशीथ काल में भगवान श्री कृष्ण का पावन प्राकट्य। दिनभर व्रत, मध्यरात्रि पंचामृत अभिषेक और माखन-मिश्री भोग।"
      },
      "rituals": {
        "en": [
          "Fast calmly through daytime till midnight Janmotsav",
          "Abhishek of Bal Gopal with Panchamrit using conch shell",
          "Offer Makhan, Mishri, Dhaniya Panjiri & Tulsi",
          "Chant Hare Krishna Mahamantra & Gita Chapter 4"
        ],
        "bn": [
          "মধ্যরাত্রি পর্যন্ত উপবাস ও হরিনাম সংকীর্তন",
          "শঙ্খ দিয়ে গোপালের পঞ্চামৃত অভিষেক",
          "তুলসীসহ মাখন-মিশ্রি ও তালক্ষীর ভোগ",
          "হরে কৃষ্ণ মহামন্ত্র ও গীতা চতুর্থ অধ্যায় পাঠ"
        ],
        "hi": [
          "मध्यरात्रि तक व्रत व कृष्ण भजन कीर्तन",
          "शंख द्वारा पंचामृत व गंगाजल अभिषेक",
          "तुलसी दल सहित माखन-मिश्री व धनिए की पंजीरी भोग",
          "हरे कृष्ण महामंत्र जप व आरती"
        ]
      }
    },
    {
      "id": "ganesh-chaturthi",
      "name": {
        "en": "Ganesh Chaturthi (Vinayaka Chavithi)",
        "bn": "শ্রীগণেশ চতুর্থী",
        "hi": "गणेश चतुर्थी (विनायक चतुर्थी)"
      },
      "dateStr": "2027-09-04",
      "date": {
        "en": "September 4, 2027",
        "bn": "৪ সেপ্টেম্বর, ২০২৭",
        "hi": "४ सितंबर २०२७"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Bhadrapada Shukla Chaturthi (Madhyahna)",
        "bn": "ভাদ্র শুক্লা চতুর্থী (মধ্যাহ্ন)",
        "hi": "भाद्रपद शुक्ल चतुर्थी (मध्याह्न)"
      },
      "tithi_window": "2:19 PM – 12:26 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vighnaharta",
        "bn": "বিঘ্নহর্তা গণেশ",
        "hi": "विघ्नहर्ता"
      },
      "accentColor": "#EF4444",
      "muhurat": {
        "en": "Madhyahna Puja: 10:20 AM – 12:26 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:20 AM – 12:26 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:20 AM – 12:26 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Ketu & Obstacle Removal (Lal Kitab + Sutra): Recite Ganapati Atharvashirsha and avoid moon-sighting at night on Shukla Chaturthi.",
        "bn": "কেতু ও বাধা-নাশ উপায়: ২১টি দূর্বা নিবেদন করে গণপতি অথর্বশীর্ষ পাঠ এবং আজ রাতে চন্দ্রদর্শন বর্জন শাস্ত্রসম্মত।",
        "hi": "केतु व विघ्न निवारण: 21 दूर्वा अर्पित कर गणपति अथर्वशीर्ष पाठ करें और भाद्रपद शुक्ल चतुर्थी को चंद्र दर्शन से बचें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
      "desc": {
        "en": "Midday advent of Lord Ganesha, remover of all obstacles and lord of wisdom. Devotees perform Pranapratistha of eco-friendly clay idols with 21 Durva grass blades & Modak.",
        "bn": "সিদ্ধিদাতা ও বিঘ্নহর্তা শ্রীগণেশের মধ্যাহ্ন আবির্ভাব। মৃন্ময় মূর্তি প্রতিষ্ঠা, ২১টি দূর্বা, রক্তজবা ও মোদক নিবেদনের মহোৎসব।",
        "hi": "बुद्धि व रिद्धि-सिद्धि के दाता भगवान श्री गणेश का प्राकट्य दिवस। मिट्टी की प्रतिमा की प्राण-प्रतिष्ठा, 21 दूर्वा व मोदक अर्पण।"
      },
      "rituals": {
        "en": [
          "Install clay Ganesha idol facing East in Madhyahna",
          "Offer 21 fresh Durva grass blades & red hibiscus",
          "Present steamed Modakas & Laddoos",
          "Recite Ganapati Atharvashirsha Upanishad"
        ],
        "bn": [
          "মধ্যাহ্নে পূর্বমুখী মাটির গণেশ মূর্তি স্থাপন",
          "২১টি দূর্বাঘাস ও লাল জবাফুল সমর্পণ",
          "মোদক, লাড্ডু ও পঞ্চামৃত ভোগ",
          "গণপতি অথর্বশীর্ষ ও সঙ্কটনাশন স্তোত্র পাঠ"
        ],
        "hi": [
          "मध्याह्न काल में मिट्टी के गणेश की स्थापना",
          "21 दूर्वा दल व लाल गुड़हल अर्पित करें",
          "मोदक व लड्डू का भोग लगाएं",
          "गणपति अथर्वशीर्ष का पाठ करें"
        ]
      }
    },
    {
      "id": "mahalaya",
      "name": {
        "en": "Mahalaya (Sarvapitri Amavasya)",
        "bn": "মহালয়া (সর্বপিতৃ অমাবস্যা)",
        "hi": "महालय (सर्वपितृ अमावस्या)"
      },
      "dateStr": "2027-09-29",
      "date": {
        "en": "September 29, 2027",
        "bn": "২৯ সেপ্টেম্বর, ২০২৭",
        "hi": "२९ सितंबर २०२७"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Pitru Paksha Amavasya (Debipaksha Eve)",
        "bn": "মহালয়া অমাবস্যা (দেবীপক্ষের সূচনা)",
        "hi": "सर्वपितृ अमावस्या (पितृ विसर्जन)"
      },
      "tithi_window": "10:55 AM – 8:06 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Pitru Tarpan & Devi",
        "bn": "পিতৃতর্পণ ও দেবীপক্ষ",
        "hi": "पितृपक्ष समापन"
      },
      "accentColor": "#475569",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:38 PM – 3:02 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:38 PM – 3:02 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:38 PM – 3:02 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Uttara Phalguni",
        "bn": "উত্তরফল্গুনী",
        "hi": "उत्तर फाल्गुनी"
      },
      "nakshatra_index": 11,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitru Dosha & Surya-Rahu Pacification: Offer black sesame + Kusha water facing South in Aparahna and feed crows/cows.",
        "bn": "পিতৃদোষ ও রাহু-সূর্য শান্তি: অপরাহ্নে দক্ষিণমুখী হয়ে কুশ-তিল-জল তর্পণ ও কাক/গরুকে অন্নদান পিতৃআশীর্বাদ এনে দেয়।",
        "hi": "पितृदोष व राहु शांति: दक्षिणमुखी होकर तिल-कुश जल से तर्पण करें व कौवे-गाय को ग्रास दें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु मातृरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Culmination of 16-day Pitru Paksha with sacred ancestor Tarpan and Chandi Path heralding Devi Paksha & Durga Puja across Bengal and India.",
        "bn": "পিতৃপক্ষের সমাপ্তি ও দেবীপক্ষের শুভ সূচনা। ভোরবেলা পবিত্র নদীতে তর্পণ, চণ্ডীপাঠ এবং মা দুর্গার আগমনী আবাহন।",
        "hi": "सोलह दिवसीय पितृपक्ष का समापन, समस्त पूर्वजों का तर्पण-श्राद्ध और शक्ति आराधना के नवरात्र पर्व का पावन प्रवेश द्वार।"
      },
      "rituals": {
        "en": [
          "Offer Pitru Tarpan with water & black sesame facing South",
          "Listen to or recite Mahishasura Mardini / Chandi Path at dawn",
          "Donate food, cloth & ghee to needy in ancestors' honor",
          "Light evening earthen lamp outdoors guiding ancestors"
        ],
        "bn": [
          "প্রভাতে নদী বা জলাশয়ে পিতৃপুরুষদের উদ্দেশ্যে তিল-জল তর্পণ",
          "ভোরবেলা শ্রীশ্রী চণ্ডীপাঠ ও মহিষাসুরমর্দিনী শ্রবণ",
          "পিতৃপুরুষের নামে অন্ন-বস্ত্র দান",
          "সন্ধ্যায় গৃহপ্রাঙ্গণে প্রদীপ প্রজ্জ্বলন"
        ],
        "hi": [
          "दक्षिण दिशा की ओर मुख कर पितरों को तिल-जल तर्पण",
          "ब्राह्मण व जरूरतमंदों को सात्विक भोजन व दान",
          "गाय, कुत्ते व कौवे को पंचबलि ग्रास दें",
          "सायंकाल मुख्य द्वार पर पितृ-दीप जलाएं"
        ]
      }
    },
    {
      "id": "sharad-navratri",
      "name": {
        "en": "Sharad Navratri (Ghatasthapana)",
        "bn": "শারদীয়া নবরাত্রি ও কল্পারম্ভ",
        "hi": "शारदीय नवरात्रि (घटस्थापना)"
      },
      "dateStr": "2027-10-01",
      "date": {
        "en": "October 1, 2027",
        "bn": "১ অক্টোবর, ২০২৭",
        "hi": "१ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Pratipada",
        "bn": "আশ্বিন শুক্লা প্রতিপদ",
        "hi": "अश्विन शुक्ल प्रतिपदा"
      },
      "tithi_window": "8:06 AM – 5:35 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Nine Nights of Shakti",
        "bn": "নবরাত্রি সূচনা",
        "hi": "नवरात्रि आरंभ"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Auspicious Morning: 5:27 AM – 8:27 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:27 AM – 8:27 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:27 AM – 8:27 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Navagraha & Shukra Strength: Light pure ghee lamp daily and recite Argala Stotram / Siddha Kunjika Stotra.",
        "bn": "নবগ্রহ ও শুক্র সুরক্ষা: প্রতিদিন সন্ধ্যায় ঘিয়ের প্রদীপ জ্বালিয়ে অর্গলা স্তোত্র ও দেবী কবচ পাঠ করুন।",
        "hi": "नवग्रह व शक्ति रक्षा: प्रतिदिन शुद्ध घी की अखंड ज्योत व अर्गला/कुंजिका स्तोत्र का पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Beginning of nine auspicious nights honoring the Navadurga forms of Adi Shakti with Kalash Ghatasthapana, fasting, and Devi Mahatmyam.",
        "bn": "আদি শক্তি মা দুর্গার শারদীয়া নবরাত্রি ও প্রতিপদ কল্পারম্ভ। কলস স্থাপন, নয় দিনের শুদ্ধ সাধনা ও চণ্ডীপাঠের সূচনা।",
        "hi": "आदिशक्ति मां दुर्गा के नौ स्वरूपों की महा-आराधना का शुभारंभ। शुभ मुहूर्त में कलश स्थापना, जौ बोना व नौ दिवसीय व्रत।"
      },
      "rituals": {
        "en": [
          "Perform Ghatasthapana with barley seeds & holy water",
          "Light Akhand Jyoti in South-East or altar center",
          "Worship Shailputri Maa on Day 1",
          "Observe sattvic diet avoiding tamasic foods"
        ],
        "bn": [
          "শুদ্ধ ঘটে গঙ্গাজল ও পঞ্চপল্লব সহ ঘটস্থাপন",
          "প্রদীপ প্রজ্জ্বলন ও চণ্ডীপাঠ সূচনা",
          "প্রথমা তিথিতে শৈলপুত্রী দেবীর পূজা",
          "সাত্ত্বিক ও সংযমী আহার"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "अखंड ज्योत प्रज्वलित कर शैलपुत्री पूजन करें",
          "दुर्गा सप्तशती पाठ आरंभ करें",
          "सात्विक फलाहार व्रत का संकल्प लें"
        ]
      }
    },
    {
      "id": "maha-sashthi",
      "name": {
        "en": "Durga Puja Maha Sashthi (Bodhon)",
        "bn": "শারদীয়া মহাষষ্ঠী ও দেবী বোধন",
        "hi": "दुर्गा पूजा महाषष्ठी व बिल्व निमंत्रण"
      },
      "dateStr": "2027-10-05",
      "date": {
        "en": "October 5, 2027",
        "bn": "৫ অক্টোবর, ২০২৭",
        "hi": "५ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Sashthi",
        "bn": "আশ্বিন শুক্লা মহাষষ্ঠী",
        "hi": "अश्विन शुक्ल षष्ठी"
      },
      "tithi_window": "1:36 AM – 2:33 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Devi Bodhon",
        "bn": "মহাষষ্ঠী বোধন",
        "hi": "महाषष्ठी"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:36 PM – 2:58 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:36 PM – 2:58 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:36 PM – 2:58 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Jyeshtha",
        "bn": "জ্যেষ্ঠা",
        "hi": "ज्येष्ठा"
      },
      "nakshatra_index": 17,
      "moon_rashi_index": 7,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Devi Grace & Family Harmony: Offer Bilva leaves, red sandalwood, and yellow/red sacred thread at evening Bodhon.",
        "bn": "মা দুর্গার বোধন আশীর্বাদ: সন্ধ্যায় বিল্ববৃক্ষ বা প্রতিমার সম্মুখে প্রদীপ, লাল সুতো ও চন্দন অর্পণ করে পারিবারিক শান্তি প্রার্থনা করুন।",
        "hi": "माता कृपा उपाय: सायंकाल बेल वृक्ष व देवी के समक्ष घी का दीपक, रोली व चंदन अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ बेलवृक्ष समाश्रित्य स्थिता त्वं परमेश्वरि । देवि श्रीदुर्गे महामाये गृहाणार्घ्यं नमोऽस्तु ते ॥",
      "desc": {
        "en": "Welcoming Maa Durga to Earth with Kalparambha, Bilva Nimantran (invoking Devi under the Bilva tree), and sacred evening Bodhon & Amantran.",
        "bn": "বিল্ববৃক্ষ তলে দেবীর বোধন, অধিবাস ও আমন্ত্রণের মাধ্যমে শারদীয়া দুর্গোৎসবের পুণ্য সূচনা — ঢাকের বাদ্য ও শঙ্খধ্বনিতে মহামায়ার আবাহন।",
        "hi": "बिल्व वृक्ष के नीचे देवी बोधन, कल्पारंभ और आमंत्रण के साथ दुर्गा पूजा महापर्व का भव्य शुभारंभ।"
      },
      "rituals": {
        "en": [
          "Perform Kalparambha & Devi Bodhon in evening",
          "Invite Maa Durga at Bilva tree (Amantran & Adhivas)",
          "Tie yellow Shashthi Devi thread around children's wrist"
        ],
        "bn": [
          "সকালে কল্পারম্ভ ও সন্ধ্যায় বেলতলায় দেবী বোধন",
          "আমন্ত্রণ ও অধিবাস পূজা",
          "সন্তানদের মঙ্গলে ষষ্ঠী সূত্র ধারণ ও চণ্ডীপাঠ"
        ],
        "hi": [
          "कल्पारंभ व संध्या बिल्व निमंत्रण",
          "देवी बोधन व अधिवास पूजन",
          "बच्चों व परिवार के कल्याण की प्रार्थना"
        ]
      }
    },
    {
      "id": "maha-saptami",
      "name": {
        "en": "Durga Puja Maha Saptami (Navapatrika)",
        "bn": "শারদীয়া মহাসপ্তমী ও নবপত্রিকা প্রবেশ",
        "hi": "दुर्गा पूजा महासप्तमी व नवपत्रिका"
      },
      "dateStr": "2027-10-06",
      "date": {
        "en": "October 6, 2027",
        "bn": "৬ অক্টোবর, ২০২৭",
        "hi": "६ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Saptami",
        "bn": "আশ্বিন শুক্লা মহাসপ্তমী",
        "hi": "अश्विन शुक्ल सप्तमी"
      },
      "tithi_window": "2:33 AM – 4:13 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Pran Pratishtha",
        "bn": "নবপত্রিকা স্নান",
        "hi": "महासप्तमी"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:29 AM – 8:29 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:29 AM – 8:29 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:29 AM – 8:29 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Mula",
        "bn": "মূলা",
        "hi": "मूल"
      },
      "nakshatra_index": 18,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Planetary Balance via 9 Plants: Offer 9 seasonal fruits/flowers at Saptami morning Anjali to harmonize all 9 Navagrahas.",
        "bn": "নবগ্রহ শান্তি (নবপত্রিকা দর্শন): মহাসপ্তমীর সকালে নবপত্রিকা দর্শন ও অঞ্জলি নবগ্রহের অশুভ প্রভাব দূর করে।",
        "hi": "नवग्रह संतुलन: महासप्तमी प्रातः नवपत्रिका दर्शन व 9 प्रकार के फल-पुष्प अर्पण से नवग्रह शांत होते हैं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नवपत्रिका वासिन्यै श्रीदुर्गायै नमो नमः ॥",
      "desc": {
        "en": "Morning river bath of Navapatrika (nine sacred plants symbolizing nine forms of Durga — 'Kolabou'), followed by Chakshu Daan and Pran Pratishtha.",
        "bn": "প্রভাতে গঙ্গাতীরে কলাবউ বা নবপত্রিকা স্নান, চক্ষুদান ও প্রাণপ্রতিষ্ঠার মধ্য দিয়ে মৃন্ময়ী প্রতিমায় চিন্ময়ী মায়ের আবির্ভাব ও অঞ্জলি।",
        "hi": "प्रातः नवपत्रिका (नौ दिव्य वनस्पतियों) के महास्नान व प्राण-प्रतिष्ठा द्वारा मां दुर्गा के विग्रह में चैतन्य आवहन।"
      },
      "rituals": {
        "en": [
          "Perform sacred river/pond bath of Navapatrika at dawn",
          "Complete Chakshu Daan & Pran Pratishtha of Maa Durga",
          "Offer Maha Saptami Pushpanjali"
        ],
        "bn": [
          "প্রভাতে নবপত্রিকা (কলাবউ) স্নান ও স্থাপন",
          "চক্ষুদান, প্রাণপ্রতিষ্ঠা ও সপ্তমী বিহিত পূজা",
          "প্রভাতে পুষ্পাঞ্জলি ও ভোগ নিবেদন"
        ],
        "hi": [
          "प्रातः नवपत्रिका महास्नान व स्थापना",
          "देवी नेत्रदान एवं प्राण-प्रतिष्ठा",
          "सप्तमी पुष्पांजलि व भोग अर्पण"
        ]
      }
    },
    {
      "id": "durga-puja",
      "name": {
        "en": "Durga Puja Maha Ashtami & Sandhi Puja",
        "bn": "মহাষ্টমী ও সন্ধিপূজা (৪৮ মিনিট সন্ধিক্ষণ)",
        "hi": "दुर्गा महाष्टमी एवं संधि पूजा"
      },
      "dateStr": "2027-10-08",
      "date": {
        "en": "October 8, 2027",
        "bn": "৮ অক্টোবর, ২০২৭",
        "hi": "८ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Ashtami & Sandhi Kaal",
        "bn": "আশ্বিন শুক্লা মহাষ্টমী ও সন্ধিক্ষণ",
        "hi": "अश्विन शुक्ल महाष्टमी एवं संधि काल"
      },
      "tithi_window": "4:13 AM – 6:28 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Mahishasura Mardini",
        "bn": "মহাষ্টমী ও সন্ধিপূজা",
        "hi": "महाष्टमी पर्व"
      },
      "accentColor": "#BE123C",
      "muhurat": {
        "en": "Sandhi Puja (48m): 6:04 AM – 6:52 AM",
        "bn": "সন্ধিপূজা ক্ষণ (৪৮ মি.): 6:04 AM – 6:52 AM",
        "hi": "संधि पूजा (48 मिनट): 6:04 AM – 6:52 AM"
      },
      "parana": {
        "en": "Sashthi: Oct 05 · Saptami: Oct 06 · Ashtami: Oct 07 · Navami: Oct 09 · Dashami: Oct 10",
        "bn": "মহাষষ্ঠী: Oct 05 · মহাসপ্তমী: Oct 06 · মহাষ্টমী: Oct 07 · মহানবমী: Oct 09 · বিজয়া: Oct 10",
        "hi": "महाषष्ठी: Oct 05 · महासप्तमी: Oct 06 · महाष्टमी: Oct 07 · महानवमी: Oct 09 · विजयादशमी: Oct 10"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Ketu & Fear Removal (Sutra): Light lotus/108 lamps during exact Sandhi Kaal and offer red hibiscus to Devi.",
        "bn": "রাহু-কেতু ও বাধা ধ্বংস: সন্ধিপূজার ৪৮ মিনিটের সন্ধিক্ষণে প্রদীপ প্রজ্জ্বলন ও রক্তজবা পুষ্পাঞ্জলি অসীম সুরক্ষা দেয়।",
        "hi": "राहु-केतु व संकट निवारण: संधि काल के 48 मिनट में दीप जलाकर देवी को लाल गुड़हल अर्पित करने से अभय प्राप्त होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके । शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥",
      "desc": {
        "en": "Pinnacle of Durga Puja featuring Maha Ashtami Pushpanjali, Kumari Puja, and the sacred 48-minute Sandhi Puja at the exact astronomical Ashtami–Navami junction.",
        "bn": "শারদীয়া দুর্গোৎসবের সর্বশ্রেষ্ঠ ক্ষণ মহাষ্টমী। প্রভাতে অঞ্জলি, কুমারী পূজা এবং অষ্টমী-নবমীর নিখুঁত ৪৮ মিনিটের সন্ধিক্ষণে ১০৮ পদ্মে সন্ধিপূজা।",
        "hi": "शारदीय दुर्गा पूजा का चरम पर्व महाष्टमी व कन्या पूजन। अष्टमी-नवमी के सटीक 48 मिनट के संधिकाल में 108 कमल व दीपों से संधि पूजा।"
      },
      "rituals": {
        "en": [
          "Morning fast & Maha Ashtami Pushpanjali with Bilva leaves",
          "Perform Kumari Puja honoring young girls",
          "Light 108 earthen lamps & offer 108 lotuses at exact Sandhi Puja window",
          "Perform Dhunuchi Arati in evening"
        ],
        "bn": [
          "মহাষ্টমীর সকালে উপবাস থেকে বেলপাতা-ফুলে পুষ্পাঞ্জলি",
          "কুমারী পূজা ও মাতৃবন্দনা",
          "ঠিক সন্ধিক্ষণের ৪৮ মিনিটে ১০৮ প্রদীপ ও ১০৮ পদ্মে চামুণ্ডা পূজা",
          "সন্ধ্যায় ধুনুচি আরতি"
        ],
        "hi": [
          "महाष्टमी व्रत एवं बेलपत्र से पुष्पांजलि",
          "कन्या पूजन व भोजन अर्पण",
          "सटीक संधि पूजा समय में 108 दीप व कमल अर्पण",
          "मां दुर्गा की भव्य संध्या आरती"
        ]
      }
    },
    {
      "id": "dussehra-vijayadashami",
      "name": {
        "en": "Bijoya Dashami & Dussehra",
        "bn": "বিজয়া দশমী ও দশেরা",
        "hi": "विजयादशमी एवं दशहरा"
      },
      "dateStr": "2027-10-09",
      "date": {
        "en": "October 9, 2027",
        "bn": "৯ অক্টোবর, ২০২৭",
        "hi": "९ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Dashami (Aparahna)",
        "bn": "আশ্বিন শুক্লা দশমী",
        "hi": "अश्विन शुक्ल दशमी"
      },
      "tithi_window": "9:02 AM – 11:41 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Triumph of Dharma",
        "bn": "শুভ বিজয়া",
        "hi": "विजय पर्व"
      },
      "accentColor": "#B91C1C",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:34 PM – 2:55 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:34 PM – 2:55 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:34 PM – 2:55 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Victory Yoga (Aparahna): Worship Shami tree leaves and perform Aparajita Devi prayer in Aparahna.",
        "bn": "শনি ও কর্ম-বিজয় উপায়: অপরাহ্নে অপরাজিতা পূজা ও শমীপত্র অর্পণ নতুন কর্মে সাফল্য এনে দেয়।",
        "hi": "शनि व विजय योग: अपराह्न में शमी वृक्ष और अपराजिता देवी की पूजा करियर व कार्यों में विजय दिलाती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रामो राजमणिः सदा विजयते रामं रमेशं भजे ॥",
      "desc": {
        "en": "Culmination of Durga Puja and Navratri celebrating Goddess Durga's victory over Mahishasura and Lord Rama's triumph over Ravana. Observed with Sindoor Khela, Shastra Puja & Bijoya greetings.",
        "bn": "মা দুর্গার দেবীবরণ, সিঁদুর খেলা, বিসর্জন এবং বিজয়া দশমীর প্রীতি কোলাকুলি ও গুরুজন প্রণামের মহোৎসব।",
        "hi": "भगवान श्री राम की रावण पर विजय, अपराजिता व शस्त्र पूजन, सिंदूर खेला और बड़ों से विजया का आशीर्वाद लेने का महापर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aparajita Puja & Shami tree worship in Aparahna",
          "Married women perform Sindoor Khela before Visarjan",
          "Seek elders' blessings (Pronam) & exchange sweets",
          "Burn symbolic effigies of ego (Ravana Dahan)"
        ],
        "bn": [
          "অপরাহ্নে অপরাজিতা দেবী পূজা ও দর্পণ বিসর্জন",
          "দেবীবরণ ও সিঁদুর খেলা",
          "গুরুজনদের প্রণাম ও ছোটদের স্নেহাশীষ",
          "বিজয়ার কোলাকুলি ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "अपराह्न में शस्त्र व अपराजिता देवी पूजन",
          "सिंदूर खेला व मां की विदाई",
          "शमी पत्र धारण व बड़ों का चरण स्पर्श",
          "रावण दहन कर असत्य पर सत्य की विजय स्मरण"
        ]
      }
    },
    {
      "id": "maha-navami",
      "name": {
        "en": "Durga Puja Maha Navami (Homa & Yajna)",
        "bn": "শারদীয়া মহানবমী ও মহাযজ্ঞ",
        "hi": "दुर्गा महानवमी व हवन"
      },
      "dateStr": "2027-10-09",
      "date": {
        "en": "October 9, 2027",
        "bn": "৯ অক্টোবর, ২০২৭",
        "hi": "९ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Navami",
        "bn": "আশ্বিন শুক্লা মহানবমী",
        "hi": "अश्विन शुक्ल नवमी"
      },
      "tithi_window": "6:28 AM – 9:02 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Maha Homa & Yajna",
        "bn": "মহানবমী যজ্ঞ",
        "hi": "महानवमी"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 5:30 AM – 8:30 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:30 AM – 8:30 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:30 AM – 8:30 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mars & Ketu Fire Purification: Perform or attend Navami Homa with pure cow ghee, sesame & Bilva wood; honor young girls with sweets.",
        "bn": "মঙ্গল ও কেতু শুদ্ধি: মহানবমীর হোমযজ্ঞে বেলকাঠ-ঘি-তিল আহুতি এবং কুমারী কন্যাদের মিষ্টি ও বস্ত্র দান কর্মবাধা কাটায়।",
        "hi": "मंगल व केतु शुद्धि: महानवमी हवन में गाय का घी, तिल व बेल समिधा अर्पित कर कन्या पूजन करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमस्ते शरण्ये शिवे सानुकम्पे नमस्ते जगद्व्यापिके विश्वरूपे ॥",
      "desc": {
        "en": "Ninth day of Shakti worship featuring Maha Navami Pushpanjali, Kanya Pujan (for Siddhidatri Maa), and the grand sacred Homa (fire sacrifice).",
        "bn": "শারদীয়া দুর্গোৎসবের নবমী তিথি — প্রভাতে মহানবমী পূজা, কুমারী/কন্যা পূজন, ১০৮ বলিদান-হোমযজ্ঞ ও সন্ধ্যায় আরতি।",
        "hi": "मां सिद्धिदात्री की आराधना का पावन महानवमी पर्व। प्रातः कन्या पूजन, चंडी हवन (महायज्ञ) एवं भव्य आरती।"
      },
      "rituals": {
        "en": [
          "Perform Maha Navami Pushpanjali & Devi Stuti",
          "Conduct Kanya Pujan (honoring nine girls)",
          "Offer Purnahuti in sacred Maha Navami Homa"
        ],
        "bn": [
          "প্রভাতে মহানবমীর বিহিত পূজা ও পুষ্পাঞ্জলি",
          "বেলকাঠ ও শুদ্ধ ঘিতে হোম-যজ্ঞ ও পূর্ণাহুতি",
          "নবমীর মহাভোগ ও সন্ধ্যায় আরতি"
        ],
        "hi": [
          "महानवमी विशेष पूजन व पुष्पांजलि",
          "नौ कन्याओं का पूजन व भोज",
          "हवन में पूर्णाहुति व महाआरती"
        ]
      }
    },
    {
      "id": "kojagari-lakshmi-puja",
      "name": {
        "en": "Kojagari Lakshmi Puja & Sharad Purnima",
        "bn": "কোজাগরী লক্ষ্মীপূজা (শারদ পূর্ণিমা)",
        "hi": "शरद पूर्णिमा (कोजागरी लक्ष्मी पूजा)"
      },
      "dateStr": "2027-10-14",
      "date": {
        "en": "October 14, 2027",
        "bn": "১৪ অক্টোবর, ২০২৭",
        "hi": "१४ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Ashvina Purnima (Midnight Vigil)",
        "bn": "আশ্বিন কোজাগরী পূর্ণিমা",
        "hi": "अश्विन शरद पूर्णिमा"
      },
      "tithi_window": "6:49 PM – 7:17 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wealth & Moon Nectar",
        "bn": "ধনলক্ষ্মী পূজা",
        "hi": "अमृत वर्षा"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Nishita Kaal: 10:58 PM – 11:46 PM",
        "bn": "নিশীথ কাল পূজা: 10:58 PM – 11:46 PM",
        "hi": "निशीथ काल पूजा: 10:58 PM – 11:46 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Revati",
        "bn": "রেবতী",
        "hi": "रेवती"
      },
      "nakshatra_index": 26,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Lakshmi Siddhi (Sutra #56): Place cow-milk Kheer under moonlight in a silver/clean vessel and eat next morning for vitality.",
        "bn": "চন্দ্র-লক্ষ্মী যোগ (সূত্র #৫৬): খোলা আকাশের নিচে চন্দ্রালোকে পায়েস রেখে পরদিন গ্রহণ করলে চন্দ্রদোষ নাশ ও স্বাস্থ্য-ধন বৃদ্ধি হয়।",
        "hi": "चंद्र-लक्ष्मी उपाय (सूत्र #56): चांदनी रात में खुले आकाश के नीचे खीर रखकर प्रातः प्रसाद ग्रहण करने से आरोग्य व धन बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॐ महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Sacred full moon night of Goddess Mahalakshmi ('Ko Jagarti? — Who stays awake?'). Moon showers 16 kalas of healing nectar onto kheer placed beneath open moonlight.",
        "bn": "বাঙালির ঘরে ঘরে কোজাগরী মা লক্ষ্মীর আরাধনা ও আলপনা। শাস্ত্রমতে আজ ১৬ কলায় পূর্ণ চন্দ্রের অমৃতকণা বর্ষিত হয়।",
        "hi": "मां महालक्ष्मी के रात्रि जागरण की कोजागरी पूर्णिमा। सोलह कलाओं से युक्त चंद्रमा की चांदनी में खीर रखने से आरोग्य व अमृत कृपा मिलती है।"
      },
      "rituals": {
        "en": [
          "Draw rice-flour Alpona & Lakshmi footprints at doorway",
          "Worship Goddess Lakshmi at Nishita / evening with Kauri & owl emblem",
          "Offer coconut laddoo (Narkel Naru), paddy stalks & Kheer",
          "Leave Kheer under open moonlight"
        ],
        "bn": [
          "দরজায় চালের গুঁড়োর আলপনা ও লক্ষ্মীর পদচিহ্ন অঙ্কন",
          "প্রদোষ ও নিশীথে লক্ষ্মী পাঁচালী পাঠ ও পূজা",
          "নারকেল নাড়ু, খই, মুড়কি ও পায়েস ভোগ",
          "চন্দ্রালোকে পায়েস স্থাপন"
        ],
        "hi": [
          "प्रवेश द्वार पर स्वास्तिक व मां लक्ष्मी के पदचिह्न बनाएं",
          "रात्रि में महालक्ष्मी स्तोत्र व कनकधारा पाठ",
          "चांदनी में गाय के दूध की खीर रखें",
          "रात्रि जागरण कर दीप दान करें"
        ]
      }
    },
    {
      "id": "karwa-chauth",
      "name": {
        "en": "Karwa Chauth",
        "bn": "করবা চৌথ ব্রত",
        "hi": "करवा चौथ व्रत"
      },
      "dateStr": "2027-10-18",
      "date": {
        "en": "October 18, 2027",
        "bn": "১৮ অক্টোবর, ২০২৭",
        "hi": "१८ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Krishna Chaturthi (Chandrodaya)",
        "bn": "কৃষ্ণা চতুর্থী (চন্দ্রোদয়)",
        "hi": "कार्तिक कृष्ण चतुर्थी (चंद्रोदय)"
      },
      "tithi_window": "5:52 PM – 4:42 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Marital Harmony",
        "bn": "দাম্পত্য ব্রত",
        "hi": "अखंड सौभाग्य"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Puja: 5:09 PM – 6:39 PM · Moonrise: 6:58 PM",
        "bn": "সন্ধ্যা পূজা: 5:09 PM – 6:39 PM · চন্দ্রোদয়: 6:58 PM",
        "hi": "पूजा: 5:09 PM – 6:39 PM · चंद्रोदय: 6:58 PM"
      },
      "parana": {
        "en": "Moonrise (Arghya): 6:58 PM",
        "bn": "চন্দ্রোদয় ও অর্ঘ্য: 6:58 PM",
        "hi": "चंद्रोदय व अर्घ्य: 6:58 PM"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Krittika",
        "bn": "কৃত্তিকা",
        "hi": "कृत्तिका"
      },
      "nakshatra_index": 2,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Venus & Moon Harmony: Offer Arghya to rising Moon through sieve with raw milk & white flowers for relationship harmony.",
        "bn": "শুক্র ও চন্দ্র মঙ্গল: চন্দ্রোদয়ের পর চালুনি ও কাঁচা দুধের অর্ঘ্যে দাম্পত্য সম্পর্ক মধুর ও স্থায়ী হয়।",
        "hi": "शुक्र व चंद्र बल: चंद्रोदय पर चलनी से चंद्र दर्शन कर कच्चे दूध से अर्घ्य देने से दांपत्य प्रेम प्रगाढ़ होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमः शिवायै शर्वाण्यै सौभाग्यं सन्ततिं शुभाम् । प्रयच्छ भक्तियुक्तानां नारीणां हरवल्लभे ॥",
      "desc": {
        "en": "Sacred Nirjala fast observed by married women from sunrise until Moonrise for spouse's longevity, marital bliss, and Goddess Chauth Mata / Shiva-Parvati blessings.",
        "bn": "দাম্পত্য কল্যাণ ও স্বামীর দীর্ঘায়ু কামনায় চন্দ্রোদয় পর্যন্ত নির্জলা উপবাস ও সন্ধ্যায় চন্দ্রকে অর্ঘ্য দানের পবিত্র ব্রত।",
        "hi": "पति की दीर्घायु और अखंड सौभाग्य के लिए सूर्योदय से चंद्रोदय तक निर्जला व्रत एवं चंद्रमा को अर्घ्य देने का पावन पर्व।"
      },
      "rituals": {
        "en": [
          "Take dawn Sargi meal before sunrise",
          "Listen to Karwa Chauth Vrat Katha in afternoon",
          "Break fast only after local Moonrise sight & Arghya",
          "Seek spouse & elders' blessings"
        ],
        "bn": [
          "সূর্যোদয়ের পূর্বে সরগী গ্রহণ করে নির্জলা সংকল্প",
          "বিকেলে করবা চৌথ ব্রতকথা শ্রবণ",
          "স্থানীয় চন্দ্রোদয়ের পর চন্দ্রার্ঘ্য দিয়ে উপবাস ভঙ্গ",
          "গুরুজনদের প্রণাম"
        ],
        "hi": [
          "सूर्योदय पूर्व सरगी ग्रहण कर व्रत संकल्प",
          "सायंकाल करवा चौथ व्रत कथा का श्रवण",
          "स्थानीय चंद्रोदय उपरांत अर्घ्य देकर व्रत खोलें",
          "बड़ों के चरण स्पर्श कर आशीर्वाद लें"
        ]
      }
    },
    {
      "id": "dhanteras",
      "name": {
        "en": "Dhanteras (Dhanvantari Trayodashi)",
        "bn": "ধনতেরাস (ধন্বন্তরি ত্রয়োদশী)",
        "hi": "धनतेरस (धन्वंतरि जयंती)"
      },
      "dateStr": "2027-10-27",
      "date": {
        "en": "October 27, 2027",
        "bn": "২৭ অক্টোবর, ২০২৭",
        "hi": "२७ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Krishna Trayodashi (Pradosh)",
        "bn": "কৃষ্ণা ত্রয়োদশী (প্রদোষ কাল)",
        "hi": "कार्तिक कृष्ण त्रयोदशी (प्रदोष)"
      },
      "tithi_window": "1:04 AM – 10:50 PM",
      "category": "major",
      "badge": {
        "en": "Health & Wealth",
        "bn": "ধন ও আরোগ্য",
        "hi": "धन एवं आरोग्य"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 5:02 PM – 7:26 PM",
        "bn": "প্রদোষ কাল পূজা: 5:02 PM – 7:26 PM",
        "hi": "प्रदोष काल पूजा: 5:02 PM – 7:26 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Health & Wealth Protection (Lal Kitab): Light 4-wick mustard-oil Yama Deepam outside doorway facing South in Pradosh Kaal.",
        "bn": "আরোগ্য ও অর্থ রক্ষা: প্রদোষ কালে ঘরের বাইরে দক্ষিণমুখী চৌমুখী প্রদীপ (যমদীপ) জ্বালিয়ে ধনে বীজ ও ধাতু ক্রয় করুন।",
        "hi": "आरोग्य व धन रक्षा: प्रदोष काल में मुख्य द्वार के बाहर दक्षिणमुखी चौमुखी यम दीपक प्रज्वलित करें व साबुत धनिया खरीदें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते महासुदर्शनाय वासुदेवाय धन्वन्तरये ॥",
      "desc": {
        "en": "Commencement of the 5-day Deepavali festival honoring Lord Dhanvantari (God of Ayurveda), Kubera, and Yama Deepam for health and prosperity.",
        "bn": "দীপাবলি পঞ্চোৎসবের প্রথম দিন — আয়ুর্বেদের জনক ভগবান ধন্বন্তরি ও কুবেরের পূজা, স্বর্ণ-রৌপ্য-পাত্র ক্রয় এবং দক্ষিণমুখী যমদীপ দান।",
        "hi": "पंचदिवसीय दीपोत्सव का प्रथम दिन — आरोग्य देवता भगवान धन्वंतरि व कुबेर जी का पूजन, शुभ धातु क्रय व यम दीपदान।"
      },
      "rituals": {
        "en": [
          "Perform Dhanvantari & Kubera Puja during Pradosh Kaal",
          "Purchase brass/silver utensil, gold, or coriander seeds",
          "Light South-facing 4-wick Yama Deepam outdoors",
          "Prepare clean home entrance for Diwali"
        ],
        "bn": [
          "প্রদোষ কালে ধন্বন্তরি, লক্ষ্মী ও কুবেরের পূজা",
          "পিতল/রুপোর পাত্র, স্বর্ণ বা গোটা ধনে ক্রয়",
          "সন্ধ্যায় বাইরে দক্ষিণমুখী যমপ্রদীপ প্রজ্জ্বলন",
          "ঘর আলোকসজ্জার প্রস্তুতি"
        ],
        "hi": [
          "प्रदोष काल में धन्वंतरि व कुबेर पूजन",
          "सोना-चांदी, पीतल के बर्तन या धनिया क्रय करें",
          "दक्षिण दिशा की ओर यम दीपदान करें",
          "दीपोत्सव की स्वच्छता व सजावट"
        ]
      }
    },
    {
      "id": "kali-puja",
      "name": {
        "en": "Shyama Kali Puja (Nishita Kaal)",
        "bn": "শ্রীশ্রী শ্যামা কালীপূজা (নিশীথ কাল)",
        "hi": "श्यामा काली पूजा (निशीथ काल)"
      },
      "dateStr": "2027-10-28",
      "date": {
        "en": "October 28, 2027",
        "bn": "২৮ অক্টোবর, ২০২৭",
        "hi": "२८ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Amavasya Nishita Kaal (Shyama Puja)",
        "bn": "অমাবস্যা নিশীথ কাল (শ্যামা পূজা)",
        "hi": "अमावस्या निशीथ काल (काली पूजा)"
      },
      "tithi_window": "8:48 PM – 7:06 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Shyama Puja",
        "bn": "শ্যামা কালীপূজা",
        "hi": "निशीथ काली"
      },
      "accentColor": "#7C3AED",
      "muhurat": {
        "en": "Nishita Kaal: 10:56 PM – 11:44 PM",
        "bn": "নিশীথ কাল পূজা: 10:56 PM – 11:44 PM",
        "hi": "निशीथ काल पूजा: 10:56 PM – 11:44 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Shani & Fear Removal (Lal Kitab): Offer 108 red hibiscus garland & mustard-oil lamp in Nishita Kaal; recite Kali Kavach.",
        "bn": "রাহু-শনি ও অশুভ নাশ: নিশীথ কালে ১০৮ রক্তজবার মালা ও সর্ষের তেলের প্রদীপ নিবেদন করে কালী কবচ পাঠ করুন।",
        "hi": "राहु-शनि व भय मुक्ति: निशीथ काल में मां काली को लाल गुड़हल की माला व सरसों के तेल का दीप अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ क्रीं कालिकायै नमः । जयन्ती मङ्गला काली भद्रकाली कपालिनी ॥",
      "desc": {
        "en": "Revered Bengali & Tantrik worship of Dakshina Kali performed strictly in midnight Nishita Kaal when Amavasya prevails at midnight, destroying fear, Rahu-Shani affliction, and darkness.",
        "bn": "বাঙালির অন্যতম শ্রেষ্ঠ মহোৎসব — অমাবস্যার নিশীথ কালে মা শ্যামা কালীর মহাপূজা, ১০৮ প্রদীপ ও রক্তজবা অর্পণ, চণ্ডীপাঠ ও অঞ্জলি।",
        "hi": "बंगाल व तंत्र परंपरा की पावन निशीथ काली पूजा। अमावस्या की अर्धरात्रि में मां दक्षिणा काली की अर्चना राहु-शनि व सर्वबाधा का नाश करती है।"
      },
      "rituals": {
        "en": [
          "Fast during daytime & purify puja altar",
          "Worship Dakshina Kali strictly in midnight Nishita Kaal",
          "Offer red hibiscus flowers, sweets & lotus",
          "Chant Kali Sahasranama or Adya Stotram"
        ],
        "bn": [
          "দিনের বেলা উপবাস ও নিশীথে মহাপূজার সংকল্প",
          "রক্তজবা মালা, বেলপাতা ও কারণ/পঞ্চমকার ভোগ অর্পণ",
          "চৌদ্দ শাক ও চৌদ্দ প্রদীপ (ভূত চতুর্দশী পূর্বদিন) পালন",
          "নিশীথে পুষ্পাঞ্জলি ও আরতি"
        ],
        "hi": [
          "दिन में उपवास व रात्रि निशीथ काल में महापूजा",
          "लाल गुड़हल की माला व नैवेद्य अर्पण",
          "काली सहस्रनाम व स्तोत्र पाठ",
          "अर्धरात्रि आरती व प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "diwali",
      "name": {
        "en": "Diwali (Lakshmi-Ganesha Puja)",
        "bn": "দীপাবলি ও মহালক্ষ্মী পূজা",
        "hi": "दीपावली (महालक्ष्मी पूजन)"
      },
      "dateStr": "2027-10-29",
      "date": {
        "en": "October 29, 2027",
        "bn": "২৯ অক্টোবর, ২০২৭",
        "hi": "२९ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Kartika Amavasya (Pradosh Kaal)",
        "bn": "কার্তিক অমাবস্যা (প্রদোষ কাল)",
        "hi": "कार्तिक अमावस्या (प्रदोष काल)"
      },
      "tithi_window": "8:48 PM – 7:06 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Festival of Lights",
        "bn": "আলোর মহোৎসব",
        "hi": "दीपोत्सव"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 5:01 PM – 7:06 PM",
        "bn": "প্রদোষ কাল পূজা: 5:01 PM – 7:06 PM",
        "hi": "प्रदोष काल पूजा: 5:01 PM – 7:06 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Swati",
        "bn": "স্বাতী",
        "hi": "स्वाति"
      },
      "nakshatra_index": 14,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Sarva-Graha Illumination (Siddh Sutra): Light earthen ghee/mustard diyas in every corner and keep a clay piggy bank in the West direction.",
        "bn": "সর্বগ্রহ ও লক্ষ্মী কৃপা: প্রতিটি ঘরে ঘিয়ের প্রদীপ ও পশ্চিম কোণে মাটির ভাঁড়ে সঞ্চয় স্থাপন করলে অর্থ-স্থায়িত্ব বাড়ে।",
        "hi": "लक्ष्मी-गणेश सिद्धि: घर के हर कोने में घी/तिल के दीपक जलाएं तथा पश्चिम दिशा में मिट्टी की गुल्लक में धन संचय प्रारंभ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ तमसो मा ज्योतिर्गमय । ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॥",
      "desc": {
        "en": "Grand Festival of Lights celebrating Lord Rama's return to Ayodhya and Pradosh Kaal Lakshmi-Ganesha-Kuber Puja for auspicious wealth and wisdom.",
        "bn": "তমসো মা জ্যোতির্গময় — প্রদোষ কালে মা মহালক্ষ্মী, গণেশ ও কুবের পূজা এবং গৃহ জুড়ে সারিবদ্ধ দীপাবলির প্রদীপ প্রজ্বলন।",
        "hi": "श्री राम के अयोध्या आगमन का महापर्व। प्रदोष व स्थिर लग्न में महालक्ष्मी, गणेश व कुबेर पूजन तथा संपूर्ण घर का दीप-अलंकृतीकरण।"
      },
      "rituals": {
        "en": [
          "Illuminate residence with rows of earthen oil/ghee Diyas",
          "Perform Lakshmi-Ganesha-Kuber Puja in Pradosh Kaal",
          "Recite Shri Suktam & Kanakadhara Stotram",
          "Draw door rangoli/Alpona & share sweets"
        ],
        "bn": [
          "ঘরের সর্বত্র সারি সারি মাটির প্রদীপ প্রজ্বলন",
          "প্রদোষে অলক্ষ্মী বিদায় ও লক্ষ্মী-গণেশ পূজা",
          "শ্রীসূক্ত ও লক্ষ্মী পাঁচালি পাঠ",
          "দরজায় আলপনা ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "प्रदोष व स्थिर लग्न में लक्ष्मी-गणेश-कुबेर पूजन",
          "घर के प्रत्येक कोने में मिट्टी के दीपक प्रज्वलित करें",
          "द्वार पर शुभ लाभ, स्वास्तिक व रंगोली सजाएं",
          "श्री सूक्त व आरती उपरांत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "bhai-dooj",
      "name": {
        "en": "Bhai Dooj (Bhai Phonta / Yama Dwitiya)",
        "bn": "ভাইফোঁটা (ভ্রাতৃদ্বিতীয়া)",
        "hi": "भाई दूज (यम द्वितीया)"
      },
      "dateStr": "2027-10-31",
      "date": {
        "en": "October 31, 2027",
        "bn": "৩১ অক্টোবর, ২০২৭",
        "hi": "३१ अक्टूबर २०२७"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Kartika Shukla Dwitiya",
        "bn": "কার্তিক শুক্লা ভ্রাতৃদ্বিতীয়া",
        "hi": "कार्तिक शुक्ल द्वितीया"
      },
      "tithi_window": "5:52 PM – 5:13 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sibling Grace",
        "bn": "ভ্রাতৃদ্বিতীয়া",
        "hi": "भ्रातृ स्नेह"
      },
      "accentColor": "#0EA5E9",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:28 PM – 2:44 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:28 PM – 2:44 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:28 PM – 2:44 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Anuradha",
        "bn": "অনুরাধা",
        "hi": "अनुराधा"
      },
      "nakshatra_index": 16,
      "moon_rashi_index": 7,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Yama & Mars Shield: Apply white sandalwood + kajal/curd Phonta in Aparahna and exchange gifts harmoniously.",
        "bn": "দীর্ঘায়ু ও ভ্রাতৃ-মঙ্গল: অপরাহ্নে শ্বেতচন্দন, দই ও কাজলের ফোঁটা দিয়ে প্রীতি-উপহার বিনিময় করুন।",
        "hi": "यम-यमुना कृपा: अपराह्न मुहूर्त में चंदन-रोली तिलक कर मिष्ठान्न व उपहार आदान-प्रदान करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা ॥",
      "desc": {
        "en": "Sacred day honoring brother-sister love and Yama-Yamuna's blessing. Sisters apply sandalwood/kajal/yogurt tilak (Phonta) praying for their brothers' immortality.",
        "bn": "ভাইয়ের দীর্ঘায়ু কামনায় বোনদের চন্দন-দই-কাজলের ফোঁটা দান ('ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা') ও আনন্দভোজ।",
        "hi": "यम और यमुना के स्नेह से जुड़ा पावन भ्रातृद्वितीया पर्व। बहनें भाई के मस्तक पर रोली-अक्षत का तिलक कर दीर्घायु की प्रार्थना करती हैं।"
      },
      "rituals": {
        "en": [
          "Perform Bhai Phonta / Tikka ritual during Aparahna",
          "Place paddy, Durva & diya around brother's seat",
          "Apply sandalwood, yogurt & kajal tilak",
          "Serve festive lunch & exchange heartfelt gifts"
        ],
        "bn": [
          "অপরাহ্নে আসনে ধান-দূর্বা, শঙ্খ ও প্রদীপ স্থাপন",
          "চন্দন, দই ও কাজল দিয়ে ভাইয়ের কপালে ফোঁটা",
          "ভাই ও বোনদের প্রীতি-উপহার বিনিময়",
          "মধ্যাহ্নভোজ ও মিষ্টিমুখ"
        ],
        "hi": [
          "अपराह्न में भाई को आसन पर बैठाकर आरती व तिलक करें",
          "रोली, अक्षत व गोला भेंट करें",
          "मिष्ठान्न खिलाकर दीर्घायु की कामना करें",
          "स्नेहपूर्ण उपहार दें"
        ]
      }
    },
    {
      "id": "chhath-puja",
      "name": {
        "en": "Chhath Puja (Surya Shashthi)",
        "bn": "ছট পূজা (সূর্য ষষ্ঠী)",
        "hi": "छठ पूजा (सूर्य षष्ठी)"
      },
      "dateStr": "2027-11-04",
      "date": {
        "en": "November 4, 2027",
        "bn": "৪ নভেম্বর, ২০২৭",
        "hi": "४ नवंबर २०२७"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Kartika Shukla Shashthi",
        "bn": "কার্তিক শুক্লা ষষ্ঠী",
        "hi": "कार्तिक शुक्ल षष्ठी"
      },
      "tithi_window": "7:32 PM – 9:38 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Sun God Worship",
        "bn": "সূর্যদেব ও ছটী মাইয়া",
        "hi": "महापर्व छठ"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sandhya Arghya: 4:57 PM | Usha Arghya (Next Day): 5:42 AM",
        "bn": "সন্ধ্যা অর্ঘ্য: 4:57 PM | ঊষা অর্ঘ্য (পরদিন): 5:42 AM",
        "hi": "संध्या अर्घ्य: 4:57 PM | उषा अर्घ्य (अगले दिन): 5:42 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya, Health & Progeny Blessing (Sutra): Offer raw cow milk + water Arghya standing in river/pond facing Sun cleanly.",
        "bn": "সূর্য, স্বাস্থ্য ও সন্তান মঙ্গল: সূর্যকে কাঁচা দুধ ও জলের অর্ঘ্য নিবেদন করলে নেত্র, অস্থি ও সন্তান-ভাগ্য সুদৃঢ় হয়।",
        "hi": "सूर्य, स्वास्थ्य व संतान कृपा: जल में खड़े होकर सूर्य को कच्चे दूध व जल का अर्घ्य देने से आरोग्य व संतान सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ एहि सूर्य सहस्त्रांशो तेजोराशे जगत्पते । अनुकम्पय मां भक्त्या गृहाणार्घ्यं दिवाकर ॥",
      "desc": {
        "en": "Four-day Vedic mahaparva dedicated to Surya Bhagavan and Chhathi Maiya featuring 36-hour Nirjala fast and Arghya to both setting and next morning's rising Sun.",
        "bn": "প্রত্যক্ষ দেবতা সূর্য ও ছটী মাইয়ার চার দিনের মহাব্রত — নহায়-খায়, খরনা, অস্তগামী সূর্যকে সন্ধ্যা অর্ঘ্য ও পরদিন প্রভাতে উদীয়মান সূর্যকে ঊষা অর্ঘ্য।",
        "hi": "प्रत्यक्ष देव भगवान सूर्य व छठी मइया की उपासना का चार दिवसीय महापर्व — नहाय-खाय, खरना, सायंकालीन अर्घ्य एवं उषा अर्घ्य।"
      },
      "rituals": {
        "en": [
          "Four-day austerity: Nahay-Khay, Kharna, Sandhya & Usha Arghya",
          "Prepare pure Thekua in ghee & jaggery on clean stove",
          "Arrange seasonal fruits & sugarcane in bamboo Soop",
          "Offer Arghya to setting & next morning's rising Sun"
        ],
        "bn": [
          "চার দিনের সংযম: নহায়-খায়, খরনা, সন্ধ্যা অর্ঘ্য ও ঊষা অর্ঘ্য",
          "শুদ্ধ ঘি ও গুড়ে পবিত্র ঠেকুয়া প্রসাদ",
          "বাঁশের ডালা ও কুলোয় ফল, আখ ও প্রদীপ সাজানো",
          "জলে দাঁড়িয়ে অস্ত ও উদয়কালীন সূর্যার্ঘ্য"
        ],
        "hi": [
          "चार दिवसीय व्रत: नहाय-खाय, खरना, संध्या व उषा अर्घ्य",
          "शुद्ध घी व गुड़ से पवित्र ठेकुआ प्रसाद निर्माण",
          "बांस के सूप व दउरा में फल व गन्ना सजाएं",
          "अस्ताचल व उदीयमान सूर्य को अर्घ्य"
        ]
      }
    },
    {
      "id": "devutthana-ekadashi",
      "name": {
        "en": "Devutthana (Prabodhini) Ekadashi & Tulsi Vivah",
        "bn": "দেবউত্থান একাদশী ও তুলসী বিবাহ",
        "hi": "देवउठनी एकादशी एवं तुलसी विवाह"
      },
      "dateStr": "2027-11-10",
      "date": {
        "en": "November 10, 2027",
        "bn": "১০ নভেম্বর, ২০২৭",
        "hi": "१० नवंबर २०२७"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Kartika Shukla Ekadashi",
        "bn": "কার্তিক শুক্লা একাদশী",
        "hi": "कार्तिक शुक्ल एकादशी"
      },
      "tithi_window": "7:35 AM – 9:11 AM (+1d)",
      "category": "ekadashi",
      "badge": {
        "en": "Auspicious Awakened",
        "bn": "মহা একাদশী",
        "hi": "तुलसी विवाह"
      },
      "accentColor": "#10B981",
      "muhurat": {
        "en": "Puja Window: 5:45 AM – 7:45 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 5:45 AM – 7:45 AM",
        "hi": "प्रातः पूजा मुहूर्त: 5:45 AM – 7:45 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 5:46 AM – 8:07 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 5:46 AM – 8:07 AM",
        "hi": "द्वादशी पारण (अगले दिन): 5:46 AM – 8:07 AM"
      },
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Vishnu & Marital Harmony: Light ghee lamp beneath Tulsi plant in evening and break fast in next morning's Parana window.",
        "bn": "বিষ্ণু ও দাম্পত্য মঙ্গল: সন্ধ্যায় তুলসী তলায় ঘিয়ের প্রদীপ জ্বালিয়ে পরদিন নির্দিষ্ট দ্বাদশী পারণ সময়ে ব্রত ভঙ্গ করুন।",
        "hi": "विष्णु व दांपत्य कृपा: संध्या में तुलसी जी के समक्ष घी का दीपक जलाकर अगले दिन शुभ पारण काल में व्रत खोलें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ उत्तिष्ठोत्तिष्ठ गोविन्द त्यज निद्रां जगत्पते । त्वयि सुप्ते जगत्सुप्तमुत्थिते चोत्थितं जगत् ॥",
      "desc": {
        "en": "Lord Vishnu awakens from Chaturmas cosmic slumber. Devotees perform Tulsi Vivah with Lord Shaligram, unlocking auspicious marriage & Griha Pravesh muhurats.",
        "bn": "চাতুর্মাস্যের পর শ্রীশ্রী হরির যোগনিদ্রা ভঙ্গ। তুলসী মঞ্চে শালগ্রাম শিলার সাথে তুলসী দেবীর বিবাহ ও শুভ মাঙ্গলিক কাজের সূচনা।",
        "hi": "चार माह के चातुर्मास पश्चात भगवान विष्णु का जागरण। तुलसी-शालिग्राम विवाह तथा सभी मांगलिक विवाह मुहूर्तों का पुनरारंभ।"
      },
      "rituals": {
        "en": [
          "Wake Lord Vishnu chanting awakening shlokas & blowing conch",
          "Solemnize Tulsi–Shaligram wedding",
          "Offer sugarcane, Ber & seasonal produce",
          "Observe grain-free fast & break at Parana time"
        ],
        "bn": [
          "শঙ্খ ও ঘণ্টা বাজিয়ে নারায়ণের জাগরণ বন্দনা",
          "তুলসী মঞ্চ সাজিয়ে শালগ্রাম-তুলসী বিবাহ",
          "আখ, পানিফল ও ফলমূল নিবেদন",
          "অন্ন-বর্জিত উপবাস ও পরদিন পারণ"
        ],
        "hi": [
          "शंख-घंटा ध्वनि से श्रीहरि का जागरण",
          "तुलसी-शालिग्राम मंगल विवाह",
          "गन्ना, सिंघाड़ा व आंवला अर्पण",
          "अन्न त्याग व्रत व पारण समय में फलाहार समाप्त"
        ]
      }
    },
    {
      "id": "gita-jayanti",
      "name": {
        "en": "Gita Jayanti (Mokshada Ekadashi)",
        "bn": "গীতা জয়ন্তী (মোক্ষদা একাদশী)",
        "hi": "गीता जयंती (मोक्षदा एकादशी)"
      },
      "dateStr": "2027-12-09",
      "date": {
        "en": "December 9, 2027",
        "bn": "৯ ডিসেম্বর, ২০২৭",
        "hi": "९ दिसंबर २०२७"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Margashirsha Shukla Ekadashi",
        "bn": "অগ্রহায়ণ (মার্গশীর্ষ) শুক্লা একাদশী",
        "hi": "मार्गशीर्ष शुक्ल एकादशी"
      },
      "tithi_window": "2:59 AM – 3:20 AM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Eternal Wisdom",
        "bn": "গীতা জয়ন্তী",
        "hi": "गीता ज्ञान"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Puja Window: 6:04 AM – 8:04 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 6:04 AM – 8:04 AM",
        "hi": "प्रातः पूजा मुहूर्त: 6:04 AM – 8:04 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 6:05 AM – 8:26 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 6:05 AM – 8:26 AM",
        "hi": "द्वादशी पारण (अगले दिन): 6:05 AM – 8:26 AM"
      },
      "hindu_month": {
        "en": "Margashirsha",
        "bn": "অগ্রহায়ণ",
        "hi": "मार्गशीर्ष"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Revati",
        "bn": "রেবতী",
        "hi": "रेवती"
      },
      "nakshatra_index": 26,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Dharma Clarity: Recite Bhagavad Gita Chapter 12/15 and gift a Gita book to a sincere student.",
        "bn": "ধর্ম ও গুরু-কৃপা: শ্রীমদ্ভগবদ্গীতার দ্বাদশ বা পঞ্চদশ অধ্যায় পাঠ এবং গীতা গ্রন্থ দান মানসিক দ্বন্দ্ব ও পিতৃ-বাধা দূর করে।",
        "hi": "धर्म व ज्ञान बल: श्रीमद्भगवद्गीता के 12वें या 15वें अध्याय का पाठ व पुस्तक भेंट करने से पितृ व निर्णय बाधा दूर होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ यदा यदा हि धर्मस्य ग्लानिर्भवति भारत । अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥",
      "desc": {
        "en": "Sacred anniversary of the Bhagavad Gita revealed by Lord Krishna to Arjuna at Kurukshetra, coinciding with Mokshada Ekadashi.",
        "bn": "কুরুক্ষেত্র রণাঙ্গনে ভগবান শ্রীকৃষ্ণের মুখনিঃসৃত অমর শ্রীমদ্ভগবদ্গীতা উপদেশের শুভ আবির্ভাব তিথি ও মোক্ষদা একাদশী।",
        "hi": "कुरुक्षेत्र में भगवान श्री कृष्ण द्वारा अर्जुन को दिए गए श्रीमद्भगवद्गीता उपदेश का पावन प्राकट्य दिवस एवं मोक्षदा एकादशी व्रत।"
      },
      "rituals": {
        "en": [
          "Worship the sacred Bhagavad Gita with flowers & lamp",
          "Recite all 18 chapters or selected Gita verses",
          "Observe Ekadashi fast for ancestors' liberation",
          "Share copies of the Gita with students"
        ],
        "bn": [
          "পুষ্প-চন্দনে শ্রীমদ্ভগবদ্গীতা গ্রন্থ পূজা",
          "গীতা অধ্যায় পাঠ ও শ্রবণ",
          "একাদশীর অন্নহীন ব্রত পালন ও পরদিন পারণ",
          "ভক্ত ও শিক্ষার্থীদের গীতা উপহার দান"
        ],
        "hi": [
          "गीता ग्रंथ का रोली-चंदन से पूजन",
          "श्रीमद्भगवद्गीता के अध्यायों का सस्वर पाठ",
          "पितरों की शांति हेतु एकादशी उपवास व पारण",
          "विद्यार्थियों को गीता भेंट करें"
        ]
      }
    }
  ],
  "2028": [
    {
      "id": "makar-sankranti",
      "name": {
        "en": "Makar Sankranti (Pongal)",
        "bn": "মকর সংক্রান্তি (পৌষ পার্বণ)",
        "hi": "मकर संक्रांति"
      },
      "dateStr": "2028-01-15",
      "date": {
        "en": "January 15, 2028",
        "bn": "১৫ জানুয়ারি, ২০২৮",
        "hi": "१५ जनवरी २०२८"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Solar Ingress into Capricorn (Uttarayan)",
        "bn": "সূর্যের মকর রাশিতে উত্তরায়ণ প্রবেশ",
        "hi": "सूर्य का मकर राशि में उत्तरायण प्रवेश"
      },
      "tithi_window": "Sankranti: 3:24 AM",
      "category": "major",
      "badge": {
        "en": "Harvest & Solar",
        "bn": "সূর্য সংক্রান্তি",
        "hi": "सौर पर्व"
      },
      "accentColor": "#F59E0B",
      "muhurat": {
        "en": "Punya Kaal: 6:18 AM – 5:12 PM (Ingress 3:24 AM)",
        "bn": "পুণ্যকাল: 6:18 AM – 5:12 PM (সংক্রান্তি 3:24 AM)",
        "hi": "पुण्य काल: 6:18 AM – 5:12 PM (संक्रांति 3:24 AM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Pausha",
        "bn": "পৌষ",
        "hi": "पौष"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Magha",
        "bn": "মঘা",
        "hi": "मघा"
      },
      "nakshatra_index": 9,
      "moon_rashi_index": 4,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Lal Kitab & Sutra Remedy: Offer copper-vessel Surya Arghya with red sandalwood and donate black sesame + jaggery to elders.",
        "bn": "সিদ্ধ সূত্র ও লাল কিতাব উপায়: তামার পাত্রে সূর্যার্ঘ্য ও কালো তিল-গুড় দান সূর্য ও শনি দোষ প্রশমন করে।",
        "hi": "सिद्ध सूत्र व लाल किताब उपाय: तांबे के लोटे से सूर्य अर्घ्य व काले तिल-गुड़ का दान सूर्य-शनि दोष शांत करता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ सूर्याय नमः आदित्याय विद्महे प्रभाकराय धीमहि ॥",
      "desc": {
        "en": "Sacred solar ingress into Makara (Capricorn) marking Uttarayan, the auspicious northern journey of the Sun. Celebrated with holy river dips, charity of sesame (til) & jaggery, and harvest feasts.",
        "bn": "সূর্যদেবের মকর রাশিতে উত্তরায়ণ গমন। পুণ্যস্নান, তিল-গুড় দান, পৌষ পার্বণের নতুন ধানের পিঠেপুলি উৎসব এবং শুভ সূচনা।",
        "hi": "सूर्यदेव का मकर राशि में प्रवेश और उत्तरायण का शुभारंभ। गंगा स्नान, तिल-गुड़ दान और नव अन्न का पावन उत्सव।"
      },
      "rituals": {
        "en": [
          "Holy bath at dawn with sesame seeds in water",
          "Surya Arghya in a copper Kalash facing East",
          "Donate Til, jaggery, khichdi, and warm clothes",
          "Share sesame-jaggery sweets for goodwill"
        ],
        "bn": [
          "প্রাতঃকালে স্নানের জলে কালো তিল মিশিয়ে পুণ্যস্নান",
          "তামার পাত্রে রক্তচন্দন ও লাল ফুল দিয়ে সূর্যার্ঘ্য",
          "তিল, গুড়, খিচুড়ি ও শীতবস্ত্র দান",
          "পৌষ পার্বণের পিঠেপুলি ও তিলকুট ভক্ষণ"
        ],
        "hi": [
          "प्रातः जल में तिल डालकर पवित्र स्नान",
          "तांबे के पात्र में रोली व लाल पुष्प डालकर सूर्य को अर्घ्य",
          "तिल, गुड़, खिचड़ी व ऊनी वस्त्रों का दान",
          "तिल-गुड़ प्रसाद का वितरण"
        ]
      }
    },
    {
      "id": "vasant-panchami",
      "name": {
        "en": "Saraswati Puja (Vasant Panchami)",
        "bn": "সরস্বতী পূজা (বসন্ত পঞ্চমী)",
        "hi": "सरस्वती पूजा (बसंत पंचमी)"
      },
      "dateStr": "2028-01-31",
      "date": {
        "en": "January 31, 2028",
        "bn": "৩১ জানুয়ারি, ২০২৮",
        "hi": "३१ जनवरी २०२८"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Magha Shukla Panchami",
        "bn": "মাঘ শুক্ল পঞ্চমী",
        "hi": "माघ शुक्ल पंचमी"
      },
      "tithi_window": "7:15 AM – 9:28 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wisdom & Arts",
        "bn": "বিদ্যা ও কলা",
        "hi": "विद्या व ज्ञान"
      },
      "accentColor": "#EAB308",
      "muhurat": {
        "en": "Madhyahna Puja: 10:43 AM – 12:56 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:43 AM – 12:56 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:43 AM – 12:56 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Budha & Guru Strength (Sutra): Keep North-East study desk bright & clean; offer yellow flowers for focus and speech clarity.",
        "bn": "বুধ ও বৃহস্পতি বলবর্ধক উপায়: ঈশান কোণে পড়ার টেবিল পরিষ্কার রেখে মা সরস্বতীকে পলাশ ও হলুদ ফুল নিবেদন করুন।",
        "hi": "बुध व गुरु बल उपाय: ईशान कोण में अध्ययन कक्ष स्वच्छ रखकर मां सरस्वती को पीले पुष्प अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ ऐं सरस्वत्यै नमः । या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता ॥",
      "desc": {
        "en": "Adoration of Goddess Saraswati, divine embodiment of wisdom, music, arts, and speech. Marks the arrival of Spring and Vidyarambha (Haathe-khori) for young learners.",
        "bn": "জ্ঞান, বিদ্যা, সুর ও শিল্পের দেবী মা সরস্বতীর মহতী আরাধনা। বসন্ত ঋতুর আবাহন ও শিশুদের বিদ্যারম্ভ বা হাতেখড়ির পুণ্য তিথি।",
        "hi": "विद्या, बुद्धि, वाणी और संगीत की अधिष्ठात्री मां सरस्वती का पावन आविर्भाव दिवस। विद्यारंभ संस्कार और पीले वस्त्र धारण का विधान।"
      },
      "rituals": {
        "en": [
          "Wear yellow or white sattvic garments",
          "Offer marigold, Palash blooms, and Ber fruit",
          "Bless books, pens, and musical instruments at the altar",
          "Initiate Haathe-khori for young children"
        ],
        "bn": [
          "হলুদ বা শ্বেত বসন পরিধান করে মাতৃবন্দনা",
          "পলাশ ফুল, গাঁদা ও কুল ফল নিবেদন করে পুষ্পাঞ্জলি",
          "বই, খাতা, কলম ও বাদ্যযন্ত্র দেবীর চরণে স্থাপন",
          "শিশুদের শুভ হাতেখড়ি অনুষ্ঠান"
        ],
        "hi": [
          "पीले या श्वेत वस्त्र पहनकर देवी सरस्वती का पूजन",
          "पीले गेंदे के पुष्प, पलाश व बेर अर्पित करें",
          "पुस्तकें, कलम व वाद्य यंत्रों का पूजन",
          "बच्चों का विद्यारंभ संस्कार करें"
        ]
      }
    },
    {
      "id": "maha-shivaratri",
      "name": {
        "en": "Maha Shivaratri",
        "bn": "মহা শিবরাত্রি",
        "hi": "महाशिवरात्रि"
      },
      "dateStr": "2028-02-23",
      "date": {
        "en": "February 23, 2028",
        "bn": "২৩ ফেব্রুয়ারি, ২০২৮",
        "hi": "२३ फ़रवरी २०२८"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Krishna Chaturdashi (Nishita Kaal)",
        "bn": "কৃষ্ণ চতুর্দশী (নিশীথ কাল)",
        "hi": "कृष्ण चतुर्दशी (निशीथ काल)"
      },
      "tithi_window": "10:44 AM – 1:27 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Supreme Vrat",
        "bn": "মহাব্রত",
        "hi": "महाव्रत"
      },
      "accentColor": "#6366F1",
      "muhurat": {
        "en": "Nishita Kaal: 11:25 PM – 12:13 AM (+1d)",
        "bn": "নিশীথ কাল পূজা: 11:25 PM – 12:13 AM (+1d)",
        "hi": "निशीथ काल पूजा: 11:25 PM – 12:13 AM (+1d)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon, Rahu & Saturn Shield (Sutra #441): Offer raw milk + water on Shivling with 3-leaf Belpatra and chant Om Namah Shivaya 108x.",
        "bn": "চন্দ্র, রাহু ও শনি শান্তি (সূত্র #৪৪১): শিবলিঙ্গে কাঁচা দুধ-জল ও অখণ্ড বেলপাতা অর্পণ করে ১০৮ বার 'ওঁ নমঃ শিবায়' জপ করুন।",
        "hi": "चंद्र, राहु व शनि शांति (सूत्र #441): शिवलिंग पर कच्चा दूध-जल व अखंड बेलपत्र चढ़ाकर 'ॐ नमः शिवाय' की 1 माला जपें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥",
      "desc": {
        "en": "Cosmic night of Lord Shiva and Mata Parvati's sacred union. Observed with fasting, four-prahara Rudrabhishek, and Maha Mrityunjaya chanting during Nishita Kaal.",
        "bn": "দেবাদিদেব মহাদেব ও মা পার্বতীর দিব্য মিলন রাত্রি। অহোরাত্র উপবাস, চার প্রহরে শিবলিঙ্গে পঞ্চামৃত অভিষেক ও মহামৃত্যুঞ্জয় জপ।",
        "hi": "देवाधिदेव महादेव और माता पार्वती के दिव्य विवाह की परम पावन महारात्रि। निर्जला व्रत, चारों प्रहर रुद्राभिषेक एवं महामृत्युंजय मंत्र जप।"
      },
      "rituals": {
        "en": [
          "Observe Nirjala or Phalahar fast across day and night",
          "Perform 4-Prahara Shivling Abhishek (Milk, Curd, Ghee, Honey, Ganga jal)",
          "Offer unbroken 3-leaf Belpatra and white sandalwood",
          "Chant Maha Mrityunjaya Mantra in Nishita Kaal"
        ],
        "bn": [
          "দিন-রাত্রি নির্জলা বা ফলাহার ব্রত পালন",
          "চার প্রহরে দুধ, দধি, ঘৃত, মধু ও গঙ্গাজলে অভিষেক",
          "অখণ্ড ত্রিপত্র বেলপাতা, ধুতরো ও শ্বেতচন্দন অর্পণ",
          "নিশীথ কালে রুদ্রাভিষেক ও মহামৃত্যুঞ্জয় জপ"
        ],
        "hi": [
          "अहोरात्र निर्जला अथवा फलाहार व्रत का संकल्प",
          "चारों प्रहर शिवलिंग का पंचामृत से अभिषेक",
          "अखंड बिल्वपत्र, भस्म व श्वेत चंदन अर्पण",
          "निशीथ काल में महामृत्युंजय जप व आरती"
        ]
      }
    },
    {
      "id": "holi",
      "name": {
        "en": "Holi & Dol Yatra",
        "bn": "দোলযাত্রা ও হোলি (রঙোৎসব)",
        "hi": "होली एवं धुलेंडी"
      },
      "dateStr": "2028-03-11",
      "date": {
        "en": "March 11, 2028",
        "bn": "১১ মার্চ, ২০২৮",
        "hi": "११ मार्च २०२८"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Phalguna Purnima",
        "bn": "ফাল্গুনী পূর্ণিমা",
        "hi": "फाल्गुन पूर्णिमा"
      },
      "tithi_window": "10:21 AM – 6:36 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Festival of Colors",
        "bn": "রঙের মহোৎসব",
        "hi": "रंगोत्सव"
      },
      "accentColor": "#EC4899",
      "muhurat": {
        "en": "Auspicious Morning: 5:48 AM – 8:48 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:48 AM – 8:48 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:48 AM – 8:48 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2084 · Shaka 1949 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Purva Phalguni",
        "bn": "পূর্বফল্গুনী",
        "hi": "पूर्व फाल्गुनी"
      },
      "nakshatra_index": 10,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Chandra & Mangal Harmony (Siddh Sutra): Light camphor & offer coconut in Holika fire for mental clarity and obstacle removal.",
        "bn": "সিদ্ধ সূত্র উপায়: হোলিকা অগ্নিতে কর্পূর ও নারকেল আহুতি দিয়ে পূর্ণিমার চন্দ্রকে পায়েস অর্পণ করলে মানসিক অস্থিরতা দূর হয়।",
        "hi": "सिद्ध सूत्र उपाय: होलिका अग्नि में कपूर व नारियल अर्पित कर पूर्णिमा की चंद्र-कृपा से मानसिक शांति प्राप्त होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ राधे राधे गोविन्द गोविन्द राधे । वन्दे वृन्दावनचरं वन्दे गोपीमनोहरम् ॥",
      "desc": {
        "en": "Celebration of divine love of Sri Radha-Krishna (Dolotsav), Holika Dahan on the previous evening avoiding Bhadra, and joyous spring colors.",
        "bn": "শ্রীশ্রী রাধাকৃষ্ণের দোলপূর্ণিমা মহোৎসব। অশুভ শক্তির বিনাশে আগের সন্ধ্যায় ভদ্রামুক্ত কালে চাঁচর/হোলিকা দহন ও পরদিন আবির উৎসব।",
        "hi": "भक्त प्रह्लाद की भक्ति की विजय, भद्रा-रहित प्रदोष में होलिका दहन और अगले दिन राधा-कृष्ण का पावन रंगोत्सव।"
      },
      "rituals": {
        "en": [
          "Perform Holika Dahan on the preceding evening outside Bhadra Kaal",
          "Offer first organic Abir at the feet of Sri Radha-Krishna",
          "Play respectfully with herbal colors and flower petals",
          "Share sweets and seek blessings of elders"
        ],
        "bn": [
          "পূর্ব সন্ধ্যায় ভদ্রা কাল এড়িয়ে হোলিকা দহন বা চাঁচর",
          "রাধাকৃষ্ণের চরণে পবিত্র আবির ও দোল নিবেদন",
          "ভেষজ আবির ও ফুলে প্রীতি বিনিময়",
          "মালপোয়া ও মিষ্টি বিতরণ করে গুরুজনদের প্রণাম"
        ],
        "hi": [
          "पूर्व संध्या में भद्रा त्यागकर होलिका दहन पूजन",
          "राधा-कृष्ण को प्रथम अबीर-गुलाल अर्पित करें",
          "हर्बल गुलाल से सौहार्दपूर्ण होली खेलें",
          "गुझिया व ठंडाई का पारंपरिक प्रसाद बांटें"
        ]
      }
    },
    {
      "id": "chaitra-navratri",
      "name": {
        "en": "Chaitra Navratri, Ugadi & Gudi Padwa",
        "bn": "বাসন্তী নবরাত্রি ও হিন্দু নবসংবৎসর",
        "hi": "चैत्र नवरात्रि, गुड़ी पड़वा एवं नवसंवत्सर"
      },
      "dateStr": "2028-03-27",
      "date": {
        "en": "March 27, 2028",
        "bn": "২৭ মার্চ, ২০২৮",
        "hi": "२७ मार्च २०२८"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Pratipada",
        "bn": "চৈত্র শুক্লা প্রতিপদ",
        "hi": "चैत्र शुक्ल प्रतिपदा"
      },
      "tithi_window": "10:01 AM – 11:43 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vedic New Year",
        "bn": "নব সংবৎসর",
        "hi": "नव संवत्सर"
      },
      "accentColor": "#F97316",
      "muhurat": {
        "en": "Auspicious Morning: 5:33 AM – 8:33 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:33 AM – 8:33 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:33 AM – 8:33 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Revati",
        "bn": "রেবতী",
        "hi": "रेवती"
      },
      "nakshatra_index": 26,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Lagna & New Year Sankalp: Consume neem leaves + mishri at dawn (Ugadi/Gudi Padwa) and keep North-East sacred corner lit.",
        "bn": "নববর্ষ উপায়: প্রাতঃকালে নিমপাতা-মিশ্রি গ্রহণ ও ঈশান কোণে ঘটস্থাপন বছরভর আরোগ্য ও সুরক্ষা দেয়।",
        "hi": "नववर्ष उपाय: प्रातः नीम की कोंपलें व मिश्री ग्रहण कर ईशान कोण में घटस्थापना करने से वर्षभर आरोग्य रहता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ प्रथमं शैलपुत्री च द्वितीयं ब्रह्मचारिणी । तृतीयं चन्द्रघण्टेति कूष्माण्डेति चतुर्थकम् ॥",
      "desc": {
        "en": "Dawn of the Hindu Lunisolar New Year (Vikram Samvat & Shaka Samvat) and first day of 9-night Navadurga worship with Kalash Ghatasthapana.",
        "bn": "হিন্দু নব-সংবৎসরের শুভ সূচনা এবং মা দুর্গার নয় রূপের বাসন্তী নবরাত্রি আরাধনা। ঘটস্থাপন ও চণ্ডীপাঠের নয় পবিত্র দিন।",
        "hi": "हिंदू नव संवत्सर (विक्रम संवत) का शुभारंभ एवं शक्ति स्वरूपा मां दुर्गा की घटस्थापना सहित नौ दिवसीय उपासना।"
      },
      "rituals": {
        "en": [
          "Establish Kalash (Ghatasthapana) after morning bath",
          "Light unbroken Akhand Jyoti for 9 nights",
          "Recite Durga Saptashati / Chandi Path daily",
          "Maintain sattvic fasting diet"
        ],
        "bn": [
          "প্রাতঃস্নানের পর ঘটস্থাপন ও নবপত্রিকা পূজা",
          "নয় দিন অখণ্ড প্রদীপ প্রজ্জ্বলন",
          "দৈনিক শ্রীশ্রী চণ্ডীপাঠ ও নবদুর্গা বন্দনা",
          "সাত্ত্বিক নিরামিষ ব্রত পালন"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "नौ दिनों तक अखंड ज्योति प्रज्वलित रखें",
          "प्रतिदिन दुर्गा सप्तशती का पाठ करें",
          "सात्विक फलाहार व्रत रखें"
        ]
      }
    },
    {
      "id": "ram-navami",
      "name": {
        "en": "Sri Ram Navami",
        "bn": "শ্রীরাম নবমী",
        "hi": "श्री राम नवमी"
      },
      "dateStr": "2028-04-03",
      "date": {
        "en": "April 3, 2028",
        "bn": "৩ এপ্রিল, ২০২৮",
        "hi": "३ अप्रैल २०२८"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Navami (Madhyahna)",
        "bn": "চৈত্র শুক্লা নবমী (মধ্যাহ্ন)",
        "hi": "चैत्र शुक्ल नवमी (मध्याह्न)"
      },
      "tithi_window": "12:00 PM – 10:07 AM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Divine Avatar",
        "bn": "অবতার জয়ন্তী",
        "hi": "अवतार जयंती"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Madhyahna Puja: 12:00 PM – 12:54 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 12:00 PM – 12:54 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 12:00 PM – 12:54 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Punarvasu",
        "bn": "পুনর্বসু",
        "hi": "पुनर्वसु"
      },
      "nakshatra_index": 6,
      "moon_rashi_index": 2,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya & Dharma Alignment (Sutra): Recite Sri Rama Raksha Stotra or Sundarkand at noon to stabilize leadership and family peace.",
        "bn": "ধর্ম ও সূর্য বল বৃদ্ধি: মধ্যাহ্নে শ্রীরাম রক্ষা স্তোত্র বা সুন্দরকাণ্ড পাঠ কর্মক্ষেত্রে মর্যাদা ও গৃহে শান্তি আনে।",
        "hi": "सूर्य व धर्म बल उपाय: मध्याह्न में राम रक्षा स्तोत्र या सुंदरकांड पाठ नेतृत्व व पारिवारिक सुख बढ़ाता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ श्री रामचन्द्र कृपालु भजु मन हरण भवभय दारुणम् । नवकञ्ज लोचन कञ्ज मुख करकञ्ज पद कञ्जारुणम् ॥",
      "desc": {
        "en": "Noon birth anniversary of Maryada Purushottam Lord Sri Rama, seventh avatar of Vishnu, marking the auspicious culmination of Chaitra Navratri.",
        "bn": "মর্যাদা পুরুষোত্তম ভগবান শ্রীরামচন্দ্রের অযোধ্যায় মধ্যাহ্নকালে শুভ আবির্ভাব তিথি ও বাসন্তী নবরাত্রির মহাপূর্ণাহুতি।",
        "hi": "मर्यादा पुरुषोत्तम भगवान श्री राम का मध्याह्न काल में प्राकट्य दिवस और चैत्र नवरात्रि हवन-कन्या पूजन।"
      },
      "rituals": {
        "en": [
          "Perform Panchamrit Abhishek of Sri Rama at midday",
          "Recite Rama Raksha Stotra or Sundarkand",
          "Honor 9 young girls in Kanya Pujan",
          "Share Panakam & prasad with devotees"
        ],
        "bn": [
          "মধ্যাহ্নে পঞ্চামৃত ও তুলসীজলে রামলালার অভিষেক",
          "শ্রীরাম রক্ষা স্তোত্র ও সুন্দরকাণ্ড পাঠ",
          "কুমারী পূজা ও অন্নদান",
          "পায়েস ও পঞ্চামৃত প্রসাদ বিতরণ"
        ],
        "hi": [
          "दोपहर 12 बजे पंचामृत अभिषेक व श्रृंगार",
          "राम रक्षा स्तोत्र या सुंदरकांड का पाठ",
          "नौ कन्याओं का पूजन एवं भोजन",
          "पंजीरी व पंचामृत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "hanuman-jayanti",
      "name": {
        "en": "Hanuman Jayanti",
        "bn": "হনুমান জয়ন্তী",
        "hi": "हनुमान जयंती"
      },
      "dateStr": "2028-04-09",
      "date": {
        "en": "April 9, 2028",
        "bn": "৯ এপ্রিল, ২০২৮",
        "hi": "९ अप्रैल २०२८"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Purnima",
        "bn": "চৈত্র শুক্লা পূর্ণিমা",
        "hi": "चैत्र शुक्ल पूर्णिमा"
      },
      "tithi_window": "7:11 PM – 3:56 PM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Strength & Devotion",
        "bn": "বজরংবলী",
        "hi": "संकटमोचन"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:21 AM – 8:21 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:21 AM – 8:21 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:21 AM – 8:21 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Manglik Relief (Lal Kitab): Offer jasmine oil + sindoor Chola to Hanumanji and distribute sweet boondi.",
        "bn": "শনি ও মাঙ্গলিক দোষ শান্তি: চামেলি তেল-সিঁদুর অর্পণ করে সুন্দরকাণ্ড বা হনুমান চালিশা পাঠ করুন।",
        "hi": "शनि व मंगल दोष शांति: चमेली तेल व सिंदूर का चोला अर्पित कर सुंदरकांड या हनुमान चालीसा पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ अतुलितबलधामं हेमशैलाभदेहं दनुजवनकृशानुं ज्ञानिनामग्रगण्यम् ॥",
      "desc": {
        "en": "Birth celebration of Lord Hanuman (Sankatmochan), the invincible symbol of courage, selfless service, and protection against Saturn/Mars afflictions.",
        "bn": "সঙ্কটমোচন শ্রীহনুমানের পুণ্য আবির্ভাব তিথি — শনি-মঙ্গল পীড়া নিবারণ এবং অসীম সাহস ও ভক্তির উৎস।",
        "hi": "संकटमोचन श्री हनुमान जी का प्राकट्य उत्सव — शनि व मंगल दोष निवारण तथा अपार बल, बुद्धि व भक्ति का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Chant Hanuman Chalisa & Bajrang Baan at dawn",
          "Offer saffron sindoor, jasmine oil & sweet boondi",
          "Recite Sundarkand chapter of Ramcharitmanas",
          "Distribute prasad and help elders"
        ],
        "bn": [
          "প্রভাতে হনুমান চালিশা ও সুন্দরকাণ্ড পাঠ",
          "সিঁদুর-তেল ও লাড্ডু ভোগ নিবেদন",
          "রামনাম সংকীর্তন",
          "দুঃস্থদের মিষ্টি ও অন্ন দান"
        ],
        "hi": [
          "प्रातः हनुमान चालीसा व सुंदरकांड पाठ",
          "चमेली तेल, सिंदूर व बूंदी के लड्डू का भोग",
          "श्री राम नाम कीर्तन",
          "जरूरतमंदों को प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "nil-shashthi",
      "name": {
        "en": "Nil Shashthi (Nil Puja)",
        "bn": "নীলষষ্ঠী ও নীলপূজা",
        "hi": "नील षष्ठी (बंगाल लोकपर्व)"
      },
      "dateStr": "2028-04-12",
      "date": {
        "en": "April 12, 2028",
        "bn": "১২ এপ্রিল, ২০২৮",
        "hi": "१२ अप्रैल २०२८"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Chaitra Sankranti Purva Dina",
        "bn": "চৈত্র সংক্রান্তির পূর্বদিন (শিব-নীলাবতী ব্রত)",
        "hi": "चैत्र संक्रांति पूर्व दिवस"
      },
      "tithi_window": "5:56 PM – 8:20 PM",
      "category": "vrat",
      "badge": {
        "en": "Children & Shiva Vrat",
        "bn": "সন্তান মঙ্গল ব্রত",
        "hi": "संतान कल्याण व्रत"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Evening Pradosh Puja: 5:56 PM – 8:20 PM",
        "bn": "সন্ধ্যা প্রদোষ নীলপূজা: 5:56 PM – 8:20 PM",
        "hi": "प्रदोष शिव पूजा: 5:56 PM – 8:20 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Anuradha",
        "bn": "অনুরাধা",
        "hi": "अनुराधा"
      },
      "nakshatra_index": 16,
      "moon_rashi_index": 7,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shiva & Progeny Shield: Mothers observe fast, light ghee diya on Shivling in evening, and offer Bilva leaves & Sabudana/fruits.",
        "bn": "সন্তান রক্ষা ও চন্দ্র-শনি শান্তি: সন্ধ্যায় শিবলিঙ্গে নীলকণ্ঠ/আকন্দ ফুল, বেলপাতা ও ঘিয়ের প্রদীপ দিয়ে মায়েরা সন্তানের মঙ্গলকামনা করেন।",
        "hi": "संतान रक्षा उपाय: प्रदोष काल में शिवलिंग पर बेलपत्र, आक पुष्प व घी का दीपक अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नीलकण्ठाय शर्वाय विरुपाक्षाय ते नमः ॥",
      "desc": {
        "en": "Beloved Bengali maternal fast observed one day before Chaitra Sankranti/Charak, worshipping Lord Shiva and Nilavati for the health and longevity of children.",
        "bn": "সন্তানের দীর্ঘায়ু ও মঙ্গল কামনায় বাংলার ঘরে ঘরে পালিত মায়েদের পবিত্র নীলষষ্ঠী ব্রত; সারা দিন উপবাস রেখে সন্ধ্যায় শিব-মাথায় জল ঢেলে প্রদীপ জ্বালানো হয়।",
        "hi": "संतान की दीर्घायु व आरोग्य के लिए चैत्र माह के अंत में भगवान शिव व नीलवती की विशेष आराधना।"
      },
      "rituals": {
        "en": [
          "Observe daytime fast for children's wellbeing",
          "Pour Ganges water & milk on Shivling in Pradosh Kaal",
          "Light earthen diya beside Shiva & break fast with non-grain fruit meal"
        ],
        "bn": [
          "সন্তানের মঙ্গলকামনায় নির্জলা বা ফলাহার উপবাস",
          "সন্ধ্যায় শিবলিঙ্গে জল-দুধ ও বেলপাতা অর্পণ করে প্রদীপ জ্বালানো",
          "সাবু, ফল ও মিষ্টান্ন দিয়ে ব্রত ভঙ্গ"
        ],
        "hi": [
          "संतान कल्याण हेतु दिन भर व्रत",
          "प्रदोष काल में शिवलिंग अभिषेक व दीप प्रज्वलन",
          "सात्विक फलाहार से पारण"
        ]
      }
    },
    {
      "id": "charak-puja",
      "name": {
        "en": "Charak Puja & Chaitra Sankranti (Gajan)",
        "bn": "চড়ক পূজা ও চৈত্র সংক্রান্তি (গাজন)",
        "hi": "चड़क पूजा व चैत्र संक्रांति"
      },
      "dateStr": "2028-04-13",
      "date": {
        "en": "April 13, 2028",
        "bn": "১৩ এপ্রিল, ২০২৮",
        "hi": "१३ अप्रैल २०२८"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Last Day of Chaitra (Sankranti)",
        "bn": "চৈত্র সংক্রান্তি ও গাজন সমাপ্তি",
        "hi": "चैत्र माह का अंतिम दिन (संक्रांति)"
      },
      "tithi_window": "5:17 AM – 5:56 PM",
      "category": "major",
      "badge": {
        "en": "Shiva Gajan",
        "bn": "চৈত্র সংক্রান্তি",
        "hi": "चैत्र संक्रांति"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sankranti & Puja Kaal: 5:17 AM – 5:56 PM",
        "bn": "সংক্রান্তি ও চড়ক পূজা: 5:17 AM – 5:56 PM",
        "hi": "पुण्य व गजन काल: 5:17 AM – 5:56 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1434",
      "nakshatra": {
        "en": "Anuradha",
        "bn": "অনুরাধা",
        "hi": "अनुराधा"
      },
      "nakshatra_index": 16,
      "moon_rashi_index": 7,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Year-End Karmic Cleansing & Shani Relief: Take Chhatu/Neem-bitter herbs cleanly, donate earthen water pots, and chant Om Namah Shivaya.",
        "bn": "বর্ষশেষের শুদ্ধি ও শনি শান্তি: ছাতু-গুড়, নিম ও তিক্ত শাক সেবন এবং গাজন সন্ন্যাসীদের জল-দান পুরোনো বছর-দোষ কাটায়।",
        "hi": "वर्षांत शुद्धि व शनि शांति: सत्तू-गुड़ व नीम सेवन तथा शिव पूजन से पुरानी नकारात्मकता समाप्त होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । ॐ नमः शिवाय ॥",
      "desc": {
        "en": "Closing day of the Bengali solar year (Chaitra Sankranti) and culmination of Shiva Gajan rituals welcoming the New Year with purification and austerity.",
        "bn": "বাংলা সনের শেষ দিন চৈত্র সংক্রান্তি ও শিবের গাজন-চড়ক উৎসব। পুরাতন বছরের সব গ্লানি দূর করে নববর্ষ বরণের পবিত্র প্রস্তুতি।",
        "hi": "सौर वर्ष का अंतिम दिन व भगवान शिव के गजन-चड़क अनुष्ठान का समापन पर्व।"
      },
      "rituals": {
        "en": [
          "Purify home & sprinkle holy water before New Year",
          "Participate in Shiva Gajan & temple arati",
          "Eat traditional bitter/herbal meal (Panta/Chhatu) & donate water pots"
        ],
        "bn": [
          "ঘরদোর ধুয়ে-মুছে নতুন বছরের জন্য শুদ্ধিকরণ",
          "শিব-মন্দিরে গাজন ও চড়ক পূজা দর্শন",
          "তিক্ত ব্যঞ্জন, ছাতু-গুড় গ্রহণ ও জলদান"
        ],
        "hi": [
          "गृह शुद्धि व नवीन वर्ष का स्वागत",
          "शिव मंदिर में गजन-आरती व दर्शन",
          "पारंपरिक आहार व जल पात्र दान"
        ]
      }
    },
    {
      "id": "pohela-boishakh",
      "name": {
        "en": "Pohela Boishakh & Baisakhi (Mesha Sankranti)",
        "bn": "পয়লা বৈশাখ (শুভ নববর্ষ)",
        "hi": "बैसाखी एवं पोहेला बैसाख (मेष संक्रांति)"
      },
      "dateStr": "2028-04-14",
      "date": {
        "en": "April 14, 2028",
        "bn": "১৪ এপ্রিল, ২০২৮",
        "hi": "१४ अप्रैल २०२८"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Mesha Sankranti / 1st Boishakh",
        "bn": "মেষ সংক্রান্তি / ১লা বৈশাখ",
        "hi": "मेष संक्रांति / वैसाख प्रारंभ"
      },
      "tithi_window": "Sankranti: 9:44 PM",
      "category": "major",
      "badge": {
        "en": "Cultural New Year",
        "bn": "শুভ নববর্ষ",
        "hi": "नववर्ष"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Punya Kaal: 5:16 AM – 9:16 AM (Ingress 9:44 PM)",
        "bn": "পুণ্যকাল: 5:16 AM – 9:16 AM (সংক্রান্তি 9:44 PM)",
        "hi": "पुण्य काल: 5:16 AM – 9:16 AM (संक्रांति 9:44 PM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Jyeshtha",
        "bn": "জ্যেষ্ঠা",
        "hi": "ज्येष्ठा"
      },
      "nakshatra_index": 17,
      "moon_rashi_index": 7,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Vyapar & Budha-Shukra Boost: Draw Swastika with vermilion on fresh ledger/notebook and feed green fodder or sweets.",
        "bn": "ব্যবসা উন্নতি উপায়: নতুন খাতায় সিঁদুর দিয়ে স্বস্তিক এঁকে গণেশ-লক্ষ্মী বন্দনা অর্থনৈতিক সমৃদ্ধি আনে।",
        "hi": "व्यापार वृद्धि उपाय: नए बहीखाते पर रोली से स्वास्तिक बनाकर गणेश-लक्ष्मी पूजन से स्थिर समृद्धि मिलती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ गं गणपतये नमः । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Bengali New Year (Noboborsho) and Baisakhi following Mesha Sankranti. Traders inaugurate Haalkhata account books with Lakshmi-Ganesh Puja.",
        "bn": "বাঙালির প্রাণের মহোৎসব শুভ নববর্ষ। নতুন লাল খেরোর খাতা বা হালখাতা উন্মোচন, সিদ্ধিদাতা গণেশ ও মা লক্ষ্মীর আরাধনা।",
        "hi": "सौर नववर्ष व वैसाखी पर्व। व्यापारी प्रतिष्ठानों में नवीन बहीखाता पूजन, गणेश-लक्ष्मी अर्चना और सुख-समृद्धि की कामना।"
      },
      "rituals": {
        "en": [
          "Morning elders' blessings and temple darshan",
          "Haalkhata ledger consecration with Swastika",
          "Wear fresh traditional clothes",
          "Exchange festive sweets & greetings"
        ],
        "bn": [
          "প্রভাতে গুরুজনদের প্রণাম ও মন্দির দর্শন",
          "লাল খেরোর খাতায় স্বস্তিক এঁকে হালখাতা পূজা",
          "নতুন বস্ত্র পরিধান",
          "মিষ্টিমুখ ও 'শুভ নববর্ষ' বিনিময়"
        ],
        "hi": [
          "प्रातः बड़ों का आशीर्वाद व मंदिर दर्शन",
          "नवीन बहीखाते पर स्वास्तिक बनाकर पूजन",
          "नए पारंपरिक वस्त्र धारण",
          "मिष्ठान्न वितरण व शुभकामनाएं"
        ]
      }
    },
    {
      "id": "akshaya-tritiya",
      "name": {
        "en": "Akshaya Tritiya",
        "bn": "অক্ষয় তৃতীয়া",
        "hi": "अक्षय तृतीया (आखा तीज)"
      },
      "dateStr": "2028-04-27",
      "date": {
        "en": "April 27, 2028",
        "bn": "২৭ এপ্রিল, ২০২৮",
        "hi": "२७ अप्रैल २०२८"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Vaishakha Shukla Tritiya",
        "bn": "বৈশাখ শুক্লা তৃতীয়া",
        "hi": "वैशाख शुक्ल तृतीया"
      },
      "tithi_window": "1:47 AM – 1:28 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Eternal Prosperity",
        "bn": "অক্ষয় সমৃদ্ধি",
        "hi": "अबूझ मुहूर्त"
      },
      "accentColor": "#CA8A04",
      "muhurat": {
        "en": "Auspicious Morning: 5:06 AM – 8:06 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:06 AM – 8:06 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:06 AM – 8:06 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Krittika",
        "bn": "কৃত্তিকা",
        "hi": "कृत्तिका"
      },
      "nakshatra_index": 2,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shukra & Guru Abundance (Lal Kitab): Donate cool drinking water pot (Ghada), rice, and barley; keep silver coin cleanly in North vault.",
        "bn": "লক্ষ্মী ও বৃহস্পতি কৃপা: জলভরা মাটির কলসি, চাল ও যব দান এবং উত্তর দিকের আলমারিতে রূপোর কয়েন স্থাপন করুন।",
        "hi": "लक्ष्मी व गुरु कृपा: जल से भरा मिट्टी का घड़ा, चावल व जौ दान करें तथा उत्तर दिशा की तिजोरी में चांदी का सिक्का रखें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते वासुदेवाय । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Unfailing Abujh Muhurat consecrated by Lord Vishnu & Goddess Lakshmi. Charity, new business launches, property purchases, and gold multiply eternally.",
        "bn": "অক্ষয় পুণ্য ও সমৃদ্ধির সর্বশ্রেষ্ঠ তিথি। এই দিনে দান, স্বর্ণ ক্রয় ও নতুন শুভ সূচনা চিরস্থায়ী ফল প্রদান করে।",
        "hi": "अक्षय पुण्य और धन-समृद्धि का सर्वसिद्ध अबूझ मुहूर्त। स्वर्ण खरीद, नवीन व्यापार, दान एवं परशुराम जयंती का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Worship Lord Vishnu & Mahalakshmi at dawn",
          "Buy gold, silver, or sacred utensils",
          "Donate water pots, fans, and food to travelers",
          "Launch auspicious contracts or investments"
        ],
        "bn": [
          "শ্রীবিষ্ণু ও মা লক্ষ্মীর চরণে পদ্ম ও তুলসী অর্পণ",
          "স্বর্ণ বা রৌপ্য অলঙ্কার ক্রয়",
          "জলভরা কলসি, ছাতা ও খাদ্য দান",
          "নতুন ব্যবসা বা গৃহ-সঙ্কল্প শুরু"
        ],
        "hi": [
          "श्री विष्णु-लक्ष्मी पूजन व कनकधारा स्तोत्र पाठ",
          "सोने-चांदी या नए पात्रों का क्रय",
          "जल का घड़ा, पंखा, छाता व अन्न दान",
          "नए कार्य व निवेश का अबूझ मुहूर्त"
        ]
      }
    },
    {
      "id": "vat-savitri",
      "name": {
        "en": "Vat Savitri Vrat & Savitri Amavasya",
        "bn": "সাবিত্রী ব্রত ও বট সাবিত্রী অমাবস্যা",
        "hi": "वट सावित्री व्रत (ज्येष्ठ अमावस्या)"
      },
      "dateStr": "2028-05-23",
      "date": {
        "en": "May 23, 2028",
        "bn": "২৩ মে, ২০২৮",
        "hi": "२३ मई २०२८"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Jyeshtha Amavasya (Savitri Vrat)",
        "bn": "জ্যৈষ্ঠ কৃষ্ণা চতুর্দশী-অমাবস্যা (সাবিত্রী ব্রত)",
        "hi": "ज्येष्ठ कृष्ण अमावस्या (वट सावित्री)"
      },
      "tithi_window": "2:10 PM – 1:46 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Marital Longevity",
        "bn": "সাবিত্রী ব্রত",
        "hi": "वट सावित्री"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Aparahna Muhurat: 2:10 PM – 3:33 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 2:10 PM – 3:33 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 2:10 PM – 3:33 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Krittika",
        "bn": "কৃত্তিকা",
        "hi": "कृत्तिका"
      },
      "nakshatra_index": 2,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani, Pitru & Marital Harmony: Wrap raw cotton thread 7 times around a Banyan (Vat) tree, offer Pitru Tarpan, and light a mustard-oil diya in the evening.",
        "bn": "শনি-পিতৃ ও দাম্পত্য সুরক্ষা: বটগাছের তলায় কাঁচা সুতো বেঁধে জল অর্পণ ও সন্ধ্যায় অশ্বত্থ বা বটমূলে প্রদীপ জ্বালান।",
        "hi": "शनि व अखंड सौभाग्य उपाय: बरगद वृक्ष पर कच्चा सूत 7 बार लपेटकर जल अर्पित करें व सायंकाल दीपक जलाएं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वट वृक्ष महाभाग महापाप विनाशन । सावित्री सहितं देवं ब्रह्म-विष्णु-शिवं भजे ॥",
      "desc": {
        "en": "Sacred observance honoring Sati Savitri's devotion that restored Satyavan's life from Yama. Married women worship the Banyan tree (Vat Vriksha) for marital longevity and Shani-Pitru peace.",
        "bn": "সতী সাবিত্রীর অটল ব্রতের পুণ্য তিথি। বটবৃক্ষ মূলে পূজা ও হলুদ-সাদা সুতো পরিক্রমার মাধ্যমে স্বামীর দীর্ঘায়ু ও পারিবারিক কল্যাণ কামনা করা হয়।",
        "hi": "सती सावित्री की अखंड पतिव्रता भक्ति का पावन पर्व। वट (बरगद) वृक्ष की पूजा व सात परिक्रमा कर सौभाग्य व दीर्घायु की कामना की जाती है।"
      },
      "rituals": {
        "en": [
          "Bathe cleanly & wear traditional red/yellow attire",
          "Worship Banyan tree with sandalwood, vermilion, seasonal mangoes & soaked gram",
          "Tie raw cotton thread around trunk 7 times",
          "Recite Savitri-Satyavan Katha and donate summer fruits/fan"
        ],
        "bn": [
          "স্নান সেরে বটবৃক্ষ বা সাবিত্রী ঘট স্থাপন",
          "আম-জাম-কাঁঠাল, ভেজানো ছোলা ও সিঁদুর নিবেদন",
          "বটগাছে কাঁচা সুতো জড়িয়ে সাতবার পরিক্রমা",
          "সাবিত্রী-সত্যবান ব্রতকথা শ্রবণ ও ফল দান"
        ],
        "hi": [
          "स्नान के बाद लाल या पीले वस्त्र धारण करें",
          "वट वृक्ष को जल, चंदन, भीगा चना व आम अर्पित करें",
          "कच्चा सूत लपेटकर 7 परिक्रमा करें",
          "वट सावित्री कथा सुनें व पंखा-फल दान करें"
        ]
      }
    },
    {
      "id": "jamai-shashthi",
      "name": {
        "en": "Jamai Shashthi & Aranya Shashthi",
        "bn": "জামাই ষষ্ঠী (অরণ্য ষষ্ঠী)",
        "hi": "अरण्य षष्ठी (जमाई षष्ठी)"
      },
      "dateStr": "2028-05-29",
      "date": {
        "en": "May 29, 2028",
        "bn": "২৯ মে, ২০২৮",
        "hi": "२९ मई २०२८"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Jyeshtha Shukla Shashthi",
        "bn": "জ্যৈষ্ঠ শুক্লা ষষ্ঠী",
        "hi": "ज्येष्ठ शुक्ल षष्ठी"
      },
      "tithi_window": "6:26 AM – 4:22 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Family & Progeny",
        "bn": "পারিবারিক বন্ধন",
        "hi": "पारिवारिक पर्व"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Auspicious Morning: 4:51 AM – 7:51 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:51 AM – 7:51 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:51 AM – 7:51 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Jyeshtha",
        "bn": "জ্যৈষ্ঠ",
        "hi": "ज्येष्ठ"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Pushya",
        "bn": "পুষ্যা",
        "hi": "पुष्य"
      },
      "nakshatra_index": 7,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Putrakaraka Blessing: Tie turmeric-dyed sacred thread (Shaat) and offer seasonal mango/jackfruit to elders.",
        "bn": "সন্তান ও দাম্পত্য মঙ্গল: মা ষষ্ঠীর হলুদ সুতো ধারণ করে আম-জাম-কাঁঠাল ও তালের পাখা দিয়ে আশীর্বাদ গ্রহণ করুন।",
        "hi": "संतान व सुख उपाय: माता षष्ठी को मौसमी फल अर्पित कर बड़ों से रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ षष्ठी देव्यै नमस्तस्यै वरेण्यै वरदायै च ॥",
      "desc": {
        "en": "Revered Bengali family observance honoring Devi Shashthi (guardian of children and progeny) alongside warm family feasts welcoming daughters and sons-in-law.",
        "bn": "সন্তান ও পরিবারের মঙ্গল কামনায় মা ষষ্ঠীর পবিত্র ব্রত এবং কন্যা-জামাতার দীর্ঘায়ু ও সৌভাগ্য কামনায় হলুদ সুতো (ষাট বাঁধা) ও উৎসবের ভোজ।",
        "hi": "संतान व परिवार के कल्याण की अधिष्ठात्री माता षष्ठी की आराधना और परिवार मिलन का पावन लोकपर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aranya Shashthi Puja under banyan/sacred altar",
          "Tie turmeric-dipped cotton thread blessing children & son-in-law",
          "Cool with hand-held palm fan chanting 'Shaat'",
          "Share traditional seasonal mango & sweets feast"
        ],
        "bn": [
          "বটতলা বা গৃহমন্দিরে মা ষষ্ঠীর অরণ্যষষ্ঠী পূজা",
          "হলুদ সুতো (ষাট) বেঁধে দূর্বা-ধান দিয়ে আশীর্বাদ",
          "তালপাতার পাখার হাওয়া ও ফোঁটা প্রদান",
          "আম-জাম-লিচু-কাঁঠাল ও প্রীতিভোজ"
        ],
        "hi": [
          "माता षष्ठी का पूजन कर परिवार कल्याण की प्रार्थना",
          "हल्दी रंगे रक्षासूत्र बांधना",
          "बड़ों से आशीर्वाद ग्रहण",
          "मौसमी फल व पारंपरिक भोजन"
        ]
      }
    },
    {
      "id": "jagannath-rath-yatra",
      "name": {
        "en": "Jagannath Rath Yatra",
        "bn": "শ্রীজগন্নাথ রথযাত্রা",
        "hi": "जगन्नाथ रथयात्रा"
      },
      "dateStr": "2028-06-24",
      "date": {
        "en": "June 24, 2028",
        "bn": "২৪ জুন, ২০২৮",
        "hi": "२४ जून २०२८"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Dwitiya",
        "bn": "আষাঢ় শুক্লা দ্বিতীয়া",
        "hi": "आषाढ़ शुक्ल द्वितीया"
      },
      "tithi_window": "9:52 PM – 7:29 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Chariot",
        "bn": "মহাপ্রভুর রথ",
        "hi": "रथोत्सव"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 4:53 AM – 7:53 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:53 AM – 7:53 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:53 AM – 7:53 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Punarvasu",
        "bn": "পুনর্বসু",
        "hi": "पुनर्वसु"
      },
      "nakshatra_index": 6,
      "moon_rashi_index": 2,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitra & Moksha Grace: Chant 'Jai Jagannath' offering Tulsi-malpua prasad and feeding pilgrims.",
        "bn": "গুরু কৃপা ও পাপক্ষয়: তুলসীপত্রসহ মালপোয়া/গজা নিবেদন ও 'জয় জগন্নাথ' কীর্তনে গৃহের অশান্তি দূর হয়।",
        "hi": "गुरु व भक्ति कृपा: तुलसी दल सहित मालपुआ/खाजा का भोग लगाकर महाप्रसाद बांटें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रथे तु वामनं दृष्ट्वा पुनर्जन्म न विद्यते । ॐ जगन्नाथाय नमः ॥",
      "desc": {
        "en": "Lord Jagannath, Balabhadra, and Devi Subhadra ride grand wooden chariots to Gundicha Temple. Beholding the Lord on His chariot grants spiritual liberation.",
        "bn": "শ্রীক্ষেত্র পুরী ও সর্বত্র মহাপ্রভু জগন্নাথ, বলভদ্র ও মা সুভদ্রার রাজকীয় রথযাত্রা। রথের রশি স্পর্শ করা পরম সৌভাগ্যের প্রতীক।",
        "hi": "पुरी सहित सर्वत्र महाप्रभु जगन्नाथ, बलभद्र व देवी सुभद्रा की भव्य रथयात्रा। रथ के दर्शन और रस्सी खींचने से मोक्ष प्राप्ति।"
      },
      "rituals": {
        "en": [
          "Pull the chariot ropes chanting 'Jai Jagannath'",
          "Offer Chhappan Bhog, Malpua & Khaja",
          "Sing Harinam Sankirtan with Mridanga",
          "Receive & distribute Mahaprasad"
        ],
        "bn": [
          "ভক্তিভরে রথের পবিত্র রশি টানা",
          "৫৬ ভোগ, মালপোয়া ও খাজা-গজা নিবেদন",
          "মৃদঙ্গ-করতাল সহ হরিনাম সংকীর্তন",
          "ভক্তদের মধ্যে মহাপ্রসাদ বিতরণ"
        ],
        "hi": [
          "भक्तिपूर्वक रथ की रस्सी खींचना",
          "छप्पन भोग, मालपुआ व खाजा अर्पण",
          "भजन-संकीर्तन में सहभागिता",
          "महाप्रसाद ग्रहण व वितरण"
        ]
      }
    },
    {
      "id": "vipattarini-vrat",
      "name": {
        "en": "Bipattarini Devi Vrat (Tuesday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (মঙ্গলবার)",
        "hi": "मां विपत्तारिणी व्रत (मंगलवार)"
      },
      "dateStr": "2028-06-27",
      "date": {
        "en": "June 27, 2028",
        "bn": "২৭ জুন, ২০২৮",
        "hi": "२७ जून २०२८"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "4:54 AM – 8:24 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 4:54 AM – 8:24 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 4:54 AM – 8:24 AM",
        "hi": "प्रातः देवी पूजन: 4:54 AM – 8:24 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Magha",
        "bn": "মঘা",
        "hi": "मघा"
      },
      "nakshatra_index": 9,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "vipattarini-vrat-2",
      "name": {
        "en": "Bipattarini Devi Vrat (Saturday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (শনিবার)",
        "hi": "मां विपत्तारिणी व्रत (शनिवार)"
      },
      "dateStr": "2028-07-01",
      "date": {
        "en": "July 1, 2028",
        "bn": "১ জুলাই, ২০২৮",
        "hi": "१ जुलाई २०२८"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "4:55 AM – 8:25 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 4:55 AM – 8:25 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 4:55 AM – 8:25 AM",
        "hi": "प्रातः देवी पूजन: 4:55 AM – 8:25 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "guru-purnima",
      "name": {
        "en": "Guru Purnima (Vyasa Puja)",
        "bn": "গুরু পূর্ণিমা (ব্যাস পূজা)",
        "hi": "गुरु पूर्णिमा (व्यास पूजा)"
      },
      "dateStr": "2028-07-06",
      "date": {
        "en": "July 6, 2028",
        "bn": "৬ জুলাই, ২০২৮",
        "hi": "६ जुलाई २०२८"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Purnima",
        "bn": "আষাঢ়ী পূর্ণিমা",
        "hi": "आषाढ़ पूर्णिमा"
      },
      "tithi_window": "11:04 PM – 11:40 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Spiritual Grace",
        "bn": "গুরু কৃপা",
        "hi": "गुरु कृपा"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Auspicious Morning: 4:57 AM – 7:57 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:57 AM – 7:57 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:57 AM – 7:57 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Mula",
        "bn": "মূলা",
        "hi": "मूल"
      },
      "nakshatra_index": 18,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Moon Balance (Siddh Sutra #56): Apply saffron/turmeric tilak, offer yellow sweets/kheer to Guru/elders.",
        "bn": "বৃহস্পতি ও চন্দ্র শান্তি (সূত্র #৫৬): কপালে কেশর-হলুদের তিলক পরুন এবং গুরু বা গুরুজনকে হলুদ মিষ্টি ও পায়েস অর্পণ করুন।",
        "hi": "गुरु व चंद्र बल (सूत्र #56): माथे पर हल्दी-केसर का तिलक लगाएं व गुरुजनों को पीली मिठाई व खीर भेंट करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः । गुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥",
      "desc": {
        "en": "Reverent gratitude to spiritual teachers and Maharishi Veda Vyasa, compiler of the four Vedas, Brahma Sutras, and Mahabharata.",
        "bn": "অজ্ঞানতার অন্ধকার দূরকারী সদগুরুর শ্রীচরণে প্রণতি এবং মহর্ষি বেদব্যাসের পুণ্য জন্মজয়ন্তী উৎসব।",
        "hi": "सद्गुरु के प्रति कृतज्ञता व समर्पण का महापर्व तथा महामुनि महर्षि वेदव्यास जी का पावन प्राकट्य दिवस।"
      },
      "rituals": {
        "en": [
          "Perform Guru Paduka Puja with sandalwood",
          "Offer yellow cloth, fruits & Dakshina",
          "Chant Guru Gita & meditate in silence",
          "Seek Guru's blessings for righteous conduct"
        ],
        "bn": [
          "শ্রীগুরু পাদুকায় চন্দন ও পুষ্পাঞ্জলি",
          "বস্ত্র, ফলমূল ও গুরুদক্ষিণা অর্পণ",
          "গুরুগীতা পাঠ ও জপ-ধ্যান",
          "সদগুরু ও পিতামাতার চরণস্পর্শ"
        ],
        "hi": [
          "गुरु पादुका पूजन कर चरणामृत लें",
          "पीले वस्त्र, फल व गुरु दक्षिणा भेंट करें",
          "गुरु गीता व गुरु मंत्र का जप",
          "बड़ों व शिक्षकों का सम्मान करें"
        ]
      }
    },
    {
      "id": "raksha-bandhan",
      "name": {
        "en": "Raksha Bandhan (Jhulan Purnima)",
        "bn": "রাখীবন্ধন ও ঝুলন পূর্ণিমা",
        "hi": "रक्षाबंधन (श्रावणी पूर्णिमा)"
      },
      "dateStr": "2028-08-05",
      "date": {
        "en": "August 5, 2028",
        "bn": "৫ আগস্ট, ২০২৮",
        "hi": "५ अगस्त २०२८"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Shravana Shukla Purnima",
        "bn": "শ্রাবণী পূর্ণিমা",
        "hi": "श्रावण पूर्णिमा"
      },
      "tithi_window": "11:51 AM – 1:39 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Bond",
        "bn": "স্নেহের বন্ধন",
        "hi": "रक्षा सूत्र"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Aparahna Muhurat: 1:00 PM – 1:39 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 1:00 PM – 1:39 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 1:00 PM – 1:39 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Mars Shield (Siddh Sutra): Tie sacred silk/cotton Rakhi avoiding Bhadra Kaal; offer kheer to Moon in evening.",
        "bn": "চন্দ্র-মঙ্গল সমন্বয়: ভদ্রা বর্জন করে রাখী বাঁধুন ও সন্ধ্যায় চন্দ্রকে পায়েস ভোগ দিয়ে পরিবারের শান্তি কামনা করুন।",
        "hi": "चंद्र-मंगल संतुलन: भद्रा त्यागकर रक्षासूत्र बांधें व संध्या में चंद्रमा को खीर अर्पित करें।"
      },
      "caution": {
        "en": "Bhadra (Vishti Karana) Caution: 11:51 AM – 12:43 AM (+1d). Tie Rakhi / light Holika strictly after Bhadra concludes.",
        "bn": "ভদ্রা কাল (বিষ্টি করণ) সতর্কতা: 11:51 AM – 12:43 AM (+1d)। এই সময় এড়িয়ে রাখী বা হোলিকা দহন করুন।",
        "hi": "भद्रा (विष्टि करण) सावधानी: 11:51 AM – 12:43 AM (+1d)। भद्रा समाप्ति के उपरांत ही राखी या होलिका दहन शुभ है।"
      },
      "is_adhika": false,
      "shloka": "॥ येन बद्धो बली राजा दानवेन्द्रो महाबलः । तेन त्वामनुबध्नामि रक्षे मा चल मा चल ॥",
      "desc": {
        "en": "Celebration of sacred love and lifelong protection between brothers and sisters, strictly performed after Bhadra Kaal ends, alongside Shravani Upakarma.",
        "bn": "ভাই-বোনের স্নেহ ও সুরক্ষার পবিত্র বন্ধন এবং শ্রীরাধাকৃষ্ণের ঝুলন যাত্রার পূর্ণিমা। ভদ্রা কাল বর্জন করে রাখীবন্ধন শাস্ত্রসম্মত।",
        "hi": "भाई-बहन के असीम स्नेह, विश्वास और रक्षासूत्र का पावन पर्व — भद्रा काल का त्याग कर शुभ अपराह्न/प्रदोष में राखी बांधी जाती है।"
      },
      "rituals": {
        "en": [
          "Verify Bhadra Kaal has ended before tying Rakhi",
          "Prepare Aarti thali with Roli, Akshat, Diya & Sweets",
          "Apply Tilak, tie Rakhi on right wrist & perform Aarti",
          "Exchange blessings and protective gifts"
        ],
        "bn": [
          "ভদ্রা কাল শেষ হওয়ার পর রাখী বাঁধার প্রস্তুতি",
          "থালিতে চন্দন, ধান-দূর্বা, প্রদীপ ও মিষ্টি সাজান",
          "ভাইয়ের কপালে তিলক পরিয়ে ডান হাতে রাখী বাঁধুন",
          "মিষ্টিমুখ ও আশীর্বাদ বিনিময়"
        ],
        "hi": [
          "भद्रा काल समाप्ति की पुष्टि के बाद ही राखी बांधें",
          "रोली, अक्षत, दीपक व मिष्ठान्न से आरती थाल सजाएं",
          "भाई को तिलक कर दाहिने हाथ में राखी बांधें",
          "मिष्ठान्न व रक्षा का संकल्प साझा करें"
        ]
      }
    },
    {
      "id": "krishna-janmashtami",
      "name": {
        "en": "Sri Krishna Janmashtami",
        "bn": "শ্রীকৃষ্ণ জন্মাষ্টমী",
        "hi": "श्री कृष्ण जन्माष्टमी"
      },
      "dateStr": "2028-08-13",
      "date": {
        "en": "August 13, 2028",
        "bn": "১৩ আগস্ট, ২০২৮",
        "hi": "१३ अगस्त २०२८"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Krishna Ashtami (Nishita Kaal)",
        "bn": "কৃষ্ণাষ্টমী (নিশীথ কাল)",
        "hi": "कृष्ण अष्टमी (निशीथ काल)"
      },
      "tithi_window": "4:43 AM – 5:37 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Lord of Gita",
        "bn": "ভগবান শ্রীকৃষ্ণ",
        "hi": "नंदलाल"
      },
      "accentColor": "#06B6D4",
      "muhurat": {
        "en": "Nishita Kaal: 11:17 PM – 12:05 AM (+1d)",
        "bn": "নিশীথ কাল পূজা: 11:17 PM – 12:05 AM (+1d)",
        "hi": "निशीथ काल पूजा: 11:17 PM – 12:05 AM (+1d)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Krittika",
        "bn": "কৃত্তিকা",
        "hi": "कृत्तिका"
      },
      "nakshatra_index": 2,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Progeny Blessing (Sutra): Offer Tulsi leaf with Makhan-Mishri & silver flute to Bal Gopal for children's wellbeing.",
        "bn": "সন্তান ও চন্দ্র কৃপা: নাড়ুগোপালকে তুলসীপত্রসহ মাখন-মিশ্রি নিবেদন করলে গৃহে সুখ ও সন্তানের উন্নতি হয়।",
        "hi": "संतान व चंद्र बल: बाल गोपाल को तुलसी दल सहित माखन-मिश्री अर्पित करने से संतान व पारिवारिक सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वसुदेवसुतं देवं कंसचाणूरमर्दनम् । देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम् ॥",
      "desc": {
        "en": "Midnight incarnation of Lord Sri Krishna (8th avatar of Vishnu and speaker of the Bhagavad Gita). Celebrated with fasting till Nishita Kaal, Jhula, and Panchamrit Abhishek.",
        "bn": "ভগবান শ্রীকৃষ্ণের মথুরায় গভীর নিশীথে পুণ্য আবির্ভাব তিথি। সারাদিন উপবাস, মধ্যরাত্রিতে গোপাল অভিষেক, ঝুলন ও মাখন-মিশ্রি ভোগ।",
        "hi": "रोहिणी संयोग और निशीथ काल में भगवान श्री कृष्ण का पावन प्राकट्य। दिनभर व्रत, मध्यरात्रि पंचामृत अभिषेक और माखन-मिश्री भोग।"
      },
      "rituals": {
        "en": [
          "Fast calmly through daytime till midnight Janmotsav",
          "Abhishek of Bal Gopal with Panchamrit using conch shell",
          "Offer Makhan, Mishri, Dhaniya Panjiri & Tulsi",
          "Chant Hare Krishna Mahamantra & Gita Chapter 4"
        ],
        "bn": [
          "মধ্যরাত্রি পর্যন্ত উপবাস ও হরিনাম সংকীর্তন",
          "শঙ্খ দিয়ে গোপালের পঞ্চামৃত অভিষেক",
          "তুলসীসহ মাখন-মিশ্রি ও তালক্ষীর ভোগ",
          "হরে কৃষ্ণ মহামন্ত্র ও গীতা চতুর্থ অধ্যায় পাঠ"
        ],
        "hi": [
          "मध्यरात्रि तक व्रत व कृष्ण भजन कीर्तन",
          "शंख द्वारा पंचामृत व गंगाजल अभिषेक",
          "तुलसी दल सहित माखन-मिश्री व धनिए की पंजीरी भोग",
          "हरे कृष्ण महामंत्र जप व आरती"
        ]
      }
    },
    {
      "id": "ganesh-chaturthi",
      "name": {
        "en": "Ganesh Chaturthi (Vinayaka Chavithi)",
        "bn": "শ্রীগণেশ চতুর্থী",
        "hi": "गणेश चतुर्थी (विनायक चतुर्थी)"
      },
      "dateStr": "2028-08-23",
      "date": {
        "en": "August 23, 2028",
        "bn": "২৩ আগস্ট, ২০২৮",
        "hi": "२३ अगस्त २०२८"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Bhadrapada Shukla Chaturthi (Madhyahna)",
        "bn": "ভাদ্র শুক্লা চতুর্থী (মধ্যাহ্ন)",
        "hi": "भाद्रपद शुक्ल चतुर्थी (मध्याह्न)"
      },
      "tithi_window": "5:10 AM – 1:55 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vighnaharta",
        "bn": "বিঘ্নহর্তা গণেশ",
        "hi": "विघ्नहर्ता"
      },
      "accentColor": "#EF4444",
      "muhurat": {
        "en": "Madhyahna Puja: 10:22 AM – 12:55 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:22 AM – 12:55 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:22 AM – 12:55 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Ketu & Obstacle Removal (Lal Kitab + Sutra): Recite Ganapati Atharvashirsha and avoid moon-sighting at night on Shukla Chaturthi.",
        "bn": "কেতু ও বাধা-নাশ উপায়: ২১টি দূর্বা নিবেদন করে গণপতি অথর্বশীর্ষ পাঠ এবং আজ রাতে চন্দ্রদর্শন বর্জন শাস্ত্রসম্মত।",
        "hi": "केतु व विघ्न निवारण: 21 दूर्वा अर्पित कर गणपति अथर्वशीर्ष पाठ करें और भाद्रपद शुक्ल चतुर्थी को चंद्र दर्शन से बचें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
      "desc": {
        "en": "Midday advent of Lord Ganesha, remover of all obstacles and lord of wisdom. Devotees perform Pranapratistha of eco-friendly clay idols with 21 Durva grass blades & Modak.",
        "bn": "সিদ্ধিদাতা ও বিঘ্নহর্তা শ্রীগণেশের মধ্যাহ্ন আবির্ভাব। মৃন্ময় মূর্তি প্রতিষ্ঠা, ২১টি দূর্বা, রক্তজবা ও মোদক নিবেদনের মহোৎসব।",
        "hi": "बुद्धि व रिद्धि-सिद्धि के दाता भगवान श्री गणेश का प्राकट्य दिवस। मिट्टी की प्रतिमा की प्राण-प्रतिष्ठा, 21 दूर्वा व मोदक अर्पण।"
      },
      "rituals": {
        "en": [
          "Install clay Ganesha idol facing East in Madhyahna",
          "Offer 21 fresh Durva grass blades & red hibiscus",
          "Present steamed Modakas & Laddoos",
          "Recite Ganapati Atharvashirsha Upanishad"
        ],
        "bn": [
          "মধ্যাহ্নে পূর্বমুখী মাটির গণেশ মূর্তি স্থাপন",
          "২১টি দূর্বাঘাস ও লাল জবাফুল সমর্পণ",
          "মোদক, লাড্ডু ও পঞ্চামৃত ভোগ",
          "গণপতি অথর্বশীর্ষ ও সঙ্কটনাশন স্তোত্র পাঠ"
        ],
        "hi": [
          "मध्याह्न काल में मिट्टी के गणेश की स्थापना",
          "21 दूर्वा दल व लाल गुड़हल अर्पित करें",
          "मोदक व लड्डू का भोग लगाएं",
          "गणपति अथर्वशीर्ष का पाठ करें"
        ]
      }
    },
    {
      "id": "mahalaya",
      "name": {
        "en": "Mahalaya (Sarvapitri Amavasya)",
        "bn": "মহালয়া (সর্বপিতৃ অমাবস্যা)",
        "hi": "महालय (सर्वपितृ अमावस्या)"
      },
      "dateStr": "2028-09-18",
      "date": {
        "en": "September 18, 2028",
        "bn": "১৮ সেপ্টেম্বর, ২০২৮",
        "hi": "१८ सितंबर २०२८"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Pitru Paksha Amavasya (Debipaksha Eve)",
        "bn": "মহালয়া অমাবস্যা (দেবীপক্ষের সূচনা)",
        "hi": "सर्वपितृ अमावस्या (पितृ विसर्जन)"
      },
      "tithi_window": "3:47 AM – 11:53 PM",
      "category": "vrat",
      "badge": {
        "en": "Pitru Tarpan & Devi",
        "bn": "পিতৃতর্পণ ও দেবীপক্ষ",
        "hi": "पितृपक्ष समापन"
      },
      "accentColor": "#475569",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:43 PM – 3:10 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:43 PM – 3:10 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:43 PM – 3:10 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Purva Phalguni",
        "bn": "পূর্বফল্গুনী",
        "hi": "पूर्व फाल्गुनी"
      },
      "nakshatra_index": 10,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitru Dosha & Surya-Rahu Pacification: Offer black sesame + Kusha water facing South in Aparahna and feed crows/cows.",
        "bn": "পিতৃদোষ ও রাহু-সূর্য শান্তি: অপরাহ্নে দক্ষিণমুখী হয়ে কুশ-তিল-জল তর্পণ ও কাক/গরুকে অন্নদান পিতৃআশীর্বাদ এনে দেয়।",
        "hi": "पितृदोष व राहु शांति: दक्षिणमुखी होकर तिल-कुश जल से तर्पण करें व कौवे-गाय को ग्रास दें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु मातृरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Culmination of 16-day Pitru Paksha with sacred ancestor Tarpan and Chandi Path heralding Devi Paksha & Durga Puja across Bengal and India.",
        "bn": "পিতৃপক্ষের সমাপ্তি ও দেবীপক্ষের শুভ সূচনা। ভোরবেলা পবিত্র নদীতে তর্পণ, চণ্ডীপাঠ এবং মা দুর্গার আগমনী আবাহন।",
        "hi": "सोलह दिवसीय पितृपक्ष का समापन, समस्त पूर्वजों का तर्पण-श्राद्ध और शक्ति आराधना के नवरात्र पर्व का पावन प्रवेश द्वार।"
      },
      "rituals": {
        "en": [
          "Offer Pitru Tarpan with water & black sesame facing South",
          "Listen to or recite Mahishasura Mardini / Chandi Path at dawn",
          "Donate food, cloth & ghee to needy in ancestors' honor",
          "Light evening earthen lamp outdoors guiding ancestors"
        ],
        "bn": [
          "প্রভাতে নদী বা জলাশয়ে পিতৃপুরুষদের উদ্দেশ্যে তিল-জল তর্পণ",
          "ভোরবেলা শ্রীশ্রী চণ্ডীপাঠ ও মহিষাসুরমর্দিনী শ্রবণ",
          "পিতৃপুরুষের নামে অন্ন-বস্ত্র দান",
          "সন্ধ্যায় গৃহপ্রাঙ্গণে প্রদীপ প্রজ্জ্বলন"
        ],
        "hi": [
          "दक्षिण दिशा की ओर मुख कर पितरों को तिल-जल तर्पण",
          "ब्राह्मण व जरूरतमंदों को सात्विक भोजन व दान",
          "गाय, कुत्ते व कौवे को पंचबलि ग्रास दें",
          "सायंकाल मुख्य द्वार पर पितृ-दीप जलाएं"
        ]
      }
    },
    {
      "id": "sharad-navratri",
      "name": {
        "en": "Sharad Navratri (Ghatasthapana)",
        "bn": "শারদীয়া নবরাত্রি ও কল্পারম্ভ",
        "hi": "शारदीय नवरात्रि (घटस्थापना)"
      },
      "dateStr": "2028-09-19",
      "date": {
        "en": "September 19, 2028",
        "bn": "১৯ সেপ্টেম্বর, ২০২৮",
        "hi": "१९ सितंबर २०२८"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Pratipada",
        "bn": "আশ্বিন শুক্লা প্রতিপদ",
        "hi": "अश्विन शुक्ल प्रतिपदा"
      },
      "tithi_window": "11:53 PM – 8:00 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Nine Nights of Shakti",
        "bn": "নবরাত্রি সূচনা",
        "hi": "नवरात्रि आरंभ"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Auspicious Morning: 5:24 AM – 8:24 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:24 AM – 8:24 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:24 AM – 8:24 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Uttara Phalguni",
        "bn": "উত্তরফল্গুনী",
        "hi": "उत्तर फाल्गुनी"
      },
      "nakshatra_index": 11,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Navagraha & Shukra Strength: Light pure ghee lamp daily and recite Argala Stotram / Siddha Kunjika Stotra.",
        "bn": "নবগ্রহ ও শুক্র সুরক্ষা: প্রতিদিন সন্ধ্যায় ঘিয়ের প্রদীপ জ্বালিয়ে অর্গলা স্তোত্র ও দেবী কবচ পাঠ করুন।",
        "hi": "नवग्रह व शक्ति रक्षा: प्रतिदिन शुद्ध घी की अखंड ज्योत व अर्गला/कुंजिका स्तोत्र का पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Beginning of nine auspicious nights honoring the Navadurga forms of Adi Shakti with Kalash Ghatasthapana, fasting, and Devi Mahatmyam.",
        "bn": "আদি শক্তি মা দুর্গার শারদীয়া নবরাত্রি ও প্রতিপদ কল্পারম্ভ। কলস স্থাপন, নয় দিনের শুদ্ধ সাধনা ও চণ্ডীপাঠের সূচনা।",
        "hi": "आदिशक्ति मां दुर्गा के नौ स्वरूपों की महा-आराधना का शुभारंभ। शुभ मुहूर्त में कलश स्थापना, जौ बोना व नौ दिवसीय व्रत।"
      },
      "rituals": {
        "en": [
          "Perform Ghatasthapana with barley seeds & holy water",
          "Light Akhand Jyoti in South-East or altar center",
          "Worship Shailputri Maa on Day 1",
          "Observe sattvic diet avoiding tamasic foods"
        ],
        "bn": [
          "শুদ্ধ ঘটে গঙ্গাজল ও পঞ্চপল্লব সহ ঘটস্থাপন",
          "প্রদীপ প্রজ্জ্বলন ও চণ্ডীপাঠ সূচনা",
          "প্রথমা তিথিতে শৈলপুত্রী দেবীর পূজা",
          "সাত্ত্বিক ও সংযমী আহার"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "अखंड ज्योत प्रज्वलित कर शैलपुत्री पूजन करें",
          "दुर्गा सप्तशती पाठ आरंभ करें",
          "सात्विक फलाहार व्रत का संकल्प लें"
        ]
      }
    },
    {
      "id": "maha-sashthi",
      "name": {
        "en": "Durga Puja Maha Sashthi (Bodhon)",
        "bn": "শারদীয়া মহাষষ্ঠী ও দেবী বোধন",
        "hi": "दुर्गा पूजा महाषष्ठी व बिल्व निमंत्रण"
      },
      "dateStr": "2028-09-23",
      "date": {
        "en": "September 23, 2028",
        "bn": "২৩ সেপ্টেম্বর, ২০২৮",
        "hi": "२३ सितंबर २०२८"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Sashthi",
        "bn": "আশ্বিন শুক্লা মহাষষ্ঠী",
        "hi": "अश्विन शुक्ल षष्ठी"
      },
      "tithi_window": "8:12 AM – 6:57 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Devi Bodhon",
        "bn": "মহাষষ্ঠী বোধন",
        "hi": "महाषष्ठी"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:41 PM – 3:06 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:41 PM – 3:06 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:41 PM – 3:06 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Anuradha",
        "bn": "অনুরাধা",
        "hi": "अनुराधा"
      },
      "nakshatra_index": 16,
      "moon_rashi_index": 7,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Devi Grace & Family Harmony: Offer Bilva leaves, red sandalwood, and yellow/red sacred thread at evening Bodhon.",
        "bn": "মা দুর্গার বোধন আশীর্বাদ: সন্ধ্যায় বিল্ববৃক্ষ বা প্রতিমার সম্মুখে প্রদীপ, লাল সুতো ও চন্দন অর্পণ করে পারিবারিক শান্তি প্রার্থনা করুন।",
        "hi": "माता कृपा उपाय: सायंकाल बेल वृक्ष व देवी के समक्ष घी का दीपक, रोली व चंदन अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ बेलवृक्ष समाश्रित्य स्थिता त्वं परमेश्वरि । देवि श्रीदुर्गे महामाये गृहाणार्घ्यं नमोऽस्तु ते ॥",
      "desc": {
        "en": "Welcoming Maa Durga to Earth with Kalparambha, Bilva Nimantran (invoking Devi under the Bilva tree), and sacred evening Bodhon & Amantran.",
        "bn": "বিল্ববৃক্ষ তলে দেবীর বোধন, অধিবাস ও আমন্ত্রণের মাধ্যমে শারদীয়া দুর্গোৎসবের পুণ্য সূচনা — ঢাকের বাদ্য ও শঙ্খধ্বনিতে মহামায়ার আবাহন।",
        "hi": "बिल्व वृक्ष के नीचे देवी बोधन, कल्पारंभ और आमंत्रण के साथ दुर्गा पूजा महापर्व का भव्य शुभारंभ।"
      },
      "rituals": {
        "en": [
          "Perform Kalparambha & Devi Bodhon in evening",
          "Invite Maa Durga at Bilva tree (Amantran & Adhivas)",
          "Tie yellow Shashthi Devi thread around children's wrist"
        ],
        "bn": [
          "সকালে কল্পারম্ভ ও সন্ধ্যায় বেলতলায় দেবী বোধন",
          "আমন্ত্রণ ও অধিবাস পূজা",
          "সন্তানদের মঙ্গলে ষষ্ঠী সূত্র ধারণ ও চণ্ডীপাঠ"
        ],
        "hi": [
          "कल्पारंभ व संध्या बिल्व निमंत्रण",
          "देवी बोधन व अधिवास पूजन",
          "बच्चों व परिवार के कल्याण की प्रार्थना"
        ]
      }
    },
    {
      "id": "maha-saptami",
      "name": {
        "en": "Durga Puja Maha Saptami (Navapatrika)",
        "bn": "শারদীয়া মহাসপ্তমী ও নবপত্রিকা প্রবেশ",
        "hi": "दुर्गा पूजा महासप्तमी व नवपत्रिका"
      },
      "dateStr": "2028-09-25",
      "date": {
        "en": "September 25, 2028",
        "bn": "২৫ সেপ্টেম্বর, ২০২৮",
        "hi": "२५ सितंबर २०२८"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Saptami",
        "bn": "আশ্বিন শুক্লা মহাসপ্তমী",
        "hi": "अश्विन शुक्ल सप्तमी"
      },
      "tithi_window": "6:57 AM – 6:33 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Pran Pratishtha",
        "bn": "নবপত্রিকা স্নান",
        "hi": "महासप्तमी"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:26 AM – 8:26 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:26 AM – 8:26 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:26 AM – 8:26 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Mula",
        "bn": "মূলা",
        "hi": "मूल"
      },
      "nakshatra_index": 18,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Planetary Balance via 9 Plants: Offer 9 seasonal fruits/flowers at Saptami morning Anjali to harmonize all 9 Navagrahas.",
        "bn": "নবগ্রহ শান্তি (নবপত্রিকা দর্শন): মহাসপ্তমীর সকালে নবপত্রিকা দর্শন ও অঞ্জলি নবগ্রহের অশুভ প্রভাব দূর করে।",
        "hi": "नवग्रह संतुलन: महासप्तमी प्रातः नवपत्रिका दर्शन व 9 प्रकार के फल-पुष्प अर्पण से नवग्रह शांत होते हैं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नवपत्रिका वासिन्यै श्रीदुर्गायै नमो नमः ॥",
      "desc": {
        "en": "Morning river bath of Navapatrika (nine sacred plants symbolizing nine forms of Durga — 'Kolabou'), followed by Chakshu Daan and Pran Pratishtha.",
        "bn": "প্রভাতে গঙ্গাতীরে কলাবউ বা নবপত্রিকা স্নান, চক্ষুদান ও প্রাণপ্রতিষ্ঠার মধ্য দিয়ে মৃন্ময়ী প্রতিমায় চিন্ময়ী মায়ের আবির্ভাব ও অঞ্জলি।",
        "hi": "प्रातः नवपत्रिका (नौ दिव्य वनस्पतियों) के महास्नान व प्राण-प्रतिष्ठा द्वारा मां दुर्गा के विग्रह में चैतन्य आवहन।"
      },
      "rituals": {
        "en": [
          "Perform sacred river/pond bath of Navapatrika at dawn",
          "Complete Chakshu Daan & Pran Pratishtha of Maa Durga",
          "Offer Maha Saptami Pushpanjali"
        ],
        "bn": [
          "প্রভাতে নবপত্রিকা (কলাবউ) স্নান ও স্থাপন",
          "চক্ষুদান, প্রাণপ্রতিষ্ঠা ও সপ্তমী বিহিত পূজা",
          "প্রভাতে পুষ্পাঞ্জলি ও ভোগ নিবেদন"
        ],
        "hi": [
          "प्रातः नवपत्रिका महास्नान व स्थापना",
          "देवी नेत्रदान एवं प्राण-प्रतिष्ठा",
          "सप्तमी पुष्पांजलि व भोग अर्पण"
        ]
      }
    },
    {
      "id": "durga-puja",
      "name": {
        "en": "Durga Puja Maha Ashtami & Sandhi Puja",
        "bn": "মহাষ্টমী ও সন্ধিপূজা (৪৮ মিনিট সন্ধিক্ষণ)",
        "hi": "दुर्गा महाष्टमी एवं संधि पूजा"
      },
      "dateStr": "2028-09-26",
      "date": {
        "en": "September 26, 2028",
        "bn": "২৬ সেপ্টেম্বর, ২০২৮",
        "hi": "२६ सितंबर २०२८"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Ashtami & Sandhi Kaal",
        "bn": "আশ্বিন শুক্লা মহাষ্টমী ও সন্ধিক্ষণ",
        "hi": "अश्विन शुक्ल महाष्टमी एवं संधि काल"
      },
      "tithi_window": "6:33 AM – 6:58 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Mahishasura Mardini",
        "bn": "মহাষ্টমী ও সন্ধিপূজা",
        "hi": "महाष्टमी पर्व"
      },
      "accentColor": "#BE123C",
      "muhurat": {
        "en": "Sandhi Puja (48m): 6:34 AM – 7:22 AM",
        "bn": "সন্ধিপূজা ক্ষণ (৪৮ মি.): 6:34 AM – 7:22 AM",
        "hi": "संधि पूजा (48 मिनट): 6:34 AM – 7:22 AM"
      },
      "parana": {
        "en": "Sashthi: Sep 24 · Saptami: Sep 25 · Ashtami: Sep 26 · Navami: Sep 27 · Dashami: Sep 28",
        "bn": "মহাষষ্ঠী: Sep 24 · মহাসপ্তমী: Sep 25 · মহাষ্টমী: Sep 26 · মহানবমী: Sep 27 · বিজয়া: Sep 28",
        "hi": "महाषष्ठी: Sep 24 · महासप्तमी: Sep 25 · महाष्टमी: Sep 26 · महानवमी: Sep 27 · विजयादशमी: Sep 28"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Ketu & Fear Removal (Sutra): Light lotus/108 lamps during exact Sandhi Kaal and offer red hibiscus to Devi.",
        "bn": "রাহু-কেতু ও বাধা ধ্বংস: সন্ধিপূজার ৪৮ মিনিটের সন্ধিক্ষণে প্রদীপ প্রজ্জ্বলন ও রক্তজবা পুষ্পাঞ্জলি অসীম সুরক্ষা দেয়।",
        "hi": "राहु-केतु व संकट निवारण: संधि काल के 48 मिनट में दीप जलाकर देवी को लाल गुड़हल अर्पित करने से अभय प्राप्त होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके । शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥",
      "desc": {
        "en": "Pinnacle of Durga Puja featuring Maha Ashtami Pushpanjali, Kumari Puja, and the sacred 48-minute Sandhi Puja at the exact astronomical Ashtami–Navami junction.",
        "bn": "শারদীয়া দুর্গোৎসবের সর্বশ্রেষ্ঠ ক্ষণ মহাষ্টমী। প্রভাতে অঞ্জলি, কুমারী পূজা এবং অষ্টমী-নবমীর নিখুঁত ৪৮ মিনিটের সন্ধিক্ষণে ১০৮ পদ্মে সন্ধিপূজা।",
        "hi": "शारदीय दुर्गा पूजा का चरम पर्व महाष्टमी व कन्या पूजन। अष्टमी-नवमी के सटीक 48 मिनट के संधिकाल में 108 कमल व दीपों से संधि पूजा।"
      },
      "rituals": {
        "en": [
          "Morning fast & Maha Ashtami Pushpanjali with Bilva leaves",
          "Perform Kumari Puja honoring young girls",
          "Light 108 earthen lamps & offer 108 lotuses at exact Sandhi Puja window",
          "Perform Dhunuchi Arati in evening"
        ],
        "bn": [
          "মহাষ্টমীর সকালে উপবাস থেকে বেলপাতা-ফুলে পুষ্পাঞ্জলি",
          "কুমারী পূজা ও মাতৃবন্দনা",
          "ঠিক সন্ধিক্ষণের ৪৮ মিনিটে ১০৮ প্রদীপ ও ১০৮ পদ্মে চামুণ্ডা পূজা",
          "সন্ধ্যায় ধুনুচি আরতি"
        ],
        "hi": [
          "महाष्टमी व्रत एवं बेलपत्र से पुष्पांजलि",
          "कन्या पूजन व भोजन अर्पण",
          "सटीक संधि पूजा समय में 108 दीप व कमल अर्पण",
          "मां दुर्गा की भव्य संध्या आरती"
        ]
      }
    },
    {
      "id": "dussehra-vijayadashami",
      "name": {
        "en": "Bijoya Dashami & Dussehra",
        "bn": "বিজয়া দশমী ও দশেরা",
        "hi": "विजयादशमी एवं दशहरा"
      },
      "dateStr": "2028-09-27",
      "date": {
        "en": "September 27, 2028",
        "bn": "২৭ সেপ্টেম্বর, ২০২৮",
        "hi": "२७ सितंबर २०२८"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Dashami (Aparahna)",
        "bn": "আশ্বিন শুক্লা দশমী",
        "hi": "अश्विन शुक्ल दशमी"
      },
      "tithi_window": "8:09 AM – 9:55 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Triumph of Dharma",
        "bn": "শুভ বিজয়া",
        "hi": "विजय पर्व"
      },
      "accentColor": "#B91C1C",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:39 PM – 3:03 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:39 PM – 3:03 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:39 PM – 3:03 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Victory Yoga (Aparahna): Worship Shami tree leaves and perform Aparajita Devi prayer in Aparahna.",
        "bn": "শনি ও কর্ম-বিজয় উপায়: অপরাহ্নে অপরাজিতা পূজা ও শমীপত্র অর্পণ নতুন কর্মে সাফল্য এনে দেয়।",
        "hi": "शनि व विजय योग: अपराह्न में शमी वृक्ष और अपराजिता देवी की पूजा करियर व कार्यों में विजय दिलाती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रामो राजमणिः सदा विजयते रामं रमेशं भजे ॥",
      "desc": {
        "en": "Culmination of Durga Puja and Navratri celebrating Goddess Durga's victory over Mahishasura and Lord Rama's triumph over Ravana. Observed with Sindoor Khela, Shastra Puja & Bijoya greetings.",
        "bn": "মা দুর্গার দেবীবরণ, সিঁদুর খেলা, বিসর্জন এবং বিজয়া দশমীর প্রীতি কোলাকুলি ও গুরুজন প্রণামের মহোৎসব।",
        "hi": "भगवान श्री राम की रावण पर विजय, अपराजिता व शस्त्र पूजन, सिंदूर खेला और बड़ों से विजया का आशीर्वाद लेने का महापर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aparajita Puja & Shami tree worship in Aparahna",
          "Married women perform Sindoor Khela before Visarjan",
          "Seek elders' blessings (Pronam) & exchange sweets",
          "Burn symbolic effigies of ego (Ravana Dahan)"
        ],
        "bn": [
          "অপরাহ্নে অপরাজিতা দেবী পূজা ও দর্পণ বিসর্জন",
          "দেবীবরণ ও সিঁদুর খেলা",
          "গুরুজনদের প্রণাম ও ছোটদের স্নেহাশীষ",
          "বিজয়ার কোলাকুলি ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "अपराह्न में शस्त्र व अपराजिता देवी पूजन",
          "सिंदूर खेला व मां की विदाई",
          "शमी पत्र धारण व बड़ों का चरण स्पर्श",
          "रावण दहन कर असत्य पर सत्य की विजय स्मरण"
        ]
      }
    },
    {
      "id": "maha-navami",
      "name": {
        "en": "Durga Puja Maha Navami (Homa & Yajna)",
        "bn": "শারদীয়া মহানবমী ও মহাযজ্ঞ",
        "hi": "दुर्गा महानवमी व हवन"
      },
      "dateStr": "2028-09-27",
      "date": {
        "en": "September 27, 2028",
        "bn": "২৭ সেপ্টেম্বর, ২০২৮",
        "hi": "२७ सितंबर २०२८"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Navami",
        "bn": "আশ্বিন শুক্লা মহানবমী",
        "hi": "अश्विन शुक्ल नवमी"
      },
      "tithi_window": "6:58 AM – 8:09 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Maha Homa & Yajna",
        "bn": "মহানবমী যজ্ঞ",
        "hi": "महानवमी"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 5:26 AM – 8:26 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:26 AM – 8:26 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:26 AM – 8:26 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mars & Ketu Fire Purification: Perform or attend Navami Homa with pure cow ghee, sesame & Bilva wood; honor young girls with sweets.",
        "bn": "মঙ্গল ও কেতু শুদ্ধি: মহানবমীর হোমযজ্ঞে বেলকাঠ-ঘি-তিল আহুতি এবং কুমারী কন্যাদের মিষ্টি ও বস্ত্র দান কর্মবাধা কাটায়।",
        "hi": "मंगल व केतु शुद्धि: महानवमी हवन में गाय का घी, तिल व बेल समिधा अर्पित कर कन्या पूजन करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमस्ते शरण्ये शिवे सानुकम्पे नमस्ते जगद्व्यापिके विश्वरूपे ॥",
      "desc": {
        "en": "Ninth day of Shakti worship featuring Maha Navami Pushpanjali, Kanya Pujan (for Siddhidatri Maa), and the grand sacred Homa (fire sacrifice).",
        "bn": "শারদীয়া দুর্গোৎসবের নবমী তিথি — প্রভাতে মহানবমী পূজা, কুমারী/কন্যা পূজন, ১০৮ বলিদান-হোমযজ্ঞ ও সন্ধ্যায় আরতি।",
        "hi": "मां सिद्धिदात्री की आराधना का पावन महानवमी पर्व। प्रातः कन्या पूजन, चंडी हवन (महायज्ञ) एवं भव्य आरती।"
      },
      "rituals": {
        "en": [
          "Perform Maha Navami Pushpanjali & Devi Stuti",
          "Conduct Kanya Pujan (honoring nine girls)",
          "Offer Purnahuti in sacred Maha Navami Homa"
        ],
        "bn": [
          "প্রভাতে মহানবমীর বিহিত পূজা ও পুষ্পাঞ্জলি",
          "বেলকাঠ ও শুদ্ধ ঘিতে হোম-যজ্ঞ ও পূর্ণাহুতি",
          "নবমীর মহাভোগ ও সন্ধ্যায় আরতি"
        ],
        "hi": [
          "महानवमी विशेष पूजन व पुष्पांजलि",
          "नौ कन्याओं का पूजन व भोज",
          "हवन में पूर्णाहुति व महाआरती"
        ]
      }
    },
    {
      "id": "kojagari-lakshmi-puja",
      "name": {
        "en": "Kojagari Lakshmi Puja & Sharad Purnima",
        "bn": "কোজাগরী লক্ষ্মীপূজা (শারদ পূর্ণিমা)",
        "hi": "शरद पूर्णिमा (कोजागरी लक्ष्मी पूजा)"
      },
      "dateStr": "2028-10-02",
      "date": {
        "en": "October 2, 2028",
        "bn": "২ অক্টোবর, ২০২৮",
        "hi": "२ अक्टूबर २०२८"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Ashvina Purnima (Midnight Vigil)",
        "bn": "আশ্বিন কোজাগরী পূর্ণিমা",
        "hi": "अश्विन शरद पूर्णिमा"
      },
      "tithi_window": "7:34 PM – 9:54 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wealth & Moon Nectar",
        "bn": "ধনলক্ষ্মী পূজা",
        "hi": "अमृत वर्षा"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Nishita Kaal: 11:01 PM – 11:49 PM",
        "bn": "নিশীথ কাল পূজা: 11:01 PM – 11:49 PM",
        "hi": "निशीथ काल पूजा: 11:01 PM – 11:49 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 10,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Lakshmi Siddhi (Sutra #56): Place cow-milk Kheer under moonlight in a silver/clean vessel and eat next morning for vitality.",
        "bn": "চন্দ্র-লক্ষ্মী যোগ (সূত্র #৫৬): খোলা আকাশের নিচে চন্দ্রালোকে পায়েস রেখে পরদিন গ্রহণ করলে চন্দ্রদোষ নাশ ও স্বাস্থ্য-ধন বৃদ্ধি হয়।",
        "hi": "चंद्र-लक्ष्मी उपाय (सूत्र #56): चांदनी रात में खुले आकाश के नीचे खीर रखकर प्रातः प्रसाद ग्रहण करने से आरोग्य व धन बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॐ महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Sacred full moon night of Goddess Mahalakshmi ('Ko Jagarti? — Who stays awake?'). Moon showers 16 kalas of healing nectar onto kheer placed beneath open moonlight.",
        "bn": "বাঙালির ঘরে ঘরে কোজাগরী মা লক্ষ্মীর আরাধনা ও আলপনা। শাস্ত্রমতে আজ ১৬ কলায় পূর্ণ চন্দ্রের অমৃতকণা বর্ষিত হয়।",
        "hi": "मां महालक्ष्मी के रात्रि जागरण की कोजागरी पूर्णिमा। सोलह कलाओं से युक्त चंद्रमा की चांदनी में खीर रखने से आरोग्य व अमृत कृपा मिलती है।"
      },
      "rituals": {
        "en": [
          "Draw rice-flour Alpona & Lakshmi footprints at doorway",
          "Worship Goddess Lakshmi at Nishita / evening with Kauri & owl emblem",
          "Offer coconut laddoo (Narkel Naru), paddy stalks & Kheer",
          "Leave Kheer under open moonlight"
        ],
        "bn": [
          "দরজায় চালের গুঁড়োর আলপনা ও লক্ষ্মীর পদচিহ্ন অঙ্কন",
          "প্রদোষ ও নিশীথে লক্ষ্মী পাঁচালী পাঠ ও পূজা",
          "নারকেল নাড়ু, খই, মুড়কি ও পায়েস ভোগ",
          "চন্দ্রালোকে পায়েস স্থাপন"
        ],
        "hi": [
          "प्रवेश द्वार पर स्वास्तिक व मां लक्ष्मी के पदचिह्न बनाएं",
          "रात्रि में महालक्ष्मी स्तोत्र व कनकधारा पाठ",
          "चांदनी में गाय के दूध की खीर रखें",
          "रात्रि जागरण कर दीप दान करें"
        ]
      }
    },
    {
      "id": "karwa-chauth",
      "name": {
        "en": "Karwa Chauth",
        "bn": "করবা চৌথ ব্রত",
        "hi": "करवा चौथ व्रत"
      },
      "dateStr": "2028-10-07",
      "date": {
        "en": "October 7, 2028",
        "bn": "৭ অক্টোবর, ২০২৮",
        "hi": "७ अक्टूबर २०२८"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Krishna Chaturthi (Chandrodaya)",
        "bn": "কৃষ্ণা চতুর্থী (চন্দ্রোদয়)",
        "hi": "कार्तिक कृष्ण चतुर्थी (चंद्रोदय)"
      },
      "tithi_window": "3:35 AM – 4:51 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Marital Harmony",
        "bn": "দাম্পত্য ব্রত",
        "hi": "अखंड सौभाग्य"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Puja: 5:18 PM – 6:48 PM · Moonrise: 7:29 PM",
        "bn": "সন্ধ্যা পূজা: 5:18 PM – 6:48 PM · চন্দ্রোদয়: 7:29 PM",
        "hi": "पूजा: 5:18 PM – 6:48 PM · चंद्रोदय: 7:29 PM"
      },
      "parana": {
        "en": "Moonrise (Arghya): 7:29 PM",
        "bn": "চন্দ্রোদয় ও অর্ঘ্য: 7:29 PM",
        "hi": "चंद्रोदय व अर्घ्य: 7:29 PM"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Krittika",
        "bn": "কৃত্তিকা",
        "hi": "कृत्तिका"
      },
      "nakshatra_index": 2,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Venus & Moon Harmony: Offer Arghya to rising Moon through sieve with raw milk & white flowers for relationship harmony.",
        "bn": "শুক্র ও চন্দ্র মঙ্গল: চন্দ্রোদয়ের পর চালুনি ও কাঁচা দুধের অর্ঘ্যে দাম্পত্য সম্পর্ক মধুর ও স্থায়ী হয়।",
        "hi": "शुक्र व चंद्र बल: चंद्रोदय पर चलनी से चंद्र दर्शन कर कच्चे दूध से अर्घ्य देने से दांपत्य प्रेम प्रगाढ़ होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमः शिवायै शर्वाण्यै सौभाग्यं सन्ततिं शुभाम् । प्रयच्छ भक्तियुक्तानां नारीणां हरवल्लभे ॥",
      "desc": {
        "en": "Sacred Nirjala fast observed by married women from sunrise until Moonrise for spouse's longevity, marital bliss, and Goddess Chauth Mata / Shiva-Parvati blessings.",
        "bn": "দাম্পত্য কল্যাণ ও স্বামীর দীর্ঘায়ু কামনায় চন্দ্রোদয় পর্যন্ত নির্জলা উপবাস ও সন্ধ্যায় চন্দ্রকে অর্ঘ্য দানের পবিত্র ব্রত।",
        "hi": "पति की दीर्घायु और अखंड सौभाग्य के लिए सूर्योदय से चंद्रोदय तक निर्जला व्रत एवं चंद्रमा को अर्घ्य देने का पावन पर्व।"
      },
      "rituals": {
        "en": [
          "Take dawn Sargi meal before sunrise",
          "Listen to Karwa Chauth Vrat Katha in afternoon",
          "Break fast only after local Moonrise sight & Arghya",
          "Seek spouse & elders' blessings"
        ],
        "bn": [
          "সূর্যোদয়ের পূর্বে সরগী গ্রহণ করে নির্জলা সংকল্প",
          "বিকেলে করবা চৌথ ব্রতকথা শ্রবণ",
          "স্থানীয় চন্দ্রোদয়ের পর চন্দ্রার্ঘ্য দিয়ে উপবাস ভঙ্গ",
          "গুরুজনদের প্রণাম"
        ],
        "hi": [
          "सूर्योदय पूर्व सरगी ग्रहण कर व्रत संकल्प",
          "सायंकाल करवा चौथ व्रत कथा का श्रवण",
          "स्थानीय चंद्रोदय उपरांत अर्घ्य देकर व्रत खोलें",
          "बड़ों के चरण स्पर्श कर आशीर्वाद लें"
        ]
      }
    },
    {
      "id": "dhanteras",
      "name": {
        "en": "Dhanteras (Dhanvantari Trayodashi)",
        "bn": "ধনতেরাস (ধন্বন্তরি ত্রয়োদশী)",
        "hi": "धनतेरस (धन्वंतरि जयंती)"
      },
      "dateStr": "2028-10-15",
      "date": {
        "en": "October 15, 2028",
        "bn": "১৫ অক্টোবর, ২০২৮",
        "hi": "१५ अक्टूबर २०२८"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Krishna Trayodashi (Pradosh)",
        "bn": "কৃষ্ণা ত্রয়োদশী (প্রদোষ কাল)",
        "hi": "कार्तिक कृष्ण त्रयोदशी (प्रदोष)"
      },
      "tithi_window": "7:17 PM – 3:45 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Health & Wealth",
        "bn": "ধন ও আরোগ্য",
        "hi": "धन एवं आरोग्य"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 7:17 PM – 7:35 PM",
        "bn": "প্রদোষ কাল পূজা: 7:17 PM – 7:35 PM",
        "hi": "प्रदोष काल पूजा: 7:17 PM – 7:35 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Purva Phalguni",
        "bn": "পূর্বফল্গুনী",
        "hi": "पूर्व फाल्गुनी"
      },
      "nakshatra_index": 10,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Health & Wealth Protection (Lal Kitab): Light 4-wick mustard-oil Yama Deepam outside doorway facing South in Pradosh Kaal.",
        "bn": "আরোগ্য ও অর্থ রক্ষা: প্রদোষ কালে ঘরের বাইরে দক্ষিণমুখী চৌমুখী প্রদীপ (যমদীপ) জ্বালিয়ে ধনে বীজ ও ধাতু ক্রয় করুন।",
        "hi": "आरोग्य व धन रक्षा: प्रदोष काल में मुख्य द्वार के बाहर दक्षिणमुखी चौमुखी यम दीपक प्रज्वलित करें व साबुत धनिया खरीदें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते महासुदर्शनाय वासुदेवाय धन्वन्तरये ॥",
      "desc": {
        "en": "Commencement of the 5-day Deepavali festival honoring Lord Dhanvantari (God of Ayurveda), Kubera, and Yama Deepam for health and prosperity.",
        "bn": "দীপাবলি পঞ্চোৎসবের প্রথম দিন — আয়ুর্বেদের জনক ভগবান ধন্বন্তরি ও কুবেরের পূজা, স্বর্ণ-রৌপ্য-পাত্র ক্রয় এবং দক্ষিণমুখী যমদীপ দান।",
        "hi": "पंचदिवसीय दीपोत्सव का प्रथम दिन — आरोग्य देवता भगवान धन्वंतरि व कुबेर जी का पूजन, शुभ धातु क्रय व यम दीपदान।"
      },
      "rituals": {
        "en": [
          "Perform Dhanvantari & Kubera Puja during Pradosh Kaal",
          "Purchase brass/silver utensil, gold, or coriander seeds",
          "Light South-facing 4-wick Yama Deepam outdoors",
          "Prepare clean home entrance for Diwali"
        ],
        "bn": [
          "প্রদোষ কালে ধন্বন্তরি, লক্ষ্মী ও কুবেরের পূজা",
          "পিতল/রুপোর পাত্র, স্বর্ণ বা গোটা ধনে ক্রয়",
          "সন্ধ্যায় বাইরে দক্ষিণমুখী যমপ্রদীপ প্রজ্জ্বলন",
          "ঘর আলোকসজ্জার প্রস্তুতি"
        ],
        "hi": [
          "प्रदोष काल में धन्वंतरि व कुबेर पूजन",
          "सोना-चांदी, पीतल के बर्तन या धनिया क्रय करें",
          "दक्षिण दिशा की ओर यम दीपदान करें",
          "दीपोत्सव की स्वच्छता व सजावट"
        ]
      }
    },
    {
      "id": "diwali",
      "name": {
        "en": "Diwali (Lakshmi-Ganesha Puja)",
        "bn": "দীপাবলি ও মহালক্ষ্মী পূজা",
        "hi": "दीपावली (महालक्ष्मी पूजन)"
      },
      "dateStr": "2028-10-17",
      "date": {
        "en": "October 17, 2028",
        "bn": "১৭ অক্টোবর, ২০২৮",
        "hi": "१७ अक्टूबर २०२८"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Kartika Amavasya (Pradosh Kaal)",
        "bn": "কার্তিক অমাবস্যা (প্রদোষ কাল)",
        "hi": "कार्तिक अमावस्या (प्रदोष काल)"
      },
      "tithi_window": "12:05 PM – 8:26 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Festival of Lights",
        "bn": "আলোর মহোৎসব",
        "hi": "दीपोत्सव"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 5:09 PM – 7:33 PM",
        "bn": "প্রদোষ কাল পূজা: 5:09 PM – 7:33 PM",
        "hi": "प्रदोष काल पूजा: 5:09 PM – 7:33 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Sarva-Graha Illumination (Siddh Sutra): Light earthen ghee/mustard diyas in every corner and keep a clay piggy bank in the West direction.",
        "bn": "সর্বগ্রহ ও লক্ষ্মী কৃপা: প্রতিটি ঘরে ঘিয়ের প্রদীপ ও পশ্চিম কোণে মাটির ভাঁড়ে সঞ্চয় স্থাপন করলে অর্থ-স্থায়িত্ব বাড়ে।",
        "hi": "लक्ष्मी-गणेश सिद्धि: घर के हर कोने में घी/तिल के दीपक जलाएं तथा पश्चिम दिशा में मिट्टी की गुल्लक में धन संचय प्रारंभ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ तमसो मा ज्योतिर्गमय । ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॥",
      "desc": {
        "en": "Grand Festival of Lights celebrating Lord Rama's return to Ayodhya and Pradosh Kaal Lakshmi-Ganesha-Kuber Puja for auspicious wealth and wisdom.",
        "bn": "তমসো মা জ্যোতির্গময় — প্রদোষ কালে মা মহালক্ষ্মী, গণেশ ও কুবের পূজা এবং গৃহ জুড়ে সারিবদ্ধ দীপাবলির প্রদীপ প্রজ্বলন।",
        "hi": "श्री राम के अयोध्या आगमन का महापर्व। प्रदोष व स्थिर लग्न में महालक्ष्मी, गणेश व कुबेर पूजन तथा संपूर्ण घर का दीप-अलंकृतीकरण।"
      },
      "rituals": {
        "en": [
          "Illuminate residence with rows of earthen oil/ghee Diyas",
          "Perform Lakshmi-Ganesha-Kuber Puja in Pradosh Kaal",
          "Recite Shri Suktam & Kanakadhara Stotram",
          "Draw door rangoli/Alpona & share sweets"
        ],
        "bn": [
          "ঘরের সর্বত্র সারি সারি মাটির প্রদীপ প্রজ্বলন",
          "প্রদোষে অলক্ষ্মী বিদায় ও লক্ষ্মী-গণেশ পূজা",
          "শ্রীসূক্ত ও লক্ষ্মী পাঁচালি পাঠ",
          "দরজায় আলপনা ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "प्रदोष व स्थिर लग्न में लक्ष्मी-गणेश-कुबेर पूजन",
          "घर के प्रत्येक कोने में मिट्टी के दीपक प्रज्वलित करें",
          "द्वार पर शुभ लाभ, स्वास्तिक व रंगोली सजाएं",
          "श्री सूक्त व आरती उपरांत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "kali-puja",
      "name": {
        "en": "Shyama Kali Puja (Nishita Kaal)",
        "bn": "শ্রীশ্রী শ্যামা কালীপূজা (নিশীথ কাল)",
        "hi": "श्यामा काली पूजा (निशीथ काल)"
      },
      "dateStr": "2028-10-17",
      "date": {
        "en": "October 17, 2028",
        "bn": "১৭ অক্টোবর, ২০২৮",
        "hi": "१७ अक्टूबर २०२८"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Amavasya Nishita Kaal (Shyama Puja)",
        "bn": "অমাবস্যা নিশীথ কাল (শ্যামা পূজা)",
        "hi": "अमावस्या निशीथ काल (काली पूजा)"
      },
      "tithi_window": "12:05 PM – 8:26 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Shyama Puja",
        "bn": "শ্যামা কালীপূজা",
        "hi": "निशीथ काली"
      },
      "accentColor": "#7C3AED",
      "muhurat": {
        "en": "Nishita Kaal: 10:57 PM – 11:45 PM",
        "bn": "নিশীথ কাল পূজা: 10:57 PM – 11:45 PM",
        "hi": "निशीथ काल पूजा: 10:57 PM – 11:45 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Shani & Fear Removal (Lal Kitab): Offer 108 red hibiscus garland & mustard-oil lamp in Nishita Kaal; recite Kali Kavach.",
        "bn": "রাহু-শনি ও অশুভ নাশ: নিশীথ কালে ১০৮ রক্তজবার মালা ও সর্ষের তেলের প্রদীপ নিবেদন করে কালী কবচ পাঠ করুন।",
        "hi": "राहु-शनि व भय मुक्ति: निशीथ काल में मां काली को लाल गुड़हल की माला व सरसों के तेल का दीप अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ क्रीं कालिकायै नमः । जयन्ती मङ्गला काली भद्रकाली कपालिनी ॥",
      "desc": {
        "en": "Revered Bengali & Tantrik worship of Dakshina Kali performed strictly in midnight Nishita Kaal when Amavasya prevails at midnight, destroying fear, Rahu-Shani affliction, and darkness.",
        "bn": "বাঙালির অন্যতম শ্রেষ্ঠ মহোৎসব — অমাবস্যার নিশীথ কালে মা শ্যামা কালীর মহাপূজা, ১০৮ প্রদীপ ও রক্তজবা অর্পণ, চণ্ডীপাঠ ও অঞ্জলি।",
        "hi": "बंगाल व तंत्र परंपरा की पावन निशीथ काली पूजा। अमावस्या की अर्धरात्रि में मां दक्षिणा काली की अर्चना राहु-शनि व सर्वबाधा का नाश करती है।"
      },
      "rituals": {
        "en": [
          "Fast during daytime & purify puja altar",
          "Worship Dakshina Kali strictly in midnight Nishita Kaal",
          "Offer red hibiscus flowers, sweets & lotus",
          "Chant Kali Sahasranama or Adya Stotram"
        ],
        "bn": [
          "দিনের বেলা উপবাস ও নিশীথে মহাপূজার সংকল্প",
          "রক্তজবা মালা, বেলপাতা ও কারণ/পঞ্চমকার ভোগ অর্পণ",
          "চৌদ্দ শাক ও চৌদ্দ প্রদীপ (ভূত চতুর্দশী পূর্বদিন) পালন",
          "নিশীথে পুষ্পাঞ্জলি ও আরতি"
        ],
        "hi": [
          "दिन में उपवास व रात्रि निशीथ काल में महापूजा",
          "लाल गुड़हल की माला व नैवेद्य अर्पण",
          "काली सहस्रनाम व स्तोत्र पाठ",
          "अर्धरात्रि आरती व प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "bhai-dooj",
      "name": {
        "en": "Bhai Dooj (Bhai Phonta / Yama Dwitiya)",
        "bn": "ভাইফোঁটা (ভ্রাতৃদ্বিতীয়া)",
        "hi": "भाई दूज (यम द्वितीया)"
      },
      "dateStr": "2028-10-19",
      "date": {
        "en": "October 19, 2028",
        "bn": "১৯ অক্টোবর, ২০২৮",
        "hi": "१९ अक्टूबर २०२८"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Kartika Shukla Dwitiya",
        "bn": "কার্তিক শুক্লা ভ্রাতৃদ্বিতীয়া",
        "hi": "कार्तिक शुक्ल द्वितीया"
      },
      "tithi_window": "5:01 AM – 1:59 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sibling Grace",
        "bn": "ভ্রাতৃদ্বিতীয়া",
        "hi": "भ्रातृ स्नेह"
      },
      "accentColor": "#0EA5E9",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:30 PM – 2:49 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:30 PM – 2:49 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:30 PM – 2:49 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Swati",
        "bn": "স্বাতী",
        "hi": "स्वाति"
      },
      "nakshatra_index": 14,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Yama & Mars Shield: Apply white sandalwood + kajal/curd Phonta in Aparahna and exchange gifts harmoniously.",
        "bn": "দীর্ঘায়ু ও ভ্রাতৃ-মঙ্গল: অপরাহ্নে শ্বেতচন্দন, দই ও কাজলের ফোঁটা দিয়ে প্রীতি-উপহার বিনিময় করুন।",
        "hi": "यम-यमुना कृपा: अपराह्न मुहूर्त में चंदन-रोली तिलक कर मिष्ठान्न व उपहार आदान-प्रदान करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা ॥",
      "desc": {
        "en": "Sacred day honoring brother-sister love and Yama-Yamuna's blessing. Sisters apply sandalwood/kajal/yogurt tilak (Phonta) praying for their brothers' immortality.",
        "bn": "ভাইয়ের দীর্ঘায়ু কামনায় বোনদের চন্দন-দই-কাজলের ফোঁটা দান ('ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা') ও আনন্দভোজ।",
        "hi": "यम और यमुना के स्नेह से जुड़ा पावन भ्रातृद्वितीया पर्व। बहनें भाई के मस्तक पर रोली-अक्षत का तिलक कर दीर्घायु की प्रार्थना करती हैं।"
      },
      "rituals": {
        "en": [
          "Perform Bhai Phonta / Tikka ritual during Aparahna",
          "Place paddy, Durva & diya around brother's seat",
          "Apply sandalwood, yogurt & kajal tilak",
          "Serve festive lunch & exchange heartfelt gifts"
        ],
        "bn": [
          "অপরাহ্নে আসনে ধান-দূর্বা, শঙ্খ ও প্রদীপ স্থাপন",
          "চন্দন, দই ও কাজল দিয়ে ভাইয়ের কপালে ফোঁটা",
          "ভাই ও বোনদের প্রীতি-উপহার বিনিময়",
          "মধ্যাহ্নভোজ ও মিষ্টিমুখ"
        ],
        "hi": [
          "अपराह्न में भाई को आसन पर बैठाकर आरती व तिलक करें",
          "रोली, अक्षत व गोला भेंट करें",
          "मिष्ठान्न खिलाकर दीर्घायु की कामना करें",
          "स्नेहपूर्ण उपहार दें"
        ]
      }
    },
    {
      "id": "chhath-puja",
      "name": {
        "en": "Chhath Puja (Surya Shashthi)",
        "bn": "ছট পূজা (সূর্য ষষ্ঠী)",
        "hi": "छठ पूजा (सूर्य षष्ठी)"
      },
      "dateStr": "2028-10-23",
      "date": {
        "en": "October 23, 2028",
        "bn": "২৩ অক্টোবর, ২০২৮",
        "hi": "२३ अक्टूबर २०२८"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Kartika Shukla Shashthi",
        "bn": "কার্তিক শুক্লা ষষ্ঠী",
        "hi": "कार्तिक शुक्ल षष्ठी"
      },
      "tithi_window": "8:54 PM – 8:53 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Sun God Worship",
        "bn": "সূর্যদেব ও ছটী মাইয়া",
        "hi": "महापर्व छठ"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sandhya Arghya: 5:04 PM | Usha Arghya (Next Day): 5:36 AM",
        "bn": "সন্ধ্যা অর্ঘ্য: 5:04 PM | ঊষা অর্ঘ্য (পরদিন): 5:36 AM",
        "hi": "संध्या अर्घ्य: 5:04 PM | उषा अर्घ्य (अगले दिन): 5:36 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya, Health & Progeny Blessing (Sutra): Offer raw cow milk + water Arghya standing in river/pond facing Sun cleanly.",
        "bn": "সূর্য, স্বাস্থ্য ও সন্তান মঙ্গল: সূর্যকে কাঁচা দুধ ও জলের অর্ঘ্য নিবেদন করলে নেত্র, অস্থি ও সন্তান-ভাগ্য সুদৃঢ় হয়।",
        "hi": "सूर्य, स्वास्थ्य व संतान कृपा: जल में खड़े होकर सूर्य को कच्चे दूध व जल का अर्घ्य देने से आरोग्य व संतान सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ एहि सूर्य सहस्त्रांशो तेजोराशे जगत्पते । अनुकम्पय मां भक्त्या गृहाणार्घ्यं दिवाकर ॥",
      "desc": {
        "en": "Four-day Vedic mahaparva dedicated to Surya Bhagavan and Chhathi Maiya featuring 36-hour Nirjala fast and Arghya to both setting and next morning's rising Sun.",
        "bn": "প্রত্যক্ষ দেবতা সূর্য ও ছটী মাইয়ার চার দিনের মহাব্রত — নহায়-খায়, খরনা, অস্তগামী সূর্যকে সন্ধ্যা অর্ঘ্য ও পরদিন প্রভাতে উদীয়মান সূর্যকে ঊষা অর্ঘ্য।",
        "hi": "प्रत्यक्ष देव भगवान सूर्य व छठी मइया की उपासना का चार दिवसीय महापर्व — नहाय-खाय, खरना, सायंकालीन अर्घ्य एवं उषा अर्घ्य।"
      },
      "rituals": {
        "en": [
          "Four-day austerity: Nahay-Khay, Kharna, Sandhya & Usha Arghya",
          "Prepare pure Thekua in ghee & jaggery on clean stove",
          "Arrange seasonal fruits & sugarcane in bamboo Soop",
          "Offer Arghya to setting & next morning's rising Sun"
        ],
        "bn": [
          "চার দিনের সংযম: নহায়-খায়, খরনা, সন্ধ্যা অর্ঘ্য ও ঊষা অর্ঘ্য",
          "শুদ্ধ ঘি ও গুড়ে পবিত্র ঠেকুয়া প্রসাদ",
          "বাঁশের ডালা ও কুলোয় ফল, আখ ও প্রদীপ সাজানো",
          "জলে দাঁড়িয়ে অস্ত ও উদয়কালীন সূর্যার্ঘ্য"
        ],
        "hi": [
          "चार दिवसीय व्रत: नहाय-खाय, खरना, संध्या व उषा अर्घ्य",
          "शुद्ध घी व गुड़ से पवित्र ठेकुआ प्रसाद निर्माण",
          "बांस के सूप व दउरा में फल व गन्ना सजाएं",
          "अस्ताचल व उदीयमान सूर्य को अर्घ्य"
        ]
      }
    },
    {
      "id": "devutthana-ekadashi",
      "name": {
        "en": "Devutthana (Prabodhini) Ekadashi & Tulsi Vivah",
        "bn": "দেবউত্থান একাদশী ও তুলসী বিবাহ",
        "hi": "देवउठनी एकादशी एवं तुलसी विवाह"
      },
      "dateStr": "2028-10-28",
      "date": {
        "en": "October 28, 2028",
        "bn": "২৮ অক্টোবর, ২০২৮",
        "hi": "२८ अक्टूबर २०२८"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Kartika Shukla Ekadashi",
        "bn": "কার্তিক শুক্লা একাদশী",
        "hi": "कार्तिक शुक्ल एकादशी"
      },
      "tithi_window": "3:47 AM – 6:21 AM (+1d)",
      "category": "ekadashi",
      "badge": {
        "en": "Auspicious Awakened",
        "bn": "মহা একাদশী",
        "hi": "तुलसी विवाह"
      },
      "accentColor": "#10B981",
      "muhurat": {
        "en": "Puja Window: 5:38 AM – 7:38 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 5:38 AM – 7:38 AM",
        "hi": "प्रातः पूजा मुहूर्त: 5:38 AM – 7:38 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 5:39 AM – 8:00 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 5:39 AM – 8:00 AM",
        "hi": "द्वादशी पारण (अगले दिन): 5:39 AM – 8:00 AM"
      },
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Shatabhisha",
        "bn": "শতভিষা",
        "hi": "शतभिषा"
      },
      "nakshatra_index": 23,
      "moon_rashi_index": 10,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Vishnu & Marital Harmony: Light ghee lamp beneath Tulsi plant in evening and break fast in next morning's Parana window.",
        "bn": "বিষ্ণু ও দাম্পত্য মঙ্গল: সন্ধ্যায় তুলসী তলায় ঘিয়ের প্রদীপ জ্বালিয়ে পরদিন নির্দিষ্ট দ্বাদশী পারণ সময়ে ব্রত ভঙ্গ করুন।",
        "hi": "विष्णु व दांपत्य कृपा: संध्या में तुलसी जी के समक्ष घी का दीपक जलाकर अगले दिन शुभ पारण काल में व्रत खोलें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ उत्तिष्ठोत्तिष्ठ गोविन्द त्यज निद्रां जगत्पते । त्वयि सुप्ते जगत्सुप्तमुत्थिते चोत्थितं जगत् ॥",
      "desc": {
        "en": "Lord Vishnu awakens from Chaturmas cosmic slumber. Devotees perform Tulsi Vivah with Lord Shaligram, unlocking auspicious marriage & Griha Pravesh muhurats.",
        "bn": "চাতুর্মাস্যের পর শ্রীশ্রী হরির যোগনিদ্রা ভঙ্গ। তুলসী মঞ্চে শালগ্রাম শিলার সাথে তুলসী দেবীর বিবাহ ও শুভ মাঙ্গলিক কাজের সূচনা।",
        "hi": "चार माह के चातुर्मास पश्चात भगवान विष्णु का जागरण। तुलसी-शालिग्राम विवाह तथा सभी मांगलिक विवाह मुहूर्तों का पुनरारंभ।"
      },
      "rituals": {
        "en": [
          "Wake Lord Vishnu chanting awakening shlokas & blowing conch",
          "Solemnize Tulsi–Shaligram wedding",
          "Offer sugarcane, Ber & seasonal produce",
          "Observe grain-free fast & break at Parana time"
        ],
        "bn": [
          "শঙ্খ ও ঘণ্টা বাজিয়ে নারায়ণের জাগরণ বন্দনা",
          "তুলসী মঞ্চ সাজিয়ে শালগ্রাম-তুলসী বিবাহ",
          "আখ, পানিফল ও ফলমূল নিবেদন",
          "অন্ন-বর্জিত উপবাস ও পরদিন পারণ"
        ],
        "hi": [
          "शंख-घंटा ध्वनि से श्रीहरि का जागरण",
          "तुलसी-शालिग्राम मंगल विवाह",
          "गन्ना, सिंघाड़ा व आंवला अर्पण",
          "अन्न त्याग व्रत व पारण समय में फलाहार समाप्त"
        ]
      }
    },
    {
      "id": "gita-jayanti",
      "name": {
        "en": "Gita Jayanti (Mokshada Ekadashi)",
        "bn": "গীতা জয়ন্তী (মোক্ষদা একাদশী)",
        "hi": "गीता जयंती (मोक्षदा एकादशी)"
      },
      "dateStr": "2028-11-27",
      "date": {
        "en": "November 27, 2028",
        "bn": "২৭ নভেম্বর, ২০২৮",
        "hi": "२७ नवंबर २०२८"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Margashirsha Shukla Ekadashi",
        "bn": "অগ্রহায়ণ (মার্গশীর্ষ) শুক্লা একাদশী",
        "hi": "मार्गशीर्ष शुक्ल एकादशी"
      },
      "tithi_window": "11:59 PM – 2:18 AM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Eternal Wisdom",
        "bn": "গীতা জয়ন্তী",
        "hi": "गीता ज्ञान"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Puja Window: 5:57 AM – 7:57 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 5:57 AM – 7:57 AM",
        "hi": "प्रातः पूजा मुहूर्त: 5:57 AM – 7:57 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 5:57 AM – 8:18 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 5:57 AM – 8:18 AM",
        "hi": "द्वादशी पारण (अगले दिन): 5:57 AM – 8:18 AM"
      },
      "hindu_month": {
        "en": "Margashirsha",
        "bn": "অগ্রহায়ণ",
        "hi": "मार्गशीर्ष"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Dharma Clarity: Recite Bhagavad Gita Chapter 12/15 and gift a Gita book to a sincere student.",
        "bn": "ধর্ম ও গুরু-কৃপা: শ্রীমদ্ভগবদ্গীতার দ্বাদশ বা পঞ্চদশ অধ্যায় পাঠ এবং গীতা গ্রন্থ দান মানসিক দ্বন্দ্ব ও পিতৃ-বাধা দূর করে।",
        "hi": "धर्म व ज्ञान बल: श्रीमद्भगवद्गीता के 12वें या 15वें अध्याय का पाठ व पुस्तक भेंट करने से पितृ व निर्णय बाधा दूर होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ यदा यदा हि धर्मस्य ग्लानिर्भवति भारत । अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥",
      "desc": {
        "en": "Sacred anniversary of the Bhagavad Gita revealed by Lord Krishna to Arjuna at Kurukshetra, coinciding with Mokshada Ekadashi.",
        "bn": "কুরুক্ষেত্র রণাঙ্গনে ভগবান শ্রীকৃষ্ণের মুখনিঃসৃত অমর শ্রীমদ্ভগবদ্গীতা উপদেশের শুভ আবির্ভাব তিথি ও মোক্ষদা একাদশী।",
        "hi": "कुरुक्षेत्र में भगवान श्री कृष्ण द्वारा अर्जुन को दिए गए श्रीमद्भगवद्गीता उपदेश का पावन प्राकट्य दिवस एवं मोक्षदा एकादशी व्रत।"
      },
      "rituals": {
        "en": [
          "Worship the sacred Bhagavad Gita with flowers & lamp",
          "Recite all 18 chapters or selected Gita verses",
          "Observe Ekadashi fast for ancestors' liberation",
          "Share copies of the Gita with students"
        ],
        "bn": [
          "পুষ্প-চন্দনে শ্রীমদ্ভগবদ্গীতা গ্রন্থ পূজা",
          "গীতা অধ্যায় পাঠ ও শ্রবণ",
          "একাদশীর অন্নহীন ব্রত পালন ও পরদিন পারণ",
          "ভক্ত ও শিক্ষার্থীদের গীতা উপহার দান"
        ],
        "hi": [
          "गीता ग्रंथ का रोली-चंदन से पूजन",
          "श्रीमद्भगवद्गीता के अध्यायों का सस्वर पाठ",
          "पितरों की शांति हेतु एकादशी उपवास व पारण",
          "विद्यार्थियों को गीता भेंट करें"
        ]
      }
    }
  ],
  "2029": [
    {
      "id": "makar-sankranti",
      "name": {
        "en": "Makar Sankranti (Pongal)",
        "bn": "মকর সংক্রান্তি (পৌষ পার্বণ)",
        "hi": "मकर संक्रांति"
      },
      "dateStr": "2029-01-14",
      "date": {
        "en": "January 14, 2029",
        "bn": "১৪ জানুয়ারি, ২০২৯",
        "hi": "१४ जनवरी २०२९"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Solar Ingress into Capricorn (Uttarayan)",
        "bn": "সূর্যের মকর রাশিতে উত্তরায়ণ প্রবেশ",
        "hi": "सूर्य का मकर राशि में उत्तरायण प्रवेश"
      },
      "tithi_window": "Sankranti: 9:26 AM",
      "category": "major",
      "badge": {
        "en": "Harvest & Solar",
        "bn": "সূর্য সংক্রান্তি",
        "hi": "सौर पर्व"
      },
      "accentColor": "#F59E0B",
      "muhurat": {
        "en": "Punya Kaal: 9:26 AM – 5:12 PM (Ingress 9:26 AM)",
        "bn": "পুণ্যকাল: 9:26 AM – 5:12 PM (সংক্রান্তি 9:26 AM)",
        "hi": "पुण्य काल: 9:26 AM – 5:12 PM (संक्रांति 9:26 AM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Pausha",
        "bn": "পৌষ",
        "hi": "पौष"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Purva Ashadha",
        "bn": "পূর্বাষাঢ়া",
        "hi": "पूर्वाषाढ़ा"
      },
      "nakshatra_index": 19,
      "moon_rashi_index": 8,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Lal Kitab & Sutra Remedy: Offer copper-vessel Surya Arghya with red sandalwood and donate black sesame + jaggery to elders.",
        "bn": "সিদ্ধ সূত্র ও লাল কিতাব উপায়: তামার পাত্রে সূর্যার্ঘ্য ও কালো তিল-গুড় দান সূর্য ও শনি দোষ প্রশমন করে।",
        "hi": "सिद्ध सूत्र व लाल किताब उपाय: तांबे के लोटे से सूर्य अर्घ्य व काले तिल-गुड़ का दान सूर्य-शनि दोष शांत करता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ सूर्याय नमः आदित्याय विद्महे प्रभाकराय धीमहि ॥",
      "desc": {
        "en": "Sacred solar ingress into Makara (Capricorn) marking Uttarayan, the auspicious northern journey of the Sun. Celebrated with holy river dips, charity of sesame (til) & jaggery, and harvest feasts.",
        "bn": "সূর্যদেবের মকর রাশিতে উত্তরায়ণ গমন। পুণ্যস্নান, তিল-গুড় দান, পৌষ পার্বণের নতুন ধানের পিঠেপুলি উৎসব এবং শুভ সূচনা।",
        "hi": "सूर्यदेव का मकर राशि में प्रवेश और उत्तरायण का शुभारंभ। गंगा स्नान, तिल-गुड़ दान और नव अन्न का पावन उत्सव।"
      },
      "rituals": {
        "en": [
          "Holy bath at dawn with sesame seeds in water",
          "Surya Arghya in a copper Kalash facing East",
          "Donate Til, jaggery, khichdi, and warm clothes",
          "Share sesame-jaggery sweets for goodwill"
        ],
        "bn": [
          "প্রাতঃকালে স্নানের জলে কালো তিল মিশিয়ে পুণ্যস্নান",
          "তামার পাত্রে রক্তচন্দন ও লাল ফুল দিয়ে সূর্যার্ঘ্য",
          "তিল, গুড়, খিচুড়ি ও শীতবস্ত্র দান",
          "পৌষ পার্বণের পিঠেপুলি ও তিলকুট ভক্ষণ"
        ],
        "hi": [
          "प्रातः जल में तिल डालकर पवित्र स्नान",
          "तांबे के पात्र में रोली व लाल पुष्प डालकर सूर्य को अर्घ्य",
          "तिल, गुड़, खिचड़ी व ऊनी वस्त्रों का दान",
          "तिल-गुड़ प्रसाद का वितरण"
        ]
      }
    },
    {
      "id": "vasant-panchami",
      "name": {
        "en": "Saraswati Puja (Vasant Panchami)",
        "bn": "সরস্বতী পূজা (বসন্ত পঞ্চমী)",
        "hi": "सरस्वती पूजा (बसंत पंचमी)"
      },
      "dateStr": "2029-01-19",
      "date": {
        "en": "January 19, 2029",
        "bn": "১৯ জানুয়ারি, ২০২৯",
        "hi": "१९ जनवरी २०२९"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Magha Shukla Panchami",
        "bn": "মাঘ শুক্ল পঞ্চমী",
        "hi": "माघ शुक्ल पंचमी"
      },
      "tithi_window": "4:17 AM – 6:40 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wisdom & Arts",
        "bn": "বিদ্যা ও কলা",
        "hi": "विद्या व ज्ञान"
      },
      "accentColor": "#EAB308",
      "muhurat": {
        "en": "Madhyahna Puja: 10:41 AM – 12:53 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:41 AM – 12:53 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:41 AM – 12:53 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Purva Bhadrapada",
        "bn": "পূর্বভাদ্রপদ",
        "hi": "पूर्वभाद्रपद"
      },
      "nakshatra_index": 24,
      "moon_rashi_index": 10,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Budha & Guru Strength (Sutra): Keep North-East study desk bright & clean; offer yellow flowers for focus and speech clarity.",
        "bn": "বুধ ও বৃহস্পতি বলবর্ধক উপায়: ঈশান কোণে পড়ার টেবিল পরিষ্কার রেখে মা সরস্বতীকে পলাশ ও হলুদ ফুল নিবেদন করুন।",
        "hi": "बुध व गुरु बल उपाय: ईशान कोण में अध्ययन कक्ष स्वच्छ रखकर मां सरस्वती को पीले पुष्प अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ ऐं सरस्वत्यै नमः । या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता ॥",
      "desc": {
        "en": "Adoration of Goddess Saraswati, divine embodiment of wisdom, music, arts, and speech. Marks the arrival of Spring and Vidyarambha (Haathe-khori) for young learners.",
        "bn": "জ্ঞান, বিদ্যা, সুর ও শিল্পের দেবী মা সরস্বতীর মহতী আরাধনা। বসন্ত ঋতুর আবাহন ও শিশুদের বিদ্যারম্ভ বা হাতেখড়ির পুণ্য তিথি।",
        "hi": "विद्या, बुद्धि, वाणी और संगीत की अधिष्ठात्री मां सरस्वती का पावन आविर्भाव दिवस। विद्यारंभ संस्कार और पीले वस्त्र धारण का विधान।"
      },
      "rituals": {
        "en": [
          "Wear yellow or white sattvic garments",
          "Offer marigold, Palash blooms, and Ber fruit",
          "Bless books, pens, and musical instruments at the altar",
          "Initiate Haathe-khori for young children"
        ],
        "bn": [
          "হলুদ বা শ্বেত বসন পরিধান করে মাতৃবন্দনা",
          "পলাশ ফুল, গাঁদা ও কুল ফল নিবেদন করে পুষ্পাঞ্জলি",
          "বই, খাতা, কলম ও বাদ্যযন্ত্র দেবীর চরণে স্থাপন",
          "শিশুদের শুভ হাতেখড়ি অনুষ্ঠান"
        ],
        "hi": [
          "पीले या श्वेत वस्त्र पहनकर देवी सरस्वती का पूजन",
          "पीले गेंदे के पुष्प, पलाश व बेर अर्पित करें",
          "पुस्तकें, कलम व वाद्य यंत्रों का पूजन",
          "बच्चों का विद्यारंभ संस्कार करें"
        ]
      }
    },
    {
      "id": "maha-shivaratri",
      "name": {
        "en": "Maha Shivaratri",
        "bn": "মহা শিবরাত্রি",
        "hi": "महाशिवरात्रि"
      },
      "dateStr": "2029-02-11",
      "date": {
        "en": "February 11, 2029",
        "bn": "১১ ফেব্রুয়ারি, ২০২৯",
        "hi": "११ फ़रवरी २०२९"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Krishna Chaturdashi (Nishita Kaal)",
        "bn": "কৃষ্ণ চতুর্দশী (নিশীথ কাল)",
        "hi": "कृष्ण चतुर्दशी (निशीथ काल)"
      },
      "tithi_window": "1:30 PM – 2:34 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Supreme Vrat",
        "bn": "মহাব্রত",
        "hi": "महाव्रत"
      },
      "accentColor": "#6366F1",
      "muhurat": {
        "en": "Nishita Kaal: 11:26 PM – 12:14 AM (+1d)",
        "bn": "নিশীথ কাল পূজা: 11:26 PM – 12:14 AM (+1d)",
        "hi": "निशीथ काल पूजा: 11:26 PM – 12:14 AM (+1d)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Magha",
        "bn": "মাঘ",
        "hi": "माघ"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon, Rahu & Saturn Shield (Sutra #441): Offer raw milk + water on Shivling with 3-leaf Belpatra and chant Om Namah Shivaya 108x.",
        "bn": "চন্দ্র, রাহু ও শনি শান্তি (সূত্র #৪৪১): শিবলিঙ্গে কাঁচা দুধ-জল ও অখণ্ড বেলপাতা অর্পণ করে ১০৮ বার 'ওঁ নমঃ শিবায়' জপ করুন।",
        "hi": "चंद्र, राहु व शनि शांति (सूत्र #441): शिवलिंग पर कच्चा दूध-जल व अखंड बेलपत्र चढ़ाकर 'ॐ नमः शिवाय' की 1 माला जपें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥",
      "desc": {
        "en": "Cosmic night of Lord Shiva and Mata Parvati's sacred union. Observed with fasting, four-prahara Rudrabhishek, and Maha Mrityunjaya chanting during Nishita Kaal.",
        "bn": "দেবাদিদেব মহাদেব ও মা পার্বতীর দিব্য মিলন রাত্রি। অহোরাত্র উপবাস, চার প্রহরে শিবলিঙ্গে পঞ্চামৃত অভিষেক ও মহামৃত্যুঞ্জয় জপ।",
        "hi": "देवाधिदेव महादेव और माता पार्वती के दिव्य विवाह की परम पावन महारात्रि। निर्जला व्रत, चारों प्रहर रुद्राभिषेक एवं महामृत्युंजय मंत्र जप।"
      },
      "rituals": {
        "en": [
          "Observe Nirjala or Phalahar fast across day and night",
          "Perform 4-Prahara Shivling Abhishek (Milk, Curd, Ghee, Honey, Ganga jal)",
          "Offer unbroken 3-leaf Belpatra and white sandalwood",
          "Chant Maha Mrityunjaya Mantra in Nishita Kaal"
        ],
        "bn": [
          "দিন-রাত্রি নির্জলা বা ফলাহার ব্রত পালন",
          "চার প্রহরে দুধ, দধি, ঘৃত, মধু ও গঙ্গাজলে অভিষেক",
          "অখণ্ড ত্রিপত্র বেলপাতা, ধুতরো ও শ্বেতচন্দন অর্পণ",
          "নিশীথ কালে রুদ্রাভিষেক ও মহামৃত্যুঞ্জয় জপ"
        ],
        "hi": [
          "अहोरात्र निर्जला अथवा फलाहार व्रत का संकल्प",
          "चारों प्रहर शिवलिंग का पंचामृत से अभिषेक",
          "अखंड बिल्वपत्र, भस्म व श्वेत चंदन अर्पण",
          "निशीथ काल में महामृत्युंजय जप व आरती"
        ]
      }
    },
    {
      "id": "holi",
      "name": {
        "en": "Holi & Dol Yatra",
        "bn": "দোলযাত্রা ও হোলি (রঙোৎসব)",
        "hi": "होली एवं धुलेंडी"
      },
      "dateStr": "2029-02-28",
      "date": {
        "en": "February 28, 2029",
        "bn": "২৮ ফেব্রুয়ারি, ২০২৯",
        "hi": "२८ फ़रवरी २०२९"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Phalguna Purnima",
        "bn": "ফাল্গুনী পূর্ণিমা",
        "hi": "फाल्गुन पूर्णिमा"
      },
      "tithi_window": "2:05 AM – 10:40 PM",
      "category": "major",
      "badge": {
        "en": "Festival of Colors",
        "bn": "রঙের মহোৎসব",
        "hi": "रंगोत्सव"
      },
      "accentColor": "#EC4899",
      "muhurat": {
        "en": "Auspicious Morning: 5:58 AM – 8:58 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:58 AM – 8:58 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:58 AM – 8:58 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2085 · Shaka 1950 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Magha",
        "bn": "মঘা",
        "hi": "मघा"
      },
      "nakshatra_index": 9,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Chandra & Mangal Harmony (Siddh Sutra): Light camphor & offer coconut in Holika fire for mental clarity and obstacle removal.",
        "bn": "সিদ্ধ সূত্র উপায়: হোলিকা অগ্নিতে কর্পূর ও নারকেল আহুতি দিয়ে পূর্ণিমার চন্দ্রকে পায়েস অর্পণ করলে মানসিক অস্থিরতা দূর হয়।",
        "hi": "सिद्ध सूत्र उपाय: होलिका अग्नि में कपूर व नारियल अर्पित कर पूर्णिमा की चंद्र-कृपा से मानसिक शांति प्राप्त होती है।"
      },
      "caution": {
        "en": "Bhadra (Vishti Karana) Caution: 2:05 AM – 12:25 PM. Tie Rakhi / light Holika strictly after Bhadra concludes.",
        "bn": "ভদ্রা কাল (বিষ্টি করণ) সতর্কতা: 2:05 AM – 12:25 PM। এই সময় এড়িয়ে রাখী বা হোলিকা দহন করুন।",
        "hi": "भद्रा (विष्टि करण) सावधानी: 2:05 AM – 12:25 PM। भद्रा समाप्ति के उपरांत ही राखी या होलिका दहन शुभ है।"
      },
      "is_adhika": false,
      "shloka": "॥ राधे राधे गोविन्द गोविन्द राधे । वन्दे वृन्दावनचरं वन्दे गोपीमनोहरम् ॥",
      "desc": {
        "en": "Celebration of divine love of Sri Radha-Krishna (Dolotsav), Holika Dahan on the previous evening avoiding Bhadra, and joyous spring colors.",
        "bn": "শ্রীশ্রী রাধাকৃষ্ণের দোলপূর্ণিমা মহোৎসব। অশুভ শক্তির বিনাশে আগের সন্ধ্যায় ভদ্রামুক্ত কালে চাঁচর/হোলিকা দহন ও পরদিন আবির উৎসব।",
        "hi": "भक्त प्रह्लाद की भक्ति की विजय, भद्रा-रहित प्रदोष में होलिका दहन और अगले दिन राधा-कृष्ण का पावन रंगोत्सव।"
      },
      "rituals": {
        "en": [
          "Perform Holika Dahan on the preceding evening outside Bhadra Kaal",
          "Offer first organic Abir at the feet of Sri Radha-Krishna",
          "Play respectfully with herbal colors and flower petals",
          "Share sweets and seek blessings of elders"
        ],
        "bn": [
          "পূর্ব সন্ধ্যায় ভদ্রা কাল এড়িয়ে হোলিকা দহন বা চাঁচর",
          "রাধাকৃষ্ণের চরণে পবিত্র আবির ও দোল নিবেদন",
          "ভেষজ আবির ও ফুলে প্রীতি বিনিময়",
          "মালপোয়া ও মিষ্টি বিতরণ করে গুরুজনদের প্রণাম"
        ],
        "hi": [
          "पूर्व संध्या में भद्रा त्यागकर होलिका दहन पूजन",
          "राधा-कृष्ण को प्रथम अबीर-गुलाल अर्पित करें",
          "हर्बल गुलाल से सौहार्दपूर्ण होली खेलें",
          "गुझिया व ठंडाई का पारंपरिक प्रसाद बांटें"
        ]
      }
    },
    {
      "id": "nil-shashthi",
      "name": {
        "en": "Nil Shashthi (Nil Puja)",
        "bn": "নীলষষ্ঠী ও নীলপূজা",
        "hi": "नील षष्ठी (बंगाल लोकपर्व)"
      },
      "dateStr": "2029-04-12",
      "date": {
        "en": "April 12, 2029",
        "bn": "১২ এপ্রিল, ২০২৯",
        "hi": "१२ अप्रैल २०२९"
      },
      "dayOfWeek": {
        "en": "Thursday",
        "bn": "বৃহস্পতিবার",
        "hi": "गुरुवार"
      },
      "tithi": {
        "en": "Chaitra Sankranti Purva Dina",
        "bn": "চৈত্র সংক্রান্তির পূর্বদিন (শিব-নীলাবতী ব্রত)",
        "hi": "चैत्र संक्रांति पूर्व दिवस"
      },
      "tithi_window": "5:56 PM – 8:20 PM",
      "category": "vrat",
      "badge": {
        "en": "Children & Shiva Vrat",
        "bn": "সন্তান মঙ্গল ব্রত",
        "hi": "संतान कल्याण व्रत"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Evening Pradosh Puja: 5:56 PM – 8:20 PM",
        "bn": "সন্ধ্যা প্রদোষ নীলপূজা: 5:56 PM – 8:20 PM",
        "hi": "प्रदोष शिव पूजा: 5:56 PM – 8:20 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shiva & Progeny Shield: Mothers observe fast, light ghee diya on Shivling in evening, and offer Bilva leaves & Sabudana/fruits.",
        "bn": "সন্তান রক্ষা ও চন্দ্র-শনি শান্তি: সন্ধ্যায় শিবলিঙ্গে নীলকণ্ঠ/আকন্দ ফুল, বেলপাতা ও ঘিয়ের প্রদীপ দিয়ে মায়েরা সন্তানের মঙ্গলকামনা করেন।",
        "hi": "संतान रक्षा उपाय: प्रदोष काल में शिवलिंग पर बेलपत्र, आक पुष्प व घी का दीपक अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नीलकण्ठाय शर्वाय विरुपाक्षाय ते नमः ॥",
      "desc": {
        "en": "Beloved Bengali maternal fast observed one day before Chaitra Sankranti/Charak, worshipping Lord Shiva and Nilavati for the health and longevity of children.",
        "bn": "সন্তানের দীর্ঘায়ু ও মঙ্গল কামনায় বাংলার ঘরে ঘরে পালিত মায়েদের পবিত্র নীলষষ্ঠী ব্রত; সারা দিন উপবাস রেখে সন্ধ্যায় শিব-মাথায় জল ঢেলে প্রদীপ জ্বালানো হয়।",
        "hi": "संतान की दीर्घायु व आरोग्य के लिए चैत्र माह के अंत में भगवान शिव व नीलवती की विशेष आराधना।"
      },
      "rituals": {
        "en": [
          "Observe daytime fast for children's wellbeing",
          "Pour Ganges water & milk on Shivling in Pradosh Kaal",
          "Light earthen diya beside Shiva & break fast with non-grain fruit meal"
        ],
        "bn": [
          "সন্তানের মঙ্গলকামনায় নির্জলা বা ফলাহার উপবাস",
          "সন্ধ্যায় শিবলিঙ্গে জল-দুধ ও বেলপাতা অর্পণ করে প্রদীপ জ্বালানো",
          "সাবু, ফল ও মিষ্টান্ন দিয়ে ব্রত ভঙ্গ"
        ],
        "hi": [
          "संतान कल्याण हेतु दिन भर व्रत",
          "प्रदोष काल में शिवलिंग अभिषेक व दीप प्रज्वलन",
          "सात्विक फलाहार से पारण"
        ]
      }
    },
    {
      "id": "charak-puja",
      "name": {
        "en": "Charak Puja & Chaitra Sankranti (Gajan)",
        "bn": "চড়ক পূজা ও চৈত্র সংক্রান্তি (গাজন)",
        "hi": "चड़क पूजा व चैत्र संक्रांति"
      },
      "dateStr": "2029-04-13",
      "date": {
        "en": "April 13, 2029",
        "bn": "১৩ এপ্রিল, ২০২৯",
        "hi": "१३ अप्रैल २०२९"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Last Day of Chaitra (Sankranti)",
        "bn": "চৈত্র সংক্রান্তি ও গাজন সমাপ্তি",
        "hi": "चैत्र माह का अंतिम दिन (संक्रांति)"
      },
      "tithi_window": "5:18 AM – 5:56 PM",
      "category": "major",
      "badge": {
        "en": "Shiva Gajan",
        "bn": "চৈত্র সংক্রান্তি",
        "hi": "चैत्र संक्रांति"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sankranti & Puja Kaal: 5:18 AM – 5:56 PM",
        "bn": "সংক্রান্তি ও চড়ক পূজা: 5:18 AM – 5:56 PM",
        "hi": "पुण्य व गजन काल: 5:18 AM – 5:56 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Phalguna",
        "bn": "ফাল্গুন",
        "hi": "फाल्गुन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1435",
      "nakshatra": {
        "en": "Revati",
        "bn": "রেবতী",
        "hi": "रेवती"
      },
      "nakshatra_index": 26,
      "moon_rashi_index": 11,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Year-End Karmic Cleansing & Shani Relief: Take Chhatu/Neem-bitter herbs cleanly, donate earthen water pots, and chant Om Namah Shivaya.",
        "bn": "বর্ষশেষের শুদ্ধি ও শনি শান্তি: ছাতু-গুড়, নিম ও তিক্ত শাক সেবন এবং গাজন সন্ন্যাসীদের জল-দান পুরোনো বছর-দোষ কাটায়।",
        "hi": "वर्षांत शुद्धि व शनि शांति: सत्तू-गुड़ व नीम सेवन तथा शिव पूजन से पुरानी नकारात्मकता समाप्त होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । ॐ नमः शिवाय ॥",
      "desc": {
        "en": "Closing day of the Bengali solar year (Chaitra Sankranti) and culmination of Shiva Gajan rituals welcoming the New Year with purification and austerity.",
        "bn": "বাংলা সনের শেষ দিন চৈত্র সংক্রান্তি ও শিবের গাজন-চড়ক উৎসব। পুরাতন বছরের সব গ্লানি দূর করে নববর্ষ বরণের পবিত্র প্রস্তুতি।",
        "hi": "सौर वर्ष का अंतिम दिन व भगवान शिव के गजन-चड़क अनुष्ठान का समापन पर्व।"
      },
      "rituals": {
        "en": [
          "Purify home & sprinkle holy water before New Year",
          "Participate in Shiva Gajan & temple arati",
          "Eat traditional bitter/herbal meal (Panta/Chhatu) & donate water pots"
        ],
        "bn": [
          "ঘরদোর ধুয়ে-মুছে নতুন বছরের জন্য শুদ্ধিকরণ",
          "শিব-মন্দিরে গাজন ও চড়ক পূজা দর্শন",
          "তিক্ত ব্যঞ্জন, ছাতু-গুড় গ্রহণ ও জলদান"
        ],
        "hi": [
          "गृह शुद्धि व नवीन वर्ष का स्वागत",
          "शिव मंदिर में गजन-आरती व दर्शन",
          "पारंपरिक आहार व जल पात्र दान"
        ]
      }
    },
    {
      "id": "chaitra-navratri",
      "name": {
        "en": "Chaitra Navratri, Ugadi & Gudi Padwa",
        "bn": "বাসন্তী নবরাত্রি ও হিন্দু নবসংবৎসর",
        "hi": "चैत्र नवरात्रि, गुड़ी पड़वा एवं नवसंवत्सर"
      },
      "dateStr": "2029-04-14",
      "date": {
        "en": "April 14, 2029",
        "bn": "১৪ এপ্রিল, ২০২৯",
        "hi": "१४ अप्रैल २०२९"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Pratipada",
        "bn": "চৈত্র শুক্লা প্রতিপদ",
        "hi": "चैत्र शुक्ल प्रतिपदा"
      },
      "tithi_window": "3:10 AM – 5:33 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vedic New Year",
        "bn": "নব সংবৎসর",
        "hi": "नव संवत्सर"
      },
      "accentColor": "#F97316",
      "muhurat": {
        "en": "Auspicious Morning: 5:17 AM – 8:17 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:17 AM – 8:17 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:17 AM – 8:17 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Ashwini",
        "bn": "অশ্বিনী",
        "hi": "अश्विनी"
      },
      "nakshatra_index": 0,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Lagna & New Year Sankalp: Consume neem leaves + mishri at dawn (Ugadi/Gudi Padwa) and keep North-East sacred corner lit.",
        "bn": "নববর্ষ উপায়: প্রাতঃকালে নিমপাতা-মিশ্রি গ্রহণ ও ঈশান কোণে ঘটস্থাপন বছরভর আরোগ্য ও সুরক্ষা দেয়।",
        "hi": "नववर्ष उपाय: प्रातः नीम की कोंपलें व मिश्री ग्रहण कर ईशान कोण में घटस्थापना करने से वर्षभर आरोग्य रहता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ प्रथमं शैलपुत्री च द्वितीयं ब्रह्मचारिणी । तृतीयं चन्द्रघण्टेति कूष्माण्डेति चतुर्थकम् ॥",
      "desc": {
        "en": "Dawn of the Hindu Lunisolar New Year (Vikram Samvat & Shaka Samvat) and first day of 9-night Navadurga worship with Kalash Ghatasthapana.",
        "bn": "হিন্দু নব-সংবৎসরের শুভ সূচনা এবং মা দুর্গার নয় রূপের বাসন্তী নবরাত্রি আরাধনা। ঘটস্থাপন ও চণ্ডীপাঠের নয় পবিত্র দিন।",
        "hi": "हिंदू नव संवत्सर (विक्रम संवत) का शुभारंभ एवं शक्ति स्वरूपा मां दुर्गा की घटस्थापना सहित नौ दिवसीय उपासना।"
      },
      "rituals": {
        "en": [
          "Establish Kalash (Ghatasthapana) after morning bath",
          "Light unbroken Akhand Jyoti for 9 nights",
          "Recite Durga Saptashati / Chandi Path daily",
          "Maintain sattvic fasting diet"
        ],
        "bn": [
          "প্রাতঃস্নানের পর ঘটস্থাপন ও নবপত্রিকা পূজা",
          "নয় দিন অখণ্ড প্রদীপ প্রজ্জ্বলন",
          "দৈনিক শ্রীশ্রী চণ্ডীপাঠ ও নবদুর্গা বন্দনা",
          "সাত্ত্বিক নিরামিষ ব্রত পালন"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "नौ दिनों तक अखंड ज्योति प्रज्वलित रखें",
          "प्रतिदिन दुर्गा सप्तशती का पाठ करें",
          "सात्विक फलाहार व्रत रखें"
        ]
      }
    },
    {
      "id": "pohela-boishakh",
      "name": {
        "en": "Pohela Boishakh & Baisakhi (Mesha Sankranti)",
        "bn": "পয়লা বৈশাখ (শুভ নববর্ষ)",
        "hi": "बैसाखी एवं पोहेला बैसाख (मेष संक्रांति)"
      },
      "dateStr": "2029-04-14",
      "date": {
        "en": "April 14, 2029",
        "bn": "১৪ এপ্রিল, ২০২৯",
        "hi": "१४ अप्रैल २०२९"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Mesha Sankranti / 1st Boishakh",
        "bn": "মেষ সংক্রান্তি / ১লা বৈশাখ",
        "hi": "मेष संक्रांति / वैसाख प्रारंभ"
      },
      "tithi_window": "Sankranti: 3:54 AM",
      "category": "major",
      "badge": {
        "en": "Cultural New Year",
        "bn": "শুভ নববর্ষ",
        "hi": "नववर्ष"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Punya Kaal: 5:17 AM – 5:56 PM (Ingress 3:54 AM)",
        "bn": "পুণ্যকাল: 5:17 AM – 5:56 PM (সংক্রান্তি 3:54 AM)",
        "hi": "पुण्य काल: 5:17 AM – 5:56 PM (संक्रांति 3:54 AM)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Ashwini",
        "bn": "অশ্বিনী",
        "hi": "अश्विनी"
      },
      "nakshatra_index": 0,
      "moon_rashi_index": 0,
      "calculation_basis": "solar_ingress",
      "remedy": {
        "en": "Vyapar & Budha-Shukra Boost: Draw Swastika with vermilion on fresh ledger/notebook and feed green fodder or sweets.",
        "bn": "ব্যবসা উন্নতি উপায়: নতুন খাতায় সিঁদুর দিয়ে স্বস্তিক এঁকে গণেশ-লক্ষ্মী বন্দনা অর্থনৈতিক সমৃদ্ধি আনে।",
        "hi": "व्यापार वृद्धि उपाय: नए बहीखाते पर रोली से स्वास्तिक बनाकर गणेश-लक्ष्मी पूजन से स्थिर समृद्धि मिलती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ गं गणपतये नमः । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Bengali New Year (Noboborsho) and Baisakhi following Mesha Sankranti. Traders inaugurate Haalkhata account books with Lakshmi-Ganesh Puja.",
        "bn": "বাঙালির প্রাণের মহোৎসব শুভ নববর্ষ। নতুন লাল খেরোর খাতা বা হালখাতা উন্মোচন, সিদ্ধিদাতা গণেশ ও মা লক্ষ্মীর আরাধনা।",
        "hi": "सौर नववर्ष व वैसाखी पर्व। व्यापारी प्रतिष्ठानों में नवीन बहीखाता पूजन, गणेश-लक्ष्मी अर्चना और सुख-समृद्धि की कामना।"
      },
      "rituals": {
        "en": [
          "Morning elders' blessings and temple darshan",
          "Haalkhata ledger consecration with Swastika",
          "Wear fresh traditional clothes",
          "Exchange festive sweets & greetings"
        ],
        "bn": [
          "প্রভাতে গুরুজনদের প্রণাম ও মন্দির দর্শন",
          "লাল খেরোর খাতায় স্বস্তিক এঁকে হালখাতা পূজা",
          "নতুন বস্ত্র পরিধান",
          "মিষ্টিমুখ ও 'শুভ নববর্ষ' বিনিময়"
        ],
        "hi": [
          "प्रातः बड़ों का आशीर्वाद व मंदिर दर्शन",
          "नवीन बहीखाते पर स्वास्तिक बनाकर पूजन",
          "नए पारंपरिक वस्त्र धारण",
          "मिष्ठान्न वितरण व शुभकामनाएं"
        ]
      }
    },
    {
      "id": "ram-navami",
      "name": {
        "en": "Sri Ram Navami",
        "bn": "শ্রীরাম নবমী",
        "hi": "श्री राम नवमी"
      },
      "dateStr": "2029-04-23",
      "date": {
        "en": "April 23, 2029",
        "bn": "২৩ এপ্রিল, ২০২৯",
        "hi": "२३ अप्रैल २०२९"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Navami (Madhyahna)",
        "bn": "চৈত্র শুক্লা নবমী (মধ্যাহ্ন)",
        "hi": "चैत्र शुक्ल नवमी (मध्याह्न)"
      },
      "tithi_window": "12:54 PM – 11:30 AM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Divine Avatar",
        "bn": "অবতার জয়ন্তী",
        "hi": "अवतार जयंती"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Madhyahna Puja: 10:17 AM – 11:30 AM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:17 AM – 11:30 AM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:17 AM – 11:30 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Ashlesha",
        "bn": "অশ্লেষা",
        "hi": "आश्लेषा"
      },
      "nakshatra_index": 8,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya & Dharma Alignment (Sutra): Recite Sri Rama Raksha Stotra or Sundarkand at noon to stabilize leadership and family peace.",
        "bn": "ধর্ম ও সূর্য বল বৃদ্ধি: মধ্যাহ্নে শ্রীরাম রক্ষা স্তোত্র বা সুন্দরকাণ্ড পাঠ কর্মক্ষেত্রে মর্যাদা ও গৃহে শান্তি আনে।",
        "hi": "सूर्य व धर्म बल उपाय: मध्याह्न में राम रक्षा स्तोत्र या सुंदरकांड पाठ नेतृत्व व पारिवारिक सुख बढ़ाता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ श्री रामचन्द्र कृपालु भजु मन हरण भवभय दारुणम् । नवकञ्ज लोचन कञ्ज मुख करकञ्ज पद कञ्जारुणम् ॥",
      "desc": {
        "en": "Noon birth anniversary of Maryada Purushottam Lord Sri Rama, seventh avatar of Vishnu, marking the auspicious culmination of Chaitra Navratri.",
        "bn": "মর্যাদা পুরুষোত্তম ভগবান শ্রীরামচন্দ্রের অযোধ্যায় মধ্যাহ্নকালে শুভ আবির্ভাব তিথি ও বাসন্তী নবরাত্রির মহাপূর্ণাহুতি।",
        "hi": "मर्यादा पुरुषोत्तम भगवान श्री राम का मध्याह्न काल में प्राकट्य दिवस और चैत्र नवरात्रि हवन-कन्या पूजन।"
      },
      "rituals": {
        "en": [
          "Perform Panchamrit Abhishek of Sri Rama at midday",
          "Recite Rama Raksha Stotra or Sundarkand",
          "Honor 9 young girls in Kanya Pujan",
          "Share Panakam & prasad with devotees"
        ],
        "bn": [
          "মধ্যাহ্নে পঞ্চামৃত ও তুলসীজলে রামলালার অভিষেক",
          "শ্রীরাম রক্ষা স্তোত্র ও সুন্দরকাণ্ড পাঠ",
          "কুমারী পূজা ও অন্নদান",
          "পায়েস ও পঞ্চামৃত প্রসাদ বিতরণ"
        ],
        "hi": [
          "दोपहर 12 बजे पंचामृत अभिषेक व श्रृंगार",
          "राम रक्षा स्तोत्र या सुंदरकांड का पाठ",
          "नौ कन्याओं का पूजन एवं भोजन",
          "पंजीरी व पंचामृत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "hanuman-jayanti",
      "name": {
        "en": "Hanuman Jayanti",
        "bn": "হনুমান জয়ন্তী",
        "hi": "हनुमान जयंती"
      },
      "dateStr": "2029-04-28",
      "date": {
        "en": "April 28, 2029",
        "bn": "২৮ এপ্রিল, ২০২৯",
        "hi": "२८ अप्रैल २०२९"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Chaitra Shukla Purnima",
        "bn": "চৈত্র শুক্লা পূর্ণিমা",
        "hi": "चैत्र शुक्ल पूर्णिमा"
      },
      "tithi_window": "7:55 PM – 4:06 PM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Strength & Devotion",
        "bn": "বজরংবলী",
        "hi": "संकटमोचन"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:06 AM – 8:06 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:06 AM – 8:06 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:06 AM – 8:06 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Chaitra",
        "bn": "চৈত্র",
        "hi": "चैत्र"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Swati",
        "bn": "স্বাতী",
        "hi": "स्वाति"
      },
      "nakshatra_index": 14,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Manglik Relief (Lal Kitab): Offer jasmine oil + sindoor Chola to Hanumanji and distribute sweet boondi.",
        "bn": "শনি ও মাঙ্গলিক দোষ শান্তি: চামেলি তেল-সিঁদুর অর্পণ করে সুন্দরকাণ্ড বা হনুমান চালিশা পাঠ করুন।",
        "hi": "शनि व मंगल दोष शांति: चमेली तेल व सिंदूर का चोला अर्पित कर सुंदरकांड या हनुमान चालीसा पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ अतुलितबलधामं हेमशैलाभदेहं दनुजवनकृशानुं ज्ञानिनामग्रगण्यम् ॥",
      "desc": {
        "en": "Birth celebration of Lord Hanuman (Sankatmochan), the invincible symbol of courage, selfless service, and protection against Saturn/Mars afflictions.",
        "bn": "সঙ্কটমোচন শ্রীহনুমানের পুণ্য আবির্ভাব তিথি — শনি-মঙ্গল পীড়া নিবারণ এবং অসীম সাহস ও ভক্তির উৎস।",
        "hi": "संकटमोचन श्री हनुमान जी का प्राकट्य उत्सव — शनि व मंगल दोष निवारण तथा अपार बल, बुद्धि व भक्ति का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Chant Hanuman Chalisa & Bajrang Baan at dawn",
          "Offer saffron sindoor, jasmine oil & sweet boondi",
          "Recite Sundarkand chapter of Ramcharitmanas",
          "Distribute prasad and help elders"
        ],
        "bn": [
          "প্রভাতে হনুমান চালিশা ও সুন্দরকাণ্ড পাঠ",
          "সিঁদুর-তেল ও লাড্ডু ভোগ নিবেদন",
          "রামনাম সংকীর্তন",
          "দুঃস্থদের মিষ্টি ও অন্ন দান"
        ],
        "hi": [
          "प्रातः हनुमान चालीसा व सुंदरकांड पाठ",
          "चमेली तेल, सिंदूर व बूंदी के लड्डू का भोग",
          "श्री राम नाम कीर्तन",
          "जरूरतमंदों को प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "akshaya-tritiya",
      "name": {
        "en": "Akshaya Tritiya",
        "bn": "অক্ষয় তৃতীয়া",
        "hi": "अक्षय तृतीया (आखा तीज)"
      },
      "dateStr": "2029-05-16",
      "date": {
        "en": "May 16, 2029",
        "bn": "১৬ মে, ২০২৯",
        "hi": "१६ मई २०२९"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Vaishakha Shukla Tritiya",
        "bn": "বৈশাখ শুক্লা তৃতীয়া",
        "hi": "वैशाख शुक्ल तृतीया"
      },
      "tithi_window": "10:20 PM – 11:20 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Eternal Prosperity",
        "bn": "অক্ষয় সমৃদ্ধি",
        "hi": "अबूझ मुहूर्त"
      },
      "accentColor": "#CA8A04",
      "muhurat": {
        "en": "Auspicious Morning: 4:55 AM – 7:55 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:55 AM – 7:55 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:55 AM – 7:55 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Mrigashira",
        "bn": "মৃগশিরা",
        "hi": "मृगशिरा"
      },
      "nakshatra_index": 4,
      "moon_rashi_index": 2,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shukra & Guru Abundance (Lal Kitab): Donate cool drinking water pot (Ghada), rice, and barley; keep silver coin cleanly in North vault.",
        "bn": "লক্ষ্মী ও বৃহস্পতি কৃপা: জলভরা মাটির কলসি, চাল ও যব দান এবং উত্তর দিকের আলমারিতে রূপোর কয়েন স্থাপন করুন।",
        "hi": "लक्ष्मी व गुरु कृपा: जल से भरा मिट्टी का घड़ा, चावल व जौ दान करें तथा उत्तर दिशा की तिजोरी में चांदी का सिक्का रखें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते वासुदेवाय । ॐ श्रीं महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Unfailing Abujh Muhurat consecrated by Lord Vishnu & Goddess Lakshmi. Charity, new business launches, property purchases, and gold multiply eternally.",
        "bn": "অক্ষয় পুণ্য ও সমৃদ্ধির সর্বশ্রেষ্ঠ তিথি। এই দিনে দান, স্বর্ণ ক্রয় ও নতুন শুভ সূচনা চিরস্থায়ী ফল প্রদান করে।",
        "hi": "अक्षय पुण्य और धन-समृद्धि का सर्वसिद्ध अबूझ मुहूर्त। स्वर्ण खरीद, नवीन व्यापार, दान एवं परशुराम जयंती का पावन दिवस।"
      },
      "rituals": {
        "en": [
          "Worship Lord Vishnu & Mahalakshmi at dawn",
          "Buy gold, silver, or sacred utensils",
          "Donate water pots, fans, and food to travelers",
          "Launch auspicious contracts or investments"
        ],
        "bn": [
          "শ্রীবিষ্ণু ও মা লক্ষ্মীর চরণে পদ্ম ও তুলসী অর্পণ",
          "স্বর্ণ বা রৌপ্য অলঙ্কার ক্রয়",
          "জলভরা কলসি, ছাতা ও খাদ্য দান",
          "নতুন ব্যবসা বা গৃহ-সঙ্কল্প শুরু"
        ],
        "hi": [
          "श्री विष्णु-लक्ष्मी पूजन व कनकधारा स्तोत्र पाठ",
          "सोने-चांदी या नए पात्रों का क्रय",
          "जल का घड़ा, पंखा, छाता व अन्न दान",
          "नए कार्य व निवेश का अबूझ मुहूर्त"
        ]
      }
    },
    {
      "id": "vat-savitri",
      "name": {
        "en": "Vat Savitri Vrat & Savitri Amavasya",
        "bn": "সাবিত্রী ব্রত ও বট সাবিত্রী অমাবস্যা",
        "hi": "वट सावित्री व्रत (ज्येष्ठ अमावस्या)"
      },
      "dateStr": "2029-06-11",
      "date": {
        "en": "June 11, 2029",
        "bn": "১১ জুন, ২০২৯",
        "hi": "११ जून २०२९"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Jyeshtha Amavasya (Savitri Vrat)",
        "bn": "জ্যৈষ্ঠ কৃষ্ণা চতুর্দশী-অমাবস্যা (সাবিত্রী ব্রত)",
        "hi": "ज्येष्ठ कृष्ण अमावस्या (वट सावित्री)"
      },
      "tithi_window": "8:17 AM – 9:20 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Marital Longevity",
        "bn": "সাবিত্রী ব্রত",
        "hi": "वट सावित्री"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:57 PM – 3:39 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:57 PM – 3:39 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:57 PM – 3:39 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Vaishakha",
        "bn": "বৈশাখ",
        "hi": "वैशाख"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Rohini",
        "bn": "রোহিণী",
        "hi": "रोहिणी"
      },
      "nakshatra_index": 3,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani, Pitru & Marital Harmony: Wrap raw cotton thread 7 times around a Banyan (Vat) tree, offer Pitru Tarpan, and light a mustard-oil diya in the evening.",
        "bn": "শনি-পিতৃ ও দাম্পত্য সুরক্ষা: বটগাছের তলায় কাঁচা সুতো বেঁধে জল অর্পণ ও সন্ধ্যায় অশ্বত্থ বা বটমূলে প্রদীপ জ্বালান।",
        "hi": "शनि व अखंड सौभाग्य उपाय: बरगद वृक्ष पर कच्चा सूत 7 बार लपेटकर जल अर्पित करें व सायंकाल दीपक जलाएं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वट वृक्ष महाभाग महापाप विनाशन । सावित्री सहितं देवं ब्रह्म-विष्णु-शिवं भजे ॥",
      "desc": {
        "en": "Sacred observance honoring Sati Savitri's devotion that restored Satyavan's life from Yama. Married women worship the Banyan tree (Vat Vriksha) for marital longevity and Shani-Pitru peace.",
        "bn": "সতী সাবিত্রীর অটল ব্রতের পুণ্য তিথি। বটবৃক্ষ মূলে পূজা ও হলুদ-সাদা সুতো পরিক্রমার মাধ্যমে স্বামীর দীর্ঘায়ু ও পারিবারিক কল্যাণ কামনা করা হয়।",
        "hi": "सती सावित्री की अखंड पतिव्रता भक्ति का पावन पर्व। वट (बरगद) वृक्ष की पूजा व सात परिक्रमा कर सौभाग्य व दीर्घायु की कामना की जाती है।"
      },
      "rituals": {
        "en": [
          "Bathe cleanly & wear traditional red/yellow attire",
          "Worship Banyan tree with sandalwood, vermilion, seasonal mangoes & soaked gram",
          "Tie raw cotton thread around trunk 7 times",
          "Recite Savitri-Satyavan Katha and donate summer fruits/fan"
        ],
        "bn": [
          "স্নান সেরে বটবৃক্ষ বা সাবিত্রী ঘট স্থাপন",
          "আম-জাম-কাঁঠাল, ভেজানো ছোলা ও সিঁদুর নিবেদন",
          "বটগাছে কাঁচা সুতো জড়িয়ে সাতবার পরিক্রমা",
          "সাবিত্রী-সত্যবান ব্রতকথা শ্রবণ ও ফল দান"
        ],
        "hi": [
          "स्नान के बाद लाल या पीले वस्त्र धारण करें",
          "वट वृक्ष को जल, चंदन, भीगा चना व आम अर्पित करें",
          "कच्चा सूत लपेटकर 7 परिक्रमा करें",
          "वट सावित्री कथा सुनें व पंखा-फल दान करें"
        ]
      }
    },
    {
      "id": "jamai-shashthi",
      "name": {
        "en": "Jamai Shashthi & Aranya Shashthi",
        "bn": "জামাই ষষ্ঠী (অরণ্য ষষ্ঠী)",
        "hi": "अरण्य षष्ठी (जमाई षष्ठी)"
      },
      "dateStr": "2029-06-18",
      "date": {
        "en": "June 18, 2029",
        "bn": "১৮ জুন, ২০২৯",
        "hi": "१८ जून २०२९"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Jyeshtha Shukla Shashthi",
        "bn": "জ্যৈষ্ঠ শুক্লা ষষ্ঠী",
        "hi": "ज्येष्ठ शुक्ल षष्ठी"
      },
      "tithi_window": "7:50 AM – 6:19 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Family & Progeny",
        "bn": "পারিবারিক বন্ধন",
        "hi": "पारिवारिक पर्व"
      },
      "accentColor": "#059669",
      "muhurat": {
        "en": "Auspicious Morning: 4:52 AM – 7:52 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:52 AM – 7:52 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:52 AM – 7:52 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Jyeshtha",
        "bn": "জ্যৈষ্ঠ",
        "hi": "ज्येष्ठ"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Purva Phalguni",
        "bn": "পূর্বফল্গুনী",
        "hi": "पूर्व फाल्गुनी"
      },
      "nakshatra_index": 10,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Putrakaraka Blessing: Tie turmeric-dyed sacred thread (Shaat) and offer seasonal mango/jackfruit to elders.",
        "bn": "সন্তান ও দাম্পত্য মঙ্গল: মা ষষ্ঠীর হলুদ সুতো ধারণ করে আম-জাম-কাঁঠাল ও তালের পাখা দিয়ে আশীর্বাদ গ্রহণ করুন।",
        "hi": "संतान व सुख उपाय: माता षष्ठी को मौसमी फल अर्पित कर बड़ों से रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ षष्ठी देव्यै नमस्तस्यै वरेण्यै वरदायै च ॥",
      "desc": {
        "en": "Revered Bengali family observance honoring Devi Shashthi (guardian of children and progeny) alongside warm family feasts welcoming daughters and sons-in-law.",
        "bn": "সন্তান ও পরিবারের মঙ্গল কামনায় মা ষষ্ঠীর পবিত্র ব্রত এবং কন্যা-জামাতার দীর্ঘায়ু ও সৌভাগ্য কামনায় হলুদ সুতো (ষাট বাঁধা) ও উৎসবের ভোজ।",
        "hi": "संतान व परिवार के कल्याण की अधिष्ठात्री माता षष्ठी की आराधना और परिवार मिलन का पावन लोकपर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aranya Shashthi Puja under banyan/sacred altar",
          "Tie turmeric-dipped cotton thread blessing children & son-in-law",
          "Cool with hand-held palm fan chanting 'Shaat'",
          "Share traditional seasonal mango & sweets feast"
        ],
        "bn": [
          "বটতলা বা গৃহমন্দিরে মা ষষ্ঠীর অরণ্যষষ্ঠী পূজা",
          "হলুদ সুতো (ষাট) বেঁধে দূর্বা-ধান দিয়ে আশীর্বাদ",
          "তালপাতার পাখার হাওয়া ও ফোঁটা প্রদান",
          "আম-জাম-লিচু-কাঁঠাল ও প্রীতিভোজ"
        ],
        "hi": [
          "माता षष्ठी का पूजन कर परिवार कल्याण की प्रार्थना",
          "हल्दी रंगे रक्षासूत्र बांधना",
          "बड़ों से आशीर्वाद ग्रहण",
          "मौसमी फल व पारंपरिक भोजन"
        ]
      }
    },
    {
      "id": "jagannath-rath-yatra",
      "name": {
        "en": "Jagannath Rath Yatra",
        "bn": "শ্রীজগন্নাথ রথযাত্রা",
        "hi": "जगन्नाथ रथयात्रा"
      },
      "dateStr": "2029-07-13",
      "date": {
        "en": "July 13, 2029",
        "bn": "১৩ জুলাই, ২০২৯",
        "hi": "१३ जुलाई २०२९"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Dwitiya",
        "bn": "আষাঢ় শুক্লা দ্বিতীয়া",
        "hi": "आषाढ़ शुक्ल द्वितीया"
      },
      "tithi_window": "8:30 PM – 7:13 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Chariot",
        "bn": "মহাপ্রভুর রথ",
        "hi": "रथोत्सव"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 4:59 AM – 7:59 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 4:59 AM – 7:59 AM",
        "hi": "शुभ प्रातः मुहूर्त: 4:59 AM – 7:59 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Pushya",
        "bn": "পুষ্যা",
        "hi": "पुष्य"
      },
      "nakshatra_index": 7,
      "moon_rashi_index": 3,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitra & Moksha Grace: Chant 'Jai Jagannath' offering Tulsi-malpua prasad and feeding pilgrims.",
        "bn": "গুরু কৃপা ও পাপক্ষয়: তুলসীপত্রসহ মালপোয়া/গজা নিবেদন ও 'জয় জগন্নাথ' কীর্তনে গৃহের অশান্তি দূর হয়।",
        "hi": "गुरु व भक्ति कृपा: तुलसी दल सहित मालपुआ/खाजा का भोग लगाकर महाप्रसाद बांटें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रथे तु वामनं दृष्ट्वा पुनर्जन्म न विद्यते । ॐ जगन्नाथाय नमः ॥",
      "desc": {
        "en": "Lord Jagannath, Balabhadra, and Devi Subhadra ride grand wooden chariots to Gundicha Temple. Beholding the Lord on His chariot grants spiritual liberation.",
        "bn": "শ্রীক্ষেত্র পুরী ও সর্বত্র মহাপ্রভু জগন্নাথ, বলভদ্র ও মা সুভদ্রার রাজকীয় রথযাত্রা। রথের রশি স্পর্শ করা পরম সৌভাগ্যের প্রতীক।",
        "hi": "पुरी सहित सर्वत्र महाप्रभु जगन्नाथ, बलभद्र व देवी सुभद्रा की भव्य रथयात्रा। रथ के दर्शन और रस्सी खींचने से मोक्ष प्राप्ति।"
      },
      "rituals": {
        "en": [
          "Pull the chariot ropes chanting 'Jai Jagannath'",
          "Offer Chhappan Bhog, Malpua & Khaja",
          "Sing Harinam Sankirtan with Mridanga",
          "Receive & distribute Mahaprasad"
        ],
        "bn": [
          "ভক্তিভরে রথের পবিত্র রশি টানা",
          "৫৬ ভোগ, মালপোয়া ও খাজা-গজা নিবেদন",
          "মৃদঙ্গ-করতাল সহ হরিনাম সংকীর্তন",
          "ভক্তদের মধ্যে মহাপ্রসাদ বিতরণ"
        ],
        "hi": [
          "भक्तिपूर्वक रथ की रस्सी खींचना",
          "छप्पन भोग, मालपुआ व खाजा अर्पण",
          "भजन-संकीर्तन में सहभागिता",
          "महाप्रसाद ग्रहण व वितरण"
        ]
      }
    },
    {
      "id": "vipattarini-vrat",
      "name": {
        "en": "Bipattarini Devi Vrat (Saturday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (শনিবার)",
        "hi": "मां विपत्तारिणी व्रत (शनिवार)"
      },
      "dateStr": "2029-07-14",
      "date": {
        "en": "July 14, 2029",
        "bn": "১৪ জুলাই, ২০২৯",
        "hi": "१४ जुलाई २०२९"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "5:00 AM – 8:30 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 5:00 AM – 8:30 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 5:00 AM – 8:30 AM",
        "hi": "प्रातः देवी पूजन: 5:00 AM – 8:30 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Ashlesha",
        "bn": "অশ্লেষা",
        "hi": "आश्लेषा"
      },
      "nakshatra_index": 8,
      "moon_rashi_index": 4,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "vipattarini-vrat-2",
      "name": {
        "en": "Bipattarini Devi Vrat (Tuesday)",
        "bn": "মা বিপত্তারিণী পূজা ও ব্রত (মঙ্গলবার)",
        "hi": "मां विपत्तारिणी व्रत (मंगलवार)"
      },
      "dateStr": "2029-07-17",
      "date": {
        "en": "July 17, 2029",
        "bn": "১৭ জুলাই, ২০২৯",
        "hi": "१७ जुलाई २०२९"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Paksha (Rath–Ulta Rath)",
        "bn": "আষাঢ় শুক্ল পক্ষ (রথ ও উল্টোরথের মধ্যবর্তী)",
        "hi": "आषाढ़ शुक्ल पक्ष (रथयात्रा मध्य)"
      },
      "tithi_window": "5:01 AM – 8:31 AM",
      "category": "vrat",
      "badge": {
        "en": "Crisis Protection",
        "bn": "বিপত্তারিণী ব্রত",
        "hi": "संकट निवारण"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Morning Brata Puja: 5:01 AM – 8:31 AM",
        "bn": "প্রাতঃ বিপত্তারিণী পূজা: 5:01 AM – 8:31 AM",
        "hi": "प्रातः देवी पूजन: 5:01 AM – 8:31 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Uttara Phalguni",
        "bn": "উত্তরফল্গুনী",
        "hi": "उत्तर फाल्गुनी"
      },
      "nakshatra_index": 11,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mangal/Shani Crisis Shield: Offer 13 fruits, 13 hibiscus/flowers, and tie the 13-knotted red Bipattarini Dora thread.",
        "bn": "সর্ববিপদ নাশ ও মঙ্গল-শনি রক্ষা: ১৩ প্রকার ফল, ১৩ ফুল, ১৩ পান ও লাল তেরো-গিঁট তাগা (ডোরা) ধারণ করুন।",
        "hi": "संकट रक्षा उपाय: 13 प्रकार के फल, 13 पान-फूल अर्पित कर 13 गांठ वाला लाल रक्षासूत्र धारण करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ विपत्तारिणी देव्यै नमः । रक्ष रक्ष जगन्माते विपद्भ्यो नः सदा शिवे ॥",
      "desc": {
        "en": "Sacred Bengali Devi Vrat observed strictly on the Tuesday and Saturday falling between Rath Yatra and Ulta Rath, invoking Goddess Bipattarini to remove acute crises and obstacles.",
        "bn": "রথযাত্রা ও উল্টোরথের মধ্যবর্তী শুক্লপক্ষের শনি ও মঙ্গলবারে পালিত বাংলার অন্যতম শ্রেষ্ঠ ব্রত — ১৩ ফলের নৈবেদ্য ও ১৩ গিঁটের লাল তাগা ধারণে সর্ববিপদ দূর হয়।",
        "hi": "रथयात्रा व उल्टा रथ के मध्य आने वाले मंगल व शनिवार को संकटों से रक्षा हेतु मां विपत्तारिणी की विशेष पूजा व 13 फलों का अर्पण।"
      },
      "rituals": {
        "en": [
          "Offer 13 seasonal fruits, 13 betel leaves & 13 flowers",
          "Tie 13-knotted red sacred thread (Dora) consecrated by priest",
          "Observe fruit/luchi sattvic meal avoiding rice/meat",
          "Recite Bipattarini Brata Katha"
        ],
        "bn": [
          "১৩ রকম ফল, ১৩ পান-সুপারি ও ১৩ জবাফুল অর্পণ",
          "১৩ গিঁটের পবিত্র লাল ডোরা (তাগা) বাহুতে ধারণ",
          "অন্ন বর্জন করে লুচি ও ফল-নৈবেদ্য গ্রহণ",
          "মা বিপত্তারিণীর ব্রতকথা পাঠ ও অঞ্জলি"
        ],
        "hi": [
          "13 प्रकार के फल, पान व लाल फूल अर्पित करें",
          "13 गांठ वाला लाल रक्षा धागा धारण करें",
          "अन्न त्यागकर सात्विक फलहार लें",
          "विपत्तारिणी व्रत कथा का श्रवण करें"
        ]
      }
    },
    {
      "id": "guru-purnima",
      "name": {
        "en": "Guru Purnima (Vyasa Puja)",
        "bn": "গুরু পূর্ণিমা (ব্যাস পূজা)",
        "hi": "गुरु पूर्णिमा (व्यास पूजा)"
      },
      "dateStr": "2029-07-25",
      "date": {
        "en": "July 25, 2029",
        "bn": "২৫ জুলাই, ২০২৯",
        "hi": "२५ जुलाई २०२९"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Ashadha Shukla Purnima",
        "bn": "আষাঢ়ী পূর্ণিমা",
        "hi": "आषाढ़ पूर्णिमा"
      },
      "tithi_window": "7:50 PM – 7:05 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Spiritual Grace",
        "bn": "গুরু কৃপা",
        "hi": "गुरु कृपा"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Auspicious Morning: 5:04 AM – 8:04 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:04 AM – 8:04 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:04 AM – 8:04 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashadha",
        "bn": "আষাঢ়",
        "hi": "आषाढ़"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Moon Balance (Siddh Sutra #56): Apply saffron/turmeric tilak, offer yellow sweets/kheer to Guru/elders.",
        "bn": "বৃহস্পতি ও চন্দ্র শান্তি (সূত্র #৫৬): কপালে কেশর-হলুদের তিলক পরুন এবং গুরু বা গুরুজনকে হলুদ মিষ্টি ও পায়েস অর্পণ করুন।",
        "hi": "गुरु व चंद्र बल (सूत्र #56): माथे पर हल्दी-केसर का तिलक लगाएं व गुरुजनों को पीली मिठाई व खीर भेंट करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः । गुरुः साक्षात् परं ब्रह्म तस्मै श्रीगुरवे नमः ॥",
      "desc": {
        "en": "Reverent gratitude to spiritual teachers and Maharishi Veda Vyasa, compiler of the four Vedas, Brahma Sutras, and Mahabharata.",
        "bn": "অজ্ঞানতার অন্ধকার দূরকারী সদগুরুর শ্রীচরণে প্রণতি এবং মহর্ষি বেদব্যাসের পুণ্য জন্মজয়ন্তী উৎসব।",
        "hi": "सद्गुरु के प्रति कृतज्ञता व समर्पण का महापर्व तथा महामुनि महर्षि वेदव्यास जी का पावन प्राकट्य दिवस।"
      },
      "rituals": {
        "en": [
          "Perform Guru Paduka Puja with sandalwood",
          "Offer yellow cloth, fruits & Dakshina",
          "Chant Guru Gita & meditate in silence",
          "Seek Guru's blessings for righteous conduct"
        ],
        "bn": [
          "শ্রীগুরু পাদুকায় চন্দন ও পুষ্পাঞ্জলি",
          "বস্ত্র, ফলমূল ও গুরুদক্ষিণা অর্পণ",
          "গুরুগীতা পাঠ ও জপ-ধ্যান",
          "সদগুরু ও পিতামাতার চরণস্পর্শ"
        ],
        "hi": [
          "गुरु पादुका पूजन कर चरणामृत लें",
          "पीले वस्त्र, फल व गुरु दक्षिणा भेंट करें",
          "गुरु गीता व गुरु मंत्र का जप",
          "बड़ों व शिक्षकों का सम्मान करें"
        ]
      }
    },
    {
      "id": "raksha-bandhan",
      "name": {
        "en": "Raksha Bandhan (Jhulan Purnima)",
        "bn": "রাখীবন্ধন ও ঝুলন পূর্ণিমা",
        "hi": "रक्षाबंधन (श्रावणी पूर्णिमा)"
      },
      "dateStr": "2029-08-24",
      "date": {
        "en": "August 24, 2029",
        "bn": "২৪ আগস্ট, ২০২৯",
        "hi": "२४ अगस्त २०२९"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Shravana Shukla Purnima",
        "bn": "শ্রাবণী পূর্ণিমা",
        "hi": "श्रावण पूर्णिमा"
      },
      "tithi_window": "6:48 AM – 7:21 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sacred Bond",
        "bn": "স্নেহের বন্ধন",
        "hi": "रक्षा सूत्र"
      },
      "accentColor": "#0284C7",
      "muhurat": {
        "en": "Bhadra-Free Purnima Muhurat: 5:16 AM – 7:21 AM",
        "bn": "ভদ্রা-মুক্ত পূর্ণিমা মুহূর্ত: 5:16 AM – 7:21 AM",
        "hi": "भद्रा-मुक्त पूर्णिमा मुहूर्त: 5:16 AM – 7:21 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Dhanishta",
        "bn": "ধনিষ্ঠা",
        "hi": "धनिष्ठा"
      },
      "nakshatra_index": 22,
      "moon_rashi_index": 10,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Mars Shield (Siddh Sutra): Tie sacred silk/cotton Rakhi avoiding Bhadra Kaal; offer kheer to Moon in evening.",
        "bn": "চন্দ্র-মঙ্গল সমন্বয়: ভদ্রা বর্জন করে রাখী বাঁধুন ও সন্ধ্যায় চন্দ্রকে পায়েস ভোগ দিয়ে পরিবারের শান্তি কামনা করুন।",
        "hi": "चंद्र-मंगल संतुलन: भद्रा त्यागकर रक्षासूत्र बांधें व संध्या में चंद्रमा को खीर अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ येन बद्धो बली राजा दानवेन्द्रो महाबलः । तेन त्वामनुबध्नामि रक्षे मा चल मा चल ॥",
      "desc": {
        "en": "Celebration of sacred love and lifelong protection between brothers and sisters, strictly performed after Bhadra Kaal ends, alongside Shravani Upakarma.",
        "bn": "ভাই-বোনের স্নেহ ও সুরক্ষার পবিত্র বন্ধন এবং শ্রীরাধাকৃষ্ণের ঝুলন যাত্রার পূর্ণিমা। ভদ্রা কাল বর্জন করে রাখীবন্ধন শাস্ত্রসম্মত।",
        "hi": "भाई-बहन के असीम स्नेह, विश्वास और रक्षासूत्र का पावन पर्व — भद्रा काल का त्याग कर शुभ अपराह्न/प्रदोष में राखी बांधी जाती है।"
      },
      "rituals": {
        "en": [
          "Verify Bhadra Kaal has ended before tying Rakhi",
          "Prepare Aarti thali with Roli, Akshat, Diya & Sweets",
          "Apply Tilak, tie Rakhi on right wrist & perform Aarti",
          "Exchange blessings and protective gifts"
        ],
        "bn": [
          "ভদ্রা কাল শেষ হওয়ার পর রাখী বাঁধার প্রস্তুতি",
          "থালিতে চন্দন, ধান-দূর্বা, প্রদীপ ও মিষ্টি সাজান",
          "ভাইয়ের কপালে তিলক পরিয়ে ডান হাতে রাখী বাঁধুন",
          "মিষ্টিমুখ ও আশীর্বাদ বিনিময়"
        ],
        "hi": [
          "भद्रा काल समाप्ति की पुष्टि के बाद ही राखी बांधें",
          "रोली, अक्षत, दीपक व मिष्ठान्न से आरती थाल सजाएं",
          "भाई को तिलक कर दाहिने हाथ में राखी बांधें",
          "मिष्ठान्न व रक्षा का संकल्प साझा करें"
        ]
      }
    },
    {
      "id": "krishna-janmashtami",
      "name": {
        "en": "Sri Krishna Janmashtami",
        "bn": "শ্রীকৃষ্ণ জন্মাষ্টমী",
        "hi": "श्री कृष्ण जन्माष्टमी"
      },
      "dateStr": "2029-08-31",
      "date": {
        "en": "August 31, 2029",
        "bn": "৩১ আগস্ট, ২০২৯",
        "hi": "३१ अगस्त २०२९"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Krishna Ashtami (Nishita Kaal)",
        "bn": "কৃষ্ণাষ্টমী (নিশীথ কাল)",
        "hi": "कृष्ण अष्टमी (निशीथ काल)"
      },
      "tithi_window": "9:01 PM – 10:57 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Lord of Gita",
        "bn": "ভগবান শ্রীকৃষ্ণ",
        "hi": "नंदलाल"
      },
      "accentColor": "#06B6D4",
      "muhurat": {
        "en": "Nishita Kaal: 11:12 PM – 12:00 AM (+1d)",
        "bn": "নিশীথ কাল পূজা: 11:12 PM – 12:00 AM (+1d)",
        "hi": "निशीथ काल पूजा: 11:12 PM – 12:00 AM (+1d)"
      },
      "parana": {},
      "hindu_month": {
        "en": "Shravana",
        "bn": "শ্রাবণ",
        "hi": "श्रावण"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Krittika",
        "bn": "কৃত্তিকা",
        "hi": "कृत्तिका"
      },
      "nakshatra_index": 2,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Progeny Blessing (Sutra): Offer Tulsi leaf with Makhan-Mishri & silver flute to Bal Gopal for children's wellbeing.",
        "bn": "সন্তান ও চন্দ্র কৃপা: নাড়ুগোপালকে তুলসীপত্রসহ মাখন-মিশ্রি নিবেদন করলে গৃহে সুখ ও সন্তানের উন্নতি হয়।",
        "hi": "संतान व चंद्र बल: बाल गोपाल को तुलसी दल सहित माखन-मिश्री अर्पित करने से संतान व पारिवारिक सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वसुदेवसुतं देवं कंसचाणूरमर्दनम् । देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम् ॥",
      "desc": {
        "en": "Midnight incarnation of Lord Sri Krishna (8th avatar of Vishnu and speaker of the Bhagavad Gita). Celebrated with fasting till Nishita Kaal, Jhula, and Panchamrit Abhishek.",
        "bn": "ভগবান শ্রীকৃষ্ণের মথুরায় গভীর নিশীথে পুণ্য আবির্ভাব তিথি। সারাদিন উপবাস, মধ্যরাত্রিতে গোপাল অভিষেক, ঝুলন ও মাখন-মিশ্রি ভোগ।",
        "hi": "रोहिणी संयोग और निशीथ काल में भगवान श्री कृष्ण का पावन प्राकट्य। दिनभर व्रत, मध्यरात्रि पंचामृत अभिषेक और माखन-मिश्री भोग।"
      },
      "rituals": {
        "en": [
          "Fast calmly through daytime till midnight Janmotsav",
          "Abhishek of Bal Gopal with Panchamrit using conch shell",
          "Offer Makhan, Mishri, Dhaniya Panjiri & Tulsi",
          "Chant Hare Krishna Mahamantra & Gita Chapter 4"
        ],
        "bn": [
          "মধ্যরাত্রি পর্যন্ত উপবাস ও হরিনাম সংকীর্তন",
          "শঙ্খ দিয়ে গোপালের পঞ্চামৃত অভিষেক",
          "তুলসীসহ মাখন-মিশ্রি ও তালক্ষীর ভোগ",
          "হরে কৃষ্ণ মহামন্ত্র ও গীতা চতুর্থ অধ্যায় পাঠ"
        ],
        "hi": [
          "मध्यरात्रि तक व्रत व कृष्ण भजन कीर्तन",
          "शंख द्वारा पंचामृत व गंगाजल अभिषेक",
          "तुलसी दल सहित माखन-मिश्री व धनिए की पंजीरी भोग",
          "हरे कृष्ण महामंत्र जप व आरती"
        ]
      }
    },
    {
      "id": "ganesh-chaturthi",
      "name": {
        "en": "Ganesh Chaturthi (Vinayaka Chavithi)",
        "bn": "শ্রীগণেশ চতুর্থী",
        "hi": "गणेश चतुर्थी (विनायक चतुर्थी)"
      },
      "dateStr": "2029-09-11",
      "date": {
        "en": "September 11, 2029",
        "bn": "১১ সেপ্টেম্বর, ২০২৯",
        "hi": "११ सितंबर २०२९"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Bhadrapada Shukla Chaturthi (Madhyahna)",
        "bn": "ভাদ্র শুক্লা চতুর্থী (মধ্যাহ্ন)",
        "hi": "भाद्रपद शुक्ल चतुर्थी (मध्याह्न)"
      },
      "tithi_window": "6:09 AM – 2:57 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Vighnaharta",
        "bn": "বিঘ্নহর্তা গণেশ",
        "hi": "विघ्नहर्ता"
      },
      "accentColor": "#EF4444",
      "muhurat": {
        "en": "Madhyahna Puja: 10:18 AM – 12:47 PM",
        "bn": "মধ্যাহ্ন পূজা মুহূর্ত: 10:18 AM – 12:47 PM",
        "hi": "मध्याह्न पूजा मुहूर्त: 10:18 AM – 12:47 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Ketu & Obstacle Removal (Lal Kitab + Sutra): Recite Ganapati Atharvashirsha and avoid moon-sighting at night on Shukla Chaturthi.",
        "bn": "কেতু ও বাধা-নাশ উপায়: ২১টি দূর্বা নিবেদন করে গণপতি অথর্বশীর্ষ পাঠ এবং আজ রাতে চন্দ্রদর্শন বর্জন শাস্ত্রসম্মত।",
        "hi": "केतु व विघ्न निवारण: 21 दूर्वा अर्पित कर गणपति अथर्वशीर्ष पाठ करें और भाद्रपद शुक्ल चतुर्थी को चंद्र दर्शन से बचें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
      "desc": {
        "en": "Midday advent of Lord Ganesha, remover of all obstacles and lord of wisdom. Devotees perform Pranapratistha of eco-friendly clay idols with 21 Durva grass blades & Modak.",
        "bn": "সিদ্ধিদাতা ও বিঘ্নহর্তা শ্রীগণেশের মধ্যাহ্ন আবির্ভাব। মৃন্ময় মূর্তি প্রতিষ্ঠা, ২১টি দূর্বা, রক্তজবা ও মোদক নিবেদনের মহোৎসব।",
        "hi": "बुद्धि व रिद्धि-सिद्धि के दाता भगवान श्री गणेश का प्राकट्य दिवस। मिट्टी की प्रतिमा की प्राण-प्रतिष्ठा, 21 दूर्वा व मोदक अर्पण।"
      },
      "rituals": {
        "en": [
          "Install clay Ganesha idol facing East in Madhyahna",
          "Offer 21 fresh Durva grass blades & red hibiscus",
          "Present steamed Modakas & Laddoos",
          "Recite Ganapati Atharvashirsha Upanishad"
        ],
        "bn": [
          "মধ্যাহ্নে পূর্বমুখী মাটির গণেশ মূর্তি স্থাপন",
          "২১টি দূর্বাঘাস ও লাল জবাফুল সমর্পণ",
          "মোদক, লাড্ডু ও পঞ্চামৃত ভোগ",
          "গণপতি অথর্বশীর্ষ ও সঙ্কটনাশন স্তোত্র পাঠ"
        ],
        "hi": [
          "मध्याह्न काल में मिट्टी के गणेश की स्थापना",
          "21 दूर्वा दल व लाल गुड़हल अर्पित करें",
          "मोदक व लड्डू का भोग लगाएं",
          "गणपति अथर्वशीर्ष का पाठ करें"
        ]
      }
    },
    {
      "id": "mahalaya",
      "name": {
        "en": "Mahalaya (Sarvapitri Amavasya)",
        "bn": "মহালয়া (সর্বপিতৃ অমাবস্যা)",
        "hi": "महालय (सर्वपितृ अमावस्या)"
      },
      "dateStr": "2029-10-07",
      "date": {
        "en": "October 7, 2029",
        "bn": "৭ অক্টোবর, ২০২৯",
        "hi": "७ अक्टूबर २०२९"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Pitru Paksha Amavasya (Debipaksha Eve)",
        "bn": "মহালয়া অমাবস্যা (দেবীপক্ষের সূচনা)",
        "hi": "सर्वपितृ अमावस्या (पितृ विसर्जन)"
      },
      "tithi_window": "4:26 AM – 12:44 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Pitru Tarpan & Devi",
        "bn": "পিতৃতর্পণ ও দেবীপক্ষ",
        "hi": "पितृपक्ष समापन"
      },
      "accentColor": "#475569",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:35 PM – 2:56 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:35 PM – 2:56 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:35 PM – 2:56 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Bhadrapada",
        "bn": "ভাদ্র",
        "hi": "भाद्रपद"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Hasta",
        "bn": "হস্তা",
        "hi": "हस्त"
      },
      "nakshatra_index": 12,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Pitru Dosha & Surya-Rahu Pacification: Offer black sesame + Kusha water facing South in Aparahna and feed crows/cows.",
        "bn": "পিতৃদোষ ও রাহু-সূর্য শান্তি: অপরাহ্নে দক্ষিণমুখী হয়ে কুশ-তিল-জল তর্পণ ও কাক/গরুকে অন্নদান পিতৃআশীর্বাদ এনে দেয়।",
        "hi": "पितृदोष व राहु शांति: दक्षिणमुखी होकर तिल-कुश जल से तर्पण करें व कौवे-गाय को ग्रास दें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु मातृरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Culmination of 16-day Pitru Paksha with sacred ancestor Tarpan and Chandi Path heralding Devi Paksha & Durga Puja across Bengal and India.",
        "bn": "পিতৃপক্ষের সমাপ্তি ও দেবীপক্ষের শুভ সূচনা। ভোরবেলা পবিত্র নদীতে তর্পণ, চণ্ডীপাঠ এবং মা দুর্গার আগমনী আবাহন।",
        "hi": "सोलह दिवसीय पितृपक्ष का समापन, समस्त पूर्वजों का तर्पण-श्राद्ध और शक्ति आराधना के नवरात्र पर्व का पावन प्रवेश द्वार।"
      },
      "rituals": {
        "en": [
          "Offer Pitru Tarpan with water & black sesame facing South",
          "Listen to or recite Mahishasura Mardini / Chandi Path at dawn",
          "Donate food, cloth & ghee to needy in ancestors' honor",
          "Light evening earthen lamp outdoors guiding ancestors"
        ],
        "bn": [
          "প্রভাতে নদী বা জলাশয়ে পিতৃপুরুষদের উদ্দেশ্যে তিল-জল তর্পণ",
          "ভোরবেলা শ্রীশ্রী চণ্ডীপাঠ ও মহিষাসুরমর্দিনী শ্রবণ",
          "পিতৃপুরুষের নামে অন্ন-বস্ত্র দান",
          "সন্ধ্যায় গৃহপ্রাঙ্গণে প্রদীপ প্রজ্জ্বলন"
        ],
        "hi": [
          "दक्षिण दिशा की ओर मुख कर पितरों को तिल-जल तर्पण",
          "ब्राह्मण व जरूरतमंदों को सात्विक भोजन व दान",
          "गाय, कुत्ते व कौवे को पंचबलि ग्रास दें",
          "सायंकाल मुख्य द्वार पर पितृ-दीप जलाएं"
        ]
      }
    },
    {
      "id": "sharad-navratri",
      "name": {
        "en": "Sharad Navratri (Ghatasthapana)",
        "bn": "শারদীয়া নবরাত্রি ও কল্পারম্ভ",
        "hi": "शारदीय नवरात्रि (घटस्थापना)"
      },
      "dateStr": "2029-10-08",
      "date": {
        "en": "October 8, 2029",
        "bn": "৮ অক্টোবর, ২০২৯",
        "hi": "८ अक्टूबर २०२९"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Pratipada",
        "bn": "আশ্বিন শুক্লা প্রতিপদ",
        "hi": "अश्विन शुक्ल प्रतिपदा"
      },
      "tithi_window": "12:44 AM – 8:55 PM",
      "category": "major",
      "badge": {
        "en": "Nine Nights of Shakti",
        "bn": "নবরাত্রি সূচনা",
        "hi": "नवरात्रि आरंभ"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Auspicious Morning: 5:30 AM – 8:30 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:30 AM – 8:30 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:30 AM – 8:30 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Navagraha & Shukra Strength: Light pure ghee lamp daily and recite Argala Stotram / Siddha Kunjika Stotra.",
        "bn": "নবগ্রহ ও শুক্র সুরক্ষা: প্রতিদিন সন্ধ্যায় ঘিয়ের প্রদীপ জ্বালিয়ে অর্গলা স্তোত্র ও দেবী কবচ পাঠ করুন।",
        "hi": "नवग्रह व शक्ति रक्षा: प्रतिदिन शुद्ध घी की अखंड ज्योत व अर्गला/कुंजिका स्तोत्र का पाठ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता । नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः ॥",
      "desc": {
        "en": "Beginning of nine auspicious nights honoring the Navadurga forms of Adi Shakti with Kalash Ghatasthapana, fasting, and Devi Mahatmyam.",
        "bn": "আদি শক্তি মা দুর্গার শারদীয়া নবরাত্রি ও প্রতিপদ কল্পারম্ভ। কলস স্থাপন, নয় দিনের শুদ্ধ সাধনা ও চণ্ডীপাঠের সূচনা।",
        "hi": "आदिशक्ति मां दुर्गा के नौ स्वरूपों की महा-आराधना का शुभारंभ। शुभ मुहूर्त में कलश स्थापना, जौ बोना व नौ दिवसीय व्रत।"
      },
      "rituals": {
        "en": [
          "Perform Ghatasthapana with barley seeds & holy water",
          "Light Akhand Jyoti in South-East or altar center",
          "Worship Shailputri Maa on Day 1",
          "Observe sattvic diet avoiding tamasic foods"
        ],
        "bn": [
          "শুদ্ধ ঘটে গঙ্গাজল ও পঞ্চপল্লব সহ ঘটস্থাপন",
          "প্রদীপ প্রজ্জ্বলন ও চণ্ডীপাঠ সূচনা",
          "প্রথমা তিথিতে শৈলপুত্রী দেবীর পূজা",
          "সাত্ত্বিক ও সংযমী আহার"
        ],
        "hi": [
          "शुभ मुहूर्त में जौ बोकर घटस्थापना करें",
          "अखंड ज्योत प्रज्वलित कर शैलपुत्री पूजन करें",
          "दुर्गा सप्तशती पाठ आरंभ करें",
          "सात्विक फलाहार व्रत का संकल्प लें"
        ]
      }
    },
    {
      "id": "maha-sashthi",
      "name": {
        "en": "Durga Puja Maha Sashthi (Bodhon)",
        "bn": "শারদীয়া মহাষষ্ঠী ও দেবী বোধন",
        "hi": "दुर्गा पूजा महाषष्ठी व बिल्व निमंत्रण"
      },
      "dateStr": "2029-10-12",
      "date": {
        "en": "October 12, 2029",
        "bn": "১২ অক্টোবর, ২০২৯",
        "hi": "१२ अक्टूबर २०२९"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Sashthi",
        "bn": "আশ্বিন শুক্লা মহাষষ্ঠী",
        "hi": "अश्विन शुक्ल षष्ठी"
      },
      "tithi_window": "8:04 AM – 6:11 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Devi Bodhon",
        "bn": "মহাষষ্ঠী বোধন",
        "hi": "महाषष्ठी"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:33 PM – 2:53 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:33 PM – 2:53 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:33 PM – 2:53 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Jyeshtha",
        "bn": "জ্যেষ্ঠা",
        "hi": "ज्येष्ठा"
      },
      "nakshatra_index": 17,
      "moon_rashi_index": 7,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Devi Grace & Family Harmony: Offer Bilva leaves, red sandalwood, and yellow/red sacred thread at evening Bodhon.",
        "bn": "মা দুর্গার বোধন আশীর্বাদ: সন্ধ্যায় বিল্ববৃক্ষ বা প্রতিমার সম্মুখে প্রদীপ, লাল সুতো ও চন্দন অর্পণ করে পারিবারিক শান্তি প্রার্থনা করুন।",
        "hi": "माता कृपा उपाय: सायंकाल बेल वृक्ष व देवी के समक्ष घी का दीपक, रोली व चंदन अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ बेलवृक्ष समाश्रित्य स्थिता त्वं परमेश्वरि । देवि श्रीदुर्गे महामाये गृहाणार्घ्यं नमोऽस्तु ते ॥",
      "desc": {
        "en": "Welcoming Maa Durga to Earth with Kalparambha, Bilva Nimantran (invoking Devi under the Bilva tree), and sacred evening Bodhon & Amantran.",
        "bn": "বিল্ববৃক্ষ তলে দেবীর বোধন, অধিবাস ও আমন্ত্রণের মাধ্যমে শারদীয়া দুর্গোৎসবের পুণ্য সূচনা — ঢাকের বাদ্য ও শঙ্খধ্বনিতে মহামায়ার আবাহন।",
        "hi": "बिल्व वृक्ष के नीचे देवी बोधन, कल्पारंभ और आमंत्रण के साथ दुर्गा पूजा महापर्व का भव्य शुभारंभ।"
      },
      "rituals": {
        "en": [
          "Perform Kalparambha & Devi Bodhon in evening",
          "Invite Maa Durga at Bilva tree (Amantran & Adhivas)",
          "Tie yellow Shashthi Devi thread around children's wrist"
        ],
        "bn": [
          "সকালে কল্পারম্ভ ও সন্ধ্যায় বেলতলায় দেবী বোধন",
          "আমন্ত্রণ ও অধিবাস পূজা",
          "সন্তানদের মঙ্গলে ষষ্ঠী সূত্র ধারণ ও চণ্ডীপাঠ"
        ],
        "hi": [
          "कल्पारंभ व संध्या बिल्व निमंत्रण",
          "देवी बोधन व अधिवास पूजन",
          "बच्चों व परिवार के कल्याण की प्रार्थना"
        ]
      }
    },
    {
      "id": "maha-saptami",
      "name": {
        "en": "Durga Puja Maha Saptami (Navapatrika)",
        "bn": "শারদীয়া মহাসপ্তমী ও নবপত্রিকা প্রবেশ",
        "hi": "दुर्गा पूजा महासप्तमी व नवपत्रिका"
      },
      "dateStr": "2029-10-13",
      "date": {
        "en": "October 13, 2029",
        "bn": "১৩ অক্টোবর, ২০২৯",
        "hi": "१३ अक्टूबर २०२९"
      },
      "dayOfWeek": {
        "en": "Saturday",
        "bn": "শনিবার",
        "hi": "शनिवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Saptami",
        "bn": "আশ্বিন শুক্লা মহাসপ্তমী",
        "hi": "अश्विन शुक्ल सप्तमी"
      },
      "tithi_window": "6:11 AM – 4:59 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Pran Pratishtha",
        "bn": "নবপত্রিকা স্নান",
        "hi": "महासप्तमी"
      },
      "accentColor": "#DC2626",
      "muhurat": {
        "en": "Auspicious Morning: 5:32 AM – 8:32 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:32 AM – 8:32 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:32 AM – 8:32 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Mula",
        "bn": "মূলা",
        "hi": "मूल"
      },
      "nakshatra_index": 18,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Planetary Balance via 9 Plants: Offer 9 seasonal fruits/flowers at Saptami morning Anjali to harmonize all 9 Navagrahas.",
        "bn": "নবগ্রহ শান্তি (নবপত্রিকা দর্শন): মহাসপ্তমীর সকালে নবপত্রিকা দর্শন ও অঞ্জলি নবগ্রহের অশুভ প্রভাব দূর করে।",
        "hi": "नवग्रह संतुलन: महासप्तमी प्रातः नवपत्रिका दर्शन व 9 प्रकार के फल-पुष्प अर्पण से नवग्रह शांत होते हैं।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नवपत्रिका वासिन्यै श्रीदुर्गायै नमो नमः ॥",
      "desc": {
        "en": "Morning river bath of Navapatrika (nine sacred plants symbolizing nine forms of Durga — 'Kolabou'), followed by Chakshu Daan and Pran Pratishtha.",
        "bn": "প্রভাতে গঙ্গাতীরে কলাবউ বা নবপত্রিকা স্নান, চক্ষুদান ও প্রাণপ্রতিষ্ঠার মধ্য দিয়ে মৃন্ময়ী প্রতিমায় চিন্ময়ী মায়ের আবির্ভাব ও অঞ্জলি।",
        "hi": "प्रातः नवपत्रिका (नौ दिव्य वनस्पतियों) के महास्नान व प्राण-प्रतिष्ठा द्वारा मां दुर्गा के विग्रह में चैतन्य आवहन।"
      },
      "rituals": {
        "en": [
          "Perform sacred river/pond bath of Navapatrika at dawn",
          "Complete Chakshu Daan & Pran Pratishtha of Maa Durga",
          "Offer Maha Saptami Pushpanjali"
        ],
        "bn": [
          "প্রভাতে নবপত্রিকা (কলাবউ) স্নান ও স্থাপন",
          "চক্ষুদান, প্রাণপ্রতিষ্ঠা ও সপ্তমী বিহিত পূজা",
          "প্রভাতে পুষ্পাঞ্জলি ও ভোগ নিবেদন"
        ],
        "hi": [
          "प्रातः नवपत्रिका महास्नान व स्थापना",
          "देवी नेत्रदान एवं प्राण-प्रतिष्ठा",
          "सप्तमी पुष्पांजलि व भोग अर्पण"
        ]
      }
    },
    {
      "id": "durga-puja",
      "name": {
        "en": "Durga Puja Maha Ashtami & Sandhi Puja",
        "bn": "মহাষ্টমী ও সন্ধিপূজা (৪৮ মিনিট সন্ধিক্ষণ)",
        "hi": "दुर्गा महाष्टमी एवं संधि पूजा"
      },
      "dateStr": "2029-10-14",
      "date": {
        "en": "October 14, 2029",
        "bn": "১৪ অক্টোবর, ২০২৯",
        "hi": "१४ अक्टूबर २०२९"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Ashtami & Sandhi Kaal",
        "bn": "আশ্বিন শুক্লা মহাষ্টমী ও সন্ধিক্ষণ",
        "hi": "अश्विन शुक्ल महाष्टमी एवं संधि काल"
      },
      "tithi_window": "4:59 AM – 4:28 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Mahishasura Mardini",
        "bn": "মহাষ্টমী ও সন্ধিপূজা",
        "hi": "महाष्टमी पर्व"
      },
      "accentColor": "#BE123C",
      "muhurat": {
        "en": "Sandhi Puja (48m): 4:04 AM – 4:52 AM",
        "bn": "সন্ধিপূজা ক্ষণ (৪৮ মি.): 4:04 AM – 4:52 AM",
        "hi": "संधि पूजा (48 मिनट): 4:04 AM – 4:52 AM"
      },
      "parana": {
        "en": "Sashthi: Oct 13 · Saptami: Oct 13 · Ashtami: Oct 14 · Navami: Oct 15 · Dashami: Oct 16",
        "bn": "মহাষষ্ঠী: Oct 13 · মহাসপ্তমী: Oct 13 · মহাষ্টমী: Oct 14 · মহানবমী: Oct 15 · বিজয়া: Oct 16",
        "hi": "महाषष्ठी: Oct 13 · महासप्तमी: Oct 13 · महाष्टमी: Oct 14 · महानवमी: Oct 15 · विजयादशमी: Oct 16"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 8,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Ketu & Fear Removal (Sutra): Light lotus/108 lamps during exact Sandhi Kaal and offer red hibiscus to Devi.",
        "bn": "রাহু-কেতু ও বাধা ধ্বংস: সন্ধিপূজার ৪৮ মিনিটের সন্ধিক্ষণে প্রদীপ প্রজ্জ্বলন ও রক্তজবা পুষ্পাঞ্জলি অসীম সুরক্ষা দেয়।",
        "hi": "राहु-केतु व संकट निवारण: संधि काल के 48 मिनट में दीप जलाकर देवी को लाल गुड़हल अर्पित करने से अभय प्राप्त होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके । शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥",
      "desc": {
        "en": "Pinnacle of Durga Puja featuring Maha Ashtami Pushpanjali, Kumari Puja, and the sacred 48-minute Sandhi Puja at the exact astronomical Ashtami–Navami junction.",
        "bn": "শারদীয়া দুর্গোৎসবের সর্বশ্রেষ্ঠ ক্ষণ মহাষ্টমী। প্রভাতে অঞ্জলি, কুমারী পূজা এবং অষ্টমী-নবমীর নিখুঁত ৪৮ মিনিটের সন্ধিক্ষণে ১০৮ পদ্মে সন্ধিপূজা।",
        "hi": "शारदीय दुर्गा पूजा का चरम पर्व महाष्टमी व कन्या पूजन। अष्टमी-नवमी के सटीक 48 मिनट के संधिकाल में 108 कमल व दीपों से संधि पूजा।"
      },
      "rituals": {
        "en": [
          "Morning fast & Maha Ashtami Pushpanjali with Bilva leaves",
          "Perform Kumari Puja honoring young girls",
          "Light 108 earthen lamps & offer 108 lotuses at exact Sandhi Puja window",
          "Perform Dhunuchi Arati in evening"
        ],
        "bn": [
          "মহাষ্টমীর সকালে উপবাস থেকে বেলপাতা-ফুলে পুষ্পাঞ্জলি",
          "কুমারী পূজা ও মাতৃবন্দনা",
          "ঠিক সন্ধিক্ষণের ৪৮ মিনিটে ১০৮ প্রদীপ ও ১০৮ পদ্মে চামুণ্ডা পূজা",
          "সন্ধ্যায় ধুনুচি আরতি"
        ],
        "hi": [
          "महाष्टमी व्रत एवं बेलपत्र से पुष्पांजलि",
          "कन्या पूजन व भोजन अर्पण",
          "सटीक संधि पूजा समय में 108 दीप व कमल अर्पण",
          "मां दुर्गा की भव्य संध्या आरती"
        ]
      }
    },
    {
      "id": "maha-navami",
      "name": {
        "en": "Durga Puja Maha Navami (Homa & Yajna)",
        "bn": "শারদীয়া মহানবমী ও মহাযজ্ঞ",
        "hi": "दुर्गा महानवमी व हवन"
      },
      "dateStr": "2029-10-15",
      "date": {
        "en": "October 15, 2029",
        "bn": "১৫ অক্টোবর, ২০২৯",
        "hi": "१५ अक्टूबर २०२९"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Navami",
        "bn": "আশ্বিন শুক্লা মহানবমী",
        "hi": "अश्विन शुक्ल नवमी"
      },
      "tithi_window": "4:28 AM – 4:38 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Maha Homa & Yajna",
        "bn": "মহানবমী যজ্ঞ",
        "hi": "महानवमी"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Auspicious Morning: 5:32 AM – 8:32 AM",
        "bn": "শুভ প্রাতঃ মুহূর্ত: 5:32 AM – 8:32 AM",
        "hi": "शुभ प्रातः मुहूर्त: 5:32 AM – 8:32 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Mars & Ketu Fire Purification: Perform or attend Navami Homa with pure cow ghee, sesame & Bilva wood; honor young girls with sweets.",
        "bn": "মঙ্গল ও কেতু শুদ্ধি: মহানবমীর হোমযজ্ঞে বেলকাঠ-ঘি-তিল আহুতি এবং কুমারী কন্যাদের মিষ্টি ও বস্ত্র দান কর্মবাধা কাটায়।",
        "hi": "मंगल व केतु शुद्धि: महानवमी हवन में गाय का घी, तिल व बेल समिधा अर्पित कर कन्या पूजन करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमस्ते शरण्ये शिवे सानुकम्पे नमस्ते जगद्व्यापिके विश्वरूपे ॥",
      "desc": {
        "en": "Ninth day of Shakti worship featuring Maha Navami Pushpanjali, Kanya Pujan (for Siddhidatri Maa), and the grand sacred Homa (fire sacrifice).",
        "bn": "শারদীয়া দুর্গোৎসবের নবমী তিথি — প্রভাতে মহানবমী পূজা, কুমারী/কন্যা পূজন, ১০৮ বলিদান-হোমযজ্ঞ ও সন্ধ্যায় আরতি।",
        "hi": "मां सिद्धिदात्री की आराधना का पावन महानवमी पर्व। प्रातः कन्या पूजन, चंडी हवन (महायज्ञ) एवं भव्य आरती।"
      },
      "rituals": {
        "en": [
          "Perform Maha Navami Pushpanjali & Devi Stuti",
          "Conduct Kanya Pujan (honoring nine girls)",
          "Offer Purnahuti in sacred Maha Navami Homa"
        ],
        "bn": [
          "প্রভাতে মহানবমীর বিহিত পূজা ও পুষ্পাঞ্জলি",
          "বেলকাঠ ও শুদ্ধ ঘিতে হোম-যজ্ঞ ও পূর্ণাহুতি",
          "নবমীর মহাভোগ ও সন্ধ্যায় আরতি"
        ],
        "hi": [
          "महानवमी विशेष पूजन व पुष्पांजलि",
          "नौ कन्याओं का पूजन व भोज",
          "हवन में पूर्णाहुति व महाआरती"
        ]
      }
    },
    {
      "id": "dussehra-vijayadashami",
      "name": {
        "en": "Bijoya Dashami & Dussehra",
        "bn": "বিজয়া দশমী ও দশেরা",
        "hi": "विजयादशमी एवं दशहरा"
      },
      "dateStr": "2029-10-16",
      "date": {
        "en": "October 16, 2029",
        "bn": "১৬ অক্টোবর, ২০২৯",
        "hi": "१६ अक्टूबर २०२९"
      },
      "dayOfWeek": {
        "en": "Tuesday",
        "bn": "মঙ্গলবার",
        "hi": "मंगलवार"
      },
      "tithi": {
        "en": "Ashvina Shukla Dashami (Aparahna)",
        "bn": "আশ্বিন শুক্লা দশমী",
        "hi": "अश्विन शुक्ल दशमी"
      },
      "tithi_window": "4:38 AM – 5:23 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Triumph of Dharma",
        "bn": "শুভ বিজয়া",
        "hi": "विजय पर्व"
      },
      "accentColor": "#B91C1C",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:31 PM – 2:51 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:31 PM – 2:51 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:31 PM – 2:51 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Shravana",
        "bn": "শ্রবণা",
        "hi": "श्रवण"
      },
      "nakshatra_index": 21,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Shani & Victory Yoga (Aparahna): Worship Shami tree leaves and perform Aparajita Devi prayer in Aparahna.",
        "bn": "শনি ও কর্ম-বিজয় উপায়: অপরাহ্নে অপরাজিতা পূজা ও শমীপত্র অর্পণ নতুন কর্মে সাফল্য এনে দেয়।",
        "hi": "शनि व विजय योग: अपराह्न में शमी वृक्ष और अपराजिता देवी की पूजा करियर व कार्यों में विजय दिलाती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ रामो राजमणिः सदा विजयते रामं रमेशं भजे ॥",
      "desc": {
        "en": "Culmination of Durga Puja and Navratri celebrating Goddess Durga's victory over Mahishasura and Lord Rama's triumph over Ravana. Observed with Sindoor Khela, Shastra Puja & Bijoya greetings.",
        "bn": "মা দুর্গার দেবীবরণ, সিঁদুর খেলা, বিসর্জন এবং বিজয়া দশমীর প্রীতি কোলাকুলি ও গুরুজন প্রণামের মহোৎসব।",
        "hi": "भगवान श्री राम की रावण पर विजय, अपराजिता व शस्त्र पूजन, सिंदूर खेला और बड़ों से विजया का आशीर्वाद लेने का महापर्व।"
      },
      "rituals": {
        "en": [
          "Perform Aparajita Puja & Shami tree worship in Aparahna",
          "Married women perform Sindoor Khela before Visarjan",
          "Seek elders' blessings (Pronam) & exchange sweets",
          "Burn symbolic effigies of ego (Ravana Dahan)"
        ],
        "bn": [
          "অপরাহ্নে অপরাজিতা দেবী পূজা ও দর্পণ বিসর্জন",
          "দেবীবরণ ও সিঁদুর খেলা",
          "গুরুজনদের প্রণাম ও ছোটদের স্নেহাশীষ",
          "বিজয়ার কোলাকুলি ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "अपराह्न में शस्त्र व अपराजिता देवी पूजन",
          "सिंदूर खेला व मां की विदाई",
          "शमी पत्र धारण व बड़ों का चरण स्पर्श",
          "रावण दहन कर असत्य पर सत्य की विजय स्मरण"
        ]
      }
    },
    {
      "id": "kojagari-lakshmi-puja",
      "name": {
        "en": "Kojagari Lakshmi Puja & Sharad Purnima",
        "bn": "কোজাগরী লক্ষ্মীপূজা (শারদ পূর্ণিমা)",
        "hi": "शरद पूर्णिमा (कोजागरी लक्ष्मी पूजा)"
      },
      "dateStr": "2029-10-21",
      "date": {
        "en": "October 21, 2029",
        "bn": "২১ অক্টোবর, ২০২৯",
        "hi": "२१ अक्टूबर २०२९"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Ashvina Purnima (Midnight Vigil)",
        "bn": "আশ্বিন কোজাগরী পূর্ণিমা",
        "hi": "अश्विन शरद पूर्णिमा"
      },
      "tithi_window": "12:32 PM – 2:57 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Wealth & Moon Nectar",
        "bn": "ধনলক্ষ্মী পূজা",
        "hi": "अमृत वर्षा"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Nishita Kaal: 10:57 PM – 11:45 PM",
        "bn": "নিশীথ কাল পূজা: 10:57 PM – 11:45 PM",
        "hi": "निशीथ काल पूजा: 10:57 PM – 11:45 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Revati",
        "bn": "রেবতী",
        "hi": "रेवती"
      },
      "nakshatra_index": 26,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Moon & Lakshmi Siddhi (Sutra #56): Place cow-milk Kheer under moonlight in a silver/clean vessel and eat next morning for vitality.",
        "bn": "চন্দ্র-লক্ষ্মী যোগ (সূত্র #৫৬): খোলা আকাশের নিচে চন্দ্রালোকে পায়েস রেখে পরদিন গ্রহণ করলে চন্দ্রদোষ নাশ ও স্বাস্থ্য-ধন বৃদ্ধি হয়।",
        "hi": "चंद्र-लक्ष्मी उपाय (सूत्र #56): चांदनी रात में खुले आकाश के नीचे खीर रखकर प्रातः प्रसाद ग्रहण करने से आरोग्य व धन बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॐ महालक्ष्म्यै नमः ॥",
      "desc": {
        "en": "Sacred full moon night of Goddess Mahalakshmi ('Ko Jagarti? — Who stays awake?'). Moon showers 16 kalas of healing nectar onto kheer placed beneath open moonlight.",
        "bn": "বাঙালির ঘরে ঘরে কোজাগরী মা লক্ষ্মীর আরাধনা ও আলপনা। শাস্ত্রমতে আজ ১৬ কলায় পূর্ণ চন্দ্রের অমৃতকণা বর্ষিত হয়।",
        "hi": "मां महालक्ष्मी के रात्रि जागरण की कोजागरी पूर्णिमा। सोलह कलाओं से युक्त चंद्रमा की चांदनी में खीर रखने से आरोग्य व अमृत कृपा मिलती है।"
      },
      "rituals": {
        "en": [
          "Draw rice-flour Alpona & Lakshmi footprints at doorway",
          "Worship Goddess Lakshmi at Nishita / evening with Kauri & owl emblem",
          "Offer coconut laddoo (Narkel Naru), paddy stalks & Kheer",
          "Leave Kheer under open moonlight"
        ],
        "bn": [
          "দরজায় চালের গুঁড়োর আলপনা ও লক্ষ্মীর পদচিহ্ন অঙ্কন",
          "প্রদোষ ও নিশীথে লক্ষ্মী পাঁচালী পাঠ ও পূজা",
          "নারকেল নাড়ু, খই, মুড়কি ও পায়েস ভোগ",
          "চন্দ্রালোকে পায়েস স্থাপন"
        ],
        "hi": [
          "प्रवेश द्वार पर स्वास्तिक व मां लक्ष्मी के पदचिह्न बनाएं",
          "रात्रि में महालक्ष्मी स्तोत्र व कनकधारा पाठ",
          "चांदनी में गाय के दूध की खीर रखें",
          "रात्रि जागरण कर दीप दान करें"
        ]
      }
    },
    {
      "id": "karwa-chauth",
      "name": {
        "en": "Karwa Chauth",
        "bn": "করবা চৌথ ব্রত",
        "hi": "करवा चौथ व्रत"
      },
      "dateStr": "2029-10-26",
      "date": {
        "en": "October 26, 2029",
        "bn": "২৬ অক্টোবর, ২০২৯",
        "hi": "२६ अक्टूबर २०२९"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Krishna Chaturthi (Chandrodaya)",
        "bn": "কৃষ্ণা চতুর্থী (চন্দ্রোদয়)",
        "hi": "कार्तिक कृष्ण चतुर्थी (चंद्रोदय)"
      },
      "tithi_window": "10:34 PM – 12:52 AM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Marital Harmony",
        "bn": "দাম্পত্য ব্রত",
        "hi": "अखंड सौभाग्य"
      },
      "accentColor": "#E11D48",
      "muhurat": {
        "en": "Puja: 5:03 PM – 6:33 PM · Moonrise: 7:46 PM",
        "bn": "সন্ধ্যা পূজা: 5:03 PM – 6:33 PM · চন্দ্রোদয়: 7:46 PM",
        "hi": "पूजा: 5:03 PM – 6:33 PM · चंद्रोदय: 7:46 PM"
      },
      "parana": {
        "en": "Moonrise (Arghya): 7:46 PM",
        "bn": "চন্দ্রোদয় ও অর্ঘ্য: 7:46 PM",
        "hi": "चंद्रोदय व अर्घ्य: 7:46 PM"
      },
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Mrigashira",
        "bn": "মৃগশিরা",
        "hi": "मृगशिरा"
      },
      "nakshatra_index": 4,
      "moon_rashi_index": 1,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Venus & Moon Harmony: Offer Arghya to rising Moon through sieve with raw milk & white flowers for relationship harmony.",
        "bn": "শুক্র ও চন্দ্র মঙ্গল: চন্দ্রোদয়ের পর চালুনি ও কাঁচা দুধের অর্ঘ্যে দাম্পত্য সম্পর্ক মধুর ও স্থায়ী হয়।",
        "hi": "शुक्र व चंद्र बल: चंद्रोदय पर चलनी से चंद्र दर्शन कर कच्चे दूध से अर्घ्य देने से दांपत्य प्रेम प्रगाढ़ होता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ नमः शिवायै शर्वाण्यै सौभाग्यं सन्ततिं शुभाम् । प्रयच्छ भक्तियुक्तानां नारीणां हरवल्लभे ॥",
      "desc": {
        "en": "Sacred Nirjala fast observed by married women from sunrise until Moonrise for spouse's longevity, marital bliss, and Goddess Chauth Mata / Shiva-Parvati blessings.",
        "bn": "দাম্পত্য কল্যাণ ও স্বামীর দীর্ঘায়ু কামনায় চন্দ্রোদয় পর্যন্ত নির্জলা উপবাস ও সন্ধ্যায় চন্দ্রকে অর্ঘ্য দানের পবিত্র ব্রত।",
        "hi": "पति की दीर्घायु और अखंड सौभाग्य के लिए सूर्योदय से चंद्रोदय तक निर्जला व्रत एवं चंद्रमा को अर्घ्य देने का पावन पर्व।"
      },
      "rituals": {
        "en": [
          "Take dawn Sargi meal before sunrise",
          "Listen to Karwa Chauth Vrat Katha in afternoon",
          "Break fast only after local Moonrise sight & Arghya",
          "Seek spouse & elders' blessings"
        ],
        "bn": [
          "সূর্যোদয়ের পূর্বে সরগী গ্রহণ করে নির্জলা সংকল্প",
          "বিকেলে করবা চৌথ ব্রতকথা শ্রবণ",
          "স্থানীয় চন্দ্রোদয়ের পর চন্দ্রার্ঘ্য দিয়ে উপবাস ভঙ্গ",
          "গুরুজনদের প্রণাম"
        ],
        "hi": [
          "सूर्योदय पूर्व सरगी ग्रहण कर व्रत संकल्प",
          "सायंकाल करवा चौथ व्रत कथा का श्रवण",
          "स्थानीय चंद्रोदय उपरांत अर्घ्य देकर व्रत खोलें",
          "बड़ों के चरण स्पर्श कर आशीर्वाद लें"
        ]
      }
    },
    {
      "id": "dhanteras",
      "name": {
        "en": "Dhanteras (Dhanvantari Trayodashi)",
        "bn": "ধনতেরাস (ধন্বন্তরি ত্রয়োদশী)",
        "hi": "धनतेरस (धन्वंतरि जयंती)"
      },
      "dateStr": "2029-11-04",
      "date": {
        "en": "November 4, 2029",
        "bn": "৪ নভেম্বর, ২০২৯",
        "hi": "४ नवंबर २०२९"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Krishna Trayodashi (Pradosh)",
        "bn": "কৃষ্ণা ত্রয়োদশী (প্রদোষ কাল)",
        "hi": "कार्तिक कृष्ण त्रयोदशी (प्रदोष)"
      },
      "tithi_window": "8:58 PM – 5:30 PM (+1d)",
      "category": "major",
      "badge": {
        "en": "Health & Wealth",
        "bn": "ধন ও আরোগ্য",
        "hi": "धन एवं आरोग्य"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 4:57 PM – 5:30 PM",
        "bn": "প্রদোষ কাল পূজা: 4:57 PM – 5:30 PM",
        "hi": "प्रदोष काल पूजा: 4:57 PM – 5:30 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Chitra",
        "bn": "চিত্রা",
        "hi": "चित्रा"
      },
      "nakshatra_index": 13,
      "moon_rashi_index": 5,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Health & Wealth Protection (Lal Kitab): Light 4-wick mustard-oil Yama Deepam outside doorway facing South in Pradosh Kaal.",
        "bn": "আরোগ্য ও অর্থ রক্ষা: প্রদোষ কালে ঘরের বাইরে দক্ষিণমুখী চৌমুখী প্রদীপ (যমদীপ) জ্বালিয়ে ধনে বীজ ও ধাতু ক্রয় করুন।",
        "hi": "आरोग्य व धन रक्षा: प्रदोष काल में मुख्य द्वार के बाहर दक्षिणमुखी चौमुखी यम दीपक प्रज्वलित करें व साबुत धनिया खरीदें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ नमो भगवते महासुदर्शनाय वासुदेवाय धन्वन्तरये ॥",
      "desc": {
        "en": "Commencement of the 5-day Deepavali festival honoring Lord Dhanvantari (God of Ayurveda), Kubera, and Yama Deepam for health and prosperity.",
        "bn": "দীপাবলি পঞ্চোৎসবের প্রথম দিন — আয়ুর্বেদের জনক ভগবান ধন্বন্তরি ও কুবেরের পূজা, স্বর্ণ-রৌপ্য-পাত্র ক্রয় এবং দক্ষিণমুখী যমদীপ দান।",
        "hi": "पंचदिवसीय दीपोत्सव का प्रथम दिन — आरोग्य देवता भगवान धन्वंतरि व कुबेर जी का पूजन, शुभ धातु क्रय व यम दीपदान।"
      },
      "rituals": {
        "en": [
          "Perform Dhanvantari & Kubera Puja during Pradosh Kaal",
          "Purchase brass/silver utensil, gold, or coriander seeds",
          "Light South-facing 4-wick Yama Deepam outdoors",
          "Prepare clean home entrance for Diwali"
        ],
        "bn": [
          "প্রদোষ কালে ধন্বন্তরি, লক্ষ্মী ও কুবেরের পূজা",
          "পিতল/রুপোর পাত্র, স্বর্ণ বা গোটা ধনে ক্রয়",
          "সন্ধ্যায় বাইরে দক্ষিণমুখী যমপ্রদীপ প্রজ্জ্বলন",
          "ঘর আলোকসজ্জার প্রস্তুতি"
        ],
        "hi": [
          "प्रदोष काल में धन्वंतरि व कुबेर पूजन",
          "सोना-चांदी, पीतल के बर्तन या धनिया क्रय करें",
          "दक्षिण दिशा की ओर यम दीपदान करें",
          "दीपोत्सव की स्वच्छता व सजावट"
        ]
      }
    },
    {
      "id": "diwali",
      "name": {
        "en": "Diwali (Lakshmi-Ganesha Puja)",
        "bn": "দীপাবলি ও মহালক্ষ্মী পূজা",
        "hi": "दीपावली (महालक्ष्मी पूजन)"
      },
      "dateStr": "2029-11-05",
      "date": {
        "en": "November 5, 2029",
        "bn": "৫ নভেম্বর, ২০২৯",
        "hi": "५ नवंबर २०२९"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Kartika Amavasya (Pradosh Kaal)",
        "bn": "কার্তিক অমাবস্যা (প্রদোষ কাল)",
        "hi": "कार्तिक अमावस्या (प्रदोष काल)"
      },
      "tithi_window": "1:45 PM – 9:54 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Festival of Lights",
        "bn": "আলোর মহোৎসব",
        "hi": "दीपोत्सव"
      },
      "accentColor": "#D97706",
      "muhurat": {
        "en": "Pradosh Kaal Puja: 4:57 PM – 7:21 PM",
        "bn": "প্রদোষ কাল পূজা: 4:57 PM – 7:21 PM",
        "hi": "प्रदोष काल पूजा: 4:57 PM – 7:21 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Swati",
        "bn": "স্বাতী",
        "hi": "स्वाति"
      },
      "nakshatra_index": 14,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Sarva-Graha Illumination (Siddh Sutra): Light earthen ghee/mustard diyas in every corner and keep a clay piggy bank in the West direction.",
        "bn": "সর্বগ্রহ ও লক্ষ্মী কৃপা: প্রতিটি ঘরে ঘিয়ের প্রদীপ ও পশ্চিম কোণে মাটির ভাঁড়ে সঞ্চয় স্থাপন করলে অর্থ-স্থায়িত্ব বাড়ে।",
        "hi": "लक्ष्मी-गणेश सिद्धि: घर के हर कोने में घी/तिल के दीपक जलाएं तथा पश्चिम दिशा में मिट्टी की गुल्लक में धन संचय प्रारंभ करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ तमसो मा ज्योतिर्गमय । ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॥",
      "desc": {
        "en": "Grand Festival of Lights celebrating Lord Rama's return to Ayodhya and Pradosh Kaal Lakshmi-Ganesha-Kuber Puja for auspicious wealth and wisdom.",
        "bn": "তমসো মা জ্যোতির্গময় — প্রদোষ কালে মা মহালক্ষ্মী, গণেশ ও কুবের পূজা এবং গৃহ জুড়ে সারিবদ্ধ দীপাবলির প্রদীপ প্রজ্বলন।",
        "hi": "श्री राम के अयोध्या आगमन का महापर्व। प्रदोष व स्थिर लग्न में महालक्ष्मी, गणेश व कुबेर पूजन तथा संपूर्ण घर का दीप-अलंकृतीकरण।"
      },
      "rituals": {
        "en": [
          "Illuminate residence with rows of earthen oil/ghee Diyas",
          "Perform Lakshmi-Ganesha-Kuber Puja in Pradosh Kaal",
          "Recite Shri Suktam & Kanakadhara Stotram",
          "Draw door rangoli/Alpona & share sweets"
        ],
        "bn": [
          "ঘরের সর্বত্র সারি সারি মাটির প্রদীপ প্রজ্বলন",
          "প্রদোষে অলক্ষ্মী বিদায় ও লক্ষ্মী-গণেশ পূজা",
          "শ্রীসূক্ত ও লক্ষ্মী পাঁচালি পাঠ",
          "দরজায় আলপনা ও মিষ্টি বিতরণ"
        ],
        "hi": [
          "प्रदोष व स्थिर लग्न में लक्ष्मी-गणेश-कुबेर पूजन",
          "घर के प्रत्येक कोने में मिट्टी के दीपक प्रज्वलित करें",
          "द्वार पर शुभ लाभ, स्वास्तिक व रंगोली सजाएं",
          "श्री सूक्त व आरती उपरांत प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "kali-puja",
      "name": {
        "en": "Shyama Kali Puja (Nishita Kaal)",
        "bn": "শ্রীশ্রী শ্যামা কালীপূজা (নিশীথ কাল)",
        "hi": "श्यामा काली पूजा (निशीथ काल)"
      },
      "dateStr": "2029-11-05",
      "date": {
        "en": "November 5, 2029",
        "bn": "৫ নভেম্বর, ২০২৯",
        "hi": "५ नवंबर २०२९"
      },
      "dayOfWeek": {
        "en": "Monday",
        "bn": "সোমবার",
        "hi": "सोमवार"
      },
      "tithi": {
        "en": "Amavasya Nishita Kaal (Shyama Puja)",
        "bn": "অমাবস্যা নিশীথ কাল (শ্যামা পূজা)",
        "hi": "अमावस्या निशीथ काल (काली पूजा)"
      },
      "tithi_window": "1:45 PM – 9:54 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Shyama Puja",
        "bn": "শ্যামা কালীপূজা",
        "hi": "निशीथ काली"
      },
      "accentColor": "#7C3AED",
      "muhurat": {
        "en": "Nishita Kaal: 10:56 PM – 11:44 PM",
        "bn": "নিশীথ কাল পূজা: 10:56 PM – 11:44 PM",
        "hi": "निशीथ काल पूजा: 10:56 PM – 11:44 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Ashvina",
        "bn": "আশ্বিন",
        "hi": "अश्विन"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Swati",
        "bn": "স্বাতী",
        "hi": "स्वाति"
      },
      "nakshatra_index": 14,
      "moon_rashi_index": 6,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Rahu, Shani & Fear Removal (Lal Kitab): Offer 108 red hibiscus garland & mustard-oil lamp in Nishita Kaal; recite Kali Kavach.",
        "bn": "রাহু-শনি ও অশুভ নাশ: নিশীথ কালে ১০৮ রক্তজবার মালা ও সর্ষের তেলের প্রদীপ নিবেদন করে কালী কবচ পাঠ করুন।",
        "hi": "राहु-शनि व भय मुक्ति: निशीथ काल में मां काली को लाल गुड़हल की माला व सरसों के तेल का दीप अर्पित करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ क्रीं कालिकायै नमः । जयन्ती मङ्गला काली भद्रकाली कपालिनी ॥",
      "desc": {
        "en": "Revered Bengali & Tantrik worship of Dakshina Kali performed strictly in midnight Nishita Kaal when Amavasya prevails at midnight, destroying fear, Rahu-Shani affliction, and darkness.",
        "bn": "বাঙালির অন্যতম শ্রেষ্ঠ মহোৎসব — অমাবস্যার নিশীথ কালে মা শ্যামা কালীর মহাপূজা, ১০৮ প্রদীপ ও রক্তজবা অর্পণ, চণ্ডীপাঠ ও অঞ্জলি।",
        "hi": "बंगाल व तंत्र परंपरा की पावन निशीथ काली पूजा। अमावस्या की अर्धरात्रि में मां दक्षिणा काली की अर्चना राहु-शनि व सर्वबाधा का नाश करती है।"
      },
      "rituals": {
        "en": [
          "Fast during daytime & purify puja altar",
          "Worship Dakshina Kali strictly in midnight Nishita Kaal",
          "Offer red hibiscus flowers, sweets & lotus",
          "Chant Kali Sahasranama or Adya Stotram"
        ],
        "bn": [
          "দিনের বেলা উপবাস ও নিশীথে মহাপূজার সংকল্প",
          "রক্তজবা মালা, বেলপাতা ও কারণ/পঞ্চমকার ভোগ অর্পণ",
          "চৌদ্দ শাক ও চৌদ্দ প্রদীপ (ভূত চতুর্দশী পূর্বদিন) পালন",
          "নিশীথে পুষ্পাঞ্জলি ও আরতি"
        ],
        "hi": [
          "दिन में उपवास व रात्रि निशीथ काल में महापूजा",
          "लाल गुड़हल की माला व नैवेद्य अर्पण",
          "काली सहस्रनाम व स्तोत्र पाठ",
          "अर्धरात्रि आरती व प्रसाद वितरण"
        ]
      }
    },
    {
      "id": "bhai-dooj",
      "name": {
        "en": "Bhai Dooj (Bhai Phonta / Yama Dwitiya)",
        "bn": "ভাইফোঁটা (ভ্রাতৃদ্বিতীয়া)",
        "hi": "भाई दूज (यम द्वितीया)"
      },
      "dateStr": "2029-11-07",
      "date": {
        "en": "November 7, 2029",
        "bn": "৭ নভেম্বর, ২০২৯",
        "hi": "७ नवंबर २०२९"
      },
      "dayOfWeek": {
        "en": "Wednesday",
        "bn": "বুধবার",
        "hi": "बुधवार"
      },
      "tithi": {
        "en": "Kartika Shukla Dwitiya",
        "bn": "কার্তিক শুক্লা ভ্রাতৃদ্বিতীয়া",
        "hi": "कार्तिक शुक्ल द्वितीया"
      },
      "tithi_window": "6:08 AM – 2:37 AM (+1d)",
      "category": "major",
      "badge": {
        "en": "Sibling Grace",
        "bn": "ভ্রাতৃদ্বিতীয়া",
        "hi": "भ्रातृ स्नेह"
      },
      "accentColor": "#0EA5E9",
      "muhurat": {
        "en": "Aparahna Muhurat: 12:27 PM – 2:41 PM",
        "bn": "অপরাহ্ন শুভ মুহূর্ত: 12:27 PM – 2:41 PM",
        "hi": "अपराह्न शुभ मुहूर्त: 12:27 PM – 2:41 PM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Anuradha",
        "bn": "অনুরাধা",
        "hi": "अनुराधा"
      },
      "nakshatra_index": 16,
      "moon_rashi_index": 7,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Yama & Mars Shield: Apply white sandalwood + kajal/curd Phonta in Aparahna and exchange gifts harmoniously.",
        "bn": "দীর্ঘায়ু ও ভ্রাতৃ-মঙ্গল: অপরাহ্নে শ্বেতচন্দন, দই ও কাজলের ফোঁটা দিয়ে প্রীতি-উপহার বিনিময় করুন।",
        "hi": "यम-यमुना कृपा: अपराह्न मुहूर्त में चंदन-रोली तिलक कर मिष्ठान्न व उपहार आदान-प्रदान करें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা ॥",
      "desc": {
        "en": "Sacred day honoring brother-sister love and Yama-Yamuna's blessing. Sisters apply sandalwood/kajal/yogurt tilak (Phonta) praying for their brothers' immortality.",
        "bn": "ভাইয়ের দীর্ঘায়ু কামনায় বোনদের চন্দন-দই-কাজলের ফোঁটা দান ('ভাইয়ের কপালে দিলাম ফোঁটা, যমের দুয়ারে পড়ল কাঁটা') ও আনন্দভোজ।",
        "hi": "यम और यमुना के स्नेह से जुड़ा पावन भ्रातृद्वितीया पर्व। बहनें भाई के मस्तक पर रोली-अक्षत का तिलक कर दीर्घायु की प्रार्थना करती हैं।"
      },
      "rituals": {
        "en": [
          "Perform Bhai Phonta / Tikka ritual during Aparahna",
          "Place paddy, Durva & diya around brother's seat",
          "Apply sandalwood, yogurt & kajal tilak",
          "Serve festive lunch & exchange heartfelt gifts"
        ],
        "bn": [
          "অপরাহ্নে আসনে ধান-দূর্বা, শঙ্খ ও প্রদীপ স্থাপন",
          "চন্দন, দই ও কাজল দিয়ে ভাইয়ের কপালে ফোঁটা",
          "ভাই ও বোনদের প্রীতি-উপহার বিনিময়",
          "মধ্যাহ্নভোজ ও মিষ্টিমুখ"
        ],
        "hi": [
          "अपराह्न में भाई को आसन पर बैठाकर आरती व तिलक करें",
          "रोली, अक्षत व गोला भेंट करें",
          "मिष्ठान्न खिलाकर दीर्घायु की कामना करें",
          "स्नेहपूर्ण उपहार दें"
        ]
      }
    },
    {
      "id": "chhath-puja",
      "name": {
        "en": "Chhath Puja (Surya Shashthi)",
        "bn": "ছট পূজা (সূর্য ষষ্ঠী)",
        "hi": "छठ पूजा (सूर्य षष्ठी)"
      },
      "dateStr": "2029-11-11",
      "date": {
        "en": "November 11, 2029",
        "bn": "১১ নভেম্বর, ২০২৯",
        "hi": "११ नवंबर २०२९"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Kartika Shukla Shashthi",
        "bn": "কার্তিক শুক্লা ষষ্ঠী",
        "hi": "कार्तिक शुक्ल षष्ठी"
      },
      "tithi_window": "7:14 PM – 6:11 PM (+1d)",
      "category": "vrat",
      "badge": {
        "en": "Sun God Worship",
        "bn": "সূর্যদেব ও ছটী মাইয়া",
        "hi": "महापर्व छठ"
      },
      "accentColor": "#EA580C",
      "muhurat": {
        "en": "Sandhya Arghya: 4:54 PM | Usha Arghya (Next Day): 5:47 AM",
        "bn": "সন্ধ্যা অর্ঘ্য: 4:54 PM | ঊষা অর্ঘ্য (পরদিন): 5:47 AM",
        "hi": "संध्या अर्घ्य: 4:54 PM | उषा अर्घ्य (अगले दिन): 5:47 AM"
      },
      "parana": {},
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Uttara Ashadha",
        "bn": "উত্তরাষাঢ়া",
        "hi": "उत्तराषाढ़ा"
      },
      "nakshatra_index": 20,
      "moon_rashi_index": 9,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Surya, Health & Progeny Blessing (Sutra): Offer raw cow milk + water Arghya standing in river/pond facing Sun cleanly.",
        "bn": "সূর্য, স্বাস্থ্য ও সন্তান মঙ্গল: সূর্যকে কাঁচা দুধ ও জলের অর্ঘ্য নিবেদন করলে নেত্র, অস্থি ও সন্তান-ভাগ্য সুদৃঢ় হয়।",
        "hi": "सूर्य, स्वास्थ्य व संतान कृपा: जल में खड़े होकर सूर्य को कच्चे दूध व जल का अर्घ्य देने से आरोग्य व संतान सुख बढ़ता है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ ॐ एहि सूर्य सहस्त्रांशो तेजोराशे जगत्पते । अनुकम्पय मां भक्त्या गृहाणार्घ्यं दिवाकर ॥",
      "desc": {
        "en": "Four-day Vedic mahaparva dedicated to Surya Bhagavan and Chhathi Maiya featuring 36-hour Nirjala fast and Arghya to both setting and next morning's rising Sun.",
        "bn": "প্রত্যক্ষ দেবতা সূর্য ও ছটী মাইয়ার চার দিনের মহাব্রত — নহায়-খায়, খরনা, অস্তগামী সূর্যকে সন্ধ্যা অর্ঘ্য ও পরদিন প্রভাতে উদীয়মান সূর্যকে ঊষা অর্ঘ্য।",
        "hi": "प्रत्यक्ष देव भगवान सूर्य व छठी मइया की उपासना का चार दिवसीय महापर्व — नहाय-खाय, खरना, सायंकालीन अर्घ्य एवं उषा अर्घ्य।"
      },
      "rituals": {
        "en": [
          "Four-day austerity: Nahay-Khay, Kharna, Sandhya & Usha Arghya",
          "Prepare pure Thekua in ghee & jaggery on clean stove",
          "Arrange seasonal fruits & sugarcane in bamboo Soop",
          "Offer Arghya to setting & next morning's rising Sun"
        ],
        "bn": [
          "চার দিনের সংযম: নহায়-খায়, খরনা, সন্ধ্যা অর্ঘ্য ও ঊষা অর্ঘ্য",
          "শুদ্ধ ঘি ও গুড়ে পবিত্র ঠেকুয়া প্রসাদ",
          "বাঁশের ডালা ও কুলোয় ফল, আখ ও প্রদীপ সাজানো",
          "জলে দাঁড়িয়ে অস্ত ও উদয়কালীন সূর্যার্ঘ্য"
        ],
        "hi": [
          "चार दिवसीय व्रत: नहाय-खाय, खरना, संध्या व उषा अर्घ्य",
          "शुद्ध घी व गुड़ से पवित्र ठेकुआ प्रसाद निर्माण",
          "बांस के सूप व दउरा में फल व गन्ना सजाएं",
          "अस्ताचल व उदीयमान सूर्य को अर्घ्य"
        ]
      }
    },
    {
      "id": "devutthana-ekadashi",
      "name": {
        "en": "Devutthana (Prabodhini) Ekadashi & Tulsi Vivah",
        "bn": "দেবউত্থান একাদশী ও তুলসী বিবাহ",
        "hi": "देवउठनी एकादशी एवं तुलसी विवाह"
      },
      "dateStr": "2029-11-16",
      "date": {
        "en": "November 16, 2029",
        "bn": "১৬ নভেম্বর, ২০২৯",
        "hi": "१६ नवंबर २०२९"
      },
      "dayOfWeek": {
        "en": "Friday",
        "bn": "শুক্রবার",
        "hi": "शुक्रवार"
      },
      "tithi": {
        "en": "Kartika Shukla Ekadashi",
        "bn": "কার্তিক শুক্লা একাদশী",
        "hi": "कार्तिक शुक्ल एकादशी"
      },
      "tithi_window": "9:19 PM – 11:28 PM (+1d)",
      "category": "ekadashi",
      "badge": {
        "en": "Auspicious Awakened",
        "bn": "মহা একাদশী",
        "hi": "तुलसी विवाह"
      },
      "accentColor": "#10B981",
      "muhurat": {
        "en": "Puja Window: 5:49 AM – 7:49 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 5:49 AM – 7:49 AM",
        "hi": "प्रातः पूजा मुहूर्त: 5:49 AM – 7:49 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 5:50 AM – 8:11 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 5:50 AM – 8:11 AM",
        "hi": "द्वादशी पारण (अगले दिन): 5:50 AM – 8:11 AM"
      },
      "hindu_month": {
        "en": "Kartika",
        "bn": "কার্তিক",
        "hi": "कार्तिक"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Uttara Bhadrapada",
        "bn": "উত্তরভাদ্রপদ",
        "hi": "उत्तरभाद्रपद"
      },
      "nakshatra_index": 25,
      "moon_rashi_index": 11,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Vishnu & Marital Harmony: Light ghee lamp beneath Tulsi plant in evening and break fast in next morning's Parana window.",
        "bn": "বিষ্ণু ও দাম্পত্য মঙ্গল: সন্ধ্যায় তুলসী তলায় ঘিয়ের প্রদীপ জ্বালিয়ে পরদিন নির্দিষ্ট দ্বাদশী পারণ সময়ে ব্রত ভঙ্গ করুন।",
        "hi": "विष्णु व दांपत्य कृपा: संध्या में तुलसी जी के समक्ष घी का दीपक जलाकर अगले दिन शुभ पारण काल में व्रत खोलें।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ उत्तिष्ठोत्तिष्ठ गोविन्द त्यज निद्रां जगत्पते । त्वयि सुप्ते जगत्सुप्तमुत्थिते चोत्थितं जगत् ॥",
      "desc": {
        "en": "Lord Vishnu awakens from Chaturmas cosmic slumber. Devotees perform Tulsi Vivah with Lord Shaligram, unlocking auspicious marriage & Griha Pravesh muhurats.",
        "bn": "চাতুর্মাস্যের পর শ্রীশ্রী হরির যোগনিদ্রা ভঙ্গ। তুলসী মঞ্চে শালগ্রাম শিলার সাথে তুলসী দেবীর বিবাহ ও শুভ মাঙ্গলিক কাজের সূচনা।",
        "hi": "चार माह के चातुर्मास पश्चात भगवान विष्णु का जागरण। तुलसी-शालिग्राम विवाह तथा सभी मांगलिक विवाह मुहूर्तों का पुनरारंभ।"
      },
      "rituals": {
        "en": [
          "Wake Lord Vishnu chanting awakening shlokas & blowing conch",
          "Solemnize Tulsi–Shaligram wedding",
          "Offer sugarcane, Ber & seasonal produce",
          "Observe grain-free fast & break at Parana time"
        ],
        "bn": [
          "শঙ্খ ও ঘণ্টা বাজিয়ে নারায়ণের জাগরণ বন্দনা",
          "তুলসী মঞ্চ সাজিয়ে শালগ্রাম-তুলসী বিবাহ",
          "আখ, পানিফল ও ফলমূল নিবেদন",
          "অন্ন-বর্জিত উপবাস ও পরদিন পারণ"
        ],
        "hi": [
          "शंख-घंटा ध्वनि से श्रीहरि का जागरण",
          "तुलसी-शालिग्राम मंगल विवाह",
          "गन्ना, सिंघाड़ा व आंवला अर्पण",
          "अन्न त्याग व्रत व पारण समय में फलाहार समाप्त"
        ]
      }
    },
    {
      "id": "gita-jayanti",
      "name": {
        "en": "Gita Jayanti (Mokshada Ekadashi)",
        "bn": "গীতা জয়ন্তী (মোক্ষদা একাদশী)",
        "hi": "गीता जयंती (मोक्षदा एकादशी)"
      },
      "dateStr": "2029-12-16",
      "date": {
        "en": "December 16, 2029",
        "bn": "১৬ ডিসেম্বর, ২০২৯",
        "hi": "१६ दिसंबर २०२९"
      },
      "dayOfWeek": {
        "en": "Sunday",
        "bn": "রবিবার",
        "hi": "रविवार"
      },
      "tithi": {
        "en": "Margashirsha Shukla Ekadashi",
        "bn": "অগ্রহায়ণ (মার্গশীর্ষ) শুক্লা একাদশী",
        "hi": "मार्गशीर्ष शुक्ल एकादशी"
      },
      "tithi_window": "4:40 PM – 7:18 PM (+1d)",
      "category": "jayanti",
      "badge": {
        "en": "Eternal Wisdom",
        "bn": "গীতা জয়ন্তী",
        "hi": "गीता ज्ञान"
      },
      "accentColor": "#8B5CF6",
      "muhurat": {
        "en": "Puja Window: 6:09 AM – 8:09 AM",
        "bn": "প্রাতঃ পূজা মুহূর্ত: 6:09 AM – 8:09 AM",
        "hi": "प्रातः पूजा मुहूर्त: 6:09 AM – 8:09 AM"
      },
      "parana": {
        "en": "Dwadashi Parana (Next Day): 6:09 AM – 8:30 AM",
        "bn": "দ্বাদশী পারণ (পরদিন): 6:09 AM – 8:30 AM",
        "hi": "द्वादशी पारण (अगले दिन): 6:09 AM – 8:30 AM"
      },
      "hindu_month": {
        "en": "Margashirsha",
        "bn": "অগ্রহায়ণ",
        "hi": "मार्गशीर्ष"
      },
      "samvat_info": "Vikram Samvat 2086 · Shaka 1951 · বঙ্গাব্দ 1436",
      "nakshatra": {
        "en": "Ashwini",
        "bn": "অশ্বিনী",
        "hi": "अश्विनी"
      },
      "nakshatra_index": 0,
      "moon_rashi_index": 0,
      "calculation_basis": "amanta",
      "remedy": {
        "en": "Jupiter & Dharma Clarity: Recite Bhagavad Gita Chapter 12/15 and gift a Gita book to a sincere student.",
        "bn": "ধর্ম ও গুরু-কৃপা: শ্রীমদ্ভগবদ্গীতার দ্বাদশ বা পঞ্চদশ অধ্যায় পাঠ এবং গীতা গ্রন্থ দান মানসিক দ্বন্দ্ব ও পিতৃ-বাধা দূর করে।",
        "hi": "धर्म व ज्ञान बल: श्रीमद्भगवद्गीता के 12वें या 15वें अध्याय का पाठ व पुस्तक भेंट करने से पितृ व निर्णय बाधा दूर होती है।"
      },
      "caution": {},
      "is_adhika": false,
      "shloka": "॥ यदा यदा हि धर्मस्य ग्लानिर्भवति भारत । अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥",
      "desc": {
        "en": "Sacred anniversary of the Bhagavad Gita revealed by Lord Krishna to Arjuna at Kurukshetra, coinciding with Mokshada Ekadashi.",
        "bn": "কুরুক্ষেত্র রণাঙ্গনে ভগবান শ্রীকৃষ্ণের মুখনিঃসৃত অমর শ্রীমদ্ভগবদ্গীতা উপদেশের শুভ আবির্ভাব তিথি ও মোক্ষদা একাদশী।",
        "hi": "कुरुक्षेत्र में भगवान श्री कृष्ण द्वारा अर्जुन को दिए गए श्रीमद्भगवद्गीता उपदेश का पावन प्राकट्य दिवस एवं मोक्षदा एकादशी व्रत।"
      },
      "rituals": {
        "en": [
          "Worship the sacred Bhagavad Gita with flowers & lamp",
          "Recite all 18 chapters or selected Gita verses",
          "Observe Ekadashi fast for ancestors' liberation",
          "Share copies of the Gita with students"
        ],
        "bn": [
          "পুষ্প-চন্দনে শ্রীমদ্ভগবদ্গীতা গ্রন্থ পূজা",
          "গীতা অধ্যায় পাঠ ও শ্রবণ",
          "একাদশীর অন্নহীন ব্রত পালন ও পরদিন পারণ",
          "ভক্ত ও শিক্ষার্থীদের গীতা উপহার দান"
        ],
        "hi": [
          "गीता ग्रंथ का रोली-चंदन से पूजन",
          "श्रीमद्भगवद्गीता के अध्यायों का सस्वर पाठ",
          "पितरों की शांति हेतु एकादशी उपवास व पारण",
          "विद्यार्थियों को गीता भेंट करें"
        ]
      }
    }
  ]
};
