const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { test } = require('node:test')
const ts = require('typescript')

test('Next.js 不向仓库维护规则写入生成内容', () => {
  const config = require('../next.config.ts').default
  assert.equal(config.agentRules, false)
  assert.equal(config.experimental?.agentUpgrade, false)
})

test('仅在不含本地环境文件的构建目录中生成独立部署包', t => {
  const config = require.resolve('../next.config.ts')
  for (const file of [null, '.env', '.env.production']) {
    const cwd = mkdtempSync(join(tmpdir(), 'neohub-build-'))
    t.after(() => rmSync(cwd, { recursive: true, force: true }))
    if (file) writeFileSync(join(cwd, file), 'FIXTURE=true')
    const standalone = execFileSync(process.execPath, [
      '-p', "require(process.argv[1]).default.output === 'standalone'", config
    ], { cwd, encoding: 'utf8' }).trim()
    assert.equal(standalone, file ? 'false' : 'true', file ?? 'clean')
  }
})

const page = 'app/ai-visibility-landing-page/page.tsx'
const components = {
  navbar: ['Navbar'],
  hero: ['Hero'],
  answers: ['Answers'],
  features: ['Features'],
  'how-it-works': ['HowItWorks'],
  ladder: ['Ladder'],
  testimonials: ['Testimonials'],
  pricing: ['Pricing'],
  faq: ['Faq'],
  'cta-footer': ['Cta', 'Footer'],
  ui: ['FONT_SANS', 'TOKENS', 'THEME', 'EASE_OUT', 'FOCUS', 'Fonts', 'PillButton', 'CitedMark', 'Wordmark'],
  faux: ['Roll', 'Digits', 'Spinner', 'Bar', 'usePlayOnce', 'useSafeReducedMotion'],
  logos: ['GoogleLogo', 'OpenAILogo', 'ClaudeLogo', 'GeminiLogo', 'PERPLEXITY_SRC', 'Engine', 'ENGINES', 'EngineTile'],
  'product-panel': ['ProductPanel'],
}
const componentPath = name => `components/ai-visibility-landing-page/${name}.tsx`
const files = [page, ...Object.keys(components).map(componentPath)]
const authBlock = 'components/block/login-form-with-gradient.tsx'
const registrationBlock = 'components/block/signup-with-guide-lines.tsx'
const program = ts.createProgram([...files, authBlock, registrationBlock], { noLib: true, noResolve: true, types: [], jsx: ts.JsxEmit.Preserve })
const checker = program.getTypeChecker()

function sourceFile(file) {
  const source = program.getSourceFile(file)
  assert.ok(source, `缺少文件 ${file}`)
  return source
}

function exported(file, name) {
  const module = checker.getSymbolAtLocation(sourceFile(file))
  const symbol = module && checker.getExportsOfModule(module).find(item => item.name === name)
  assert.ok(symbol, `${file} 缺少导出 ${name}`)
  return symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
}

test('落地页和 14 个客户端模块保留约定的默认导出、值和类型', () => {
  for (const file of files) {
    assert.equal(sourceFile(file).statements[0]?.expression?.text, 'use client', file)
  }
  assert.equal(exported(page, 'default').valueDeclaration?.name?.text, 'AiVisibilityLandingPage')
  for (const [name, exports] of Object.entries(components)) {
    for (const key of exports) {
      const kind = key === 'Engine' ? ts.SymbolFlags.Type : ts.SymbolFlags.Value
      assert.ok(exported(componentPath(name), key).flags & kind, `${name} 导出 ${key} 的种类错误`)
    }
  }
})

test('根路由指向落地页，导航栏使用 Neohub 字标', () => {
  const root = readFileSync('app/page.tsx', 'utf8')
  assert.match(root, /from\s*['"](?:\.\/|@\/app\/)ai-visibility-landing-page\/page['"]/)
  assert.match(root, /export\s+(?:\{\s*default\s*\}|default\b)/)
  assert.match(sourceFile(componentPath('navbar')).text, /<Wordmark\b/)
  assert.match(exported(componentPath('ui'), 'Wordmark').valueDeclaration.getText(), />\s*Neohub\s*</)
})

test('登录页保留 Aceternity 渐变表单的客户端入口和组件导出', () => {
  assert.equal(sourceFile(authBlock).statements[0]?.expression?.text, 'use client')
  assert.equal(exported(authBlock, 'default').valueDeclaration?.name?.text, 'LoginFormWithGradient')
  for (const name of [
    'LoginFormWithGradient', 'LogoSVG', 'Logo', 'Container', 'Heading', 'SubHeading', 'Label',
    'Input', 'Button', 'GoogleIcon', 'FacebookIcon', 'AppleIcon', 'AuthIllustration', 'MeshGradient',
  ]) {
    assert.ok(exported(authBlock, name).flags & ts.SymbolFlags.Value, name)
  }
})

test('注册页保留 Aceternity 辅助线注册卡片的客户端入口和默认导出', () => {
  assert.equal(sourceFile(registrationBlock).statements[0]?.expression?.text, 'use client')
  assert.equal(exported(registrationBlock, 'default').valueDeclaration?.name?.text, 'SignupWithGuideLines')
})

test('注册使用辅助线卡片，渐变表单只用于登录，旧注册组件已废弃', () => {
  const retired = /\bSignupFormWithGradient\b/
  assert.match('export function SignupFormWithGradient() {}', retired)
  assert.match(readFileSync('app/signup/page.tsx', 'utf8'), /<SignupWithGuideLines\b/)
  assert.match(readFileSync('app/(auth)/login/page.tsx', 'utf8'), /<LoginFormWithGradient\b/)
  const paths = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', 'app', 'components', 'lib'], { encoding: 'utf8' })
  for (const file of paths.split('\0').filter(path => /\.[cm]?[jt]sx?$/.test(path))) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), retired, file)
  }
})

function checkAnchors(required, navbar, markup) {
  const hrefs = Array.from(navbar.matchAll(/\bhref\s*[:=]\s*['"]#([\w-]+)['"]/g), match => match[1])
  const ids = Array.from(markup.matchAll(/\sid\s*=\s*['"]([\w-]+)['"]/g), match => match[1])
  for (const id of required) {
    assert.ok(hrefs.includes(id), `导航缺少 #${id}`)
    assert.equal(ids.filter(item => item === id).length, 1, `#${id} 必须有唯一目标`)
  }
}

test('锚点检查接受有效链接，拒绝链接缺失、目标缺失和重复目标', () => {
  const nav = '<a href="#top" />'
  const target = '<main id="top" />'
  checkAnchors(['top'], nav, target)
  assert.throws(() => checkAnchors(['top'], '', target), /导航缺少/)
  assert.throws(() => checkAnchors(['top'], nav, ''), /唯一目标/)
  assert.throws(() => checkAnchors(['top'], nav, target + target), /唯一目标/)
})

test('主页、产品、客户和定价导航均有唯一锚点，注册入口不再跳到页底', () => {
  const navbar = sourceFile(componentPath('navbar')).text
  const markup = files.map(file => sourceFile(file).text).join('\n')
  checkAnchors(['top', 'product', 'customers', 'pricing'], navbar, markup)
  assert.equal(Array.from(markup.matchAll(/\sid\s*=\s*['"]start['"]/g)).length, 1)
  assert.doesNotMatch(markup, /\bhref\s*[:=]\s*['"]#start['"]/)
})
