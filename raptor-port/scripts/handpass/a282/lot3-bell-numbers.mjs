// Lot L3 — the bell's numbers with one, two and three squadrons: each line's number, the column, a named man's home
// number, the kinds of line, a pick, a tap, read against unread, Mark all read (his D2624, D2638, D2652 N1, D2730 Q1/Q4,
// D2202, D2198; reading (h)). Chat A282's FULL check, 5 Dec 26. Scenarios C26–C40 of
// `docs/superpowers/briefs/2026-12-05-msq-b1-rest-282-scenarios-combined.md`. Assertions of the RIGHT behaviour.
//   cd raptor-port && node scripts/handpass/a282/lot3-bell-numbers.mjs --out <folder> [--base …] [--dist …] [--only …]
// ONE world, built in order through the app's own controls (each step's note or effect asserted before it is relied on);
// --only filters the CHECKS, never the world's steps. Desktop 1536x864 Chromium.
// KNOWN before the dry run (the host's fix round, before the real walk): C34's grey "149" after the name, for a man
// WITH a Show row and one squadron switched on, is EXPECTED to FAIL on the dry-run build (72408e166).
import * as L from './a282-lib.mjs'
const { say, row, check, J, sleep } = L
L.lot('L3-bell-numbers', 'a282 lot3-bell-numbers v4')

const p = await L.profile()
const s = await L.win(p)
const ISO = '2026-12-09'
const ACCOUNT = /full access to|Made an admin|Made a member|Given View of|View of \d+ ended|Plan of \d+ ended: |master admin/
const isAccount = (l, me) => l.name?.t === me && ACCOUNT.test(l.words) // his own account's line (D2319)
/* the rules every numbered list must keep, asserted over what the list holds (its size first — walk-scripts.md §4) */
function numberedRules(b, me) {
  const lines = b?.lines || []
  const sq = lines.filter(l => !isAccount(l, me))
  const lefts = [...new Set(lines.map(l => l.name?.left))]
  const widths = [...new Set(lines.filter(l => l.num).map(l => l.num.w))]
  const showColour = Object.fromEntries((b?.show || []).map(x => [x.t, x.color]))
  return {
    n: lines.length, nSq: sq.length,
    everySqNumbered: sq.every(l => !!l.num),
    numberColoursStart: sq.filter(l => l.num).every(l => !L.START[l.num.t] || l.num.color === L.START[l.num.t]),
    numberMatchesButton: sq.filter(l => l.num).every(l => !showColour[l.num.t] || showColour[l.num.t] === l.num.color),
    accountUnnumbered: lines.filter(l => isAccount(l, me)).every(l => !l.num && !l.after),
    oneNameEdge: lefts.length === 1, lefts,
    oneBoxWidth: widths.length <= 1, widths,
    dotsBlue: lines.filter(l => l.unread).every(l => l.dot?.bg === L.ACCENT_DOT),
  }
}
const summary = b => b ? { show: b.show.map(x => `${x.t}${x.on ? '*' : ''}:${x.color}`), lines: b.lines.map(l => `${l.num ? '[' + l.num.t + ']' : '[ ]'} ${l.words}${l.after ? ' {after ' + l.after.t + ' ' + l.after.color + '}' : ''} ${l.unread ? 'U' : 'r'}`) } : null
async function openRead(s, name) { await L.bellOpen(s, name); const b = await L.bellRead(s); if (name) await L.shot(s, name + '-list', '[data-testid="bell-list"]'); return b }

/* ------------------------------------------------ the world, step 1–2: Hunter given Plan of 149 by Saber; inputs */
await L.signIn(s, 'ad', 'a')
const w1 = await L.setAccess(s, 'Hunter', '149', 'plan')
check('world: Saber gives Hunter Plan of 149 (note)', w1?.length > 0, { w1 })
/* (v2: each input on a day of its own — the dry run's first try opened the input already on the day and changed it;
   the 149 inputs filed by Saber with 149 picked, so the man named is told — a man is not told of his own filing) */
