"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

/** Redirects legacy /reports/my to Saved Reports in User Profile (/account/reports). */
export default function LegacyMyReportsRedirect() {
  const router = useRouter();
  React.useEffect(() => {
    router.replace("/account/reports");
  }, [router]);
  return null;
}
