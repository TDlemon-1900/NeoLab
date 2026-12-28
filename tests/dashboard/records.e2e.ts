import { expect, test } from '@playwright/test'

const cases = [
  [
    'agents',
    '待授权',
    ['代码评审', '用例生成', '接口文档整理', '缺陷归类'],
    '缺陷归类',
    'v1.0.0',
    '未启动',
  ],
  [
    'knowledge',
    '待验证',
    ['代码评审规范', '回归测试清单', '接口变更指南', '缺陷分级标准'],
    '接口变更指南',
    '第 3 版',
    '平台组',
  ],
  [
    'runs',
    '待复核',
    ['评审合并请求', '生成回归用例', '核对接口文档', '评审提交记录'],
    '生成回归用例',
    '今天 13:02',
    '已完成',
  ],
] as const

for (const [slug, filter, names, result, version, status] of cases) {
  test(slug + ' 四条示例与筛选往返', async ({ page }) => {
    await page.goto('/dashboard/' + slug)
    const rows = page.getByRole('main').getByRole('listitem')
    await expect(rows).toHaveCount(4)
    for (const [index, name] of names.entries()) await expect(rows.nth(index)).toContainText(name)
    await page.getByRole('button', { name: '只看' + filter }).click()
    await expect(rows).toHaveCount(1)
    for (const text of [result, version, filter, status]) await expect(rows).toContainText(text)
    await expect(page.getByRole('status')).toContainText('1')
    await page.getByRole('button', { name: '显示全部' }).click()
    await expect(rows).toHaveCount(4)
  })
}

test('筛选按栏目恢复，地址优先，错误及重复值回到全部', async ({ page }) => {
  await page.goto('/dashboard/runs?filter=pending')
  const rows = page.getByRole('main').getByRole('listitem')
  await expect(rows).toHaveCount(1)
  await page.getByRole('link', { name: '知识库' }).click()
  await expect(rows).toHaveCount(4)
  await page.getByRole('link', { name: '运行记录' }).click()
  await expect(rows).toHaveCount(1)
  await page.getByRole('button', { name: '显示全部' }).click()
  await page.goBack()
  await expect(page).toHaveURL('/dashboard/runs?filter=pending')
  await expect(rows).toHaveCount(1)
  await page.goBack()
  await expect(page).toHaveURL('/dashboard/knowledge')
  await expect(rows).toHaveCount(4)
  await page.goForward()
  await expect(rows).toHaveCount(1)
  await page.reload()
  await expect(rows).toHaveCount(1)
  for (const value of ['other', 'pending&filter=pending']) {
    await page.goto('/dashboard/runs?filter=' + value)
    await expect(rows).toHaveCount(4)
  }
})

test('详情、关联资源、关闭回焦和重新打开均只读', async ({ page }) => {
  const writes: string[] = []
  page.on('request', (r) => {
    if (r.method() !== 'GET' && !r.url().includes('__next')) writes.push(r.url())
  })
  await page.goto('/dashboard/runs?filter=pending')
  const task = page.getByRole('button', { name: '生成回归用例' })
  await task.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('已完成')
  await expect(dialog).toContainText('待复核')
  await dialog.getByRole('tab', { name: '关联资源' }).click()
  const panel = dialog.getByRole('tabpanel', { name: '关联资源' })
  for (const text of ['用例生成', 'v1.8.0', '测试组']) await expect(panel).toContainText(text)
  await dialog.getByRole('button', { name: 'Close drawer' }).click()
  await expect(task).toBeFocused()
  await task.click()
  await expect(dialog.getByRole('tab', { name: '运行详情' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await page.keyboard.press('Escape')
  await expect(task).toBeFocused()
  await expect(page).toHaveURL('/dashboard/runs?filter=pending')
  expect(writes).toEqual([])
})
