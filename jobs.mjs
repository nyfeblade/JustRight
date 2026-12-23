import { remaining } from './app/agency.mjs'
import { direct, maxCalls } from './director.mjs'

export function queue({ get, run, save }) {
  const jobs = new Map()
  return function handle(action, b) {
    const p = get(b.id),
      existing = jobs.get(p.id)
    if (action === 'status') return existing?.state || { status: 'idle' }
    if (action === 'stop') {
      existing?.controller.abort()
      return { status: 'stopping' }
    }
    if (existing?.state.status === 'running') throw Error('This project already has an active run.')
    if (p.rev !== b.rev) throw Error('Refresh before starting this run.')
    const controller = new AbortController(),
      job = {
        controller,
        state: {
          status: 'running',
          done: p.steps.length,
          expected: b.agency === true ? remaining(p) : 12 - p.steps.length,
          calls: 0,
          budget: b.budget ?? maxCalls,
          events: [],
        },
      }
    jobs.set(p.id, job)
    const state = job.state
    const connection = (stage) => {
      const override = b.routes?.[stage]
      return ['Codex', 'Claude Code'].includes(override)
        ? { provider: override }
        : { provider: b.provider, key: b.key, model: b.model }
    }
    direct({
      project: { ...p, note: b.note || p.note },
      signal: controller.signal,
      budget: state.budget,
      agency: b.agency === true,
      search: b.search === true,
      save,
      progress(info) {
        const provider = connection(info.stage).provider
        state.events.push({ role: info.role, attempt: info.attempt, provider })
        Object.assign(state, info, { provider })
      },
      call: (i, text, signal, proof) =>
        run({ ...connection(i), text, search: b.search === true && i === 10 }, signal, proof),
    })
      .then((result) => Object.assign(state, { status: 'complete', done: 10, rev: result.rev }))
      .catch((error) =>
        Object.assign(state, {
          status: controller.signal.aborted ? 'stopped' : 'error',
          message: controller.signal.aborted
            ? 'Stopped. Completed stages are saved.'
            : error.message,
        }),
      )
    return state
  }
}
