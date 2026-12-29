"use client";

import { useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { IconArrowRight } from "@tabler/icons-react";
import { motion, type Transition } from "motion/react";
import { Fragment } from "react";
import { EngineTile, type Engine } from "@/components/ai-visibility-landing-page/logos";
import { ProductPanel } from "@/components/ai-visibility-landing-page/product-panel";
import { EASE_OUT, PillButton, SIGNUP_HREF } from "@/components/ai-visibility-landing-page/ui";

const LINE_STAGGER = 0.09;

type Part = string | { engine: Engine; label: string };

const LINES: Part[][] = [
  ["Get found on", { engine: "google", label: "Google," }],
  [{ engine: "chatgpt", label: "ChatGPT," }, { engine: "claude", label: "Claude," }, { engine: "codex", label: "Codex" }],
  ["and", { engine: "perplexity", label: "every" }, "AI answer"],
];

function InlineIcon({ engine, delay, transition }: { engine: Engine; delay: number; transition: Transition | null }) {
  return (
    <motion.span
      aria-hidden
      initial={{ width: "0em" }}
      animate={{ width: "1.02em" }}
      transition={transition ?? { duration: 0.6, ease: EASE_OUT, delay }}
      className="inline-flex -translate-y-[0.06em] align-middle"
    >
      <motion.span
        initial={{ opacity: 0, scale: 0.4, rotate: -12 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={transition ?? { type: "spring", stiffness: 380, damping: 20, delay: delay + 0.12 }}
        className="inline-flex"
      >
        <EngineTile engine={engine} className="size-[0.78em] rounded-[0.24em]" />
      </motion.span>
    </motion.span>
  );
}

export function Hero() {
  const reduce = useSafeReducedMotion();
  const instant: Transition | null = reduce ? { duration: 0 } : null;
  const reveal = (delay: number): Transition => instant ?? { duration: 0.7, ease: EASE_OUT, delay };
  const hidden = { opacity: 0, filter: "blur(10px)", y: 12 };
  const shown = { opacity: 1, filter: "blur(0px)", y: 0 };
  const afterLines = LINES.length * LINE_STAGGER;

  return (
    <section aria-labelledby="hero-title" className="px-4 pt-[calc(3.5rem+clamp(4.5rem,13vh,8.5rem))] sm:px-6">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center text-center">
        <h1
          id="hero-title"
          className="text-[clamp(2rem,5vw,4rem)] leading-[1.04] font-semibold tracking-[-0.045em] text-balance text-(--ink)"
        >
          {LINES.map((line, index) => {
            const delay = index * LINE_STAGGER;
            return (
              <motion.span
                key={index}
                initial={hidden}
                animate={shown}
                transition={reveal(delay)}
                className="block sm:whitespace-nowrap"
              >
                {line.map((part, partIndex) => (
                  <Fragment key={partIndex}>
                    {partIndex > 0 && " "}
                    {typeof part === "string" ? (
                      part
                    ) : (
                      <span className="whitespace-nowrap">
                        <InlineIcon engine={part.engine} delay={delay + 0.45} transition={instant} />
                        {part.label}
                      </span>
                    )}
                  </Fragment>
                ))}
              </motion.span>
            );
          })}
        </h1>

        <motion.p
          initial={hidden}
          animate={shown}
          transition={reveal(afterLines + 0.05)}
          className="mt-6 max-w-[42ch] text-base text-pretty text-(--muted) sm:text-[1.0625rem] sm:leading-7"
        >
          Neohub checks what Google and AI assistants say about your brand every day, and shows you which pages to fix so
          they mention you more.
        </motion.p>

        <motion.div
          initial={hidden}
          animate={shown}
          transition={reveal(afterLines + 0.15)}
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >
          <PillButton href={SIGNUP_HREF}>Start for free</PillButton>
          <PillButton href="#demo" variant="secondary" className="group">
            See it on your site
            <IconArrowRight
              className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
              stroke={2}
              aria-hidden
            />
          </PillButton>
        </motion.div>
      </div>

      <motion.div
        id="product"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={instant ?? { duration: 0.8, ease: EASE_OUT, delay: afterLines + 0.3 }}
        className="mx-auto mt-16 max-w-[1200px] scroll-mt-20 sm:mt-20"
      >
        <ProductPanel />
      </motion.div>

      <LogoStrip />
    </section>
  );
}

const LOGOS = [
  { name: "Granola", src: "https://assets.aceternity.com/logos/granola.png" },
  { name: "Character AI", src: "https://assets.aceternity.com/logos/characterai.png" },
  { name: "Hello Patient", src: "https://assets.aceternity.com/logos/hello-patient.png" },
  { name: "Portola", src: "https://assets.aceternity.com/logos/portola.png" },
  { name: "Oracle", src: "https://assets.aceternity.com/logos/oracle.png" },
  { name: "Vercel", src: "https://assets.aceternity.com/logos/vercel.png" },
];

function LogoStrip() {
  return (
    <div id="customers" className="mx-auto max-w-[1200px] scroll-mt-20 pt-16 pb-16 sm:pt-20">
      <p className="text-center text-xs font-medium text-(--muted)">Trusted by teams at</p>
      <ul className="mt-6 grid grid-cols-2 place-items-center gap-x-8 gap-y-7 sm:grid-cols-3 lg:flex lg:flex-wrap lg:justify-center lg:gap-x-14">
        {LOGOS.map((logo) => (
          <li key={logo.name}>
            <img
              src={logo.src}
              alt={logo.name}
              width={120}
              height={28}
              loading="lazy"
              decoding="async"
              className="h-6 w-auto max-w-[112px] object-contain opacity-55 brightness-0 dark:opacity-70 dark:invert"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
