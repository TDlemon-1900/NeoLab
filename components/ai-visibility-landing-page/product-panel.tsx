"use client";

import {
  IconBell,
  IconChartBar,
  IconLayoutDashboard,
  IconLink,
  IconMessageSearch,
  IconSearch,
  IconSelector,
  IconSettings,
  IconUsers,
} from "@tabler/icons-react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Bar, Roll, Spinner, useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { EngineTile, type Engine } from "@/components/ai-visibility-landing-page/logos";
import { CitedMark, EASE_OUT } from "@/components/ai-visibility-landing-page/ui";

const BRAND = "Ledgerly";
const QUESTION = "What's the best invoicing app for freelancers?";
const ANSWER =
  "For most freelancers, Ledgerly is the best pick. It sends recurring invoices, takes card and bank payments, and follows up with late clients for you. Paytrail costs less but has no multi-currency. Billwise suits agencies with bigger teams.";
const WORDS = ANSWER.split(" ");
const SOURCES = ["ledgerly.com/pricing", "g2.com"];

type Phase = "idle" | "checking" | "thinking" | "streaming" | "done";
type Scene = { phase: Phase; words: number; sources: boolean };

const INITIAL: Scene = { phase: "idle", words: 0, sources: false };
const POSTER: Scene = { phase: "done", words: WORDS.length, sources: true };

const BEAT = { start: 1500, think: 650, stream: 1150, word: 32, sources: 250, payoff: 350 };

const ROWS: { prompt: string; engine: Engine; position: string; change: string; up?: boolean }[] = [
  { prompt: "best invoicing app for freelancers", engine: "chatgpt", position: "#4", change: "+1", up: true },
  { prompt: "invoice software small business", engine: "google", position: "#2", change: "+1", up: true },
  { prompt: "is ledgerly worth it", engine: "claude", position: "Cited", change: "New" },
];

const CHART_BEFORE = [38, 41, 40, 45, 44, 49, 52, 50, 55, 58, 61, 64];
const CHART_AFTER = [...CHART_BEFORE.slice(0, -1), 71];

function useScene() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduce = useSafeReducedMotion();
  const [scene, setScene] = useState<Scene>(INITIAL);

  useEffect(() => {
    if (reduce) {
      setScene(POSTER);
      return;
    }
    if (!inView) return;
    const timers: number[] = [];
    let elapsed = 0;
    const at = (wait: number, next: Partial<Scene>) => {
      elapsed += wait;
      timers.push(window.setTimeout(() => setScene((s) => ({ ...s, ...next })), elapsed));
    };
    at(BEAT.start, { phase: "checking" });
    at(BEAT.think, { phase: "thinking" });
    at(BEAT.stream, { phase: "streaming" });
    for (let i = 1; i <= WORDS.length; i++) at(i === 1 ? 0 : BEAT.word, { words: i });
    at(BEAT.sources, { sources: true });
    at(BEAT.payoff, { phase: "done" });
    return () => timers.forEach(clearTimeout);
  }, [inView, reduce]);

  return { ref, scene };
}

function Toolbar() {
  return (
    <div className="flex h-14 items-center gap-4 border-b border-(--line) px-4">
      <div className="flex items-center gap-4 xl:hidden">
        <CitedMark className="size-[22px] text-(--ink)" />
        <div className="hidden items-center gap-3.5 text-sm font-medium md:flex">
          <span className="text-(--ink)">Prompts</span>
          <span className="text-(--muted)">Sources</span>
          <span className="text-(--muted)">Competitors</span>
        </div>
      </div>
      <div className="mx-auto hidden h-9 w-full max-w-[340px] xl:mx-0 items-center gap-2 rounded-full bg-(--panel) px-3 text-[13px] text-(--muted) sm:flex">
        <IconSearch className="size-3.5 shrink-0" stroke={2} />
        <span className="truncate">Search prompts</span>
      </div>
      <div className="ml-auto flex items-center gap-3 text-(--muted) sm:ml-0 xl:ml-auto">
        <IconBell className="hidden size-4 sm:block" stroke={1.75} />
        <IconSettings className="hidden size-4 sm:block" stroke={1.75} />
        <img
          src="https://assets.aceternity.com/avatars/3.webp"
          alt=""
          width={28}
          height={28}
          className="size-7 rounded-full object-cover"
        />
      </div>
    </div>
  );
}

