import { layouts, agentDesk, library, liveBoard, teamGrid } from './layouts.mjs'
import { batches, source } from './briefs.mjs'
const libraryState = {
  query: '',
  filter: 'all',
  sort: 'Recent',
  list: localStorage.brandView === 'list',
  runs: {},
}
let activeCanvas
import { typeCSS } from './type.mjs'
import { shell, desk, tabs, icon } from './desk.mjs'
import { designer } from './editor.mjs'
import { teamNames, departments, roles, remaining, cleanPart, answer, task } from './agency.mjs'
const routing = [
  ...stages,
  ...teamNames.map((n) => [n]),
  ...Object.values(batches).map(([role]) => [role]),
  ['Layout critic'],
]
import { artboard, showcase, checks, jobView, png } from './workspace.mjs'
let job,
  jobTimer,
  activeProof = 'landing.html'
import {
  stages,
  prompt,
  parse,
  validate,
  colors,
  fonts,
  ratio,
  readBoard,
  boards,
} from './core.mjs'
import {
  assets,
  mark,
  book,
  bookCSS,
  base,
  esc,
  label,
  entries,
  cover,
  tokens,
  fg,
} from './design.mjs'
import { direction } from './visual.mjs'
let studio,
  seeds,
  config,
  brand,
  connections = {}
function setBrand(q) {
  let d = validate(5, q.steps[5])
  brand = {
    name: q.steps[2].name,
    line: q.steps[4].line,
    intro: q.steps[7]?.intro || q.steps[4].pitch,
    d,
  }
  document.title = brand.name + ' — Brand Studio'
  let fav = $('link[rel=icon]')
  fav.href = 'data:image/svg+xml,' + encodeURIComponent(mark(d, d.ink))
  for (let k of colors) document.documentElement.style.setProperty('--studio-' + k, d[k])
  document.documentElement.style.setProperty(
    '--studio-fg',
    ratio(d.ink, d.secondary) >= 4.5 ? d.ink : fg(d.secondary),
  )
  document.documentElement.style.setProperty(
    '--studio-mark',
    ratio(d.ink, '#f5f4f0') >= 3 ? d.ink : d.paper,
  )
  document.documentElement.style.setProperty('--studio-display', '"' + d.display + '",sans-serif')
  document.documentElement.style.setProperty('--studio-body', '"' + d.body + '",sans-serif')
}
async function start() {
  try {
    ;({ studio, seeds, config, connections = {} } = await api('studio'))
    try {
      setBrand(JSON.parse(localStorage.studioTheme))
    } catch {
      setBrand(studio)
    }
    await refresh()
    await route()
  } catch (err) {
    root.textContent =
      'The studio could not start. ' + err.message + ' — Restart the server, then reload.'
  }
}
const $ = (s) => document.querySelector(s),
  root = $('#root'),
  dialog = $('dialog')
document.head.appendChild(document.createElement('style')).textContent = typeCSS() + bookCSS
let all = [],
  p,
  page = 'home',
  index = 0,
  busy = false,
  controller,
  timer,
  raw = '',
  notice = '',
  provider = localStorage.brandStudioProvider || 'Codex',
  model = '',
  key = '',
  routes = {},
  draft
const choices = [
  'Codex',
  'Claude Code',
  'OpenAI',
  'Anthropic',
  'Gemini',
  'OpenRouter',
  'Custom',
  'Agent bridge',
  'Manual',
]
const select = (arr, val) =>
  arr.map((x) => '<option ' + (x === val ? 'selected' : '') + '>' + esc(x) + '</option>').join('')
const btn = (a, t, c = '', dis = false) =>
  '<button data-a="' + a + '" class="' + c + '" ' + (dis ? 'disabled' : '') + '>' + t + '</button>'
const input = (k, v = '', type = 'text') =>
  '<input id="' + k + '" type="' + type + '" value="' + esc(v) + '">'
