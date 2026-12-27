// sw-draw — chat A278, 4 Dec 26: [USERS-SWITCH-CLEARS-FILTER] (his D3293) drawn on the real app, before and after.
// A master admin (Saber) on Admin → Users of 142 ticks the Filter and types in the search, then picks 149 with the
// squadron picker. "Today" (2, 5) is the frozen build as it is: the ticks and the search carry over. "Proposed" (3, 6) is
// the same moment with the ticks and the search taken off BY THE APP'S OWN CONTROLS (the Showing line's Clear, the search
// box emptied) — exactly what the page draws with nothing ticked or typed; nothing injected, nothing restyled.
// Run: SW_ORIGIN=http://localhost:4781 node docs/mock/2026-12-04-users-switch-clears/sw-draw.mjs [phone|desktop|both]
// After the build, SW_AFTER=1 with the built bundle checks the pick itself clears both (no hand clear).
import { world, signIn, users, pick, shot, usersRead, setFind, tap, sleep, say, FACT, closeAll, boxOf } from './sw-lib.mjs'

const TICK = process.env.SW_TICK || 'seat:WSOs'
const FIND = process.env.SW_FIND || 'r'
const AFTER = !!process.env.SW_AFTER
const which = process.argv[2] || 'both'

/* the page's top: the top bar through the first rows of the list */
async function topClip(w) {
  const vp = w.page.viewportSize()
  const h = w.phone ? 700 : 640
  return { x: 0, y: 0, w: vp.width, h: Math.min(h, vp.height) }
}
const state = async w => {
  const r = await usersRead(w)
  const btn = await w.page.evaluate(() => {
    const b = [...document.querySelectorAll('#accFilter')].find(e => e.getBoundingClientRect().width > 1)
    return b ? { words: b.textContent.replace(/\s+/g, ' ').trim(), lit: b.classList.contains('on') } : null
  })
  const showing = await w.page.evaluate(() => {
    const e = [...document.querySelectorAll('#accShowing')].find(e => e.getBoundingClientRect().width > 1)
    return e ? e.textContent.replace(/\s+/g, ' ').trim() : null
  })
  return { head: r.head, find: r.find, btn, showing, people: r.people.length, names: r.people.map(p => p.name.split(' ')[0]).slice(0, 12), folds: r.folds.map(f => f.words) }
}

/* the place marked ON the elements (an outline takes no room — the drawing guide): the search box's frame, the Filter
   button and the squadron number at the top left; asserted to leave each box where it was */
async function mark(w) {
  const moved = await w.page.evaluate(() => {
    const vis = sel => [...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 })
    const box = document.querySelector('#accFind')
    const frame = box ? (box.closest('.od-find, .acc-find, label, .srch') || box.parentElement) : null
    const els = [frame, vis('#accFilter'), vis('.topbar .mark, .drawer-sqn .mark')].filter(Boolean)
    const before = els.map(e => JSON.stringify(e.getBoundingClientRect()))
    for (const e of els) { e.style.outline = '3px solid #ffb020'; e.style.outlineOffset = '3px' }
    return els.filter((e, i) => JSON.stringify(e.getBoundingClientRect()) !== before[i]).length + '/' + els.length
  })
  if (!moved.startsWith('0/')) throw new Error('a mark moved a box ' + moved)
}

async function run(phone) {
  const tag = phone ? 'p' : 'd'
  const w = await world({ phone })
  await signIn(w, 'ad')
  await users(w)
  await w.page.evaluate(() => window.scrollTo(0, 0))
  const s0 = await state(w)
  FACT(tag + '.142.plain', s0)
  /* the ticks and the search, by the app's own controls */
  await tap(w, '#accFilter', 500)
  await tap(w, `#accFilterPanel [data-ftick="${TICK}"]`, 500)
  await tap(w, '#accFilter', 500) // closes the panel
  await setFind(w, FIND)
  await w.page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0) })
  await sleep(400)
  const s1 = await state(w)
  FACT(tag + '.142.narrowed', s1)
  if (!s1.btn?.lit || s1.find !== FIND) throw new Error('premise: 142 not narrowed ' + JSON.stringify(s1))
  await mark(w)
  await shot(w, `${tag}1-142-narrowed`, await topClip(w))
  /* the pick */
  if (!(await pick(w, 149))) throw new Error('no pick of 149')
  await w.page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0) })
  await sleep(600)
  const s2 = await state(w)
  FACT(tag + '.149.after-pick', s2)
  await mark(w)
  await shot(w, `${tag}2-149-${AFTER ? 'built' : 'today'}`, await topClip(w))
  if (AFTER) {
    if (s2.btn?.lit || s2.find !== '') throw new Error('BUILT: the pick did not clear ' + JSON.stringify(s2))
    say('BUILT OK', tag)
  } else {
    if (!s2.btn?.lit || s2.find !== FIND) throw new Error('premise: today should carry the ticks and search ' + JSON.stringify(s2))
    /* the proposal: both taken off by the app's own controls */
    await tap(w, '#accShowingClear', 500)
    await setFind(w, '')
    await w.page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0) })
    await sleep(500)
    const s3 = await state(w)
    FACT(tag + '.149.proposed', s3)
    if (s3.btn?.lit || s3.find !== '') throw new Error('proposal not clear ' + JSON.stringify(s3))
    await mark(w)
    await shot(w, `${tag}3-149-proposed`, await topClip(w))
  }
  FACT(tag + '.boxes', { find: await boxOf(w, '#accFind'), filter: await boxOf(w, '#accFilter') })
  if (w.errs.length) say('ERRORS', tag, w.errs)
}

if (which !== 'desktop') await run(true)
if (which !== 'phone') await run(false)
await closeAll()
