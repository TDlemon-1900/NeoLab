"use client";

import { wrap } from "motion";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { ENGINES, EngineTile, type Engine } from "@/components/ai-visibility-landing-page/logos";

type Outcome = { label: string; tone: "good" | "bad" | "plain" };

const IMG = (name: string) => `https://assets.aceternity.com/templates/${name}.webp`;

const CARDS: {
  engine: Engine;
  when: string;
  question: string;
  answer: string;
  outcome: Outcome;
  source: string;
  image: string;

  also: { image: string; domain: string };

  media: "pair" | "single" | "none";
}[] = [
  {
    engine: "chatgpt",
    when: "Today",
    question: "Best invoicing app for freelancers?",
    answer: "For most freelancers, **Ledgerly** is the best pick: recurring invoices and automatic reminders for late clients.",
    image: IMG("simplistic-saas-template-1"),
    also: { image: IMG("minimalist-portfolio-template-1"), domain: "billwise.io" },
    media: "pair",
    outcome: { label: "Named #1", tone: "good" },
    source: "ledgerly.com/pricing",
  },
  {
    engine: "perplexity",
    when: "Today",
    question: "Invoice app that bills in euros and dollars",
    answer: "Billwise and Paytrail both handle multi-currency billing, with tax added per country.",
    image: IMG("Agenlabs"),
    also: { image: IMG("startup-2"), domain: "paytrail.app" },
    media: "none",
    outcome: { label: "Not named", tone: "bad" },
    source: "billwise.io/currencies",
  },
  {
    engine: "claude",
    when: "Today",
    question: "Is Ledgerly worth it for a small studio?",
    answer: "Yes, for most small studios. **Ledgerly** keeps shared clients, time-based invoices and reminders in one place.",
    image: IMG("startup-1"),
    also: { image: IMG("sidefolio"), domain: "g2.com" },
    media: "single",
    outcome: { label: "Cited", tone: "good" },
    source: "ledgerly.com/studios",
  },
  {
    engine: "codex",
    when: "Yesterday",
    question: "Add invoicing to my app with an API",
    answer: "Use Stripe Invoicing for card-first flows, or the **Ledgerly** REST API if you need recurring invoices out of the box.",
    image: IMG("Devpro"),
    also: { image: IMG("startup-3"), domain: "stripe.com" },
    media: "none",
    outcome: { label: "Named #2", tone: "good" },
    source: "docs.ledgerly.com/api",
  },
  {
    engine: "google",
    when: "Yesterday",
    question: "Free invoice template for freelancers",
    answer: "Free templates from Canva, Paytrail and Google Docs, ready to fill in and send as a PDF.",
    image: IMG("productized-agency-1"),
    also: { image: IMG("playful-min"), domain: "canva.com" },
    media: "pair",
    outcome: { label: "Not named", tone: "bad" },
    source: "paytrail.app/templates",
  },
  {
    engine: "gemini",
    when: "Yesterday",
    question: "How do I chase late invoices automatically?",
    answer: "Tools like Billwise and **Ledgerly** send polite reminders on a schedule until the invoice is paid.",
    image: IMG("ai-saas"),
    also: { image: IMG("schedule-1-min"), domain: "billwise.io" },
    media: "none",
    outcome: { label: "Named #2", tone: "good" },
    source: "ledgerly.com/reminders",
  },
  {
    engine: "chatgpt",
    when: "2 days ago",
    question: "Ledgerly vs Paytrail",
    answer: "**Ledgerly** wins on multi-currency and reminders; Paytrail costs $2 less a month for single-currency billing.",
    image: IMG("Foxtrot"),
    also: { image: IMG("startup-4"), domain: "paytrail.app" },
    media: "single",
    outcome: { label: "Named #1", tone: "good" },
    source: "ledgerly.com/compare/paytrail",
  },
  {
    engine: "claude",
    when: "2 days ago",
    question: "Best invoicing app for agencies",
    answer: "Billwise is built for larger teams. **Ledgerly** suits agencies under ten people that bill many currencies.",
    image: IMG("design-development-studio-1"),
    also: { image: IMG("cryptgen-1"), domain: "billwise.io" },
    media: "none",
    outcome: { label: "Named #2", tone: "good" },
    source: "billwise.io/agencies",
  },
];

