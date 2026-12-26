// [MSQ-S2-U6-CARDS] his D3305 — the scenario designers' MUST cases the first walks left out (chat 260, 4 Dec 26; the coverage
// table of chat 260 named them: Astra 9, 10, 11, 13, 15; Fable 51, 52, 55, 56, 57, 59, 60). On the frozen build of the tip.
//   cd raptor-port && F_DIST=D:/wt/u6d-dist-<sha> F_BUNDLE=<index-….js> F_OUT=docs/img/handpass/2026-12-05-msq-s2-u6d/gaps-jumps F_LOG=w260-gaps-jumps.txt node scripts/handpass/n260/gaps-jumps.mjs [G1 …]
// Worlds (chat 244's, laid as saved): `cards` — Hunter on 142: People 59, Outgoing Cinch (pilot, CAT IP, no sign-in),
// Incoming Basher (WSO, CAT IW, no sign-in), "From other squadrons" one man, under "View only"; `world` — no one leaving or
// joining, "From other squadrons" empty (count 0). Every tick set by presses on the Filter panel; every jump pressed on
// the desktop's left column from another Admin page (Squadrons) unless said. EXPECTED (his D3305; the agent's reading R2,
// since ruled D3289, 4 Dec 26): a jump from another Admin page lets go of EVERY tick when the ticks hide everyone in the pressed group,
// and keeps them when anyone there still shows; on Users itself, and through the "Users" entry, nothing touches them.
// Assertions of the RIGHT behaviour — a PASS means it behaves so; re-running it is the re-walk.
import * as L from '../n244/f/f-lib.mjs'
const { say, J, sleep } = L
say('w260 gaps-jumps v1', L.DIST, L.BUNDLE)
const ONLY = process.argv.slice(2)
const want = k => !ONLY.length || ONLY.includes(k)

