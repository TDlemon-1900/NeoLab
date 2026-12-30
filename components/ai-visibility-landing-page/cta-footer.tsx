"use client";

import { IconArrowRight, IconBrandGithub, IconBrandLinkedin, IconBrandX, IconBrandYoutube } from "@tabler/icons-react";
import { motion } from "motion/react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { AccountButton, CitedMark, EASE_OUT, FOCUS, Wordmark } from "@/components/ai-visibility-landing-page/ui";

const COLUMNS = [
  { title: "Product", links: ["Features", "How it works", "Pricing", "Changelog"] },
  { title: "Engines", links: ["ChatGPT", "Claude", "Gemini", "Perplexity", "Google AI Overviews", "Codex"] },
  { title: "Resources", links: ["Guides", "AI visibility report", "Docs", "API"] },
  { title: "Company", links: ["About", "Customers", "Careers", "Contact"] },
];

const SOCIAL = [
  { label: "Neohub on X", Icon: IconBrandX },
  { label: "Neohub on LinkedIn", Icon: IconBrandLinkedin },
  { label: "Neohub on GitHub", Icon: IconBrandGithub },
  { label: "Neohub on YouTube", Icon: IconBrandYoutube },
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
  const { data: session } = authClient.useSession();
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
          {!session && <AccountButton action="注册" />}
          <motion.a
            href="#demo"
            whileHover="hover"
            className={cn("inline-flex items-center gap-1.5 rounded-full px-1 text-sm font-medium text-(--ink)", FOCUS)}
          >
            Book a 15-minute demo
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
        <div className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-[30ch] text-sm leading-6 text-(--muted)">
              Get found on Google, ChatGPT, Claude and every AI answer.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-(--panel) px-3 py-1.5 text-xs text-(--ink)">
              <span className="size-1.5 rounded-full bg-[#22a447]" />
              All engines checked today at 9:00
            </p>
            <ul className="mt-6 flex items-center gap-1">
              {SOCIAL.map(({ label, Icon }) => (
                <li key={label}>
                  <a
                    href="#"
                    aria-label={label}
                    className={cn(
                      "grid size-9 place-items-center rounded-full text-(--muted) transition-colors duration-150 hover:bg-(--panel) hover:text-(--ink)",
                      FOCUS,
                    )}
                  >
                    <Icon className="size-[18px]" stroke={1.75} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-semibold text-(--ink)">{column.title}</h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#" className={LINK}>
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-4 border-t border-(--line) py-6 text-xs text-(--muted) sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Neohub, Inc. All rights reserved.</p>
          <ul className="flex gap-6">
            {["Privacy", "Terms", "Security"].map((item) => (
              <li key={item}>
                <a href="#" className={cn(LINK, "text-xs")}>
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
