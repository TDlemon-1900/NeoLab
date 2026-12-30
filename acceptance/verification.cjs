const assert = require('node:assert/strict')
const { setTimeout: wait } = require('node:timers/promises')
const { discardFailedDelivery } = require('../lib/verification-store.ts')

async function receive(mailOrigin, email, seen) {
  const deadline = Date.now() + 12000
  while (Date.now() < deadline) {
    const inbox = await fetch(mailOrigin + '/api/v1/messages', { signal: AbortSignal.timeout(3000) })
    assert.equal(inbox.status, 200, '隔离收件箱不可用')
    const { messages } = await inbox.json()
    const found = messages.find(item => !seen.has(item.ID) && item.To.some(to => to.Address === email))
    if (found) {
      seen.add(found.ID)
      assert.equal(found.Subject, '验证你的 Neohub 邮箱')
      assert.equal(found.To.length, 1)
      const response = await fetch(mailOrigin + '/api/v1/message/' + found.ID)
      assert.equal(response.status, 200)
      const { Text } = await response.json()
      const code = Text.match(/验证码是 (\d{6})，10 分钟内有效/)?.[1]
      assert.ok(code, '应收到有效期为 10 分钟的六位验证码')
      return code
    }
    await wait(200)
  }
  assert.fail('未收到预期的验证邮件')
}

