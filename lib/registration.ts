import { symmetricDecodeJWT, symmetricEncodeJWT } from "better-auth/crypto";
import { cookies } from "next/headers";
import { getAuth } from "./auth";
import { sendVerificationOTP } from "./mail";
import { claimDelivery, discardFailedDelivery } from "./verification-store";
import { RESEND_SECONDS } from "./verification";

const pendingCookie = "neohub.pending-email";
const maxAge = 30 * 60;

export async function rememberPendingEmail(email: string) {
  const { secret, baseURL } = getAuth().options;
  const value = await symmetricEncodeJWT({ email }, secret, pendingCookie, maxAge);
  (await cookies()).set(pendingCookie, value, {
    httpOnly: true, sameSite: "strict", path: "/api/auth", secure: baseURL.startsWith("https:"), maxAge,
  });
}

export async function canVerify(email: string) {
  const token = (await cookies()).get(pendingCookie)?.value;
  if (!token || !email) return false;
  const pending = await symmetricDecodeJWT<{ email: string }>(token, getAuth().options.secret, pendingCookie);
  return pending?.email === email;
}

export function authFailure(status: number, code: string, message: string, headers?: HeadersInit) {
  return Response.json({ code, message }, { status, headers });
}

export async function deliverVerification(email: string, newUserId?: string) {
  const auth = getAuth();
  const db = auth.options.database;
  const delivery = await claimDelivery(db, email, RESEND_SECONDS, newUserId);
  if (!delivery) {
    if (newUserId) return authFailure(422, "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL", "该邮箱已注册，请直接登录");
    return authFailure(429, "RESEND_COOLDOWN", "请稍后再试", { "Retry-After": String(RESEND_SECONDS) });
  }
  if (newUserId) await rememberPendingEmail(email);
  try {
    const body = { type: "email-verification", email } as const;
    const otp = await auth.api.createVerificationOTP({ body });
    await sendVerificationOTP({ ...body, otp });
    return null;
  } catch {
    await discardFailedDelivery(db, delivery);
    return authFailure(503, "VERIFICATION_SEND_FAILED", "验证码发送失败，请重试");
  }
}
