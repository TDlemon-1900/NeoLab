import type { Pool, Client } from "pg";

type Delivery = { id: string; sentAt: string };

export async function claimDelivery(db: Pool, email: string, cooldown: number, newUserId?: string) {
  const claimed = await db.query<Delivery>(`
    UPDATE public."user" SET "verificationSentAt" = now()
    WHERE email = $1 AND NOT "emailVerified" AND ($2::text IS NULL OR id = $2)
      AND ("verificationSentAt" IS NULL OR "verificationSentAt" <= now() - $3 * interval '1 second')
    RETURNING id, "verificationSentAt"::text AS "sentAt"
  `, [email, newUserId ?? null, cooldown]);
  return claimed.rows[0] ?? null;
}

export async function discardFailedDelivery(db: Pool | Client, delivery: Delivery) {
  await db.query(`
    WITH failed AS (
      UPDATE public."user" SET "verificationSentAt" = NULL
      WHERE id = $1 AND "verificationSentAt" = $2::timestamptz AND NOT "emailVerified"
      RETURNING email
    )
    DELETE FROM public.verification v USING failed f WHERE v.identifier = 'email-verification-otp-' || f.email
  `, [delivery.id, delivery.sentAt]);
}
