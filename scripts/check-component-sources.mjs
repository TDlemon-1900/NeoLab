import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const lock = JSON.parse(readFileSync(new URL('../docs/design/component-sources.json', import.meta.url)))
const digest = data => createHash('sha256').update(data).digest('hex')

export function verifySources(root, modules) {
  const paths = new Set(modules.map(id => id.split('?')[0]))
  const sources = new Set()
  for (const [name, item] of Object.entries(lock.registry)) {
    const receipt = JSON.parse(readFileSync(join(root, 'registry', name + '.json')))
    assert.equal(receipt.name, name)
    const contents = Object.fromEntries(receipt.files.map(file => [
      'src/' + file.target.replace(/^@/, ''), digest(file.content)
    ]))
    assert.deepEqual(contents, item.files, '注册表原件不匹配 · ' + name)
    for (const [file, hash] of Object.entries(item.files)) {
      const owner = item.reuse?.[file]
      const expected = owner ? lock.registry[owner].files[file] : hash
      assert.equal(digest(readFileSync(join(root, file))), expected, '文件已变化 · ' + file)
      assert(paths.has(file), '构建未使用 · ' + file)
      sources.add(file)
    }
  }
  for (const path of paths) {
    if (path.startsWith('src/components/')) assert(sources.has(path), '未知组件 · ' + path)
  }
  for (const [file, hash] of Object.entries(lock.portraits)) {
    assert.equal(digest(readFileSync(join(root, file))), hash, file)
    assert(paths.has(file), '未内嵌 · ' + file)
  }
  console.log(Object.keys(lock.registry).length, '项来源，', sources.size, '个原始文件，', Object.keys(lock.portraits).length, '个头像')
}

if (import.meta.main) {
  const root = fileURLToPath(new URL('../dist/design-source/', import.meta.url))
  verifySources(root, JSON.parse(readFileSync(join(root, 'modules.json'))))
  const file = 'NeoLab-Design-System.html'
  const sha = digest(readFileSync(join(root, file)))
  assert.equal(digest(readFileSync(join(root, '..', file))), sha, '交付文件与受检构建不一致')
  console.log('HTML SHA-256', sha)
}
