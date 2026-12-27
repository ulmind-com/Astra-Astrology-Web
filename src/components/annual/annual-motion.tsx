"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

export function AnimatedGauge({
  value,
  color,
  format,
  size = 136,
}: {
  value: number;
  color: string;
  format: (n: number) => string;
  size?: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = React.useState(reduced ? value : 0);

  const stroke = 11;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const targetOffset = circ * (1 - clamped / 100);

  React.useEffect(() => {
    if (!inView || reduced) return;
    let raf = 0;
    const start = performance.now();
    const duration = 900;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * clamped));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [clamped, inView, reduced]);

  return (
    <div
      ref={ref}
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(217,123,11,0.14)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: reduced ? targetOffset : circ }}
          animate={{ strokeDashoffset: inView ? targetOffset : circ }}
          transition={{ duration: reduced ? 0 : 0.95, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-cinzel text-2xl sm:text-3xl font-black text-stone-900 tabular-nums">
          {format(reduced ? clamped : display)}
        </span>
      </div>
    </div>
  );
}

export function AnimatedBar({
  value,
  max = 100,
  color = "#d97b0b",
  height = 7,
  delay = 0,
  className = "",
}: {
  value: number;
  max?: number;
  color?: string;
  height?: number;
  delay?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const reduced = useReducedMotion();
  const pct = Math.max(0, Math.min(100, (value / max) * 100));

  return (
    <div
      ref={ref}
      className={`w-full overflow-hidden rounded-full bg-stone-200/75 ${className}`}
      style={{ height }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: reduced ? `${pct}%` : "0%" }}
        animate={{ width: inView ? `${pct}%` : "0%" }}
        transition={{
          duration: reduced ? 0 : 0.72,
          delay: reduced ? 0 : delay / 1000,
          ease: [0.22, 1, 0.36, 1],
        }}
      />
    </div>
  );
}

export function SignOrbitMedallion({
  size = 66,
  turnSeconds = 14,
  children,
}: {
  size?: number;
  turnSeconds?: number;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const r = size / 2 - 3;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <motion.svg
        width={size}
        height={size}
        className="pointer-events-none absolute inset-0"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: turnSeconds, repeat: Infinity, ease: "linear" }}
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="#f8c76b"
          strokeOpacity={0.45}
          strokeWidth={1}
          strokeDasharray="1.5 5"
          fill="none"
        />
        <circle cx={size / 2} cy={3} r={6} fill="#f8c76b" opacity={0.25} />
        <circle cx={size / 2} cy={3} r={2.5} fill="#fff6dc" />
      </motion.svg>
      {children}
    </div>
  );
}

export function NowDot({ size = 8, color = "#f39419" }: { size?: number; color?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: size * 2, height: size * 2 }}>
      {!reduced && (
        <motion.span
          className="absolute rounded-full"
          style={{ width: size * 2, height: size * 2, backgroundColor: color }}
          animate={{ scale: [0.7, 1.45, 0.7], opacity: [0.45, 0.05, 0.45] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <span
        className="relative rounded-full"
        style={{ width: size, height: size, backgroundColor: color }}
      />
    </span>
  );
}
