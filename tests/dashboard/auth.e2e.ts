import { expect, test } from '@playwright/test'

for (const [route, heading] of [
  ['/login', 'Sign in to Halden'],
  ['/signup', 'Create your account'],
]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(route + ' ' + colorScheme + ' 五档布局', async ({ page }) => {
      await page.emulateMedia({ colorScheme })
      await page.goto(route)
      await expect(page.getByRole('heading', { name: heading })).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
      for (const [width, height] of [
        [320, 700],
        [390, 844],
        [768, 1024],
        [1024, 768],
        [1440, 900],
      ]) {
        await page.setViewportSize({ width, height })
        await expect(page.locator('input[type=password]')).toBeVisible()
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
          .toBe(width)
        await page.locator('button[type=submit]').scrollIntoViewIfNeeded()
        await expect(page.locator('button[type=submit]')).toBeInViewport()
      }
    })
  }
}

test('登录注册互访，原生校验和密码切换，提交只在本页演示', async ({ page, context }) => {
  const submissions: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('__next')) return
    if (
      r.method() !== 'GET' ||
      !r.url().startsWith('http://127.0.0.1:3000/') ||
      /SampleOnly|example\.test/.test(r.url())
    )
      submissions.push(r.url())
  })
  await page.goto('/login')
  await page.getByRole('button', { name: 'Create an account' }).click()
  await expect(page).toHaveURL('/signup')
  await page.getByRole('button', { name: 'Create account', exact: true }).click()
  await expect(page.getByLabel('Full name')).toHaveAccessibleDescription('Enter your full name.')
  await page.getByLabel('Full name').fill('Demo User')
  await page.getByLabel('Work email').fill('demo@example.test')
  for (const route of ['/signup', '/login']) {
    if (route === '/login') {
      await page.getByRole('link', { name: '返回登录' }).click()
      await page.locator('input[type=email]').fill('demo@example.test')
      await page.locator('button[type=submit]').click()
      await expect(page.getByText('Enter your password.')).toBeVisible()
    }
    const password = page.getByLabel('Password', { exact: true })
    await password.fill('SampleOnly!24')
    await page.getByRole('button', { name: 'Show password' }).press('Enter')
    await expect(password).toHaveAttribute('type', 'text')
    await page.getByRole('button', { name: 'Hide password' }).press('Enter')
    await expect(password).toHaveAttribute('type', 'password')
    await page.locator('button[type=submit]').click()
    await expect(
      page.getByRole('heading', {
        name: route === '/login' ? 'You are signed in' : 'Welcome, Demo',
      }),
    ).toBeVisible()
    await expect(page).toHaveURL(route)
    expect(
      await page.evaluate(() => [Object.keys(localStorage), Object.keys(sessionStorage)]),
    ).toEqual([[], []])
  }
  expect((await context.cookies()).filter((cookie) => !cookie.name.startsWith('__next'))).toEqual(
    [],
  )
  expect(submissions).toEqual([])
})
