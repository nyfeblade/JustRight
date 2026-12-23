import { cleanAgency } from './app/agency.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { direct } from './director.mjs'
import { run } from './providers.mjs'
import { assets } from './app/design.mjs'
import { validate } from './app/core.mjs'

const [action, file, folder, ...options] = process.argv.slice(2)
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
const write = (name, data) =>
  fs.writeFileSync(path.join(folder, name), data, { mode: 0o600, flag: 'wx' })
async function main() {
  if (!['build', 'render'].includes(action) || !file || !folder) {
    console.log(
      'node cli.mjs build brief-or-project.json new-folder --provider "Codex" [--model id] [--limit 48] [--compact]\nnode cli.mjs render project.json new-folder',
    )
    process.exitCode = action === '--help' ? 0 : 1
    return
  }
  let input = read(file)
  let project = input.brief ? input : { brief: input, steps: [] }
  if (
    typeof project.brief.product !== 'string' ||
    !project.brief.product.trim() ||
    !Object.values(project.brief).every((v) => typeof v === 'string')
  )
    throw Error('Supply product and text fields')
  project.agency = cleanAgency(project.agency)
  project.steps = (project.steps || []).map((s, i) => validate(i, s))
  function arg(k) {
    const i = options.indexOf('--' + k)
    return i < 0 ? undefined : options[i + 1]
  }
  const provider = arg('provider')
  if (action === 'build' && !provider)
    throw Error('Choose --provider explicitly before starting any model calls.')
  fs.mkdirSync(folder, { mode: 0o700 })
  if (action === 'build') {
    const controller = new AbortController()
    process.once('SIGINT', () => controller.abort())
    project = await direct({
      project,
      signal: controller.signal,
      agency: !options.includes('--compact'),
      budget: Number(arg('limit') || (options.includes('--compact') ? 32 : 48)),
      call: (_, text, signal, proof) =>
        run(
          { provider, model: arg('model'), key: process.env.BRAND_STUDIO_KEY, text },
          signal,
          proof,
        ),
      save: (p) => {
        const tmp = path.join(folder, '.checkpoint')
        fs.writeFileSync(tmp, JSON.stringify(p, null, 2), { mode: 0o600 })
        fs.renameSync(tmp, path.join(folder, 'checkpoint.json'))
        return p
      },
      progress: ({ calls, role, finished }) => {
        if (!finished) console.error(calls, role)
      },
    })
  }
  const kit = assets(project)
  for (const [name, content] of Object.entries(kit)) write(name, content)
  console.log(Object.keys(kit).length, 'files in', folder, project.delivery?.status || '')
  if (action === 'build' && project.delivery?.status === 'Needs attention') process.exitCode = 2
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