const inp142 = await L.fileInput(s, '2026-12-08', 'prowler', 'Training')   // a 142 input naming Hunter (Saber files it)
await L.pick(s, 149); await L.go(s, 'inputs')
await L.press(s, '[data-icday="2026-12-10"]', null, 600); await L.press(s, '#icPopAdd', null, 600)
const opts149 = await L.personOptions(s); if (await L.shown(s, '#inpEditCancel')) await L.press(s, '#inpEditCancel', null, 400)
say('  149\'s input form offers', opts149.length, 'people; Ranger?', opts149.includes('bane'), 'Hunter?', opts149.includes('prowler'))
const inpR149 = opts149.includes('bane') ? await L.fileInput(s, '2026-12-10', 'bane', 'Meeting') : false
const inpH149 = opts149.includes('prowler') ? await L.fileInput(s, '2026-12-11', 'prowler', 'Meeting') : false
const pickedWhenFiled = await L.pickedNum(s)
await L.pick(s, 142)
await L.as(s, 'ad2')
const inpR = await L.fileInput(s, ISO, 'bane', 'Training')        // a 142 input naming Ranger (Hunter files it)
row('world RECORD: what each input door said, and whether 149\'s form offers a 142 man (Ranger, Hunter)', 'RECORD', { inp142, inpR, opts149has: { bane: opts149.includes('bane'), prowler: opts149.includes('prowler') }, inpR149, inpH149, pickedWhenFiled })

/* ============================== C26 (F17 = A18): an admin of ONE squadron (Kestrel) — the bell as it was */
if (L.want('C26')) {
  await L.as(s, 'ad9'); const b = await openRead(s, 'C26-kestrel-bell')
  const l = L.lineWith(b, /Given Plan of 149/)
  check('C26 Kestrel: a line "Hunter <day> / Given Plan of 149 · Saber"; no Show row, no number, no column', !!l && !b.showRow && b.lines.every(x => !x.num && !x.col), summary(b), ['C26-kestrel-bell-list.png'])
  row('C26 RECORD (reading (h), the reading\'s case — shown to him; the other side C32): does "142" stand after Hunter on a bell with no Show row (D2638 names Hunter\'s home number; the page\'s "Not drawn": one squadron shown, no numbers)', 'RECORD', { after: l?.after ?? null, words: l?.words }, ['C26-kestrel-bell-list.png'])
  if (l) {
    await L.lineTap(s, /Given Plan of 149/, 'C26-tap-plan-line')
    const w = await L.where(s)
    const hunterRow = await s.page.evaluate(() => { const r = document.querySelector('.acc-row[data-person="prowler"]'); if (!r) return null; const b = r.getBoundingClientRect(); return { top: Math.round(b.top), inView: b.top >= 0 && b.bottom <= innerHeight, open: !!r.querySelector('[data-testid="acc-sq"]'), lit: r.className } })
    check('C26 the tap opens 149\'s Admin → Users at Hunter\'s row, in sight before anything is pressed (D2730 Q4)', w.page === 'admin' && !!hunterRow?.inView, { w, hunterRow }, ['C26-tap-plan-line-0.png', 'C26-tap-plan-line.png'])
  }
}

/* ============================== C27 (F18 = A19): a member (Ranger) — no Show row, no colour; the grey mark of another squadron */
if (L.want('C27')) {
  await L.as(s, 'us'); const b = await openRead(s, 'C27-ranger-bell')
  const home = b?.lines.filter(l => !/149/.test(l.after?.t || '')) || []
  check('C27 Ranger (member): no Show row; his 142 line wears no number and no colour (D2624 one squadron: no numbers)', b && !b.showRow && home.length >= 1 && home.every(l => !l.num && !l.col), summary(b), ['C27-ranger-bell-list.png'])
  const l149 = b?.lines.find(l => l.after?.t === '149')
  if (inpR149 === false) row('C27 a 149 input naming Ranger', 'NOT WALKED', { why: '149\'s New input form does not offer a 142 man — the case cannot be made on screen (RECORD for him)' })
  else globalThis.C27pending = { l149, lines: summary(b) } // judged after C28 proves which squadron that input is (v3)
  check('C27 the unread dot is the app\'s blue', (b?.lines || []).filter(l => l.unread).every(l => l.dot?.bg === L.ACCENT_DOT), { dots: b?.lines.map(l => l.dot) })
}

