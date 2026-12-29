"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { EngineTile } from "@/components/ai-visibility-landing-page/logos";
import { EASE_OUT, FOCUS } from "@/components/ai-visibility-landing-page/ui";

const LINK = "font-medium text-(--ink) underline decoration-[#c4c4c4] underline-offset-[3px] hover:decoration-(--ink)";

const GROUPS: { title: string; items: { q: string; a: ReactNode }[] }[] = [
  {
    title: "Getting started",
    items: [
      {
        q: "Is this just SEO with a new name?",
        a: (
          <>
            <p>
              No. SEO tools track where your pages rank. Neohub tracks what AI assistants say when your buyers ask for a
              tool like yours: if they name you, cite your pages, or leave you out, and which sources they read first.
            </p>
            <p>Good SEO still helps, because assistants read the same pages. Neohub shows which of them matter.</p>
          </>
        ),
      },
      {
        q: "Which prompts should we track?",
        a: (
          <p>
            Neohub suggests a starting set from your site, your competitors and the questions people ask in your
            category. Keep the ones that sound like your buyers, add your own, and{" "}
            <a href="#how-title" className={LINK}>
              see how checks run
            </a>
            .
          </p>
        ),
      },
      {
        q: "How long does setup take?",
        a: <p>About two minutes. Add your domain, keep or edit the suggested prompts, and the first check runs at once.</p>,
      },
    ],
  },
  {
    title: "How checks work",
    items: [
      {
        q: "How do you get answers from ChatGPT, Claude and the others?",
        a: (
          <p>
            Every morning Neohub asks each engine your prompts the way a person would, from several regions, and saves
            the full answer with its sources. You see the same answer your buyer saw.
          </p>
        ),
      },
      {
        q: "Can you guarantee that AI will name us?",
        a: (
          <>
            <p>
              No, and nobody honest can. Assistants decide on their own. What Neohub does is show what they read and what
              is missing, draft the fix, and measure whether the next answer changed.
            </p>
            <p>Most teams see their first new mention within a few weeks of publishing fixes.</p>
          </>
        ),
      },
      {
        q: "How fast do fixes show up?",
        a: (
          <p>
            The next check runs the morning after you publish. Engines that search the web can pick a change up within
            days; others update more slowly, and Neohub keeps the history so you can see when each one moved.
          </p>
        ),
      },
    ],
  },
  {
    title: "Plans and data",
    items: [
      {
        q: "Do you store our data or train on it?",
        a: (
          <p>
            We store your prompts and the answers we collect, in your workspace only. We never train models on them,
            and you can export or delete everything at any time.
          </p>
        ),
      },
      {
        q: "Can we change plans later?",
        a: (
          <p>
            Yes. Move up or down at any time; we prorate the difference. Compare plans on the{" "}
            <a href="#pricing" className={LINK}>
              pricing
            </a>{" "}
            section.
          </p>
        ),
      },
      {
        q: "Do you work with agencies?",
        a: <p>Yes. The Agency plan has 15 brands, client reports with your logo and API access for your own dashboards.</p>,
      },
    ],
  },
];

function Toggle({ open }: { open: boolean }) {
  const reduce = useSafeReducedMotion();
  const t = reduce ? { duration: 0 } : { duration: 0.25, ease: EASE_OUT };
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full transition-[background-color,color] duration-250",
        open ? "bg-transparent text-(--ink) shadow-[inset_0_0_0_1.5px_var(--ink)]" : "bg-(--ink) text-(--on-ink)",
      )}
    >
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none">
        <path d="M2.5 8h11" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
        <motion.path
          d="M8 2.5v11"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          initial={false}
          animate={{ scaleY: open ? 0 : 1, opacity: open ? 0 : 1 }}
          transition={t}
          style={{ originX: "50%", originY: "50%" }}
        />
      </svg>
    </span>
  );
}

