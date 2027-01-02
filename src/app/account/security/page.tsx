"use client";

import { LogOut } from "lucide-react";

import { SecuritySettings } from "@/components/account/security-settings";
import { Button, Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui";
import { usePick } from "@/lib/pick-language";
import { useAuth } from "@/providers/auth-provider";

export default function SecurityPage() {
  const { t } = usePick();
  const { signOut } = useAuth();
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{t("Security", "নিরাপত্তা", "सुरक्षा")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t(
            "Your password and the devices you sign in with.",
            "আপনার পাসওয়ার্ড ও সাইন ইনের ডিভাইস।",
            "आपका पासवर्ड और साइन इन के डिवाइस।",
          )}
        </p>
      </header>
      <SecuritySettings />
      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t("Sign out", "সাইন আউট", "साइन आउट")}</CardTitle>
            <CardDescription>
              {t(
                "Signs you out on this device. Your saved details stay.",
                "এই ডিভাইস থেকে সাইন আউট হবে। আপনার সেভ করা তথ্য থাকবে।",
                "इस डिवाइस से साइन आउट होगा। आपकी सहेजी जानकारी रहेगी।",
              )}
            </CardDescription>
          </div>
        </CardHeader>
        <CardFooter className="justify-end">
          <Button
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={() => signOut({ redirectTo: "/" })}
          >
            <LogOut className="size-4" />
            {t("Sign out", "সাইন আউট", "साइन आउट")}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
