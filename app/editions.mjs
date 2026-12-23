import { rows, teams, ranking, cleanAgency } from './agency.mjs'
import { readBoard } from './core.mjs'
const csv = (items) =>
  items
    .map((row) =>
      row
        .map((v) => '"' + (/^[\s]*[=+@-]/.test(v) ? "'" : '') + v.replaceAll('"', '""') + '"')
        .join(','),
    )
    .join('\r\n')
export function editions(p, tools) {
  const { esc: e, fg, mark, doc, tokens } = tools,
    a = cleanAgency(p.agency),
    out = {},
    s = p.steps,
    d = s[5]
  const name = s[2]?.name || p.brief.product
  const svg = (w, h, content) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${content}</svg>`
  const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
  const path = (v, x, y, w, c) =>
    `<path d="${v}" fill-rule="evenodd" transform="translate(${x} ${y}) scale(${w / 100})" fill="${c}"/>`
  const text = (v, x, y, w, size, c, font = d?.display) =>
    `<text x="${x}" y="${y}" font-family="${font}" font-weight="bold" font-size="${Math.min(
      size,
      w /
        Math.max(
          1,
          [...v].reduce((n, k) => n + (/[a-z0-9 ]/.test(k) ? 0.68 : 1.05), 0),
        ),
    )}" fill="${c}" letter-spacing="-.03em">${e(v)}</text>`
  if (a.market) {
    out['alternatives.csv'] = csv([
      ['Alternative', 'Reason', 'Weakness', 'Evidence'],
      ...rows(a.market.alternatives),
    ])
    out['segments.csv'] = csv([
      ['Buyer', 'Trigger', 'Friction', 'Objection', 'Evidence'],
      ...rows(a.market.customers),
    ])
    out['research.md'] = Object.entries(a.market)
      .map(([k, v]) => '## ' + k + '\n\n' + v)
      .join('\n\n')
  }
  if (a.jury)
    out['selection.json'] = JSON.stringify({ scores: ranking(a.jury), ...a.jury }, null, 2)
  for (const k of teams) {
    const r = a[k]
    if (!r) continue
    const b = readBoard(r.board)
    out['proposal-' + k + '.svg'] = svg(
      800,
      960,
      rect(0, 0, 800, 960, b.paper) +
        text(name, 48, 94, 704, 60, b.ink, b.display) +
        path(r.mark, 150, 164, 500, b.accent) +
        text(b.headline, 48, 815, 704, 66, b.ink, b.display) +
        text(b.title, 48, 900, 704, 28, b.ink, b.display),
    )
  }
  if (!d) return out
  const { paper, ink, accent, secondary } = d
  if (a.packaging) {
    const q = a.packaging
    const front =
      rect(0, 0, 660, 880, secondary) +
      text(name, 46, 126, 568, 96, fg(secondary)) +
      path(d.mark, 122, 224, 416, fg(secondary)) +
      text(q.face, 46, 816, 568, 44, fg(secondary))
    const spine =
      rect(0, 0, 188, 880, accent) +
      `<g transform="translate(66,53) rotate(90)">${text(q.side, 0, 0, 774, 52, fg(accent))}</g>`
    const back =
      rect(0, 0, 660, 880, paper) +
      path(d.mark, 46, 52, 112, ink) +
      text(name, 45, 322, 564, 50, ink) +
      (q.back.match(/.{1,31}(?:\s|$)|.{1,31}/gu) || [])
        .slice(0, 11)
        .map((v, i) => text(v, 45, 407 + 39 * i, 564, 28, ink, d.body))
        .join('')
    out['box-front.svg'] = svg(660, 880, front)
    out['box-sleeve.svg'] = svg(
      1696,
      880,
      front +
        `<g transform="translate(660 0)">${spine}</g><g transform="translate(848 0)">${back}</g><g transform="translate(1508 0)">${spine}</g>`,
    )
    out['box-proof.svg'] = svg(
      1100,
      1200,
      rect(0, 0, 1100, 1200, paper) +
        `<ellipse cx="559" cy="1090" rx="414" ry="60" fill="${ink}" opacity=".12"/><g transform="matrix(1 .13 0 1 125 148)">${front}</g><g transform="matrix(1 -.48 0 1 785 233.8)">${spine}</g><path fill="${ink}" d="M125 148 L313 57.76 L973 143.56 L785 233.8Z"/>`,
    )
    out['package-insert.svg'] = svg(
      1040,
      700,
      rect(0, 0, 1040, 700, ink) +
        path(d.mark, 70, 55, 130, paper) +
        (q.insert.match(/.{1,24}(?:\s|$)|.{1,24}/gu) || [])
          .slice(0, 6)
          .map((v, i) => text(v, 70, 267 + i * 57, 900, 50, paper))
          .join('') +
        text(name, 70, 645, 900, 42, paper),
    )
    out['print-notes.txt'] = [
      q.face,
      q.side,
      q.back,
      q.insert,
      q.finish,
      q.proof,
      'Concept artwork only. Confirm measurements, bleed, folds, stock and any required declarations before production.',
    ].join('\n\n')
  }
  if (a.web && s[7]) {
    const v = a.web,
      x = s[7],
      headline = e(x.headline),
      uri = /^https:\/\/[^\s]+$/.test(p.brief.destination || '') ? e(p.brief.destination) : '#about'
    const features = [x.featureOne, x.featureTwo, x.featureThree]
      .filter(Boolean)
      .map((t) => t.split('|'))
    const cta = `<a class="cta" href="${uri}">${e(x.cta)} ↗</a>`
    const art = s[6]?.illustration
      ? svg(
          800,
          800,
          rect(0, 0, 800, 800, secondary) +
            s[6].illustration
              .split('|')
              .map((v, i) => path(v, 40, 40, 720, [ink, accent, paper][i]))
              .join(''),
        )
      : mark(d)
    const html = `<body class="${v.layout}"><header><b>${mark(d)}${e(name)}</b><nav><a href="#about">About</a><a href="#faq">FAQ</a></nav></header>
 <main><div><h1>${headline}</h1><p>${e(x.intro)}</p>${cta}</div><aside>${art}</aside></main>
 <section class="features">${features.map(([h, t], i) => `<article>0${i + 1}<h2>${e(h)}</h2><p>${e(t)}</p></article>`).join('')}</section>
 <section id="about"><h2>${e(s[4].line)}</h2><p>${e(v.about)}</p></section>
 <section id="faq">${rows(v.faq)
   .map(([q, t]) => `<details><summary>${e(q)}</summary><p>${e(t)}</p></details>`)
   .join('')}</section>
 <footer><h2>${e(v.signup)}</h2><p>${e(v.success)}</p>${cta}</footer></body>`
    const css = `:root{${tokens(d)}}body{font:clamp(17px,1.5vw,26px)/1.5 var(--body);background:var(--paper);color:var(--ink)}header,main,section,footer{padding:5% 7%}header,header b,nav,main,.features{display:flex;justify-content:space-between;gap:3vw;align-items:center}header{padding-block:2.5%;flex-wrap:wrap}header b{font:bold 1.5em var(--display);letter-spacing:-.05em;gap:.4em}header svg{width:1.4em}a{color:inherit}main>div,aside,article{flex:1;min-width:0}aside{background:var(--secondary)}aside svg{width:100%;height:auto;display:block}h1,h2{font-family:var(--display);line-height:.98;letter-spacing:-.055em;margin:0}h1{font-size:clamp(50px,6.5vw,142px)}h2{font-size:clamp(34px,4.4vw,88px)}article h2{font-size:1.7em;margin-top:4vh}.features{align-items:start}article,details{border-top:1px solid;padding-block:1em}.cta{display:inline-block;text-decoration:none;padding:.85em 1.45em;background:var(--ink);color:var(--paper);border-radius:4em}#about{background:var(--ink);color:var(--paper)}#about p{max-width:48ch;font-size:1.35em}summary{cursor:pointer;font:bold 1.35em var(--display)}footer{background:var(--secondary);color:var(--on-secondary)}.poster main{background:var(--accent);color:var(--on-accent);flex-direction:row-reverse}.poster .cta{border-radius:0}.poster aside{border-radius:50%;overflow:hidden}.editorial main{flex-direction:column;text-align:center}.editorial main p{max-width:52ch;margin:1.5em auto}.editorial aside{max-width:52vw;transform:rotate(-3deg)}.editorial header{border-bottom:1px solid}.editorial h1{font-size:clamp(58px,9vw,182px)}@media(max-width:680px){main,.features,.poster main{display:block}aside,.editorial aside{margin:2em auto;max-width:100%}main{padding-block:12%}header{padding-block:5%}h1,.editorial h1{font-size:13vw}}`
    out['website.html'] = doc(name, '', css)
      .replace('<body></body>', html)
      .replace('<title>', `<meta name="description" content="${e(v.seo)}"><title>`)
  }
  if (a.cycle) {
    const q = a.cycle
    out['content-calendar.csv'] = csv([
      ['Week', 'Channel', 'Headline', 'Post', 'Action', 'KPI', 'Status', 'Result'],
      ...rows(q.plan).map((r, i) => [
        String(i + 1),
        ...r,
        a.tracker?.[i]?.status || 'Planned',
        a.tracker?.[i]?.result || '',
      ]),
    ])
    out['follow-up.txt'] = q.subject + '\n\n' + q.email
    out['campaign-plan.md'] = '# ' + q.name + '\n\n' + q.objective + '\n\n' + q.experiment
    rows(q.plan).forEach(([channel, h, post, cta], i) => {
      const bg = [secondary, ink, paper, accent][i],
        c = fg(bg)
      const symbol =
        i === 1
          ? Array.from({ length: 9 }, (_, j) =>
              path(d.mark, 92 + 308 * (j % 3), 215 + Math.floor(j / 3) * 285, 236, c),
            ).join('')
          : path(d.mark, 155, 228, 770, c)
      out['week-' + (i + 1) + '.svg'] = svg(
        1080,
        1350,
        rect(0, 0, 1080, 1350, bg) +
          text(name, 60, 135, 960, 84, c) +
          symbol +
          text(h, 60, 1140, 960, 80, c) +
          text(cta, 60, 1260, 960, 52, c, d.body),
      )
      out['week-' + (i + 1) + '.txt'] = [channel, h, post, cta].join('\n\n')
    })
    if (a.archive?.length) out['campaign-archive.json'] = JSON.stringify(a.archive, null, 2)
  }
  return out
}
