const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { test } = require('node:test')

function composeConfig(ports = {}, overrides = []) {
  return JSON.parse(execFileSync('docker', [
    'compose', '-f', 'compose.yaml', ...overrides.flatMap(file => ['-f', file]),
    'config', '--no-env-resolution', '--format', 'json',
  ], {
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      COMPOSE_DISABLE_ENV_FILE: '1',
      POSTGRES_PASSWORD: 'config-check',
      DB_APP_PASSWORD: 'app'.repeat(12),
      DB_MIGRATOR_PASSWORD: 'migrator'.repeat(5),
      BETTER_AUTH_SECRET: 'auth-test-secret'.repeat(3),
      ...ports,
    },
  }))
}

const config = composeConfig()
const { web, db, bootstrap, migrate } = config.services

function checkBuilds({ name, services }) {
  const { bootstrap, migrate, web } = services
  assert.deepEqual(Object.keys(services).filter(key => services[key].build).sort(), ['bootstrap', 'web'])
  assert.equal(bootstrap.build.target, 'migration')
  assert.equal(migrate.image, bootstrap.image ?? name + '-bootstrap')
  assert.equal(migrate.pull_policy, 'never')
  assert.notEqual(migrate.image, web.image ?? name + '-web')
  assert.deepEqual(bootstrap.command, ['node', 'migrations/bootstrap.mjs'])
}

test('初始化和迁移共用项目内构建的一份镜像，Web 独立构建', () => {
  checkBuilds(config)
  checkBuilds(composeConfig({ COMPOSE_PROJECT_NAME: 'neolab-test' }))
  const duplicate = structuredClone(config)
  duplicate.services.migrate.build = bootstrap.build
  assert.throws(() => checkBuilds(duplicate), assert.AssertionError)
  const external = structuredClone(config)
  external.services.migrate.image = 'another-project-bootstrap'
  assert.throws(() => checkBuilds(external), assert.AssertionError)
})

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
  assert.equal(url.username, 'neolab_app')
  assert.equal(url.password, '')
  assert.ok(Object.keys(web.networks).some(name => name in db.networks))
  assert.equal(web.depends_on.db.condition, 'service_healthy')
  assert.equal(web.depends_on.db.required, true)
  for (const service of [web, db]) {
    assert.ok(service.healthcheck?.test?.length && service.healthcheck.test[0] !== 'NONE')
    assert.notEqual(service.healthcheck.disable, true)
  }
})

function checkSeparation({ web, db, bootstrap, migrate }) {
  assert.ok(bootstrap && migrate)
  const admin = db.environment.POSTGRES_PASSWORD
  const app = bootstrap.environment.DB_APP_PASSWORD
  const migration = bootstrap.environment.DB_MIGRATOR_PASSWORD
  assert.ok([admin, app, migration].every(Boolean))
  assert.equal(new Set([admin, app, migration]).size, 3)
  assert.equal(bootstrap.environment.PGPASSWORD, admin)
  assert.equal(bootstrap.environment.PGUSER, db.environment.POSTGRES_USER)
  assert.equal(bootstrap.environment.PGDATABASE, db.environment.POSTGRES_DB)
  assert.equal(bootstrap.environment.PGHOST, 'db')
  assert.equal(migrate.environment.PGPASSWORD, migration)
  assert.equal(web.environment.PGPASSWORD, app)
  const migrationUrl = new URL(migrate.environment.DATABASE_URL)
  const appUrl = new URL(web.environment.DATABASE_URL)
  assert.equal(migrationUrl.username, 'neolab_migrator')
  assert.equal(appUrl.username, 'neolab_app')
  migrationUrl.username = appUrl.username
  assert.equal(migrationUrl.href, appUrl.href)
  for (const [service, forbidden] of [[web, [admin, migration]], [migrate, [admin, app]]]) {
    for (const secret of forbidden) assert.ok(!JSON.stringify(service.environment).includes(secret))
  }
  assert.equal(bootstrap.depends_on.db.condition, 'service_healthy')
  assert.equal(migrate.depends_on.bootstrap.condition, 'service_completed_successfully')
  assert.equal(web.depends_on.migrate.condition, 'service_completed_successfully')
  for (const job of [bootstrap, migrate]) {
    assert.equal(job.ports?.length ?? 0, 0)
    assert.equal(job.environment.BETTER_AUTH_SECRET, undefined)
  }
}

