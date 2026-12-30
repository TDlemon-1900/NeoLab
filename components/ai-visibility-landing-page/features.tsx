"use client";

import { IconCheck, IconFileText } from "@tabler/icons-react";
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "@/lib/utils";
import { Bar, Roll, Spinner, usePlayOnce, useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { EngineTile, type Engine } from "@/components/ai-visibility-landing-page/logos";
import { CitedMark, EASE_OUT } from "@/components/ai-visibility-landing-page/ui";

const SHADOW = "shadow-[0_1px_2px_rgb(0_0_0/0.05),0_16px_40px_-20px_rgb(0_0_0/0.22)]";

const FOOT_FADE = "[mask-image:linear-gradient(to_bottom,black_82%,transparent)]";
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const LENS = 164;
const ZOOM = 1.4;
const RIM = 7;

const BEFORE = "Ledgerly is an invoicing tool for freelancers and small studios. It sends recurring invoices, takes card and bank payments, and follows up with late clients for you. Unlike Paytrail, it bills in more than one currency and adds tax for each country. ";
const CLAIM = "However, it has no mobile app";
const AFTER = ", so invoices can only be sent from a desktop browser. Plans start at $9 a month, with a free tier for up to three clients and a discount for yearly billing.";

function Paragraph({ magnified, claimRef }: { magnified?: boolean; claimRef?: Ref<HTMLSpanElement> }) {
  return (
    <p
      className={cn(
        "absolute inset-x-[-56px] top-1/2 -translate-y-1/2 px-6 text-[17px] leading-[31px] tracking-[-0.01em]",
        magnified ? "text-(--body)" : "text-[#c2c2c2]",
      )}
    >
      {BEFORE}
      <span
        ref={claimRef}
        className={cn(
          "relative rounded-[4px] decoration-[#f4525f] decoration-wavy decoration-[1.5px] underline-offset-[4px]",
          magnified ? "bg-[#f4525f]/14 text-[#b4232f] underline" : "text-[#e2a7ac]",
        )}
      >
        {CLAIM}
      </span>
      {AFTER}
    </p>
  );
}

function LensPicture() {
  const reduce = useSafeReducedMotion();
  const areaRef = useRef<HTMLDivElement>(null);
  const claimRef = useRef<HTMLSpanElement>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  const rest = useRef({ x: 0, y: 0 });
  const spring = { stiffness: 240, damping: 26, mass: 0.7 };
  const cx = useSpring(0, spring);
  const cy = useSpring(0, spring);
  const lift = useSpring(0, { stiffness: 400, damping: 30 });

  useIsoLayoutEffect(() => {
    const el = areaRef.current;
    const claim = claimRef.current;
    if (!el || !claim) return;
    const measure = () => {
      const box = el.getBoundingClientRect();

      const lines = [...claim.getClientRects()];
      const c = lines.length ? lines.reduce((a, b) => (b.width > a.width ? b : a)) : claim.getBoundingClientRect();
      setArea({ w: box.width, h: box.height });
      const edge = LENS / 2 + 24;
      const x = Math.min(Math.max(c.right - box.left - 54, edge), box.width - edge);
      rest.current = { x, y: c.top - box.top + c.height / 2 };
      cx.jump(rest.current.x);
      cy.jump(rest.current.y);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cx, cy]);

  const to = (x: number, y: number) => {
    if (reduce) {
      cx.jump(x);
      cy.jump(y);
    } else {
      cx.set(x);
      cy.set(y);
    }
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = areaRef.current?.getBoundingClientRect();
    if (!box || event.pointerType === "touch") return;
    lift.set(1);
    to(event.clientX - box.left, event.clientY - box.top);
  };
  const leave = () => {
    lift.set(0);
    to(rest.current.x, rest.current.y);
  };

  return (
    <div
      ref={areaRef}
      onPointerMove={move}
      onPointerLeave={leave}
      className="relative size-full overflow-hidden [@media(pointer:fine)]:cursor-none"
    >
      <div className="absolute inset-0 [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent),linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]">
        <Paragraph claimRef={claimRef} />
      </div>
      {area.w > 0 && <Lens cx={cx} cy={cy} lift={lift} area={area} />}
    </div>
  );
}

function Lens({
  cx,
  cy,
  lift,
  area,
}: {
  cx: MotionValue<number>;
  cy: MotionValue<number>;
  lift: MotionValue<number>;
  area: { w: number; h: number };
}) {
  const x = useTransform(cx, (v) => v - LENS / 2);
  const y = useTransform(cy, (v) => v - LENS / 2);
  const innerX = useTransform(cx, (v) => LENS / 2 - v * ZOOM);
  const innerY = useTransform(cy, (v) => LENS / 2 - v * ZOOM);
  const scale = useTransform(lift, [0, 1], [1, 1.04]);
  const shadow = useTransform(
    lift,
    [0, 1],
    [
      "0 18px 36px -14px rgba(0,0,0,0.32), 0 4px 10px rgba(0,0,0,0.06)",
      "0 30px 50px -16px rgba(0,0,0,0.36), 0 6px 14px rgba(0,0,0,0.08)",
    ],
  );
  const reach = LENS / 2 + RIM - 3;
  const joint = LENS / 2 + reach * Math.SQRT1_2;

  return (
    <motion.div style={{ x, y, scale }} className="pointer-events-none absolute top-0 left-0" >
      <div style={{ width: LENS, height: LENS }} className="relative">

        <div
          className="absolute flex flex-col items-center"
          style={{ left: joint - 11, top: joint - 6, width: 22, rotate: "-45deg", transformOrigin: "50% 0" }}
        >
          <span className="h-4 w-[18px] rounded-[5px] bg-[linear-gradient(90deg,#a9a9a9,#f4f4f4_45%,#c4c4c4)] shadow-[0_1px_0_rgb(0_0_0/0.15)]" />
          <span className="-mt-0.5 h-[70px] w-[22px] rounded-b-full rounded-t-[8px] bg-[linear-gradient(90deg,#0d0d0d,#3b3b3b_42%,#161616)] shadow-[0_8px_16px_-6px_rgb(0_0_0/0.4)]" />
        </div>

        <motion.div
          style={{ inset: -RIM, boxShadow: shadow }}
          className="absolute rounded-full bg-[linear-gradient(145deg,#ffffff,#e4e4e4_55%,#cfcfcf)] ring-1 ring-black/10"
        />

        <div className="absolute inset-0 overflow-hidden rounded-full bg-(--card) shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]">
          <motion.div
            style={{ x: innerX, y: innerY, scale: ZOOM, originX: 0, originY: 0, width: area.w, height: area.h }}
            className="absolute top-0 left-0"
          >
            <Paragraph magnified />
          </motion.div>
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgb(255_255_255/0.7),transparent_38%)]" />
          <span className="absolute inset-0 rounded-full shadow-[inset_0_4px_12px_rgb(0_0_0/0.14),inset_0_-3px_8px_rgb(255_255_255/0.8)]" />
        </div>
      </div>
    </motion.div>
  );
}

