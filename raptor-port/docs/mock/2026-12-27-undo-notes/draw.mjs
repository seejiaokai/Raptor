// "The rest of the Undo notes" (chat 603), drawn on the running app as drawing 1 of 26 Dec was. Each screen is reached by
// real presses; only the note's words (and, in 2 and 3, the grey of the Undo arrow) are laid in. argv: role,roled,place,sqn,redo,name
import { mk, signIn, go, pickSqn, hit, vis, sleep, log, done, shot, world, save } from './lib.mjs'
import { users, sqns, find, openRow, line, dayNote, arrows, toast, press } from './steps.mjs'
const ONLY = (process.argv[2] || '').split(',').filter(Boolean)
const L = {
  role: 'Can’t undo that, because you’ve changed access on 149 since. Ranger’s role is still Admin. Change it back on Admin → Users. Press Undo again for your older change: a day note.',
  place: 'Can’t undo that, because you’ve changed the roster on 149 since. 142’s place is still set to East base, not Home base. Change it back on Admin → Squadrons.',
  sqn: 'Can’t undo that, because you’ve changed access on 149 since. 150 is still set up, and can’t be removed now.',
  redo: 'Can’t redo that, because you’ve changed access on 149 since. Ranger still has no View of 149. Change it on Admin → Users. Press Redo again for your newer change: a day note.',
  name: 'Ranger is taken on the roster now, so this can’t be undone.' }
/* a dashed purple ring round what is new, on a still screen, just before the picture (as on 26 Dec) */
const ring = (s, sels, pad = 4) => s.page.evaluate(([sels, pad]) => {
  document.querySelectorAll('.mk-ring').forEach(x => x.remove())
  for (const q of sels) for (const e of document.querySelectorAll(q)) {
    const r = e.getBoundingClientRect(); if (!r.width) continue
    const d = document.createElement('div'); d.className = 'mk-ring'
    d.style.cssText = `position:fixed;z-index:2147483000;pointer-events:none;box-sizing:border-box;border:2px dashed #b98cff;border-radius:8px;left:${Math.max(1, r.left - pad)}px;top:${r.top - pad}px;width:${Math.min(innerWidth - 2, r.right + pad) - Math.max(1, r.left - pad)}px;height:${r.height + 2 * pad}px`
    document.body.appendChild(d)
  }
}, [sels, pad])
const amber = {}   // the app's own amber note, as a grey Undo raises it, for each size
async function note(size) {
  if (amber[size]) return
  const s = await mk(size); await signIn(s, 'ad', 'a'); if (size === 'p') { await users(s); await press(s, 'undo') }
  else { await sqns(s); await hit(s, '#sqNew', 500); await hit(s, '#sqNewSave', 500) }   // on a desktop a grey arrow raises no note: the app's own refusal of a squadron with no number
  amber[size] = await s.page.evaluate(() => { const t = document.getElementById('toastEl'); return { css: t.style.cssText, cls: t.className } })
  log('the amber note', size, await toast(s)); await s.ctx.close()
}
async function scene(k, size, st, fn) {
  if (ONLY.length && !ONLY.includes(k)) return
  const s = await mk(size, st && world(st))
  try { log('==', k, size); await fn(s) } catch (e) { log('ERR', k, String(e).slice(0, 700)); await shot(s, 'err-' + k).catch(() => {}) }
  await s.ctx.close()
}
/* the Undo arrow in the app's own greyed look (the app of 26 Dec still leaves it lit here) */
const grey = s => s.page.evaluate(() => { const g = document.getElementById('redoBtn'), u = document.getElementById('undoBtn'); u.className = g.className; if (g.disabled) u.disabled = true; if (g.getAttribute('aria-disabled')) u.setAttribute('aria-disabled', 'true') })
/* the screen made shorter so that the row and the note stand together; `foot` = what the note stands just under */
async function short(s, name, H, words, foot, rings = ['#toastEl'], crop) {
  const vw = s.page.viewportSize().width
  await s.page.setViewportSize({ width: vw, height: H }); await sleep(300)
  await s.page.evaluate(([css, w]) => { const t = document.getElementById('toastEl'); t.style.cssText = css.css; t.className = css.cls; t.removeAttribute('data-face'); t.textContent = w; t.style.border = '1px solid var(--adv)'; t.style.opacity = '1' }, [amber[s.size], words]); await sleep(200)
  await s.page.evaluate(f => { const e = [...document.querySelectorAll(f)].filter(x => x.getBoundingClientRect().height).pop(), t = document.getElementById('toastEl').getBoundingClientRect(); if (e) document.scrollingElement.scrollTop += e.getBoundingClientRect().bottom + 12 - t.top }, foot); await sleep(300)
  await ring(s, rings)
  log('  ', name, JSON.stringify(await toast(s)), '|', await arrows(s))
  log('  ', await s.page.evaluate(w => { const t = document.getElementById('toastEl'), r = t.getBoundingClientRect(); return JSON.stringify({ exact: t.textContent === w, cut: t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 1, box: [r.left, r.top, r.right, r.bottom].map(Math.round), screen: [innerWidth, innerHeight], sideways: document.documentElement.scrollWidth > innerWidth }) }, words))
  await shot(s, name, crop && await crop(s))
}
const editOne = async (s, n) => { await pickSqn(s, 149); await users(s); await line(s, n, 'view'); await pickSqn(s, 142) }

