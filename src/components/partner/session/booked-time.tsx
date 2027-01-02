"use client";

import { Clock } from "lucide-react";

import { usePick } from "@/lib/pick-language";
import { cn } from "@/lib/utils";
import { formatDuration } from "@/types";

/** How much of the booked time is left. The client's coins are not the astrologer's to see. */
export function BookedTime({
  bookedMinutes,
  elapsedSeconds,
  onDark = false,
}: {
  bookedMinutes: number;
  elapsedSeconds: number;
  onDark?: boolean;
}) {
  const { t } = usePick();
  const left = Math.max(0, bookedMinutes * 60 - elapsedSeconds);
  const ending = left <= 120;
  return (
    <div
      role="timer"
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm",
        ending
          ? "bg-danger-surface text-danger"
          : onDark
            ? "bg-white/10 text-white"
            : "bg-surface-muted text-foreground",
      )}
    >
      <span className="flex items-center gap-2">
        <Clock className="size-4" />
        {t("Booked", "বুক করা", "बुक किया")}: {bookedMinutes} {t("min", "মিনিট", "मिनट")}
      </span>
      <b className="tabular-nums">
        {t("Left", "বাকি", "बाकी")}: {formatDuration(left)}
      </b>
    </div>
  );
}
