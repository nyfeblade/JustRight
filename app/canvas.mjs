import {
  formats,
  palette,
  copy,
  needed,
  source,
  groupOf,
  batches,
  systemCheck,
  missing,
} from './briefs.mjs'
import { textPages } from './packaging.mjs'
import { faces } from './type-data.mjs'
import { ratio } from './core.mjs'
export const escape = (x) =>
  String(x ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
function check(ok, why) {
  if (!ok) throw Error(why)
}
const number = (x) => Number.isFinite(x) && Math.abs(x) <= 10000
const point = (x, y) => 'translate(' + x + ' ' + y + ')'
const tokenKeys = ['ink', 'paper', 'accent', 'neutral', 'secondary']
const token = (d, k) => {
  check(tokenKeys.includes(k) && d[k], 'Unknown colour ' + k)
  return d[k]
}
export function weights(p, d = p.steps[5]) {
  const system = p.agency?.system,
    out = {}
  for (const face of ['display', 'body']) {
    const family = d?.[face]
    const text = [system?.idea, d?.type].join(' ')
    const idx = text.indexOf(family + ' ')
    const inferred =
      idx < 0 ? 0 : Number(text.slice(idx + family.length).match(/^ ([1-9]00)\b/)?.[1])
    const [lo, hi] = (faces[family]?.weights || '100 900').split(' ').map(Number)
    const w = d === p.steps[5] ? system?.weights?.[face] || inferred : 0
    out[face] = Math.min(hi, Math.max(lo, w || (face === 'display' ? 700 : 400)))
  }
  return out
}
export function variables(p) {
  const system = p.agency?.system || {}
  const w = weights(p)
  return (
    '--weight-display:' +
    w.display +
    ';--weight-body:' +
    w.body +
    ';' +
    ['space', 'scale', 'radius', 'breakpoints']
      .flatMap((k) =>
        Object.entries(system[k] || {}).map(
          ([name, val]) => '--' + k + '-' + name + ':' + val + 'px',
        ),
      )
      .join(';')
  )
}
const svg = (w, h, v) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${v}</svg>`
export function drawing(p) {
  const d = p.steps[5]
  if (!p.steps[6]?.illustration) return ''
  return svg(
    100,
    100,
    '<title>' +
      escape(p.steps[6].alt) +
      '</title><rect width="100" height="100" fill="' +
      d.secondary +
      '"/>' +
      p.steps[6].illustration
        .split('|')
        .map(
          (path, i) =>
            '<path d="' +
            escape(path.trim()) +
            '" fill-rule="evenodd" fill="' +
            [d.ink, d.accent, d.paper][i] +
            '"/>',
        )
        .join(''),
  )
}
function bindings(p, n) {
  const data = copy(p, n),
    used = new Set()
  const get = (text) => {
    check(typeof text === 'string' && text.length <= 8000, 'Expected text or @key')
    if (!text.startsWith('@')) return text
    const key = text.slice(1)
    check(Object.hasOwn(data, key), 'Unknown binding ' + text + ' (use whole @key strings)')
    used.add(key)
    return data[key]
  }
  function verify() {
    const absent = needed(n).filter((key) => !used.has(key))
    check(!absent.length, 'Missing required content ' + absent.join(', '))
  }
  return { get, used, verify }
}
export function vector(p, n, spec, strict = true, pageIndex = 0, interactive = false) {
  const [W, H] = formats[n],
    d = palette(p, n),
    { get, used, verify } = bindings(p, n)
  const { layers, bg } = spec,
    ink = (k) => token(d, k)
  check(Array.isArray(layers) && layers.length > 0 && layers.length <= 190, 'Expected 1–190 layers')
  const out = [`<rect width="${W}" height="${H}" fill="${ink(bg)}"/>`],
    items = [],
    occupied = [],
    warnings = []
  const bounds = (x, y, w, h) => {
    check([x, y, w, h].every(number) && w > 0 && h > 0, 'Use positive box dimensions')
    check(
      x >= 0 && y >= 0 && x + w <= W + 0.01 && y + h <= H + 0.01,
      'Box ' + [x, y, w, h] + ' outside ' + W + 'x' + H,
    )
  }
  let marks = 0,
    pageCount = 1
  for (const [index, layer] of layers.entries()) {
    check(Array.isArray(layer) && layer.length < 12, 'Unknown layer ' + index)
    if (interactive) out.push('<g data-layer="' + index + '">')
    const [kind, ...args] = layer
    const box = (x, y, w, h, item) => {
      bounds(x, y, w, h)
      const id = item.key || kind
      if (['text', 'mark', 'art'].includes(kind)) {
        for (const r of occupied) {
          const dx = Math.min(x + w, r.x + r.w) - Math.max(x, r.x)
          const dy = Math.min(y + h, r.y + r.h) - Math.max(y, r.y)
          if (dx > 1 && dy > 1 && dx * dy > 0.06 * Math.min(w * h, r.w * r.h))
            warnings.push(id + ' overlaps ' + r.id)
        }
        occupied.push({ x, y, w, h, id })
      }
      items.push({ kind, x, y, w, h, ...item })
    }
    if (groupOf(n) === 'prototype')
      check(
        ['rect', 'circle', 'text', 'mark'].includes(kind),
        'Use text, mark, rect and circle only for native layers',
      )
    if (kind === 'text') {
      const [key, x, y, w, h, max, face = 'body', color = 'ink', align = 'left'] = args
      const value = get(key)
      bounds(x, y, w, h)
      check(
        ['body', 'display'].includes(face) &&
          ['left', 'center', 'right'].includes(align) &&
          number(max) &&
          max >= 6 &&
          max <= 1200,
        'Check text font size, face and alignment',
      )
      const font = d[face]
      const limit = Math.max(6, Math.floor(max))
      // Measure against real font widths. Allow a single capital line to occupy its full box.
      const paginate =
        (key === '@insert' && n === 'package-insert') || (key === '@back' && n === 'box-sleeve')
      const { pages, size, lineHeight } = textPages(
        value,
        font,
        w,
        h,
        limit,
        paginate ? Math.min(18, limit) : 6,
      )
      pageCount = Math.max(pageCount, pages.length)
      check(pages.length <= 50 && (paginate || pages.length <= 1), 'Increase text area for ' + key)
      const lines = pages[paginate ? pageIndex : 0] || [''],
        height = (lines.length - 1) * lineHeight + size
      const baseline = y + (h - height) / 2 + size * 0.84
      if (size < Math.min(max, W >= 650 ? 14 : 11) || height > h + 1)
        warnings.push('Insufficient type area for ' + key)
      const start = x + { left: 0, center: 0.5, right: 1 }[align] * w
      const anchor = { left: 'start', right: 'end', center: 'middle' }[align]
      const weight = weights(p, d)[face]
      const fill = ink(color)
      box(x, y + (h - height) / 2, w, height, {
        key,
        text: lines.join('\n'),
        face,
        align,
        size,
        lineHeight,
        weight,
        color,
      })
      let background = ink(bg)
      for (const q of items)
        if (q.kind === 'rect' && x >= q.x && x + w <= q.x + q.w && y >= q.y && y + h <= q.y + q.h)
          background = ink(q.color)
      if (ratio(fill, background) < (size >= 24 ? 3 : 4.5))
        warnings.push('Low text contrast for ' + key)
      for (const [i, line] of lines.entries())
        out.push(
          `<text data-field="${key.startsWith('@') ? escape(key.slice(1)) : ''}" x="${start}" y="${baseline + i * lineHeight}" fill="${fill}" font-family="${escape(font)}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${face === 'display' ? '-.028em' : '0'}">${escape(line)}</text>`,
        )
    } else if (kind === 'mark' || kind === 'art') {
      const [x, y, w, color = 'ink'] = args
      used.add(kind)
      box(x, y, w, w, { color })
      if (kind === 'mark') {
        check(++marks === 1, 'Use one complete mark')
        check(['ink', 'paper'].includes(color), 'Keep mark in ink or paper')
        out.push(
          `<path transform="${point(x, y)} scale(${w / 100})" fill="${ink(color)}" d="${escape(d.mark)}" fill-rule="evenodd"/>`,
        )
      } else {
        const art = drawing(p)
        check(art, 'No illustration available')
        out.push('<g transform="' + point(x, y) + ' scale(' + w / 100 + ')">' + art + '</g>')
      }
    } else if (kind === 'rect') {
      const [x, y, w, h, color, r = 0] = args
      check(number(r) && r >= 0, 'Invalid radius')
      box(x, y, w, h, { color, r })
      out.push(
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ink(color)}" rx="${r}"/>`,
      )
    } else if (kind === 'circle') {
      const [cx, cy, r, color] = args
      check([cx, cy, r].every(number), 'Invalid circle')
      box(cx - r, cy - r, r * 2, r * 2, { r, color })
      out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ink(color)}"/>`)
    } else if (kind === 'line') {
      const [x, y, u, v, color, w] = args
      check(
        [x, y, u, v, w].every(number) &&
          w > 0 &&
          Math.min(x, y, u, v) >= 0 &&
          Math.max(x, u) <= W &&
          Math.max(y, v) <= H,
        'Invalid line coordinates',
      )
      out.push(`<path d="M${x} ${y}L${u} ${v}" stroke="${ink(color)}" stroke-width="${w}"/>`)
    } else if (kind === 'path') {
      const [path, color] = args
      check(
        typeof path === 'string' && path.length < 8000 && /^M[MLCQHVZ\d\s,.-]+$/.test(path),
        'Use absolute path commands only',
      )
      for (const part of path.match(/[A-Z][^A-Z]*/g)) {
        const len = { M: 2, L: 2, C: 6, Q: 4, H: 1, V: 1, Z: 0 }[part[0]]
        const values = part
          .slice(1)
          .trim()
          .split(/[\s,]+/)
          .filter(Boolean)
          .map(Number)
        check(
          len
            ? values.length &&
                values.length % len === 0 &&
                values.every(
                  (v, i) => number(v) && v >= 0 && v <= (part[0] === 'V' || i % 2 ? H : W),
                )
            : !values.length,
          'Invalid or off-canvas path at ' + part.slice(0, 30),
        )
      }
      out.push(`<path d="${path}" fill="${ink(color)}" fill-rule="evenodd"/>`)
    } else throw Error('Unsupported primitive ' + kind)
    if (interactive) out.push('</g>')
  }
  if (strict) verify()
  return { svg: svg(W, H, out.join('')), items, warnings, pageCount }
}

