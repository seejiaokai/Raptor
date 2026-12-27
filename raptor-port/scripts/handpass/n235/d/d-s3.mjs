// d-s3 v1 - walker D, his PC: J04 (each jump from the top, mid-list, the foot), J05 (149's short page, cards), J06 (the
// lit jump following a slow wheel, folds closed then the squadron folds open), J10 (the newest press owns every effect),
// J13 (less motion). Every frame recorded in the page: scrollY, the lit jump, the white mark, the painted heading colour.
import { open, signIn, users, go, adminCat, jumps, jstr, lit, line, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, assertWhole, sleep, pressAt, wheel, frames, recStart, recStop, recSum, row, dump, boxOf } from './d-lib.mjs'
const ONLY = (process.env.ONLY || 'J04,J05,J06,J10,J13').split(',')
say('d-s3 v1', ONLY)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const HID = { people: 'accPeopleHead', outgoing: 'accOutHead', incoming: 'accInHead', others: 'accOtherHead' }
/* the white's life from a frame record: first and last frame with k white; frames whose painted colour sits between white and grey (the fade) */
function whiteLife(r, k) {
  const fr = r.frames, i0 = fr.findIndex(x => x[3].split('+').includes(k))
  if (i0 < 0) return { white: false }
  let i1 = i0; while (i1 + 1 < fr.length && fr[i1 + 1][3].split('+').includes(k)) i1++
  const code = { people: 'p', outgoing: 'o', incoming: 'i', others: 'x' }[k]
  const col = x => (x[4].split(' ').find(c => c[0] === code) || '').slice(1)
  const fade = fr.filter(x => { const c = col(x); return c && c !== '241.244.247' && c !== '182.192.203' })
  const lastWhitePaint = [...fr].reverse().find(x => col(x) === '241.244.247')
  const firstGreyAfter = fr.find(x => x[0] > (lastWhitePaint?.[0] ?? 0) && col(x) === '182.192.203')
  return { white: true, fromMs: fr[i0][0], toMs: fr[i1][0], paintedWhiteFrom: fr.find(x => col(x) === '241.244.247')?.[0] ?? null, paintedWhiteTo: lastWhitePaint?.[0] ?? null, greyAt: firstGreyAfter?.[0] ?? null, fadeFrames: fade.length, fadeSpanMs: fade.length ? fade.at(-1)[0] - fade[0][0] : 0, twoWhite: fr.filter(x => x[3].includes('+')).length }
}
async function pressRun(s, k, tag) {
  await recStart(s)
  const at = await pressAt(s, JS(k), 0)
  await frames(s, 2); const pic1 = await shot(s, `${tag}-press`)
  await settle(s)
  const l = await line(s); const pic2 = await shot(s, `${tag}-stop`)
  await sleep(450); const pic3 = await shot(s, `${tag}-white`)
  await sleep(1300); const pic4 = await shot(s, `${tag}-after`)
  const r = await recStop(s)
  const sum = recSum(r), wl = whiteLife(r, k)
  // lit on every frame after it first shows
  const i = r.frames.findIndex(x => x[2] === k); const off = i < 0 ? -1 : r.frames.slice(i).filter(x => x[2] !== k).length
  return { k, at, head: l.heads[k]?.top, line: l.line, y: l.y, max: l.max, atEnd: l.y >= l.max - 1, litEnd: sum.litSeq.at(-1), litSeq: sum.litSeq, offFrames: off, twoLit: sum.twoLit, runMs: sum.lastScroll, ...wl, pics: [pic1, pic2, pic3, pic4] }
}
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)

