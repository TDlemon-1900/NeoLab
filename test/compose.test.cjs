const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { test } = require('node:test')

function composeConfig(ports = {}) {
  return JSON.parse(execFileSync('docker', [
    'compose', '-f', 'compose.yaml', 'config', '--no-env-resolution', '--format', 'json',
  ], {
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      COMPOSE_DISABLE_ENV_FILE: '1',
      POSTGRES_PASSWORD: 'config-check',
      BETTER_AUTH_SECRET: 'config-check',
      ...ports,
    },
  }))
}

const config = composeConfig()
const { web, db } = config.services

function checkPorts({ web, db }, webPort, dbPort) {
  for (const [service, internal, external] of [[web, 3000, webPort], [db, 5432, dbPort]]) {
    assert.equal(service.ports.length, 1)
    const port = service.ports[0]
    assert.equal(port.host_ip, '127.0.0.1')
    assert.equal(port.target, internal)
    assert.equal(port.published, external)
  }
  assert.equal(web.environment.BETTER_AUTH_URL, `http://127.0.0.1:${webPort}`)
  assert.equal(new URL(web.environment.DATABASE_URL).port, '5432')
}

test('认证地址跟随 Web 发布端口，数据库的回环端口独立可配', () => {
  checkPorts(config.services, '3000', '15433')
  checkPorts(composeConfig({ WEB_PORT: '3301' }).services, '3301', '15433')
  checkPorts(composeConfig({ DB_PORT: '25432' }).services, '3000', '25432')
  const changed = composeConfig({ WEB_PORT: '3301', DB_PORT: '25432' }).services
  checkPorts(changed, '3301', '25432')
  changed.web.environment.BETTER_AUTH_URL = web.environment.BETTER_AUTH_URL
  assert.throws(() => checkPorts(changed, '3301', '25432'), assert.AssertionError)
  assert.throws(() => checkPorts(config.services, '3000', '25432'), assert.AssertionError)
})

test('本地服务只向回环地址发布端口', () => {
  for (const [name, service] of Object.entries(config.services)) {
    assert.notEqual(service.network_mode, 'host', name)
    for (const port of service.ports ?? []) {
      assert.ok(['127.0.0.1', '::1'].includes(port.host_ip), name)
    }
  }
})

test('应用连接到同一网络上的数据库，等待数据库就绪', () => {
  const url = new URL(web.environment.DATABASE_URL)
  assert.equal(url.hostname, 'db')
  assert.equal(url.port, db.environment.PGPORT ?? '5432')
  assert.equal(url.pathname, '/' + db.environment.POSTGRES_DB)
  assert.equal(url.username, db.environment.POSTGRES_USER)
  assert.equal(url.password, db.environment.POSTGRES_PASSWORD)
  assert.ok(Object.keys(web.networks).some(name => name in db.networks))
  assert.equal(web.depends_on.db.condition, 'service_healthy')
  assert.equal(web.depends_on.db.required, true)
  for (const service of [web, db]) {
    assert.ok(service.healthcheck?.test?.length && service.healthcheck.test[0] !== 'NONE')
    assert.notEqual(service.healthcheck.disable, true)
  }
})

test('数据库数据目录挂载已声明的持久卷', () => {
  const directory = db.environment.PGDATA ?? '/var/lib/postgresql/data'
  assert.ok(db.volumes.some(mount => mount.type === 'volume' &&
    mount.source in config.volumes && mount.target === directory && !mount.read_only))
})
