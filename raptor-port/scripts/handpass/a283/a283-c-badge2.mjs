// a283-c-badge2 v1 (walker C, chat A283, 5 Dec 26) — W30's two follow-ups after the first run of a283-c-badge:
//  (a) the hover on "Hunter · View only" (150): the badge read at rest and under the mouse — cursor, edge colour and width,
//      fill — beside a member's own label (Ranger on 142) at rest and under the mouse; run on this build, and with
//      `--dist D:/wt/a282-dist-7897f97c8` for the member's label as it was (the build before BL3 has no View-only badge).
//  (b) the Tab key from the top bar's FIRST control (the first page name, focused by the keys' own start) through to the
//      first control after the bar — calibrated: the same walk on 142, where the badge IS a button, must stop on it.
//   cd raptor-port && node scripts/handpass/a283/a283-c-badge2.mjs --out docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/c [--dist …]
import { readFileSync } from 'node:fs'
import * as L from './a283-c-lib.mjs'
const { say, row, check, J, sleep } = L
const OLD = /a282-dist/.test(L.DIST)
L.lot(OLD ? 'badge2-before' : 'badge2', 'a283-c-badge2 v1')
const WORLD = JSON.parse(readFileSync('C:/Users/User/AppData/Local/Temp/claude/s/215878684019/scratchpad/walk-c/world.json', 'utf8'))
const BAR = '.topbar, header'
const look = s => s.page.evaluate(() => { const b = document.getElementById('roleBadge'); const c = getComputedStyle(b); return { words: b.textContent.trim(), tag: b.tagName, cls: b.className, cursor: c.cursor, border: `${c.borderTopWidth} ${c.borderTopColor}`, bg: c.backgroundColor, color: c.color, filter: c.filter } })
async function restHover(s, tag) {
  const rest = await look(s); const b = await L.badgeRead(s)
  await s.page.mouse.move(b.box.x + b.box.w / 2, b.box.y + b.box.h / 2); await sleep(700)
  const hov = await look(s)
  const pic = await L.shot(s, tag + '-hover', '#roleBadge')
  await s.page.mouse.move(700, 500); await sleep(400)
  const pr = await L.shot(s, tag + '-rest', '#roleBadge')
  return { rest, hov, pics: [pr, pic] }
}
const p = await L.profile({ state: OLD ? null : WORLD }); const s = await L.win(p)
await L.signIn(s, 'us')
const ranger = await restHover(s, 'ranger-142-member')
row(`(a) ${OLD ? 'BEFORE BL3' : 'this build'} — RECORD: Ranger's own "Member" label on 142 at rest and under the mouse`, 'RECORD', ranger, ranger.pics)
if (!OLD) {
  await L.as(s, 'ad2'); await L.pick(s, '150')
  const h = await restHover(s, 'hunter-150-viewonly')
  check('(a) Hunter on 150: under the mouse "Hunter · View only" shows no pointer hand and no edge appears (plain words, D2655 D10; the drawing e8-d-badge-r: no button edge or fill)', h.hov.cursor !== 'pointer' && /transparent|rgba\(0, 0, 0, 0\)/.test(h.hov.border) && h.rest.cursor !== 'pointer', h, h.pics)
  /* (b) the Tab walk from the bar's first control */
  async function tabWalk(tag) {
    await s.page.mouse.move(700, 500)
    const first = await s.page.evaluate(() => { const a = [...document.querySelectorAll('.topbar a, .topbar button, header a, header button')].find(e => e.getBoundingClientRect().width > 1); a.focus(); const r = a.getBoundingClientRect(); return { id: a.id || null, words: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 20), top: Math.round(r.top) } })
    const stops = [first]
    for (let i = 0; i < 30; i++) {
      await s.page.keyboard.press('Tab'); await sleep(60)
      const a = await s.page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(); const bar = document.querySelector('.topbar, header').getBoundingClientRect(); return { id: e.id || null, words: (e.textContent || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 24), inBar: r.top >= bar.top - 1 && r.bottom <= bar.bottom + 1 } })
      stops.push(a); if (a && !a.inBar) break
    }
    const pic = await L.shot(s, tag, BAR)
    return { stops, pic }
  }
  await L.pick(s, '142'); const t142 = await tabWalk('tab-walk-142-calibration')
  const cal = t142.stops.some(x => x && x.id === 'roleBadge')
  check('(b) calibration — on 142, where the badge IS a button, the same Tab walk stops on it', cal, { stops: t142.stops.map(x => x && `${x.id || ''}:${x.words}`) }, [t142.pic])
  await s.page.evaluate(() => document.activeElement?.blur())
  await L.pick(s, '150'); const t150 = await tabWalk('tab-walk-150')
  const on = t150.stops.some(x => x && x.id === 'roleBadge'), left = t150.stops.some(x => x && !x.inBar)
  check('(b) on 150 the Tab key goes from the bar\'s first control through every bar control and out of the bar without ever stopping on "Hunter · View only"', cal && !on && left, { stops: t150.stops.map(x => x && `${x.id || ''}:${x.words}${x.inBar ? '' : ' (page)'}`) }, [t150.pic])
}
await L.finish()
