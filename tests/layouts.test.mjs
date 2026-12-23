import assert from 'node:assert/strict'
import test from 'node:test'
import { demo } from '../app/demo.mjs'
import { assets } from '../app/design.mjs'
import { formats, assignment, missing } from '../app/briefs.mjs'
import { checkSpec, diagnostics, saveDesign, weights } from '../app/canvas.mjs'
import { applyArt } from '../director.mjs'
import { handoff } from '../app/production.mjs'
const project = () => structuredClone(demo)
test('Without authored work there is no fallback site, poster or prototype', () => {
  const p = project()
  delete p.agency.layouts
  delete p.agency.system
  const files = assets(p)
  for (const key of [
    'website.html',
    'brand-book.html',
    'lockup.svg',
    'campaign-01.svg',
    'brand.forma.json',
  ])
    assert.equal(files[key], undefined)
  assert.ok(files['symbol-ink.svg'])
  assert.equal(missing(p, true).length, 14)
  const task = assignment(p, 'posters', 'campaign-02', 'Give the title more room')
  assert.ok(task.includes('Give the title more room'))
  assert.ok(task.includes('campaign-02'))
  assert.ok(!task.includes('campaign-01'))
  assert.ok(!task.includes(demo.agency.layouts['campaign-02'].intent))
})
test('The agent handoff carries approved work and enough context to extend it', () => {
  const a = handoff(demo)
  assert.deepEqual(a.pending, [])
  assert.equal(Object.keys(a.files).length, 41)
  assert.equal(Object.keys(formats).length, 41)
  assert.equal(a.system.components.length, demo.agency.system.components.length)
  assert.equal(a.content.headline, demo.steps[7].headline)
  assert.equal(a.pitches.form.bindings.name, demo.steps[2].name)
  assert.equal(a.pitches.story.mark, demo.agency.story.mark)
  assert.match(a.contract.vector, /absolute/)
  assert.deepEqual(diagnostics(demo), [])
})
test('A single revision changes only the requested design, with checked content and geometry', () => {
  const p = project(),
    n = 'card-front',
    sheet = p.agency.layouts[n]
  sheet.layers[0][1] += 7
  const updated = applyArt(demo, { [n]: sheet })
  assert.deepEqual(updated.layouts[n], sheet)
  assert.notDeepEqual(sheet, demo.agency.layouts[n])
  assert.deepEqual(updated.layouts['card-back'], demo.agency.layouts['card-back'])
  assert.throws(() => saveDesign(p, 'print', { [n]: sheet }), /Expected exactly/)
  assert.throws(() => saveDesign(p, 'social', { [n]: sheet }, n))
  sheet.layers[0][1] = -1
  assert.throws(() => checkSpec(p, n, sheet), /outside/)
  sheet.layers.shift()
  assert.throws(() => checkSpec(p, n, sheet), /Missing required/)
  assert.throws(() => applyArt(p, { 'not-a-canvas': sheet }))
})
test('Document trees stay inert, bind escaped text and require visible calls to action', () => {
  const p = project()
  const spec = p.agency.layouts.website
  for (const css of [
    'background:url(https://example.com)',
    'background:imAge-set(a)',
    'position:fixed',
    'color:red}</style>',
    'background:var(--x);@import:x',
    'background:evil(1)',
    'background:URL/**/(a)',
  ]) {
    const v = structuredClone(spec)
    v.tree[1] = css
    assert.throws(() => checkSpec(p, 'website', v), /CSS/)
  }
  for (const tree of [
    ['script', '', '@name'],
    ['img', '', 'x'],
    ['image', '', 'website'],
    ['p', '', '@missing'],
  ])
    assert.throws(() => checkSpec(p, 'website', { ...spec, tree }))
  assert.throws(
    () =>
      checkSpec(p, 'motion', { intent: 'Motion test', tree: ['main', '', '@name', ['mark', '']] }),
    /motion/,
  )
  p.steps[2].name = '<b>Example</b>'
  const result = checkSpec(p, 'website', spec)
  assert.ok(!result.html.includes('<b>Example</b>'))
  assert.match(result.html, /&lt;b&gt;Example/)
})
test('Font weights follow the selected face and cannot escape the token grammar', () => {
  const p = project()
  p.steps[5].display = 'Archivo'
  p.agency.system.weights = { display: 900, body: 400 }
  const f = assets(p)
  assert.ok(f['card-front.svg'].includes('font-weight="900"'))
  assert.equal(JSON.parse(f['design-system.json']).weights.display, 900)
  assert.ok(f['tokens.css'].includes('--weight-display:900'))
  p.steps[5].display = 'Space Grotesk'
  assert.equal(weights(p).display, 700)
  p.agency.system.weights.display = '900;}'
  assert.throws(() => saveDesign(p, 'system', p.agency.system), /weights/)
})
test('New structures keep independent geometry, fail repeated compositions and allow responsive controls', () => {
  const p = project(),
    q = p.agency.layouts
  q['campaign-02'] = structuredClone(q['campaign-01'])
  for (const layer of q['campaign-02'].layers) if (layer[1] === '@ad1') layer[1] = '@ad2'
  assert.ok(diagnostics(p).some((m) => m.includes('duplicates')))
  q.website.tree[1] = 'display:flex|display:grid|opacity:0.8|opacity:0'
  const { html } = checkSpec(p, 'website', q.website)
  assert.match(html, /max-width:760px/)
  assert.match(html, /prefers-reduced-motion/)
  assert.ok(html.includes('display:grid;'))
})
test('Critics can fix one coordinate or style without regenerating an entire file', () => {
  const art = applyArt(demo, {
    'card-front': { edits: [[['layers', 0, 1], 78]] },
    website: { edits: [[['tree', 1], 'padding:2%']] },
  })
  assert.equal(art.layouts['card-front'].layers[0][1], 78)
  assert.equal(art.layouts.website.tree[1], 'padding:2%')
  for (const path of [
    ['__proto__'],
    ['tree', '__proto__'],
    ['tree', -1],
    ['tree', 100000],
    ['tree', 1, 0],
  ])
    assert.throws(() => applyArt(demo, { website: { edits: [[path, 'test']] } }))
})
