import type { Metadata } from "next";
import SignupWithGuideLines from "@/components/block/signup-with-guide-lines";
import { redirectIfSignedIn } from "@/lib/auth";

export const metadata: Metadata = {
  title: "注册 · Neohub",
  description: "创建 Neohub 账号，了解你的品牌在 AI 搜索中的表现。",
};

export default async function SignupPage() {
  await redirectIfSignedIn();
  return (
    <main lang="zh-CN" className="scheme-light dark:scheme-dark">
      <SignupWithGuideLines />
    </main>
  );
}
