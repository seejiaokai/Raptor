// d-stage v1 (chat 227, walker D) - the bell lines the scenarios tap, made through the app's own controls on world.json:
//   o.json   - world + Osprey posted out on 149's Leave War, dated today, outcome SANS (Line O)
//              + Merlin posted out, today, Overseas Sqn (archives him; Line M)
//              + Kestrel adds "Walkdel" on 149 (+ Add a person), posted out today with Delete (Line D)
//   ow.json  - o + one request waiting for 149 (nova@mail as Nova, NV, Pilot)
//   he.json  - world + Saber ends Hunter's Plan of 149 (Line H-ended on Kestrel's bell)
// Each posting: the Leave War's grid, the man's cell on today's date, the bid window's more actions -> Post out, the
// outcome chip, the date box checked to read today, "Post out" (Delete asks twice). Every step pictured in .tmp.
// node scripts/handpass/n227/d/d-stage.mjs [ONLY=o,he]   (from raptor-port/)
import { writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, go, pick, hit, vis, sleep, say, J, map, compact, rowTap, lineBtn, waitNote, noteNow, shot, bellLines, want, TMP, URL_ } from './d-lib.mjs'
import { addPerson } from './d-ops.mjs'
import { request } from './d-world.mjs'
say('d-stage v1 (n227)')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const TT = id => `[data-testid="${id}"]`
const TODAY = await (async () => { const d = new Date(); const sg = new Date(d.toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); return `${sg.getFullYear()}-${String(sg.getMonth() + 1).padStart(2, '0')}-${String(sg.getDate()).padStart(2, '0')}` })()
say('today', TODAY)
let n = 0
const pic = (s, k) => shot(s, `../../../../../.tmp/n227-d/stage-${String(++n).padStart(2, '0')}-${k}`)

async function postOut(s, cs, outcome) {
  const P = s.page
  await go(s, 'leavewar'); await sleep(1500)
  if (await vis(s, TT('lw-tab-grid')).count()) await hit(s, TT('lw-tab-grid'), 800)
  const pid = await P.evaluate(cs => { const r = [...document.querySelectorAll('[data-testid^="person-"]')].find(e => e.textContent.trim().startsWith(cs)); return r ? r.dataset.testid.replace('person-', '') : null }, cs)
  if (!pid) { say('  postOut: no person', cs); return { ok: false, why: 'no person ' + cs } }
  const cell = TT(`cell-${pid}-${TODAY}`)
  for (let i = 0; i < 3 && !(await vis(s, cell).count()); i++) await hit(s, TT('month-DEC'), 1200)
  if (!(await vis(s, cell).count())) { await pic(s, cs + '-nocell'); return { ok: false, why: 'no cell ' + cell } }
  await hit(s, cell, 800); await pic(s, cs + '-cell')
  if (!(await vis(s, TT('bid-more')).count())) { await pic(s, cs + '-nomore'); return { ok: false, why: 'no more-actions' } }
  await hit(s, TT('bid-more'), 500)
  await hit(s, TT('bid-postout'), 700)
  /* a chosen chip pressed again un-chooses it (OutcomeChips): press only when it is not already chosen */
  const chip = vis(s, TT('po-' + outcome)).first()
  const pressed0 = await chip.getAttribute('aria-pressed')
  if (pressed0 !== 'true') await hit(s, chip, 400)
  say('  chip', outcome, 'was', pressed0, 'now', await chip.getAttribute('aria-pressed'))
  const d0 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  if (d0 !== TODAY) {
    await hit(s, TT('po-date'), 600)
    if (await vis(s, TT('dcal-day-' + TODAY)).count()) await hit(s, TT('dcal-day-' + TODAY), 600)
    else await hit(s, `.dcal button[data-iso="${TODAY}"]`, 600).catch(() => {})
  }
  const d1 = await P.locator(TT('po-date')).first().getAttribute('data-value').catch(() => null)
  const line = (await P.locator(TT('po-line')).first().innerText().catch(() => '')).replace(/\s+/g, ' ')
  await pic(s, cs + '-sheet')
  await hit(s, TT('po-confirm'), 900)
  if (outcome === 'delete') { await pic(s, cs + '-delask'); await hit(s, TT('po-delete-go'), 1200) }
  const note = await waitNote(s, 2500)
  await pic(s, cs + '-posted')
  if (await vis(s, '.bp-sheet .x, [data-testid="bid-cancel"]').count()) { await s.page.keyboard.press('Escape'); await sleep(400) }
  say('  posted', cs, outcome, 'date', d0, '->', d1, 'line', line, 'note', note)
  return { ok: d1 === TODAY, d0, d1, line, note }
}
export { postOut }

if (process.argv[1] && process.argv[1].endsWith('d-stage.mjs')) {
  if (want('o')) {
    const s = await mk({ state: W('world.json') })
    try {
      await signIn(s, 'saber'); await pick(s, 149)
      const r1 = await postOut(s, 'Osprey', 'sans')
      const r2 = await postOut(s, 'Merlin', 'overseas')
      /* Line D: a man added today cannot be posted out today ("Posted in on 1 Dec 26 - the post-out has to be after that
         day", stage run 2), so the deleted man is Shrike (149, WSO, CAT C, no sign-in), by the same door */
      const r3 = await postOut(s, 'Shrike', 'delete')
      await users(s); say('  149 after (Saber):', compact(await map(s)))
      say('  Saber bell', J(await bellLines(s)))
      /* the app opened again (a reload), as the posting pass runs whoever opens it */
      await signOut(s); await s.page.goto(URL_); await sleep(1500)
      await signIn(s, 'kestrel'); await users(s); say('  149 (Kestrel, after a reload):', compact(await map(s))); const kb = await bellLines(s); say('  Kestrel bell', J(kb))
      await as(s, 'hunter'); say('  Hunter bell', J(await bellLines(s)))
      await signOut(s)
      writeFileSync(resolve(TMP, 'o.json'), J(await s.ctx.storageState()))
      say('  o saved', J({ r1, r2, r3 }), 'errs', J(s.errs))
      await request(s, 'nova@mail', 'n1', '149', 'Nova', 'NV', 'Pilot')
      await signIn(s, 'kestrel'); await users(s); say('  ow 149:', compact(await map(s))); await signOut(s)
      writeFileSync(resolve(TMP, 'ow.json'), J(await s.ctx.storageState()))
    } finally { await done(s) }
  }
  if (want('he')) {
    const s = await mk({ state: W('world.json') })
    try {
      await signIn(s, 'saber'); await pick(s, 142); await users(s)
      await rowTap(s, 'Hunter', 'p'); await hit(s, lineBtn(149, 'none'), 300); await hit(s, '#accEdSave', 200); say('  ended, note', await waitNote(s)); await sleep(500)
      await as(s, 'kestrel'); await users(s); say('  149:', compact(await map(s))); say('  Kestrel bell', J(await bellLines(s)))
      await signOut(s)
      writeFileSync(resolve(TMP, 'he.json'), J(await s.ctx.storageState()))
      say('  he saved; errs', J(s.errs))
    } finally { await done(s) }
  }
  await closeAll()
}
