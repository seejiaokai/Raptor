// lws226-r-walk.mjs — the re-walk of PR 875 after fix round 1 (chat 226's night): what the fixes touched. One part a run:
//   d1   item 1 on the desktop: two leaves of one man on one day counted together (06–10 + 10–14 today; OL 07–09 + LL 09–14),
//        and the controls (08–09 + 10–11; a lone 10–14; 08–10 + 10–14, exactly six hours)
//   p1   item 1's first pair on the phone (402, WebKit, wide letters)
//   d2   items 2, 3, 4: a war-approved whole day given 10:00–14:00; the ATT C cut's sentence; a refused PM bid's greyed Approve
//   d5   items 5, 6: the day panel's Away line by hours; the day's list box; the regression sweep
//   old5 item 5's 08:00–11:00 Away line on the OLD build (PORT=4227)
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-r-walk.mjs <part>
import path from 'node:path'
const PART = process.argv[2] || 'd1'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/r/${process.env.ATTEMPT || PART + '-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, C, H, T, sleep, note, shot } = X
console.log('version: lws226-r-walk 1, part', PART, 'port', L.PORT, 'out', L.OUT)
const WANT = { 4226: 'assets/index-jfya8maW.js', 4227: 'assets/index-DqXSy5nh.js' }
const n = v => v == null ? NaN : parseFloat(String(v).replace('−', '-'))
const dd = (a, b) => +(n(b) - n(a)).toFixed(2)

async function prove(S) {
  const html = await (await fetch(L.BASE)).text()
  const m = html.match(/assets\/index-[^"]+\.js/)
  L.check(S, 'bundle', m && m[0] === WANT[L.PORT], `port ${L.PORT}: served bundle ${m && m[0]} (expected ${WANT[L.PORT]})`)
}
/* every figure of one man: Official / War / pending (Balances), Days taken LL and OL, LVE beside his name */
async function figsOf(S, pid, label) {
  const b = await B.balRow(S, pid, label)
  await B.grid(S)
  const lve = await B.readLve(S.P, pid)
  return { official: b.bal?.['bal-LVE'], war: b.bal?.['bal-war'], takenLL: b.taken?.['bal-taken-LL'], takenOL: b.taken?.['bal-taken-OL'], lve: lve?.fb, pics: b.pics }
}
/* the day panel from the date heading: its figures and every Away line in order, as drawn */
async function dayAll(S, iso, label) {
  const P = S.P
  await B.grid(S)
  const head = P.locator(T(`head-${iso}`))
  await head.scrollIntoViewIfNeeded().catch(() => {})
  if (S.phone) { await head.tap(); if (label) await shot(S, `${label}-head-tap-just-after`) } else await head.click()
  await P.waitForSelector(T('win-lwday'), { timeout: 5000 }).catch(() => {})
  await sleep(500)
  const d = await P.evaluate(() => {
    const w = document.querySelector('[data-testid="win-lwday"]'); if (!w) return null
    const figs = Object.fromEntries([...w.querySelectorAll('[data-testid^="lwday-fig-"]')].map(e => [e.dataset.testid.slice(10), e.querySelector('.dl-fig')?.textContent.trim()]))
    const vis = e => [...e.querySelectorAll('*')].filter(k => !k.children.length && k.getBoundingClientRect().width > 1 && k.textContent.trim()).map(k => k.textContent.trim()).join(' · ')
    const away = [...w.querySelectorAll('[data-testid^="lwday-away-"]')].filter(e => e.dataset.testid !== 'lwday-away-h').map(e => ({ pid: e.dataset.testid.slice(11), words: vis(e) }))
    return { figs, away, awayH: w.querySelector('[data-testid="lwday-away-h"]')?.textContent.trim() }
  })
  let pic = null
  if (label) {
    /* bring the men's lines into sight before the picture */
    await P.evaluate(() => document.querySelector('[data-testid="win-lwday"] .lwday-away')?.scrollIntoView({ block: 'center' })); await sleep(250)
    pic = await B.shotWin(S, `${label}-daypanel`, T('win-lwday'))
  }
  await P.locator(T('win-lwday-x')).click().catch(() => {}); await sleep(250)
  return { ...d, pic }
}
const awayOf = (d, pid) => d?.away?.find(a => a.pid === pid)?.words ?? null
/* the tap on a cell: which window opens, its lines in order (each line's words and its box), Duration lit, leave buttons */
const readOpen = P => P.evaluate(() => {
  const vis = e => !!e && e.getBoundingClientRect().width > 0
  const words = e => [...e.querySelectorAll('*')].filter(k => !k.children.length && vis(k) && k.textContent.trim()).map(k => k.textContent.trim()).join(' · ')
  const box = e => [...e.querySelectorAll('.leg-box > span.c')].filter(vis).map(b => `${b.className.replace(/\s+/g, ' ').trim()} "${b.textContent.trim()}"`)
  const bp = document.querySelector('[data-testid="bid-picker"]'), dl = document.querySelector('[data-testid="daylist"]')
  const out = { which: vis(bp) ? 'bid-picker' : vis(dl) ? 'daylist' : 'none' }
  if (vis(bp)) {
    out.lines = [...bp.querySelectorAll('[data-testid="bid-heldday"], [data-testid="bid-dayline"]')].filter(vis).map(e => ({ tid: e.dataset.testid, words: words(e), box: box(e) }))
    out.por = Object.fromEntries(['full', 'am', 'pm'].map(k => { const b = bp.querySelector(`[data-testid="portion-${k}"]`); return [k, b ? `${b.getAttribute('aria-pressed')}${b.disabled ? '(off)' : ''}` : 'none'] }))
    out.leaveBtns = [...bp.querySelectorAll('[data-testid^="bid-"]')].filter(e => vis(e) && /^bid-[A-Z]{2,4}$/.test(e.dataset.testid)).map(e => e.dataset.testid.slice(4))
    out.notes = [...bp.querySelectorAll('.note, .bp-say, [role=status]')].filter(vis).map(e => e.textContent.trim().replace(/\s+/g, ' ')).filter(Boolean)
    out.text = bp.innerText.replace(/\s+/g, ' ').slice(0, 900)
  }
  if (vis(dl)) { out.lines = [...dl.querySelectorAll(':scope > li')].filter(vis).map(e => ({ tid: e.dataset.testid, words: words(e), box: box(e) })); out.text = dl.closest('[data-testid="daylist-sheet"]')?.innerText.replace(/\s+/g, ' ').slice(0, 900) ?? dl.innerText.replace(/\s+/g, ' ').slice(0, 900) }
  return out
})
async function shotOpen(S, pid, iso, label) {
  const P = S.P
  const sel = (await P.locator(T('bid-picker')).isVisible().catch(() => false)) ? T('bid-picker') : (await P.locator(T('daylist-sheet')).isVisible().catch(() => false)) ? T('daylist-sheet') : T('daylist')
  const a = await P.locator(T(`cell-${pid}-${iso}`)).boundingBox().catch(() => null), b = await P.locator(sel).first().boundingBox().catch(() => null)
  if (!a || !b || S.phone) return shot(S, label)
  const vp = await P.evaluate(() => ({ w: innerWidth, h: innerHeight }))
  const x = Math.max(0, Math.min(a.x, b.x) - 80), y = Math.max(0, Math.min(a.y, b.y) - 30)
  const r = Math.min(vp.w, Math.max(a.x + a.width, b.x + b.width) + 20), btm = Math.min(vp.h, Math.max(a.y + a.height, b.y + b.height) + 10)
  return shot(S, label, { clip: { x, y, width: r - x, height: btm - y } })
}
async function tapCell(S, pid, iso, label) {
  const P = S.P
  await B.toCell(S, pid, iso)
  const c = P.locator(T(`cell-${pid}-${iso}`))
  if (S.phone) { await c.tap(); await shot(S, `${label}-tap-just-after`) } else await c.click()
  await sleep(800)
  const o = await readOpen(P)
  const pic = await shotOpen(S, pid, iso, `${label}-opened`)
  return { ...o, pic }
}
async function closeOpen(S) {
  const P = S.P
  if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { await P.keyboard.press('Escape'); await sleep(300) }
  if (await P.locator(T('daylist')).isVisible().catch(() => false)) { await P.locator(T('daylist-close')).click().catch(() => {}); await sleep(300) }
  if (await P.locator(T('bid-picker')).isVisible().catch(() => false)) { await P.locator(`${T('bid-picker')} ${T('bid-cancel')}`).click().catch(() => {}); await sleep(300) }
}
const press = async (S, loc, label) => { await loc.scrollIntoViewIfNeeded().catch(() => {}); if (S.phone) { await loc.tap(); await shot(S, `${label}-just-after`) } else await loc.click(); await sleep(700) }
const fmtLines = o => JSON.stringify((o?.lines || []).map(l => `${l.words} [${l.box.join(' | ')}]`))
/* the notes the app says (its one toast), each kept as it is raised */
const watchToasts = P => P.evaluate(() => {
  if (window.__tw) return
  window.__toasts = []
  window.__tw = new MutationObserver(() => { const t = document.getElementById('toastEl'); const s = t?.textContent.trim(); if (s && window.__toasts[window.__toasts.length - 1] !== s) window.__toasts.push(s) })
  window.__tw.observe(document.body, { subtree: true, childList: true, characterData: true })
})
const toastsSince = (P, k) => P.evaluate(k => (window.__toasts || []).slice(k), k)
const toastN = P => P.evaluate(() => (window.__toasts || []).length)

/* ITEM 1 — leaves of one man on one day; the charge read from every place that states it */
async function pair(S, id, pid, iso, filings, want) {
  const P = S.P
  const f0 = await figsOf(S, pid)
  const d0 = await dayAll(S, iso, null)
  const made = []
  for (const f of filings) {
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one filing after another
    const r = await B.file(S, { person: pid, iso, type: f.type ?? 'LL', span: 'custom', start: f.start, end: f.end, pic: `${id}-form-${f.start.replace(':', '')}` })
    made.push({ f: `${f.type ?? 'LL'} ${f.start}–${f.end}`, made: r.made.map(m => `${m.type} s=${m.s} e=${m.e} half=${m.half}`), refusal: r.refusal, rp: r.refusalPic })
  }
  await L.toWar(S); await B.grid(S)
  const cell = await B.readCell(P, pid, iso)
  const pc = await B.shotCell(S, pid, iso, `${id}-cell`)
  const d1 = await dayAll(S, iso, id)
  const f1 = await figsOf(S, pid, id)
  const op = await tapCell(S, pid, iso, `${id}-tap`)
  await closeOpen(S)
  const av = d1.figs?.availp != null ? 'availp' : 'availw'
  const r = { id, made, charge: -dd(f0.official, f1.official), dWar: dd(f0.war, f1.war), dLve: dd(f0.lve, f1.lve), dTakenLL: dd(f0.takenLL, f1.takenLL), dTakenOL: dd(f0.takenOL, f1.takenOL), dAvail: dd(d0.figs?.[av], d1.figs?.[av]), avKey: av,
    official: `${f0.official} → ${f1.official}`, lve: `${f0.lve} → ${f1.lve}`, takenLL: `${f0.takenLL} → ${f1.takenLL}`,
    cell: cell?.shape, cellCls: cell?.cls, cellText: cell?.text, boxes: cell?.boxes?.map(b => `${b.t}@${b.top}/${b.h} ${b.fs}${b.textIn ? '' : ' TEXT-OUT'}`), away: awayOf(d1, pid), awayH: d1.awayH, opened: op.which, lines: fmtLines(op), openText: op.text?.slice(0, 400),
    pics: [pc, d1.pic, ...(f1.pics || []), op.pic] }
  note(S, `${id}: ${JSON.stringify(r)}`)
  const filed = made.every(m => m.made.length === 1)
  L.check(S, `${id}-filed`, filed, `filings ${JSON.stringify(made)}`)
  L.check(S, `${id}-charge`, filed && r.charge === want && r.dLve === -want && r.dAvail === -want && (iso !== '2026-12-01' || r.dTakenLL === want),
    `Official ${r.official} (charge ${r.charge}); LVE beside the name ${r.lve} (Δ ${r.dLve}); Available ${r.avKey} Δ ${r.dAvail}; Days taken LL ${r.takenLL} (Δ ${r.dTakenLL}, counts only for today); War Δ ${r.dWar} — EXPECTED ${want}`)
  return r
}

async function part1(S, phone) {
  await prove(S)
  await L.signIn(S)
  note(S, `Ranger before typing: ${JSON.stringify((await B.balRow(S, R)).bal)}`)
  note(S, `Ranger Official bal typed 20 → ${await B.setOfficial(S, R, 20)}`)
  const r1 = await pair(S, phone ? 'p1a-0600-1000+1000-1400' : 'r1a-0600-1000+1000-1400', R, '2026-12-01', [{ start: '06:00', end: '10:00' }, { start: '10:00', end: '14:00' }], 1)
  L.check(S, `${r1.id}-cell`, r1.cell === 'TOP' && /LL/.test(r1.boxes?.[0] || '') && /bx-pile/.test(r1.cellCls || '') && /\+1/.test(r1.cellText || ''), `cell ${r1.cell} boxes ${JSON.stringify(r1.boxes)}; cell class "${r1.cellCls}"; its words (the hidden +n tile, kept for a reader) "${r1.cellText}" — EXPECTED the earlier leave's top half drawn as a stack (bx-pile, the +1 tile behind it)`)
  L.check(S, `${r1.id}-list-order`, /06:00–10:00/.test(r1.lines) && r1.lines.indexOf('06:00–10:00') < r1.lines.indexOf('10:00–'), `the day's list (${r1.opened}) in order: ${r1.lines}`)
  note(S, `MARKED for the host — ${r1.id} day panel Away line: "${r1.away}" (charge ${r1.charge}); picture ${r1.pics[1]}`)
  if (phone) return
  const r2 = await pair(S, 'r1b-OL0700-0900+LL0900-1400', R, '2026-12-02', [{ type: 'OL', start: '07:00', end: '09:00' }, { start: '09:00', end: '14:00' }], 1)
  note(S, `${r2.id} Away "${r2.away}"`)
  for (const [id, iso, fl] of [
    ['r1c-0800-0900+1000-1100', '2026-12-03', [{ start: '08:00', end: '09:00' }, { start: '10:00', end: '11:00' }]],
    ['r1d-lone-1000-1400', '2026-12-04', [{ start: '10:00', end: '14:00' }]],
    ['r1e-0800-1000+1000-1400', '2026-12-07', [{ start: '08:00', end: '10:00' }, { start: '10:00', end: '14:00' }]],
  ]) {
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one case after another
    const r = await pair(S, id, R, iso, fl, 0.5)
    note(S, `${id} Away "${r.away}" cell ${r.cell} ${JSON.stringify(r.boxes)} list ${r.lines}`)
  }
}

/* ITEMS 2, 3, 4 */
async function part2(S) {
  const P = S.P
  await prove(S)
  await L.signIn(S)
  await watchToasts(P)
  note(S, `Ranger Official bal typed 20 → ${await B.setOfficial(S, R, 20)}`)
  note(S, 'bidding: ' + await X.openBidding(S))
  const DA = '2026-12-08', DC = '2026-12-10'   // a free day between, so the two whole-day bids are never one joined leave
  /* 2 — Ranger bids a whole day on 8 and 9 Dec; Saber approves each in its window; on the Inputs page Saber gives 8 Dec
     10:00–14:00 and 9 Dec 08:00–10:00 */
  await L.switchUser(S, 'us', 'us')
  await watchToasts(P)
  const ba = await B.bid(S, R, DA, 'Whole', 'LL', 'i2-ranger-bid-8')
  const bc = await B.bid(S, R, DC, 'Whole', 'LL', 'i2-ranger-bid-9')
  note(S, `Ranger's bids: 8 Dec ${ba.after}; 9 Dec ${bc.after}`)
  await L.switchUser(S, 'ad', 'a')
  await watchToasts(P)
  for (const iso of [DA, DC]) {
    await B.toCell(S, R, iso); await P.locator(T(`cell-${R}-${iso}`)).click(); await sleep(800)
    const o = await readOpen(P)
    const ap = P.locator(`${T('bid-picker')} ${T('decide-approve')}`).first()
    const was = await ap.getAttribute('aria-pressed').catch(() => null)
    /* a second tap on a lit Approve sends it back to waiting: press only while it is not lit */
    if (was !== 'true' && await ap.isVisible().catch(() => false)) { await ap.click(); await sleep(800) }
    await shotOpen(S, R, iso, `i2-saber-approves-${iso.slice(8)}`)
    await closeOpen(S)
    const c = await B.readCell(P, R, iso)
    note(S, `Saber approves ${iso}: window before ${o.text?.slice(0, 200)}; Approve was pressed=${was}; cell after ${c?.shape} ${JSON.stringify(c?.boxes?.map(b => b.t + ' ' + b.cls))}`)
    L.check(S, `i2-approved-${iso}`, c?.boxes?.some(b => /s-a/.test(b.cls)), `the whole-day bid approved: cell ${c?.shape} ${JSON.stringify(c?.boxes?.map(b => b.cls))}`)
  }
  const recs = await X.inputsOf(P, R)
  note(S, `Ranger's December inputs after approving: ${JSON.stringify(recs.map(r => ({ iid: r.iid, type: r.type, date: r.date, half: r.half, allday: r.allday })))}`)
  const iA = recs.find(r => r.date === 'Dec 8')?.iid, iC = recs.find(r => r.date === 'Dec 10')?.iid
  const eA = iA ? await B.editInput(S, iA, { span: 'custom', start: '10:00', end: '14:00' }, 'i2-edit-8-1000-1400') : { ok: false, why: 'no input for 8 Dec' }
  const eC = iC ? await B.editInput(S, iC, { span: 'custom', start: '08:00', end: '10:00' }, 'i2-edit-9-0800-1000') : { ok: false, why: 'no input for 9 Dec' }
  note(S, `edits: 8 Dec ${JSON.stringify(eA)}; 9 Dec ${JSON.stringify(eC)}`)
  L.check(S, 'i2-fixture', eA.ok && eC.ok, 'both war-approved leaves given their hours on the Inputs page')
  await L.toWar(S)
  /* 8 Dec, 10:00–14:00 */
  {
    const recs0 = (await X.inputsOf(P, R)).length
    const c0 = await B.readCell(P, R, DA)
    const o = await tapCell(S, R, DA, 'i2a-8-1000-1400')
    note(S, `i2a 8 Dec opened: ${JSON.stringify({ which: o.which, por: o.por, lines: fmtLines(o), leaveBtns: o.leaveBtns, notes: o.notes, text: o.text })}`)
    L.check(S, 'i2a-whole-lit', o.por?.full?.startsWith('true') && o.por?.am?.startsWith('false') !== false, `Duration lit: ${JSON.stringify(o.por)} — EXPECTED Whole day`)
    L.check(S, 'i2a-no-pick-sentence', o.which === 'bid-picker' && !/Pick (AM|PM)/.test(o.text || ''), `"Pick AM/PM…" sentence in the window: ${/Pick (AM|PM)[^.]*\./.exec(o.text || '')?.[0] ?? 'none'}; notes ${JSON.stringify(o.notes)}`)
    /* the leave buttons stand in every window on an approved war leave (pressed, they answer "already taken … clear it
       first"); what must not be there is a half offered: AM or PM lit alone, or the "Pick …" sentence */
    note(S, `i2a leave buttons drawn: ${JSON.stringify(o.leaveBtns)}`)
    L.check(S, 'i2a-no-half-offered', !o.por?.am?.startsWith('true') && !o.por?.pm?.startsWith('true'), `Duration: ${JSON.stringify(o.por)} — EXPECTED neither half lit alone`)
    let w2 = null, w3 = null
    /* LL pressed with Whole day lit, as the window opened: what it says (the sentence the held half would say must not come) */
    {
      const ll = P.locator(`${T('bid-picker')} ${T('bid-LL')}`)
      let w1 = null
      if (await ll.isVisible().catch(() => false)) { await press(S, ll, 'i2a-LL-whole-lit'); w1 = await readOpen(P); await shotOpen(S, R, DA, 'i2a-after-LL-whole-lit') }
      const said = /(That time[^.]*\.|The (morning|afternoon) is[^.]*\. Pick [^.]*\.)/.exec(w1?.text || '')?.[0] ?? 'nothing'
      L.check(S, 'i2a-LL-no-pick-sentence', !!w1 && !/Pick (AM|PM)/.test(w1.text || ''), `LL pressed with Whole day lit said: "${said}"`)
    }
    const pm = P.locator(`${T('bid-picker')} ${T('portion-pm')}`)
    if (await pm.isVisible().catch(() => false)) {
      await press(S, pm, 'i2a-PM')
      w2 = await readOpen(P); await shotOpen(S, R, DA, 'i2a-after-PM')
      if ((w2.leaveBtns || []).includes('LL')) { await press(S, P.locator(`${T('bid-picker')} ${T('bid-LL')}`), 'i2a-PM-LL'); w3 = await readOpen(P); await shot(S, 'i2a-after-PM-LL') }
    }
    await closeOpen(S)
    const c1 = await B.readCell(P, R, DA), recs1 = (await X.inputsOf(P, R)).length
    note(S, `i2a after PM: ${JSON.stringify({ por: w2?.por, leaveBtns: w2?.leaveBtns, notes: w2?.notes, text: w2?.text?.slice(0, 400), afterLL: w3?.text?.slice(0, 300) })}`)
    await B.shotCell(S, R, DA, 'i2a-cell-after-PM')
    note(S, `i2a the LL pressed with PM lit said: ${/That time[^.]*\./.exec(w3?.text || '')?.[0] ?? 'nothing'}`)
    L.check(S, 'i2a-PM-places-nothing', pm && c1?.text === c0?.text && c1?.boxes?.length === c0?.boxes?.length && recs1 === recs0, `cell ${c0?.shape} "${c0?.text}" → ${c1?.shape} "${c1?.text}"; inputs ${recs0} → ${recs1}; PM pressed → leave buttons ${JSON.stringify(w2?.leaveBtns)}`)
  }
  /* control: 9 Dec, 08:00–10:00 */
  {
    const c0 = await B.readCell(P, R, DC)
    const o = await tapCell(S, R, DC, 'i2c-9-0800-1000')
    note(S, `i2c 9 Dec opened: ${JSON.stringify({ which: o.which, por: o.por, lines: fmtLines(o), leaveBtns: o.leaveBtns, notes: o.notes, text: o.text })}`)
    /* LL pressed with the held AM lit, as the window opened: the sentence */
    let say = null
    {
      const ll = P.locator(`${T('bid-picker')} ${T('bid-LL')}`)
      if (await ll.isVisible().catch(() => false)) { await press(S, ll, 'i2c-LL-AM-lit'); const w1 = await readOpen(P); await shotOpen(S, R, DC, 'i2c-the-sentence'); say = /The morning is [^.]*\. Pick PM to place the afternoon\./.exec(w1.text || '')?.[0] ?? null; note(S, `i2c LL pressed with AM lit: ${w1.text?.slice(0, 500)}`) }
    }
    L.check(S, 'i2c-AM-held', o.por?.am?.startsWith('true') && o.por?.full?.includes('off'), `Duration: ${JSON.stringify(o.por)} — EXPECTED AM held, Whole day greyed`)
    if (!o.por?.pm?.startsWith('true')) await press(S, P.locator(`${T('bid-picker')} ${T('portion-pm')}`), 'i2c-PM')
    const w2 = await readOpen(P)
    const say2 = say ?? /The morning is [^.]*\. Pick PM to place the afternoon\./.exec(w2.text || '')?.[0] ?? null
    await shotOpen(S, R, DC, 'i2c-PM-chosen')
    L.check(S, 'i2c-sentence', !!say2, `the sentence: "${say2}"`)
    if ((w2.leaveBtns || []).includes('LL')) {
      await press(S, P.locator(`${T('bid-picker')} ${T('bid-LL')}`), 'i2c-LL')
      const w3 = await readOpen(P)
      if (w3.which === 'bid-picker' && /below|zero|again/i.test(w3.text || '')) await press(S, P.locator(`${T('bid-picker')} ${T('bid-LL')}`), 'i2c-LL-again')
    }
    await closeOpen(S)
    const c1 = await B.readCell(P, R, DC)
    await B.shotCell(S, R, DC, 'i2c-cell-after-PM-bid')
    L.check(S, 'i2c-PM-placed', (c1?.boxes?.length || 0) > (c0?.boxes?.length || 0) && /BOTTOM/.test(c1?.shape || ''), `cell ${c0?.shape} ${JSON.stringify(c0?.boxes?.map(b => b.t + ' ' + b.cls))} → ${c1?.shape} ${JSON.stringify(c1?.boxes?.map(b => b.t + ' ' + b.cls))}`)
  }

  /* 3 — LL 10:00–14:00, then ATT C 08:00–11:00 (10 Dec); control a whole-day LL, then the same ATT C (11 Dec) */
  for (const [id, iso, first] of [['i3-LL1000-1400', '2026-12-15', { span: 'custom', start: '10:00', end: '14:00' }], ['i3c-wholeLL', '2026-12-17', { span: 'all' }]]) {
    const f0 = await figsOf(S, R)
    const a = await B.file(S, { type: 'LL', person: R, iso, ...first })
    const f1 = await figsOf(S, R)
    const k = await toastN(P)
    const m = await B.file(S, { type: 'ATT C', person: R, iso, span: 'custom', start: '08:00', end: '11:00' })
    const said = await toastsSince(P, k)
    const tb = await P.locator('#toastEl').boundingBox().catch(() => null)
    const tp = tb ? await shot(S, `${id}-the-note`, { clip: { x: Math.max(0, tb.x - 40), y: Math.max(0, tb.y - 30), width: tb.width + 80, height: tb.height + 50 } }) : await shot(S, `${id}-the-note-whole`)
    const f2 = await figsOf(S, R, `${id}-after-ATTC`)
    const cell = await B.readCell(P, R, iso)
    const pc = await B.shotCell(S, R, iso, `${id}-cell`)
    const d = await dayAll(S, iso, id)
    /* the note joins its parts with " · " (the cut, then "Input added"): the cut's own part read alone */
    const cut = said.flatMap(s => s.split(' · ')).filter(s => /is cut for the ATT C/.test(s))
    const r = { filed: [a.made.length, m.made.length, m.refusal], said, official: `${f0.official} → ${f1.official} → ${f2.official}`, lve: `${f0.lve} → ${f1.lve} → ${f2.lve}`, cell: cell?.shape, boxes: cell?.boxes?.map(b => `${b.t}@${b.top}/${b.h}`), away: awayOf(d, R), pics: [tp, pc, d.pic, ...(f2.pics || [])] }
    note(S, `${id}: ${JSON.stringify(r)}`)
    if (id === 'i3-LL1000-1400') {
      L.check(S, 'i3-words', cut.length === 1 && /LL on 15 Dec is cut for the ATT C$/.test(cut[0]) && !said.join(' ').includes('goes back to the balance'), `the notes said: ${JSON.stringify(said)}`)
      L.check(S, 'i3-charge', dd(f0.official, f1.official) === -0.5 && dd(f1.official, f2.official) === 0 && dd(f1.lve, f2.lve) === 0, `Official ${r.official}; LVE ${r.lve} — EXPECTED −0.5 by the LL, unchanged by the ATT C`)
    } else {
      L.check(S, 'i3c-words', cut.length === 1 && /LL on 17 Dec is cut for the ATT C — that leave goes back to the balance$/.test(cut[0]), `the notes said: ${JSON.stringify(said)}`)
      note(S, `i3c charge: Official ${r.official}; LVE ${r.lve}`)
    }
  }

  /* 4 — a PM bid placed on 14 Dec (auto-approve) and refused; then LL 10:00–14:00 filed on the Inputs page; the greyed Approve */
  {
    const iso = '2026-12-21'
    const bd = await B.bid(S, R, iso, 'PM', 'LL', 'i4-place-PM')
    note(S, `i4 PM placed: ${bd.after}`)
    await B.toCell(S, R, iso); await P.locator(T(`cell-${R}-${iso}`)).click(); await sleep(800)
    const rf = P.locator(`${T('bid-picker')} ${T('decide-refuse')}, ${T('daylist')} [data-testid^="dl-refuse-"]`).first()
    if (await rf.isVisible().catch(() => false)) { await rf.click(); await sleep(800) }
    await shotOpen(S, R, iso, 'i4-refused')
    await closeOpen(S)
    const c0 = await B.readCell(P, R, iso)
    L.check(S, 'i4-fixture-refused', c0?.boxes?.some(b => /s-r/.test(b.cls) && /bot/.test(b.cls)), `the PM bid refused: cell ${c0?.shape} ${JSON.stringify(c0?.boxes?.map(b => b.t + ' ' + b.cls))}`)
    const f = await B.file(S, { type: 'LL', person: R, iso, span: 'custom', start: '10:00', end: '14:00', pic: 'i4-form' })
    note(S, `i4 LL 10:00–14:00 filed: ${JSON.stringify(f.made)} refusal ${f.refusal}`)
    L.check(S, 'i4-fixture-filed', f.made.length === 1, `LL 10:00–14:00 filed over the refused PM bid: ${JSON.stringify(f.made)} ${f.refusal ?? ''}`)
    await L.toWar(S)
    const c1 = await B.readCell(P, R, iso)
    await B.shotCell(S, R, iso, 'i4-cell')
    const o = await tapCell(S, R, iso, 'i4-tap')
    const ap = await P.evaluate(() => {
      const vis = e => e.getBoundingClientRect().width > 0
      return [...document.querySelectorAll('[data-testid="decide-approve"], [data-testid^="dl-approve-"]')].filter(vis).map(b => { b.dataset.walkAp = '1'; return { tid: b.dataset.testid, disabled: b.disabled, title: b.getAttribute('title'), words: b.textContent.trim() } })
    })
    note(S, `i4 window: ${JSON.stringify({ which: o.which, lines: fmtLines(o), text: o.text, approve: ap })}; cell ${c1?.shape} ${JSON.stringify(c1?.boxes?.map(b => b.t + ' ' + b.cls))}`)
    let hp = null
    if (ap.length) {
      const b = await P.locator('[data-walk-ap="1"]').first().boundingBox()
      await P.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await sleep(900)
      /* the caption the walk draws: the button's own title, as the browser's tooltip would show it */
      await P.evaluate(([x, y, t]) => { const d = document.createElement('div'); d.id = 'walkCaption'; d.textContent = 'Title on hover (drawn by the walk): ' + t; d.style.cssText = `position:fixed;left:${Math.max(4, x - 160)}px;top:${y + 8}px;z-index:99999;background:#ffd;color:#000;border:2px solid #c00;padding:4px 8px;font:13px sans-serif;max-width:520px`; document.body.appendChild(d) }, [b.x, b.y + b.height, ap[0].title ?? '(no title)'])
      const vp = await P.evaluate(() => ({ w: innerWidth, h: innerHeight }))
      const x = Math.max(0, b.x - 420), y = Math.max(0, b.y - 260)
      hp = await shot(S, 'i4-approve-hover-title', { clip: { x, y, width: Math.min(vp.w - x, 900), height: Math.min(vp.h - y, 360) } })
      await P.evaluate(() => document.getElementById('walkCaption')?.remove())
    }
    await closeOpen(S)
    const want = 'LL 10:00–14:00 holds 21 Dec, so the bid can’t be approved'
    L.check(S, 'i4-title', ap.length && ap[0].disabled && ap[0].title === want, `Approve: ${JSON.stringify(ap)} — EXPECTED greyed, title "${want}"; picture ${hp}`)
  }
}

/* ITEMS 5, 6 */
async function part5(S, old) {
  const P = S.P
  await prove(S)
  await L.signIn(S)
  const AM = 'ammo'
  for (const p of old ? [R] : [R, H, AM, C]) note(S, `${p} Official typed 20 → ${await B.setOfficial(S, p, 20)}`)
  const iso = '2026-12-15'
  const k = async (c) => { const f0 = await figsOf(S, c.pid); const r = await B.kase(S, c); const f1 = await figsOf(S, c.pid, c.id); r.official = `${f0.official} → ${f1.official}`; r.dOfficial = dd(f0.official, f1.official); note(S, B.fmt(r) + ` Official ${r.official}`); return r }
  const r5a = await k({ id: 'i5-LL0800-1100', pid: R, iso, start: '08:00', end: '11:00' })
  if (old) {
    note(S, `OLD BUILD — Ranger's 08:00–11:00 Away line: "${(r5a.away || '').split('⟨')[0]}"; cell ${r5a.shape}; Official ${r5a.official}; LVE Δ ${r5a.delta.lve}; Available Δ ${r5a.delta.availp}; pictures ${r5a.pics.join(' ')}`)
    return
  }
  const r5b = await k({ id: 'i5-LL1400-1600', pid: H, iso, start: '14:00', end: '16:00' })
  const r5c = await k({ id: 'i5-OL-2day-0800-1100', pid: AM, iso, endIso: '2026-12-16', type: 'OL', start: '08:00', end: '11:00' })
  const d15 = await dayAll(S, iso, 'i5-all-three-15')
  const d16 = await dayAll(S, '2026-12-16', 'i5-16')
  note(S, `day panel 15 Dec: ${JSON.stringify(d15)}; 16 Dec: ${JSON.stringify(d16)}`)
  const days = w => /· ([\d.]+) · (Approved|Pending)/.exec(w || '')?.[1]
  L.check(S, 'i5-0800-1100', days(awayOf(d15, R)) === '0.5' && r5a.dOfficial === -0.5 && r5a.delta.lve === -0.5, `Away "${awayOf(d15, R)}"; Official ${r5a.official}; LVE Δ ${r5a.delta.lve}; cell ${r5a.shape}; Available Δ ${r5a.delta.availp}`)
  L.check(S, 'i5-1400-1600', days(awayOf(d15, H)) === '0.5' && r5b.dOfficial === -0.5, `Away "${awayOf(d15, H)}"; Official ${r5b.official}; cell ${r5b.shape}`)
  L.check(S, 'i5-OL-2day', days(awayOf(d15, AM)) === '1' && r5c.dOfficial === -1, `Away 15 Dec "${awayOf(d15, AM)}", 16 Dec "${awayOf(d16, AM)}"; Official ${r5c.official}; cells 15 ${r5c.shape} 16 ${(await B.readCell(P, AM, '2026-12-16'))?.shape}`)
  /* the day's list (two entries share the day): LL 08:00–09:00 with an HO granted the same day — Cutter, 16 Dec */
  {
    const D = '2026-12-16'
    const f = await B.file(S, { type: 'LL', person: C, iso: D, span: 'custom', start: '08:00', end: '09:00' })
    await L.toWar(S)
    await B.toCell(S, C, D); await press(S, P.locator(T(`cell-${C}-${D}`)), 'i5-dl-tap1')
    let g = 'no Grant OIL'
    if (await P.locator(`${T('bid-picker')} ${T('bid-oil')}`).isVisible().catch(() => false)) {
      await press(S, P.locator(`${T('bid-picker')} ${T('bid-oil')}`), 'i5-dl-grant')
      await press(S, P.locator(`${T('bid-picker')} ${T('oil-pick-ho')}`), 'i5-dl-pick-ho')
      const why = P.locator(`${T('bid-picker')} ${T('oil-why')}`)
      if (await why.isVisible().catch(() => false) && (await why.evaluate(e => e.tagName)) !== 'DIV') await why.fill('re-walk').catch(() => {})
      await press(S, P.locator(`${T('bid-picker')} ${T('oil-give')}`), 'i5-dl-give')
      g = 'given'
    }
    await closeOpen(S)
    const cell = await B.readCell(P, C, D)
    await B.shotCell(S, C, D, 'i5-dl-cell')
    const o = await tapCell(S, C, D, 'i5-dl')
    await closeOpen(S)
    note(S, `i5 day's list (Cutter 16 Dec, LL 08:00–09:00 ${JSON.stringify(f.made)} + HO ${g}): cell ${cell?.shape} ${JSON.stringify(cell?.boxes?.map(b => b.t + '@' + b.top + '/' + b.h))}; opened ${o.which}; lines ${fmtLines(o)}`)
    const ll = (o.lines || []).find(l => /08:00–09:00|LL/.test(l.words))
    L.check(S, 'i5-daylist-box', o.which === 'daylist' && ll && ll.box.some(b => /\btop\b/.test(b) && /"LL"/.test(b)), `the day's list (${o.which}) LL line: ${JSON.stringify(ll)} — EXPECTED its box the top half`)
  }
  /* ITEM 6 — the regression sweep: an AM preset LL, a whole-day LL, a 09:00–13:00 LL (Cutter, 17/18/21 Dec), an OML 09:00–13:00 (Hex, 17 Dec) */
  for (const c of [
    { id: 'i6-presetAM', pid: C, iso: '2026-12-17', span: 'am', want: 0.5, shape: 'TOP', off: -0.5 },
    { id: 'i6-wholeLL', pid: C, iso: '2026-12-18', span: 'all', want: 1, shape: 'WHOLE', off: -1 },
    { id: 'i6-LL0900-1300', pid: C, iso: '2026-12-21', start: '09:00', end: '13:00', want: 0.5, shape: 'TOP', off: -0.5 },
    { id: 'i6-OML0900-1300', pid: H, iso: '2026-12-17', type: 'OML', start: '09:00', end: '13:00', want: 0.5, shape: 'TOP', off: 0 },
  ]) {
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one case after another
    const r = await k(c)
    const av = r.delta.availp ?? r.delta.availw
    L.check(S, c.id, r.shape === c.shape && days((r.away || '').split('⟨')[0]) === String(c.want) && av === -c.want && r.dOfficial === c.off, `cell ${r.shape}; Away "${(r.away || '').split('⟨')[0]}"; Available Δ ${av}; Official ${r.official} — EXPECTED ${c.shape}, ${c.want}, −${c.want}, Official Δ ${c.off}`)
  }
}

const S = await L.world(PART === 'p1' ? 'phone' : 'desktop', `R-${PART}`)
try {
  if (PART === 'd1') await part1(S, false)
  else if (PART === 'p1') await part1(S, true)
  else if (PART === 'd2') await part2(S)
  else if (PART === 'd5') await part5(S, false)
  else if (PART === 'old5') await part5(S, true)
} catch (e) { L.check(S, `${PART}-crash`, false, String(e?.stack || e).slice(0, 600)); await shot(S, 'crash').catch(() => {}) }
const errs = S.phone ? S.errs.filter(e => !/storage may be full|IndexedDB|Blob/i.test(e)) : S.errs
L.check(S, `${PART}-errors`, errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
