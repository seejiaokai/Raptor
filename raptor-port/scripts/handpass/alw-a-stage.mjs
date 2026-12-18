/* [AL-LOOK] walker A — the staging week, made once through the app's own controls and saved (ctx.storageState, port 4839):
   Mon (day 0) Original → AL1 → AL2 → AL3, then AL4 waiting with a change of each kind; Tue (day 1) Original → AL1;
   Wed (day 2) published (Original); Thu (day 3) a draft. Every step asserts it landed.
   ALW_URL=... ALW_OUT=... ALW_TAG=a ALW_STATE=<file> node scripts/handpass/alw-a-stage.mjs */
import * as L from './alw-lib.mjs'
import * as A from './alw-a-lib.mjs'
L.log('alw-a-stage v1', L.URL_)
const STATE = process.env.ALW_STATE
const { b, ctx, p } = await L.world('D')
await L.signIn(p)
const must = (id, ok, what, seen) => { L.check(id, ok, what, seen); if (!ok) { L.log('STAGE STOPPED at', id); process.exitCode = 2 } return ok }
const val = (key) => p.evaluate(k => { const e = document.querySelector(`#eWeek [data-txt="${k}"]`); return e ? (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim() : null }, key)
const who = (slot) => p.evaluate(s => { const e = document.querySelector(`#eWeek .seat[data-slot="${s}"] [data-person]`); return e ? e.getAttribute('data-person') : '' }, slot)
async function ty(id, key, v, want) { await L.typeKey(p, key, v); const now = await val(key); return must(id, now === want, `typed ${key} → ${want}`, now) }
async function off(id, slot) { const n = await L.takeOff(p, slot); const now = await who(slot); return must(id, now === '', `took the man off ${slot}`, { note: n, now }) }
async function on(id, fill, pid) { const r = await L.put(p, `[data-fill="${fill}"]`, [pid]); const row = fill.replace(/\.\+$/, ''); const has = await p.evaluate(([row, pid]) => [...document.querySelectorAll(`#eWeek .seat[data-slot^="${row}."] [data-person="${pid}"]`)].length > 0, [row, pid]); return must(id, has, `put ${pid} on ${row}`, { r, has }) }

/* Originals */
for (const di of [0, 1, 2]) { await L.weekDay(p, di); const r = await L.publishDay(p, di); must('S-orig' + di, r.st.orig === true, `day ${di} Original published`, r) }

/* Mon AL1 */
await L.weekDay(p, 0)
await ty('S1a', 'ff:0.0.0.to', '1250', '12:50')
await ty('S1b', 'fr:0.0.0.0', '1B: BFM-7', '1B: BFM-7')
await ty('S1c', 'fr:0.0.1.0', '', '')
await ty('S1d', 'ap:0.2.str', '0835', '08:35')
await off('S1e', 'd:0.0.2')
await off('S1f', '0.0.0.1.w')
await off('S1g', 's:0.oft.3.p')
await on('S1h', 'a:0.1.+', 'pike')
L.log('traffic W1', await A.traffic(p, 0, 0, '1 X TRANSPORT / WEST HIGH / FL250 / 1300H - 1715H'))
let r = await L.publishAL(p, 0); must('S1', JSON.stringify(r.st.als) === '[1]', 'Mon AL1 out', r)
/* Mon AL2 */
await ty('S2a', 'ff:0.0.1.to', '1350', '13:50')
await ty('S2b', 'dr:0.0.0.str', '0710', '07:10')
await on('S2c', 'a:0.3.+', 'spanner')
r = await L.publishAL(p, 0); must('S2', JSON.stringify(r.st.als) === '[1,2]', 'Mon AL2 out', r)
/* Mon AL3 */
await ty('S3a', 'ff:0.1.0.to', '1955', '19:55')
await ty('S3b', 'dr:0.1.0.str', '1310', '13:10')
await ty('S3c', 'ap:0.2.str', '0840', '08:40')
await on('S3d', 'a:0.4.+', 'torque')
r = await L.publishAL(p, 0); must('S3', JSON.stringify(r.st.als) === '[1,2,3]', 'Mon AL3 out', r)
/* Mon waiting (AL4) */
await ty('S4a', 'ff:0.1.1.to', '1930', '19:30')
await ty('S4b', 'ap:0.0.str', '0750', '07:50')
await ty('S4c', 'ap:0.2.str', '0845', '08:45')
await on('S4d', 'a:0.5.+', 'gizmo')
await off('S4e', 'd:0.1.2')
await ty('S4f', 'fr:0.1.1.1', '', '')
L.log('traffic W2', await A.traffic(p, 0, 1, '1 X TANKER / EAST LOW / FL180 / 1900H - 2100H'))
/* Tue AL1 */
await L.weekDay(p, 1)
await ty('T1a', 'ff:1.0.0.to', '0850', '08:50')
await on('T1b', 'a:1.0.+', 'waldo')
r = await L.publishAL(p, 1); must('T1', JSON.stringify(r.st.als) === '[1]', 'Tue AL1 out', r)
/* a late request on Monday, filed by the member (Ranger) on the Inputs page */
await A.as(p, 'us', 'us')
L.log('member files OL for Mon 13 Jul:', await A.fileRequest(p, '2026-07-13', 'OL'))
await L.pic(p, 'stage-D-member-filed')
await A.as(p, 'ad', 'a')
await L.weekDay(p, 0)
for (const di of [0, 1, 2, 3]) L.log('day', di, JSON.stringify(await A.dayRead(p, di)))
const mk = await L.marks(p, L.daySel(0))
L.log('Mon marks', A.compact(mk).join('\n  '))
await L.pic(p, 'stage-D-mon', L.daySel(0), 0)
if (STATE) { await ctx.storageState({ path: STATE }); L.log('saved', STATE) }
L.log('errors', p.errs)
L.saveResults(process.env.ALW_RES || 'alw-a-stage-results.json')
await b.close()
