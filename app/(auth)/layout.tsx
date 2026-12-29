import { IconArrowLeft } from "@tabler/icons-react";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div
      lang="zh-CN"
      className="grid min-h-dvh grid-cols-1 grid-rows-[1fr_auto_minmax(2.5rem,1fr)] bg-white text-neutral-900 scheme-light dark:bg-neutral-950 dark:text-white dark:scheme-dark"
    >
      <header className="mx-auto flex w-full max-w-7xl items-end px-4 pt-2 pb-5 md:px-8 md:pb-7">
        <a
          href="/"
          className="group relative bottom-[min(15px,100%_-_2.75rem)] inline-flex h-11 items-center gap-2 rounded-md text-sm font-medium text-neutral-600 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 motion-safe:transition-colors dark:text-neutral-300 dark:hover:text-white"
        >
          <IconArrowLeft aria-hidden size={18} stroke={1.8} className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5" />
          返回首页
        </a>
      </header>
      <main className="bg-inherit">
        {children}
      </main>
    </div>
  );
}