const title = () => p.steps[2]?.name || p.brief.product
function toast(t) {
  $('#toast').textContent = t
  clearTimeout(timer)
  timer = setTimeout(() => ($('#toast').textContent = ''), 5000)
}
async function api(url, data = {}, signal) {
  let r = await fetch('/' + url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  })
  let b = await r.json()
  if (!r.ok) throw Error(b.error)
  return b.data
}
async function refresh() {
  all = await api('projects')
  libraryState.runs = await api('jobs').catch(async () =>
    Object.fromEntries(
      await Promise.all(all.map(async (q) => [q.id, await api('jobs/status', { id: q.id })])),
    ),
  )
  if (p) p = all.find((x) => x.id === p.id)
}
async function save(changes) {
  p = await api('save', { ...p, ...changes })
  all = [p, ...all.filter((x) => x.id !== p.id)]
}
async function route() {
  let [id, dest, j] = location.hash.slice(1).split('/')
  const match = all.find((x) => x.id === id)
  if (!match || !(Object.hasOwn(tabs, dest) || dest === 'running')) return go('home', 0, true)
  p = match
  if (dest === 'running') {
    job = await api('jobs/status', { id })
    if (job.status === 'running') return monitor()
    dest = 'studio'
  }
  go(dest, Math.max(0, Math.min(Math.floor(Number(j)) || 0, p.steps.length, 9)), true)
}
addEventListener('popstate', () => {
  if (dialog.open) dialog.close()
  if (!busy) route()
})
function go(dest, i, restore = false) {
  clearTimeout(jobTimer)
  page = dest
  index = Math.min(i ?? p?.steps.length ?? 0, 9)
  const hash = page === 'home' ? '#home' : '#' + p.id + '/' + page + '/' + index
  if (location.hash !== hash) history[restore ? 'replaceState' : 'pushState'](null, '', hash)
  raw = notice = ''
  draft = null
  render()
  window.scrollTo(0, 0)
}
function modal(html) {
  dialog.innerHTML = btn('close', '×', 'close') + html
  dialog.showModal()
}
const names = {
  product: 'Product or working name',
  description: 'What does it do? What makes it different?',
  fixedName: 'Name to keep · optional',
  destination: 'Primary link · optional HTTPS address',
  audience: 'Who buys it and when?',
  evidence: 'Evidence, customer quotes and source notes',
  constraints: 'Fixed name, market, budget, deadlines and creative boundaries',
}
let briefDraft = {}
function brief(edit = false) {
  const data = edit ? p.brief : briefDraft
  const field = (k, placeholder = '') =>
    `<label for="${k}">${names[k]}${k === 'product' ? ' *' : ''}</label>` +
    (['product', 'fixedName', 'destination'].includes(k)
      ? input(k, data[k] || '')
      : `<textarea id="${k}" rows="${k === 'description' ? 4 : 2}" placeholder="${esc(placeholder)}">${esc(data[k] || '')}</textarea>`)
  modal(`<div class="brief-editor">
 <small>${edit ? 'PROJECT SETTINGS' : 'NEW PROJECT'}</small><h2>${edit ? 'Edit the brief' : 'What are you building?'}</h2>
 <p>${edit ? 'Updates guide future runs. Existing designs stay in place.' : 'Describe your product in your own words. The full studio explores three directions and develops one into a complete identity.'}</p>
 ${field('product')}${field('description', 'What can someone do with it? What would they use instead?')}
 ${field('audience', 'Who is this for and what do they care about?')}
 <label class="web-check"><input type="checkbox" id="keep-name" ${data.fixedName && data.fixedName === data.product ? 'checked' : ''}>Keep the working name</label>
 <details ${edit || data.fixedName || data.evidence || data.constraints || data.destination ? 'open' : ''}><summary>Requirements, source notes & links</summary>
 ${field('fixedName')}${field('destination')}${field('constraints', 'Things to include or avoid, budget, launch date or region')}${field('evidence', 'Facts and quotations the team can use')}
 <label>Append notes (.txt or .md)<input type="file" id="notes" accept=".txt,.md"></label></details>
 <div class="brief-footer">${edit ? btn('update', 'Save brief', 'primary') : btn('create', 'Save as draft') + btn('launch', 'Choose workflow →', 'primary')}</div>
 </div>`)
  const remember = () => {
    if ($('#keep-name').checked) $('#fixedName').value = $('#product').value
    $('#fixedName').readOnly = $('#keep-name').checked
    if (!edit) briefDraft = Object.fromEntries(Object.keys(names).map((k) => [k, $('#' + k).value]))
  }
  $('#keep-name').onchange = () => {
    if (!$('#keep-name').checked) $('#fixedName').value = ''
    remember()
  }
  $('.brief-editor').oninput = remember
  $('.brief-editor').onkeydown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      dialog.querySelector(edit ? '[data-a=update]' : '[data-a=launch]').click()
    }
  }
  $('#product').focus()
  remember()
  $('#notes').onchange = async (e) => {
    const f = e.target.files[0]
    if (!f) return
    if (f.size > 80000) {
      e.target.insertAdjacentHTML(
        'afterend',
        '<span class="warn">Choose a text file smaller than 80 KB.</span>',
      )
      return
    }
    $('#evidence').value += '\n' + (await f.text())
    remember()
  }
}
function settings() {
  modal(
    '<small>CONNECTIONS</small><h2>Agent setup</h2><label>Default agent<select id="provider">' +
      select(choices, provider) +
      '</select></label><div class="provider-info" role="status"></div><label id="model-field">Model ID · optional for signed-in agents' +
      input('model', model) +
      '</label><label id="key-field">API key · held in this tab only' +
      input('key', key, 'password') +
      '</label><details><summary>Assign different agents by stage</summary><p>Use either signed-in agent or the default connection.</p>' +
      routing
        .map(
          ([n], i) =>
            '<label>' +
            n +
            '<select id="route' +
            i +
            '">' +
            select(['Default', 'Codex', 'Claude Code'], routes[i]) +
            '</select></label>',
        )
        .join('') +
      '</details><p>Running sends the brief and relevant stages to the selected service. Compatible hosted providers and the agent bridge also receive locally rendered artwork for pitch selection and review when a compatible browser is available. Account limits and charges may apply. Switching API providers clears the key.</p>' +
      btn('connect', 'Save settings', 'primary') +
      '<hr><h3>Other agent hosts</h3><p>Register the bundled mcp.mjs as a Node stdio server. Keep JustRight running. Copy this entry into your host’s MCP settings and merge it with any existing servers.</p><pre>' +
      esc(JSON.stringify(config, null, 2)) +
      '</pre>' +
      btn('config', 'Copy MCP config') +
      '<p>Agents connected here can read your projects and add stages.</p>',
  )
  dialog.insertAdjacentHTML(
    'beforeend',
    '<hr><h3>Studio appearance</h3><p>Use any project’s brand book to change the header, home page and workspace colours in this browser.</p>' +
      btn('reset', 'Reset studio identity'),
  )
  function providerInfo() {
    const name = $('#provider').value
    const api = !['Codex', 'Claude Code', 'Agent bridge', 'Manual'].includes(name)
    $('#key-field').hidden = !api
    $('#model-field').hidden = name === 'Manual'
    const info = {
      Codex: 'Install and sign in to the Codex CLI on the studio host.',
      'Claude Code': 'Install and sign in to the Claude Code CLI on the studio host.',
      Custom:
        'Set BRAND_STUDIO_ENDPOINT to the full HTTPS chat-completions URL before starting the studio.',
      'Agent bridge':
        'Set BRAND_STUDIO_AGENT to the absolute path of a trusted executable that forwards requests to your hosted agent.',
      Manual: 'Use the Workflow and Agent handoff pages to exchange assignments with any chat.',
    }
    const proof = connections.proofs && !['Manual', 'Claude Code', 'Custom'].includes(name)
    const status =
      connections[name] === true
        ? 'Detected on this computer'
        : connections[name] === false
          ? 'Setup needed'
          : name === 'Manual'
            ? 'Manual exchange'
            : 'Hosted API'
    $('.provider-info').innerHTML =
      '<strong>' +
      status +
      '</strong><p>' +
      (info[name] ||
        'Use a hosted model that supports structured responses. Enter its model ID and your provider key.') +
      '</p><small>' +
      (proof ? 'Visual proofs enabled' : 'Text assignments') +
      ' · No test call made</small>'
  }
  $('#provider').onchange = () => {
    $('#key').value = ''
    $('#model').value = ''
    providerInfo()
  }
  providerInfo()
}
let archiveView = false
let libraryTimer
function scheduleLibrary() {
  clearTimeout(libraryTimer)
  const running = Object.keys(libraryState.runs).filter(
    (id) => libraryState.runs[id]?.status === 'running',
  )
  if (!running.length || page !== 'home') return
  libraryTimer = setTimeout(async () => {
    if (page !== 'home') return
    if (dialog.open || document.activeElement.matches('input,select,textarea'))
      return scheduleLibrary()
    try {
      const updated = await Promise.all(running.map((id) => api('jobs/status', { id })))
      if (page !== 'home' || dialog.open) return scheduleLibrary()
      if (
        updated.some(
          (s, i) =>
            s.status !== 'running' ||
            s.calls !== libraryState.runs[running[i]].calls ||
            s.finished !== libraryState.runs[running[i]].finished,
        )
      ) {
        await refresh()
        if (page === 'home' && !dialog.open) render()
      } else scheduleLibrary()
    } catch {
      scheduleLibrary()
    }
  }, 3000)
}
function home() {
  scheduleLibrary()

  if (archiveView) libraryState.filter = 'archive'
  return library(all, seeds, brand, libraryState, provider)
}
function directions(s) {
  return (
    '<div class="boards">' +
    ['one', 'two', 'three']
      .map(
        (k, i) =>
          '<div class="route ' +
          (s.pick === k ? 'picked' : '') +
          '">' +
          direction(p, i, esc) +
          '<div class="choice">' +
          btn(
            'pick' + k,
            s.pick === k ? '✓ Selected' : p.steps.length > 4 ? 'Branch here' : 'Choose direction',
            s.pick === k ? 'primary' : '',
            s.pick === k,
          ) +
          '<p>' +
          esc(s[k]) +
          '</p></div></div>',
      )
      .join('') +
    '</div>' +
    entries({ rationale: s.rationale })
  )
}
const agent = (i) => (routes[i] && routes[i] !== 'Default' ? routes[i] : provider)
function proof(s) {
  return (
    '<div class="stamp"><div style="background:' +
    s.paper +
    ';color:' +
    s.ink +
    '">' +
    [16, 24, 40]
      .map((size) => mark(s).replace('<svg', '<svg width="' + size + '" height="' + size + '"'))
      .join('') +
    '</div><div style="background:' +
    s.ink +
    ';color:' +
    s.paper +
    '">' +
    mark(s).replace('<svg', '<svg width="24"') +
    '<small>16 / 24 / 40 px</small></div><small>Ink on paper · ' +
    ratio(s.ink, s.paper).toFixed(2) +
    ' to 1</small></div>'
  )
}
function stage() {
  let [n, r, task, schema] = stages[index],
    s = p.steps[index],
    done = !!s
  return `<div class="work"><aside>${btn('brief', '✎ &nbsp; Product brief', 'ghost')}${stages.map(([name], i) => btn('step' + i, '<span>' + (i < p.steps.length ? '✓' : String(i + 1).padStart(2, '0')) + '</span>' + name, i === index ? 'active' : 'ghost', i > p.steps.length || busy)).join('')}</aside>
 <div class="panel ${index === 3 ? 'wide' : ''}"><div class="row"><small>${r.toUpperCase()} &nbsp; / &nbsp; ${esc(agent(index))}</small>${done ? btn('edit', 'Edit stage') : ''}</div><h2>${n}</h2><p>${task}</p>
 ${index === 5 && s ? '<div class="book" style="' + esc(tokens(s)) + '">' + cover(p) + '</div>' + proof(s) : ''}
 ${done ? '<div class="answers">' + (index === 3 ? directions(s) : entries(Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'mark' && k !== 'illustration')))) + '</div>' : ''}
 ${busy ? '<div class="loading">◌ &nbsp; ' + esc(agent(index)) + ' is working on ' + n + '…</div>' + btn('stop', 'Stop run') : controls(done, schema)}
 </div></div>`
}
function controls(done, schema) {
  return `${notice ? '<p class="warn">' + esc(notice) + '</p>' : ''}
 ${done ? btn('next', index === 9 ? 'View brand book →' : 'Continue →', 'primary') : ''}
 <details ${done && !raw ? '' : 'open'}><summary>${done ? 'Revise with agent' : 'Assignment'}</summary>
 ${done ? '' : '<p>' + Object.keys(schema).map(label).join(' &nbsp; · &nbsp; ') + '</p>'}
 <textarea id="note" placeholder="Optional creative direction or revision notes" rows="3">${esc(p.note)}</textarea>
 <div class="actions">${agent(index) === 'Manual' ? '' : btn('run', (done ? 'Regenerate with ' : 'Run with ') + esc(agent(index)) + ' ↗', 'primary') + (done ? '' : btn('auto', 'Run sequence →'))}${btn('settings', 'Agent setup')}</div>
 <details ${raw || agent(index) === 'Manual' ? 'open' : ''}><summary>Use another chat or agent</summary><p>Copy the assignment, send it to your model and paste its JSON response here.</p>${btn('copy', 'Copy assignment')}<textarea id="reply" rows="7" placeholder="Paste response here">${esc(raw)}</textarea>${btn('apply', 'Validate and save', 'primary')}</details></details>`
}
function editor(i) {
  draft = { ...p.steps[i] }
  let fields = Object.keys(draft)
  modal(
    '<small>EDIT STAGE</small><h2>' +
      stages[i][0] +
      '</h2>' +
      (i === 5 ? '<div id="preview"></div>' : '') +
      fields
        .map(
          (k) =>
            '<label>' +
            label(k) +
            (i === 5 && colors.includes(k)
              ? input('e' + k, draft[k], 'color')
              : ['display', 'body', 'pick'].includes(k)
                ? '<select id="e' +
                  k +
                  '">' +
                  select(k === 'pick' ? ['one', 'two', 'three'] : fonts, draft[k]) +
                  '</select>'
                : '<textarea id="e' +
                  k +
                  '" rows="' +
                  Math.min(10, 2 + Math.floor(draft[k].length / 50)) +
                  '">' +
                  esc(draft[k]) +
                  '</textarea>') +
            '</label>',
        )
        .join('') +
      btn('commit', 'Save changes', 'primary'),
  )
  function live() {
    for (let k of fields) draft[k] = $('#e' + k).value
    if (i === 5) {
      let out = $('#preview')
      try {
        let d = validate(5, draft)
        out.innerHTML =
          '<div class="book" style="' +
          esc(tokens(d)) +
          '">' +
          cover({ ...p, steps: p.steps.map((s, j) => (j === 5 ? d : s)) }) +
          '</div>' +
          proof(d)
      } catch (e) {
        out.textContent = e.message
      }
    }
  }
  dialog.oninput = live
  dialog.onclose = () => (dialog.oninput = null)
  live()
}
function exportsView() {
  const files = Object.entries(assets(p))
  const groups = {
    All: /.*/,
    Artwork: /\.svg$/,
    Web: /\.html$/,
    Copy: /\.(md|txt)$/,
    Data: /\.(json|csv|css)$/,
    Forma: /^brand\./,
  }
  let filter = 'All'
  queueMicrotask(() => {
    const grid = $('#asset-results'),
      input = $('#asset-search')
    const show = () => {
      const query = input.value.trim().toLowerCase()
      const rows = files
        .map(([k, source], i) => ({ k, source, i }))
        .filter(({ k }) => groups[filter].test(k) && k.toLowerCase().includes(query))
      rows.sort((a, b) => Number(b.k.endsWith('.svg')) - Number(a.k.endsWith('.svg')))
      $('#asset-count').textContent = rows.length
      grid.innerHTML =
        rows
          .map(({ k, source, i }) => {
            const graphic = k.endsWith('.svg')
            const ext = k.split('.').at(-1)
            const bg = k.includes('paper') ? p.steps[5]?.ink : '#f2f1ec'
            const preview = graphic
              ? '<div class="asset-art" style="background:' + bg + '">' + source + '</div>'
              : '<div class="asset-text"><small>' +
                ext.toUpperCase() +
                '</small><span>' +
                esc(ext === 'html' ? k.split('.')[0].replaceAll('-', ' ') : source.slice(0, 145)) +
                '</span></div>'
            return (
              '<button class="asset" data-a="file' +
              i +
              '">' +
              preview +
              '<strong>' +
              esc(k) +
              ' <span>↗</span></strong></button>'
            )
          })
          .join('') || '<p>No matching files.</p>'
    }
    input.oninput = show
    $('#asset-filters').onclick = (e) => {
      const button = e.target.closest('button')
      if (!button) return
      filter = button.textContent
      for (const el of $('#asset-filters').children) el.classList.toggle('selected', el === button)
      show()
    }
    show()
  })
  return (
    '<div class="row section"><h2>Asset library <sup id="asset-count"></sup></h2><input id="asset-search" type="search" aria-label="Search files" placeholder="Search files"></div><div id="asset-filters" class="actions">' +
    Object.keys(groups)
      .map((t) => '<button class="' + (t === filter ? 'selected' : '') + '">' + t + '</button>')
      .join('') +
    '</div><p>Open a file to preview or download it. The full export includes your brief and research notes.</p><div id="asset-results"></div>'
  )
}
function render() {
  let content
  if (page === 'home') content = home()
  else if (page === 'running')
    content = job.status === 'running' ? liveBoard(p, job, btn) : jobView(job, btn)
  else if (page === 'agents')
    content = agentDesk(p, {
      btn,
      api,
      config,
      provider,
      toast,
      download,
      refresh: async () => {
        await refresh()
        render()
      },
    })
  else if (page === 'layouts')
    content = layouts(p, activeCanvas, {
      btn,
      agent,
      api,
      save,
      go,
      toast,
      download,
      modal,
      focus: (n) => (activeCanvas = n),
      connection: (who) => ({
        provider: who,
        model: who === provider ? model : '',
        key: who === provider ? key : '',
      }),
    })
  else if (page === 'board') content = artboard(p, btn)
  else if (page === 'studio') content = showcase(p, btn, activeProof)
  else if (page === 'lab') content = designer(p, { btn, save, go, toast })
  else if (page === 'work')
    content =
      (busy
        ? ''
        : '<div class="brand-run"><span>' +
          (p.steps.length === 10
            ? 'Revise your brand with the studio.'
            : 'Let the studio build the complete brand or run a single stage.') +
          '</span>' +
          btn('direct', p.steps.length === 10 ? 'Revise & review' : 'Build my brand', 'primary') +
          '</div>') + stage()
  else if (page === 'audit') content = checks(p, btn)
  else if (page === 'files') content = exportsView()
  else if (page === 'book')
    content =
      '<div class="actions">' +
      btn('print', 'Print / PDF') +
      btn('lab', 'Edit identity', '', !p.steps[5]) +
      btn('wear', 'Apply to studio', '', !p.steps[5]) +
      btn('compare', 'Compare directions', '', !p.steps[3]) +
      '</div>' +
      (source(p)['brand-book']
        ? '<iframe sandbox title="Brand book" class="liveproof book-frame" srcdoc="' +
          esc(assets(p)['brand-book.html']) +
          '"></iframe><details><summary>All project notes</summary>' +
          book(p) +
          '</details>'
        : book(p))
  else content = desk(p, page, btn)
  root.innerHTML = shell({ brand, page, p, all, provider, btn, title, content })
  if (page === 'running' && job.status !== 'running')
    document.querySelector('.toolbar>div:last-child').innerHTML = btn(
      'direct',
      'Resume studio',
      'primary',
    )
  else if (page === 'running' || busy)
    document.querySelector('.toolbar>div:last-child').innerHTML = btn('stop', 'Stop run')
  if (page === 'running')
    root.querySelectorAll('.rail button:not([data-a=home])').forEach((el) => {
      if (el.dataset.a !== 'home') el.dataset.a = 'snapshotView:' + el.dataset.a
    })
  if (busy) root.querySelectorAll('button:not([data-a=stop])').forEach((x) => (x.disabled = true))
  $('#import').onchange = async (e) => {
    try {
      let x = JSON.parse(await e.target.files[0].text())
      await create(x)
    } catch (err) {
      toast(err.message)
    }
  }
}
async function create(q) {
  archiveView = false
  await save({
    id: null,
    archived: false,
    projectName: q.projectName || '',
    agency: q.agency || {},
    brief: q.brief,
    steps: q.steps || [],
    note: q.note || '',
  })
  go(p.steps.length === 10 ? 'book' : 'work')
}
async function replace(s) {
  let steps = p.steps.slice()
  if (index < steps.length - 1) {
    toast('Saved. Review later stages for consistency.')
  }
  steps[index] = validate(index, s)
  await save({ steps, note: '' })
  go(['book', 'studio', 'site'].includes(page) ? page : 'work', index)
}
async function plan() {
  job = await api('jobs/status', { id: p.id })
  if (job.status === 'running') return monitor()
  const count = remaining(p)
  const agents = Array.from(
    new Set([
      ...stages.slice(p.steps.length).map((_, i) => agent(i + p.steps.length)),
      ...departments.map((_, i) => agent(i + 10)),
      agent(5),
      agent(9),
      ...routing.slice(18).map((_, i) => agent(i + 18)),
    ]),
  )
  if (agents.includes('Manual')) {
    toast('Choose a connected agent to automate the workflow.')
    return settings()
  }
  modal(
    '<small>FULL STUDIO</small><h2>' +
      (p.steps.length === 10 ? 'Revise the brand' : 'Build my brand') +
      '</h2><p>' +
      esc(agents.join(' + ')) +
      ' will receive your brief and project notes. Work is saved here after each assignment. Nothing is published.</p><label>Workflow<select id="scope"><option value="agency">Full studio · ' +
      count +
      ' calls</option><option value="compact">Compact · ' +
      remaining(p, false) +
      ' calls</option></select></label><div id="scope-summary" class="scope-summary"></div>' +
      (agent(10) === 'Codex' && !p.agency?.market
        ? '<label class="web-check"><input id="live" type="checkbox">Allow live public web search by the Codex market analyst</label>'
        : '') +
      '<label>Instructions for this run<textarea rows="3" id="instruction">' +
      esc($('#note')?.value || '') +
      '</textarea></label><label>Maximum model calls<input type="number" min="' +
      count +
      '" max="56" id="limit" value="' +
      Math.min(56, count + 13) +
      '"></label><p>Extra calls cover corrections. Layouts start with blank canvases. Provider costs may apply. No approval stops between stages.</p>' +
      '<label class="web-check"><input id="parallel" type="checkbox" checked>Design independent files in parallel, up to three calls at once</label>' +
      btn('begin', 'Start studio →', 'primary'),
  )
  $('#scope').onchange = () => {
    let full = $('#scope').value === 'agency',
      n = remaining(p, full)
    $('#limit').min = n
    $('#limit').value = Math.min(56, n + (full ? 13 : 9))
    if ($('#live')) $('#live').disabled = !full
    $('#scope-summary').innerHTML =
      p.steps.length === 10 && n === 3
        ? '<b>Review the current identity</b><p>Revise copy, inspect the artwork and render the final proof. Earlier revisions stay in History.</p>'
        : '<b>What you’ll get</b><ul><li>Strategy, name, voice and positioning</li><li>Identity, typography, design system and editable artwork</li><li>Brand book, campaign, landing page and product prototype</li>' +
          (full
            ? '<li>Research, three competing pitches, website, packaging and four weeks of launch material</li>'
            : '') +
          '<li>Visual review, revisions and an exportable kit</li></ul>'
  }
  $('#scope').onchange()
}
function monitor() {
  go('running', Math.min(p.steps.length, 9))
  const id = p.id
  async function poll() {
    try {
      const state = await api('jobs/status', { id })
      if (page !== 'running' || p.id !== id) return
      const changed = job?.calls !== state.calls || job?.finished !== state.finished
      job = state
      if (job.status === 'running') {
        if (changed || !document.querySelector('.live-board')) {
          const updated = (await api('projects')).find((q) => q.id === id)
          if (page !== 'running' || p.id !== id) return
          p = updated
          render()
        }
        jobTimer = setTimeout(poll, 800)
      } else {
        await refresh()
        if (job.status === 'complete') {
          toast(p.delivery?.status || 'Studio complete')
          return go('studio', 9)
        }
        render()
      }
    } catch (e) {
      toast(e.message)
      if (page === 'running') jobTimer = setTimeout(poll, 3000)
    }
  }
  jobTimer = setTimeout(poll, 400)
}
async function run(auto) {
  let end = auto ? (index <= 3 ? 3 : 9) : index
  if (
    auto &&
    !confirm(
      'Run through ' +
        stages[end][0] +
        ' using the assigned agents? Up to ' +
        (end - index + 1) +
        ' calls will use your accounts.',
    )
  )
    return
  let fork = index < p.steps.length - 1
  if (
    fork &&
    !confirm('Start a new version at this stage? The original project will stay in the library.')
  )
    return
  let note = $('#note').value
  busy = true
  notice = raw = ''
  try {
    for (; index <= end; index++) {
      if (agent(index) === 'Manual') break
      render()
      controller = new AbortController()
      let who = agent(index)
      raw = await api(
        'run',
        {
          provider: who,
          model: who === provider ? model : '',
          key: who === provider ? key : '',
          text: prompt({ ...p, note }, index),
        },
        controller.signal,
      )
      let s = parse(index, raw || '')
      await save({
        ...(fork
          ? {
              id: null,
              archived: false,
              projectName: '',
              agency: {
                sources: p.agency?.sources,
                market: p.agency?.market,
                ...(index > 3
                  ? {
                      form: p.agency?.form,
                      story: p.agency?.story,
                      culture: p.agency?.culture,
                      jury: p.agency?.jury,
                    }
                  : {}),
              },
              brief: { ...p.brief, product: p.brief.product + ' (copy)' },
            }
          : {}),
        steps: [...p.steps.slice(0, index), s],
        note: '',
      })
      fork = false
      raw = note = ''
      if (index === end || controller.signal.aborted) break
    }
  } catch (e) {
    notice = e.name === 'AbortError' ? 'Run stopped' : e.message
  } finally {
    busy = false
    history.replaceState(null, '', '#' + p.id + '/work/' + index)
    render()
    if ($('#note')) $('#note').value = note
  }
}
function download(name, content) {
  let a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([content], { type: 'application/octet-stream' }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('.rail')?.classList.remove('shown')
})
document.addEventListener('click', async (e) => {
  const panel = $('.rail.shown')
  if (panel && !e.target.closest('[data-a=menu]')) {
    panel.classList.remove('shown')
    if (!panel.contains(e.target)) return
  }
  let a = e.target.closest('button')?.dataset.a
  if (!a) return
  try {
    if (a === 'close') return dialog.close()
    if (a === 'menu') return $('.rail').classList.toggle('shown')
    if (a === 'search') return searchDesk()
    if (a === 'team') {
      modal(teamGrid())
      $('.rail').classList.remove('shown')
      return
    }
    if (a.startsWith('colour:')) {
      await navigator.clipboard.writeText(a.slice(7))
      toast(a.slice(7) + ' copied')
      return
    }
    if (a.startsWith('pin:')) {
      const ids = new Set(JSON.parse(localStorage.pinnedBrands || '[]')),
        id = a.slice(4)
      if (ids.has(id)) ids.delete(id)
      else ids.add(id)
      localStorage.pinnedBrands = JSON.stringify([...ids])
      return render()
    }
    if (a.startsWith('filter:')) {
      libraryState.filter = a.slice(7)
      archiveView = false
      libraryState.query = ''
      return render()
    }
    if (a === 'viewMode') {
      libraryState.list = !libraryState.list
      localStorage.brandView = libraryState.list ? 'list' : 'grid'
      return render()
    }
    if (a.startsWith('options:')) {
      p = all[+a.slice(8)]
      if (libraryState.runs[p.id]?.status === 'running') {
        job = libraryState.runs[p.id]
        return monitor()
      }
      go(p.steps.length === 10 ? 'studio' : 'work')
      a = 'more'
    }
    if (a.startsWith('snapshotView:')) {
      let target = a.slice(13)
      if (target === 'settings' || target === 'agents') return settings()
      if (target === 'search') return searchDesk()
      if (target === 'layouts')
        return modal(
          '<h2>Layouts saved so far</h2>' +
            Object.entries(source(p))
              .map(([n, v]) => '<h3>' + esc(n) + '</h3><p>' + esc(v.intent) + '</p>')
              .join('') +
            '<p>Open the full editor after the run.</p>',
        )
      const content =
        target === 'work' || target === 'book'
          ? book(p)
          : target === 'audit'
            ? checks(p, btn)
            : target === 'files'
              ? Object.keys(assets(p))
                  .map((k) => btn('get:' + k, k))
                  .join(' ')
              : target === 'studio' || target === 'lab' || target === 'board'
                ? showcase(p, btn, 'website.html')
                : desk(p, target, btn)
      modal('<small>LIVE SNAPSHOT · READ ONLY</small>' + content)
      dialog.querySelectorAll('[data-a]').forEach((el) => {
        if (!/^(close|get:|inspect:)/.test(el.dataset.a)) el.disabled = true
      })
      return
    }
    if (a.startsWith('live:') || a.startsWith('activity:')) {
      const role = a.startsWith('live:') ? roles[a.slice(5)][0] : job.events[+a.slice(9)].role
      const specialist = departments.find((k) => roles[k][0] === role)
      const group = Object.values(batches).find(([r]) => role === r)?.[1] || {}
      const data =
        role === 'Design system lead'
          ? p.agency.system
          : specialist
            ? p.agency[specialist]
            : p.steps[stages.findIndex((s) => s[1] === role)]
      return modal(
        '<small>SAVED WORK · ' +
          esc(role) +
          '</small><h2>' +
          esc(role) +
          '</h2>' +
          (data
            ? entries(
                Object.fromEntries(Object.entries(data).filter(([, v]) => typeof v === 'string')),
              )
            : Object.keys(group).some((n) => source(p)[n])
              ? Object.keys(group)
                  .map((n) => '<h3>' + esc(n) + '</h3><p>' + esc(source(p)[n]?.intent) + '</p>')
                  .join('')
              : '<p>Work is still in progress or subject to review.</p>'),
      )
    }
    if (a === 'archiveView') {
      archiveView = !archiveView
      libraryState.filter = archiveView ? 'archive' : 'all'
      libraryState.query = ''
      render()
      return
    }
    if (a === 'organize') {
      return modal(
        '<small>PROJECT DETAILS</small><h2>' +
          esc(title()) +
          '</h2><label>Workspace title' +
          input('project-name', p.projectName || title()) +
          '</label><p>The title helps you identify different versions. The brand name and artwork stay as they are.</p><div class="actions">' +
          btn('rename', 'Save title', 'primary') +
          btn('archive', p.archived ? 'Return to projects' : 'Archive project') +
          '</div>',
      )
    }
    if (a === 'rename' || a === 'archive') {
      p = await api('organize', {
        id: p.id,
        rev: p.rev,
        archived: a === 'archive' ? !p.archived : p.archived,
        projectName: $('#project-name').value,
      })
      await refresh()
      dialog.close()
      if (a === 'archive') {
        archiveView = false
        libraryState.filter = 'all'
        libraryState.query = ''
        go('home')
        return toast(p.archived ? 'Moved to Archived' : 'Returned to projects')
      }
      render()
      return toast('Project title saved')
    }
    if (a === 'more')
      return modal(
        '<small>PROJECT</small><h2>' +
          esc(title()) +
          '</h2><div class="actions">' +
          btn('brief', 'Product brief') +
          btn('organize', 'Rename or archive') +
          btn('reload', 'Refresh') +
          btn('undo', 'Undo', '', p.rev < 2) +
          btn('fork', 'Duplicate') +
          btn('history', 'History') +
          btn('direct', 'Run studio', 'primary') +
          '</div>',
      )
    if (dialog.open && ['brief', 'reload', 'undo', 'fork', 'history', 'direct'].includes(a))
      dialog.close()
    if (a === 'formaZip')
      return download(
        'Forma-handoff.zip',
        zip(Object.fromEntries(Object.entries(assets(p)).filter(([k]) => k.startsWith('brand.')))),
      )
    if (a === 'editapp') {
      index = 7
      return editor(7)
    }
    if (a === 'source' || a.startsWith('source:')) {
      const i = a === 'source' ? p.agency?.sources?.length || 0 : +a.slice(7)
      const item = p.agency?.sources?.[i] || {}
      return modal(
        '<small>RESEARCH LIBRARY</small><h2>Source ' +
          (i + 1) +
          '</h2><label>Source title' +
          input('st', item.title) +
          '</label><label>URL · optional' +
          input('su', item.url) +
          '</label><label>Evidence or interview notes<textarea id="sn" rows="8">' +
          esc(item.notes) +
          '</textarea></label>' +
          btn('keep:' + i, 'Save source', 'primary'),
      )
    }
    if (a.startsWith('keep:')) {
      const sources = [...(p.agency?.sources || [])]
      sources[+a.slice(5)] = { title: $('#st').value, url: $('#su').value, notes: $('#sn').value }
      return await change({ sources })
    }
    if (a.startsWith('amend:')) {
      const k = a.slice(6)
      return modal(
        '<small>EDIT</small><h2>' +
          esc(roles[k][0]) +
          '</h2>' +
          Object.entries(p.agency[k])
            .map(
              ([field, v]) =>
                '<label>' +
                esc(label(field)) +
                '<textarea rows="4" id="edit-' +
                field +
                '">' +
                esc(v) +
                '</textarea></label>',
            )
            .join('') +
          btn('part:' + k, 'Save changes', 'primary'),
      )
    }
    if (a.startsWith('part:')) {
      const k = a.slice(5)
      return await change({
        [k]: cleanPart(
          k,
          Object.fromEntries(
            Object.keys(p.agency[k]).map((field) => [field, $('#edit-' + field).value]),
          ),
        ),
      })
    }
    if (a.startsWith('layout:')) {
      activeCanvas = a.slice(7)
      return go('layouts', 9)
    }
    if (a === 'track')
      return await change({
        tracker: [0, 1, 2, 3].map((i) => ({
          status: $('#state' + i).value,
          result: $('#result' + i).value,
        })),
      })
    if (a.startsWith('restoreCycle:')) {
      const archive = [...p.agency.archive],
        cycle = archive.splice(+a.split(':')[1], 1)[0]
      archive.push({ ...p.agency.cycle, tracker: p.agency.tracker })
      return await change({ cycle, archive, tracker: cycle.tracker || [] })
    }
    if (a.startsWith('commission:')) {
      const k = a.split(':')[1],
        who = agent(10 + departments.indexOf(k))
      const web = k === 'market' && who === 'Codex'
      return modal(
        '<small>' +
          esc(who) +
          '</small><h2>' +
          esc(roles[k][0]) +
          '</h2><p>' +
          esc(roles[k][1]) +
          '</p><label>Creative request<textarea id="request" rows="4"></textarea></label>' +
          (web
            ? '<label class="web-check"><input id="browse" type="checkbox">Allow live public web search</label>'
            : '') +
          (who === 'Manual'
            ? '<p>Copy this assignment and paste the completed JSON.</p><textarea id="manual-prompt" rows="5" readonly>' +
              esc(task(p, k)) +
              '</textarea><textarea rows="6" id="manual-answer" placeholder="Paste JSON"></textarea>'
            : '<p>One provider call using your account. The assignment includes relevant project information.</p>') +
          btn('execute:' + k, who === 'Manual' ? 'Save response' : 'Run assignment', 'primary'),
      )
    }
    if (a.startsWith('execute:')) {
      const k = a.split(':')[1],
        who = agent(10 + departments.indexOf(k)),
        search = $('#browse')?.checked === true
      const control = e.target.closest('button')
      control.disabled = true
      control.textContent = 'Working…'
      const id = p.id,
        rev = p.rev
      try {
        const response =
          who === 'Manual'
            ? $('#manual-answer').value
            : await api('run', {
                provider: who,
                model: who === provider ? model : '',
                key: who === provider ? key : '',
                text: task(p, k, $('#request').value, search),
                search,
              })
        if (p.id !== id || p.rev !== rev || !dialog.open || !control.isConnected) return
        const updates = { [k]: answer(k, response) }
        if (k === 'cycle' && p.agency.cycle) {
          updates.archive = [
            ...(p.agency.archive || []),
            { ...p.agency.cycle, tracker: p.agency.tracker },
          ]
          updates.tracker = []
        }
        return await change(updates)
      } finally {
        control.disabled = false
        control.textContent = 'Retry'
      }
    }
    if (a === 'round') {
      if (
        !confirm(
          'Create a copy through Naming and prepare a fresh pitch round? You can review the call limit before the run starts.',
        )
      )
        return
      const { sources, market } = p.agency || {}
      await create({
        brief: { ...p.brief, product: p.brief.product + ' (copy)' },
        steps: p.steps.slice(0, 3),
        agency: { sources, market },
      })
      return await plan()
    }
    if (a === 'direct') return await plan()
    if (a === 'dismiss') {
      await refresh()
      return go('work', Math.min(p.steps.length, 9))
    }
    if (a === 'begin') {
      if (!$('#limit').reportValidity()) return
      const note = $('#instruction').value
      const budget = Number($('#limit').value)
      job = await api('jobs/start', {
        id: p.id,
        rev: p.rev,
        provider,
        model,
        key,
        routes,
        note,
        budget,
        agency: $('#scope').value === 'agency',
        parallel: $('#parallel').checked,
        search: $('#live')?.checked === true,
      })
      dialog.close()
      return monitor()
    }
    if (a.startsWith('proof:')) {
      activeProof = a.slice(6)
      render()
      $('#proofs').scrollIntoView()
      return
    }
    if (a === 'narrow') return $('.liveproof').classList.toggle('narrow')
    if (a.startsWith('inspect:')) {
      let k = a.slice(8)
      return modal(
        '<small>ARTWORK</small><h2>' +
          esc(k) +
          '</h2><div class="dialog-art">' +
          assets(p)[k] +
          '</div>' +
          btn('get:' + k, 'Download SVG', 'primary') +
          ' ' +
          btn('png:' + k, 'Download PNG'),
      )
    }
    if (a.startsWith('get:')) return download(a.slice(4), assets(p)[a.slice(4)])
    if (a.startsWith('png:'))
      return download(a.slice(4).replace('.svg', '.png'), await png(assets(p)[a.slice(4)]))
    if (a === 'stop') {
      if (page === 'running') {
        await api('jobs/stop', { id: p.id })
        return
      }
      controller?.abort()
      return
    }
    if (a.startsWith('role:')) {
      const i = Number(a.slice(5)),
        specialist = departments[i - 9]
      const info = i < 9 ? stages[i < 3 ? i : i + 1] : null
      if (i >= 19) {
        const [role, spec] = Object.values(batches)[i - 19] || ['Layout critic', {}]
        return modal(
          '<small>' +
            esc(agent(i - 1)) +
            '</small><h2>' +
            esc(role) +
            '</h2><p>' +
            esc(
              Object.keys(spec).join(' · ') ||
                (role === 'Layout critic'
                  ? 'Reviews the current artwork and can redraw the layouts.'
                  : 'Creates the tokens, component specifications and brand rules.'),
            ) +
            '</p>' +
            btn('settings', 'Agent setup', 'primary'),
        )
      }
      const name =
        info?.[1] || roles[specialist]?.[0] || ['Finishing director', 'Release editor'][i - 17]
      const description =
        info?.[2] ||
        roles[specialist]?.[1] ||
        [
          'Apply targeted corrections to the reviewed work while preserving the approved name and direction.',
          'Recheck the finished brand. Flag issues that still need work before release.',
        ][i - 17]
      const fields = info?.[3] || roles[specialist]?.[2] || {}
      const route = i < 9 ? (i < 3 ? i : i + 1) : i < 17 ? i + 1 : i === 17 ? 5 : 9
      return modal(
        '<small>STUDIO TEAM &nbsp; / &nbsp; ' +
          esc(agent(route)) +
          '</small><h2>' +
          esc(name) +
          '</h2><p>' +
          esc(description) +
          '</p><div class="role-fields">' +
          Object.keys(fields)
            .map((n) => '<span>' + esc(label(n)) + '</span>')
            .join('') +
          '</div>' +
          btn('settings', 'Agent setup', 'primary'),
      )
    }
    if (a === 'settings') return settings()
    if (a === 'connect') {
      let prev = $('#note')?.value,
        reply = $('#reply')?.value
      provider = localStorage.brandStudioProvider = $('#provider').value
      model = $('#model').value.trim()
      key = $('#key').value.trim()
      routing.forEach((_, i) => (routes[i] = $('#route' + i).value))
      dialog.close()
      render()
      if (prev) $('#note').value = prev
      if (reply) $('#reply').value = reply
      return
    }
    if (a === 'reload' && page === 'running') {
      await refresh()
      return monitor()
    }
    if (a === 'home' || a === 'reload') {
      if (a === 'home') {
        archiveView = false
        libraryState.filter = 'all'
        libraryState.query = ''
      }
      archiveView = false
      await refresh()
      return go(a === 'home' ? 'home' : page, Math.min(index, p?.steps.length || 0, 9))
    }
    if (a === 'new' || a === 'brief') return brief(a === 'brief')
    if (a === 'demo') {
      p = all.find((x) => x.id === seeds.first)
      go('work', 0)
      brief(true)
      return
    }
    if (a === 'compare') return go('work', 3)
    if (a === 'wear') {
      if (
        !confirm(
          'Use this identity for the studio in this browser? Restore the original in Agents → Reset studio identity.',
        )
      )
        return
      let snap = { steps: p.steps.map((s, i) => ([2, 4, 5, 7].includes(i) ? s : null)) }
      localStorage.studioTheme = JSON.stringify(snap)
      setBrand(snap)
      return go('home')
    }
    if (a === 'reset') {
      localStorage.removeItem('studioTheme')
      setBrand(studio)
      dialog.close()
      return go('home')
    }
    if (a === 'config') {
      try {
        await navigator.clipboard.writeText(JSON.stringify(config, null, 2))
        e.target.textContent = 'Copied'
      } catch {
        let r = document.createRange()
        r.selectNodeContents(dialog.querySelector('pre'))
        window.getSelection().removeAllRanges()
        window.getSelection().addRange(r)
        e.target.textContent = 'Press ⌘C to copy'
      }
      return
    }
    if (a === 'import') return $('#import').click()
    if (a === 'create' || a === 'launch' || a === 'update') {
      let b = Object.fromEntries(Object.keys(names).map((k) => [k, $('#' + k).value.trim()]))
      if (b.destination && !/^https:\/\/[^\s]+$/.test(b.destination))
        throw Error('Use an HTTPS link or leave it blank.')
      if (!b.product) {
        $('#product').focus()
        throw Error('Give this project a working name.')
      }
      if (a === 'create' || a === 'launch') {
        await create({ brief: b })
        briefDraft = {}
      } else {
        await save({ brief: { ...p.brief, ...b } })
        render()
        toast('Brief updated. Review existing stages for changes.')
      }
      dialog.close()
      if (a === 'launch') await plan()
      return
    }
    if (a.startsWith('open')) {
      const id = all[+a.slice(4)].id
      await refresh()
      p = all.find((q) => q.id === id)
      job = await api('jobs/status', { id: p.id })
      if (job.status === 'running') return monitor()
      return go(p.steps.length === 10 ? 'studio' : 'work')
    }
    if (a === 'fork')
      return await create({ ...p, brief: { ...p.brief, product: p.brief.product + ' (copy)' } })
    if (a === 'history') {
      let snapshots = await api('history', { id: p.id })
      return modal(
        '<small>VERSION HISTORY</small><h2>Saved revisions</h2><p>Reopen a previous revision as a new project. Your current work stays intact.</p>' +
          (snapshots
            .map(
              (x) =>
                '<div class="row"><span>v' +
                x.rev +
                ' · ' +
                x.count +
                ' stages · ' +
                new Date(x.time).toLocaleString() +
                '</span>' +
                btn('restore' + x.rev, 'Open copy') +
                '</div>',
            )
            .join('<hr>') || '<p>No earlier revisions yet.</p>'),
      )
    }
    if (a.startsWith('restore')) {
      let q = await api('snapshot', { id: p.id, rev: Number(a.slice(7)) })
      await create({ ...q, brief: { ...q.brief, product: q.brief.product + ' (copy)' } })
      dialog.close()
      return
    }
    if (a === 'undo') {
      p = await api('undo', p)
      await refresh()
      return go('work', Math.min(p.steps.length, 9))
    }
    if (Object.hasOwn(tabs, a)) return go(a, Math.min(p.steps.length, 9))
    if (a.startsWith('step')) return go('work', +a.slice(4))
    if (a === 'next') return go(index === 9 ? 'book' : 'work', index + 1)
    if (a === 'edit' || a === 'visual') {
      if (a === 'visual') index = 5
      return editor(index)
    }
    if (a === 'commit') {
      await replace(draft)
      dialog.close()
      return
    }
    if (a.startsWith('pick')) {
      let choice = { ...p.steps[3], pick: a.slice(4) }
      if (p.steps.length > 4) {
        await create({
          brief: { ...p.brief, product: p.brief.product + ' (copy)' },
          steps: [...p.steps.slice(0, 3), choice],
          agency: {
            ...p.agency,
            layouts: undefined,
            system: undefined,
            web: undefined,
            packaging: undefined,
            cycle: undefined,
            tracker: undefined,
          },
        })
        toast('New version created. Continue from Voice. The original is unchanged.')
        return
      }
      index = 3
      return await replace(choice)
    }
    if (a === 'run' || a === 'auto') return await run(a === 'auto')
    if (a === 'copy') {
      let assignment = prompt({ ...p, note: $('#note').value }, index)
      try {
        await navigator.clipboard.writeText(assignment)
        return toast('Assignment copied')
      } catch {
        modal(
          '<h2>Copy assignment</h2><textarea rows="16" id="assignment">' +
            esc(assignment) +
            '</textarea>',
        )
        $('#assignment').select()
        return
      }
    }
    if (a === 'apply') return await replace(parse(index, $('#reply').value))
    if (a === 'print') {
      const sheet = assets(p)['brand-book.html']
      if (!sheet) return window.print()
      const url = URL.createObjectURL(new Blob([sheet], { type: 'text/html;charset=utf-8' }))
      const tab = window.open(url, '_blank')
      if (!tab) {
        URL.revokeObjectURL(url)
        return toast('Allow the print window or download the brand book.')
      }
      tab.opener = null
      tab.onload = async () => {
        await tab.document.fonts.ready
        tab.print()
      }
      setTimeout(() => URL.revokeObjectURL(url), 60000)
      return
    }
    if (a === 'bundle')
      return download(
        (title()
          .replace(/[^a-z0-9_-]+/gi, '-')
          .slice(0, 60) || 'brand') + '-kit.zip',
        zip(assets(p)),
      )
    if (a.startsWith('file')) {
      let [k, content] = Object.entries(assets(p))[+a.slice(4)]
      if (k.endsWith('.svg'))
        return modal(
          '<small>ARTWORK</small><h2>' +
            esc(k) +
            '</h2><div class="dialog-art">' +
            content +
            '</div>' +
            btn('get:' + k, 'Download SVG', 'primary') +
            ' ' +
            btn('png:' + k, 'Download PNG'),
        )
      return modal(
        '<small>FILE PREVIEW</small><h2>' +
          esc(k) +
          '</h2>' +
          (k.endsWith('.html')
            ? '<iframe title="File preview" sandbox class="liveproof" srcdoc="' +
              esc(content) +
              '"></iframe>'
            : '<pre class="file-preview">' + esc(content) + '</pre>') +
          btn('get:' + k, 'Download ' + k.split('.').at(-1).toUpperCase(), 'primary'),
      )
    }
  } catch (err) {
    if (dialog.open) {
      let el = dialog.querySelector('.warn') || dialog.appendChild(document.createElement('p'))
      el.className = 'warn'
      el.textContent = err.message
      el.scrollIntoView()
    } else toast(err.message)
  }
})
async function change(delta) {
  await save({ agency: { ...p.agency, ...delta } })
  if (dialog.open) dialog.close()
  render()
  toast('Saved to this project')
}
function searchDesk() {
  modal(
    '<small>QUICK FIND</small><input id="quick" placeholder="Find a project or tool"><div class="search-list"></div>',
  )
  const el = $('#quick')
  el.oninput = () => {
    let arr = all.map((q, i) => [
      'open' + i,
      (q.projectName || q.steps[2]?.name || q.brief.product) + (q.archived ? ' · Archived' : ''),
    ])
    if (page !== 'home') arr.push(...Object.entries(tabs))
    $('.search-list').innerHTML =
      arr
        .filter(([a, t]) => t.toLowerCase().includes(el.value.toLowerCase()))
        .map(([a, t]) => btn(a, esc(t), 'side'))
        .join('') || '<p>No results</p>'
  }
  el.oninput()
  el.focus()
  $('.search-list').onclick = () => dialog.close()
  el.onkeydown = (e) => {
    if (e.key === 'Enter') $('.search-list button')?.click()
  }
}
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !dialog.open && !busy) {
    e.preventDefault()
    searchDesk()
  }
})
await start()
function zip(files) {
  let local = [],
    directory = [],
    offset = 0,
    bytes = 0
  let now = new Date(),
    time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1),
    date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()
  const encode = (s) => new TextEncoder().encode(s),
    u16 = (n) => [n & 255, (n >>> 8) & 255],
    u32 = (n) => [...u16(n), ...u16(n >>> 16)]
  for (let [name, text] of Object.entries(files)) {
    let f = encode(name),
      data = encode(text),
      crc = -1
    for (let b of data) {
      crc ^= b
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    let body = [
      ...u16(20),
      0,
      0,
      0,
      0,
      ...u16(time),
      ...u16(date),
      ...u32(~crc),
      ...u32(data.length),
      ...u32(data.length),
      ...u16(f.length),
      0,
      0,
    ]
    let h = new Uint8Array([80, 75, 3, 4, ...body, ...f]),
      c = new Uint8Array([80, 75, 1, 2, 20, 0, ...body, ...Array(10).fill(0), ...u32(offset), ...f])
    local.push(h, data)
    directory.push(c)
    offset += h.length + data.length
    bytes += c.length
  }
  let n = directory.length
  return new Blob([
    ...local,
    ...directory,
    new Uint8Array([
      80,
      75,
      5,
      6,
      0,
      0,
      0,
      0,
      ...u16(n),
      ...u16(n),
      ...u32(bytes),
      ...u32(offset),
      0,
      0,
    ]),
  ])
}
