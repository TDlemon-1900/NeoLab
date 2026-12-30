const assert = require('node:assert/strict')
const { test } = require('node:test')
const { chromium } = require('playwright-core')

const cases = [
  { width: 320, colorScheme: 'dark', reducedMotion: 'reduce' },
  { width: 390, colorScheme: 'light', reducedMotion: 'no-preference' },
  { width: 640, colorScheme: 'light', reducedMotion: 'reduce' },
  { width: 768, colorScheme: 'dark', reducedMotion: 'no-preference' },
  { width: 1280, colorScheme: 'dark', reducedMotion: 'reduce' },
  { width: 1366, colorScheme: 'light', reducedMotion: 'no-preference' },
]

async function checkLandingPage(t, origin) {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  for (const { width, colorScheme, reducedMotion } of cases) {
    await t.test(`${width}px · ${colorScheme} · ${reducedMotion}`, async t => {
      const mobile = width < 640
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        isMobile: mobile,
        hasTouch: mobile,
        colorScheme,
        reducedMotion,
      })
      t.after(() => page.close())
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text())
      })
      const url = new URL(width === 1280 ? '/ai-visibility-landing-page' : '/', origin)
      const response = await page.goto(url.href, { waitUntil: 'domcontentloaded' })
      assert.equal(response.status(), 200)
      await page.getByRole('link', { name: 'Neohub home' }).waitFor()
      await page.waitForFunction(() => document.fonts.check('600 32px Inter') &&
        Array.from(document.querySelectorAll('h1 > span')).every(line => getComputedStyle(line).opacity === '1'))
      assert.equal(await page.evaluate(() => document.body.scrollWidth <= innerWidth), true)
      const background = await page.locator('main').evaluate(el => getComputedStyle(el.parentElement).backgroundColor)
      assert.equal(background, colorScheme === 'dark' ? 'rgb(10, 10, 10)' : 'rgb(255, 255, 255)')
      const answers = page.getByRole('region', { name: 'Example AI answers' })
      const scrollable = await answers.evaluate(el => getComputedStyle(el.firstElementChild).overflowX === 'auto')
      assert.equal(scrollable, reducedMotion === 'reduce')

      const header = page.locator('header')
      const menu = header.getByRole('button', { name: 'Open menu' })
      const login = header.getByRole('link', { name: '登录', exact: true })
      const signup = header.getByRole('link', { name: '注册', exact: true })
      const checkAccountButtons = async () => {
        await login.waitFor()
        await signup.waitFor()
        assert.equal(await login.getAttribute('href'), '/login')
        assert.equal(await signup.getAttribute('href'), '/signup')
        const before = mobile ? header.getByRole('link', { name: 'Neohub home' }) : header.getByRole('link', { name: 'Pricing' })
        const bounds = await before.boundingBox()
        let edge = bounds.x + bounds.width
        for (const button of [login, signup]) {
          assert.equal(await button.isVisible(), true)
          const box = await button.boundingBox()
          assert.ok(box.x >= edge && box.width >= 44 && box.height >= 32 && box.height < 40)
          edge = box.x + box.width
        }
        assert.ok(edge <= (mobile ? (await menu.boundingBox()).x : width))
      }
      await checkAccountButtons()
      for (const [name, href] of [['服务条款', '/terms'], ['隐私政策', '/privacy']]) {
        const policy = page.locator('footer').getByRole('link', { name, exact: true })
        assert.equal(await policy.getAttribute('href'), href)
        assert.ok(await policy.isVisible())
      }
      const brokenLinks = await page.evaluate(() => {
        const ids = Array.from(document.querySelectorAll('[id]'), el => el.id)
        return Array.from(document.querySelectorAll('a'), el => el.getAttribute('href')?.trim())
          .filter(href => !href || (href.startsWith('#') &&
            (href === '#' || ids.filter(id => id === href.slice(1)).length !== 1)))
      })
      assert.deepEqual(brokenLinks, [], '首页不得包含占位链接，所有站内锚点应有唯一目标')
      if (width === 1280) {
        await page.locator('section[aria-labelledby="hero-title"] a[href="#how-title"]').click()
        await page.waitForURL(u => u.hash === '#how-title')
        await page.waitForFunction(() => {
          const title = document.getElementById('how-title').getBoundingClientRect()
          return title.top >= document.querySelector('header nav').getBoundingClientRect().bottom && title.bottom <= innerHeight
        })
        await page.locator('footer a[href="#top"]').click()
        await page.waitForURL(u => u.hash === '#top')
        await page.waitForFunction(() => scrollY === 0)
      }
      if (mobile) await menu.tap()
      await header.getByRole('link', { name: 'Product', exact: true }).click()
      await page.waitForURL(u => u.hash === '#product')
      await page.locator('#product').getByText('Today · #1', { exact: true }).waitFor()
      await page.waitForFunction(() => document.querySelector('header nav').getBoundingClientRect().top > 10)
      await checkAccountButtons()
      assert.equal(new URL(page.url()).hash, '#product')
      if (mobile) {
        const bounds = await menu.boundingBox()
        assert.ok(bounds.width >= 32 && bounds.x + bounds.width <= width)
        await menu.tap()
        await header.getByRole('link', { name: 'Pricing' }).tap()
      } else {
        await header.getByRole('link', { name: 'Pricing' }).click()
      }
      await page.waitForURL(u => u.hash === '#pricing')
      const yearly = page.getByRole('radio', { name: /Yearly/ })
      assert.equal(await yearly.getAttribute('aria-checked'), 'true')
      await yearly.press('ArrowLeft')
      const monthly = page.getByRole('radio', { name: 'Monthly' })
      assert.equal(await monthly.getAttribute('aria-checked'), 'true')
      await page.getByText('Billed monthly, cancel any time', { exact: true }).first().waitFor()
      await yearly.click()
      assert.equal(await yearly.getAttribute('aria-checked'), 'true')
      const questions = page.locator('section[aria-labelledby="faq-title"] button')
      await questions.nth(1).click()
      assert.equal(await questions.first().getAttribute('aria-expanded'), 'false')
      assert.equal(await questions.nth(1).getAttribute('aria-expanded'), 'true')
      await questions.nth(1).click()
      assert.equal(await questions.nth(1).getAttribute('aria-expanded'), 'false')
      await header.getByRole('link', { name: 'Neohub home' }).click()
      await page.waitForURL(u => u.hash === '#top')
      const link = (section, name) => page.locator(section).getByRole('link', { name, exact: true })
      const trials = link('#pricing', 'Start 14-day trial')
      assert.equal(await trials.count(), 3)
      const entries = [
        link('section[aria-labelledby="hero-title"]', 'Start for free'),
        link('section[aria-labelledby="how-title"]', 'Check your visibility'),
        link('section[aria-labelledby="ladder-title"]', 'Start for free'),
        ...await trials.all(),
        link('#start', '注册'),
      ]
      for (const entry of entries) {
        assert.equal(await entry.getAttribute('href'), '/signup', entry.toString())
      }
      const clicks = width === 390 || width === 1366 ? entries : [entries[0], entries.at(-1)]
      for (const [index, entry] of clicks.entries()) {
        if (index > 0) await page.goBack({ waitUntil: 'domcontentloaded' })
        if (mobile) await entry.tap()
        else await entry.click()
        await page.waitForURL(new URL('/signup', origin).href)
        await page.getByRole('heading', { level: 1, name: '创建 Neohub 账号', exact: true }).waitFor()
        await page.getByLabel('邮箱地址', { exact: true }).waitFor()
      }

      await page.goBack({ waitUntil: 'domcontentloaded' })
      assert.equal(new URL(page.url()).pathname, url.pathname)
      if (mobile) await login.tap()
      else await login.click()
      await page.waitForURL(new URL('/login', origin).href)
      await page.getByRole('heading', { level: 1, name: '登录 Neohub', exact: true }).waitFor()
      const email = page.getByLabel('邮箱地址', { exact: true })
      const password = page.getByLabel('密码', { exact: true })
      assert.equal(await email.getAttribute('type'), 'email')
      assert.equal(await password.getAttribute('type'), 'password')
      assert.equal(await password.getAttribute('autocomplete'), 'current-password')
      await page.getByRole('link', { name: '返回首页', exact: true }).click()
      await page.waitForURL(origin.href, { waitUntil: 'domcontentloaded' })
      await page.getByRole('link', { name: 'Neohub home' }).waitFor()
      await checkAccountButtons()
      assert.deepEqual(errors, [])
    })
  }

  await t.test('会话查询失败时隐藏游客入口，连接恢复后允许重试', async t => {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 } })
    t.after(() => page.close())
    page.setDefaultTimeout(8000)
    const session = '**/api/auth/get-session*'
    await page.route(session, route => route.abort('internetdisconnected'))
    const response = await page.goto(origin.href)
    assert.doesNotMatch(await response.text(), /<a\b[^>]*\bhref="\/(signup|login)"/, '检查会话前不得预渲染游客入口')
    const retry = page.getByRole('button', { name: '重试登录状态' })
    await retry.waitFor()
    assert.equal(await page.locator('a[href="/signup"], a[href="/login"]').count(), 0)
    await page.unroute(session)
    await retry.click()
    const header = page.locator('header')
    await header.getByRole('link', { name: '登录', exact: true }).waitFor()
    await header.getByRole('link', { name: '注册', exact: true }).waitFor()
    assert.equal(await retry.count(), 0)
  })
}

if (require.main === module) {
  const origin = new URL('http://127.0.0.1')
  origin.port = process.env.PORT || '3000'
  test('Neohub 落地页浏览器验收', t => checkLandingPage(t, origin))
}

module.exports = checkLandingPage
