import { createInterface } from 'node:readline'
const props = {
  id: { type: 'string' },
  role: {
    type: 'string',
    enum: ['market', 'form', 'story', 'culture', 'jury', 'packaging', 'web', 'cycle'],
  },
  filename: { type: 'string' },
  rev: { type: 'integer' },
  index: { type: 'integer' },
  result: { type: 'object', additionalProperties: { type: 'string' } },
  brief: {
    type: 'object',
    properties: { product: { type: 'string' } },
    required: ['product'],
    additionalProperties: { type: 'string' },
  },
}
const tools = [
  ['list', 'List Brand Studio projects'],
  [
    'create',
    'Create a brand project. Supply product and optional audience, constraints, evidence as strings',
    'brief',
  ],
  ['read', 'Read project and next assignment. Index equals steps.length', 'id'],
  [
    'submit',
    'Append one completed assignment using current rev and zero-based index. Confirm creative direction with user if requested.',
    'id',
    'rev',
    'index',
    'result',
  ],
  [
    'assignment',
    'Get a specialist assignment for research, creative competition or production',
    'id',
    'role',
  ],
  ['deliver', 'Save a specialist result using the last project rev', 'id', 'role', 'rev', 'result'],
  ['inspect', 'Get quality checks, release summary and file list', 'id'],
  ['file', 'Retrieve one exported source by filename', 'id', 'filename'],
  ['assets', 'Get brand book and available asset source files', 'id'],
].map(([name, description, ...required]) => ({
  name: 'brand_studio_' + name,
  description,
  inputSchema: {
    type: 'object',
    properties: Object.fromEntries(required.map((k) => [k, props[k]])),
    required,
    additionalProperties: false,
  },
}))
for await (let line of createInterface({ input: process.stdin })) {
  let id = null,
    result,
    error
  try {
    let m = JSON.parse(line)
    if (m.id === undefined) continue
    id = m.id
    if (m.method === 'initialize')
      result = {
        protocolVersion: ['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'].includes(
          m.params.protocolVersion,
        )
          ? m.params.protocolVersion
          : '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'brand-studio', version: '1.0.0' },
      }
    else if (m.method === 'ping') result = {}
    else if (m.method === 'tools/list') result = { tools }
    else if (m.method === 'tools/call' && tools.some((t) => t.name === m.params.name)) {
      let r = await fetch(
        'http://127.0.0.1:' +
          (process.env.BRAND_STUDIO_PORT || process.env.PORT || 3000) +
          '/agent',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            ...m.params.arguments,
            action: m.params.name.slice('brand_studio_'.length),
          }),
        },
      )
      let b = await r.json()
      result = {
        isError: !r.ok,
        content: [{ type: 'text', text: b.error || JSON.stringify(b.data) }],
      }
    } else error = { code: -32601, message: 'Unknown method' }
  } catch (e) {
    error = { code: -32603, message: e.message }
  }
  console.log(JSON.stringify({ jsonrpc: '2.0', id, result, error }))
}
