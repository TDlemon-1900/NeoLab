import type { Metadata } from "next";
import LoginFormWithGradient from "@/components/block/login-form-with-gradient";

export const metadata: Metadata = {
  title: "登录 · Neohub",
  description: "登录 Neohub，查看你的品牌在 AI 搜索中的表现。",
};

export default function LoginPage() {
  return <LoginFormWithGradient />;
}
