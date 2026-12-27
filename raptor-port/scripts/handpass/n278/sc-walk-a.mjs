// sc-walk-a v1 (chat A278's helper, 5 Dec 26) - his D3315, the squadron picker's routes: every change of the squadron in
// view clears the Filter's ticks and the search, so the squadron opens with its whole list. The combined scenarios
// (docs/superpowers/briefs/2026-12-05-users-switch-clears-scenarios-combined.md): W1 the picker, every narrowing;
// W2 a pick and back, two quick picks; W3 a pick while another Admin card shows (and the phone's card list);
// W4 the page's top after the pick; W5 "Edit on 142 →"; W6 the admin with Plan of 149; W7 the top row's boxes after a
// pick against a hand clear; W8 the picker opened and shut with no pick, and the squadron already in view picked.
// Desktop (d): Chromium started at 125%, 1536x864. Phone (p): WebKit 402x874, 3x, touch (the ☰ menu's picker).
// SC_ORIGIN=… SC_DIST=… SC_RUN=walk-a [SC_DEV=d|p] [ONLY=W1,…] node scripts/handpass/n278/sc-walk-a.mjs   (from raptor-port/)
import { pick, users, adminCat, adminList, hit, vis, sleep, say, J, state, stStr, find, blur, tick, rowTap, openRow, topShot, shot, press, pickRow, openPicker, closeBurger, closeAll, topBoxes, ringed, lit, curPage } from './sc-lib.mjs'
import { DEVS, NARROW, narrow, baseline, peopleIds, wholeVs, panelTicks, open, tag, recorded, row, pf, want, done } from './sc-common.mjs'
say('sc-walk-a v1')