const tags = new Set(
  'main header nav footer article section aside div h1 h2 h3 h4 p a small em strong span b i ul ol li dl dt dd blockquote figure figcaption details summary button label input hr br code address time mark art image'.split(
    ' ',
  ),
)
const cssProps =
  /^(?:display|grid(?:-[a-z-]+)?|flex(?:-[a-z-]+)?|gap|(?:row|column)-gap|justify-[a-z-]+|align-[a-z-]+|place-[a-z-]+|order|columns?|column-[a-z-]+|(?:min-|max-)?(?:width|height|block-size|inline-size)|overflow(?:-[xy])?|background(?:-color|-size|-position|-image|-repeat)?|color|border(?:-[a-z-]+)?|padding(?:-[a-z-]+)?|margin(?:-[a-z-]+)?|font(?:-[a-z-]+)?|text-[a-z-]+|line-height|letter-spacing|word-spacing|word-break|overflow-wrap|vertical-align|box-shadow|box-sizing|opacity|transform(?:-origin)?|translate|scale|rotate|aspect-ratio|object-fit|position|(?:inset|top|bottom|left|right)(?:-[a-z-]+)?|z-index|white-space|cursor|outline(?:-[a-z-]+)?|break-[a-z-]+|page-break-[a-z-]+|animation-(?:duration|delay|timing-function)|transition(?:-[a-z-]+)?|list-style(?:-type|-position)?|writing-mode|hyphens|clip-path|scroll-snap-[a-z-]+)$/
