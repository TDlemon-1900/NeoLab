import { symmetricDecodeJWT, symmetricEncodeJWT } from "better-auth/crypto";
import { cookies } from "next/headers";
import { getAuth } from "./auth";
import { sendVerificationOTP } from "./mail";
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
  const claimed = await db.query<{ id: string }>(`
    UPDATE public."user" SET "verificationSentAt" = now()
    WHERE email = $1 AND NOT "emailVerified" AND ($2::text IS NULL OR id = $2)
      AND ("verificationSentAt" IS NULL OR "verificationSentAt" <= now() - $3 * interval '1 second')
    RETURNING id
  `, [email, newUserId ?? null, RESEND_SECONDS]);
  if (!claimed.rowCount) {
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
    await db.query(`
      WITH failed AS (
        UPDATE public."user" SET "verificationSentAt" = NULL WHERE id = $1 AND NOT "emailVerified" RETURNING email
      )
      DELETE FROM public.verification v USING failed f WHERE v.identifier = 'email-verification-otp-' || f.email
    `, [claimed.rows[0].id]);
    return authFailure(503, "VERIFICATION_SEND_FAILED", "验证码发送失败，请重试");
  }
}
