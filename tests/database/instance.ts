import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { Client } from 'pg'

const docker = (...args: string[]) => execFileSync('docker', args, { encoding: 'utf8' }).trim()

export async function instance(kind: 'source' | 'restore') {
  const endpoint =
    process.env.DOCKER_HOST ||
    docker('context', 'inspect', '--format', '{{.Endpoints.docker.Host}}')
  assert.ok(endpoint.startsWith('unix://'), '仅允许本机 Docker')
  const name = 'neolab018qa' + randomBytes(6).toString('hex')
  const volume = name + '_pgdata'
  assert.equal(docker('volume', 'ls', '-q', '--filter', 'name=' + volume), '')
  const listener = createServer()
  await new Promise<void>((done) => listener.listen(0, '127.0.0.1', done))
  const address = listener.address()
  assert.ok(address && typeof address !== 'string')
  const port = address.port
  listener.close()
  assert.notEqual(port, 15432)
  const dir = mkdtempSync(join(tmpdir(), name))
  const config = readFileSync('compose.yaml', 'utf8')
    .replace('name: neolab', 'name: ' + name)
    .replaceAll('neolab_dev', kind === 'restore' ? 'postgres' : name)
    .replace('127.0.0.1:15432:', '127.0.0.1:' + port + ':')
  writeFileSync(join(dir, 'compose.yaml'), config)
  const password = () => randomBytes(24).toString('hex')
  const admin = password()
  const migrate = password()
  const app = password()
  const target = '@127.0.0.1:' + port + '/' + name
  const runtimeUrl = 'postgresql://neolab_app:' + app + target
  const migrationUrl = 'postgresql://neolab_migrate:' + migrate + target + '?schema=neolab'

  function compose(...args: string[]) {
    return execFileSync('docker', ['compose', '-p', name, ...args], {
      cwd: dir,
      env: { ...process.env, NEOLAB_POSTGRES_PASSWORD: admin },
      encoding: 'utf8',
      stdio: 'pipe',
    }).trim()
  }

  function identity() {
    const id = compose('ps', '-a', '-q', 'postgres')
    const label = '{{index .Config.Labels "com.docker.compose.project"}}'
    const format =
      label +
      ' {{(index .Mounts 0).Name}} {{(index (index .HostConfig.PortBindings "5432/tcp") 0).HostPort}}'
    assert.equal(docker('inspect', '-f', format, id), [name, volume, port].join(' '))
    assert.equal(
      docker('volume', 'inspect', '-f', '{{index .Labels "com.docker.compose.project"}}', volume),
      name,
    )
    return id
  }

  async function query(sql: string, values: (string | number)[] = []) {
    const client = new Client({
      host: '127.0.0.1',
      port,
      database: name,
      user: 'postgres',
      password: admin,
    })
    await client.connect()
    try {
      return (await client.query(sql, values)).rows
    } finally {
      await client.end()
    }
  }

  async function start() {
    compose('up', '-d', '--wait', '--wait-timeout', '60', '--pull', 'never')
    const ready = performance.now()
    const id = identity()
    if (kind === 'restore')
      docker('exec', id, 'createdb', '-U', 'postgres', '-T', 'template0', name)
    const [row] = await query('SELECT current_database() AS db, current_user AS actor')
    assert.deepEqual(row, { db: name, actor: 'postgres' })
    return { id, ready }
  }

  function psql(sql: string, ...args: string[]) {
    return execFileSync(
      'docker',
      [
        'exec',
        '-i',
        name + '-postgres-1',
        'psql',
        '-XqAt',
        '-U',
        'postgres',
        '-d',
        name,
        '-v',
        'ON_ERROR_STOP=1',
        ...args,
      ],
      {
        input: sql,
        encoding: 'utf8',
        stdio: 'pipe',
      },
    ).trim()
  }

  function prepare() {
    if (kind === 'restore') psql('CREATE ROLE neolab_migrate LOGIN; CREATE ROLE neolab_app LOGIN;')
    else psql(readFileSync('prisma/bootstrap.sql', 'utf8'))
    psql(
      "ALTER ROLE neolab_app PASSWORD '" +
        app +
        "'; ALTER ROLE neolab_migrate PASSWORD '" +
        migrate +
        "';",
    )
  }

  function migrateCommand(command: 'status' | 'deploy', cwd: string) {
    const result = spawnSync(resolve('node_modules/.bin/prisma'), ['migrate', command], {
      cwd,
      env: { ...process.env, MIGRATION_DATABASE_URL: migrationUrl },
      encoding: 'utf8',
    })
    return { code: result.status, output: result.stdout + result.stderr }
  }

  function seed(rows: 1000 | 10000 | 100000) {
    psql(readFileSync('tests/database/fixtures.sql', 'utf8'), '-v', 'rows=' + rows)
  }

  async function initialize(rows: 1000 | 10000 | 100000) {
    await start()
    prepare()
    const result = migrateCommand('deploy', process.cwd())
    checkOutput(result.output)
    assert.equal(result.code, 0, result.output)
    seed(rows)
    process.env.APP_ORIGIN = 'http://127.0.0.1:3000'
    process.env.DATABASE_URL = runtimeUrl
  }

  function checkOutput(output: string) {
    assert.ok(
      [admin, migrate, app].every((value) => !output.includes(value)),
      '发现验收凭据',
    )
  }

  function dispose() {
    if (compose('ps', '-a', '-q', 'postgres')) {
      identity()
      compose('down', '--volumes')
    }
    rmSync(dir, { recursive: true })
  }

  return {
    name,
    volume,
    dir,
    port,
    runtimeUrl,
    query,
    identity,
    start,
    prepare,
    psql,
    seed,
    migrateCommand,
    initialize,
    dispose,
    checkOutput,
    stop(rebuild: boolean) {
      identity()
      compose(rebuild ? 'rm' : 'stop', ...(rebuild ? ['--stop', '--force'] : []), 'postgres')
    },
    checkCredentials() {
      const logs = spawnSync('docker', ['logs', identity()], { encoding: 'utf8' })
      assert.equal(logs.status, 0)
      checkOutput(logs.stdout + logs.stderr)
      const files = spawnSync('git', ['grep', '--untracked', '-IlF', '-f', '-', '--', '.'], {
        input: [admin, migrate, app].join('\n'),
        encoding: 'utf8',
      })
      assert.equal(files.status, 1, '检查待提交文件时发现凭据或读取失败')
    },
  }
}

export type Instance = Awaited<ReturnType<typeof instance>>
