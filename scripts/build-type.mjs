import { faces } from '../app/type-data.mjs'
import fs from 'node:fs'
import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: process.env.BROWSER_PATH, headless: true })
const p = await b.newPage(),
  dict = {},
  base = './node_modules/@fontsource-variable/'
try {
  for (const { source } of Object.values(faces)) {
    const [, key, version] = source.match(/@fontsource-variable\/([a-z-]+)@(.+)/)
    const installed = JSON.parse(fs.readFileSync(base + key + '/package.json'))
    if (version !== installed.version) throw Error('Expected ' + source)

    const dir = base + key + '/',
      meta = JSON.parse(fs.readFileSync(dir + 'metadata.json'))
    const license = fs.readFileSync(dir + 'LICENSE', 'utf8').trim()
    if (meta.license.type !== 'OFL-1.1' || /[<>]|[*]\//.test(license))
      throw Error('Check license ' + key)
    const data = fs
      .readFileSync(dir + 'files/' + key + '-latin-wght-normal.woff2')
      .toString('base64')
    const weights = meta.variable.wght.min + ' ' + meta.variable.wght.max
    const widths = await p.evaluate(
      async ({ data, weights }) => {
        const face = new FontFace('Metrics', 'url(data:font/woff2;base64,' + data + ')', {
          weight: weights,
        })
        await face.load()
        document.fonts.add(face)
        const ctx = document.createElement('canvas').getContext('2d')
        const widths = Array.from({ length: 224 }, (_, i) => {
          const test = (weight) => {
            ctx.font = weight + ' 1000px Metrics'
            return ctx.measureText(String.fromCharCode(32 + i)).width
          }
          return Math.ceil(Math.max(test(400), test(700)))
        })
        document.fonts.delete(face)
        return widths
      },
      { data, weights },
    )
    dict[meta.family] = {
      source:
        '@fontsource-variable/' +
        key +
        '@' +
        JSON.parse(fs.readFileSync(dir + 'package.json')).version,
      weights,
      license,
      widths,
      data,
    }
  }
} finally {
  await b.close()
}
fs.writeFileSync(
  'app/type-data.mjs',
  '// Local Latin variable fonts, original licences and advance widths in thousandths of an em.\nexport const faces=' +
    JSON.stringify(dict, null, 1) +
    '\n',
)
