/** Run the same prebuilt host artifact against isolated, real DSH versions. */
import { mkdtemp, writeFile, copyFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
// npm_execpath is the pnpm CLI JS entry when invoked via `pnpm run`.
const cli = process.env.npm_execpath
if (!cli) throw new Error('Run with pnpm run test:compat')
for (const version of ['0.1.2-rc.1', '0.2.2-rc.5', '0.3.0-rc.4']) {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-open-in-compat-'))
  await writeFile(join(dir, 'package.json'), JSON.stringify({
    private: true, type: 'module', dependencies: {
      '@deepseek-ai/cordis': version === '0.3.0-rc.4' ? '4.2.1' : version === '0.2.2-rc.5' ? '4.1.0' : '4.0.3',
      '@deepseek-ai/dsh-typert-protocol': version,
      '@deepseek-ai/dsh-typert-registry': version,
      react: version === '0.3.0-rc.4' ? '^19.0.0' : '18.3.1',
      'react-dom': version === '0.3.0-rc.4' ? '^19.0.0' : '18.3.1',
    },
  }))
  await copyFile(new URL('../lib/index.js', import.meta.url), join(dir, 'plugin.js'))
  await copyFile(new URL('../lib/client.js', import.meta.url), join(dir, 'client.js'))
  await writeFile(join(dir, 'smoke.mjs'), `
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import Registry from '@deepseek-ai/dsh-typert-registry'
import * as plugin from './plugin.js'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
const ctx = new Context()
await ctx.plugin(Registry)
const fiber = ctx.plugin(plugin)
await fiber
const service = ctx.get('openIn')
assert.ok(service)
const expectedCount = process.platform === 'win32' ? 3 : process.platform === 'linux' ? 2 : 1
const listed = await service.list()
assert.equal(listed.targets.length, expectedCount)
assert.equal(listed.allTargets.length, 4)
const registry = ctx.get('typert')
for (const method of ['list', 'save', 'open']) {
  const descriptor = registry.local.get('openIn/' + method)
  assert.ok(descriptor)
  const codec = descriptor.result
  const parser = codec.create ? codec.create() : codec.schema
  assert.throws(() => parser.parse(null))
}
await assert.rejects(service.save([]), /settings service is absent/)
await fiber.dispose()
assert.equal(ctx.get('openIn'), undefined)
assert.equal(registry.local.get('openIn/list'), undefined)
console.log('host compatibility passed: ${version}')
// Exercise the shipped browser factory with real React and API-boundary fixtures.
const require = createRequire(import.meta.url)
let client
runInNewContext(readFileSync(new URL('./client.js', import.meta.url), 'utf8'), {
  window: { __ModuleLoader__: { load: ({ factory }) => { client = factory(require) } } },
  console, document: { getElementById: () => ({} ) },
})
const modern = '${version}' === '0.3.0-rc.4'
const registered = []
const effects = []
const present = new Set(modern ? ['settings.section'] : ['settings.plugin.item', 'sidebar.workspaces.row-menu'])
const namespace = {
  list: async () => ({ ok: true, value: { targets: [{ id: 'vscode', label: '' }], writable: false } }),
  open: async () => ({ ok: true, value: { opened: true } }),
}
const menus = { register: entry => { registered.push(entry); return () => {} } }
const context = {
  locale: { register: () => () => {}, bind: () => key => key },
  remote: { $mount: async () => () => {} },
  reflect: { get: name => name === 'remote.openIn' ? namespace : name === 'contextMenus' && modern ? menus : undefined },
  slots: {
    spec: name => present.has(name) ? {} : undefined,
    subscribe: () => () => {},
    inject: (name, factory) => { if (present.has(name)) factory() },
    register: entry => { registered.push(entry); return () => {} },
  },
  effect: callback => { effects.push(Promise.resolve(callback())) },
  inject: (names, callback) => { if (modern && names.includes('contextMenus')) callback(context) },
}
client.apply(context)
await Promise.all(effects)
assert.ok(registered.some(entry => entry.name === (modern ? 'settings.section' : 'settings.plugin.item')))
if (modern) {
  const entry = registered.find(entry => entry.target === 'workspace')
  assert.ok(entry)
  assert.equal(entry.resolve({ path: 'C:/demo', displayTitle: 'Demo' }).length, 1)
} else assert.ok(registered.some(entry => entry.name === 'sidebar.workspaces.row-menu'))
console.log('client factory compatibility passed: ${version}')
`)
  console.log(`Testing DSH ${version} in ${dir}`)
  const args = ['install', '--dir', dir, '--registry=https://registry.npmjs.org', '--config.auto-install-peers=true']
  execFileSync(cli.endsWith('.exe') ? cli : process.execPath, cli.endsWith('.exe') ? args : [cli, ...args], { stdio: 'inherit' })
  execFileSync(process.execPath, [join(dir, 'smoke.mjs')], { stdio: 'inherit' })
}
