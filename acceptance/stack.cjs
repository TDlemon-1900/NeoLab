const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { randomBytes, randomUUID } = require('node:crypto')
const { createServer } = require('node:net')
const { once } = require('node:events')

async function startStack(t, cwd) {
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
    DB_APP_PASSWORD: randomBytes(32).toString('hex'),
    DB_MIGRATOR_PASSWORD: randomBytes(32).toString('hex'),
  }
  function compose(...args) {
    return execFileSync('docker', ['compose', '-p', project, '-f', 'compose.yaml', ...args],
      { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
  }
  t.after(() => compose('down', '--volumes', '--rmi', 'local'))
  const start = (...flags) => compose('up', '-d', ...flags, '--wait', '--wait-timeout', '90')
  start('--build')

  return { origin, compose, appPassword: env.DB_APP_PASSWORD, recreate: () => start('--no-build', '--force-recreate') }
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
