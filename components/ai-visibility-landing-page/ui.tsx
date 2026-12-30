"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "motion/react";
import { useRef, type ComponentProps, type CSSProperties, type ReactNode, type SVGProps } from "react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export const FONT_SANS =
  '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const TOKENS = { fontFamily: FONT_SANS } as CSSProperties;

export const THEME = [
  "[--paper:#ffffff] [--card:#ffffff] [--panel:#f4f4f4] [--ink:#111111] [--body:#3a3a3a] [--muted:#6b6b6b]",
  "[--line:#e5e5e5] [--bar:#ececec] [--on-ink:#ffffff]",
  "dark:[--paper:#0a0a0a] dark:[--card:#1a1a1a] dark:[--panel:#131313] dark:[--ink:#ededed] dark:[--body:#c9c9c9]",
  "dark:[--muted:#9a9a9a] dark:[--line:rgb(255_255_255/0.09)] dark:[--bar:#2a2a2a] dark:[--on-ink:#0a0a0a]",
].join(" ");

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const SIGNUP_HREF = "/signup";

export const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-(--ink) focus-visible:ring-offset-2 focus-visible:ring-offset-(--paper)";

export function Fonts() {
  return <link rel="stylesheet" href="/fonts/inter.css" precedence="default" />;
}

const PILL = {
  secondary: "bg-(--panel) text-(--ink) hover:bg-[#ebebeb] dark:bg-[#1f1f1f] dark:hover:bg-[#262626]",
  outline: "text-(--ink) shadow-[inset_0_0_0_1px_var(--line)] hover:bg-(--panel)",
  white: "bg-(--card) text-(--ink) shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.06)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]",
  blue: "bg-[#1a5cff] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_1px_#0a4bff,0_6px_16px_-6px_rgb(26_92_255/0.6)] hover:bg-[#2b68ff]",
} as const;

const SIZE = {
  md: "h-10 text-sm",
  sm: "h-8 text-[13px]",
} as const;

const PRIMARY_STYLE: CSSProperties = {
  background: "linear-gradient(#333333 0%, #202020 100%)",
  boxShadow: [
    "inset 0 220px 4px -200px rgb(255 255 255 / 0.04)",
    "inset 0 1px 0 rgb(255 255 255 / 0.24)",
    "inset 0 0 0 1px rgb(255 255 255 / 0.16)",
    "0 12px 12px -6px rgb(0 0 0 / 0.04)",
    "0 6px 6px -3px rgb(0 0 0 / 0.08)",
    "0 3px 3px -1.5px rgb(0 0 0 / 0.12)",
    "0 1px 1px rgb(0 0 0 / 0.16)",
    "0 0 0 1px #202020",
  ].join(", "),
};

const LIGHT = "conic-gradient(#0a4bff 0deg, #3d8bff 110deg, #8fd3ff 200deg, #1a5cff 280deg, #0a4bff 360deg)";

type PillProps = ((ComponentProps<typeof motion.a> & { href: string }) | ComponentProps<typeof motion.button>) & {
  variant?: "primary" | keyof typeof PILL;
  size?: keyof typeof SIZE;
};

export function PillButton({ variant = "primary", size = "md", className, children, ...props }: PillProps) {
  const reduce = useReducedMotion();
  const turn = useMotionValue(0);
  const spin = useRef<AnimationPlaybackControls | null>(null);
  const primary = variant === "primary";

  const start = () => {
    if (!primary || reduce) return;
    spin.current?.stop();
    const from = turn.get();
    spin.current = animate(turn, [from, from + 360], { duration: 3, ease: "linear", repeat: Infinity });
  };
  const stop = () => spin.current?.stop();

  const shared = {
    whileHover: "hover",
    whileTap: { scale: 0.97 },
    onHoverStart: start,
    onHoverEnd: stop,
    transition: { duration: 0.12, ease: EASE_OUT },
    style: primary ? PRIMARY_STYLE : undefined,
    className: cn(
      "relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium tracking-[-0.01em] whitespace-nowrap select-none",
      FOCUS,
      SIZE[size],
      primary
        ? cn("text-[#fafafa]", size === "md" ? "px-6" : "px-4")
        : cn("gap-1.5 transition-colors duration-150", size === "md" ? "px-5" : "px-3.5", PILL[variant]),
      className,
    ),
  };
  const content = primary ? (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] [mask-image:linear-gradient(#000_0%,transparent_56%)]"
      >
        <motion.span
          style={{ rotate: turn, background: LIGHT }}
          className={cn(
            "absolute left-1/2 rounded-full mix-blend-screen blur-[20px]",
            size === "md" ? "-top-10 -ml-[60px] size-[120px]" : "-top-8 -ml-12 size-24",
          )}
        />
      </span>
      <span className="relative">{children as ReactNode}</span>
    </>
  ) : (
    children as ReactNode
  );

  if ("href" in props) {
    return <motion.a {...shared} {...props}>{content}</motion.a>;
  }
  return <motion.button type="button" {...shared} {...props}>{content}</motion.button>;
}

export function SignupButton(props: Pick<PillProps, "variant" | "className" | "lang"> & { children: ReactNode }) {
  const { data, isPending, error } = authClient.useSession();
  if (isPending || error || data) return null;
  return <PillButton href={SIGNUP_HREF} {...props} />;
}

export function AccountButton({
  action,
  size = "md",
  onClick,
}: {
  action: "登录" | "注册";
  size?: keyof typeof SIZE;
  onClick?: () => void;
}) {
  const login = action === "登录";
  return (
    <PillButton
      lang="zh-CN"
      href={login ? "/login" : SIGNUP_HREF}
      size={size}
      onClick={onClick}
      variant={login ? "outline" : "primary"}
      className={cn("cursor-pointer text-sm", size === "sm" && "px-4 max-[380px]:px-2.5")}
    >
      {action}
    </PillButton>
  );
}

export function CitedMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M17.66 6.34A8 8 0 1 0 17.66 17.66"
        stroke="currentColor"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <circle cx="19.75" cy="12" r="2.25" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (

    <span
      className={cn(
        "inline-flex items-baseline gap-[5px] text-[1.0625rem] leading-none font-semibold tracking-[-0.03em] text-(--ink)",
        className,
      )}
    >
      <CitedMark className="size-[18px] shrink-0 translate-y-[3.2px]" />
      Neohub
    </span>
  );
}
