import { showcase, checks, jobView, png } from './workspace.mjs'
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
import { direction, sculpture, motif } from './visual.mjs'
let studio, seeds, config, brand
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
  fav.href = 'data:image/svg+xml,' + encodeURIComponent(mark(d, d.accent))
  for (let k of colors) document.documentElement.style.setProperty('--studio-' + k, d[k])
  document.documentElement.style.setProperty(
    '--studio-fg',
    ratio(d.ink, d.secondary) >= 4.5 ? d.ink : fg(d.secondary),
  )
  document.documentElement.style.setProperty(
    '--studio-mark',
    ratio(d.accent, d.paper) >= 3 ? d.accent : d.ink,
  )
  document.documentElement.style.setProperty('--studio-display', '"' + d.display + '",sans-serif')
  document.documentElement.style.setProperty('--studio-body', '"' + d.body + '",sans-serif')
}
async function start() {
  try {
    ;({ studio, seeds, config } = await api('studio'))
    try {
      setBrand(JSON.parse(localStorage.studioTheme))
    } catch {
      setBrand(studio)
    }
    await refresh()
    render()
  } catch (err) {
    root.textContent =
      'The studio could not start. ' + err.message + ' — Restart the server, then reload.'
  }
}
const $ = (s) => document.querySelector(s),
  root = $('#root'),
  dialog = $('dialog')
