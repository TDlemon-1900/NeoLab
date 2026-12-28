import { expect, test } from '@playwright/test'

test('容器断点、悬浮遮罩、Esc、跨档关闭', async ({ page }) => {
  await page.goto('/dashboard/agents')
  test.setTimeout(60000)
  const frame = page.getByRole('region', { name: 'NeoLab 研发部工作区' })
  const nav = page.getByRole('navigation', { name: '研发部导航' })
  const menu = page.getByRole('button', { name: '打开导航' })
  const toggle = page.getByRole('button', { name: /[展收][开起]侧栏/ })
  const main = page.getByRole('main')
  const width = () => nav.evaluate((el) => el.clientWidth)
  for (const target of [479, 480, 639, 640, 759, 760, 759, 640, 639, 480, 479]) {
    await page.setViewportSize({ width: target + 40, height: 900 })
    for (let i = 0; i < 4; i++) {
      const delta = target - (await frame.evaluate((el) => el.clientWidth))
      if (!delta) break
      await page.setViewportSize({ width: page.viewportSize()!.width + delta, height: 900 })
    }
    await expect.poll(() => frame.evaluate((el) => el.clientWidth)).toBe(target)
    if (target < 480) {
      await expect(menu).toBeVisible()
      await menu.click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(menu).toBeFocused()
      await menu.click()
      continue
    }
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(toggle).toHaveCSS('width', '32px')
    await expect(toggle).toHaveCSS('height', '32px')
    await expect.poll(width).toBe(target >= 760 ? 240 : 64)
    const before = await main.evaluate((el) => el.clientWidth)
    await toggle.click()
    await expect.poll(width).toBe(target >= 760 ? 64 : 240)
    const after = await main.evaluate((el) => el.clientWidth)
    if (target < 640) {
      expect(after).toBe(before)
      await page.keyboard.press('Escape')
      await expect(toggle).toBeFocused()
    } else {
      expect(Math.abs(after - before)).toBe(176)
      await toggle.click()
    }
    await expect.poll(width).toBe(target >= 760 ? 240 : 64)
  }
  await page.keyboard.press('Escape')
})

for (const colorScheme of ['light', 'dark'] as const) {
  for (const scale of [100, 200]) {
    for (const density of ['紧凑', '舒适']) {
      test(colorScheme + ' ' + scale + '% ' + density + ' 五档布局与详情', async ({ page }) => {
        test.setTimeout(60000)
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
        for (const [width, height] of [
          [320, 700],
          [390, 844],
          [768, 1024],
          [1024, 768],
          [1440, 900],
        ]) {
          await page.setViewportSize({ width, height })
          await page.goto('/dashboard/agents')
          await page.evaluate((pct) => {
            document.documentElement.style.fontSize = pct + '%'
          }, scale)
          await page.getByRole('button', { name: density }).click()
          await expect(page.getByRole('button', { name: density })).toHaveAttribute(
            'aria-pressed',
            'true',
          )
          await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
          for (const label of ['Agent 管理', '知识库', '运行记录']) {
            if (label !== 'Agent 管理') {
              const menu = page.getByRole('button', { name: '打开导航' })
              if (await menu.isVisible()) await menu.click()
              await page.getByRole('link', { name: label }).click()
            }
            await expect(page.getByRole('heading', { level: 1 })).toHaveText(label)
            await page.getByRole('button', { name: /只看待/ }).click()
            await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
            await expect
              .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
              .toBe(width)
            await expect
              .poll(() => page.getByRole('main').evaluate((el) => el.scrollWidth - el.clientWidth))
              .toBe(0)
          }
          const task = page.getByRole('button', { name: '生成回归用例' })
          await task.click()
          await page.getByRole('tab', { name: '关联资源' }).click()
          await expect(page.getByRole('tabpanel', { name: '关联资源' })).toContainText('测试组')
          await page.keyboard.press('Escape')
          await expect(task).toBeFocused()
          await expect(task).toBeInViewport()
        }
      })
    }
  }
}

