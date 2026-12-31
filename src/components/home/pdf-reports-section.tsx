"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, Clock, FileText, Languages, Sparkles } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { LANGUAGE_NAMES, priceLabel, REPORT_COPY, reportLang, rupees } from "@/components/reports/report-copy";
import { reportDepthLabel, resolveReportCover } from "@/components/reports/report-meta";
import { reportsApi } from "@/lib/api";
import { useLanguage } from "@/providers/language-provider";

const SECTION_COPY = {
  en: {
    eyebrow: "Detailed Print-Style Dossiers",
    title: "Personalised Vedic PDF Reports",
    subtitle:
      "Get your exact birth-chart analysis, dasha timelines, and practical Lal Kitab & BNN remedies delivered as an illustrated PDF.",
    viewAll: "Explore Report Store",
    instant: "Instant Email + Download",
  },
  bn: {
    eyebrow: "বিস্তারিত প্রিন্ট-স্টাইল রিপোর্ট",
    title: "ব্যক্তিগত বৈদিক PDF রিপোর্ট",
    subtitle:
      "আপনার সঠিক জন্মছক থেকে সম্পূর্ণ জীবন-বিশ্লেষণ, দশা টাইমলাইন এবং লাল কিতাব ও BNN প্রতিকার পান বিস্তারিত PDF-এ।",
    viewAll: "সব রিপোর্ট দেখুন",
    instant: "ইমেল + সরাসরি ডাউনলোড",
  },
  hi: {
    eyebrow: "विस्तृत प्रिंट-रेडी रिपोर्ट",
    title: "व्यक्तिगत वैदिक PDF रिपोर्ट",
    subtitle:
      "आपकी सटीक जन्मकुंडली से जीवन का पूरा विश्लेषण, दशा समयरेखा और लाल किताब व BNN उपाय पाएँ विस्तृत PDF में।",
    viewAll: "सभी रिपोर्ट देखें",
    instant: "ईमेल + तुरंत डाउनलोड",
  },
} as const;

export function PdfReportsSection() {
  const { language } = useLanguage();
  const lang = reportLang(language);
  const ui = REPORT_COPY[lang];
  const copy = SECTION_COPY[lang];

  const { data: products, isLoading } = useQuery({
    queryKey: ["report-products", lang],
    queryFn: () => reportsApi.listProducts(lang),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  if (!isLoading && (!products || products.length === 0)) {
    return null;
  }

  return (
    <section
      id="pdf-reports"
      className="relative border-b border-stone-200/80 bg-gradient-to-b from-[#fffbf4] to-[#fff8ed] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#c2410c]">
              <Sparkles className="size-3.5" />
              {copy.eyebrow}
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1d1a1c] sm:text-4xl">{copy.title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5c5156]">{copy.subtitle}</p>
          </div>
          <Link
            href="/shop#pdf-reports"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-amber-300 bg-white px-5 py-2.5 text-sm font-bold text-[#8b5e0a] shadow-2xs transition-colors hover:border-amber-500 hover:bg-amber-50 sm:self-end"
          >
            {copy.viewAll}
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-amber-200/70 bg-white/70"
                />
              ))
            : products?.slice(0, 4).map((p) => {
                const cover = resolveReportCover(p);
                const depth = reportDepthLabel(p, lang);
                const off = p.mrp_paise ? Math.round((1 - p.price_paise / p.mrp_paise) * 100) : 0;
                return (
                  <Link
                    key={p.slug}
                    href={`/shop/reports/${p.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-amber-200/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 hover:shadow-md"
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-amber-950">
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cover}
                          alt={p.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100">
                          <FileText className="size-10 text-amber-700" />
                        </div>
                      )}
                      {depth && (
                        <span className="absolute left-2.5 bottom-2.5 max-w-[calc(100%-20px)] rounded-2xl leading-snug bg-black/70 px-2.5 py-0.5 text-3xs font-bold text-amber-200 backdrop-blur-xs">
                          {depth}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="text-base font-bold text-amber-950 line-clamp-2">{p.title}</h3>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-stone-600">{p.subtitle}</p>

                      <div className="mt-3 mb-3.5 flex flex-wrap gap-2 text-2xs text-stone-500">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
                          <Languages className="size-3" />
                          {p.languages.map((l) => LANGUAGE_NAMES[l] ?? l).join(" / ")}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
                          <CheckCircle2 className="size-3" />
                          {copy.instant}
                        </span>
                      </div>

                      <div className="mt-auto flex flex-col gap-3 border-t border-stone-100 pt-3.5 [&>:last-child]:w-full [&>:last-child]:justify-center">
                        <div>
                          <span className="text-lg font-black text-amber-950">
                            {priceLabel(p.price_paise, lang, p.price_coins)}
                          </span>
                          {p.mrp_paise && !p.price_coins && (
                            <span className="ml-1.5 text-2xs text-stone-500">
                              <s>{rupees(p.mrp_paise)}</s> · {ui.off(off)}
                            </span>
                          )}
                          <p className="flex items-center gap-1 text-3xs text-stone-500">
                            <Clock className="size-2.5" />
                            {ui.delivery(p.delivery_minutes)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f39419] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs transition group-hover:bg-amber-600">
                          {ui.orderNow}
                          <ArrowRight className="size-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
        </div>
      </div>
    </section>
  );
}
