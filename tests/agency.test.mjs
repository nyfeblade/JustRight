import { test } from 'node:test'
import assert from 'node:assert/strict'
import { direct } from '../director.mjs'
import { reply } from './replies.mjs'
import { demo } from '../app/demo.mjs'
import {
  cleanAgency,
  cleanPart,
  departments,
  remaining,
  ranking,
  selectDirection,
  teams,
} from '../app/agency.mjs'
import { assets } from '../app/design.mjs'

const project = () => ({ brief: demo.brief, steps: [], agency: { sources: demo.agency.sources } })
const respond = (i, t) => {
  if (reply(t)) return reply(t)
  if (i >= 10) return JSON.stringify(demo.agency[departments[i - 10]])
  if (t.startsWith('You are the finishing director')) return '{"changes":[]}'
  if (t.includes('This is the final review'))
    return JSON.stringify({ ...demo.steps[9], verdict: 'PASS' })
  return JSON.stringify(demo.steps[i])
}
test('A full run isolates competing pitches and carries the selected artwork into production', async () => {
  const start = project(),
    calls = []
  assert.equal(remaining(start), 34)
  const result = await direct({
    project: start,
    agency: true,
    save: (p) => p,
    call: (i, text) => {
      calls.push(i)
      const role = departments[i - 10]
      if (role === 'market') assert.match(text, /Do not claim to have browsed/)
      if (teams.includes(role)) {
        const context = JSON.parse(text.split('Context:\n')[1])
        assert.equal(context.strategy.length, 3)
        assert.deepEqual(context.market, demo.agency.market)
        assert.ok(!context.proposals)
        for (const team of teams) assert.ok(!text.includes(demo.agency[team].mark))
      }
      if (role === 'jury')
        for (const team of teams) assert.ok(text.includes(demo.agency[team].mark))
      if (i === 4) assert.ok(text.includes(demo.agency.form.mark))
      return respond(i, text)
    },
  })
  assert.equal(result.delivery.status, 'Passed studio checks')
  assert.equal(calls.length, 34)
  assert.equal(remaining(result), 3)
  assert.equal(result.steps[3].pick, 'one')
  assert.equal(Object.keys(assets(result)).length, 74)
})
test('Resume after an interrupted pitch round keeps the first proposal', async () => {
  let checkpoint
  await assert.rejects(
    direct({
      project: project(),
      agency: true,
      budget: 5,
      save: (p) => (checkpoint = p),
      call: respond,
    }),
    /limit reached/,
  )
  assert.equal(checkpoint.agency.form.mark, demo.agency.form.mark)
  assert.equal(remaining(checkpoint), 29)
  const done = await direct({
    project: checkpoint,
    agency: true,
    budget: 29,
    save: (p) => p,
    call: (i, t) => {
      assert.notEqual(i, 11)
      return respond(i, t)
    },
  })
  assert.equal(done.delivery.calls, 29)
  assert.equal(done.steps.length, 10)
})
test('Scores are weighted, ties break consistently and malformed submissions fail', () => {
  const jury = { ...demo.agency.jury, scores: '8|9|6|7\n8|9|6|7\n9|10|8|9' }
  assert.deepEqual(ranking(jury), [77, 77, 91])
  assert.equal(selectDirection({ ...demo.agency, jury }).pick, 'three')
  assert.throws(
    () => cleanPart('jury', { ...jury, scores: jury.scores.replace('10', '11') }),
    /integer/,
  )
  assert.throws(() => cleanPart('cycle', { ...demo.agency.cycle, plan: 'one|two|three' }), /row/)
  assert.throws(
    () => cleanPart('form', { ...demo.agency.form, mark: 'M0 0L1 0L0 1Z' }),
    /invisible/,
  )
  assert.throws(() => cleanPart('web', { ...demo.agency.web, layout: '<script>' }))
  assert.throws(() =>
    cleanAgency({ sources: [{ title: 'Source', notes: 'Data', url: 'javascript:alert(1)' }] }),
  )
})
test('Forma handoff omits private source notes and connects the prototype', () => {
  const p = structuredClone(demo)
  p.agency.sources[0].notes = 'Sensitive source notes'
  const files = assets(p)
  for (const k of Object.keys(files).filter((k) => k.startsWith('brand.')))
    assert.ok(!files[k].includes('Sensitive source notes'))
  const board = JSON.parse(files['brand.forma.json'])
  const library = JSON.parse(files['brand.forma-library.json'])
  assert.equal(library.format, 'forma-library')
  assert.deepEqual(Object.keys(library.themes), ['light', 'dark'])
  assert.equal(board.nodes.filter((n) => n.type === 'frame').length, 2)
  for (const { target } of JSON.parse(files['brand.play.json']).steps)
    assert.ok(board.nodes.some((n) => n.id === target))
  assert.equal(board.nodes.find((n) => n.path === p.steps[5].mark).path, p.steps[5].mark)
})
test('Campaign results survive archiving, spreadsheet formulas are quoted and layout is applied', () => {
  const p = structuredClone(demo)
  const tracker = [{ status: 'Published', result: '=1+1' }]
  p.agency = cleanAgency({ ...p.agency, tracker, archive: [{ ...p.agency.cycle, tracker }] })
  p.agency.layouts.website.tree[1] += ';margin:31px'
  const files = assets(p)
  assert.match(files['content-calendar.csv'], /"'=1\+1"/)
  assert.deepEqual(JSON.parse(files['campaign-archive.json'])[0].tracker, tracker)
  assert.match(files['website.html'], /margin:31px;/)
})
