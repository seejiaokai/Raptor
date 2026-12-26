// r358-archive-probe v1 (chat 358, 11 Dec 26) — walker D's phone-only sighting: Balances' search words gone after an
// archive on Admin -> Users. Reads the HIDDEN Balances box at each step of the trip. Flags: --phone, --eng chromium|webkit, --who <callsign>
import * as L from '../r356/rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown } = L
const flag = f => process.argv.includes(f)
const argv = k => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : null }
const WHO = argv('--who') || 'Ranger'
const size = flag('--phone') ? { ...A.PHONE } : { ...A.DESK }
if (argv('--eng')) size.eng = argv('--eng')
console.log('r358-archive-probe v1', JSON.stringify(size))
const box = s => s.page.evaluate(() => { const b = document.querySelector('[data-testid="bal-search"]'); return { box: b ? b.value : '(none)', page: window.CURPAGE, rows: document.querySelectorAll('[data-testid^="bal-row-"]').length } })
A.lot(`probe-${size.touch ? 'p' : 'd'}-${size.eng}-${WHO}`, 'r358-archive-probe v1')
const s = await L.newRun(size); await A.signIn(s, 'ad')
await L.toBal(s, null); await press(s, TT('bal-view-taken'), null, 600); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), WHO); await sleep(500)
say('  typed      ', JSON.stringify(await box(s)))
if (flag("--noesc")) await L.goTo(s, "admin")
await A.users(s); say('  on users   ', JSON.stringify(await box(s)))
const sel = await A.openRow(s, WHO); say('  row open   ', JSON.stringify(await box(s)))
if (await shown(s, '#accEdArchive')) await press(s, '#accEdArchive', 'p-01-archived', 900)
say('  archived   ', JSON.stringify(await box(s)))
for (let i = 0; i < 4 && await shown(s, '.floatwin .win-x'); i++) await press(s, '.floatwin .win-x', null, 500)
say('  wins shut  ', JSON.stringify(await box(s)))
await L.goTo(s, 'leavewar'); await sleep(1600); await shot(s, 'p-02-back')
say('  back       ', JSON.stringify(await box(s)))
A.row(`archive ${WHO}`, 'RECORD', { sel })
await A.finish()
