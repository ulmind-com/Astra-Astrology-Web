"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

/** Redirects legacy /reports to the Personalised PDF Reports section inside /shop. */
export default function LegacyReportsRedirect() {
  const router = useRouter();
  React.useEffect(() => {
    router.replace("/shop#pdf-reports");
  }, [router]);
  return null;
}
