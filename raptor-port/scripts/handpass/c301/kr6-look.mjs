// KR-6's LOOK (chat 301, 7 Dec 26) — his D2827 B: "Edit chart layout" left open, nothing moved, closes at the member-view
// switch on his own squadron too. Saber (admin) on his own 142, the Tracker, the editor opened by its button, then the
// switch pressed (the name badge on a desktop; on a phone the badge, else the ☰ menu's line), then back (READING D2827:
// both ways). The case with moves unsaved (the Tracker's question) is held by the unit tests 3–5, not walked here.
//   cd raptor-port && node scripts/handpass/c301/kr6-look.mjs --out <folder> --dist dist
import * as L from '../a282/a282-lib.mjs'
const { check, row, sleep } = L
L.lot('kr6-look', 'c301 kr6-look v1')

const editor = s => s.page.evaluate(() => (document.getElementById('arrangeBtn')?.textContent || '').trim())
const roleWord = s => s.page.evaluate(() => (document.getElementById('roleBadge')?.textContent || '').replace(/\s+/g, ' ').trim())
async function switchView(s, name) {
  if (await L.shown(s, '#roleBadge')) return L.press(s, '#roleBadge', name, 1200)
  await L.press(s, '#burger', null, 700)
  const ok = await s.page.evaluate(() => { const a = [...document.querySelectorAll('#drawer button, #drawer a, [data-testid="drawer"] button')].find(e => /Switch to the member view|Back to the admin view/.test(e.textContent || '') && e.getBoundingClientRect().width > 1); if (a) a.setAttribute('data-c301', '1'); return !!a })
  if (!ok) return null
  return L.press(s, '[data-c301="1"]', name, 1200)
}

for (const [tag, size] of [['d', L.DESK], ['p', L.PHONE]]) {
  const p = await L.profile({ size }); const s = await L.win(p, '')
  await L.signIn(s, 'ad', 'a')
  await L.go(s, 'tracker'); await sleep(1500)
  /* v2: "Edit chart layout" sits inside the syllabus pencil menu (Header.jsx, owner 9 Sep 26) — open it first */
  if (!(await L.shown(s, '#arrangeBtn')) && (await L.shown(s, '#sylMenuBtn'))) await L.press(s, '#sylMenuBtn', null, 500)
  if (!(await L.shown(s, '#arrangeBtn'))) { row(`${tag} the Tracker's Edit chart layout`, 'NOT WALKED', { why: 'button not drawn' }, []); await p.ctx.close(); continue }
  await L.press(s, '#arrangeBtn', `${tag}-editor-open`, 800)
  const before = await editor(s), r0 = await roleWord(s)
  check(`${tag} the premise: the editor open ("✓ Done editing chart"), admin view, own squadron`, /Done editing chart/.test(before), { button: before, badge: r0 }, [`${tag}-editor-open.png`])
  const pressed = await switchView(s, `${tag}-to-member`)
  const after = await editor(s), r1 = await roleWord(s)
  if (!pressed) row(`${tag} the switch to the member view`, 'NOT WALKED', { why: 'no badge and no ☰ line found' }, [])
  else check(`${tag} after the switch to the member view the editor is closed (D2827 B)`, !/Done editing chart/.test(after), { button: after, badge: r1 }, [`${tag}-to-member.png`])
  if (pressed) {
    const back = await switchView(s, `${tag}-back-to-admin`)
    const r2 = await roleWord(s), after2 = await editor(s)
    if (back) row(`${tag} back to the admin view: the editor stays closed (READING D2827 — both ways)`, !/Done editing chart/.test(after2) ? 'RECORD' : 'FAIL', { button: after2, badge: r2 }, [`${tag}-back-to-admin.png`])
  }
  await p.ctx.close()
}
await L.finish()
