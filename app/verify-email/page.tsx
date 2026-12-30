import type { Metadata } from "next";
import VerifyEmail from "@/components/block/verify-email";
import { redirectIfSignedIn } from "@/lib/auth";
import { mailOptions } from "@/lib/mail-config";

export const metadata: Metadata = {
  title: "验证邮箱 · Neohub",
  robots: { index: false },
};

export default async function VerifyEmailPage() {
  await redirectIfSignedIn();
  const preview = process.env.NEOHUB_MAIL_PREVIEW === "1" && !!mailOptions(process.env);
  const port = Number(process.env.MAILPIT_PORT);
  const inbox = preview && Number.isInteger(port) && port > 0 && port <= 65535 ? `http://127.0.0.1:${port}/` : undefined;
  return (
    <main lang="zh-CN" className="scheme-light dark:scheme-dark">
      <VerifyEmail preview={preview} inbox={inbox} />
    </main>
  );
}
