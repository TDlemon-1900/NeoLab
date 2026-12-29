"use client";

import { animate, AnimatePresence, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { IconCheck, IconSearch } from "@tabler/icons-react";
import { usePlayOnce } from "@/components/ai-visibility-landing-page/faux";
import { EngineTile, type Engine } from "@/components/ai-visibility-landing-page/logos";
import { EASE_OUT, PillButton, SIGNUP_HREF } from "@/components/ai-visibility-landing-page/ui";

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const iso = (x: number, y: number, z: number): [number, number] => [(x - y) * COS, (x + y) * SIN - z];
const pts = (...points: [number, number][]) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

const HEIGHT = 44;
const VB = { x: -470, y: -350, w: 750, h: 540 };

const VB_NARROW = { x: -285, y: -300, w: 570, h: 480 };
const LABEL_X = -318;

const TIERS = [
  { half: 112, title: "Indexed", body: "Search engines can find and read your pages." },
  { half: 112, title: "Mentioned", body: "AI answers say your name when buyers ask." },
  { half: 112, title: "Cited", body: "Assistants link your pages as their source." },
  { half: 112, title: "Named first", body: "AI recommends you before anyone else." },
];

const INK = "currentColor";

function Tier({ index, level, ids }: { index: number; level: MotionValue<number>; ids: Record<string, string> }) {
  const a = TIERS[index].half;
  const z0 = index * HEIGHT;
  const z1 = z0 + HEIGHT;
  const P = {
    b0: iso(-a, -a, z0), b1: iso(a, -a, z0), b2: iso(a, a, z0), b3: iso(-a, a, z0),
    t0: iso(-a, -a, z1), t1: iso(a, -a, z1), t2: iso(a, a, z1), t3: iso(-a, a, z1),
  };
  const solid: [keyof typeof P, keyof typeof P][] = [
    ["t0", "t1"], ["t1", "t2"], ["t2", "t3"], ["t3", "t0"],
    ["t1", "b1"], ["t2", "b2"], ["t3", "b3"],
    ["b1", "b2"], ["b2", "b3"],
  ];
  const hidden: [keyof typeof P, keyof typeof P][] = [["b0", "b1"], ["b0", "b3"], ["b0", "t0"]];

  const zAt = (l: number) => z0 + HEIGHT * l;
  const left = useTransform(level, (l) => pts(iso(-a, a, z0), iso(a, a, z0), iso(a, a, zAt(l)), iso(-a, a, zAt(l))));
  const right = useTransform(level, (l) => pts(iso(a, a, z0), iso(a, -a, z0), iso(a, -a, zAt(l)), iso(a, a, zAt(l))));
  const surface = useTransform(level, (l) =>
    pts(iso(-a, -a, zAt(l)), iso(a, -a, zAt(l)), iso(a, a, zAt(l)), iso(-a, a, zAt(l))),
  );
  const rimLeft = useTransform(level, (l) => pts(iso(-a, a, zAt(l)), iso(a, a, zAt(l))));
  const rimRight = useTransform(level, (l) => pts(iso(a, a, zAt(l)), iso(a, -a, zAt(l))));
  const corner = useTransform(level, (l) => pts(iso(a, a, z0), iso(a, a, zAt(l))));
  const fillOpacity = useTransform(level, [0, 0.04], [0, 1]);
  const markInk = useTransform(level, [0.75, 1], [1, 0]);
  const markWhite = useTransform(level, [0.75, 1], [0, 1]);
  const nodes = useTransform(level, [0.6, 1], [1, 0]);

  return (
    <g>
      <polygon points={pts(P.t0, P.t1, P.t2, P.t3)} fill={INK} fillOpacity={0} />
      <polygon points={pts(P.b3, P.b2, P.t2, P.t3)} fill={INK} fillOpacity={0} />
      <polygon points={pts(P.b2, P.b1, P.t1, P.t2)} fill={INK} fillOpacity={0} />
      {hidden.map(([from, to]) => (
        <line
          key={from + to}
          x1={P[from][0]} y1={P[from][1]} x2={P[to][0]} y2={P[to][1]}
          stroke={INK} strokeOpacity={0.32} strokeWidth={1} strokeDasharray="3 4"
        />
      ))}
      {solid.map(([from, to]) => (
        <line
          key={from + to}
          x1={P[from][0]} y1={P[from][1]} x2={P[to][0]} y2={P[to][1]}
          stroke={INK} strokeWidth={1.1} strokeLinecap="round"
        />
      ))}

      <motion.g style={{ opacity: fillOpacity }}>
        <motion.polygon points={left} fill={`url(#${ids.left})`} />
        <motion.polygon points={right} fill={`url(#${ids.right})`} />
        <motion.polygon points={surface} fill={`url(#${ids.top})`} />
        <motion.polygon points={surface} fill={`url(#${ids.sheen})`} />

        <motion.polyline points={rimLeft} fill="none" stroke="white" strokeOpacity={0.32} strokeWidth={1} />
        <motion.polyline points={rimRight} fill="none" stroke="white" strokeOpacity={0.14} strokeWidth={1} />
        <motion.polyline points={corner} fill="none" stroke="white" strokeOpacity={0.1} strokeWidth={1} />
      </motion.g>

      <motion.g style={{ opacity: nodes }}>
        {(["t0", "t1", "t2", "t3"] as const).map((c) => (
          <circle key={c} cx={P[c][0]} cy={P[c][1]} r={2.4} style={{ fill: "var(--paper)" }} stroke={INK} strokeWidth={1.1} />
        ))}
      </motion.g>
      {index === TIERS.length - 1 && (

        <g transform={`matrix(${COS} ${SIN} ${-COS} ${SIN} 0 ${-z1})`}>
          <g transform="translate(-38 -38) scale(3.2)">
            <motion.g style={{ opacity: markInk }}>
              <path d="M17.66 6.34A8 8 0 1 0 17.66 17.66" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
              <circle cx="19.75" cy="12" r="1.8" fill={INK} />
            </motion.g>
            <motion.g style={{ opacity: markWhite }}>
              <path d="M17.66 6.34A8 8 0 1 0 17.66 17.66" fill="none" stroke="white" strokeWidth={2.2} strokeLinecap="round" />
              <circle cx="19.75" cy="12" r="1.8" fill="white" />
            </motion.g>
          </g>
        </g>
      )}
    </g>
  );
}

function Ground({ mask }: { mask: string }) {
  const extent = 240;
  const step = 30;
  const lines: [number, number][][] = [];
  for (let v = -extent; v <= extent; v += step) {
    lines.push([iso(v, -extent, 0), iso(v, extent, 0)], [iso(-extent, v, 0), iso(extent, v, 0)]);
  }
  return (
    <g mask={`url(#${mask})`}>
      {lines.map(([from, to], i) => (
        <line key={i} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={INK} strokeOpacity={0.09} strokeWidth={1} />
      ))}
    </g>
  );
}

function Pyramid() {
  const { ref, play, reduce } = usePlayOnce<HTMLDivElement>(0.4);
  const [active, setActive] = useState<number | null>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = {
    fade: `${uid}f`, mask: `${uid}m`, top: `${uid}t`, left: `${uid}l`, right: `${uid}r`, sheen: `${uid}s`, blur: `${uid}b`,
  };

  const l0 = useMotionValue(0);
  const l1 = useMotionValue(0);
  const l2 = useMotionValue(0);
  const l3 = useMotionValue(0);
  const levels = [l0, l1, l2, l3];
  const filledTop = useRef(-1);
  const shadow = useTransform(l0, [0, 1], [0, 0.32]);

  useEffect(() => {
    const from = filledTop.current;
    const to = active ?? -1;
    filledTop.current = to;
    const controls = levels.map((level, i) => {
      const full = i <= to;
      if (reduce) {
        level.jump(full ? 1 : 0);
        return null;
      }

      return full
        ? animate(level, 1, { duration: 0.2, ease: [0.5, 0, 0.2, 1], delay: Math.max(0, i - from - 1) * 0.09 })
        : animate(level, 0, { duration: 0.14, ease: [0.4, 0, 1, 1], delay: Math.max(0, from - i) * 0.03 });
    });
    return () => controls.forEach((c) => c?.stop());

  }, [active, reduce]);

  const label = active === null ? null : TIERS[active];
  const anchor = active === null ? null : iso(-TIERS[active].half, TIERS[active].half, active * HEIGHT + HEIGHT / 2);
  const anchorY = anchor ? anchor[1] : 0;
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 640px)");
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const vb = wide ? VB : VB_NARROW;
  const pctX = (v: number) => ((v - VB.x) / VB.w) * 100;
  const pctY = (v: number) => ((v - VB.y) / VB.h) * 100;

  return (
    <div ref={ref} className="relative" onPointerLeave={() => setActive(null)}>

      <motion.svg
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        className="pointer-events-none absolute inset-x-0 top-0 block w-full overflow-visible text-(--ink)"
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: play ? 1 : 0 }}
        transition={reduce ? { duration: 0 } : { duration: 1, ease: EASE_OUT }}
      >
        <defs>
          <radialGradient id={ids.fade} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.35" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={ids.blur} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#000" stopOpacity="0.9" />
            <stop offset="0.55" stopColor="#000" stopOpacity="0.35" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <mask id={ids.mask} maskUnits="userSpaceOnUse" x={-480} y={-260} width={960} height={520}>
            <ellipse cx={0} cy={0} rx={430} ry={235} fill={`url(#${ids.fade})`} />
          </mask>
        </defs>
        <Ground mask={ids.mask} />

        <motion.ellipse cx={12} cy={30} rx={232} ry={130} fill={`url(#${ids.blur})`} style={{ opacity: shadow }} />

        <line
          x1={0} y1={0} x2={0} y2={-(TIERS.length * HEIGHT + 80)}
          stroke={INK} strokeOpacity={0.3} strokeWidth={1} strokeDasharray="1 4" strokeLinecap="round"
        />
      </motion.svg>

      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="relative block w-full overflow-visible text-(--ink)" role="group" aria-labelledby="ladder-title">
        <defs>
          <linearGradient id={ids.top} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a4a4a" />
            <stop offset="1" stopColor="#222222" />
          </linearGradient>
          <linearGradient id={ids.sheen} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0.25" stopColor="white" stopOpacity="0" />
            <stop offset="0.45" stopColor="white" stopOpacity="0.09" />
            <stop offset="0.6" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={ids.left} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1f1f1f" />
            <stop offset="1" stopColor="#0a0a0a" />
          </linearGradient>
          <linearGradient id={ids.right} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0d0d0d" />
            <stop offset="1" stopColor="#020202" />
          </linearGradient>
        </defs>

        {TIERS.map((tier, index) => (
          <motion.g
            key={tier.title}
            initial={{ opacity: 0, y: -70 }}
            animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: -70 }}
            transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT, delay: 0.15 + index * 0.12 }}
            tabIndex={0}
            aria-label={`${tier.title}: ${tier.body}`}
            onPointerEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            onBlur={() => setActive(null)}
            className="cursor-default outline-none"
          >
            <Tier index={index} level={levels[index]} ids={ids} />
          </motion.g>
        ))}

        <AnimatePresence>
          {anchor && (
            <motion.g
              key={active}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              transition={{ duration: 0.12 }}
              className="hidden sm:block"
            >
              <motion.line
                x1={anchor[0] - 10}
                y1={anchorY}
                x2={LABEL_X}
                y2={anchorY}
                stroke="currentColor"
                strokeOpacity={0.35}
                strokeWidth={1}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={reduce ? { duration: 0 } : { duration: 0.18, ease: EASE_OUT }}
              />
              <circle cx={anchor[0] - 10} cy={anchorY} r={3} fill="currentColor" />
            </motion.g>
          )}
        </AnimatePresence>
      </svg>

      <AnimatePresence>
        {label && (
          <motion.div
            key={label.title}
            initial={{ opacity: 0, x: 6, filter: "blur(3px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={reduce ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
            style={{ right: `calc(${100 - pctX(LABEL_X)}% + 10px)`, top: `${pctY(anchorY)}%` }}
            className="pointer-events-none absolute hidden w-[176px] -translate-y-1/2 text-right sm:block"
          >
            <div className="text-[13px] font-semibold text-(--ink)">{label.title}</div>
            <div className="mt-0.5 text-xs leading-[1.45] text-(--muted)">{label.body}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <Bubbles play={play} reduce={reduce} />

      <p className="mt-4 min-h-10 text-center text-[13px] text-(--muted) sm:hidden">
        {label ? (
          <>
            <span className="font-semibold text-(--ink)">{label.title}.</span> {label.body}
          </>
        ) : (
          "Tap a step to see what it means."
        )}
      </p>
    </div>
  );
}

const BUBBLE = "absolute flex max-w-[248px] items-start gap-2 rounded-xl bg-(--card) px-3 py-2 text-xs leading-[1.45] text-(--body) shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_8px_20px_-10px_rgb(0_0_0/0.2)]";

function Bubbles({ play, reduce }: { play: boolean; reduce: boolean }) {
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 8 },
    animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 },
    transition: reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay },
  });
  return (
    <div aria-hidden className="hidden sm:block">
      <motion.div {...enter(0.9)} className={cn(BUBBLE, "top-0 right-0")}>
        <img
          src="https://assets.aceternity.com/avatars/7.webp"
          alt=""
          width={20}
          height={20}
          className="size-5 shrink-0 rounded-full object-cover"
        />
        <span>
          <span className="font-semibold text-(--ink)">Maya</span> best invoicing app for a two-person studio?
        </span>
      </motion.div>
      <motion.div {...enter(1.15)} className={cn(BUBBLE, "top-[13%] left-[14%]")}>
        <EngineTile engine="chatgpt" className="size-5 shrink-0 rounded-md" />
        <span>
          <span className="font-semibold text-(--ink)">Ledgerly.</span> It shares clients between seats and chases late
          invoices for you.
        </span>
      </motion.div>
    </div>
  );
}

