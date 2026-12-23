import { weights } from './canvas.mjs'
import { assets, esc, mark, fg } from './design.mjs'
import { inspect } from './quality.mjs'

export function checks(p, btn) {
  const items = inspect(p),
    ok = items.filter((x) => x.ok).length
  const d = p.delivery
  return `<div class="row section"><h2>Production review</h2>${btn('direct', p.steps.length === 10 ? 'Revise & review' : 'Finish the brand', 'primary')}</div>
 <div class="audit"><div><small>MECHANICAL CHECKS</small><h2>${items.length ? ok + ' / ' + items.length : 'Pending'}</h2>
 <p>${d ? esc(d.status) : 'Run the full studio for a finishing pass.'}</p>
 ${d ? '<p>' + d.calls + ' calls · ' + d.edits.length + (d.edits.length === 1 ? ' revision' : ' revisions') + '</p>' : ''}</div><section>${items.map((c) => `<div><strong>${c.ok ? '✓' : '!'} &nbsp; ${esc(c.name)}</strong><span>${esc(c.value)}</span></div>`).join('') || 'Checks start at Directions.'}</section></div>
 ${
   p.steps[9]
     ? '<div class="answers panel">' +
       Object.entries(p.steps[9])
         .map(
           ([k, v]) =>
             '<article><small>' + esc(k.toUpperCase()) + '</small><p>' + esc(v) + '</p></article>',
         )
         .join('') +
       '</div>'
     : ''
 }
 ${d ? '<details><summary>Run log & changes</summary><p>' + d.log.map((l) => esc(l.role) + ' · ' + l.attempts + (l.visualProof ? ' · Render attached' : l.visualProof === false ? ' · Text only' : '')).join('<br>') + '</p><p>' + d.edits.map(esc).join('<br>') + '</p></details>' : ''}`
}
const sizeOf = (svg) =>
  svg
    .match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
    ?.slice(1)
    .map(Number) || [1, 1]