/* ------------------------------------------------ the world, step 3: Kite, a 142 admin, given Plan of 149 by Saber (a 149 line about another man) */
await L.as(s, 'ad', 'a')
await L.addPerson(s, { cs: 'Kite', ini: 'KT', seat: 'FCP', signin: 'kite@mail', role: 'admin' })
const kite = await L.setAccess(s, 'Kite', '149', 'plan')
check('world: Saber gives Kite (a 142 admin) Plan of 149 (note)', kite?.length > 0, { kite })

/* ============================== C28 (F19): Hunter, two squadrons switched on — numbers, colours, the column */
if (L.want('C28') || L.want('C34')) {
  await L.as(s, 'ad2'); const b = await openRead(s, 'C28-hunter-two-on')
  const R = numberedRules(b, 'Hunter')
  check('C28 Hunter\'s foot: "Show 142 149", both switched on (D2202; D2730 Q1)', J(b?.show.map(x => x.t)) === J(['142', '149']) && b.show.every(x => x.on), summary(b), ['C28-hunter-two-on-list.png'])
  check('C28 premise: his list holds a 142 line and a 149 line that are not about his account', b?.lines.some(l => l.num?.t === '142') && b.lines.some(l => l.num?.t === '149'), summary(b))
  check('C28 every line not about his account starts with its squadron\'s number (D2624); his account\'s lines none, their names in the one column (D2319)', R.nSq > 0 && R.everySqNumbered && R.accountUnnumbered && R.oneNameEdge, R, ['C28-hunter-two-on-list.png'])
  check('C28 each number PAINTED in its squadron\'s colour — 142 orange, 149 gold — the same as its Show button (D2638; the drawing\'s values)', R.numberColoursStart && R.numberMatchesButton, { R, show: b?.show }, ['C28-hunter-two-on-list.png'])
  check('C28 the unread dot the app\'s blue on every line (D2638)', R.dotsBlue, { dots: b?.lines.map(l => l.dot?.bg) })
  /* C34 (F27 = A19): a line about him from a squadron switched OFF — the KNOWN fix (i) */
  if (L.want('C34')) {
    await L.showPress(s, '149', 'C34-hunter-149-off'); const b2 = await L.bellRead(s); await L.shot(s, 'C34-hunter-149-off-list', '[data-testid="bell-list"]')
    const mine149 = b2?.lines.find(l => /Meeting/.test(l.words))
    /* (v3: the premise proved first — the dry run showed an input filed with 149 picked is the MAN's squadron's (142):
       its line wore [142] with two on. Only a line that wears [149] with two on is the case the fix names.) */
    const meetingNum = b?.lines.find(l => /Meeting/.test(l.words))?.num?.t ?? null
    globalThis.meetingNum = meetingNum
    if (inpH149 === false || meetingNum !== '149') row('C34 a 149 line about Hunter (the fix (i) case)', 'NOT WALKED', { why: inpH149 === false ? '149\'s New input form does not offer Hunter' : `the input filed with 149 picked is not a 149 line — with two on it wears [${meetingNum}]: the Inputs page files a man\'s input on his own squadron. Host: the door the fix names (a 149 line about a 142 man) is to be found and walked by hand`, meetingNum })
    else {
      check('C34 a 149 line about him stays listed with 149 switched off (the Show switch is "never of a line about him" — BL0\'s pin)', !!mine149, summary(b2), ['C34-hunter-149-off-list.png'])
      check('C34 (KNOWN — expected to FAIL on the dry-run build) with one squadron on, the 149 line about him keeps today\'s GREY "149" after its name, as before tonight\'s build and as for Ranger (D2202 "each line shows which squadron it is from")', !!mine149?.after && mine149.after.t === '149' && !Object.values(L.START).includes(mine149.after.color), { mine149 }, ['C34-hunter-149-off-list.png'])
    }
    await L.showPress(s, '149')
  }
  await L.bellClose(s)
}
if (globalThis.C27pending) {
  const { l149 } = globalThis.C27pending
  if (globalThis.meetingNum !== '149') row('C27 a 149 line about Ranger (the grey mark of another squadron)', 'NOT WALKED', { why: `an input filed with 149 picked is the man's own squadron's (on Hunter's two-on bell it wore [${globalThis.meetingNum}]) — no 149 line about a 142 member is made by this door; host: walk the grey mark by hand through a door that makes one`, ...globalThis.C27pending })
  else check('C27 the 149 line wears the GREY "149" after its name, never coloured (D2202 "each line shows which squadron it is from"; as today)', !!l149 && !Object.values(L.START).includes(l149.after.color), globalThis.C27pending, ['C27-ranger-bell-list.png'])
}

