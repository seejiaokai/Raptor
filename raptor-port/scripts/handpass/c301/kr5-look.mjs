// KR-5's LOOK (chat 301, 6 Dec 26) — the Retry note under "Not saved" after KR-5 took the other refusal words out.
// Tier LOOK (the host's reading: nothing seen or saved changes; the Retry note's place pinned by F6). Uses a282's library
// (fresh profile, real storage, `?savefail` — his D1666). Per size: sign in as an admin, make a change that fails to save
// (Osprey's role on 149, as a282's C17), then (1) pick 142 from the squadron menu and (2) press Undo — each must be
// refused with the Retry words, the note clear of the band's Retry button (D2594, D2627 A13, D2825).
//   cd raptor-port && node scripts/handpass/c301/kr5-look.mjs --out <folder> --dist dist
import * as L from '../a282/a282-lib.mjs'
const { say, check, row, J, sleep } = L
L.lot('kr5-look', 'c301 kr5-look v1')

const retryBox = s => s.page.evaluate(() => { const b = [...document.querySelectorAll('.savestat button, .saveband button')].find(b => b.textContent.trim() === 'Retry' && b.getBoundingClientRect().width > 1); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })
const noteBox = s => s.page.evaluate(() => { const t = document.getElementById('toastEl'); if (!t) return null; const r = t.getBoundingClientRect(); if (r.width < 2 || getComputedStyle(t).opacity === '0') return null; return { x: r.x, y: r.y, w: r.width, h: r.height, text: t.textContent.replace(/\s+/g, ' ').trim() } })
const overlaps = (a, b) => !!a && !!b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
const undoSel = '#undoBtn, [data-testid="undo"], button[aria-label="Undo"]'

for (const [tag, size] of [['d', L.DESK], ['p', L.PHONE]]) {
  const p = await L.profile({ size }); const s = await L.win(p, '?savefail')
  await L.signIn(s, 'ad', 'a'); await L.pick(s, 149)
  await L.setRole(s, 'Osprey', 'admin', `${tag}-change-refused-save`)
  const band = await L.band(s)
  check(`${tag} the premise: "Not saved" stands with Retry (D1666)`, /Not saved/.test(band || ''), { band }, [])
  // (1) a pick of 142 under "Not saved"
  await L.press(s, '#sqnMenuBtn', null, 500)
  const okRow = await s.page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '142'); if (r) r.setAttribute('data-c301', '1'); return !!r })
  if (okRow) await L.press(s, '.sqm-row[data-c301="1"]', `${tag}-pick-142-refused`, 400)
  const n1 = await noteBox(s), r1 = await retryBox(s), at1 = await L.pickedNum(s)
  check(`${tag} the pick is refused: still on 149, the note "Blocked: press Retry to save your changes…" (D2594, D2825)`, okRow && at1 === '149' && /Blocked: press Retry to save your changes/.test(n1?.text || ''), { at: at1, note: n1?.text }, [`${tag}-pick-142-refused.png`])
  check(`${tag} the note stands clear of the band's Retry (§4.6; KR-5's F6 pin)`, !!n1 && !!r1 && !overlaps(n1, r1), { note: n1, retry: r1 }, [`${tag}-pick-142-refused.png`])
  await sleep(4500)
  // (2) Undo under "Not saved"
  const ub = await L.boxOf(s, undoSel)
  if (ub) {
    await L.press(s, undoSel, `${tag}-undo-refused`, 400)
    const n2 = await noteBox(s), r2 = await retryBox(s)
    /* v1 expected a refusal here and was wrong: "Not saved" stops only the squadron doors (D2594), and this Undo takes
       back the refused change on the SAME squadron, so it goes through with "Undid: …" (D1582). The refusal at an Undo
       that would land on another squadron is held by msq-guard-doors-undo l.245; KR-5 did not touch the Undo. RECORD. */
    row(`${tag} Undo of the refused change on the same squadron: goes through, no refusal (D2594 — the squadron doors only)`, /^Undid:/.test(n2?.text || '') ? 'RECORD' : 'FAIL', { note: n2?.text }, [`${tag}-undo-refused.png`])
    check(`${tag} that note stands clear of Retry too`, !!n2 && !!r2 && !overlaps(n2, r2), { note: n2, retry: r2 }, [`${tag}-undo-refused.png`])
  } else row(`${tag} Undo`, 'NOT WALKED', { why: 'no Undo button found by ' + undoSel }, [])
  await p.ctx.close()
}
await L.finish()
