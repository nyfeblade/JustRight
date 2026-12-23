import { embed, headlineSize } from './type.mjs'
import { forma } from './forma.mjs'
import { editions } from './editions.mjs'
import { production } from './production.mjs'
import { direction, directionCSS } from './visual.mjs'
import { stages, colors, ratio } from './core.mjs'
export const esc = (x) =>
  String(x ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
export const label = (k) => k.charAt(0).toUpperCase() + k.slice(1)
export const fg = (c) => (ratio(c, '#000000') > ratio(c, '#ffffff') ? '#000000' : '#ffffff')
export const base = {
  ink: '#221e30',
  paper: '#f6f3ed',
  accent: '#c8baff',
  secondary: '#f7b68c',
  neutral: '#ddd8cf',
  display: 'Georgia',
  body: 'Arial',
  mark: Array.from({ length: 12 }, (_, i) => {
    let a = (i * Math.PI) / 6,
      f = (r, t) =>
        [50 + r * Math.cos(a + t), 50 + r * Math.sin(a + t)].map((x) => x.toFixed(2)).join(' ')
    return 'M' + f(10, 0) + ' L' + f(48, 0) + ' L' + f(48, 0.32) + ' L' + f(10, 0.32) + ' Z'
  }).join(' '),
}
export function mark(d = base, c = 'currentColor') {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="' +
    c +
    '" aria-label="Brand symbol"><path fill-rule="evenodd" d="' +
    esc(d.mark) +
    '"/></svg>'
  )
}
export function tokens(d) {
  return (
    colors.map((k) => '--' + k + ':' + d[k]).join(';') +
    ';--display:"' +
    d.display +
    '",sans-serif;--body:"' +
    d.body +
    '",sans-serif;--on-accent:' +
    fg(d.accent) +
    ';--on-secondary:' +
    fg(d.secondary)
  )
}
const doc = (title, body, css = '') =>
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
  esc(title) +
  '</title><style>*{box-sizing:border-box}body{margin:0;overflow-wrap:anywhere}' +
  css +
  '</style><body>' +
  body +
  '</body></html>'
export function entries(o) {
  return Object.entries(o)
    .map(([k, v]) => '<article><small>' + label(k) + '</small><p>' + esc(v) + '</p></article>')
    .join('')
}
export function cover(p) {
  let d = p.steps[5] || base
  let color = d.paper
  return (
    '<div class="cover" style="--word-size:' +
    headlineSize(p.steps[2]?.name || p.brief.product, d.display, 18) +
    ';background:' +
    d.ink +
    ';color:' +
    color +
    '"><div>' +
    mark(d, color) +
    '<strong>' +
    esc(p.steps[2]?.name || p.brief.product) +
    '</strong></div><span>' +
    esc(p.steps[4]?.line || 'Identity in development') +
    '</span></div>'
  )
}
export function book(p) {
  let d = p.steps[5] || base
  return (
    '<div class="book" style="' +
    esc(tokens(d)) +
    '">' +
    cover(p) +
    (p.steps[5]
      ? '<div class="swatches">' +
        colors
          .map(
            (k) =>
              '<span style="background:' +
              d[k] +
              ';color:' +
              fg(d[k]) +
              '">' +
              label(k) +
              '<br>' +
              d[k] +
              '</span>',
          )
          .join('') +
        '</div><div class="proof"><div>' +
        mark(d) +
        '</div><div style="font-family:var(--display)">' +
        esc(d.display) +
        '<br>Aa 0123</div><div>' +
        esc(d.body) +
        '<br>Aa 0123</div></div>'
      : '') +
    p.steps
      .map(
        (s, i) =>
          '<section><h2>' +
          String(i + 1).padStart(2, '0') +
          ' &nbsp; ' +
          stages[i][0] +
          '</h2>' +
          (i === 3
            ? '<div class="boards">' +
              [0, 1, 2].map((j) => direction(p, j, esc)).join('') +
              '</div>'
            : '') +
          entries(
            Object.fromEntries(
              Object.entries(s).filter(
                ([k]) => k !== 'mark' && k !== 'illustration' && !k.startsWith('board'),
              ),
            ),
          ) +
          '</section>',
      )
      .join('') +
    '</div>'
  )
}
export const bookCSS =
  directionCSS +
  `.book{font:16px/1.5 var(--body);background:var(--paper);color:var(--ink);overflow-wrap:anywhere}.cover{background:var(--accent);color:var(--on-accent);padding:7%;min-height:310px;display:flex;flex-direction:column;justify-content:space-between;gap:70px}.cover div{container-type:inline-size;display:flex;align-items:center;gap:3%;font:clamp(32px,7vw,112px)/1 var(--display);letter-spacing:-.05em;text-wrap:balance}.cover strong{font-size:min(112px,calc(.8 * var(--word-size)))}.cover svg{width:17%;flex:none}.cover span{font-size:clamp(20px,3vw,48px);letter-spacing:-.035em}.swatches,.proof{display:flex;flex-wrap:wrap}.swatches span{flex:1;min-width:83px;padding:4% 2%;font:12px/1.6 monospace}.proof div{flex:1 1 180px;padding:5%;font-size:clamp(20px,3vw,44px);line-height:1.15}.proof div:first-child{display:grid;place-items:center;background:var(--ink);color:var(--paper);text-align:center}.proof svg{width:80%;max-width:130px}.book section{padding:5% 7%;border-top:1px solid}.book h2{font:700 clamp(24px,4vw,64px)/1.1 var(--display);margin:0 0 6%;letter-spacing:-.035em}.book article{display:grid;grid-template-columns:24% 1fr;gap:4%;break-inside:avoid;margin:1em 0}.book small{font:12px/1.6 monospace;text-transform:uppercase}.book p{margin:0;white-space:pre-line;max-width:70ch}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}.book section{break-before:page}}@media(max-width:540px){.book article{display:block}}`
export function assets(p) {
  let s = p.steps,
    d = s[5],
    name = s[2]?.name || p.brief.product
  let a = {
    'project.json': JSON.stringify(
      { brief: p.brief, steps: s, note: p.note, delivery: p.delivery, agency: p.agency },
      null,
      2,
    ),

    'strategy.md':
      '# ' +
      name +
      '\n' +
      s
        .map(
          (o, i) =>
            '\n## ' +
            stages[i][0] +
            '\n' +
            Object.entries(o)
              .map(([k, v]) => '\n### ' + label(k) + '\n\n' + v + '\n')
              .join(''),
        )
        .join(''),
  }
  if (d) {
    a['tokens.css'] = ':root{' + tokens(d) + '}'
    a['tokens.json'] = JSON.stringify(
      Object.fromEntries(
        [...colors, 'display', 'body'].map((k) => [
          k,
          { value: d[k], type: colors.includes(k) ? 'color' : 'fontFamily' },
        ]),
      ),
      null,
      2,
    )
    for (let c of ['ink', 'paper']) a['symbol-' + c + '.svg'] = mark(d, d[c])
    a['symbol-on-paper.svg'] = mark(d, d.ink).replace(
      '<path',
      '<rect width="100" height="100" fill="' + d.paper + '"/><path',
    )
  }
  if (s[7]) {
    let x = s[7]
    a['art-direction.md'] = Object.entries(s[6])
      .map(([k, v]) => '## ' + label(k) + '\n\n' + v)
      .join('\n\n')
    a['social-copy.txt'] = x.social
    a['launch-email.txt'] = x.subject + '\n\n' + x.email
  }
  return embed({
    ...a,
    ...production(p, tokens),
    ...editions(p),
    ...forma(p),
  })
}
