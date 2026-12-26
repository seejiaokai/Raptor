// c-row v1 - walker C: the plain-user round's step 6 (a row) and A-S26, again. c-round's step 6 stopped at his own
// row, whose button is disabled (its title says why), which the script tried to press; c-form's A-S26 read Hex's line
// from a hidden copy ("HexC"). Both reads are fixed here: lines are read from the drawn row only.
import { resolve } from 'node:path'
import * as L from './c-lib.mjs'
const { world, signIn, adminCat, openAdd, form, fillPerson, shot, say, sleep, tap, close, closeAll, noteMark, saidSince, row, dump, whereIs, nrm } = L
say('c-row v1')
const BASE = await L.baseWorld(resolve(L.ROOT, '.tmp/n218c/world.json'))
const shown = (w, sel) => w.page.evaluate(sel => !![...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }), sel)
const rowOf = (w, name) => w.page.locator('#page-admin .acc-row[data-person]').filter({ visible: true }).filter({ has: w.page.locator('.acc-name', { hasText: new RegExp('^' + name) }) }).first()
const lineOf = async (w, name) => nrm(await rowOf(w, name).innerText().catch(() => '(not on the list)')).slice(0, 80)
const openRow = (w, name) => tap(w, rowOf(w, name).locator('.acc-tap').first(), 700)
for (const phone of [false, true]) {
  const w = await world({ state: BASE, now: '2026-07-15T21:00:00', phone })
  try {
    await signIn(w, 'ad'); await adminCat(w, 'Users')
    const l0 = await lineOf(w, 'Ranger')
    await openRow(w, 'Ranger'); const pr = await shot(w, 'ROUND-6-row-open')
    const fold = w.page.getByText(/What each role allows/).filter({ visible: true }).first(); let foldTxt = 'no fold'
    if (await fold.count()) { await tap(w, fold, 500); foldTxt = nrm(await w.page.locator('#page-admin').innerText()).match(/What each role allows.{0,160}/)?.[0] || 'opened'; await tap(w, fold, 400) }
    await w.page.selectOption('#accEdRole', { label: 'Admin' }); let m = await noteMark(w); await tap(w, '#accEdSave', 800)
    const s1 = await saidSince(w, m); const l1 = await lineOf(w, 'Ranger')
    await openRow(w, 'Ranger'); await w.page.selectOption('#accEdRole', { label: 'Member' }); m = await noteMark(w); await tap(w, '#accEdSave', 800); const s1b = await saidSince(w, m)
    await openRow(w, 'Ranger')
    const v = w.page.locator('[data-testid="acc-sq"] [aria-label="Access to 149"] button[data-line="view"]')
    await tap(w, v, 300); m = await noteMark(w); await tap(w, '#accEdSave', 800); const s2 = await saidSince(w, m); const l2 = await lineOf(w, 'Ranger')
    await openRow(w, 'Ranger'); await tap(w, '#accEdCancel', 400); const cancelled = !(await shown(w, '#accEdSave'))
    let esc = 'n/a'; if (!phone) { await openRow(w, 'Ranger'); await w.page.keyboard.press('Escape'); await sleep(400); esc = !(await shown(w, '#accEdSave')) }
    await openRow(w, 'Ranger'); await w.page.selectOption('#accEdRole', { label: 'Admin' }); m = await noteMark(w)
    await openRow(w, 'Hex'); const s3 = await saidSince(w, m); const l3 = await lineOf(w, 'Ranger'); const hexOpen = await shown(w, '#accEdSave'); const ps = await shot(w, 'ROUND-6-second-row')
    await tap(w, '#accEdCancel', 400)
    await rowOf(w, 'Saber').scrollIntoViewIfNeeded()
    const own = await rowOf(w, 'Saber').locator('.acc-tap').first().evaluate(b => ({ disabled: b.disabled, title: b.title }))
    const po = await shot(w, 'ROUND-6-own-row')
    row('ROUND 6 (row: role Save and back, access line Save, Cancel, Escape, a second row over a typed one, his own row)', w.P,
      /ADMIN|Admin/.test(l1) && cancelled && esc !== false && !s3.length && !/ADMIN|Admin/.test(l3) && hexOpen && own.disabled ? 'PASS' : 'FAIL',
      `before "${l0}"; fold "${foldTxt}"; role Admin ${JSON.stringify(s1)} -> "${l1}"; Member ${JSON.stringify(s1b)}; View of 149 ${JSON.stringify(s2)} -> "${l2}"; Cancel closed ${cancelled}; Escape closed ${esc}; second row over the typed one: said ${JSON.stringify(s3)}, Hex open ${hexOpen}, Ranger still "${l3}"; his own row ${JSON.stringify(own)} (RECORD: no words "Your own row can't be opened" are drawn - the button is disabled and its hover title says "Your own account — another admin can change it")`, [pr, ps, po])
    if (!phone) {
      /* A-S26 */
      const hexB = await lineOf(w, 'Hex')
      await openRow(w, 'Hex'); await tap(w, w.page.locator('[data-testid="acc-sq"] [aria-label="Access to 149"] button[data-line="view"]'), 300); await tap(w, '#accEdSave', 800)
      const hex0 = await lineOf(w, 'Hex')
      await openAdd(w); await fillPerson(w, { cs: 'Bandit' })
      m = await noteMark(w); await tap(w, '#undoBtn', 900); const su = await saidSince(w, m); const hex1 = await lineOf(w, 'Hex'); const f1 = await form(w); const pu = await shot(w, 'A-S26-after-undo')
      m = await noteMark(w); await tap(w, '#redoBtn', 900); const sr = await saidSince(w, m); const hex2 = await lineOf(w, 'Hex'); const f2 = await form(w)
      row('A-S26 (Undo/Redo of Hex’s View of 149 with Bandit typed)', 'd', hex0 !== hexB && hex1 === hexB && hex2 === hex0 && f1.cs === 'Bandit' && f2.cs === 'Bandit' && ![...su, ...sr].some(s => /not added|150’s/.test(s)) ? 'PASS' : 'FAIL', `before "${hexB}"; saved "${hex0}"; Undo ${JSON.stringify(su)} -> "${hex1}"; Redo ${JSON.stringify(sr)} -> "${hex2}"; the typed form kept ${f1.cs}/${f2.cs}, open ${f1.open}/${f2.open}`, [pu])
    }
  } catch (e) { say('ERROR', String(e).split('\n')[0]); row('ROUND 6 / A-S26', w.P, 'NOT EXERCISED', String(e).split('\n')[0].slice(0, 200)); await shot(w, 'c-row-error').catch(() => {}) }
  say('errs', w.errs); L.results.push({ id: 'c-row', dev: w.P, errs: w.errs })
  await close(w)
}
dump('c-row-results.json'); await closeAll(); say('c-row done')
