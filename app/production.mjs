import { ratio, boards, readBoard } from './core.mjs'
import { inspect } from './quality.mjs'
import { sculpture } from './visual.mjs'

const split = (s) => s.split('|').map((x) => x.trim())
const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`
const rect = (w, h, c) => `<rect width="${w}" height="${h}" fill="${c}"/>`
function fitted(x, y, text, max, width, font, color, bold = false) {
  const size = Math.min(
    max,
    width /
      Math.max(
        1,
        Array.from(text).reduce(
          (n, c) =>
            n +
            (/[ il.,!]/.test(c)
              ? 0.36
              : /[a-z0-9]/.test(c) && font !== 'Courier New'
                ? 0.67
                : 1.06),
          0,
        ),
      ),
  )
  return `<text x="${x}" y="${y}" fill="${color}" font-family="${font}" font-weight="${bold ? 700 : 400}" font-size="${size}" letter-spacing="-.032em">${text}</text>`
}
export function production(p, { esc, fg, doc, tokens, mark }) {
  const s = p.steps,
    d = s[5],
    out = {}
  if (!d) return out
  const name = esc(s[2].name),
    line = esc(s[4].line),
    x = s[7],
    route = readBoard(s[3][boards[['one', 'two', 'three'].indexOf(s[3].pick)]])
  const { ink, paper, accent, secondary, display, body } = d
  const stamp = (x, y, size, color) =>
    `<path transform="translate(${x} ${y}) scale(${size / 100})" fill="${color}" d="${d.mark}" fill-rule="evenodd"/>`
  const contrast = (bg, want) => (ratio(bg, want) >= 4.5 ? want : fg(bg))
  const tint = contrast(secondary, ink),
    high = contrast(ink, accent)
  const theme =
    ':root{' +
    tokens(d) +
    '}body{background:var(--paper);color:var(--ink);font:18px/1.5 var(--body)}h1,h2,h3,p{margin:0}h1,h2,h3{font-family:var(--display);letter-spacing:-.045em;line-height:1.02}svg{display:block;max-width:100%;height:auto}small{font:12px/1.4 monospace;letter-spacing:.1em;text-transform:uppercase}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}'
  out['app-icon.svg'] = svg(
    512,
    512,
    `<rect width="512" height="512" rx="110" fill="${accent}"/>` + stamp(91, 91, 330, fg(accent)),
  )
  out['avatar.svg'] = svg(800, 800, rect(800, 800, ink) + stamp(160, 160, 480, high))
  out['wordmark.svg'] = svg(1024, 260, fitted(18, 193, name, 205, 980, display, ink, true))
  out['lockup-inverse.svg'] = svg(
    1200,
    240,
    rect(1200, 240, ink) +
      stamp(45, 38, 164, high) +
      fitted(252, 169, name, 140, 895, display, paper, true),
  )
  const row = Array.from({ length: 35 }, (_, i) => {
    let x = i % 7,
      y = Math.floor(i / 7)
    return stamp(x * 200 - 55 + (y % 2) * 100, y * 200 - 50, 160, (x + y) % 3 ? ink : accent)
  }).join('')
  out['repeat.svg'] = svg(1200, 800, rect(1200, 800, secondary) + row)
  out['card-front.svg'] = svg(
    1050,
    600,
    rect(1050, 600, ink) +
      stamp(70, 68, 180, high) +
      fitted(68, 446, name, 130, 910, display, paper, true) +
      fitted(72, 524, line, 44, 900, body, paper),
  )
  out['card-back.svg'] = svg(1050, 600, rect(1050, 600, secondary) + row)
  out['letterhead.svg'] = svg(
    1240,
    1754,
    rect(1240, 1754, paper) +
      stamp(82, 80, 78, ink) +
      fitted(187, 143, name, 65, 715, display, ink, true) +
      `<path stroke="${ink}" stroke-width="2" d="M82 216H1158M82 1570H1158"/>` +
      fitted(82, 1640, line, 34, 1076, body, ink),
  )
  out['motion.html'] = doc(
    name + ' · Motion',
    `<main>${mark(d)}<h1>${name}</h1></main>`,
    theme +
      `body{display:grid;place-items:center;min-height:100svh;background:${secondary};color:${tint}}main{text-align:center;padding:7%}svg{margin:auto;width:26vmin}h1{margin-top:3vh;font-size:clamp(42px,9vw,130px)}@media(prefers-reduced-motion:no-preference){svg{animation:settle .75s cubic-bezier(.2,.8,.3,1) both}h1{animation:rise .6s .35s both}}@keyframes settle{from{transform:rotate(-28deg) scale(.68);opacity:0}70%{transform:rotate(5deg) scale(1.06)}}@keyframes rise{from{transform:translateY(25px);opacity:0}}`,
  )
  const layers = s[6]?.illustration
  if (layers)
    out['illustration.svg'] = svg(
      1000,
      1000,
      rect(1000, 1000, secondary) +
        `<title>${esc(s[6].alt)}</title><g transform="translate(80 80) scale(8.4)">` +
        split(layers)
          .map((v, i) => `<path d="${v}" fill="${[ink, accent, paper][i]}" fill-rule="evenodd"/>`)
          .join('') +
        '</g>',
    )
  const art = out['illustration.svg'] || sculpture(d)
  const circle = route.motif === 'Orbit' || route.motif === 'Bloom'
  const square = route.motif === 'Stack' || route.motif === 'Grid'
  const radius = circle ? '100px' : square ? '0' : '18px'
  const btnStyle = `display:inline-block;background:${ink};color:${paper};border-radius:${radius};font:600 16px "${body}";padding:16px 24px;text-decoration:none`
  out['components.html'] = doc(
    name + ' · UI system',
    `<main><small>${name} / 01</small><h1>${line}</h1><div class="palette">${['ink', 'paper', 'accent', 'secondary', 'neutral'].map((k) => `<section style="background:${d[k]};color:${fg(d[k])}">${k}<br>${d[k]}</section>`).join('')}</div><h2>${display} &nbsp; Aa 0123</h2><p>${body} &nbsp; ${esc(s[4].pitch)}</p><article><small>01 / 03</small><h2>${esc(x?.headline || s[4].line)}</h2><p>${esc(x?.intro || s[1].promise)}</p><button>${esc(x?.cta || name)}</button> <button disabled>${esc(x?.cta || name)}</button></article><details><summary>Spacing, type and icons</summary><p>${esc(d.type)}</p><p>${esc(d.layout)}</p></details></main>`,
    theme +
      `main{max-width:1000px;margin:auto;padding:6%}h1{font-size:clamp(54px,8vw,120px);margin:32px 0}h2{font-size:36px}.palette{display:flex;flex-wrap:wrap;margin:42px 0}.palette section{flex:1;padding:32px 15px;font:14px monospace}article{padding:6%;border:1px solid;border-radius:${circle ? '40px' : radius};margin:32px 0}p,h2{margin:20px 0}button{${btnStyle};border:none;margin:4px 0}button:disabled{opacity:.4}button:hover:enabled{box-shadow:0 0 0 3px ${accent}}details{white-space:pre-line}`,
  )
  const report = inspect(p)
  out['quality.json'] = JSON.stringify(
    { checks: report, review: s[9], delivery: p.delivery },
    null,
    2,
  )
  if (!x) return out
  const features = ['featureOne', 'featureTwo', 'featureThree'].every((k) => x[k])
    ? ['featureOne', 'featureTwo', 'featureThree'].map((k) => split(x[k]))
    : x.sections.split(/\n\s*\n/).map((t) => [t.split('\n')[0], t.split('\n').slice(1).join(' ')])
  const headline = esc(x.headline),
    intro = esc(x.intro),
    cta = esc(x.cta)
  const url = /^https:\/\/[^\s]+$/.test(p.brief.destination || '')
    ? esc(p.brief.destination)
    : '#details'
  out['landing.html'] = doc(
    name,
    `<header>${mark(d)} ${name}</header><main><div><h1>${headline}</h1><p>${intro}</p><a href="${url}">${cta}</a></div><aside>${art}</aside></main><section id="details">${features.map(([h, t], i) => `<article><small>0${i + 1}</small><h2>${esc(h)}</h2><p>${esc(t)}</p></article>`).join('')}</section><footer>${line}</footer>`,
    theme +
      `header,main,section,footer{padding:4vw 7vw}header{font:bold 32px var(--display);display:flex;gap:14px;align-items:center;letter-spacing:-.04em}header svg{width:44px}main{display:grid;grid-template-columns:1.05fr 1fr;gap:6%;align-items:center}h1{font-size:clamp(46px,6.2vw,125px)}p{margin:24px 0;max-width:52ch}aside{background:var(--secondary);overflow:hidden;border-radius:${circle ? '50%' : radius};${square ? 'order:-1' : ''}}aside svg{width:100%}a{${btnStyle}}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:4vw}article{padding:24px 0;border-top:2px solid}h2{margin-top:20px;font-size:clamp(28px,2.4vw,48px)}footer{background:${ink};color:${paper};font:clamp(32px,5vw,82px) var(--display);letter-spacing:-.04em}@media(max-width:720px){main{display:block}aside{margin-top:45px}header{margin-bottom:30px}section{display:block}}`,
  )
  const headlines = x.campaign ? split(x.campaign) : [x.headline, s[4].line, s[1].promise]
  const campaign = (title, i, width, height) => {
    let [bg, f] = [
      [ink, paper],
      [secondary, tint],
      [accent, fg(accent)],
    ][i]
    let panel = width * 0.78
    if (i === 1) {
      const layers = s[6]?.illustration
      const art = layers
        ? '<g transform="translate(54 254) scale(9.7)">' +
          split(layers)
            .map(
              (path, j) =>
                `<path fill="${[ink, accent, paper][j]}" fill-rule="evenodd" d="${path}"/>`,
            )
            .join('') +
          '</g>'
        : stamp(150, 320, 780, ink)
      return svg(
        width,
        height,
        rect(width, height, bg) +
          fitted(66, 132, esc(title), 96, width - 140, display, f, true) +
          art +
          stamp(66, height - 143, 78, f) +
          fitted(170, height - 80, name, 78, width - 250, display, f, true),
      )
    }
    if (i === 2) {
      const words = title.split(/\s+/)
      const lines =
        words.length < 4
          ? words
          : [
              words.slice(0, Math.ceil(words.length / 3)).join(' '),
              words.slice(Math.ceil(words.length / 3), Math.ceil((words.length * 2) / 3)).join(' '),
              words.slice(Math.ceil((words.length * 2) / 3)).join(' '),
            ]
      const band = Array.from({ length: 5 }, (_, n) => stamp(n * 260 - 140, 794, 230, f)).join('')
      return svg(
        width,
        height,
        rect(width, height, bg) +
          lines
            .map((part, j) =>
              fitted(64, 206 + j * 190, esc(part), 178, width - 126, display, f, true),
            )
            .join('') +
          band +
          fitted(66, 1306, name, 73, width - 145, display, f, true) +
          fitted(67, 1378, cta, 40, width - 145, body, f),
      )
    }
    return svg(
      width,
      height,
      rect(width, height, bg) +
        fitted(72, 150, name, 70, width - 144, display, f, true) +
        stamp((width - panel) / 2, (height - panel) / 2 - 40, panel, i === 0 ? high : f) +
        fitted(72, height - 140, esc(title), 94, width - 148, display, f, true) +
        fitted(72, height - 60, cta, 40, width - 140, body, f),
    )
  }
  headlines.forEach((t, i) => (out['campaign-0' + (i + 1) + '.svg'] = campaign(t, i, 1080, 1440)))
  out['story.svg'] = campaign(headlines[0], 0, 1080, 1920)
  out['profile-banner.svg'] = svg(
    1500,
    500,
    rect(1500, 500, secondary) +
      stamp(1100, 85, 330, tint) +
      fitted(120, 248, name, 126, 900, display, tint, true) +
      fitted(124, 370, line, 65, 880, body, tint),
  )
  out['launch-email.html'] = doc(
    x.subject,
    `<table width="100%" role="presentation" style="background:${paper};color:${ink};padding:5%;font:17px/1.55 ${body}"><tr><td><table align="center" width="100%" style="max-width:590px" role="presentation"><tr><td style="font:bold 27px ${display};padding:18px 0">${name}</td></tr><tr><td style="background:${secondary};color:${tint};padding:8%;font:bold 38px/1.03 ${display}">${headline}</td></tr><tr><td style="padding:34px 0">${esc(x.email).replaceAll('\n', '<br>')}</td></tr><tr><td>${url === '#details' ? '' : `<a style="${btnStyle}" href="${url}">${cta}</a>`}</td></tr></table></td></tr></table>`,
  )
  const deck = [
    [s[2].name, s[4].line],
    [s[1].promise, s[4].pitch],
    [x.headline, x.intro],
    ...features,
    [x.cta, s[4].line],
  ]
  out['presentation.html'] = doc(
    name,
    `<main>${deck.map(([h, t], i) => `<section><small>${name} &nbsp; / &nbsp; 0${i + 1}</small><div><h1>${esc(h)}</h1><p>${esc(t)}</p></div><aside>${i === 2 ? art : mark(d)}</aside></section>`).join('')}</main>`,
    theme +
      `html{scroll-snap-type:y proximity}section{min-height:100svh;scroll-snap-align:start;position:relative;padding:7%;display:grid;grid-template-columns:2.4fr 1fr;gap:6%;align-items:center}section:nth-child(3n+1){background:${secondary};color:${tint}}section:nth-child(3n+2){background:${ink};color:${paper}}section small{position:absolute;top:5%;left:7%}h1{font-size:clamp(42px,6vw,125px)}p{font-size:clamp(20px,2vw,38px);margin-top:24px}aside svg{width:100%}@media(max-width:650px){section{grid-template-columns:1fr;padding-top:16vh}aside{width:42%}}@page{size:landscape;margin:0}@media print{section{min-height:98vh;break-after:page}section:last-child{break-after:auto}}`,
  )
  if (x.onboarding)
    out['welcome.html'] = doc(
      name,
      `<header>${mark(d)}${name}</header><main>${split(x.onboarding)
        .map((t, i) => `<section><small>0${i + 1} / 03</small><h2>${esc(t)}</h2></section>`)
        .join('')}</main><footer>${line}</footer>`,
      theme +
        `body{padding:6%}header{display:flex;gap:12px;align-items:center;font:bold 30px var(--display)}header svg{width:50px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px;margin:8vh 0}section{padding:36px 24px;min-height:42vh;background:${secondary};color:${tint};border-radius:20px}section:nth-child(2){background:${ink};color:${paper}}h2{font-size:clamp(28px,3vw,52px);margin-top:80px}footer{font:32px var(--display)}`,
    )
  if (s[8]?.schedule) {
    const rows = s[8].schedule.split('\n').map(split)
    out['launch.csv'] = [['Day', 'Owner', 'Channel', 'Deliverable', 'Success signal'], ...rows]
      .map((row) =>
        row
          .map((v) => '"' + (/^[=+@\-]/.test(v) ? "'" : '') + v.replaceAll('"', '""') + '"')
          .join(','),
      )
      .join('\r\n')
  }
  return out
}
