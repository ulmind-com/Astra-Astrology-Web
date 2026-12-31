"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Globe,
  HeartHandshake,
  MapPin,
  Phone,
  Radio,
  ScrollText,
  Sparkles,
  Star,
  User,
  Video,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { Avatar, Badge, Button, Card, CardBody, CardHeader, CardTitle, LoadingBlock, Modal } from "@/components/ui";
import { purohitApi, type PujaBookingData, type PurohitData, type PurohitPujaItem } from "@/lib/api";
import { errorText, spokenLanguageList, usePick } from "@/lib/pick-language";
import {
  PUJA_ERRORS,
  pujaDescription,
  pujaName,
  pujaSamagri,
  purohitTitle,
} from "@/lib/puja-i18n";
import { useAuth } from "@/providers/auth-provider";

export default function PurohitDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isSignedIn } = useAuth();
  const { t, language } = usePick();

  const idOrSlug = params.id;

  // Selected puja for booking modal
  const [selectedPuja, setSelectedPuja] = React.useState<PurohitPujaItem | null>(null);
  const [sankalpaName, setSankalpaName] = React.useState(user?.full_name || "");
  const [sankalpaGotra, setSankalpaGotra] = React.useState("Kashyapa");
  const [sankalpaWish, setSankalpaWish] = React.useState("");

  // Update devotee name once user auth loads
  React.useEffect(() => {
    if (user?.full_name && !sankalpaName) {
      setSankalpaName(user.full_name);
    }
  }, [user, sankalpaName]);

  // Fetch Purohit Profile
  const { data: purohit, isLoading, error } = useQuery<PurohitData>({
    queryKey: ["purohit_detail", idOrSlug],
    queryFn: async () => {
      const res = await purohitApi.get(idOrSlug);
      return (res as any)?.data || res;
    },
    enabled: Boolean(idOrSlug),
  });

  // Zero-charge Pay-After-Accept Request Mutation
  const bookMutation = useMutation({
    mutationFn: async (payload: {
      purohit_id: string;
      puja_item_id: string;
      sankalpa_name: string;
      sankalpa_gotra: string;
      sankalpa_wish?: string;
      payment_method: "deferred";
    }) => {
      const res = await purohitApi.book(payload);
      return (res as any)?.data || res;
    },
    onSuccess: (booking: PujaBookingData) => {
      toast.success(t("Request sent to the purohit! Once accepted, pay and enter the room.", "পুরোহিতজীকে অনুরোধ পাঠানো হয়েছে! গ্রহণ করলেই পেমেন্ট করে রুমে ঢুকতে পারবেন।", "पुरोहित जी को अनुरोध भेज दिया गया है! स्वीकार होते ही भुगतान करके रूम में जा सकेंगे।"));
      setSelectedPuja(null);
      router.push(`/purohit-booking/${booking.id}/room`);
    },
    onError: (err) => {
      toast.error(
        errorText(
          err,
          language,
          PUJA_ERRORS,
          t(
            "The puja request could not be sent. Please try again.",
            "পূজার অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন।",
            "पूजा का अनुरोध नहीं भेजा जा सका। कृपया दोबारा कोशिश करें।",
          ),
        ),
      );
    },
  });

  const handleOpenBooking = (puja: PurohitPujaItem) => {
    if (!isSignedIn) {
      toast.info(t("Please sign in before booking a puja", "পূজা বুক করার আগে লগইন করুন", "पूजा बुक करने से पहले लॉगिन करें"));
      router.push(`/login?next=${encodeURIComponent(`/purohits/${idOrSlug}`)}`);
      return;
    }
    setSelectedPuja(puja);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purohit || !selectedPuja) return;

    if (!sankalpaName.trim()) {
      toast.error(t("Please enter the devotee's name", "ভক্তের নাম লিখুন", "भक्त का नाम लिखें"));
      return;
    }
    if (!sankalpaGotra.trim()) {
      toast.error(t("Please enter the gotra (write Kashyapa if you don't know it)", "গোত্র লিখুন (জানা না থাকলে কাশ্যপ লিখুন)", "गोत्र लिखें (पता न हो तो कश्यप लिखें)"));
      return;
    }

    bookMutation.mutate({
      purohit_id: purohit.id,
      puja_item_id: selectedPuja.id,
      sankalpa_name: sankalpaName.trim(),
      sankalpa_gotra: sankalpaGotra.trim(),
      sankalpa_wish: sankalpaWish.trim() || undefined,
      payment_method: "deferred",
    });
  };

  if (isLoading && !purohit) {
    return (
      <div className="min-h-screen py-24 flex items-center justify-center">
        <LoadingBlock label={t("Loading the purohit's page...", "পুরোহিতের পেজ খোলা হচ্ছে...", "पुरोहित का पेज खुल रहा है...")} />
      </div>
    );
  }

  if (error || !purohit) {
    return (
      <div className="min-h-screen py-24 px-4 text-center max-w-md mx-auto">
        <Flame className="size-12 text-stone-400 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-stone-800 dark:text-white">{t("Purohit not found", "পুরোহিত খুঁজে পাওয়া যায়নি", "पुरोहित नहीं मिले")}</h2>
        <p className="text-xs text-stone-500 mt-1 mb-4">{t("This purohit's page is not available right now.", "এই পুরোহিতের পেজ এখন উপলব্ধ নয়।", "इन पुरोहित का पेज अभी उपलब्ध नहीं है।")}</p>
        <Link href="/purohits">
          <Button variant="outline" size="sm">
            <ArrowLeft className="size-4 mr-1.5" />
            {t("Back to all purohits", "সব পুরোহিতদের তালিকায় ফিরে যান", "सभी पुरोहितों की सूची पर लौटें")}
          </Button>
        </Link>
      </div>
    );
  }

  const activePujas = (purohit.pujas || []).filter((p: PurohitPujaItem) => p.is_active);

  return (
    <div className="min-h-screen bg-stone-50/50 dark:bg-stone-950 pb-24">
      {/* ------------------------------------------------------------- */}
      {/* BREADCRUMB & BACK NAV                                         */}
      {/* ------------------------------------------------------------- */}
      <div className="border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link
            href="/purohits"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-stone-300 hover:text-amber-600 transition-colors"
          >
            <ArrowLeft className="size-4" />
            <span>{t("All purohits", "সমস্ত পুরোহিতদের তালিকা", "सभी पुरोहित")}</span>
          </Link>

          {purohit.is_busy ? (
            <Badge tone="neutral" className="bg-amber-100 text-amber-900 border-amber-300 font-bold text-xs">
              🟡 {t("Busy with another live puja", "অন্য লাইভ পূজায় ব্যস্ত", "दूसरी लाइव पूजा में व्यस्त")}
            </Badge>
          ) : purohit.is_online ? (
            <Badge tone="neutral" className="bg-emerald-100 text-emerald-900 border-emerald-300 font-bold text-xs">
              🟢 {t("Online, ready for puja", "অনলাইন, পূজার জন্য প্রস্তুত", "ऑनलाइन, पूजा के लिए तैयार")}
            </Badge>
          ) : (
            <Badge tone="neutral" className="bg-stone-100 text-stone-500 border-stone-200 text-xs">
              ⚪ {t("Offline", "অফলাইন", "ऑफ़लाइन")}
            </Badge>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* PUROHIT PROFILE HERO CARD                                     */}
      {/* ------------------------------------------------------------- */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-8 shadow-xl shadow-stone-200/40 dark:shadow-none">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-5">
              <div className="relative">
                <Avatar
                  src={purohit.avatar_url || undefined}
                  name={purohit.display_name}
                  size="xl"
                  className="ring-4 ring-amber-400/40 size-24 sm:size-28"
                />
                {purohit.is_online && (
                  <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 ring-4 ring-white dark:ring-stone-900">
                    <span className="h-2.5 w-2.5 rounded-full bg-white" />
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-white">
                    {purohit.display_name}
                  </h1>
                  {purohit.is_verified && (
                    <CheckCircle2 className="size-5 text-emerald-600" />
                  )}
                </div>

                <p className="text-sm font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <Flame className="size-4" />
                  <span>{purohitTitle(purohit.title || "Vedic Acharya & Senior Purohit", language)}</span>
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 pt-1">
                  <div className="flex items-center gap-1">
                    <Star className="size-3.5 fill-amber-400 text-amber-500" />
                    <span className="font-bold text-stone-900 dark:text-white">
                      {purohit.rating && purohit.rating > 0 ? purohit.rating.toFixed(1) : t("New", "নতুন", "नए")}
                    </span>
                    <span>({purohit.total_reviews ?? 0} {t("reviews", "রিভিউ", "समीक्षाएं")})</span>
                  </div>
                  <span>•</span>
                  <span>{purohit.experience_years} {t("years of experience", "বছরের অভিজ্ঞতা", "वर्षों का अनुभव")}</span>
                  {purohit.city && (
                    <>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <MapPin className="size-3" />
                        {purohit.city}, {purohit.state || t("India", "ভারত", "भारत")}
                      </span>
                    </>
                  )}
                </div>

                {purohit.languages?.length > 0 && (
                  <p className="text-xs text-stone-500 flex items-center gap-1 pt-1">
                    <Globe className="size-3.5 text-stone-400" />
                    <span>{t("Languages:", "ভাষা:", "भाषाएं:")} <b>{spokenLanguageList(purohit.languages, language)}</b></span>
                  </p>
                )}
              </div>
            </div>

            {/* Quick Stats Block */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 w-full md:w-auto justify-around md:justify-start">
              <div className="text-center px-3">
                <span className="block text-xl font-black text-amber-900 dark:text-amber-200">
                  {purohit.total_pujas_performed ?? 0}
                </span>
                <span className="text-2xs text-stone-500 font-medium">{t("Pujas done", "সম্পন্ন পূজা", "पूर्ण पूजाएं")}</span>
              </div>
              <div className="h-8 w-px bg-amber-200 dark:bg-amber-800" />
              <div className="text-center px-3">
                <span className="block text-xl font-black text-emerald-600 dark:text-emerald-400">
                  ₹{purohit.starting_price_inr}
                </span>
                <span className="text-2xs text-stone-500 font-medium">{t("Dakshina from", "দক্ষিণা শুরু", "दक्षिणा शुरू")}</span>
              </div>
            </div>
          </div>

          {/* Bio text if present */}
          {purohit.bio && (
            <div className="mt-6 pt-5 border-t border-stone-100 dark:border-stone-800 text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              <p>{purohit.bio}</p>
            </div>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* PUJA & DAKSHINA CATALOG                                       */}
      {/* ------------------------------------------------------------- */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-white flex items-center gap-2">
              <BookOpen className="size-5 text-amber-600" />
              <span>{t("Pujas and dakshina", "পূজা ও দক্ষিণার তালিকা", "पूजा और दक्षिणा सूची")}</span>
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {t("Choose a puja by its dakshina and duration, and take your sankalpa live.", "দক্ষিণা ও সময়কাল দেখে পছন্দের পূজা বেছে নিন এবং সরাসরি লাইভ সংকল্প গ্রহণ করুন।", "दक्षिणा और समय देखकर अपनी पूजा चुनें और लाइव संकल्प लें।")}
            </p>
          </div>
          <span className="text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-3 py-1 rounded-full border border-amber-300">
            {activePujas.length} {t("pujas available", "টি পূজা উপলব্ধ", "पूजाएं उपलब्ध")}
          </span>
        </div>

        {activePujas.length === 0 ? (
          <Card className="p-10 text-center border-dashed border-stone-300 dark:border-stone-700">
            <p className="text-sm font-bold text-stone-700 dark:text-stone-300">
              {t("This purohit has no active puja right now.", "এই পুরোহিতের তালিকায় এখন কোনো পূজা নেই।", "इन पुरोहित की सूची में अभी कोई पूजा नहीं है।")}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {activePujas.map((puja: PurohitPujaItem) => (
              <Card
                key={puja.id}
                className="border-2 border-stone-200 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-600 transition-all rounded-2xl overflow-hidden bg-white dark:bg-stone-900 flex flex-col justify-between"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-lg text-stone-900 dark:text-white">
                        {pujaName(puja.puja_name, language)}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-stone-500 mt-0.5">
                        <Clock className="size-3.5 text-amber-600" />
                        <span>{t("Duration:", "সময়কাল:", "अवधि:")}{" "}
                          <b>
                            {puja.duration_minutes} {t("minutes", "মিনিট", "मिनट")}
                          </b></span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 block">
                        ₹{puja.price_inr}
                      </span>
                      <span className="text-3xs text-stone-400 font-bold uppercase">{t("Dakshina", "দক্ষিণা", "दक्षिणा")}</span>
                    </div>
                  </div>

                  {puja.description && (
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                      {pujaDescription(puja.description, language)}
                    </p>
                  )}

                  {puja.samagri_notes && (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 text-2xs text-amber-900 dark:text-amber-200 space-y-1">
                      <div className="font-bold flex items-center gap-1">
                        <Sparkles className="size-3 text-amber-600" />
                        <span>{t("Items the devotee should keep ready:", "ভক্তের প্রয়োজনীয় সামগ্রী:", "भक्त के लिए आवश्यक सामग्री:")}</span>
                      </div>
                      <p className="leading-relaxed">{pujaSamagri(puja.samagri_notes, language)}</p>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-stone-50/80 dark:bg-stone-900/40 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
                  <div className="text-xs text-stone-500">
                    <span>
                      {purohit.is_busy
                        ? t("The purohit is busy with another puja", "পুরোহিতজী এখন অন্য পূজায় ব্যস্ত", "पुरोहित जी अभी दूसरी पूजा में व्यस्त हैं")
                        : purohit.is_online
                        ? t("Two-way live video", "ভিডিওতে সরাসরি দুজনের সংযোগ", "दोनों ओर से लाइव वीडियो")
                        : t("The purohit is offline now", "পুরোহিতজী এখন অফলাইন", "पुरोहित जी अभी ऑफ़लाइन हैं")}
                    </span>
                  </div>

                  <Button
                    variant="primary"
                    disabled={!purohit.is_online || Boolean(purohit.is_busy)}
                    onClick={() => handleOpenBooking(puja)}
                    className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 shadow-md shadow-amber-600/20"
                  >
                    <Video className="size-3.5 mr-1.5" />
                    {purohit.is_busy
                      ? t("Busy now", "এখন ব্যস্ত", "अभी व्यस्त")
                      : !purohit.is_online
                      ? t("Offline", "অফলাইন", "ऑफ़लाइन")
                      : `${t("Book now", "এখনই বুক করুন", "अभी बुक करें")} (₹${puja.price_inr})`}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* VEDIC SANKALPA BOOKING MODAL                                  */}
      {/* ------------------------------------------------------------- */}
      {selectedPuja && (
        <Modal
          open={Boolean(selectedPuja)}
          onClose={() => setSelectedPuja(null)}
          title={t("Sankalpa and puja booking", "বৈদিক সংকল্প ও পূজা বুকিং", "वैदिक संकल्प और पूजा बुकिंग")}
        >
          <form onSubmit={handleConfirmBooking} className="space-y-4 p-1">
            {/* Selected Puja Summary Card */}
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 flex items-center justify-between">
              <div>
                <span className="text-3xs font-bold text-amber-800 uppercase tracking-wider block">
                  {t("Selected puja", "নির্বাচিত পূজা", "चुनी गई पूजा")}
                </span>
                <h4 className="font-bold text-sm text-stone-900 dark:text-white">
                  {pujaName(selectedPuja.puja_name, language)}
                </h4>
                <span className="text-xs text-stone-500">{selectedPuja.duration_minutes} {t("minute live session", "মিনিট লাইভ সেশন", "मिनट का लाइव सेशन")}</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-black text-emerald-600">₹{selectedPuja.price_inr}</span>
                <span className="text-3xs text-stone-500 block">{t("Dakshina", "নির্ধারিত দক্ষিণা", "निर्धारित दक्षिणा")}</span>
              </div>
            </div>

            <p className="text-xs text-stone-500">
              {t("During the puja the acharya will recite the sankalpa with your name and gotra. Please enter them correctly:", "পূজার সময় আচার্য আপনার নাম ও গোত্র উচ্চারণ করে বৈদিক বিধি অনুসারে সংকল্প পাঠ করবেন। সঠিক তথ্য লিখুন:", "पूजा के समय आचार्य आपका नाम और गोत्र बोलकर वैदिक विधि से संकल्प पढ़ेंगे। कृपया सही जानकारी लिखें:")}
            </p>

            {/* Devotee Name */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                <User className="size-3.5 text-amber-600" />
                <span>{t("Devotee's full name", "ভক্তের পূর্ণ নাম", "भक्त का पूरा नाम")} *</span>
              </label>
              <input
                type="text"
                required
                value={sankalpaName}
                onChange={(e) => setSankalpaName(e.target.value)}
                placeholder={t(
                  "Your name or the head of the family",
                  "আপনার বা পরিবারের প্রধানের নাম লিখুন",
                  "अपना या परिवार के मुखिया का नाम लिखें",
                )}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Gotra */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                <ScrollText className="size-3.5 text-amber-600" />
                <span>{t("Gotra", "গোত্র", "गोत्र")} *</span>
              </label>
              <input
                type="text"
                required
                value={sankalpaGotra}
                onChange={(e) => setSankalpaGotra(e.target.value)}
                placeholder={t(
                  "e.g. Kashyapa, Bharadwaja, Shandilya...",
                  "যেমন: কাশ্যপ, ভরদ্বাজ, শাণ্ডিল্য...",
                  "जैसे: कश्यप, भारद्वाज, शांडिल्य...",
                )}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              />
              <span className="text-3xs text-stone-400">{t("If you don't know your gotra, write Kashyapa, as is the custom.", "গোত্র জানা না থাকলে শাস্ত্রীয় নিয়ম অনুযায়ী 'কাশ্যপ' লিখুন।", "गोत्र पता न हो तो परंपरा के अनुसार 'कश्यप' लिखें।")}</span>
            </div>

            {/* Special Wish / Sankalpa Purpose */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                <HeartHandshake className="size-3.5 text-amber-600" />
                <span>{t("Special wish or purpose (optional)", "বিশেষ মনস্কামনা বা উদ্দেশ্য (ঐচ্ছিক)", "विशेष मनोकामना या उद्देश्य (वैकल्पिक)")}</span>
              </label>
              <textarea
                rows={2}
                value={sankalpaWish}
                onChange={(e) => setSankalpaWish(e.target.value)}
                placeholder={t(
                  "e.g. good health, family peace, success in business, a new home...",
                  "যেমন: আরোগ্য লাভ, পারিবারিক শান্তি, ব্যবসায়িক সাফল্য, গৃহপ্রবেশ...",
                  "जैसे: आरोग्य, पारिवारिक शांति, व्यापार में सफलता, गृह प्रवेश...",
                )}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Pay-After-Accept Assurance Note */}
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
              <p className="font-bold">🔒 {t("The purohit accepts first, then you pay (₹0 now)", "আগে পুরোহিত নিশ্চিত করবেন, তারপর পেমেন্ট (এখন ₹0)", "पहले पुरोहित स्वीकार करेंगे, फिर भुगतान (अभी ₹0)")}</p>
              <p className="text-2xs opacity-85 leading-relaxed">
                {t("Nothing is charged when you send the request. If the purohit accepts within 45 seconds, you get 90 seconds to pay by UPI, card or wallet and enter the live room.", "অনুরোধ পাঠানোর সময় কোনো টাকা কাটবে না। পুরোহিতজী ৪৫ সেকেন্ডের মধ্যে গ্রহণ করলে তবেই ৯০ সেকেন্ডের মধ্যে UPI, কার্ড বা ওয়ালেট দিয়ে পেমেন্ট করে লাইভ রুমে ঢুকবেন।", "अनुरोध भेजते समय कोई पैसा नहीं कटेगा। पुरोहित जी 45 सेकंड में स्वीकार करें तो आपको 90 सेकंड मिलेंगे, जिनमें UPI, कार्ड या वॉलेट से भुगतान करके लाइव रूम में जाना है।")}
              </p>
            </div>

            {/* Submit Actions */}
            <div className="pt-3 flex flex-col-reverse gap-2 border-t border-stone-200 dark:border-stone-800 sm:flex-row sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedPuja(null)}
              >
                {t("Cancel", "বাতিল করুন", "रद्द करें")}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={bookMutation.isPending}
                className="h-auto min-h-9 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                <Video className="size-3.5 mr-1" />
                {t(
                  `Send request (pay ₹${selectedPuja.price_inr} once accepted)`,
                  `অনুরোধ পাঠান (গ্রহণ হলে ₹${selectedPuja.price_inr})`,
                  `अनुरोध भेजें (स्वीकार होने पर ₹${selectedPuja.price_inr})`,
                )}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