/* ------------------------------------------------ the world, step 4: Hunter gives Kestrel Plan of 142 (a 142 line); C38's gain */
await L.pick(s, 149)
const k142 = await L.setAccess(s, 'Kestrel', '142', 'plan')
check('world: Hunter gives Kestrel Plan of 142 (note)', k142?.length > 0, { k142 })
await L.pick(s, 142)

/* ============================== C38 (F34): a Plan given and ended — Kestrel's bell gains and loses its Show row */
if (L.want('C38')) {
  await L.as(s, 'ad9'); const g = await openRead(s, 'C38-kestrel-given-142')
  const own = L.lineWith(g, /Given Plan of 142: full access/)
  check('C38 given: a Show row "149 142" (home first), 142 ON by default (D2202), numbers on his squadron lines, his "Given Plan of 142…" line unnumbered', J(g?.show.map(x => [x.t, x.on])) === J([['149', true], ['142', true]]) && !!own && !own.num, summary(g), ['C38-kestrel-given-142-list.png'])
  await L.bellClose(s)
  await L.as(s, 'ad2'); await L.pick(s, 149); await L.setAccess(s, 'Kestrel', '142', 'none'); await L.pick(s, 142)
  await L.as(s, 'ad9'); const e = await openRead(s, 'C38-kestrel-ended-142')
  const ended = L.lineWith(e, /Plan of 142 ended/)
  check('C38 ended: the Show row gone, no numbers; his own "Plan of 142 ended · Hunter" line there, unnumbered', !e?.showRow && !!ended && e.lines.every(l => !l.num), summary(e), ['C38-kestrel-ended-142-list.png'])
  await L.bellClose(s)
  await L.as(s, 'ad2'); await L.pick(s, 149); await L.setAccess(s, 'Kestrel', '142', 'plan'); await L.pick(s, 142)
}

/* ------------------------------------------------ the world, step 5: 150 made; Mako; Hunter View of 150; Mako gives Hunter Plan of 150 */
await L.as(s, 'ad', 'a')
const n150 = await L.newSquadron(s, 150, 'Kestrel · 149')
await L.pick(s, 150); const mk = await L.addPerson(s, { cs: 'Mako', ini: 'MK', seat: 'FCP', signin: 'mako', role: 'admin' })
await L.pick(s, 142); const hv = await L.setAccess(s, 'Hunter', '150', 'view')
await L.as(s, 'mako', 'x'); const hp = await L.setAccess(s, 'Hunter', '150', 'plan')
row('world RECORD: 150 made (first admin Kestrel), Mako added as its admin, Hunter View then Plan of 150 by Mako', 'RECORD', { n150, mk, hv, hp })
/* Kestrel ends Kite's Plan of 149 — "Plan of 149 ended · Kestrel" (C32's second line) */
/* (v4: and gives it again — the dry run showed Saber is not told of his own grant, so the "Given" line on his bell is Kestrel's) */
await L.as(s, 'ad9'); const ke = await L.setAccess(s, 'Kite', '149', 'none'); const kg = await L.setAccess(s, 'Kite', '149', 'plan')
check('world: Kestrel ends Kite\'s Plan of 149, then gives it again (notes)', ke?.length > 0 && kg?.length > 0, { ke, kg })

