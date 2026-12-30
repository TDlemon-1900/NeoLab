const assert = require('node:assert/strict')
const { test } = require('node:test')
const { chromium } = require('playwright-core')

const cases = [
  { width: 320, colorScheme: 'dark', reducedMotion: 'reduce' },
  { width: 390, colorScheme: 'light', reducedMotion: 'no-preference' },
  { width: 768, colorScheme: 'dark', reducedMotion: 'no-preference' },
  { width: 1366, colorScheme: 'light', reducedMotion: 'reduce' },
  { width: 1468, height: 906, colorScheme: 'light', reducedMotion: 'no-preference' },
  { width: 1468, height: 1200, colorScheme: 'dark', reducedMotion: 'reduce' },
]

async function checkAccountPages(t, home) {
  const signup = new URL('/signup', home)
  const login = new URL('/login', home)
  const flows = [
    {
      label: '注册', url: signup, title: '创建 Neohub 账号',
      providers: ['GitHub'],
      autocomplete: 'new-password', passwordPrompt: '请设置密码',
      next: '立即登录', destination: login, nextHeading: '登录 Neohub',
    },
    {
      label: '登录', url: login, title: '登录 Neohub',
      providers: ['Google', 'Facebook', 'Apple'],
      autocomplete: 'current-password', passwordPrompt: '请输入密码',
      next: '立即注册', destination: signup, nextHeading: '创建 Neohub 账号',
    },
  ]
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  for (const flow of flows) {
    await checkFlow(t, browser, home, flow)
  }
}

if (require.main === module) {
  const home = new URL('http://127.0.0.1')
  home.port = process.env.PORT || '3000'
  test('从首页进入 Neohub 登录和注册页', t => checkAccountPages(t, home))
}

module.exports = checkAccountPages