if (ONLY.includes('J04')) {
  const out = []
  for (const start of ['top', 'mid', 'foot']) {
    for (const k of ['people', 'outgoing', 'incoming', 'others']) {
      if (start === 'top') await toTop(s); else if (start === 'mid') { await toTop(s); await toY(s, 1500) } else await toFoot(s)
      const y0 = await P.evaluate(() => Math.round(scrollY))
      const r = await pressRun(s, k, `J04-${start}-${k}`)
      out.push({ start, y0, ...r })
      say('J04', start, k, J({ y0, head: r.head, line: r.line, atEnd: r.atEnd, litSeq: r.litSeq, off: r.offFrames, run: r.runMs, white: [r.paintedWhiteFrom, r.paintedWhiteTo, r.greyAt, r.fadeSpanMs] }))
    }
  }
  // the press of the jump whose heading already stands at the line: People pressed twice
  await toTop(s); await pressAt(s, JS('people'), 0); await settle(s); await sleep(1800)
  const again = await pressRun(s, 'people', 'J04-again-people')
  out.push({ start: 'again', ...again })
  const bad = out.filter(x => x.litEnd !== x.k || x.offFrames > 0 || x.twoLit || !x.white || (x.k === 'people' ? Math.abs(x.head - x.line) > 1.01 : !x.atEnd))
  row('J04', bad.length ? 'FAIL' : 'PASS', { n: out.length, bad: bad.map(x => ({ start: x.start, k: x.k, head: x.head, line: x.line, atEnd: x.atEnd, litSeq: x.litSeq, off: x.offFrames })), again: { y0: again.y, moved: again.runMs, white: again.paintedWhiteFrom, greyAt: again.greyAt }, table: out.map(x => `${x.start}/${x.k}: head ${x.head} line ${x.line} end ${x.atEnd} run ${x.runMs}ms white ${x.paintedWhiteFrom}-${x.paintedWhiteTo} grey@${x.greyAt} fade ${x.fadeSpanMs}ms`) }, ['J04-top-people-stop.png', 'J04-top-people-white.png', 'J04-top-people-after.png', 'J04-mid-incoming-stop.png', 'J04-foot-people-stop.png', 'J04-again-people-white.png'])
  row('J04 SHOW HIM', 'SHOW HIM', { stoppingLine: out[0].line, runLengths: out.map(x => x.runMs), whiteFrom: out.map(x => x.paintedWhiteFrom) }, ['J04-top-people-stop.png', 'J04-top-others-stop.png'])
}

