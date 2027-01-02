import type { Metadata } from "next";

import { PartnerGate } from "@/components/partner/partner-gate";

export const metadata: Metadata = {
  title: "Partner Portal",
  robots: { index: false, follow: false },
};

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return <PartnerGate>{children}</PartnerGate>;
}
