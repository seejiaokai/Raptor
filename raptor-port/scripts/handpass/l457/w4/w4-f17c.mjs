// w4-f17c v1 - F17 phone: does the member's Track flex switch / a flex row change anything? (read state, tap, read state, reload)
import { readFileSync } from 'node:fs'
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, press, noteNow } from './w4-lib.mjs'
say('w4-f17c v1')
const world = JSON.parse(readFileSync('D:/raptor-work/457/walks/w4/world.json', 'utf8'))
const s = await mk({ phone: true, state: world })
await signIn(s, 'us'); await go(s, 'tracker'); await sleep(2000)
await press(s, '#flexBtn', 'f17c-1-gear', 900)
const info = () => s.page.evaluate(() => { const w = document.querySelector('#trkFlexWin'); if (!w) return null; return [...w.querySelectorAll('input,button,[role=switch],[class*=toggle],[class*=sw]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.className.toString().slice(0, 30)) + '|' + e.tagName + '|dis=' + (e.disabled ?? '') + '|aria=' + (e.getAttribute('aria-checked') ?? e.getAttribute('aria-disabled') ?? '') + '|chk=' + (e.checked ?? '')).slice(0, 20) })
say('FLEX WIN controls', J(await info()))
const sw = s.page.locator('#trkFlexWin [role=switch], #trkFlexWin input[type=checkbox], #trkFlexWin [class*=toggle], #trkFlexWin [class*=sw]').first()
say('switch found', await sw.count())
if (await sw.count()) { await sw.tap().catch(e => say('tap err', e.message.split('\n')[0])); await sleep(700); await shot(s, 'f17c-2-after-switch-tap'); say('toast', await noteNow(s)); say('after', J(await info())) }
// a flex row colour pill
const row = s.page.locator('#trkFlexWin').getByText('1 Optional Flex').first()
if (await row.count()) { await row.tap().catch(() => {}); await sleep(700); await shot(s, 'f17c-3-after-row-tap'); say('after row tap', J(await info()), 'toast', await noteNow(s)) }
await s.page.reload(); await sleep(1500); await signIn(s, 'us').catch(() => {}); await go(s, 'tracker'); await sleep(1500)
await press(s, '#flexBtn', 'f17c-4-gear-after-reload', 900); say('after reload', J(await info()))
say('errs', J(s.errs)); await signOut(s).catch(() => {}); await done(s); await closeAll()
