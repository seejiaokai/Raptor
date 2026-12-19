// w4-f17b v1 - F17 phone: Ranger imports the chart file exported by w4-f17 (same file back)
import { readFileSync } from 'node:fs'
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, press, noteNow } from './w4-lib.mjs'
say('w4-f17b v1')
const world = JSON.parse(readFileSync('D:/raptor-work/457/walks/w4/world.json', 'utf8'))
const s = await mk({ phone: true, state: world })
const dl = 'D:/raptor-work/457/walks/w4/f17/OCU-syllabus-2026-12-17.json'
const dlgs = () => s.page.evaluate(() => [...document.querySelectorAll('[role=dialog],.modal,[class*=modal]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.className) + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 600)))
const btns = () => s.page.evaluate(() => [...document.querySelectorAll('.modal button,[class*=modal] button,[id*=Modal] button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.textContent.trim().slice(0, 30)))
await signIn(s, 'us'); await go(s, 'tracker'); await sleep(2000)
await press(s, '#fileMenuBtn', 'f17b-1-file', 700)
const [fc] = await Promise.all([s.page.waitForEvent('filechooser', { timeout: 8000 }), s.page.locator('#importFileBtn:visible').first().tap()])
await fc.setFiles(dl); await sleep(1500)
await shot(s, 'f17b-2-after-choose'); say('DIALOGS', J(await dlgs())); say('dlg buttons', J(await btns()))
const ok = s.page.locator('.modal button, [class*=modal] button, [id*=Modal] button').filter({ hasText: /Import|Replace|Apply|OK|Yes/ }).first()
if (await ok.count()) { say('pressing', await ok.textContent()); await press(s, ok, 'f17b-3-confirm', 1200); say('AFTER', J(await dlgs())); say('toast', await noteNow(s)); const ok2 = s.page.locator('#dlgOk:visible'); if (await ok2.count()) await press(s, ok2, 'f17b-4-ok', 800) }
say('TEXT', (await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 300))))
await s.page.reload(); await sleep(1500); await signIn(s, 'us').catch(() => {}); await go(s, 'tracker'); await sleep(1500); await shot(s, 'f17b-5-after-reload')
say('errs', J(s.errs)); await signOut(s).catch(() => {}); await done(s); await closeAll()
