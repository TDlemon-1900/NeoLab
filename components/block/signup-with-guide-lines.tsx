"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { IconArrowLeft, IconEye, IconEyeOff, IconLock, IconMail, IconUser } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { LogoSVG } from "./login-form-with-gradient";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = "name" | "email" | "password";
type Errors = Partial<Record<Field, string>>;

function validate(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "请输入姓名";
  if (!values.email.trim()) errors.email = "请输入邮箱地址";
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = "请输入有效的邮箱地址";
  if (!values.password) errors.password = "请设置密码";
  else if (values.password.length < 8)
    errors.password = "密码至少需要 8 个字符";
  return errors;
}

export default function SignupWithGuideLines() {
  return (
    <div className="relative isolate flex min-h-screen w-full flex-col overflow-x-clip bg-neutral-50 dark:bg-neutral-950">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 hidden w-full max-w-md -translate-x-1/2 border-x border-black/6 sm:block dark:border-white/8"
      />
      <a
        href="/"
        className="group absolute top-4 left-4 inline-flex h-11 items-center gap-2 rounded-md text-sm font-medium text-neutral-600 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 md:top-6 md:left-8 dark:text-neutral-300 dark:hover:text-white"
      >
        <IconArrowLeft aria-hidden size={18} stroke={1.8} className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5" />
        返回首页
      </a>
      <div className="flex flex-1 flex-col justify-center py-20">
        <div className="mx-auto w-full max-w-md">
          <a
            href="/"
            aria-label="返回 Neohub 首页"
            className="mx-auto mb-4 flex size-11 items-center justify-center rounded-md text-neutral-900 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-white"
          >
            <LogoSVG aria-hidden width={26} height={30} />
          </a>
          <SignupForm />
        </div>
      </div>
    </div>
  );
}

function SignupForm() {
  const [values, setValues] = useState<Record<Field, string>>({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState<"email" | "github" | null>(null);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const [notice, setNotice] = useState("");
  const statusRef = useRef<HTMLParagraphElement>(null);

  function showNotice(message: string) {
    setNotice(message);
    statusRef.current?.showPopover();
  }

  function update(field: Field, value: string) {
    statusRef.current?.hidePopover();
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function createAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate(values);
    setErrors(next);
    const firstError = Object.keys(next)[0];
    if (firstError) {
      event.currentTarget.querySelector<HTMLInputElement>("#signup-" + firstError)?.focus();
      return;
    }
    setPending("email");
    await new Promise((resolve) => setTimeout(resolve, 900));
    setPending(null);
    setValues((prev) => ({ ...prev, password: "" }));
    setShowPassword(false);
    setVerificationEmail(values.email.trim().toLowerCase());
  }

  async function signUpWithGithub() {
    setPending("github");
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setPending(null);
    showNotice("GitHub 注册暂未开放。");
  }

  const step = {
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 },
    transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] as const },
  };

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {verificationEmail ? (
          <motion.div key="sent" {...step}>
            <div className="px-6 text-center">
              <h1 className="text-2xl font-semibold tracking-tight text-balance text-neutral-900 dark:text-white">
                验证邮箱
              </h1>
              <p className="mt-2 text-sm text-pretty text-neutral-500 dark:text-neutral-400">
                待验证邮箱为{" "}
                <span className="font-medium wrap-anywhere text-neutral-900 dark:text-white">
                  {verificationEmail}
                </span>
                。注册服务暂未开放，未发送邮件，也未创建账号。
              </p>
            </div>
            <GuideBand className="mt-8">
              <div className="flex items-center justify-center gap-3 text-sm text-neutral-500 dark:text-neutral-400">
                <button
                  type="button"
                  onClick={() => showNotice("注册服务暂未开放，未发送邮件。")}
                  className="font-medium text-neutral-900 underline-offset-4 hover:underline dark:text-white"
                >
                  重新发送
                </button>
                <span aria-hidden className="text-neutral-300 dark:text-neutral-700">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => setVerificationEmail(null)}
                  className="hover:text-neutral-900 dark:hover:text-white"
                >
                  更换邮箱
                </button>
              </div>
            </GuideBand>
          </motion.div>
        ) : (
          <motion.form key="form" method="post" onSubmit={createAccount} noValidate {...step}>
            <h1 className="px-6 text-center text-2xl font-semibold tracking-tight text-balance text-neutral-900 dark:text-white">
              创建 Neohub 账号
            </h1>
            <p className="mx-auto mt-3 max-w-sm px-4 text-center text-sm text-pretty text-neutral-500 dark:text-neutral-400">
              了解 ChatGPT 和 Claude 如何介绍你的品牌。
            </p>

            <GuideBand className="mt-8">
              <button
                type="button"
                disabled={pending !== null}
                onClick={() => void signUpWithGithub()}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 text-sm font-medium text-white shadow-sm transition-[background-color,scale] duration-150 hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-60 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
              >
                <GithubIcon className="size-4" />
                {pending === "github" ? "请稍候…" : "使用 GitHub 注册"}
              </button>

              <div className="my-5 flex items-center gap-3 text-xs text-neutral-400">
                <span className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
                或使用邮箱注册
                <span className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800" />
              </div>

              <div className="flex flex-col gap-3">
                <TextField
                  id="signup-name"
                  label="姓名"
                  type="text"
                  icon={IconUser}
                  autoComplete="name"
                  placeholder="姓名"
                  value={values.name}
                  error={errors.name}
                  disabled={pending !== null}
                  onChange={(value) => update("name", value)}
                />
                <TextField
                  id="signup-email"
                  label="邮箱地址"
                  type="email"
                  icon={IconMail}
                  autoComplete="email"
                  placeholder="邮箱地址"
                  autoFocus={!!values.email}
                  value={values.email}
                  error={errors.email}
                  disabled={pending !== null}
                  onChange={(value) => update("email", value)}
                />
                <TextField
                  id="signup-password"
                  label="密码"
                  type={showPassword ? "text" : "password"}
                  icon={IconLock}
                  autoComplete="new-password"
                  placeholder="密码（至少 8 个字符）"
                  value={values.password}
                  error={errors.password}
                  disabled={pending !== null}
                  onChange={(value) => update("password", value)}
                  trailing={
                    <button
                      type="button"
                      disabled={pending !== null}
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "隐藏密码" : "显示密码"}
                      className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                    >
                      {showPassword ? (
                        <IconEyeOff className="size-4" />
                      ) : (
                        <IconEye className="size-4" />
                      )}
                    </button>
                  }
                />
              </div>

              <button
                type="submit"
                disabled={pending !== null}
                className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-white text-sm font-medium text-neutral-800 shadow-sm ring-1 shadow-black/5 ring-black/10 transition-[background-color,scale] duration-150 hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-60 dark:bg-neutral-900 dark:text-neutral-200 dark:ring-white/10 dark:hover:bg-neutral-800"
              >
                {pending === "email" ? "请稍候…" : "创建账号"}
              </button>

              <p className="mt-4 text-center text-xs text-pretty text-neutral-400">
                注册即同意
                <button
                  type="button"
                  onClick={() => showNotice("服务条款暂未发布。")}
                  className="underline underline-offset-2 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  《服务条款》
                </button>
                和
                <button
                  type="button"
                  onClick={() => showNotice("隐私政策暂未发布。")}
                  className="underline underline-offset-2 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  《隐私政策》
                </button>
              </p>
            </GuideBand>

            <p className="mt-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
              已有账号？{" "}
              <a
                href="/login"
                className="font-medium text-neutral-900 underline-offset-4 hover:underline dark:text-white"
              >
                立即登录
              </a>
            </p>
          </motion.form>
        )}
      </AnimatePresence>
      <p
        ref={statusRef}
        role="status"
        popover="auto"
        className="pointer-events-none fixed inset-x-0 top-auto bottom-6 mx-auto w-fit max-w-[90vw] rounded-full bg-neutral-900 px-5 py-3 text-sm text-white shadow-lg dark:bg-white dark:text-neutral-900"
      >
        {notice}
      </p>
    </>
  );
}

