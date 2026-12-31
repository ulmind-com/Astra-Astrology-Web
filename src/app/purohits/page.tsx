"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Flame,
  Globe,
  MapPin,
  Radio,
  Search,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as React from "react";

import { Avatar, Badge, Button, Card, LoadingBlock } from "@/components/ui";
import { purohitApi, type PurohitData, type PurohitPujaItem } from "@/lib/api";
import { spokenLanguageList, spokenLanguageName, usePick } from "@/lib/pick-language";
import { pujaName, pujaSearchTerm, purohitTitle } from "@/lib/puja-i18n";

function PurohitsDirectoryContent() {
  const { t, language } = usePick();
  const searchParams = useSearchParams();
  const initialOnlineOnly = searchParams.get("online") !== "false";

  const [searchPuja, setSearchPuja] = React.useState("");
  const [onlineOnly, setOnlineOnly] = React.useState(initialOnlineOnly);
  const [selectedLanguage, setSelectedLanguage] = React.useState<string>("all");

  const { data: purohits = [], isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["purohits_list", onlineOnly, searchPuja, selectedLanguage],
    queryFn: async () => {
      const res = await purohitApi.list({
        online_only: onlineOnly,
        search_puja: pujaSearchTerm(searchPuja) || undefined,
        language: selectedLanguage !== "all" ? selectedLanguage : undefined,
      });
      return Array.isArray(res) ? res : ((res as any)?.data || []);
    },
    placeholderData: (prev) => prev,
    staleTime: 15 * 1000,
    refetchInterval: 15 * 1000,
    retry: 2,
  });

  const onlineCount = React.useMemo(() => {
    return purohits.filter((p: PurohitData) => p.is_online && !p.is_busy).length;
  }, [purohits]);

  return (
    <div className="min-h-screen bg-stone-50/50 dark:bg-stone-950 pb-20">
      {/* ------------------------------------------------------------- */}
      {/* HERO SECTION                                                  */}
      {/* ------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-500/10 via-amber-500/5 to-transparent pt-12 pb-10 border-b border-amber-200/50 dark:border-amber-900/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs font-bold tracking-wide uppercase shadow-xs">
              <Flame className="size-4 text-amber-600 animate-pulse" />
              <span>{t("Online purohits & live Vedic puja", "অনলাইন পুরোহিত ও লাইভ বৈদিক পূজা সেবা", "ऑनलाइन पुरोहित और लाइव वैदिक पूजा सेवा")}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-stone-900 dark:text-white tracking-tight">
              {t("Book a", "ঘরে বসেই সরাসরি লাইভ ভিডিওতে", "घर बैठे लाइव वीडियो पर")}{" "}
              <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 bg-clip-text text-transparent box-decoration-clone py-2">
                {t("Vedic purohit", "বৈদিক পুরোহিত", "वैदिक पुरोहित")}
              </span>{" "}
              {t("on live video from home", "বুক করুন", "बुक करें")}
            </h1>

            <p className="text-stone-600 dark:text-stone-300 text-sm sm:text-base leading-relaxed">
              {t("Take part in live puja, Rudrabhishek, Satyanarayan Katha and special sankalpa with learned acharyas of Kashi, Nabadwip and Vrindavan.", "কাশী, নবদ্বীপ ও বৃন্দাবনের শাস্ত্রজ্ঞ আচার্যদের সাথে সরাসরি লাইভ পূজা, রুদ্রাভিষেক, সত্যনারায়ণ কথা ও বিশেষ মনস্কামনা সংকল্প গ্রহণ করুন।", "काशी, नवद्वीप और वृंदावन के शास्त्रज्ञ आचार्यों के साथ लाइव पूजा, रुद्राभिषेक, सत्यनारायण कथा और विशेष मनोकामना संकल्प लें।")}
            </p>

            {/* Quick Live Stats Pill */}
            <div className="pt-2 flex items-center justify-center gap-3 text-xs text-stone-500">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="font-bold text-stone-900 dark:text-white">{onlineCount} {t("purohits online now", "জন পুরোহিত অনলাইনে আছেন", "पुरोहित अभी ऑनलाइन हैं")}</span>
              </div>
              <div className="hidden sm:flex items-center gap-1 px-3 py-1 rounded-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                <span>{t("Performed by scripture, with your own sankalpa", "শাস্ত্রীয় বিধি ও বিশুদ্ধ সংকল্প", "शास्त्रीय विधि और शुद्ध संकल्प")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* SEARCH & FILTERS BAR                                          */}
      {/* ------------------------------------------------------------- */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6">
        <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl shadow-stone-200/50 dark:shadow-none border border-stone-200 dark:border-stone-800 p-4 sm:p-5">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-stone-400" />
              <input
                type="text"
                value={searchPuja}
                onChange={(e) => setSearchPuja(e.target.value)}
                placeholder={t(
                  "Search by puja name (e.g. Lakshmi Puja, Satyanarayan, Rudrabhishek...)",
                  "পূজার নাম দিয়ে খুঁজুন (যেমন: লক্ষ্মী পূজা, সত্যনারায়ণ, রুদ্রাভিষেক, গৃহশান্তি...)",
                  "पूजा के नाम से खोजें (जैसे: लक्ष्मी पूजा, सत्यनारायण, रुद्राभिषेक...)",
                )}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500 placeholder:text-stone-400"
              />
            </div>

            {/* Online Only Toggle */}
            <button
              type="button"
              onClick={() => setOnlineOnly(!onlineOnly)}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                onlineOnly
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20"
                  : "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-200"
              }`}
            >
              <span className={`size-2.5 rounded-full ${onlineOnly ? "bg-white" : "bg-emerald-500 animate-pulse"}`} />
              <span>{t("Online purohits only", "শুধুমাত্র অনলাইন পুরোহিত", "केवल ऑनलाइन पुरोहित")} ({onlineCount})</span>
            </button>

            {/* Language Filter */}
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            >
              <option value="all">{t("All languages", "সমস্ত ভাষা", "सभी भाषाएं")}</option>
              {["Bengali", "Hindi", "Sanskrit", "English"].map((name) => (
                <option key={name} value={name}>
                  {spokenLanguageName(name, language)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* PUROHITS LISTING GRID                                         */}
      {/* ------------------------------------------------------------- */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10">
        {error && purohits.length === 0 ? (
          <Card className="p-8 text-center border-rose-300 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 max-w-lg mx-auto space-y-3">
            <h3 className="text-base font-bold text-rose-950 dark:text-rose-200">{t("The purohit list could not be loaded", "পুরোহিতদের তালিকা আনা যায়নি", "पुरोहितों की सूची नहीं आ सकी")}</h3>
            <p className="text-xs text-rose-800 dark:text-rose-300">
              {t("The server is taking a little long to answer. Please try again.", "সার্ভারের সাথে সংযোগ করতে একটু দেরি হচ্ছে। আবার চেষ্টা করুন।", "सर्वर से जुड़ने में थोड़ी देर हो रही है। कृपया दोबारा कोशिश करें।")}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="mt-2 font-bold text-xs"
            >
              {t("Try again", "আবার চেষ্টা করুন", "दोबारा कोशिश करें")}
            </Button>
          </Card>
        ) : isLoading ? (
          <div className="py-20">
            <LoadingBlock label={t("Loading purohits...", "পুরোহিতদের তালিকা আসছে...", "पुरोहितों की सूची आ रही है...")} />
          </div>
        ) : purohits.length === 0 ? (
          <Card className="p-12 text-center border-dashed border-stone-300 dark:border-stone-700 max-w-lg mx-auto">
            <Flame className="size-12 text-stone-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-stone-800 dark:text-white">{t("No purohit found", "কোনো পুরোহিত পাওয়া যায়নি", "कोई पुरोहित नहीं मिले")}</h3>
            <p className="text-xs text-stone-500 mt-1">
              {t("No purohit matches your search or filters. Reset the filters to see everyone, including purohits who are offline now.", "আপনার সার্চ বা ফিল্টারের সাথে কোনো পুরোহিত মেলেনি। ফিল্টার রিসেট করলে এখন অফলাইনে থাকা পুরোহিতদেরও দেখা যাবে।", "आपकी खोज या फ़िल्टर से कोई पुरोहित नहीं मिले। फ़िल्टर हटाने पर अभी ऑफ़लाइन पुरोहित भी दिखेंगे।")}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchPuja("");
                setOnlineOnly(false);
                setSelectedLanguage("all");
              }}
              className="mt-4 font-bold text-xs"
            >
              {t("Reset all filters", "সব ফিল্টার রিসেট করুন", "सभी फ़िल्टर हटाएं")}
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {purohits.map((purohit: PurohitData) => {
              const activePujas = (purohit.pujas || []).filter((p: PurohitPujaItem) => p.is_active);
              return (
                <Card
                  key={purohit.id}
                  className="group relative flex flex-col justify-between border-2 border-stone-200/80 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-600 transition-all rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-amber-500/5 bg-white dark:bg-stone-900"
                >
                  <div className="p-5 space-y-4">
                    {/* Top Header: Avatar & Online Status */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="relative">
                        <Avatar
                          src={purohit.avatar_url || undefined}
                          name={purohit.display_name}
                          size="lg"
                          className="ring-2 ring-amber-400/50"
                        />
                        {purohit.is_online ? (
                          <span
                            title={t("Online now", "এখন অনলাইন", "अभी ऑनलाइन")}
                            className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-white dark:ring-stone-900"
                          >
                            <span className="h-2 w-2 rounded-full bg-white" />
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        {purohit.is_busy ? (
                          <Badge tone="neutral" className="bg-amber-100 text-amber-900 border-amber-300 font-bold text-2xs">
                            🟡 {t("Busy with a puja", "অন্য পূজায় ব্যস্ত", "दूसरी पूजा में व्यस्त")}
                          </Badge>
                        ) : purohit.is_online ? (
                          <Badge tone="neutral" className="bg-emerald-100 text-emerald-900 border-emerald-300 font-bold text-2xs animate-pulse">
                            🟢 {t("Online now", "এখন অনলাইন", "अभी ऑनलाइन")}
                          </Badge>
                        ) : (
                          <Badge tone="neutral" className="bg-stone-100 text-stone-500 border-stone-200 text-3xs">
                            ⚪ {t("Offline", "অফলাইন", "ऑफ़लाइन")}
                          </Badge>
                        )}
                        <span className="text-2xs font-bold text-stone-500">
                          {t(
                            `Dakshina from ₹${purohit.starting_price_inr}`,
                            `দক্ষিণা ₹${purohit.starting_price_inr} থেকে শুরু`,
                            `दक्षिणा ₹${purohit.starting_price_inr} से शुरू`,
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Purohit Info */}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-base text-stone-900 dark:text-white group-hover:text-amber-600 transition-colors">
                          {purohit.display_name}
                        </h3>
                        {purohit.is_verified && (
                          <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                        {purohitTitle(purohit.title, language)}
                      </p>
                    </div>

                    {/* Meta Stats */}
                    <div className="flex items-center gap-3 text-xs text-stone-500 pt-1 border-t border-stone-100 dark:border-stone-800">
                      <div className="flex items-center gap-1">
                        <Star className="size-3.5 fill-amber-400 text-amber-500" />
                        <span className="font-bold text-stone-800 dark:text-stone-200">
                          {purohit.rating && purohit.rating > 0 ? purohit.rating.toFixed(1) : t("New", "নতুন", "नए")}
                        </span>
                      </div>
                      <span>•</span>
                      <span>{purohit.experience_years} {t("years of experience", "বছরের অভিজ্ঞতা", "वर्षों का अनुभव")}</span>
                      {purohit.city && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-0.5 truncate max-w-[100px]">
                            <MapPin className="size-3 text-stone-400" />
                            {purohit.city}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Languages */}
                    {purohit.languages?.length > 0 && (
                      <div className="flex items-center gap-1.5 text-2xs text-stone-500">
                        <Globe className="size-3 text-stone-400 shrink-0" />
                        <span className="truncate">{spokenLanguageList(purohit.languages, language)}</span>
                      </div>
                    )}

                    {/* Available Pujas in Catalog */}
                    <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 text-xs space-y-1.5">
                      <div className="flex items-center justify-between font-bold text-amber-950 dark:text-amber-200 text-2xs">
                        <span>{t("Pujas", "পূজার তালিকা", "पूजा सूची")} ({activePujas.length})</span>
                        <span className="text-amber-700 dark:text-amber-400">{t("Dakshina and time", "দক্ষিণা ও সময়", "दक्षिणा और समय")}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activePujas.slice(0, 3).map((puja: PurohitPujaItem) => {
                          const matchesQuery = Boolean(
                            searchPuja.trim() &&
                              `${puja.puja_name} ${pujaName(puja.puja_name, language)}`
                                .toLowerCase()
                                .includes(searchPuja.trim().toLowerCase())
                          );
                          return (
                            <span
                              key={puja.id}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-2xs font-medium ${
                                matchesQuery
                                  ? "bg-amber-600 text-white border-amber-600 font-bold shadow-xs"
                                  : "bg-white dark:bg-stone-900 border-amber-200 dark:border-amber-800 text-stone-700 dark:text-stone-300"
                              }`}
                            >
                              <span>{pujaName(puja.puja_name, language)}</span>
                              <span className={matchesQuery ? "text-amber-100 font-bold" : "font-bold text-emerald-600 dark:text-emerald-400"}>
                                ₹{puja.price_inr} ({puja.duration_minutes} {t("min", "মিনিট", "मिनट")})
                              </span>
                            </span>
                          );
                        })}
                        {activePujas.length > 3 && (
                          <span className="text-2xs text-amber-700 dark:text-amber-400 font-bold self-center">
                            +{activePujas.length - 3} {t("more", "আরও", "और")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Action Button */}
                  <div className="p-4 bg-stone-50/80 dark:bg-stone-900/40 border-t border-stone-200 dark:border-stone-800">
                    <Link href={`/purohits/${purohit.slug || purohit.id}`}>
                      <Button
                        variant="primary"
                        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 shadow-md shadow-amber-600/20 flex items-center justify-center gap-1.5"
                      >
                        <Flame className="size-4 text-amber-200" />
                        <span>{t("View pujas and book", "পূজার তালিকা দেখুন ও বুক করুন", "पूजा सूची देखें और बुक करें")}</span>
                        <ChevronRight className="size-4 ml-auto" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* BECOME A PUROHIT INVITATION BANNER                            */}
        {/* ------------------------------------------------------------- */}
        <div className="mt-14 relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 p-8 sm:p-10 text-white shadow-xl shadow-amber-600/20">
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-bold tracking-wider uppercase">
              {t("Join as a Vedic acharya", "বৈদিক আচার্য নিবন্ধন", "वैदिक आचार्य पंजीकरण")}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black">
              {t("Are you a learned Vedic purohit?", "আপনি কি একজন শাস্ত্রজ্ঞ বৈদিক পুরোহিত?", "क्या आप शास्त्रज्ञ वैदिक पुरोहित हैं?")}
            </h3>
            <p className="text-amber-100 text-sm leading-relaxed">
              {t("Meet devotees from across India and abroad through live video puja. Set your own time and dakshina.", "সারা দেশের ও প্রবাসী ভক্তদের সাথে সরাসরি অনলাইন লাইভ ভিডিও পূজার মাধ্যমে যুক্ত হন। আপনার পছন্দমতো সময় ও দক্ষিণা নির্ধারণ করে বৈদিক সেবা প্রদান করুন।", "लाइव वीडियो पूजा से पूरे देश और विदेश के भक्तों से जुड़ें। अपना समय और दक्षिणा खुद तय करें।")}
            </p>
            <div className="pt-2">
              <Link href="/become-a-purohit">
                <Button className="bg-white text-amber-950 hover:bg-amber-50 font-black text-xs sm:text-sm px-6 py-3 shadow-lg">
                  {t("Apply as a purohit →", "বৈদিক পুরোহিত হিসেবে আবেদন করুন →", "पुरोहित के रूप में आवेदन करें →")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DirectoryLoading() {
  const { t } = usePick();
  return (
    <LoadingBlock
      label={t("Loading purohits...", "পুরোহিতদের তালিকা আসছে...", "पुरोहितों की सूची आ रही है...")}
    />
  );
}

export default function PurohitsDirectoryPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen py-24 flex items-center justify-center">
          <DirectoryLoading />
        </div>
      }
    >
      <PurohitsDirectoryContent />
    </React.Suspense>
  );
}