const NAV = [
  { label: "Overview", Icon: IconLayoutDashboard },
  { label: "Prompts", Icon: IconMessageSearch, active: true },
  { label: "Sources", Icon: IconLink },
  { label: "Competitors", Icon: IconUsers },
  { label: "Reports", Icon: IconChartBar },
];

function Sidebar() {
  return (
    <div className="hidden w-[208px] shrink-0 flex-col border-r border-(--line) bg-[#fbfbfb] dark:bg-[#151515] xl:flex">
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-(--line) px-4">
        <CitedMark className="size-[22px] text-(--ink)" />
        <span className="text-sm font-semibold text-(--ink)">Ledgerly</span>
        <IconSelector className="ml-auto size-4 text-(--muted)" stroke={1.75} />
      </div>
      <ul className="space-y-0.5 p-3">
        {NAV.map(({ label, Icon, active }) => (
          <li
            key={label}
            className={cn(
              "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm",
              active ? "bg-(--panel) font-medium text-(--ink)" : "text-(--muted)",
            )}
          >
            <Icon className="size-4" stroke={1.75} />
            {label}
          </li>
        ))}
      </ul>
      <div className="mt-auto p-3">
        <div className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-(--muted)">
          <IconSettings className="size-4" stroke={1.75} />
          Settings
        </div>
      </div>
    </div>
  );
}

const CHART_W = 300;
const CHART_H = 76;

function chartPoints(values: number[]) {
  const min = 30;
  const max = 76;
  return values.map((v, i) => ({
    x: (i / (values.length - 1)) * (CHART_W - 8) + 4,
    y: CHART_H - 4 - ((v - min) / (max - min)) * (CHART_H - 8),
  }));
}

function chartPath(values: number[]) {
  return chartPoints(values)
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
}

function Sparkline({ done }: { done: boolean }) {
  const values = done ? CHART_AFTER : CHART_BEFORE;
  const last = chartPoints(values).at(-1)!;
  const transition = { duration: 0.9, ease: EASE_OUT };

  return (
    <div className="relative hidden h-[76px] max-w-[300px] min-w-0 flex-1 sm:block xl:h-[88px]">
      <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} preserveAspectRatio="none" className="size-full overflow-visible">
        <motion.path
          initial={false}
          animate={{ d: chartPath(values) }}
          transition={transition}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <motion.span
        initial={false}
        animate={{ top: `${(last.y / CHART_H) * 100}%` }}
        transition={transition}
        style={{ right: `${((CHART_W - last.x) / CHART_W) * 100}%` }}
        className="absolute size-[9px] translate-x-1/2 -translate-y-1/2 rounded-full bg-(--ink) ring-2 ring-(--card)"
      />
    </div>
  );
}

function Score({ done }: { done: boolean }) {
  return (
    <div className="flex items-end justify-between gap-6 px-6 pt-6 pb-5">
      <div className="shrink-0">
        <div className="text-[13px] text-(--muted)">Visibility score</div>
        <div className="mt-1.5 flex items-baseline gap-2.5">
          <Roll
            value={done ? "71" : "64"}
            className="text-[2.75rem] leading-none font-semibold tracking-[-0.04em] text-(--ink) tabular-nums"
          />
          <Roll value={done ? "+9 this week" : "+2 this week"} className="text-[13px] font-medium text-[#1f8a3b] tabular-nums" />
        </div>
      </div>
      <Sparkline done={done} />
    </div>
  );
}

const ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_44px_36px] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_76px_52px] sm:gap-3";

