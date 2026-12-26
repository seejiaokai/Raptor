// a288-r-badge v1 (the re-walk of BL3 / BL4, chat A288, 5 Dec 26) — R1: the view-only badge never looks pressable (fixed
// eca8e1554; the walk's W30), and R2's first half: one badge, one set of letters (fixed b48f6aeef). World: a288-r-world.mjs.
//   R1  desktop: Hunter on 150 (View only) — the badge at rest and under the mouse: its cursor (and the cursor of whatever
//       the browser finds under the point), its fill, edge and shadow; pictured, cropped, rest and hover; a click and a
//       double-click change nothing. Ranger's own "Ranger · Member" on 142 the same. Hunter on 149 and 142: a button, the
//       pointing hand. Every read calibrated: rest against hover, the view-only badge against the button.
//   R2f desktop: the computed letters of "Hunter · View only" (150), "Ranger · Member" (142), "Hunter · Admin" (142).
//   R2m the phone: Hunter on 150, the ☰ menu's Account line.
//   cd raptor-port && node scripts/handpass/a288/a288-r-badge.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/r
import { readFileSync } from 'node:fs'
import * as L from './a288-r-lib.mjs'
const { say, row, check, J, sleep } = L
/* (v3: `--dist D:/wt/a283-dist-2002a7f94` — the build before both badge fixes — runs the same reads into r1-r2-before/,
   to calibrate them: there the view-only badge should read the pointing hand and the other letters) */
L.lot(/a283-dist/.test(L.DIST) ? 'r1-r2-before' : 'r1-r2', 'a288-r-badge v3')
const WORLD = JSON.parse(readFileSync('C:/Users/User/AppData/Local/Temp/claude/s/551298434042/scratchpad/r/world.json', 'utf8'))
const B = '#roleBadge'
/* the badge's look now, read from its computed style and from what the browser finds under its middle */
const look = s => s.page.evaluate(() => {
  const b = [...document.querySelectorAll('#roleBadge')].find(e => e.getBoundingClientRect().width > 1); if (!b) return null
  const r = b.getBoundingClientRect(), c = getComputedStyle(b)
  const under = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
  return { words: b.textContent.replace(/\s+/g, ' ').trim(), tag: b.tagName, hovered: b.matches(':hover'), cursor: c.cursor, underIsBadge: !!under && (under === b || b.contains(under)), underCursor: under ? getComputedStyle(under).cursor : null,
    bg: c.backgroundColor, border: `${c.borderTopWidth} ${c.borderTopStyle} ${c.borderTopColor}`, shadow: c.boxShadow, outline: `${c.outlineWidth} ${c.outlineStyle}`, color: c.color,
    font: { family: c.fontFamily, size: c.fontSize, weight: c.fontWeight, spacing: c.letterSpacing, transform: c.textTransform },
    box: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }
})
const sameLook = (a, b) => a.bg === b.bg && a.border === b.border && a.shadow === b.shadow && a.color === b.color
async function restHover(s, tag) {
  await s.page.mouse.move(5, 600); await sleep(400)
  const rest = await look(s); const pr = await L.shot(s, `${tag}-rest`, B)
  const bx = rest.box; await s.page.mouse.move(bx.x + bx.w / 2, bx.y + bx.h / 2); await sleep(500)
  const hov = await look(s); const ph = await L.shot(s, `${tag}-hover`, B)
  return { rest, hov, pics: [pr, ph] }
}
const where = s => L.where(s)
/* a click and a double-click on the badge's own box: nothing changes (the words, the page, the pages offered, no window) */
async function pressTwice(s, tag) {
  const b0 = await look(s), w0 = await where(s), pg0 = await L.barPages(s)
  await L.press(s, B, `${tag}-click`, 700)
  const b1 = await look(s), w1 = await where(s)
  const bx = b1.box; await s.page.mouse.dblclick(bx.x + bx.w / 2, bx.y + bx.h / 2); await L.shot(s, `${tag}-dblclick-0`); await sleep(700)
  const pd = await L.shot(s, `${tag}-dblclick`)
  const b2 = await look(s), w2 = await where(s), pg2 = await L.barPages(s)
  const same = b1.words === b0.words && b2.words === b0.words && J(w1) === J(w0) && J(w2) === J(w0) && J(pg2) === J(pg0)
  return { same, saw: { words: [b0.words, b1.words, b2.words], w0, w2, pages: [pg0, pg2] }, pics: [`${tag}-click-0.png`, `${tag}-click.png`, `${tag}-dblclick-0.png`, pd] }
}
const fonts = {}