const ENGINE_ROWS: { name: string; engine: Engine; result: string; found: boolean }[] = [
  { name: "ChatGPT", engine: "chatgpt", result: "Named #1", found: true },
  { name: "Claude", engine: "claude", result: "Cited", found: true },
  { name: "Gemini", engine: "gemini", result: "Named #2", found: true },
  { name: "Google", engine: "google", result: "Rank 2", found: true },
  { name: "Perplexity", engine: "perplexity", result: "Not named", found: false },
];

function EngineIcon({ engine }: { engine: Engine }) {
  return <EngineTile engine={engine} className="size-7 rounded-lg" />;
}

function ChecklistPicture() {
  const { ref, play, reduce } = usePlayOnce<HTMLDivElement>(0.6);
  const [checked, setChecked] = useState(0);

  useEffect(() => {
    if (!play) return;
    if (reduce) {
      setChecked(ENGINE_ROWS.length);
      return;
    }
    const timers = ENGINE_ROWS.map((_, i) => window.setTimeout(() => setChecked(i + 1), 600 + i * 450));
    return () => timers.forEach(clearTimeout);
  }, [play, reduce]);

  const all = checked === ENGINE_ROWS.length;

  return (
    <div ref={ref} className={cn("absolute inset-x-6 top-8 sm:inset-x-10 sm:top-10", FOOT_FADE)}>
      <div className={cn("overflow-hidden rounded-2xl bg-(--card)", SHADOW)}>
        <div className="flex h-12 items-center gap-3 border-b border-(--line) px-4">
          <span className="text-sm font-semibold whitespace-nowrap text-(--ink)">Daily check</span>
          <span className="hidden text-[13px] text-(--muted) sm:inline">9:00</span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-(--ink)">
            <Roll value={all ? "All engines checked" : `${checked} of ${ENGINE_ROWS.length}`} className="tabular-nums" />
            <motion.span
              initial={false}
              animate={all ? { opacity: 1, scale: 1, width: 18 } : { opacity: 0, scale: 0.5, width: 0 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 28 }}
              className="grid size-[18px] shrink-0 place-items-center rounded-full bg-[#22a447] text-white"
            >
              <IconCheck className="size-3" stroke={3} />
            </motion.span>
          </span>
        </div>
        <ul>
          {ENGINE_ROWS.map((row, i) => {
            const done = i < checked;
            const running = play && i === checked;
            return (
              <li key={row.name} className="flex h-12 items-center gap-3 border-b border-(--line) px-4">
                <EngineIcon engine={row.engine} />
                <span className="text-sm font-medium text-(--ink)">{row.name}</span>
                <span className="ml-auto flex h-5 items-center text-[13px] tabular-nums">
                  {done ? (
                    <motion.span
                      initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(2px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{ duration: 0.35, ease: EASE_OUT }}
                      className={cn(
                        "inline-flex items-center gap-1.5 font-medium",
                        row.found ? "text-(--ink)" : "text-[#b4232f]",
                      )}
                    >
                      <span className={cn("size-1.5 rounded-full", row.found ? "bg-[#22a447]" : "bg-[#f4525f]")} />
                      {row.result}
                    </motion.span>
                  ) : running ? (
                    <Spinner className="text-(--muted)" />
                  ) : (
                    <Bar className="w-14" />
                  )}
                </span>
              </li>
            );
          })}
          <li className="flex h-12 items-center gap-3 px-4">
            <span className="size-7 rounded-lg bg-(--bar)" />
            <Bar className="w-24" />
          </li>
        </ul>
      </div>
    </div>
  );
}