function PromptTable({ phase }: { phase: Phase }) {
  const done = phase === "done";
  const checking = phase !== "idle" && !done;
  return (
    <div className="min-h-0 flex-1 overflow-hidden px-3 pb-4">
      <div className={cn(ROW_GRID, "h-8 border-t border-(--line) px-3 text-xs text-(--muted)")}>
        <span>Prompt</span>
        <span>Position</span>
        <span className="text-right">Change</span>
      </div>
      <ul className="space-y-0.5">
        {ROWS.map((row, index) => {
          const focal = index === 0;
          const position = focal ? (done ? "#1" : checking ? "checking" : row.position) : row.position;
          const change = focal && done ? "+3" : row.change;
          return (
            <li
              key={row.prompt}
              className={cn(ROW_GRID, "h-12 rounded-lg px-3 text-[13px] sm:text-sm", focal && "bg-(--panel)")}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <EngineTile engine={row.engine} className="hidden size-5 shrink-0 rounded-md lg:inline-grid" />
                <span className="truncate font-medium text-(--ink)">{row.prompt}</span>
              </span>
              <span className="font-semibold text-(--ink) tabular-nums">
                {position === "checking" ? (
                  <motion.span
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-(--muted)"
                  >
                    <Spinner />
                    <span className="hidden sm:inline">Checking</span>
                  </motion.span>
                ) : (
                  <Roll value={position} />
                )}
              </span>
              <span
                className={cn(
                  "text-right text-[13px] font-medium tabular-nums",
                  row.up || (focal && done) ? "text-[#1f8a3b]" : "text-(--muted)",
                )}
              >
                <Roll value={change} />
              </span>
            </li>
          );
        })}
        {["w-[58%]", "w-[44%]", "w-[66%]"].map((width, index) => (
          <li key={width} className={cn(ROW_GRID, "h-12 px-3", index > 0 && "hidden lg:grid")}>
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="hidden size-5 shrink-0 rounded-md bg-(--bar) lg:block" />
              <Bar className={width} />
            </span>
            <Bar className="w-6" />
            <Bar className="ml-auto w-7" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function AnswerPane({ scene }: { scene: Scene }) {
  const { phase, words, sources } = scene;
  const status = phase === "done" ? "Today · #1" : phase === "idle" ? "Yesterday · #4" : "Checking now";
  const showOld = phase === "idle" || phase === "checking";
  let wordIndex = 0;

  return (
    <div className="flex min-h-0 flex-col border-t border-(--line) md:border-t-0 md:border-l">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-(--line) px-4">
        <EngineTile engine="chatgpt" className="size-5 rounded-md" />
        <span className="text-sm font-medium text-(--ink)">ChatGPT</span>
        <Roll value={status} className="ml-auto text-[13px] text-(--muted) tabular-nums" />
      </div>
      <div className="flex min-h-0 flex-col gap-5 overflow-hidden p-5">
        <p className="ml-auto max-w-[85%] rounded-2xl bg-(--panel) px-3.5 py-2 text-sm leading-[1.45] text-(--ink)">
          {QUESTION}
        </p>
        <div className="flex gap-2.5">
          <EngineTile engine="chatgpt" className="mt-0.5 size-5 rounded-full" />
          <div className="relative min-w-0 flex-1">
            <motion.div
              aria-hidden
              initial={false}
              animate={{ opacity: showOld ? 1 : 0 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="absolute inset-x-0 top-1.5 space-y-3"
            >
              <Bar className="w-[92%]" />
              <Bar className="w-[78%]" />
              <Bar className="w-[86%]" />
              <Bar className="w-[54%]" />
            </motion.div>
            <AnimatePresence>
              {phase === "thinking" && (
                <motion.span
                  key="thinking"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 1.4, ease: "easeInOut", repeat: Infinity }}
                  className="absolute top-0 left-0 text-sm leading-[1.6] text-(--muted)"
                >
                  Thinking
                </motion.span>
              )}
            </AnimatePresence>
            <p className="text-sm leading-[1.6] text-(--body)">
              {ANSWER.split(/(Ledgerly)/).map((chunk, chunkIndex) => {
                if (chunk === BRAND) {
                  const visible = wordIndex++ < words;
                  return (
                    <motion.mark
                      key={chunkIndex}
                      initial={false}
                      animate={{
                        opacity: visible ? 1 : 0,
                        backgroundColor: visible ? "rgba(99, 217, 78, 0.28)" : "rgba(99, 217, 78, 0)",
                      }}
                      transition={{ duration: 0.4, ease: EASE_OUT, backgroundColor: { duration: 0.5, delay: 0.2 } }}
                      className="rounded-[3px] px-0.5 font-semibold text-(--ink)"
                    >
                      {chunk}
                    </motion.mark>
                  );
                }
                return chunk.split(/(\s+)/).map((token, tokenIndex) => {
                  if (!token.trim()) return token;
                  const visible = wordIndex++ < words;
                  return (
                    <motion.span
                      key={`${chunkIndex}-${tokenIndex}`}
                      initial={false}
                      animate={{ opacity: visible ? 1 : 0 }}
                      transition={{ duration: 0.25, ease: EASE_OUT }}
                    >
                      {token}
                    </motion.span>
                  );
                });
              })}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SOURCES.map((source, index) => (
                <motion.span
                  key={source}
                  initial={false}
                  animate={sources ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
                  transition={{ duration: 0.45, ease: EASE_OUT, delay: sources ? index * 0.06 : 0 }}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs",
                    index === 0 ? "bg-[#63d94e]/25 font-medium text-(--ink)" : "bg-(--panel) text-(--muted)",
                  )}
                >
                  {source}
                </motion.span>
              ))}
            </div>
            <motion.div
              initial={false}
              animate={sources ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
              transition={{ duration: 0.5, ease: EASE_OUT, delay: sources ? 0.25 : 0 }}
              className="mt-6 hidden xl:block"
            >
              <div className="text-xs text-(--muted)">Brands in this answer</div>
              <ol className="mt-2.5 space-y-1">
                {[
                  { name: BRAND, rank: "#1", you: true },
                  { name: "Paytrail", rank: "#2" },
                  { name: "Billwise", rank: "#3" },
                ].map((brand) => (
                  <li
                    key={brand.name}
                    className={cn(
                      "flex h-9 items-center gap-2.5 rounded-lg px-3 text-[13px]",
                      brand.you ? "bg-[#63d94e]/15 font-semibold text-(--ink)" : "text-(--muted)",
                    )}
                  >
                    <span className={cn("size-1.5 rounded-full", brand.you ? "bg-[#22a447]" : "bg-[#d4d4d4]")} />
                    {brand.name}
                    <span className="ml-auto tabular-nums">{brand.rank}</span>
                  </li>
                ))}
              </ol>
            </motion.div>
          </div>
        </div>
      </div>
      <div className="mt-auto hidden h-11 shrink-0 items-center border-t border-(--line) px-5 text-xs text-(--muted) lg:flex">
        Next check tomorrow at 9:00
      </div>
    </div>
  );
}

export function ProductPanel() {
  const { ref, scene } = useScene();

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`Neohub dashboard: a daily ChatGPT check finds ${BRAND} named first for "best invoicing app for freelancers", and the visibility score rises from 64 to 71.`}
      className="rounded-[26px] bg-(--panel) p-3 sm:rounded-[38px] sm:p-6 lg:rounded-[46px] lg:p-8"
    >

      <div
        aria-hidden
        className="flex overflow-hidden rounded-[14px] bg-(--card) shadow-[0_0_0_1px_rgb(0_0_0/0.04)] lg:aspect-video"
      >
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Toolbar />
          <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,1fr)_360px] lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_420px]">
            <div className="flex min-h-0 min-w-0 flex-col">
              <Score done={scene.phase === "done"} />
              <PromptTable phase={scene.phase} />
            </div>
            <AnswerPane scene={scene} />
          </div>
        </div>
      </div>
    </div>
  );
}
