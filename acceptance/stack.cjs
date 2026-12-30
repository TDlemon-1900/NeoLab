const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { randomBytes, randomUUID } = require('node:crypto')
const { createServer } = require('node:net')
const { once } = require('node:events')
const { join } = require('node:path')

const inboxConfig = join(__dirname, '..', 'compose.override.yaml')

async function startStack(t, cwd, { inbox = true } = {}) {
  const listener = createServer().listen(0, '127.0.0.1')
  await once(listener, 'listening')
  const { port } = listener.address()
  await new Promise(resolve => listener.close(resolve))
  const origin = `http://127.0.0.1:${port}`
  const project = 'neolab-auth-' + randomUUID()
  const env = {
    ...process.env,
    COMPOSE_DISABLE_ENV_FILE: '1',
    SMTP_HOST: '',
    SMTP_USER: '',
    SMTP_PASSWORD: '',
    SMTP_FROM: '',
    WEB_PORT: String(port),
    DB_PORT: '0',
    MAILPIT_PORT: '0',
    BETTER_AUTH_URL: origin,
    BETTER_AUTH_SECRET: randomBytes(32).toString('hex'),
    POSTGRES_PASSWORD: randomBytes(32).toString('hex'),
    DB_APP_PASSWORD: randomBytes(32).toString('hex'),
    DB_MIGRATOR_PASSWORD: randomBytes(32).toString('hex'),
  }
  const files = inbox ? ['-f', 'compose.yaml', '-f', inboxConfig] : ['-f', 'compose.yaml']
  function compose(...args) {
    return execFileSync('docker', ['compose', '-p', project, ...files, ...args],
      { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
  }
  t.after(() => compose('down', '--volumes', '--rmi', 'local'))
  const start = (...flags) => compose('up', '-d', ...flags, '--wait', '--wait-timeout', '90')
  start('--build')
  if (!inbox) return { origin, compose }
  const inboxAddress = compose('port', 'mailpit', '8025')
  assert.match(inboxAddress, /^127\.0\.0\.1:[1-9]\d{0,4}$/)
  env.MAILPIT_PORT = inboxAddress.split(':')[1]
  const mailOrigin = 'http://' + inboxAddress

  function recreate() {
    start('--no-build', '--force-recreate')
    assert.equal(compose('port', 'mailpit', '8025'), inboxAddress)
  }

  return { origin, mailOrigin, compose, appPassword: env.DB_APP_PASSWORD, recreate }
}

async function checkHealth(origin, ready) {
  for (const [kind, ok] of [['live', true], ['ready', ready]]) {
    const response = await fetch(origin + '/api/health/' + kind, {
      redirect: 'error', signal: AbortSignal.timeout(4000),
    })
    assert.equal(response.status, ok ? 200 : 503, kind)
    assert.match(response.headers.get('cache-control'), /no-store/)
    assert.deepEqual(await response.json(), { ok })
  }
}

module.exports = { startStack, checkHealth }
