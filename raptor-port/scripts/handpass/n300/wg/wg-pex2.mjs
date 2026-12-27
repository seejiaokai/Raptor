import * as P from '../wd/wd-plib.mjs'
import { resolve } from 'node:path'
const { K, say, sleep, tapAt } = P
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'tracker'); await sleep(2500)
await K.pick(s, 149); await sleep(1500)
say('unit', await page.evaluate(() => (document.querySelector('#sqnMenuBtn') || document.querySelector('#drawerSqnBtn'))?.textContent.replace(/\s+/g, ' ').trim()))
await tapAt(s, '#fileMenuBtn', null, 700)
const fc = page.waitForEvent('filechooser', { timeout: 8000 })
await tapAt(s, '#importFileBtn', null, 300)
const ch = await fc
await ch.setFiles(resolve(K.TMP, 'wg-three-charts.json')); await sleep(2000)
await K.shot(s, 'pex2-1-first-prompt')
const dump = async tag => say(tag, await page.evaluate(() => (document.getElementById('dlgModal')?.textContent || document.getElementById('copyModal')?.textContent || '').replace(/\s+/g, ' ').slice(0, 500)), JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#dlgModal button, #copyModal button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || '') + '|' + b.textContent.trim().slice(0, 40)))))
await dump('prompt1')
await P.state(s).then(o => say('state', JSON.stringify(o)))
await K.done(s); await K.closeAll()
