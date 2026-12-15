"use client";

import { useParams } from "next/navigation";

import { ReportProductView } from "@/components/reports/report-product-view";

export default function ShopReportProductPage() {
  const params = useParams<{ slug: string }>();
  return <ReportProductView slug={String(params.slug ?? "")} />;
}
