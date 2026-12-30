import { getAuth } from "@/lib/auth";
import { POLICY_VERSION } from "@/lib/legal";
import { mailOptions } from "@/lib/mail-config";
import { authFailure, canVerify, deliverVerification, rememberPendingEmail } from "@/lib/registration";

const signup = "/api/auth/sign-up/email";
const login = "/api/auth/sign-in/email";
const resend = "/api/auth/send-verification-email";
const verify = "/api/auth/email-otp/verify-email";
const publicPosts = new Set([signup, login, resend, verify, "/api/auth/sign-out", "/api/auth/get-session"]);

export async function GET(request: Request) {
  if (new URL(request.url).pathname !== "/api/auth/get-session") return new Response(null, { status: 404 });
  return getAuth().handler(request);
}

export async function POST(request: Request) {
  const path = new URL(request.url).pathname;
  if (!publicPosts.has(path)) return new Response(null, { status: 404 });
  const auth = getAuth();
  if (request.headers.get("origin") !== new URL(auth.options.baseURL).origin) {
    return authFailure(403, "INVALID_ORIGIN", "请求来源无效");
  }
  if (path === signup && request.headers.get("x-neohub-policy") !== POLICY_VERSION) {
    return authFailure(400, "POLICY_REQUIRED", "请阅读并同意当前服务条款和隐私政策");
  }
  if (path === signup && !mailOptions(process.env)) {
    return authFailure(503, "MAIL_UNAVAILABLE", "邮箱验证暂不可用");
  }
  if (path === login || path === resend || path === verify) {
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
      return authFailure(415, "INVALID_CONTENT_TYPE", "请求格式无效");
    }
    const body = await request.clone().json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.toLowerCase() : "";
    if (path === login) {
      const response = await auth.handler(request);
      if (response.status === 403 && (await response.clone().json()).code === "EMAIL_NOT_VERIFIED") {
        await rememberPendingEmail(email);
      }
      return response;
    }
    if (!await canVerify(email)) return authFailure(403, "VERIFICATION_REQUIRED", "请重新登录以继续验证");
    if (path === resend) return await deliverVerification(email) ?? Response.json({ status: true });
  }
  const response = await auth.handler(request);
  if (path === signup && response.ok) {
    const { user } = await response.clone().json();
    return await deliverVerification(user.email, user.id) ?? response;
  }
  return response;
}
