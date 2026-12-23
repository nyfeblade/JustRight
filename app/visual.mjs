import { vector } from './canvas.mjs'
import { routeTitle } from './quality.mjs'
import { readBoard, boards } from './core.mjs'
export const fit =
  'M3 65 V42 C3 20 20 3 42 3 H65 V26 H42 C33 26 26 33 26 42 V65 Z M97 35 V58 C97 80 80 97 58 97 H35 V74 H58 C67 74 74 67 74 58 V35 Z M65 50 C65 58.3 58.3 65 50 65 C41.7 65 35 58.3 35 50 C35 41.7 41.7 35 50 35 C58.3 35 65 41.7 65 50 Z'
export function mix(a, b, t) {
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
export function direction(p, i, esc) {
  const raw = p.steps[3]?.[boards[i]]
  if (!raw) return ''
  const key = 'proposal-' + ['form', 'story', 'culture'][i]
  const spec = p.agency?.layouts?.[key]
  if (spec) return '<div class="pitch-art">' + vector(p, key, spec, false).svg + '</div>'
  const v = readBoard(raw)
  const pth = p.agency?.[['form', 'story', 'culture'][i]]?.mark
  const artwork = pth
    ? `<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="${esc(pth)}"/></svg>`
    : '<span>' + esc(v.motif) + '</span>'
  return `<div class="direction" style="background:${v.paper};color:${v.ink};font-family:'${v.display}',sans-serif"><small>0${i + 1} &nbsp; / &nbsp; ${esc(routeTitle(raw, p.steps[2]?.name))}</small>${artwork}<b>${esc(v.headline)}</b><span>${esc(p.steps[2].name)}</span></div>`
}
export const directionCSS = `.pitch-art svg{display:block;width:100%;height:auto}.direction{container-type:inline-size;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:1.4em;overflow-wrap:anywhere;text-align:center;padding:7%;break-inside:avoid;white-space:normal}.direction svg{width:48%;max-height:210px}.direction b{font-size:11cqw;letter-spacing:-.055em;line-height:1.02;max-width:100%}.direction span{font-weight:700;font-size:6cqw;letter-spacing:-.045em}.direction small{font:11px monospace;letter-spacing:.06em;text-transform:uppercase}.boards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.boards>.direction{height:100%}@media(max-width:700px){.boards{grid-template-columns:1fr}.direction b{font-size:min(10cqw,44px)}}`
