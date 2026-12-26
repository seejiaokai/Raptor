// sc-walk-b v1 (chat A278's helper, 5 Dec 26) - his D3315, the bell's routes and "within one squadron nothing changes".
// The combined scenarios (docs/superpowers/briefs/2026-12-05-users-switch-clears-scenarios-combined.md):
// B1 a bell line about a 149 man, tapped on 142 narrowed (Hunter, Plan of 149; Saber, his bell showing 149) - the
// question's own example: WSOs ticked and Raven a WSO; B2 the same tapped while another Admin card shows; B3 a bell line
// about a man of the squadron in view (D3007's cells, Kestrel on 149, Osprey a pilot); B4 the jumps pressed on Users
// itself (D3289); B5 the jumps pressed from another Admin card (D3169, D3305, D3289) and after a pick made there;
// B6 a pick refused while a row is open (nothing clears), then allowed; B7 a bell line tapped while a row is open;
// B8 the bell's "waiting for access" alert for 149; B9 midnight with no move (the clock run past 00:00, page open).
// SC_ORIGIN=… SC_DIST=… SC_RUN=walk-b [SC_DEV=d|p] [ONLY=B1,…] node scripts/handpass/n278/sc-walk-b.mjs   (from raptor-port/)
import { users, adminCat, pick, hit, vis, sleep, say, J, state, stStr, find, blur, tick, rowTap, openRow, lineBtn, topShot, shot, press, bellTap, bellLines, bellOpen, bellClose, closeAll, ringed, signIn, signOut, mk, W, noteNow, waitNote, URL_, curPage } from './sc-lib.mjs'
import { DEVS, NARROW, narrow, baseline, wholeVs, panelTicks, open, tag, row, pf, want, done } from './sc-common.mjs'
say('sc-walk-b v1')
const ringOk = (r, name) => r.length === 1 && r[0].name === name && r[0].onScreen && r[0].hitSelf
const jumpSel = (dev, k) => dev === 'd' ? `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]` : `.od-jumps [data-jump="${k}"]`

