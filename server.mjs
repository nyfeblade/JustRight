import { cleanAgency, departments, task, cleanPart } from './app/agency.mjs'
import http from 'node:http'
import fs from 'node:fs'
import { run } from './providers.mjs'
import { queue } from './jobs.mjs'
import { inspect } from './app/quality.mjs'
import { randomUUID } from 'node:crypto'

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { validate, prompt, stages } from './app/core.mjs'
import { demo } from './app/demo.mjs'
import { assets } from './app/design.mjs'
const root = path.dirname(fileURLToPath(import.meta.url)),
  dir = process.env.BRAND_STUDIO_DATA || path.join(root, 'projects')
fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
const port = Number(process.env.BRAND_STUDIO_PORT || process.env.PORT || 3000),
  host = '127.0.0.1:' + port
const file = (id) => {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw Error('Invalid ID')
  return path.join(dir, id + '.json')
}
const get = (id) => JSON.parse(fs.readFileSync(file(id), 'utf8'))
function save(input) {
  let { id, brief, steps = [], rev = 0, note = '' } = input
  if (!id) {
    id = randomUUID()
    rev = 0
  } else if (get(id).rev !== rev) throw Error('Project changed. Reload before editing.')
  if (
    typeof brief?.product !== 'string' ||
    !brief.product.trim() ||
    Object.values(brief).some((v) => typeof v !== 'string') ||
    typeof note !== 'string'
  )
    throw Error('Describe your product first')
  const p = {
    id,
    archived: input.archived === true,
    projectName:
      typeof input.projectName === 'string' ? input.projectName.trim().slice(0, 120) : '',
    brief,
    agency: cleanAgency(input.agency),
    steps: steps.map((o, i) => validate(i, o)),
    rev: rev + 1,
    note,
    time: Date.now(),
  }
  if (input.delivery && p.steps.length === 10) {
    const { status, log, calls, edits } = input.delivery
    if (
      !['Passed studio checks', 'Needs attention'].includes(status) ||
      !Number.isInteger(calls) ||
      !Array.isArray(log) ||
      !Array.isArray(edits) ||
      !edits.every((x) => typeof x === 'string')
    )
      throw Error('Malformed delivery summary')
    p.delivery = { status, log, calls, edits }
  }
  let f = file(id),
    data = JSON.stringify(p)
  if (data.length > 750000) throw Error('Project too large')
  if (rev) {
    fs.mkdirSync(f + '.history', { recursive: true, mode: 0o700 })
    fs.copyFileSync(f, path.join(f + '.history', rev + '.json'))
    fs.copyFileSync(f, f + '.previous')
  }
  fs.writeFileSync(f + '.tmp', data, { mode: 0o600 })
  fs.renameSync(f + '.tmp', f)
  return p
}
const studio = JSON.parse(fs.readFileSync(path.join(root, 'examples/studio.json'), 'utf8'))
if (!fs.existsSync(path.join(dir, '.installed'))) {
  const sample = save(demo),
    first = save(studio)
  fs.writeFileSync(
    path.join(dir, '.installed'),
    JSON.stringify({ first: first.id, sample: sample.id }),
  )
}
const seeds = JSON.parse(fs.readFileSync(path.join(dir, '.installed'), 'utf8'))
// Upgrade only the original unedited samples. Keep the prior version in history.
for (const [id, seed] of [
  [seeds.sample, demo],
  [seeds.first, studio],
]) {
  if (!id || !fs.existsSync(file(id))) continue
  const original = get(id)
  if (original.rev === 1 && !original.agency && seed.brief.product === original.brief.product)
    save({ ...original, agency: seed.agency })
}
const list = () =>
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => get(f.slice(0, -5)))
    .sort((a, b) => b.time - a.time)
