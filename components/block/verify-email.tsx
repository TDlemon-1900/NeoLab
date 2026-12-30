"use client";

import { useEffect, useRef, useState } from "react";
import { authClient, authErrorMessage, clearVerification, readVerification, rememberVerification } from "@/lib/auth-client";
import { CODE_LENGTH, CODE_MINUTES, RESEND_SECONDS } from "@/lib/verification";
import { GuideBand, SignupFrame } from "./signup-with-guide-lines";

export default function VerifyEmail({ preview, inbox }: { preview: boolean; inbox?: string }) {
  const [request, setRequest] = useState<ReturnType<typeof readVerification>>();
  const [remaining, setRemaining] = useState(0);
  const [busy, setBusy] = useState<"verify" | "send" | null>(null);
  const [error, setError] = useState("");
  const code = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = readVerification();
    setRequest(saved);
    if (saved?.retryAt === 0) setError(authErrorMessage({ status: 503, code: "VERIFICATION_SEND_FAILED" }));
  }, []);

  const email = request?.email;
  const retryAt = request?.retryAt;
  useEffect(() => {
    if (!retryAt) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0) window.clearInterval(timer);
    };
    const timer = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(timer);
  }, [retryAt]);

  function showFailure(status: number, code?: string) {
    if (code === "VERIFICATION_REQUIRED") {
      clearVerification();
      setRequest(null);
    }
    setError(authErrorMessage({ status, code }));
  }

  async function send() {
    if (busy || remaining || !email) return;
    setBusy("send");
    setError("");
    try {
      const response = await fetch("/api/auth/send-verification-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (response.ok || response.status === 429) {
        const delay = Number(response.headers.get("Retry-After")) || RESEND_SECONDS;
        const retryAt = Date.now() + delay * 1000;
        rememberVerification(email, retryAt);
        setRequest({ email, retryAt });
      }
      if (!response.ok) showFailure(response.status, (await response.json()).code);
      else if (code.current) code.current.value = "";
    } catch {
      setError("网络连接异常，请稍后重试");
    } finally {
      setBusy(null);
    }
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !email || !code.current) return;
    const otp = code.current.value.trim();
    if (otp.length !== CODE_LENGTH || !/^\d+$/.test(otp)) {
      setError(`请输入 ${CODE_LENGTH} 位数字验证码`);
      code.current.focus();
      return;
    }
    setError("");
    setBusy("verify");
    try {
      const { data, error } = await authClient.emailOtp.verifyEmail({ email, otp });
      if (!error) {
        clearVerification();
        window.location.replace(data.token ? "/" : "/login");
        return;
      }
      showFailure(error.status, error.code);
      code.current?.select();
    } catch {
      setError("网络连接异常，请稍后重试");
    }
    setBusy(null);
  }

  return (
    <SignupFrame>
      <h1 className="text-center text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">验证邮箱</h1>
      <GuideBand className="mt-8 text-sm text-neutral-600 dark:text-neutral-300">
        {email ? (
          <form method="post" onSubmit={verify} noValidate aria-busy={!!busy}>
            <p role="status" className="text-center leading-6">
              {retryAt ? "验证码已发送至" : "请验证以下邮箱"}
              <strong className="block font-medium break-all text-neutral-950 dark:text-white">{email}</strong>
            </p>
            <p id="code-hint" className="mt-3 text-center leading-6">
              {retryAt === undefined && "可输入已收到的验证码，或点击下方「发送验证码」。"}
              {preview ? (
                <>
                  本地测试请在{" "}
                  {inbox ? <a href={inbox} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2">Mailpit 收件箱</a> : "Mailpit 收件箱"}
                  {" "}查收，邮件不会发送到真实邮箱。
                </>
              ) : retryAt ? "若未收到邮件，请检查垃圾邮件文件夹。" : null}
              验证码在 {CODE_MINUTES} 分钟内有效。
            </p>
            <label htmlFor="email-code" className="mt-6 block font-medium text-neutral-900 dark:text-white">邮箱验证码</label>
            <input
              ref={code}
              id="email-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={CODE_LENGTH}
              placeholder={`${CODE_LENGTH} 位数字`}
              aria-invalid={!!error}
              aria-describedby={error ? "code-hint code-error" : "code-hint"}
              readOnly={!!busy}
              onChange={() => setError("")}
              className="mt-2 h-12 w-full rounded-lg px-3 text-center text-xl tracking-[0.4em] text-neutral-950 tabular-nums shadow-sm ring-1 ring-black/10 outline-none placeholder:text-base placeholder:tracking-normal placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-500 dark:text-white dark:ring-white/20"
            />
            {error && <p id="code-error" role="alert" className="mt-2 text-red-600 dark:text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={!!busy}
              className="mt-5 h-11 w-full rounded-xl bg-neutral-900 font-medium text-white hover:bg-neutral-800 disabled:opacity-60 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            >
              {busy === "verify" ? "正在验证…" : "验证并登录"}
            </button>
            <button
              type="button"
              disabled={!!busy || remaining > 0}
              onClick={send}
              className="mt-2 min-h-11 w-full font-medium tabular-nums enabled:hover:underline disabled:opacity-70"
            >
              {busy === "send" ? "正在发送…" : remaining ? `${remaining} 秒后重新发送` : retryAt === undefined ? "发送验证码" : "重新发送"}
            </button>
          </form>
        ) : (
          <p role={error ? "alert" : "status"} className="text-center leading-6">
            {request === undefined ? "正在获取验证信息…" : error || "请先注册或登录，再继续验证邮箱。"}
          </p>
        )}
      </GuideBand>
      <nav aria-label="账号导航" className="mt-4 flex justify-center gap-6 text-sm text-neutral-700 dark:text-neutral-300">
        <a href="/login" className="py-3 hover:underline">返回登录</a>
        <a href="/signup" className="py-3 hover:underline">返回注册</a>
      </nav>
    </SignupFrame>
  );
}
