// The walk judge's probe for C61 (chat A282, 5 Dec 26): what takes the bell's press before the list, as today — a
// stranger's request for 149 waiting: Saber with 149 switched OFF (the bell, its press), then ON (the press goes to
// 149's Users "Waiting for access"?). Run on tonight's build and the build before tonight; pictures each press.
//   cd raptor-port && node scripts/handpass/a282/judge-c61.mjs --out <folder> --dist <build>
import * as L from './a282-lib.mjs'
const { row, sleep } = L
L.lot('judge-C61', 'a282 judge-c61 v1')
const p = await L.profile(); const s = await L.win(p)
const pass = await L.requestAccess(s, 'stoat@mail', 'u149', 'Stoat', 'ST', 'RCP'); await L.leavePass(s)
await L.signIn(s, 'ad', 'a'); await L.go(s, 'viewsched')
/* the Show row first, 149 off (Saber's start: 142 on alone) */
const lit0 = await L.bellLit(s)
await L.press(s, await L.bellSel(s), 'C61j-press-149-off', 700)
const w0 = await L.where(s); const b0 = w0.bellOpen ? await L.bellRead(s) : null
row('C61j a request for 149 waiting, Saber with 149 OFF: the bell lit? where its press goes', 'RECORD', { pass: (pass || '').slice(0, 60), lit0, w0, show: b0?.show?.map(x => `${x.t}:${x.on}`), lines: b0?.lines?.length })
if (w0.bellOpen) { await L.showSet(s, { '149': true }); await L.bellClose(s) }
else { await L.go(s, 'viewsched'); await L.bellOpen(s); await L.showSet(s, { '149': true }); await L.bellClose(s) }
await L.go(s, 'viewsched'); await sleep(300)
const lit1 = await L.bellLit(s)
await L.press(s, await L.bellSel(s), 'C61j-press-149-on', 900)
const w1 = await L.where(s)
const waiting = await s.page.evaluate(() => (document.body.innerText.match(/Waiting for access[^\n]*/) || [null])[0])
row('C61j 149 ON: the bell lit? where its press goes', 'RECORD', { lit1, w1, waiting })
await L.finish()
