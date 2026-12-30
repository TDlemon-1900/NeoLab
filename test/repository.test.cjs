const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { existsSync, readFileSync } = require('node:fs')
const { basename } = require('node:path')
const { test } = require('node:test')
const ts = require('typescript')

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\0').filter(Boolean)

function containsComment(file, code) {
  if (basename(file) === 'Dockerfile') return /^\s*#/m.test(code)
  if (file.endsWith('.sql')) {
    const outsideQuotes = code.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"/g, ' ')
    return outsideQuotes.includes('--') || outsideQuotes.includes('/*')
  }
  if (file.endsWith('.css')) {
    const outsideStrings = code.replace(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g, '')
    return outsideStrings.includes('/*')
  }

  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  function visit(node) {
    if (!ts.isToken(node)) return node.getChildren(source).some(visit)
    const trivia = code.slice(node.pos, node.getStart(source))
    return /\/\/|\/\*/.test(trivia)
  }
  return visit(source)
}

test('识别行尾、文档、JSX、样式和构建文件中的注释，保留字符串和正则', () => {
  assert.equal(containsComment('a.ts', 'const n = 1 // note'), true)
  assert.equal(containsComment('a.ts', '/** note */ export type A = number'), true)
  assert.equal(containsComment('a.tsx', 'const view = <b>{/* note */}</b>'), true)
  assert.equal(containsComment('a.js', 'const url = "https://example.org"; const re = /[/*]/'), false)
  assert.equal(containsComment('a.css', 'a { color: /* note */ red }'), true)
  assert.equal(containsComment('a.css', 'a::after { content: "/*" }'), false)
  assert.equal(containsComment('Dockerfile', '# note\nFROM scratch'), true)
})

test('SQL 识别行注释和块注释，保留字符串与带引号的标识符', () => {
  assert.equal(containsComment('a.sql', `SELECT 'it''s -- text', "a""/*b";`), false)
  assert.equal(containsComment('a.sql', "SELECT '--'; -- note"), true)
  assert.equal(containsComment('a.sql', 'SELECT "/*" /* note\n */;'), true)
})

test('代码不含注释', () => {
  const sources = files.filter(file => existsSync(file) && (/\.(?:[cm]?[jt]sx?|css|sql)$/.test(file) || basename(file) === 'Dockerfile'))
  assert.deepEqual(sources.filter(file => containsComment(file, readFileSync(file, 'utf8'))), [])
})

test('本地环境文件不得进入版本库或容器构建上下文', () => {
  const privateFiles = files.filter(file => /^\.env(?:\.|$)/.test(basename(file)) && basename(file) !== '.env.example')
  assert.deepEqual(privateFiles, [])
  execFileSync('git', ['check-ignore', '--no-index', '-q', '.env'])
  assert.match(readFileSync('.dockerignore', 'utf8'), /^\.env\*\s*$/m)
})

test('容器构建使用项目声明的运行时主版本和包管理器版本', () => {
  const { engines, packageManager } = require('../package.json')
  const dockerfile = readFileSync('Dockerfile', 'utf8')
  const base = dockerfile.match(/^FROM node:(\d+)\.[^\s]+@sha256:[a-f0-9]{64}\b/m)
  assert.ok(base, '基础镜像需要固定版本和摘要')
  assert.equal(base[1], engines.node.split('.')[0])
  assert.ok(dockerfile.split(/\s+/).includes(packageManager))
})

test('应用编译不复制整份工作区，迁移和静态文件在编译后单独打包', () => {
  function checkInputs(dockerfile) {
    const [inputs, outputs] = dockerfile.split(/^RUN pnpm build$/m)
    assert.ok(outputs)
    assert.doesNotMatch(inputs, /^COPY (?:--\S+ )*\.\/? /m)
    assert.doesNotMatch(inputs, /^COPY .*\b(migrations|public)\b/m)
    assert.match(outputs, /^COPY .*migrations\//m)
    assert.match(outputs, /^COPY .*public\b/m)
  }
  const code = readFileSync('Dockerfile', 'utf8')
  checkInputs(code)
  for (const copy of ['COPY . .', 'COPY --chmod=644 ./ .', 'COPY migrations ./migrations', 'COPY public ./public']) {
    assert.throws(() => checkInputs(copy + '\n' + code), assert.AssertionError)
  }
})
