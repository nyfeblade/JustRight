import { widthEm } from './type.mjs'
import { routeTitle } from './quality.mjs'
import { esc as e, assets, mark, fg } from './design.mjs'
import { rows, teams, ranking, roles, departments, teamNames, task, answer } from './agency.mjs'
import { readBoard } from './core.mjs'

export const tabs = {
  work: 'Workflow',
  research: 'Research',
  pitches: 'Creative pitches',
  lab: 'Identity lab',
  studio: 'Brand board',
  board: 'Canvas',
  layouts: 'Layouts',
  packaging: 'Packaging',
  site: 'Website',
  campaigns: 'Campaigns',
  book: 'Brand book',
  audit: 'Review',
  files: 'Asset library',
  agents: 'Agent handoff',
  handoff: 'Forma handoff',
}
const glyphs = {
  agents: 'M5 15V9a7 7 0 1 1 14 0v6 M4 12H2v6h4v-6H4 M18 12h4v6h-4z M19 18q0 4-7 4',
  home: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  work: 'M4 4h6v6H4z M14 14h6v6h-6z M10 7h7v7 M7 10v7h7',
  research: 'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M15 15l6 6',
  pitches: 'M4 6l8-3l8 3v12l-8 3l-8-3z M4 6l8 3l8-3 M12 9v12',
  lab: 'M12 3l9 9l-9 9l-9-9z M12 3v18 M3 12h18',
  board: 'M3 8V3h5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M8 8h8v8H8z',
  layouts: 'M3 3h18v18H3z M3 9h18 M10 9v12',
  studio: 'M3 4h18v16H3z M8 4v16 M8 11h13',
  packaging: 'M3 8h18v13H3z M3 8l4-5h10l4 5 M12 3v5 M9 13h6',
  site: 'M3 4h18v16H3z M3 9h18 M6 6.5h.1 M9 6.5h.1',
  campaigns: 'M3 9h5l12-5v16L8 15H3z M8 9v6l2 5H6l-1-5',
  book: 'M12 6Q8 3 3 4v15q5-1 9 2q4-3 9-2V4q-5-1-9 2v15',
  audit: 'M20 12a8 8 0 1 1-4-7 M9 11l3 3l9-10',
  files: 'M3 6h7l2 2h9v12H3z M3 11h18',
  handoff: 'M4 7h15l-4-4 M20 17H5l4 4',
  settings:
    'M3 7h6m4 0h8M3 17h11m4 0h3 M13 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0 M18 17a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
  history: 'M4 4v6h6M4 10a8 8 0 1 1 1 7M12 7v6l3 1',
  plus: 'M12 5v14M5 12h14',
  download: 'M12 3v12m-5-5l5 5l5-5M4 16v5h16v-5',
  menu: 'M3 5h18M3 12h18M3 19h18',
}
export function icon(k) {
  return (
    '<svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    glyphs[k] +
    '"/></svg>'
  )
}
export function shell({ brand, page, p, all, provider, btn, title, content }) {
  const home = page === 'home'
  const list = all
    .filter((q) => !q.archived)
    .slice(0, 8)
    .map((q) =>
      btn(
        'open' + all.indexOf(q),
        '<i style="background:' +
          (q.steps[5]?.accent || '#ddd') +
          '"></i><span>' +
          e(q.projectName || q.steps[2]?.name || q.brief.product) +
          '</span>',
        'side',
      ),
    )
    .join('')
  const crumb = home
    ? 'Workspace'
    : e(p.projectName || title()) + ' <span>/</span> ' + (tabs[page] || 'Run')
  const nav = (k, n) =>
    btn(k, icon(k) + '<span>' + n + '</span>', page === k ? 'side here' : 'side')
  return `<div class="app-shell"><div class="rail">
 ${btn('home', mark(brand.d) + '<span style="--word:' + widthEm(brand.name, brand.d.display).toFixed(3) + '">' + e(brand.name) + '</span>', 'logo')}
 <section>${nav('home', 'All projects')}${btn('search', icon('research') + 'Quick find <kbd>⌘ K</kbd>', 'side')}</section>
 ${
   home
     ? '<section><small>Recent projects</small>' +
       list +
       '</section><section><small>Workspace</small>' +
       btn('import', icon('files') + 'Import project', 'side') +
       btn('team', icon('work') + 'Studio team', 'side') +
       '</section>'
     : '<section>' +
       Object.entries(tabs)
         .map(
           ([k, n], i) =>
             ([0, 3, 10].includes(i)
               ? '<small>' + { 0: 'Strategy', 3: 'Design', 10: 'Delivery' }[i] + '</small>'
               : '') + nav(k, n),
         )
         .join('') +
       '</section>'
 }
 <section class="rail-foot">${btn('settings', icon('settings') + '<span>Agents</span><em>' + e(provider) + '</em>', 'side')}<div class="host"><i></i> Local workspace</div></section>
 </div><div class="surface"><div class="toolbar"><div>${btn('menu', icon('menu') + '<span class="sr-only">Navigation</span>', 'mobile-toggle')}<strong>${crumb}</strong></div><div>
 ${home ? btn('new', icon('plus') + 'New project', 'primary') : btn('more', 'Project &nbsp;⌄') + btn('bundle', icon('download') + 'Export', 'primary')}
 </div></div><main>${content}</main></div></div><input type="file" hidden id="import" accept=".json">`
}
const heading = (title, actions = '') =>
  '<div class="row section"><h2>' + title + '</h2><div class="row">' + actions + '</div></div>'
