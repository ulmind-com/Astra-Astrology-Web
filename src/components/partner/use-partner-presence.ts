"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";

import { astrologerApi, purohitApi } from "@/lib/api";
import type { PartnerRole } from "@/lib/partner";
import { useRealtime } from "@/providers/realtime-provider";
import type { AvailabilityUpdate } from "@/types";

export const ASTROLOGER_ME_KEY = ["astrologer", "me"] as const;
export const PUROHIT_ME_KEY = ["purohit", "me", "profile"] as const;

export function useMyAstrologerProfile(enabled = true) {
  return useQuery({ queryKey: ASTROLOGER_ME_KEY, queryFn: astrologerApi.me, enabled });
}

export function useMyPurohitProfile(enabled = true) {
  return useQuery({ queryKey: PUROHIT_ME_KEY, queryFn: purohitApi.getMyProfile, enabled });
}

export function useAstrologerAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (next: AvailabilityUpdate) => astrologerApi.setAvailability(next),
    onSuccess: (updated) => queryClient.setQueryData(ASTROLOGER_ME_KEY, updated),
  });
}

/** The one "taking clients now" switch, whichever kind of partner is signed in. */
export function usePartnerPresence(role: PartnerRole) {
  const queryClient = useQueryClient();
  const astrologer = useMyAstrologerProfile(role === "astrologer");
  const purohit = useMyPurohitProfile(role === "purohit");

  // The live connection is what puts them online, and it opens after the first load.
  const { connected } = useRealtime();
  React.useEffect(() => {
    if (!connected) return;
    void queryClient.invalidateQueries({
      queryKey: role === "astrologer" ? ASTROLOGER_ME_KEY : PUROHIT_ME_KEY,
    });
  }, [connected, role, queryClient]);

  const change = useMutation({
    mutationFn: async (online: boolean) => {
      if (role === "astrologer") {
        queryClient.setQueryData(
          ASTROLOGER_ME_KEY,
          await astrologerApi.setAvailability({ is_online: online }),
        );
      } else {
        queryClient.setQueryData(
          PUROHIT_ME_KEY,
          await purohitApi.updateMyAvailability({ is_online: online }),
        );
      }
    },
  });

  return {
    online:
      role === "astrologer" ? astrologer.data?.availability.is_online : purohit.data?.is_online,
    photo: role === "astrologer" ? astrologer.data?.profile_image_url : purohit.data?.avatar_url,
    name: role === "astrologer" ? astrologer.data?.display_name : purohit.data?.display_name,
    change,
  };
}
