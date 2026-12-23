import fs from 'node:fs'
import path from 'node:path'
const [action, id, rev, index, source] = process.argv.slice(2)
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
try {
  if (!['list', 'read', 'submit', 'create', 'assets'].includes(action))
    throw Error('Expected list, read, submit, create or assets. See SKILL.md.')
  const body =
    action === 'create'
      ? { action, brief: json(id) }
      : action === 'submit'
        ? { action, id, rev: Number(rev), index: Number(index), result: json(source) }
        : { action, id }
  const r = await fetch(
    'http://127.0.0.1:' + Number(process.env.BRAND_STUDIO_PORT || 4187) + '/agent',
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) },
  )
  const { data, error } = await r.json()
  if (error) throw Error(error)
  if (action === 'assets' && rev) {
    fs.mkdirSync(rev)
    for (let [file, contents] of Object.entries(data)) {
      if (!/^[\w-]+\.[a-z]+$/.test(file)) throw Error('Unexpected filename')
      fs.writeFileSync(path.join(rev, file), contents, { flag: 'wx' })
    }
    console.log(Object.keys(data).length + ' files exported')
  } else console.log(JSON.stringify(data, null, 2))
} catch (e) {
  console.error(
    e.cause?.code === 'ECONNREFUSED' ? 'Open JustRight or start server.mjs first.' : e.message,
  )
  process.exitCode = 1
}
