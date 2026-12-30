const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { mailOptions } = require('../lib/mail-config.ts')

test('邮件配置缺失时关闭发信，公开站点不可使用测试收件箱或明文 SMTP', () => {
  const preview = {
    BETTER_AUTH_URL: 'http://127.0.0.1:3000', NEOHUB_MAIL_PREVIEW: '1',
    SMTP_HOST: 'mailpit', SMTP_FROM: 'no-reply@neohub.test', SMTP_PORT: '1025',
  }
  assert.equal(mailOptions(preview).host, 'mailpit')
  for (const overrides of [{ BETTER_AUTH_URL: 'https://service.example.test' }, { SMTP_HOST: 'example.test' }, { SMTP_USER: 'real' }, { SMTP_PORT: '25' }]) {
    assert.equal(mailOptions({ ...preview, ...overrides }), null)
  }
  const smtp = {
    BETTER_AUTH_URL: 'https://service.example.test', SMTP_HOST: 'smtp.example.test',
    SMTP_USER: 'sender', SMTP_PASSWORD: 'fixture', SMTP_FROM: 'test@example.test', SMTP_PORT: '465',
  }
  assert.equal(mailOptions(smtp).secure, true)
  assert.equal(mailOptions({ ...smtp, SMTP_PORT: '587' }).requireTLS, true)
  for (const invalid of [{}, { ...smtp, SMTP_PASSWORD: '' }, { ...smtp, SMTP_PORT: '25' }, { ...smtp, SMTP_FROM: 'foo\ncc: a@example.test' }]) {
    assert.equal(mailOptions(invalid), null)
  }
})

test('服务条款与隐私政策为可直接访问的页面，注册时须主动确认', () => {
  const signup = readFileSync('components/block/signup-with-guide-lines.tsx', 'utf8')
  for (const name of ['terms', 'privacy']) {
    assert.ok(readFileSync('app/' + name + '/page.tsx', 'utf8').length > 0)
    assert.ok(signup.includes('href="/' + name + '"'))
  }
  assert.match(signup, /type="checkbox"/)
  assert.doesNotMatch(signup, /暂未发布|defaultChecked/)
})
