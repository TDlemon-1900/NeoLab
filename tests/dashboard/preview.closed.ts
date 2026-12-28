import { expect, test } from '@playwright/test'

for (const url of [
  '/dashboard',
  '/dashboard/agents',
  '/dashboard/knowledge',
  '/dashboard/runs',
  '/login',
  '/signup',
]) {
  test('关闭预览 ' + url, async ({ request }) => {
    for (const headers of [undefined, { RSC: '1', 'Next-Router-Prefetch': '1' }]) {
      const response = await request.get(url + '?NEOLAB_DASHBOARD_PREVIEW=1', {
        headers,
        maxRedirects: headers ? 1 : 0,
      })
      expect(response.status()).toBe(404)
      expect(await response.text()).not.toMatch(
        /生成回归用例|缺陷归类|接口变更指南|Sign in to Halden|Create your account/,
      )
    }
  })
}
