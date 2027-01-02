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
  Compass,
  Copy,
  CreditCard,
  ExternalLink,
  FileText,
  Flame,
  Globe,
  GraduationCap,
  HelpCircle,
  Mail,
  MapPin,
  Moon,
  Orbit,
  Phone,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  UploadCloud,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";

import { Badge, Button, Card, CardBody, Input } from "@/components/ui";
import { astrologerApi, type AstrologerApplicationData } from "@/lib/api";
import {
  APPLICATION_ERRORS,
  INDIAN_STATES,
  stateName as stateLabel,
  verificationLost,
} from "@/lib/partner-application";
import {
  errorText,
  FOCUS_AREA_NAMES,
  focusAreaName,
  skillName,
  spokenLanguageList,
  spokenLanguageName,
  usePick,
} from "@/lib/pick-language";
import { cn } from "@/lib/utils";

const ASTROLOGICAL_SKILLS = [
  { id: "vedic_astrology", icon: Sun },
  { id: "kp_astrology", icon: Orbit },
  { id: "tarot", icon: Sparkles },
  { id: "palmistry", icon: Award },
  { id: "numerology", icon: Star },
  { id: "vastu", icon: Compass },
  { id: "nadi", icon: BookOpen },
  { id: "prashna", icon: Moon },
  { id: "lal_kitab", icon: Flame },
  { id: "face_reading", icon: User },
];

/** Saved by their English names, which the public directory filters on. */
const SPOKEN_LANGUAGES = [
  "Bengali",
  "English",
  "Hindi",
  "Sanskrit",
  "Odia",
  "Assamese",
  "Maithili",
];

const PORTAL_LINK = (
  <Link href="/partner/login" className="font-mono text-amber-700 font-bold break-all underline">
    divinlink.com/partner
  </Link>
);