async function checkFlow(t, browser, home, flow) {
  const registering = flow.url.pathname === '/signup'
  for (const { width, height = 800, colorScheme, reducedMotion } of cases) {
    await t.test(`${flow.label} · ${width}×${height} · ${colorScheme} · ${reducedMotion}`, async t => {
      const mobile = width < 640
      const page = await browser.newPage({
        viewport: { width, height },
        isMobile: mobile,
        hasTouch: mobile,
        colorScheme,
        reducedMotion,
      })
      t.after(() => page.close())
      page.setDefaultTimeout(7000)
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text())
      })
      await page.goto(home.href, { waitUntil: 'domcontentloaded' })
      const entry = page.locator('header').getByRole('link', { name: flow.label, exact: true })
      await entry.waitFor()
      assert.equal(await entry.count(), 1, `首页应有独立的${flow.label}链接`)
      if (mobile) await entry.tap()
      else await entry.click()
      await page.waitForURL(flow.url.href)
      const title = page.getByRole('heading', { name: flow.title, level: 1, exact: true })
      await title.waitFor()
      const back = (registering ? page : page.getByRole('banner')).getByRole('link', { name: '返回首页', exact: true })
      const logo = page.getByRole('link', { name: '返回 Neohub 首页', exact: true })
      assert.ok(await back.isVisible(), '表单上方应有独立的返回首页链接')
      assert.equal(await back.innerText(), '返回首页')
      assert.equal(await back.getAttribute('href'), '/')
      assert.ok(await logo.locator('svg').isVisible(), '标题上方应保留原 Logo')
      const form = page.locator('form')
      assert.equal(await form.count(), 1)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      const backBox = await back.boundingBox()
      const logoBox = await logo.locator('svg').boundingBox()
      const titleBox = await title.boundingBox()
      assert.ok(backBox.width >= 44 && backBox.height >= 44)
      const fullName = form.getByLabel('姓名', { exact: true })
      if (registering) {
        assert.equal(await fullName.count(), 1, '注册表单应有姓名字段')
        assert.equal(await fullName.evaluate(input => input.type), 'text')
        assert.equal(await fullName.getAttribute('autocomplete'), 'name')
        assert.ok(backBox.y >= 0 && backBox.y + backBox.height <= logoBox.y)
        assert.ok(logoBox.y + logoBox.height < titleBox.y)
        await checkRegistrationLayout(page, form, width, colorScheme)
      } else {
        const canvas = page.locator('canvas')
        await page.waitForFunction(() => document.querySelector('canvas')?.width > 300)
        const background = await backgroundColor(page.locator('main'))
        assert.deepEqual(background, colorScheme === 'light' ? [255, 255, 255, 255] : [10, 10, 10, 255])
        const panel = await canvas.locator('..').boundingBox()
        const fields = await form.boundingBox()
        const gap = logoBox.y - (backBox.y + backBox.height)
        const desiredGap = (width < 768 ? 20 : 28) + 15
        assert.equal(gap, Math.min(desiredGap, logoBox.y - 8 - backBox.height), '返回链接再上移 15px，顶部至少保留 8px')
        assert.ok(backBox.y >= 8 && backBox.y + backBox.height <= (mobile ? 64 : height))
        assert.ok(backBox.y + backBox.height < logoBox.y && logoBox.y + logoBox.height < titleBox.y)
        for (const box of [backBox, logoBox, titleBox]) assert.ok(Math.abs(box.x - fields.x) < 1)
        if (width >= 768) assert.ok(Math.abs(logoBox.y - panel.y) < 1)
        assert.ok(width < 768 ? panel.y >= fields.y + fields.height : panel.x >= fields.x + fields.width)
      }
      const requests = []
      const trackSubmission = request => {
        if (request.isNavigationRequest() || request.method() !== 'GET' || ['fetch', 'xhr', 'ping'].includes(request.resourceType())) {
          requests.push(request.resourceType())
        }
      }
      page.on('request', trackSubmission)
      const email = page.getByLabel('邮箱地址', { exact: true })
      const password = page.getByLabel('密码', { exact: true })
      const submit = form.getByRole('button', { name: registering ? '创建账号' : flow.label, exact: true })
      assert.equal(await password.getAttribute('type'), 'password')
      assert.equal(await password.getAttribute('autocomplete'), flow.autocomplete)
      await submit.click()
      await page.getByText('请输入邮箱地址', { exact: true }).waitFor()
      await page.getByText(flow.passwordPrompt, { exact: true }).waitFor()
      assert.equal(await form.getByRole('alert').count(), registering ? 3 : 2)
      if (registering) {
        await form.getByText('请输入姓名', { exact: true }).waitFor()
        assert.ok(await fullName.evaluate(el => el === document.activeElement))
        await fullName.fill('   ')
        await submit.click()
        await form.getByText('请输入姓名', { exact: true }).waitFor()
        assert.ok(await fullName.evaluate(el => el === document.activeElement))
        await fullName.fill('测试用户')
        await submit.click()
      }
      assert.equal(await email.evaluate(el => el === document.activeElement), true)
      await email.fill('invalid')
      await submit.click()
      await page.getByText('请输入有效的邮箱地址', { exact: true }).waitFor()
      assert.equal(await email.getAttribute('aria-invalid'), 'true')
      await email.fill('signup@example.test')
      await submit.click()
      assert.equal(await password.evaluate(el => el === document.activeElement), true)
      const status = page.getByRole('status')
      if (registering) {
        await password.fill('1234567')
        await submit.click()
        await page.getByText('密码至少需要 8 个字符', { exact: true }).waitFor()
        assert.ok(await password.evaluate(input => input === document.activeElement))
        const policy = form.getByRole('checkbox', { name: '我已阅读并同意服务条款和隐私政策' })
        assert.equal(await policy.isChecked(), false)
        await password.fill('example-only')
        await submit.click()
        await form.getByRole('alert').filter({ hasText: '请先阅读并同意服务条款和隐私政策' }).waitFor()
        assert.ok(await policy.evaluate(input => input === document.activeElement))
        await policy.check()
        assert.equal(await form.getByRole('alert').count(), 0)
      }
      await email.clear()
      await password.fill('example-only')
      if (registering) {
        await form.getByRole('button', { name: '显示密码' }).click()
        assert.equal(await password.getAttribute('type'), 'text')
        await form.getByRole('button', { name: '隐藏密码' }).click()
        assert.equal(await password.getAttribute('type'), 'password')
      }
      assert.equal(await form.getByRole('alert').count(), 0)
      const providerArea = registering ? page : form
      assert.equal(await providerArea.getByRole('button', { name: /^使用 / }).count(), flow.providers.length)
      for (const provider of flow.providers) {
        await providerArea.getByRole('button', { name: `使用 ${provider} ${flow.label}` }).click()
        await status.filter({ hasText: `${provider} ${flow.label}暂未开放` }).waitFor()
        await page.keyboard.press('Escape')
        await status.waitFor({ state: 'hidden' })
        assert.equal(await form.getByRole('alert').count(), 0)
      }
      assert.equal(page.url(), flow.url.href)
      assert.deepEqual(requests, [])
      page.off('request', trackSubmission)
      if (registering) {
        for (const [policy, path] of [['服务条款', '/terms'], ['隐私政策', '/privacy']]) {
          const link = form.getByRole('link', { name: `《${policy}》` })
          assert.equal(await link.getAttribute('href'), path)
          assert.equal(await link.getAttribute('target'), '_blank')
          assert.match(await link.getAttribute('rel'), /\bnoopener\b/)
          if (width !== 320 && width !== 1366) continue
          const [documentPage] = await Promise.all([page.context().waitForEvent('page'), link.click()])
          try {
            await documentPage.waitForURL(new URL(path, home).href)
            await documentPage.getByRole('heading', { name: policy, exact: true, level: 1 }).waitFor()
            assert.equal(await documentPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
            assert.equal(await documentPage.getByRole('link', { name: '返回注册' }).getAttribute('href'), '/signup')
            assert.equal(await documentPage.getByRole('link', { name: '返回首页', exact: true }).getAttribute('href'), '/')
            assert.ok(await documentPage.getByText('榆林赛易智能科技有限公司', { exact: true }).isVisible())
            assert.equal(await documentPage.getByRole('link', { name: '2323023764@qq.com' }).getAttribute('href'), 'mailto:2323023764@qq.com')
          } finally {
            await documentPage.close()
          }
          assert.equal(page.url(), flow.url.href)
          assert.equal(await password.inputValue(), 'example-only')
          assert.ok(await form.getByRole('checkbox').isChecked())
        }
      }
      const switchPage = page.getByRole('link', { name: flow.next, exact: true })
      assert.equal(await switchPage.count(), 1, `应能点击「${flow.next}」切换页面`)
      assert.equal(await switchPage.getAttribute('href'), flow.destination.pathname)
      await switchPage.click()
      await page.waitForURL(flow.destination.href)
      await page.getByRole('heading', { name: flow.nextHeading, level: 1, exact: true }).waitFor()
      assert.equal(await password.inputValue(), '')
      await page.getByRole('link', { name: `立即${flow.label}`, exact: true }).click()
      await page.waitForURL(flow.url.href)
      await title.waitFor()
      await logo.click()
      await page.waitForURL(home.href, { waitUntil: 'domcontentloaded' })
      await page.goto(flow.url.href, { waitUntil: 'domcontentloaded' })
      if (mobile) await back.tap()
      else if (width === 768) await back.click()
      else {
        await page.keyboard.press('Tab')
        assert.ok(await back.evaluate(link => link === document.activeElement))
        await page.keyboard.press('Enter')
      }
      await page.waitForURL(home.href, { waitUntil: 'domcontentloaded' })
      await page.getByRole('link', { name: 'Neohub home' }).waitFor()
      assert.deepEqual(errors, [])
    })
  }
}

