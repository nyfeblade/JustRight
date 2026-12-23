import test from 'node:test'
import assert from 'node:assert/strict'
import { direct, revise } from '../director.mjs'
import { reply } from './replies.mjs'
import { demo } from '../app/demo.mjs'
import { assets } from '../app/design.mjs'
import { validate } from '../app/core.mjs'
import { inspect, raster } from '../app/quality.mjs'
const run = (options = {}) =>
  direct({ project: { brief: demo.brief, steps: [] }, save: (p) => p, call: response, ...options })
function response(i, text) {
  if (reply(text)) return reply(text)
  if (text.includes('You are the finishing director'))
    return JSON.stringify({
      changes: [{ stage: 7, field: 'headline', value: 'Find a new way back.' }],
    })
  return JSON.stringify(
    text.includes('final review')
      ? { ...demo.steps[9], verdict: 'PASS · Ready for proof' }
      : demo.steps[i],
  )
}
test('Director auto-selects, passes feedback through production, revises and reviews', async () => {
  let calls = 0
  const result = await run({
    call: (i, text) => {
      calls++
      if (calls === 1) return 'invalid'
      if (i === 4) assert.match(text, /"pick":"one"/)
      if (text.includes('final review')) assert.match(text, /Find a new way back/)
      return response(i, text)
    },
  })
  assert.equal(result.delivery.status, 'Passed studio checks')
  assert.equal(result.delivery.calls, 24)
  const kit = assets(result)
  assert.match(kit['landing.html'], /Find a new way back/)
  assert.ok(kit['presentation.html'].includes(demo.steps[4].line))
  assert.equal(
    [...kit['screen-start.svg'].matchAll(/<text data-field="headline"[^>]*>(.*?)<\/text>/g)]
      .map((m) => m[1])
      .join(' '),
    'Find a new way back.',
  )
  assert.match(kit['launch.csv'], /Counter/)
})
test('Retries and total spend are bounded. Cancellation preserves completed work', async () => {
  let saves = 0,
    calls = 0
  await assert.rejects(
    run({
      save: (p) => {
        saves++
        return p
      },
      budget: 2,
    }),
    /limit reached/,
  )
  assert.equal(saves, 2)
  await assert.rejects(
    run({
      call: () => {
        calls++
        return '{}'
      },
    }),
    /could not produce/,
  )
  assert.equal(calls, 2)
  const c = new AbortController()
  await assert.rejects(
    run({
      signal: c.signal,
      call: () => {
        c.abort()
        return '{}'
      },
    }),
    /abort/i,
  )
})
test('A blocked review cannot silently pass', async () => {
  const result = await run({
    project: demo,
    call: (i, t) =>
      t.includes('final review')
        ? JSON.stringify({ ...demo.steps[9], verdict: 'HOLD — needs better evidence' })
        : response(i, t),
  })
  assert.equal(result.delivery.status, 'Needs attention')
  assert.equal(result.delivery.calls, 3)
})
test('Rejects invalid edits, markup, mismatched pinned names and missing illustration', async () => {
  for (let change of [
    { stage: 2, field: 'name', value: 'No' },
    { stage: 5, field: 'ink', value: demo.steps[5].paper },
    { stage: 1, field: '__proto__', value: 'test' },
  ]) {
    assert.throws(() => revise(demo, JSON.stringify({ changes: [change] })))
  }
  assert.throws(() => validate(6, { ...demo.steps[6], illustration: '<svg onload="bad">|a|b' }))
  await assert.rejects(
    run({
      project: { brief: { ...demo.brief, fixedName: 'Pinned' }, steps: demo.steps.slice(0, 2) },
    }),
    /fixed name/,
  )
  assert.equal(raster('M0 0 H100 V100 H0 Z').pixels, 256)
  assert.equal(
    inspect(demo).every((x) => x.ok),
    true,
  )
})
test('HTML, vector and CSV exports encode customer text', () => {
  const p = structuredClone(demo)
  p.steps[2].name = '<script>alert(1)</script>'
  p.steps[8].schedule = '=1+1 | Notes | Print | Test | Check'
  const kit = assets(p)
  for (const k of Object.keys(kit).filter((k) => /\.(html|svg)$/.test(k)))
    assert.ok(!kit[k].includes('<script>'), k)
  assert.ok(kit['launch.csv'].includes("'=1+1"))
})
