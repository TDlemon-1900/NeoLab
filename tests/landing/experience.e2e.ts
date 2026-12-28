import { expect, test } from '@playwright/test'

const art = 'ACT、CONNECT 和 THINK 拥抱在一起'
const widths = [
  [1920, 1080],
  [1440, 900],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [320, 700],
]

test('原生合照保留字标、尺寸、两层景深及移出复位', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const card = page.locator('.w-96.h-96')
  await expect(card).toHaveCSS('width', '384px')
  await expect(card).toHaveCSS('height', '384px')
  for (const edge of ['padding-top', 'padding-bottom']) {
    await expect(page.locator('.py-20')).toHaveCSS(edge, '80px')
  }
  const logo = page.getByRole('link', { name: 'NeoLab', exact: true })
  await expect(logo).toHaveCSS('font-variation-settings', /"ROND" 86, "opsz" 32, "wght" 780/)
  await expect(page.getByRole('img', { name: art })).toHaveCount(1)
  const layers = card.locator(':scope > div')
  await expect(layers).toHaveCount(2)
  await expect(layers.first()).toHaveCSS('transition-duration', '0.2s')
  const depth = () =>
    layers.evaluateAll((items) =>
      items.map((item) => new DOMMatrix(getComputedStyle(item).transform).m43),
    )
  const rotated = () =>
    card.evaluate((el) => !new DOMMatrix(getComputedStyle(el.parentElement!).transform).isIdentity)
  await card.hover({ position: { x: 100, y: 100 } })
  await expect.poll(depth).toEqual([16, 32])
  await expect.poll(rotated).toBe(true)
  await page.mouse.move(1, 1)
  await expect.poll(depth).toEqual([0, 0])
  await expect.poll(rotated).toBe(false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(card).toHaveCount(0)
  await expect(page.getByRole('img', { name: art })).toBeVisible()
})

for (const motion of ['no-preference', 'reduce'] as const) {
  test('首访停在页首，动效偏好 ' + motion, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion })
    for (let i = 0; i < 5; i++) {
      await page.goto('/')
      await expect(page.locator('h1')).toBeInViewport()
      await page.evaluate(() => document.fonts.ready)
      await page.getByRole('img', { name: art }).evaluate((el) => (el as HTMLImageElement).decode())
      await expect(page.locator('.w-96')).toHaveCount(motion === 'reduce' ? 0 : 1)
      await expect(page.locator('body')).toBeFocused()
      expect(await page.evaluate(() => window.scrollY)).toBe(0)
      await page.goto('about:blank')
    }
  })
}

test('键盘跳过导航、进入示例、回到顶部、切换主题并保留焦点', async ({ page }) => {
  await page.goto('/')
  const keyboard = page.keyboard
  await keyboard.press('Tab')
  await expect(page.getByRole('link', { name: '跳过导航' })).toBeFocused()
  await keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await keyboard.press('Tab')
  await expect(page.getByRole('link', { name: '查看工作台预览' }).first()).toBeFocused()
  await keyboard.press('Enter')
  await expect(page.locator('#preview')).toBeFocused()
  await keyboard.press('Tab')
  await keyboard.press('Tab')
  await expect(page.getByRole('link', { name: '返回顶部' })).toBeFocused()
  await keyboard.press('Enter')
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  for (let i = 0; i < 5; i++) await keyboard.press('Tab')
  const button = page.getByRole('button', { name: '切换至深色' })
  await expect(button).toBeFocused()
  await expect(button).toHaveCSS('outline-style', 'solid')
  await keyboard.press('Space')
  await expect(page.getByRole('button', { name: '切换至浅色' })).toBeFocused()
  await keyboard.press('Enter')
  await expect(button).toBeFocused()
})

test.describe('模拟触控', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('合照允许滑动滚屏，轻点完成导航', async ({ page }) => {
    await page.goto('/')
    const cdp = await page.context().newCDPSession(page)
    const image = page.getByRole('img', { name: art })
    await image.scrollIntoViewIfNeeded()
    const box = (await image.boundingBox())!
    const start = await page.evaluate(() => scrollY)
    const touch = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] })
    for (const dy of [20, 50, 100])
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ ...touch, y: touch.y - dy }],
      })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start)
    await page.locator('nav a[href="#preview"]').tap()
    await expect(page.locator('#preview h2')).toBeInViewport()
    await expect(page.locator('.w-96')).toHaveCount(0)
  })
})

for (const [width, height] of widths) {
  test.describe(width + ' px', () => {
    test.use({ viewport: { width, height }, hasTouch: width <= 768 })
    for (const zoom of [100, 200]) {
      for (const theme of ['light', 'dark']) {
        test(zoom + '% 文字 · ' + theme, async ({ page }) => {
          await page.goto('/')
          if (zoom === 200) await page.addStyleTag({ content: 'html{font-size:200% !important}' })
          await page.evaluate(() => document.fonts.ready)
          const toggle = page.getByRole('button', { name: /切换至/ })
          await expect(toggle).toBeVisible()
          if (theme === 'dark') await toggle.click()
          await expect(page.locator('#cover')).toHaveAttribute('data-theme', theme)
          const overflow = await page.evaluate(() => {
            const nodes = document.querySelectorAll(
              'h1,h2,h3,p,figcaption,header,nav,a,button,picture img',
            )
            return Array.from(nodes)
              .filter((el) => {
                const { left, right } = el.getBoundingClientRect()
                return left < -1 || right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1
              })
              .map((el) => el.tagName + ' ' + el.textContent)
          })
          expect(overflow).toEqual([])
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
          for (const id of ['preview', 'capabilities']) {
            await page.locator('nav a[href="#' + id + '"]').click()
            const title = page.locator('#' + id + ' h2')
            await expect(title).toBeInViewport()
            await expect(page.locator('nav [aria-current]')).toHaveAttribute('href', '#' + id)
            expect(
              await title.evaluate(
                (el) =>
                  el.getBoundingClientRect().top >=
                  document.querySelector('header')!.getBoundingClientRect().bottom - 1,
              ),
            ).toBeTruthy()
          }
          const y = await page.evaluate(() => scrollY)
          await toggle.click()
          await expect(page.locator('#cover')).toHaveAttribute(
            'data-theme',
            theme === 'dark' ? 'light' : 'dark',
          )
          expect(await page.evaluate(() => scrollY)).toBe(y)
        })
      }
    }
  })
}
