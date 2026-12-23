import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
const dir = mkdtempSync(join(tmpdir(), 'justright-ui-'))
const port = process.env.TEST_PORT || '4293'
const b = await chromium.launch({ executablePath: process.env.BROWSER_PATH, headless: true }),
  p = await b.newPage({ viewport: { width: 1440, height: 960 } })
const child = spawn(process.execPath, [fileURLToPath(new URL('../server.mjs', import.meta.url))], {
  env: {
    ...process.env,
    BRAND_STUDIO_AGENT: fileURLToPath(new URL('fixture.mjs', import.meta.url)),
    BRAND_STUDIO_PORT: port,
    BRAND_STUDIO_DATA: dir,
  },
  stdio: ['ignore', 'pipe', 'inherit'],
})
let errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
p.on('dialog', (d) => d.accept())
p.setDefaultTimeout(15000)
let click = (a) => p.click('[data-a="' + a + '"]'),
  wait = (s) => p.waitForSelector(s)
let download = async (k, name) => {
  let dl = p.waitForEvent('download')
  await click(k)
  await (await dl).saveAs(join(dir, name))
}
try {
  await Promise.race([
    once(child.stdout, 'data'),
    once(child, 'exit').then(() => {
      throw Error('Studio failed to start')
    }),
  ])
  await p.goto('http://localhost:' + port)
  await wait('.hero')
  const families = await p.evaluate(async () =>
    (await document.fonts.load('700 24px "Bricolage Grotesque"')).map((face) => face.status),
  )
  assert.ok(families.includes('loaded'), 'The bundled display face must render offline')
  await click('team')
  await click('role:12')
  await wait('dialog h2')
  await p.click('dialog [data-a=settings]')
  await wait('#provider')
  await click('close')
  await p.locator('.card').filter({ hasText: 'STUDIO IDENTITY' }).click()
  await wait('.gallery')
  for (let width of [390, 820, 1060, 1440]) {
    await p.setViewportSize({ width, height: 960 })
    for (let k of [
      'studio',
      'layouts',
      'board',
      'lab',
      'pitches',
      'packaging',
      'site',
      'campaigns',
      'files',
      'agents',
      'handoff',
      'audit',
      'book',
      'research',
      'work',
    ]) {
      if (width <= 940) await click('menu')
      await click(k)
      if (k === 'pitches') assert.equal(await p.locator('.pitch-key span').count(), 9)
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        k + ' overflow',
      )
    }
  }
  await click('home')
  await wait('.hero')
  await click('settings')
  await p.selectOption('#provider', 'Agent bridge')
  await click('connect')
  await click('new')
  await p.fill('#product', 'Rove')
  await p.fill('#description', 'Walks with a foldout deck')
  await p.check('#keep-name')
  await click('close')
  await click('new')
  assert.equal(await p.inputValue('#fixedName'), 'Rove')
  await click('launch')
  assert.equal(await p.locator('#limit').inputValue(), '47')
  await click('begin')
  await wait('.live-board')
  await wait('.gallery')
  await click('agents')
  await p.fill('#handoff-task', 'Test the new kit')
  assert.match(await p.inputValue('#host-prompt'), /Test the new kit/)
  await download('bundle', 'full.zip')
  await p.locator('.agent-desk summary').last().click()
  await p.selectOption('#group', 'system')
  await p.fill('#answer-file', '{')
  await p.click('[data-host=validate]')
  await p.waitForFunction(() => document.querySelector('#package-feedback').textContent.length > 0)
  assert.ok(await p.isDisabled('#apply-group'))
  await p.fill('#answer-file', JSON.stringify((await import('../app/demo.mjs')).demo.agency.system))
  await p.click('[data-host=validate]')
  await p.locator('#apply-group:enabled').waitFor()
  await click('studio')
  await click('inspect:illustration.svg')
  await download('png:illustration.svg', 'asset.png')
  await click('close')
  await click('audit')
  await wait('.audit')
  assert.match(await p.locator('.audit').innerText(), /Passed studio checks/)
  assert.match(await p.locator('.audit').innerText(), /34 calls/)
  console.log('34 calls, review and PNG passed')
  await click('studio')
  for (let k of ['presentation', 'landing', 'components', 'motion', 'launch-email', 'welcome']) {
    await click('proof:' + k + '.html')
    await p.frameLocator('.liveproof').locator('body').first().waitFor()
  }
  await click('site')
  await p.frameLocator('.liveproof').locator('h1').first().waitFor()
  await click('narrow')
  await click('layouts')
  await p.selectOption('#choice', 'system')
  for (const width of [390, 1440]) {
    await p.setViewportSize({ width, height: 960 })
    for (const tab of [1, 2, 3, 0]) {
      await p.click('[data-system-tab="' + tab + '"]')
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
    }
  }
  await p.click('[data-system-tab="1"]')
  await p.locator('[data-token="space"]').first().fill('19')
  await p.keyboard.press('Tab')
  assert.equal(+(await p.locator('[data-token="space"]').first().inputValue()), 19)
  await p.click('[data-tool="back"]')
  await p.click('[data-system-tab="2"]')
  await p.locator('[data-component="0"] summary').click()
  await p.fill('[data-component="0"] [data-field="name"]', 'Arrival')
  await p.keyboard.press('Tab')
  assert.equal(await p.locator('[data-component="0"] summary').innerText(), 'Arrival')
  await p.click('[data-tool="back"]')
  await p.click('[data-system-tab="3"]')
  await p.locator('[data-rule="1"] summary').click()
  await p.click('[data-rule-edit="1"]')
  assert.equal(await p.inputValue('#layer-select'), '1')
  await p.selectOption('#choice', 'website')
  await p.frameLocator('.liveproof').locator('h1').first().waitFor()
  await p.selectOption('#choice', 'card-front')
  await wait('.canvas-paper')
  await p.locator('[data-layer="0"] path').first().click({ force: true })
  await p.locator('.canvas-paper').focus()
  await p.keyboard.press('Shift+ArrowRight')
  assert.equal(await p.locator('#layers input').first().inputValue(), '75')
  await p.click('[data-tool=back]')
  assert.equal(await p.locator('#layers input').first().inputValue(), '65')
  await p.locator('#layers input').first().fill('69')
  await p.keyboard.press('Tab')
  await p.click('#save-tree')
  await p.getByText('Saved as a new revision', { exact: true }).waitFor()
  await click('research')
  await click('source')
  await p.fill('#st', 'Field test')
  await p.fill('#sn', 'Proposed questions')
  await click('keep:0')
  await p.getByText('Field test', { exact: true }).waitFor()
  await click('campaigns')
  await p.selectOption('#state0', 'Published')
  await p.fill('#result0', '28%')
  await click('track')
  await p.getByText('Saved to this project', { exact: true }).waitFor()
  await p.reload()
  await wait('#state0')
  assert.equal(await p.inputValue('#state0'), 'Published')
  await click('commission:cycle')
  await click('execute:cycle')
  await wait('.week')
  await p.locator('main details summary').last().click()
  await click('restoreCycle:0')
  await p.waitForFunction(() => document.querySelector('#result0')?.value === '28%')
  console.log('Web proofs, research, campaign state and archive passed')
  await click('lab')
  await p.click('[data-mode=nodes]')
  let point = p.locator('[data-point="0"]'),
    box = await point.boundingBox(),
    orig = await p.inputValue('#lab-path')
  await p.mouse.move(box.x + 4, box.y + 4)
  await p.mouse.down()
  await p.mouse.move(box.x + 17, box.y + 12)
  await p.mouse.up()
  assert.notEqual(orig, await p.inputValue('#lab-path'))
  await p.click('#local-undo')
  assert.equal(orig, await p.inputValue('#lab-path'))
  await p.click('#local-redo')
  assert.notEqual(orig, await p.inputValue('#lab-path'))
  await p.click('#local-undo')
  await p.locator('[data-point="0"]').focus()
  await p.keyboard.press('ArrowRight')
  assert.notEqual(orig, await p.inputValue('#lab-path'))
  await p.click('#local-undo')
  await p.click('[data-mode=system]')
  await p.fill('#lab-line', 'Local test')
  await p.click('#save-design')
  await p.getByText(/Applied across the kit/).waitFor()
  await p.reload()
  await wait('#lab-line')
  assert.equal(await p.inputValue('#lab-line'), 'Local test')
  await p.keyboard.press('Control+k')
  await p.fill('#quick', 'asset library')
  await p.press('#quick', 'Enter')
  await wait('#asset-search')
  await p.fill('#asset-search', 'week-')
  assert.equal(await p.locator('.asset').count(), 8)
  await p.locator('#asset-filters button').filter({ hasText: 'Artwork' }).click()
  assert.equal(await p.locator('.asset').count(), 4)
  await p.locator('.asset').first().click()
  await wait('.dialog-art')
  await click('close')
  await download('bundle', 'v3.zip')
  await click('handoff')
  await download('formaZip', 'forma.zip')
  await click('more')
  await click('history')
  await wait('dialog [data-a^=restore]')
  await click('close')
  await click('pitches')
  await p.locator('button[data-a^=pick]:enabled').first().click()
  await wait('.brand-run')
  await click('home')
  await wait('.hero')
  assert.ok((await p.locator('.card').count()) >= 4)
  await p.locator('.card').first().click()
  await click('more')
  await click('organize')
  await p.fill('#project-name', 'Round two')
  await click('archive')
  await wait('.hero')
  await click('archiveView')
  await p.locator('.card').filter({ hasText: 'Round two' }).click()
  await click('more')
  await click('organize')
  await click('archive')
  await wait('.hero')
  assert.ok((await p.locator('.card').count()) >= 4)
  for (const f of ['v3.zip', 'forma.zip'])
    assert.equal(readFileSync(join(dir, f)).toString('ascii', 0, 2), 'PK')
  assert.deepEqual(errors, [])
  console.log('Vector editing, undo, reload, search, ZIP, history and branching passed')
} catch (e) {
  console.log((await p.locator('body').innerText()).slice(-590))
  console.log(errors)
  throw e
} finally {
  child.kill()
  await b.close()
  rmSync(dir, { force: true, recursive: true })
}