export function artboard(p, btn) {
  const files = assets(p)
  const groups = [
    ['Identity', /^(?:card-|app-icon|avatar|illustration|sculpture|repeat|letterhead)/],
    ['Marks', /^(?:symbol|lockup|wordmark)/],
    ['Directions', /^proposal-/],
    ['Campaign', /^campaign-/],
    ['Social', /^(?:social-|story|profile-banner)/],
    ['Weekly', /^week-/],
    ['Packaging', /^(?:box-|package-)/],
    ['Product', /^(?:screen-|tile-|action-)/],
  ]
  const storage = 'studio.board.' + p.id
  const preferred = [
    'card-front.svg',
    'illustration.svg',
    'app-icon.svg',
    'repeat.svg',
    'card-back.svg',
    'sculpture.svg',
    'avatar.svg',
    'letterhead.svg',
  ]
  const images = Object.keys(files)
    .filter((k) => k.endsWith('.svg'))
    .sort(
      (a, b) =>
        (preferred.indexOf(a) < 0 ? 100 : preferred.indexOf(a)) -
        (preferred.indexOf(b) < 0 ? 100 : preferred.indexOf(b)),
    )
  let selected = images[0],
    scale = 1,
    x = 0,
    y = 0,
    filter = 'All',
    drag
  let positions = JSON.parse(localStorage[storage] || '{}')
  let shapes = [],
    W,
    H
  function arrange() {
    let top = 0,
      right = 0
    shapes = []
    for (const [title, re] of groups) {
      if (filter !== 'All' && filter !== title) continue
      const group = images.filter((k) => re.test(k))
      if (!group.length) continue
      let left = 0,
        high = 0
      for (const name of group) {
        const [w, h] = sizeOf(files[name])
        const width = Math.min(400, (400 * w) / h),
          height = (width * h) / w
        if (left + width > 1800) {
          left = 0
          top += high + 70
          high = 0
        }
        shapes.push({ name, title, x: left, y: top + 28, width, height })
        high = Math.max(high, height)
        left += width + 24
        right = Math.max(left - 24, right)
      }
      top += high + 84
    }
    if (!shapes.length) {
      images.forEach((name, i) =>
        shapes.push({ name, title: 'Identity', x: 330 * i, y: 22, width: 300, height: 300 }),
      )
      top = 360
      right = 330 * images.length
    }
    if (filter === 'All')
      for (const q of shapes) if (positions[q.name]) Object.assign(q, positions[q.name])
    W = Math.max(right, ...shapes.map((q) => q.x + q.width))
    H = Math.max(top, ...shapes.map((q) => q.y + q.height + 16))
  }
  arrange()
  if (!images.length)
    return (
      '<div class="panel">Develop your identity first. ' + btn('direct', 'Run studio') + '</div>'
    )
  queueMicrotask(() => {
    const panel = document.querySelector('#artboard')
    if (!panel) return
    const stage = panel.querySelector('.plane'),
      world = panel.querySelector('.world'),
      tools = panel.querySelector('.board-tools')
    function move() {
      world.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'
      stage.style.backgroundPosition = x + 'px ' + y + 'px'
      panel.querySelector('.zoom-readout').textContent = Math.round(scale * 100) + '%'
    }
    function fit(all = true) {
      if (all) arrange()
      const w = stage.clientWidth,
        h = stage.clientHeight
      scale = Math.min(1.1, (w - 72) / W, all ? (h - 80) / H : 1)
      x = (w - W * scale) / 2
      y = all ? (h - H * scale) / 2 : 44
      move()
    }
    function zoom(by, a = stage.clientWidth / 2, b = stage.clientHeight / 2) {
      const m = Math.max(0.045, Math.min(4, scale * by))
      x = a - ((a - x) * m) / scale
      y = b - ((b - y) * m) / scale
      scale = m
      move()
    }
    function choose(n) {
      selected = n
      const key = n.slice(0, -4)
      tools.innerHTML =
        '<strong>' +
        esc(n) +
        '</strong>' +
        btn('inspect:' + n, 'Inspect') +
        (p.agency?.layouts?.[key] ? btn('layout:' + key, 'Edit', 'primary') : '') +
        btn('png:' + n, 'PNG ↓')
      for (const el of world.children) el.classList.toggle('chosen', el.dataset.file === n)
    }
    function draw() {
      arrange()
      world.innerHTML = shapes
        .map(
          (q) =>
            '<button data-file="' +
            q.name +
            '" style="background:' +
            (q.name === 'symbol-paper.svg'
              ? p.steps[5].ink
              : q.name === 'symbol-ink.svg'
                ? p.steps[5].paper
                : 'white') +
            ';top:' +
            q.y +
            'px;left:' +
            q.x +
            'px;width:' +
            q.width +
            'px;height:' +
            q.height +
            'px"><span>' +
            esc(q.title) +
            ' / ' +
            esc(q.name) +
            '</span>' +
            files[q.name] +
            '</button>',
        )
        .join('')
      choose(shapes[0].name)
      fit(false)
    }
    panel.querySelector('select').onchange = (ev) => {
      filter = ev.target.value
      draw()
    }
    panel.querySelector('[data-zoom=in]').onclick = () => zoom(1.3)
    panel.querySelector('[data-zoom=out]').onclick = () => zoom(1 / 1.3)
    panel.querySelector('[data-zoom=fit]').onclick = () => fit()
    panel.querySelector('[data-zoom=reset]').onclick = () => {
      positions = {}
      localStorage.removeItem(storage)
      draw()
    }
    panel.querySelector('[data-zoom=expand]').onclick = () => {
      panel.classList.toggle('expanded')
      fit(false)
    }
    panel.onkeydown = (ev) => {
      if (ev.key === 'Escape') {
        panel.classList.remove('expanded')
        fit(false)
      }
    }
    stage.onwheel = (ev) => {
      ev.preventDefault()
      const r = stage.getBoundingClientRect()
      if (ev.ctrlKey || ev.metaKey)
        zoom(Math.exp(-ev.deltaY * 0.009), ev.clientX - r.left, ev.clientY - r.top)
      else {
        x -= ev.deltaX
        y -= ev.deltaY
        move()
      }
    }
    world.onfocusin = (ev) => {
      if (ev.target.dataset.file) choose(ev.target.dataset.file)
    }
    world.ondblclick = (ev) => {
      const file = ev.target.closest('[data-file]')?.dataset.file
      if (file) {
        choose(file)
        tools.querySelector('[data-a^="layout:"]')?.click()
      }
    }
    world.onkeydown = (ev) => {
      const el = ev.target.closest('[data-file]')
      if (!el) return
      if (ev.key === 'Enter') {
        ev.preventDefault()
        choose(el.dataset.file)
        tools.querySelector('[data-a^="inspect:"]')?.click()
        return
      }
      const delta = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1] }[
        ev.key
      ]
      if (filter !== 'All' || !delta) return
      const q = shapes.find((a) => a.name === el.dataset.file)
      ev.preventDefault()
      q.x = Math.max(0, q.x + delta[0] * (ev.shiftKey ? 10 : 1))
      q.y = Math.max(20, q.y + delta[1] * (ev.shiftKey ? 10 : 1))
      el.style.left = q.x + 'px'
      el.style.top = q.y + 'px'
      positions[q.name] = { x: q.x, y: q.y }
      localStorage[storage] = JSON.stringify(positions)
    }
    stage.onpointerdown = (ev) => {
      const el = ev.target.closest('[data-file]')
      const shape = el && shapes.find((q) => q.name === el.dataset.file)
      if (shape) choose(shape.name)
      drag = { x: ev.clientX, y: ev.clientY, el, shape }
      ;(el || stage).setPointerCapture(ev.pointerId)
    }
    stage.onpointermove = (ev) => {
      if (!drag) return
      const dx = ev.clientX - drag.x,
        dy = ev.clientY - drag.y
      if (drag.shape && filter === 'All') {
        const q = drag.shape
        q.x = Math.max(0, q.x + dx / scale)
        q.y = Math.max(20, q.y + dy / scale)
        drag.el.style.left = q.x + 'px'
        drag.el.style.top = q.y + 'px'
        positions[q.name] = { x: q.x, y: q.y }
      } else {
        x += dx
        y += dy
        move()
      }
      drag.x = ev.clientX
      drag.y = ev.clientY
    }
    stage.onpointerup = stage.onpointercancel = () => {
      drag = null
      localStorage[storage] = JSON.stringify(positions)
    }
    const obs = new ResizeObserver(() => {
      if (!stage.isConnected) obs.disconnect()
      else fit(false)
    })
    obs.observe(stage)
    draw()
  })
  return `<div id="artboard"><div class="canvas-bar"><select aria-label="Board group"><option>All</option>${groups
    .filter(([, re]) => images.some((k) => re.test(k)))
    .map(([k]) => '<option>' + k + '</option>')
    .join('')}</select>
 <button data-zoom="out" aria-label="Zoom out">−</button><span class="zoom-readout"></span><button data-zoom="in" aria-label="Zoom in">+</button><button data-zoom="fit">Fit</button><button data-zoom="reset">Reset</button><button data-zoom="expand">Expand ↗</button></div>
 <div class="plane" tabindex="0" aria-label="Artwork board"><div class="world"></div></div><div class="board-tools"></div>
 <p>Drag a sheet to arrange it in All. Drag the background to pan. Use ⌘ or Ctrl and scroll to zoom. Positions stay in this browser.</p></div>`
}
export function showcase(p, btn, current) {
  const f = assets(p),
    s = p.steps,
    d = s[5],
    a = p.agency || {},
    count = Object.keys(a.layouts || {}).length
  if (!d)
    return (
      '<div class="panel"><h2>' +
      esc(p.brief.product) +
      '</h2><p>Start with a brief. The studio will design competing identities, choose one and draw its applications.</p>' +
      btn('brief', 'Edit brief') +
      ' ' +
      btn('direct', 'Build my brand', 'primary') +
      '</div>'
    )
  const items = inspect(p),
    passed = items.filter((x) => x.ok).length
  const pages = [
    'website',
    'landing',
    'presentation',
    'welcome',
    'components',
    'motion',
    'launch-email',
    'brand-book',
    'directions',
  ]
    .map((k) => k + '.html')
    .filter((k) => f[k])
  const selected = pages.includes(current) ? current : pages[0]
  const art = (n) =>
    f[n + '.svg']
      ? '<button class="workprint" data-a="inspect:' +
        n +
        '.svg">' +
        f[n + '.svg'] +
        '<span>' +
        esc(n.replaceAll('-', ' ')) +
        ' ↗</span></button>'
      : ''
  const nav =
    btn('board', 'Open canvas ↗') +
    ' ' +
    btn('layout:system', 'Design system') +
    ' ' +
    btn('direct', count ? 'Revise brand' : 'Design layouts', 'primary')
  const card = (title, content, action, label) =>
    '<article><small>' +
    title +
    '</small><h3>' +
    esc(content) +
    '</h3>' +
    btn(action, label) +
    '</article>'
  return `<div class="row section"><h2>Brand board</h2><div class="board-links">${nav}</div></div>
 <div class="project-body">
 <div class="board-hero" style="color:${d.ink};background:${d.paper}">
 <div>${mark(d)}<h2 style="font-family:'${d.display}';font-weight:${weights(p).display}">${esc(s[2].name)}</h2><p style="font-family:'${d.body}'">${esc(s[4].line)}</p></div>
 ${f['illustration.svg'] || f['card-front.svg'] || ''}</div>
 <div class="palette-tools">${['ink', 'paper', 'accent', 'secondary', 'neutral'].map((k) => `<button data-a="colour:${d[k]}" title="Copy ${k}" style="background:${d[k]};color:${fg(d[k])}">${k}<br>${d[k]}</button>`).join('')}</div>
 <div class="quick-links">${card('IDENTITY', d.display + ' / ' + d.body, 'lab', 'Edit identity ↗')}${card('PRODUCTION', count ? count + ' layouts' : 'Layouts pending', count ? 'layouts' : 'direct', count ? 'Open layouts ↗' : 'Design now ↗')}${card('REVIEW', passed + ' of ' + items.length + ' checks', 'audit', 'Read critique ↗')}${card('DELIVERY', Object.keys(f).length + ' files', 'files', 'Browse files ↗')}</div>
 ${count ? '' : '<p class="notice-strip">This project has no authored layouts yet. Design layouts keeps the existing identity and creates original artwork from the brief.</p>'}
 ${['campaign-01', 'campaign-02', 'campaign-03'].some((n) => f[n + '.svg']) ? '<div class="board-header"><h3>Campaign artwork</h3>' + btn('campaigns', 'Launch plan ↗') + '</div><div class="gallery">' + ['campaign-01', 'campaign-02', 'campaign-03'].map(art).join('') + '</div>' : ''}
 ${selected ? `<div id="proofs"><div class="board-header"><h3>Live previews</h3>${btn('layout:' + selected.split('.')[0], 'Edit layout ↗')}</div><div class="actions">${pages.map((k) => btn('proof:' + k, k.split('.')[0].replaceAll('-', ' '), k === selected ? 'selected' : '')).join('')}${btn('narrow', 'Phone / wide') + btn('get:' + selected, 'File ↓')}</div><iframe sandbox class="liveproof" title="${selected}" srcdoc="${esc(f[selected])}"></iframe></div>` : ''}
 <div class="board-header"><h3>In use</h3>${btn('files', 'See all ↗')}</div>
 <div class="gallery">${['card-front', 'card-back', 'repeat', 'box-proof', 'social-square', 'story', 'illustration', 'lockup', 'symbol-on-paper'].map(art).join('')}</div>
 <div class="board-header"><h3>Brand decisions</h3>${btn('book', 'Brand book ↗')}</div>
 <div class="board-notes">${[
   ['Positioning', s[1].position],
   ['Voice', s[4].voice],
   ['Mark', d.symbol],
   ['Layout', d.layout],
   ['Review', s[9]?.verdict],
 ]
   .filter(([, v]) => v)
   .map(([k, v]) => '<details><summary>' + k + '</summary><p>' + esc(v) + '</p></details>')
   .join('')}</div>
 </div>`
}

