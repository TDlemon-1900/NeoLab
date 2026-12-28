import { expect, test } from '@playwright/test'

const sections = [
  ['agents', 'Agent 管理'],
  ['knowledge', '知识库'],
  ['runs', '运行记录'],
]

test('本机入口临时跳转，未知栏目提供返回链接', async ({ request, page }) => {
  const entry = await request.get('/dashboard', { maxRedirects: 0 })
  expect(entry.status()).toBe(307)
  expect(entry.headers().location).toBe('/dashboard/agents')
  for (const [slug, title] of sections) {
    expect((await page.goto('/dashboard/' + slug))?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    await expect(page.getByText('示例数据', { exact: true })).toBeVisible()
  }
  for (const slug of ['system', 'unknown']) {
    expect((await page.goto('/dashboard/' + slug))?.status()).toBe(404)
    await page.getByRole('link', { name: '返回工作台' }).click()
    await expect(page).toHaveURL('/dashboard/agents')
  }
})

test('六种换栏方向各五次，保持文档与折叠侧栏', async ({ page }) => {
  await page.goto('/dashboard/agents')
  const nav = page.getByRole('navigation', { name: '研发部导航' })
  await page.getByRole('button', { name: '收起侧栏' }).click()
  const original = await nav.elementHandle()
  const loads: string[] = []
  page.on('request', (r) => {
    if (r.resourceType() === 'document') loads.push(r.url())
  })
  for (let round = 0; round < 5; round++) {
    for (const index of [1, 2, 0, 2, 1, 0]) {
      const [slug, title] = sections[index]
      await nav.getByRole('link', { name: title }).click()
      const heading = page.getByRole('heading', { level: 1 })
      await expect(heading).toHaveText(title)
      await expect(heading).toBeFocused()
      await expect(page).toHaveTitle(new RegExp(title))
      await expect(page).toHaveURL('/dashboard/' + slug)
      await expect(nav.locator('[aria-current="page"]')).toHaveText(title)
      await expect(
        page.getByRole('navigation', { name: '当前位置' }).locator('[aria-current]'),
      ).toHaveText([title])
      await expect(page.getByRole('button', { name: '展开侧栏' })).toBeVisible()
      expect(await original.evaluate((node) => node.isConnected)).toBe(true)
    }
  }
  expect(loads).toEqual([])
})

test('官网保持静态预览，运行时不请求组件注册表', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/#preview')
  await expect(page.locator('a[href="#preview"]')).toHaveCount(3)
  await expect(
    page.locator('a[href^="/dashboard"],a[href="/login"],a[href="/signup"]'),
  ).toHaveCount(0)
  expect(requests.filter((url) => /dashboard|signup|login|uiarc|collectui/.test(url))).toEqual([])
  for (const [slug] of sections) await page.goto('/dashboard/' + slug)
  expect(requests.filter((url) => /uiarc\.dev|collectui\.pro|aceternity\.com/.test(url))).toEqual(
    [],
  )
})

test('当前区域标识不会重置已选筛选', async ({ page }) => {
  await page.goto('/dashboard/agents?filter=pending')
  const current = page.getByRole('navigation', { name: '本机预览' }).getByText('工作台')
  await expect(current).not.toHaveRole('link')
  await current.click()
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
  await expect(page).toHaveURL('/dashboard/agents?filter=pending')
})

test('桌面换栏有可见焦点，缩窄后用快捷键打开和取消菜单', async ({ page }) => {
  await page.goto('/dashboard/agents')
  await page.getByRole('link', { name: '运行记录' }).press('Enter')
  const heading = page.getByRole('heading', { level: 1, name: '运行记录' })
  await expect(heading).toBeFocused()
  expect
    .soft(
      await heading.evaluate((el) => {
        const s = getComputedStyle(el)
        return s.outlineStyle !== 'none' || s.boxShadow !== 'none'
      }),
    )
    .toBe(true)
  await page.setViewportSize({ width: 390, height: 844 })
  const trigger = page.getByRole('button', { name: '打开导航' })
  await expect(trigger).toBeVisible()
  await trigger.press('[')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})