test('初始化、迁移、运行身份独立，Web 等待迁移成功', () => {
  checkSeparation(config.services)
  const shared = structuredClone(config.services)
  shared.web.environment.PGPASSWORD = db.environment.POSTGRES_PASSWORD
  assert.throws(() => checkSeparation(shared), assert.AssertionError)
  const early = structuredClone(config.services)
  early.web.depends_on.migrate.condition = 'service_started'
  assert.throws(() => checkSeparation(early), assert.AssertionError)
})

test('Web 健康检查使用有超时的就绪接口', () => {
  const check = command => assert.match(command.join(' '), /\/api\/health\/ready\b/)
  check(web.healthcheck.test)
  assert.throws(() => check(['CMD', 'curl', 'http://127.0.0.1:3000/']), assert.AssertionError)
  assert.ok(web.healthcheck.timeout)
})

test('数据库数据目录挂载已声明的持久卷', () => {
  const directory = db.environment.PGDATA ?? '/var/lib/postgresql/data'
  assert.ok(db.volumes.some(mount => mount.type === 'volume' &&
    mount.source in config.volumes && mount.target === directory && !mount.read_only))
})

function checkInbox({ web, mailpit, db, bootstrap, migrate }, port) {
  assert.match(mailpit.image, /^axllent\/mailpit:v\d+\.\d+\.\d+@sha256:[a-f0-9]{64}$/)
  assert.equal(mailpit.ports.length, 1)
  assert.equal(mailpit.ports[0].host_ip, '127.0.0.1')
  assert.equal(mailpit.ports[0].published, port)
  assert.equal(mailpit.ports[0].target, 8025)
  assert.equal(mailpit.volumes?.length ?? 0, 0)
  assert.equal(mailpit.read_only, true)
  assert.ok(mailpit.tmpfs.includes('/tmp'))
  assert.equal(mailpit.environment.MP_SMTP_RELAY_ALL, 'false')
  assert.deepEqual(Object.keys(mailpit.environment).filter(key =>
    /^MP_SMTP_(RELAY|FORWARD)_/.test(key) && key !== 'MP_SMTP_RELAY_ALL'), [])
  assert.equal(web.depends_on.mailpit.condition, 'service_healthy')
  assert.equal(web.environment.NEOHUB_MAIL_PREVIEW, '1')
  assert.equal(web.environment.SMTP_HOST, 'mailpit')
  assert.equal(web.environment.SMTP_PORT, '1025')
  assert.equal(web.environment.SMTP_FROM, 'no-reply@neohub.test')
  assert.equal(web.environment.SMTP_USER, '')
  assert.equal(web.environment.SMTP_PASSWORD, '')
  assert.equal(Object.keys(mailpit.networks).length, 1)
  for (const network of Object.keys(mailpit.networks)) {
    assert.ok(network in web.networks)
    for (const service of [db, bootstrap, migrate]) assert.ok(!(network in service.networks))
  }
}

test('收件箱只在开发和隔离验收中启用，不外发邮件或向宿主机发布 SMTP', () => {
  assert.equal(config.services.mailpit, undefined)
  assert.equal(web.environment.NEOHUB_MAIL_PREVIEW, undefined)
  const files = ['compose.override.yaml']
  const local = composeConfig({}, files).services
  checkInbox(local, '8025')
  const isolated = composeConfig({
    MAILPIT_PORT: '0',
    SMTP_HOST: 'relay.example.test',
    SMTP_PORT: '465',
    SMTP_FROM: 'external@example.test',
    SMTP_USER: 'external',
    SMTP_PASSWORD: 'external',
  }, files).services
  checkInbox(isolated, '0')
  const exposed = structuredClone(local)
  exposed.mailpit.ports[0].host_ip = '0.0.0.0'
  assert.throws(() => checkInbox(exposed, '8025'), assert.AssertionError)
  const forwarding = structuredClone(local)
  forwarding.mailpit.environment.MP_SMTP_FORWARD_CONFIG = '/tmp/forward.yaml'
  assert.throws(() => checkInbox(forwarding, '8025'), assert.AssertionError)
})