async function backgroundColor(locator) {
  return locator.evaluate(el => {
    const context = document.createElement('canvas').getContext('2d')
    context.fillStyle = getComputedStyle(el).backgroundColor
    context.fillRect(0, 0, 1, 1)
    return Array.from(context.getImageData(0, 0, 1, 1).data)
  })
}

async function checkRegistrationLayout(page, form, width, colorScheme) {
  assert.equal(await page.locator('main img, main canvas').count(), 0, '注册页不再显示头像或渐变画布')
  const fields = await form.boundingBox()
  assert.equal(fields.width, Math.min(width, 448))
  assert.equal(fields.x + fields.width / 2, width / 2)
  const guides = form.locator('.w-screen.h-px')
  assert.equal(await guides.count(), 2)
  const card = form.locator('.rounded-xl.bg-white').filter({ has: page.locator('input') })
  const box = await card.boundingBox()
  assert.ok(box.width < fields.width && box.x + box.width / 2 === width / 2)
  const [top, bottom] = await Promise.all([guides.first().boundingBox(), guides.last().boundingBox()])
  assert.ok(top.y < box.y && bottom.y >= box.y + box.height)
  for (const guide of [top, bottom]) {
    assert.equal(guide.x, 0)
    assert.equal(guide.width, width)
  }
  assert.equal(await guides.locator('svg:visible').count(), width >= 640 ? 4 : 0)
  const terms = await page.getByRole('link', { name: '《服务条款》' }).boundingBox()
  const privacy = await page.getByRole('link', { name: '《隐私政策》' }).boundingBox()
  assert.equal(terms.y, privacy.y, '标准字号下两份协议入口应在同一行')
  const light = colorScheme === 'light'
  const backdrop = page.locator('main .bg-neutral-50').filter({ has: form })
  assert.deepEqual(await backgroundColor(backdrop), light ? [250, 250, 250, 255] : [10, 10, 10, 255])
  assert.deepEqual(await backgroundColor(card), light ? [255, 255, 255, 255] : [23, 23, 23, 255])
}
