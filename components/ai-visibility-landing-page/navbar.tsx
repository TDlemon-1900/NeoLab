"use client";

import { IconMenu2, IconX } from "@tabler/icons-react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/ai-visibility-landing-page/faux";
import { AccountButton, EASE_OUT, FOCUS, Wordmark } from "@/components/ai-visibility-landing-page/ui";

const LINKS = [
  { label: "Product", href: "#product" },
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "#pricing" },
];

const BAR = {
  y: 0,
  maxWidth: 1200,
  height: 56,
  paddingLeft: 24,
  paddingRight: 24,
  borderRadius: 0,
};
const PILL = {
  y: 12,
  maxWidth: 960,
  height: 52,
  paddingLeft: 20,
  paddingRight: 10,
  borderRadius: 999,
};

const PILL_SURFACE =
  "bg-white/82 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_10px_30px_-14px_rgb(0_0_0/0.22)] dark:bg-[#161616]/82 dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]";

export function Navbar() {
  const reduce = useSafeReducedMotion();
  const { data: session, isPending, error, refetch } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 4));

  async function signOut() {
    setMenuOpen(false);
    setSigningOut(true);
    setSignOutFailed(false);
    try {
      const { error } = await authClient.signOut();
      if (error) setSignOutFailed(true);
    } catch {
      setSignOutFailed(true);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[100] px-3">
      <motion.nav
        aria-label="Main"
        initial={false}
        animate={scrolled ? PILL : BAR}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 36, mass: 0.8 }}
        className={cn(
          "pointer-events-auto mx-auto flex items-center gap-1 sm:gap-6 transition-[background-color,box-shadow] duration-300",
          scrolled || menuOpen ? cn(PILL_SURFACE, "backdrop-blur-md") : "bg-transparent",
        )}
      >
        <a href="#top" aria-label="Neohub home" className={cn("-mx-1 rounded-md px-1", FOCUS)}>
          <Wordmark />
        </a>
        <ul className="hidden items-center gap-1 sm:flex">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className={cn(
                  "rounded-full px-2.5 py-1.5 text-sm font-medium text-(--ink) transition-colors duration-150 hover:bg-(--panel)",
                  FOCUS,
                )}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 min-[380px]:gap-2">
          {isPending ? (
            <span lang="zh-CN" role="status" aria-label="正在检查登录状态" className="h-8 w-24 rounded-full bg-(--panel) motion-safe:animate-pulse" />
          ) : error ? (
            <button
              lang="zh-CN"
              type="button"
              onClick={() => refetch()}
              title="登录状态加载失败"
              className={cn("h-8 cursor-pointer rounded-full px-2.5 text-sm font-medium text-(--ink) ring-1 ring-inset ring-(--line) hover:bg-(--panel)", FOCUS)}
            >
              重试登录状态
            </button>
          ) : session ? (
            <>
              <span className="max-w-7 truncate text-sm font-medium text-(--ink) min-[350px]:max-w-12 min-[380px]:max-w-20 md:max-w-40" title={session.user.name}>
                {session.user.name}
              </span>
              <button
                lang="zh-CN"
                type="button"
                className={cn("h-8 cursor-pointer rounded-full px-2.5 text-sm font-medium text-(--ink) ring-1 ring-inset ring-(--line) hover:bg-(--panel) disabled:opacity-60 sm:px-4", FOCUS)}
                onClick={signOut}
                disabled={signingOut}
              >
                {signingOut ? "退出中…" : "退出登录"}
              </button>
              {signOutFailed && (
                <p role="alert" className="absolute top-full right-3 rounded-lg bg-(--card) p-3 text-sm text-(--ink) shadow-md">
                  退出失败，请稍后重试
                </p>
              )}
            </>
          ) : (
            <>
              <AccountButton action="登录" size="sm" onClick={() => setMenuOpen(false)} />
              <AccountButton action="注册" size="sm" onClick={() => setMenuOpen(false)} />
            </>
          )}

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className={cn(
              "relative grid size-9 place-items-center rounded-full text-(--ink) transition-colors duration-150 hover:bg-(--panel) sm:hidden",
              FOCUS,
            )}
          >
            <span aria-hidden className="absolute top-1/2 left-1/2 size-12 -translate-1/2" />
            {menuOpen ? <IconX className="size-5" stroke={1.75} /> : <IconMenu2 className="size-5" stroke={1.75} />}
          </button>
        </div>
      </motion.nav>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={reduce ? false : { opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: -6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="pointer-events-auto mx-auto mt-5 max-w-[960px] origin-top rounded-[24px] bg-(--card) p-2 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_18px_40px_-18px_rgb(0_0_0/0.3)] sm:hidden dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]"
          >
            <ul>
              {LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "flex h-12 items-center rounded-2xl px-4 text-base font-medium text-(--ink) transition-colors duration-150 hover:bg-(--panel)",
                      FOCUS,
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
