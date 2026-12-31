"use client";

import { ArrowRight, Fingerprint } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { startAuthentication } from "@simplewebauthn/browser";

import { Alert, Button, Field, Input, LoadingBlock } from "@/components/ui";
import { authApi, passkeyApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { GoogleButton } from "@/components/auth/google-button";
import { AUTH_ERRORS } from "@/lib/auth-i18n";
import { errorText, usePick } from "@/lib/pick-language";
import { useAuth } from "@/providers/auth-provider";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { signIn, isSignedIn } = useAuth();
  const { t, language } = usePick();

  const [email, setEmail] = React.useState(params.get("email") ?? "");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<ApiError | null>(null);
  const [busy, setBusy] = React.useState(false);

  const rawNext = params.get("next") ?? params.get("redirect") ?? "/account";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/account";

  // Already signed in? Nothing to do here.
  React.useEffect(() => {
    if (isSignedIn) router.replace(next);
  }, [isSignedIn, next, router]);

  const messageFor = (e: ApiError) =>
    errorText(
      e,
      language,
      AUTH_ERRORS,
      t("Could not sign you in. Please try again.", "সাইন ইন করা যায়নি। আবার চেষ্টা করুন।", "साइन इन नहीं हो सका। कृपया फिर कोशिश करें।"),
    );

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await authApi.login(email, password);
      signIn(result);
      toast.success(t(`Welcome back, ${result.user.first_name}`, `আবার স্বাগতম, ${result.user.first_name}`, `फिर से स्वागत है, ${result.user.first_name}`));
      router.replace(next);
    } catch (caught) {
      const apiError = caught as ApiError;
      setError(apiError);
      // "No account" is not a failure the user can fix here — send them on.
      if (apiError.code === "user_not_found") {
        toast.error(t("No account found for this email.", "এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।", "इस ईमेल से कोई खाता नहीं मिला।"));
      }
    } finally {
      setBusy(false);
    }
  }

  async function handlePasskeyLogin() {
    setError(null);
    setBusy(true);
    try {
      toast.loading(t("Communicating with device sensor...", "ডিভাইসের সেন্সরের সঙ্গে সংযোগ হচ্ছে...", "डिवाइस के सेंसर से संपर्क हो रहा है..."), { id: "passkey-login" });
      const optionsRes = await passkeyApi.getLoginOptions({ email: email.trim() || undefined });

      toast.loading(t("Touch your fingerprint sensor or verify with Face ID...", "ফিঙ্গারপ্রিন্ট সেন্সরে আঙুল রাখুন বা Face ID দিয়ে যাচাই করুন...", "फ़िंगरप्रिंट सेंसर छुएं या Face ID से पुष्टि करें..."), { id: "passkey-login" });
      const asseResp = await startAuthentication({ optionsJSON: optionsRes });

      toast.loading(t("Verifying security credentials with server...", "যাচাই করা হচ্ছে...", "पुष्टि की जा रही है..."), { id: "passkey-login" });
      const result = await passkeyApi.verifyLogin({ credential: asseResp });

      toast.success(t(`Welcome back, ${result.user.first_name}!`, `আবার স্বাগতম, ${result.user.first_name}!`, `फिर से स्वागत है, ${result.user.first_name}!`), { id: "passkey-login" });
      signIn(result);
      router.replace(next);
    } catch (caught: any) {
      if (caught?.name === "NotAllowedError") {
        toast.error(t("Fingerprint verification was cancelled or timed out.", "ফিঙ্গারপ্রিন্ট যাচাই বাতিল হয়েছে বা সময় শেষ হয়ে গেছে।", "फ़िंगरप्रिंट की पुष्टि रद्द हो गई या समय समाप्त हो गया।"), { id: "passkey-login" });
      } else {
        const err = caught instanceof ApiError ? caught : new ApiError(caught?.message || "Passkey login failed", 400);
        setError(err);
        toast.error(messageFor(err), { id: "passkey-login" });
      }
    } finally {
      setBusy(false);
    }
  }

  // The server names the wrong field in English only.
  const fieldErrors: Record<string, string> = { ...(error?.fieldErrors ?? {}) };
  if (language !== "en") {
    if (fieldErrors.email) fieldErrors.email = t("", "সঠিক ইমেইল লিখুন।", "सही ईमेल लिखें।");
    if (fieldErrors.password) fieldErrors.password = t("", "পাসওয়ার্ড লিখুন।", "पासवर्ड लिखें।");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{t("Welcome back", "আবার স্বাগতম", "फिर से स्वागत है")}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {t("Sign in to pick up where you left off.", "যেখানে থেমেছিলেন, সেখান থেকে শুরু করতে সাইন ইন করুন।", "जहां छोड़ा था वहीं से शुरू करने के लिए साइन इन करें।")}
      </p>

      {/* 1-Click Quick Sign-In: Google & Fingerprint / Passkey */}
      <div className="mt-5 space-y-2.5">
        <GoogleButton onSignedIn={() => router.replace(next)} />
        <button
          type="button"
          onClick={handlePasskeyLogin}
          disabled={busy}
          className="relative group w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl border border-brand-400/60 bg-gradient-to-r from-brand-300/20 via-brand-200/35 to-brand-300/20 hover:from-brand-300/35 hover:via-brand-200/50 hover:to-brand-300/35 text-foreground text-sm font-semibold transition-all duration-200 shadow-2xs hover:shadow-soft hover:border-brand-500/80 disabled:opacity-50 cursor-pointer"
        >
          <Fingerprint className="size-4.5 text-brand-800 dark:text-brand-600 group-hover:scale-110 transition-transform" />
          <span>{t("Sign in with Fingerprint / Passkey", "ফিঙ্গারপ্রিন্ট / পাসকি দিয়ে সাইন ইন", "फ़िंगरप्रिंट / पासकी से साइन इन करें")}</span>
        </button>
      </div>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {t("or with password", "অথবা পাসওয়ার্ড দিয়ে", "या पासवर्ड से")}
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      {error && error.status !== 422 && (
        <Alert tone="error" className="mt-5">
          {messageFor(error)}
          {error.code === "user_not_found" && (
            <>
              {" "}
              <Link href="/register" className="font-semibold underline">
                {t("Create one", "নতুন অ্যাকাউন্ট খুলুন", "नया खाता बनाएं")}
              </Link>
              .
            </>
          )}
          {error.code === "registration_incomplete" && (
            <>
              {" "}
              <Link
                href={`/register?email=${encodeURIComponent(email)}`}
                className="font-semibold underline"
              >
                {t("Finish signing up", "সাইন আপ শেষ করুন", "साइन अप पूरा करें")}
              </Link>
              .
            </>
          )}
        </Alert>
      )}

      <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
        <Field label={t("Email", "ইমেইল", "ईमेल")} htmlFor="email" error={fieldErrors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            invalid={Boolean(fieldErrors.email)}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </Field>

        <Field label={t("Password", "পাসওয়ার্ড", "पासवर्ड")} htmlFor="password" error={fieldErrors.password}>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            invalid={Boolean(fieldErrors.password)}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </Field>

        <div className="flex justify-end">
          <Link
            href={`/forgot-password?email=${encodeURIComponent(email)}`}
            className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-700"
          >
            {t("Forgot password?", "পাসওয়ার্ড ভুলে গেছেন?", "पासवर्ड भूल गए?")}
          </Link>
        </div>

        <Button type="submit" className="w-full" loading={busy}>
          {t("Sign in", "সাইন ইন", "साइन इन करें")}
          <ArrowRight className="size-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("New here?", "নতুন এসেছেন?", "नए हैं?")}{" "}
        <Link
          href="/register"
          className="font-medium text-brand-700 hover:underline dark:text-brand-700"
        >
          {t("Create an account", "অ্যাকাউন্ট তৈরি করুন", "खाता बनाएं")}
        </Link>
      </p>
    </div>
  );
}


/**
 * `useSearchParams` reads something only known per request, so the page shell
 * prerenders and the form streams in behind this boundary.
 */
export default function Page() {
  return (
    <React.Suspense fallback={<LoadingBlock />}>
      <LoginForm />
    </React.Suspense>
  );
}
