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
  if (s[3]) {
    let directions = boards.map((k) => readBoard(s[3][k]))
    add(
      'Distinct routes',
      directions.map((x) => x.title).join(' / '),
      new Set(directions.map((x) => x.motif)).size === 3 &&
        new Set(directions.map((x) => x.title.toLowerCase())).size === 3,
    )
  }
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
      route.title + ' · ' + route.display,
      route.display === d.display && route.accent.toLowerCase() === d.accent.toLowerCase(),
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
  return checks
}
