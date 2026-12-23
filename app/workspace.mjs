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
export function showcase(p, btn, current) {
  const files = assets(p),
    count = Object.keys(files).length,
    d = p.steps[5]
  if (!d)
    return (
      '<div class="panel"><h2>Production starts at Identity</h2><p>Finish the brand to see the work here. Each completed assignment is saved.</p>' +
      btn('direct', 'Build my brand', 'primary') +
      '</div>'
    )
  const art = (key, bg = d.paper) =>
    files[key]
      ? `<button class="artwork" data-a="inspect:${key}" style="background:${bg}">${files[key]}<span>${esc(key)} ↗</span></button>`
      : ''
  const pages = {
    'landing.html': 'Website',
    'presentation.html': 'Slides',
    'welcome.html': 'Onboarding',
    'components.html': 'UI kit',
    'motion.html': 'Motion',
    'launch-email.html': 'Email',
  }
  const selected = files[current] ? current : 'components.html'
  return `<div class="row section"><h2>Production</h2><div>${btn('lab', 'Edit identity')} ${btn('bundle', 'All ' + count + ' files ↓', 'primary')}</div></div>
 <div class="gallery">
 <div class="feature-art" style="background:${d.ink};color:${d.paper};font-family:'${d.display}'">${mark(d)}<b>${esc(p.steps[2].name)}</b></div>
 ${art(files['illustration.svg'] ? 'illustration.svg' : 'sculpture.svg', d.secondary)}${art('repeat.svg', d.paper)}
 ${art('campaign-01.svg', d.ink)}${art('campaign-02.svg', d.paper)}${art('campaign-03.svg', d.paper)}
 </div>
 <div class="spread">${art('card-front.svg', d.ink)}${art('card-back.svg', d.paper)}</div>
 <div id="proofs" class="actions">${Object.entries(pages)
   .filter(([k]) => files[k])
   .map(([k, n]) => btn('proof:' + k, n, k === selected ? 'selected' : ''))
   .join('')}${btn('narrow', 'Mobile / wide')}${btn('get:' + selected, 'Download ↓')}</div>
 <iframe sandbox class="liveproof" title="${pages[selected]}" srcdoc="${esc(files[selected])}"></iframe>
 ${p.steps.length < 10 ? btn('direct', 'Finish the brand', 'primary') : ''}`
}
export function jobView(job, btn) {
  const active = job.status === 'running'
  return `<section class="panel running"><small>FULL STUDIO &nbsp; / &nbsp; ${esc(job.provider)} &nbsp; / &nbsp; ${job.calls} OF ${job.budget} CALLS</small>
 <div class="row"><h2>${esc(active ? job.role : job.status === 'error' ? 'Run paused' : job.status)}</h2>${active ? btn('stop', 'Stop run') : btn('dismiss', 'Back to project')}</div>
 <progress max="${job.expected}" value="${Math.max(0, job.events.filter((x) => !x.attempt).length - 1)}"></progress>
 <p>${esc(job.message || 'You can leave this view. Keep the studio server running while your agents work.')}</p>
 ${job.events.map((x, i) => `<div class="event"><strong>${String(i + 1).padStart(2, '0')} &nbsp; ${esc(x.role)} ${x.attempt ? '· correction' : ''}</strong><span>${esc(x.provider)} · ${i < job.events.length - 1 ? 'Finished' : active ? 'Working…' : 'Paused'}</span></div>`).join('')}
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
