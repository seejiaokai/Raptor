// e-u28b v1 (walker E, chat 226, 1 Dec 26) - U28 step 7's RECORD followed one press further: Hunter (142's admin, Plan
// of 149) on Kestrel's row (149's own, sole home admin) - the Role box is not greyed; he picks Member and presses Save.
// A throwaway context of world.json: nothing it writes reaches any other run. node scripts/handpass/n226/e/e-u28b.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, openRow, rowSel, noteNow, close, closeAll, TMP, PID, row, dump, picEl, rowByCs } from './e-lib.mjs'
say('e-u28b v1')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const p = w.page
try {
  await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  await tap(w, rowSel(PID.ad9), 700)
  const box = await p.evaluate(() => { const r = document.querySelector('#accEdRole'); return { value: r.value, disabled: r.disabled, options: [...r.options].map(o => o.value + ':' + o.textContent + (o.disabled ? '/off' : '')), notes: [...document.querySelectorAll('#page-admin .acc-edit .adm-note, #page-admin .acc-edit .acc-note')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()) } })
  await p.selectOption('#accEdRole', 'main'); await sleep(300)
  const s1 = await picEl(w, 'U28b-hunter-picks-member-for-kestrel', `#page-admin .acc-row[data-person="${PID.ad9}"]`, 8)
  await tap(w, '#accEdSave', 300); const n = await noteNow(w); await sleep(400)
  const after = await rowByCs(w, 'Kestrel')
  const s2 = await picEl(w, 'U28b-after-save', `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${PID.ad9}"]`, 8)
  row('U28-7b RECORD: Hunter, Kestrel\'s Role box -> Member, Save', 'RECORD', { box, note: n, kestrelAfter: after }, [s1, s2])
  FACT('errs', w.errs)
  dump('u28b.json')
} finally { await close(w); await closeAll() }