for (const dev of DEVS) {
  /* B1 — a bell line bringing 149, tapped on 142 narrowed (F1, F25-like; A4): 149 whole, Raven ringed in sight.
     Each side: WSOs + "r" (neither hides Raven - the question's example), Pilots (hides him), "zzq" alone (hides him) */
  if (want('B1')) for (const who of ['hunter', 'saber']) for (const [k, n] of [['wsoR', NARROW.wsoR], ['pilots', { ticks: ['seat:Pilots'], find: '', fb: 'Filter · 1' }], ['search', NARROW.nobody]]) {
    const id = tag(dev, `B1-${who}-${k}`)
    const s = await open(dev, who)
    try {
      const B = await baseline(s, [149, 142]); await users(s)
      const x0 = await narrow(s, n)
      if (!x0) { row(id, 'NOT WALKED', 'the narrowing did not land'); continue }
      const p0 = await topShot(s, id + '-1-narrowed')
      const t = await bellTap(s, /Raven.*Posted out/, { name: id + '-2-tap', wait: 1500 })
      if (!t) { row(id, 'NOT WALKED', 'no line about Raven on ' + who + "'s bell", [p0]); continue }
      const x = await state(s), r = await ringed(s)
      const p1 = await shot(s, id + '-3-landed')
      const tk = await panelTicks(s)
      row(id + ` — ${who} on 142 narrowed (${k}) taps "${t.slice(0, 60)}": 149 whole, Raven ringed in sight`, pf(x.bar === '149' && wholeVs(x, B[149]) && tk.length === 0 && ringOk(r, 'Raven')), { after: stStr(x), ring: r, ticksInPanel: tk }, [p0, p1])
    } finally { await done(s) }
  }

  /* B2 — the same line tapped while another Admin card shows (Squadrons; on the phone the list of cards) */
  if (want('B2')) {
    const id = tag(dev, 'B2')
    const s = await open(dev, 'hunter')
    try {
      const B = await baseline(s, [149, 142]); await users(s)
      await narrow(s)
      await adminCat(s, 'Squadrons')
      const t = await bellTap(s, /Raven.*Posted out/, { name: id + '-1-tap', wait: 1500 })
      const x = await state(s), r = await ringed(s)
      const p1 = await shot(s, id + '-2-landed')
      row(id + ' — Hunter, 142 narrowed, the Squadrons card showing, taps the line about Raven: Users of 149, whole, Raven ringed', pf(!!t && x.bar === '149' && wholeVs(x, B[149]) && ringOk(r, 'Raven')), { line: t, page: await curPage(s), after: stStr(x), ring: r }, [p1])
    } finally { await done(s) }
  }

  /* B3 — within one squadron: Kestrel on 149 taps the line about Osprey (a 149 pilot) - D3007's cells, unchanged */
  if (want('B3')) for (const [k, n, expect] of [
    ['a', { ticks: ['seat:Pilots'], find: '', fb: 'Filter · 1' }, x => x.fb === 'Filter · 1*' && x.find === ''],
    ['b', { ticks: ['seat:Pilots', 'role:admin'], find: '', fb: 'Filter · 2' }, x => x.fb === 'Filter' && x.find === ''],
    ['c', { ticks: ['seat:Pilots'], find: 'zzq', fb: 'Filter · 1' }, x => x.fb === 'Filter · 1*' && x.find === ''],
    ['d', { ticks: ['seat:Pilots'], find: 'Osp', fb: 'Filter · 1' }, null],
  ]) {
    const id = tag(dev, 'B3' + k)
    const s = await open(dev, 'kestrel')
    try {
      const x0 = await narrow(s, n)
      if (!x0) { row(id, 'NOT WALKED', 'the narrowing did not land'); continue }
      const p0 = await topShot(s, id + '-1-narrowed')
      const t = await bellTap(s, /Osprey.*Posted out/, { name: id + '-2-tap', wait: 1500 })
      const x = await state(s), r = await ringed(s)
      const p1 = await shot(s, id + '-3-landed')
      const words = { a: 'Pilots ticked (leaves him): the tick stays, he is ringed (D3007)', b: 'Pilots + Admin (Admin hides him): every tick goes, he is ringed (D3007)', c: 'Pilots + "zzq" (the search hides him): the search goes, Pilots stays, he is ringed (D3005, D3007)', d: 'Pilots + "Osp" (nothing hides him): RECORD what stays (as on the build today)' }[k]
      row(id + ' — Kestrel on 149, ' + words, expect ? pf(!!t && x.bar === '149' && expect(x) && ringOk(r, 'Osprey')) : 'RECORD', { line: t, after: stStr(x), ring: r }, [p0, p1])
    } finally { await done(s) }
  }

  /* B4 — the jumps pressed on Users itself (F11; A12; D3289): a tick hiding some, a search typed - nothing changes.
     (v2, calibration: on 142 every group but People is empty in the walk's world, its jumps greyed - so on 149, where
     "From other squadrons" holds Hunter (Plan), Ranger and Saber; Pilots ticked and "e" typed leave both groups someone) */
  if (want('B4')) {
    const id = tag(dev, 'B4')
    const s = await open(dev)
    try {
      await pick(s, 149); await users(s)
      await narrow(s, { ticks: ['seat:Pilots'], find: 'e', fb: 'Filter · 1' })
      const out = {}, pics = []
      for (const k of ['outgoing', 'incoming', 'others', 'people']) {
        const sel = jumpSel(dev, k)
        /* (a jump whose group is empty is drawn greyed, aria-disabled: not pressable - said, not pressed) */
        if (!(await vis(s, sel).count()) || (await vis(s, sel).first().getAttribute('aria-disabled')) === 'true') { out[k] = 'no such jump drawn'; continue }
        await hit(s, sel, 900)
        const x = await state(s); out[k] = stStr(x)
        pics.push(await shot(s, `${id}-${k}`))
      }
      const ok = Object.values(out).every(v => v === 'no such jump drawn' || (/button "Filter · 1\*"/.test(v) && /search "e"/.test(v) && /bar 149/.test(v)))
      row(id + ' — 149 narrowed (Pilots, "e"), each jump pressed on Users: the tick and the search stay (D3289; search as on the build today)', pf(ok && Object.values(out).some(v => v !== 'no such jump drawn')), out, pics)
    } finally { await done(s) }
  }

  /* B5 — desktop: the jumps from another Admin card (F12; A13; D3169, D3289, D3305): (a) WSOs + "r", People from
     Squadrons: the search goes, the tick stays; (b) narrowed, Squadrons, 149 picked there, Incoming pressed: 149 whole */
  if (want('B5') && dev === 'd') {
    const s = await open(dev)
    try {
      const B = await baseline(s, [149, 142]); await users(s)
      await narrow(s)
      await adminCat(s, 'Squadrons')
      await hit(s, jumpSel(dev, 'people'), 1200)
      const xa = await state(s); const pa = await shot(s, 'd-B5a')
      row('d-B5a — 142 narrowed, the Squadrons card, People pressed under Users: the search goes, the WSOs tick stays (D3169, D3289)', pf(xa.page === 'admin' && xa.fb === 'Filter · 1*' && xa.find === ''), stStr(xa), [pa])
      await narrow(s, { ticks: [], find: 'r', fb: 'Filter · 1' })
      await adminCat(s, 'Squadrons'); await pick(s, 149)
      const inc = jumpSel(dev, 'incoming')
      if (await vis(s, inc).count()) await hit(s, inc, 1200); else await hit(s, jumpSel(dev, 'people'), 1200)
      const xb = await state(s); const pb = await shot(s, 'd-B5b')
      row('d-B5b — 142 narrowed, the Squadrons card, 149 picked there, a jump pressed under Users: 149 whole (D3315 first, nothing left for the jump to judge)', pf(xb.bar === '149' && wholeVs(xb, B[149])), stStr(xb), [pb])
    } finally { await done(s) }
  }

  /* B6 — a pick with a row open (F13a, F20; A6, A22). (v2, calibration on the build before D3315: a row opened and
     UNCHANGED lets the pick through and closes; a row with a change refuses it - "Blocked: save or cancel the open row,
     then pick 149.") (a) Ranger's row, his 149 access changed, not saved: refused, nothing clears, the row stays;
     (b) cancelled, picked: 149 whole; (c) a row opened and left unchanged, picked: 149 whole, no row open */
  if (want('B6')) {
    const id = tag(dev, 'B6')
    const s = await open(dev)
    try {
      const B = await baseline(s, [149, 142]); await users(s)
      await narrow(s, { ticks: [], find: 'Rang', fb: 'Filter' })
      const cs = 'Ranger'
      await rowTap(s, cs, 'p')
      const was = (await openRow(s))?.lines?.[0]?.on
      const to = was === 'view' ? 'none' : 'view'
      if (await vis(s, lineBtn(149, to)).count()) await hit(s, lineBtn(149, to), 300)
      say('  B6: Ranger 149', was, '->', to, 'unsaved', J((await openRow(s))?.unsaved))
      const p0 = await topShot(s, id + '-1-row-changed')
      await pick(s, 149, { name: id + '-2-pick' })
      const note = await waitNote(s, 1500)
      const x1 = await state(s); const p1 = await shot(s, id + '-3-refused')
      row(id + 'a — 142 searched "Rang", Ranger\'s row open with a change, 149 picked: refused, nothing clears, the row stays open', pf(x1.bar === '142' && x1.find === 'Rang' && x1.open.length === 1 && /Blocked/.test(note)), { note, after: stStr(x1) }, [p0, p1])
      if (x1.bar === '142') {
        if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 500)
        await pick(s, 149); await sleep(500)
        const x2 = await state(s); const p2 = await topShot(s, id + '-4-after-cancel')
        row(id + 'b — the row cancelled, 149 picked again: 149 whole', pf(wholeVs(x2, B[149])), stStr(x2), [p2])
        await pick(s, 142); await users(s)
      }
      await narrow(s, NARROW.findOnly)
      const cs2 = (await state(s)).m.toks.map(k => (k.match(/^p:([^{(]+)/) || [])[1]).find(c => c && c !== 'Saber')
      await rowTap(s, cs2, 'p')
      await pick(s, 149, { name: id + '-5-pick-unchanged' })
      const x3 = await state(s); const p3 = await topShot(s, id + '-6-149')
      row(id + 'c — 142 searched "r", ' + cs2 + '\'s row open and unchanged, 149 picked: 149 whole, no row open', pf(wholeVs(x3, B[149]) && x3.open.length === 0), stStr(x3), [p3])
    } finally { await done(s) }
  }

  /* B7 — a bell line bringing 149 tapped while a row is open (F37): RECORD; whatever it does, 142's ticks and search
     stay unless the squadron changed, and if it changed, 149 is whole */
  /* (v2, calibration: an unchanged row lets the tap through - so Saber, Ranger's 149 access changed and not saved) */
  if (want('B7')) {
    const id = tag(dev, 'B7')
    const s = await open(dev, 'saber')
    try {
      await narrow(s, { ticks: ['seat:Pilots'], find: 'Rang', fb: 'Filter · 1' })
      await rowTap(s, 'Ranger', 'p')
      const was = (await openRow(s))?.lines?.[0]?.on
      const to = was === 'view' ? 'none' : 'view'
      if (await vis(s, lineBtn(149, to)).count()) await hit(s, lineBtn(149, to), 300)
      const t = await bellTap(s, /Raven.*Posted out/, { name: id + '-1-tap', wait: 1500 })
      const note = await noteNow(s)
      const x = await state(s); const p1 = await shot(s, id + '-2-after')
      const ok = x.bar === '142' ? (x.fb === 'Filter · 1*' && x.find === 'Rang' && x.open.length === 1) : (x.fb === 'Filter' && x.find === '')
      row(id + ' — Saber, 142 narrowed (Pilots, "Rang"), Ranger\'s row open with a change, taps the line about Raven: either refused with nothing cleared and the row kept, or 149 whole (RECORD which)', pf(ok), { line: t, note, after: stStr(x) }, [p1])
    } finally { await done(s) }
  }

  /* B8 — the bell's waiting-for-access alert for 149 (F24; A15A): a request to join 149 made at the sign-in screen;
     Saber on 142 narrowed taps it: 149's Users whole, the request under "Waiting for access" */
  if (want('B8')) {
    const id = tag(dev, 'B8')
    const s = await mk({ phone: dev === 'p', state: W('lines') })
    try {
      const P = s.page
      await P.fill('#luser', 'nova@mail'); await P.fill('#lpass', 'n1'); await hit(s, '#loginForm button[type=submit]', 0)
      const form = await P.waitForSelector('#accForm', { timeout: 15000 }).then(() => true, () => false)
      if (!form) row(id, 'NOT WALKED', 'no request form after a new sign-in name'); else {
      await P.selectOption('#accSqn', { label: '149' }).catch(async () => { const v = await P.evaluate(() => [...document.querySelectorAll('#accSqn option')].find(o => /149/.test(o.textContent))?.value); if (v) await P.selectOption('#accSqn', v) })
      await P.fill('#accCs', 'Nova'); await P.fill('#accIni', 'NV')
      await P.selectOption('#accSeat', { label: 'Pilot' }).catch(() => {})
      const cats = await P.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.value).filter(Boolean)); if (cats.length) await P.selectOption('#accCat', cats[0])
      await hit(s, '#accSend', 900)
      await hit(s, '#accOut', 0); await P.waitForSelector('#luser', { timeout: 15000 }); await sleep(400)
      await signIn(s, 'saber'); await users(s)
      await narrow(s)
      /* (v2, calibration: a waiting request makes the bell's own press the landing - belltap.ts openBellRequest - no list
         opens; the press itself is the route, pictured, its passing note read) */
      const [pa, pb] = await press(s, '#notifyBell', id + '-1-bell', 1500)
      const t = await noteNow(s); const lines = await vis(s, '[data-testid="bell-list"]').count()
      const x = await state(s); const p1 = await topShot(s, id + '-2-landed')
      const req = x.m.toks.filter(k => k.startsWith('REQ:'))
      row(id + ' — Saber, 142 narrowed, presses the bell lit by Nova\'s request to 149: 149 whole, Nova waiting', x.bar === '149' || t ? pf(x.bar === '149' && x.fb === 'Filter' && x.find === '' && !x.showing && req.some(k => /nova/i.test(k))) : 'NOT WALKED', { bellListOpened: lines, note: t, after: stStr(x), req }, [pa, pb, p1].filter(Boolean))
      }
    } finally { await done(s) }
  }

  /* B9 — midnight with no move (F9; lesson 29): the page open, narrowed, the clock run past 00:00: the ticks and the
     search stay (within one squadron nothing changes) */
  if (want('B9')) {
    const id = tag(dev, 'B9')
    const day = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' }))
    const iso = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
    const s = await mk({ phone: dev === 'p', state: W('lines'), clock: new Date(`${iso}T23:59:20+08:00`) })
    try {
      await signIn(s, 'saber'); await users(s)
      await narrow(s)
      const x0 = await state(s); const t0 = await s.page.evaluate(() => new Date().toString())
      await sleep(70000)
      const t1 = await s.page.evaluate(() => new Date().toString())
      const x1 = await state(s); const p1 = await topShot(s, id + '-after-midnight')
      row(id + ' — 142 narrowed at 23:59, the page left open past midnight (no move): the tick and the search stay', pf(x1.bar === '142' && x1.fb === 'Filter · 1*' && x1.find === 'r'), { before: t0 + ' ' + stStr(x0), after: t1 + ' ' + stStr(x1) }, [p1])
    } finally { await done(s) }
  }
}
await closeAll()
