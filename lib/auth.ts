import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { emailOTP } from "better-auth/plugins/email-otp";
import { POLICY_VERSION } from "./legal";
import { sendVerificationOTP } from "./mail";
import { CODE_LENGTH, CODE_MINUTES } from "./verification";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Pool } from "pg";

function createAuth() {
  const { DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL } = process.env;
  if (!DATABASE_URL || !BETTER_AUTH_URL || !BETTER_AUTH_SECRET || BETTER_AUTH_SECRET.length < 32) {
    throw new Error("请配置数据库、认证服务地址和至少 32 个字符的认证密钥");
  }

  const database = new Pool({ connectionString: DATABASE_URL, connectionTimeoutMillis: 5000 });
  database.on("error", (error) => console.error("数据库连接中断", error.name));

  return betterAuth({
    appName: "Neohub",
    baseURL: BETTER_AUTH_URL,
    secret: BETTER_AUTH_SECRET,
    database,
    emailAndPassword: { enabled: true, autoSignIn: false, requireEmailVerification: true, minPasswordLength: 8 },
    emailVerification: { sendOnSignUp: false, sendOnSignIn: false, autoSignInAfterVerification: true },
    plugins: [
      emailOTP({
        otpLength: CODE_LENGTH,
        expiresIn: CODE_MINUTES * 60,
        allowedAttempts: 5,
        storeOTP: "hashed",
        resendStrategy: "rotate",
        disableSignUp: true,
        sendVerificationOTP,
        rateLimit: { window: 60, max: 10 },
      }),
    ],
    user: {
      additionalFields: {
        policyVersion: { type: "string", required: false, input: false, returned: false },
        policyAcceptedAt: { type: "date", required: false, input: false, returned: false },
      },
    },
    logger: { level: "error" },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const name = user.name.trim();
            if (!name) throw new APIError("BAD_REQUEST", { code: "INVALID_NAME", message: "请输入姓名" });
            return { data: { ...user, name, policyVersion: POLICY_VERSION, policyAcceptedAt: new Date() } };
          },
        },
      },
    },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return auth ??= createAuth();
}

export async function redirectIfSignedIn() {
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({
    headers: requestHeaders,
    query: { disableRefresh: true },
  });
  if (session?.user.emailVerified) redirect("/");
}
