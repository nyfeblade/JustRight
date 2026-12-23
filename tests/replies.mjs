import { demo } from '../app/demo.mjs'
import { batches } from '../app/briefs.mjs'
// The deterministic agent submits authored fixture work via the public contract.
export function reply(text) {
  if (text.startsWith('Art corrections')) return '{}'
  if (!text.startsWith('Design assignment: ')) return
  const k = text.split('\n')[0].split(': ')[1]
  if (k === 'handbook' && !text.includes('proposal-form'))
    return JSON.stringify({
      'brand-book': demo.agency.layouts['brand-book'],
      directions: {
        intent: 'A compact route list',
        tree: ['main', '', '@route1', '@route2', '@route3', '@rationale'],
      },
    })
  return JSON.stringify(
    k === 'system'
      ? demo.agency.system
      : Object.fromEntries(Object.keys(batches[k][1]).map((n) => [n, demo.agency.layouts[n]])),
  )
}
