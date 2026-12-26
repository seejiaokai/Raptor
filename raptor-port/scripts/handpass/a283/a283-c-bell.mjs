// a283-c-bell v1 (walker C, chat A283, 5 Dec 26) — Group 5, W33: what must not move in the bell's approved look under BL3
// and BL4 (his D3327, D3326; A-S37, A-S38). Run TWICE through the same doors on the same laid world: on this build, and
// with `--dist D:/wt/a282-dist-7897f97c8` (the build before BL3 / BL4 — the approved look as it was); the two runs'
// `look-*.json` readings are compared by a283-c-bell-compare.mjs.
//  - the lines, made through the app's own doors: Ranger (142's member) files his own Training; Osprey (149's member) his
//    own Meeting; a stranger asks for access to 150; Kestrel gives Merlin (149, no sign-in) a sign-in as an Admin, then
//    Undo and Redo of it; Kestrel makes Osprey an admin by his Role box.
//  - Saber's bell, desktop then phone: Show three on, two on (150 off), one on (142 alone), each reopened; read measured.
//  - Merlin's and Osprey's bells (the admin lines; one line after Undo + Redo); Ranger's bell (a member's number grey).
//   cd raptor-port && node scripts/handpass/a283/a283-c-bell.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c [--dist …]
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import * as L from './a283-c-lib.mjs'
const { say, row, check, J, sleep } = L
const OLD = /a282-dist/.test(L.DIST)
const LOT = OLD ? 'bell-before' : 'bell'
L.lot(LOT, 'a283-c-bell v3')
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/215878684019/scratchpad/walk-c/'
const WORLD = JSON.parse(readFileSync(SCR + 'world.json', 'utf8'))
const LOOK = {}
const keep = (k, v) => { LOOK[k] = v; writeFileSync(SCR + `look-${LOT}.json`, JSON.stringify(LOOK, null, 1)) }
const shape = b => b ? { show: b.show.map(x => ({ t: x.t, on: x.on, color: x.color, bg: x.bg, border: x.border })), showRow: !!b.showRow,
  lines: b.lines.map(l => ({ words: l.words.replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ \w+/g, '<day>'), num: l.num ? { t: l.num.t, color: l.num.color, w: l.num.w } : null, after: l.after ? { t: l.after.t, color: l.after.color } : null, col: !!l.col, unread: l.unread })) } : null
/* a member files his own input: the day pressed, + Input, the person box set to him by his callsign, a type, Add */
async function fileOwn(s, iso, cs, type, name) {
  await L.go(s, 'inputs')
  if (!(await L.shown(s, `[data-icday="${iso}"]`))) { say('  fileOwn: day not on screen', iso); return null }
  await L.press(s, `[data-icday="${iso}"]`, null, 600); await L.press(s, '#icPopAdd', null, 700)
  /* (v2: a member's form has no person box — "Person Ranger" stands fixed; the box is set only where it is drawn) */
  if (await L.shown(s, '#inpEditPerson')) {
    const id = await s.page.evaluate(cs => { const o = [...document.querySelectorAll('#inpEditPerson option')].find(o => o.textContent.trim().startsWith(cs)); return o ? o.value : null }, cs)
    if (!id) { say('  fileOwn: not offered', cs); if (await L.shown(s, '#inpEditCancel')) await L.press(s, '#inpEditCancel', null, 400); return null }
    await L.selectIn(s, '#inpEditPerson', id)
  }
  await L.selectIn(s, '#inpEditType', type)
  const m = await L.notesMark(s); await L.press(s, '#inpEditSave', name, 900)
  const n = await L.notesSince(s, m)
  if (await L.shown(s, '.floatwin.inpedwin .win-x')) await L.press(s, '.floatwin.inpedwin .win-x', null, 400)
  return n
}
async function openRead(s, name) { await L.bellClose(s); await L.bellOpen(s, name); const b = await L.bellRead(s); const pic = name ? await L.shot(s, name + '-list', '[data-testid="bell-list"]') : null; return { b, pic } }

