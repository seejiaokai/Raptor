// e-u27 v1 (walker E, chat 226, 1 Dec 26) - U27: add people end to end, from both doors (desktop 125%). Base world.
// Kestrel on 149: Users' "+ Add a person" and Quals' "+ Add person"; three disposables - Walkpa (Pilot, CAT C, sign-in
// walkpa@mail, Member, Post in today+3) added with "Walkpa" typed; Walkwb (WSO, CAT B, no sign-in) added with "zzqq"
// typed; Walkgc (Personnel) added with no search. Then Quals, Leave War, his sign-in, the no-sign-in row's words; Saber
// adds Walk150 on 150; clean up by Delete (two presses). node scripts/handpass/n226/e/e-u27.mjs (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, go, tap, sleep, say, FACT, usersRead, openRow, rowSel, noteNow, close, closeAll, TMP, row, dump, order, pic, picEl, shot, pickDate, isoPlus, retype, rowByCs, pidOf, curPage, barSq, focusNow } from './e-lib.mjs'
say('e-u27 v2 (Quals seat by its tabs; the 150 man found under "150" on 149)')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const p = w.page
const J = JSON.stringify
const head = async () => (await usersRead(w)).head
const formState = () => p.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const b = document.querySelector('#accAddBlock')
  if (!shown(b)) return { open: false, opener: shown(document.querySelector('#accAddOpen')) }
  const v = s => document.querySelector(s)?.value ?? null
  return { open: true, cs: v('#accAddCs'), ini: v('#accAddIni'), seat: v('#accAddSeat'), cat: v('#accAddCat'), name: v('#accAddName'), postIn: document.querySelector('#accAddPostIn')?.textContent.trim(), opener: shown(document.querySelector('#accAddOpen')) }
})
const formInView = () => p.evaluate(() => {
  const b = document.querySelector('#accAddBlock'); if (!b) return null
  const r = b.getBoundingClientRect(); const cs = document.querySelector('#accAddCs').getBoundingClientRect(); const go = document.querySelector('#accAdd').getBoundingClientRect()
  return { scrollY: Math.round(scrollY), top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, csInView: cs.top >= 60 && cs.bottom <= innerHeight, addBtnInView: go.top >= 0 && go.bottom <= innerHeight, focus: document.activeElement?.id || null, labels: [...b.querySelectorAll('label, .mfield-lbl')].map(l => l.textContent.trim()) }
})
try {
  await signIn(w, 'ad9'); await users(w)
  // doors
  await tap(w, '#accAddOpen', 700)
  const d1 = await formInView(); const s1 = await pic(w, 'U27-1-users-door', { maxH: 700 })
  await tap(w, '#accAddCancel', 500)
  await go(w, 'quals')
  const qbtn = await p.locator('#qAddToggle').evaluate(b => ({ words: b.textContent.trim(), title: b.title }))
  await tap(w, '#qAddToggle', 1200)
  const d2 = await formInView(); const at2 = { page: await curPage(w), sq: await barSq(w) }
  const s2 = await shot(w, 'U27-2-quals-door', { x: 0, y: 0, w: 1536, h: 864 })
  row('U27 two doors, one form, on screen', d1?.csInView && d1?.addBtnInView && d2?.csInView && d2?.addBtnInView && J(d1.labels) === J(d2.labels) && at2.page === 'admin' ? 'PASS' : 'FAIL', { usersDoor: d1, qualsButton: qbtn, qualsDoor: d2, landed: at2 }, [s1, s2])
  await tap(w, '#accAddCancel', 500)
  const h0 = await head(); FACT('u27.head0', h0)
  // 1. Walkpa: Pilot CAT C, sign-in, Member, Post in +3, with "Walkpa" typed
  await retype(w, 'Walkpa')
  const post = isoPlus(3)
  await tap(w, '#accAddOpen', 600)
  await p.fill('#accAddCs', 'Walkpa'); await p.fill('#accAddIni', 'WP')
  await p.selectOption('#accAddSeat', await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent.trim())).value))
  await p.selectOption('#accAddCat', 'C'); await p.fill('#accAddName', 'walkpa@mail'); await sleep(250)
  await p.selectOption('#accAddRole', { label: 'Member' })
  const pk = await pickDate(w, '#accAddPostIn', post)
  const btnWords = await p.locator('#accAdd').textContent()
  await tap(w, '#accAdd', 400)
  const n1 = await noteNow(w); await sleep(500)
  const o1 = await order(w); const f1 = await formState(); const h1 = await head(); const r1 = await rowByCs(w, 'Walkpa')
  const s3 = await pic(w, 'U27-3-walkpa-added-search', { maxH: 900 })
  row('U27 add 1 (Pilot, sign-in) with his callsign typed', n1 === 'Walkpa added — walkpa@mail can sign in now' && r1.length === 1 && r1[0].where === 'people' && h1 === 'People · 11' ? 'PASS' : 'FAIL', { button: btnWords, postIn: post + ':' + pk, note: n1, head: h1, row: r1, order: o1 }, s3)
  row('U27 C1 form after add 1 (RECORD)', 'RECORD', { form: f1 }, s3)
  // 2. Walkwb: WSO, CAT B, no sign-in, with "zzqq" typed
  if (!f1.open) await tap(w, '#accAddOpen', 600)
  await retype(w, 'zzqq')
  await p.fill('#accAddCs', 'Walkwb'); await p.fill('#accAddIni', 'WW')
  await p.selectOption('#accAddSeat', await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^WSO/.test(o.textContent.trim())).value))
  await p.selectOption('#accAddCat', 'B'); await p.fill('#accAddName', ''); await sleep(250)
  const btn2 = await p.locator('#accAdd').textContent(); const role2 = await p.locator('#accAddRole').count()
  await tap(w, '#accAdd', 400)
  const n2 = await noteNow(w); await sleep(500)
  const o2 = await order(w); const f2 = await formState()
  const s4 = await pic(w, 'U27-4-walkwb-added-zzqq', { maxH: 900 })
  row('U27 add 2 (WSO, no sign-in) with "zzqq" typed', n2 === 'Walkwb added to the roster — set flight and quals on the Quals page' && o2.includes('NOBODY:Nobody matches.') && !o2.some(x => x.startsWith('PEOPLE-LIST')) ? 'PASS' : 'FAIL', { button: btn2, roleBox: role2, note: n2, order: o2 }, s4)
  row('U27 C1 form after add 2 (RECORD)', 'RECORD', { form: f2 }, s4)
  // 3. Walkgc: Personnel, no search
  if (!f2.open) await tap(w, '#accAddOpen', 600)
  await retype(w, '')
  await p.fill('#accAddCs', 'Walkgc'); await p.fill('#accAddIni', 'WG')
  await p.selectOption('#accAddSeat', await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Personnel/.test(o.textContent.trim())).value)); await sleep(250)
  const cat3 = await p.locator('#accAddCat').evaluate(s => ({ disabled: s.disabled, words: s.options[s.selectedIndex]?.textContent }))
  await tap(w, '#accAdd', 400)
  const n3 = await noteNow(w); await sleep(500)
  const f3 = await formState(); const h3 = await head()
  const s5 = await pic(w, 'U27-5-walkgc-added', { maxH: 1100 })
  // Cancel the form -> opener back, no second man
  if (f3.open) await tap(w, '#accAddCancel', 500)
  const h3b = await head(); const o3b = await order(w); const fc = await focusNow(w)
  const s6 = await pic(w, 'U27-6-cancelled', { maxH: 500 })
  row('U27 add 3 (Personnel), counts up by one each, Cancel adds nobody', n3 === 'Walkgc added to the roster — set flight and quals on the Quals page' && h0 === 'People · 10' && h3 === 'People · 13' && h3b === 'People · 13' && o3b[0] === 'TOP[Find,Filter,AddOpen]' ? 'PASS' : 'FAIL', { cat: cat3, note: n3, heads: [h0, h1, h3, h3b], afterCancel: o3b.slice(0, 2), focus: fc }, [s5, s6])
  row('U27 C1 form after add 3 (RECORD)', 'RECORD', { form: f3 }, s5)
  // the three rows; the no-sign-in words and grey dot
  const rows = { pa: await rowByCs(w, 'Walkpa'), wb: await rowByCs(w, 'Walkwb'), gc: await rowByCs(w, 'Walkgc') }
  const s7 = await picEl(w, 'U27-7-walkwb-row', `#page-admin .acc-row[data-person="${rows.wb[0]?.pid}"]`, 10)
  row('U27 the no-sign-in row (RECORD)', 'RECORD', { walkwb: rows.wb, walkgc: rows.gc }, s7)
  // Quals
  await go(w, 'quals'); await sleep(600)
  if (await p.locator('#qViewA').count()) await tap(w, '#qViewA', 600)
  const q = await p.evaluate(() => ['Walkpa', 'Walkwb', 'Walkgc'].map(cs => {
    const td = [...document.querySelectorAll('#qtbl td.qname')].find(t => t.textContent.trim() === cs); if (!td) return { cs, found: false }
    const tr = td.closest('tr'); let g = tr.previousElementSibling; while (g && !g.classList.contains('grp')) g = g.previousElementSibling
    return { cs, group: g?.textContent.trim(), ini: tr.querySelector('.qinitc')?.textContent.trim(), cells: [...tr.children].slice(0, 5).map(c => c.textContent.trim()) }
  }))
  const qpid = await p.evaluate(() => [...document.querySelectorAll('#qtbl td.qname')].find(t => t.textContent.trim() === 'Walkpa')?.dataset.person)
  const s8 = qpid ? await picEl(w, 'U27-8-quals-walkpa', `#qtbl td.qname[data-person="${qpid}"]`, 30) : await shot(w, 'U27-8-quals')
  /* the seat by the seat tabs (Quals groups by squadron role, not by seat): which tab lists each man; the CAT cell's words */
  const seats = {}
  for (const [tab, name] of [['#qViewP', 'Pilots'], ['#qViewW', 'WSOs'], ['#qViewG', 'Personnel']]) {
    await tap(w, tab, 600)
    seats[name] = await p.evaluate(() => ['Walkpa', 'Walkwb', 'Walkgc'].filter(cs => [...document.querySelectorAll('#qtbl td.qname')].some(t => t.textContent.trim() === cs && t.getBoundingClientRect().width > 1)))
  }
  await tap(w, '#qViewA', 500)
  const catW = await p.evaluate(() => ['Walkpa', 'Walkwb'].map(cs => { const tr = [...document.querySelectorAll('#qtbl td.qname')].find(t => t.textContent.trim() === cs)?.closest('tr'); const td = tr?.children[3]; return td ? [...td.querySelectorAll('*')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).join('|') || td.textContent.trim() : null }))
  const qok = q[0].ini === 'WP' && q[1].ini === 'WW' && q[2].ini === 'WG' && J(seats.Pilots) === J(['Walkpa']) && J(seats.WSOs) === J(['Walkwb']) && J(seats.Personnel) === J(['Walkgc']) && /C/.test(catW[0] || '') && /B/.test(catW[1] || '')
  row('U27 Quals: seat, CAT, initials', qok ? 'PASS' : 'FAIL', { rows: q, seatTabs: seats, catDrawn: catW }, s8)
  // Leave War: where he counts from
  await go(w, 'leavewar'); await sleep(1500)
  const lw = await p.evaluate(() => {
    const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
    const nm = [...document.querySelectorAll('#page-leavewar *')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Walkpa' && shown(e))
    return { found: nm.length, heading: [...document.querySelectorAll('#page-leavewar h1, #page-leavewar h2, #page-leavewar .lw-month, #page-leavewar [class*="month"]')].filter(shown).slice(0, 3).map(e => e.textContent.trim().slice(0, 40)) }
  })
  let s9 = null
  if (lw.found) { const l = p.locator('#page-leavewar *', { hasText: /^Walkpa$/ }).filter({ visible: true }).last(); await l.scrollIntoViewIfNeeded().catch(() => {}); await sleep(300); const b = await l.boundingBox(); s9 = await shot(w, 'U27-9-leavewar-walkpa', { x: 0, y: Math.max(0, b.y - 140), w: 1536, h: 300 }) }
  else s9 = await shot(w, 'U27-9-leavewar')
  row('U27 Leave War counts from the chosen Post in (RECORD what shows)', 'RECORD', { postIn: post, lw }, s9)
  // his sign-in
  await signOut(w); await signIn(w, 'walkpa@mail', 'x')
  const me = { bar: await barSq(w), badge: await p.evaluate(() => document.querySelector('#roleBadge')?.textContent.trim() ?? null), page: await curPage(w), welcome: await p.evaluate(() => document.querySelector('#welcomeBack')?.textContent.trim() ?? null) }
  const s10 = await shot(w, 'U27-10-walkpa-signed-in', { x: 0, y: 0, w: 1536, h: 300 })
  row('U27 the new man signs in: right person and home', /^149/.test(me.bar || '') && /Walkpa/.test(me.badge || '') ? 'PASS' : 'FAIL', me, s10)
  await signOut(w)
  // Saber on 150
  await signIn(w, 'ad'); await pick(w, 150); await users(w)
  const h150a = await head()
  const n150 = await (async () => { await tap(w, '#accAddOpen', 600); await p.fill('#accAddCs', 'Walk150'); await p.fill('#accAddIni', 'W5'); await p.selectOption('#accAddSeat', await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent.trim())).value)); await p.selectOption('#accAddCat', 'B'); await tap(w, '#accAdd', 400); return noteNow(w) })()
  await sleep(500)
  const f150 = await formState(); if (f150.open) await tap(w, '#accAddCancel', 500)
  const h150b = await head(); const r150 = await rowByCs(w, 'Walk150')
  const s11 = await pic(w, 'U27-11-saber-150-added', { maxH: 700 })
  await pick(w, 149); await users(w); await retype(w, 'Walk150'); const on149 = await order(w); await retype(w, '')
  row('U27 Saber adds on 150: belongs to 150', h150a === 'People · 1' && h150b === 'People · 2' && r150.length === 1 && r150[0].where === 'people' && on149.includes('FOLD[▾ 150 · 2 people rows=1]') && !on149.some(x => x.startsWith('PEOPLE')) ? 'PASS' : 'FAIL', { note: n150, heads: [h150a, h150b], row: r150, on149, form: f150 }, s11)
  // clean up: Saber deletes Walk150 on 150; Kestrel deletes the three
  await pick(w, 150); await users(w)
  const del = async cs => { const pid = await pidOf(w, cs); if (!pid) return cs + ': not found'; await tap(w, rowSel(pid), 600); await tap(w, '#accEdDel', 400); await tap(w, '#accEdDel', 800); return noteNow(w) }
  const c150 = await del('Walk150')
  await signOut(w); await signIn(w, 'ad9'); await users(w)
  const cl = [await del('Walkpa'), await del('Walkwb'), await del('Walkgc')]
  const hEnd = await head()
  row('U27 clean-up', hEnd === 'People · 10' ? 'PASS' : 'FAIL', { deleted: [c150, ...cl], head: hEnd }, [])
  FACT('errs', w.errs)
  dump('u27.json')
} finally { await close(w); await closeAll() }
