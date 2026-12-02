"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { DivinLinkQrBadge } from "@/components/ui/divinlink-qr-card";
import {
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Printer,
  Copy,
  ExternalLink,
  Gem,
  Flame,
  BookOpen,
  HeartHandshake,
  ScrollText,
  AlertCircle,
  Loader2,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { appointmentApi } from "@/lib/api";
import { useLanguage } from "@/providers/language-provider";

interface VerificationData {
  valid: boolean;
  status: string;
  appointment_id: string;
  certificate_id: string;
  issued_at: string;
  consultation_pillar: string;
  session_duration_minutes: number;
  astrologer: {
    name: string;
    title: string;
    avatar_url?: string;
  };
  client: {
    name: string;
  };
  sacred_prescription: {
    consecrated_gemstone: string;
    sacred_rudraksha: string;
    vedic_mantra: string;
    japa_count: number;
    daan_charity_ritual: string;
    sankalpa?: string;
    astrologer_guidance: string;
  };
  vedic_shlokas?: Array<{
    sanskrit: string;
    transliteration?: string;
    meaning: string;
  }>;
  verification_url: string;
  qr_code_url?: string;
  digital_seal: {
    verification_hash: string;
    seal_title: string;
    seal_motto: string;
    status: string;
    signature?: string;
  };
}

export default function PrescriptionVerificationPage() {
  const params = useParams();
  const router = useRouter();
  const { language } = useLanguage();
  const isBn = language === "bn";
  const isHi = language === "hi";
  const appointmentId = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";

  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState<VerificationData | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const pageUrl = React.useSyncExternalStore(
    () => () => {},
    () => window.location.href,
    () => "",
  );

  React.useEffect(() => {
    if (!appointmentId) return;

    let mounted = true;
    setLoading(true);
    setError(null);

    appointmentApi
      .verifyCertificate(appointmentId)
      .then((res) => {
        if (!mounted) return;
        setData(res);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(
          err?.message ||
            (isBn
              ? "সনদটি যাচাই করা সম্ভব হয়নি বা কোনো বৈধ দৈব প্রেসক্রিপশন সনদ খুঁজে পাওয়া যায়নি।"
              : isHi
              ? "प्रमाणपत्र सत्यापित नहीं हो सका या कोई वैध परामर्श अभिलेख नहीं मिला।"
              : "Could not verify certificate or no valid prescription certificate was found.")
        );
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [appointmentId, isBn, isHi]);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success(
        isBn
          ? "সনদ ভেরিফিকেশন লিংক কপি করা হয়েছে!"
          : isHi
          ? "सत्यापन लिंक कॉपी हो गया है!"
          : "Certificate verification link copied!"
      );
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-linear-to-b from-amber-50/50 via-slate-50 to-amber-100/30 flex items-center justify-center p-4">
        <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-amber-200/80 p-8 shadow-xl max-w-md w-full text-center space-y-4">
          <div className="relative mx-auto size-16 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-amber-200 animate-ping opacity-40" />
            <div className="size-14 rounded-full bg-linear-to-tr from-amber-500 to-amber-300 flex items-center justify-center shadow-lg">
              <Sparkles className="size-7 text-amber-950 animate-spin" />
            </div>
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {isBn ? "বৈদিক সনদ সত্যতা যাচাই করা হচ্ছে..." : isHi ? "वैदिक प्रमाणपत्र सत्यापित किया जा रहा है..." : "Verifying Vedic Certificate..."}
          </h2>
          <p className="text-xs text-slate-500">
            {isBn
              ? "আস্ট্রা ক্রিপ্টোগ্রাফিক ভেরিফিকেশন নেটওয়ার্ক গ্রহগত লেজার যাচাই করছে।"
              : isHi
              ? "एस्ट्रा क्रिप्टोग्राफिक सत्यापन नेटवर्क लेजर से मिलान कर रहा है।"
              : "Astra Cryptographic Verification Network connects to decentralized planetary ledger."}
          </p>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="min-h-screen bg-linear-to-b from-rose-50/60 via-slate-50 to-amber-50/40 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-rose-200 p-8 shadow-xl max-w-md w-full text-center space-y-4">
          <div className="mx-auto size-14 rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
            <AlertCircle className="size-8" />
          </div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {isBn ? "সনদ সত্যতা যাচাই ব্যর্থ হয়েছে" : isHi ? "प्रमाणपत्र सत्यापन विफल रहा" : "Certificate Verification Failed"}
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            {error || (isBn ? "সনদটি পাওয়া যায়নি অথবা এটি আস্ট্রা প্ল্যাটফর্ম থেকে ইস্যু করা হয়নি।" : isHi ? "प्रमाणपत्र नहीं मिला या एस्ट्रा द्वारा जारी नहीं किया गया है।" : "Certificate not found or was not issued on the Astra platform.")}
          </p>
          <div className="pt-2">
            <button
              onClick={() => router.push("/")}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isBn ? "হোমপেজে ফিরে যান" : isHi ? "होमपेज पर लौटें" : "Return Home"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const p = data.sacred_prescription;
  const seal = data.digital_seal;

  return (
    <main className="min-h-screen bg-linear-to-b from-amber-50/60 via-orange-50/20 to-amber-100/40 py-8 px-4 sm:px-6 lg:px-8 selection:bg-amber-200">
      {/* Top Banner Navigation (Hidden in Print) */}
      <div className="max-w-4xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2">
          <span className="size-8 rounded-lg bg-amber-600 text-amber-950 font-black flex items-center justify-center text-sm shadow-xs">
            {isBn ? "ওঁ" : isHi ? "ॐ" : "Om"}
          </span>
          <div>
            <h1 className="font-display font-black text-sm text-slate-900 tracking-wide">
              {isBn
                ? "আস্ট্রা অ্যাস্ট্রোলজি • দিব্য পরামর্শ সনদ ভেরিফিকেশন"
                : isHi
                ? "एस्ट्रा एस्ट्रोलॉजी • दिव्य परामर्श प्रमाणपत्र सत्यापन"
                : "ASTRA ASTROLOGY • DIVINE PRESCRIPTION VERIFICATION"}
            </h1>
            <p className="text-[11px] text-slate-500">
              {isBn ? "ক্রিপ্টোগ্রাফিক সিল ও টেম্পার-প্রুফ ভেরিফিকেশন" : isHi ? "क्रिप्टोग्राफिक मुहर व सुरक्षित सत्यापन" : "Standard cryptographic seal & tamper-proof verification"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-2xs cursor-pointer"
          >
            <Copy className="size-3.5" />
            <span>{isBn ? "লিংক কপি" : isHi ? "लिंक कॉपी करें" : "Copy Link"}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Printer className="size-3.5" />
            <span>{isBn ? "সনদ প্রিন্ট / PDF" : isHi ? "प्रिंट / PDF" : "Print / Save PDF"}</span>
          </button>
        </div>
      </div>

      {/* Main Royal Vedic Certificate Card */}
      <div className="max-w-4xl mx-auto bg-[#fffdf8] rounded-3xl border-4 border-double border-amber-600/60 shadow-2xl overflow-hidden relative print:border-amber-700 print:shadow-none print:m-0 print:p-0">
        {/* Ornate Corner Accents */}
        <div className="absolute top-2 left-3 text-amber-500 font-serif text-2xl select-none opacity-70">
          ⚜
        </div>
        <div className="absolute top-2 right-3 text-amber-500 font-serif text-2xl select-none opacity-70">
          ⚜
        </div>
        <div className="absolute bottom-2 left-3 text-amber-500 font-serif text-2xl select-none opacity-70">
          ⚜
        </div>
        <div className="absolute bottom-2 right-3 text-amber-500 font-serif text-2xl select-none opacity-70">
          ⚜
        </div>

        {/* Certificate Header Section */}
        <div className="px-6 sm:px-12 pt-10 pb-6 text-center border-b border-amber-200/70 relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-extrabold shadow-2xs mb-3">
            <ShieldCheck className="size-4 text-emerald-600" />
            <span>{isBn ? "যাচাইকৃত ও অভিমন্ত্রিত প্রাতিষ্ঠানিক সনদ" : isHi ? "सत्यापित एवं अभिमंत्रित आधिकारिक प्रमाणपत्र" : "VERIFIED & CONSECRATED OFFICIAL CERTIFICATE"}</span>
          </div>

          <div className="text-amber-800 text-2xl sm:text-3xl font-serif tracking-widest my-1 select-none">
            {isBn ? "ওঁ শ্রী পরমাত্মনে নমঃ" : isHi ? "ॐ श्री परमात्मने नमः" : "Om Shri Paramatmane Namah"}
          </div>

          <h2 className="font-display text-2xl sm:text-4xl font-black text-amber-950 tracking-tight">
            {isBn ? "দিব্য পরামর্শ ও বৈদিক প্রতিকার সনদ" : isHi ? "दिव्य परामर्श एवं वैदिक उपाय प्रमाणपत्र" : "Divine Consultation & Vedic Prescription Certificate"}
          </h2>
          <p className="font-serif italic text-xs sm:text-sm text-amber-800/80 mt-1">
            DIVYA PARAMARSHA • SACRED REMEDIAL PRESCRIPTION
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 font-medium">
            <span className="bg-amber-100/60 text-amber-900 px-3 py-1 rounded-lg border border-amber-200">
              {isBn ? "সনদ নং:" : isHi ? "प्रमाणपत्र क्र.:" : "Certificate ID:"} <strong className="font-mono">{data.certificate_id}</strong>
            </span>
            <span className="bg-amber-100/60 text-amber-900 px-3 py-1 rounded-lg border border-amber-200">
              {isBn ? "ইস্যুর তারিখ:" : isHi ? "जारी तिथि:" : "Issued Date:"}{" "}
              <strong>{new Date(data.issued_at).toLocaleDateString(isBn ? "bn-BD" : isHi ? "hi-IN" : "en-US", { year: "numeric", month: "long", day: "numeric" })}</strong>
            </span>
          </div>
        </div>

        {/* Consultation Context & Parties */}
        <div className="px-6 sm:px-12 py-6 bg-amber-50/30 border-b border-amber-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white border border-amber-200/60 shadow-2xs">
            <p className="text-[10px] font-black uppercase tracking-wider text-amber-800">
              {isBn ? "দিব্য পরামর্শদাতা জ্যোতিষী" : isHi ? "दिव्य परामर्शदाता ज्योतिषी" : "Consulting Astrologer"}
            </p>
            <p className="font-display font-bold text-base text-slate-900 mt-1">
              {data.astrologer.name}
            </p>
            <p className="text-xs text-slate-500">{data.astrologer.title}</p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-amber-200/60 shadow-2xs">
            <p className="text-[10px] font-black uppercase tracking-wider text-amber-800">
              {isBn ? "গ্রহশান্তি প্রার্থনাকারী জাতক/জাতিকা" : isHi ? "परामर्श प्राप्तकर्ता जातक" : "Recipient Seeker"}
            </p>
            <p className="font-display font-bold text-base text-slate-900 mt-1">
              {data.client.name}
            </p>
            <p className="text-xs text-slate-500">
              {isBn ? "পরামর্শ ক্ষেত্র:" : isHi ? "परामर्श विषय:" : "Pillar:"}{" "}
              <span className="font-bold text-amber-900">{data.consultation_pillar}</span>{" "}
              ({data.session_duration_minutes} {isBn ? "মিনিট" : isHi ? "मिनट" : "min"})
            </p>
          </div>
        </div>

        {/* 5-Pillar Sacred Remedies Grid */}
        <div className="px-6 sm:px-12 py-8 space-y-6">
          <div className="text-center">
            <h3 className="font-display text-lg font-bold text-slate-900 inline-flex items-center gap-2">
              <Sparkles className="size-4 text-amber-600" />
              <span>{isBn ? "পঞ্চমুখী দৈব বিধান ও সুরক্ষা কবচ" : isHi ? "पञ्चमुखी दैवीय विधान एवं रक्षा कवच" : "Five-Pillar Consecrated Cosmic Prescription"}</span>
              <Sparkles className="size-4 text-amber-600" />
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isBn
                ? "বৃহৎ পরাশর হোরা শাস্ত্র অনুযায়ী প্রস্তুত পঞ্চস্তম্ভীয় প্রতিকার বিধান"
                : isHi
                ? "बृहत् पाराशर होरा शास्त्र के अनुसार तैयार पंच-स्तंभ उपाय विधान"
                : "Formulated according to classical Parashara Hora Shastra"}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Gemstone */}
            <div className="p-4 rounded-2xl border-2 border-amber-200/80 bg-linear-to-br from-amber-50/70 to-white shadow-2xs space-y-1.5">
              <div className="flex items-center gap-2 text-amber-800">
                <Gem className="size-4 text-amber-600" />
                <h4 className="font-bold text-xs uppercase tracking-wider">
                  {isBn ? "১. প্রাণপ্রতিষ্ঠিত রত্ন বিধান" : isHi ? "१. प्राणप्रतिष्ठित रत्न विधान" : "1. Consecrated Gemstone"}
                </h4>
              </div>
              <p className="text-sm font-black text-slate-900 pl-6">
                {p.consecrated_gemstone}
              </p>
            </div>

            {/* 2. Rudraksha */}
            <div className="p-4 rounded-2xl border-2 border-amber-200/80 bg-linear-to-br from-amber-50/70 to-white shadow-2xs space-y-1.5">
              <div className="flex items-center gap-2 text-amber-800">
                <Flame className="size-4 text-amber-600" />
                <h4 className="font-bold text-xs uppercase tracking-wider">
                  {isBn ? "২. সিদ্ধ রুদ্রাক্ষ ধারণ" : isHi ? "२. सिद्ध रुद्राक्ष धारण" : "2. Sacred Rudraksha"}
                </h4>
              </div>
              <p className="text-sm font-black text-slate-900 pl-6">
                {p.sacred_rudraksha}
              </p>
            </div>

            {/* 3. Beej Mantra */}
            <div className="p-4 rounded-2xl border-2 border-amber-200/80 bg-linear-to-br from-amber-50/70 to-white shadow-2xs space-y-1.5">
              <div className="flex items-center gap-2 text-amber-800">
                <BookOpen className="size-4 text-amber-600" />
                <h4 className="font-bold text-xs uppercase tracking-wider">
                  {isBn ? "৩. বৈদিক বীজমন্ত্র ও জপ" : isHi ? "३. वैदिक बीज मंत्र एवं जप" : "3. Sacred Mantra & Japa"}
                </h4>
              </div>
              <p className="text-sm font-black text-amber-950 font-serif pl-6">
                {p.vedic_mantra}
              </p>
              <p className="text-[11px] text-amber-800 font-bold pl-6">
                {isBn ? `নিয়মিত জপ সংখ্যা: ${p.japa_count} বার` : isHi ? `दैनिक जप संख्या: ${p.japa_count} बार` : `Daily Japa Count: ${p.japa_count} times`}
              </p>
            </div>

            {/* 4. Daan & Puja */}
            <div className="p-4 rounded-2xl border-2 border-amber-200/80 bg-linear-to-br from-amber-50/70 to-white shadow-2xs space-y-1.5">
              <div className="flex items-center gap-2 text-amber-800">
                <HeartHandshake className="size-4 text-amber-600" />
                <h4 className="font-bold text-xs uppercase tracking-wider">
                  {isBn ? "৪. দান ও পূজার সংকল্প" : isHi ? "४. दान एवं पूजा संकल्प" : "4. Daan & Ritual Resolution"}
                </h4>
              </div>
              <p className="text-sm font-bold text-slate-900 pl-6">
                {p.daan_charity_ritual}
              </p>
            </div>
          </div>

          {/* 5. Sankalpa (Full Width) */}
          {p.sankalpa && (
            <div className="p-4 rounded-2xl border-2 border-purple-200/80 bg-linear-to-r from-purple-50/60 via-amber-50/40 to-purple-50/60 shadow-2xs space-y-1.5">
              <div className="flex items-center gap-2 text-purple-900">
                <ScrollText className="size-4 text-purple-700" />
                <h4 className="font-bold text-xs uppercase tracking-wider">
                  {isBn ? "৫. বৈদিক সংকল্প ও আধ্যাত্মিক ব্রত" : isHi ? "५. वैदिक संकल्प एवं आध्यात्मिक व्रत" : "5. Sacred Sankalpa & Vow"}
                </h4>
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed pl-6">
                {p.sankalpa}
              </p>
            </div>
          )}

          {/* Astrologer Guidance Note */}
          {p.astrologer_guidance && (
            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200 space-y-1">
              <h5 className="font-bold text-xs text-amber-900">
                {isBn ? "জ্যোতিষীর বিশেষ নির্দেশাবলী ও পথপ্রদর্শন:" : isHi ? "ज्योतिषी के विशेष निर्देश एवं मार्गदर्शन:" : "Astrologer Guidance:"}
              </h5>
              <p className="text-xs text-slate-700 leading-relaxed italic">
                &ldquo;{p.astrologer_guidance}&rdquo;
              </p>
            </div>
          )}

          {/* Vedic Shlokas Section */}
          {data.vedic_shlokas && data.vedic_shlokas.length > 0 && (
            <div className="pt-4 border-t border-amber-200/70 space-y-3">
              <p className="text-center text-[10px] font-black uppercase tracking-widest text-amber-800">
                {isBn ? "পবিত্র বৈদিক শান্তি ও কল্যাণ শ্লোক" : isHi ? "पवित्र वैदिक शांति एवं कल्याण श्लोक" : "Sacred Consecration Shlokas"}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.vedic_shlokas.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-amber-100/30 border border-amber-200 text-center space-y-1"
                  >
                    <p className="font-serif font-black text-amber-950 text-xs sm:text-sm">
                      {s.sanskrit}
                    </p>
                    <p className="text-[11px] text-slate-600 font-serif italic">
                      {s.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Seal, Signature & QR Code Footer */}
        <div className="px-6 sm:px-12 py-6 bg-linear-to-r from-amber-100/40 via-amber-50 to-amber-100/40 border-t-2 border-amber-300 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
          {/* 1. QR Code */}
          <div className="flex flex-col items-center text-center space-y-1.5">
            <DivinLinkQrBadge
              value={data.verification_url || pageUrl}
              sizeClassName="size-24"
              alt="Astra Authenticity QR Code"
            />
            <p className="text-[9px] font-mono text-amber-900 tracking-tighter max-w-[140px] truncate">
              {seal.verification_hash}
            </p>
            <p className="text-[9px] font-bold text-amber-800">
              {isBn ? "স্ক্যান করে অনলাইনে সত্যতা যাচাই করুন" : isHi ? "स्कैन कर ऑनलाइन सत्यापन करें" : "Scan to verify authenticity online"}
            </p>
          </div>

          {/* 2. Official Golden Seal */}
          <div className="flex flex-col items-center text-center space-y-1">
            <div className="size-20 rounded-full border-4 border-double border-amber-600 bg-linear-to-tr from-amber-400 via-amber-300 to-amber-500 shadow-md flex flex-col items-center justify-center p-1 text-amber-950">
              <span className="text-[8px] font-black uppercase tracking-widest">
                ASTRA SEAL
              </span>
              <span className="text-xl font-serif">{isBn ? "ওঁ" : isHi ? "ॐ" : "Om"}</span>
              <span className="text-[7px] font-extrabold tracking-tighter">
                CONSECRATED
              </span>
            </div>
            <p className="font-serif font-black text-xs text-amber-950 mt-1">
              {seal.seal_title}
            </p>
            <p className="text-[9px] font-serif italic text-amber-800">
              &ldquo;{seal.seal_motto}&rdquo;
            </p>
          </div>

          {/* 3. Astrologer Digital Signature */}
          <div className="flex flex-col items-center sm:items-end text-center sm:text-right space-y-1">
            <div className="border-b border-dashed border-amber-800 pb-1 w-44 text-right">
              <span className="font-serif italic font-bold text-lg text-amber-950 tracking-wider">
                {seal.signature || data.astrologer.name}
              </span>
            </div>
            <p className="text-[11px] font-black text-slate-800">
              {isBn ? "জ্যোতিষীর ডিজিটাল স্বাক্ষর" : isHi ? "ज्योतिषी का डिजिटल हस्ताक्षर" : "Astrologer Digital Signature"}
            </p>
            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full border border-emerald-300">
              <CheckCircle2 className="size-2.5" />
              <span>{isBn ? "সত্যতা নিশ্চিত" : isHi ? "सत्यापित" : "Cryptographically Verified"}</span>
            </span>
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div className="px-6 py-2.5 bg-amber-950 text-amber-200/80 text-[10px] text-center font-medium">
          {isBn
            ? `সনদটি আস্ট্রা অ্যাস্ট্রোলজি ভেরিফিকেশন ইঞ্জিন দ্বারা অনুমোদিত এবং এর সত্যতা অনলাইনে সংরক্ষিত। সর্বস্বত্ব সংরক্ষিত © ${new Date().getFullYear()} Astra Astrology Inc.`
            : isHi
            ? `यह प्रमाणपत्र एस्ट्रा एस्ट्रोलॉजी सत्यापन इंजन द्वारा प्रमाणित एवं सुरक्षित है। सर्वाधिकार सुरक्षित © ${new Date().getFullYear()} Astra Astrology Inc.`
            : `Verified and archived by the Astra Astrology Verification Engine. All rights reserved © ${new Date().getFullYear()} Astra Astrology Inc.`}
        </div>
      </div>

      {/* Floating Action Button on Bottom (Hidden in print) */}
      <div className="max-w-4xl mx-auto mt-6 text-center print:hidden">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-amber-900 hover:text-amber-700 hover:underline"
        >
          <span>{isBn ? "← আস্ট্রা প্ল্যাটফর্মে আরও জ্যোতিষ সেবা দেখুন" : isHi ? "← एस्ट्रा प्लेटफॉर्म पर अन्य ज्योतिष सेवाएं देखें" : "← Explore More Astrology Services on Astra"}</span>
        </a>
      </div>
    </main>
  );
}
