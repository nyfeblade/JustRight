import { layoutChecks } from './canvas.mjs'
import { boards, readBoard, ratio } from './core.mjs'

// Sample the same even-odd polygons we export, including quadratic and cubic curves.
export function raster(path, size = 16) {
  const edges = []
  let x = 0,
    y = 0
  function line(a, b) {
    edges.push([x, y, a, b])
    x = a
    y = b
  }
  let start
  for (const part of path.match(/[A-Z][^A-Z]*/g)) {
    let cmd = part[0],
      v = part
        .slice(1)
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(Number)
    if (cmd === 'Z') {
      line(...start)
      continue
    }
    while (v.length) {
      if (cmd === 'M') {
        x = v.shift()
        y = v.shift()
        start = [x, y]
        cmd = 'L'
      } else if (cmd === 'L') line(v.shift(), v.shift())
      else if (cmd === 'H') line(v.shift(), y)
      else if (cmd === 'V') line(x, v.shift())
      else if (cmd === 'C' || cmd === 'Q') {
        const a = x,
          b = y,
          [c, d] = v.splice(0, 2),
          [e, f] = v.splice(0, 2)
        const [g, h] = cmd === 'C' ? v.splice(0, 2) : [e, f]
        for (let j = 1; j <= 12; j++) {
          let t = j / 12,
            s = 1 - t
          let bez = (p, q, r, u) =>
            cmd === 'C'
              ? s ** 3 * p + 3 * s * s * t * q + 3 * s * t * t * r + t ** 3 * u
              : s * s * p + 2 * s * t * q + t * t * r
          line(bez(a, c, e, g), bez(b, d, f, h))
        }
      } else throw Error('Unsupported path')
    }
  }
  let pixels = 0,
    rows = []
  for (let j = 0; j < size; j++) {
    let y = ((j + 0.5) * 100) / size,
      row = ''
    const cuts = edges
      .filter(([a, b, c, d]) => b > y !== d > y)
      .map(([a, b, c, d]) => a + ((y - b) * (c - a)) / (d - b))
      .sort((a, b) => a - b)
    let k = 0
    for (let i = 0; i < size; i++) {
      while (k < cuts.length && cuts[k] < ((i + 0.5) * 100) / size) k++
      pixels += k % 2
      row += k % 2 ? '#' : '.'
    }
    rows.push(row)
  }
  return { pixels, rows }
}
export function inspect(p) {
  const s = p.steps,
    d = s[5],
    checks = []
  function add(name, value, ok) {
    checks.push({ name, value, ok })
  }
  if (s[3]) checks.push(...directionChecks(p))
  if (d) {
    let r = ratio(d.ink, d.paper),
      bitmap = raster(d.mark)
    add('Text contrast', r.toFixed(2) + ' to 1', r >= 4.5)
    add(
      '16 px symbol',
      bitmap.pixels + ' of 256 samples filled',
      bitmap.pixels >= 16 && bitmap.pixels <= 238,
    )
    add(
      'Accent visibility',
      'On ink or paper',
      Math.max(ratio(d.accent, d.paper), ratio(d.accent, d.ink)) >= 3,
    )
    const route = readBoard(s[3][boards[['one', 'two', 'three'].indexOf(s[3].pick)]])
    add(
      'Selected direction',
      routeTitle(s[3][boards[['one', 'two', 'three'].indexOf(s[3].pick)]], s[2]?.name) +
        ' · ' +
        route.display,
      route.display === d.display &&
        ['ink', 'paper', 'accent'].every((k) => route[k].toLowerCase() === d[k].toLowerCase()),
    )
    const words = s[4].line.split(/\s+/).length
    add('Signature line', words + ' words', words < 9)
  }
  if (s[7]) {
    const x = s[7],
      claims = [s[4].pitch, x.headline, x.intro, x.email, x.social, x.sections].join(' ')
    add(
      'Customer copy',
      'Check for draft labels and placeholders',
      !/(\b(TBD|Lorem ipsum|TODO|insert here)\b|\[your |\{\{)/i.test(claims),
    )
    add('Headline', x.headline.split(/\s+/).length + ' words', x.headline.split(/\s+/).length < 10)
  }
  return checks.concat(layoutChecks(p))
}

// OKLab distance in the same sRGB colour space used by our SVG and web exports.
export function colourDistance(a, b) {
  function lab(c) {
    const [r, g, b] = c
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    const l = Math.cbrt(0.41222147 * r + 0.53633254 * g + 0.05144599 * b),
      m = Math.cbrt(0.2119035 * r + 0.68069955 * g + 0.10739696 * b),
      s = Math.cbrt(0.08830246 * r + 0.28171884 * g + 0.6299787 * b)
    return [
      0.21045426 * l + 0.79361779 * m - 0.00407205 * s,
      1.9779985 * l - 2.42859221 * m + 0.45059371 * s,
      0.02590404 * l + 0.78277177 * m - 0.80867577 * s,
    ]
  }
  const x = lab(a),
    y = lab(b)
  return Math.hypot(...x.map((v, i) => v - y[i]))
}
export function shapeOverlap(a, b) {
  const x = raster(a, 32).rows.join(''),
    y = raster(b, 32).rows.join('')
  let intersection = 0,
    union = 0
  for (let i = 0; i < x.length; i++) {
    if (x[i] === '#' || y[i] === '#') union++
    if (x[i] === '#' && y[i] === '#') intersection++
  }
  return intersection / Math.max(1, union)
}
export function differences(x, y) {
  const a = readBoard(x.board),
    b = readBoard(y.board),
    issues = []
  if (a.motif === b.motif) issues.push('use a different motif from ' + a.motif)
  if (a.display === b.display) issues.push('choose a different display family from ' + a.display)
  if (colourDistance(a.accent, b.accent) < 0.105)
    issues.push('change hue substantially from ' + a.accent)
  if (x.mark && y.mark && shapeOverlap(x.mark, y.mark) > 0.81)
    issues.push('redraw the silhouette with different negative space')
  return issues
}
export function routeTitle(raw, name) {
  const v = readBoard(raw)
  return v.title.toLowerCase() === name?.trim().toLowerCase() ? v.motif : v.title
}
export function directionChecks(p) {
  const s = p.steps,
    parts = boards.map((k, i) => ({
      board: s[3][k],
      mark: p.agency?.[['form', 'story', 'culture'][i]]?.mark,
    }))
  const names = parts.map((r) => routeTitle(r.board, s[2]?.name))
  const compare = (fn) =>
    [
      [0, 1],
      [1, 2],
      [0, 2],
    ].map(([i, j]) => fn(parts[i], parts[j]))
  const result = [
    {
      name: 'Distinct routes',
      value: names.join(' / '),
      ok: new Set(parts.map((x) => readBoard(x.board).motif)).size === 3,
    },
  ]
  const accents = compare((a, b) =>
    colourDistance(readBoard(a.board).accent, readBoard(b.board).accent),
  )
  result.push({
    name: 'Palette separation',
    value: 'Closest accents · ' + Math.min(...accents).toFixed(3) + ' OKLab',
    ok: Math.min(...accents) >= 0.105,
  })
  const type = parts.map((part) => readBoard(part.board).display)
  result.push({ name: 'Type contrast', value: type.join(' / '), ok: new Set(type).size === 3 })
  if (parts.every((part) => part.mark)) {
    const overlap = Math.max(...compare((a, b) => shapeOverlap(a.mark, b.mark)))
    result.push({
      name: 'Silhouette separation',
      value: 'Largest overlap · ' + Math.round(100 * overlap) + '%',
      ok: overlap <= 0.81,
    })
  }
  return result
}
