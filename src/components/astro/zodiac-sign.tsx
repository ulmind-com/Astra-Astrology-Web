import { cn } from "@/lib/utils";

import { signIndexOf, ZODIAC_MEDALLIONS } from "@/components/annual/planet-art";

/** A sign as a 0-based index (Aries = 0) or a name in English, Sanskrit, Bengali or Hindi. */
export type SignRef = number | string | null | undefined;

const artFor = (sign: SignRef) => {
  const index = typeof sign === "number" ? sign : signIndexOf(sign);
  return index != null && Number.isInteger(index) ? (ZODIAC_MEDALLIONS[index] ?? null) : null;
};

/**
 * The illustrated zodiac sign on its white rounded tile. Size it with a `size-*` class.
 * Draws nothing for an unknown sign, so a wrong picture is never shown.
 */
export function ZodiacSign({
  sign,
  alt = "",
  className,
}: {
  sign: SignRef;
  /** Leave empty when the sign's name is written next to the picture. */
  alt?: string;
  className?: string;
}) {
  const art = artFor(sign);
  if (!art) return null;

  return (
    <span
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[26%] border border-amber-200/90 bg-white shadow-xs",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={art.icon}
        alt={alt}
        width={384}
        height={384}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="size-[90%] object-contain"
      />
    </span>
  );
}

/** The same tile inside an SVG chart, centred on x/y. */
export function ZodiacSignSvg({ sign, x, y, size }: { sign: SignRef; x: number; y: number; size: number }) {
  const art = artFor(sign);
  if (!art) return null;
  const inner = size * 0.9;

  return (
    <g aria-hidden="true">
      <rect
        x={x - size / 2}
        y={y - size / 2}
        width={size}
        height={size}
        rx={size * 0.26}
        fill="#fff"
        stroke="#f2d9a6"
        strokeWidth={1}
      />
      <image href={art.icon} x={x - inner / 2} y={y - inner / 2} width={inner} height={inner} />
    </g>
  );
}