function CountUp({ to, play, reduce }: { to: number; play: boolean; reduce: boolean }) {
  const value = useMotionValue(0);
  const text = useTransform(value, (v) => Math.round(v).toLocaleString("en-US"));
  useEffect(() => {
    if (!play) return;
    if (reduce) {
      value.jump(to);
      return;
    }
    const controls = animate(value, to, { duration: 1.1, ease: [0.25, 0.8, 0.25, 1], delay: 0.15 });
    return () => controls.stop();
  }, [play, reduce, to, value]);
  return <motion.span>{text}</motion.span>;
}

const TICK = "grid place-items-center rounded-full bg-[#22a447] text-white";

function EnginesPicture({ play, reduce, delay }: { play: boolean; reduce: boolean; delay: number }) {
  const engines: Engine[] = ["chatgpt", "claude", "gemini", "perplexity", "google"];
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <div className="flex gap-2.5">
        {engines.map((engine, i) => (
          <span key={engine} className="relative">
            <EngineTile engine={engine} className="size-9 rounded-[10px]" />
            <motion.span
              initial={false}
              animate={play ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 26, delay: delay + 0.25 + i * 0.14 }}
              className={cn(TICK, "absolute -right-1 -bottom-1 size-4 ring-2 ring-(--card)")}
            >
              <IconCheck className="size-2.5" stroke={3.5} />
            </motion.span>
          </span>
        ))}
      </div>
      <span className="text-xs text-(--muted)">Checked today at 9:00</span>
    </div>
  );
}

