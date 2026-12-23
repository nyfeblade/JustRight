import { promisify } from 'node:util'
import { execFile } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { assets, esc, mark } from './app/design.mjs'
import { teams } from './app/agency.mjs'
import { readBoard } from './app/core.mjs'

const exec = promisify(execFile)
export function browserPath() {
  const override = process.env.BRAND_STUDIO_BROWSER
  if (override === 'off') return
  const roots = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)']].filter(Boolean)
  return (
    override
      ? [override]
      : [
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
          '/Applications/Chromium.app/Contents/MacOS/Chromium',
          '/usr/bin/google-chrome',
          '/usr/bin/chromium',
          '/usr/bin/chromium-browser',
          ...roots.flatMap((dir) => [
            join(dir, 'Google/Chrome/Application/chrome.exe'),
            join(dir, 'Microsoft/Edge/Application/msedge.exe'),
          ]),
        ]
  ).find((path) => existsSync(path))
}
export function proofPage(p, kind) {
  const f = assets(p),
    d = p.steps[5]
  const img = (k) =>
    f[k]
      ? `<img src="data:image/svg+xml;base64,${Buffer.from(f[k]).toString('base64')}" alt="${esc(k)}">`
      : ''
  const sizes = (q, ink, paper) =>
    `<div class="sizes" style="color:${ink};background:${paper}">${[16, 24, 48].map((n) => mark(q).replace('<svg', `<svg width="${n}" height="${n}"`)).join('')}</div>`
  const panel = kind === 'jury'
  const single = !['jury', 'review'].includes(kind)
  const page = single ? f[kind + '.html'] : f['website.html'] || f['landing.html']
  const site = (width, height, scale) =>
    '<div style="width:' +
    Math.round(width * scale) +
    'px;height:' +
    Math.round(height * scale) +
    'px;overflow:hidden"><iframe sandbox title="Website at ' +
    width +
    'px" width="' +
    width +
    '" height="' +
    height +
    '" style="border:0;transform-origin:top left;transform:scale(' +
    scale +
    ')" src="data:text/html;base64,' +
    Buffer.from(page).toString('base64') +
    '"></iframe></div>'
  const body = single
    ? page
      ? '<div style="display:flex;gap:12px">' +
        site(1360, 1700, 0.72) +
        site(390, 1300, 0.93) +
        '</div>'
      : '<div style="height:1120px">' +
        img(kind + '.svg').replace(
          '<img',
          '<img style="width:100%;height:100%;object-fit:contain"',
        ) +
        '</div>'
    : panel
      ? `<div class="jury">${teams
          .map((k, i) => {
            const q = p.agency[k],
              b = readBoard(q.board)
            return `<article><h2>0${i + 1}</h2>${img('proposal-' + k + '.svg')}${sizes(q, b.ink, b.paper)}${sizes(q, b.paper, b.ink)}</article>`
          })
          .join('')}</div>`
      : `<div class="review">
    <article>${img('card-front.svg')}${sizes(d, d.ink, d.paper)}${sizes(d, d.paper, d.ink)}</article>
    <article>${img('illustration.svg')}</article>
    <article>${img('box-proof.svg') || img('app-icon.svg')}</article>
    <article>${img('campaign-01.svg')}</article>
    <article>${img('campaign-02.svg')}</article>
    <article>${img('campaign-03.svg')}</article>
  </div><div class="bottom">${img('package-insert.svg') || img('social-wide.svg')}${img('box-sleeve.svg') || img('card-back.svg')}</div>`
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src data:; img-src data:; font-src data:; style-src 'unsafe-inline'"><style>*{box-sizing:border-box}body{margin:0;padding:20px;background:#edece9;font:18px system-ui}img{display:block;width:100%;height:auto}.review article>img{max-height:510px;object-fit:contain}h2{margin:4px 0 14px}.jury,.review,.bottom{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.bottom{margin-top:16px;grid-template-columns:2fr 3fr}.sizes{height:96px;display:flex;align-items:center;justify-content:space-evenly}.jury article,.review article{min-width:0}</style><body>${body}${single || panel || !page ? '' : '<div style="display:flex;gap:16px;margin-top:16px">' + site(1360, 888, 0.72) + site(390, 684, 0.935) + '</div>'}</body></html>`
}
// Render only validated local artwork. Use an isolated browser profile and never load client URLs.
export async function renderProof(project, kind) {
  const browser = browserPath()
  if (!browser) return null
  const dir = mkdtempSync(join(tmpdir(), 'justright-proof-'))
  try {
    const path = join(dir, 'sheet.html'),
      image = join(dir, 'sheet.png')
    writeFileSync(path, proofPage(project, kind))
    await exec(
      browser,
      [
        '--headless',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-sync',
        '--disable-extensions',
        '--disable-background-networking',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--user-data-dir=' + join(dir, 'profile'),
        '--window-size=' +
          (kind === 'jury' ? '1480,877' : kind === 'review' ? '1400,2290' : '1400,1270'),
        '--virtual-time-budget=1400',
        '--screenshot=' + image,
        pathToFileURL(path).href,
      ],
      { timeout: 25000 },
    )
    const png = readFileSync(image)
    if (png.length < 12000) throw Error('Empty proof')
    return png
  } finally {
    rmSync(dir, { force: true, recursive: true, maxRetries: 3 })
  }
}