/* ------------------------------------------------ the lines */
const p = await L.profile({ state: WORLD }); const s = await L.win(p)
await L.signIn(s, 'ad'); const menu = await L.menuOrder(s)
check(`world laid (${OLD ? 'before' : 'this build'}): 150 in Saber's Schedules menu`, menu.includes('150'), { menu })
await L.as(s, 'us'); const fR = await fileOwn(s, '2026-12-09', 'Ranger', 'Training', 'mk-ranger-own-input')
await L.as(s, 'us9'); const fO = await fileOwn(s, '2026-12-10', 'Osprey', 'Meeting', 'mk-osprey-own-input')
await L.signOut(s)
const req = await L.requestAccess(s, 'newbie@mail', '150', 'Newbie', 'NB', 'RCP', 'mk-request-150')
await L.leavePass(s)
/* (v2: a waiting request makes a press on Saber's bell go straight to it — the approved door — so Saber gives access
   first, on 150's Users, and the bell then opens its list) */
await L.signIn(s, 'ad'); await L.pick(s, 150)
const apv = await L.approve(s, 'newbie@mail', { mode: 'new', role: 'main', name: 'mk-approve-newbie-150' })
await L.pick(s, 142); await L.signOut(s)
await L.signIn(s, 'ad9')
const gM = await L.giveSignIn(s, 'Merlin', 'merlin@mail', 'admin', 'mk-merlin-signin')
const u0 = await L.undoTitle(s); await L.undo(s, 'mk-merlin-undo'); const r0 = await L.redoTitle(s); await L.redo(s, 'mk-merlin-redo'); const u1 = await L.undoTitle(s)
const rO = await L.setRole(s, 'Osprey', 'admin', 'mk-osprey-admin')
/* (v3: the first run's Saber bell was empty — a master admin is told when ANOTHER admin changes a man's rights (a282's
   C32 world): Kestrel ends and gives back Hunter's Plan of 149 (149 lines), gives him Plan of 150 (a 150 line); Hunter
   gives Kestrel Plan of 142 (a 142 line); and a 149 input naming Ranger, if 149's form offers him (a member's number)) */
const kv = await L.setAccess(s, 'Hunter', '149', 'view'); const kp = await L.setAccess(s, 'Hunter', '149', 'plan')
await L.pick(s, 150); const k150 = await L.setAccess(s, 'Hunter', '150', 'plan'); await L.pick(s, 149)
const iR = await L.fileInput(s, '2026-12-11', 'bane', 'Meeting', 'mk-149-input-ranger')
await L.as(s, 'ad2'); await L.pick(s, 142); const h142 = await L.setAccess(s, 'Kestrel', '142', 'plan')
row('the lines made — what each door said', 'RECORD', { kv, kp, k150, iR, h142, fR, fO, req, apv, gM, undo: u0, redo: r0, undoAfter: u1, rO })

/* ------------------------------------------------ the admin lines and a member's number (A-S38) */
const merlin = await (async () => { await L.as(s, 'merlin@mail', 'x'); return openRead(s, 'A38-merlin-bell') })()
const mAdmin = (merlin.b?.lines || []).filter(l => /Made an admin/.test(l.words))
check('W33 A-S38: after Give sign-in, Undo and Redo, Merlin\'s bell holds ONE "Made an admin" line (no fresh line for the Redo)', mAdmin.length === 1, { lines: merlin.b?.lines.map(l => [l.words, l.unread]), undo: u0, redo: r0 }, [merlin.pic])
keep('merlin', shape(merlin.b))
await L.bellClose(s)
const osprey = await (async () => { await L.as(s, 'us9'); return openRead(s, 'A38-osprey-bell') })()
const oAdmin = (osprey.b?.lines || []).find(l => /Made an admin/.test(l.words))
check('W33 A-S38: Osprey\'s line reads "Made an admin of 149 · Kestrel"', !!oAdmin && /Made an admin of 149/.test(oAdmin.words) && /Kestrel/.test(oAdmin.words), { line: oAdmin?.words, all: osprey.b?.lines.map(l => l.words) }, [osprey.pic])
keep('osprey', shape(osprey.b)); await L.bellClose(s)
const ranger = await (async () => { await L.as(s, 'us'); return openRead(s, 'A38-ranger-bell') })()
const rNum = (ranger.b?.lines || []).filter(l => l.num)
row('W33 A-S38 RECORD: Ranger\'s (a member with View of 149 and 150) bell — Show row, numbers and their colours', 'RECORD', shape(ranger.b), [ranger.pic])
check('W33 A-S38: a member\'s number, where one stands, keeps its grey (not a squadron\'s colour)', rNum.every(l => !Object.values(L.START).includes(l.num.color)), { nums: rNum.map(l => [l.num.t, l.num.color]) }, [ranger.pic])
keep('ranger', shape(ranger.b)); await L.bellClose(s)