/* ============================== C29 (F20 = A15/A16): Saber one → two → three switched on, and back */
let three = null
if (L.want('C29') || L.want('C30') || L.want('C31') || L.want('C32') || L.want('C36') || L.want('C37')) {
  await L.as(s, 'ad', 'a'); const u0 = await L.undoTitle(s)
  const st = await openRead(s, 'C29-saber-start')
  check('C29 start: 142 on, 149 and 150 off (D2198); no number, no column on any line (D2624 "with one squadron shown, no numbers, as today")', J(st?.show.map(x => [x.t, x.on])) === J([['142', true], ['149', false], ['150', false]]) && st.lines.every(l => !l.num && !l.col), summary(st), ['C29-saber-start-list.png'])
  row('C29 RECORD (one on: the step-0 read said "142 stays orange", the contract says no colour anywhere — the reading\'s case, shown to him): 142\'s button with one on', 'RECORD', { b142: st?.show[0] })
  await L.showPress(s, '149', 'C29-149-on'); const two = await L.bellRead(s)
  const R2 = numberedRules(two, 'Saber')
  check('C29 149 on: its lines appear at once and EVERY line now wears its number, 142\'s too (D2624); coloured as its button', two.lines.some(l => l.num?.t === '149') && R2.everySqNumbered && R2.numberColoursStart && R2.numberMatchesButton && R2.oneNameEdge, { R2, ...summary(two) }, ['C29-149-on.png'])
  await L.showPress(s, '150', 'C29-150-on'); three = await L.bellRead(s); await L.shot(s, 'C29-three-on-list', '[data-testid="bell-list"]')
  const R3 = numberedRules(three, 'Saber'), cols = three.show.map(x => x.color)
  check('C29 150 on: three numbers, three colours, no two alike (D2652 N2) — 150 blue', new Set(cols).size === 3 && three.show.find(x => x.t === '150')?.color === L.START['150'] && R3.everySqNumbered && R3.numberColoursStart && R3.oneNameEdge && R3.oneBoxWidth, { R3, ...summary(three) }, ['C29-three-on-list.png'])
  await L.showPress(s, '149', 'C29-149-off'); const off149 = await L.bellRead(s)
  check('C29 149 off (two still on): 149\'s lines leave, the rest keep their numbers', !off149.lines.some(l => l.num?.t === '149') && numberedRules(off149, 'Saber').everySqNumbered, summary(off149), ['C29-149-off.png'])
  row('C29 RECORD (reading (g), shown to him: step-0 question 4 — A grey as today, B dimmed in its colour): 149\'s OFF button', 'RECORD', { b149: off149.show.find(x => x.t === '149') }, ['C29-149-off.png'])
  await L.showPress(s, '150', 'C29-150-off'); const one = await L.bellRead(s)
  check('C29 back to one on: no numbers, no column', one.lines.every(l => !l.num && !l.col), summary(one), ['C29-150-off.png'])
  row('C29 RECORD (reading (h), the reading\'s case — both pictures to him): 142\'s button with one on again — orange (step-0 Q4) or the app\'s cyan (the contract)', 'RECORD', { b142: one.show.find(x => x.t === '142') }, ['C29-150-off.png'])
  await L.showPress(s, '142', 'C29-all-off'); const none = await L.bellRead(s)
  row('C29 RECORD: all off — the list (lines about himself must stay, as today), the foot, the bell\'s light', 'RECORD', { ...summary(none), lit: await L.bellLit(s), empty: none.empty }, ['C29-all-off.png'])
  await L.showSet(s, { '142': true, '149': true, '150': true })
  const u1 = await L.undoTitle(s)
  check('C29 none of the presses is an Undo step: Undo\'s tooltip as before (BL0\'s pin; D2731 Q3d)', J(u0) === J(u1), { u0, u1 })
  await L.bellClose(s)
}

