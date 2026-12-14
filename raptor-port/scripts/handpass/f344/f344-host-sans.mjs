// f344-host-sans v1 (chat 344's helper, 11 Dec 26) — the host's reproduction of the code readers' first finding, and its
// re-walk after the fix: the SANS calendar's Highlight set on 142, the calendar left (Quals), 149 picked, 142 picked
// again, back to Inputs → SANS — is the man still ringed? Also the Balances grade list open at a pick (the fix's twin).
// Run once on the build before the fix (expected FAIL) and once on the fixed build (expected PASS), each into its own folder.
//   node scripts/handpass/f344/f344-host-sans.mjs --dist <build> --out <folder>
const A = await import('../c299/c299-a-lib.mjs')
const { row, check, sleep, say } = A
A.lot('host-sans', 'f344-host-sans v1')

const hlText = s => s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="sc-hl"]')].find(n => n.getBoundingClientRect().width > 1); return b ? b.textContent.replace(/\s+/g, ' ').trim() : null })
const tabBtn = (s, word) => s.page.evaluate(w => { const b = [...document.querySelectorAll('#page-inputs button, button')].find(n => n.getBoundingClientRect().width > 1 && n.textContent.trim() === w); if (!b) return false; b.setAttribute('data-f344tab', w); return true }, word)
async function pickVia(s, num) {
  if (!s.phone || await A.shown(s, '#sqnMenuBtn')) return A.pick(s, num)
  await A.press(s, '#burger', null, 600)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-f344pick', '1'); return true }, num)
  if (!ok) return false
  await A.press(s, '.sqm-row[data-f344pick="1"]', null, 1200); return true
}

for (const size of [{ ...A.DESK }, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  const p = await A.profile({ size, dz: size.touch ? null : 1.25 }); const s = await A.win(p)
  await A.signIn(s, 'ad')
  await A.go(s, 'inputs'); await sleep(600)
  if (!(await tabBtn(s, 'SANS'))) { row(`${tag} SANS tab`, 'NOT WALKED', 'no SANS tab drawn'); continue }
  await A.press(s, 'button[data-f344tab="SANS"]', null, 800)
  await A.press(s, '[data-testid="sc-hl"]', null, 500)
  const first = await s.page.evaluate(() => { const o = [...document.querySelectorAll('[data-testid="sc-hl-menu"] [role="option"], [data-testid="sc-hl-menu"] button')].find(n => n.getBoundingClientRect().width > 1 && n.getAttribute('data-testid') !== 'sc-hl-none'); if (!o) return null; o.setAttribute('data-f344hl', '1'); return o.textContent.trim() })
  if (!first) { row(`${tag} a SANS man to highlight`, 'NOT WALKED', 'the Highlight list had no man'); continue }
  await A.press(s, '[data-f344hl="1"]', `${tag}-sans-142-highlighted`, 600)
  const before = await hlText(s)
  check(`${tag} premise — Highlight reads a man on 142`, before && before !== 'Highlight', { before, first })
  await A.go(s, 'quals'); await sleep(500)
  await pickVia(s, 149); await sleep(400)
  const mid = await A.pickedNum(s)
  await pickVia(s, 142); await sleep(400)
  await A.go(s, 'inputs'); await sleep(600)
  await tabBtn(s, 'SANS')
  if (!(await A.shown(s, '[data-testid="sc-hl"]'))) await A.press(s, 'button[data-f344tab="SANS"]', null, 800)
  const after = await hlText(s)
  await A.shot(s, `${tag}-sans-142-after-round-trip`)
  check(`${tag} SANS Highlight let go after 142 → 149 → 142 made off the SANS tab (D3316, D3317)`, after === 'Highlight', { before, mid, after, picked: await A.pickedNum(s) })

  /* the grade list open at a pick: the press on the picker shuts it, the pick goes through, no grade written */
  await A.go(s, 'leavewar'); await sleep(1200)
  const balTab = await tabBtn(s, 'Balances'); if (balTab) await A.press(s, 'button[data-f344tab="Balances"]', null, 800)
  const gb = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid^="bal-grade-"]')].find(n => n.getBoundingClientRect().width > 1 && n.getAttribute('data-testid') !== 'bal-grade-list' && n.getAttribute('data-testid') !== 'bal-grades' && !/opt/.test(n.getAttribute('data-testid'))); if (!b) return null; b.setAttribute('data-f344g', '1'); return b.getAttribute('aria-label') })
  if (!gb) { row(`${tag} a man's grade button on Balances`, 'NOT WALKED', 'none drawn'); continue }
  await A.press(s, '[data-f344g="1"]', `${tag}-bal-grade-open`, 500)
  const open = await A.shown(s, '[data-testid="bal-grade-list"]')
  await pickVia(s, 149); await sleep(600)
  const shut = !(await A.shown(s, '[data-testid="bal-grade-list"]'))
  await A.shot(s, `${tag}-bal-after-pick`)
  check(`${tag} the grade list open at a pick: shut, 149 shown`, open && shut && (await A.pickedNum(s)) === '149', { gb, open, shut, picked: await A.pickedNum(s) })
}
await A.finish()
