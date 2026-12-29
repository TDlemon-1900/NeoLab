const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { test } = require('node:test')

const config = JSON.parse(execFileSync('docker', [
  'compose', '-f', 'compose.yaml', 'config', '--no-env-resolution', '--format', 'json',
], {
  encoding: 'utf8',
  env: {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    COMPOSE_DISABLE_ENV_FILE: '1',
    POSTGRES_PASSWORD: 'config-check',
    BETTER_AUTH_SECRET: 'config-check',
  },
}))
const { web, db } = config.services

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
