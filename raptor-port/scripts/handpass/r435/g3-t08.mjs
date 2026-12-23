// g3-t08 v1 — G3-05: a group leave, date and membership changed in one save; Undo; Redo; reload. Both sizes (--phone).
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-t08 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t08-' + d, 'g3-t08 v1')
const OUT = `D:/raptor-work/435/walks/g3/t08-${d}/`
const p = await G.mkP(phone); const s = await G.win(p)
const short = i => (i || '').replace(/\{[^}]*\}/g, m => '{' + ((/s-(\w)/.exec(m) || [])[1] || '') + ((/whole|top|bot/.exec(m) || [''])[0]) + '}')
const sec = async (name, fn) => { try { await fn() } catch (e) { say('  SECTION FAILED', name, String(e).slice(0, 400)); G.row(`${d}-${name}`, 'NOT WALKED', 'script stopped: ' + String(e).slice(0, 250)) } }
await G.signIn(s, 'ad'); await G.lw(s, '2026-02-09')
const R = await G.gridPid(s, 'Ranger'), C = await G.gridPid(s, 'Cinch')
say('ids', R, C)
async function adminPlace(pid, iso, { code = 'LL', portion = null, approve = true } = {}) {
  await G.tapCell(s, pid, iso, null)
  if (portion) await press(s, T('portion-' + portion), null, 400)
  if (!approve) { const st = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="bid-approve-tick"] input, [data-testid="bid-approve-tick"]'); return e ? (e.checked ?? e.getAttribute('aria-checked') ?? e.className) : null }); say('   auto-approve state before toggle', st); await press(s, T('bid-approve-tick'), null, 400) }
  await press(s, T('bid-' + code), null, 1100)
  if (await G.shown(s, T('bid-' + code))) await press(s, T('bid-' + code), null, 1100)
  await G.closeSheet(s)
  if (!approve) { await G.tapCell(s, pid, iso, null); const st = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="bid-approve-tick"] input, [data-testid="bid-approve-tick"]'); return e ? (e.checked ?? e.getAttribute('aria-checked') ?? e.className) : null }); say('   auto-approve state now (remembered)', st); if (st === true || /on/.test(String(st))) { await press(s, T('bid-approve-tick'), null, 400) } await G.closeSheet(s) }
}
await sec('setup', async () => {
  await adminPlace(R, '2026-02-10')
  await adminPlace(C, '2026-02-10', { portion: 'am' })
  await adminPlace(C, '2026-02-10', { portion: 'pm', approve: false })
  await G.refuse(s, R, '2026-02-10')
  // refuse only Cinch's AM (the first Refuse in his list), leave the PM waiting
  await G.tapCell(s, C, '2026-02-10', null)
  const b = await G.refuseBox(s, 0); if (b) await press(s, b, null, 900)
  await G.closeSheet(s)
  say('setup: Ranger 10th', short(await G.cellInfo(s, R, '2026-02-10')), '| Cinch 10th', short(await G.cellInfo(s, C, '2026-02-10')))
})
let groupOk = false
await sec('file the group', async () => {
  await G.inputsMonth(s, '2026-02-09')
  await press(s, '[data-icday="2026-02-09"]', null, 700)
  await press(s, '#icPopAdd', null, 900)
  await press(s, T('pp-several'), null, 600)
  const pick = async name => { const b = await G.boxByText(s, '.floatwin.inpedwin', new RegExp('^' + name), 'button'); if (b) await press(s, b, null, 350); else say('  pick: not found', name) }
  await pick('Ranger'); await pick('Cinch')
  say('  picked count text', await G.pageText(s, T('pp-count')))
  await G.selectIn(s, '#inpEditType', 'OL')
  await press(s, '#inpEditSave', `${d}-05-group-save`, 1000)
  const nb = await G.boxByText(s, 'body', 'No document', 'button'); if (nb) await press(s, nb, null, 900)
  groupOk = !(await G.shown(s, '#inpEditSave'))
  if (await G.shown(s, T('win-inputsday-x'))) await press(s, T('win-inputsday-x'), null, 400)
  await G.lw(s, '2026-02-09')
  say('group filed', groupOk, 'Ranger 9th', short(await G.cellInfo(s, R, '2026-02-09')), 'Cinch 9th', short(await G.cellInfo(s, C, '2026-02-09')))
})
const snap = async () => ({ R9: short(await G.cellInfo(s, R, '2026-02-09')), R10: short(await G.cellInfo(s, R, '2026-02-10')), C9: short(await G.cellInfo(s, C, '2026-02-09')), C10: short(await G.cellInfo(s, C, '2026-02-10')) })
let before
await sec('G3-05 edit', async () => {
  await G.lw(s, '2026-02-09'); before = await snap(); say('BEFORE', before)
  await G.inputsMonth(s, '2026-02-09')
  await press(s, '[data-icday="2026-02-09"]', null, 700)
  const rows = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="idy-row-"]')].map(e => e.textContent.replace(/\s+/g, ' ').slice(0, 80)))
  say('  day rows', rows)
  const row = await s.page.evaluate(() => { const e = document.querySelector('[data-testid^="idy-row-"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } })
  await press(s, row, `${d}-05-open`, 900)
  say('  editor controls', (await G.within(s, '.floatwin.inpedwin')).filter(x => !/inpEdCal-day|inpEdCal-(dow|grid)/.test(x) && /pp|People|Ranger|Cinch|Save|Delete|picked/.test(x)).slice(0, 20).join(' ;; '))
  // take Cinch out, move date to Tue 10 Feb
  const cb = await G.boxByText(s, '.floatwin.inpedwin', /^Cinch/, 'button'); if (cb) await press(s, cb, null, 400); else say('  Cinch button not found')
  await press(s, T('inpEdCal-day-2026-02-10'), `${d}-05-edited`, 500)
  say('  count', await G.pageText(s, T('pp-count')))
  const m = await G.notesMark(s)
  await G.pressSafe(s, '#inpEditSave', `${d}-05-save`, 1100)
  const nb = await G.boxByText(s, 'body', 'No document', 'button'); if (nb) await press(s, nb, null, 900)
  const notes = await G.notesSince(s, m)
  const still = await G.shown(s, '#inpEditSave'); const win = still ? (await s.page.evaluate(() => (document.querySelector('.floatwin.inpedwin')?.textContent || '').slice(-200))) : null
  if (await G.shown(s, '.floatwin.inpedwin .win-x')) await press(s, '.floatwin.inpedwin .win-x', null, 400)
  if (await G.shown(s, T('win-inputsday-x'))) await press(s, T('win-inputsday-x'), null, 400)
  await G.lw(s, '2026-02-09')
  const after = await snap(); const pic = OUT + await G.shot(s, `${d}-05-after`)
  say('AFTER', after)
  const refusedR = /\{r/.test(after.R10), cinchKept = /\{r/.test(after.C10) && /\{w/.test(after.C10)
  G.check(`${d}-G3-05 only Ranger's refusal goes; Cinch's refused AM and waiting PM stay; no notice; save goes through`, !still && !refusedR && cinchKept && !notes.length, { savedOk: !still, windowLeft: win, notes, before, after }, [pic])
  await G.undo(s, `${d}-05-undo`); const u = await snap()
  G.check(`${d}-G3-05 Undo restores both people and dates`, JSON.stringify(u) === JSON.stringify(before), { before, afterUndo: u, note: await G.note(s) }, [OUT + await G.shot(s, `${d}-05-undone`)])
  await G.redo(s, `${d}-05-redo`); const r = await snap()
  G.check(`${d}-G3-05 Redo repeats the save`, JSON.stringify(r) === JSON.stringify(after), { afterRedo: r, afterSave: after }, [OUT + await G.shot(s, `${d}-05-redone`)])
  await s.page.reload(); await sleep(1800)
  if (await G.shown(s, '#luser')) { await G.signIn(s, 'ad') }
  await G.lw(s, '2026-02-09')
  const rl = await snap()
  G.check(`${d}-G3-05 after reload the saved state is the redone one`, JSON.stringify(rl) === JSON.stringify(after), { afterReload: rl }, [OUT + await G.shot(s, `${d}-05-reload`)])
})
G.row(`${d}-G3-06 group swap and change of kind`, 'NOT WALKED', 'not driven in this walk: the group save is walked once (G3-05); the swap (remove Piston, add Blade) and the Meeting-to-OL retype are carried by m4group "move and swap in one save" and "retyping a Meeting to OL excludes the person removed in the same save"')
G.row(`${d}-G3-07 group conflict`, 'NOT WALKED', 'not driven in this walk; carried by m4group "the staying man\'s LL still blocks both the trial and the save, leaving both stores whole"')
await G.finish()
