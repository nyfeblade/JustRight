import { faces } from './type-data.mjs'
const styles = Object.fromEntries(
  Object.entries(faces).map(([name, f]) => [
    name,
    `/* ${f.license} */\n@font-face{font-family:"${name}";font-weight:${f.weights};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${f.data}) format("woff2")}`,
  ]),
)
export const typeCSS = (names = Object.keys(faces)) =>
  [...new Set(names)].map((n) => (Object.hasOwn(styles, n) ? styles[n] : '')).join('\n')
export function widthEm(str, font) {
  const face = faces[font]
  let w = 0
  for (const c of str) {
    const units = face?.widths?.[c.codePointAt(0) - 32]
    w += units
      ? units / 1000
      : c.charCodeAt(0) > 255
        ? 1.1
        : font === 'Courier New'
          ? 0.62
          : /[ il.,'!]/.test(c)
            ? 0.4
            : /[a-z0-9]/.test(c)
              ? 0.74
              : 1.04
  }
  return Math.max(0.1, w)
}
// Keep standalone vectors, tokens and web proofs usable without a font server.
export function embed(files) {
  for (const [name, value] of Object.entries(files)) {
    if (!/\.(svg|html|css)$/.test(name)) continue
    const css = typeCSS(Object.keys(faces).filter((k) => value.includes(k)))
    if (!css) continue
    if (name.endsWith('.html')) files[name] = value.replace('<style>', () => '<style>' + css)
    else if (name.endsWith('.css')) files[name] = css + '\n' + value
    else
      files[name] = value.replace(
        /^<svg[^>]*>/,
        (root) => root + '<style>' + css.replaceAll('&', '&amp;') + '</style>',
      )
  }
  return files
}

// Size a headline from the narrowest container in which it appears.
// Include trailing punctuation so it cannot wrap onto a line of its own.
export function headlineSize(str, font, preferred = 14) {
  const longest = Math.max(
    ...str
      .trim()
      .split(/\s+/)
      .map((word) => widthEm(word, font)),
  )
  return Math.max(4, Math.min(preferred, 94 / longest)).toFixed(2) + 'cqw'
}
