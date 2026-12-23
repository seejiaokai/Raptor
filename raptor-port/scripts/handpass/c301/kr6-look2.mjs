// KR-6's second LOOK (chat 301, 7 Dec 26) — the two things the reads left for a real browser (Fable F1; Fable N2, Opus obs 1):
//  H (desktop): a ball pressed and DRAGGED in Edit chart layout, the switch pressed by the keyboard while the mouse is still
//    down, then the lift — the editor closed, nothing unsaved, no box (READING D2827: a held press is ended first).
//  P (desktop and phone): the editor left open, the Inputs page, the switch there, back to the Tracker — where the chart sits.
//   cd raptor-port && node scripts/handpass/c301/kr6-look2.mjs --out <folder> --dist dist
import * as L from '../a282/a282-lib.mjs'
const { check, row, sleep } = L
L.lot('kr6-look2', 'c301 kr6-look2 v1')

const editorOn = s => s.page.evaluate(() => /Done editing chart/.test(document.getElementById('arrangeBtn')?.textContent || ''))
const unsaved = s => s.page.evaluate(() => /unsaved/i.test(document.querySelector('#page-tracker')?.innerText || ''))
const boxUp = s => s.page.evaluate(() => { const d = document.getElementById('dlgModal'); return !!d && d.getBoundingClientRect().width > 1 })
const firstBall = s => s.page.evaluate(() => { const b = [...document.querySelectorAll('#flowSvg .ball')].find(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.top > 120 && r.bottom < innerHeight - 40 }); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })
const ballsInView = s => s.page.evaluate(() => [...document.querySelectorAll('#flowSvg .ball')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }).length)
async function openEditor(s) {
  if (!(await L.shown(s, '#arrangeBtn')) && (await L.shown(s, '#sylMenuBtn'))) await L.press(s, '#sylMenuBtn', null, 500)
  if (await L.shown(s, '#arrangeBtn')) await L.press(s, '#arrangeBtn', null, 800)
  return editorOn(s)
}

/* ---------------- H — desktop: a held drag through the switch */
{
  const p = await L.profile({ size: L.DESK }); const s = await L.win(p, '')
  await L.signIn(s, 'ad', 'a'); await L.go(s, 'tracker'); await sleep(1500)
  const on = await openEditor(s)
  const b = await firstBall(s)
  if (!on || !b) row('H the held drag', 'NOT WALKED', { editor: on, ball: b }, [])
  else {
    await s.page.mouse.move(b.x, b.y); await s.page.mouse.down()
    for (let i = 1; i <= 6; i++) { await s.page.mouse.move(b.x + i * 8, b.y + i * 6); await sleep(30) }
    const moved = await s.page.evaluate(({ x, y }) => { const e = document.elementFromPoint(x + 48, y + 36); return !!e && !!e.closest('.ball, g') }, b)
    await L.shot(s, 'H-held-drag')
    await s.page.focus('#roleBadge'); await s.page.keyboard.press('Enter'); await sleep(1200)
    await L.shot(s, 'H-switched-still-held')
    await s.page.mouse.up(); await sleep(1500)
    await L.shot(s, 'H-after-lift')
    const r = { editor: await editorOn(s), unsaved: await unsaved(s), box: await boxUp(s), badge: await s.page.evaluate(() => document.getElementById('roleBadge')?.textContent?.trim()) }
    row('H the premise: the ball dragged under the held mouse', moved ? 'PASS' : 'RECORD', { moved }, ['H-held-drag.png'])
    check('H after the switch and the lift: member view, the editor closed, nothing unsaved, no box (READING D2827 — a held press ended first)', /Member/.test(r.badge || '') && !r.editor && !r.unsaved && !r.box, r, ['H-after-lift.png'])
  }
  await p.ctx.close()
}

/* ---------------- P — desktop and phone: the switch made from another page, back to the Tracker */
for (const [tag, size] of [['d', L.DESK], ['p', L.PHONE]]) {
  const p = await L.profile({ size }); const s = await L.win(p, '')
  await L.signIn(s, 'ad', 'a'); await L.go(s, 'tracker'); await sleep(1500)
  const on = await openEditor(s)
  await L.shot(s, `P${tag}-editor-open`)
  await L.go(s, 'inputs'); await sleep(800)
  /* v2: on a phone the badge is not drawn on Inputs — the ☰ menu's "Switch to the member view" line instead */
  let pressed = (await L.shown(s, '#roleBadge')) ? await L.press(s, '#roleBadge', null, 1200) : null
  if (!pressed) {
    await L.press(s, '#burger', null, 700)
    const ok = await s.page.evaluate(() => { const a = [...document.querySelectorAll('button, a')].find(e => /Switch to the member view/.test(e.textContent || '') && e.getBoundingClientRect().width > 1); if (a) a.setAttribute('data-c301', '1'); return !!a })
    if (ok) pressed = await L.press(s, '[data-c301="1"]', null, 1200)
  }
  await L.go(s, 'tracker'); await sleep(1500)
  await L.shot(s, `P${tag}-back-on-tracker`)
  const r = { editorOpenFirst: on, switched: !!pressed, editor: await editorOn(s), ballsInView: await ballsInView(s) }
  if (!pressed) row(`P${tag} the switch from the Inputs page`, 'NOT WALKED', r, [])
  else check(`P${tag} back on the Tracker after a switch made on Inputs: the editor closed, the chart in view (balls on screen)`, on && !r.editor && r.ballsInView > 0, r, [`P${tag}-back-on-tracker.png`])
  await p.ctx.close()
}
await L.finish()
