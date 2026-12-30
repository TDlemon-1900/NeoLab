const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')

module.exports = async function checkLegacyEmail(compose) {
  const database = 'legacy_' + randomUUID().replaceAll('-', '')
  const migration = name => readFileSync(join(__dirname, '..', 'migrations', name), 'utf8')
  const query = (db, ...commands) => compose('exec', '-T', 'db', 'psql', '-XqAt', '-v', 'ON_ERROR_STOP=1',
    '-U', 'neolab', '-d', db, ...commands.flatMap(sql => ['-c', sql]))
  query('postgres', `CREATE DATABASE ${database} OWNER neolab_migrator`)
  try {
    const result = query(database, `
      BEGIN;
      SET LOCAL ROLE neolab_migrator;
      ${migration('001_better_auth.sql')}
      INSERT INTO "user" (id, name, email, "emailVerified") VALUES
        ('a', '待验证', 'pending@example.test', false),
        ('b', '已验证', 'verified@example.test', true);
      INSERT INTO account (id, "accountId", "userId", "providerId", password, "updatedAt")
        SELECT id, id, id, 'credential', 'fixture-' || id, now() FROM "user";
      INSERT INTO session (id, token, "userId", "expiresAt", "updatedAt") VALUES
        ('1', 'one', 'a', now() + interval '1 hour', now() - interval '3 hours'),
        ('2', 'two', 'a', now() + interval '2 hours', now() - interval '3 hours'),
        ('3', 'three', 'a', now() - interval '1 hour', now() - interval '3 hours'),
        ('4', 'four', 'b', now() + interval '1 hour', now() - interval '3 hours');
      ${migration('003_email_verification.sql')}
      SELECT json_build_object(
        'accounts', (SELECT json_agg(json_build_array(u.id, u.name, u.email, u."emailVerified",
          a.password, u."policyVersion", u."policyAcceptedAt", u."verificationSentAt") ORDER BY u.id)
          FROM "user" u LEFT JOIN account a ON a."userId" = u.id AND a."providerId" = 'credential'),
        'sessions', (SELECT json_agg(json_build_array(id, "userId",
          extract(epoch FROM "expiresAt" - now()), extract(epoch FROM "updatedAt" - now())) ORDER BY id)
          FROM session)
      );
    `, 'ROLLBACK')
    const { accounts, sessions } = JSON.parse(result)
    assert.deepEqual(accounts, [
      ['a', '待验证', 'pending@example.test', false, 'fixture-a', null, null, null],
      ['b', '已验证', 'verified@example.test', true, 'fixture-b', null, null, null],
    ], '升级应保留账号和凭据，不得补写历史同意或发送记录')
    assert.deepEqual(sessions, [
      ['1', 'a', 0, 0],
      ['2', 'a', 0, 0],
      ['3', 'a', -3600, -10800],
      ['4', 'b', 3600, -10800],
    ], '仅未验证账号的全部有效会话应在升级时立即过期')
  } finally {
    query('postgres', `DROP DATABASE ${database}`)
  }
}
