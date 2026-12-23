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
