"use client";

import { useParams, useRouter } from "next/navigation";
import * as React from "react";

/** Redirects legacy /reports/[slug] to /shop/reports/[slug]. */
export default function LegacyReportSlugRedirect() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const slug = String(params.slug ?? "");
  React.useEffect(() => {
    const qs = typeof window !== "undefined" ? window.location.search : "";
    router.replace(slug ? `/shop/reports/${slug}${qs}` : "/shop#pdf-reports");
  }, [router, slug]);
  return null;
}