document.head.appendChild(document.createElement('style')).textContent = bookCSS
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
  if (p) p = all.find((x) => x.id === p.id)
}
async function save(changes) {
  p = await api('save', { ...p, ...changes })
  all = [p, ...all.filter((x) => x.id !== p.id)]
}
function go(dest, i) {
  clearTimeout(jobTimer)
  page = dest
  index = i ?? p?.steps.length ?? 0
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
function brief(edit = false) {
  modal(
    '<small>PROJECT BRIEF</small><h2>' +
      (edit ? 'Edit the brief' : 'What are you building?') +
      '</h2>' +
      Object.entries(names)
        .map(
          ([k, n]) =>
            '<label>' +
            n +
            (k === 'product' ? ' *' : '') +
            (['product', 'fixedName', 'destination'].includes(k)
              ? input(k, edit ? p.brief[k] : '')
              : '<textarea id="' +
                k +
                '" rows="3">' +
                esc(edit ? p.brief[k] : '') +
                '</textarea>') +
            '</label>',
        )
        .join('') +
      '<label>Append product notes (.txt or .md)<input type="file" id="notes" accept=".txt,.md"></label>' +
      btn(
        edit ? 'update' : 'create',
        edit ? 'Save brief' : 'Create project →',
        edit ? 'primary' : '',
      ) +
      (edit ? '' : ' ' + btn('launch', 'Build my brand →', 'primary')),
  )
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
  }
}
function settings() {
  modal(
    '<small>CONNECTIONS</small><h2>Agent setup</h2><label>Default agent<select id="provider">' +
      select(choices, provider) +
      '</select></label><p>Codex and Claude Code use your signed-in command line accounts. Manual works through any chat. Hosted APIs require a model ID and key. Custom uses the configured HTTPS endpoint. Agent bridge uses the hosted-agent adapter in BRAND_STUDIO_AGENT.</p><label>Model ID · optional for signed-in agents' +
      input('model', model) +
      '</label><label>API key · held in this tab only' +
      input('key', key, 'password') +
      '</label><details><summary>Assign different agents by stage</summary><p>Use either signed-in agent or the default connection.</p>' +
      stages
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
      '</details><p>Running sends the brief and completed stages to the selected service. Account limits and charges may apply. Switching API providers clears the key.</p>' +
      btn('connect', 'Save settings', 'primary') +
      '<hr><h3>Other agent hosts</h3><p>Register the bundled mcp.mjs as a Node stdio server. Keep Brand Studio running. Copy this entry into your host’s MCP settings and merge it with any existing servers.</p><pre>' +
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
  $('#provider').onchange = () => {
    $('#key').value = ''
    $('#model').value = ''
  }
}
function home() {
  let line = esc(brand.line).replace(/^(.+?[.!?]) (.+)$/, '$1<br><em>$2</em>')
  return `<div class="hero"><div><small>INDEPENDENT BRAND STUDIO</small><h1>${line}</h1><p>${esc(brand.intro)}</p>${btn('new', '＋ &nbsp; New project', 'primary')} ${btn('demo', 'See our brief ↗', 'ghost')}</div>${sculpture(brand.d)}</div>
 <div class="row section"><h2>Projects <sup>${all.length}</sup></h2>${btn('import', '↑ &nbsp; Import project')}</div>
 <div class="cards">${all
   .map((q, i) => {
     let d = q.steps[5] || base,
       first = q.id === seeds.first,
       example = q.id === seeds.sample,
       name = esc(q.steps[2]?.name || q.brief.product),
       bg = first ? d.ink : example ? d.secondary : d.accent
     let color = first ? d.paper : fg(bg),
       preview = mark(d, first ? d.accent : color)
     if (!q.steps[5]) {
       let raw = q.steps[3]?.[boards[['one', 'two', 'three'].indexOf(q.steps[3]?.pick)]]
       if (raw) {
         let board = readBoard(raw)
         d = board
         bg = d.paper
         color = d.ink
         preview = motif(d.motif, d.accent)
       } else {
         bg = '#edeae1'
         color = '#251f1c'
         preview = ''
       }
     }
     return (
       '<button class="card" data-a="open' +
       i +
       '"><div style="background:' +
       bg +
       ';color:' +
       color +
       ';font-family:' +
       d.display +
       '">' +
       preview +
       '<strong>' +
       name +
       '</strong></div><b>' +
       name +
       (q.brief.product.endsWith(' (copy)') ? ' · Copy' : '') +
       '</b><small>' +
       (first
         ? 'STUDIO IDENTITY'
         : example
           ? 'SAMPLE PROJECT'
           : new Date(q.time).toLocaleDateString()) +
       ' &nbsp; / &nbsp; ' +
       q.steps.length +
       ' OF 10</small></button>'
     )
   })
   .join('')}<button data-a="new" class="blank"><span>＋</span>New project</button></div>
 <div class="row section"><h2>Studio team</h2><small>10 SPECIALIST ROLES</small></div><div class="team">${stages.map(([n, r], i) => '<div><small>' + String(i + 1).padStart(2, '0') + '</small><b>' + r + '</b>' + n + '</div>').join('')}</div>`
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
  let a = assets(p)
  return (
    '<div class="row section"><h2>Asset library</h2>' +
    btn('bundle', 'Download all ↓', 'primary') +
    '</div><p>Editable sources and browser proofs. More assets appear after Identity and Applications.</p><div class="cards">' +
    Object.keys(a)
      .map(
        (k, i) =>
          '<button class="file" data-a="file' +
          i +
          '">' +
          (k.endsWith('.svg')
            ? '<div style="background:' +
              (k.includes('paper') ? p.steps[5].ink : '#eeede8') +
              '">' +
              a[k] +
              '</div>'
            : '<div>' + k.split('.').pop().toUpperCase() + '</div>') +
          k +
          ' ↓</button>',
      )
      .join('') +
    '</div>' +
    (a['landing.html']
      ? '<h2>Landing page proof</h2><iframe sandbox title="Landing page" srcdoc="' +
        esc(a['landing.html']) +
        '"></iframe>'
      : '')
  )
}
function render() {
  root.innerHTML = `<header><div class="bar">${btn('home', mark(brand.d) + esc(brand.name), 'logo')}<div>${btn('settings', 'Agents · ' + esc(provider), 'connection')} ${busy ? btn('stop', 'Stop') : btn('new', '＋ New project', 'primary')}</div></div></header><main>${
    page === 'home'
      ? home()
      : `
 <div class="row top"><div><small>PROJECT &nbsp; / &nbsp; ${p.steps.length} OF 10</small><h1>${esc(title())}</h1></div><div>${btn('reload', 'Refresh')} ${btn('undo', 'Undo', '', p.rev < 2)} ${btn('fork', 'Duplicate') + ' ' + btn('history', 'History')}</div></div>
 <nav>${[
   ['work', 'Workflow'],
   ['studio', 'Production'],
   ['book', 'Brand book'],
   ['audit', 'Review'],
   ['files', 'Assets'],
 ]
   .map(([k, t]) => btn(k, t, page === k ? 'selected' : 'ghost'))
   .join('')}</nav>
 ${page === 'running' ? jobView(job, btn) : page === 'studio' ? showcase(p, btn, activeProof) : page === 'audit' ? checks(p, btn) : page === 'work' ? (busy ? '' : '<div class="brand-run"><span>' + (p.steps.length === 10 ? 'Make a revision across the brand.' : 'From brief to finished kit, including direction selection and review.') + '</span>' + btn('direct', p.steps.length === 10 ? 'Revise & review' : 'Build my brand', 'primary') + '</div>') + stage() : page === 'book' ? '<div class="actions">' + btn('print', 'Print / PDF') + btn('visual', 'Edit identity', '', !p.steps[5]) + btn('wear', 'Apply to studio', '', !p.steps[5]) + btn('compare', 'Compare directions', '', !p.steps[3]) + '</div>' + book(p) : exportsView()}`
  }</main><input type="file" hidden id="import" accept=".json">`
  if (page === 'running')
    root.querySelectorAll('nav button,.top button').forEach((el) => (el.disabled = true))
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
  await save({ id: null, brief: q.brief, steps: q.steps || [], note: q.note || '' })
  go(p.steps.length === 10 ? 'book' : 'work')
}
async function replace(s) {
  let steps = p.steps.slice()
  if (index < steps.length - 1) {
    toast('Saved. Review later stages for consistency.')
  }
  steps[index] = validate(index, s)
  await save({ steps, note: '' })
  go(['book', 'studio'].includes(page) ? page : 'work', index)
}
async function plan() {
  job = await api('jobs/status', { id: p.id })
  if (job.status === 'running') return monitor()
  const count = 12 - p.steps.length
  const agents = Array.from(
    new Set([
      ...stages.slice(p.steps.length).map((_, i) => agent(i + p.steps.length)),
      agent(5),
      agent(9),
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
      ' will receive the brief and project. The studio selects a direction, produces the kit, applies corrections and checks the result. Nothing is published.</p><label>Instructions for this run<textarea rows="3" id="instruction">' +
      esc($('#note')?.value || '') +
      '</textarea></label><label>Maximum model calls<input type="number" min="' +
      count +
      '" max="16" id="limit" value="' +
      Math.min(16, count + 4) +
      '"></label><p>Normally ' +
      count +
      ' calls. Extra calls allow one retry per invalid result within the limit. Provider costs may apply. No approval stops between stages.</p>' +
      btn('begin', 'Start studio →', 'primary'),
  )
}
function monitor() {
  go('running', Math.min(p.steps.length, 9))
  const id = p.id
  async function poll() {
    try {
      const state = await api('jobs/status', { id })
      if (page !== 'running' || p.id !== id) return
      job = state
      if (job.status === 'running') {
        render()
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
        ...(fork ? { id: null, brief: { ...p.brief, product: p.brief.product + ' (copy)' } } : {}),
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
document.addEventListener('click', async (e) => {
  let a = e.target.closest('button')?.dataset.a
  if (!a) return
  try {
    if (a === 'close') return dialog.close()
    if (a === 'direct') return await plan()
    if (a === 'dismiss') {
      await refresh()
      return go('work', Math.min(p.steps.length, 9))
    }
    if (a === 'begin') {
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
    if (a === 'settings') return settings()
    if (a === 'connect') {
      let prev = $('#note')?.value,
        reply = $('#reply')?.value
      provider = localStorage.brandStudioProvider = $('#provider').value
      model = $('#model').value.trim()
      key = $('#key').value.trim()
      stages.forEach((_, i) => (routes[i] = $('#route' + i).value))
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
      if (a === 'create' || a === 'launch') await create({ brief: b })
      else {
        await save({ brief: { ...p.brief, ...b } })
        render()
        toast('Brief updated. Review existing stages for changes.')
      }
      dialog.close()
      if (a === 'launch') await plan()
      return
    }
    if (a.startsWith('open')) {
      p = all[+a.slice(4)]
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
    if (['work', 'book', 'files', 'studio', 'audit'].includes(a))
      return go(a, Math.min(p.steps.length, 9))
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
        })
        toast('New version created. Continue from Voice. The original is unchanged.')
        return
      }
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
    if (a === 'print') return window.print()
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
      return download(k, content)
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
