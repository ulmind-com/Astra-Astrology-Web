"use client";

import { useCursorList } from "@/hooks/use-cursor-list";
import { purohitApi, type PujaBookingData } from "@/lib/api";

/** The purohit's bookings, newest first. Live events and the ring refresh the same key. */
export function usePujaBookings() {
  return useCursorList<PujaBookingData>({
    queryKey: ["purohit", "me", "bookings"],
    fetchPage: (cursor) => purohitApi.getMyPurohitBookingsPage(cursor),
    getId: (booking) => booking.id,
    refetchInterval: 30_000,
  });
}
