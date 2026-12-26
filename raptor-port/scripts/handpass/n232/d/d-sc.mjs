// n232 d-sc v1 (chat 232, walker D, 2 Dec 26) - the scenario frame for walker D's U5 run: each scenario a fresh context
// from a saved world (.tmp/n232-d/<world>.json, made by d-world.mjs through the app), a sign-in, the squadron picked,
// Admin -> Users; console errors, page errors and 4xx collected per scenario; a script error ends the scenario as
// NOT WALKED with the error, never a FAIL.
import { mk, done, signIn, signOut, as, users, pick, hit, vis, say, sleep, J, map, compact, pShot, shot, shotEl, row, want, barSq, noteNow, waitNote, openRow, rowAt, tapRow, gTap, gOpen, gSet, GH, find, clearFind, tick, clearTicks, ticks, filterOpen, filterClose, boxOf, focusNow, lineBtn } from './d-lib.mjs'
import { load, ensure } from './d-world.mjs'
export * from './d-lib.mjs'
export { load, ensure, postOut, archive, restore, calPick, setLines, TODAY, PID, TT } from './d-world.mjs'

export async function sc(id, worldName, who, sq, fn) {
  if (!want(id)) return
  say('==== ' + id)
  await ensure(worldName)
  const s = await mk({ state: load(worldName) })
  s.id = id; s.n = 0
  try {
    if (who) { await signIn(s, who); if (sq && (await barSq(s)) !== String(sq)) await pick(s, sq); await users(s) }
    await fn(s)
  } catch (e) {
    say('  SCRIPT ERROR', id, String(e).slice(0, 400))
    try { await shot(s, `${id}-x-script-error`) } catch {}
    row(id, 'NOT WALKED (script error)', String(e).slice(0, 600))
  } finally {
    if (s.errs.length) row(id + '-errors', 'FINDING?', 'console/page errors or 4xx: ' + J(s.errs))
    else say('  no console errors, page errors or 4xx in', id)
    await done(s)
  }
}
/* a picture named <scenario>-<n>-<what> */
export const P = (s, what, opt) => pShot(s, `${s.id}-${++s.n}-${what}`, opt)
export const PE = (s, what, sel, pad) => shotEl(s, `${s.id}-${++s.n}-${what}`, sel, pad)
export const PV = (s, what) => shot(s, `${s.id}-${++s.n}-${what}`)
/* a picture of the page in page coordinates, from one element's top to another's foot */
export async function PB(s, what, topSel, botSel, pad = 10) {
  const b = await s.page.evaluate(([a, z]) => {
    const sh = e => e && e.getBoundingClientRect().width > 1
    const A = [...document.querySelectorAll(a)].find(sh), Z = [...document.querySelectorAll(z)].filter(sh).pop()
    if (!A || !Z) return null
    const ra = A.getBoundingClientRect(), rz = Z.getBoundingClientRect()
    return { x: Math.min(ra.left, rz.left), y: ra.top + scrollY, w: Math.max(ra.right, rz.right) - Math.min(ra.left, rz.left), h: rz.bottom - ra.top }
  }, [topSel, botSel])
  const name = `${s.id}-${++s.n}-${what}`
  if (!b) return shot(s, name)
  await s.page.screenshot({ path: `${(await import('./d-lib.mjs')).OUT}/${name}.png`, fullPage: true, clip: { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.w + 2 * pad, height: Math.max(30, b.h + 2 * pad) } })
  return name + '.png'
}
/* a row read: its callsign, grey number, second line, tag, "you", disabled, hover title, opened */
export const rowInfo = (s, sel) => s.page.evaluate(sel => {
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const sh = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const r = document.querySelector(sel); if (!r) return null
  const tap = r.querySelector('.acc-tap')
  return {
    name: (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(), nameAll: t(r.querySelector('.acc-name')),
    chip: [...r.querySelectorAll('.acc-sqn')].filter(sh).map(t).join(' '), sub: t(r.querySelector('.acc-sub')),
    tag: [...r.querySelectorAll('.od-po')].filter(sh).map(t).join(' '), dots: r.querySelectorAll('.dot, .acc-dot, [class*="dot"]').length,
    badge: [...r.querySelectorAll('.acc-role, .role-badge, .badge, [class*="badge"]')].filter(sh).map(t).join(' '),
    disabled: !!tap?.disabled, title: tap?.getAttribute('title') || r.getAttribute('title') || '', open: !!r.querySelector('.acc-edit'),
    text: t(r).slice(0, 300),
  }
}, sel)
/* the groups' open state */
export const folds = s => s.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#page-admin [data-group], #page-admin [data-fold], #accArchToggle')].map(b => [b.dataset.group || (b.dataset.fold ? 'f:' + (b.textContent.match(/\d{3}/) || [''])[0] : 'arch'), b.getAttribute('aria-expanded')])))
/* the bell: open it, read its lines (newest first, as drawn), press one by its words */
export async function bellOpen(s) { if (!(await vis(s, '[data-testid="bell-list"]').count())) await hit(s, '#notifyBell', 600) }
export async function bellLines(s) {
  await bellOpen(s)
  return s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()))
}
export async function bellClose(s) { if (await vis(s, '[data-testid="bell-list"]').count()) { await s.page.keyboard.press('Escape'); await sleep(300) } if (await vis(s, '[data-testid="bell-list"]').count()) await hit(s, '#notifyBell', 300) }
export async function bellTap(s, re) {
  await bellOpen(s)
  const l = vis(s, '[data-testid="bell-list"] .bl-line').filter({ hasText: re }).first()
  if (!(await l.count())) return false
  await hit(s, l, 1500); return true
}
/* Role on the opened row: the select set by its option's words, then Save; the row's words and the note read */
export async function setRole(s, label) {
  await s.page.selectOption('#accEdRole', { label }); await sleep(300)
  const before = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit .od-err, #page-admin .acc-edit .adm-note')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  await hit(s, '#accEdSave', 200)
  const note = await waitNote(s, 2500); await sleep(400)
  const after = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit .od-err, #page-admin .acc-edit .adm-note')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
  return { note, before, after, open: !!(await openRow(s)) }
}
/* the page as a compact string, logged */
export async function M(s, label) { const m = await map(s); const c = compact(m); say('  MAP ' + (label || '') + ': ' + c); return { m, c } }
/* the opened row, compact */
export async function OR(s, label) { const o = await openRow(s); say('  OPEN ' + (label || '') + ': ' + J(o)); return o }
