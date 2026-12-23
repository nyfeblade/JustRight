import { routeTitle } from './quality.mjs'
import { readBoard, boards, ratio } from './core.mjs'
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
// Keep the original asset name for imported projects. Show the actual upright artwork.
export function sculpture(d) {
  const { ink, paper, accent, mark } = d
  return `<svg viewBox="0 0 520 460" aria-label="Mark construction proof" xmlns="http://www.w3.org/2000/svg">
 <rect x="55" y="25" width="410" height="410" rx="3" fill="${ink}"/>
 <path fill="none" stroke="${paper}" opacity=".22" d="M55 94 H465 M55 366 H465 M124 25 V435 M396 25 V435"/>
 <path d="${mark}" fill-rule="evenodd" fill="${paper}" transform="translate(124 94) scale(2.72)"/>
 <path stroke="${ratio(ink, accent) >= 3 ? accent : paper}" stroke-width="3" fill="none" d="M55 25 H130 M55 25 V100 M465 435 H390 M465 435 V360"/>
 </svg>`
}
export function motif(kind, c) {
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const shapes = {
    Fit: () => '<path d="' + fit + '"/>',
    Orbit: () =>
      repeat(
        13,
        (i) =>
          `<ellipse cx="50" cy="50" rx="28" ry="48" transform="rotate(${i * 9} 50 50)" fill="none" stroke="${c}" stroke-width="1.5"/>`,
      ),
    Stack: () => repeat(6, (i) => `<path d="M3 ${6 + i * 14}h56l38 13H41Z"/>`),
    Wave: () =>
      repeat(
        6,
        (i) =>
          `<path d="M0 ${27 + i * 11}q25 -32 50 0t50 0" fill="none" stroke="${c}" stroke-width="6"/>`,
      ),
    Fold: () => '<path d="M0 25L33 5l33 20L99 5v70L66 95 33 75 0 95Z"/>',
    Bloom: () =>
      repeat(
        10,
        (i) => `<ellipse cx="50" cy="27" rx="9" ry="25" transform="rotate(${i * 36} 50 50)"/>`,
      ),
    Grid: () =>
      repeat(
        25,
        (i) =>
          `<circle cx="${10 + (i % 5) * 20}" cy="${10 + Math.floor(i / 5) * 20}" r="${3 + i / 4}"/>`,
      ),
    Arch: () =>
      repeat(
        5,
        (i) =>
          `<path d="M${5 + 9 * i} 98V50a${45 - 9 * i} ${45 - 9 * i} 0 0 1 ${90 - 18 * i} 0v48" stroke="${c}" stroke-width="5" fill="none"/>`,
      ),
    Spark: () => '<path d="M50 0Q54 43 100 50Q54 54 50 100Q43 54 0 50Q43 43 50 0Z"/>',
  }
  return (
    '<svg viewBox="0 0 100 100" fill="' + c + '" aria-hidden="true">' + shapes[kind]() + '</svg>'
  )
}
export function direction(p, i, esc) {
  const raw = p.steps[3]?.[boards[i]]
  if (!raw) return ''
  const v = readBoard(raw)
  const pth = p.agency?.[['form', 'story', 'culture'][i]]?.mark
  const artwork = pth
    ? `<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="${esc(pth)}"/></svg>`
    : motif(v.motif, v.accent)
  return `<div class="direction" style="background:${v.paper};color:${v.ink};font-family:'${v.display}',sans-serif"><small>0${i + 1} &nbsp; / &nbsp; ${esc(routeTitle(raw, p.steps[2]?.name))}</small>${artwork}<b>${esc(v.headline)}</b><span>${esc(p.steps[2].name)}</span></div>`
}
export const directionCSS = `.direction{container-type:inline-size;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:1.4em;overflow-wrap:anywhere;text-align:center;padding:7%;break-inside:avoid;white-space:normal}.direction svg{width:48%;max-height:210px}.direction b{font-size:11cqw;letter-spacing:-.055em;line-height:1.02;max-width:100%}.direction span{font-weight:700;font-size:6cqw;letter-spacing:-.045em}.direction small{font:11px monospace;letter-spacing:.06em;text-transform:uppercase}.boards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.boards>.direction{height:100%}@media(max-width:700px){.boards{grid-template-columns:1fr}.direction b{font-size:min(10cqw,44px)}}`
