"use client";

import { IconCheck, IconSearch } from "@tabler/icons-react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Bar, Roll, useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { EngineTile, type Engine } from "@/components/ai-visibility-landing-page/logos";
import { CitedMark, EASE_OUT, FOCUS, PillButton, SignupButton } from "@/components/ai-visibility-landing-page/ui";

const STEP_SECONDS = 7;
const SHADOW = "shadow-[0_1px_2px_rgb(0_0_0/0.05),0_16px_40px_-20px_rgb(0_0_0/0.22)]";
const SATELLITE = "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_24px_48px_-20px_rgb(0_0_0/0.3),0_4px_12px_-4px_rgb(0_0_0/0.08)]";

const STEPS = [
  {
    title: "See where you stand",
    body: "Neohub asks your buyers' questions in every engine and shows who gets named, why, and the searches the AI ran before it answered.",
  },
  {
    title: "Write what's missing",
    body: "For each answer you lose, Neohub drafts the page that would win it, in your voice, with the facts AI looks for.",
  },
  {
    title: "Publish and check again",
    body: "Send the page to your site in one click. The next morning's check shows whether the answer moved.",
  },
];

function useBeats(times: number[], reduce: boolean) {
  const [beat, setBeat] = useState(reduce ? times.length : 0);
  useEffect(() => {
    if (reduce) {
      setBeat(times.length);
      return;
    }
    const timers = times.map((t, i) => window.setTimeout(() => setBeat(i + 1), t));
    return () => timers.forEach(clearTimeout);

  }, [reduce]);
  return beat;
}

const rise = (on: boolean, reduce: boolean, delay = 0) => ({
  initial: false as const,
  animate: on ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 },
  transition: reduce ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT, delay: on ? delay : 0 },
});

const RUNS: { when: string; engine: Engine; result: string }[] = [
  { when: "Today", engine: "chatgpt", result: "#2" },
  { when: "Today", engine: "claude", result: "#1" },
  { when: "Today", engine: "gemini", result: "#3" },
  { when: "Today", engine: "perplexity", result: "—" },
  { when: "Yesterday", engine: "chatgpt", result: "#3" },
  { when: "Yesterday", engine: "claude", result: "#2" },
  { when: "Yesterday", engine: "gemini", result: "#3" },
  { when: "Yesterday", engine: "perplexity", result: "—" },
  { when: "2 days ago", engine: "chatgpt", result: "#4" },
];

const BRANDS = [
  { name: "Ledgerly", you: true, why: "Recurring invoices and late-payment reminders, from $9 a month" },
  { name: "Billwise", why: "Strong for agencies with many seats" },
  { name: "Paytrail", why: "Cheapest, but bills in one currency" },
];

const SEARCHES = ["invoicing app for freelancers", "ledgerly vs paytrail", "invoice app multi currency"];

function TrackScene({ reduce }: { reduce: boolean }) {
  const beat = useBeats([350, 900, 1500], reduce);
  return (
    <>
      <div className={cn("absolute top-8 -bottom-10 left-8 hidden w-[620px] rounded-2xl bg-(--card) sm:block", SHADOW)}>
        <div className="flex h-12 items-center gap-2 border-b border-(--line) px-4">
          <IconSearch className="size-4 text-(--muted)" stroke={1.75} />
          <span className="text-[13px] text-(--ink)">best invoicing app for freelancers</span>
        </div>
        <div className="px-4 pt-4 pb-2 text-xs font-medium text-(--muted)">Run history (126)</div>
        <ul className="px-2 pb-2">
          {RUNS.map((run, i) => (
            <li
              key={i}
              className={cn(
                "grid h-11 grid-cols-[84px_minmax(0,1fr)_40px] items-center gap-3 rounded-lg px-2 text-[13px]",
                i === 0 && "bg-(--panel)",
              )}
            >
              <span className="text-(--muted)">{run.when}</span>
              <span className="flex items-center gap-2 text-(--ink)">
                <EngineTile engine={run.engine} className="size-5 rounded-md" />
                {i < 4 ? <EngineName engine={run.engine} /> : <Bar className="w-16" />}
              </span>
              <span className="text-right font-medium text-(--ink) tabular-nums">{run.result}</span>
            </li>
          ))}
        </ul>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.1 }}
        className={cn("absolute top-14 right-4 left-4 rounded-2xl bg-(--card) sm:left-auto sm:right-8 sm:w-[380px]", SATELLITE)}
      >
        <div className="flex items-center justify-between gap-3 border-b border-(--line) px-4 py-3">
          <span className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-(--ink)">
            <EngineTile engine="chatgpt" className="size-5 rounded-md" />
            <span className="truncate">ChatGPT · best invoicing app…</span>
          </span>
          <span className="shrink-0 text-xs text-(--muted)">Today at 9:00</span>
        </div>
        <div className="px-4 pt-4">
          <div className="text-xs font-medium text-(--muted)">Brands in this answer</div>
          <ul className="mt-2.5 space-y-1">
            {BRANDS.map((brand, i) => (
              <motion.li
                key={brand.name}
                {...rise(beat >= 1, reduce, i * 0.07)}
                className={cn("rounded-lg px-3 py-2", brand.you && "bg-[#22a447]/8")}
              >
                <div className="flex items-center gap-2 text-[13px] font-semibold text-(--ink)">
                  {brand.name}
                  {brand.you && <span className="text-xs font-medium text-[#1d7a37]">You</span>}
                </div>
                <div className="mt-0.5 text-xs leading-[1.45] text-(--muted)">{brand.why}</div>
              </motion.li>
            ))}
          </ul>
        </div>
        <div className="px-4 pt-4 pb-5">
          <div className="text-xs font-medium text-(--muted)">Searches it ran ({SEARCHES.length})</div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {SEARCHES.map((search, i) => (
              <motion.span
                key={search}
                {...rise(beat >= 2, reduce, i * 0.06)}
                className="inline-flex items-center gap-1.5 rounded-full bg-(--panel) px-2.5 py-1 text-xs text-(--ink)"
              >
                <IconSearch className="size-3 text-(--muted)" stroke={2} />
                {search}
              </motion.span>
            ))}
          </div>
        </div>
      </motion.div>
    </>
  );
}