if (ONLY.includes('J06')) {
  // a slow wheel: 20px notches top to foot and back, folds closed; then the squadron folds opened by their headings
  const pass = async tag => {
    await toTop(s)
    const seq = []; let last = null
    for (const dir of [1, -1]) {
      for (let i = 0; i < 400; i++) {
        const [y, m] = await P.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight])
        if ((dir > 0 && y >= m - 1) || (dir < 0 && y <= 0)) break
        const near = dir > 0 ? m - y < 900 : y > m - 900 || y < 600
        await wheel(s, (near ? 20 : 300) * dir); await frames(s, 3)
        const l = (await lit(s)).join('+')
        if (l !== last) {
          const L = await line(s)
          seq.push({ dir, y: L.y, max: L.max, lit: l, heads: Object.fromEntries(Object.entries(L.heads).map(([k, v]) => [k, v.top])) })
          await shot(s, `J06-${tag}-${dir > 0 ? 'down' : 'up'}-${seq.length}-${l}`)
          // the frame before: one notch back
          last = l
        }
      }
      await settle(s)
    }
    return seq
  }
  const closed = await pass('closed')
  await toFoot(s)
  for (const n of ['149', '150']) { const u = await P.evaluate(n => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + n + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-dwfold', n); return n }, n); if (u) await pressAt(s, `[data-dwfold="${n}"]`, 500) }
  const opened = await pass('folds')
  const order = ['people', 'outgoing', 'incoming', 'others']
  const judge = seq => { const d = seq.filter(x => x.dir > 0).map(x => x.lit), u = seq.filter(x => x.dir < 0).map(x => x.lit); return { down: d, up: u, downOk: J(d) === J(order), upOk: J(u) === J([...order].reverse().slice(1)) || J(u) === J([...order].reverse()) } }
  const a = judge(closed), b = judge(opened)
  row('J06', a.downOk && a.upOk && b.downOk && b.upOk ? 'PASS' : 'FAIL', { closed: a, folds: b, closedSeq: closed, foldsSeq: opened.slice(0, 10) }, ['J06-closed-down-2-outgoing.png', 'J06-closed-down-3-incoming.png', 'J06-closed-down-4-others.png'])
  // the folds closed again
  for (const n of ['149', '150']) if (await boxOf(s, `[data-dwfold="${n}"]`)) { await toFoot(s); await pressAt(s, `[data-dwfold="${n}"]`, 400) }
}

if (ONLY.includes('J10')) {
  const out = {}
  // (a) From other squadrons, then People 200ms later
  await toTop(s); await recStart(s)
  await pressAt(s, JS('others'), 0); await sleep(200); await pressAt(s, JS('people'), 0)
  await settle(s); await shot(s, 'J10-a-stop'); await sleep(1800)
  let r = await recStop(s); out.a = { ...recSum(r), y: await P.evaluate(() => Math.round(scrollY)), wO: whiteLife(r, 'others'), wP: whiteLife(r, 'people'), head: (await line(s)).heads.people?.top }
  // (b) Outgoing, inside its white Incoming; again inside the fade
  await toTop(s); await recStart(s)
  await pressAt(s, JS('outgoing'), 0); await settle(s); await sleep(300); await shot(s, 'J10-b-outwhite')
  await pressAt(s, JS('incoming'), 0); await frames(s, 3); await shot(s, 'J10-b-inwhite'); await sleep(1800)
  r = await recStop(s); out.b = { ...recSum(r), wOut: whiteLife(r, 'outgoing'), wIn: whiteLife(r, 'incoming') }
  // (b2) inside the fade: Outgoing, wait ~1.05s after rest, then Incoming
  await toTop(s); await recStart(s)
  await pressAt(s, JS('outgoing'), 0); await settle(s); await sleep(1050); await shot(s, 'J10-b2-fade')
  await pressAt(s, JS('incoming'), 0); await frames(s, 3); await shot(s, 'J10-b2-inwhite'); await sleep(1800)
  r = await recStop(s); out.b2 = { ...recSum(r), wOut: whiteLife(r, 'outgoing'), wIn: whiteLife(r, 'incoming') }
  // (c) one jump three times fast
  await toTop(s); await recStart(s)
  for (let i = 0; i < 3; i++) { await pressAt(s, JS('incoming'), 0); await sleep(120) }
  await settle(s); await sleep(1800); r = await recStop(s); out.c = { ...recSum(r), wIn: whiteLife(r, 'incoming') }
  // (d) by the keys: Enter on Incoming, Shift+Tab, Enter on Outgoing
  await toTop(s)
  await P.evaluate(() => document.querySelector('#page-admin .adm-jumps [data-jump="incoming"]').focus({ preventScroll: true }))
  await recStart(s)
  await P.keyboard.press('Enter'); await sleep(80); await P.keyboard.press('Shift+Tab'); await P.keyboard.press('Enter')
  await settle(s); await sleep(1800); r = await recStop(s)
  out.d = { ...recSum(r), focus: await P.evaluate(() => { const a = document.activeElement; return (a?.id || '') + '|' + (a?.closest('[id]')?.id || '') + '|' + (a?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30) }) }
  await shot(s, 'J10-d-keys')
  // leave Users during a run, come back after its timers would have run
  await toTop(s); await pressAt(s, JS('others'), 0); await sleep(150)
  await adminCat(s, 'Squadrons'); await sleep(2600)
  await recStart(s); await adminCat(s, 'Users'); await sleep(2200); r = await recStop(s)
  out.leave = { ...recSum(r), y: await P.evaluate(() => Math.round(scrollY)) }
  await shot(s, 'J10-leave-back')
  const ok = out.a.litSeq.at(-1) === 'people' && !out.a.twoLit && out.a.wP.white && !out.a.wO.white && out.b.wIn.white && out.b.wOut.toMs < out.b.wIn.fromMs + 40 && !out.b.wIn.twoWhite && out.c.whiteSeq.filter(x => x).length === 1 && /accOutHead/.test(out.d.focus) && !out.leave.whiteSeq.some(x => x)
  row('J10', ok ? 'PASS' : 'FAIL', out, ['J10-a-stop.png', 'J10-b-outwhite.png', 'J10-b-inwhite.png', 'J10-b2-fade.png', 'J10-b2-inwhite.png', 'J10-d-keys.png', 'J10-leave-back.png'])
  row('J10 landing', 'NOT WALKED', 'a jump then a bell landing, and a landing then a jump: walked with J42 set-up if time (see J42)')
}
say('errs', s.errs)
await done(s)

if (ONLY.includes('J13')) {
  const m = await open('jump142', { reducedMotion: true })
  await signIn(m, 'ad2'); await users(m); await assertWhole(m)
  const out = []
  for (const k of ['people', 'outgoing', 'incoming', 'others']) {
    await toTop(m)
    const r = await pressRun(m, k, `J13-${k}`)
    out.push({ k, frames: r.runMs, moving: r.litSeq, head: r.head, line: r.line, white: [r.paintedWhiteFrom, r.paintedWhiteTo, r.greyAt], fadeFrames: r.fadeFrames, fadeSpan: r.fadeSpanMs })
  }
  // how many frames the page moved over: read from a fresh record
  await toTop(m); await recStart(m); await pressAt(m, JS('others'), 0); await settle(m); const rr = await recStop(m)
  const ys = [...new Set(rr.frames.map(x => x[1]))]
  row('J13', out.every(x => x.fadeFrames <= 1) && ys.length <= 2 ? 'PASS' : 'FAIL', { out, othersYs: ys }, ['J13-people-press.png', 'J13-others-press.png', 'J13-others-after.png'])
  say('errs', m.errs); await done(m)
}

if (ONLY.includes('J05')) {
  const k = await open('cards'); const K = k.page
  await signIn(k, 'ad9'); await users(k)
  const js = await jumps(k); const L0 = await line(k)
  say('J05 149', jstr(js), J(L0))
  const out = []
  const keys = js.map(j => j.k)
  for (const start of ['top', 'half', 'foot']) {
    for (const key of keys) {
      if (start === 'top') await toTop(k); else if (start === 'foot') await toFoot(k); else { await toTop(k); await toY(k, Math.round(L0.max / 2)) }
      const y0 = await K.evaluate(() => Math.round(scrollY)), lit0 = (await lit(k)).join('+')
      const r = await pressRun(k, key, `J05-${start}-${key}`)
      out.push({ start, y0, lit0, key, litEnd: r.litEnd, y: r.y, head: r.head, line: r.line, white: r.white })
    }
  }
  // the lit jump at 0, half and full travel by the wheel
  const travel = []
  for (const at of ['top', 'half', 'foot']) { if (at === 'top') await toTop(k); else if (at === 'foot') await toFoot(k); else await toY(k, Math.round(L0.max / 2)); travel.push({ at, y: await K.evaluate(() => Math.round(scrollY)), lit: (await lit(k)).join('+') }); await shot(k, `J05-travel-${at}`) }
  row('J05', 'RECORD', { max: L0.max, jumps: jstr(js), travel, presses: out, setup: 'A07 set-up (a spare 149 man posted out through the Leave War) NOT made - the page walked as cards gives it (People 9, Incoming 1, block 3)' }, ['J05-travel-top.png', 'J05-travel-half.png', 'J05-travel-foot.png', 'J05-top-incoming-stop.png'])
  say('errs', k.errs); await done(k)
}
dump('s3.json')
await closeAll()
