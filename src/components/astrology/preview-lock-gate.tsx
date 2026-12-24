"use client";

import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Download,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";

import { savePreviewDraft, type PreviewUnlockTool } from "@/lib/preview-unlock-draft";
import { useAuth } from "@/providers/auth-provider";

interface PreviewLockGateProps {
  tool: PreviewUnlockTool;
  payload: unknown;
  unlockCoins: number;
  walletBalance: number;
  language?: "en" | "bn" | "hi";
  title: string;
  description: string;
  highlights: string[];
  guestPreviewsRemaining?: number | null;
  guestPreviewLimit?: number;
  unlocking?: boolean;
  onUnlock: () => void;
  pdfCoins?: number;
  pdfBusy?: boolean;
  onDownloadPdf?: () => void;
  extraDraft?: Record<string, unknown>;
}

const TOOL_LABELS: Record<PreviewUnlockTool, Record<"en" | "bn" | "hi", string>> = {
  kundli: { en: "Vedic Birth Chart", bn: "বৈদিক জন্মকুণ্ডলী", hi: "वैदिक जन्म कुंडली" },
  kundli_matching: { en: "Ashtakoot Milan", bn: "অষ্টকূট বিবাহ যোটক", hi: "अष्टकूट विवाह मिलान" },
  numerology: { en: "Vedic & Lo Shu", bn: "বৈদিক ও লো-শু সংখ্যা", hi: "वैदिक व लो-शू अंक" },
  lal_kitab: { en: "1952 Lal Kitab", bn: "১৯৫২ লাল কিতাব", hi: "1952 लाल किताब" },
};

