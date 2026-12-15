"use client";

import { useParams, useRouter } from "next/navigation";
import * as React from "react";

/** Redirects legacy /reports/orders/[id] to Saved Reports in User Profile (/account/reports/[id]). */
export default function LegacyReportOrderRedirect() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = String(params.id ?? "");
  React.useEffect(() => {
    router.replace(id ? `/account/reports/${id}` : "/account/reports");
  }, [router, id]);
  return null;
}
