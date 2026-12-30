const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { mkdtempSync, readdirSync, rmSync, statSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join, resolve } = require('node:path')
const { test } = require('node:test')
const { startStack, checkHealth } = require('./stack.cjs')

assert.ok(process.argv[2], '请提供需要验收的交付包路径')
const archive = resolve(process.argv[2])

test('交付包在不同解压权限下均可初始化数据库并启动 Web', async t => {
  const staging = mkdtempSync(join(tmpdir(), 'neolab-release-'))
  t.after(() => rmSync(staging, { recursive: true, force: true }))

  for (const [mask, directoryMode, fileMode] of [['022', 0o755, 0o644], ['077', 0o700, 0o600]]) {
    await t.test('umask ' + mask, async t => {
      const target = mkdtempSync(join(staging, mask + '-'))
      execFileSync('sh', ['-c', 'umask "$1" && exec tar --no-same-permissions -xzf "$2" -C "$3"',
        'extract', mask, archive, target])
      const root = join(target, 'neolab')
      const migrations = join(root, 'migrations')
      assert.equal(statSync(migrations).mode & 0o777, directoryMode)
      const sql = readdirSync(migrations).filter(name => name.endsWith('.sql')).sort()
      assert.ok(sql.length > 0)
      for (const name of ['bootstrap.mjs', 'run.mjs', ...sql]) {
        assert.equal(statSync(join(migrations, name)).mode & 0o777, fileMode, name)
      }

      const { origin, compose } = await startStack(t, root)
      for (const service of ['bootstrap', 'migrate', 'web']) {
        const id = compose('ps', '--all', '--quiet', service)
        const status = execFileSync('docker', ['inspect', '--format',
          '{{.Config.User}} {{.State.Status}} {{.State.ExitCode}}', id], { encoding: 'utf8' })
        assert.equal(status.trim(), service === 'web' ? 'node running 0' : 'node exited 0', service)
      }
      const applied = compose('exec', '-T', 'db', 'psql', '-XAt', '-U', 'neolab', '-d', 'neolab',
        '-c', 'SELECT version FROM public.neolab_migrations ORDER BY version')
      assert.deepEqual(applied.split('\n'), sql)
      await checkHealth(origin, true)
    })
  }
})