function EngineName({ engine }: { engine: Engine }) {
  const names: Record<Engine, string> = {
    google: "Google",
    chatgpt: "ChatGPT",
    claude: "Claude",
    codex: "Codex",
    gemini: "Gemini",
    perplexity: "Perplexity",
  };
  return <>{names[engine]}</>;
}

const DRAFT =
  "Both apps send invoices and take card payments. Ledgerly bills in 40 currencies and follows up with late clients for you; Paytrail costs $2 less but bills in one currency.";
const FACTS = ["Prices in plain text", "A side-by-side table", "An answer for mobile"];
const TABLE = [
  ["Multi-currency", "Yes", "No"],
  ["Late reminders", "Yes", "Yes"],
  ["From", "$9", "$7"],
];

function WriteScene({ reduce }: { reduce: boolean }) {
  const beat = useBeats([300, 1600, 2300, 2900, 3500], reduce);
  const words = DRAFT.split(" ");
  return (
    <>
      <div className={cn("absolute top-8 -right-10 -bottom-10 left-8 rounded-2xl bg-(--card)", SHADOW)}>
        <div className="flex h-12 items-center gap-2 border-b border-(--line) px-4">
          <span className="rounded-full bg-(--panel) px-2 py-0.5 text-[11px] font-medium text-(--ink)">Draft</span>
          <span className="truncate text-[13px] text-(--muted)">ledgerly.com/compare/paytrail</span>
          <span className="text-xs text-(--muted)">
            · <Roll value={beat >= 5 ? "Saved" : "Writing…"} />
          </span>
        </div>
        <div className="px-6 pt-6 pb-10">
          <div className="text-xl font-semibold tracking-[-0.02em] text-(--ink)">Ledgerly vs Paytrail for freelancers</div>
          <motion.p
            initial={false}
            animate={beat >= 1 ? "shown" : "hidden"}
            variants={{ shown: { transition: { staggerChildren: reduce ? 0 : 0.035 } } }}
            className="mt-3 max-w-[340px] text-sm leading-6 text-(--body)"
          >
            {words.map((word, i) => (
              <motion.span
                key={i}
                variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
                transition={reduce ? { duration: 0 } : { duration: 0.25, ease: EASE_OUT }}
              >
                {i > 0 && " "}
                {word}
              </motion.span>
            ))}
          </motion.p>
          <motion.div
            {...rise(beat >= 3, reduce)}
            className="mt-5 max-w-[340px] overflow-hidden rounded-xl text-[13px] shadow-[inset_0_0_0_1px_var(--line)]"
          >
            <div className="grid grid-cols-[1.4fr_1fr_1fr] bg-(--panel) px-3 py-2 text-xs font-medium text-(--muted)">
              <span />
              <span>Ledgerly</span>
              <span>Paytrail</span>
            </div>
            {TABLE.map(([label, a, b]) => (
              <div key={label} className="grid grid-cols-[1.4fr_1fr_1fr] border-t border-(--line) px-3 py-2">
                <span className="text-(--muted)">{label}</span>
                <span className="font-medium text-(--ink)">{a}</span>
                <span className="text-(--ink)">{b}</span>
              </div>
            ))}
          </motion.div>
          <div className="mt-6 max-w-[340px] space-y-2.5">
            <Bar className="w-[92%]" />
            <Bar className="w-[74%]" />
            <Bar className="w-[84%]" />
          </div>
        </div>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.15 }}
        className={cn("absolute top-[124px] right-8 hidden w-[272px] rounded-2xl bg-(--card) p-4 xl:block", SATELLITE)}
      >
        <div className="flex items-center gap-1.5 text-xs font-medium text-(--muted)">
          <CitedMark className="size-3.5 text-(--ink)" />
          What AI looks for
        </div>
        <ul className="mt-3 space-y-2">
          {FACTS.map((fact, i) => {
            const done = beat >= i + 2;
            return (
              <li key={fact} className="flex items-center gap-2.5 text-[13px] text-(--ink)">
                <motion.span
                  initial={false}
                  animate={{ backgroundColor: done ? "#22a447" : "#ececec", scale: done ? [1, 1.15, 1] : 1 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }}
                  className="grid size-[18px] shrink-0 place-items-center rounded-full text-white"
                >
                  <motion.span initial={false} animate={{ opacity: done ? 1 : 0 }} transition={{ duration: 0.2 }}>
                    <IconCheck className="size-3" stroke={3} />
                  </motion.span>
                </motion.span>
                <span className={cn("transition-colors duration-200", !done && "text-(--muted)")}>{fact}</span>
              </li>
            );
          })}
        </ul>
      </motion.div>
    </>
  );
}

