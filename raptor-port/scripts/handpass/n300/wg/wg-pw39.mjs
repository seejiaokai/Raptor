// W39 (phone WebKit, real import via the app's own file chooser): second chart's prompt stands; try the door
import * as P from '../wd/wd-plib.mjs'
import { resolve } from 'node:path'
const { K, say, sleep, tapAt } = P
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'tracker'); await sleep(2500)
await K.pick(s, 149); await sleep(1500)
const sylList = async () => page.evaluate(() => [...document.querySelectorAll('#sylSel option')].map(o => o.textContent.trim()))
say('syllabi before', JSON.stringify(await sylList()))
await tapAt(s, '#fileMenuBtn', null, 700)
const fc = page.waitForEvent('filechooser', { timeout: 8000 })
await tapAt(s, '#importFileBtn', null, 300)
await (await fc).setFiles(resolve(K.TMP, 'wg-three-charts.json')); await sleep(2000)
const dlg = () => page.evaluate(() => (document.getElementById('dlgModal')?.textContent || '').replace(/\s+/g, ' ').slice(0, 200))
say('prompt 1', await dlg())
await tapAt(s, '#dlgOk', 'pw39-1-replace', 2500)
say('prompt 2', await dlg())
await K.shot(s, 'pw39-2-second-prompt')
say('syllabi now', JSON.stringify(await sylList()))
// the door: the burger
const bur = await K.boxOf(s, '#burger')
say('burger box', JSON.stringify(bur), 'elementFromPoint', await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 20) : null }, [bur.x + bur.w / 2, bur.y + bur.h / 2]))
await tapAt(s, '#burger', 'pw39-3-burger', 900)
say('drawer open', await page.evaluate(() => !!document.querySelector('#drawerNav') && document.querySelector('#drawerNav').getBoundingClientRect().width > 1))
say('prompt after burger', await dlg())
say('state', JSON.stringify(await P.state(s)))
// keys: Tab around
const seq = []
for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); await sleep(50); seq.push(await page.evaluate(() => document.activeElement.tagName + '#' + document.activeElement.id)) }
say('tab seq', JSON.stringify(seq))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
