// n232 d-s5 v1 (chat 232, walker D, 2 Dec 26) - U18, U19, U20, U21, U22 on the desktop (1536 at 1.25).
// node scripts/handpass/n232/d/d-s5.mjs   [ONLY=U18,...]  (from raptor-port/)
import { sc, P, PE, PB, PV, M, OR, rowInfo, say, sleep, J, row, hit, vis, users, pick, as, go, barSq, map, compact, rowAt, tapRow, gTap, gOpen, gSet, tick, clearTicks, ticks, filterOpen, filterClose, find, clearFind, openRow, closeAll, lineBtn, noteNow, waitNote, setLines, archive, restore, postOut, calPick, TODAY, TT } from './d-sc.mjs'
say('n232 d-s5 v1')
const fold = async (s, n, open = true) => { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + n + '\\b') }).first(); if (!(await b.count())) return null; if ((await b.getAttribute('aria-expanded') === 'true') !== open) await hit(s, b, 500); return b.getAttribute('aria-expanded') }
const nmBoxes = s => s.page.evaluate(() => [...document.querySelectorAll('#accNoMatch, .od-gnomatch')].filter(e => e.getBoundingClientRect().width > 1).map(e => { const r = e.getBoundingClientRect(); const h = (e.closest('.od-grp')?.querySelector('h4') || e.closest('#accList')?.querySelector('.od-cols')); const hr = h?.getBoundingClientRect(); return { where: e.closest('.od-grp')?.id || (e.closest('#accList') ? 'people' : 'page'), top: Math.round(r.top + scrollY), gapUnderHead: hr ? Math.round((r.top - hr.bottom) * 10) / 10 : null, x: Math.round(r.left), colour: getComputedStyle(e).color, size: getComputedStyle(e).fontSize } }))
/* add a person through "+ Add a person": callsign, initials, seat, CAT, optional sign-in and role, Post in by the calendar */
export async function addPerson(s, { cs, ini, seat = 'Pilot', cat = 'B', name = '', role = null, postIn = null }) {
  await users(s)
  if (!(await vis(s, '#accAddBlock').count())) await hit(s, '#accAddOpen', 600)
  await s.page.fill('#accAddCs', cs); await s.page.fill('#accAddIni', ini)
  const sv = await s.page.evaluate(seat => [...document.querySelector('#accAddSeat').options].find(o => new RegExp('^' + seat, 'i').test(o.textContent))?.value, seat)
  await s.page.selectOption('#accAddSeat', sv); await s.page.selectOption('#accAddCat', cat)
  if (name) { await s.page.fill('#accAddName', name); await sleep(300) }
  if (role) await s.page.selectOption('#accAddRole', { label: role })
  if (postIn) await calPick(s, '#accAddPostIn', postIn)
  const box = await s.page.evaluate(() => document.querySelector('#accAddPostIn')?.textContent.replace(/\s+/g, ' ').trim())
  await hit(s, '#accAdd', 300)
  const note = await waitNote(s, 2500); await sleep(800)
  if (await vis(s, '#accAddCancel').count()) await hit(s, '#accAddCancel', 400)
  return { box, note }
}
/* a posting on the Leave War from a given cell's day (default today) */
async function postFrom(s, cs, outcome, iso, cellIso = TODAY) {
  const P_ = s.page
  await go(s, 'leavewar'); await sleep(1500)
  if (await vis(s, TT('lw-tab-grid')).count()) await hit(s, TT('lw-tab-grid'), 800)
  const pid = await P_.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) return { ok: false, why: 'no person ' + cs + ' on the Leave War' }
  const cell = TT(`cell-${pid}-${cellIso}`)
  const mon = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+cellIso.slice(5, 7) - 1]
  for (let i = 0; i < 3 && !(await vis(s, cell).count()); i++) await hit(s, TT('month-' + mon), 1200)
  if (!(await vis(s, cell).count())) return { ok: false, why: 'no cell ' + cellIso + ' for ' + cs }
  await hit(s, cell, 800)
  const more = vis(s, TT('bid-more'))
  const esc = async () => { for (let i = 0; i < 3 && await vis(s, '.sheetscrim, [data-testid="bid-cancel"]').count(); i++) { await P_.keyboard.press('Escape'); await sleep(400) } }
  if (!(await more.count())) { const sh = await PV(s, 'no-more-' + cs); const words = await P_.evaluate(() => [...document.querySelectorAll('[role="dialog"], .sheet')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 300))); await esc(); return { ok: false, why: 'no more-actions on the day sheet', words, pic: sh } }
  await hit(s, more.first(), 500)
  if (!(await vis(s, TT('bid-postout')).count())) { const sh = await PV(s, 'no-postout-' + cs); const words = await P_.evaluate(() => [...document.querySelectorAll('[role="dialog"], .sheet, [role="menu"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 300))); await esc(); return { ok: false, why: 'no Post out', words, pic: sh } }
  await hit(s, TT('bid-postout'), 700)
  for (const o of ['overseas', 'sans', 'delete']) { const chip = vis(s, TT('po-' + o)).first(); if (!(await chip.count())) continue; const on = (await chip.getAttribute('aria-pressed')) === 'true'; if (on !== (o === outcome)) await hit(s, chip, 400) }
  const d0 = await P_.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== iso) await calPick(s, TT('po-date'), iso)
  const d1 = await P_.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  const line = (await P_.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim()
  const sheet = await PV(s, 'sheet-' + cs)
  await hit(s, TT('po-confirm'), 900)
  if (outcome === 'delete' && await vis(s, TT('po-delete-go')).count()) await hit(s, TT('po-delete-go'), 1200)
  const note = await noteNow(s)
  const stillOpen = await vis(s, TT('po-confirm')).count()
  const after = stillOpen ? await PV(s, 'sheet-after-confirm-' + cs) : null
  const err = stillOpen ? await P_.evaluate(() => [...document.querySelectorAll('.po-err, [data-testid="po-err"], .err, [role="alert"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()).join(' | ')) : ''
  await esc()
  return { ok: d1 === iso && !stillOpen, d0, d1, line, note, sheet, stillOpen: !!stillOpen, err, after }
}

// ---------------- U18
await sc('U18', 'world', 'ad9', 149, async s => {
  await tick(s, 'seat', 'WSOs')
  let c = (await M(s, '149 wsos')).c; const nm1 = await nmBoxes(s)
  const p1 = await P(s, '149-wsos')
  await gSet(s, 'view', true); const c1b = (await M(s, '149 wsos view open')).c; const p1b = await P(s, '149-wsos-view-open')
  row('U18.1 149 WSOs: "People · 10", "Showing 5 of 10 · Clear"; the block "· 3" with "Nobody matches."; "▸ View only · 1 person" stays', /HEAD:People · 10 \/ SHOWING:Showing 5 of 10 · Clear/.test(c) && /G:▾ From other squadrons · 3 \/ GNOMATCH\(accOthers\) \/ VO:▸ View only · 1 person/.test(c) && /Filter · 1\*/.test(c) ? 'PASS' : 'FAIL', { c, nm1 }, [p1])
  row('U18.1 RECORD "View only" opened under the WSO tick: the open, empty look', /VO:▾ View only · 1 person \/ RULE/.test(c1b) && (c1b.match(/GNOMATCH/g) || []).length === 1 ? 'RECORD (opens to nothing, one "Nobody matches.")' : 'RECORD', c1b, [p1b])
  await as(s, 'mako'); await users(s)
  await tick(s, 'seat', 'WSOs')
  c = (await M(s, '150 wsos')).c; const nm2 = await nmBoxes(s); const p2 = await P(s, '150-wsos')
  row('U18.2 150 WSOs: "People · 1", "Showing 0 of 1 · Clear", People\'s "Nobody matches." under its heads; the block\'s own; "View only · 2 people"', /HEAD:People · 1 \/ SHOWING:Showing 0 of 1 · Clear \/ COLS \/ NOMATCH\(in-list\)/.test(c) && /GNOMATCH\(accOthers\) \/ VO:▸ View only · 2 people/.test(c) ? 'PASS' : 'FAIL', { c, nm2 }, [p2])
  await as(s, 'ad'); await users(s)
  const r3 = []
  for (const [g, v] of [['seat', 'WSOs'], ['seat', 'Personnel'], ['role', 'member']]) { await tick(s, g, v); const cc = (await M(s, '142 ' + v)).c; r3.push(v + ': ' + cc.slice(cc.indexOf('G:'))); await clearTicks(s) }
  await tick(s, 'seat', 'WSOs'); const p3 = await PB(s, '142-wsos-block', '#accOtherHead', '#accOthers'); await clearTicks(s)
  row('U18.3 142, any tick -> the block keeps its grey line, no count, never "Nobody matches."', r3.every(x => /G:▾ From other squadrons \/ OTHERNONE/.test(x) && !/GNOMATCH/.test(x)) ? 'PASS' : 'FAIL', r3, [p3])
  row('U18.4 RECORD each "Nobody matches." line\'s place and grey', 'RECORD', { on149: nm1, on150: nm2 }, [p1, p2])
})

// ---------------- U19
await sc('U19', 'world', 'ad9', 149, async s => {
  await tick(s, 'seat', 'Pilots'); let c1 = (await M(s, 'pilots')).c
  await tick(s, 'seat', 'WSOs'); let c2 = (await M(s, 'pilots+wsos')).c
  row('U19.1 Pilots -> "Showing 5 of 10 · Clear"; add WSOs -> "Showing 10 of 10"', /Showing 5 of 10 · Clear/.test(c1) && /Showing 10 of 10/.test(c2) ? 'PASS' : 'FAIL', { c1, c2 })
  await tick(s, 'role', 'admin'); let c = (await M(s, '+admin')).c; const p2 = await P(s, 'pilots-wsos-admin')
  row('U19.2 add Role "Admin" -> People Kestrel only; the block Hunter kept; Saber and Ranger hidden', /p\(Kestrel\)/.test(c) && /x\(Hunter\[142\]\)/.test(c) && !/Saber|v\(Ranger/.test(c.replace(/FOLD.*/, '')) ? 'PASS' : 'FAIL', c, [p2])
  await clearTicks(s)
  await tick(s, 'role', 'plans'); c = (await M(s, 'plans 149')).c; const p3 = await P(s, 'plans-149')
  row('U19.3 "Plans 149" -> "Showing 0 of 10 · Clear", People\'s "Nobody matches."; Hunter the block\'s one named row, never counted in People', /Showing 0 of 10 · Clear \/ COLS \/ NOMATCH\(in-list\)/.test(c) && /x\(Hunter\[142\]\)/.test(c) && /HEAD:People · 10/.test(c) ? 'PASS' : 'FAIL', c, [p3])
  await clearTicks(s)
  await tick(s, 'seat', 'Pilots'); await find(s, 'osprey'); c = (await M(s, 'pilots osprey')).c; const p4 = await P(s, 'pilots-osprey')
  row('U19.4 SHOW HIM: Pilots and `osprey` -> "People · 10", "Showing 1 of 1 · Clear" (the search-narrowed "of")', /HEAD:People · 10 \/ SHOWING:Showing 1 of 1 · Clear/.test(c) ? 'SHOW HIM' : 'SHOW HIM (differs: see words)', c, [p4])
  await find(s, ''); await clearTicks(s)
  await filterOpen(s)
  const offered = await s.page.evaluate(() => [...document.querySelectorAll('#accFilterPanel [data-ftick]')].map(b => b.dataset.ftick))
  const p5 = await PE(s, 'filter-panel', '#accFilterPanel')
  await filterClose(s)
  row('U19.5 every Seat, CAT and Role choice; a CAT held only inside a folded squadron (IR, D — 142\'s) still offered', offered.includes('cat:IR') && offered.includes('cat:D') ? 'PASS' : 'FAIL', offered, [p5])
  const whole = (await M(s, 'whole')).c
  await tick(s, 'seat', 'WSOs'); await hit(s, '#accShowingClear', 400); const a = (await M(s, 'showing clear')).c
  await tick(s, 'seat', 'WSOs'); await filterOpen(s); await hit(s, '#accFilterClear', 400); await filterClose(s); const b = (await M(s, 'clear all')).c
  row('U19.6 "Clear" on the Showing line and "Clear all" in the panel, each alone -> every group whole', a === whole && b === whole ? 'PASS' : 'FAIL', { whole, a, b })
})

// ---------------- U20
const dotsUnder = s => s.page.evaluate(() => {
  const heads = [...document.querySelectorAll('#accList .od-cols *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1)
  const cx = e => { const r = e.getBoundingClientRect(); return Math.round((r.left + r.width / 2) * 100) / 100 }
  const sIn = heads.find(e => /sign-in/i.test(e.textContent)), rost = heads.find(e => /roster/i.test(e.textContent))
  const rows = [...document.querySelectorAll('#accList .acc-row[data-person], #accOutList .acc-row[data-person], #accInList .acc-row[data-person]')].filter(r => r.getBoundingClientRect().width > 1)
  return { signInHead: sIn ? cx(sIn) : null, rosterHead: rost ? cx(rost) : null, rows: rows.map(r => ({ n: (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(), g: r.closest('#accOutList') ? 'o' : r.closest('#accInList') ? 'i' : 'p', s: r.querySelector('[data-testid="dot-signin-' + r.dataset.person + '"]') ? cx(r.querySelector('[data-testid="dot-signin-' + r.dataset.person + '"]')) : null, r: r.querySelector('[data-testid="dot-roster-' + r.dataset.person + '"]') ? cx(r.querySelector('[data-testid="dot-roster-' + r.dataset.person + '"]')) : null, h: Math.round(r.getBoundingClientRect().height * 10) / 10 })) }
})
await sc('U20', 'four', 'ad9', 149, async s => {
  let { c, m } = await M(s, 'four')
  const p1 = await P(s, 'four-out-page')
  row('U20.1 "People · 5" Condor, Falcon, Gannet, Kestrel, Osprey; "▾ Outgoing · 4" Harrier 20 Dec, Raven 4 Jan · Overseas Sqn, Shrike 11 Jan · SANS, Merlin 18 Jan · auto delete; "▾ Incoming · 1" Heron 14 Dec; no Archived; the block "· 3"',
    c === 'TOP[|Filter|add] / WAITING / NOWAIT / RULE / HEAD:People · 5 / COLS / p(Condor,Falcon,Gannet,Kestrel,Osprey) / G:▾ Outgoing · 4 / o(Harrier<posting out 20 Dec>,Raven<posting out 4 Jan · Overseas Sqn>,Shrike<posting out 11 Jan · SANS>,Merlin<posting out 18 Jan · auto delete>) / G:▾ Incoming · 1 / i(Heron<posting in 14 Dec>) / G:▾ From other squadrons · 3 / x(Hunter[142],Saber[142]) / VO:▸ View only · 1 person / RULE / FOLD:▸ 142 · 61 people / FOLD:▸ 150 · 1 person' ? 'PASS' : 'FAIL', c, [p1])
  const infos = []
  for (const [cs, w] of [['Harrier', 'o'], ['Raven', 'o'], ['Shrike', 'o'], ['Merlin', 'o'], ['Heron', 'i'], ['Condor', 'p']]) { const r = await rowAt(s, cs, w); infos.push({ w, ...(await rowInfo(s, r.sel)) }) }
  const d = await dotsUnder(s)
  const off = d.rows.filter(r => r.s === null || r.r === null || Math.abs(r.s - d.signInHead) > 1 || Math.abs(r.r - d.rosterHead) > 1)
  const p2 = await PB(s, 'outgoing-incoming-rows', '#accList .od-cols', '#accIncoming')
  row('U20.2 Outgoing/Incoming rows: the full People row ("no sign-in", seat, CAT, amber tag, both dots), no grey number, no column heads; dots straight under "Sign-in" and "Roster"',
    infos.filter(i => i.w !== 'p').every(i => /no sign-in/.test(i.sub) && i.tag && !i.chip) && !off.length && !/COLS \/ [^/]*o\(|G:▾ Outgoing · 4 \/ COLS/.test(c) ? 'PASS' : 'FAIL', { infos: infos.map(i => i.w + ':' + i.name + ' sub=' + i.sub + ' tag=' + i.tag + ' chip=' + i.chip), heads: [d.signInHead, d.rosterHead], off, heights: d.rows.map(r => r.g + r.n + ':' + r.h) }, [p2])
  row('U20.3 the page never wider than the window (D)', m.wide === 0 ? 'PASS' : 'FAIL', { wide: m.wide })
  await as(s, 'ad'); await users(s)
  await fold(s, 149, true)
  ;({ c } = await M(s, '142 saber 149 open'))
  const rv = await rowAt(s, 'Raven', 149); const rvi = rv && await rowInfo(s, rv.sel)
  const p4 = await PB(s, '142-fold-149-raven', '[data-testid="acc-folds"] [data-fold]', '[data-testid="acc-folds"] .od-arch:nth-child(1)')
  row('U20.4 Saber on 142: "▸ 149 · 10 people" whole; opened, Raven\'s short row has no tag; 142 has no Outgoing', /FOLD:▾ 149 · 10 people/.test(c) && rvi && !rvi.tag && !/Outgoing/.test(c) ? 'PASS' : 'FAIL', { c: c.slice(c.indexOf('FOLD')), rvi }, [p4])
  row('U20.5 SHOW HIM: 149\'s "People · 5" (the five coming and going out) beside "149 · 10 people" on 142\'s page', 'SHOW HIM', { on149: 'People · 5', on142: '▾ 149 · 10 people' }, [p1, p4])
  // 6. the Leave War's manning for today: a reading of what the page shows
  await as(s, 'ad9'); await go(s, 'leavewar'); await sleep(1500)
  if (await vis(s, TT('lw-tab-grid')).count()) await hit(s, TT('lw-tab-grid'), 800)
  const people = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="person-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim().split(/\s/)[0]))
  const bub = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="manning"], [data-testid*="count"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid + '=' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)).slice(0, 20))
  const p6 = await PV(s, 'leavewar-today')
  row('U20.6 RECORD the Leave War for today: who it lists (all ten?) and any manning readout', 'RECORD', { listed: people, n: people.length, readouts: bub }, [p6])
})

// ---------------- U21
await sc('U21', 'four', 'ad9', 149, async s => {
  const f = await postFrom(s, 'Falcon', 'sans', '2027-01-04')
  await users(s)
  let c = (await M(s, 'falcon out')).c; const p1 = await PB(s, 'falcon-out', '#accOutHead', '#accIncoming')
  row('U21.1 Falcon out SANS from 4 Jan 27 -> Outgoing: Harrier, Falcon, Raven, Shrike, Merlin; "People · 4"', /HEAD:People · 4/.test(c) && /o\(Harrier<[^>]*>,Falcon<[^>]*>,Raven<[^>]*>,Shrike<[^>]*>,Merlin<[^>]*>\)/.test(c) ? 'PASS' : 'FAIL', { f: { line: f.line, ok: f.ok }, c }, [p1, f.sheet])
  // 2. Merlin's posting opened again from today's cell, its date changed
  const m1 = await postFrom(s, 'Merlin', 'delete', '2027-01-04')
  row('U21.2 RECORD the control that opens Merlin\'s posting again (today\'s cell -> more -> Post out: the sheet as it opens)', 'RECORD', { d0: m1.d0, d1: m1.d1, line: m1.line, ok: m1.ok, why: m1.why }, [m1.sheet || m1.pic])
  await users(s); c = (await M(s, 'merlin 4 jan')).c; const p2 = await PB(s, 'merlin-4-jan', '#accOutHead', '#accIncoming')
  row('U21.2 Merlin moved to 4 Jan 27 -> Harrier, Falcon, Merlin, Raven, Shrike (A to Z within 4 Jan)', /o\(Harrier<[^>]*>,Falcon<[^>]*>,Merlin<[^>]*>,Raven<[^>]*>,Shrike<[^>]*>\)/.test(c) ? 'PASS' : 'FAIL', c, [p2])
  const m2 = await postFrom(s, 'Merlin', 'delete', '2026-12-19')
  await users(s); c = (await M(s, 'merlin 19 dec')).c; const p3 = await PB(s, 'merlin-19-dec', '#accOutHead', '#accIncoming')
  row('U21.2 Merlin moved to 19 Dec 26 (before 20 Dec) -> Merlin first', /o\(Merlin<[^>]*>,Harrier/.test(c) ? 'PASS' : 'FAIL', { m2: { ok: m2.ok, line: m2.line }, c }, [p3])
  // 3. Gannet archived, restored with Post in 13 Dec 26; Walkdelta and Walkalpha added with Post in 13 Dec 26
  await archive(s, 'Gannet'); const rg = await restore(s, 'Gannet', '2026-12-13')
  c = (await M(s, 'gannet in')).c
  const ok3a = /i\(Gannet<posting in 13 Dec>,Heron<posting in 14 Dec>\)/.test(c)
  const wd = await addPerson(s, { cs: 'Walkdelta', ini: 'WD', postIn: '2026-12-13' })
  const wa = await addPerson(s, { cs: 'Walkalpha', ini: 'WA', postIn: '2026-12-13' })
  c = (await M(s, 'walks in')).c; const p4 = await PB(s, 'incoming-four', '#accInHead', '#accIncoming')
  row('U21.3 Gannet restored 13 Dec -> Incoming Gannet, Heron; Walkdelta and Walkalpha added 13 Dec -> Gannet, Walkalpha, Walkdelta, Heron', ok3a && /i\(Gannet<[^>]*>,Walkalpha<[^>]*>,Walkdelta<[^>]*>,Heron<[^>]*>\)/.test(c) ? 'PASS' : 'FAIL', { rg, wd, wa, c }, [p4])
  row('U21.4 dates across the year\'s turn sort by date (January after December)', /o\(Merlin<posting out 19 Dec[^>]*>,Harrier<posting out 20 Dec>,Falcon<posting out 4 Jan[^>]*>/.test(c) ? 'PASS' : 'FAIL', c.slice(c.indexOf('G:▾ Outgoing')))
  await find(s, 'er'); c = (await M(s, 'er')).c; const p5 = await P(s, 'er')
  row('U21.5 `er` -> Outgoing keeps date order among its matches (Merlin before Harrier)', /o\(Merlin<[^>]*>,Harrier<[^>]*>\)/.test(c) ? 'PASS' : 'FAIL', c, [p5])
})

// ---------------- U22
await sc('U22', 'world', 'ad9', 149, async s => {
  const a = await addPerson(s, { cs: 'Walkboth', ini: 'WB', postIn: '2026-12-14' })
  let b = await postFrom(s, 'Walkboth', null, '2027-01-18')
  if (!b.ok) { say('  today cell missing; from his 14 Dec cell'); b = await postFrom(s, 'Walkboth', null, '2027-01-18', '2026-12-14') }
  await users(s)
  let { c } = await M(s, 'walkboth')
  const where = (c.match(/[poix]\([^)]*Walkboth[^)]*\)/g) || [])
  const p1 = await P(s, 'walkboth')
  row('U22.1 RECORD whether the sheet refuses: Walkboth (Post in 14 Dec) posted out from 18 Jan 27', 'RECORD', { add: a, post: { ok: b.ok, why: b.why, d0: b.d0, line: b.line } }, [b.sheet || b.pic])
  row('U22.1 SHOW HIM: Walkboth in exactly one place — Incoming with "posting in 14 Dec"; People + Outgoing + Incoming add up', where.length === 1 ? 'SHOW HIM' : 'FAIL', { where, c }, [p1])
  const cp = await postFrom(s, 'Condor', null, TODAY)
  await users(s); c = (await M(s, 'condor today')).c
  const ci = await rowInfo(s, (await rowAt(s, 'Condor', 'p'))?.sel || '#none')
  const p2 = await PE(s, 'condor-posted-today', (await rowAt(s, 'Condor', 'p'))?.sel || '#accList')
  row('U22.2 Condor out from today, no outcome -> stays on People reading "posted out <today>", not under Outgoing', ci && /posted out 2 Dec/.test(ci.tag) && !/o\([^)]*Condor/.test(c) ? 'PASS' : 'FAIL', { cp: { ok: cp.ok, line: cp.line }, ci, c }, [p2])
  const fp = await postFrom(s, 'Falcon', 'overseas', TODAY)
  await users(s); c = (await M(s, 'falcon today')).c
  const p3 = await P(s, 'falcon-overseas-today')
  row('U22.3 Falcon out Overseas Sqn from today -> archived at once: "▸ Archived · 1", not Outgoing', /ARCH:▸ Archived · 1/.test(c) && !/Falcon/.test(c.replace(/FOLD.*/, '')) ? 'PASS' : 'FAIL', { fp: { ok: fp.ok, line: fp.line, note: fp.note }, c }, [p3])
})
await closeAll()
