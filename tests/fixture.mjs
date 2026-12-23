#!/usr/bin/env node
// Deterministic hosted-agent adapter double. No network access.
import { reply } from './replies.mjs'
import { demo } from '../app/demo.mjs'
import fs from 'node:fs'
const text = fs.readFileSync(0, 'utf8')
if (reply(text)) console.log(reply(text))
else if (text.startsWith('Studio assignment: ')) {
  console.log(JSON.stringify(demo.agency[text.split('\n')[0].slice(19)]))
} else if (text.startsWith('You are the finishing director')) {
  console.log(
    JSON.stringify({ changes: [{ stage: 4, field: 'line', value: 'Take a different turn.' }] }),
  )
} else {
  const context = JSON.parse(text.split('Project context:\n')[1].split('\n')[0])
  let i = Object.keys(context.completed).length
  const result = { ...demo.steps[i] }
  if (i === 9 && text.includes('final review')) result.verdict = 'PASS · Studio checks complete'
  console.log(JSON.stringify(result))
}
