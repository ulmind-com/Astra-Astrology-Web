"use client";

/**
 * Sign-in for astrologers and purohits. Any way of signing in works: what matters is the
 * email behind it. Where each person goes next is decided from their role.
 */

import { startAuthentication } from "@simplewebauthn/browser";
import { ArrowRight, Fingerprint } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

import { GoogleButton } from "@/components/auth/google-button";
import { PartnerBrand, PartnerLanguage } from "@/components/partner/partner-brand";
import { Alert, Button, Field, Input, LoadingBlock } from "@/components/ui";
import { authApi, passkeyApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { AUTH_ERRORS } from "@/lib/auth-i18n";
import { isPartnerRole, partnerDestination } from "@/lib/partner";
import { errorText, usePick } from "@/lib/pick-language";
import { useAuth } from "@/providers/auth-provider";

function PartnerLogin() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { user, loading, signIn } = useAuth();
  const { t, language } = usePick();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState<"password" | "passkey" | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Covers every way in: password, Google, passkey, and someone already signed in.
  React.useEffect(() => {
    if (loading || !user) return;
    router.replace(isPartnerRole(user.role) ? partnerDestination(user.role, next) : "/partner");
  }, [loading, user, next, router]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError(t("Enter your email and password.", "ইমেইল ও পাসওয়ার্ড লিখুন।", "ईमेल और पासवर्ड लिखें।"));
      return;
    }
    setError(null);
    setBusy("password");
    try {
      signIn(await authApi.login(email.trim(), password));
    } catch (caught) {
      setError(
        errorText(
          caught,
          language,
          AUTH_ERRORS,
          t("Could not sign in. Please try again.", "সাইন ইন করা যায়নি। আবার চেষ্টা করুন।", "साइन इन नहीं हो सका। कृपया फिर कोशिश करें।"),
        ),
      );
    } finally {
      setBusy(null);
    }
  }

  async function withPasskey() {
    setError(null);
    setBusy("passkey");
    try {
      const options = await passkeyApi.getLoginOptions({ email: email.trim() || undefined });
      const credential = await startAuthentication({ optionsJSON: options });
      signIn(await passkeyApi.verifyLogin({ credential }));
    } catch (caught) {
      const failed = t(
        "Could not sign in with the fingerprint or passkey. Use your password or Google.",
        "ফিঙ্গারপ্রিন্ট বা পাসকি দিয়ে ঢোকা যায়নি। পাসওয়ার্ড বা Google ব্যবহার করুন।",
        "फ़िंगरप्रिंट या पासकी से साइन इन नहीं हो सका। पासवर्ड या Google इस्तेमाल करें।",
      );
      if (caught instanceof ApiError) setError(errorText(caught, language, AUTH_ERRORS, failed));
      else toast.error(failed);
    } finally {
      setBusy(null);
    }
  }

  if (loading || user) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <LoadingBlock label={t("Opening the partner portal…", "পার্টনার পোর্টাল খোলা হচ্ছে…", "पार्टनर पोर्टल खुल रहा है…")} />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <PartnerBrand />
        <PartnerLanguage />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <div className="card-surface w-full max-w-md rounded-[20px] border border-border p-6 sm:p-8">
          <h1 className="text-2xl font-bold">
            {t("Partner sign in", "পার্টনার সাইন ইন", "पार्टनर साइन इन")}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {t(
              "For approved astrologers and purohits. Use the email linked to your partner account.",
              "অনুমোদিত জ্যোতিষী ও পুরোহিতদের জন্য। পার্টনার অ্যাকাউন্টের ইমেইলটি ব্যবহার করুন।",
              "स्वीकृत ज्योतिषियों और पुरोहितों के लिए। अपने पार्टनर खाते वाला ईमेल इस्तेमाल करें।",
            )}
          </p>

          {error && (
            <Alert tone="error" className="mt-5">
              {error}
            </Alert>
          )}

          <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
            <Field label={t("Email", "ইমেইল", "ईमेल")} htmlFor="partner-email">
              <Input
                id="partner-email"
                type="email"
                autoComplete="username webauthn"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </Field>
            <Field label={t("Password", "পাসওয়ার্ড", "पासवर्ड")} htmlFor="partner-password">
              <Input
                id="partner-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
              />
            </Field>
            <div className="flex justify-end">
              <Link
                href={`/forgot-password?email=${encodeURIComponent(email.trim())}`}
                className="text-sm font-medium text-brand-800 hover:underline"
              >
                {t("Forgot password?", "পাসওয়ার্ড ভুলে গেছেন?", "पासवर्ड भूल गए?")}
              </Link>
            </div>
            <Button type="submit" className="w-full" loading={busy === "password"} disabled={busy !== null}>
              {t("Sign in", "সাইন ইন", "साइन इन करें")}
              <ArrowRight className="size-4" />
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-sm text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            {t("or", "অথবা", "या")}
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-2.5">
            <GoogleButton />
            <Button
              variant="secondary"
              className="h-12 w-full px-4 text-[15px]"
              onClick={() => void withPasskey()}
              loading={busy === "passkey"}
              disabled={busy !== null}
            >
              <Fingerprint className="size-4.5" />
              {t("Fingerprint or passkey", "ফিঙ্গারপ্রিন্ট বা পাসকি", "फ़िंगरप्रिंट या पासकी")}
            </Button>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            {t(
              "A fingerprint saved on the old admin site does not work here. Sign in once another way and add it again under Security.",
              "পুরোনো অ্যাডমিন সাইটে রাখা ফিঙ্গারপ্রিন্ট এখানে চলবে না। একবার অন্যভাবে ঢুকে নিরাপত্তা পাতায় আবার যোগ করুন।",
              "पुरानी एडमिन साइट पर जोड़ा फ़िंगरप्रिंट यहां काम नहीं करेगा। एक बार दूसरे तरीके से साइन इन करके सुरक्षा पेज पर फिर जोड़ें।",
            )}
          </p>

          <p className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
            {t("Not a partner yet?", "এখনো পার্টনার নন?", "अभी पार्टनर नहीं हैं?")}{" "}
            <Link href="/become-an-astrologer" className="font-medium text-brand-800 hover:underline">
              {t("Astrologer application", "জ্যোতিষী আবেদন", "ज्योतिषी आवेदन")}
            </Link>
            {" · "}
            <Link href="/become-a-purohit" className="font-medium text-brand-800 hover:underline">
              {t("Purohit application", "পুরোহিত আবেদন", "पुरोहित आवेदन")}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

/** `useSearchParams` is only known per request, so the form streams in behind this. */
export default function PartnerLoginPage() {
  return (
    <React.Suspense fallback={<LoadingBlock />}>
      <PartnerLogin />
    </React.Suspense>
  );
}
