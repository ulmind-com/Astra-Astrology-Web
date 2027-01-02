"use client";

import dynamic from "next/dynamic";

import { isPartnerRole } from "@/lib/partner";
import { useAuth } from "@/providers/auth-provider";

const PartnerLive = dynamic(() => import("@/components/partner/live/partner-live"), { ssr: false });

/**
 * Rings for astrologers and purohits wherever they are on the website.
 *
 * They are shown as online on any page, so a request has to reach them on any page. The
 * code is only downloaded for those two accounts.
 */
export function PartnerLiveLoader() {
  const { user } = useAuth();
  return user && isPartnerRole(user.role) ? (
    <PartnerLive role={user.role} userId={user.id} />
  ) : null;
}
