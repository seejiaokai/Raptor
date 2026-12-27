import * as W from './wg-lib2.mjs'
import { resolve } from 'node:path'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await pressAt(s, '#fileMenuBtn', 700)
await W.pressText(s, /^Export/, 'button', 900)
// tick 2024 and Tx 2026 (2026 already ticked)
for (const nm of ['2024', 'Tx 2026']) {
  const ok = await page.evaluate(nm => { const l = [...document.querySelectorAll('#copyModal label')].find(l => l.textContent.trim() === nm); if (!l) return false; const i = l.querySelector('input'); i.setAttribute('data-wg', 'x'); return true }, nm)
  say('tick', nm, ok)
  if (ok) await pressAt(s, '#copyModal input[data-wg="x"]', 250)
  await page.evaluate(() => document.querySelectorAll('[data-wg]').forEach(e => e.removeAttribute('data-wg')))
}
await W.shot(s, 'ex12-1-export-ticks')
const dl = page.waitForEvent('download', { timeout: 8000 })
await W.pressText(s, /^Export$/, '#copyModal button', 300)
const d = await dl
const file = resolve(W.TMP, 'wg-three-charts.json')
await d.saveAs(file)
say('downloaded', d.suggestedFilename(), file)
await W.state(s, 'after export')
await W.pick(s, 149); await sleep(1500)
await W.state(s, 'on 149')
await pressAt(s, '#fileMenuBtn', 700)
const fc = page.waitForEvent('filechooser', { timeout: 8000 })
await pressAt(s, '#importFileBtn', 300)
const ch = await fc
await ch.setFiles(file); await sleep(1500)
await W.shot(s, 'ex12-2-import-first')
say('dlg', await page.evaluate(() => (document.getElementById('dlgModal')?.textContent || document.getElementById('copyModal')?.textContent || '').replace(/\s+/g, ' ').slice(0, 400)))
say('buttons', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#dlgModal button, #copyModal button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + '|' + b.textContent.trim().slice(0, 40)))))
await W.state(s, 'import prompt')
await W.done(s); await W.closeAll()