const job = queue({ get, save, run })
function bridge(action, b) {
  if (action === 'list')
    return list().map(({ id, rev, brief, steps, projectName, archived }) => ({
      projectName,
      archived,
      id,
      rev,
      product: brief.product,
      completed: steps.length,
    }))
  if (action === 'create') return save({ brief: b.brief })
  let p = get(b.id),
    i = p.steps.length
  if (action === 'assignment') {
    if (!departments.includes(b.role)) throw Error('Use one of ' + departments.join(', '))
    return { id: p.id, rev: p.rev, prompt: task(p, b.role, b.note || '') }
  }
  if (action === 'deliver') {
    if (b.rev !== p.rev) throw Error('Stale revision')
    const agency = { ...p.agency, [b.role]: cleanPart(b.role, b.result) }
    if (b.role === 'cycle' && p.agency?.cycle) {
      agency.archive = [
        ...(p.agency.archive || []),
        { ...p.agency.cycle, tracker: p.agency.tracker },
      ]
      agency.tracker = []
    }
    return save({ ...p, delivery: undefined, agency })
  }
  if (action === 'read') return { ...p, next: i < stages.length ? prompt(p) : null }
  if (action === 'assets' || action === 'file') {
    const files = assets(p)
    if (b.filename && !Object.hasOwn(files, b.filename)) throw Error('Unknown asset')
    return b.filename ? files[b.filename] : files
  }
  if (action === 'inspect')
    return { checks: inspect(p), files: Object.keys(assets(p)), delivery: p.delivery }
  if (action === 'submit') {
    if (b.rev !== p.rev || i !== b.index) throw Error('Read current revision and stage first')
    p.steps.push(validate(i, b.result))
    p.note = ''
    return save(p)
  }
  throw Error('Unknown action')
}
http
  .createServer(async (req, res) => {
    try {
      if (
        ![host, 'localhost:' + port].includes(req.headers.host) ||
        (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
      )
        throw Error('Invalid origin')
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('X-Frame-Options', 'DENY')
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; base-uri 'none'",
      )
      if (req.method === 'GET') {
        if (req.url === '/health') {
          res.end('justright-web-v4')
          return
        }
        const f = req.url === '/' ? 'index.html' : req.url.slice(1)
        if (
          ![
            'index.html',
            'style.css',
            'main.mjs',
            'core.mjs',
            'type.mjs',
            'type-data.mjs',
            'packaging.mjs',
            'design.mjs',
            'demo.mjs',
            'visual.mjs',
            'quality.mjs',
            'production.mjs',
            'workspace.mjs',
            'agency.mjs',
            'editor.mjs',
            'desk.mjs',
            'desk.css',
            'editions.mjs',
            'forma.mjs',
            'sans.woff2',
            'italic.woff2',
          ].includes(f)
        ) {
          res.writeHead(404)
          return res.end()
        }
        res.setHeader(
          'Content-Type',
          f.endsWith('.woff2')
            ? 'font/woff2'
            : f.endsWith('html')
              ? 'text/html; charset=utf-8'
              : f.endsWith('css')
                ? 'text/css'
                : 'text/javascript',
        )
        return res.end(fs.readFileSync(path.join(root, 'app', f)))
      }
      if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json')
        throw Error('Expected JSON')
      let raw = ''
      req.setEncoding('utf8')
      for await (let c of req) {
        raw += c
        if (raw.length > 2000000) throw Error('Request too large')
      }
      const b = JSON.parse(raw),
        ctrl = new AbortController()
      res.on('close', () => ctrl.abort())
      let data
      if (req.url === '/studio')
        data = {
          studio,
          seeds,
          config: {
            mcpServers: {
              'brand-studio': {
                command: process.execPath,
                args: [path.join(root, 'mcp.mjs')],
                env: { BRAND_STUDIO_PORT: String(port) },
              },
            },
          },
        }
      else if (['/jobs/start', '/jobs/status', '/jobs/stop'].includes(req.url))
        data = job(req.url.split('/').pop(), b)
      else if (req.url === '/organize') {
        const p = get(b.id)
        if (job('status', b).status === 'running') throw Error('Wait for the active run to finish')
        data = save({ ...p, rev: b.rev, projectName: b.projectName, archived: b.archived })
      } else if (req.url === '/save') data = save({ ...b, delivery: undefined })
      else if (req.url === '/projects') data = list()
      else if (req.url === '/history') {
        const root = file(b.id) + '.history'
        data = fs.existsSync(root)
          ? fs
              .readdirSync(root)
              .filter((x) => /^\d+\.json$/.test(x))
              .map((f) => {
                let { rev, time, steps } = JSON.parse(fs.readFileSync(path.join(root, f)))
                return { rev, time, count: steps.length }
              })
              .sort((a, b) => b.rev - a.rev)
          : []
      } else if (req.url === '/snapshot') {
        if (!Number.isSafeInteger(b.rev)) throw Error('Invalid revision')
        data = JSON.parse(fs.readFileSync(path.join(file(b.id) + '.history', b.rev + '.json')))
      } else if (req.url === '/undo') {
        let p = JSON.parse(fs.readFileSync(file(b.id) + '.previous', 'utf8'))
        data = save({ ...p, rev: b.rev })
      } else if (req.url === '/run') data = await run(b, ctrl.signal)
      else if (req.url === '/agent') data = bridge(b.action, b)
      else throw Error('Unknown request')
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ data }))
    } catch (e) {
      res.writeHead(400)
      res.end(JSON.stringify({ error: e.message }))
    }
  })
  .listen(port, '127.0.0.1', () => console.log('JustRight  http://localhost:' + port))
