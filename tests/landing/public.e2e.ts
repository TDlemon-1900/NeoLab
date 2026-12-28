import { expect, test } from '@playwright/test'

const heading = '管理团队的 Agent 与知识'

test('首页公开说明版本、授权、结果复核和知识生效', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
  await expect(page.getByRole('banner')).toContainText('NeoLab')
  await expect(page.getByRole('img', { name: 'ACT、CONNECT 和 THINK 拥抱在一起' })).toBeVisible()
  await page.getByRole('link', { name: '了解产品能力' }).click()
  const capabilities = page.getByRole('region', { name: '产品能力' })
  await expect(capabilities).toBeInViewport()
  await expect(capabilities).toContainText('测试组获准使用「用例生成」v1.8.0')
  await expect(capabilities).toContainText('测试负责人核对覆盖范围')
  await expect(capabilities).toContainText('经验证并发布后，才对获授权团队生效')
  await page.getByRole('link', { name: '返回顶部' }).click()
  await expect(page.locator('h1')).toBeInViewport()
})

test.describe('静态输出', () => {
  test.use({ javaScriptEnabled: false })
  test('禁用脚本仍可阅读、定位及分享', async ({ page, request }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
    await expect(page.locator('h1')).toHaveText(heading)
    await expect(page.getByRole('button', { name: /切换至/ })).toHaveCount(0)
    await page.getByRole('link', { name: '了解产品能力' }).click()
    await expect(page.locator('#capabilities')).toBeInViewport()
    await expect(page.getByRole('contentinfo')).toContainText('NeoLab')
    const title = 'NeoLab 企业版 · ' + heading
    const description = '从选择可用版本，到复核运行结果，再把验证过的经验分享给团队。'
    await expect(page).toHaveTitle(title)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description)
    const origin = new URL(page.url()).origin
    await expect(page.locator('link[rel="canonical"]')).toHaveJSProperty('href', origin + '/')
    for (const [property, value] of Object.entries({
      title,
      description,
      url: origin,
      image: origin + '/landing/neolab.png',
    })) {
      await expect(page.locator(`meta[property="og:${property}"]`)).toHaveAttribute(
        'content',
        value,
      )
    }
    const share = await request.get('/landing/neolab.png')
    expect(share.status()).toBe(200)
    expect(share.headers()['content-type']).toBe('image/png')
    await page.goto('/landing/neolab.png')
    await expect(page.locator('img')).toHaveJSProperty('naturalWidth', 1200)
  })
})

for (const [name, pattern] of [
  ['字体', '*.woff2*'],
  ['插图', '*.webp*'],
]) {
  test(name + '不可用时仍显示品牌和可操作的正文', async ({ page }) => {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setBlockedURLs', { urls: [pattern] })
    const failed = page.waitForEvent('requestfailed', (request) =>
      request.url().includes(pattern.slice(1, -1)),
    )
    await page.goto('/')
    await failed
    await expect(page.getByRole('banner')).toContainText('NeoLab')
    await expect(page.locator('h1')).toHaveText(heading)
    await page.getByRole('link', { name: '了解产品能力' }).click()
    await expect(page.locator('#capabilities')).toBeInViewport()
  })
}