/* ------------------------------------------------ Saber's Show states (A-S37), desktop then phone */
await L.as(s, 'ad')
const st = await p.ctx.storageState(); writeFileSync(SCR + `world-bell-${LOT}.json`, JSON.stringify(st))
async function showStates(s, tg) {
  const out = {}
  const opened = await L.bellOpen(s)
  if (!opened) { const w = await L.where(s); row(`W33 A-S37 (${tg}) Saber's bell`, 'NOT WALKED', { why: 'a press on the bell did not open its list', where: w }, [await L.shot(s, `A37${tg}-bell-not-open`)]); return null }
  await L.showSet(s, { '142': true, '149': true, '150': true })
  const a = await openRead(s, `A37${tg}-three-on`); out.three = shape(a.b)
  await L.showSet(s, { '150': false }); const b = await openRead(s, `A37${tg}-two-on`); out.two = shape(b.b)
  await L.showSet(s, { '149': false }); const c = await openRead(s, `A37${tg}-one-on`); out.one = shape(c.b)
  await L.showSet(s, { '149': true, '150': true }); await L.bellClose(s)
  const sq = sh => sh.lines.filter(l => !/^Saber \//.test(l.words))   // his own account's lines stand unnumbered (D2319)
  const on = sh => sh.show.filter(x => x.on), off = sh => sh.show.filter(x => !x.on)
  check(`W33 A-S37 (${tg}) three on: every squadron line numbered; 142 orange, 149 gold, 150 the approved blue`, sq(out.three).length > 0 && sq(out.three).every(l => l.num) && on(out.three).every(x => !L.START[x.t] || x.color === L.START[x.t]), { show: out.three.show, nums: out.three.lines.map(l => [l.num?.t, l.num?.color, l.words.slice(0, 40)]) }, [a.pic])
  check(`W33 A-S37 (${tg}) two on (150 off): numbers still shown on the lines; the off button plain grey`, sq(out.two).every(l => l.num) && off(out.two).length === 1 && !L.START[off(out.two)[0].color] && !Object.values(L.START).includes(off(out.two)[0].color), { show: out.two.show, nums: out.two.lines.map(l => [l.num?.t, l.num?.color]) }, [b.pic])
  check(`W33 A-S37 (${tg}) one on (142 alone): no line wears a number; the one on button the app's light blue (${L.ACCENT_DOT}); the two off buttons plain grey`, out.one.lines.length > 0 && out.one.lines.every(l => !l.num) && on(out.one).length === 1 && on(out.one)[0].color === L.ACCENT_DOT && off(out.one).every(x => !Object.values(L.START).includes(x.color)), { show: out.one.show, nums: out.one.lines.map(l => l.num) }, [c.pic])
  const posting = [out.three, out.two].flatMap(sh => sh.lines.filter(l => /Post(ed|ing)|posted/i.test(l.words)))
  row(`W33 A-S38 (${tg}) RECORD: any posting line on Saber's bell, and whether a home number follows its name`, posting.length ? 'RECORD' : 'NOT WALKED', posting.length ? { posting } : { why: 'no posting line on this bell; the posting door (the Leave War\'s posting sheet) was not driven in this walk' })
  return out
}
keep('saber-d', await showStates(s, 'd'))
await p.ctx.close()
const q = await L.profile({ size: L.PHONE, state: st }); const t = await L.win(q)
await L.signIn(t, 'ad')
keep('saber-p', await showStates(t, 'p'))
row('W33 A-S38 a "moved to" line', 'NOT WALKED', { why: 'no move control reached by the app\'s own doors (Transfer to Sqn not built; a posting "To squadron" not driven) — A-S38 names this NOT WALKED' })
await L.finish()
