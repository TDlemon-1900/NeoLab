"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { EASE_OUT } from "@/components/ai-visibility-landing-page/ui";

type Quote = {
  name: string;
  role: string;
  avatar: string;
  body: string[];
  surface: "featured" | "card" | "plain";
  result?: { from: string; to: string; label: string };
};

const AVATAR = (n: number) => `https://assets.aceternity.com/avatars/${n}.webp`;

const QUOTES: Quote[] = [
  {
    name: "Priya Raman",
    role: "Head of Growth · Ledgerly",
    avatar: AVATAR(8),
    surface: "featured",
    body: [
      "We were invisible in ChatGPT for our own category. Neohub showed us the three pages every engine was reading, and none of them were ours.",
      "Two months of fixes later, we are the first name in most answers about invoicing for freelancers.",
    ],
    result: { from: "12%", to: "41%", label: "of AI answers name Ledgerly, 60 days after the first fix" },
  },
  {
    name: "Tom Becker",
    role: "Founder · Northwind Studio",
    avatar: AVATAR(2),
    surface: "card",
    body: ["It is the first tool that answers the question my board keeps asking: what does AI say about us?"],
  },
  {
    name: "Ana Souza",
    role: "SEO Lead · Brightpath",
    avatar: AVATAR(11),
    surface: "card",
    body: [
      "The fix drafts are the part I did not expect to love. They tell me exactly which fact is missing from which page.",
    ],
  },
  {
    name: "Marcus Lee",
    role: "Marketing Director · Fieldnote",
    avatar: AVATAR(4),
    surface: "card",
    body: [
      "We moved from Not named to Cited in Perplexity in nine days. The daily check made it obvious which change did it.",
    ],
  },
  {
    name: "Hana Kim",
    role: "Partner · Orbit Agency",
    avatar: AVATAR(13),
    surface: "card",
    body: [
      "We run Neohub for eleven clients. The share-of-voice report is now the first slide in every monthly review.",
      "Clients stopped asking why AI recommends their competitor. They ask what we fix next.",
    ],
  },
  {
    name: "Leo Martins",
    role: "CMO · Tallyhouse",
    avatar: AVATAR(6),
    surface: "card",
    body: ["Setup took less time than this review. The first check found a wrong price an assistant had been quoting for months."],
  },
];

function Person({ quote, dark }: { quote: Quote; dark?: boolean }) {
  return (
    <figcaption className="flex items-center gap-3">
      <img
        src={quote.avatar}
        alt=""
        width={36}
        height={36}
        loading="lazy"
        className={cn("size-9 shrink-0 rounded-full object-cover", dark ? "ring-2 ring-white/15" : "ring-1 ring-black/5")}
      />
      <span className="min-w-0">
        <span className={cn("block text-sm font-semibold", dark ? "text-white" : "text-(--ink)")}>{quote.name}</span>
        <span className={cn("block truncate text-xs", dark ? "text-white/60" : "text-(--muted)")}>{quote.role}</span>
      </span>
    </figcaption>
  );
}

function QuoteTile({ quote, index }: { quote: Quote; index: number }) {
  const reduce = useSafeReducedMotion();
  const featured = quote.surface === "featured";
  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT, delay: (index % 3) * 0.08 }}
      className="flex flex-auto"
    >
      <figure
        className={cn(
          "flex w-full flex-col",
          featured && "min-h-[520px] rounded-[28px] p-7 text-white sm:p-8",
          quote.surface === "card" && "rounded-[28px] bg-(--panel) p-6 sm:p-7",
          quote.surface === "plain" && "px-6 py-5 sm:px-7",
        )}
        style={
          featured
            ? {
                background:
                  "radial-gradient(120% 80% at 100% 100%, #1a5cff 0%, rgba(26,92,255,0) 60%), linear-gradient(160deg, #0b0b0d 0%, #0c1638 55%, #0a4bff 120%)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 24px 48px -24px rgba(10,75,255,0.45)",
              }
            : undefined
        }
      >
        {featured && <Person quote={quote} dark />}
        <blockquote
          className={cn(
            "space-y-3 text-pretty",
            featured ? "mt-7 text-xl leading-[1.45] tracking-[-0.01em] text-white" : "text-[15px] leading-7 text-(--body)",
          )}
        >
          {quote.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </blockquote>
        {quote.result && (
          <div className="mt-auto pt-10">
            <div className="flex items-baseline gap-3 whitespace-nowrap">
              <span className="text-2xl font-medium text-white/45 line-through decoration-white/30 tabular-nums">
                {quote.result.from}
              </span>
              <span className="text-[3.5rem] leading-none font-semibold tracking-[-0.045em] tabular-nums">
                {quote.result.to}
              </span>
            </div>
            <p className="mt-2 max-w-[30ch] text-sm text-white/65">{quote.result.label}</p>
          </div>
        )}
        {!featured && (
          <div className="mt-auto pt-6">
            <Person quote={quote} />
          </div>
        )}
      </figure>
    </motion.li>
  );
}

const COLUMNS = [QUOTES.slice(0, 1), [QUOTES[1], QUOTES[4]], [QUOTES[2], QUOTES[3], QUOTES[5]]];

export function Testimonials() {
  return (
    <section aria-labelledby="quotes-title" className="px-4 py-28 sm:px-6 sm:py-36">
      <div className="mx-auto max-w-[1120px]">
        <div className="flex flex-col items-center text-center">
          <p className="rounded-full bg-(--panel) px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-(--muted) uppercase">
            Customers
          </p>
          <h2
            id="quotes-title"
            className="mt-5 text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-(--ink)"
          >
            Loved by the teams AI recommends
          </h2>
          <p className="mt-5 max-w-[46ch] text-base text-pretty text-(--muted) sm:text-[1.0625rem] sm:leading-7">
            Growth, SEO and agency teams use Neohub to see where they stand in AI answers, and to move up.
          </p>
        </div>

        <div className="mt-16 grid gap-5 sm:mt-20 md:grid-cols-2 lg:grid-cols-3">
          {COLUMNS.map((column, c) => (
            <ul key={c} className="flex flex-col gap-5">
              {column.map((quote, i) => (
                <QuoteTile key={quote.name} quote={quote} index={c + i} />
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
