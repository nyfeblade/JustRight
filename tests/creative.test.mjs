import test from 'node:test'
import assert from 'node:assert/strict'
import { reply } from './replies.mjs'
import { demo } from '../app/demo.mjs'
import { assets } from '../app/design.mjs'
import { boards, readBoard } from '../app/core.mjs'
import { directionChecks, shapeOverlap, colourDistance, differences } from '../app/quality.mjs'
import { teams } from '../app/agency.mjs'
import { proofPage } from '../proof.mjs'
import { textPages } from '../app/packaging.mjs'
import { direct } from '../director.mjs'

test('The product name is not a visual concept. Compare independent designs, including imported projects.', () => {
  const p = structuredClone(demo)
  for (const k of boards) p.steps[3][k] = p.steps[3][k].replace(/^[^|]+/, p.steps[2].name + ' ')
  assert.ok(directionChecks(p).every((x) => x.ok))
  assert.equal(directionChecks(p)[0].value, 'Fold / Bloom / Orbit')
  const svg = assets(p)['directions.html']
  for (const k of teams) assert.ok(svg.includes(p.agency[k].mark))
  const a = readBoard(p.steps[3].boardOne)
  p.steps[3].boardTwo = p.steps[3].boardTwo.replace(
    /#[0-9a-f]{6}\s*\|\s*Bloom$/i,
    a.accent + ' | Bloom',
  )
  p.agency.culture.mark = p.agency.story.mark
  assert.equal(shapeOverlap(p.agency.culture.mark, p.agency.story.mark), 1)
  assert.deepEqual(
    directionChecks(p)
      .filter((x) => !x.ok)
      .map((x) => x.name),
    ['Palette separation', 'Silhouette separation'],
  )
  assert.ok(colourDistance('#e54b29', '#e94021') < 0.105)
  assert.ok(colourDistance('#e54b29', '#2345cd') > 0.105)
  assert.ok(differences(p.agency.form, p.agency.form).length === 4)
})
test('A near-copy is retried before judging and the judge receives the real artwork', async () => {
  let attempts = 0
  const requests = []
  const p = await direct({
    project: {
      ...structuredClone(demo),
      agency: { market: demo.agency.market, form: demo.agency.form },
      steps: demo.steps.slice(0, 3),
    },
    agency: true,
    save: (q) => q,
    call: (stage, text, signal, view) => {
      if (view) {
        requests.push(view.kind)
        view.attached = true
      }
      if (reply(text)) return reply(text)
      if (stage === 12 && attempts++ === 0)
        return JSON.stringify({ ...demo.agency.story, mark: demo.agency.form.mark })
      if (stage === 12) assert.match(text, /redraw the silhouette/)
      if (stage >= 10) return JSON.stringify(demo.agency[text.split('\n')[0].slice(19)])
      if (text.startsWith('You are the finishing director')) return '{"changes":[]}'
      return JSON.stringify(
        text.includes('This is the final review')
          ? { ...demo.steps[9], verdict: 'PASS' }
          : demo.steps[stage],
      )
    },
  })
  assert.equal(attempts, 2)
  assert.deepEqual(requests, ['jury', 'review', 'review', 'review', 'review'])
  assert.equal(p.delivery.log.filter((x) => x.visualProof).length, 5)
  const html = proofPage(p, 'jury')
  for (const k of teams)
    assert.ok(html.includes(Buffer.from(assets(p)['proposal-' + k + '.svg']).toString('base64')))
  assert.ok(!html.includes(p.brief.evidence))
})
test('A long insert and back panel export every word, including a long unbroken identifier', () => {
  const p = structuredClone(demo)
  const sentence = 'Welcome to the new edition. Write your answer on this card. '
  for (const n of [9, 64]) {
    const full =
      sentence.repeat(n) +
      'https://example.com/' +
      'x'.repeat(197) +
      ' Check the final instruction.'
    Object.assign(p.agency.packaging, { insert: full, back: full })
    const files = assets(p)
    const print = (keys) =>
      keys
        .map((k) =>
          [...files[k].matchAll(/<text data-field="(?:back|insert)"[^>]*>(.*?)<\/text>/g)]
            .map((m) => m[1])
            .join('')
            .replaceAll(p.agency.packaging.side, '')
            .replace(/<style>[\s\S]*?<\/style>/g, '')
            .replace(/<[^>]*>/g, '')
            .replace(/Rove\s*\/\s*\d+\s*of\s*\d+/g, ''),
        )
        .join('')
        .replace(/\s+/g, '')
    const inserts = Object.keys(files).filter((k) => k.startsWith('package-insert'))
    const backs = ['box-sleeve.svg', ...Object.keys(files).filter((k) => k.startsWith('box-back-'))]
    if (n === 64) assert.ok(inserts.length > 1 && backs.length > 1)
    for (const pages of [inserts, backs]) assert.ok(print(pages).includes(full.replace(/\s+/g, '')))
  }
  assert.deepEqual(textPages('Hello world', 'Newsreader', 900, 400, 48, 21).pages, [
    ['Hello world'],
  ])
})
test('Brand typography travels with files and artwork stays upright', () => {
  const p = structuredClone(demo)
  Object.assign(p.steps[5], { display: 'Fraunces', body: 'Manrope' })
  const f = assets(p)
  for (const name of [
    'website.html',
    'tokens.css',
    'card-front.svg',
    'package-insert.svg',
    'brand-book.html',
  ]) {
    assert.match(f[name], /data:font\/woff2;base64,/)
    assert.match(f[name], /SIL OPEN FONT LICENSE/)
    assert.ok(f[name].includes('Fraunces'))
    if (name !== 'card-front.svg') assert.ok(f[name].includes('Manrope'))
  }
  for (const name of ['motion.html', 'sculpture.svg', 'website.html'])
    assert.doesNotMatch(f[name], /rotate\(/)
  for (const name of [
    'card-front.svg',
    'app-icon.svg',
    'box-front.svg',
    'campaign-01.svg',
    'week-1.svg',
  ])
    assert.ok(f[name].includes(p.steps[5].mark))
  assert.ok(!f['website.html'].includes('background:var(--accent)'))
  assert.ok(JSON.parse(f['selection.json']).weightedTotals.length === 3)
})

test('The printed address keeps its own paragraph and fits without splitting the name', () => {
  const address = 'https://example.com/design/Illustrative'
  const text = 'Start with a product brief.\n\n' + address + '\n\nYour provider may charge for use.'
  const result = textPages(text, 'DM Sans', 916, 416, 48, 21)
  assert.equal(result.pages.length, 1)
  assert.ok(result.pages[0].includes(address))
  assert.equal(result.pages[0].filter((l) => l === '').length, 2)
})

test('The finishing director can repair production copy but cannot rewrite a tracked campaign or a jury decision', async () => {
  const { revise } = await import('../director.mjs')
  const raw = (stage, field, value) => JSON.stringify({ changes: [{ stage, field, value }] })
  const update = raw('packaging', 'insert', 'A revised welcome note.')
  const p = revise(demo, update)
  assert.ok(assets({ ...demo, ...p })['package-insert.svg'].includes('A revised welcome note.'))
  assert.notEqual(p.agency.packaging.insert, demo.agency.packaging.insert)
  assert.throws(() => revise(demo, raw('jury', 'critique', 'Approved')))
  assert.throws(() => revise(demo, raw('web', 'layout', 'invalid')))
  assert.throws(() => revise(demo, raw('cycle', 'plan', 'Invalid')))
  const current = structuredClone(demo)
  current.agency.tracker = [{ status: 'Published', result: '100' }]
  assert.throws(() => revise(current, raw('cycle', 'subject', 'Rewritten')))
})

test('Campaigns keep single marks and the reviewer sees both website widths', () => {
  const p = structuredClone(demo)
  const files = assets(p)
  for (const file of ['campaign-01.svg', 'campaign-03.svg', 'week-1.svg']) {
    assert.equal(files[file].split(p.steps[5].mark).length, 2)
  }
  for (const file of ['campaign-02.svg', 'week-2.svg'])
    assert.ok(files[file].includes(p.steps[6].illustration.split('|')[0].trim()))
  const proof = proofPage(p, 'review')
  for (const w of [390, 1360]) assert.ok(proof.includes('Website at ' + w + 'px'))
  assert.equal(proof.match(/<iframe sandbox/g).length, 2)
  assert.ok(proof.includes(Buffer.from(files['website.html']).toString('base64')))
})
