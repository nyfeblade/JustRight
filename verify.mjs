import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { demo } from './app/demo.mjs'
import { validate, ratio, parse } from './app/core.mjs'
import { batches, groups } from './app/briefs.mjs'
import { assets } from './app/design.mjs'
const folder = mkdtempSync(join(tmpdir(), 'brand-test-'))
const env = { ...process.env, BRAND_STUDIO_PORT: '4289', BRAND_STUDIO_DATA: folder }
const cmd = (file) =>
  spawn(process.execPath, [file], {
    env,
    cwd: new URL('.', import.meta.url),
    stdio: ['pipe', 'pipe', 'inherit'],
  })
const app = cmd('server.mjs')
let mcp
try {
  const live = await Promise.race([
    once(app.stdout, 'data').then(() => true),
    once(app, 'exit').then(() => false),
  ])
  assert.ok(live, 'Use a free test port')
  const seed = JSON.parse(readFileSync(new URL('./examples/studio.json', import.meta.url)))
  for (let p of [demo, seed]) {
    p.steps.forEach((s, i) => assert.deepEqual(parse(i, JSON.stringify(s)), s))
    assert.ok(Object.keys(assets(p)).length >= 30)
  }
  assert.throws(() => validate(5, { ...demo.steps[5], mark: '<script>' }))
  assert.throws(() => validate(5, { ...demo.steps[5], paper: demo.steps[5].ink }))
  assert.equal(ratio('#000000', '#ffffff'), 21)
  mcp = cmd('mcp.mjs')
  let stream = createInterface({ input: mcp.stdout })[Symbol.asyncIterator](),
    id = 0
  async function rpc(method, params = {}) {
    mcp.stdin.write(JSON.stringify({ id: ++id, jsonrpc: '2.0', method, params }) + '\n')
    let msg = JSON.parse((await stream.next()).value)
    assert.equal(msg.id, id)
    return msg.result
  }
  async function call(name, args = {}, expectError = false) {
    let msg = await rpc('tools/call', { name: 'brand_studio_' + name, arguments: args })
    assert.equal(msg.isError, expectError, msg.content[0].text)
    if (!expectError) return JSON.parse(msg.content[0].text)
  }
  await rpc('initialize', { protocolVersion: '2025-06-18' })
  assert.equal((await rpc('tools/list')).tools.length, 13)
  assert.equal((await call('list')).length, 2)
  let p = await call('create', { brief: { product: '<script>studio</script>' } })
  for (let [index, result] of seed.steps.entries()) {
    let { id, rev } = p
    p = await call('read', { id })
    assert.equal(p.steps.length, index)
    assert.ok(p.next.includes('Project context'))
    p = await call('submit', { id, rev, index, result })
    await call('submit', { id, rev, index, result }, true)
  }
  const ctx = await call('context', { id: p.id })
  assert.ok(ctx.pending.includes('system'))
  for (const group of groups({ steps: seed.steps }, false)) {
    const { prompt, rev } = await call('design', { id: p.id, group })
    assert.ok(prompt.includes('Design assignment: ' + group))
    const result =
      group === 'system'
        ? seed.agency.system
        : Object.fromEntries(
            Object.keys(batches[group][1]).map((k) => [
              k,
              k === 'directions'
                ? {
                    intent: 'List the routes and supporting notes',
                    tree: ['main', '', '@route1', '@route2', '@route3', '@rationale'],
                  }
                : seed.agency.layouts[k],
            ]),
          )
    const data = { id: p.id, rev, group, result }
    assert.ok((await call('compose', { ...data, preview: true })).files.length)
    await call('compose', data)
    await call('compose', data, true)
  }
  let a = await call('assets', { id: p.id })
  assert.ok(a['brand-book.html'].includes('JustRight'))
  assert.equal((await call('inspect', { id: p.id })).files.length, Object.keys(a).length)
  assert.ok(Object.keys(a).length >= 42)
  const request = await call('assignment', { id: p.id, role: 'market' })
  assert.match(request.prompt, /Market analyst/)
  const args = { id: p.id, rev: request.rev, role: 'market', result: seed.agency.market }
  p = await call('deliver', args)
  await call('deliver', args, true)
  assert.equal(
    (await call('file', { id: p.id, filename: 'research.md' })).includes(seed.agency.market.gap),
    true,
  )
  assert.equal(await call('file', { id: p.id, filename: 'symbol-ink.svg' }), a['symbol-ink.svg'])
  await call('file', { id: p.id, filename: '../server.mjs' }, true)
  assert.equal((await call('read', { id: p.id })).next, null)
  console.log('Passed validation, export, ten MCP stages and stale-revision protection.')
} finally {
  mcp?.stdin.end()
  app.kill()
  rmSync(folder, { force: true, recursive: true })
}