const COPY = {
  en: {
    vaultHeader: "Sacred Vedic Dossier Vault",
    badge: "Blurred Preview Mode",
    confidentialTag: "Server-Protected Dossier • Locked Until Unlocked",
    signInUnlock: "Login & Unlock Full Dossier",
    rechargeUnlock: "Add Coins & Auto-Unlock",
    unlockNow: "Unlock Full Dossier",
    unlocking: "Unlocking Sacred Dossier...",
    freeSuffix: "Free Unlock",
    coinsWord: "Coins",
    balanceLbl: "Wallet",
    missingLbl: "Need",
    guestLeft: "Free guest previews this hour",
    step1Title: "1. Account",
    step1Done: "Signed In",
    step1Todo: "Quick Login",
    step2Title: "2. Balance",
    step2Ready: "Ready",
    step3Title: "3. Forever",
    step3Desc: "EN/BN/HI Free",
    includedTitle: "All Included in One Single Unlock (No Extra Per-Section Fee)",
    oneTimePill: "Pay Once = Unlocks ALL Sections Below Together",
    noDoubleCharge: "One-time unlock per birth chart — unlocks the 5-Year BNN Timeline and ALL advanced sections below together forever, with zero per-section fees & free EN/BN/HI switching.",
    pdfCta: "Or Download Printed PDF Directly",
    pdfPreparing: "Preparing Printed PDF...",
  },
  bn: {
    vaultHeader: "গোপনীয় বৈদিক রিপোর্ট ভল্ট",
    badge: "প্রিভিউ লকড মোড",
    confidentialTag: "সার্ভার সুরক্ষিত ডসিয়ার • আনলক করলে সম্পূর্ণ খুলবে",
    signInUnlock: "লগইন করে সম্পূর্ণ ফলাফল আনলক করুন",
    rechargeUnlock: "কয়েন রিচার্জ করে আনলক করুন",
    unlockNow: "সম্পূর্ণ ফলাফল আনলক করুন",
    unlocking: "সম্পূর্ণ ডসিয়ার আনলক হচ্ছে...",
    freeSuffix: "ফ্রি আনলক",
    coinsWord: "কয়েন",
    balanceLbl: "ওয়ালেট",
    missingLbl: "ঘাটতি",
    guestLeft: "এই ঘন্টায় ফ্রি গেস্ট প্রিভিউ বাকি",
    step1Title: "১. অ্যাকাউন্ট",
    step1Done: "লগইন আছে",
    step1Todo: "লগইন আবশ্যক",
    step2Title: "২. ওয়ালেট",
    step2Ready: "প্রস্তুত",
    step3Title: "৩. আজীবন অ্যাক্সেস",
    step3Desc: "EN/BN/HI ফ্রি",
    includedTitle: "একবার আনলকেই নিচের সবগুলো সেকশন একসাথে খুলবে (আলাদা চার্জ নেই)",
    oneTimePill: "মাত্র ১ বার পেমেন্ট = নিচের সব সেকশন একসাথে আনলক",
    noDoubleCharge: "একটি ছকে মাত্র একবারই কয়েন কাটে — উপরের ৫-বছরের BNN টাইমলাইন ও নিচের সব অ্যাডভান্সড সেকশন একসাথে আজীবনের জন্য খুলবে, ভাষা বদলালেও আর চার্জ লাগে না।",
    pdfCta: "অথবা সরাসরি প্রিন্টেড PDF ডাউনলোড করুন",
    pdfPreparing: "প্রিন্টেড PDF তৈরি হচ্ছে...",
  },
  hi: {
    vaultHeader: "गोपनीय वैदिक रिपोर्ट वॉल्ट",
    badge: "प्रिव्यू लॉक्ड मोड",
    confidentialTag: "सर्वर द्वारा सुरक्षित • अनलॉक करते ही सम्पूर्ण खुलेगा",
    signInUnlock: "लॉगिन करें और सम्पूर्ण रिपोर्ट खोलें",
    rechargeUnlock: "कॉइन रिचार्ज करके अनलॉक करें",
    unlockNow: "सम्पूर्ण रिपोर्ट अनलॉक करें",
    unlocking: "रिपोर्ट अनलॉक हो रही है...",
    freeSuffix: "फ्री अनलॉक",
    coinsWord: "कॉइन्स",
    balanceLbl: "वॉलेट",
    missingLbl: "आवश्यक",
    guestLeft: "इस घंटे शेष फ्री गेस्ट प्रिव्यू",
    step1Title: "1. अकाउंट",
    step1Done: "लॉगिन है",
    step1Todo: "लॉगिन जरूरी",
    step2Title: "2. बैलेंस",
    step2Ready: "पर्याप्त",
    step3Title: "3. स्थायी एक्सेस",
    step3Desc: "EN/BN/HI फ्री",
    includedTitle: "एक ही बार अनलॉक में नीचे के सभी अनुभाग एक साथ खुलेंगे",
    oneTimePill: "केवल 1 बार शुल्क = नीचे के सभी सेक्शन एक साथ अनलॉक",
    noDoubleCharge: "प्रति कुंडली केवल एक बार कॉइन लगता है — ऊपर की 5-वर्षीय BNN टाइमलाइन व नीचे के सभी सेक्शन एक साथ आजीवन खुलेंगे, भाषा बदलने पर कोई अतिरिक्त शुल्क नहीं।",
    pdfCta: "या सीधे प्रिंटेड PDF डाउनलोड करें",
    pdfPreparing: "प्रिंटेड PDF तैयार हो रही है...",
  },
} as const;

