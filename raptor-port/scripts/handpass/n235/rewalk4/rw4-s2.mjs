// rw4-s2 v2 - U6 re-walk 4, step 2 (R4-3: a press that moved nothing held every scroll for 1.5s as its own; a late
// run turned white before it moved). Hunter on jump142.
// v2: SOMEWHERE's floor is 150ms after the press, not 300 (WebKit's test browser ends its smooth scroll in ~210ms; v1's
// two phone FAILs were the floor, the white having come at the run's own rest).
//   NOWHERE - "Incoming" pressed at the foot (its heading below the line, the page at its end), then D ms later (200 /
//             350, inside 0.4s) the page moved with no wheel or key: PC - the scrollbar's thumb dragged up by the mouse
//             (the scrollbar shown, rw4-pcsb) and, apart, a scroll by script; phone - a scroll by script, and the
//             swipe's stand-in (a touchmove sent to the list, then the scroll by script: WebKit takes no outside drag).
//             Expected: the heading white at ~120ms (before the move); the move ends the hold at once - the lit jump
//             is the place's from the move's first frames; no white after it. Old build: "Incoming" stays lit while
//             the page moves away, and turns white late, elsewhere.
//   ONLINE  - "People" pressed and come to rest (its heading on the line), then pressed again (nowhere to go); D ms
//             later the page moved down by the thumb / by script. Expected: white at ~120ms, before the move.
//   SOMEWHERE - "People" from the foot, "Outgoing" from the top: the heading white only after the last scroll (rest),
//             about a second after the press.
// RW_DEV pc|phone; RW_TAG the build.
const DEV = process.env.RW_DEV || 'pc'
const L = DEV === 'phone' ? await import('../p/p-lib.mjs') : await import('../d/d-lib.mjs')
const SB = DEV === 'phone' ? null : await import('./rw4-pcsb.mjs')
import { rec4Start, rec4Stop, rec4Sum, whiteOnAt, pressAtT, heads, fingerNothing } from './rw4-rec.mjs'
const { signIn, users, say, J, settle, sleep, toFoot, toTop, assertWhole, row, dump, shot } = L
const TAG = (process.env.RW_TAG || 'new') + '-S2-' + DEV
say('rw4-s2 v2', TAG)
const jsel = k => DEV === 'phone' ? `.od-jumps > button.od-jump[data-jump="${k}"]` : `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`
const press = async k => DEV === 'phone' ? L.tapAt(s, jsel(k), null, 0) : L.pressAt(s, jsel(k), 0)
const s = DEV === 'phone' ? await L.open('jump142') : await SB.openSB('jump142')
const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const fresh = async (where) => {
  // a fresh start: the last case's hold ended by a scroll of his, then the page put where the case starts
  if (DEV === 'phone') { await L.scrollBy(s, where === 'foot' ? -300 : 300) } else { await L.wheel(s, where === 'foot' ? -300 : 300); await settle(s) }
  if (where === 'foot') await toFoot(s); else await toTop(s)
  await sleep(1900) // any white of the last case gone
}
const move = async (how, dy) => {
  if (how === 'thumb') return SB.dragThumb(P, dy > 0 ? 60 : -60)
  if (how === 'script') return P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), dy)
  if (how === 'swipe') { await fingerNothing(P); return P.evaluate(dy => window.scrollBy({ top: dy, behavior: 'instant' }), dy) }
}
const placeLit = async () => (await L.lit(s)).join('+')
const judge = (r, k, t1, tMove) => {
  const wOn = whiteOnAt(r, k)
  const sc = r.ev.filter(e => e[1] === 'scroll' && e[0] >= tMove)
  const ts = sc[0]?.[0] ?? null
  const f1 = r.frames.filter(x => ts != null && x[0] >= ts + 20 && x[0] <= ts + 90).map(x => x[2])
  const whiteAfterMove = r.ev.filter(e => e[1] === 'white' && e[3] === 'on' && ts != null && e[0] >= ts).map(e => `${e[0]}:${e[2]}`)
  return { pressAt: t1, whiteOn: wOn, whiteAfterPress: wOn != null && t1 != null ? wOn - t1 : null, moveAsked: tMove, firstMoveScroll: ts, litJustAfterMove: [...new Set(f1)], whiteAfterMove }
}
const moves = DEV === 'phone' ? ['script', 'swipe'] : ['thumb', 'script']
// NOWHERE
for (const how of moves) for (const D of [200, 350]) {
  const id = `${TAG}-nowhere-incoming-${how}-${D}`
  try {
    await fresh('foot')
    const before = await heads(P)
    await rec4Start(P)
    await press('incoming')
    await sleep(D)
    await move(how, -400)
    await sleep(120)
    const litNow = await placeLit()
    await shot(s, id + '-after-move')
    await sleep(1700)
    const r = await rec4Stop(P)
    const t1 = pressAtT(r, 'incoming')
    const tMove = r.ev.find(e => e[1] === 'scroll' && e[0] > (t1 ?? 0) + 30)?.[0] ?? null
    const j = judge(r, 'incoming', t1, tMove ?? 1e9)
    const after = await heads(P)
    const endLit = await placeLit()
    const ok = j.whiteAfterPress != null && j.whiteAfterPress < 200 && j.whiteOn < (j.firstMoveScroll ?? 1e9) && !j.litJustAfterMove.includes('incoming') && j.whiteAfterMove.length === 0 && endLit !== 'incoming'
    row(id, ok ? 'PASS' : 'FAIL', { before: { y: before.y }, ...j, litAt120msAfterMove: litNow, endLit, after: { y: after.y }, sum: rec4Sum(r) }, [id + '-after-move.png'])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(id, 'NOT REACHED', String(e).slice(0, 200)) }
}
// ONLINE
for (const how of moves.slice(0, 1).concat(DEV === 'phone' ? [] : ['script'])) for (const D of [200]) {
  const id = `${TAG}-online-people-${how}-${D}`
  try {
    await fresh('foot')
    await press('people'); await settle(s); await sleep(1900)
    const before = await heads(P)
    await rec4Start(P)
    await press('people')
    await sleep(D)
    await move(how, 300)
    await sleep(120)
    await shot(s, id + '-after-move')
    await sleep(1700)
    const r = await rec4Stop(P)
    const t1 = pressAtT(r, 'people')
    const tMove = r.ev.find(e => e[1] === 'scroll' && e[0] > (t1 ?? 0) + 30)?.[0] ?? null
    const j = judge(r, 'people', t1, tMove ?? 1e9)
    const ok = Math.abs(before.people) < 2 && j.whiteAfterPress != null && j.whiteAfterPress < 200 && j.whiteOn < (j.firstMoveScroll ?? 1e9) && j.whiteAfterMove.length === 0
    row(id, ok ? 'PASS' : 'FAIL', { before: { y: before.y, peopleToLine: before.people }, ...j, endLit: await placeLit(), sum: rec4Sum(r) }, [id + '-after-move.png'])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(id, 'NOT REACHED', String(e).slice(0, 200)) }
}
// SOMEWHERE
for (const [k, where] of [['people', 'foot'], ['outgoing', 'top']]) {
  const id = `${TAG}-somewhere-${k}-from-${where}`
  try {
    await fresh(where)
    await rec4Start(P)
    await press(k)
    const HID = { people: 'accPeopleHead', outgoing: 'accOutHead' }[k]
    const wh = await P.waitForFunction(id => document.getElementById(id)?.getAttribute('data-jumpwhite') === 'on', HID, { timeout: 2500, polling: 'raf' }).then(() => true, () => false)
    await shot(s, id + (wh ? '-white' : '-nowhite'))
    await sleep(1600)
    const r = await rec4Stop(P)
    const t1 = pressAtT(r, k), wOn = whiteOnAt(r, k)
    const sc = r.ev.filter(e => e[1] === 'scroll' && e[0] >= (t1 ?? 0))
    const last = sc.at(-1)?.[0] ?? null
    const litSeq = rec4Sum(r).litSeq
    const ok = wOn != null && last != null && wOn >= last && (wOn - t1) > 150 && (await placeLit()) === k
    row(id, ok ? 'PASS' : 'FAIL', { pressAt: t1, firstScroll: sc[0]?.[0] ?? null, lastScroll: last, whiteOn: wOn, whiteAfterPress: wOn != null ? wOn - t1 : null, whiteAfterLastScroll: wOn != null && last != null ? wOn - last : null, litSeq, endY: (await heads(P)).y, sum: rec4Sum(r) }, [id + (wh ? '-white' : '-nowhite') + '.png'])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(id, 'NOT REACHED', String(e).slice(0, 200)) }
}
say('errs', J(s.errs)); row(`${TAG} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump(`rw4-${TAG}.json`); await L.done(s); if (SB) await SB.closeSB(); else await L.closeAll()
