import { createTransport } from "nodemailer";
import { mailOptions } from "./mail-config";
import { CODE_MINUTES } from "./verification";

export async function sendVerificationOTP({ email, otp, type }: { email: string; otp: string; type: string }) {
  const options = mailOptions(process.env);
  if (!options || type !== "email-verification") throw new Error("邮箱验证暂不可用");
  const { from, ...smtp } = options;
  const transport = createTransport({
    ...smtp,
    disableFileAccess: true,
    disableUrlAccess: true,
    connectionTimeout: 8000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
  });
  await transport.sendMail({
    from: { name: "Neohub", address: from },
    to: { name: "", address: email },
    subject: "验证你的 Neohub 邮箱",
    text: [
      `你的 Neohub 邮箱验证码是 ${otp}，${CODE_MINUTES} 分钟内有效。`,
      "请在发起验证的页面输入，重新发送后仅最新验证码有效。",
      "不要与任何人分享验证码。如果不是你本人申请，请忽略这封邮件。",
    ].join("\n\n"),
  });
}