function TextField({
  id,
  label,
  icon: Icon,
  error,
  trailing,
  onChange,
  ...props
}: {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  error?: string;
  trailing?: React.ReactNode;
  onChange: (value: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange">) {
  return (
    <div>
      <div className="relative">
        <Icon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400"
        />
        <input
          id={id}
          required
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "h-11 w-full rounded-lg bg-white pl-10 text-sm text-neutral-900 shadow-sm ring-1 shadow-black/5 outline-none placeholder:text-neutral-400 focus:ring-2 max-sm:text-base dark:bg-neutral-900 dark:text-white",
            trailing ? "pr-11" : "pr-3",
            error
              ? "ring-red-500/60 focus:ring-red-500/60"
              : "ring-black/10 focus:ring-neutral-400 dark:ring-white/10 dark:focus:ring-neutral-600",
          )}
          {...props}
        />
        {trailing}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function GuideBand({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("relative p-2 sm:p-3", className)}>
      {(["top-0", "bottom-0"] as const).map((edge) => (
        <div
          key={edge}
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-1/2 h-px w-screen -translate-x-1/2 bg-black/6 dark:bg-white/8",
            edge,
          )}
        >
          <GuideJoint className="left-[calc(50%-14rem)]" />
          <GuideJoint className="left-[calc(50%+14rem)]" />
        </div>
      ))}
      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 shadow-black/5 ring-black/6 sm:p-8 dark:bg-neutral-900 dark:shadow-black/40 dark:ring-white/10">
        {children}
      </div>
    </div>
  );
}

function GuideJoint({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 13 13"
      className={cn(
        "absolute top-1/2 hidden size-3.25 -translate-1/2 bg-neutral-50 text-black/15 sm:block dark:bg-neutral-950 dark:text-white/20",
        className,
      )}
    >
      <path d="M6.5 0v13M0 6.5h13" stroke="currentColor" fill="none" />
    </svg>
  );
}

const GithubIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);
