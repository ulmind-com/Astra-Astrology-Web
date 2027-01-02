"use client";

import { AppointmentReminder } from "@/components/partner/live/appointment-reminder";
import { IncomingConsultation } from "@/components/partner/live/incoming-consultation";
import { IncomingPuja } from "@/components/partner/live/incoming-puja";
import type { PartnerRole } from "@/lib/partner";

export default function PartnerLive({ role, userId }: { role: PartnerRole; userId: string }) {
  if (role === "purohit") return <IncomingPuja />;
  return (
    <>
      <IncomingConsultation userId={userId} />
      <AppointmentReminder />
    </>
  );
}
