"use client";

import {
  IconCheck,
  IconBell,
  IconBrandSlack,
  IconCalendarCheck,
  IconChartBar,
  IconCode,
  IconHeadset,
  IconHistory,
  IconMessageSearch,
  IconPencilBolt,
  IconReportAnalytics,
  IconTags,
  IconUpload,
  IconUsers,
  type Icon,
} from "@tabler/icons-react";
import { motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Digits, Roll, useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { EngineTile, type Engine } from "@/components/ai-visibility-landing-page/logos";
import { FOCUS, PillButton, SIGNUP_HREF } from "@/components/ai-visibility-landing-page/ui";

type Feature = { Icon: Icon; bold?: string; text: string };
type Plan = {
  name: string;
  body: string;
  monthly: number;
  yearly: number;
  engines: Engine[];
  includesLabel: string;
  features: Feature[];
  featured?: boolean;
};

const ALL: Engine[] = ["chatgpt", "claude", "gemini", "perplexity", "google", "codex"];

const PLANS: Plan[] = [
  {
    name: "Starter",
    body: "For one brand finding its first AI mentions.",
    monthly: 49,
    yearly: 39,
    engines: ["chatgpt", "claude", "perplexity", "google"],
    includesLabel: "Starter includes",
    features: [
      { Icon: IconMessageSearch, bold: "100", text: "prompts tracked" },
      { Icon: IconTags, bold: "1", text: "brand" },
      { Icon: IconCalendarCheck, text: "Checks every morning" },
      { Icon: IconHistory, bold: "90 days", text: "of answer history" },
      { Icon: IconChartBar, text: "Visibility score and trends" },
      { Icon: IconBell, text: "Email alerts when you drop out" },
    ],
  },
  {
    name: "Growth",
    body: "For teams that want to win the answers they lose.",
    monthly: 149,
    yearly: 119,
    engines: ALL,
    includesLabel: "Everything in Starter, plus",
    featured: true,
    features: [
      { Icon: IconMessageSearch, bold: "500", text: "prompts tracked" },
      { Icon: IconTags, bold: "3", text: "brands" },
      { Icon: IconPencilBolt, bold: "20", text: "fix drafts a month" },
      { Icon: IconUsers, text: "Competitor share of voice" },
      { Icon: IconUpload, text: "Publish to Webflow and WordPress" },
      { Icon: IconBrandSlack, text: "Slack alerts" },
      { Icon: IconHistory, bold: "1 year", text: "of answer history" },
    ],
  },
  {
    name: "Agency",
    body: "For agencies that run AI visibility for clients.",
    monthly: 399,
    yearly: 319,
    engines: ALL,
    includesLabel: "Everything in Growth, plus",
    features: [
      { Icon: IconMessageSearch, bold: "2,000", text: "prompts tracked" },
      { Icon: IconTags, bold: "15", text: "brands" },
      { Icon: IconPencilBolt, bold: "Unlimited", text: "fix drafts" },
      { Icon: IconReportAnalytics, text: "Client reports with your logo" },
      { Icon: IconCode, text: "API access" },
      { Icon: IconHeadset, text: "Priority support" },
    ],
  },
];

function FeatureRow({ feature, dark }: { feature: Feature; dark?: boolean }) {
  const { bold, text } = feature;
  return (
    <li className={cn("flex items-center gap-2.5 text-sm", dark ? "text-[#d4d4d4]" : "text-(--body)")}>

      <span
        aria-hidden
        className={cn(
          "grid size-4 shrink-0 place-items-center rounded-full",
          dark ? "bg-[#ffffff] text-[#111111]" : "bg-(--ink) text-(--on-ink)",
        )}
      >
        <IconCheck className="size-2.5" stroke={3.5} />
      </span>
      <span>
        {bold && <span className={cn("font-semibold", dark ? "text-white" : "text-(--ink)")}>{bold} </span>}
        {text}
      </span>
    </li>
  );
}

function Toggle({ yearly, onChange }: { yearly: boolean; onChange: (yearly: boolean) => void }) {
  const reduce = useSafeReducedMotion();
  return (
    <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full bg-(--panel) p-1">
      {[false, true].map((option) => {
        const active = yearly === option;
        return (
          <button
            key={String(option)}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onKeyDown={(event) => {
              if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
              event.preventDefault();
              const button = event.currentTarget;
              const other = option ? button.previousElementSibling : button.nextElementSibling;
              if (other instanceof HTMLButtonElement) {
                other.focus();
                onChange(!option);
              }
            }}
            onClick={() => onChange(option)}
            className={cn(
              "relative flex h-9 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors duration-150",
              FOCUS,
              active ? "text-(--ink)" : "text-(--muted) hover:text-(--ink)",
            )}
          >
            {active && (
              <motion.span
                layoutId="billing-pill"
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
                className="absolute inset-0 rounded-full bg-(--card) shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_3px_rgb(0_0_0/0.1)]"
              />
            )}
            <span className="relative">{option ? "Yearly" : "Monthly"}</span>
            {option && (
              <span className="relative rounded-full bg-[#1a5cff]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#1a5cff]">
                −20%
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function PlanCard({ plan, yearly }: { plan: Plan; yearly: boolean }) {
  const dark = plan.featured;
  const price = yearly ? plan.yearly : plan.monthly;
  return (
    <li
      className={cn(
        "flex flex-col rounded-[28px] p-1.5",
        dark ? "bg-[#111111] lg:-my-3 dark:bg-[#161616] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]" : "bg-(--panel)",
      )}
    >

      <div
        className={cn(
          "rounded-[22px] px-6 pt-6 pb-7",
          dark ? "bg-[#1d1d1d] shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]" : "bg-(--card) shadow-[0_0_0_1px_rgb(0_0_0/0.04)]",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className={cn("text-lg font-semibold tracking-[-0.02em]", dark ? "text-white" : "text-(--ink)")}>
            {plan.name}
          </h3>
          {dark && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-[#d4d4d4]">
              Most teams pick this
            </span>
          )}
        </div>
        <p className={cn("mt-1.5 max-w-[30ch] text-sm leading-[1.5]", dark ? "text-[#a3a3a3]" : "text-(--muted)")}>
          {plan.body}
        </p>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-6 pb-7">
        <div className="flex items-baseline gap-1.5">
          <span
            className={cn(
              "text-[2.75rem] leading-none font-semibold tracking-[-0.045em] tabular-nums",
              dark ? "text-white" : "text-(--ink)",
            )}
          >
            $<Digits value={String(price)} />
          </span>
          <span className={cn("text-sm", dark ? "text-[#a3a3a3]" : "text-(--muted)")}>/ month</span>
        </div>
        <p className={cn("mt-2 text-xs", dark ? "text-[#8a8a8a]" : "text-(--muted)")}>
          <Roll value={yearly ? `Billed $${(price * 12).toLocaleString("en-US")} a year` : "Billed monthly, cancel any time"} />
        </p>

        <div className="mt-5 flex items-center gap-1.5" aria-label={`Checks ${plan.engines.length} engines`}>
          {plan.engines.map((engine) => (
            <EngineTile key={engine} engine={engine} className="size-6 rounded-md" />
          ))}
          <span className={cn("ml-1 text-xs", dark ? "text-[#8a8a8a]" : "text-(--muted)")}>
            {plan.engines.length === ALL.length ? "All engines" : `${plan.engines.length} engines`}
          </span>
        </div>

        <PillButton href={SIGNUP_HREF} variant={dark ? "blue" : "white"} className="mt-6 w-full">
          Start 14-day trial
        </PillButton>

        <div className={cn("mt-7 border-t pt-6", dark ? "border-white/10" : "border-(--line)")}>
          <p
            className={cn(
              "font-mono text-[11px] tracking-[0.08em] uppercase",
              dark ? "text-[#8a8a8a]" : "text-(--muted)",
            )}
          >
            {plan.includesLabel}
          </p>
          <ul className="mt-4 space-y-3">
            {plan.features.map((feature) => (
              <FeatureRow key={feature.text} feature={feature} dark={dark} />
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

export function Pricing() {
  const [yearly, setYearly] = useState(true);

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-24 px-4 py-28 sm:px-6 sm:py-36">
      <div className="mx-auto max-w-[1120px]">
        <div className="flex flex-col items-center text-center">
          <p className="rounded-full bg-(--panel) px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-(--muted) uppercase">
            Pricing
          </p>
          <h2
            id="pricing-title"
            className="mt-5 text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-(--ink)"
          >
            Pay for the prompts you track
          </h2>
          <p className="mt-5 max-w-[46ch] text-base text-pretty text-(--muted) sm:text-[1.0625rem] sm:leading-7">
            Every plan checks every morning. Try any plan free for 14 days, with no card needed.
          </p>
          <div className="mt-8">
            <Toggle yearly={yearly} onChange={setYearly} />
          </div>
        </div>

        <ul className="mt-14 grid items-stretch gap-4 sm:mt-16 lg:grid-cols-3 lg:gap-5">
          {PLANS.map((plan) => (
            <PlanCard key={plan.name} plan={plan} yearly={yearly} />
          ))}
        </ul>
      </div>
    </section>
  );
}
