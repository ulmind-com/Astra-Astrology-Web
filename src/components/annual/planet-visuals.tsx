"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, MoveHorizontal } from "lucide-react";
import { PLANET_ART, PLANET_IDS, type PlanetId } from "./planet-art";

/* -------------------------------------------------------------------------- */
/* Sky Tokens & Deterministic Starfield                                       */
/* -------------------------------------------------------------------------- */

export const SKY = {
  top: "#05060f",
  mid: "#0a0d20",
  low: "#120f24",
  ink: "#ffffff",
  soft: "rgba(255,255,255,0.78)",
  line: "rgba(255,255,255,0.16)",
  glass: "rgba(255,255,255,0.10)",
  gold: "#f8c76b",
} as const;

const spread = (i: number, k: number) => {
  const v = Math.sin(i * k) * 43758.5453;
  return v - Math.floor(v);
};

const HERO_STARS = Array.from({ length: 74 }, (_, i) => ({
  x: spread(i + 1, 12.9898) * 100,
  y: spread(i + 1, 78.233) * 100,
  r: 0.45 + spread(i + 1, 39.425) * 0.95,
  o: 0.25 + spread(i + 1, 93.989) * 0.65,
}));

const HERO_TWINKLES = Array.from({ length: 8 }, (_, i) => ({
  x: 6 + spread(i + 3, 27.17) * 88,
  y: 6 + spread(i + 3, 61.41) * 56,
  size: 2.5 + (i % 3),
  delay: i * 0.55,
}));

const SCENE_STARS = Array.from({ length: 28 }, (_, i) => ({
  x: spread(i + 5, 12.9898) * 100,
  y: spread(i + 5, 78.233) * 100,
  r: 0.5 + spread(i + 5, 39.425) * 0.95,
  o: 0.25 + spread(i + 5, 93.989) * 0.6,
}));

/* -------------------------------------------------------------------------- */
/* Planet Picture & Port                                                      */
/* -------------------------------------------------------------------------- */

export function PlanetPicture({
  planet,
  x,
  y,
  r,
  className = "",
}: {
  planet: PlanetId;
  x: number;
  y: number;
  r: number;
  className?: string;
}) {
  const { image, disc } = PLANET_ART[planet];
  const size = r / disc;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image}
      alt=""
      aria-hidden
      draggable={false}
      className={`pointer-events-none select-none object-contain ${className}`}
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        maxWidth: "none",
      }}
    />
  );
}

