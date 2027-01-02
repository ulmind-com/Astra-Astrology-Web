"use client";

/** How someone signs in: their methods, fingerprints and passkeys, and password. */

import { startRegistration } from "@simplewebauthn/browser";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Fingerprint, KeyRound, Laptop, Plus, ShieldCheck, Smartphone, Trash2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmModal,
  Field,
  Input,
  Skeleton,
} from "@/components/ui";
import { useProfile } from "@/hooks/use-profile";
import { authApi, passkeyApi } from "@/lib/api";
import { ApiError } from "@/lib/api/client";
import { AUTH_ERRORS } from "@/lib/auth-i18n";
import { errorText, istDateTime, usePick, type ErrorTexts } from "@/lib/pick-language";

const PASSKEYS_KEY = ["auth", "passkeys", "mine"] as const;

const PASSWORD_ERRORS: ErrorTexts = {
  ...AUTH_ERRORS,
  invalid_password: [
    "Your current password is not correct.",
    "বর্তমান পাসওয়ার্ড ঠিক নয়।",
    "वर्तमान पासवर्ड सही नहीं है।",
  ],
  current_password_required: [
    "Enter your current password.",
    "বর্তমান পাসওয়ার্ড লিখুন।",
    "वर्तमान पासवर्ड लिखें।",
  ],
  password_unchanged: [
    "Choose a password different from the current one.",
    "বর্তমানটির থেকে আলাদা পাসওয়ার্ড দিন।",
    "वर्तमान से अलग पासवर्ड चुनें।",
  ],
};

const PASSKEY_ERRORS: ErrorTexts = {
  passkey_already_registered: [
    "This passkey already belongs to another account.",
    "এই পাসকি অন্য একটি অ্যাকাউন্টের সঙ্গে যুক্ত।",
    "यह पासकी दूसरे खाते से जुड़ी है।",
  ],
};

/** A name for this device, so its passkey can be recognised in the list later. */
function deviceName(): string {
  const agent = navigator.userAgent.toLowerCase();
  if (agent.includes("iphone") || agent.includes("ipad")) return "iPhone / iPad";
  if (agent.includes("android")) return "Android";
  if (agent.includes("win")) return "Windows";
  if (agent.includes("mac")) return "Mac";
  return "Browser";
}

export function SecuritySettings() {
  return (
    <div className="space-y-5">
      <SignInMethods />
      <Passkeys />
      <Password />
    </div>
  );
}

function SignInMethods() {
  const { t, language } = usePick();
  const { data: profile } = useProfile();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("How you sign in", "যেভাবে সাইন ইন করেন", "आप कैसे साइन इन करते हैं")}</CardTitle>
      </CardHeader>
      <CardBody className="space-y-3 pt-0">
        <div className="flex flex-wrap gap-2">
          {profile?.auth_providers.map((provider) => (
            <Badge key={provider} tone="brand">
              {provider === "google" ? "Google" : t("Email and password", "ইমেইল ও পাসওয়ার্ড", "ईमेल और पासवर्ड")}
            </Badge>
          ))}
          {profile?.is_email_verified && (
            <Badge tone="green">
              <ShieldCheck className="size-3" />
              {t("Email verified", "ইমেইল যাচাই করা", "ईमेल सत्यापित")}
            </Badge>
          )}
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-muted-foreground">{t("Email", "ইমেইল", "ईमेल")}</dt>
            <dd className="truncate font-medium">{profile?.email}</dd>
          </div>
          {profile?.last_login_at && (
            <div>
              <dt className="text-muted-foreground">{t("Last sign-in", "শেষ সাইন ইন", "पिछला साइन इन")}</dt>
              <dd className="font-medium">{istDateTime(profile.last_login_at, language)}</dd>
            </div>
          )}
        </dl>
      </CardBody>
    </Card>
  );
}

