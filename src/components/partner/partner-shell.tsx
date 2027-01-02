"use client";

import {
  Banknote,
  BookOpenText,
  CalendarCheck,
  CalendarDays,
  ExternalLink,
  Flame,
  LogOut,
  Menu,
  ShieldCheck,
  Star,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { PartnerBrand, PartnerLanguage } from "@/components/partner/partner-brand";
import { usePartnerPresence } from "@/components/partner/use-partner-presence";
import { Avatar, StatusDot, Switch } from "@/components/ui";
import { PARTNER_HOME, PARTNER_LOGIN, type PartnerRole } from "@/lib/partner";
import { usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import type { UserPublic } from "@/types";

type NavItem = {
  href: string;
  icon: LucideIcon;
  label: readonly [en: string, bn: string, hi: string];
};

const EARNINGS: NavItem = {
  href: "/partner/earnings",
  icon: Banknote,
  label: ["Earnings", "আয়", "कमाई"],
};
const SECURITY: NavItem = {
  href: "/partner/security",
  icon: ShieldCheck,
  label: ["Security", "নিরাপত্তা", "सुरक्षा"],
};

const NAV: Record<PartnerRole, NavItem[]> = {
  astrologer: [
    { href: "/partner/profile", icon: UserRound, label: ["Profile", "প্রোফাইল", "प्रोफ़ाइल"] },
    {
      href: "/partner/appointments",
      icon: CalendarDays,
      label: ["Appointments", "অ্যাপয়েন্টমেন্ট", "अपॉइंटमेंट"],
    },
    EARNINGS,
    { href: "/partner/reviews", icon: Star, label: ["Reviews", "রিভিউ", "रिव्यू"] },
    SECURITY,
  ],
  purohit: [
    { href: "/partner/purohit", icon: Flame, label: ["Desk", "ডেস্ক", "डेस्क"] },
    {
      href: "/partner/purohit/bookings",
      icon: CalendarCheck,
      label: ["Bookings", "বুকিং", "बुकिंग"],
    },
    { href: "/partner/purohit/pujas", icon: BookOpenText, label: ["Pujas", "পূজা", "पूजा"] },
    EARNINGS,
    SECURITY,
  ],
};

function activeHref(items: NavItem[], pathname: string): string | undefined {
  return items
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

export function PartnerShell({
  role,
  me,
  children,
}: {
  role: PartnerRole;
  me: UserPublic;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { t } = usePick();
  const items = NAV[role];
  const active = activeHref(items, pathname);
  // Remembers the page the menu was opened on, so moving to another page closes it.
  const [menuPath, setMenuPath] = React.useState<string | null>(null);
  const menuOpen = menuPath === pathname;

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[256px_minmax(0,1fr)]">
      {/* ------------------------------------------------------ computer */}
      <aside className="sticky top-0 hidden h-dvh flex-col gap-5 overflow-y-auto border-r border-border bg-surface p-5 md:flex">
        <PartnerBrand href={PARTNER_HOME[role]} />
        <PresenceSwitch role={role} me={me} />
        <nav aria-label={t("Partner menu", "পার্টনার মেনু", "पार्टनर मेन्यू")}>
          <NavList items={items} active={active} />
        </nav>
        <div className="mt-auto space-y-3">
          <PartnerLanguage />
          <AccountLinks me={me} />
        </div>
      </aside>

      {/* --------------------------------------------------------- phone */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur md:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4">
          <PartnerBrand href={PARTNER_HOME[role]} />
          <button
            type="button"
            onClick={() => setMenuPath(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="partner-menu"
            aria-label={menuOpen ? t("Close menu", "মেনু বন্ধ করুন", "मेन्यू बंद करें") : t("Open menu", "মেনু খুলুন", "मेन्यू खोलें")}
            className="flex size-11 items-center justify-center rounded-full border border-border"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {menuOpen && (
          <div
            id="partner-menu"
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] space-y-4 overflow-y-auto border-b border-border bg-surface p-4 shadow-xl"
          >
            <NavList items={items} active={active} />
            <PartnerLanguage />
            <AccountLinks me={me} />
          </div>
        )}
      </header>

      <main className="min-w-0 px-4 py-5 sm:px-6 md:py-8 lg:px-10">
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-5 md:hidden">
            <PresenceSwitch role={role} me={me} />
          </div>
          {children}
        </div>
      </main>

      <nav
        aria-label={t("Partner menu", "পার্টনার মেনু", "पार्टनर मेन्यू")}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-5">
          {items.slice(0, 5).map((item) => (
            <li key={item.href} className="min-w-0">
              <Link
                href={item.href}
                aria-current={active === item.href ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] font-medium leading-tight",
                  active === item.href ? "text-brand-800" : "text-muted-foreground",
                )}
              >
                <item.icon className="size-5" strokeWidth={active === item.href ? 2.4 : 1.8} />
                <span className="max-w-full truncate">{t(...item.label)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function NavList({ items, active }: { items: NavItem[]; active?: string }) {
  const { t } = usePick();
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={active === item.href ? "page" : undefined}
            className={cn(
              "flex min-h-12 items-center gap-3 rounded-xl px-4 text-[15px] font-medium transition-colors",
              active === item.href
                ? "bg-brand-300 font-semibold text-brand-950"
                : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
            )}
          >
            <item.icon className="size-5 shrink-0" />
            {t(...item.label)}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function PresenceSwitch({ role, me }: { role: PartnerRole; me: UserPublic }) {
  const { t } = usePick();
  const { online, photo, name, change } = usePartnerPresence(role);
  const shown = change.isPending ? change.variables : online;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-muted/60 p-3">
      <Avatar src={photo} name={name ?? me.full_name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{name ?? me.full_name}</p>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
          <StatusDot online={Boolean(shown)} />
          {shown === undefined
            ? "…"
            : shown
              ? t("Online", "অনলাইন", "ऑनलाइन")
              : t("Offline", "অফলাইন", "ऑफ़लाइन")}
        </p>
      </div>
      <span
        title={t(
          "Turn off to stop new requests",
          "নতুন অনুরোধ বন্ধ করতে অফ করুন",
          "नए अनुरोध रोकने के लिए बंद करें",
        )}
      >
        <Switch
          checked={Boolean(shown)}
          disabled={shown === undefined || change.isPending}
          onChange={(next) =>
            change.mutate(next, {
              onSuccess: () =>
                toast.success(
                  next
                    ? t("You are online", "আপনি এখন অনলাইন", "आप अब ऑनलाइन हैं")
                    : t("You are offline", "আপনি এখন অফলাইন", "आप अब ऑफ़लाइन हैं"),
                ),
              onError: () =>
                toast.error(
                  t(
                    "Could not change your status. Please try again.",
                    "অবস্থা বদলানো যায়নি। আবার চেষ্টা করুন।",
                    "स्थिति बदली नहीं जा सकी। कृपया फिर कोशिश करें।",
                  ),
                ),
            })
          }
        />
      </span>
    </div>
  );
}

function AccountLinks({ me }: { me: UserPublic }) {
  const { signOut } = useAuth();
  const { t } = usePick();
  const row =
    "flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground";
  return (
    <div className="border-t border-border pt-3">
      <p className="truncate px-3 pb-1 text-xs text-muted-foreground" title={me.email}>
        {me.email}
      </p>
      <Link href="/" className={row}>
        <ExternalLink className="size-4" />
        {t("Open the website", "ওয়েবসাইট খুলুন", "वेबसाइट खोलें")}
      </Link>
      <button type="button" onClick={() => signOut({ redirectTo: PARTNER_LOGIN })} className={row}>
        <LogOut className="size-4" />
        {t("Sign out", "সাইন আউট", "साइन आउट")}
      </button>
    </div>
  );
}