function FixPicture() {
  const { ref, play, reduce } = usePlayOnce<HTMLDivElement>(0.6);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!play) return;
    if (reduce) {
      setStep(3);
      return;
    }
    const timers = [
      window.setTimeout(() => setStep(1), 600),
      window.setTimeout(() => setStep(2), 2000),
      window.setTimeout(() => setStep(3), 2180),
    ];
    return () => timers.forEach(clearTimeout);
  }, [play, reduce]);

  const open = step >= 1;
  const applied = step >= 3;

  return (
    <div ref={ref} className={cn("absolute inset-x-6 top-8 sm:inset-x-10 sm:top-10", FOOT_FADE)}>
      <div className={cn("overflow-hidden rounded-2xl bg-(--card)", SHADOW)}>
        <div className="flex h-12 items-center gap-2 border-b border-(--line) pr-2 pl-4">
          <IconFileText className="size-4 shrink-0 text-(--muted)" stroke={1.75} />
          <span className="truncate text-sm font-medium text-(--ink)">ledgerly.com/mobile</span>
          <motion.span
            animate={{ scale: step === 2 ? 0.95 : 1, opacity: open ? 1 : 0.4 }}
            transition={reduce ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
            className={cn(
              "ml-auto inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-200",
              applied ? "bg-[#22a447] text-white" : "bg-(--ink) text-(--on-ink)",
            )}
          >
            <Roll value={applied ? "Applied" : "Apply fix"} />
          </motion.span>
        </div>
        <div className="space-y-3 px-4 pt-5 pb-8">
          <Bar className="h-3 w-40 bg-(--bar)" />
          <Bar className="w-[88%]" />
          <Bar className="w-[72%]" />
          <motion.div
            initial={false}
            animate={{ height: open ? "auto" : 0, marginTop: open ? 16 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT }}
            className="overflow-hidden"
          >

            <div className="relative pr-1 pl-4">
              <motion.span
                initial={false}
                animate={{ scaleY: open ? 1 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.5, ease: EASE_OUT, delay: open ? 0.15 : 0 }}
                style={{ originY: 0 }}
                className="absolute inset-y-0.5 left-0 w-[2px] rounded-full bg-[#22a447]"
              />
              <motion.div
                initial={false}
                animate={open ? "shown" : "hidden"}
                variants={{ shown: { transition: { staggerChildren: reduce ? 0 : 0.035, delayChildren: reduce ? 0 : 0.3 } } }}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="pt-0.5 text-sm leading-5 font-semibold text-(--ink)">
                    <Words text="Is there a mobile app?" reduce={reduce} />
                  </p>
                  <motion.span
                    variants={{ hidden: { opacity: 0, scale: 0.9 }, shown: { opacity: 1, scale: 1 } }}
                    transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }}
                    className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full bg-(--card) pr-2 pl-1.5 text-[11px] font-medium text-(--ink) shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_2px_6px_-2px_rgb(0_0_0/0.12)]"
                  >
                    <CitedMark className="size-3" />
                    Suggestion
                  </motion.span>
                </div>
                <p className="mt-1.5 text-[13px] leading-5 text-pretty text-(--body)">
                  <Words text="Yes. Ledgerly is on iOS and Android, and it syncs with the web app." reduce={reduce} />
                </p>
              </motion.div>
            </div>
          </motion.div>
          <Bar className="mt-4 w-[80%]" />
          <Bar className="w-[64%]" />
          <Bar className="w-[76%]" />
        </div>
      </div>
    </div>
  );
}