export function PlanetPort({ planet, size = 48 }: { planet: PlanetId; size?: number }) {
  const { tint } = PLANET_ART[planet];
  const fill = planet === "saturn" ? 0.21 : planet === "sun" || planet === "rahu" ? 0.29 : 0.37;
  return (
    <div
      aria-hidden
      className="relative shrink-0 overflow-hidden rounded-full bg-[#090b18] border"
      style={{
        width: size,
        height: size,
        borderColor: tint,
        boxShadow: `0 0 ${Math.round(size / 4)}px ${tint}55`,
      }}
    >
      <PlanetPicture planet={planet} x={size / 2} y={size / 2} r={size * fill} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Interactive 3D WebGL Planet Canvas (reuses /planets/planet.html)           */
/* -------------------------------------------------------------------------- */

type PlanetOrder =
  | { type: "show"; planet: PlanetId; x: number; y: number; r: number }
  | { type: "play"; on: boolean }
  | { type: "drag"; dx: number }
  | { type: "spin"; v: number }
  | { type: "lean"; x: number; y: number };

export function InteractivePlanetStage({
  planet,
  width,
  height,
  x,
  y,
  r,
  active = true,
  onDragged,
}: {
  planet: PlanetId;
  width: number;
  height: number;
  x: number;
  y: number;
  r: number;
  active?: boolean;
  onDragged?: () => void;
}) {
  const frameRef = React.useRef<HTMLIFrameElement>(null);
  const reduced = useReducedMotion();
  const [ready, setReady] = React.useState(false);
  const [shownPlanet, setShownPlanet] = React.useState<PlanetId | null>(null);
  const [failed, setFailed] = React.useState(false);
  const dragState = React.useRef<{ down: boolean; lastX: number; lastT: number; vx: number }>({
    down: false,
    lastX: 0,
    lastT: 0,
    vx: 0,
  });

  const send = React.useCallback((order: PlanetOrder) => {
    try {
      frameRef.current?.contentWindow?.postMessage(order, window.location.origin);
    } catch {
      // Ignore postMessage failure before frame origin is ready
    }
  }, []);

  React.useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow || e.origin !== window.location.origin) return;
      if (typeof e.data !== "string") return;
      try {
        const msg = JSON.parse(e.data) as { source?: string; type?: string; planet?: PlanetId };
        if (msg?.source !== "dl-planet") return;
        if (msg.type === "ready") setReady(true);
        else if (msg.type === "shown" && msg.planet) setShownPlanet(msg.planet);
        else if (msg.type === "error") setFailed(true);
      } catch {
        // Ignore malformed event
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  React.useEffect(() => {
    if (!ready || width <= 0 || height <= 0 || reduced || failed) return;
    send({ type: "show", planet, x, y, r });
  }, [failed, height, planet, r, ready, reduced, send, width, x, y]);

  React.useEffect(() => {
    if (!ready || reduced || failed) return;
    send({ type: "play", on: active });
  }, [active, failed, ready, reduced, send]);

  const showStill = Boolean(reduced) || failed || shownPlanet !== planet;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ready || reduced || failed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = { down: true, lastX: e.clientX, lastT: performance.now(), vx: 0 };
    onDragged?.();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ready || reduced || failed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const lx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ly = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      send({ type: "lean", x: lx, y: ly });
    }
    if (!dragState.current.down) return;
    const now = performance.now();
    const dx = e.clientX - dragState.current.lastX;
    const dt = Math.max(8, now - dragState.current.lastT);
    dragState.current.vx = (dx / dt) * 1000;
    dragState.current.lastX = e.clientX;
    dragState.current.lastT = now;
    send({ type: "drag", dx });
  };

  const handlePointerUp = () => {
    if (!dragState.current.down) return;
    dragState.current.down = false;
    if (Math.abs(dragState.current.vx) > 25) {
      send({ type: "spin", v: dragState.current.vx });
    }
  };

  return (
    <div
      className="relative h-full w-full select-none touch-pan-y cursor-grab active:cursor-grabbing"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={() => {
        if (!dragState.current.down) send({ type: "lean", x: 0, y: 0 });
      }}
    >
      {showStill && width > 0 && height > 0 && (
        <div className="pointer-events-none absolute inset-0 transition-opacity duration-500">
          <PlanetPicture planet={planet} x={x} y={y} r={r} />
        </div>
      )}
      {!reduced && !failed && (
        <iframe
          ref={frameRef}
          src="/planets/planet.html"
          title="3D Planetary Horizon"
          aria-hidden
          tabIndex={-1}
          className="pointer-events-none h-full w-full border-0 bg-transparent"
          style={{ colorScheme: "light" }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Cosmic PlanetHero (shared between Form and Result views)                   */
/* -------------------------------------------------------------------------- */

function globeRadius(planet: PlanetId, width: number): number {
  const wide = Math.min(Math.max(width, 340), 540);
  if (planet === "saturn") return wide * 0.34;
  if (planet === "sun" || planet === "rahu") return wide * 0.44;
  return wide * 0.56;
}

export function PlanetHero({
  planet,
  second,
  hint,
  readMoreLabel,
  onReadMore,
  children,
}: {
  planet: PlanetId;
  second?: PlanetId | null;
  hint: string;
  readMoreLabel?: string;
  onReadMore?: () => void;
  children: React.ReactNode;
}) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [inView, setInView] = React.useState(true);
  const [dragged, setDragged] = React.useState(false);
  const reduced = useReducedMotion();

  const { tint } = PLANET_ART[planet];

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: Math.round(el.clientWidth), h: Math.round(el.clientHeight) });
    });
    ro.observe(el);
    setSize({ w: Math.round(el.clientWidth), h: Math.round(el.clientHeight) });

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(el);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const visibleHorizon = Math.min(310, Math.max(210, size.w * 0.34));
  const r = globeRadius(planet, size.w);
  const centerX = size.w / 2;
  const centerY = size.h - visibleHorizon + 14 + r;

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden text-white"
      style={{
        background: `linear-gradient(180deg, ${SKY.top} 0%, ${SKY.mid} 55%, ${SKY.low} 100%)`,
      }}
    >
      {/* Nebula Glow + Static Starfield + Animated Twinkles + Shooting Star */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div
          className="absolute inset-x-0 bottom-0 h-[82%] transition-all duration-700"
          style={{
            background: `radial-gradient(ellipse 75% 60% at 50% 68%, ${tint}40 0%, ${tint}14 48%, transparent 78%)`,
          }}
        />
        <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
          {HERO_STARS.map((s, idx) => (
            <circle key={idx} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#fff" opacity={s.o} />
          ))}
        </svg>

        {!reduced &&
          HERO_TWINKLES.map((t, idx) => (
            <motion.span
              key={idx}
              className="absolute rounded-full bg-white"
              style={{ left: `${t.x}%`, top: `${t.y}%`, width: t.size, height: t.size }}
              animate={{ opacity: [0.22, 1, 0.22], scale: [0.7, 1.25, 0.7] }}
              transition={{ duration: 2.1, delay: t.delay, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}

        {!reduced && (
          <motion.div
            className="absolute left-0 top-10 h-[1.5px] w-28 rounded-full"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.92))",
              rotate: "15deg",
            }}
            animate={{
              x: [-140, Math.max(900, size.w + 200)],
              y: [0, 160],
              opacity: [0, 0.95, 0],
            }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              repeatDelay: 7.5,
              ease: "linear",
            }}
          />
        )}
      </div>

      {/* Floating Corner Secondary Planet */}
      {second && (
        <motion.div
          key={second}
          aria-hidden
          initial={reduced ? undefined : { opacity: 0, scale: 0.6 }}
          animate={
            reduced
              ? undefined
              : {
                  opacity: 1,
                  scale: 1,
                  y: [-5, 5, -5],
                  x: [0, -5, 0],
                  rotate: [-2.5, 2.5, -2.5],
                }
          }
          transition={{
            opacity: { duration: 0.9, delay: 0.5 },
            scale: { duration: 1.0, delay: 0.5, ease: [0.22, 1, 0.36, 1] },
            y: { duration: 5.2, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 5.2, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: 5.2, repeat: Infinity, ease: "easeInOut" },
          }}
          className="pointer-events-none absolute right-2 top-3 sm:right-8 sm:top-6 h-44 w-44"
        >
          <PlanetPicture
            planet={second}
            x={96}
            y={76}
            r={second === "saturn" ? 30 : second === "sun" || second === "rahu" ? 42 : 46}
          />
        </motion.div>
      )}

      {/* Interactive 3D Planet Horizon Canvas */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {size.w > 0 && size.h > 0 && (
          <div className="pointer-events-auto h-full w-full">
            <InteractivePlanetStage
              planet={planet}
              width={size.w}
              height={size.h}
              x={centerX}
              y={centerY}
              r={r}
              active={inView}
              onDragged={() => setDragged(true)}
            />
          </div>
        )}
      </div>

      {/* Foreground Typography & Content */}
      <div className="relative z-20 mx-auto max-w-4xl px-4 sm:px-6 pt-8 sm:pt-12 pointer-events-none">
        <div className="pointer-events-auto">{children}</div>

        {/* Lower Planet Horizon Interaction Window */}
        <div
          className="relative flex flex-col items-center justify-end pb-11"
          style={{ height: Math.max(195, visibleHorizon) }}
        >
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3">
            {!reduced && !dragged && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5, duration: 0.5 }}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#05060f]/75 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md"
              >
                <motion.span
                  animate={{ x: [-3, 3, -3] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <MoveHorizontal className="size-3.5 text-[#f8c76b]" />
                </motion.span>
                <span>{hint}</span>
              </motion.div>
            )}

            {readMoreLabel && onReadMore && (
              <button
                type="button"
                onClick={onReadMore}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-white/15 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-white/25 cursor-pointer"
              >
                <span>{readMoreLabel}</span>
                <motion.span
                  animate={reduced ? undefined : { y: [0, 3, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <ChevronDown className="size-3.5" />
                </motion.span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Seamless Curved Transition into Warm DivinLink Cream Surface */}
      <div
        className="pointer-events-none relative z-20 -mt-7 h-7 w-full rounded-t-[28px] bg-[#fff8f3]"
        aria-hidden
      />
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* PlanetScene: Compact Cosmic Card Scene with Orbiting Satellite             */
/* -------------------------------------------------------------------------- */

export function PlanetScene({
  planet,
  minHeight = 148,
  children,
}: {
  planet: PlanetId;
  minHeight?: number;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const tint = PLANET_ART[planet].tint;
  const r = planet === "saturn" ? 38 : planet === "sun" || planet === "rahu" ? 50 : 62;

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#05060f] via-[#0d1026] to-[#17112a] text-white"
      style={{ minHeight }}
    >
      {/* Background Stars */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        {SCENE_STARS.map((s, idx) => (
          <circle key={idx} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#fff" opacity={s.o} />
        ))}
      </svg>

      {/* Right-aligned Planet Globe + Inclined Halo Ellipse */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-36 w-44 sm:right-6"
        initial={reduced ? undefined : { opacity: 0, x: 40, scale: 0.72 }}
        whileInView={reduced ? undefined : { opacity: 1, x: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="relative h-full w-full"
          animate={reduced ? undefined : { y: [-3, 3, -3] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 176 144">
            <circle cx={106} cy={72} r={r * 1.35} fill={tint} opacity={0.08} />
            <circle cx={106} cy={72} r={r * 1.12} fill={tint} opacity={0.12} />
            <ellipse
              cx={106}
              cy={72}
              rx={r * 1.45}
              ry={r * 0.44}
              stroke={tint}
              strokeOpacity={0.55}
              strokeWidth={1}
              fill="none"
              transform="rotate(-18 106 72)"
            />
          </svg>
          <PlanetPicture planet={planet} x={106} y={72} r={r} />
          {!reduced && (
            <motion.span
              className="absolute h-2.5 w-2.5 rounded-full bg-[#fff8e6]"
              style={{
                left: 106,
                top: 72,
                boxShadow: `0 0 12px 3px ${tint}`,
              }}
              animate={{
                x: [r * 1.35, 0, -r * 1.35, 0, r * 1.35],
                y: [-r * 0.42, -r * 0.14, r * 0.42, r * 0.14, -r * 0.42],
                scale: [0.85, 1.15, 0.85, 0.7, 0.85],
              }}
              transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
            />
          )}
        </motion.div>
      </motion.div>

      {/* Left Scrim so Text Stays Effortlessly Readable */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(90deg, rgba(5,6,15,0.92) 38%, rgba(5,6,15,0.35) 72%, rgba(5,6,15,0.0) 100%)",
        }}
      />

      <div className="relative z-10 p-5 pr-36 sm:p-6 sm:pr-48">{children}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* OrbitLoaderModal: Revolving Solar System Overlay During Calculation        */
/* -------------------------------------------------------------------------- */

const ORBIT_BODIES: { id: PlanetId; far: number; size: number; dur: number }[] = [
  { id: "mercury", far: 48, size: 16, dur: 3.2 },
  { id: "venus", far: 70, size: 20, dur: 4.6 },
  { id: "moon", far: 92, size: 19, dur: 6.2 },
  { id: "mars", far: 112, size: 20, dur: 8.2 },
  { id: "jupiter", far: 134, size: 30, dur: 11.0 },
  { id: "saturn", far: 154, size: 28, dur: 14.5 },
];

export function OrbitLoaderModal({
  open,
  title,
  subtitle,
  steps,
}: {
  open: boolean;
  title: string;
  subtitle: string;
  steps: string[];
}) {
  if (!open) return null;
  return <OrbitLoaderDialog title={title} subtitle={subtitle} steps={steps} />;
}

function OrbitLoaderDialog({
  title,
  subtitle,
  steps,
}: {
  title: string;
  subtitle: string;
  steps: string[];
}) {
  const [stepIndex, setStepIndex] = React.useState(0);
  const reduced = useReducedMotion();

  React.useEffect(() => {
    const id = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % Math.max(1, steps.length));
    }, 1500);
    return () => clearInterval(id);
  }, [steps.length]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05060f]/82 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl border border-amber-400/25 bg-gradient-to-b from-[#0b0e23] to-[#060711] p-6 sm:p-8 text-center text-white shadow-2xl">
        {/* Solar System Stage */}
        <div className="relative mx-auto mb-5 h-[220px] w-[320px] max-w-full overflow-hidden" aria-hidden>
          <svg viewBox="0 0 320 220" className="h-full w-full">
            {ORBIT_BODIES.map((b) => (
              <ellipse
                key={b.id}
                cx={160}
                cy={110}
                rx={b.far}
                ry={b.far * 0.42}
                stroke="#e8c877"
                strokeOpacity={0.25}
                strokeWidth={1}
                fill="none"
              />
            ))}
          </svg>

          {/* Pulsing Sun Center */}
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-16 w-16"
            animate={reduced ? undefined : { scale: [0.95, 1.07, 0.95] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PLANET_ART.sun.image} alt="" className="h-full w-full object-contain" />
          </motion.div>

          {/* Orbiting Planets */}
          {ORBIT_BODIES.map((b, i) => {
            const angles = [0, 60, 120, 180, 240, 300, 360].map((deg) => ((deg + i * 53) * Math.PI) / 180);
            const xs = angles.map((a) => Math.cos(a) * b.far);
            const ys = angles.map((a) => Math.sin(a) * b.far * 0.42);
            const scales = angles.map((a) => 0.85 + Math.sin(a) * 0.25);
            return (
              <motion.div
                key={b.id}
                className="absolute left-1/2 top-1/2"
                style={{
                  width: b.size,
                  height: b.size,
                  marginLeft: -b.size / 2,
                  marginTop: -b.size / 2,
                }}
                animate={reduced ? { x: xs[0], y: ys[0] } : { x: xs, y: ys, scale: scales }}
                transition={{ duration: b.dur, repeat: Infinity, ease: "linear" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={PLANET_ART[b.id].image} alt="" className="h-full w-full object-contain" />
              </motion.div>
            );
          })}
        </div>

        <h3 className="font-cinzel text-xl font-bold text-amber-100">{title}</h3>
        <p className="mt-1 text-xs font-medium text-amber-300/80">{subtitle}</p>

        <div className="mt-4 space-y-1.5 text-left">
          {steps.map((step, idx) => {
            const active = idx === stepIndex;
            const done = idx < stepIndex;
            return (
              <div
                key={step}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition-all ${
                  active
                    ? "bg-amber-400/15 text-amber-100 font-semibold border border-amber-400/30"
                    : done
                      ? "text-emerald-300/85"
                      : "text-white/45"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    active ? "bg-amber-400 animate-pulse" : done ? "bg-emerald-400" : "bg-white/25"
                  }`}
                />
                <span>{step}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export { PLANET_IDS };
