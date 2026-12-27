import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse } from 'acorn'

const read = path => readFileSync(path, 'utf8')
const game = ['main', 'lottery', 'scalping', 'battleSystem', 'texas', 'interaction']
const pages = ['index', 'SX', 'ZW', 'screaming', 'shuixian', 'timeZone', 'toiletChallenge', '退休', 'ziweimoniq']

function bindings(pattern) {
  switch (pattern.type) {
    case 'Identifier': return [pattern.name]
    case 'ObjectPattern': return pattern.properties.flatMap(p => bindings(p.value ?? p))
    case 'ArrayPattern': return pattern.elements.filter(Boolean).flatMap(bindings)
    case 'AssignmentPattern': return bindings(pattern.left)
    case 'RestElement': return bindings(pattern.argument)
    default: throw new Error(pattern.type)
  }
}

for (const page of pages) {
  test(page + ' 资源、加载顺序与顶层声明', () => {
    const html = read(page === 'ziweimoniq' ? page : page + '.html')
    const dir = 'src/pages/' + (page === '退休' ? 'retirement' : page)
    assert.ok(html.includes('href="' + dir + '/style.css"'))
    assert.ok(read(dir + '/style.css').trim())
    assert.doesNotMatch(html, /<(style|script)>/i)
    const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(match => match[1])
    assert.deepEqual(scripts, page === 'index' ? [
      'https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/crypto-js.js',
      ...game.map(name => 'src/game/' + name + '.js')
    ] : [dir + '/app.js'])

    const owners = new Map()
    for (const file of scripts.filter(path => path.startsWith('src/'))) {
      const { body } = parse(read(file), { ecmaVersion: 'latest' })
      for (const node of body) {
        const names = node.id ? bindings(node.id) : node.declarations?.flatMap(d => bindings(d.id)) ?? []
        for (const name of names) {
          assert.ok(!owners.has(name), name + ' 重复声明于 ' + owners.get(name) + ' 和 ' + file)
          owners.set(name, file)
        }
      }
    }
  })
}

test('主站目录没有未加载的脚本', () => {
  assert.deepEqual(readdirSync('src/game').sort(), game.map(name => name + '.js').sort())
})
