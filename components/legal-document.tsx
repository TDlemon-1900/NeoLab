import { IconArrowLeft, IconArrowRight, IconArrowUp, IconChevronDown } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/ai-visibility-landing-page/ui";
import { CONTACT_EMAIL, OPERATOR, POLICY_VERSION } from "@/lib/legal";

type Section = {
  id: string;
  title: string;
  content: ReactNode;
};

type DocumentProps = {
  title: "服务条款" | "隐私政策";
  summary: ReactNode;
  sections: Section[];
};

const focus = "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400";
const link = `${focus} inline-flex min-h-11 items-center gap-2 hover:underline underline-offset-4`;

export default function LegalDocument({ title, summary, sections }: DocumentProps) {
  const terms = title === "服务条款";
  const chapters = [
    ...sections,
    {
      id: "contact",
      title: "联系我们",
      content: (
        <p>
          如需咨询、申请协助或提出投诉，请发送邮件至{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={`${focus} break-all font-medium underline underline-offset-4`}>
            {CONTACT_EMAIL}
          </a>
          。请说明希望解决的问题，不要发送密码、验证码或浏览器 Cookie。
        </p>
      ),
    },
  ];
  const contents = (
    <ol>
      {chapters.map(({ id, title }, index) => (
        <li key={id}>
          <a href={`#${id}`} className={`${link} text-sm text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white`}>
            <span aria-hidden className="w-6 font-mono text-xs tabular-nums">{String(index + 1).padStart(2, "0")}</span>
            {title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div id="top" lang="zh-CN" className="min-h-dvh bg-white text-neutral-950 scheme-light dark:bg-neutral-950 dark:text-neutral-50 dark:scheme-dark">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:bg-white focus:p-3 focus:text-black">
        跳至正文
      </a>
      <header className="border-b border-neutral-200 dark:border-neutral-800 print:hidden">
        <nav aria-label="页面导航" className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3 text-sm sm:px-8">
          <a href="/" className={link}>
            <IconArrowLeft aria-hidden size={17} />
            返回首页
          </a>
          <Wordmark className="hidden sm:inline-flex" />
          <a href="/signup" className={link}>
            返回注册
            <IconArrowRight aria-hidden size={17} />
          </a>
        </nav>
      </header>
      <main className="mx-auto grid max-w-5xl items-start gap-7 px-5 pt-10 pb-16 sm:px-8 sm:pt-16 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16 print:block">
        <nav aria-label="本页目录" className="sticky top-8 hidden max-h-[calc(100dvh-4rem)] overflow-y-auto px-2 lg:block print:hidden">
          <p className="mb-3 text-sm font-semibold">本页目录</p>
          {contents}
        </nav>
        <article id="content" tabIndex={-1} className="min-w-0 [overflow-wrap:anywhere]">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
            <span>{OPERATOR}</span>
            <span>版本日期 <time dateTime={POLICY_VERSION}>{POLICY_VERSION}</time></span>
          </p>
          <p className="mt-7 border-l-2 border-neutral-900 pl-4 text-base leading-8 dark:border-neutral-200">{summary}</p>
          <details className="group mt-6 border-y border-neutral-200 py-1 lg:hidden dark:border-neutral-800 print:hidden">
            <summary className={`${focus} flex min-h-11 cursor-pointer items-center justify-between text-sm font-medium`}>
              本页目录
              <IconChevronDown aria-hidden size={16} className="group-open:rotate-180" />
            </summary>
            <nav aria-label="本页目录">{contents}</nav>
          </details>
          {chapters.map(({ id, title, content }, index) => (
            <section key={id} aria-labelledby={id} className="mt-10">
              <h2 id={id} tabIndex={-1} className="flex scroll-mt-8 items-baseline gap-3 text-xl font-semibold tracking-tight">
                <span aria-hidden className="font-mono text-sm font-normal text-neutral-500 dark:text-neutral-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {title}
              </h2>
              <div className="mt-3 space-y-3 text-base leading-8 text-neutral-700 dark:text-neutral-300 [&_a]:underline [&_a]:underline-offset-4 [&_li+li]:mt-2 [&_strong]:font-semibold [&_strong]:text-neutral-950 dark:[&_strong]:text-neutral-50 [&_ul]:list-disc [&_ul]:pl-5">
                {content}
              </div>
            </section>
          ))}
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-x-4 border-t border-neutral-200 pt-5 text-sm dark:border-neutral-800 print:hidden">
            <a href={terms ? "/privacy" : "/terms"} className={link}>{terms ? "隐私政策" : "服务条款"}</a>
            <a href="#top" className={link}>返回顶部 <IconArrowUp aria-hidden size={16} /></a>
          </footer>
        </article>
      </main>
    </div>
  );
}