const RECHECK: { engine: Engine; name: string; before: string; after: string }[] = [
  { engine: "chatgpt", name: "ChatGPT", before: "#3", after: "#1" },
  { engine: "claude", name: "Claude", before: "Not named", after: "Cited" },
  { engine: "perplexity", name: "Perplexity", before: "Not named", after: "#2" },
];

function PublishScene({ reduce }: { reduce: boolean }) {
  const beat = useBeats([700, 880, 1900, 2500, 2800, 3100], reduce);
  const pressed = beat === 1;
  const live = beat >= 2;
  return (
    <>

      <div className={cn("absolute top-8 -right-10 -bottom-10 left-8 rounded-2xl bg-(--card)", SHADOW)}>
        <div className="flex h-14 items-center gap-2.5 border-b border-(--line) px-4">
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors duration-200",
              live ? "bg-[#22a447]/12 text-[#1d7a37]" : "bg-(--panel) text-(--ink)",
            )}
          >
            <Roll value={live ? "Live" : "Draft"} />
          </span>
          <span className="truncate text-[13px] text-(--muted)">ledgerly.com/compare/paytrail</span>
          <motion.span
            animate={{ scale: pressed ? 0.95 : 1 }}
            transition={reduce ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
            className={cn(
              "ml-2 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-200",
              live ? "bg-[#22a447] text-white" : "bg-(--ink) text-(--on-ink)",
            )}
          >
            {live && <IconCheck className="size-3.5" stroke={3} />}
            <Roll value={live ? "Published" : "Publish"} />
          </motion.span>
        </div>
        <div className="px-6 pt-6">
          <div className="text-xl font-semibold tracking-[-0.02em] text-(--ink)">Ledgerly vs Paytrail for freelancers</div>
          <div className="mt-4 max-w-[340px] space-y-2.5">
            <Bar className="w-[94%]" />
            <Bar className="w-[80%]" />
            <Bar className="w-[88%]" />
          </div>
          <div className="mt-6 h-28 max-w-[340px] rounded-xl bg-(--panel)" />
          <div className="mt-6 max-w-[340px] space-y-2.5">
            <Bar className="w-[86%]" />
            <Bar className="w-[70%]" />
          </div>
        </div>
      </div>

      <motion.div
        {...rise(beat >= 3, reduce)}
        className={cn("absolute top-[120px] right-4 left-4 rounded-2xl bg-(--card) sm:left-auto sm:right-8 sm:w-[360px]", SATELLITE)}
      >
        <div className="flex items-center justify-between border-b border-(--line) px-4 py-3">
          <span className="text-[13px] font-medium text-(--ink)">Next check</span>
          <span className="text-xs text-(--muted)">Tomorrow at 9:00</span>
        </div>
        <ul className="px-2 py-2">
          {RECHECK.map((row, i) => {
            const moved = beat >= 4 + i;
            return (
              <li key={row.name} className="flex h-11 items-center gap-2.5 px-2 text-[13px]">
                <EngineTile engine={row.engine} className="size-5 rounded-md" />
                <span className="text-(--ink)">{row.name}</span>
                <span className="ml-auto flex items-center gap-2 tabular-nums">
                  <span className="text-(--muted) line-through decoration-[#c4c4c4]">{moved ? row.before : ""}</span>
                  <Roll
                    value={moved ? row.after : row.before}
                    className={cn("font-semibold", moved ? "text-[#1d7a37]" : "text-(--muted)")}
                  />
                </span>
              </li>
            );
          })}
        </ul>
      </motion.div>
    </>
  );
}