const filterOn = s => s.page.evaluate(() => !!document.querySelector('#accFilter.on'))
const ticksOn = s => s.page.evaluate(() => { const b = document.getElementById('accFilter'); return b ? (b.textContent || '').replace(/\s+/g, ' ').trim() : null })
const findVal = s => s.page.evaluate(() => document.getElementById('accFind')?.value ?? null)
const showing = s => s.page.evaluate(() => { const e = document.getElementById('accShowing'); return e && e.getBoundingClientRect().height > 0 ? (e.textContent || '').replace(/\s+/g, ' ').trim() : null })
/* each group's "Nobody matches." on Users, read off the screen (jumps-walk.mjs's) */
const emptied = s => s.page.evaluate(() => ({
  people: !!document.querySelector('#accList #accNoMatch'),
  outgoing: !!document.querySelector('#accOutgoing .od-gnomatch'),
  incoming: !!document.querySelector('#accIncoming .od-gnomatch'),
  others: !!document.querySelector('#accOthers .od-gnomatch'),
}))
/* the rows a group draws, by callsign, read off the screen */
/* (v2, chat 260: a row is `.acc-row[data-person]` — v1 read `[data-pid]`, which no row carries, and so read nothing) */
const rowsIn = (s, id) => s.page.evaluate(id => { const g = document.getElementById(id); if (!g) return null; return [...g.querySelectorAll('.acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.dataset.person) }, id)
async function clearTicks(s) {
  if (!(await filterOn(s))) return
  await L.pressAt(s, '#accFilter', 300); if (await L.boxOf(s, '#accFilterClear')) await L.pressAt(s, '#accFilterClear', 300); await L.pressAt(s, '#accFilter', 300)
}
/* the ticks set afresh, by presses: Filter, each tick, Filter again */
async function setTicks(s, ticks) {
  await clearTicks(s)
  await L.pressAt(s, '#accFilter', 300)
  for (const t of ticks) if (!(await L.pressAt(s, `[data-ftick="${t}"]`, 250))) { await L.pressAt(s, '#accFilter', 300); return false }
  await L.pressAt(s, '#accFilter', 400)
  await L.toTop(s)
  return true
}
const jump = async (s, k) => { const at = await L.pressAt(s, `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`, 0); await L.settle(s); await sleep(500); return at }
const colJumps = async s => (await L.jumps(s)).map(j => j.k)
const state = async s => ({ cur: await L.curPage(s), filterLit: await filterOn(s), button: await ticksOn(s), find: await findVal(s), lit: await L.lit(s), emptied: await emptied(s), showing: await showing(s) })
const row = (id, ok, saw, pics = []) => L.row(id, ok ? 'PASS' : 'FAIL', saw, pics)

/* ============================== G1 — ticks together (Astra 9, Fable 52): each alone leaves someone, together nobody */
if (want('G1')) {
  const s = await L.open('cards')
  try {
    await L.signIn(s, 'ad2'); await L.users(s)
    await setTicks(s, ['seat:Personnel']); const a = (await emptied(s)).people
    await setTicks(s, ['cat:IP']); const b = (await emptied(s)).people
    await setTicks(s, ['seat:Personnel', 'cat:IP', 'role:member']); const both = (await emptied(s)).people
    await L.shot(s, 'G1-three-ticks-on-users')
    row('G1 premise: Personnel alone and CAT IP alone each leave People someone; Personnel + IP (+ Member) leave nobody', !a && !b && both, { personnelEmpties: a, ipEmpties: b, togetherEmpties: both })
    await L.adminCat(s, 'Squadrons'); await jump(s, 'people')
    const st = await state(s); await L.shot(s, 'G1-three-ticks-people-jumped')
    row('G1 three ticks that together hide all of People → People pressed from Squadrons: EVERY tick goes (the harmless Member one too), People shows', st.cur === 'admin' && !st.filterLit && !st.emptied.people && J(st.lit) === J(['people']), st, ['G1-three-ticks-people-jumped.png'])
    /* two ticks of one kind mean either: Pilots + WSOs leave People its aircrew — the ticks stay */
    await L.users(s); await setTicks(s, ['seat:Pilots', 'seat:WSOs'])
    const pre = (await emptied(s)).people
    await L.adminCat(s, 'Squadrons'); await jump(s, 'people')
    const st2 = await state(s); await L.shot(s, 'G1-two-seats-people-jumped')
    row('G1 Pilots + WSOs (either seat) leave People its aircrew → People pressed from Squadrons: the ticks stay', !pre && st2.filterLit && !st2.emptied.people, { pre, ...st2 }, ['G1-two-seats-people-jumped.png'])
  } finally { await L.done(s) }
}

/* ============================== G2 — "From other squadrons" is judged with its "View only" (Astra 10, Fable 51) */
if (want('G2')) {
  const s = await L.open('cards')
  try {
    await L.signIn(s, 'ad2'); await L.users(s)
    /* who is under "View only": opened by its own toggle, read, folded again */
    await L.bringAndPress(s, '#accViewToggle', 500)
    const vo = await rowsIn(s, 'accViewList')
    await L.bringAndPress(s, '#accViewToggle', 500)
    say('  View only holds', J(vo))
    /* the tick that keeps him and the one that hides him, found by trying each seat on the screen */
    let keep = null, hide = null
    for (const t of ['seat:Pilots', 'seat:WSOs', 'seat:Personnel']) {
      await setTicks(s, [t]); await L.bringAndPress(s, '#accViewToggle', 500)
      const r = await rowsIn(s, 'accViewList'); await L.bringAndPress(s, '#accViewToggle', 500)
      if (r && r.length && !keep) keep = t
      if (r && !r.length && !hide) hide = t
    }
    say('  keeps', keep, 'hides', hide)
    if (!vo?.length || !keep || !hide) L.row('G2', 'NOT WALKED', { why: 'no View-only man, or no seat that keeps / hides him', vo, keep, hide })
    else {
      /* (a) the named list has nobody (all of "From other squadrons" is under View only here), the tick keeps the View-only man */
      await L.users(s); await setTicks(s, [keep])
      await L.adminCat(s, 'Squadrons'); await jump(s, 'others')
      const a = await state(s)
      const seen = await s.page.evaluate(() => { const t = document.getElementById('accViewToggle'); const l = document.getElementById('accViewList'); const r = t?.getBoundingClientRect(); return { toggle: t ? (t.textContent || '').trim() : null, toggleInView: !!r && r.top >= 0 && r.bottom <= innerHeight, listOpen: !!l && l.getBoundingClientRect().height > 0 } })
      await L.shot(s, 'G2-a-viewonly-kept-others-jumped')
      row(`G2 (a) ${keep} keeps the View-only man → "From other squadrons" pressed from Squadrons: the tick stays (he still shows there)`, a.filterLit && J(a.lit) === J(['others']), { ...a, seen }, ['G2-a-viewonly-kept-others-jumped.png'])
      L.row('G2 (a) RECORD: where the page lands — the "View only" fold and its man in sight or not (Fable 51\'s "not an empty heading with the kept man out of sight")', 'RECORD', seen, ['G2-a-viewonly-kept-others-jumped.png'])
      /* (b) a tick hiding him: nobody left in the block → the ticks go */
      await L.users(s); await setTicks(s, [hide])
      await L.adminCat(s, 'Squadrons'); await jump(s, 'others')
      const b = await state(s); await L.shot(s, 'G2-b-viewonly-hidden-others-jumped')
      row(`G2 (b) ${hide} hides the View-only man, the block's only man → "From other squadrons" pressed: the ticks go`, !b.filterLit && J(b.lit) === J(['others']), b, ['G2-b-viewonly-hidden-others-jumped.png'])
    }
  } finally { await L.done(s) }
}

/* ============================== G3 — consecutive jumps, both orders (Astra 15) */
if (want('G3')) {
  const s = await L.open('cards')
  try {
    await L.signIn(s, 'ad2'); await L.users(s)
    /* WSOs hides Cinch (all of Outgoing) and only some of People */
    await setTicks(s, ['seat:WSOs']); const pre = await emptied(s)
    row('G3 premise: WSOs empties Outgoing, not People', pre.outgoing && !pre.people, pre)
    await L.adminCat(s, 'Squadrons'); await jump(s, 'people'); const p1 = await state(s)
    await L.adminCat(s, 'Squadrons'); await jump(s, 'outgoing'); const o1 = await state(s)
    await L.shot(s, 'G3-people-then-outgoing')
    row('G3 order 1: People pressed (ticks stay), then Squadrons → Outgoing pressed (ticks go)', p1.filterLit && !o1.filterLit && J(o1.lit) === J(['outgoing']) && !o1.emptied.outgoing, { p1, o1 }, ['G3-people-then-outgoing.png'])
    await L.users(s); await setTicks(s, ['seat:WSOs'])
    await L.adminCat(s, 'Squadrons'); await jump(s, 'outgoing'); const o2 = await state(s)
    await L.adminCat(s, 'Squadrons'); await jump(s, 'people'); const p2 = await state(s)
    await L.shot(s, 'G3-outgoing-then-people')
    row('G3 order 2: Outgoing pressed (ticks go), then Squadrons → People pressed (they stay gone, not put back)', !o2.filterLit && !p2.filterLit, { o2, p2 }, ['G3-outgoing-then-people.png'])
    /* the same with Incoming: Pilots hides Basher (all of Incoming), some of People */
    await L.users(s); await setTicks(s, ['seat:Pilots']); const preI = await emptied(s)
    await L.adminCat(s, 'Squadrons'); await jump(s, 'people'); const p3 = await state(s)
    await L.adminCat(s, 'Squadrons'); await jump(s, 'incoming'); const i3 = await state(s)
    await L.adminCat(s, 'Squadrons'); await jump(s, 'people'); const p4 = await state(s)
    await L.shot(s, 'G3-incoming-chain')
    row('G3 Incoming: Pilots empties Incoming only; People (stay) → Incoming (go) → People (still gone)', preI.incoming && !preI.people && p3.filterLit && !i3.filterLit && !p4.filterLit, { preI, p3, i3, p4 }, ['G3-incoming-chain.png'])
  } finally { await L.done(s) }
}

/* ============================== G4 — back by the "Users" entry, not a jump (Fable 55); then what is left (Fable 57) */
if (want('G4')) {
  const s = await L.open('cards')
  try {
    await L.signIn(s, 'ad2'); await L.users(s)
    await setTicks(s, ['seat:WSOs'])
    await L.adminCat(s, 'Squadrons'); await L.users(s)
    const back = await state(s); await L.shot(s, 'G4-back-by-users-entry')
    row('G4 a hiding tick → Squadrons → the "Users" entry pressed (not a jump): the tick untouched, Outgoing still "Nobody matches."', back.filterLit && back.emptied.outgoing, back, ['G4-back-by-users-entry.png'])
    const undo0 = await s.page.evaluate(() => { const b = document.getElementById('undoBtn'); return b ? { disabled: b.disabled, title: b.title } : null })
    await L.adminCat(s, 'Squadrons'); await jump(s, 'outgoing')
    const gone = await state(s); await L.shot(s, 'G4-then-outgoing-jumped')
    row('G4 …then Squadrons → Outgoing pressed: the tick goes', !gone.filterLit && !gone.emptied.outgoing, gone, ['G4-then-outgoing-jumped.png'])
    /* Fable 57: (a) what is said — recorded for him */
    L.row('G4 RECORD (Fable 57 a): what the page says after the ticks went — the "Showing…" line, a passing note', 'RECORD', { showing: gone.showing, note: await L.noteNow(s) }, ['G4-then-outgoing-jumped.png'])
    /* (b) Squadrons and back by the Users entry: still gone */
    await L.adminCat(s, 'Squadrons'); await L.users(s)
    const b = await state(s)
    row('G4 (Fable 57 b) Squadrons and back by the "Users" entry: the ticks stay gone', !b.filterLit, b)
    /* (d) the top bar's Undo: never puts the ticks back, never takes back anything else */
    const undo1 = await s.page.evaluate(() => { const b = document.getElementById('undoBtn'); return b ? { disabled: b.disabled, title: b.title } : null })
    row('G4 (Fable 57 d) the ticks\' going is no Undo step: Undo is as it was before the jump', J(undo0) === J(undo1), { undo0, undo1 })
    if (undo1 && !undo1.disabled) { await L.pressAt(s, '#undoBtn', 600); L.row('G4 (Fable 57 d) Undo pressed', 'RECORD', await state(s)) }
    /* (c) a reload: recorded */
    await s.page.reload(); await s.page.waitForSelector('#luser, #page-admin', { timeout: 20000 }).catch(() => {})
    if (await L.vis(s, '#luser').count()) await L.signIn(s, 'ad2')
    await L.users(s)
    const r = await state(s); await L.shot(s, 'G4-after-reload')
    L.row('G4 RECORD (Fable 57 c): after a reload, the Filter', 'RECORD', r, ['G4-after-reload.png'])
    row('G4 (Fable 57 c) after a reload the ticks are not back', !r.filterLit, r)
  } finally { await L.done(s) }
}

/* ============================== G5 — empty groups (Astra 11, Fable 56), on the world with nobody leaving or joining */
if (want('G5')) {
  const s = await L.open('world')
  try {
    await L.signIn(s, 'ad2'); await L.users(s)
    await L.adminCat(s, 'Squadrons')
    const col = await colJumps(s)
    row('G5 with nobody leaving or joining, Squadrons\' column has no Outgoing or Incoming jump (no false destination)', !col.includes('outgoing') && !col.includes('incoming') && col.includes('people'), { col: L.jstr(await L.jumps(s)) })
    await L.users(s); await setTicks(s, ['seat:WSOs'])
    await L.adminCat(s, 'Squadrons')
    const oj = (await L.jumps(s)).find(j => j.k === 'others')
    if (!oj) L.row('G5 others', 'NOT WALKED', { why: 'no "From other squadrons" jump drawn when it is empty' })
    else {
      await jump(s, 'others'); const st = await state(s); await L.shot(s, 'G5-empty-others-jumped')
      row('G5 "From other squadrons" empty (0) → its jump pressed with a tick on: the tick stays (a group with nobody in it keeps them); Users open there', st.cur === 'admin' && st.filterLit && J(st.lit) === J(['others']), { jump: oj, ...st }, ['G5-empty-others-jumped.png'])
    }
    /* People hidden whole by ticks (Personnel + IP) → People pressed: the ticks go */
    await L.users(s); await setTicks(s, ['seat:Personnel', 'cat:IP'])
    const pre = (await emptied(s)).people
    await L.adminCat(s, 'Squadrons'); await jump(s, 'people'); const st = await state(s)
    row('G5 People hidden whole by Personnel + IP → People pressed from Squadrons: the ticks go', pre && !st.filterLit && !st.emptied.people, { pre, ...st })
  } finally { await L.done(s) }
}

/* ============================== G6 — another squadron picked, and a folded group (Fable 59 a, b) */
if (want('G6')) {
  const s = await L.open('cards')
  try {
    await L.signIn(s, 'ad2'); await L.users(s)
    /* (b) Outgoing folded by its own heading before leaving, a tick hiding it whole → its jump: the ticks go and it opens */
    await setTicks(s, ['seat:WSOs'])
    const foldBtn = '#accOutgoing .od-fold[data-group="outgoing"]'
    const exp0 = await s.page.evaluate(sel => document.querySelector(sel)?.getAttribute('aria-expanded'), foldBtn)
    if (exp0 === 'true') await L.bringAndPress(s, foldBtn, 500)
    const exp1 = await s.page.evaluate(sel => document.querySelector(sel)?.getAttribute('aria-expanded'), foldBtn)
    await L.adminCat(s, 'Squadrons'); await jump(s, 'outgoing')
    const st = await state(s)
    const exp2 = await s.page.evaluate(sel => document.querySelector(sel)?.getAttribute('aria-expanded'), foldBtn)
    const out = await rowsIn(s, 'accOutgoing')
    await L.shot(s, 'G6-b-folded-outgoing-jumped')
    row('G6 (b) Outgoing folded shut, a tick hiding it whole → its jump from Squadrons: the ticks go AND Outgoing opens on its man', exp1 === 'false' && !st.filterLit && exp2 === 'true' && (out?.length ?? 0) > 0, { exp0, exp1, exp2, out, ...st }, ['G6-b-folded-outgoing-jumped.png'])
    /* (a) ticks set on 142's Users, then 149 picked on another Admin page: the jump judges 149's group and opens 149's page */
    await L.users(s); await setTicks(s, ['seat:WSOs'])
    await L.adminCat(s, 'Squadrons')
    if (!(await L.pick(s, 149))) L.row('G6 (a)', 'NOT WALKED', { why: 'Hunter cannot pick 149 here' })
    else {
      await L.adminCat(s, 'Squadrons')
      const cj = L.jstr(await L.jumps(s))
      await jump(s, 'people')
      const a = await state(s)
      const unitNow = await s.page.evaluate(() => (document.getElementById('sqnMenuBtn')?.textContent || '').replace(/\s+/g, ' ').trim())
      await L.shot(s, 'G6-a-149-people-jumped')
      L.row('G6 (a) RECORD: 142\'s ticks, 149 picked on Squadrons, People pressed — the squadron shown and the ticks', 'RECORD', { column: cj, unitNow, ...a }, ['G6-a-149-people-jumped.png'])
      row('G6 (a) the page that opens is 149\'s, at People, the search empty', /149/.test(unitNow) && a.cur === 'admin' && a.find === '' && J(a.lit) === J(['people']), { unitNow, ...a })
    }
  } finally { await L.done(s) }
}

/* ============================== G7 — the phone (Astra 13, Fable 60 P) */
if (want('G7')) {
  const s = await L.open('cards', { scale: 3, w: 402, h: 874 })
  try {
    await L.signIn(s, 'ad2'); await L.users(s)
    await setTicks(s, ['seat:WSOs'])
    const pre = await state(s)
    const row4 = await s.page.evaluate(() => [...document.querySelectorAll('.od-jumps > button.od-jump')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump))
    const outs = []
    for (const k of row4) {
      await L.toTop(s)
      await L.pressAt(s, `.od-jumps > button.od-jump[data-jump="${k}"]`, 0); await L.settle(s); await sleep(500)
      outs.push({ k, filterLit: await filterOn(s), find: await findVal(s) })
    }
    await L.shot(s, 'G7-phone-row-pressed')
    row('G7 phone: on Users the row of jumps, each pressed with a tick hiding Outgoing whole — the tick never goes, the search untouched', pre.filterLit && row4.length >= 3 && outs.every(o => o.filterLit && o.find === pre.find), { row4, outs })
    /* (v2: Admin's ‹ back sits at the page's top on a phone — scrolled to it first, as a person would, or the press lands
       off screen and Users stays) */
    await L.toTop(s)
    await L.adminCat(s, 'Squadrons')
    const onSq = await s.page.evaluate(() => !document.getElementById('accPeopleHead') || document.getElementById('accPeopleHead').getBoundingClientRect().height < 1)
    if (!onSq) L.row('G7 phone: Squadrons', 'NOT WALKED', { why: 'Squadrons did not open on the phone' })
    const other = await s.page.evaluate(() => ({ col: [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump')].filter(b => b.getBoundingClientRect().width > 1).length, row: [...document.querySelectorAll('.od-jumps > button.od-jump')].filter(b => b.getBoundingClientRect().width > 1).length }))
    await L.shot(s, 'G7-phone-squadrons')
    row('G7 phone: another Admin page (Squadrons) shows no jumps', other.col === 0 && other.row === 0, other, ['G7-phone-squadrons.png'])
    await L.users(s)
    row('G7 phone: back by the "Users" entry — the tick still on', await filterOn(s), await state(s))
  } finally { await L.done(s) }
}

await L.closeAll(); L.dump('w260-gaps-jumps-results.json')
const pass = L.results.filter(r => r.verdict === 'PASS').length, fail = L.results.filter(r => r.verdict === 'FAIL').length
const rec = L.results.filter(r => r.verdict === 'RECORD').length
say(`\n${pass} PASS · ${fail} FAIL · ${rec} RECORD · ${L.results.length - pass - fail - rec} NOT WALKED`)