function BlurredVedicBackdrop({ tool }: { tool: PreviewUnlockTool }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none blur-[6.5px] opacity-80 p-5 sm:p-8 space-y-5 bg-gradient-to-b from-[#fffaf0] via-[#fdf5e6] to-[#f8ebd4]"
    >
      {tool === "kundli" && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 rounded-2xl border border-amber-300/70 bg-white/80 p-4 flex flex-col items-center justify-center gap-3">
              <div className="h-3.5 w-36 rounded bg-amber-800/35" />
              <svg viewBox="0 0 120 120" className="w-36 h-36 text-amber-800/45" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="4" y="4" width="112" height="112" rx="4" />
                <line x1="4" y1="4" x2="116" y2="116" />
                <line x1="116" y1="4" x2="4" y2="116" />
                <polygon points="60,4 116,60 60,116 4,60" />
                <circle cx="60" cy="30" r="5" fill="currentColor" />
                <circle cx="90" cy="60" r="4" fill="currentColor" />
                <circle cx="30" cy="60" r="4" fill="currentColor" />
                <circle cx="60" cy="90" r="5" fill="currentColor" />
              </svg>
            </div>
            <div className="md:col-span-7 space-y-3">
              <div className="rounded-2xl border border-rose-200 bg-white/80 p-4 space-y-2.5">
                <div className="h-4 w-48 rounded bg-rose-900/35" />
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-8 rounded-lg bg-amber-200/70" />
                  <div className="h-8 rounded-lg bg-amber-300/60" />
                  <div className="h-8 rounded-lg bg-orange-200/70" />
                </div>
                <div className="h-3 w-full rounded bg-stone-400/50" />
                <div className="h-3 w-5/6 rounded bg-stone-400/45" />
              </div>
              <div className="rounded-2xl border border-amber-200 bg-white/80 p-4 space-y-2">
                <div className="h-4 w-40 rounded bg-amber-900/35" />
                <div className="flex items-end gap-2 h-14 pt-2">
                  {[62, 85, 45, 92, 58, 76, 88, 66, 70, 50, 82, 95].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t bg-amber-600/45" style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-24 rounded-2xl border border-amber-200 bg-white/80 p-3 space-y-2">
                <div className="h-3.5 w-20 rounded bg-amber-700/40" />
                <div className="h-2.5 w-full rounded bg-stone-400/45" />
                <div className="h-2.5 w-3/4 rounded bg-stone-400/45" />
              </div>
            ))}
          </div>
        </>
      )}

      {tool === "kundli_matching" && (
        <>
          <div className="rounded-2xl border border-rose-300/70 bg-white/85 p-4 space-y-3">
            <div className="flex justify-between">
              <div className="h-4 w-48 rounded bg-rose-900/40" />
              <div className="h-4 w-20 rounded bg-emerald-600/45" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[88, 100, 75, 65, 90, 50, 100, 85].map((pct, i) => (
                <div key={i} className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 space-y-2">
                  <div className="h-3 w-16 rounded bg-stone-500/45" />
                  <div className="h-2 rounded-full bg-stone-300/70 overflow-hidden">
                    <div className="h-full bg-amber-600/60" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-36 rounded-2xl border border-amber-200 bg-white/80 p-4 space-y-2.5">
              <div className="h-4 w-44 rounded bg-amber-900/35" />
              <div className="h-3 w-full rounded bg-stone-400/45" />
              <div className="h-3 w-5/6 rounded bg-stone-400/45" />
              <div className="h-3 w-2/3 rounded bg-stone-400/45" />
            </div>
            <div className="h-36 rounded-2xl border border-rose-200 bg-white/80 p-4 space-y-2.5">
              <div className="h-4 w-40 rounded bg-rose-900/35" />
              <div className="h-3 w-full rounded bg-stone-400/45" />
              <div className="h-3 w-4/5 rounded bg-stone-400/45" />
              <div className="h-3 w-3/4 rounded bg-stone-400/45" />
            </div>
          </div>
        </>
      )}

      {tool === "numerology" && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { w: "82%", labelW: "w-32" },
              { w: "68%", labelW: "w-36" },
              { w: "91%", labelW: "w-28" },
            ].map((item, i) => (
              <div key={i} className="rounded-2xl border border-amber-200 bg-white/85 p-4 space-y-3">
                <div className={`h-4 ${item.labelW} rounded bg-amber-900/40`} />
                <div className="h-2.5 rounded-full bg-stone-300/70 overflow-hidden">
                  <div className="h-full bg-amber-600/65" style={{ width: item.w }} />
                </div>
                <div className="h-3 w-full rounded bg-stone-400/45" />
                <div className="h-3 w-4/5 rounded bg-stone-400/45" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white/80 p-4 space-y-3">
            <div className="h-4 w-56 rounded bg-emerald-800/35" />
            <div className="grid grid-cols-3 gap-3">
              <div className="h-16 rounded-xl bg-emerald-200/55" />
              <div className="h-16 rounded-xl bg-amber-200/65" />
              <div className="h-16 rounded-xl bg-emerald-200/55" />
            </div>
          </div>
        </>
      )}

      {tool === "lal_kitab" && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl border border-rose-300/70 bg-white/85 p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="size-6 rounded-full bg-rose-700/45" />
                  <div className="h-4 w-32 rounded bg-rose-900/40" />
                </div>
                <div className="h-3 w-full rounded bg-stone-400/45" />
                <div className="h-3 w-5/6 rounded bg-stone-400/45" />
                <div className="h-3 w-3/4 rounded bg-stone-400/45" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-amber-300/70 bg-white/80 p-4 space-y-3">
            <div className="h-4 w-48 rounded bg-amber-900/40" />
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="h-10 rounded-lg bg-amber-200/60" />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function PreviewLockGate({
  tool,
  payload,
  unlockCoins,
  walletBalance,
  language = "en",
  title,
  description,
  highlights,
  guestPreviewsRemaining,
  guestPreviewLimit = 5,
  unlocking = false,
  onUnlock,
  pdfCoins,
  pdfBusy = false,
  onDownloadPdf,
  extraDraft,
}: PreviewLockGateProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isSignedIn } = useAuth();
  const t = COPY[language] ?? COPY.en;
  const toolLabel = (TOOL_LABELS[tool] ?? TOOL_LABELS.kundli)[language] ?? TOOL_LABELS[tool].en;
  const missingCoins = Math.max(0, unlockCoins - walletBalance);
  const needsRecharge = isSignedIn && unlockCoins > 0 && walletBalance < unlockCoins;

  const handleAction = () => {
    if (!isSignedIn) {
      savePreviewDraft(tool, payload, "unlock", extraDraft);
      const nextUrl = `${pathname}?auto_unlock=1`;
      router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
      return;
    }
    if (needsRecharge) {
      savePreviewDraft(tool, payload, "unlock", extraDraft);
      const nextUrl = `${pathname}?auto_unlock=1`;
      router.push(`/account/wallet?next=${encodeURIComponent(nextUrl)}`);
      return;
    }
    onUnlock();
  };

  return (
    <div
      id="preview-unlock-vault"
      className="relative overflow-hidden rounded-3xl border-2 border-[#d9a441] bg-[#fffaf0] shadow-[0_24px_64px_-24px_rgba(92,16,16,0.38)] scroll-mt-24"
    >
      {/* Top Royal Maroon & Gold Vault Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#4b1111] via-[#701d1d] to-[#4b1111] px-4 sm:px-6 py-3 border-b-2 border-[#d9a441]/80 text-[#fff6df]">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-full bg-[#d9a441]/20 border border-[#f5d078]/60 text-[#fde08d]">
            <Lock className="size-3.5" />
          </span>
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#fde08d]">
              {t.vaultHeader}
            </p>
            <p className="text-[11px] text-[#f9e8c3]/85 font-medium">
              {toolLabel} · {t.confidentialTag}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isSignedIn && typeof guestPreviewsRemaining === "number" && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-black/25 border border-[#f5d078]/40 px-3 py-1 text-[11px] font-bold text-[#fde08d]">
              <span>
                {guestPreviewsRemaining}/{guestPreviewLimit}
              </span>
              <span className="hidden sm:inline font-medium text-[#fff6df]/85">
                {t.guestLeft}
              </span>
            </div>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f6cf73] to-[#d99b26] px-3 py-1 text-xs font-black text-[#3b0d0d] shadow-xs">
            <Coins className="size-3.5" />
            <span>{unlockCoins > 0 ? `${unlockCoins} ${t.coinsWord}` : t.freeSuffix}</span>
          </span>
        </div>
      </div>

      {/* Tool-specific Realistic Blurred Preview Backdrop */}
      <div className="relative">
        <BlurredVedicBackdrop tool={tool} />

        {/* Subtle golden vignette & diagonal protective overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fffaf0]/30 via-[#fff7e6]/75 to-[#fffaf0]/95"
        />

        {/* Sacred Lock Vault Card */}
        <div className="relative z-10 -mt-64 sm:-mt-72 mx-auto max-w-3xl px-3 sm:px-6 pb-8 pt-4">
          <div className="relative overflow-hidden rounded-3xl border-2 border-[#d9a441]/90 bg-gradient-to-b from-white/95 via-[#fffcf5]/95 to-[#fff7e5]/98 backdrop-blur-xl p-5 sm:p-8 shadow-[0_20px_50px_-15px_rgba(120,53,15,0.3)] space-y-6">
            {/* Corner ornaments */}
            <div className="pointer-events-none absolute top-2.5 left-2.5 size-5 border-t-2 border-l-2 border-[#d9a441]/70 rounded-tl-md" />
            <div className="pointer-events-none absolute top-2.5 right-2.5 size-5 border-t-2 border-r-2 border-[#d9a441]/70 rounded-tr-md" />
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 size-5 border-b-2 border-l-2 border-[#d9a441]/70 rounded-bl-md" />
            <div className="pointer-events-none absolute bottom-2.5 right-2.5 size-5 border-b-2 border-r-2 border-[#d9a441]/70 rounded-br-md" />

            {/* Rotating Sacred Mandala Seal + Lock Icon */}
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="relative flex size-20 items-center justify-center">
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 size-20 text-[#d9a441]/55 animate-[spin_36s_linear_infinite]"
                  fill="none"
                  stroke="currentColor"
                >
                  <circle cx="50" cy="50" r="46" strokeWidth="1.2" strokeDasharray="4 3" />
                  <circle cx="50" cy="50" r="38" strokeWidth="1" />
                  <polygon points="50,8 86,70 14,70" strokeWidth="1" />
                  <polygon points="50,92 14,30 86,30" strokeWidth="1" />
                </svg>
                <div className="relative flex size-13 items-center justify-center rounded-full bg-gradient-to-br from-[#6e1b1b] via-[#8c2525] to-[#4a1010] border-2 border-[#f3c667] text-[#fde08d] shadow-lg">
                  <Lock className="size-6" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-[#d9a441]/60 bg-[#fff5db] px-3.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#6e1b1b]">
                <Sparkles className="size-3.5 text-amber-600" />
                <span>{t.badge}</span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-black text-[#2e0f0f] leading-snug max-w-xl">
                {title}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-xl">
                {description}
              </p>
            </div>

            {/* 3-Step Unlock Pipeline Status */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 rounded-2xl border border-amber-200/90 bg-gradient-to-r from-[#fff9eb] via-white to-[#fff9eb] p-2.5 sm:p-3">
              <div className="flex items-center gap-2 rounded-xl bg-white px-2.5 py-2 border border-amber-100 shadow-2xs">
                {isSignedIn ? (
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                ) : (
                  <Lock className="size-4 text-amber-600 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 truncate">
                    {t.step1Title}
                  </p>
                  <p className={`text-[11px] font-extrabold truncate ${isSignedIn ? "text-emerald-700" : "text-[#6e1b1b]"}`}>
                    {isSignedIn ? t.step1Done : t.step1Todo}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-white px-2.5 py-2 border border-amber-100 shadow-2xs">
                {isSignedIn && !needsRecharge ? (
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                ) : (
                  <Wallet className={`size-4 shrink-0 ${needsRecharge ? "text-rose-600" : "text-amber-600"}`} />
                )}
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 truncate">
                    {t.step2Title}
                  </p>
                  <p
                    className={`text-[11px] font-extrabold truncate ${
                      !isSignedIn
                        ? "text-stone-700"
                        : needsRecharge
                        ? "text-rose-700"
                        : "text-emerald-700"
                    }`}
                  >
                    {!isSignedIn
                      ? `${unlockCoins} ${t.coinsWord}`
                      : needsRecharge
                      ? `${t.missingLbl} +${missingCoins}`
                      : `${walletBalance} (${t.step2Ready})`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-white px-2.5 py-2 border border-amber-100 shadow-2xs">
                <ShieldCheck className="size-4 text-amber-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 truncate">
                    {t.step3Title}
                  </p>
                  <p className="text-[11px] font-extrabold text-stone-800 truncate">
                    {t.step3Desc}
                  </p>
                </div>
              </div>
            </div>

            {/* Numbered Locked Modules Grid */}
            {highlights.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6e1b1b] text-center">
                  {t.includedTitle}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {highlights.map((item, idx) => (
                    <div
                      key={item}
                      className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/90 bg-white/90 px-3 py-2 shadow-2xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-[#6e1b1b] text-[10px] font-black text-[#fde08d]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-xs font-bold text-stone-800 truncate">
                          {item}
                        </span>
                      </div>
                      <Lock className="size-3 text-amber-600/80 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Unlock CTA + Optional Direct PDF CTA */}
            <div className="flex flex-col items-center gap-2.5 pt-1">
              {unlockCoins > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-300/80 px-3.5 py-1 text-[11px] font-extrabold text-emerald-900">
                  <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                  <span>
                    {t.oneTimePill} ({unlockCoins} 🪙)
                  </span>
                </div>
              )}
              <button
                type="button"
                disabled={unlocking}
                onClick={handleAction}
                className="w-full sm:w-auto sm:min-w-[320px] inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#5a1414] via-[#832020] to-[#5a1414] hover:from-[#6b1919] hover:to-[#6b1919] border-2 border-[#e5b654] px-8 py-4 text-sm font-black text-[#fff8e1] shadow-[0_12px_30px_-8px_rgba(110,27,27,0.55)] press transition-all cursor-pointer disabled:opacity-60"
              >
                {unlocking ? (
                  <>
                    <RefreshCw className="size-4 animate-spin text-[#fde08d]" />
                    <span>{t.unlocking}</span>
                  </>
                ) : !isSignedIn ? (
                  <>
                    <Lock className="size-4 text-[#fde08d]" />
                    <span>
                      {t.signInUnlock} ({unlockCoins} 🪙)
                    </span>
                    <ArrowRight className="size-4 text-[#fde08d]" />
                  </>
                ) : needsRecharge ? (
                  <>
                    <Coins className="size-4 text-[#fde08d]" />
                    <span>
                      {t.rechargeUnlock} (+{missingCoins} 🪙)
                    </span>
                    <ArrowRight className="size-4 text-[#fde08d]" />
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4 text-[#fde08d]" />
                    <span>
                      {t.unlockNow} ({unlockCoins} 🪙)
                    </span>
                    <ArrowRight className="size-4 text-[#fde08d]" />
                  </>
                )}
              </button>

              {onDownloadPdf && (
                <button
                  type="button"
                  disabled={pdfBusy}
                  onClick={onDownloadPdf}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/80 bg-[#fff6df] hover:bg-[#ffefc7] px-5 py-2.5 text-xs font-extrabold text-[#6e1b1b] press transition-all cursor-pointer disabled:opacity-60"
                >
                  {pdfBusy ? (
                    <RefreshCw className="size-3.5 animate-spin" />
                  ) : (
                    <Download className="size-3.5" />
                  )}
                  <span>
                    {pdfBusy
                      ? t.pdfPreparing
                      : `${t.pdfCta}${typeof pdfCoins === "number" && pdfCoins > 0 ? ` (${pdfCoins} 🪙)` : ""}`}
                  </span>
                </button>
              )}

              <div className="flex items-center gap-1.5 text-[11px] text-stone-500 pt-1 text-center">
                <ShieldCheck className="size-3.5 text-emerald-600 shrink-0" />
                <span>{t.noDoubleCharge}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface LockedHeadingSectionProps {
  badge?: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  variant?: "timeline" | "table" | "cards" | "charts" | "gems";
  unlockCoins: number;
  walletBalance: number;
  language?: "en" | "bn" | "hi";
  unlocking?: boolean;
  onUnlock: () => void;
  centered?: boolean;
  ctaMode?: "primary" | "included";
  sectionNumber?: number;
  totalSections?: number;
}

const SECTION_LOCK_COPY = {
  en: {
    lockedBadge: "Full Report Unlock",
    includedBadge: "Included in One-Time Full Unlock",
    ctaUnlock: "Unlock Full Report Once",
    ctaLogin: "Login & Unlock All",
    ctaRecharge: "Add Coins & Unlock All",
    ctaIncluded: "Included in Your Single Unlock • Jump to Unlock ↑",
    unlocking: "Unlocking...",
    primaryHint: (coins: number) =>
      `Pay ${coins} coins only ONCE — unlocks this timeline and ALL advanced sections below together (zero per-section fee).`,
    includedHint: (coins: number) =>
      `No extra coins per section — your single ${coins}-coin unlock opens this and every locked section together.`,
  },
  bn: {
    lockedBadge: "ফুল রিপোর্ট আনলক",
    includedBadge: "একবার আনলকেই অন্তর্ভুক্ত (আলাদা চার্জ নেই)",
    ctaUnlock: "সম্পূর্ণ রিপোর্ট একবার আনলক করুন",
    ctaLogin: "লগইন করে সব আনলক করুন",
    ctaRecharge: "কয়েন যোগ করে সব আনলক",
    ctaIncluded: "একবার আনলকেই এটিও খুলবে • উপরের আনলক বক্সে যান ↑",
    unlocking: "আনলক হচ্ছে...",
    primaryHint: (coins: number) =>
      `প্রতি সেকশনে আলাদা কয়েন লাগে না — মাত্র ১ বার ${coins} 🪙 খরচ করলেই এই টাইমলাইনসহ নিচের সব সেকশন একসাথে খুলে যাবে।`,
    includedHint: (coins: number) =>
      `এই সেকশনের জন্য আলাদা কোনো কয়েন লাগে না — উপরের একবারের ${coins} 🪙 আনলকেই সব ফলাফল একসাথে খুলবে।`,
  },
  hi: {
    lockedBadge: "पूर्ण रिपोर्ट अनलॉक",
    includedBadge: "एक बार अनलॉक में शामिल (कोई अलग शुल्क नहीं)",
    ctaUnlock: "पूरी रिपोर्ट एक बार अनलॉक करें",
    ctaLogin: "लॉगिन कर सभी अनलॉक करें",
    ctaRecharge: "कॉइन जोड़ें और सभी खोलें",
    ctaIncluded: "एक ही अनलॉक में शामिल • ऊपर अनलॉक बॉक्स पर जाएं ↑",
    unlocking: "अनलॉक हो रहा है...",
    primaryHint: (coins: number) =>
      `हर सेक्शन के लिए अलग कॉइन नहीं लगता — केवल 1 बार ${coins} 🪙 से यह टाइमलाइन व नीचे के सभी सेक्शन एक साथ खुलेंगे।`,
    includedHint: (coins: number) =>
      `इस अनुभाग का कोई अलग शुल्क नहीं है — ऊपर के एकमात्र ${coins} 🪙 अनलॉक से सभी परिणाम एक साथ खुल जाएंगे।`,
  },
} as const;

export function LockedHeadingSection({
  badge,
  title,
  subtitle,
  icon,
  variant = "cards",
  unlockCoins,
  walletBalance,
  language = "en",
  unlocking = false,
  onUnlock,
  centered = false,
  ctaMode = "included",
  sectionNumber,
  totalSections,
}: LockedHeadingSectionProps) {
  const { isSignedIn } = useAuth();
  const c = SECTION_LOCK_COPY[language] ?? SECTION_LOCK_COPY.en;
  const needsRecharge = isSignedIn && unlockCoins > 0 && walletBalance < unlockCoins;
  const missingCoins = Math.max(0, unlockCoins - walletBalance);
  const isPrimary = ctaMode === "primary";

  const ctaLabel = unlocking
    ? c.unlocking
    : !isPrimary
    ? c.ctaIncluded
    : !isSignedIn
    ? `${c.ctaLogin} (${unlockCoins} 🪙)`
    : needsRecharge
    ? `${c.ctaRecharge} (+${missingCoins} 🪙)`
    : `${c.ctaUnlock} (${unlockCoins} 🪙)`;

  const handleClick = () => {
    if (isPrimary) {
      onUnlock();
      return;
    }
    const vault = typeof document !== "undefined" ? document.getElementById("preview-unlock-vault") : null;
    if (vault) {
      vault.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    onUnlock();
  };

  return (
    <div className="rounded-3xl border border-amber-200/80 bg-white p-5 sm:p-7 shadow-soft space-y-4">
      {/* Unblurred Crisp Heading & Subtitle so user sees exact upcoming insights */}
      <div className={`space-y-1.5 ${centered ? "text-center flex flex-col items-center" : ""}`}>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {typeof sectionNumber === "number" && typeof totalSections === "number" && (
            <span className="inline-flex items-center rounded-full bg-amber-100/90 border border-amber-300 px-2.5 py-0.5 text-[10px] font-black text-amber-950">
              {String(sectionNumber).padStart(2, "0")} / {String(totalSections).padStart(2, "0")}
            </span>
          )}
          {badge && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
              <Sparkles className="size-3" />
              {badge}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold border ${
              isPrimary
                ? "bg-[#4b1111]/95 border-[#d9a441]/70 text-[#fde08d]"
                : "bg-emerald-50 border-emerald-300/80 text-emerald-900"
            }`}
          >
            {isPrimary ? <Lock className="size-2.5" /> : <CheckCircle2 className="size-2.5 text-emerald-600" />}
            {isPrimary ? c.lockedBadge : c.includedBadge}
          </span>
        </div>

        <h3
          className={`text-xl sm:text-2xl font-serif font-bold text-[#2D1A10] flex items-center gap-2 ${
            centered ? "justify-center" : ""
          }`}
        >
          {icon}
          <span>{title}</span>
        </h3>

        {subtitle && (
          <p className={`text-xs sm:text-sm text-[#6E5340] leading-relaxed ${centered ? "max-w-2xl" : ""}`}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Blurred Result Body + Frosted Lock Overlay */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-200/80 bg-gradient-to-b from-amber-50/40 via-[#fffcf5] to-amber-50/50">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none blur-[6px] opacity-60 p-4 sm:p-5 space-y-3"
        >
          {variant === "timeline" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[2026, 2027, 2028, 2029, 2030, 2031].map((yr) => (
                  <div key={yr} className="rounded-xl border border-amber-200 bg-white/90 p-3.5 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-stone-800">{yr}</span>
                      <span className="h-4 w-16 rounded-full bg-amber-200/80" />
                    </div>
                    <div className="flex gap-1.5">
                      <span className="h-4 w-24 rounded bg-emerald-200/70" />
                      <span className="h-4 w-20 rounded bg-emerald-200/60" />
                    </div>
                    <div className="h-2.5 w-full rounded bg-stone-400/50" />
                    <div className="h-2.5 w-5/6 rounded bg-stone-400/45" />
                    <div className="h-2.5 w-3/4 rounded bg-stone-400/45" />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Array.from({ length: 7 }).map((_, idx) => (
                  <span key={idx} className="h-6 w-20 rounded-full bg-amber-200/80" />
                ))}
              </div>
            </>
          )}

          {variant === "table" && (
            <div className="space-y-2">
              <div className="h-9 rounded-xl bg-amber-200/75" />
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="grid grid-cols-6 gap-2 rounded-lg bg-white/90 p-2.5 border border-amber-100">
                  {Array.from({ length: 6 }).map((__, col) => (
                    <div key={col} className="h-3 rounded bg-stone-400/50" />
                  ))}
                </div>
              ))}
            </div>
          )}

          {variant === "charts" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="mx-auto flex size-44 items-center justify-center rounded-2xl border border-amber-300 bg-white/90 p-3">
                <svg viewBox="0 0 120 120" className="size-36 text-amber-700/55" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <rect x="4" y="4" width="112" height="112" rx="4" />
                  <line x1="4" y1="4" x2="116" y2="116" />
                  <line x1="116" y1="4" x2="4" y2="116" />
                  <polygon points="60,4 116,60 60,116 4,60" />
                </svg>
              </div>
              <div className="space-y-2.5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-9 rounded-xl bg-white/90 border border-amber-200/80 p-2.5 flex items-center gap-2">
                    <span className="h-3 w-24 rounded bg-amber-400/60" />
                    <span className="h-3 flex-1 rounded bg-stone-400/45" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {(variant === "cards" || variant === "gems") && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="rounded-xl border border-amber-200 bg-white/90 p-4 space-y-2.5">
                  <div className="h-4 w-28 rounded bg-amber-700/40" />
                  <div className="h-3 w-full rounded bg-stone-400/45" />
                  <div className="h-3 w-5/6 rounded bg-stone-400/45" />
                  <div className="h-3 w-2/3 rounded bg-stone-400/45" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Center Lock CTA */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#fffaf0]/65 backdrop-blur-[1.5px] p-4 text-center space-y-2.5">
          {isPrimary ? (
            <button
              type="button"
              disabled={unlocking}
              onClick={handleClick}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5a1414] via-[#832020] to-[#5a1414] hover:from-[#6b1919] hover:to-[#6b1919] border border-[#e5b654] px-5 py-2.5 text-xs sm:text-sm font-black text-[#fff8e1] shadow-md press transition-all cursor-pointer disabled:opacity-60"
            >
              {unlocking ? (
                <RefreshCw className="size-3.5 animate-spin text-[#fde08d]" />
              ) : (
                <Lock className="size-3.5 text-[#fde08d]" />
              )}
              <span>{ctaLabel}</span>
              <ArrowRight className="size-3.5 text-[#fde08d]" />
            </button>
          ) : (
            <button
              type="button"
              disabled={unlocking}
              onClick={handleClick}
              className="inline-flex items-center gap-2 rounded-full bg-white/95 hover:bg-[#fff6df] border-2 border-[#d9a441] px-4 py-2 text-xs font-extrabold text-[#5a1414] shadow-sm press transition-all cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
              <span>{ctaLabel}</span>
            </button>
          )}
          <p className="text-[11px] font-semibold text-[#5a3b2a] max-w-md leading-relaxed">
            {isPrimary ? c.primaryHint(unlockCoins) : c.includedHint(unlockCoins)}
          </p>
        </div>
      </div>
    </div>
  );
}