function Passkeys() {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const [supported, setSupported] = React.useState<boolean | null>(null);
  const [removing, setRemoving] = React.useState<string | null>(null);
  const refresh = () => void queryClient.invalidateQueries({ queryKey: PASSKEYS_KEY });

  React.useEffect(() => {
    let active = true;
    const check =
      window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.() ??
      Promise.resolve(false);
    check.catch(() => false).then((available) => active && setSupported(available));
    return () => {
      active = false;
    };
  }, []);

  const { data: passkeys } = useQuery({ queryKey: PASSKEYS_KEY, queryFn: passkeyApi.listMine });

  const add = useMutation({
    mutationFn: async () => {
      const options = await passkeyApi.getRegisterOptions();
      const credential = await startRegistration({ optionsJSON: options });
      return passkeyApi.verifyRegistration({ credential, device_name: deviceName() });
    },
    onSuccess: () => {
      refresh();
      toast.success(
        t(
          "Added. Next time you can sign in with it.",
          "যোগ হয়েছে। পরের বার এটি দিয়েই সাইন ইন করতে পারবেন।",
          "जुड़ गया। अगली बार इसी से साइन इन कर सकते हैं।",
        ),
      );
    },
    onError: (error) => {
      // Thrown by the browser when the person closes its window.
      if (error.name === "NotAllowedError") return;
      toast.error(
        error.name === "InvalidStateError"
          ? t("This device is already added.", "এই ডিভাইস আগেই যোগ করা আছে।", "यह डिवाइस पहले से जुड़ा है।")
          : errorText(
              error,
              language,
              PASSKEY_ERRORS,
              t("Could not add this device.", "এই ডিভাইস যোগ করা যায়নি।", "यह डिवाइस नहीं जुड़ सका।"),
            ),
      );
    },
  });
  const remove = useMutation({
    mutationFn: (id: string) => passkeyApi.delete(id),
    onSuccess: () => {
      setRemoving(null);
      refresh();
      toast.success(t("Removed", "মুছে ফেলা হয়েছে", "हटाया गया"));
    },
    onError: () => toast.error(t("Could not remove it.", "মোছা যায়নি।", "हटाया नहीं जा सका।")),
  });

  return (
    <Card id="passkeys" className="scroll-mt-24">
      <CardHeader className="flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>{t("Fingerprint and passkeys", "ফিঙ্গারপ্রিন্ট ও পাসকি", "फ़िंगरप्रिंट और पासकी")}</CardTitle>
          <CardDescription>
            {t(
              "Sign in with your fingerprint or face, without a password.",
              "পাসওয়ার্ড ছাড়াই আঙুলের ছাপ বা মুখ দিয়ে সাইন ইন করুন।",
              "बिना पासवर्ड, उंगली की छाप या चेहरे से साइन इन करें।",
            )}
          </CardDescription>
        </div>
        <Button
          className="w-full shrink-0 sm:w-auto"
          loading={add.isPending}
          disabled={supported === false}
          onClick={() => add.mutate()}
        >
          <Plus className="size-4" />
          {t("Add this device", "এই ডিভাইস যোগ করুন", "यह डिवाइस जोड़ें")}
        </Button>
      </CardHeader>
      <CardBody className="space-y-3 pt-0">
        {supported === false && (
          <Alert tone="info">
            {t(
              "This browser or device has no fingerprint or face sign-in.",
              "এই ব্রাউজার বা ডিভাইসে আঙুলের ছাপ বা মুখ দিয়ে সাইন ইনের সুবিধা নেই।",
              "इस ब्राउज़र या डिवाइस में फ़िंगरप्रिंट या चेहरे से साइन इन की सुविधा नहीं है।",
            )}
          </Alert>
        )}
        {!passkeys ? (
          <Skeleton className="h-16 w-full" />
        ) : passkeys.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Fingerprint className="size-5" />
            {t("No device added yet.", "এখনো কোনো ডিভাইস যোগ করা হয়নি।", "अभी कोई डिवाइस नहीं जुड़ा।")}
          </p>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {passkeys.map((key) => {
              const Icon = /android|phone|ipad/i.test(key.device_name ?? "") ? Smartphone : Laptop;
              return (
                <li key={key.id} className="flex items-center gap-3 p-3.5">
                  <Icon className="size-5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-semibold">{key.device_name || t("Device", "ডিভাইস", "डिवाइस")}</p>
                    <p className="text-muted-foreground">
                      {t("Added", "যোগ হয়েছে", "जोड़ा गया")} {istDateTime(key.created_at, language)}
                      {key.last_used_at &&
                        ` · ${t("last used", "শেষ ব্যবহার", "पिछला उपयोग")} ${istDateTime(key.last_used_at, language)}`}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-danger"
                    aria-label={t("Remove this device", "এই ডিভাইস মুছুন", "यह डिवाइस हटाएं")}
                    onClick={() => setRemoving(key.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </CardBody>
      <ConfirmModal
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && remove.mutate(removing)}
        loading={remove.isPending}
        title={t("Remove this device?", "এই ডিভাইস মুছবেন?", "यह डिवाइस हटाएं?")}
        description={t(
          "You will no longer be able to sign in with it.",
          "এটি দিয়ে আর সাইন ইন করা যাবে না।",
          "इससे फिर साइन इन नहीं कर पाएंगे।",
        )}
        confirmLabel={t("Remove", "মুছুন", "हटाएं")}
      />
    </Card>
  );
}

function Password() {
  const { t, language } = usePick();
  const queryClient = useQueryClient();
  const { data: profile } = useProfile();
  const [current, setCurrent] = React.useState("");
  const [next, setNext] = React.useState("");
  const [again, setAgain] = React.useState("");
  // A Google-only account has no password to prove, so it is not asked for one.
  const hasPassword = profile?.auth_providers.includes("password") ?? true;
  const mismatch = again !== "" && next !== again;

  const change = useMutation({
    mutationFn: () => authApi.changePassword(next, hasPassword ? current : null),
    onSuccess: () => {
      setCurrent("");
      setNext("");
      setAgain("");
      // The "change your first password" reminder reads this profile.
      void queryClient.invalidateQueries({ queryKey: ["astrologer", "me"] });
      toast.success(t("Password saved", "পাসওয়ার্ড সেভ হয়েছে", "पासवर्ड सहेजा गया"));
    },
  });

  return (
    <Card>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (next === again) change.mutate();
        }}
      >
        <CardHeader>
          <div>
            <CardTitle>
              {hasPassword
                ? t("Change password", "পাসওয়ার্ড বদলান", "पासवर्ड बदलें")
                : t("Set a password", "পাসওয়ার্ড দিন", "पासवर्ड बनाएं")}
            </CardTitle>
            <CardDescription>
              {hasPassword
                ? t(
                    "Use one you do not use anywhere else.",
                    "এমন পাসওয়ার্ড দিন যা অন্য কোথাও ব্যবহার করেন না।",
                    "ऐसा पासवर्ड रखें जो कहीं और इस्तेमाल न करते हों।",
                  )
                : t(
                    "You signed up with Google. With a password you can sign in either way.",
                    "আপনি Google দিয়ে যোগ দিয়েছেন। পাসওয়ার্ড দিলে দুভাবেই সাইন ইন করা যাবে।",
                    "आपने Google से खाता बनाया। पासवर्ड होने पर दोनों तरह से साइन इन कर सकेंगे।",
                  )}
            </CardDescription>
          </div>
        </CardHeader>
        <CardBody className="grid max-w-md gap-4 pt-0">
          {/* Tells a password manager which account this is for. */}
          <input type="email" autoComplete="username" value={profile?.email ?? ""} readOnly hidden />
          {hasPassword && (
            <Field label={t("Current password", "বর্তমান পাসওয়ার্ড", "वर्तमान पासवर्ड")} htmlFor="current" required>
              <Input
                id="current"
                type="password"
                required
                autoComplete="current-password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
            </Field>
          )}
          <Field
            label={t("New password", "নতুন পাসওয়ার্ড", "नया पासवर्ड")}
            htmlFor="new"
            hint={t("At least 6 characters", "অন্তত ৬টি অক্ষর", "कम से कम 6 अक्षर")}
            required
          >
            <Input
              id="new"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
            />
          </Field>
          <Field
            label={t("New password again", "নতুন পাসওয়ার্ড আবার", "नया पासवर्ड फिर से")}
            htmlFor="again"
            error={
              mismatch
                ? t("The two passwords are different.", "দুটি পাসওয়ার্ড মিলছে না।", "दोनों पासवर्ड अलग हैं।")
                : undefined
            }
            required
          >
            <Input
              id="again"
              type="password"
              required
              autoComplete="new-password"
              value={again}
              onChange={(e) => setAgain(e.target.value)}
            />
          </Field>
          {change.error && (
            <Alert tone="error">
              {change.error instanceof ApiError && change.error.status === 422
                ? t(
                    "Choose a password of at least 6 characters.",
                    "অন্তত ৬ অক্ষরের পাসওয়ার্ড দিন।",
                    "कम से कम 6 अक्षर का पासवर्ड चुनें।",
                  )
                : errorText(
                    change.error,
                    language,
                    PASSWORD_ERRORS,
                    t("Could not save the password.", "পাসওয়ার্ড সেভ করা যায়নি।", "पासवर्ड सहेजा नहीं जा सका।"),
                  )}
            </Alert>
          )}
          <Button type="submit" className="w-full sm:w-fit" loading={change.isPending} disabled={mismatch}>
            <KeyRound className="size-4" />
            {t("Save password", "পাসওয়ার্ড সেভ করুন", "पासवर्ड सहेजें")}
          </Button>
        </CardBody>
      </form>
    </Card>
  );
}