/* ============================== C30 (F21): a squadron picked at the top bar changes nothing on the bell */
if (L.want('C30') && three) {
  const take = b => J(b.lines.map(l => [l.words, l.num?.t, l.num?.color, l.after?.t, l.unread, l.name?.left])) + J(b.show.map(x => [x.t, x.on, x.color])) + (b.more || '')
  const at = {}
  for (const n of ['142', '149', '150', '142']) { await L.pick(s, n); const b = await openRead(s, `C30-picked-${n}`); at[n] = take(b); await L.bellClose(s) }
  check('C30 the bell the same at each pick — the same lines, order, numbers, colours, dots, Show order and "↓ N more"; the Show row never re-orders to the pick (D2624 "whichever squadron is picked"; D2730 Q1)', new Set(Object.values(at)).size === 1, { differ: new Set(Object.values(at)).size }, ['C30-picked-149-list.png', 'C30-picked-150-list.png'])
}

/* ============================== C32 (F23 = A27): a named man's home number */
if (L.want('C32') && three) {
  await L.pick(s, 142); const b = await openRead(s, 'C32-home-numbers')
  const g = L.lineWith(b, /^Kite \/.*Given Plan of 149/) || L.lineWith(b, /Kite.*Given Plan of 149/), e = L.lineWith(b, /Kite.*Plan of 149 ended/), h150 = L.lineWith(b, /Hunter.*Given Plan of 150/)
  check('C32 "[149] Kite [142] … Given Plan of 149" — the first box 149\'s gold, the box after the name 142\'s orange (D2638 "Hunter\'s home number after his name wears 142\'s colour too"; D2652 N1)', g?.num?.t === '149' && g.num.color === L.START['149'] && g.after?.t === '142' && g.after.color === L.START['142'], { g }, ['C32-home-numbers-list.png'])
  check('C32 the ended line reads the same way: [149] Kite [142] … Plan of 149 ended · Kestrel', e?.num?.t === '149' && e.after?.t === '142' && e.after.color === L.START['142'], { e })
  check('C32 a 150 line about Hunter: [150] Hunter [142], 150 blue', h150?.num?.t === '150' && h150.num.color === L.START['150'] && h150.after?.t === '142', { h150 })
  const nameThenAfter = [g, e, h150].filter(Boolean).every(l => l.after.left > l.name.left)
  check('C32 the home number stands AFTER the name; the words under it carry no number of their own', nameThenAfter, { g, h150 })
  await L.bellClose(s)
}

/* ============================== C36 (F31 = A27 tap): a tap on a line with numbers showing */
if (L.want('C36') && three) {
  await L.pick(s, 142); const before = await openRead(s, null)
  await L.lineTap(s, /Kite.*Given Plan of 149/, 'C36-tap-149-plan-line')
  const w = await L.where(s)
  const kiteRow = await s.page.evaluate(() => { const r = [...document.querySelectorAll('.acc-row[data-person]')].find(r => /^Kite/.test(r.textContent.trim())); if (!r) return null; const b = r.getBoundingClientRect(); return { inView: b.top >= 0 && b.bottom <= innerHeight } })
  check('C36 the 149 Plan line enters 149 and opens its Admin → Users at the man\'s row, in sight (D2730 Q4)', w.page === 'admin' && w.picked === '149' && !!kiteRow?.inView, { w, kiteRow }, ['C36-tap-149-plan-line-0.png', 'C36-tap-149-plan-line.png'])
  const after = await openRead(s, 'C36-reopened-after-tap')
  const t = b => J(b.lines.map(l => [l.words, l.num?.t, l.num?.color]))
  check('C36 the bell reopened after the tap into 149: the same numbers and colours as before (C30)', t(before) === t(after), { before: summary(before), after: summary(after) }, ['C36-reopened-after-tap-list.png'])
  await L.bellClose(s); await L.pick(s, 142)
}