function css(text) {
  check(typeof text === 'string' && text.length < 2000, 'Expected inline CSS declarations')
  return text
    .split(';')
    .filter((t) => t.trim())
    .map((t) => {
      const i = t.indexOf(':'),
        k = t.slice(0, i).trim(),
        value = t.slice(i + 1).trim()
      check(
        i > 0 &&
          cssProps.test(k) &&
          /^[\w#%,.()\s+*/ -]+$/.test(value) &&
          !/(?:\/\*|\*\/|\b(?:fixed|url|expression|image|element|paint|attr|src|env|image-set|-webkit-image-set)\b)/i.test(
            value,
          ),
        'Unsupported CSS declaration ' + t.slice(0, 120),
      )
      for (const m of value.matchAll(/([a-z_-][\w-]*)\s*\(/gi))
        check(
          /^(?:var|calc|min|max|clamp|repeat|minmax|fit-content|rgba?|hsla?|(?:repeating-)?(?:linear|radial|conic)-gradient|cubic-bezier|translate[xy]?|scale[xy]?|rotate|skew[xy]?|polygon|circle|inset)$/i.test(
            m[1],
          ),
          'Unsupported CSS function ' + m[1],
        )
      return k + ':' + value + ';'
    })
    .join('')
}
export function page(p, n, spec, tokens, strict = true) {
  const { get, used, verify } = bindings(p, n),
    d = p.steps[5],
    rules = [],
    warnings = []
  let count = 0,
    anchors = 0,
    movement = false
  const href = /^https:\/\/[^\s]+$/.test(p.brief.destination || '')
    ? escape(p.brief.destination)
    : '#content'
  const draw = (node, depth = 0) => {
    check(++count < 550 && depth < 26, 'Reduce document complexity')
    if (typeof node === 'string') return escape(get(node))
    check(
      Array.isArray(node) && tags.has(node[0]),
      'Use [tag,css,...children] with supported tags. Found ' + JSON.stringify(node).slice(0, 65),
    )
    const [tag, style, ...children] = node
    check(typeof style === 'string', 'Missing CSS string after ' + tag)
    const parts = style.split('|').map(css)
    check(parts.length <= 4, 'At most four CSS parts')
    const [base, mobile, hover, from] = parts,
      id = 'e' + count
    rules.push(`.${id}{${base}}`)
    if (mobile) rules.push(`@media(max-width:760px){.${id}{${mobile}}}`)
    if (hover) rules.push(`.${id}:is(:hover,:focus-visible){${hover}}`)
    if (from) {
      movement = true
      rules.push(
        `@media(prefers-reduced-motion:no-preference){@keyframes ${id}{from{${from}}}.${id}{animation-name:${id};animation-fill-mode:both;${base.includes('animation-duration') ? '' : 'animation-duration:.7s'}}}`,
      )
    }
    const attr = ' class="' + id + '"'
    if (['mark', 'art', 'image'].includes(tag)) {
      used.add(tag)
      let image
      if (tag === 'mark')
        image = svg(
          100,
          100,
          '<path d="' + escape(d.mark) + '" fill-rule="evenodd" fill="currentColor"/>',
        )
      else if (tag === 'art') image = drawing(p)
      else {
        const file = children[0]
        check(
          typeof file === 'string' &&
            Object.hasOwn(formats, file) &&
            Array.isArray(formats[file]) &&
            source(p)[file],
          'Missing vector reference ' + file,
        )
        image = vector(p, file, source(p)[file], false).svg
      }
      check(image, 'Missing ' + tag)
      const label =
        tag === 'mark'
          ? p.steps[2].name
          : tag === 'art'
            ? p.steps[6].alt
            : source(p)[children[0]].intent
      return image.replace(
        '<svg',
        () => '<svg' + attr + ' role="img" aria-label="' + escape(label) + '"',
      )
    }
    if (['br', 'hr', 'input'].includes(tag))
      return (
        '<' +
        tag +
        attr +
        (tag === 'input'
          ? ' aria-label="' + escape(children.length ? get(children[0]) : 'Example') + '"'
          : '') +
        '>'
      )
    if (tag === 'a') anchors++
    const extra = tag === 'a' ? ' href="' + href + '"' : tag === 'button' ? ' type="button"' : ''
    return (
      '<' +
      tag +
      attr +
      extra +
      '>' +
      children.map((c) => draw(c, depth + 1)).join('') +
      '</' +
      tag +
      '>'
    )
  }
  const html = draw(spec.tree)
  if (strict) {
    verify()
    if (['landing', 'website', 'launch-email'].includes(n))
      check(anchors, 'Include an a link to the destination')
    if (n === 'motion') check(movement, 'Add a fourth | CSS section for motion')
    if (['website', 'landing'].includes(n)) check(html.includes('<h1 '), 'Include a semantic h1')
  }
  const cssText = `:root{${tokens(d)};${variables(p)}}*{box-sizing:border-box;min-width:0;margin:0}body{font:var(--weight-body) 16px/1.5 var(--body);color:var(--ink);background:var(--paper);overflow-wrap:anywhere}svg{display:block;width:100%;height:auto;max-width:100%}a{color:inherit}button,input{font:inherit}summary,button{cursor:pointer}:focus-visible{outline:3px solid currentColor;outline-offset:4px}${rules.join('')}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}`
  return {
    html:
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; font-src data:; img-src data:"><title>' +
      escape(p.steps[2].name) +
      ' · ' +
      n +
      '</title>' +
      (n === 'website'
        ? '<meta name="description" content="' + escape(p.agency.web.seo) + '">'
        : '') +
      '<style>' +
      cssText +
      '</style><body id="content">' +
      html +
      '</body></html>',
    warnings,
  }
}
export function checkSpec(p, n, v, strict = true) {
  try {
    check(Object.hasOwn(formats, n), 'Unknown file')
    check(
      v && typeof v.intent === 'string' && v.intent.trim().length >= 5 && v.intent.length < 1600,
      'Describe the design intent',
    )
    check(JSON.stringify(v).length < 65000, 'Reduce canvas size')
    if (Array.isArray(formats[n])) return vector(p, n, v, strict)
    return page(p, n, v, () => '', strict)
  } catch (e) {
    throw Error(n + ': ' + e.message)
  }
}
export function saveDesign(p, k, v, only) {
  if (k === 'system') return { ...p.agency, system: systemCheck(v) }
  check(Object.hasOwn(batches, k), 'Unknown group')
  const names = only ? [only] : Object.keys(batches[k][1])
  check(
    v &&
      typeof v === 'object' &&
      Object.keys(v).length === names.length &&
      names.every((n) => groupOf(n) === k && Object.hasOwn(v, n)),
    'Expected exactly ' + names.join(', '),
  )
  const layouts = { ...source(p), ...v }
  const draft = { ...p, agency: { ...p.agency, layouts } }
  for (const n of names) {
    const result = checkSpec(draft, n, v[n])
    check(!result.warnings.length, n + ': ' + result.warnings.join(', '))
  }
  return draft.agency
}
export function diagnostics(p) {
  const issues = []
  const seen = new Map()
  for (const [n, v] of Object.entries(source(p))) {
    try {
      const result = checkSpec(p, n, v)
      for (const warning of result.warnings) issues.push(n + ': ' + warning)
      const shape =
        v.tree || v.layers.map((a) => (a[0] === 'text' ? ['text', ...a.slice(2, 6)] : a))
      const key = JSON.stringify(shape)
      if (seen.has(key) && !n.includes('lockup')) issues.push(n + ' duplicates ' + seen.get(key))
      seen.set(key, n)
    } catch (e) {
      issues.push(e.message)
    }
  }
  return issues
}
export function layoutChecks(p) {
  if (!p.agency?.system && !p.agency?.layouts) return []
  const issues = diagnostics(p),
    gaps = missing(p, false)
  return [
    {
      name: 'Design coverage',
      ok: !gaps.length,
      value: gaps.length
        ? 'Missing ' + gaps.join(', ')
        : Object.keys(source(p)).length + ' authored layouts',
    },
    {
      name: 'Layout integrity',
      ok: !issues.length,
      value: issues.join(' · ') || 'Bindings, bounds and distinct compositions',
    },
  ]
}
