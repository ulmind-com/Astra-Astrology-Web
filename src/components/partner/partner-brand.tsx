"use client";

import Image from "next/image";
import Link from "next/link";

import { usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/providers/language-provider";

export function PartnerBrand({ href = "/", className }: { href?: string; className?: string }) {
  const { t } = usePick();
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)}>
      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white">
        <Image src="/logo.png" alt="" width={36} height={36} className="size-full object-contain p-0.5" />
      </span>
      <span className="leading-tight">
        <span className="block font-voyage text-[24px] leading-none">DivinLink</span>
        <span className="block text-xs font-medium text-muted-foreground">
          {t("Partner Portal", "পার্টনার পোর্টাল", "पार्टनर पोर्टल")}
        </span>
      </span>
    </Link>
  );
}

const SHORT_NAME = { en: "EN", bn: "বাং", hi: "हि" } as const;

export function PartnerLanguage({ className }: { className?: string }) {
  const { language, setLanguage, availableLanguages } = useLanguage();
  const { t } = usePick();
  return (
    <div
      role="group"
      aria-label={t("Language", "ভাষা", "भाषा")}
      className={cn("inline-flex rounded-full border border-border bg-surface p-0.5", className)}
    >
      {availableLanguages.map(({ code, nameNative }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={nameNative}
          aria-pressed={language === code}
          onClick={() => void setLanguage(code)}
          className={cn(
            "min-h-9 min-w-11 rounded-full px-2.5 text-sm font-semibold transition-colors",
            language === code
              ? "bg-brand-300 text-brand-950"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {SHORT_NAME[code]}
        </button>
      ))}
    </div>
  );
}
