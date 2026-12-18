/* X8 (F-D8 = A-D12 = A-D11): Add row with a dot at the foot; ✕ then Add row in one amendment vs two (card B, RECORD);
   every line removed then Add row (card D, RECORD).
   run from raptor-port: SZ=P|D node scripts/handpass/traffic-marks/dot-walk/w1-x8.mjs */
import { L, fresh, make, pubAL, COMMON, L4, dotsPx, seqKey, errs } from './w1-lib.mjs'
const SZ = process.env.SZ || 'D', N = `X8-${SZ}`
const UAV = '1 X UAV / NORTH / 2000 / 1500H'
let { b, p } = await fresh(SZ)
const xs = async (di, gi, idxs) => { await L.openAir(p, '#eWeek', di, gi); for (const i of idxs) await L.pressX(p, i); await L.closeAir(p) }
const add = async (di, gi, text) => { await L.openAir(p, '#eWeek', di, gi); await L.addRow(p); const n = await p.locator('#airBody [data-airi]').count(); await L.typeLine(p, n - 1, text); await L.closeAir(p) }
const rd = async (di, gi, tag, root = '#eWeek') => {
  if (root === '#eWeek') { await L.go(p, 'editsched'); await L.weekDay(p, di) } else { await L.weekDay(p, di, 'viewsched') }
  await L.openAir(p, root, di, gi); const k = await seqKey(p); const ds = await dotsPx(p)
  const tail = await p.evaluate(() => { const e = [...document.querySelectorAll('#airBody > div:not(.airrow), #airBody .airview > span')].find(e => /No traffic/.test(e.textContent)); return e ? e.textContent.trim() : '' })
  await L.airPic(p, `${N}-${tag}`); await L.closeAir(p)
  L.log(`${N} ${tag} :: ${k}${tail ? ' :: "' + tail + '"' : ''}`); return { k, tail, ds }
}
const R = {}
/* Mon: WAVE 2 Setup 1 (✕ L4, AL1, Add row UAV); WAVE 1 the same but the new row typed to L4's exact old words */
await make(p, 0, 1, COMMON, false); await make(p, 0, 0, COMMON)
await xs(0, 1, [3]); await xs(0, 0, [3]); await pubAL(p, 0)
R.s1a = await rd(0, 1, '1a-AL1-out-dot-at-foot')
await add(0, 1, UAV); R.s1 = await rd(0, 1, '1b-addrow-uav')
await add(0, 0, L4); R.s1L4 = await rd(0, 0, '1c-addrow-L4-exact')
/* Tue: WAVE 2 Setup 2 (✕ L4 then Add row, one amendment); WAVE 1 Setup 3 (✕ L2 then Add row, one amendment) */
await make(p, 1, 1, COMMON, false); await make(p, 1, 0, COMMON)
await xs(1, 1, [3]); R.s2a = await rd(1, 1, '2a-x-L4-ring-at-foot')
await add(1, 1, UAV); R.s2 = await rd(1, 1, '2b-then-addrow-same-amendment')
await xs(1, 0, [1]); await add(1, 0, UAV); R.s3 = await rd(1, 0, '3-x-L2-then-addrow')
/* Wed: Astra one amendment — WAVE 2 ✕ CHARLIE + add DELTA; WAVE 1 ✕ BRAVO (middle) + add DELTA; then issue */
await make(p, 2, 1, ['ALPHA', 'BRAVO', 'CHARLIE'], false); await make(p, 2, 0, ['ALPHA', 'BRAVO', 'CHARLIE'])
await xs(2, 1, [2]); await add(2, 1, 'DELTA'); await xs(2, 0, [1]); await add(2, 0, 'DELTA')
R.w1e = await rd(2, 1, '4a-one-amendment-end-edit'); R.w1v = await rd(2, 1, '4a-one-amendment-end-view-working', '#vWeek')
R.w1me = await rd(2, 0, '4b-one-amendment-middle-edit')
await L.go(p, 'editsched'); await pubAL(p, 2)
R.w1i = await rd(2, 1, '4c-one-amendment-end-issued', '#vWeek'); R.w1mi = await rd(2, 0, '4d-one-amendment-middle-issued', '#vWeek')
/* Thu: Astra across two — ✕ CHARLIE (W2) / ✕ BRAVO (W1), AL1 out, then add DELTA; then AL2 out */
await L.go(p, 'editsched')
await make(p, 3, 1, ['ALPHA', 'BRAVO', 'CHARLIE'], false); await make(p, 3, 0, ['ALPHA', 'BRAVO', 'CHARLIE'])
await xs(3, 1, [2]); await xs(3, 0, [1]); await pubAL(p, 3)
await add(3, 1, 'DELTA'); await add(3, 0, 'DELTA')
R.t2e = await rd(3, 1, '5a-two-amendments-end-edit'); R.t2me = await rd(3, 0, '5b-two-amendments-middle-edit')
await L.go(p, 'editsched'); await pubAL(p, 3)
R.t2i = await rd(3, 1, '5c-two-amendments-end-issued', '#vWeek'); R.t2mi = await rd(3, 0, '5d-two-amendments-middle-issued', '#vWeek')
await b.close()
/* Astra D11 in a fresh world: Mon WAVE 2 ALPHA BRAVO CHARLIE, all removed; waiting, AL1 out, then DELTA added; beside a list
   that was always empty (Tue WAVE 1) */