const role = async s => {
  await signIn(s, 'ad', 'a'); await dayNote(s); await users(s); await openRow(s, 'Ranger'); await s.page.selectOption('#accEdRole', { label: 'Admin' }); await sleep(300); await hit(s, '#accEdSave', 900); log('  role ->', await toast(s), '|', await arrows(s))
  await editOne(s, 'Osprey'); await users(s); await openRow(s, 'Ranger'); await sleep(4000)
}
if (!ONLY.length || ONLY.some(k => k !== 'roled')) await note('p')
await scene('role', 'p', null, async s => { await role(s); await short(s, '1-role', 398, L.role, '#accEdRole') })
await scene('place', 'p', 'east', async s => {
  await signIn(s, 'ad', 'a'); await sqns(s); log('  start', await arrows(s))
  await hit(s, '[data-unit] .acc-tap >> text=142', 500); await s.page.selectOption('#sqPlace', { label: 'East base' }); await hit(s, '#sqMoveSave', 900); log('  move ->', await toast(s), '|', await arrows(s))
  await pickSqn(s, 149); await users(s); await openRow(s, 'Osprey'); await hit(s, '#accEdArchive', 900); log('  archive ->', await toast(s), '|', await arrows(s))
  await pickSqn(s, 142); await sqns(s); await sleep(4000); log('  back on 142', await arrows(s)); await shot(s, '2-whole'); await grey(s)
  await short(s, '2-place', 320, L.place, '#sqPlaces', ['#toastEl', '#undoBtn'])
})
await scene('sqn', 'p', null, async s => {
  await signIn(s, 'ad', 'a'); await sqns(s); await hit(s, '#sqNew', 500); await s.page.fill('#sqNewNum', '150'); await s.page.selectOption('#sqNewAdmin', { label: 'Hunter · 142' }); await hit(s, '#sqNewSave', 1200); log('  add ->', await toast(s), '|', await arrows(s))
  await editOne(s, 'Osprey'); await sqns(s); await sleep(4000); log('  back on 142', await arrows(s)); await shot(s, '3-whole'); await grey(s)
  await short(s, '3-squadron', 304, L.sqn, '#sqPlaces', ['#toastEl', '#undoBtn'])
})
await scene('redo', 'p', null, async s => {
  await signIn(s, 'ad', 'a'); await users(s); await line(s, 'Ranger', 'view'); await dayNote(s)
  await press(s, 'undo'); log('  undo 1 ->', await toast(s), '|', await arrows(s)); await press(s, 'undo'); await sleep(500); log('  undo 2 ->', await toast(s), '|', await arrows(s))
  await editOne(s, 'Osprey'); await users(s); await openRow(s, 'Ranger'); await sleep(4000); log('  back on 142', await arrows(s)); await shot(s, '4-whole')
  await short(s, '4-redo', 345, L.redo, '.acc-edit [data-line]')
})
await scene('name', 'p', null, async s => {
  await signIn(s, 'ad', 'a'); await go(s, 'quals'); await hit(s, s.page.locator('#page-quals button', { hasText: 'Edit' }).filter({ visible: true }).first(), 600)
  const b = vis(s, '#page-quals input.qcs[value="Ranger"]'); await b.fill('Rocket'); await s.page.evaluate(() => document.activeElement?.blur()); await sleep(700); log('  rename ->', await toast(s), '|', await arrows(s))
  await users(s); await hit(s, '#accAddOpen', 600); await s.page.fill('#accAddCs', 'Ranger'); await s.page.selectOption('#accAddSeat', 'FCP'); await s.page.selectOption('#accAddCat', 'C'); await hit(s, '#accAdd', 1200); log('  add ->', await toast(s), '|', await arrows(s))
  await find(s, 'Ranger'); await sleep(4000); await press(s, 'undo'); log('  undo, the app today ->', await toast(s), '|', await arrows(s)); await shot(s, '5-whole')
  await short(s, '5-callsign', 330, L.name, '.acc-row[data-person] .acc-tap')
})
if (!ONLY.length || ONLY.includes('roled')) await note('d')
await scene('roled', 'd', null, async s => {
  await role(s); await shot(s, '1-whole')
  await short(s, '1-role', 592, L.role, '.acc-edit .acc-acts', ['#toastEl'], () => ({ x: 264, y: 0, w: 950, h: 592 }))
})
await done()
