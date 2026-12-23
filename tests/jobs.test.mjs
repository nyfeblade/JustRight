import test from 'node:test'
import assert from 'node:assert/strict'
import { queue } from '../jobs.mjs'
import { demo } from '../app/demo.mjs'

test('Jobs route providers without exposing credentials and reject concurrent runs', async () => {
  let project = { ...demo, id: 'a', rev: 1 }
  let seen = []
  const dispatch = queue({
    get: () => project,
    save: (p) => {
      project = p
      return project
    },
    run: async (options) => {
      seen.push(options)
      if (
        options.text?.startsWith('Art corrections') ||
        options.prompt?.startsWith('Art corrections')
      )
        return '{}'
      return options.provider === 'Codex'
        ? '{"changes":[]}'
        : JSON.stringify({ ...demo.steps[9], verdict: 'PASS' })
    },
  })
  let body = { id: 'a', rev: 1, provider: 'Custom', key: 'do-not-store', routes: { 5: 'Codex' } }
  dispatch('start', body)
  assert.throws(() => dispatch('start', body), /active/)
  await new Promise((resolve) => setImmediate(resolve))
  const state = dispatch('status', body)
  assert.equal(state.status, 'complete')
  assert.equal(state.calls, 3)
  assert.equal(seen[0].key, undefined)
  assert.equal(seen[1].key, body.key)
  for (let data of [project, state]) assert.ok(!JSON.stringify(data).includes(body.key))
})
test('Stopping a job cancels its request and prevents saves', async () => {
  const project = { id: 'b', rev: 1, steps: [], brief: demo.brief }
  const dispatch = queue({
    get: () => project,
    save: () => assert.fail('No saves expected'),
    run: (_, signal) =>
      new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason))),
  })
  dispatch('start', project)
  dispatch('stop', project)
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(dispatch('status', project).status, 'stopped')
})
