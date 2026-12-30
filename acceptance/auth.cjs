const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { randomBytes, randomUUID } = require('node:crypto')
const { createServer } = require('node:net')
const { once } = require('node:events')
const { test } = require('node:test')
const { Client } = require('pg')
const { chromium } = require('playwright-core')

async function isolatedStack(t) {
  const listener = createServer().listen(0, '127.0.0.1')
  await once(listener, 'listening')
  const { port } = listener.address()
  await new Promise(resolve => listener.close(resolve))
  const origin = `http://127.0.0.1:${port}`
  const project = 'neolab-auth-' + randomUUID()
  const env = {
    ...process.env,
    COMPOSE_DISABLE_ENV_FILE: '1',
    WEB_PORT: String(port),
    DB_PORT: '0',
    BETTER_AUTH_URL: origin,
    BETTER_AUTH_SECRET: randomBytes(32).toString('hex'),
    POSTGRES_PASSWORD: randomBytes(32).toString('hex'),
  }
  function compose(...args) {
    return execFileSync('docker', ['compose', '-p', project, '-f', 'compose.yaml', ...args],
      { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
  }
  t.after(() => compose('down', '--volumes', '--rmi', 'local'))
  const start = flag => compose('up', '-d', flag, '--wait', '--wait-timeout', '90')
  start('--build')

  async function checkStorage(email, password, sessions) {
    const dbPort = Number(compose('port', 'db', '5432').split(':').pop())
    assert.ok(dbPort > 0)
    const client = new Client({
      host: '127.0.0.1', port: dbPort, user: 'neolab', database: 'neolab', password: env.POSTGRES_PASSWORD,
    })
    await client.connect()
    try {
      const { rows } = await client.query(`
        SELECT a.password, (SELECT count(*)::int FROM session s WHERE s."userId" = u.id) AS sessions
        FROM "user" u JOIN account a ON u.id = a."userId"
        WHERE u.email = $1 AND a."providerId" = 'credential'
      `, [email])
      assert.equal(rows.length, 1)
      assert.ok(rows[0].password && rows[0].password !== password, '凭据表不得保存明文密码')
      assert.equal(rows[0].sessions, sessions)
    } finally {
      await client.end()
    }
  }
  return { origin, checkStorage, recreate: () => start('--force-recreate') }
}

test('隔离 Compose 环境中的邮箱注册、会话持久化、退出和再次登录', async t => {
  const { origin, checkStorage, recreate } = await isolatedStack(t)
  const name = '验收用户'
  const email = `${randomUUID()}@example.test`
  const password = randomBytes(6).toString('base64url')
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const page = await browser.newPage()
  page.setDefaultTimeout(10000)
  const header = page.locator('header')
  const entry = label => header.getByRole('link', { name: label, exact: true })
  const logout = header.getByRole('button', { name: '退出登录' })
  const secret = page.getByLabel('密码', { exact: true })
  let errors = 0
  page.on('pageerror', () => errors++)
  page.on('console', message => {
    if (message.type() !== 'error') return
    const url = message.location().url
    if (url === origin + '/api/auth/sign-up/email' && message.text().includes('422')) return
    if (url === origin + '/api/auth/sign-in/email' && message.text().includes('401')) return
    errors++
  })

  async function post(path, trigger, expected = 200) {
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url() === origin + '/api/auth/' + path && r.request().method() === 'POST'),
      trigger(),
    ])
    assert.equal(response.status(), expected, path)
  }

  async function credentials(value) {
    await page.getByLabel('邮箱地址', { exact: true }).fill(email).catch(() => assert.fail('无法输入邮箱'))
    await secret.fill(value).catch(() => assert.fail('无法输入密码'))
  }

  async function register(expected) {
    await entry('注册').click()
    await page.getByLabel('姓名', { exact: true }).fill(name)
    await credentials(password)
    await post('sign-up/email', () => page.getByRole('button', { name: '创建账号', exact: true }).click(), expected)
  }

  async function signedIn() {
    await page.waitForURL(origin + '/')
    await logout.waitFor()
    await header.getByText(name).waitFor()
  }

  async function signedOut() {
    const cookies = await page.context().cookies(origin)
    assert.ok(cookies.some(cookie => cookie.httpOnly), '登录后应设置 HttpOnly 会话 Cookie')
    const cookie = cookies.map(item => item.name + '=' + item.value).join('; ')
    await post('sign-out', () => logout.click())
    await entry('登录').waitFor()
    await entry('注册').waitFor()
    await logout.waitFor({ state: 'hidden' })
    const response = await fetch(origin + '/api/auth/get-session', { headers: { cookie } })
    assert.equal(response.status, 200)
    assert.ok(await response.json() === null, '退出后原 Cookie 应失效')
    await checkStorage(email, password, 0)
  }

  async function rejected(message) {
    await page.getByRole('alert').filter({ hasText: message }).waitFor()
    assert.ok(!(await secret.inputValue()), '拒绝后应清空密码')
    const session = await page.request.get(origin + '/api/auth/get-session')
    assert.equal(session.status(), 200)
    assert.ok(await session.json() === null, '应保持未登录状态')
  }

  for (const [input, code] of [[{ name: '   ' }, 'INVALID_NAME'], [{ password: '1234567' }, 'PASSWORD_TOO_SHORT']]) {
    const response = await page.request.post(origin + '/api/auth/sign-up/email', {
      headers: { Origin: origin },
      data: { name, email, password, ...input },
    })
    assert.equal(response.status(), 400)
    assert.equal((await response.json()).code, code)
  }
  await page.goto(origin)
  await register(200)
  await signedIn()
  const foreign = await page.request.post(origin + '/api/auth/sign-out', {
    headers: { Origin: 'https://example.invalid' },
    data: {},
  })
  assert.equal(foreign.status(), 403)
  await checkStorage(email, password, 1)
  recreate()
  await page.reload()
  await signedIn()
  await checkStorage(email, password, 1)
  await page.setViewportSize({ width: 320, height: 800 })
  const logo = await header.getByRole('link', { name: 'Neohub home' }).boundingBox()
  const username = await header.getByText(name).boundingBox()
  assert.ok(username.x >= logo.x + logo.width + 6, '窄屏下姓名应与标志留出间距')
  await page.setViewportSize({ width: 1280, height: 800 })
  for (const path of ['/login', '/signup']) {
    await page.goto(origin + path)
    await signedIn()
  }
  await signedOut()
  await register(422)
  await rejected('该邮箱已注册，请直接登录')
  await page.getByRole('link', { name: '立即登录' }).click()
  await credentials(randomUUID())
  await post('sign-in/email', () => secret.press('Enter'), 401)
  await rejected('邮箱或密码错误')
  await credentials(password)
  await post('sign-in/email', () => secret.press('Enter'))
  await signedIn()
  await signedOut()
  assert.equal(errors, 0, '注册和登录过程不应出现非预期浏览器错误')
})
