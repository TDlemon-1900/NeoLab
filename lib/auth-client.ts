"use client";

import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

export function authErrorMessage(error: { code?: string; status: number }) {
  if (error.status === 429) return "操作过于频繁，请稍后重试";
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "邮箱或密码错误";
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "该邮箱已注册，请直接登录";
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
