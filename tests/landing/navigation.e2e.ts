import { expect, test } from '@playwright/test'

test('三个预览入口均指向同一公开示例，未上线的入口不产生请求', async ({ page }) => {
  const unexpected: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (/^\/(login|dashboard|api)(\/|$)/.test(url.pathname)) unexpected.push(url.pathname)
  })
  await page.goto('/')
  const links = page.locator('a[href="#preview"]')
  await expect(links).toHaveCount(3)
  const preview = page.getByRole('region', { name: '工作台预览' })
  for (const link of await links.all()) {
    await link.click()
    await expect(page).toHaveURL('/#preview')
    await expect(preview.getByRole('heading')).toBeInViewport()
    await expect(page.locator('nav [aria-current]')).toHaveAttribute('href', '#preview')
    await page.getByRole('link', { name: 'NeoLab', exact: true }).click()
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  }
  for (const label of ['界面示例', '生成回归用例', '运行已完成', '结果待复核']) {
    await expect(preview).toContainText(label)
  }
  await expect(preview.locator('button,a,input')).toHaveCount(0)
  await expect(page.locator('a:not([href^="#"])')).toHaveCount(0)
  expect(unexpected).toEqual([])
})

test('直接打开、刷新、前进后退均保留章节和阅读位置', async ({ page }) => {
  await page.goto('/#preview')
  const current = page.locator('nav [aria-current]')
  await expect(current).toHaveAttribute('href', '#preview')
  const preview = page.locator('#preview h2')
  await expect(preview).toBeInViewport()
  await page.reload()
  await expect(current).toHaveAttribute('href', '#preview')
  const start = await page.evaluate(() => window.scrollY)
  await page.getByRole('navigation').getByRole('link', { name: '产品能力' }).click()
  await expect(current).toHaveAttribute('href', '#capabilities')
  await expect(page.locator('#capabilities h2')).toBeInViewport()
  await page.goBack()
  await expect(current).toHaveAttribute('href', '#preview')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(start, 0)
  await page.goForward()
  await expect(current).toHaveAttribute('href', '#capabilities')
  await page.getByRole('link', { name: '返回顶部' }).click()
  await expect(page).toHaveURL('/#cover')
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

for (const [width, height, zoom] of [
  [1024, 1366, 100],
  [2560, 1440, 100],
  [667, 320, 100],
  [844, 390, 200],
]) {
  test(`章节标记跟随锚点和历史返回 · ${width} × ${height} · ${zoom}%`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    if (zoom === 200) await page.addStyleTag({ content: 'html{font-size:200% !important}' })
    await page.evaluate(() => document.fonts.ready)
    const current = page.locator('nav [aria-current]')
    for (const id of ['preview', 'capabilities', 'preview']) {
      await page.locator('nav a[href="#' + id + '"]').click()
      await expect(page.locator('#' + id + ' h2')).toBeInViewport()
      await expect(current).toHaveAttribute('href', '#' + id)
    }
    await page.goBack()
    await expect(current).toHaveAttribute('href', '#capabilities')
  })
}

test('未知锚点不触发自动滚动，自然滚动只更新当前章节', async ({ page }) => {
  await page.goto('/#unknown')
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.locator('#preview').evaluate((el) => el.scrollIntoView())
  await expect(page.locator('nav [aria-current]')).toHaveAttribute('href', '#preview')
  await expect(page).toHaveURL('/#unknown')
})