;({ b, p } = await fresh(SZ))
await make(p, 0, 1, ['ALPHA', 'BRAVO', 'CHARLIE'])
await xs(0, 1, [2, 1, 0])
R.d11w = await rd(0, 1, '6a-all-removed-waiting'); R.d11wv = await rd(0, 1, '6a-all-removed-waiting-view-working', '#vWeek')
await L.go(p, 'editsched'); await pubAL(p, 0)
R.d11o = await rd(0, 1, '6b-all-removed-out'); R.d11ov = await rd(0, 1, '6b-all-removed-out-view-issued', '#vWeek')
await L.go(p, 'editsched'); await add(0, 1, 'DELTA')
R.d11a = await rd(0, 1, '6c-then-delta-added'); R.d11av = await rd(0, 1, '6c-then-delta-added-view-working', '#vWeek')
R.empty = await rd(1, 0, '6d-never-any-lines-edit'); R.emptyv = await rd(1, 0, '6d-never-any-lines-view', '#vWeek')
L.check(`X8 ${SZ} setup1`, R.s1.k === '2 X FIGHTE · 1 X HELO / · 1 X TANKER · ●1 · 1 X UAV / [w2]', 'Add row with a dot at the foot: the dot stays, now between L3 and the new line; the new line waits as AL2', `${R.s1a.k} → ${R.s1.k}`)
L.check(`X8 ${SZ} setup1 L4 typed back`, 'RECORD', 'a removed line typed back at the foot one amendment later', `${R.s1L4.k}`)
L.check(`X8 ${SZ} card B one amendment`, 'RECORD', '✕ L4 then Add row in the same amendment (his open B)', `${R.s2a.k} → ${R.s2.k}`)
L.check(`X8 ${SZ} setup3`, R.s3.k === '2 X FIGHTE · ○1 · 1 X TANKER · 2 X TRAINE · 1 X UAV / [w1]', 'middle ✕ then Add row, one amendment: the ring stays between L1 and L3; the new row at the foot, waiting (not open)', R.s3.k)
L.check(`X8 ${SZ} card B Astra`, 'RECORD', 'one amendment vs two (his open B), end and middle, waiting and issued',
  `one, end: edit ${R.w1e.k} | view-working ${R.w1v.k} | issued ${R.w1i.k} ;; one, middle: edit ${R.w1me.k} | issued ${R.w1mi.k} ;; two, end: edit ${R.t2e.k} | issued ${R.t2i.k} ;; two, middle: edit ${R.t2me.k} | issued ${R.t2mi.k}`)
L.check(`X8 ${SZ} card B ruled part`, /●1 · DELTA/.test(R.t2e.k) && /ALPHA · ●1 · CHARLIE · DELTA/.test(R.t2me.k), 'across two amendments: Add row text goes at the foot and consumes no issued dot (the ruled part)', `${R.t2e.k} ;; ${R.t2me.k}`)
L.check(`X8 ${SZ} card D`, 'RECORD', 'every line removed, then DELTA added (his open D): the dots, "No traffic booked…", and where DELTA goes',
  `waiting edit ${R.d11w.k} "${R.d11w.tail}" | view ${R.d11wv.k} "${R.d11wv.tail}" ;; out edit ${R.d11o.k} "${R.d11o.tail}" | issued ${R.d11ov.k} "${R.d11ov.tail}" ;; +DELTA edit ${R.d11a.k} "${R.d11a.tail}" | view ${R.d11av.k} ;; never any lines: edit "${R.empty.tail}" view "${R.emptyv.tail}"`)
L.check(`X8 ${SZ} card D ruled part`, R.d11a.k === '●1 · ●1 · ●1 · DELTA[w2]' && R.d11a.ds.length === 3, 'DELTA goes after the three dots and consumes none', R.d11a.k)
L.log(`${N} errs`, JSON.stringify(errs(p)))
await b.close()