export function jobView(job, btn) {
  const active = job.status === 'running'
  return `<section class="panel running"><small>FULL STUDIO &nbsp; / &nbsp; ${esc(job.provider)} &nbsp; / &nbsp; ${job.calls} OF ${job.budget} CALLS</small>
 <div class="row"><h2>${esc(active ? job.role : job.status === 'error' ? 'Run paused' : job.status)}</h2>${active ? btn('stop', 'Stop run') : btn('dismiss', 'Back to project')}</div>
 <progress max="${job.expected}" value="${Math.max(0, job.finished ?? job.events.filter((x) => !x.attempt).length - 1)}"></progress>
 <p>${esc(job.message || 'You can leave this view. Keep the studio server running while your agents work.')}</p>
 ${job.events.map((x, i) => `<div class="event"><strong>${String(i + 1).padStart(2, '0')} &nbsp; ${esc(x.role)} ${x.attempt ? '· correction' : ''}</strong><span>${esc(x.provider)} · ${x.finished ? 'Finished' : active ? 'Working…' : 'Paused'}</span></div>`).join('')}
 </section>`
}
export async function png(svg) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const source = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement
    const [, , w, h] = source.getAttribute('viewBox').split(' ').map(Number)
    const canvas = document.createElement('canvas')
    const scale = Math.min(2, 2560 / Math.max(w, h))
    canvas.width = Math.ceil(w < 110 ? 1024 : w * scale)
    canvas.height = Math.ceil((canvas.width * h) / w)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    return await new Promise((resolve, reject) =>
      canvas.toBlob((v) => (v ? resolve(v) : reject(Error('Raster export unavailable')))),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}
