const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { test } = require('node:test')
const { startStack, checkHealth } = require('./stack.cjs')
const verifyApplication = require('./auth.cjs')

assert.ok(process.argv[2], '请提供需要验收的交付包路径')
const archive = resolve(process.argv[2])
const manifest = process.argv[3] && resolve(process.argv[3])

test('交付包在不同解压权限下均可初始化数据库并启动 Web', async t => {
  const staging = mkdtempSync(join(tmpdir(), 'neolab-release-'))
  t.after(() => rmSync(staging, { recursive: true, force: true }))

  let buildId
  for (const [mask, directoryMode, fileMode] of [['022', 0o755, 0o644], ['077', 0o700, 0o600]]) {
    await t.test('umask ' + mask, async t => {
      const target = mkdtempSync(join(staging, mask + '-'))
      execFileSync('sh', ['-c', 'umask "$1" && exec tar --no-same-permissions -xzf "$2" -C "$3"',
        'extract', mask, archive, target])
      const root = join(target, 'neolab')
      if (manifest) {
        execFileSync('sha256sum', ['-c', manifest], { cwd: root, stdio: 'inherit' })
      }
      const migrations = join(root, 'migrations')
      assert.equal(statSync(migrations).mode & 0o777, directoryMode)
      const sql = readdirSync(join(__dirname, '..', 'migrations')).filter(name => name.endsWith('.sql')).sort()
      assert.ok(sql.length > 0)
      for (const name of ['bootstrap.mjs', 'run.mjs', ...sql]) {
        assert.equal(statSync(join(migrations, name)).mode & 0o777, fileMode, name)
      }

      const stack = await startStack(t, root, { inbox: mask === '077' })
      const { origin, compose } = stack
      const images = {}
      for (const service of ['bootstrap', 'migrate', 'web']) {
        const id = compose('ps', '--all', '--quiet', service)
        const [image, ...status] = execFileSync('docker', ['inspect', '--format',
          '{{.Image}} {{.Config.User}} {{.State.Status}} {{.State.ExitCode}}', id], { encoding: 'utf8' }).trim().split(' ')
        images[service] = image
        assert.equal(status.join(' '), service === 'web' ? 'node running 0' : 'node exited 0', service)
      }
      assert.equal(images.bootstrap, images.migrate)
      assert.notEqual(images.web, images.migrate)
      const currentBuild = compose('exec', '-T', 'web', 'cat', '.next/BUILD_ID')
      assert.ok(currentBuild)
      if (mask === '022') buildId = currentBuild
      else assert.equal(currentBuild, buildId, '仅解压权限不同，不应重新编译 Next.js')
      const applied = compose('exec', '-T', 'db', 'psql', '-XAt', '-U', 'neolab', '-d', 'neolab',
        '-c', 'SELECT version FROM public.neolab_migrations ORDER BY version')
      assert.deepEqual(applied.split('\n'), sql)
      await checkHealth(origin, true)
      for (const path of ['/fonts/inter.css', '/fonts/inter-latin-wght-normal.woff2']) {
        const response = await fetch(origin + path, { redirect: 'error', signal: AbortSignal.timeout(5000) })
        assert.equal(response.status, 200, path)
        assert.deepEqual(Buffer.from(await response.arrayBuffer()), readFileSync(join(__dirname, '..', 'public', path)), path)
      }
      if (mask === '022') {
        await t.test('正式包未配置邮件时拒绝注册，不写入账号', async () => {
          const response = await fetch(origin + '/api/auth/sign-up/email', {
            method: 'POST',
            headers: { Origin: origin, 'Content-Type': 'application/json', 'x-neohub-policy': '2026-12-30' },
            body: JSON.stringify({ email: 'unconfigured@example.test', name: '验收', password: 'fixture-only' }),
          })
          assert.equal(response.status, 503)
          assert.equal((await response.json()).code, 'MAIL_UNAVAILABLE')
          assert.equal(compose('exec', '-T', 'db', 'psql', '-XAt', '-U', 'neolab', '-d', 'neolab',
            '-c', 'SELECT count(*) FROM public."user"'), '0')
        })
      }
      if (mask === '077') {
        await t.test('隔离 Compose 全流程验收', t => verifyApplication(t, stack))
      }
    })
  }
})