const p = await L.profile({ state: WORLD }); const s = await L.win(p)
await L.signIn(s, 'ad2')
/* ---- Hunter on 150 (View only) */
await L.pick(s, '150')
say('  in view', await L.inView(s))
const h150 = await restHover(s, 'R1-hunter-150')
fonts['Hunter · View only (150)'] = h150.rest.font
check('R1 Hunter on 150: "Hunter · View only" is plain words — at rest and under the mouse the cursor is not the pointing hand, and no edge, fill or shadow appears under the mouse',
  /* (v2: the first run asserted the edge as "0px or none" — the badge's edge is 1px of a colour with no opacity,
     rgba(0, 0, 0, 0): no edge seen. The assert now reads the edge's colour; attempt 1 kept apart as the script's) */
  h150.rest.words === 'Hunter · View only' && h150.rest.tag === 'SPAN' && h150.hov.hovered && h150.hov.underIsBadge && h150.rest.cursor !== 'pointer' && h150.hov.cursor !== 'pointer' && h150.hov.underCursor !== 'pointer' && sameLook(h150.rest, h150.hov) && /rgba\(0, 0, 0, 0\)|transparent/.test(h150.hov.bg) && /rgba\([^)]*, 0\)$|transparent$|^0px|none/.test(h150.hov.border) && h150.hov.shadow === 'none',
  { rest: h150.rest, hover: h150.hov }, h150.pics)
const t150 = await pressTwice(s, 'R1-hunter-150')
check('R1 Hunter on 150: a click and a double-click on the badge change nothing (its words, the page, the pages offered, no window)', t150.same, t150.saw, t150.pics)
/* ---- Hunter on 149 and 142: a button, the pointing hand */
for (const n of ['149', '142']) {
  await L.pick(s, n)
  const h = await restHover(s, `R1-hunter-${n}`)
  if (n === '142') fonts['Hunter · Admin (142)'] = h.rest.font
  if (n === '149') fonts['Hunter · Admin (149)'] = h.rest.font
  check(`R1 Hunter on ${n}: "Hunter · Admin" is a button with the pointing hand (at rest and under the mouse)`, h.rest.words === 'Hunter · Admin' && h.rest.tag === 'BUTTON' && h.rest.cursor === 'pointer' && h.hov.hovered && h.hov.underCursor === 'pointer',
    { rest: h.rest, hover: h.hov, hoverLooksDifferent: !sameLook(h.rest, h.hov) }, h.pics)
}
await s.page.mouse.move(5, 600)
/* ---- Ranger on 142: his own "Ranger · Member" */
await L.as(s, 'us')
const r142 = await restHover(s, 'R1-ranger-142')
fonts['Ranger · Member (142)'] = r142.rest.font
/* (v2: a member's label keeps its resting fill and grey edge (eca8e1554, "its resting edge kept") — the first run asserted
   no fill at all, the script's over-reach; the assert is now the brief's: no pointing hand, nothing appearing under the
   mouse — the hover look equal to the rest look) */
check('R1 Ranger on 142: "Ranger · Member" is plain words — no pointing hand at rest or under the mouse; under the mouse its look (fill, edge, shadow, colour) is its resting look',
  r142.rest.words === 'Ranger · Member' && r142.rest.tag === 'SPAN' && r142.hov.hovered && r142.hov.underIsBadge && r142.rest.cursor !== 'pointer' && r142.hov.underCursor !== 'pointer' && sameLook(r142.rest, r142.hov) && r142.hov.shadow === 'none',
  { rest: r142.rest, hover: r142.hov }, r142.pics)
const tr = await pressTwice(s, 'R1-ranger-142')
check('R1 Ranger on 142: a click and a double-click on "Ranger · Member" change nothing', tr.same, tr.saw, tr.pics)
await p.ctx.close()

/* ---- R2: one set of letters */
const fam = Object.values(fonts).map(f => f.family)
check('R2 the computed letters of "Hunter · View only" (150), "Ranger · Member" (142) and "Hunter · Admin" (142) are the same — family, size, weight, spacing', new Set(fam).size === 1 && new Set(Object.values(fonts).map(f => J(f))).size === 1, fonts, [])

/* ---- R2m: the phone's ☰ Account line on 150 */
const q = await L.profile({ size: L.PHONE, state: WORLD }); const t = await L.win(q)
await L.signIn(t, 'ad2'); await L.pickAny(t, '150')
const inV = await L.inView(t)
await L.menuOpen(t, 'R2m-hunter-150-menu')
const acct = await L.acctRead(t)
const pm = await L.shot(t, 'R2m-hunter-150-menu-acct', '#drawer .drawer-panel')
check('R2 the phone, Hunter on 150: the ☰ Account line reads "Signed in as Hunter · View only", no switch', inV === '150' && /Signed in as\s*Hunter · View only/.test(acct.line || '') && !acct.switchBtn, { inView: inV, acct }, ['R2m-hunter-150-menu-0.png', 'R2m-hunter-150-menu.png', pm])
await L.menuClose(t)
await L.finish()
