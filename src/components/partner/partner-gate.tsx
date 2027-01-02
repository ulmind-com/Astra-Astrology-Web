"use client";

/**
 * Lets an astrologer or a purohit into the portal, and nobody else.
 *
 * The role is asked of the server each time the portal is opened. The copy kept in the
 * browser is only good enough for showing a name: it can be out of date, and anyone can
 * edit it. Nothing inside the portal is rendered until the server has answered.
 */

import { useQuery } from "@tanstack/react-query";
import { ExternalLink, LogOut, RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";

import { PartnerBrand } from "@/components/partner/partner-brand";
import { PartnerShell } from "@/components/partner/partner-shell";
import { Button, LoadingBlock } from "@/components/ui";
import { authApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { canOpenPartnerPath, isPartnerRole, PARTNER_HOME, PARTNER_LOGIN } from "@/lib/partner";
import { usePick } from "@/lib/pick-language";
import { useAuth } from "@/providers/auth-provider";

export function PartnerGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === PARTNER_LOGIN) return <>{children}</>;
  return <CheckedPartner pathname={pathname}>{children}</CheckedPartner>;
}

function CheckedPartner({ pathname, children }: { pathname: string; children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { t } = usePick();

  const { data: me, isError, isFetching, refetch } = useQuery({
    queryKey: ["partner", "access", user?.id],
    queryFn: () => authApi.me(),
    enabled: Boolean(user),
    // Asked again on every visit, and never answered from an earlier one.
    staleTime: 0,
    gcTime: 0,
    refetchInterval: 5 * 60_000,
    // A busy moment or a dropped connection should not look like a locked door.
    retry: (failures, error) =>
      failures < 3 && !(error instanceof ApiError && (error.status === 401 || error.status === 403)),
    retryDelay: (attempt) => 1_000 * 2 ** attempt,
  });

  const role = user ? me?.role : undefined;
  const partnerRole = isPartnerRole(role) ? role : null;
  const allowed = partnerRole !== null && canOpenPartnerPath(partnerRole, pathname);

  React.useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(
        pathname === "/partner"
          ? PARTNER_LOGIN
          : `${PARTNER_LOGIN}?next=${encodeURIComponent(pathname)}`,
      );
    } else if (partnerRole && !allowed) {
      router.replace(PARTNER_HOME[partnerRole]);
    }
  }, [loading, user, partnerRole, allowed, pathname, router]);

  if (partnerRole && me && allowed) {
    return (
      <PartnerShell role={partnerRole} me={me}>
        {children}
      </PartnerShell>
    );
  }
  if (me && role === "user") return <NotAPartner email={me.email} />;
  if (me && (role === "admin" || role === "super_admin")) return <AdminNotice />;
  if (user && !me && isError) {
    return (
      <GateCard
        icon={<RefreshCw className="size-7" />}
        title={t("Could not check your account", "আপনার অ্যাকাউন্ট যাচাই করা যায়নি", "आपका खाता जांचा नहीं जा सका")}
        text={t(
          "Please check your internet connection and try again.",
          "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।",
          "कृपया अपना इंटरनेट कनेक्शन जांचकर फिर कोशिश करें।",
        )}
      >
        <Button onClick={() => void refetch()} loading={isFetching}>
          {t("Try again", "আবার চেষ্টা করুন", "फिर कोशिश करें")}
        </Button>
      </GateCard>
    );
  }
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <LoadingBlock label={t("Opening the partner portal…", "পার্টনার পোর্টাল খোলা হচ্ছে…", "पार्टनर पोर्टल खुल रहा है…")} />
    </div>
  );
}

function GateCard({
  icon,
  title,
  text,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  text: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-7 px-4 py-10">
      <PartnerBrand />
      <div className="card-surface w-full max-w-md rounded-[20px] border border-border p-6 text-center sm:p-8">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-100 text-brand-800">
          {icon}
        </span>
        <h1 className="mt-4 text-xl font-bold sm:text-2xl">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
        <div className="mt-6 flex flex-col gap-2.5">{children}</div>
      </div>
    </main>
  );
}

function SignOutButton() {
  const { signOut } = useAuth();
  const { t } = usePick();
  return (
    <Button variant="ghost" size="sm" onClick={() => signOut({ redirectTo: PARTNER_LOGIN })}>
      <LogOut className="size-4" />
      {t("Use another account", "অন্য অ্যাকাউন্ট দিয়ে ঢুকুন", "दूसरे खाते से साइन इन करें")}
    </Button>
  );
}

const LINK_BUTTON =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-medium";

function NotAPartner({ email }: { email: string }) {
  const { t } = usePick();
  return (
    <GateCard
      icon={<ShieldAlert className="size-7" />}
      title={t("This area is for partners only", "এই অংশ শুধু পার্টনারদের জন্য", "यह हिस्सा केवल पार्टनर के लिए है")}
      text={
        <>
          <span className="break-all font-semibold text-foreground">{email}</span>{" "}
          {t(
            "is not linked to an astrologer or purohit account. Sign in with the email you registered with, or apply to join.",
            "কোনো জ্যোতিষী বা পুরোহিত অ্যাকাউন্টের সাথে যুক্ত নয়। যে ইমেইলে নিবন্ধন করেছেন সেটি দিয়ে ঢুকুন, অথবা যোগ দিতে আবেদন করুন।",
            "किसी ज्योतिषी या पुरोहित खाते से जुड़ा नहीं है। जिस ईमेल से पंजीकरण किया था उसी से साइन इन करें, या जुड़ने के लिए आवेदन करें।",
          )}
        </>
      }
    >
      <Link href="/become-an-astrologer" className={`btn-cosmic ${LINK_BUTTON}`}>
        {t("Apply as an astrologer", "জ্যোতিষী হিসেবে আবেদন করুন", "ज्योतिषी के रूप में आवेदन करें")}
      </Link>
      <Link href="/become-a-purohit" className={`dl-pill-outline ${LINK_BUTTON}`}>
        {t("Apply as a purohit", "পুরোহিত হিসেবে আবেদন করুন", "पुरोहित के रूप में आवेदन करें")}
      </Link>
      <Link href="/" className="pt-1 text-sm font-medium text-brand-800 hover:underline">
        {t("Back to the website", "ওয়েবসাইটে ফিরে যান", "वेबसाइट पर वापस जाएं")}
      </Link>
      <SignOutButton />
    </GateCard>
  );
}

function AdminNotice() {
  const { t } = usePick();
  return (
    <GateCard
      icon={<ShieldCheck className="size-7" />}
      title={t("You are signed in as an admin", "আপনি অ্যাডমিন হিসেবে ঢুকেছেন", "आप एडमिन के रूप में साइन इन हैं")}
      text={t(
        "This portal is for astrologers and purohits. Admin work is done in the admin panel.",
        "এই পোর্টাল জ্যোতিষী ও পুরোহিতদের জন্য। অ্যাডমিনের কাজ অ্যাডমিন প্যানেলে হয়।",
        "यह पोर्टल ज्योतिषियों और पुरोहितों के लिए है। एडमिन का काम एडमिन पैनल में होता है।",
      )}
    >
      <a href="https://admin.divinlink.com" className={`btn-cosmic ${LINK_BUTTON}`}>
        {t("Open the admin panel", "অ্যাডমিন প্যানেল খুলুন", "एडमिन पैनल खोलें")}
        <ExternalLink className="size-4" />
      </a>
      <SignOutButton />
    </GateCard>
  );
}