module.exports = async function checkVerification({ page, email, origin, mailOrigin, compose, withAppDatabase, post, credentials, password }) {
  const seen = new Set()
  const resend = 'send-verification-email'
  const verify = 'email-otp/verify-email'
  const call = (path, data) => page.request.post(origin + '/api/auth/' + path, { headers: { Origin: origin }, data })
  const ageDelivery = () => withAppDatabase(async client => {
    const result = await client.query(`UPDATE "user" SET "verificationSentAt" = now() - interval '61 seconds' WHERE email = $1`, [email])
    assert.equal(result.rowCount, 1)
  })
  const field = page.getByLabel('邮箱验证码', { exact: true })
  await page.waitForURL(origin + '/verify-email')
  await field.waitFor()
  const initial = await receive(mailOrigin, email, seen)
  await page.reload()
  await field.waitFor()
  await page.getByRole('button', { name: /秒后重新发送/ }).waitFor()
  const storage = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href]))
  assert.ok(!storage.includes(password) && !storage.includes(initial), '不可在页面存储或地址中保留密码或验证码')
  await withAppDatabase(async client => {
    const account = await client.query(`SELECT "emailVerified", "policyVersion", "policyAcceptedAt", "verificationSentAt"
      FROM "user" WHERE email = $1`, [email])
    const user = account.rows[0]
    assert.equal(user.emailVerified, false)
    assert.equal(user.policyVersion, '2026-12-30')
    assert.ok(user.policyAcceptedAt && user.verificationSentAt)
    const codes = await client.query(`SELECT value, "expiresAt" - now() BETWEEN interval '8 minutes' AND interval '10 minutes' AS valid FROM verification`)
    assert.equal(codes.rowCount, 1)
    assert.ok(codes.rows[0].valid && !codes.rows[0].value.includes(initial), '数据库仅可存储限时验证码的校验值')
  })
  assert.ok(await (await page.request.get(origin + '/api/auth/get-session')).json() === null)
  const cooldown = await call(resend, { email })
  assert.equal(cooldown.status(), 429)
  assert.ok(Number(cooldown.headers()['retry-after']) > 0)
  assert.equal((await call(resend, { email: 'unrelated@example.test' })).status(), 403)
  for (const path of ['sign-in/email-otp', 'email-otp/send-verification-otp', 'email-otp/check-verification-otp']) {
    assert.equal((await call(path, { email, type: 'sign-in' })).status(), 404)
  }
  const other = await fetch(origin + '/api/auth/' + verify, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp: initial }),
  })
  assert.equal(other.status, 403, '没有注册或密码验证凭证的客户端不可提交验证码')
  await withAppDatabase(async client => {
    assert.equal((await client.query(`UPDATE verification SET "expiresAt" = now() - interval '1 second'`)).rowCount, 1)
  })
  const expired = await call(verify, { email, otp: initial })
  assert.equal(expired.status(), 400)
  assert.equal((await expired.json()).code, 'OTP_EXPIRED')
  await page.context().clearCookies()
  await page.goto(origin + '/login')
  await credentials(password)
  await post('sign-in/email', () => page.getByLabel('密码', { exact: true }).press('Enter'), 403)
  await page.waitForURL(origin + '/verify-email')
  await field.waitFor()
  assert.ok(await (await page.request.get(origin + '/api/auth/get-session')).json() === null)
  await ageDelivery()
  compose('stop', 'mailpit')
  try {
    const failed = await call(resend, { email })
    assert.equal(failed.status(), 503)
    assert.equal((await failed.json()).code, 'VERIFICATION_SEND_FAILED')
    await withAppDatabase(async client => {
      assert.equal((await client.query('SELECT count(*) FROM verification')).rows[0].count, '0', '发信失败后不应留下有效验证码')
    })
  } finally {
    compose('up', '-d', '--wait', '--wait-timeout', '60', 'mailpit')
  }
  await post(resend, () => page.getByRole('button', { name: '发送验证码', exact: true }).click())
  const replaced = await receive(mailOrigin, email, seen)
  let previous
  await withAppDatabase(async client => {
    const result = await client.query('SELECT id, "verificationSentAt"::text AS "sentAt" FROM "user" WHERE email = $1', [email])
    previous = result.rows[0]
  })
  await ageDelivery()
  const requests = await Promise.all([call(resend, { email }), call(resend, { email })])
  assert.deepEqual(requests.map(r => r.status()).sort(), [200, 429])
  const limited = await receive(mailOrigin, email, seen)
  assert.ok(replaced !== limited, '重发后验证码应轮换')
  await withAppDatabase(async client => {
    await discardFailedDelivery(client, previous)
    const result = await client.query('SELECT "verificationSentAt" FROM "user" WHERE email = $1', [email])
    assert.ok(result.rows[0].verificationSentAt, '早先的发送失败不应清除新一次的重发限制')
    assert.equal((await client.query('SELECT count(*) FROM verification')).rows[0].count, '1', '旧请求失败不得删除新验证码')
  })
  for (let i = 0; i < 5; i++) {
    const otp = i === 0 ? replaced : limited === '000000' ? '111111' : '000000'
    const invalid = await call(verify, { email, otp })
    assert.equal(invalid.status(), 400)
    assert.equal((await invalid.json()).code, 'INVALID_OTP')
  }
  const exhausted = await call(verify, { email, otp: limited })
  assert.equal(exhausted.status(), 403)
  assert.equal((await exhausted.json()).code, 'TOO_MANY_ATTEMPTS')
  await ageDelivery()
  assert.equal((await call(resend, { email })).status(), 200)
  const latest = await receive(mailOrigin, email, seen)
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ colorScheme: 'dark' })
  assert.equal(await page.evaluate(() => document.body.scrollWidth <= innerWidth), true)
  await field.fill(latest).catch(() => assert.fail('无法输入验证码'))
  await post(verify, () => page.getByRole('button', { name: '验证并登录', exact: true }).click())
  await page.waitForURL(origin + '/')
  const replay = await call(verify, { email, otp: latest })
  assert.ok([400, 403].includes(replay.status()), '验证码不得重复使用')
  await withAppDatabase(async client => {
    const result = await client.query('SELECT "emailVerified" FROM "user" WHERE email = $1', [email])
    assert.equal(result.rows[0].emailVerified, true)
    assert.equal((await client.query('SELECT count(*) FROM verification')).rows[0].count, '0')
  })
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ colorScheme: 'light' })
}
