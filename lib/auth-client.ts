"use client";

import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";
import { RESEND_SECONDS } from "@/lib/verification";

export const authClient = createAuthClient({ plugins: [emailOTPClient()] });

const verificationKey = "neohub.verification";

export function clearVerification() {
  try {
    window.sessionStorage.removeItem(verificationKey);
  } catch {
    return;
  }
}

export function rememberVerification(email: string, retryAt?: number) {
  window.sessionStorage.setItem(verificationKey, JSON.stringify({ email, retryAt }));
}

export function readVerification(): { email: string; retryAt?: number } | null {
  try {
    const value = JSON.parse(window.sessionStorage.getItem(verificationKey) ?? "null");
    if (typeof value?.email !== "string" || !value.email) return null;
    if (value.retryAt !== undefined && !Number.isFinite(value.retryAt)) return null;
    return { email: value.email, retryAt: value.retryAt };
  } catch {
    return null;
  }
}

export function openVerification(email: string, delivery: "sent" | "failed" | "pending") {
  const retryAt = delivery === "sent" ? Date.now() + RESEND_SECONDS * 1000 : delivery === "failed" ? 0 : undefined;
  try {
    rememberVerification(email, retryAt);
  } catch {
    return false;
  }
  window.location.replace("/verify-email");
  return true;
}

export function authErrorMessage(error: { code?: string; status: number }) {
  if (error.status === 429) return "操作过于频繁，请稍后重试";
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "邮箱或密码错误";
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "该邮箱已注册，请直接登录";
    case "POLICY_REQUIRED":
      return "请刷新页面，阅读并同意最新的服务条款和隐私政策";
    case "MAIL_UNAVAILABLE":
      return "邮件服务暂不可用，请稍后重试";
    case "VERIFICATION_SEND_FAILED":
      return "验证码发送失败，请重新发送";
    case "VERIFICATION_REQUIRED":
      return "验证请求已失效，请重新登录以继续验证";
    case "INVALID_OTP":
      return "验证码不正确，请输入最新的验证码";
    case "OTP_EXPIRED":
      return "验证码已过期，请重新发送";
    case "TOO_MANY_ATTEMPTS":
      return "验证码尝试次数已用完，请重新发送";
    case "INVALID_NAME":
      return "请输入姓名";
    case "INVALID_EMAIL":
      return "请输入有效的邮箱地址";
    case "PASSWORD_TOO_SHORT":
      return "密码至少需要 8 个字符";
    case "PASSWORD_TOO_LONG":
      return "密码过长，请缩短后重试";
    default:
      return "账号服务暂时不可用，请稍后重试";
  }
}