function PromptsPicture({ play, reduce, delay }: { play: boolean; reduce: boolean; delay: number }) {
  const rows = ["best invoicing app for freelancers", "ledgerly vs paytrail", "invoice app in euros and dollars"];
  return (
    <ul className="space-y-1.5 px-4 pt-4 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
      {[...rows, null, null].map((row, i) => (
        <motion.li
          key={i}
          initial={false}
          animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT, delay: delay + 0.2 + i * 0.07 }}
          className="flex h-7 items-center gap-2 rounded-lg bg-(--panel) px-2.5"
        >
          <IconSearch className="size-3 shrink-0 text-(--muted)" stroke={2} />
          {row ? (
            <span className="truncate text-xs text-(--ink)">{row}</span>
          ) : (
            <span className="h-1.5 w-1/2 rounded-full bg-(--bar)" />
          )}
        </motion.li>
      ))}
    </ul>
  );
}

function TurnaroundPicture({ play, reduce, delay }: { play: boolean; reduce: boolean; delay: number }) {
  return (
    <div className="flex h-full flex-col justify-center px-5">
      <div className="relative flex items-center justify-between">
        <span className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-(--bar)" />
        <motion.span
          initial={false}
          animate={{ scaleX: play ? 1 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 1.1, ease: [0.45, 0, 0.1, 1], delay: delay + 0.3 }}
          style={{ originX: 0 }}
          className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-(--ink)"
        />
        <span className="relative size-3 rounded-full bg-(--ink) ring-4 ring-(--card)" />
        <motion.span
          initial={false}
          animate={{ backgroundColor: play ? "#22a447" : "#d4d4d4" }}
          transition={reduce ? { duration: 0 } : { duration: 0.25, delay: delay + 1.4 }}
          className="relative size-3 rounded-full ring-4 ring-(--card)"
        />
      </div>
      <div className="mt-3 flex justify-between text-xs">
        <span>
          <span className="block font-medium text-(--ink)">Published</span>
          <span className="text-(--muted)">Tue 10:12</span>
        </span>
        <span className="text-right">
          <span className="block font-medium text-(--ink)">Checked</span>
          <motion.span
            initial={false}
            animate={{ opacity: play ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.3, delay: delay + 1.5 }}
            className="font-semibold text-[#1d7a37]"
          >
            #3 → #1
          </motion.span>
        </span>
      </div>
    </div>
  );
}

