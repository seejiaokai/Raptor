/* [AL-LOOK] his answers' build — walker B (r2b): R4 (F17, every kind of late request on the board, waiting → AL1 →
   AL2 older), R2 (F15 a/c: a Ground-Programme kind, a medical kind shown only as "Unavailable"), R6 (F19+A16: a shared
   request for three people). Thursday (day 3). Requests filed by the admin on the Inputs page (the day's box, + Input,
   the type, the person — or "Several people" and three pucks — Add). Desktop Chromium.
   ALW_URL=… ALW_OUT=… ALW_TAG=r2bK ALW_SCR=… node scripts/handpass/alw-r2b-kinds.mjs */
import * as L from './alw-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const DI = 3, ISO = '2026-07-16', DAY = L.daySel(DI), VDAY = L.daySel(DI, 'v')
const { b, ctx, p } = await L.world('D')
const OUTS = {}; const dump = () => writeFileSync(path.join(SCR, 'r2b-kinds.json'), JSON.stringify(OUTS, null, 1))
async function file(type, pids) {
  await L.go(p, 'inputs')
  if (await p.locator('#inpEditPop').filter({ visible: true }).count()) { await p.click('#inpEditCancel').catch(() => {}); await L.wait(p, 400) }
  const dc = p.locator(`[data-icday="${ISO}"]`).first()
  if (!(await dc.count())) return 'FAILED no day ' + ISO
  await dc.scrollIntoViewIfNeeded(); await dc.focus(); await p.keyboard.press('Enter'); await L.wait(p, 700)
  if (!(await p.locator('#icPopAdd').filter({ visible: true }).count())) { const bb = await dc.boundingBox(); await p.mouse.click(bb.x + 4, bb.y + 4); await L.wait(p, 700) }
  if (await p.locator('#inpEditPop').filter({ visible: true }).count()) { L.log('a window opened instead of the day pop'); await p.click('#inpEditCancel').catch(() => {}); return 'FAILED day pop' }
  await p.click('#icPopAdd'); await L.wait(p, 800)
  await p.selectOption('#inpEditType', type); await L.wait(p, 300)
  if (pids.length === 1) {
    if (await p.locator('#inpEditPerson').count()) await p.selectOption('#inpEditPerson', pids[0]).catch(e => L.log('person select', e.message.split('\n')[0]))
  } else {
    const sw = p.locator('[data-testid="pp-several"]').first()
    if (await sw.count()) { await sw.click(); await L.wait(p, 300) }
    for (const id of pids) { const pk = p.locator(`.pp-puck[data-pp="${id}"]`).first(); if (await pk.count()) { if (!(await pk.evaluate(e => e.classList.contains('on')))) { await pk.click(); await L.wait(p, 200) } } else L.log('no pp-puck', id) }
    L.log('picked', await p.locator('[data-testid="pp-count"]').first().textContent().catch(() => '?'))
  }
  const who = await p.evaluate(() => { const s = document.querySelector('#inpEditPerson'); return s ? s.value : (document.querySelector('[data-testid="pp-count"]') || {}).textContent })
  await p.click('#inpEditSave'); await L.wait(p, 1000)
  for (const nm of [/^No document$/, /^No$/]) { const nd = p.getByRole('button', { name: nm }).filter({ visible: true }).first(); if (await nd.count()) { await nd.click(); await L.wait(p, 800) } }
  const open = await p.locator('#inpEditPop').filter({ visible: true }).count()
  if (open) { const t = await p.locator('#inpEditPop').innerText().catch(() => ''); L.log('window still open:', t.slice(0, 200)); await p.click('#inpEditCancel').catch(() => {}) }
  return `${type} for ${who} — ${await L.note(p)}`
}
/* every drawn input label on the day: its words, mark, colour, line, pill ground/edge */
const labels = root => p.evaluate(root => {
  const R = document.querySelector(root); if (!R) return []
  return [...R.querySelectorAll('[data-inpedit], .sbi-ty, .nm .ntx')].filter(e => e.getBoundingClientRect().width > 0).map(e => {
    const cs = getComputedStyle(e); const row = e.closest('.urow, .pl-row, .sbi, tr, [class*=row]')
    return { t: e.textContent.trim().slice(0, 20), tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 50), alc: e.getAttribute('data-alc'), aln: e.getAttribute('data-aln'), alo: e.getAttribute('data-alo'), color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle, bg: cs.backgroundColor, edge: cs.boxShadow === 'none' ? cs.borderTopColor : cs.boxShadow.slice(0, 40), row: row ? row.innerText.replace(/\s+/g, ' ').trim().slice(0, 50) : '' }
  })
}, root)
const sh = a => a.map(x => `${x.t}[${x.cls.split(' ').slice(0, 3).join('.')}] ${x.alc ? 'al' + x.alc + (x.alo ? 'old' : '') : x.aln ? 'n' + x.aln : '-'} ${x.color} ${x.deco} bg=${x.bg} edge=${x.edge} «${x.row}»`).join('\n   ')
async function readAll(st) {
  const o = {}
  await L.go(p, 'editsched'); await L.weekDay(p, DI)
  o.edit = await labels(DAY); o.editPic = await L.pic(p, `K-${st}-edit-day`, DAY, 0)
  await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
  await p.selectOption(`#vWeek select[data-vwork="${DI}"]`, 'working').catch(() => {}); await L.wait(p, 500)
  o.view = await labels(VDAY); o.viewPic = await L.pic(p, `K-${st}-view-working-day`, VDAY, 0)
  await L.go(p, 'editsched'); await L.weekDay(p, DI)
  await L.openBoard(p, DI)
  o.board = await labels('#schedBoard'); o.boardPic = await L.pic(p, `K-${st}-board`)
  const bs = '#schedBoard .sbi-ty:is([data-alc],[data-aln])'
  if (await p.locator(bs).count()) o.boardCrop = await L.pic(p, `K-${st}-board-marked`, bs, 120)
  await L.closeBoard(p)
  OUTS[st] = o; dump()
  L.log(`== ${st}\n edit:\n   ${sh(o.edit)}\n view:\n   ${sh(o.view)}\n board:\n   ${sh(o.board)}`)
}
await L.signIn(p)
await L.weekDay(p, DI)
const roster = await p.evaluate(() => [...document.querySelectorAll('#eRoster .rpuck[data-person]')].map(e => e.getAttribute('data-person')).filter(id => !/^(all|allav)/i.test(id)))
L.log('roster', roster.join(' '))
const pub = await L.publishDay(p, DI); L.check('K-ORIG', pub.st.orig === true, 'Thursday published', pub)
const pick = roster.slice(-8)
L.log('file OL', await file('OL', [pick[0]]))
L.log('file OD', await file('OD', [pick[1]]))
L.log('file OML', await file('OML', [pick[2]]))
L.log('file Meeting', await file('Meeting', [pick[3]]))
L.log('file shared Training', await file('Training', [pick[4], pick[5], pick[6]]))
/* OIL questions: answer any open list by "Later" so nothing blocks the publish (Thursday is a working day: none expected) */
await L.weekDay(p, DI)
OUTS.state0 = await L.dayState(p, DI); L.log('state after filing', JSON.stringify(OUTS.state0))
await readAll('S1wait')
const a1 = await L.publishAL(p, DI); L.check('K-AL1', a1.st.als.length === 1, 'AL1 out carrying the late requests', a1)
await readAll('S2new')
await L.typeKey(p, 'ap:3.0.str', '0750', { root: DAY })
const a2 = await L.publishAL(p, DI); L.check('K-AL2', a2.st.als.length === 2, 'AL2 out (an unrelated CP start)', a2)
await readAll('S3old')
await ctx.storageState({ path: path.join(SCR, 'r2b-state-kinds-S3.json') })
/* F19 step 2: open the shared input from one man's row on the week, change its end time, Save → waiting as AL3 */
await L.weekDay(p, DI)
const sh3 = p.locator(`${DAY} [data-inpedit]`).filter({ hasText: /^(Training|TRG|Trg)/i }).first()
if (await sh3.count()) {
  await sh3.click(); await L.wait(p, 800)
  OUTS.sharedWin = await p.locator('#inpEditPop').innerText().catch(() => '')
  const allday = p.locator('#inpEditAllday'); if (await allday.count() && await allday.isChecked()) { await allday.click(); await L.wait(p, 300) }
  if (await p.locator('#inpEditEnd').count()) await p.fill('#inpEditEnd', '15:30').catch(e => L.log('end', e.message.split('\n')[0]))
  else if (await p.locator('#inpEditRmk').count()) await p.fill('#inpEditRmk', 'MOVED ROOM')
  await p.click('#inpEditSave'); await L.wait(p, 1000)
  for (const nm of [/^No$/, /^Later$/]) { const nd = p.getByRole('button', { name: nm }).filter({ visible: true }).first(); if (await nd.count()) { await nd.click(); await L.wait(p, 600) } }
  L.log('shared edited; note', await L.note(p), 'state', JSON.stringify(await L.dayState(p, DI)))
  await readAll('S4sharedEdited')
  await L.weekDay(p, DI); await p.locator('#undoBtn').click(); await L.wait(p, 900)
  L.log('undo; state', JSON.stringify(await L.dayState(p, DI)))
  await readAll('S5undo')
} else L.log('NOT WALKED shared edit: no Training label on the week')
OUTS.errs = p.errs; dump(); L.log('errors', JSON.stringify(p.errs))
await b.close()