export default function BecomeAnAstrologerPage() {
  const { t, language } = usePick();
  // Step indicator: 1 to 4 (5 is success confirmation)
  const [currentStep, setCurrentStep] = React.useState<number>(1);

  // Form State - Step 1: Personal
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [gender, setGender] = React.useState("male");
  const [age, setAge] = React.useState<number | "">(38);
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

  // Form State - Step 2: Astrological Competence
  const [selectedSkills, setSelectedSkills] = React.useState<string[]>([
    "vedic_astrology",
    "kp_astrology",
  ]);
  const [selectedSpecialisations, setSelectedSpecialisations] = React.useState<string[]>([
    "Career & Business",
    "Love & Relationship",
    "Marriage & Compatibility",
  ]);
  const [experienceYears, setExperienceYears] = React.useState<number>(10);
  const [selectedLanguages, setSelectedLanguages] = React.useState<string[]>([
    "Bengali",
    "English",
  ]);
  const [qualificationsText, setQualificationsText] = React.useState("");
  const [bio, setBio] = React.useState("");

  // Form State - Step 3: Media & Documents & Bank
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);
  const [identityProofUrl, setIdentityProofUrl] = React.useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = React.useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = React.useState(false);

  const [bankAccountNumber, setBankAccountNumber] = React.useState("");
  const [bankIfsc, setBankIfsc] = React.useState("");
  const [bankAccountHolder, setBankAccountHolder] = React.useState("");
  const [bankName, setBankName] = React.useState("");
  const [upiId, setUpiId] = React.useState("");
  const [panCard, setPanCard] = React.useState("");

  // Agreement
  const [acceptedTerms, setAcceptedTerms] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submittedApp, setSubmittedApp] = React.useState<AstrologerApplicationData | null>(null);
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
      toast.error(t("Please enter a valid email address.", "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।", "कृपया सही ईमेल पता लिखें।"));
      return;
    }
    try {
      setIsSendingOtp(true);
      await astrologerApi.sendApplicationOtp(email.trim().toLowerCase());
      setIsOtpSent(true);
      setResendCountdown(60);
      toast.success(t(
          `A verification code has been sent to ${email}.`,
          `${email} ঠিকানায় একটি ভেরিফিকেশন কোড পাঠানো হয়েছে।`,
          `${email} पर एक सत्यापन कोड भेजा गया है।`,
        ));
    } catch (err) {
      toast.error(errorText(err, language, APPLICATION_ERRORS, t("The OTP could not be sent. Please try again.", "ইমেইলে ওটিপি পাঠাতে সমস্যা হয়েছে।", "OTP नहीं भेजा जा सका। कृपया दोबारा कोशिश करें।")));
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = async () => {
    if (!otpCode || otpCode.trim().length < 4) {
      toast.error(t("Please enter the correct OTP.", "অনুগ্রহ করে সঠিক ওটিপি কোডটি লিখুন।", "कृपया सही OTP लिखें।"));
      return;
    }
    try {
      setIsVerifyingOtp(true);
      const res = await astrologerApi.verifyApplicationOtp(email.trim().toLowerCase(), otpCode.trim());
      if (res?.upload_token) {
        setUploadToken(res.upload_token);
      }
      setIsOtpVerified(true);
      toast.success(t("Email verified!", "ইমেইল সফলভাবে ভেরিফাই করা হয়েছে!", "ईमेल सत्यापित हो गया!"));
    } catch (err) {
      toast.error(errorText(err, language, APPLICATION_ERRORS, t("The code could not be checked. Please try again.", "ভুল ওটিপি কোড। অনুগ্রহ করে পুনরায় চেষ্টা করুন।", "कोड की जांच नहीं हो सकी। कृपया दोबारा कोशिश करें।")));
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Handle Avatar Upload
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!uploadToken) {
      toast.error(t("Please verify your email before uploading.", "নথি আপলোডের আগে অনুগ্রহ করে ইমেইল ওটিপি যাচাই করুন।", "अपलोड करने से पहले कृपया अपना ईमेल सत्यापित करें।"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("The photo can be up to 10 MB.", "ছবির আকার সর্বোচ্চ ১০ মেগাবাইট হতে পারবে।", "फ़ोटो अधिकतम 10 MB की हो सकती है।"));
      return;
    }
    try {
      setIsUploadingAvatar(true);
      const res = await astrologerApi.uploadApplicationDoc(file, uploadToken);
      const data = (res as any)?.data || res;
      setAvatarUrl(data.url);
      toast.success(t("Photo uploaded!", "প্রোফাইল ছবি সফলভাবে আপলোড হয়েছে!", "फ़ोटो अपलोड हो गई!"));
    } catch (err) {
      askToVerifyAgain(err);
      toast.error(errorText(err, language, APPLICATION_ERRORS, t("The photo could not be uploaded.", "ছবি আপলোড ব্যর্থ হয়েছে।", "फ़ोटो अपलोड नहीं हो सकी।")));
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Handle Document Upload
  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!uploadToken) {
      toast.error(t("Please verify your email before uploading.", "নথি আপলোডের আগে অনুগ্রহ করে ইমেইল ওটিপি যাচাই করুন।", "अपलोड करने से पहले कृपया अपना ईमेल सत्यापित करें।"));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(t("The document can be up to 10 MB.", "নথিপত্রের আকার সর্বোচ্চ ১০ মেগাবাইট হতে পারবে।", "दस्तावेज़ अधिकतम 10 MB का हो सकता है।"));
      return;
    }
    try {
      setIsUploadingDoc(true);
      const res = await astrologerApi.uploadApplicationDoc(file, uploadToken);
      const data = (res as any)?.data || res;
      setIdentityProofUrl(data.url);
      toast.success(t("Document uploaded!", "সনদপত্র / পরিচয়পত্র সফলভাবে আপলোড হয়েছে!", "दस्तावेज़ अपलोड हो गया!"));
    } catch (err) {
      askToVerifyAgain(err);
      toast.error(errorText(err, language, APPLICATION_ERRORS, t("The document could not be uploaded.", "নথিপত্র আপলোড ব্যর্থ হয়েছে।", "दस्तावेज़ अपलोड नहीं हो सका।")));
    } finally {
      setIsUploadingDoc(false);
    }
  };

  // Toggle Skill
  const toggleSkill = (skillId: string) => {
    if (selectedSkills.includes(skillId)) {
      if (selectedSkills.length === 1) {
        toast.error(t("At least one system must stay selected.", "কমপক্ষে একটি শাস্ত্রীয় পদ্ধতি নির্বাচন করা আবশ্যক।", "कम से कम एक पद्धति चुनी रहनी चाहिए।"));
        return;
      }
      setSelectedSkills(selectedSkills.filter((s) => s !== skillId));
    } else {
      setSelectedSkills([...selectedSkills, skillId]);
    }
  };

  // Toggle Specialisation
  const toggleSpecialisation = (item: string) => {
    if (selectedSpecialisations.includes(item)) {
      if (selectedSpecialisations.length === 1) {
        toast.error(t("At least one focus area must stay selected.", "কমপক্ষে একটি পরামর্শের ক্ষেত্র নির্বাচন করা আবশ্যক।", "कम से कम एक परामर्श क्षेत्र चुना रहना चाहिए।"));
        return;
      }
      setSelectedSpecialisations(selectedSpecialisations.filter((s) => s !== item));
    } else {
      setSelectedSpecialisations([...selectedSpecialisations, item]);
    }
  };

  // Toggle Language
  const toggleLanguage = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      if (selectedLanguages.length === 1) {
        toast.error(t("At least one language must stay selected.", "কমপক্ষে একটি ভাষা নির্বাচন করা আবশ্যক।", "कम से कम एक भाषा चुनी रहनी चाहिए।"));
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
      toast.error(t("Please enter your full name.", "অনুগ্রহ করে আপনার পুরো নাম লিখুন।", "कृपया अपना पूरा नाम लिखें।"));
      return false;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      toast.error(t("Please enter your 10-digit mobile number.", "অনুগ্রহ করে আপনার ১০-সংখ্যার মোবাইল নম্বর লিখুন।", "कृपया अपना 10 अंकों का मोबाइल नंबर लिखें।"));
      return false;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error(t("Please enter your email address.", "অনুগ্রহ করে আপনার ইমেইল ঠিকানা লিখুন।", "कृपया अपना ईमेल पता लिखें।"));
      return false;
    }
    if (!isOtpVerified) {
      toast.error(t("Please verify your email with the OTP to continue.", "আবেদন এগিয়ে নিতে অনুগ্রহ করে আপনার ইমেইল ওটিপি ভেরিফাই করুন।", "आगे बढ़ने के लिए कृपया OTP से अपना ईमेल सत्यापित करें।"));
      return false;
    }
    if (!city.trim()) {
      toast.error(t("Please enter your city.", "অনুগ্রহ করে আপনার শহরের নাম লিখুন।", "कृपया अपने शहर का नाम लिखें।"));
      return false;
    }
    return true;
  };

  // Step 2 Validation
  const validateStep2 = () => {
    if (selectedSkills.length === 0) {
      toast.error(t("Please select at least one system.", "কমপক্ষে একটি শাস্ত্রীয় দক্ষতা নির্বাচন করুন।", "कृपया कम से कम एक पद्धति चुनें।"));
      return false;
    }
    if (selectedLanguages.length === 0) {
      toast.error(t("Please select at least one language.", "কমপক্ষে একটি ভাষা নির্বাচন করুন।", "कृपया कम से कम एक भाषा चुनें।"));
      return false;
    }
    return true;
  };

  // Handle Final Submit
  const handleSubmitApplication = async () => {
    if (!acceptedTerms) {
      toast.error(t("Please accept the declaration first.", "অনুগ্রহ করে জ্যোতিষীয় সেবার অঙ্গীকারনামায় সম্মতি দিন।", "कृपया पहले घोषणा पर सहमति दें।"));
      return;
    }

    try {
      setIsSubmitting(true);
      const qualifications = qualificationsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        otp_code: otpCode.trim(),
        gender,
        age: age ? Number(age) : null,
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim() || null,
        address: address.trim() || null,
        skills: selectedSkills,
        specialisations: selectedSpecialisations,
        experience_years: experienceYears,
        languages: selectedLanguages,
        qualifications,
        bio: bio.trim() || null,
        avatar_url: avatarUrl || null,
        identity_proof_url: identityProofUrl || null,
        bank_account_number: bankAccountNumber.trim() || null,
        bank_ifsc: bankIfsc.trim().toUpperCase() || null,
        bank_account_holder: bankAccountHolder.trim() || null,
        bank_name: bankName.trim() || null,
        upi_id: upiId.trim() || null,
        pan_card: panCard.trim().toUpperCase() || null,
      };

      const res = await astrologerApi.submitApplication(payload);
      const app = (res as any)?.data || res;
      setSubmittedApp(app);
      setCurrentStep(5); // Show success confirmation
      toast.success(t("Your application has been submitted!", "আপনার জ্যোতিষী আবেদন সফলভাবে দাখিল হয়েছে!", "आपका आवेदन जमा हो गया है!"));
    } catch (err) {
      askToVerifyAgain(err);
      toast.error(errorText(err, language, APPLICATION_ERRORS, t("The application could not be submitted. Please try again.", "আবেদন দাখিল করতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।", "आवेदन जमा नहीं हो सका। कृपया दोबारा कोशिश करें।")));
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
      {/* SACRED ASTROLOGER HERO BANNER                                  */}
      {/* ------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-700 via-amber-800 to-stone-900 text-white pt-14 pb-20 shadow-md">
        {/* Subtle Constellation / Star Ornament */}
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fde68a_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-xs text-amber-200 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="size-4 text-amber-300 animate-pulse" />
            <span>{t("Join our astrology panel", "দিব্য অ্যাস্ট্রোলজি প্যানেল অনবোর্ডিং", "ज्योतिष पैनल से जुड़ें")}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
            {t("Join us as an astrologer", "প্রখ্যাত জ্যোতিষী হিসেবে যুক্ত হন", "ज्योतिषी के रूप में जुड़ें")}
          </h1>

          <p className="text-amber-100 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {t("Guide people across India and abroad with classical astrology, over live call, chat and video.", "ভারত ও বিদেশের লক্ষ লক্ষ ভক্ত ও জাতক-জাতিকার সাথে সরাসরি কল, চ্যাট ও ভিডিও কনসাল্টেশনের মাধ্যমে শাস্ত্রীয় সমাধান প্রদান করুন।", "लाइव कॉल, चैट और वीडियो परामर्श से भारत और विदेश के लोगों को शास्त्रीय मार्गदर्शन दें।")}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-amber-200">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-amber-300" /> {t("Good earnings, paid on time", "সর্বোচ্চ আয়ের সুযোগ ও সময়মতো পেমেন্ট", "अच्छी कमाई और समय पर भुगतान")}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-amber-300" /> {t("Consult from your phone or computer", "সরাসরি মোবাইল/ওয়েব থেকে কনসাল্টেশন", "मोबाइल या कंप्यूटर से परामर्श")}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-amber-300" /> {t("A safe and respectful place", "১০০% সুরক্ষিত ও সম্মানজনক পরিবেশ", "सुरक्षित और सम्मानजनक माहौल")}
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
                { num: 1, label: t("Your details", "ব্যক্তিগত তথ্য", "व्यक्तिगत जानकारी") },
                { num: 2, label: t("Astrology knowledge", "জ্যোতিষ জ্ঞান", "ज्योतिष ज्ञान") },
                { num: 3, label: t("Documents and bank", "সনদপত্র ও ব্যাংক", "दस्तावेज़ और बैंक") },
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
        {/* STEP 1: PERSONAL INFORMATION & EMAIL OTP VERIFICATION                      */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <Card className="border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden">
            <CardBody className="p-6 sm:p-8 space-y-6">
              <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                <h3 className="text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <User className="size-5 text-amber-600" />
                  {t("Step 1: Your details and email", "ধাপ ১: ব্যক্তিগত পরিচয় ও ইমেইল যাচাইকরণ", "चरण 1: परिचय और ईमेल सत्यापन")}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {t("Please enter your correct details. We will send a code to your email to confirm it.", "অনুগ্রহ করে আপনার প্রকৃত তথ্য দিন। প্রদত্ত ইমেইলে গোপন ওটিপি কোড পাঠিয়ে পরিচয় নিশ্চিত করা হবে।", "कृपया अपनी सही जानकारी दें। पुष्टि के लिए आपके ईमेल पर एक कोड भेजा जाएगा।")}
                </p>
              </div>

              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                    {t("Full name (with title)", "পুরো নাম (উপাধি সহ)", "पूरा नाम (उपाधि सहित)")} <span className="text-rose-500">*</span>
                  </label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t("e.g. Acharya Debashis Bhattacharya", "উদাঃ আচার্য দেবাশীষ ভট্টাচার্য", "जैसे: आचार्य देबाशीष भट्टाचार्य")}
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
                      placeholder="astrologer@example.com"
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
                        {resendCountdown > 0 ? t(`Wait ${resendCountdown}s`, `${resendCountdown}s অপেক্ষা করুন`, `${resendCountdown}s रुकें`) : isOtpSent ? t("Send again", "পুনরায় পাঠান", "दोबारा भेजें") : t("Send OTP", "OTP পাঠান", "OTP भेजें")}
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
                        placeholder={t("6-digit OTP", "৬ সংখ্যার OTP কোড লিখুন", "6 अंकों का OTP")}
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

                {/* Phone & Gender & Age */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("Mobile number", "মোবাইল নম্বর", "मोबाइल नंबर")} <span className="text-rose-500">*</span>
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
                      {t("Gender", "লিঙ্গ", "लिंग")}
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-2 text-sm font-medium focus:border-amber-600 focus:outline-none"
                    >
                      <option value="male">{t("Male", "পুরুষ", "पुरुष")}</option>
                      <option value="female">{t("Female", "মহিলা", "महिला")}</option>
                      <option value="other">{t("Other", "অন্যান্য", "अन्य")}</option>
                    </select>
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

                {/* City & State & Pincode */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("City / district", "শহর / জেলা", "शहर / ज़िला")} <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={t("e.g. Kolkata", "উদাঃ কলকাতা / ঢাকা", "जैसे: वाराणसी")}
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
                    {t("Chamber / home address", "চেম্বার / বাসস্থানের ঠিকানা", "चैंबर / घर का पता")}
                  </label>
                  <Input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t("Street, landmark or chamber name", "রাস্তা, ল্যান্ডমার্ক বা চেম্বারের নাম", "सड़क, लैंडमार्क या चैंबर का नाम")}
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
        {/* STEP 2: ASTROLOGICAL SKILLS, SPECIALISATIONS & EXPERIENCE                   */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <Card className="border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden">
            <CardBody className="p-6 sm:p-8 space-y-6">
              <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                <h3 className="text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <Award className="size-5 text-amber-600" />
                  {t("Step 2: Your knowledge and systems", "ধাপ ২: শাস্ত্রীয় জ্ঞান, পদ্ধতি ও বিশেষত্ব", "चरण 2: ज्ञान, पद्धति और विशेषज्ञता")}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {t("Select the systems you are skilled in and use for consultations.", "আপনি যেসব জ্যোতিষীয় পদ্ধতিতে গণনা ও জাতকের সমাধান দিতে দক্ষ তা নির্বাচন করুন।", "वे पद्धतियां चुनें जिनमें आप दक्ष हैं और जिनसे परामर्श देते हैं।")}
                </p>
              </div>

              <div className="space-y-6">
                {/* Core Disciplines / Systems */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
                      {t("Astrology systems you practise", "জ্যোতিষীয় পদ্ধতিসমূহ (যেসব বিষয়ে আপনি পারদর্শী)", "ज्योतिष पद्धतियां (जिनमें आप निपुण हैं)")} <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-xs text-amber-700 font-semibold">
                      {t(`${selectedSkills.length} selected`, `${selectedSkills.length}টি পদ্ধতি নির্বাচিত`, `${selectedSkills.length} चुनी गईं`)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ASTROLOGICAL_SKILLS.map((item) => {
                      const isSelected = selectedSkills.includes(item.id);
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.id}
                          onClick={() => toggleSkill(item.id)}
                          className={cn(
                            "cursor-pointer p-3 rounded-xl border text-xs font-medium flex items-center justify-between transition-all select-none",
                            isSelected
                              ? "border-amber-600 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 font-bold"
                              : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:border-amber-300"
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className={cn("size-4", isSelected ? "text-amber-600" : "text-stone-400")} />
                            <span>{skillName(item.id, language)}</span>
                          </div>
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

                {/* Consultation Focus Areas */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300">
                      {t("Main consultation areas", "পরামর্শের বিশেষত্ব", "परामर्श के मुख्य क्षेत्र")} <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-xs text-amber-700 font-semibold">
                      {t(`${selectedSpecialisations.length} selected`, `${selectedSpecialisations.length}টি ক্ষেত্র নির্বাচিত`, `${selectedSpecialisations.length} चुने गए`)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FOCUS_AREA_NAMES.map((spec) => {
                      const isSelected = selectedSpecialisations.includes(spec);
                      return (
                        <div
                          key={spec}
                          onClick={() => toggleSpecialisation(spec)}
                          className={cn(
                            "cursor-pointer p-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-all select-none",
                            isSelected
                              ? "border-amber-600 bg-amber-50/80 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 font-bold"
                              : "border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:border-amber-300"
                          )}
                        >
                          <span>{focusAreaName(spec, language)}</span>
                          <span
                            className={cn(
                              "size-4 rounded-md flex items-center justify-center shrink-0 ml-2 text-xs",
                              isSelected
                                ? "bg-amber-600 text-white"
                                : "border border-stone-300 dark:border-stone-700"
                            )}
                          >
                            {isSelected && <Check className="size-3 stroke-[3]" />}
                          </span>
                        </div>
                      );
                    })}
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
                      max={80}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(Number(e.target.value) || 0)}
                      className="text-sm font-medium"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                      {t("Languages you speak", "কথপোকথনের ভাষা", "बातचीत की भाषाएं")}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SPOKEN_LANGUAGES.map((lang) => {
                        const isSelected = selectedLanguages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => toggleLanguage(lang)}
                            className={cn(
                              "px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                              isSelected
                                ? "bg-amber-600 text-white"
                                : "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200"
                            )}
                          >
                            {spokenLanguageName(lang, language)} {isSelected && "✓"}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Qualifications & Titles */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                    {t("Titles and degrees (separate with commas)", "শাস্ত্রীয় উপাধি ও ডিগ্রি (কমা দিয়ে লিখুন)", "उपाधियां और डिग्री (कॉमा से अलग करें)")}
                  </label>
                  <Input
                    value={qualificationsText}
                    onChange={(e) => setQualificationsText(e.target.value)}
                    placeholder={t("e.g. Jyotish Ratna, Jyotish Acharya", "উদাঃ জ্যোতিষ রত্ন, জ্যোতিষ ভারতী, কেপি গোল্ড মেডেলিস্ট", "जैसे: ज्योतिष रत्न, ज्योतिषाचार्य")}
                    className="text-sm font-medium"
                  />
                </div>

                {/* Bio / Consultation Philosophy */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                    {t("Training, lineage and about you (optional)", "গুরুকুল শিক্ষা, বংশপরম্পরা ও আত্মপরিচয় (ঐচ্ছিক)", "शिक्षा, परंपरा और अपना परिचय (वैकल्पिक)")}
                  </label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={t("e.g. I have studied and practised Vedic and KP astrology for 10 years...", "উদাঃ ভারতীয় বৈদিক জ্যোতিষ ও কেপি পদ্ধতিতে বিগত ১০ বৎসর যাবত গবেষণা ও জাতকের বিভিন্ন সমস্যার নির্ভুল গণনা ও সঠিক প্রতিকার প্রদান করিয়া আসিতেছি...", "जैसे: मैं पिछले 10 वर्षों से वैदिक और केपी ज्योतिष का अध्ययन और परामर्श कर रहा/रही हूं...")}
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
        {/* STEP 3: MEDIA, CERTIFICATES & PAYOUT BANK / UPI DETAILS                    */}
        {/* ========================================================================= */}
        {currentStep === 3 && (
          <Card className="border border-stone-200 dark:border-stone-800 shadow-xl overflow-hidden">
            <CardBody className="p-6 sm:p-8 space-y-6">
              <div className="border-b border-stone-200 dark:border-stone-800 pb-4">
                <h3 className="text-xl font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="size-5 text-amber-600" />
                  {t("Step 3: Documents and payout details", "ধাপ ৩: নথিপত্র ও দক্ষিণার ব্যাংক / UPI বিবরণ", "चरण 3: दस्तावेज़ और बैंक / UPI विवरण")}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {t("A clear photo for your profile, and the bank details for your weekly consultation earnings.", "জাতক-জাতিকাদের সামনে আপনার স্পষ্ট প্রোফাইল প্রদর্শন এবং প্রতি সপ্তাহের কনসাল্টেশন আয় হস্তান্তরের ব্যাংক তথ্য।", "प्रोफ़ाइल के लिए साफ़ फ़ोटो और हर सप्ताह की परामर्श आय भेजने के लिए बैंक विवरण।")}
                </p>
              </div>

              <div className="space-y-6">
                {/* Media Upload Section */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Avatar Upload */}
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 text-center space-y-3">
                    <span className="block text-xs font-bold text-stone-800 dark:text-stone-200">
                      {t("Profile photo (in neat attire)", "জ্যোতিষী প্রোফাইল ছবি (মার্জিত পোশাক)", "प्रोफ़ाइल फ़ोटो (शालीन पोशाक में)")}
                    </span>

                    <div className="relative size-24 rounded-2xl overflow-hidden bg-amber-100 mx-auto border-2 border-amber-300">
                      {avatarUrl ? (
                        <Image src={avatarUrl} alt={fullName} fill className="object-cover" unoptimized />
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
                      <p className="text-3xs text-stone-400 mt-1">{t("A clear photo of your face", "মার্জিত বেশভূষার স্পষ্ট মুখমণ্ডল ছবি", "चेहरे की साफ़ फ़ोटो")}</p>
                    </div>
                  </div>

                  {/* Certificate Upload */}
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 text-center space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="block text-xs font-bold text-stone-800 dark:text-stone-200 mb-1">
                        {t("Astrology certificate / ID proof", "জ্যোতিষ সনদপত্র / পরিচয়পত্র", "ज्योतिष प्रमाणपत्र / पहचान पत्र")}
                      </span>
                      <p className="text-2xs text-stone-500">
                        {t("Institute certificate / Aadhaar / Voter card (JPG/PDF)", "ইনস্টিটিউট সার্টিফিকেট / আধার কার্ড / ভোটার কার্ড (JPG/PDF)", "संस्थान का प्रमाणपत्र / आधार कार्ड / वोटर कार्ड (JPG/PDF)")}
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
                        {isUploadingDoc ? t("Uploading...", "আপলোড হচ্ছে...", "अपलोड हो रहा है...") : identityProofUrl ? t("Upload another document", "অন্য নথি আপলোড করুন", "दूसरा दस्तावेज़ अपलोड करें") : t("Choose document", "নথি নির্বাচন করুন", "दस्तावेज़ चुनें")}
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

                {/* Bank & Payout Information */}
                <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 space-y-4">
                  <div className="flex items-center gap-2">
                    <CreditCard className="size-4 text-amber-700" />
                    <h4 className="text-xs font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wider">
                      {t("Payout details", "কনসাল্টেশন দক্ষিণা হস্তান্তরের বিবরণ", "भुगतान पाने का विवरण")}
                    </h4>
                  </div>

                  {/* UPI ID & PAN */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                        {t("UPI ID (for faster payouts, e.g. Google Pay / PhonePe)", "UPI ID (দ্রুত আয়ের জন্য, যেমন: Google Pay / PhonePe)", "UPI ID (जल्दी भुगतान के लिए, जैसे: Google Pay / PhonePe)")}
                      </label>
                      <Input
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="astrologer@okhdfcbank"
                        className="text-sm font-mono bg-white dark:bg-stone-900"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                        {t("PAN card number", "প্যান কার্ড নম্বর", "पैन कार्ड नंबर")}
                      </label>
                      <Input
                        value={panCard}
                        onChange={(e) => setPanCard(e.target.value)}
                        placeholder="ABCDE1234F"
                        className="text-sm font-mono uppercase bg-white dark:bg-stone-900"
                      />
                    </div>
                  </div>

                  {/* Bank Account Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1.5">
                        {t("Account holder name", "অ্যাকাউন্ট হোল্ডারের নাম", "खाताधारक का नाम")}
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
                        {t("Bank account number", "ব্যাংক অ্যাকাউন্ট নম্বর", "बैंक अकाउंट नंबर")}
                      </label>
                      <Input
                        value={bankAccountNumber}
                        onChange={(e) => setBankAccountNumber(e.target.value)}
                        placeholder={t("Account number", "অ্যাকাউন্ট নম্বর", "अकाउंट नंबर")}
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
                        placeholder="HDFC0001234"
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
                  {t("Review and apply", "পর্যালোচনা ও আবেদন করুন", "समीक्षा करें और आवेदन दें")} <ChevronRight className="size-4 ml-1" />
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
                  {t("Step 4: Check your application", "ধাপ ৪: আপনার জ্যোতিষী আবেদনের সারসংক্ষেপ", "चरण 4: आपके आवेदन का सारांश")}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {t("Please check all your details before you submit.", "দাখিল করার পূর্বে আপনার সমস্ত শাস্ত্রীয় দক্ষতা ও ব্যক্তিগত তথ্য পুনরায় যাচাই করে নিন।", "जमा करने से पहले अपनी सारी जानकारी एक बार जांच लें।")}
                </p>
              </div>

              {/* Summary Card */}
              <div className="space-y-4">
                {/* 1. Identity Box */}
                <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 flex items-start gap-4">
                  <div className="relative size-16 rounded-2xl overflow-hidden bg-amber-100 shrink-0 border border-amber-300">
                    {avatarUrl ? (
                      <Image src={avatarUrl} alt={fullName} fill className="object-cover" unoptimized />
                    ) : (
                      <div className="size-full flex items-center justify-center text-amber-700 font-bold text-xl">
                        {fullName.charAt(0) || "A"}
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

                {/* 2. Astrological Skills Box */}
                <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800 dark:text-stone-200">{t("Experience:", "অভিজ্ঞতা:", "अनुभव:")}</span>
                    <span>{experienceYears} {t(experienceYears === 1 ? "year" : "years", "বছর", "वर्ष")}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800 dark:text-stone-200">{t("Languages:", "জানা ভাষা:", "भाषाएं:")}</span>
                    <span>{spokenLanguageList(selectedLanguages, language)}</span>
                  </div>

                  <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
                    <span className="font-bold text-stone-800 dark:text-stone-200 block mb-1">
                      {t("Systems:", "পদ্ধতিসমূহ:", "पद्धतियां:")}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {selectedSkills.map((skillId, i) => {
                        return (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-amber-100/60 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 border border-amber-300/60 text-2xs font-medium"
                          >
                            {skillName(skillId, language)}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {selectedSpecialisations.length > 0 && (
                    <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
                      <span className="font-bold text-stone-800 dark:text-stone-200 block mb-1">
                        {t("Consultation areas:", "পরামর্শের বিশেষত্ব:", "परामर्श के क्षेत्र:")}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {selectedSpecialisations.map((spec, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-2xs"
                          >
                            {focusAreaName(spec, language)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {qualificationsText && (
                    <div className="pt-2 border-t border-stone-200 dark:border-stone-800">
                      <span className="font-bold text-stone-800 dark:text-stone-200">{t("Titles / degrees:", "উপাধি / ডিগ্রি:", "उपाधि / डिग्री:")} </span>
                      <span className="text-stone-700 dark:text-stone-300">{qualificationsText}</span>
                    </div>
                  )}

                  {bio && (
                    <div className="pt-2 border-t border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 leading-relaxed">
                      <b>{t("About you:", "আত্মপরিচয়:", "परिचय:")}</b> {bio}
                    </div>
                  )}
                </div>

                {/* 3. Payout Details Box */}
                <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/40 text-xs space-y-1">
                  <div className="font-bold text-stone-800 dark:text-stone-200 mb-1">{t("Payout details:", "দক্ষিণা ও প্রণামী বিবরণ:", "भुगतान विवरण:")}</div>
                  {upiId && <div>UPI ID: <b className="font-mono">{upiId}</b></div>}
                  {panCard && <div>{t("PAN card:", "প্যান কার্ড:", "पैन कार्ड:")} <b className="font-mono uppercase">{panCard}</b></div>}
                  {bankAccountNumber && <div>{t("Bank account:", "ব্যাংক অ্যাকাউন্ট:", "बैंक अकाउंट:")} <b className="font-mono">{bankAccountNumber}</b>{bankIfsc && ` (${bankIfsc})`}</div>}
                  {bankAccountHolder && <div>{t("Account holder:", "অ্যাকাউন্ট হোল্ডার:", "खाताधारक:")} {bankAccountHolder}</div>}
                  {identityProofUrl && (
                    <div className="text-emerald-600 font-semibold pt-1">
                      {t("✓ Certificate / ID proof attached", "✓ সনদপত্র / পরিচয়পত্র সংযুক্ত করা হয়েছে", "✓ प्रमाणपत्र / पहचान पत्र जोड़ दिया गया है")}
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
                      {t("I declare that all the details in this application are true. I will follow the ethics of astrology, keep clients' information private and guide them honestly.", "আমি শপথ করছি যে আবেদনে প্রদত্ত সমস্ত জ্যোতিষীয় জ্ঞান ও ব্যক্তিগত তথ্য সম্পূর্ণ সত্য। আমি জ্যোতিষ শাস্ত্রের নৈতিক অনুশাসন, গ্রাহক গোপনীয়তা ও পবিত্র নিষ্ঠা অক্ষুণ্ণ রেখে জাতক-জাতিকাদের সঠিক পথপ্রদর্শন করব।", "मैं घोषणा करता/करती हूं कि इस आवेदन में दी गई सारी जानकारी सत्य है। मैं ज्योतिष शास्त्र की नैतिकता और ग्राहकों की गोपनीयता का पालन करते हुए उन्हें सही मार्गदर्शन दूंगा/दूंगी।")}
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
                  {t("Namaste", "নমস্কার আচার্য মহাশয়", "नमस्कार")}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-white">
                  {t("We have received your application!", "আপনার জ্যোতিষী আবেদন সফলভাবে গৃহীত হয়েছে!", "आपका आवेदन मिल गया है!")}
                </h2>
                <p className="text-stone-600 dark:text-stone-300 text-sm max-w-md mx-auto leading-relaxed">
                  {t("Your details and documents are now with our astrology panel for review.", "আপনার আবেদনের তথ্য ও শাস্ত্রীয় প্রশংসাপত্র আমাদের অ্যাস্ট্রোলজি প্যানেলের পর্যালোচনায় সংরক্ষিত হয়েছে।", "आपकी जानकारी और दस्तावेज़ समीक्षा के लिए हमारे ज्योतिष पैनल के पास पहुंच गए हैं।")}
                </p>
              </div>

              {/* Reference Application Number */}
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 max-w-md mx-auto">
                <span className="text-xs text-stone-500 font-medium block mb-1">
                  {t("Your application reference number", "আপনার আবেদন রেফারেন্স নম্বর", "आपकी आवेदन संदर्भ संख्या")}
                </span>
                <div className="flex items-center justify-center gap-3">
                  <span className="font-mono text-lg sm:text-xl font-black text-amber-800 dark:text-amber-300 tracking-wider">
                    {submittedApp.application_number}
                  </span>
                  <button
                    onClick={copyAppNumber}
                    className="p-1.5 rounded-lg bg-white dark:bg-stone-800 border border-amber-300 hover:bg-amber-100 text-stone-600 cursor-pointer"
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
                    {t("Our panel will check your identity and expertise within 24 hours.", "আমাদের অভিজ্ঞ পরিষদ ২৪ ঘণ্টার মধ্যে আপনার পরিচয় ও শাস্ত্রীয় বিশেষত্ব যাচাই করবেন।", "हमारा पैनल 24 घंटे के भीतर आपकी पहचान और विशेषज्ञता की जांच करेगा।")}
                  </li>
                  <li>
                    {t(
                      <>Once approved, your password and confirmation will be sent to your registered email (<b>{submittedApp.email}</b>).</>,
                      <>অনুমোদিত হওয়ার সাথে সাথে আপনার নিবন্ধিত ইমেইলে (<b>{submittedApp.email}</b>) পাসওয়ার্ড ও নিশ্চিতকরণ পাঠানো হবে।</>,
                      <>मंज़ूरी मिलते ही आपके पंजीकृत ईमेल (<b>{submittedApp.email}</b>) पर पासवर्ड और पुष्टि भेजी जाएगी।</>,
                    )}
                  </li>
                  <li>
                    {t(
                      <>You can then sign in to the astrologer portal ({PORTAL_LINK}) and start taking calls and chats.</>,
                      <>এরপর জ্যোতিষী পোর্টালে ({PORTAL_LINK}) লগইন করে কল ও চ্যাট কনসাল্টেশন শুরু করতে পারবেন।</>,
                      <>इसके बाद आप ज्योतिषी पोर्टल ({PORTAL_LINK}) में लॉगिन करके कॉल और चैट परामर्श शुरू कर सकेंगे।</>,
                    )}
                  </li>
                </ol>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/">
                  <Button variant="outline" className="text-xs font-bold px-6 py-2.5">
                    {t("Back to the website", "মূল ওয়েবসাইটে ফিরে যান", "वेबसाइट पर वापस जाएं")}
                  </Button>
                </Link>
                <Link href="/astrologers">
                  <Button className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-6 py-2.5 shadow-md">
                    {t("See our astrologers", "অন্যান্য জ্যোতিষীদের তালিকা দেখুন", "हमारे ज्योतिषियों को देखें")}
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