function SetupPicture({ play, reduce, delay }: { play: boolean; reduce: boolean; delay: number }) {
  const steps = ["Add ledgerly.com", "Pick 40 prompts", "Run the first check"];
  return (
    <ul className="flex h-full flex-col justify-center gap-2.5 px-5">
      {steps.map((step, i) => (
        <li key={step} className="flex items-center gap-2.5 text-[13px] text-(--ink)">
          <motion.span
            initial={false}
            animate={play ? { scale: 1, backgroundColor: "#22a447" } : { scale: 0.85, backgroundColor: "#e5e5e5" }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 26, delay: delay + 0.3 + i * 0.35 }}
            className="grid size-[18px] shrink-0 place-items-center rounded-full text-white"
          >
            <IconCheck className="size-3" stroke={3} />
          </motion.span>
          {step}
        </li>
      ))}
    </ul>
  );
}

const STAT_TILES = [
  { value: 5, label: "AI engines checked every morning", Picture: EnginesPicture },
  { value: 300, label: "Prompts tracked on every plan", Picture: PromptsPicture },
  { value: 24, unit: "h", label: "From a published fix to the next check", Picture: TurnaroundPicture },
  { value: 2, unit: "min", lead: "Under", label: "To set up, with nothing to install", Picture: SetupPicture },
];

