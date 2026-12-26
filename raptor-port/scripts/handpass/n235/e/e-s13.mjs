// e-s13 v1 - walker E, his PC: J61 (F60 side) - one press finding several pieces of open work changed (D2730's open
// reading). Hunter, jump142, Playwright's clock installed at the real now (a stand-in, named). Set-up each branch afresh:
// "+ Add a person" open with a callsign typed (Post in not set); Basher's row under Incoming opened and a sign-in typed;
// the clock to 00:00:01 of 14 Dec, no reload, nothing pressed; then (i) the row's own button, or (ii) "Add person".
// Every note read at that press and after; what happens to the other piece.
import { open, signIn, users, shot, say, J, closeAll, done, toTop, sleep, pressAt, boxOf, bringAndPress, rowSel, openRowInfo, noteNow, map, compact, row, dump } from './e-lib.mjs'
say('e-s13 v2 (Add form: seat and CAT picked; BR env picks the branch)')
const D14 = '2026-12-13T16:00:01Z'
const out = []
for (const branch of (process.env.BR || 'i-row,ii-add').split(',')) {
  const s = await open('jump142', { clock: new Date() }); const P = s.page
  await signIn(s, 'ad2'); await users(s); await toTop(s)
  await pressAt(s, '#accAddOpen', 600)
  await pressAt(s, '#accAddCs', 150); await P.keyboard.type('Walknine', { delay: 25 }); await P.locator('#accAddSeat').selectOption({ index: 1 }); await sleep(200); if ((await P.evaluate(() => document.getElementById('accAddCat')?.options.length || 0)) > 1) await P.locator('#accAddCat').selectOption({ index: 1 })
  const addBefore = await P.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select')].filter(i => i.getBoundingClientRect().width > 1).map(i => (i.id || i.name) + '=' + i.value))
  await bringAndPress(s, await rowSel(s, 'Basher'), 700)
  const rowEd = await P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); return ed ? { text: ed.innerText.replace(/\s+/g, ' ').trim().slice(0, 240), inputs: [...ed.querySelectorAll('input')].filter(i => i.getBoundingClientRect().width > 1).map(i => i.id || i.placeholder) } : null })
  const addStillOpen = !!(await boxOf(s, '#accAddBlock'))
  const inp = await P.evaluate(() => { const i = [...document.querySelectorAll('#page-admin .acc-edit input')].find(i => i.getBoundingClientRect().width > 1); if (!i) return false; i.setAttribute('data-ewi', '1'); return true })
  if (inp) { await bringAndPress(s, '[data-ewi="1"]', 150); await P.keyboard.type('wkbash@mail', { delay: 25 }) }
  await shot(s, `J61-${branch}-1-setup`)
  await s.ctx.clock.setSystemTime(new Date(D14)); await s.ctx.clock.runFor(70000); await sleep(600)
  const afterDay = { row: await openRowInfo(s), add: !!(await boxOf(s, '#accAddBlock')), note: await noteNow(s), map: compact(await map(s)) }
  await shot(s, `J61-${branch}-2-new-day-untouched`)
  let pressed = null
  if (branch === 'i-row') {
    const ok = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^(Give sign-in|Save)$/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-ewp', '1'); return b.textContent.trim() })
    if (ok) { await bringAndPress(s, '[data-ewp="1"]', 0); pressed = ok }
  } else {
    const ok = await P.evaluate(() => { const b = [...document.querySelectorAll('#accAddBlock button')].find(b => b.getBoundingClientRect().width > 1 && /^Add person/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-ewp', '1'); return b.textContent.trim() })
    if (ok) { await bringAndPress(s, '[data-ewp="1"]', 0); pressed = ok }
  }
  const notes = []; for (let i = 0; i < 12; i++) { const n = await noteNow(s); if (n && !notes.includes(n)) notes.push(n); await sleep(150) }
  const inline = await P.evaluate(() => [...document.querySelectorAll('#accAddBlock *, #page-admin .acc-edit *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().width > 1 && /day|changed|Post in|Check/.test(e.textContent)).map(e => e.textContent.replace(/\s+/g, ' ').trim()).filter((t, i, a) => a.indexOf(t) === i).slice(0, 8))
  const after = { row: await openRowInfo(s), add: !!(await boxOf(s, '#accAddBlock')), addVals: await P.evaluate(() => [...document.querySelectorAll('#accAddBlock input, #accAddBlock select')].filter(i => i.getBoundingClientRect().width > 1).map(i => (i.id || i.name) + '=' + i.value)), map: compact(await map(s)) }
  await shot(s, `J61-${branch}-3-after-press`)
  const r = { branch, addBefore, rowEd, addStillOpenAfterRowOpened: addStillOpen, typedSignIn: inp, afterDay, pressed, notes, inline, after }
  out.push(r); say('J61', J(r))
  await done(s)
}
row('J61 (F60 side) one press, several pieces changed (SHOW HIM)', 'SHOW HIM', out, out.flatMap(r => [`J61-${r.branch}-1-setup.png`, `J61-${r.branch}-2-new-day-untouched.png`, `J61-${r.branch}-3-after-press.png`]))
row('J61 (A47 side) a request approved with other open work', 'NOT WALKED', 'time (90-minute cap)')
dump('s13.json'); await closeAll()
