import { test } from 'node:test'
import assert from 'node:assert/strict'
import { run } from '../providers.mjs'
test('Hosted adapter contract and endpoint selection without network calls', async (t) => {
  const key = 'test-value'
  const providers = ['OpenAI', 'OpenRouter', 'Gemini', 'Anthropic', 'Custom']
  const old = process.env.BRAND_STUDIO_ENDPOINT
  process.env.BRAND_STUDIO_ENDPOINT = 'https://studio.invalid/completions'
  t.after(() => {
    if (old === undefined) delete process.env.BRAND_STUDIO_ENDPOINT
    else process.env.BRAND_STUDIO_ENDPOINT = old
  })
  const requests = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push(url)
    assert.match(url, /^https:/)
    const anthropic = url.includes('anthropic.com')
    assert.equal(
      options.headers[anthropic ? 'x-api-key' : 'authorization'],
      anthropic ? key : 'Bearer ' + key,
    )
    assert.equal(JSON.parse(options.body).messages[0].content, 'brief')
    return Response.json(
      anthropic
        ? { content: [{ type: 'text', text: 'response' }] }
        : { choices: [{ message: { content: 'response' } }] },
    )
  })
  for (const provider of providers)
    assert.equal(
      await run({ provider, key, model: 'test', text: 'brief' }, new AbortController().signal),
      'response',
    )
  assert.equal(new Set(requests).size, 5)
})