function Stats() {
  const { ref, play, reduce } = usePlayOnce<HTMLDListElement>(0.4);
  return (
    <dl ref={ref} className="mt-20 grid gap-4 sm:mt-28 sm:grid-cols-2 lg:grid-cols-4">
      {STAT_TILES.map(({ Picture, ...stat }, i) => (
        <div key={stat.label} className="flex flex-col rounded-[28px] bg-(--panel) p-1.5">
          <div
            aria-hidden
            className="h-[150px] overflow-hidden rounded-[22px] bg-(--card) shadow-[0_0_0_1px_rgb(0_0_0/0.04)] select-none"
          >
            <Picture play={play} reduce={reduce} delay={i * 0.11} />
          </div>
          <div className="px-5 pt-6 pb-6">
            <dt className="sr-only">{stat.label}</dt>
            <dd className="flex items-baseline gap-1.5 whitespace-nowrap text-(--ink)">
              {stat.lead && <span className="mr-0.5 text-[15px] font-medium text-(--muted)">{stat.lead}</span>}
              <span className="text-[clamp(2.5rem,4vw,3.25rem)] leading-none font-semibold tracking-[-0.045em] tabular-nums">
                <CountUp to={stat.value} play={play} reduce={reduce} />
              </span>
              {stat.unit && <span className="text-xl font-medium tracking-[-0.02em] text-(--muted)">{stat.unit}</span>}
            </dd>
            <dd aria-hidden className="mt-3 max-w-[24ch] text-[15px] leading-6 text-pretty text-(--muted)">
              {stat.label}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

export function Ladder() {
  return (
    <section aria-labelledby="ladder-title" className="px-4 py-28 sm:px-6 sm:py-36">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,40fr)_minmax(0,60fr)] lg:gap-8">
          <div className="lg:pt-24">
            <h2
              id="ladder-title"
              className="text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.05] font-medium tracking-[-0.04em] text-balance text-(--ink)"
            >
              Go from indexed to recommended
            </h2>
            <p className="mt-5 max-w-[42ch] text-base text-pretty text-(--muted) sm:text-[1.0625rem] sm:leading-7">
              Search engines find your pages. AI decides if it trusts them enough to say your name. Neohub shows the
              step you are on for every prompt, and what moves you up.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <PillButton href={SIGNUP_HREF}>Start for free</PillButton>
              <PillButton href="#scoring" variant="outline">
                See how scoring works
              </PillButton>
            </div>
          </div>
          <Pyramid />
        </div>

        <Stats />
      </div>
    </section>
  );
}