for (const dev of DEVS) {
  /* W1 — the picker, each narrowing (F2, F3, F4, F22; A7 1–5): WHOLE from the first frame; no tick left in the panel */
  if (want('W1')) for (const [i, [k, n]] of Object.entries(NARROW).entries()) {
    const via = dev === 'p' && i % 2 ? 'bar' : null  /* the phone: the ☰ menu, every other narrowing by the top bar's button */
    const id = tag(dev, 'W1-' + k)
    const s = await open(dev)
    try {
      const B = await baseline(s, [149, 142]); await users(s)
      const x0 = await narrow(s, n)
      if (!x0) { row(id, 'NOT WALKED', 'the narrowing did not land'); continue }
      const p0 = await topShot(s, id + '-1-narrowed')
      const old = await peopleIds(s)
      let pics = []
      const r = await recorded(s, async () => { await pick(s, 149, { name: id + '-2-pick', settle: 50, via }) }, old, B[149].ids)
      await sleep(600)
      const x = await state(s)
      pics.push(await topShot(s, id + '-3-149'))
      const t = await panelTicks(s)
      pics.push(await shot(s, id + '-4-panel'))
      const ok = wholeVs(x, B[149]) && t.length === 0 && r.bad.length === 0 && x.bar === '149'
      row(id + ' — narrowed 142 (' + k + '), the picker (' + (via || (dev === 'p' ? 'the ☰ menu' : 'the top bar')) + '): 149 opens whole, from its first frame', pf(ok), { after: stStr(x), base149: B[149].head + ' rows ' + B[149].people, ticksInPanel: t, frames: r.frames, framesOf149: r.newFrames, narrowedFramesOf149: r.bad }, [p0, ...pics])
    } finally { await done(s) }
  }

  /* W2 — a pick and back, then two quick picks (F14, F14c; A7 6–7) */
  if (want('W2')) {
    const id = tag(dev, 'W2')
    const s = await open(dev)
    try {
      const B = await baseline(s, [149, 142]); await users(s)
      await narrow(s)
      await pick(s, 149)
      await tick(s, 'seat:Pilots'); await find(s, 'a'); await blur(s)
      const x1 = await state(s)
      await pick(s, 142); await sleep(400)
      const x2 = await state(s)
      const p1 = await topShot(s, id + '-a-back-on-142')
      row(id + 'a — 142 narrowed, 149 picked and narrowed (Pilots, "a"), 142 picked: 142 whole, nothing of either narrowing back', pf(x1.fb === 'Filter · 1*' && wholeVs(x2, B[142])), { on149: stStr(x1), back142: stStr(x2) }, [p1])
      await narrow(s)
      /* two picks as fast as the menu allows: 149, then at once 142 */
      await pick(s, 149, { settle: 60 }); await pick(s, 142, { settle: 60 }); await sleep(900)
      const x3 = await state(s)
      const p2 = await topShot(s, id + '-b-quick')
      row(id + 'b — two quick picks, 149 then 142: 142 whole', pf(wholeVs(x3, B[142]) && x3.bar === '142'), stStr(x3), [p2])
    } finally { await done(s) }
  }

  /* W3 — a pick while another Admin card shows (F5, F6, F14b; A1): Users whole when he comes back; the page's place and
     lit jump RECORDED (D3222 speaks only of a pick with Users on screen — a reading, shown to him) */
  if (want('W3')) {
    const cases = dev === 'd' ? ['squadrons', 'roundtrip'] : ['cardlist', 'squadrons', 'roundtrip']
    for (const c of cases) {
      const id = tag(dev, 'W3-' + c)
      const s = await open(dev)
      try {
        const B = await baseline(s, [149, 142]); await users(s)
        await narrow(s)
        if (c === 'cardlist') await adminList(s); else await adminCat(s, 'Squadrons')
        const p0 = await shot(s, id + '-1-card')
        await pick(s, 149)
        if (c === 'roundtrip') await pick(s, 142)
        const p1 = await shot(s, id + '-2-picked')
        await users(s); await sleep(500)
        const x = await state(s)
        const want = c === 'roundtrip' ? 142 : 149
        const p2 = await shot(s, id + '-3-users')
        row(id + ` — narrowed 142, ${c === 'cardlist' ? "the phone's list of Admin cards" : 'the Squadrons card'}, ${c === 'roundtrip' ? '149 then 142 picked there' : '149 picked there'}, back to Users: ${want} whole`, pf(wholeVs(x, B[want]) && x.bar === String(want)), stStr(x), [p0, p1, p2])
        row(id + 'r — where the page stands and which jump is lit on coming back (a reading — shown to him)', 'RECORD', { scrollY: x.scrollY, lit: x.lit }, [p2])
      } finally { await done(s) }
    }
  }

  /* W4 — the page's top after the pick (F32; A19; D3222, D3103): from the list's foot, 149 opens at its top, People lit */
  if (want('W4')) {
    const id = tag(dev, 'W4')
    const s = await open(dev)
    try {
      await narrow(s, NARROW.tickOnly)
      await s.page.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight)); await sleep(800)
      const y0 = await s.page.evaluate(() => Math.round(scrollY))
      const p0 = await shot(s, id + '-1-foot')
      await pick(s, 149, { name: id + '-2-pick' }); await sleep(600)
      const x = await state(s)
      const p1 = await shot(s, id + '-3-149')
      row(id + ' — narrowed 142 scrolled to its foot, 149 picked: whole, at its top, People lit', pf(isTop(x) && x.fb === 'Filter' && x.find === ''), { footY: y0, after: stStr(x) }, [p0, p1])
    } finally { await done(s) }
  }

  /* W5 — "Edit on 142 →" (F7; A5; D2652 N5, D3315): 149 narrowed (Pilots, "Hunt"), Hunter's short row opened, the press:
     142 whole, his row open whole, ringed in sight; seven seconds on, still whole */
  if (want('W5')) {
    const id = tag(dev, 'W5')
    const s = await open(dev)
    try {
      await pick(s, 149); await users(s)
      await find(s, 'Hunt'); await blur(s); await tick(s, 'seat:Pilots')
      const pid = await rowTap(s, 'Hunter', 'any')
      const o = await openRow(s)
      const x0 = await state(s)
      const p0 = await topShot(s, id + '-1-short-row')
      if (!pid || !o?.short || !(await vis(s, '#accEdEditOn').count())) { row(id, 'NOT WALKED', { pid, o, x0: stStr(x0) }, [p0]) } else {
      const [pa, pb] = await press(s, '#accEdEditOn', id + '-2-edit-on', 1500)
      const x1 = await state(s), r1 = await ringed(s)
      await sleep(7000)
      const x2 = await state(s)
      const p2 = await shot(s, id + '-3-seven-seconds')
      const ok = x1.bar === '142' && x1.fb === 'Filter' && x1.find === '' && !x1.showing && x1.open.some(t => /Hunter\{open\}/.test(t)) && r1.some(r => r.name === 'Hunter' && r.onScreen && r.hitSelf) && x2.fb === 'Filter' && x2.find === ''
      row(id + ' — "Edit on 142 →" from 149 narrowed: 142 whole, Hunter\'s row open whole and ringed in sight; still whole 7 s on', pf(ok), { before: stStr(x0), after: stStr(x1), ring: r1, later: stStr(x2) }, [p0, pa, pb, p2].filter(Boolean))
      }
    } finally { await done(s) }
  }

  /* W6 — the admin with Plan of 149, not a master (F15; A7 by Hunter): 142 narrowed → 149 whole; 149 narrowed → 142 whole */
  if (want('W6')) {
    const id = tag(dev, 'W6')
    const s = await open(dev, 'hunter')
    try {
      const B = await baseline(s, [149, 142]); await users(s)
      await narrow(s)
      await pick(s, 149); await sleep(400); const x1 = await state(s); const p1 = await topShot(s, id + '-1-149')
      await narrow(s, NARROW.tickOnly)
      await pick(s, 142); await sleep(400); const x2 = await state(s); const p2 = await topShot(s, id + '-2-142')
      row(id + ' — Hunter (Plan of 149): narrowed 142 → 149 whole; narrowed 149 → 142 whole', pf(wholeVs(x1, B[149]) && wholeVs(x2, B[142])), { on149: stStr(x1), on142: stStr(x2) }, [p1, p2])
    } finally { await done(s) }
  }

  /* W7 — the top row's boxes after a pick's clear, against the same squadron cleared by hand (F34; lessons 17, 27, 23b) */
  if (want('W7')) {
    const id = tag(dev, 'W7')
    const s = await open(dev)
    try {
      await pick(s, 149); await users(s); await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
      const fresh = await topBoxes(s)
      await narrow(s, NARROW.three)
      const narrowed = await topBoxes(s)
      await pick(s, 142); await pick(s, 149); await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(400)
      const afterPick = await topBoxes(s)
      const p1 = await topShot(s, id + '-after-pick')
      const same = J(fresh) === J(afterPick)
      row(id + ' — the search, Filter, "+ Add a person" and the jumps stand where a fresh open draws them after a pick\'s clear', pf(same), { fresh, narrowed, afterPick }, [p1])
    } finally { await done(s) }
  }

  /* W8 — no change of squadron, nothing clears (F13d, F13e; D3315 "within one squadron"): the picker opened and shut
     without a pick (its own button again / Escape / a press outside); the squadron already in view picked */
  if (want('W8')) {
    const id = tag(dev, 'W8')
    const s = await open(dev)
    try {
      await narrow(s)
      const how = await openPicker(s); const p0 = await shot(s, id + '-1-picker-open')
      await s.page.keyboard.press('Escape').catch(() => {}); await sleep(400); await closeBurger(s)
      const x1 = await state(s)
      await openPicker(s); const r = pickRow(s, 142)
      const had = await r.count()
      if (had) await hit(s, r, 1000); await closeBurger(s)
      const x2 = await state(s)
      const p1 = await topShot(s, id + '-2-same-squadron')
      row(id + ' — the picker opened (' + how + ') and shut with Escape, then 142 picked while 142 is in view: the ticks and the search stay', pf(x1.fb === 'Filter · 1*' && x1.find === 'r' && x2.fb === 'Filter · 1*' && x2.find === 'r' && x2.bar === '142'), { escaped: stStr(x1), samePicked: had ? stStr(x2) : 'no 142 row offered' }, [p0, p1])
    } finally { await done(s) }
  }
}
function isTop(x) { return x.scrollY <= 1 && (x.lit.length === 0 || x.lit.includes('people')) }
await closeAll()