test('键盘换栏、筛选、打开关联和回焦', async ({ page }) => {
  await page.goto('/dashboard/agents')
  await page.getByRole('link', { name: '运行记录' }).press('Enter')
  await expect(page.getByRole('heading', { name: '运行记录' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: '只看待复核' })).toBeFocused()
  await page.keyboard.press('Space')
  await page.keyboard.press('Tab')
  const task = page.getByRole('button', { name: '生成回归用例' })
  await expect(task).toBeFocused()
  await page.keyboard.press('Enter')
  await page.getByRole('tab', { name: '运行详情' }).press('ArrowRight')
  await expect(page.getByRole('tabpanel', { name: '关联资源' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(task).toBeFocused()
})

test.describe('模拟触控', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('滑动取消、遮罩关闭、选择栏目与回焦', async ({ page }) => {
    await page.goto('/dashboard/agents')
    const menu = page.getByRole('button', { name: '打开导航' })
    await expect(menu).toHaveCSS('width', '40px')
    await expect(menu).toHaveCSS('height', '40px')
    await menu.tap()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const cdp = await page.context().newCDPSession(page)
    const { x, y } = (await dialog.boundingBox()) as { x: number; y: number }
    for (const [type, dx] of [
      ['touchStart', 0],
      ['touchMove', -16],
      ['touchCancel', 0],
    ] as const) {
      await cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchCancel' ? [] : [{ x: x + 186 + dx, y: y + 320 }],
      })
    }
    await expect(dialog).toBeVisible()
    await page.touchscreen.tap(344, y + 300)
    await expect(menu).toBeFocused()
    await menu.tap()
    await dialog.getByRole('link', { name: '运行记录' }).tap()
    await expect(dialog).toHaveCount(0)
    await page.getByRole('button', { name: '只看待复核' }).tap()
    const task = page.getByRole('button', { name: '生成回归用例' })
    await task.tap()
    await page.getByRole('tab', { name: '关联资源' }).tap()
    await expect(page.getByRole('tabpanel', { name: '关联资源' })).toContainText('用例生成')
    await page.getByRole('button', { name: 'Close drawer' }).tap()
    await expect(task).toBeFocused()
  })
})

test('断网保留当前筛选，恢复后重试，连续换栏以最后选择为准', async ({ page, context }) => {
  await page.goto('/dashboard/runs?filter=pending')
  const nav = page.getByRole('navigation', { name: '研发部导航' })
  await expect(nav.getByRole('link', { name: '运行记录' })).toHaveAttribute(
    'href',
    '/dashboard/runs?filter=pending',
  )
  await context.setOffline(true)
  await nav.getByRole('link', { name: '知识库' }).click()
  await expect(page.getByText('连接已中断')).toBeVisible()
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
  await expect(page).toHaveURL('/dashboard/runs?filter=pending')
  await context.setOffline(false)
  await page.getByRole('button', { name: '重试' }).click()
  await expect(page).toHaveURL('/dashboard/knowledge')
  await nav.getByRole('link', { name: 'Agent 管理' }).click()
  await nav.getByRole('link', { name: '运行记录' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('运行记录')
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('主题和密度跨栏保持，刷新只还原地址', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/dashboard/knowledge?filter=pending')
  await page.getByRole('button', { name: '切换明暗主题' }).click()
  await page.getByRole('button', { name: '舒适' }).click()
  await page.getByRole('link', { name: '运行记录' }).click()
  await page.getByRole('button', { name: '生成回归用例' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).toHaveAttribute('data-arc-density', 'comfortable')
  await expect(page.getByRole('dialog')).toHaveCSS('color-scheme', 'dark')
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: '知识库' }).click()
  await expect(page).toHaveURL('/dashboard/knowledge?filter=pending')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('html')).toHaveAttribute('data-arc-density', 'compact')
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(1)
})