const table = (head, list) =>
  '<div class="scroll-table"><table><thead><tr>' +
  head.map((x) => '<th>' + x + '</th>').join('') +
  '</tr></thead><tbody>' +
  rows(list)
    .map((r) => '<tr>' + r.map((x) => '<td>' + e(x) + '</td>').join('') + '</tr>')
    .join('') +
  '</tbody></table></div>'
export function desk(p, page, btn) {
  const a = p.agency || {},
    m = a.market,
    d = p.steps[5],
    q = a.cycle,
    w = a.web
  const run = (k, label) => btn('commission:' + k, label, 'primary')
  const edit = (k) => btn('amend:' + k, 'Edit')
  const get = (k, label) => btn('get:' + k, label || k)
  const empty = (message) =>
    '<div class="empty-board"><h3>' +
    message +
    '</h3>' +
    btn('direct', 'Build my brand →', 'primary') +
    '</div>'
  if (page === 'research')
    return (
      heading('Research', btn('source', '＋ Add source') + run('market', 'Analyse market')) +
      '<div class="source-list">' +
      (a.sources || [])
        .map((s, i) =>
          btn(
            'source:' + i,
            '<small>Source ' +
              (i + 1) +
              '</small><b>' +
              e(s.title) +
              '</b><span>' +
              e(s.notes.slice(0, 120)) +
              '</span>',
            'source',
          ),
        )
        .join('') +
      '</div>' +
      (m
        ? `<div class="position"><small>MARKET OPPORTUNITY</small><h3>${e(m.gap)}</h3><p>${e(m.references)}</p>${edit('market')}</div>${heading('Competitive landscape', get('alternatives.csv', 'Export CSV'))}${table(['Alternative', 'Reason to choose', 'Opening', 'Evidence'], m.alternatives)}${heading('Customer segments', get('segments.csv', 'Export CSV'))}${table(['Buyer', 'Trigger', 'Friction', 'Objection', 'Evidence'], m.customers)}<div class="spread"><article class="white"><small>CLAIMS & PROOF</small><p>${e(m.claims)}</p></article><article class="white"><small>INTERVIEW GUIDE</small><p>${e(m.interview)}</p></article></div>`
        : empty('Add research notes or run a market analysis from your brief.'))
    )
  if (page === 'pitches') {
    const grades = a.jury && ranking(a.jury),
      proofs = assets(p)
    return (
      heading(
        'Creative pitches',
        btn('compare', 'Directions', '', !p.steps[3]) +
          (p.steps[3]
            ? btn('round', 'New pitch round', 'primary')
            : btn('direct', 'Run studio', 'primary')),
      ) +
      (teams.every((k) => a[k])
        ? `<div class="boards pitches">${teams
            .map((k, i) => {
              let proposal = a[k],
                b = readBoard(proposal.board)
              return (
                '<article class="pitch">' +
                (proofs['proposal-' + k + '.svg']
                  ? '<div class="authored-pitch">' + proofs['proposal-' + k + '.svg'] + '</div>'
                  : '<div style="color:' +
                    b.ink +
                    ';background:' +
                    b.paper +
                    ';font-family:' +
                    b.display +
                    '"><small>' +
                    e(routeTitle(proposal.board, p.steps[2]?.name)) +
                    '</small>' +
                    mark(proposal, b.ink) +
                    '<b>' +
                    e(b.headline) +
                    '</b></div>') +
                '<section><div class="pitch-key">' +
                [b.ink, b.paper, b.accent]
                  .map(
                    (color) =>
                      '<span style="background:' + color + '" title="' + color + '"></span>',
                  )
                  .join('') +
                e(b.display) +
                '</div><small>' +
                e(roles[k][0]) +
                '</small><h3>' +
                (grades ? grades[i] + ' / 100' : 'Unscored') +
                '</h3>' +
                (grades
                  ? rows(a.jury.scores)
                      [i].map(
                        (v, j) =>
                          '<div class="meter"><span>' +
                          ['Evidence', 'Originality', 'Legibility', 'Usefulness'][j] +
                          '</span><meter min="0" max="10" value="' +
                          v +
                          '"></meter>' +
                          v +
                          '</div>',
                      )
                      .join('')
                  : '') +
                '<p>' +
                e(proposal.idea) +
                '</p><details><summary>Risk & trial</summary><p>' +
                e(proposal.risk) +
                ' ' +
                e(proposal.trial) +
                '</p></details>' +
                (p.steps[3]
                  ? btn(
                      'pick' + ['one', 'two', 'three'][i],
                      p.steps[3].pick === ['one', 'two', 'three'][i]
                        ? '✓ Selected'
                        : 'Develop version',
                      '',
                      p.steps[3].pick === ['one', 'two', 'three'][i],
                    )
                  : '') +
                '</section></article>'
              )
            })
            .join(
              '',
            )}</div>${a.jury ? '<div class="white"><small>SELECTION PANEL · 30 / 30 / 20 / 20</small><p>' + e(a.jury.critique) + '</p><p>' + e(a.jury.safeguards) + '</p></div>' : ''}`
        : p.steps[3]
          ? '<div class="empty-board"><h3>Start a separate round with this strategy and name.</h3><p>Compare three independently generated marks and see how the panel ranks each one. Your original stays in the library.</p>' +
            btn('round', 'New pitch round', 'primary') +
            '</div>'
          : empty('Run the full studio from the brief to commission three independent proposals.'))
    )
  }
  if (!d) return empty('Build an identity to unlock this workspace.')
  const f = assets(p)
  if (page === 'handoff' && !f['brand.forma.json'])
    return empty('Have the studio design two mobile screens and a component library for Forma.')
  if (page === 'packaging' && a.packaging && !f['box-proof.svg'])
    return (
      heading('Packaging', btn('layout:box-proof', 'Design a proof')) +
      '<div class="white"><h3>' +
      e(a.packaging.face) +
      '</h3><p>' +
      e(a.packaging.back) +
      '</p><p>' +
      e(a.packaging.insert) +
      '</p></div>' +
      empty('Your packaging copy is ready for composition.')
    )
  if (page === 'handoff')
    return (
      heading('Forma handoff', btn('formaZip', 'Download handoff ↓', 'primary')) +
      `<div class="handoff"><div style="background:${d.secondary};color:${fg(d.secondary)}">${mark(d)}</div><section><small>JUSTRIGHT → FORMA</small><h2>From brand to interface.</h2><p>Carry your brand into a new Forma project. These files contain design data, without the source notes or project history.</p>${[
        ['brand.forma.json', 'Editable two-screen board'],
        ['brand.forma-library.json', 'Components · light & dark'],
        ['brand.tokens.json', 'Design tokens · DTCG'],
        ['brand.play.json', 'Prototype test'],
      ]
        .map(([k, n]) => get(k, n + ' ↓'))
        .join(
          '',
        )}<p>Import the library in Forma’s Library panel. Use a fresh workspace for the board. Run the included Play file to check both links.</p><a target="_blank" rel="noreferrer" href="https://github.com/nyfeblade/forma-studio">Forma Studio ↗</a></section></div>`
    )
  if (page === 'packaging')
    return (
      heading(
        'Packaging',
        a.packaging
          ? edit('packaging') +
              btn('layout:package-insert', 'Design insert') +
              btn('layout:box-sleeve', 'Edit sleeve') +
              run('packaging', 'Revise copy')
          : run('packaging', 'Design packaging'),
      ) +
      (a.packaging
        ? `<div class="handoff"><div>${f['box-proof.svg']}</div><section><small>BOX CONCEPT / 01</small><h2>${e(a.packaging.face)}</h2><p>${e(a.packaging.back)}</p><hr><small>STOCK & FINISH</small><p>${e(a.packaging.finish)}</p><small>PRINT CHECKS</small><p>${e(a.packaging.proof)}</p>${get('print-notes.txt', 'Production notes ↓')}</section></div><div class="wide-art">${f['box-sleeve.svg']}</div><div class="spread"><div class="wide-art">${f['package-insert.svg']}</div><div class="white"><h3>Welcome insert</h3><p>${e(a.packaging.insert)}</p>${get('package-insert.svg', 'Insert ↓')}</div></div>${Object.keys(
            f,
          )
            .filter((n) => /^((package-insert)|(box-back))-\d+\.svg$/.test(n))
            .map((n) => '<div class="wide-art">' + f[n] + '</div>' + get(n, n + ' ↓'))
            .join('')}`
        : empty('Create a box concept and welcome insert.'))
    )
  if (page === 'site' && !p.steps[7]) return empty('Complete Applications to create a website.')
  if (page === 'site')
    return (
      heading(
        'Website',
        w
          ? edit('web') +
              btn('narrow', 'Mobile / wide') +
              (f['website.html']
                ? get('website.html', 'Website ↓')
                : btn('layout:website', 'Compose website')) +
              run('web', 'Revise copy')
          : run('web', 'Design website'),
      ) +
      (f['website.html']
        ? '<div class="actions">' +
          btn('layout:website', 'Edit layout') +
          btn('editapp', 'Edit headlines') +
          '</div><iframe title="Website proof" class="liveproof" sandbox srcdoc="' +
          e(f['website.html']) +
          '"></iframe>'
        : empty('Create a complete website after Applications.'))
    )
  if (page === 'campaigns')
    return (
      heading(
        'Campaigns',
        q
          ? edit('cycle') + get('content-calendar.csv', 'Calendar ↓') + run('cycle', 'New campaign')
          : run('cycle', 'Plan a campaign'),
      ) +
      (q
        ? `<div class="position"><small>FOUR WEEK PLAN</small><h3>${e(q.name)}</h3><p>${e(q.objective)}</p></div><div class="weeks">${rows(
            q.plan,
          )
            .map(
              ([ch, h, post, cta, kpi], i) =>
                `<article class="week"><div>${f['week-' + (i + 1) + '.svg'] || btn('layout:week-' + (i + 1), 'Compose artwork')}</div><section><small>WEEK 0${i + 1} / ${e(ch)}</small><h3>${e(h)}</h3><p>${e(post)}</p><b>${e(cta)}</b><label>Progress<select id="state${i}">${['Planned', 'In progress', 'Ready', 'Published'].map((t) => '<option ' + (t === a.tracker?.[i]?.status ? 'selected' : '') + '>' + t + '</option>').join('')}</select></label><label>${e(kpi)}<input id="result${i}" placeholder="Log results" value="${e(a.tracker?.[i]?.result)}"></label>${get('week-' + (i + 1) + '.svg', 'Creative ↓')}</section></article>`,
            )
            .join(
              '',
            )}</div><div class="actions">${btn('track', 'Save progress', 'primary')}</div><div class="white"><small>EXPERIMENT</small><p>${e(q.experiment)}</p><small>FOLLOW-UP EMAIL</small><h3>${e(q.subject)}</h3><p>${e(q.email)}</p></div>${(a.archive || []).map((c, i) => '<details><summary>' + e(c.name) + '</summary><p>' + e(c.plan) + '</p>' + (c.tracker?.length ? '<p>' + c.tracker.map((t) => e(t.status) + ' · ' + e(t.result)).join('<br>') + '</p>' : '') + btn('restoreCycle:' + i, 'Restore campaign') + '</details>').join('')}`
        : empty('Create a campaign from your brand.'))
    )
  return ''
}
