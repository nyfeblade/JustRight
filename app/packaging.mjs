import { widthEm } from './type.mjs'

// Measured lines with a floor on type size. Anything longer continues on a new face.
export function textPages(copy, font, width, height, max, min) {
  const words = copy
    .trim()
    .split(/(\n+)|[^\S\n]+/)
    .filter(Boolean)
  const longest = Math.max(
    0,
    ...words.filter((w) => !w.startsWith('\n')).map((w) => widthEm(w, font)),
  )
  function wrap(size) {
    const lines = []
    let current = ''
    const fits = (t) => widthEm(t, font) * size <= width * 0.955
    for (let word of words) {
      if (word.startsWith('\n')) {
        if (current) lines.push(current)
        if (word.length > 1) lines.push('')
        current = ''
        continue
      }
      if (current && !fits(current + ' ' + word)) {
        lines.push(current)
        current = ''
      }
      if (!fits(word)) {
        for (const c of word) {
          if (word.startsWith('\n')) {
            if (current) lines.push(current)
            if (word.length > 1) lines.push('')
            current = ''
            continue
          }
          if (current && !fits(current + c)) {
            lines.push(current)
            current = ''
          }
          current += c
        }
      } else current += (current ? ' ' : '') + word
    }
    if (current) lines.push(current)
    return lines
  }
  for (let size = max; size >= min; size--) {
    const lineHeight = Math.ceil(size * 1.29)
    const cap = Math.max(1, Math.floor(height / lineHeight))
    if (
      size !== min &&
      (widthEm(copy, font) * size > width * cap || longest * size > width * 0.955)
    )
      continue
    const lines = wrap(size)
    if (size !== min && lines.length > cap) continue
    const pages = []
    for (let i = 0; i < lines.length; i += cap) pages.push(lines.slice(i, i + cap))
    return { pages, size, lineHeight }
  }
}
export function packageArt(q, d, name, { rect, path, text, svg, esc }) {
  const { ink, paper, body, accent } = d
  const out = {}
  const front =
    rect(0, 0, 660, 880, paper) +
    rect(0, 0, 660, 16, accent) +
    text(name, 46, 126, 568, 88, ink) +
    path(d.mark, 122, 224, 416, ink) +
    text(q.face, 46, 802, 568, 44, ink)
  const spine =
    rect(0, 0, 188, 880, ink) +
    `<g transform="translate(70,52) rotate(90)">${text(q.side, 0, 0, 776, 46, paper)}</g>`
  function pages(copy, insert) {
    const { pages, size, lineHeight } = textPages(
      copy,
      body,
      insert ? 916 : 568,
      insert ? 416 : 542,
      insert ? 48 : 30,
      insert ? 21 : 19,
    )
    const x = insert ? 62 : 46,
      y = insert ? 170 : 219,
      fg = insert ? paper : ink,
      bg = insert ? ink : paper
    return pages.map((lines, i) => {
      const label = pages.length > 1 ? name + '   /   ' + (i + 1) + ' of ' + pages.length : name
      return (
        rect(0, 0, insert ? 1040 : 660, insert ? 700 : 880, bg) +
        path(d.mark, x, insert ? 44 : 51, insert ? 82 : 102, fg) +
        lines
          .map(
            (line, j) =>
              `<text x="${x}" y="${y + size + lineHeight * j}" font-family="${body}" font-size="${size}" fill="${fg}">${esc(line)}</text>`,
          )
          .join('') +
        text(label, x, insert ? 646 : 822, insert ? 910 : 566, insert ? 32 : 26, fg)
      )
    })
  }
  const back = pages(q.back, false),
    inserts = pages(q.insert, true)
  out['box-front.svg'] = svg(660, 880, front)
  out['box-sleeve.svg'] = svg(
    1696,
    880,
    front +
      `<g transform="translate(660 0)">${spine}</g><g transform="translate(848 0)">${back[0]}</g><g transform="translate(1508 0)">${spine}</g>`,
  )
  out['box-proof.svg'] = svg(
    1100,
    1200,
    rect(0, 0, 1100, 1200, d.neutral) +
      `<ellipse cx="559" cy="1090" rx="414" ry="60" fill="${ink}" opacity=".12"/><g transform="matrix(1 .13 0 1 125 148)">${front}</g><g transform="matrix(1 -.48 0 1 785 233.8)">${spine}</g><path fill="${ink}" d="M125 148 L313 57.76 L973 143.56 L785 233.8Z"/>`,
  )
  inserts.forEach(
    (art, i) =>
      (out[i ? 'package-insert-' + (i + 1) + '.svg' : 'package-insert.svg'] = svg(1040, 700, art)),
  )
  back.slice(1).forEach((art, i) => (out['box-back-' + (i + 2) + '.svg'] = svg(660, 880, art)))
  out['print-notes.txt'] = [
    q.face,
    q.side,
    q.back,
    q.insert,
    q.finish,
    q.proof,
    `Insert pages ${inserts.length}. Back panels ${back.length}. Keep all numbered continuation sheets together.`,
    'Concept artwork only. Confirm measurements, bleed, folds, stock and any required declarations before production.',
  ].join('\n\n')
  return out
}
