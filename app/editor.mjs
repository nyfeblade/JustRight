import { esc, mark, fg, assets } from './design.mjs'
import { colors, fonts, validate, ratio, readBoard } from './core.mjs'
import { raster } from './quality.mjs'
import { teams } from './agency.mjs'

const opts = (arr, k) =>
  arr.map((v) => '<option ' + (k === v ? 'selected' : '') + '>' + esc(v) + '</option>').join('')
// Preserve all original commands, including single-axis segments.
function points(path) {
  const tokens = path.match(/[A-Z]|\d*\.?\d+/g),
    nodes = []
  let x = 0,
    y = 0,
    i = 0,
    cmd
  while (i < tokens.length) {
    if (/[A-Z]/.test(tokens[i])) cmd = tokens[i++]
    if (cmd === 'Z') continue
    let a = -1,
      b = -1
    if (cmd !== 'V') {
      a = i
      x = +tokens[i++]
    }
    if (cmd !== 'H') {
      b = i
      y = +tokens[i++]
    }
    nodes.push({ x, y, a, b })
  }
  return { tokens, nodes }
}
export function designer(p, { save, btn, go, toast }) {
  if (!p.steps[5])
    return (
      '<div class="panel"><h2>Start with an identity</h2><p>The design workspace opens once the team creates the first mark and palette.</p>' +
      btn('direct', 'Build my brand', 'primary') +
      '</div>'
    )
  const original = p.steps[5],
    choices = [{ title: 'Current', d: original }]
  for (const k of teams) {
    const t = p.agency?.[k]
    if (!t) continue
    const b = readBoard(t.board)
    choices.push({
      title: b.title,
      d: {
        ...original,
        display: b.display,
        accent: b.accent,
        ink: b.ink,
        paper: b.paper,
        mark: t.mark,
        symbol: t.idea,
      },
    })
  }
  let d = { ...original },
    line = p.steps[4].line,
    stack = [],
    redo = [],
    mode = 'system',
    drag,
    active = 0
  const html = `<div class="row section"><h2>Identity lab</h2><div><button id="reset-design">Reset</button> <button id="local-undo">Undo</button> <button id="local-redo">Redo</button> <button class="primary" id="save-design">Apply to brand</button></div></div>
 <div class="lab"><div class="tools"><small>MARK STUDIES</small><div class="variants">${choices.map(({ title, d }, i) => `<button data-v="${i}" title="${esc(title)}" style="background:${d.paper};color:${d.ink}">${mark(d)}<small>${esc(title)}</small></button>`).join('')}</div>
 <small>COLOUR SYSTEM</small><div id="lab-colors"></div>
 <label>Display<select id="lab-display"></select></label><label>Body<select id="lab-body"></select></label>
 <label>Signature line<textarea id="lab-line" rows="2"></textarea></label><label>Vector path<textarea id="lab-path" rows="3"></textarea></label><p id="lab-warning" role="status"></p></div>
 <div><div class="actions">${['system', 'nodes', 'campaign', 'site', 'packaging'].map((k) => '<button data-mode="' + k + '">' + k + '</button>').join('')}</div><div id="drawing"></div></div></div>`
  queueMicrotask(() => {
    const root = document.querySelector('.lab')
    if (!root) return
    const el = (id) => document.getElementById(id),
      view = el('drawing')
    const state = () => ({ d: { ...d }, line, active })
    const snap = () => {
      redo = []
      stack.push(state())
      if (stack.length > 70) stack.shift()
    }
    function draw() {
      el('local-undo').disabled = !stack.length
      el('local-redo').disabled = !redo.length
      root
        .querySelectorAll('[data-mode]')
        .forEach((b) => b.classList.toggle('selected', b.dataset.mode === mode))
      root
        .querySelectorAll('[data-v]')
        .forEach((b) => b.classList.toggle('chosen', Number(b.dataset.v) === active))
      const warn = el('lab-warning'),
        submit = el('save-design')
      try {
        validate(5, d)
        if (!line.trim()) throw Error('Add a signature line.')
        if (raster(d.mark).pixels < 12) throw Error('Mark too small at 16 pixels.')
        warn.textContent = 'Ink on paper · ' + ratio(d.ink, d.paper).toFixed(2) + ' to 1'
        submit.disabled = false
      } catch (err) {
        warn.textContent = err.message
        submit.disabled = true
        return
      }
      const q = { ...p, steps: p.steps.map((v, i) => (i === 5 ? d : i === 4 ? { ...v, line } : v)) }
      if (mode === 'nodes') {
        const { nodes } = points(d.mark)
        view.innerHTML = `<div class="node-view"><svg id="vector" viewBox="-5 -5 110 110" style="background:${d.paper}"><defs><pattern id="points" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r=".22" fill="${d.ink}" opacity=".25"/></pattern></defs><rect width="100" height="100" fill="url(#points)" stroke="${d.ink}" stroke-width=".16" stroke-opacity=".35"/><path fill="${d.ink}" fill-rule="evenodd" d="${d.mark}"/>${nodes.map(({ x, y }, i) => `<circle data-point="${i}" tabindex="0" aria-label="Point ${i + 1} at ${x}, ${y}" cx="${x}" cy="${y}" r="1.35" stroke="#111" stroke-width=".25" fill="#ffb447"/>`).join('')}</svg><p>Drag a node or curve handle. Use the arrow keys for 1 unit or Shift for 5. Horizontal and vertical edges keep their axis.</p></div>`
        return
      }
      if (mode !== 'system') {
        const f = assets(q)
        if (mode === 'site')
          view.innerHTML =
            '<iframe title="Website proof" sandbox srcdoc="' +
            esc(
              f['website.html'] ||
                f['landing.html'] ||
                'Complete Applications to preview the website.',
            ) +
            '"></iframe>'
        if (mode === 'campaign')
          view.innerHTML =
            '<div class="boards">' +
            [1, 2, 3].map((i) => f['campaign-0' + i + '.svg'] || '').join('') +
            '</div>' +
            (f['social-wide.svg'] || '')
        if (mode === 'packaging')
          view.innerHTML = f['box-proof.svg'] || '<p>Generate a box concept in Packaging.</p>'
        return
      }
      view.innerHTML = `<div class="lab-poster" style="color:${d.ink};background:${d.paper};font-family:'${d.display}'"><div>${mark(d)}<b>${esc(p.steps[2].name)}</b></div><span style="font-family:'${d.body}'">${esc(line)}</span></div><div class="lab-scale">${colors.map((k) => `<span style="background:${d[k]};color:${fg(d[k])}">${d[k]}</span>`).join('')}</div><div class="mini"><div style="background:${d.ink};color:${d.paper}">${mark(d)}</div><div style="background:${d.accent};color:${fg(d.accent)};font-family:'${d.display}'">Aa 01</div><div style="background:${d.secondary};color:${fg(d.secondary)}">${[16, 32, 48].map((n) => mark(d).replace('<svg', '<svg width="' + n + '"')).join('')}</div></div><div class="lab-specimen" style="font-family:'${d.body}'">${esc(p.steps[4].pitch)}</div>`
    }
    function sync() {
      el('lab-colors').innerHTML = colors
        .map(
          (k) =>
            '<div class="ink-row"><input aria-label="' +
            k +
            ' colour" type="color" data-color="' +
            k +
            '" value="' +
            (/^#[a-f0-9]{6}$/i.test(d[k]) ? d[k] : '#000000') +
            '">' +
            k +
            '<input aria-label="' +
            k +
            ' hex" maxlength="7" type="text" data-hex="' +
            k +
            '" value="' +
            esc(d[k]) +
            '"></div>',
        )
        .join('')
      for (const k of ['body', 'display']) el('lab-' + k).innerHTML = opts(fonts, d[k])
      el('lab-line').value = line
      el('lab-path').value = d.mark
      draw()
    }
    root.oninput = (e) => {
      const t = e.target,
        k = t.dataset.color
      snap()
      if (k) {
        d[k] = t.value
        t.parentNode.querySelector('[data-hex]').value = t.value
      } else if (t.dataset.hex) {
        const hex = t.value.startsWith('#') ? t.value : '#' + t.value
        d[t.dataset.hex] = hex
        if (/^#[a-f0-9]{6}$/i.test(hex)) t.parentNode.querySelector('[data-color]').value = hex
      } else if (t.id === 'lab-line') line = t.value
      else if (t.id === 'lab-path') d.mark = t.value
      else if (t.id.startsWith('lab-')) d[t.id.slice(4)] = t.value
      draw()
    }
    root.onclick = (e) => {
      const b = e.target.closest('button')
      if (!b) return
      if (b.dataset.v) {
        snap()
        active = +b.dataset.v
        d = { ...choices[active].d }
        sync()
      }
      if (b.dataset.mode) {
        mode = b.dataset.mode
        draw()
      }
    }
    view.onkeydown = (e) => {
      const id = e.target.dataset.point
      if (id === undefined || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key))
        return
      e.preventDefault()
      const path = points(d.mark),
        point = path.nodes[+id],
        slot = e.key === 'ArrowLeft' || e.key === 'ArrowRight' ? point.a : point.b
      if (slot < 0) return
      snap()
      const delta = (e.shiftKey ? 5 : 1) * (['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : -1)
      path.tokens[slot] = Math.min(100, Math.max(0, +path.tokens[slot] + delta))
      d.mark = path.tokens.join(' ')
      sync()
      view.querySelector('[data-point="' + id + '"]')?.focus()
    }
    view.onpointerdown = (e) => {
      if (e.target.dataset.point === undefined) return
      snap()
      const path = points(d.mark)
      drag = { path, node: path.nodes[Number(e.target.dataset.point)], target: e.target }
      view.setPointerCapture(e.pointerId)
    }
    view.onpointermove = (e) => {
      if (!drag) return
      const { path, node, target } = drag
      const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        el('vector').getScreenCTM().inverse(),
      )
      for (const [j, k] of [
        [node.a, 'x'],
        [node.b, 'y'],
      ])
        if (j >= 0) {
          path.tokens[j] = Math.max(0, Math.min(100, Math.round(point[k] * 2) / 2))
          target.setAttribute('c' + k, path.tokens[j])
        }
      d.mark = path.tokens.join(' ')
      view.querySelector('path').setAttribute('d', d.mark)
      el('lab-path').value = d.mark
    }
    view.onlostpointercapture = () => {
      drag = null
      draw()
    }
    el('local-undo').onclick = () => {
      if (stack.length) {
        redo.push(state())
        ;({ d, line, active } = stack.pop())
        sync()
      }
    }
    el('local-redo').onclick = () => {
      if (redo.length) {
        stack.push(state())
        ;({ d, line, active } = redo.pop())
        sync()
      }
    }
    el('reset-design').onclick = () => {
      snap()
      d = { ...original }
      active = 0
      line = p.steps[4].line
      sync()
    }
    el('save-design').onclick = async () => {
      try {
        const steps = p.steps.map((v, i) =>
          i === 5 ? validate(5, d) : i === 4 ? validate(4, { ...v, line }) : v,
        )
        await save({ steps })
        go('lab', 5)
        toast('Applied across the kit. Review checks reflect the new design.')
      } catch (e) {
        toast(e.message)
      }
    }
    sync()
  })
  return html
}
