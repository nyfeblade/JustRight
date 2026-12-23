import { packageArt } from './packaging.mjs'
import { widthEm, headlineSize } from './type.mjs'
import { routeTitle } from './quality.mjs'
import { rows, teams, ranking, cleanAgency } from './agency.mjs'
import { readBoard, ratio } from './core.mjs'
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
    `<text x="${x}" y="${y}" font-family="${font}" font-weight="700" font-size="${Math.min(
      size,
      (w / widthEm(v, font)) * 0.96,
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
    out['selection.json'] = JSON.stringify({ ...a.jury, weightedTotals: ranking(a.jury) }, null, 2)
  for (const k of teams) {
    const r = a[k]
    if (!r) continue
    const b = readBoard(r.board)
    out['proposal-' + k + '.svg'] = svg(
      800,
      960,
      rect(0, 0, 800, 960, b.paper) +
        text(name, 48, 94, 704, 60, b.ink, b.display) +
        rect(48, 132, 92, 8, b.accent) +
        path(r.mark, 150, 164, 500, b.ink) +
        text(b.headline, 48, 815, 704, 66, b.ink, b.display) +
        text(routeTitle(r.board, name), 48, 900, 704, 28, b.ink, b.display),
    )
  }
  if (!d) return out
  const { paper, ink, accent, secondary } = d
  if (a.packaging)
    Object.assign(out, packageArt(a.packaging, d, name, { rect, path, text, svg, esc: e }))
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
          '<title>' +
            e(s[6].alt) +
            '</title>' +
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
    const css = `:root{${tokens(d)}}body{font:clamp(17px,1.5vw,26px)/1.5 var(--body);background:var(--paper);color:var(--ink)}header,main,section,footer{padding:5% 7%}header,header b,nav,main,.features{display:flex;justify-content:space-between;gap:3vw;align-items:center}header{padding-block:2.5%;flex-wrap:wrap}header b{font:bold 1.5em var(--display);letter-spacing:-.05em;gap:.4em}header svg{width:1.4em}a{color:inherit}main>div,aside,article{flex:1;min-width:0}aside{background:var(--secondary)}main>div{container-type:inline-size}h1,h2{text-wrap:balance}p{text-wrap:pretty}article:nth-child(2){border-color:${ratio(paper, accent) >= 3 ? accent : ink}}aside svg{width:100%;height:auto;display:block}h1,h2{font-family:var(--display);line-height:1.065;letter-spacing:-.035em;margin:0}h1{font-size:min(142px,${headlineSize(x.headline, d.display, 11)})}h2{font-size:clamp(34px,4.4vw,88px)}article h2{font-size:1.7em;margin-top:4vh}.features{align-items:start}article,details{border-top:1px solid;padding-block:1em}.cta{display:inline-block;text-decoration:none;padding:.85em 1.45em;background:var(--ink);color:var(--paper);border-radius:4em}#about{background:var(--ink);color:var(--paper)}#about p{max-width:48ch;font-size:1.35em}summary{cursor:pointer;font:bold 1.35em var(--display)}footer{border-top:4px solid var(--accent);background:var(--paper);color:var(--ink)}.poster main{background:var(--ink);color:var(--paper);flex-direction:row-reverse}.poster main .cta{color:var(--ink);background:var(--paper)}.poster .cta{border-radius:0}.poster aside{border-radius:2%;overflow:hidden}.editorial main{flex-direction:column;text-align:center}.editorial main p{max-width:52ch;margin:1.5em auto}.editorial aside{max-width:52vw}.editorial header{border-bottom:1px solid}.editorial main>div{width:100%}.editorial h1{font-size:min(166px,${headlineSize(x.headline, d.display, 9)})}@media(max-width:680px){main,.features,.poster main{display:block}aside,.editorial aside{margin:2em auto;max-width:100%}main{padding-block:12%}header{padding-block:5%}h1,.editorial h1{font-size:${headlineSize(x.headline, d.display, 11.4)}}}`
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
      const bg = [paper, ink, paper, ink][i],
        c = bg === paper ? ink : paper
      const symbol = path(d.mark, 155, 228, 770, c)
      out['week-' + (i + 1) + '.svg'] = svg(
        1080,
        1350,
        rect(0, 0, 1080, 1350, bg) +
          rect(60, 173, 100, 9, ratio(bg, accent) >= 3 ? accent : c) +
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
