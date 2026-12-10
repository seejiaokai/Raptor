import * as P from '../wd/wd-plib.mjs'
import { resolve } from 'node:path'
const { K, say, sleep, tapAt } = P
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'tracker'); await sleep(2500)
await K.shot(s, 'pex1-tracker')
say('btns', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-tracker button')].filter(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().y < 300).map(b => (b.id ? '#' + b.id : '') + '|' + b.textContent.trim().slice(0, 20) + '|' + (b.getBoundingClientRect().x | 0) + ',' + (b.getBoundingClientRect().y | 0)))))
await tapAt(s, '#fileMenuBtn', 'pex1-file', 700)
const bs = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1 && /Import|Export/.test(b.textContent)).map(b => (b.id || '') + '|' + b.textContent.trim()))
say('file menu', JSON.stringify(bs))
await tapAt(s, '#exportBtn', 'pex1-export', 900)
for (const nm of ['2024', 'Tx 2026']) {
  const ok = await page.evaluate(nm => { const l = [...document.querySelectorAll('#copyModal label')].find(l => l.textContent.trim() === nm); if (!l) return false; l.querySelector('input').setAttribute('data-wg', 'x'); return true }, nm)
  if (ok) await tapAt(s, '#copyModal input[data-wg="x"]', null, 300)
  await page.evaluate(() => document.querySelectorAll('[data-wg]').forEach(e => e.removeAttribute('data-wg')))
}
await K.shot(s, 'pex1-ticks')
const dl = page.waitForEvent('download', { timeout: 8000 })
await tapAt(s, '#copyOk', 'pex1-ok', 300)
const d = await dl
const file = resolve(K.TMP, 'wg-three-charts.json')
await d.saveAs(file)
say('downloaded', d.suggestedFilename(), file)
await K.done(s); await K.closeAll()
