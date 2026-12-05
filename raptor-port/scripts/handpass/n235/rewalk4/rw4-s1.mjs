// rw4-s1 v2 - U6 re-walk 4, step 1 (R4-2: one run's noted input read by the next run). Hunter on jump142, the page at
// its foot. "Incoming" pressed at its own place (its heading below the line, the page at its end: nothing to move); 30ms
// later an input that moves nothing - his PC: the wheel turned down at the foot / Page Down / End (the keys on the page
// after a press, fix round 1 F4); his iPhone: a finger that moves nothing (stand-in: a touchmove sent to the list, no
// scroll); then GAP ms later the second jump pressed: "Outgoing" (PC: its heading 68px above the line - somewhere to go;
// phone: below the line - nowhere, run all the same and named) and "People" (somewhere to go on both).
// Expected (fix round 4): the second jump lit from its press through its run to rest, never another, and its heading
// white at rest (white after the last scroll). The build before round 4 loses the hold (the place lights, no white).
// RW_DEV pc|phone; RW_TAG names the build; RW_DIST/RW_BUNDLE through the library's own env names.
const DEV = process.env.RW_DEV || 'pc'
const L = DEV === 'phone' ? await import('../p/p-lib.mjs') : await import('../d/d-lib.mjs')
import { rec4Start, rec4Stop, rec4Sum, whiteOnAt, pressAtT, litAfter, heads, fingerNothing } from './rw4-rec.mjs'
const { open, signIn, users, say, J, closeAll, done, settle, sleep, toFoot, assertWhole, row, dump, shot } = L
const TAG = (process.env.RW_TAG || 'new') + '-S1-' + DEV
say('rw4-s1 v2', TAG)
const jsel = k => DEV === 'phone' ? `.od-jumps > button.od-jump[data-jump="${k}"]` : `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`
const press = async k => DEV === 'phone' ? L.tapAt(s, jsel(k), null, 0) : L.pressAt(s, jsel(k), 0)
const HID = { people: 'accPeopleHead', outgoing: 'accOutHead', incoming: 'accInHead', others: 'accOtherHead' }
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const inputs = DEV === 'phone' ? ['finger'] : ['wheel', 'pgdn', 'end']
const seconds = ['outgoing', 'people']
const gaps = [10, 50]
for (const second of seconds) for (const how of inputs) for (const gap of gaps) {
  const id = `${TAG}-${how}-${second}-g${gap}`
  try {
    // a fresh start at the foot: any hold of the last case ended by a scroll of his
    await toFoot(s); await sleep(200)
    if (DEV === 'phone') { await L.scrollBy(s, -300); await sleep(200) } else { await L.wheel(s, -300); await settle(s) }
    await toFoot(s); await sleep(500)
    const before = { lit: (await L.lit(s)).join('+'), h: await heads(P) }
    await rec4Start(P)
    await press('incoming')
    await sleep(30)
    if (how === 'wheel') { await P.mouse.move(900, 450); await P.mouse.wheel(0, 150) }
    else if (how === 'pgdn') await P.keyboard.press('PageDown')
    else if (how === 'end') await P.keyboard.press('End')
    else await fingerNothing(P)
    if (gap) await sleep(gap)
    await press(second)
    // v2: a picture mid-run (about 150ms after the press: the first scroll has come, the hold judged), the jumps and
    // the heading cropped; then the moment the second heading turns white (the white stands about a second), cropped
    const CLIP = DEV === 'phone' ? { x: 0, y: 0, w: 402, h: 300 } : { x: 400, y: 80, w: 620, h: 300 }
    await sleep(150)
    const midLit = (await L.lit(s)).join('+')
    await shot(s, id + '-midrun', CLIP)
    const wh = await P.waitForFunction(id => document.getElementById(id)?.getAttribute('data-jumpwhite') === 'on', HID[second], { timeout: 2500, polling: 'raf' }).then(() => true, () => false)
    const paint = await P.evaluate(id => { const e = document.getElementById(id); const t = e?.querySelector('.adm-sub, h4, button, span') || e; return t ? getComputedStyle(t).color : null }, HID[second])
    await shot(s, id + (wh ? '-white' : '-nowhite'), CLIP)
    say('  midLit', midLit, 'paint at white', paint)
    await sleep(wh ? 1800 : 300)
    const r = await rec4Stop(P)
    const sm = rec4Sum(r)
    const t2 = pressAtT(r, second), wOn = whiteOnAt(r, second)
    const inT = r.ev.find(e => ['wheel', 'key', 'touchmove'].includes(e[1]))?.[0] ?? null
    const after = litAfter(r, (t2 ?? 0) + 60)
    const sc2 = r.ev.filter(e => e[1] === 'scroll' && e[0] >= (t2 ?? 0))
    const moved = sc2.length > 0
    const last2 = sc2.at(-1)?.[0] ?? null
    const h1 = await heads(P)
    const lit1 = (await L.lit(s)).join('+')
    const ok = after.length === 1 && after[0] === second && lit1 === second && wOn != null && (!moved || wOn >= last2)
    row(id, ok ? 'PASS' : 'FAIL', { before, inputAt: inT, press2At: t2, gapInputToPress2: t2 != null && inT != null ? t2 - inT : null, firstScroll2: sc2[0]?.[0] ?? null, gapInputToScroll2: sc2[0] && inT != null ? sc2[0][0] - inT : null, moved, lastScroll2: last2, whiteOn: wOn, whiteAfterRest: wOn != null && last2 != null ? wOn - last2 : null, whiteAfterPress: wOn != null && t2 != null ? wOn - t2 : null, litAfterPress2: after, litNow: lit1, h1, sum: sm }, [id + (wh ? '-white' : '-nowhite') + '.png'])
  } catch (e) { say('ERROR', String(e.stack || e).slice(0, 400)); row(id, 'NOT REACHED', String(e).slice(0, 200)) }
}
say('errs', J(s.errs)); row(`${TAG} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump(`rw4-${TAG}.json`); await done(s); await closeAll()
