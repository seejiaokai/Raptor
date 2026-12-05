// e-u31 v1 (walker E, chat 226, 1 Dec 26) - U31: short-row access - Save, Cancel and its limits (desktop 125%). Base
// world. Kestrel and Hunter on 149, Mako on 150, Saber on each; Ranger's sign-in to prove the effect. A disposable
// foreign admin Walkfa (142, Pilot CAT C, walkfa@mail, Admin) added by Saber on 142; deleted at the end.
// node scripts/handpass/n226/e/e-u31.mjs (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, openRow, rowSel, foldSel, foldUnit, lineBtn, noteNow, close, closeAll, TMP, PID, row, dump, order, picEl, shot, retype, pidOf, offered, addPerson, curPage, barSq } from './e-lib.mjs'
say('e-u31 v1')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const p = w.page
const J = JSON.stringify
const openFold = async num => { const u = await foldUnit(w, num); if ((await p.locator(foldSel(u)).getAttribute('aria-expanded')) !== 'true') await tap(w, foldSel(u), 500); return u }
const shortRead = pid => p.evaluate(pid => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const r = [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] .acc-row[data-person="${pid}"]`)].find(shown); if (!r) return null
  const ed = r.querySelector('.acc-edit')
  return { sub: t(r.querySelector('.acc-sub')), dots: [...r.querySelectorAll('.od-c')].filter(shown).length, badge: t(r.querySelector('.od-rc')), short: ed?.dataset.short ?? null,
    lines: ed ? [...ed.querySelectorAll('[aria-label^="Access to "]')].filter(shown).map(g => g.getAttribute('aria-label').replace('Access to ', '') + ':' + [...g.querySelectorAll('button[data-line]')].map(b => b.dataset.line + (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + (b.disabled ? '/off' : '')).join(',')) : [],
    buttons: ed ? [...ed.querySelectorAll('button')].filter(shown).filter(b => !b.dataset.line).map(b => t(b) + (b.disabled ? '/off' : '')) : [],
    inputs: ed ? [...ed.querySelectorAll('input, select')].filter(shown).map(i => i.id) : [], notes: ed ? [...ed.querySelectorAll('p, .adm-note')].filter(shown).map(t) : [] }
}, pid)
try {
  // set-up: Saber adds Walkfa on 142 (Admin)
  await signIn(w, 'ad'); await pick(w, 142); await users(w)
  const nfa = await addPerson(w, { cs: 'Walkfa', ini: 'FA', seat: 'Pilot', cat: 'C', name: 'walkfa@mail', role: 'Admin' })
  if (await p.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
  const fa = await pidOf(w, 'Walkfa'); FACT('u31.walkfa', { note: nfa, pid: fa })
  // 1. Ranger's short row: Saber on 149 and 150, then Kestrel, Hunter, Mako
  const look1 = []
  const lookRanger = async (who, sq, tag) => {
    await openFold(142); await tap(w, rowSel(PID.us, await foldUnit(w, 142)), 700)
    const r = await shortRead(PID.us); const s = await picEl(w, tag, `#page-admin [data-testid="acc-folds"] .acc-row[data-person="${PID.us}"]`, 8)
    look1.push({ who, sq, ...r, pic: s }); await tap(w, '#accEdCancel', 300)
  }
  await pick(w, 149); await users(w); await lookRanger('Saber', 149, 'U31-1-saber-149-ranger')
  await pick(w, 150); await users(w); await lookRanger('Saber', 150, 'U31-1-saber-150-ranger')
  await signOut(w); await signIn(w, 'ad9'); await users(w); await lookRanger('Kestrel', 149, 'U31-1-kestrel-149-ranger')
  await signOut(w); await signIn(w, 'ad2'); await pick(w, 149); await users(w); await lookRanger('Hunter', 149, 'U31-1-hunter-149-ranger')
  await signOut(w); await signIn(w, 'mako'); await users(w); await lookRanger('Mako', 150, 'U31-1-mako-150-ranger')
  const ok1 = look1.every(l => l.lines.length === 1 && l.lines[0].startsWith(String(l.sq) + ':') && l.buttons.includes('Save') && l.buttons.includes('Cancel') && (['Saber', 'Hunter'].includes(l.who) ? l.buttons.includes('Edit on 142 →') : !l.buttons.some(b => /Edit on/.test(b))))
  row('U31-1 Ranger\'s short row: only this squadron\'s line, Save, Cancel; "Edit on 142 →" only for one who runs 142', ok1 ? 'PASS' : 'FAIL', look1.map(l => ({ who: l.who, sq: l.sq, lines: l.lines, buttons: l.buttons })), look1.map(l => l.pic))
  // 2. Kestrel: None + Cancel -> View stays; None + Save -> Saved; Ranger cannot reach 149; View back -> he reaches it
  await signOut(w); await signIn(w, 'ad9'); await users(w)
  let u142 = await openFold(142)
  await tap(w, rowSel(PID.us, u142), 700); await tap(w, lineBtn(149, 'none'), 300); await tap(w, '#accEdCancel', 400)
  await tap(w, rowSel(PID.us, u142), 700); const c2 = (await shortRead(PID.us)).lines
  await tap(w, lineBtn(149, 'none'), 300); await tap(w, '#accEdSave', 500); const n2 = await noteNow(w); await sleep(300)
  const sub2 = (await shortRead(PID.us))?.sub
  const s2a = await picEl(w, 'U31-2-ranger-none-saved', `#page-admin [data-testid="acc-folds"] [data-unit="${u142}"]`, 6).catch(() => null)
  await signOut(w); await signIn(w, 'us'); const off2 = { bar: await barSq(w), offered: await (async () => { if (await p.locator('#sqnMenuBtn:visible').count()) { await tap(w, '#sqnMenuBtn', 500); const o = await offered(w); await p.keyboard.press('Escape'); await sleep(300); return o } return 'no squadron pick' })() }
  const s2b = await shot(w, 'U31-2-ranger-signed-in-no-149', { x: 0, y: 0, w: 1536, h: 360 })
  await signOut(w); await signIn(w, 'ad9'); await users(w); u142 = await openFold(142)
  await tap(w, rowSel(PID.us, u142), 700); await tap(w, lineBtn(149, 'view'), 300); await tap(w, '#accEdSave', 500); const n2b = await noteNow(w)
  await signOut(w); await signIn(w, 'us'); const on2 = { offered: await (async () => { if (await p.locator('#sqnMenuBtn:visible').count()) { await tap(w, '#sqnMenuBtn', 500); const o = await offered(w); await p.keyboard.press('Escape'); await sleep(300); return o } return 'no squadron pick' })() }
  const ok2 = c2.join() === '149:none,view*,plan/off' && n2 === 'Saved' && !J(off2.offered).includes('149') && n2b === 'Saved' && J(on2.offered).includes('149')
  row('U31-2 None+Cancel keeps View; None+Save "Saved" and Ranger loses 149; View back and he has it', ok2 ? 'PASS' : 'FAIL', { afterCancel: c2, note: n2, rangerSub: sub2, rangerOffered: off2, noteViewBack: n2b, rangerOfferedAfter: on2 }, [s2a, s2b].filter(Boolean))
  // 3. Kestrel (149's own admin) gives the foreign admin Walkfa Plan of 149 -> he reaches 149's Users
  await signOut(w); await signIn(w, 'ad9'); await users(w); u142 = await openFold(142)
  await tap(w, rowSel(fa, u142), 700); const l3 = (await shortRead(fa)).lines
  await tap(w, lineBtn(149, 'plan'), 300); await tap(w, '#accEdSave', 500); const n3 = await noteNow(w); await sleep(300)
  await signOut(w); await signIn(w, 'walkfa@mail', 'x')
  const ok3pick = await pick(w, 149); await users(w).catch(() => {})
  const r3 = { offered: await offered(w), page: await curPage(w), usersTop: await p.locator('#accTop:visible').count(), order: (await order(w))?.slice(0, 5) }
  const s3 = await shot(w, 'U31-3-walkfa-on-149-users', { x: 0, y: 0, w: 1536, h: 500 })
  row('U31-3 149\'s admin gives a foreign admin Plan; he reaches 149\'s Users', n3 === 'Saved' && r3.usersTop === 1 ? 'PASS' : 'FAIL', { lineBefore: l3, note: n3, picked: ok3pick, ...r3 }, s3)
  // 4. Hunter (a Plan holder) looks at Walkfa's line
  await signOut(w); await signIn(w, 'ad2'); await pick(w, 149); await users(w); u142 = await openFold(142)
  await tap(w, rowSel(fa, u142), 700); const l4 = await shortRead(fa)
  const s4 = await picEl(w, 'U31-4-hunter-on-walkfa-plan', `#page-admin [data-testid="acc-folds"] .acc-row[data-person="${fa}"]`, 8)
  await tap(w, '#accEdCancel', 300)
  const line4 = l4.lines.find(l => l.startsWith('149:')) || ''
  row('U31-4 a Plan holder cannot give, lower or end another\'s Plan', /plan\*\/off/.test(line4) && /none\/off/.test(line4) && /view\/off/.test(line4) ? 'PASS' : 'FAIL', l4, s4)
  // 5. an unsaved choice survives a search and a clear (Kestrel, Ranger None)
  await signOut(w); await signIn(w, 'ad9'); await users(w); u142 = await openFold(142)
  await tap(w, rowSel(PID.us, u142), 700); await tap(w, lineBtn(149, 'none'), 300)
  await retype(w, 'zzqq'); const o5 = await order(w); await retype(w, '')
  const l5 = await shortRead(PID.us)
  const s5 = await picEl(w, 'U31-5-unsaved-none-after-clear', `#page-admin [data-testid="acc-folds"] .acc-row[data-person="${PID.us}"]`, 8)
  await tap(w, '#accEdCancel', 300); await tap(w, rowSel(PID.us, u142), 600); const l5c = (await shortRead(PID.us)).lines; await tap(w, '#accEdCancel', 300)
  row('U31-5 the unsaved choice survives "zzqq" and a clear; Cancel leaves View', o5.includes('NOBODY:Nobody matches.') && l5?.lines.join() === '149:none*,view,plan/off' && l5c.join() === '149:none,view*,plan/off' ? 'PASS' : 'FAIL', { hidden: o5, afterClear: l5?.lines, afterCancel: l5c }, s5)
  // 6./7. foreign rows of a member, an admin, a master admin, a no-sign-in man; the no-sign-in sentence
  const kinds = [['member Ranger', PID.us], ['admin Walkfa', fa], ['master Saber', PID.ad], ['admin Hunter', PID.ad2]]
  const ace = await p.evaluate(u => [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] [data-unit="${u}"] .acc-row[data-person]`)].find(r => /no sign-in|^Ace/.test(r.textContent) && (r.querySelector('.acc-name')?.textContent.trim() === 'Ace'))?.dataset.person, u142)
  kinds.push(['no sign-in Ace', ace])
  const r6 = []; const pics6 = []
  for (const [k, pid] of kinds) {
    if (!pid) { r6.push({ k, found: false }); continue }
    const closed = await shortRead(pid)
    await tap(w, rowSel(pid, u142), 700); const op = await shortRead(pid)
    pics6.push(await picEl(w, 'U31-6-' + k.replace(/\s+/g, '-'), `#page-admin [data-testid="acc-folds"] .acc-row[data-person="${pid}"]`, 6))
    r6.push({ k, closedSub: closed.sub, closedDots: closed.dots, openSub: op.sub, dots: op.dots, badge: op.badge, inputs: op.inputs, buttons: op.buttons, notes: op.notes, lines: op.lines })
    await tap(w, '#accEdCancel', 300)
  }
  const ok6 = r6.every(r => r.found !== false && !/@/.test(r.closedSub + r.openSub) && r.dots === 0 && r.closedDots === 0 && r.inputs.length === 0 && !r.buttons.some(b => /Archive|Delete|Suspend|Enable|Give sign-in/.test(b)) && !/posting/i.test(r.openSub))
  row('U31-6 foreign rows: no mail, dots, posting details or whole-row actions', ok6 ? 'PASS' : 'FAIL', r6, pics6)
  row('U31-7 the no-sign-in short row\'s sentence (RECORD); Cancel closes', 'RECORD', r6.find(r => r.k === 'no sign-in Ace'), pics6[pics6.length - 1])
  // clean up: Saber deletes Walkfa on 142
  await signOut(w); await signIn(w, 'ad'); await pick(w, 142); await users(w)
  await tap(w, rowSel(fa), 700); await tap(w, '#accEdDel', 300); await tap(w, '#accEdDel', 600)
  row('U31 clean-up', 'PASS', { note: await noteNow(w) }, [])
  FACT('errs', w.errs)
  dump('u31.json')
} finally { await close(w); await closeAll() }
