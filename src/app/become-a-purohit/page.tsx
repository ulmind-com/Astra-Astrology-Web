"use client";

import {
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  FileText,
  Flame,
  Globe,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";

import { Badge, Button, Card, CardBody, Input } from "@/components/ui";
import { purohitApi, type PurohitApplicationData } from "@/lib/api";
import {
  APPLICATION_ERRORS,
  INDIAN_STATES,
  stateName as stateLabel,
  verificationLost,
} from "@/lib/partner-application";
import { errorText, pick, usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import type { AstrologyLanguage } from "@/types";

const VEDIC_SHAKHAS = [
  "যজুর্বেদীয় (শুক্ল / কৃষ্ণ)",
  "সামবেদীয় (কৌথুম শাখা)",
  "ঋগবেদীয় স্মার্ত আচার্য",
  "অথর্ববেদীয় পরম্পরা",
  "স্মার্ত আচার্য ও পৌরাণিক বিধি",
  "অন্যান্য বৈদিক শাখা",
];

const POPULAR_SPECIALIZATIONS = [
  "শ্রী রুদ্রাভিষেক ও মহাদেব অভিষেক",
  "শ্রী সত্যনারায়ণ ব্রতকথা ও পূজা",
  "কালসর্প ও নবগ্রহ দোষ শান্তি পূজা",
  "গৃহপ্রবেশ ও বাস্তু শান্তি যজ্ঞ",
  "মহালক্ষ্মী পূজা ও দীপাবলি মহোৎসব",
  "শ্রী সংকটমোচন হনুমান পূজা ও আরতি",
  "বিবাহ ও উপনয়ন সংস্কার",
  "মহামৃত্যুঞ্জয় জপ ও শান্তি হোম",
  "শ্রী চণ্ডী পাঠ ও দুর্গোৎসব বিধি",
  "অন্নপ্রাশন ও নামকরণ সংস্কার",
  "শ্রাদ্ধ ও তর্পণ বৈদিক ক্রিয়া",
  "অন্যান্য বিশেষ পূজা ও যজ্ঞ",
];

const POPULAR_LANGUAGES = [
  "বাংলা",
  "সংস্কৃত",
  "হিন্দি",
  "ইংরেজি",
  "ওড়িয়া",
  "অসমীয়া",
  "মৈথিলী",
];

/** The options are saved in Bengali; these are only the words shown on the page. */
const OPTION_LABELS: Record<string, readonly [en: string, hi: string]> = {
  "যজুর্বেদীয় (শুক্ল / কৃষ্ণ)": ["Yajurveda (Shukla / Krishna)", "यजुर्वेदीय (शुक्ल / कृष्ण)"],
  "সামবেদীয় (কৌথুম শাখা)": ["Samaveda (Kauthuma shakha)", "सामवेदीय (कौथुम शाखा)"],
  "ঋগবেদীয় স্মার্ত আচার্য": ["Rigveda Smarta acharya", "ऋग्वेदीय स्मार्त आचार्य"],
  "অথর্ববেদীয় পরম্পরা": ["Atharvaveda tradition", "अथर्ववेदीय परंपरा"],
  "স্মার্ত আচার্য ও পৌরাণিক বিধি": ["Smarta acharya, Puranic rites", "स्मार्त आचार्य और पौराणिक विधि"],
  "অন্যান্য বৈদিক শাখা": ["Another Vedic shakha", "अन्य वैदिक शाखा"],
  "শ্রী রুদ্রাভিষেক ও মহাদেব অভিষেক": ["Rudrabhishek", "रुद्राभिषेक और महादेव अभिषेक"],
  "শ্রী সত্যনারায়ণ ব্রতকথা ও পূজা": ["Satyanarayan Vrat Katha and puja", "सत्यनारायण व्रत कथा और पूजा"],
  "কালসর্প ও নবগ্রহ দোষ শান্তি পূজা": ["Kaal Sarp and Navagraha shanti puja", "कालसर्प और नवग्रह दोष शांति पूजा"],
  "গৃহপ্রবেশ ও বাস্তু শান্তি যজ্ঞ": ["Griha Pravesh and Vastu shanti", "गृह प्रवेश और वास्तु शांति यज्ञ"],
  "মহালক্ষ্মী পূজা ও দীপাবলি মহোৎসব": ["Mahalakshmi and Diwali puja", "महालक्ष्मी पूजा और दीपावली महोत्सव"],
  "শ্রী সংকটমোচন হনুমান পূজা ও আরতি": ["Sankat Mochan Hanuman puja and aarti", "संकटमोचन हनुमान पूजा और आरती"],
  "বিবাহ ও উপনয়ন সংস্কার": ["Vivah and Upanayan", "विवाह और उपनयन संस्कार"],
  "মহামৃত্যুঞ্জয় জপ ও শান্তি হোম": ["Mahamrityunjaya japa and shanti homa", "महामृत्युंजय जप और शांति होम"],
  "শ্রী চণ্ডী পাঠ ও দুর্গোৎসব বিধি": ["Chandi Path and Durga Puja rites", "चंडी पाठ और दुर्गोत्सव विधि"],
  "অন্নপ্রাশন ও নামকরণ সংস্কার": ["Annaprashan and Namkaran", "अन्नप्राशन और नामकरण संस्कार"],
  "শ্রাদ্ধ ও তর্পণ বৈদিক ক্রিয়া": ["Shraddha and tarpan", "श्राद्ध और तर्पण क्रिया"],
  "অন্যান্য বিশেষ পূজা ও যজ্ঞ": ["Other special pujas and yajnas", "अन्य विशेष पूजा और यज्ञ"],
  "বাংলা": ["Bengali", "बांग्ला"],
  "সংস্কৃত": ["Sanskrit", "संस्कृत"],
  "হিন্দি": ["Hindi", "हिन्दी"],
  "ইংরেজি": ["English", "अंग्रेज़ी"],
  "ওড়িয়া": ["Odia", "ओड़िया"],
  "অসমীয়া": ["Assamese", "असमिया"],
  "মৈথিলী": ["Maithili", "मैथिली"],
};

function optionLabel(value: string, language: AstrologyLanguage): string {
  const label = OPTION_LABELS[value];
  return label ? pick(language, label[0], value, label[1]) : value;
}

export default function BecomeAPurohitPage() {
  const { t, language } = usePick();
  // Step indicator: 1 to 4 (5 is success confirmation)
  const [currentStep, setCurrentStep] = React.useState<number>(1);

  // Form State
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [age, setAge] = React.useState<number | "">(35);
  const [city, setCity] = React.useState("");
  const [stateName, setStateName] = React.useState("West Bengal");
  const [pincode, setPincode] = React.useState("");
  const [address, setAddress] = React.useState("");

  // Email OTP State
  const [otpCode, setOtpCode] = React.useState("");
  const [isOtpSent, setIsOtpSent] = React.useState(false);
  const [isOtpVerified, setIsOtpVerified] = React.useState(false);
  const [uploadToken, setUploadToken] = React.useState<string>("");
  const [isSendingOtp, setIsSendingOtp] = React.useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = React.useState(false);
  const [resendCountdown, setResendCountdown] = React.useState(0);

  // Vedic Details
  const [vedicShakha, setVedicShakha] = React.useState(VEDIC_SHAKHAS[0]);
  const [experienceYears, setExperienceYears] = React.useState<number>(8);
  const [selectedLanguages, setSelectedLanguages] = React.useState<string[]>([
    "বাংলা",
    "সংস্কৃত",
  ]);
  const [selectedSpecializations, setSelectedSpecializations] = React.useState<string[]>([
    "শ্রী রুদ্রাভিষেক ও মহাদেব অভিষেক",
    "শ্রী সত্যনারায়ণ ব্রতকথা ও পূজা",
    "গৃহপ্রবেশ ও বাস্তু শান্তি যজ্ঞ",
  ]);
  const [bio, setBio] = React.useState("");

  // Media & Documents
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);
  const [identityProofUrl, setIdentityProofUrl] = React.useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = React.useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = React.useState(false);

  // Bank & UPI Details
  const [bankAccountNumber, setBankAccountNumber] = React.useState("");
  const [bankIfsc, setBankIfsc] = React.useState("");
  const [bankAccountHolder, setBankAccountHolder] = React.useState("");
  const [upiId, setUpiId] = React.useState("");

  // Agreement
  const [acceptedTerms, setAcceptedTerms] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submittedApp, setSubmittedApp] = React.useState<PurohitApplicationData | null>(null);
  const [copiedAppNumber, setCopiedAppNumber] = React.useState(false);

  // Resend Countdown Timer
  React.useEffect(() => {
    if (resendCountdown <= 0) return;
    const interval = setInterval(() => {
      setResendCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCountdown]);

  /** When the server no longer accepts the verified email, step 1 must offer the code again. */
  const askToVerifyAgain = (err: unknown) => {
    if (!verificationLost(err)) return;
    setIsOtpVerified(false);
    setIsOtpSent(false);
    setOtpCode("");
    setUploadToken("");
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Handle Send OTP
  const handleSendOtp = async () => {
    if (!email || !email.includes("@")) {
      toast.error(
        t(
          "Please enter a valid email address.",
          "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।",
          "कृपया सही ईमेल पता लिखें।",
        ),
      );
      return;
    }
    try {
      setIsSendingOtp(true);
      await purohitApi.sendApplicationOtp(email.trim().toLowerCase());
      setIsOtpSent(true);
      setResendCountdown(60);
      toast.success(t(
          `A verification code has been sent to ${email}.`,
          `${email} ঠিকানায় একটি ভেরিফিকেশন কোড পাঠানো হয়েছে।`,
          `${email} पर एक सत्यापन कोड भेजा गया है।`,
        ));
    } catch (err) {
      toast.error(
        errorText(
          err,
          language,
          APPLICATION_ERRORS,
          t(
            "The OTP could not be sent. Please try again.",
            "ইমেইলে ওটিপি পাঠাতে সমস্যা হয়েছে।",
            "OTP नहीं भेजा जा सका। कृपया दोबारा कोशिश करें।",
          ),
        ),
      );
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.trim().length < 4) {
      toast.error(
        t(
          "Please enter the correct OTP.",
          "অনুগ্রহ করে সঠিক ওটিপি কোডটি লিখুন।",
          "कृपया सही OTP लिखें।",
        ),
      );
      return;
    }
    try {
      setIsVerifyingOtp(true);
      const res = await purohitApi.verifyApplicationOtp(email.trim().toLowerCase(), otpCode.trim());
      if (res?.upload_token) {
        setUploadToken(res.upload_token);
      }
      setIsOtpVerified(true);
      toast.success(t("Email verified!", "ইমেইল সফলভাবে ভেরিফাই করা হয়েছে!", "ईमेल सत्यापित हो गया!"));
    } catch (err) {
      toast.error(
        errorText(
          err,
          language,
          APPLICATION_ERRORS,
          t(
            "Wrong OTP. Please try again.",
            "ভুল ওটিপি কোড। অনুগ্রহ করে পুনরায় চেষ্টা করুন।",
            "गलत OTP। कृपया दोबारा कोशिश करें।",
          ),
        ),
      );
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Handle Avatar Upload
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!uploadToken) {
      toast.error(
        t(
          "Please verify your email before uploading.",
          "নথি আপলোডের আগে অনুগ্রহ করে ইমেইল ওটিপি যাচাই করুন।",
          "अपलोड करने से पहले कृपया अपना ईमेल सत्यापित करें।",
        ),
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(
        t(
          "The photo can be up to 10 MB.",
          "ছবির আকার সর্বোচ্চ ১০ মেগাবাইট হতে পারবে।",
          "फ़ोटो अधिकतम 10 MB की हो सकती है।",
        ),
      );
      return;
    }
    try {
      setIsUploadingAvatar(true);
      const res = await purohitApi.uploadApplicationDoc(file, uploadToken);
      const data = (res as any)?.data || res;
      setAvatarUrl(data.url);
      toast.success(t("Photo uploaded!", "প্রোফাইল ছবি সফলভাবে আপলোড হয়েছে!", "फ़ोटो अपलोड हो गई!"));
    } catch (err) {
      askToVerifyAgain(err);
      toast.error(
        errorText(
          err,
          language,
          APPLICATION_ERRORS,
          t(
            "The photo could not be uploaded.",
            "ছবি আপলোড ব্যর্থ হয়েছে।",
            "फ़ोटो अपलोड नहीं हो सकी।",
          ),
        ),
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Handle Document Upload
  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!uploadToken) {
      toast.error(
        t(
          "Please verify your email before uploading.",
          "নথি আপলোডের আগে অনুগ্রহ করে ইমেইল ওটিপি যাচাই করুন।",
          "अपलोड करने से पहले कृपया अपना ईमेल सत्यापित करें।",
        ),
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(
        t(
          "The document can be up to 10 MB.",
          "নথিপত্রের আকার সর্বোচ্চ ১০ মেগাবাইট হতে পারবে।",
          "दस्तावेज़ अधिकतम 10 MB का हो सकता है।",
        ),
      );
      return;
    }
    try {
      setIsUploadingDoc(true);
      const res = await purohitApi.uploadApplicationDoc(file, uploadToken);
      const data = (res as any)?.data || res;
      setIdentityProofUrl(data.url);
      toast.success(t("Document uploaded!", "পরিচয়পত্র / প্রশংসাপত্র সফলভাবে আপলোড হয়েছে!", "दस्तावेज़ अपलोड हो गया!"));
    } catch (err) {
      askToVerifyAgain(err);
      toast.error(
        errorText(
          err,
          language,
          APPLICATION_ERRORS,
          t(
            "The document could not be uploaded.",
            "নথিপত্র আপলোড ব্যর্থ হয়েছে।",
            "दस्तावेज़ अपलोड नहीं हो सका।",
          ),
        ),
      );
    } finally {
      setIsUploadingDoc(false);
    }
  };

  // Toggle Specialization
  const toggleSpecialization = (item: string) => {
    if (selectedSpecializations.includes(item)) {
      if (selectedSpecializations.length === 1) {
        toast.error(
        t(
          "At least one puja must stay selected.",
          "কমপক্ষে একটি পূজার বিশেষত্ব নির্বাচন করা আবশ্যক।",
          "कम से कम एक पूजा चुनी रहनी चाहिए।",
        ),
      );
        return;
      }
      setSelectedSpecializations(selectedSpecializations.filter((s) => s !== item));
    } else {
      setSelectedSpecializations([...selectedSpecializations, item]);
    }
  };

  // Toggle Language
  const toggleLanguage = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      if (selectedLanguages.length === 1) {
        toast.error(
        t(
          "At least one language must stay selected.",
          "কমপক্ষে একটি ভাষা নির্বাচন করা আবশ্যক।",
          "कम से कम एक भाषा चुनी रहनी चाहिए।",
        ),
      );
        return;
      }
      setSelectedLanguages(selectedLanguages.filter((l) => l !== lang));
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  // Step 1 Validation
  const validateStep1 = () => {
    if (!fullName.trim() || fullName.trim().length < 3) {
      toast.error(
        t(
          "Please enter your full name.",
          "অনুগ্রহ করে আপনার পুরো নাম লিখুন।",
          "कृपया अपना पूरा नाम लिखें।",
        ),
      );
      return false;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      toast.error(
        t(
          "Please enter your 10-digit mobile number.",
          "অনুগ্রহ করে আপনার ১০-সংখ্যার মোবাইল নম্বর লিখুন।",
          "कृपया अपना 10 अंकों का मोबाइल नंबर लिखें।",
        ),
      );
      return false;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error(
        t(
          "Please enter your email address.",
          "অনুগ্রহ করে আপনার ইমেইল ঠিকানা লিখুন।",
          "कृपया अपना ईमेल पता लिखें।",
        ),
      );
      return false;
    }
    if (!isOtpVerified) {
      toast.error(
        t(
          "Please verify your email with the OTP to continue.",
          "আবেদন এগিয়ে নিতে অনুগ্রহ করে আপনার ইমেইল ওটিপি ভেরিফাই করুন।",
          "आगे बढ़ने के लिए कृपया OTP से अपना ईमेल सत्यापित करें।",
        ),
      );
      return false;
    }
    if (!city.trim()) {
      toast.error(
        t(
          "Please enter your city.",
          "অনুগ্রহ করে আপনার শহরের নাম লিখুন।",
          "कृपया अपने शहर का नाम लिखें।",
        ),
      );
      return false;
    }
    return true;
  };

  // Step 2 Validation
  const validateStep2 = () => {
    if (selectedSpecializations.length === 0) {
      toast.error(
        t(
          "Please select at least one puja.",
          "কমপক্ষে একটি পূজার বিশেষত্ব নির্বাচন করুন।",
          "कृपया कम से कम एक पूजा चुनें।",
        ),
      );
      return false;
    }
    if (selectedLanguages.length === 0) {
      toast.error(
        t(
          "Please select at least one language.",
          "কমপক্ষে একটি ভাষা নির্বাচন করুন।",
          "कृपया कम से कम एक भाषा चुनें।",
        ),
      );
      return false;
    }
    return true;
  };

  // Handle Final Submit
  const handleSubmitApplication = async () => {
    if (!acceptedTerms) {
      toast.error(
        t(
          "Please accept the declaration first.",
          "অনুগ্রহ করে শাস্ত্রীয় সেবার অঙ্গীকারনামায় সম্মতি দিন।",
          "कृपया पहले घोषणा पर सहमति दें।",
        ),
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        otp_code: otpCode.trim(),
        age: age ? Number(age) : null,
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim() || null,
        address: address.trim() || null,
        vedic_shakha: vedicShakha,
        specializations: selectedSpecializations,
        experience_years: experienceYears,
        languages: selectedLanguages,
        bio: bio.trim() || null,
        avatar_url: avatarUrl || null,
        identity_proof_url: identityProofUrl || null,
        bank_account_number: bankAccountNumber.trim() || null,
        bank_ifsc: bankIfsc.trim().toUpperCase() || null,
        bank_account_holder: bankAccountHolder.trim() || null,
        upi_id: upiId.trim() || null,
      };

      const res = await purohitApi.submitApplication(payload);
      const app = (res as any)?.data || res;
      setSubmittedApp(app);
      setCurrentStep(5); // Show success screen
      toast.success(t("Your application has been submitted!", "আপনার বৈদিক আবেদন সফলভাবে দাখিল হয়েছে!", "आपका आवेदन जमा हो गया है!"));
    } catch (err) {
      askToVerifyAgain(err);
      toast.error(
        errorText(
          err,
          language,
          APPLICATION_ERRORS,
          t(
            "The application could not be submitted. Please try again.",
            "আবেদন দাখিল করতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।",
            "आवेदन जमा नहीं हो सका। कृपया दोबारा कोशिश करें।",
          ),
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyAppNumber = () => {
    if (submittedApp?.application_number) {
      navigator.clipboard.writeText(submittedApp.application_number);
      setCopiedAppNumber(true);
      toast.success(t("Application number copied!", "আবেদন নম্বর কপি করা হয়েছে!", "आवेदन संख्या कॉपी हो गई!"));
      setTimeout(() => setCopiedAppNumber(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 pb-24">
      {/* ------------------------------------------------------------- */}
      {/* SACRED HERO BANNER                                            */}
      {/* ------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-600 via-amber-700 to-amber-800 text-white pt-14 pb-20 shadow-md">
        {/* Subtle Mandala Background Ornament */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-xs text-amber-100 text-xs font-bold uppercase tracking-wider">
            <Flame className="size-4 text-amber-300 animate-pulse" />
            <span>{t("Welcome to our Vedic council", "দিব্য বৈদিক পরিষদ স্বাগতম", "वैदिक परिषद में आपका स्वागत है")}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
            {t("Join us as a Vedic purohit", "বৈদিক পুরোহিত ও আচার্য হিসেবে যুক্ত হন", "वैदिक पुरोहित और आचार्य के रूप में जुड़ें")}
          </h1>

          <p className="text-amber-100 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {t("A place for learned purohits of Kashi, Nabadwip and the Sanatan tradition to offer live online puja and sankalpa.", "কাশী, নবদ্বীপ ও সনাতন পরম্পরার শাস্ত্রজ্ঞ পুরোহিতদের জন্য সরাসরি অনলাইন লাইভ পূজা ও সংকল্প সেবার পবিত্রতম ডিজিটাল প্ল্যাটফর্ম।", "काशी, नवद्वीप और सनातन परंपरा के शास्त्रज्ञ पुरोहितों के लिए लाइव ऑनलाइन पूजा और संकल्प सेवा का मंच।")}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-amber-200">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-amber-300" /> {t("Respect for the tradition", "শাস্ত্রীয় সম্মান ও শ্রদ্ধা", "शास्त्रीय परंपरा का सम्मान")}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-amber-300" /> {t("Dakshina from devotees", "সরাসরি ভক্তদের থেকে দক্ষিণা", "भक्तों से दक्षिणा")}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-amber-300" /> {t("Online puja at your own time", "পছন্দমতো সময় ও অনলাইন পূজা", "अपने समय पर ऑनलाइन पूजा")}
            </span>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* WIZARD CONTAINER                                              */}
      {/* ------------------------------------------------------------- */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-10 relative z-20">
        {/* Step Indicator Header (Steps 1 to 4) */}
        {currentStep < 5 && (
          <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-lg border border-stone-200 dark:border-stone-800 p-4 mb-6">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { num: 1, label: t("Basic details", "প্রাথমিক তথ্য", "प्राथमिक जानकारी") },
                { num: 2, label: t("Vedic knowledge", "শাস্ত্রীয় জ্ঞান", "शास्त्रीय ज्ञान") },
                { num: 3, label: t("Documents and bank", "নথিপত্র ও ব্যাংক", "दस्तावेज़ और बैंक") },
                { num: 4, label: t("Review", "পর্যালোচনা", "समीक्षा") },
              ].map((step) => {
                const isActive = currentStep === step.num;
                const isDone = currentStep > step.num;
                return (
                  <div key={step.num} className="flex flex-col items-center">
                    <div
                      className={cn(
                        "size-9 rounded-full flex items-center justify-center font-bold text-xs transition-all mb-1",
                        isDone
                          ? "bg-emerald-600 text-white"
                          : isActive
                          ? "bg-amber-600 text-white ring-4 ring-amber-100 dark:ring-amber-950/60"
                          : "bg-stone-100 dark:bg-stone-800 text-stone-500"
                      )}
                    >
                      {isDone ? <Check className="size-4 stroke-[3]" /> : step.num}
                    </div>
                    <span
                      className={cn(
                        "text-2xs font-semibold hidden sm:inline-block",
                        isActive
                          ? "text-amber-800 dark:text-amber-400 font-bold"
                          : isDone
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-stone-400"
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 1: BASIC INFORMATION & EMAIL OTP VERIFICATION                         */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <Card className="border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden">
            <CardBody className="p-6 sm:p-8 space-y-6">
              <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                <h3 className="text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <User className="size-5 text-amber-600" />
                  {t("Step 1: Your details and email", "ধাপ ১: প্রাথমিক পরিচয় ও ইমেইল যাচাইকরণ", "चरण 1: परिचय और ईमेल सत्यापन")}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {t("Please enter your correct details. We will send a code to your email to confirm it.", "অনুগ্রহ করে আপনার সঠিক পরিচয় দিন। ইমেইলে ভেরিফিকেশন কোড পাঠিয়ে পরিচয় নিশ্চিত করা হবে।", "कृपया अपनी सही जानकारी दें। पुष्टि के लिए आपके ईमेल पर एक कोड भेजा जाएगा।")}
                </p>
              </div>

              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                    {t("Full name (with Shri / Pandit)", "পুরো নাম (শ্রী / পণ্ডিত সহ)", "पूरा नाम (श्री / पंडित सहित)")} <span className="text-rose-500">*</span>
                  </label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t("e.g. Pandit Subrata Shastri", "উদাঃ পণ্ডিত সুব্রত শাস্ত্রী", "जैसे: पंडित सुब्रत शास्त्री")}
                    className="text-sm font-medium"
                    required
                  />
                </div>

                {/* Email with OTP Verification */}
                <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-amber-950 dark:text-amber-200">
                      {t("Email address (verified by OTP)", "ইমেইল ঠিকানা (OTP দ্বারা যাচাইকৃত হবে)", "ईमेल पता (OTP से सत्यापित होगा)")} <span className="text-rose-500">*</span>
                    </label>
                    {isOtpVerified && (
                      <span className="inline-flex items-center gap-1 text-2xs font-bold text-emerald-700 bg-emerald-100 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="size-3.5" /> {t("Verified", "ভেরিফাইড", "सत्यापित")}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Input
                      type="email"
                      value={email}
                      disabled={isOtpVerified}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setIsOtpSent(false);
                        setIsOtpVerified(false);
                      }}
                      placeholder="acharya@gmail.com"
                      className="text-sm bg-white dark:bg-stone-900"
                    />
                    {!isOtpVerified && (
                      <Button
                        type="button"
                        onClick={handleSendOtp}
                        loading={isSendingOtp}
                        disabled={isSendingOtp || resendCountdown > 0}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shrink-0 px-4"
                      >
                        {resendCountdown > 0 ? t(
                            `Wait ${resendCountdown}s`,
                            `${resendCountdown} সেকেন্ড অপেক্ষা করুন`,
                            `${resendCountdown} सेकंड रुकें`,
                          ) : isOtpSent ? t("Send again", "পুনরায় পাঠান", "दोबारा भेजें") : t("Send OTP", "OTP পাঠান", "OTP भेजें")}
                      </Button>
                    )}
                  </div>

                  {/* OTP Input Row */}
                  {isOtpSent && !isOtpVerified && (
                    <div className="pt-2 border-t border-amber-200/60 dark:border-amber-900/40 flex items-center gap-2">
                      <Input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder={t("Enter the 6-digit OTP", "৬ সংখ্যার OTP কোড লিখুন", "6 अंकों का OTP लिखें")}
                        maxLength={8}
                        className="text-sm font-mono tracking-widest max-w-[200px] bg-white dark:bg-stone-900"
                      />
                      <Button
                        type="button"
                        onClick={handleVerifyOtp}
                        loading={isVerifyingOtp}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                      >
                        <Check className="size-3.5 mr-1" /> {t("Verify code", "কোড যাচাই করুন", "कोड जांचें")}
                      </Button>
                    </div>
                  )}
                </div>

                {/* Phone & Age */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("Mobile number (WhatsApp and calls)", "মোবাইল নম্বর (হোয়াটসঅ্যাপ ও কল)", "मोबाइल नंबर (व्हाट्सऐप और कॉल)")} <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="text-sm font-medium"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("Age (years)", "বয়স (বছরে)", "उम्र (वर्ष)")}
                    </label>
                    <Input
                      type="number"
                      min={18}
                      max={100}
                      value={age}
                      onChange={(e) => setAge(e.target.value ? Number(e.target.value) : "")}
                      placeholder={t("e.g. 42", "উদাঃ 42", "जैसे: 42")}
                      className="text-sm font-medium"
                    />
                  </div>
                </div>

                {/* City & State */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("City / district", "শহর / জেলা", "शहर / ज़िला")} <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={t("e.g. Kolkata / Nabadwip", "উদাঃ কলকাতা / নবদ্বীপ", "जैसे: कोलकाता / नवद्वीप")}
                      className="text-sm font-medium"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("State", "রাজ্য", "राज्य")} <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-2 text-sm font-medium focus:border-amber-600 focus:outline-none"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {stateLabel(st, language)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("PIN code", "পিনকোড", "पिन कोड")}
                    </label>
                    <Input
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder={t("e.g. 700001", "উদাঃ 700001", "जैसे: 700001")}
                      className="text-sm font-medium"
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                    {t("Home / ashram address", "আবাসস্থল / আশ্রমের ঠিকানা", "घर / आश्रम का पता")}
                  </label>
                  <Input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t("Village/street, post office, landmark", "গ্রাম/রাস্তা, পোস্ট অফিস, ল্যান্ডমার্ক", "गांव/सड़क, डाकघर, लैंडमार्क")}
                    className="text-sm font-medium"
                  />
                </div>
              </div>

              {/* Next Button */}
              <div className="flex justify-end pt-4 border-t border-stone-200 dark:border-stone-800">
                <Button
                  type="button"
                  onClick={() => {
                    if (validateStep1()) {
                      setCurrentStep(2);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm px-6 py-2.5 shadow-md shadow-amber-600/20"
                >
                  {t("Next step", "পরবর্তী ধাপে যান", "अगला चरण")} <ChevronRight className="size-4 ml-1" />
                </Button>
              </div>
            </CardBody>
          </Card>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: VEDIC TRADITION, SPECIALIZATIONS, EXPERIENCE & BIO                 */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <Card className="border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden">
            <CardBody className="p-6 sm:p-8 space-y-6">
              <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                <h3 className="text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <Award className="size-5 text-amber-600" />
                  {t("Step 2: Vedic knowledge and pujas", "ধাপ ২: শাস্ত্রীয় জ্ঞান, বৈদিক শাখা ও পূজার বিশেষত্ব", "चरण 2: शास्त्रीय ज्ञान, वैदिक शाखा और पूजाएं")}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {t("Choose your tradition and the pujas you can perform.", "আপনার অর্জিত শাস্ত্রীয় জ্ঞান, গুরুকুল পরম্পরা ও আপনি যেসব বৈদিক পূজা সম্পন্ন করতে সক্ষম তা নির্বাচন করুন।", "अपनी परंपरा और वे पूजाएं चुनें जो आप करा सकते हैं।")}
                </p>
              </div>

              <div className="space-y-5">
                {/* Vedic Shakha */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                    {t("Vedic shakha and tradition", "বৈদিক শাখা ও পরম্পরা", "वैदिक शाखा और परंपरा")} <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {VEDIC_SHAKHAS.map((shakha) => (
                      <button
                        key={shakha}
                        type="button"
                        onClick={() => setVedicShakha(shakha)}
                        className={cn(
                          "text-left p-3 rounded-xl border text-xs font-bold transition-all",
                          vedicShakha === shakha
                            ? "border-amber-600 bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 ring-2 ring-amber-500/20"
                            : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-50"
                        )}
                      >
                        {optionLabel(shakha, language)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Experience in Years & Languages */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("Experience (years)", "অভিজ্ঞতা (বছরে)", "अनुभव (वर्ष)")} <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      type="number"
                      min={0}
                      max={75}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(Number(e.target.value) || 0)}
                      className="text-sm font-medium"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("Languages you know", "জানা ভাষা (মন্ত্রোচ্চারণ ও কথোপকথন)", "आपकी भाषाएं (मंत्र और बातचीत)")}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_LANGUAGES.map((lang) => {
                        const isSelected = selectedLanguages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => toggleLanguage(lang)}
                            className={cn(
                              "px-3 py-1 rounded-lg text-xs font-bold transition-colors",
                              isSelected
                                ? "bg-amber-600 text-white"
                                : "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200"
                            )}
                          >
                            {optionLabel(lang, language)} {isSelected && "✓"}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Puja Specializations */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
                      {t("Pujas you will perform", "পূজার বিশেষত্ব (যেসব পূজা আপনি সম্পন্ন করবেন)", "पूजाएं जो आप कराएंगे")} <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-xs text-amber-700 font-semibold">
                      {selectedSpecializations.length} {t("selected", "টি পূজা নির্বাচিত", "पूजाएं चुनी गईं")}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {POPULAR_SPECIALIZATIONS.map((spec) => {
                      const isSelected = selectedSpecializations.includes(spec);
                      return (
                        <div
                          key={spec}
                          onClick={() => toggleSpecialization(spec)}
                          className={cn(
                            "cursor-pointer p-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-all select-none",
                            isSelected
                              ? "border-amber-600 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 font-bold"
                              : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:border-amber-300"
                          )}
                        >
                          <span>{optionLabel(spec, language)}</span>
                          <span
                            className={cn(
                              "size-5 rounded-md flex items-center justify-center shrink-0 ml-2 text-xs",
                              isSelected
                                ? "bg-amber-600 text-white"
                                : "border border-stone-300 dark:border-stone-700"
                            )}
                          >
                            {isSelected && <Check className="size-3.5 stroke-[3]" />}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bio / Gurukul Lineage */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                    {t("Your training, lineage and introduction (optional)", "গুরুকুল শিক্ষা, বংশপরম্পরা ও আত্মপরিচয় (ঐচ্ছিক)", "गुरुकुल शिक्षा, वंश परंपरा और परिचय (वैकल्पिक)")}
                  </label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={t("e.g. I studied grammar and Smriti at a Nabadwip pathshala, and have performed Vedic rites, homa and Rudrabhishek for 15 years...", "উদাঃ নবদ্বীপ চতুষ্পাঠী হইতে ব্যাকরণ ও স্মৃতিতীর্থ উত্তীর্ণ। বিগত ১৫ বৎসর যাবত বৈদিক ক্রিয়াকাণ্ড, হোম ও রুদ্রাভিষেক সুচারুরূপে সম্পন্ন করিয়া আসিতেছি...", "जैसे: मैंने नवद्वीप की पाठशाला से व्याकरण और स्मृति की शिक्षा ली है और 15 वर्षों से वैदिक कर्मकांड, होम और रुद्राभिषेक करा रहा हूं...")}
                    className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 p-3 text-xs focus:border-amber-600 focus:outline-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Prev & Next Buttons */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-stone-200 dark:border-stone-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(1)}
                  className="font-bold text-xs"
                >
                  <ChevronLeft className="size-4 mr-1" /> {t("Previous step", "পূর্ববর্তী ধাপ", "पिछला चरण")}
                </Button>

                <Button
                  type="button"
                  onClick={() => {
                    if (validateStep2()) {
                      setCurrentStep(3);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm px-6 py-2.5 shadow-md shadow-amber-600/20"
                >
                  {t("Next step", "পরবর্তী ধাপে যান", "अगला चरण")} <ChevronRight className="size-4 ml-1" />
                </Button>
              </div>
            </CardBody>
          </Card>
        )}

        {/* ========================================================================= */}
        {/* STEP 3: MEDIA, CERTIFICATES & DAKSHINA BANK / UPI DETAILS                  */}
        {/* ========================================================================= */}
        {currentStep === 3 && (
          <Card className="border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden">
            <CardBody className="p-6 sm:p-8 space-y-6">
              <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                <h3 className="text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="size-5 text-amber-600" />
                  {t("Step 3: Documents and bank / UPI details", "ধাপ ৩: নথিপত্র ও দক্ষিণার ব্যাংক / UPI বিবরণ", "चरण 3: दस्तावेज़ और दक्षिणा के लिए बैंक / UPI विवरण")}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {t("Your photo for devotees, and where to send your dakshina after each puja.", "ভক্তদের সামনে আপনার স্পষ্ট পরিচয় প্রদর্শন এবং পূজা সম্পন্ন হওয়ার পর সরাসরি প্রণামী/দক্ষিণা হস্তান্তরের তথ্য।", "भक्तों को दिखाने के लिए आपकी फ़ोटो, और पूजा के बाद दक्षिणा भेजने की जानकारी।")}
                </p>
              </div>

              <div className="space-y-6">
                {/* Media Upload Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Avatar Upload */}
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 text-center space-y-3">
                    <span className="block text-xs font-bold text-stone-800 dark:text-stone-200">
                      {t("Profile photo (in traditional dress)", "পুরোহিত প্রোফাইল ছবি (পবিত্র বেশভূষা সহ)", "प्रोफ़ाइल फ़ोटो (पारंपरिक वेशभूषा में)")}
                    </span>

                    <div className="relative size-24 rounded-full overflow-hidden bg-amber-100 mx-auto border-2 border-amber-300">
                      {avatarUrl ? (
                        <Image src={avatarUrl} alt="Avatar" fill className="object-cover" unoptimized />
                      ) : (
                        <div className="size-full flex items-center justify-center text-amber-700">
                          <User className="size-10 opacity-40" />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-amber-50">
                        <UploadCloud className="size-3.5 text-amber-600" />
                        {isUploadingAvatar ? t("Uploading...", "আপলোড হচ্ছে...", "अपलोड हो रहा है...") : avatarUrl ? t("Change photo", "ছবি পরিবর্তন করুন", "फ़ोटो बदलें") : t("Upload photo", "ছবি আপলোড করুন", "फ़ोटो अपलोड करें")}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          disabled={isUploadingAvatar}
                          className="hidden"
                        />
                      </label>
                      <p className="text-3xs text-stone-400 mt-1">{t("A clear photo with dhoti/uttariya or tilak", "ধুতি/উত্তরীয় বা তিলক সহ স্পষ্ট ছবি", "धोती/उत्तरीय या तिलक के साथ साफ़ फ़ोटो")}</p>
                    </div>
                  </div>

                  {/* ID / Certificate Upload */}
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 text-center space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="block text-xs font-bold text-stone-800 dark:text-stone-200 mb-1">
                        {t("Identity proof / certificate", "পরিচয়পত্র / শাস্ত্রীয় সনদপত্র", "पहचान पत्र / शास्त्रीय प्रमाणपत्र")}
                      </span>
                      <p className="text-2xs text-stone-500">
                        {t("Aadhaar / voter card / gurukul certificate (JPG/PDF)", "আধার কার্ড / ভোটার কার্ড / গুরুকুল প্রশংসাপত্র (JPG/PDF)", "आधार / वोटर कार्ड / गुरुकुल प्रमाणपत्र (JPG/PDF)")}
                      </p>
                    </div>

                    <div className="p-3 rounded-lg border border-dashed border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900">
                      {identityProofUrl ? (
                        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-600">
                          <CheckCircle2 className="size-4" /> {t("Document uploaded", "নথি সফলভাবে আপলোড হয়েছে", "दस्तावेज़ अपलोड हो गया")}
                        </div>
                      ) : (
                        <FileText className="size-8 text-stone-300 mx-auto" />
                      )}
                    </div>

                    <div>
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-amber-50">
                        <UploadCloud className="size-3.5 text-amber-600" />
                        {isUploadingDoc ? t("Uploading...", "আপলোড হচ্ছে...", "अपलोड हो रहा है...") : identityProofUrl ? t("Upload another document", "অন্য নথি আপলোড করুন", "दूसरा दस्तावेज़ अपलोड करें") : t("Choose a document", "নথি নির্বাচন করুন", "दस्तावेज़ चुनें")}
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={handleDocUpload}
                          disabled={isUploadingDoc}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Bank & UPI Information for Payouts */}
                <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 space-y-4">
                  <div className="flex items-center gap-2">
                    <CreditCard className="size-4 text-amber-700" />
                    <h4 className="text-xs font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wider">
                      {t("Where to send your dakshina", "দক্ষিণা ও প্রণামী পাঠানোর বিবরণ", "दक्षिणा भेजने का विवरण")}
                    </h4>
                  </div>

                  {/* UPI ID */}
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("UPI ID (e.g. Google Pay / PhonePe / Paytm)", "UPI ID (যেমন: Google Pay / PhonePe / Paytm)", "UPI ID (जैसे: Google Pay / PhonePe / Paytm)")}
                    </label>
                    <Input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="acharya@okhdfcbank"
                      className="text-sm font-mono bg-white dark:bg-stone-900"
                    />
                  </div>

                  {/* Bank Account Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                        {t("Account holder's name", "অ্যাকাউন্ট হোল্ডারের নাম", "खाताधारक का नाम")}
                      </label>
                      <Input
                        value={bankAccountHolder}
                        onChange={(e) => setBankAccountHolder(e.target.value)}
                        placeholder={t("Name as in the passbook", "পাসবুক অনুযায়ী নাম", "पासबुक के अनुसार नाम")}
                        className="text-sm bg-white dark:bg-stone-900"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                        {t("Bank account number", "ব্যাংক অ্যাকাউন্ট নম্বর", "बैंक खाता संख्या")}
                      </label>
                      <Input
                        value={bankAccountNumber}
                        onChange={(e) => setBankAccountNumber(e.target.value)}
                        placeholder={t("Account number", "অ্যাকাউন্ট নম্বর", "खाता संख्या")}
                        className="text-sm font-mono bg-white dark:bg-stone-900"
                      />
                    </div>

                    <div className="sm:col-span-1">
                      <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                        {t("IFSC code", "IFSC কোড", "IFSC कोड")}
                      </label>
                      <Input
                        value={bankIfsc}
                        onChange={(e) => setBankIfsc(e.target.value)}
                        placeholder="SBIN0001234"
                        className="text-sm font-mono uppercase bg-white dark:bg-stone-900"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Prev & Next Buttons */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-stone-200 dark:border-stone-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(2)}
                  className="font-bold text-xs"
                >
                  <ChevronLeft className="size-4 mr-1" /> {t("Previous step", "পূর্ববর্তী ধাপ", "पिछला चरण")}
                </Button>

                <Button
                  type="button"
                  onClick={() => {
                    setCurrentStep(4);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm px-6 py-2.5 shadow-md shadow-amber-600/20"
                >
                  {t("Review and apply", "পর্যালোচনা ও আবেদন করুন", "समीक्षा और आवेदन करें")} <ChevronRight className="size-4 ml-1" />
                </Button>
              </div>
            </CardBody>
          </Card>
        )}

        {/* ========================================================================= */}
        {/* STEP 4: REVIEW & SUBMIT APPLICATION                                        */}
        {/* ========================================================================= */}
        {currentStep === 4 && (
          <Card className="border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden">
            <CardBody className="p-6 sm:p-8 space-y-6">
              <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                <h3 className="text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="size-5 text-amber-600" />
                  {t("Step 4: Check your application", "ধাপ ৪: আপনার বৈদিক আবেদনের সারসংক্ষেপ", "चरण 4: आपके आवेदन का सारांश")}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {t("Please check all your details before submitting.", "দাখিল করার পূর্বে আপনার সমস্ত শাস্ত্রীয় ও ব্যক্তিগত তথ্য পুনরায় যাচাই করে নিন।", "जमा करने से पहले अपनी सारी जानकारी दोबारा जांच लें।")}
                </p>
              </div>

              {/* Summary Card */}
              <div className="space-y-4">
                {/* 1. Identity Box */}
                <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 flex items-start gap-4">
                  <div className="relative size-16 rounded-xl overflow-hidden bg-amber-100 shrink-0 border border-amber-300">
                    {avatarUrl ? (
                      <Image src={avatarUrl} alt={fullName} fill className="object-cover" unoptimized />
                    ) : (
                      <div className="size-full flex items-center justify-center text-amber-700 font-bold text-xl">
                        {fullName.charAt(0) || "P"}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 text-xs">
                    <h4 className="text-base font-bold text-stone-900 dark:text-white">{fullName}</h4>
                    <p className="text-stone-600 dark:text-stone-300">
                      {t("Email:", "ইমেইল:", "ईमेल:")} <b className="text-stone-900 dark:text-white">{email}</b> ({t("verified", "ভেরিফাইড", "सत्यापित")})
                    </p>
                    <p className="text-stone-600 dark:text-stone-300">
                      {t("Mobile:", "মোবাইল:", "मोबाइल:")} <b className="text-stone-900 dark:text-white">{phone}</b>
                    </p>
                    <p className="text-stone-600 dark:text-stone-300">
                      {t("Address:", "ঠিকানা:", "पता:")} {city}, {stateLabel(stateName, language)} {pincode ? `(${pincode})` : ""}
                    </p>
                  </div>
                </div>

                {/* 2. Vedic Knowledge Box */}
                <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800 dark:text-stone-200">{t("Vedic shakha:", "বৈদিক শাখা:", "वैदिक शाखा:")}</span>
                    <Badge tone="neutral" className="bg-amber-100 text-amber-900 border-amber-300 font-bold">
                      {optionLabel(vedicShakha, language)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800 dark:text-stone-200">{t("Experience:", "অভিজ্ঞতা:", "अनुभव:")}</span>
                    <span>{experienceYears} {t("years", "বছর", "वर्ष")}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800 dark:text-stone-200">{t("Languages:", "জানা ভাষা:", "भाषाएं:")}</span>
                    <span>{selectedLanguages.map((l) => optionLabel(l, language)).join(", ")}</span>
                  </div>

                  <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
                    <span className="font-bold text-stone-800 dark:text-stone-200 block mb-1">
                      {t("Pujas:", "পূজার বিশেষত্বসমূহ:", "पूजाएं:")}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {selectedSpecializations.map((spec, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-amber-100/60 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 border border-amber-300/60 text-2xs font-medium"
                        >
                          {optionLabel(spec, language)}
                        </span>
                      ))}
                    </div>
                  </div>

                  {bio && (
                    <div className="pt-2 border-t border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 leading-relaxed">
                      <b>{t("Training and lineage:", "গুরুকুল ও বংশপরিচয়:", "गुरुकुल और वंश परिचय:")}</b> {bio}
                    </div>
                  )}
                </div>

                {/* 3. Payout Details Box */}
                <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 text-xs space-y-1">
                  <div className="font-bold text-stone-800 dark:text-stone-200 mb-1">{t("Dakshina details:", "দক্ষিণা ও প্রণামী বিবরণ:", "दक्षिणा विवरण:")}</div>
                  {upiId && <div>UPI ID: <b className="font-mono">{upiId}</b></div>}
                  {bankAccountNumber && <div>{t("Bank account:", "ব্যাংক অ্যাকাউন্ট:", "बैंक खाता:")} <b className="font-mono">{bankAccountNumber}</b> ({bankIfsc})</div>}
                  {bankAccountHolder && <div>{t("Account holder:", "অ্যাকাউন্ট হোল্ডার:", "खाताधारक:")} {bankAccountHolder}</div>}
                  {identityProofUrl && (
                    <div className="text-emerald-600 font-semibold pt-1">
                      ✓ {t("Document attached", "পরিচয়পত্র / সনদপত্র যুক্ত করা হয়েছে", "दस्तावेज़ जोड़ा गया है")}
                    </div>
                  )}
                </div>

                {/* Agreement Checkbox */}
                <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/50 dark:bg-amber-950/20 text-xs space-y-2">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 size-4 rounded text-amber-600 focus:ring-amber-500"
                    />
                    <span className="text-stone-800 dark:text-stone-200 font-medium leading-relaxed">
                      {t("I declare that all the details in this application are true. I will serve devotees with sincerity, following the scriptures.", "আমি শপথ করছি যে আবেদনে প্রদত্ত সমস্ত শাস্ত্রীয় জ্ঞান ও ব্যক্তিগত তথ্য সম্পূর্ণ সত্য। আমি শাস্ত্রীয় অনুশাসন, পবিত্র নিষ্ঠা ও শুদ্ধাচার অক্ষুণ্ণ রেখে ভক্তদের সেবা প্রদান করব।", "मैं घोषणा करता/करती हूं कि इस आवेदन की सारी जानकारी सत्य है। मैं शास्त्रीय नियमों और निष्ठा के साथ भक्तों की सेवा करूंगा/करूंगी।")}
                    </span>
                  </label>
                </div>
              </div>

              {/* Prev & Submit Buttons */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-stone-200 dark:border-stone-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(3)}
                  disabled={isSubmitting}
                  className="font-bold text-xs"
                >
                  <ChevronLeft className="size-4 mr-1" /> {t("Previous step", "পূর্ববর্তী ধাপ", "पिछला चरण")}
                </Button>

                <Button
                  type="button"
                  onClick={handleSubmitApplication}
                  loading={isSubmitting}
                  disabled={isSubmitting || !acceptedTerms}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm px-5 sm:px-8 py-3 shadow-lg shadow-amber-600/30"
                >
                  <Send className="size-4 mr-1.5" />
                  {t("Submit application", "আবেদন দাখিল করুন", "आवेदन जमा करें")}
                </Button>
              </div>
            </CardBody>
          </Card>
        )}

        {/* ========================================================================= */}
        {/* STEP 5: SUCCESS & APPLICATION CONFIRMATION SCREEN                           */}
        {/* ========================================================================= */}
        {currentStep === 5 && submittedApp && (
          <Card className="border border-emerald-300 dark:border-emerald-900 bg-white dark:bg-stone-900 shadow-2xl overflow-hidden">
            <CardBody className="p-8 sm:p-12 text-center space-y-6">
              {/* Sacred Success Mandala */}
              <div className="size-20 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center mx-auto text-emerald-600 border-4 border-emerald-200">
                <Check className="size-10 stroke-[3]" />
              </div>

              <div className="space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-bold uppercase tracking-wider">
                  {t("Namaskar, Acharya ji", "নমস্কার আচার্য মহাশয়", "नमस्कार आचार्य जी")}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-white">
                  {t("We have received your application!", "আপনার বৈদিক আবেদন সফলভাবে গৃহীত হয়েছে!", "आपका आवेदन प्राप्त हो गया है!")}
                </h2>
                <p className="text-stone-600 dark:text-stone-300 text-sm max-w-md mx-auto leading-relaxed">
                  {t("Your details and documents are with our council for review.", "আপনার আবেদনের তথ্য ও শাস্ত্রীয় নথিপত্র আমাদের বৈদিক পরিষদের পর্যালোচনায় সংরক্ষিত হয়েছে।", "आपकी जानकारी और दस्तावेज़ समीक्षा के लिए हमारी परिषद के पास हैं।")}
                </p>
              </div>

              {/* Reference Application Number */}
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 max-w-md mx-auto">
                <span className="text-xs text-stone-500 font-medium block mb-1">
                  {t("Your application number", "আপনার আবেদন রেফারেন্স নম্বর", "आपकी आवेदन संख्या")}
                </span>
                <div className="flex items-center justify-center gap-3">
                  <span className="font-mono text-xl sm:text-2xl font-black text-amber-800 dark:text-amber-300 tracking-wider">
                    {submittedApp.application_number}
                  </span>
                  <button
                    onClick={copyAppNumber}
                    className="p-1.5 rounded-lg bg-white dark:bg-stone-800 border border-amber-300 hover:bg-amber-100 text-stone-600"
                    title={t("Copy", "কপি করুন", "कॉपी करें")}
                  >
                    {copiedAppNumber ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
                  </button>
                </div>
              </div>

              {/* Next Steps Card */}
              <div className="text-left text-xs space-y-3 p-5 rounded-2xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700 max-w-lg mx-auto">
                <h4 className="font-bold text-stone-900 dark:text-white text-sm flex items-center gap-2">
                  <Clock className="size-4 text-amber-600" />
                  {t("What happens next:", "পরবর্তী পদক্ষেপসমূহ:", "आगे क्या होगा:")}
                </h4>
                <ol className="list-decimal list-inside space-y-2 text-stone-600 dark:text-stone-300 leading-relaxed">
                  <li>
                    {t("Our council will check your identity and details within 24 hours.", "আমাদের পরিষদ ২৪ ঘণ্টার মধ্যে আপনার পরিচয় ও শাস্ত্রীয় বিশেষত্ব যাচাই করবেন।", "हमारी परिषद 24 घंटे में आपकी पहचान और जानकारी की जांच करेगी।")}
                  </li>
                  <li>
                    {t("Once approved, your password will be sent to your email (", "অনুমোদিত হলে আপনার ইমেইলে (", "स्वीकृति मिलते ही आपका पासवर्ड आपके ईमेल (")}<b>{submittedApp.email}</b>{t(").", ") পাসওয়ার্ড পাঠানো হবে।", ") पर भेजा जाएगा।")}
                  </li>
                  <li>
                    {t(
                      "After approval, sign in to the purohit portal (",
                      "অনুমোদনের পর পুরোহিত পোর্টালে (",
                      "स्वीकृति के बाद पुरोहित पोर्टल (",
                    )}
                    <Link href="/partner/login" className="font-mono text-amber-700 font-bold underline">
                      divinlink.com/partner
                    </Link>
                    {t(
                      ") to perform online pujas.",
                      ") লগইন করে অনলাইন পূজা পরিচালনা করতে পারবেন।",
                      ") में लॉगिन करके ऑनलाइन पूजा करा सकेंगे।",
                    )}
                  </li>
                </ol>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/">
                  <Button variant="outline" className="text-xs font-bold px-6 py-2.5">
                    {t("Back to the website", "মূল ওয়েবসাইটে ফিরে যান", "वेबसाइट पर लौटें")}
                  </Button>
                </Link>
                <Link href="/purohits">
                  <Button className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-6 py-2.5 shadow-md">
                    {t("View purohits and pujas", "অন্যান্য পুরোহিত ও পূজার তালিকা দেখুন", "पुरोहित और पूजा सूची देखें")}
                  </Button>
                </Link>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