/* ============================== C31 (F22 = A21): read against unread */
if (L.want('C31') && three) {
  const b0 = await openRead(s, null)
  const target = b0.lines.find(l => l.num && l.unread)
  if (!target) row('C31', 'NOT WALKED', { why: 'no unread numbered line left' })
  else {
    await L.press(s, `[data-testid="${target.id}"]`, 'C31-tap-numbered-line', 700); await L.bellClose(s); await L.pick(s, 142)
    const b1 = await openRead(s, 'C31-read-line')
    const r = b1.lines.find(l => l.id === target.id)
    check('C31 a read line keeps its number AND its colour; only the dot and the unread look go (the page: "Once read: each number keeps its colour"; D2638)', r && !r.unread && r.num?.t === target.num.t && r.num.color === target.num.color, { target, r }, ['C31-read-line-list.png'])
    if (b1.markAll) await L.press(s, '[data-testid="bell-markall"]', 'C31-mark-all-read', 600)
    const b2 = await L.bellRead(s), lit = await L.bellLit(s)
    check('C31 Mark all read: the bell\'s button dark, "Mark all read" leaves the foot, the Show row stays, every number keeps its colour', lit === false && !b2.markAll && !!b2.showRow && numberedRules(b2, 'Saber').numberColoursStart, { lit, ...summary(b2) }, ['C31-mark-all-read.png'])
    await L.bellClose(s)
  }
}

/* ============================== C37 (F33 = A21): Mark all read, the bell's light and the Show switch together */
if (L.want('C37') && three) {
  /* fresh unread lines of 142 and 149: Kestrel gives Kite Plan of 149 again; Hunter gives Kite View of 150 → no; Hunter ends and gives Kestrel Plan of 142 */
  await L.as(s, 'ad9'); await L.setAccess(s, 'Kite', '149', 'none'); await L.setAccess(s, 'Kite', '149', 'plan')
  await L.as(s, 'ad2'); await L.pick(s, 149); await L.setAccess(s, 'Kestrel', '142', 'none'); await L.setAccess(s, 'Kestrel', '142', 'plan'); await L.pick(s, 142)
  /* (v4: the 149 lines unread NOW, read with 149 on — the ones that must still be unread after; older 149 lines read in C31 stay read) */
  await L.as(s, 'ad', 'a'); await L.bellOpen(s); await L.showSet(s, { '142': true, '149': true, '150': true })
  const pre = await L.bellRead(s); const U = pre.lines.filter(l => l.num?.t === '149' && l.unread).map(l => l.id)
  await L.showSet(s, { '149': false })
  const b0 = await L.bellRead(s)
  await L.press(s, '[data-testid="bell-markall"]', 'C37-mark-all-149-off', 600)
  const lit0 = await L.bellLit(s)
  await L.showPress(s, '149', 'C37-149-on-after-mark'); const b1 = await L.bellRead(s); const lit1 = await L.bellLit(s)
  const u149 = b1.lines.filter(l => U.includes(l.id))
  check('C37 with 149 off, Mark all read leaves its lines alone: switched on, the 149 lines unread before are there STILL unread and the bell lights (BL0\'s pins; the contract)', lit0 === false && U.length > 0 && u149.length === U.length && u149.every(l => l.unread) && lit1 === true, { U, lit0, lit1, before: summary(b0), after: summary(b1) }, ['C37-mark-all-149-off.png', 'C37-149-on-after-mark.png'])
  await L.showPress(s, '149', 'C37-149-off-again'); const lit2 = await L.bellLit(s)
  check('C37 off again: the bell goes dark', lit2 === false, { lit2 }, ['C37-149-off-again.png'])
  await L.showSet(s, { '149': true }); await L.bellClose(s)
}

