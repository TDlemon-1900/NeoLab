import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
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
    emailAndPassword: { enabled: true, autoSignIn: true, minPasswordLength: 8 },
    logger: { level: "error" },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const name = user.name.trim();
            if (!name) throw new APIError("BAD_REQUEST", { code: "INVALID_NAME", message: "请输入姓名" });
            return { data: { ...user, name } };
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
  if (session) redirect("/");
}