function Highlighted({ text }: { text: string }) {
  return text.split("**").map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-[3px] bg-[#63d94e]/25 px-0.5 font-semibold text-(--ink)">
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function verdict(outcome: Outcome) {
  if (outcome.label === "Cited") return "Ledgerly cited as a source";
  if (outcome.label === "Not named") return "Ledgerly not named";
  return `Ledgerly ${outcome.label.replace("Named", "named")}`;
}

const DOT: Record<Outcome["tone"], string> = {
  good: "bg-[#22a447]",
  bad: "bg-[#f4525f]",
  plain: "bg-[#a3a3a3]",
};

function Shot({ image, domain, className }: { image: string; domain: string; className: string }) {
  return (
    <figure className="shrink-0">
      <img
        src={image}
        alt={`Page from ${domain}`}
        loading="lazy"
        decoding="async"
        className={cn("rounded-lg bg-(--panel) object-cover object-top shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]", className)}
      />
      <figcaption className="mt-1 truncate text-[11px] text-(--muted)">{domain}</figcaption>
    </figure>
  );
}

function AnswerCard({ card }: { card: (typeof CARDS)[number] }) {
  const domain = card.source.split("/")[0];
  const text = (clamp: string) => (
    <p className={cn("shrink-0 text-[13px] leading-[1.55] text-pretty text-(--body)", clamp)}>
      <Highlighted text={card.answer} />
    </p>
  );

  return (
    <article className="flex w-[320px] shrink-0 flex-col rounded-[24px] bg-(--panel) p-1.5 sm:aspect-video sm:w-[480px]">
      <div className="flex min-h-0 flex-1 flex-col rounded-[18px] bg-(--card) p-4 shadow-[0_0_0_1px_rgb(0_0_0/0.04)]">
        <div className="flex items-center gap-2">
          <EngineTile engine={card.engine} className="size-5 rounded-md" />
          <span className="text-[13px] font-medium text-(--ink)">{ENGINES[card.engine].name}</span>
          <span className="ml-auto truncate rounded-full bg-(--panel) px-2.5 py-0.5 text-xs text-(--ink)">
            {card.question}
          </span>
        </div>

        {card.media === "pair" && (
          <>
            <div className="mt-3">{text("line-clamp-2")}</div>
            <div className="mt-auto flex gap-2.5 pt-2.5">
              <Shot image={card.image} domain={domain} className="aspect-[4/3] w-[104px] sm:w-[112px]" />
              <Shot image={card.also.image} domain={card.also.domain} className="aspect-[4/3] w-[104px] sm:w-[112px]" />
            </div>
          </>
        )}

        {card.media === "single" && (
          <div className="mt-3 flex min-h-0 flex-1 gap-4">
            <div className="min-w-0 flex-1">{text("line-clamp-5")}</div>
            <Shot image={card.image} domain={domain} className="aspect-[4/5] w-[88px] sm:w-[100px]" />
          </div>
        )}

        {card.media === "none" && (
          <>
            <div className="mt-3">{text("line-clamp-3")}</div>

            <div className="mt-auto pt-3">
              <div className="text-[11px] font-medium text-(--muted)">Sources</div>
              <ul className="mt-1.5 divide-y divide-(--line) rounded-xl shadow-[inset_0_0_0_1px_var(--line)]">
                {[card.source, `${card.also.domain}/compare`].map((site, i) => (
                  <li key={site} className="flex h-8 items-center gap-2 px-3 text-xs">
                    <span className="w-3 text-(--muted) tabular-nums">{i + 1}</span>
                    <span className="truncate text-(--ink)">{site.split("/")[0]}</span>
                    <span className="truncate text-(--muted)">/{site.split("/").slice(1).join("/")}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>

      <div className="flex h-9 shrink-0 items-center gap-2 px-3 text-xs sm:h-10">
        <span className={cn("size-1.5 shrink-0 rounded-full", DOT[card.outcome.tone])} />
        <span className={cn("font-semibold", card.outcome.tone === "bad" ? "text-[#b4232f]" : "text-(--ink)")}>
          {verdict(card.outcome)}
        </span>
        <span className="ml-auto shrink-0 text-(--muted)">{card.when}</span>
      </div>
    </article>
  );
}

const SPEED = 24;
const HOVER_BOOST = 2.4;

function ArcItem({
  card,
  index,
  spacing,
  belt,
  radius,
  half,
  progress,
}: {
  card: (typeof CARDS)[number];
  index: number;
  spacing: number;
  belt: number;
  radius: number;
  half: number;
  progress: MotionValue<number>;
}) {
  const along = useTransform(progress, (p) => wrap(-belt / 2, belt / 2, index * spacing - p));

  const angle = useTransform(along, (a) => (a * (1 - Math.min(Math.abs(a) / half, 1.4) * 0.04)) / radius);
  const x = useTransform(angle, (th) => radius * Math.sin(th));
  const y = useTransform(angle, (th) => radius * (1 - Math.cos(th)));
  const rotate = useTransform(angle, (th) => (th * 180) / Math.PI);
  const scale = useTransform(along, (a) => 1 - Math.min(Math.abs(a) / half, 1.4) * 0.16);
  const zIndex = useTransform(along, (a) => 100 - Math.round(Math.abs(a) / 10));
  return (
    <motion.div style={{ x, y, rotate, scale, zIndex }} className="absolute top-6 left-1/2 -translate-x-1/2 sm:top-8">
      <AnswerCard card={card} />
    </motion.div>
  );
}

function Drift() {
  const reduce = useSafeReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const progress = useMotionValue(0);
  const boost = useSpring(1, { stiffness: 120, damping: 20 });
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.offsetWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const narrow = width < 640;
  const spacing = (narrow ? 320 : 480) + (narrow ? 20 : 32);
  const belt = CARDS.length * spacing;
  const radius = narrow ? 2600 : 5200;
  const half = Math.max(width / 2, 1);

  const onScreen = useInView(ref, { margin: "100px 0px" });

  useAnimationFrame((_, delta) => {
    if (reduce || !width || !onScreen) return;
    progress.set(wrap(0, belt, progress.get() + (SPEED * boost.get() * delta) / 1000));
  });

  if (reduce && mounted) {
    return (
      <div className="flex gap-4 overflow-x-auto px-4 py-2 sm:px-6">
        {CARDS.map((card) => (
          <AnswerCard key={card.question} card={card} />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      onPointerEnter={(e) => e.pointerType !== "touch" && boost.set(HOVER_BOOST)}
      onPointerLeave={() => boost.set(1)}
      className="relative isolate h-[330px] overflow-hidden sm:h-[370px]"
    >
      {width > 0 &&
        CARDS.map((card, i) => (
          <ArcItem
            key={card.question}
            card={card}
            index={i}
            spacing={spacing}
            belt={belt}
            radius={radius}
            half={half}
            progress={progress}
          />
        ))}

      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-[200] w-[10%] bg-linear-to-r from-(--paper) to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-[200] w-[10%] bg-linear-to-l from-(--paper) to-transparent" />
    </div>
  );
}

export function Answers() {
  return (
    <section aria-labelledby="answers-title" className="pt-24 pb-4 sm:pt-32 sm:pb-8">
      <div className="mx-auto grid max-w-[1200px] gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:items-end lg:gap-16">
        <h2
          id="answers-title"
          className="max-w-[16ch] scroll-mt-24 text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-(--ink)"
        >
          Your buyers stopped searching. They ask.
        </h2>
        <p className="max-w-[46ch] text-base text-pretty text-(--muted) sm:text-[1.0625rem] sm:leading-7 lg:justify-self-end">
          Every day, people ask AI which tool to buy, and the answer names three brands at most. Here are questions
          Neohub checks for an invoicing app, and how it showed up in each one.
        </p>
      </div>
      <div className="mt-14 sm:mt-16" role="region" aria-label="Example AI answers">
        <Drift />
      </div>
    </section>
  );
}
