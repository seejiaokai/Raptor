// c299-a-phone2 v1 (walker A) — C2(P) the approved blue, C12(P) Brightness ends look, C13(P) no warning. WebKit phone, Saber
import * as A from './c299-a-lib.mjs'
const { row, check, shot, sleep } = A
A.lot('a7-phone2', 'v1')
const p = await A.profile({ size: A.PHONE }); const s = await A.win(p)
const { page } = s
await A.signIn(s, 'ad')
await A.newSquadron(s, 150, 'Kestrel · 149')
await A.go(s, 'admin'); await sleep(600); await A.display(s)
const sw = async n => (await A.snap(s)).rows.find(r => r.num === n).swatch
await A.dspOpen(s, 150, '01-c2p-open150-0')
const o = await A.snap(s)
await A.dspOpen(s, 150, '02-c2p-closed'); await A.dspOpen(s, 150, '03-c2p-reopened')
const r = await A.snap(s)
check('C2(P) 150 untouched is the approved blue and nothing written by open/close', o.rows.find(x => x.num === '150').swatch === 'rgb(59, 130, 246)' && r.rows.find(x => x.num === '150').swatch === 'rgb(59, 130, 246)' && !r.st.save.lit, { sw: await sw('150'), save: r.st.save })
const hb = await A.boxOf(s, '[data-testid="display-hue"]')
const x = o.st.hue.v / 359 * (hb.w - 16) + hb.x + 8
await page.touchscreen.tap(x + 6, hb.y + hb.h / 2); await sleep(400)
const a = await A.snap(s)
row('C2P-small-tap-right', 'RECORD', { sw: a.rows.find(x => x.num === '150').swatch, hue: a.st.hue.v, save: a.st.save })
await shot(s, '04-c2p-tapped')
await A.dspSave(s, '05-c2p-save')
await A.bellOpen(s); await A.showSet(s, { '150': true }); await A.bellClose(s)
await A.dspReset(s, '06-c2p-reset')
const rs = await A.snap(s)
const real = ((await A.realBell(s, '07-c2p-bell')).show || []).find(x => x.startsWith('150'))
check('C2(P) Reset: 150 back on the approved blue, kept, on his bell', rs.rows.find(x => x.num === '150').swatch === 'rgb(59, 130, 246)' && /59, 130, 246/.test(real), { sw: rs.rows.find(x => x.num === '150').swatch, real })
/* C12(P): 149 at the two ends of Brightness (yellow), the number in the open card / closed row / preview on a phone */
await A.dspOpen(s, 150); await A.dspOpen(s, 149)
await A.dspSet(s, 'hue', 60)
for (const pos of ['min', 'max']) {
  const st = await A.dspState(s)
  await A.dspSet(s, 'light', pos === 'min' ? st.light.min : st.light.max)
  await A.dspSave(s, `10-c12p-yellow-${pos}`)
  const q = await A.snap(s)
  row(`C12P-yellow-${pos}`, 'RECORD', { letters: q.rows.find(x => x.num === '149').boxText, light: q.st.light, contrastOnBox: A.contrast(q.rows.find(x => x.num === '149').boxText, 'rgb(40,45,40)'), preview: (q.pv.show.find(x => x.t === '149') || {}).color })
}
/* C13(P) a Save of the same colour as 142 goes through quietly */
const m = await A.notesMark(s)
await A.dspOpen(s, 142); const h = await A.dspState(s); await A.dspOpen(s, 142); await A.dspOpen(s, 149)
await A.dspSet(s, 'hue', h.hue.v); await A.dspSave(s, '11-c13p-saved-near-142')
row('C13P-no-words', 'RECORD', { notes: await A.notesSince(s, m), band: await A.saveBand(s), sw149: await sw('149'), sw142: await sw('142') })
await A.finish()
