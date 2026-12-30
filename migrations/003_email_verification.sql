ALTER TABLE public."user"
  ADD COLUMN "policyVersion" text,
  ADD COLUMN "policyAcceptedAt" timestamptz,
  ADD COLUMN "verificationSentAt" timestamptz;

UPDATE public.session s
SET "expiresAt" = CURRENT_TIMESTAMP, "updatedAt" = CURRENT_TIMESTAMP
FROM public."user" u
WHERE s."userId" = u.id AND NOT u."emailVerified" AND s."expiresAt" > CURRENT_TIMESTAMP;