const SCENES = [TrackScene, WriteScene, PublishScene];

function useIsLg() {
  const [lg, setLg] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setLg(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return lg;
}

const ROW_H = 68;
const PANEL_H = 560;

export function HowItWorks() {
  const reduce = useSafeReducedMotion();
  const lg = useIsLg();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [step, setStep] = useState(0);
  const running = inView && !reduce;

  const progress = useMotionValue(0);
  const scaleX = useTransform(progress, (p) => p);
  const controls = useRef<AnimationPlaybackControls | null>(null);
  const runningRef = useRef(running);
  runningRef.current = running;

  useEffect(() => {
    progress.jump(0);
    const c = animate(progress, 1, {
      duration: STEP_SECONDS,
      ease: "linear",
      onComplete: () => setStep((s) => (s + 1) % STEPS.length),
    });
    if (!runningRef.current) c.pause();
    controls.current = c;
    return () => c.stop();
  }, [step, progress]);

  useEffect(() => {
    if (running) controls.current?.play();
    else controls.current?.pause();
  }, [running]);

  const Scene = SCENES[step];

  return (
    <section aria-labelledby="how-title" className="px-4 py-28 sm:px-6 sm:py-36">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col items-center text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-(--panel) py-1 pr-3 pl-2 text-xs font-medium text-(--ink)">
            <CitedMark className="size-3.5" />
            How it works
          </p>
          <h2
            id="how-title"
            className="mt-5 scroll-mt-32 text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-(--ink)"
          >
            Find the gap, ship the page, get named
          </h2>
          <p className="mt-5 max-w-[50ch] text-base text-pretty text-(--muted) sm:text-[1.0625rem] sm:leading-7">
            Neohub finds the questions where AI names someone else, drafts the page that would change the answer, and
            checks again after you publish.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <SignupButton>Check your visibility</SignupButton>
            <PillButton href="#answers-title" variant="secondary">
              View sample answers
            </PillButton>
          </div>
        </div>

        <div
          ref={ref}
          className="mt-16 grid overflow-hidden rounded-[32px] bg-(--card) shadow-[0_0_0_1px_var(--line)] sm:mt-20 lg:grid-cols-[380px_minmax(0,1fr)]"
          style={lg ? { height: PANEL_H } : undefined}
        >
          <ol className="flex flex-col border-b border-(--line) lg:border-r lg:border-b-0">
            {STEPS.map((item, i) => {
              const active = i === step;
              return (
                <motion.li
                  key={item.title}
                  initial={false}
                  animate={{ height: active ? (lg ? PANEL_H - ROW_H * (STEPS.length - 1) : "auto") : ROW_H }}
                  transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE_OUT }}
                  className="relative overflow-hidden border-b border-(--line) last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => setStep(i)}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "flex h-[68px] w-full items-center gap-3 px-6 text-left text-[15px] font-medium sm:px-7",
                      FOCUS,
                      "focus-visible:ring-offset-0 focus-visible:ring-inset",
                      active ? "text-(--ink)" : "text-(--muted) hover:text-(--ink)",
                    )}
                  >
                    <span className="w-6 text-sm tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {item.title}
                  </button>
                  <motion.div
                    initial={false}
                    animate={{ opacity: active ? 1 : 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT, delay: active ? 0.15 : 0 }}
                    className="px-6 pb-6 sm:px-7"
                    aria-hidden={!active}
                  >
                    <p className="max-w-[34ch] pl-9 text-[15px] leading-6 text-pretty text-(--muted)">{item.body}</p>
                  </motion.div>
                  {active && !reduce && (
                    <motion.span
                      aria-hidden
                      style={{ scaleX, originX: 0 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-(--ink)"
                    />
                  )}
                </motion.li>
              );
            })}
          </ol>

          <div aria-hidden className="relative h-[500px] overflow-hidden bg-(--panel) select-none sm:h-[480px] lg:h-auto">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={step}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8, transition: { duration: 0.2 } }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                className="absolute inset-0"
              >
                <Scene reduce={reduce} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
