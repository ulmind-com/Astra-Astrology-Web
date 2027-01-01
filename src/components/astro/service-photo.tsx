"use client";

import type { LucideIcon } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/** Every service that has a photo in /public/images/services. */
export type ServicePhotoKey =
  | "ai_astrologer"
  | "chat"
  | "courses"
  | "dasha"
  | "face"
  | "festivals"
  | "gochar"
  | "horoscope"
  | "kp"
  | "kundli"
  | "lal_kitab"
  | "love"
  | "matching"
  | "muhurat"
  | "nakshatra"
  | "numerology"
  | "palm"
  | "panchang"
  | "purohits"
  | "rashi"
  | "remedies"
  | "shop"
  | "spirituality"
  | "talk"
  | "tarot"
  | "vastu"
  | "verify";

/** Pixel widths of the small and the large file in each folder of /public/images. */
const WIDTHS = { services: [160, 384], readings: [240, 480] } as const;

/**
 * The photo that stands for a service. It fills its box, so size and round it with `className`.
 * Decorative: the service's name is always written next to it. If the file cannot be loaded,
 * the line icon is drawn instead.
 */
export function ServicePhoto({
  service,
  set = "services",
  fallback: Fallback,
  sizes,
  className,
}: {
  service: ServicePhotoKey;
  /** "services" are small menu photos; "readings" are the larger cream pictures of the home page. */
  set?: keyof typeof WIDTHS;
  fallback: LucideIcon;
  /** Drawn width, so the browser can pick the small or the large file. */
  sizes: string;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);
  const file = `/images/${set}/${service}`;
  const [small, large] = WIDTHS[set];

  return (
    <span
      aria-hidden="true"
      className={cn("relative flex items-center justify-center overflow-hidden bg-[#f3e4d0] text-[#8a4b06]", className)}
    >
      {failed ? (
        <Fallback className="size-[45%] stroke-[1.9]" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`${file}.webp`}
          srcSet={`${file}-sm.webp ${small}w, ${file}.webp ${large}w`}
          sizes={sizes}
          alt=""
          width={large}
          height={large}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className="size-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.07]"
        />
      )}
    </span>
  );
}
