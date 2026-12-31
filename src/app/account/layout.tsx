"use client";

import * as React from "react";
import {
  Banknote,
  CalendarDays,
  CalendarHeart,
  FileText,
  Flame,
  GraduationCap,
  Heart,
  MapPin,
  Package,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { LoadingBlock } from "@/components/ui";
import { usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import { useAuth, useRequireAuth } from "@/providers/auth-provider";

const BASE_NAV = [
  { href: "/account", label: "Profile", icon: UserRound },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/reports", label: "Saved Reports", icon: FileText },
  { href: "/account/purohit-bookings", label: "Puja Bookings", icon: Flame },
  { href: "/account/courses", label: "My Courses", icon: GraduationCap },
  { href: "/account/favorites", label: "Favorite Astrologers", icon: Heart },
  { href: "/account/birth-details", label: "Birth details", icon: CalendarHeart },
  { href: "/account/wallet", label: "Wallet", icon: Wallet },
  { href: "/account/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/security", label: "Security", icon: ShieldCheck },
];

const NAV_LABELS: Record<string, readonly [bn: string, hi: string]> = {
  Profile: ["প্রোফাইল", "प्रोफ़ाइल"],
  "My Orders": ["আমার অর্ডার", "मेरे ऑर्डर"],
  "Saved Reports": ["সেভ করা রিপোর্ট", "सहेजी रिपोर्ट"],
  "Puja Bookings": ["পূজা বুকিং", "पूजा बुकिंग"],
  "My Courses": ["আমার কোর্স", "मेरे कोर्स"],
  "Favorite Astrologers": ["প্রিয় জ্যোতিষী", "पसंदीदा ज्योतिषी"],
  "Birth details": ["জন্ম বিবরণ", "जन्म विवरण"],
  Wallet: ["ওয়ালেট", "वॉलेट"],
  Appointments: ["অ্যাপয়েন্টমেন্ট", "अपॉइंटमेंट"],
  Addresses: ["ঠিকানা", "पते"],
  Security: ["নিরাপত্তা", "सुरक्षा"],
  "Purohit Desk": ["পুরোহিত ডেস্ক", "पुरोहित डेस्क"],
  "Earnings & Payouts": ["আয় ও পেমেন্ট", "कमाई और भुगतान"],
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = usePick();
  const { user } = useAuth();
  // Held until the session is confirmed, so a protected page never flashes.
  const { ready } = useRequireAuth();

  const isAstrologer = user?.role === "astrologer";
  const isPurohit = (user?.role as string) === "purohit";
  const isProfessional = isAstrologer || isPurohit || pathname.startsWith("/account/earnings");

  const navItems = React.useMemo(() => {
    const items = [...BASE_NAV];
    if (isPurohit) {
      items.splice(1, 0, { href: "/account/purohit-desk", label: "Purohit Desk", icon: Flame });
    }
    if (isProfessional) {
      // Insert Earnings & Payouts right after Wallet
      const walletIdx = items.findIndex((i) => i.href === "/account/wallet");
      const earningItem = { href: "/account/earnings", label: "Earnings & Payouts", icon: Banknote };
      if (walletIdx !== -1) {
        items.splice(walletIdx + 1, 0, earningItem);
      } else {
        items.push(earningItem);
      }
      return items;
    }
    return items;
  }, [isProfessional, isPurohit]);

  return (
    <>
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10 min-w-0">
        {!ready ? (
          <LoadingBlock label={t("Checking your session…", "একটু অপেক্ষা করুন…", "कृपया थोड़ा रुकें…")} />
        ) : (
          <div className="flex flex-col md:grid md:grid-cols-[220px_1fr] gap-6 md:gap-8 min-w-0 w-full">
            <nav className="w-full min-w-0 md:sticky md:top-24 md:self-start">
              <div className="relative -mx-4 px-4 sm:mx-0 sm:px-0 overflow-hidden sm:overflow-visible">
                <ul className="flex gap-2 overflow-x-auto pb-3 pt-1 scrollbar-none md:flex-col md:overflow-visible md:p-0 md:gap-1.5">
                  {navItems.map((item) => {
                    const active = pathname === item.href || (item.href === "/account/reports" && pathname.startsWith("/account/reports"));
                    return (
                      <li key={item.href} className="shrink-0 md:w-full">
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-full md:rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition-all whitespace-nowrap",
                            active
                              ? "bg-brand-300 text-brand-950 font-semibold shadow-soft border border-brand-400/60"
                              : "bg-surface border border-border/80 text-muted-foreground hover:border-border-strong hover:bg-surface-muted hover:text-foreground",
                          )}
                        >
                          <item.icon className={cn("size-4 shrink-0", active ? "text-brand-900" : "text-muted-foreground")} />
                          {t(item.label, ...NAV_LABELS[item.label])}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </nav>

            <div className="w-full min-w-0">{children}</div>
          </div>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