function Words({ text, reduce }: { text: string; reduce: boolean }) {
  return text.split(" ").map((word, i) => (
    <motion.span
      key={i}
      variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
      transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }}
    >
      {i > 0 && " "}
      {word}
    </motion.span>
  ));
}

const SHARES = [
  { name: "You", share: 31, color: "bg-(--card)", dot: "bg-(--card)" },
  { name: "Billwise", share: 24, color: "bg-[#6b6b6b]", dot: "bg-[#6b6b6b]" },
  { name: "Paytrail", share: 18, color: "bg-[#454545]", dot: "bg-[#454545]" },
  { name: "Others", share: 27, color: "bg-[#2a2a2a]", dot: "bg-[#2a2a2a] ring-1 ring-white/15" },
];

function SharePicture() {
  const { ref, play, reduce } = usePlayOnce<HTMLDivElement>(0.6);
  const value = useMotionValue(22);
  const label = useTransform(value, (v) => `${Math.round(v)}%`);

  useEffect(() => {
    if (!play) return;
    if (reduce) {
      value.jump(31);
      return;
    }
    const controls = animate(value, 31, { duration: 1.4, ease: [0.25, 0.8, 0.25, 1], delay: 0.5 });
    return () => controls.stop();
  }, [play, reduce, value]);

  return (
    <div ref={ref} className="absolute inset-0 grid place-items-center px-6 sm:px-10">
      <div className="w-full max-w-[340px]">
        <div className="text-[13px] text-[#a3a3a3]">Share of voice, invoicing prompts</div>
        <div className="mt-2 flex items-baseline gap-3 whitespace-nowrap">
          <motion.span className="text-[4rem] leading-none font-semibold tracking-[-0.05em] text-white tabular-nums">
            {label}
          </motion.span>
          <motion.span
            initial={false}
            animate={{ opacity: play ? 1 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.4, delay: 1.7 }}
            className="text-[13px] font-medium text-[#6fdc8c]"
          >
            +9 pts in 30 days
          </motion.span>
        </div>
        <div className="mt-7 flex h-2.5 gap-[3px]">
          {SHARES.map((s, i) => (
            <motion.span
              key={s.name}
              initial={false}
              animate={{ flexGrow: play ? s.share : 0.001 }}
              transition={reduce ? { duration: 0 } : { duration: 1, ease: EASE_OUT, delay: 0.5 + i * 0.09 }}
              className={cn("block min-w-0 basis-0 rounded-full", s.color)}
            />
          ))}
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
          {SHARES.map((s) => (
            <li key={s.name} className="flex items-center gap-2 text-[13px]">
              <span className={cn("size-2 rounded-full", s.dot)} />
              <span className={s.name === "You" ? "font-semibold text-white" : "text-[#a3a3a3]"}>{s.name}</span>
              <span className={cn("ml-auto tabular-nums", s.name === "You" ? "text-white" : "text-[#8a8a8a]")}>
                {s.share}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const FEATURES: { title: string; body: string; Picture: () => ReactNode; dark?: boolean }[] = [
  {
    title: "Catch wrong answers",
    body: "Neohub reads every answer about you and flags claims that are wrong or out of date, with the page that caused them.",
    Picture: LensPicture,
  },
  {
    title: "Every engine, every morning",
    body: "ChatGPT, Claude, Gemini, Perplexity and Google, checked each day with the questions your buyers really ask.",
    Picture: ChecklistPicture,
  },
  {
    title: "Fixes, not reports",
    body: "Every answer you lose comes with the page to change and a draft of the fix. Apply it, and the next check shows the result.",
    Picture: FixPicture,
  },
  {
    title: "Win the shortlist",
    body: "See how often AI names you next to your competitors, and which sources put them in the answer.",
    Picture: SharePicture,
    dark: true,
  },
];

export function Features() {
  const reduce = useSafeReducedMotion();

  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 px-4 py-28 sm:px-6 sm:py-36">
      <div className="mx-auto flex max-w-[1080px] flex-col items-center text-center">
        <p className="rounded-full bg-(--panel) px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-(--muted) uppercase">
          Features
        </p>
        <h2
          id="features-title"
          className="mt-5 text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-(--ink)"
        >
          See what AI tells your buyers
        </h2>
        <p className="mt-5 max-w-[46ch] text-base text-pretty text-(--muted) sm:text-[1.0625rem] sm:leading-7">
          Neohub asks the questions your customers ask, in every major engine, every day. Then it shows you what to fix
          so the answer names you.
        </p>

        <ul className="mt-16 grid w-full gap-4 sm:mt-20 md:grid-cols-2 md:gap-5">
          {FEATURES.map(({ title, body, Picture, dark }, index) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay: (index % 2) * 0.1 }}
              className={cn(
                "flex flex-col overflow-hidden rounded-[32px] px-6 pt-6 pb-9 sm:px-8 sm:pt-8 sm:pb-10",
                dark ? "bg-[#111111] dark:bg-[#161616] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]" : "bg-(--panel)",
              )}
            >

              <div aria-hidden className="relative -mx-6 -mt-6 h-[360px] text-left select-none sm:-mx-8 sm:-mt-8">
                <Picture />
              </div>
              <h3 className={cn("mt-8 text-lg font-semibold tracking-[-0.02em]", dark ? "text-white" : "text-(--ink)")}>
                {title}
              </h3>
              <span aria-hidden className={cn("mx-auto my-4 h-px w-16", dark ? "bg-white/15" : "bg-(--line)")} />
              <p
                className={cn(
                  "mx-auto max-w-[40ch] text-[15px] leading-6 text-pretty",
                  dark ? "text-[#a3a3a3]" : "text-(--muted)",
                )}
              >
                {body}
              </p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
