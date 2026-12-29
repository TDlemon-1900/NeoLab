"use client";

import { IconLoader2 } from "@tabler/icons-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { EASE_OUT } from "@/components/ai-visibility-landing-page/ui";

const SOFT_EDGES =
  "-my-[0.35em] py-[0.35em] [mask-image:linear-gradient(to_bottom,transparent,black_0.35em,black_calc(100%-0.35em),transparent)]";

export function Roll({ value, className }: { value: string; className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-grid overflow-hidden align-bottom",
        SOFT_EDGES,
        className,
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: "80%", opacity: 0, filter: "blur(2px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-80%", opacity: 0, filter: "blur(2px)" }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="col-start-1 row-start-1 whitespace-nowrap"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Digits({ value, className }: { value: string; className?: string }) {
  const reduce = useReducedMotion();
  const previous = useRef(value);
  const direction = Number(value.replace(/\D/g, "")) >= Number(previous.current.replace(/\D/g, "")) ? 1 : -1;
  useEffect(() => {
    previous.current = value;
  }, [value]);
  const chars = value.split("");

  return (
    <span className={cn("relative inline-flex overflow-hidden align-bottom", SOFT_EDGES, className)}>
      {chars.map((char, i) => (
        <span key={chars.length - i} className="relative inline-grid">
          <AnimatePresence initial={false} mode="popLayout" custom={direction}>
            <motion.span
              key={char}
              custom={direction}
              variants={{
                from: (d: number) => ({ y: d > 0 ? "70%" : "-70%", opacity: 0, filter: "blur(2px)" }),
                still: { y: "0%", opacity: 1, filter: "blur(0px)" },
                to: (d: number) => ({ y: d > 0 ? "-70%" : "70%", opacity: 0, filter: "blur(2px)" }),
              }}
              initial="from"
              animate="still"
              exit="to"
              transition={reduce ? { duration: 0 } : { duration: 0.4, ease: EASE_OUT, delay: (chars.length - 1 - i) * 0.03 }}
              className="col-start-1 row-start-1"
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <motion.span
      animate={{ rotate: 360 }}
      transition={{ duration: 0.9, ease: "linear", repeat: Infinity }}
      className={cn("inline-flex size-3.5", className)}
    >
      <IconLoader2 className="size-full" stroke={2} />
    </motion.span>
  );
}

export function Bar({ className }: { className?: string }) {
  return <span className={cn("block h-2 rounded-full bg-(--bar)", className)} />;
}

export function usePlayOnce<T extends Element>(amount = 0.5) {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, amount });
  const reduce = useSafeReducedMotion();
  return { ref, play: reduce || inView, reduce };
}

export function useSafeReducedMotion() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted && Boolean(reduce);
}