function Row({
  q,
  a,
  open,
  first,
  nextOpen,
  onToggle,
}: {
  q: string;
  a: ReactNode;
  open: boolean;
  first: boolean;

  nextOpen: boolean;
  onToggle: () => void;
}) {
  const reduce = useSafeReducedMotion();
  const id = useId();
  return (

    <li
      className={cn(
        "relative rounded-[24px] px-5 transition-colors duration-250 motion-reduce:transition-none sm:px-6",
        open ? "z-10 bg-(--panel)" : "bg-transparent",
      )}
    >

      {first && (
        <span aria-hidden className={cn("absolute inset-x-0 top-0 h-px bg-(--line)", open && "opacity-0")} />
      )}
      <span
        aria-hidden
        className={cn("absolute inset-x-0 bottom-0 h-px bg-(--line)", (open || nextOpen) && "opacity-0")}
      />
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className={cn(
            "flex w-full items-center justify-between gap-6 py-5 text-left text-base font-medium text-(--ink) sm:py-6 sm:text-[17px]",
            FOCUS,
            "focus-visible:ring-offset-4",
          )}
        >
          {q}
          <Toggle open={open} />
        </button>
      </h4>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            role="region"
            aria-label={q}
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.35, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT, delay: 0.08 }}
              className="max-w-[60ch] space-y-3 pr-14 pb-6 text-[15px] leading-7 text-(--body)"
            >
              {a}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function Spot() {
  return (
    <div aria-hidden className="relative mx-auto h-[180px] w-[280px] select-none sm:mx-0">
      <div className="absolute top-0 right-0 rounded-[18px] rounded-br-[6px] bg-(--ink) px-4 py-2.5 text-[13px] text-(--on-ink) shadow-[0_8px_20px_-10px_rgb(0_0_0/0.4)]">
        Will AI recommend us?
      </div>
      <div className="absolute top-[64px] left-0 flex items-center gap-2 rounded-[18px] rounded-tl-[6px] bg-(--card) px-3 py-2.5 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_10px_24px_-14px_rgb(0_0_0/0.3)]">
        {(["chatgpt", "claude", "perplexity"] as const).map((engine) => (
          <EngineTile key={engine} engine={engine} className="size-6 rounded-md" />
        ))}
        <span className="flex gap-1 pl-1">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-[#c4c4c4]" />
          ))}
        </span>
      </div>
      <div className="absolute right-6 bottom-0 rounded-[18px] rounded-br-[6px] bg-(--panel) px-4 py-2.5 text-[13px] text-(--ink)">
        Here is what they say today.
      </div>
    </div>
  );
}

export function Faq() {

  const [openQuestion, setOpenQuestion] = useState<string | null>(GROUPS[0].items[0].q);
  return (
    <section aria-labelledby="faq-title" className="px-4 py-28 sm:px-6 sm:py-36">
      <div className="mx-auto max-w-[880px]">
        <div className="grid items-center gap-12 sm:grid-cols-[minmax(0,1fr)_280px]">
          <div>
            <p className="inline-flex rounded-full bg-(--panel) px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-(--muted) uppercase">
              FAQ
            </p>
            <h2
              id="faq-title"
              className="mt-5 text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-(--ink)"
            >
              Questions, answered
            </h2>
            <p className="mt-5 max-w-[44ch] text-base text-pretty text-(--muted) sm:text-[1.0625rem] sm:leading-7">
              What Neohub checks, how it gets answers, and what happens to your data. Still stuck?{" "}
              <a href="#contact" className={LINK}>
                Talk to us
              </a>
              .
            </p>
          </div>
          <Spot />
        </div>

        <div className="mt-20 space-y-20 sm:mt-24 sm:space-y-24">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="text-center text-[22px] font-medium tracking-[-0.02em] text-(--ink) sm:text-[26px]">
                {group.title}
              </h3>
              <ul className="mt-8">
                {group.items.map((item, i) => (
                  <Row
                    key={item.q}
                    q={item.q}
                    a={item.a}
                    first={i === 0}
                    nextOpen={openQuestion === group.items[i + 1]?.q}
                    open={openQuestion === item.q}
                    onToggle={() => setOpenQuestion((current) => (current === item.q ? null : item.q))}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
