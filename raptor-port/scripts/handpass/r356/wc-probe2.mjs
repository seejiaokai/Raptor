// wc-probe2 v2 (walker C, chat 357) — the gear's Calendar… on the Leave War: Holidays tab and its add form
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown } = L
console.log('wc-probe2 v2')
const tids = (s, root) => s.page.evaluate(root => [...document.querySelectorAll(root + ' [data-testid]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid).slice(0, 120), root)
const size = { ...A.DESK }
A.lot('probe2-d', 'wc-probe2 v2')
const s = await L.newRun(size); await A.signIn(s, 'ad')
await L.goTo(s, 'leavewar'); await sleep(1400)
if (await shown(s, TT('lw-tab-grid'))) await press(s, TT('lw-tab-grid'), null, 800)
await press(s, TT('settings-open'), null, 800)
await press(s, TT('settings-days'), 'p2-02-cal', 900)
await press(s, TT('days-tab-holidays'), 'p2-03-hol', 700)
await press(s, TT('hol-add'), 'p2-04-add', 700)
say('  form', JSON.stringify(await tids(s, '[data-testid="hol-dates"]')).slice(0, 1500))
say('  window', JSON.stringify((await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="hol-"], [data-testid^="dcal"], [data-testid^="days-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid))).slice(0, 80)))
say('  dates html', await s.page.evaluate(() => (document.querySelector('[data-testid="hol-dates"]')?.innerHTML || '').slice(0, 1500)))
await A.finish()