/* ============================== C33 (F24 = A17): the Show row's order where home is not the lowest number */
if (L.want('C33')) {
  await L.as(s, 'ad', 'a'); await L.pick(s, 150); await L.setAccess(s, 'Mako', '142', 'plan'); await L.setAccess(s, 'Mako', '149', 'plan'); await L.pick(s, 142)
  await L.as(s, 'ad9'); const k = await openRead(s, 'C33-kestrel-order'); await L.bellClose(s); const km = await L.menuOrder(s)
  await L.as(s, 'mako', 'x'); const m = await openRead(s, 'C33-mako-order'); await L.bellClose(s); const mm = await L.menuOrder(s)
  const ko = k?.show.map(x => x.t), mo = m?.show.map(x => x.t)
  check('C33 Kestrel\'s foot "Show 149 142 150", Mako\'s "Show 150 142 149" — home first, then by number (D2730 Q1 "one order everywhere")', J(ko) === J(['149', '142', '150']) && J(mo) === J(['150', '142', '149']), { ko, mo })
  check('C33 two places that agree: the Schedules menu reads the same order for each', J(km) === J(ko) && J(mm) === J(mo), { km, ko, mm, mo })
  const col = b => Object.fromEntries((b?.show || []).filter(x => x.on).map(x => [x.t, x.color]))
  check('C33 a colour belongs to the squadron, not the button\'s place: 149 gold and 142 orange on Kestrel\'s and Mako\'s bells (D2731 Q3 "one starting colour on every screen")', [col(k), col(m)].every(c => Object.entries(c).every(([t, v]) => !L.START[t] || L.START[t] === v)), { k: col(k), m: col(m) }, ['C33-kestrel-order-list.png', 'C33-mako-order-list.png'])
}

/* ============================== C40 (F42 iii = A22, SHOULD): the member view with two squadrons on */
if (L.want('C40')) {
  await L.as(s, 'ad2'); const a = await openRead(s, 'C40-admin-view'); await L.bellClose(s)
  /* (v2: the name badge "Hunter · Admin" may switch at once, or open a menu with "Switch to the member view") */
  await L.press(s, '#roleBadge', 'C40-badge-pressed', 600)
  const badge1 = await s.page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim())
  const menuItem = () => s.page.evaluate(re => { const b = [...document.querySelectorAll('button, [role="menuitem"], a')].find(b => new RegExp(re, 'i').test(b.textContent) && b.getBoundingClientRect().width > 1 && b.id !== 'roleBadge'); if (!b) return false; document.querySelectorAll('[data-a282mv]').forEach(e => e.removeAttribute('data-a282mv')); b.setAttribute('data-a282mv', '1'); return true }, 'member view')
  const sw = /Member/i.test(badge1 || '') ? 'direct' : await menuItem()
  if (!sw) row('C40', 'NOT WALKED', { why: 'no "Switch to the member view" found', badge1 })
  else {
    if (sw !== 'direct') await L.press(s, '[data-a282mv="1"]', 'C40-switch-member', 800)
    const m = await openRead(s, 'C40-member-view'); await L.bellClose(s)
    row('C40 RECORD: the member view — the Show row, the numbers and which lines remain (admin lines hide in the member view today)', 'RECORD', { admin: summary(a), member: summary(m) }, ['C40-member-view-list.png'])
    await L.press(s, '#roleBadge', null, 500)
    const badge2 = await s.page.evaluate(() => document.getElementById('roleBadge')?.textContent.trim())
    const back = /Admin/i.test(badge2 || '') ? 'direct' : await s.page.evaluate(() => { const b = [...document.querySelectorAll('button, [role="menuitem"], a')].find(b => /admin view/i.test(b.textContent) && b.getBoundingClientRect().width > 1 && b.id !== 'roleBadge'); if (!b) return false; b.setAttribute('data-a282av', '1'); return true })
    if (!back) row('C40 back to the admin view', 'NOT WALKED', { badge2 })
    if (back) { if (back !== 'direct') await L.press(s, '[data-a282av="1"]', null, 800); const a2 = await openRead(s, 'C40-back-admin'); await L.bellClose(s); check('C40 back to the admin view: the list exactly as before', J(summary(a)) === J(summary(a2)), { a: summary(a), a2: summary(a2) }) }
  }
}

await L.finish()
