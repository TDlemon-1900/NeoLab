export function mailOptions(env: Record<string, string | undefined>) {
  const { SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASSWORD: pass, SMTP_FROM: from } = env;
  if (!host || !from || !/^[^\s<>,@]+@[^\s<>,@]+\.[^\s<>,@]+$/.test(from)) return null;
  const port = Number(SMTP_PORT);
  if (env.NEOHUB_MAIL_PREVIEW === "1") {
    const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(env.BETTER_AUTH_URL ?? "");
    if (!local || host !== "mailpit" || port !== 1025 || user || pass) return null;
    return { host, port, from, secure: false, requireTLS: false };
  }
  if (!user || !pass || ![465, 587].includes(port)) return null;
  return { host, port, from, secure: port === 465, requireTLS: port === 587, auth: { user, pass } };
}
