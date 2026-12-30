"use client";

import { IconArrowRight, IconArrowUp } from "@tabler/icons-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { CitedMark, EASE_OUT, FOCUS, SignupButton, Wordmark } from "@/components/ai-visibility-landing-page/ui";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-title" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Sample answers", href: "#answers-title" },
      { label: "Customers", href: "#customers" },
      { label: "FAQ", href: "#faq-title" },
    ],
  },
];

const LINK = cn("rounded-sm text-sm text-(--muted) transition-colors duration-150 hover:text-(--ink)", FOCUS);

function AppIcon() {
  return (
    <div aria-hidden className="relative grid place-items-center">
      <span
        className="relative grid size-20 place-items-center rounded-[24px] text-white"
        style={{
          background: "linear-gradient(#333333 0%, #1a1a1a 100%)",
          boxShadow: [
            "inset 0 1px 0 rgb(255 255 255 / 0.22)",
            "inset 0 0 0 1px rgb(255 255 255 / 0.12)",
            "0 0 0 1px #1a1a1a",
            "0 2px 3px rgb(0 0 0 / 0.16)",
            "0 10px 18px -6px rgb(0 0 0 / 0.25)",
            "0 28px 48px -20px rgb(10 75 255 / 0.18)",
          ].join(", "),
        }}
      >
        <CitedMark className="size-10" />
      </span>
    </div>
  );
}

export function Cta() {
  const reduce = useSafeReducedMotion();
  const rise = (i: number) => ({
    initial: { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.5 },
    transition: reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay: i * 0.08 },
  });

  return (
    <section id="start" aria-labelledby="cta-title" className="scroll-mt-24 px-4 pt-28 pb-24 sm:px-6 sm:pt-36 sm:pb-32">
      <div className="mx-auto flex max-w-[640px] flex-col items-center text-center">
        <motion.div {...rise(0)}>
          <AppIcon />
        </motion.div>
        <motion.h2
          {...rise(1)}
          id="cta-title"
          className="mt-12 text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.04] font-semibold tracking-[-0.045em] text-balance text-(--ink)"
        >
          See what AI says
          <br />
          about you tomorrow
        </motion.h2>
        <motion.p {...rise(2)} className="mt-5 max-w-[42ch] text-base text-pretty text-(--muted) sm:text-[1.0625rem] sm:leading-7">
          Add your domain tonight. By 9:00 tomorrow you will know where ChatGPT, Claude and the rest name you, and
          what to fix where they do not.
        </motion.p>
        <motion.div {...rise(3)} className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <SignupButton lang="zh-CN">注册</SignupButton>
          <motion.a
            href="#product"
            whileHover="hover"
            className={cn("inline-flex items-center gap-1.5 rounded-full px-1 text-sm font-medium text-(--ink)", FOCUS)}
          >
            View product demo
            <motion.span
              variants={{ hover: { x: reduce ? 0 : 3 } }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="inline-flex"
            >
              <IconArrowRight className="size-4" stroke={2} aria-hidden />
            </motion.span>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-(--line) px-4 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid gap-8 py-10 sm:grid-cols-2 sm:py-14 lg:gap-16">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-[30ch] text-sm leading-6 text-(--muted)">
              Get found on Google, ChatGPT, Claude and every AI answer.
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-6">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-semibold text-(--ink)">{column.title}</h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map(({ label, href }) => (
                    <li key={href}>
                      <a href={href} className={LINK}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-(--line) py-4 text-xs text-(--muted)">
          <p>© 2026 Neohub</p>
          <nav lang="zh-CN" aria-label="条款与隐私" className="order-last flex w-full gap-6 sm:order-none sm:w-auto">
            <a href="/terms" className={cn(LINK, "inline-flex min-h-11 items-center")}>服务条款</a>
            <a href="/privacy" className={cn(LINK, "inline-flex min-h-11 items-center")}>隐私政策</a>
          </nav>
          <a href="#top" className={cn(LINK, "inline-flex h-10 items-center gap-1.5 text-xs")}>
            Back to top
            <IconArrowUp className="size-4" stroke={1.75} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
