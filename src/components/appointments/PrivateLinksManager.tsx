"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  Info,
  Link2,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  User,
  Zap,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import {
  Alert,
  Badge,
  Button,
  ConfirmModal,
  LoadingBlock,
  Modal,
} from "@/components/ui";
import { appointmentApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { LoadMore } from "@/components/ui/load-more";
import { useCursorList } from "@/hooks/use-cursor-list";
import { useAuth } from "@/providers/auth-provider";
import { istDateTime, usePick } from "@/lib/pick-language";
import type { PrivateInviteLink } from "@/types";

const PRIVATE_LINKS_QUERY_KEY = ["appointments", "me", "private_links"] as const;

function formatPaiseToRupees(paise: number): string {
  return "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function PrivateLinksManager() {
  const { user } = useAuth();
  const { t, language } = usePick();
  const queryClient = useQueryClient();

  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);
  const [openCreateModal, setOpenCreateModal] = React.useState(false);
  const [revokingLinkId, setRevokingLinkId] = React.useState<string | null>(null);

  // Form State
  const [title, setTitle] = React.useState("");
  const [clientName, setClientName] = React.useState("");
  const [clientEmail, setClientEmail] = React.useState("");
  const [pricingMode, setPricingMode] = React.useState<"standard" | "fixed" | "discount" | "tatkal">("standard");
  const [customRupees, setCustomRupees] = React.useState("");
  const [discountPercent, setDiscountPercent] = React.useState<number>(20);
  const [passcode, setPasscode] = React.useState("");
  const [maxUses, setMaxUses] = React.useState<number>(1);
  const [expiresInHours, setExpiresInHours] = React.useState<number>(48);
  const [notes, setNotes] = React.useState("");

  const {
    items: links,
    isLoading,
    isError,
    hasMore: moreLinks,
    isLoadingMore: loadingMoreLinks,
    loadMore: loadMoreLinks,
  } = useCursorList<PrivateInviteLink>({
    queryKey: PRIVATE_LINKS_QUERY_KEY,
    fetchPage: (cursor) => appointmentApi.getMyPrivateLinksPage(cursor),
    getId: (link) => link.id,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      let customPaise: number | undefined = undefined;
      let discount: number | undefined = undefined;
      let isTatkal = false;

      if (pricingMode === "fixed" && customRupees) {
        customPaise = Math.round(Number(customRupees) * 100);
      } else if (pricingMode === "discount") {
        discount = discountPercent;
      } else if (pricingMode === "tatkal") {
        isTatkal = true;
      }

      return appointmentApi.createPrivateLink({
        title: title.trim(),
        client_name: clientName.trim() || undefined,
        client_email: clientEmail.trim() || undefined,
        passcode: passcode.trim() || undefined,
        custom_price_paise: customPaise,
        discount_percent: discount,
        is_tatkal: isTatkal,
        max_uses: maxUses,
        expires_in_hours: expiresInHours > 0 ? expiresInHours : undefined,
        notes: notes.trim() || undefined,
      });
    },
    onSuccess: (newLink) => {
      toast.success(
        t("VIP private booking link created successfully!", "ভিআইপি প্রাইভেট ইনভাইট লিংক সফলভাবে তৈরি হয়েছে!", "वीआईपी निजी बुकिंग लिंक बन गया!")
      );
      void queryClient.invalidateQueries({ queryKey: PRIVATE_LINKS_QUERY_KEY });
      setOpenCreateModal(false);
      resetForm();

      // Automatically copy new link to clipboard
      if (newLink?.invite_code) {
        handleCopyLink(newLink.invite_code);
      }
    },
    onError: (err: ApiError) => {
      toast.error(err.message || t("Failed to create VIP private link.", "ভিআইপি লিংক তৈরি করা যায়নি।", "वीआईपी लिंक नहीं बन सका।"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => appointmentApi.deletePrivateLink(id),
    onSuccess: () => {
      toast.success(
        t("Private invite link deactivated successfully.", "প্রাইভেট লিংক সফলভাবে নিষ্ক্রিয় করা হয়েছে।", "निजी लिंक बंद कर दिया गया।")
      );
      void queryClient.invalidateQueries({ queryKey: PRIVATE_LINKS_QUERY_KEY });
      setRevokingLinkId(null);
    },
    onError: (err: ApiError) => {
      toast.error(err.message || t("Failed to deactivate private link.", "লিংক নিষ্ক্রিয় করা যায়নি।", "लिंक बंद नहीं हो सका।"));
      setRevokingLinkId(null);
    },
  });

  const resetForm = () => {
    setTitle("");
    setClientName("");
    setClientEmail("");
    setPricingMode("standard");
    setCustomRupees("");
    setDiscountPercent(20);
    setPasscode("");
    setMaxUses(1);
    setExpiresInHours(48);
    setNotes("");
  };

  const getFullPrivateUrl = (inviteCode: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/appointments/private/${inviteCode}`;
  };

  const handleCopyLink = async (inviteCode: string) => {
    const fullUrl = getFullPrivateUrl(inviteCode);
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      }
      setCopiedCode(inviteCode);
      toast.success(
        t("VIP private invite link copied to clipboard!", "ভিআইপি প্রাইভেট লিংক ক্লিপবোর্ডে কপি করা হয়েছে!", "वीआईपी निजी लिंक कॉपी हो गया!")
      );
      setTimeout(() => setCopiedCode(null), 2500);
    } catch {
      toast.info(t(`Link: ${fullUrl}`, `লিংক: ${fullUrl}`, `लिंक: ${fullUrl}`));
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error(t("Please provide a title for the link", "অনুগ্রহ করে লিংকের একটি শিরোনাম লিখুন", "लिंक का एक शीर्षक लिखें"));
      return;
    }
    if (pricingMode === "fixed" && (!customRupees || Number(customRupees) <= 0)) {
      toast.error(t("Please enter a valid fixed price", "সঠিক কাস্টম ফি নির্ধারণ করুন", "सही तय फ़ीस लिखें"));
      return;
    }
    createMutation.mutate();
  };

  const allLinks = links || [];
  const activeCount = allLinks.filter((l) => {
    const isExpired = l.expires_at ? new Date(l.expires_at).getTime() < Date.now() : false;
    const isExhausted = l.uses_count >= l.max_uses;
    return l.is_active && !isExpired && !isExhausted;
  }).length;

  return (
    <div className="space-y-6">
      {/* VIP Authority Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-brand-500/5 to-amber-600/10 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-2xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider">
              <Sparkles className="size-3 text-amber-600 dark:text-amber-400" />
              <span>{t("VIP & Private Invite Authority", "ভিআইপি ও স্পেশাল ইনভাইট অথরিটি", "वीआईपी और निजी आमंत्रण")}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {t("Discreet VIP Private Booking Links", "সিক্রেট ভিআইপি ইনভাইট বুকিং লিংক", "गोपनीय वीआईपी बुकिंग लिंक")}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              {t("Issue discreet, invite-only booking links for celebrity seekers and private clients. Links bypass public listings and can be secured with custom PIN passcodes and preferential rates.", "বিশেষ সেলিব্রিটি, হাই-প্রোফাইল ক্লায়েন্ট বা ভিআইপি সন্ধানীদের জন্য গোপনীয় বুকিং লিংক তৈরি করুন। এই লিংকগুলো আপনার সাধারণ পাবলিক প্রোফাইলে দেখা যায় না এবং সিক্রেট পাসকোড দিয়ে লক করা যায়।", "खास और निजी क्लाइंट के लिए गोपनीय बुकिंग लिंक बनाएं। ये लिंक आपकी सार्वजनिक प्रोफ़ाइल पर नहीं दिखते और पासकोड तथा विशेष फ़ीस के साथ सुरक्षित किए जा सकते हैं।")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              onClick={() => {
                resetForm();
                setOpenCreateModal(true);
              }}
              className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-xs shadow-md cursor-pointer px-4 py-2.5 rounded-xl flex items-center gap-2"
            >
              <Plus className="size-4 stroke-[2.5]" />
              <span>{t("Create VIP Link", "নতুন ভিআইপি লিংক তৈরি করুন", "वीआईपी लिंक बनाएं")}</span>
            </Button>
          </div>
        </div>

        {/* Quick Stats Strip */}
        <div className="mt-5 pt-4 border-t border-amber-500/20 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl bg-background/60 backdrop-blur-xs p-3 border border-border/60">
            <span className="text-2xs text-muted-foreground">{t("Total Links", "মোট লিংক", "कुल लिंक")}</span>
            <p className="font-display font-bold text-base text-foreground mt-0.5">{allLinks.length}</p>
          </div>
          <div className="rounded-xl bg-emerald-500/10 p-3 border border-emerald-500/30">
            <span className="text-2xs text-emerald-800 dark:text-emerald-300 font-medium">
              {t("Active Links", "সক্রিয় লিংক", "चालू लिंक")}
            </span>
            <p className="font-display font-bold text-base text-emerald-700 dark:text-emerald-300 mt-0.5">
              {activeCount}
            </p>
          </div>
          <div className="rounded-xl bg-background/60 backdrop-blur-xs p-3 border border-border/60">
            <span className="text-2xs text-muted-foreground">{t("Total VIP Bookings", "মোট ভিআইপি বুকিং", "कुल वीआईपी बुकिंग")}</span>
            <p className="font-display font-bold text-base text-foreground mt-0.5">
              {allLinks.reduce((acc, curr) => acc + (curr.uses_count || 0), 0)}
            </p>
          </div>
          <div className="rounded-xl bg-background/60 backdrop-blur-xs p-3 border border-border/60">
            <span className="text-2xs text-muted-foreground">{t("PIN Protected", "পাসকোড সুরক্ষিত", "पासकोड सुरक्षित")}</span>
            <p className="font-display font-bold text-base text-amber-700 dark:text-amber-400 mt-0.5">
              {allLinks.filter((l) => l.has_passcode).length}
            </p>
          </div>
        </div>
      </div>

      {/* Directory Table / Cards */}
      <div className="rounded-2xl border border-border bg-card shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Lock className="size-4 text-amber-600 dark:text-amber-400" />
            <h3 className="font-display text-sm font-bold text-foreground">
              {t("Generated VIP Links Directory", "প্রাইভেট লিংক তালিকা ও স্ট্যাটাস", "निजी लिंक की सूची")}
            </h3>
          </div>
          <span className="text-xs font-semibold text-muted-foreground">
            {allLinks.length}{moreLinks ? "+" : ""} {t("links listed", "টি লিংক পাওয়া গেছে", "लिंक मिले")}
          </span>
        </div>

        {isLoading ? (
          <div className="p-8">
            <LoadingBlock label={t("Loading private invite links…", "প্রাইভেট লিংক লোড করা হচ্ছে...", "निजी लिंक लोड हो रहे हैं…")} />
          </div>
        ) : allLinks.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
              <Link2 className="size-6" />
            </div>
            <h4 className="font-bold text-sm text-foreground">
              {t("No Private Links Generated Yet", "কোনো ভিআইপি লিংক তৈরি করা হয়নি", "अभी कोई निजी लिंक नहीं बना")}
            </h4>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
              {t("Generate your first discreet booking link with custom pricing, optional PIN passcode, and usage quotas.", "বিশেষ বা সেলিব্রিটি ক্লায়েন্টদের জন্য কাস্টম ফি ও পাসকোড দিয়ে প্রথম ভিআইপি লিংক তৈরি করুন।", "विशेष फ़ीस, पासकोड और बुकिंग सीमा के साथ अपना पहला निजी लिंक बनाएं।")}
            </p>
            <div className="pt-2">
              <Button
                size="sm"
                onClick={() => {
                  resetForm();
                  setOpenCreateModal(true);
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
              >
                <Plus className="size-3.5 mr-1" />
                {t("Create First Private Link", "প্রথম ভিআইপি লিংক তৈরি করুন", "पहला निजी लिंक बनाएं")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {allLinks.map((link) => {
              const isExhausted = link.uses_count >= link.max_uses;
              const isExpired = link.expires_at ? new Date(link.expires_at).getTime() < Date.now() : false;
              const isLive = link.is_active && !isExhausted && !isExpired;
              const fullUrl = getFullPrivateUrl(link.invite_code);
              const isCopied = copiedCode === link.invite_code;

              return (
                <div
                  key={link.id}
                  className={cn(
                    "p-4 sm:p-5 transition-all space-y-3.5",
                    isLive ? "hover:bg-surface-muted/40" : "bg-muted/30 opacity-75"
                  )}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Title & Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-3xs font-bold uppercase tracking-wider",
                          isLive
                            ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30"
                            : isExhausted
                            ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                            : "bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30"
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            isLive ? "bg-emerald-500 animate-pulse" : isExhausted ? "bg-amber-500" : "bg-rose-500"
                          )}
                        />
                        {isLive
                          ? t("Active Link", "সক্রিয় লিংক", "चालू लिंक")
                          : isExhausted
                          ? t("Quota Exhausted", "কোটা সমাপ্ত", "सीमा पूरी")
                          : t("Expired / Revoked", "মেয়াদোত্তীর্ণ", "समाप्त / बंद")}
                      </span>

                      {link.has_passcode ? (
                        <span className="inline-flex items-center gap-1 text-3xs font-bold text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full">
                          <Lock className="size-2.5 text-amber-600" />
                          <span>{t("PIN Protected", "পাসকোড সুরক্ষিত", "पासकोड सुरक्षित")}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-3xs font-medium text-muted-foreground bg-surface-muted border border-border/60 px-2 py-0.5 rounded-full">
                          <Unlock className="size-2.5 text-muted-foreground" />
                          <span>{t("Direct Access", "সরাসরি প্রবেশ", "सीधा प्रवेश")}</span>
                        </span>
                      )}

                      {link.is_tatkal && (
                        <span className="inline-flex items-center gap-1 text-3xs font-bold text-amber-800 dark:text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-500/30">
                          <Zap className="size-2.5 fill-amber-600 text-amber-600" />
                          <span>{t("Tatkal", "তাতকাল", "तत्काल")}</span>
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleCopyLink(link.invite_code)}
                        className="text-xs font-semibold cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="size-3.5 mr-1 text-emerald-600" />
                            <span>{t("Copied", "কপি হয়েছে", "कॉपी हो गया")}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5 mr-1" />
                            <span>{t("Copy Link", "লিংক কপি", "लिंक कॉपी करें")}</span>
                          </>
                        )}
                      </Button>

                      <a
                        href={fullUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
                        title={t("Preview Private Page", "লিংক প্রিভিউ দেখুন", "निजी पेज देखें")}
                      >
                        <ExternalLink className="size-3.5 text-muted-foreground" />
                      </a>

                      {link.is_active && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setRevokingLinkId(link.id)}
                          className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-500/10 p-2 cursor-pointer"
                          title={t("Deactivate Link", "লিংক নিষ্ক্রিয় করুন", "लिंक बंद करें")}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Details Card Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs pt-1">
                    <div className="md:col-span-6 space-y-1">
                      <p className="font-display font-bold text-sm text-foreground">{link.title}</p>
                      {link.client_name && (
                        <p className="text-muted-foreground flex items-center gap-1.5">
                          <User className="size-3 text-amber-600" />
                          <span>
                            {t("VIP Client:", "ক্লায়েন্ট:", "क्लाइंट:")}{" "}
                            <span className="font-semibold text-foreground">{link.client_name}</span>
                          </span>
                        </p>
                      )}
                      {link.client_email && (
                        <p className="text-2xs text-muted-foreground font-mono">{link.client_email}</p>
                      )}
                      {link.notes && (
                        <p className="text-2xs text-muted-foreground italic mt-1 bg-surface-muted/60 p-2 rounded-lg border border-border/40">
                          "{link.notes}"
                        </p>
                      )}
                    </div>

                    <div className="md:col-span-6 flex flex-col justify-between sm:items-end gap-1.5 text-muted-foreground">
                      <div className="flex flex-wrap items-center sm:justify-end gap-2 text-xs">
                        <span className="text-muted-foreground">{t("Rate:", "কনসালটেশন ফি:", "फ़ीस:")}</span>
                        <span className="font-bold text-foreground">
                          {link.custom_price_paise
                            ? t(`${formatPaiseToRupees(link.custom_price_paise)} Fixed`, `নির্দিষ্ট ${formatPaiseToRupees(link.custom_price_paise)}`, `तय ${formatPaiseToRupees(link.custom_price_paise)}`)
                            : link.discount_percent
                            ? t(`${link.discount_percent}% Off`, `${link.discount_percent}% ছাড়`, `${link.discount_percent}% छूट`)
                            : link.is_tatkal
                            ? (t("Tatkal Premium Rate", "তাতকাল প্রিমিয়াম ফি", "तत्काल प्रीमियम फ़ीस"))
                            : (t("Standard Card Rate", "স্ট্যান্ডার্ড কার্ড রেট", "सामान्य फ़ीस"))}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-2xs text-muted-foreground">
                          {t("Quota:", "ব্যবহার:", "उपयोग:")}{" "}
                          <span className="font-semibold text-foreground">{link.uses_count}</span> /{" "}
                          <span className="font-semibold text-foreground">{link.max_uses}</span>{" "}
                          {t("bookings", "বার বুকিং", "बुकिंग")}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-2xs text-muted-foreground">
                        <Clock className="size-3 text-amber-600 shrink-0" />
                        <span>
                          {link.expires_at ? (
                            t(
                              `Expires: ${istDateTime(link.expires_at, language)}`,
                              `মেয়াদ শেষ: ${istDateTime(link.expires_at, language)}`,
                              `समाप्ति: ${istDateTime(link.expires_at, language)}`,
                            )
                          ) : (
                            t("No expiration set", "মেয়াদ: আজীবন (কোনো মেয়াদ শেষ নেই)", "कोई समय-सीमा नहीं")
                          )}
                        </span>
                      </div>

                      <div className="text-2xs font-mono text-muted-foreground/80 truncate max-w-full select-all">
                        {fullUrl}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <LoadMore
              hasMore={moreLinks}
              loading={loadingMoreLinks}
              onLoadMore={loadMoreLinks}
              className="flex justify-center py-3"
            />
          </div>
        )}
      </div>

      {/* MODAL: Create New VIP Private Link */}
      {openCreateModal && (
        <Modal
          open={openCreateModal}
          onClose={() => setOpenCreateModal(false)}
          title={t("🔒 Generate VIP Private Booking Link", "🔒 নতুন ভিআইপি প্রাইভেট বুকিং লিংক তৈরি করুন", "🔒 नया वीआईपी निजी बुकिंग लिंक बनाएं")}
        >
          <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
            <Alert tone="info">
              {t("This invite link is strictly unlisted. Only seekers with the link (and optional passcode) can view and book.", "এই গোপনীয় ইনভাইট লিংকটি শুধুমাত্র যাদের সাথে শেয়ার করবেন তারাই অ্যাক্সেস করতে পারবেন। পাবলিক সার্চ বা প্রোফাইলে দেখা যাবে না।", "यह लिंक कहीं सूची में नहीं दिखता। जिनके पास लिंक (और पासकोड) है, सिर्फ़ वही देख और बुक कर सकते हैं।")}
            </Alert>

            {/* Title / Purpose */}
            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                {t("Link Title / Purpose *", "লিংকের শিরোনাম / উদ্দেশ্য *", "लिंक का शीर्षक / उद्देश्य *")}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  t("e.g. Exclusive VIP Celebrity Astrological Consultation", "যেমন: বিশেষ সেলিব্রিটি কুন্ডলী ও ক্যারিয়ার বিশ্লেষণ", "जैसे: विशेष कुंडली और करियर परामर्श")
                }
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Client Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">
                  {t("Client Name (Optional)", "ক্লায়েন্টের নাম (ঐচ্ছিক)", "क्लाइंट का नाम (वैकल्पिक)")}
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder={t("e.g. Mr. S. Sharma", "যেমন: এস. শর্মা", "जैसे: एस. शर्मा")}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">
                  {t("Client Email (Optional)", "ক্লায়েন্টের ইমেল (ঐচ্ছিক)", "क्लाइंट का ईमेल (वैकल्पिक)")}
                </label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@vip.com"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Pricing Mode Selector */}
            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                {t("Pricing & Rate Policy", "ফি ও রেট পলিসি নির্ধারণ", "फ़ीस का नियम")}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: "standard", label: t("Standard", "স্ট্যান্ডার্ড", "सामान्य") },
                  { id: "fixed", label: t("Fixed Price", "কাস্টম নির্দিষ্ট ফি", "तय फ़ीस") },
                  { id: "discount", label: t("Discount", "ডিসকাউন্ট (%)", "छूट") },
                  { id: "tatkal", label: t("Tatkal Premium", "তাতকাল প্রিমিয়াম", "तत्काल प्रीमियम") },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setPricingMode(mode.id as any)}
                    className={cn(
                      "p-2 rounded-xl border text-center text-xs font-semibold transition-all cursor-pointer",
                      pricingMode === mode.id
                        ? "border-amber-500 bg-amber-500/10 text-amber-900 dark:text-amber-200"
                        : "border-border bg-background text-muted-foreground hover:bg-surface-muted"
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Fixed Price Input */}
            {pricingMode === "fixed" && (
              <div className="space-y-1.5 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <label className="font-semibold text-foreground">
                  {t("Custom Fixed Rate (INR ₹)", "নির্দিষ্ট কাস্টম ফি (টাকায় / ₹)", "तय फ़ीस (₹ में)")}
                </label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={customRupees}
                  onChange={(e) => setCustomRupees(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            )}

            {/* Discount Percent Input */}
            {pricingMode === "discount" && (
              <div className="space-y-1.5 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <label className="font-semibold text-foreground">
                  {t("Discount Percentage (% Off)", "ডিসকাউন্ট শতাংশ (% ছাড়)", "छूट का प्रतिशत (%)")}
                </label>
                <input
                  type="number"
                  min="5"
                  max="100"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            )}

            {/* Passcode Security */}
            <div className="space-y-1.5">
              <label className="font-semibold text-foreground flex items-center justify-between">
                <span>{t("Secret PIN / Passcode (Optional)", "সিক্রেট পিন / পাসকোড (ঐচ্ছিক)", "गुप्त पिन / पासकोड (वैकल्पिक)")}</span>
                <span className="text-2xs text-muted-foreground font-normal">
                  {t("Leave blank for direct access", "ফাঁকা রাখলে সরাসরি প্রবেশযোগ্য", "सीधे प्रवेश के लिए खाली छोड़ें")}
                </span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 size-3.5 text-muted-foreground" />
                <input
                  type="text"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder={t("e.g. 7890 or VIP2026", "যেমন: 7890 বা VIP2026", "जैसे: 7890 या VIP2026")}
                  className="w-full rounded-xl border border-border bg-background pl-9 pr-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Max Uses & Expiry Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">
                  {t("Max Allowed Bookings", "সর্বোচ্চ বুকিং সংখ্যা", "अधिकतम बुकिंग")}
                </label>
                <select
                  value={maxUses}
                  onChange={(e) => setMaxUses(Number(e.target.value))}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value={1}>{t("1 Booking (Single-use)", "১ বার বুকিং (একবার ব্যবহারযোগ্য)", "1 बुकिंग (एक बार)")}</option>
                  <option value={2}>{t("2 Bookings", "২ বার বুকিং", "2 बुकिंग")}</option>
                  <option value={5}>{t("5 Bookings", "৫ বার বুকিং", "5 बुकिंग")}</option>
                  <option value={10}>{t("10 Bookings", "১০ বার বুকিং", "10 बुकिंग")}</option>
                  <option value={50}>{t("50 Bookings", "৫০ বার বুকিং", "50 बुकिंग")}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-foreground">
                  {t("Link Expiration Window", "লিংকের মেয়াদ", "लिंक की समय-सीमा")}
                </label>
                <select
                  value={expiresInHours}
                  onChange={(e) => setExpiresInHours(Number(e.target.value))}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value={24}>{t("24 Hours (1 Day)", "২৪ ঘণ্টা (১ দিন)", "24 घंटे (1 दिन)")}</option>
                  <option value={48}>{t("48 Hours (2 Days - Standard)", "৪৮ ঘণ্টা (২ দিন - প্রস্তাবিত)", "48 घंटे (2 दिन - सामान्य)")}</option>
                  <option value={72}>{t("72 Hours (3 Days)", "৭২ ঘণ্টা (৩ দিন)", "72 घंटे (3 दिन)")}</option>
                  <option value={168}>{t("7 Days (1 Week)", "৭ দিন (১ সপ্তাহ)", "7 दिन (1 सप्ताह)")}</option>
                  <option value={720}>{t("30 Days (1 Month)", "৩০ দিন (১ মাস)", "30 दिन (1 महीना)")}</option>
                  <option value={0}>{t("Never Expire", "কোনো মেয়াদ নেই (আজীবন)", "कभी समाप्त नहीं")}</option>
                </select>
              </div>
            </div>

            {/* Astrologer Internal Notes */}
            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                {t("Private Astrologer Notes (Optional)", "জ্যোতিষীর নিজস্ব নোট / মন্তব্য (ঐচ্ছিক)", "आपके निजी नोट (वैकल्पिक)")}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  t("e.g. Special reference client, discreet session.", "যেমন: বিশেষ রেফারেন্স ক্লায়েন্ট, জরুরি কুণ্ডলী মিলন ও ব্যবসায়িক সিদ্ধান্ত।", "जैसे: विशेष परिचित क्लाइंट, गोपनीय सत्र।")
                }
                rows={2}
                className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t border-border/80">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setOpenCreateModal(false)}
              >
                {t("Cancel", "বাতিল", "रद्द करें")}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={createMutation.isPending}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
              >
                {createMutation.isPending
                  ? t("Generating Link...", "তৈরি করা হচ্ছে...", "लिंक बन रहा है...")
                  : t("Generate VIP Link", "ভিআইপি লিংক তৈরি করুন", "वीआईपी लिंक बनाएं")}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* CONFIRM MODAL: Deactivate Private Link */}
      {revokingLinkId && (
        <ConfirmModal
          open={Boolean(revokingLinkId)}
          onClose={() => setRevokingLinkId(null)}
          onConfirm={() => revokingLinkId && deleteMutation.mutate(revokingLinkId)}
          title={t("Deactivate this VIP private link?", "প্রাইভেট লিংক নিষ্ক্রিয় করবেন?", "यह निजी लिंक बंद करें?")}
          description={
            t("Are you sure? Once deactivated, seekers with this invitation code will no longer be able to access or book consultations.", "আপনি কি নিশ্চিত? এই লিংকটি নিষ্ক্রিয় করলে ক্লায়েন্টরা আর এই লিংকের মাধ্যমে বুকিং করতে পারবে না।", "क्या आप निश्चित हैं? बंद करने के बाद इस लिंक से कोई भी देख या बुक नहीं कर सकेगा।")
          }
          confirmLabel={t("Yes, deactivate link", "হ্যাঁ, নিষ্ক্রিয় করুন", "हां, लिंक बंद करें")}
          loading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
