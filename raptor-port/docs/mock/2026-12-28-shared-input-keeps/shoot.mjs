// Approved as drawn, with the three of make2.py: his D4761, 28 Dec 26. The pictures: img/.
// The drawings of [SHARED-INPUT-KEEPS] (his D4760), put onto the running app. Usage: shoot.mjs p|d
// Real: every window, card and bell. Drawn in: what the draw functions add, each marked data-drawn.
import { readFileSync, writeFileSync } from 'node:fs'
import * as L from './lib.mjs'
const { say, hit, vis, sleep } = L
const size = process.argv[2] || 'p'
L.setLog('log-' + size)
const items = JSON.parse(readFileSync(new URL('./world.json', import.meta.url), 'utf8'))
const W = JSON.parse(readFileSync(new URL('./words.json', import.meta.url), 'utf8'))
const B = 'Range safety brief', D = 'Range duty', WED = '2027-01-06', SAT = '2027-01-09', MORE = ['Tally', 'Drifter', 'Cinch']
const crops = {}
/* the whole screen is saved; the crop is the box round what is named */
const pic = async (s, name, sels, pad = 8) => {
  const box = await s.page.evaluate(([sels, pad]) => {
    const r = sels.flatMap(q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length)).map(e => e.getBoundingClientRect())
    if (!r.length) return null
    const x = Math.max(0, Math.min(...r.map(b => b.left)) - pad), y = Math.max(0, Math.min(...r.map(b => b.top)) - pad)
    return [x, y, Math.min(innerWidth, Math.max(...r.map(b => b.right)) + pad) - x, Math.min(innerHeight, Math.max(...r.map(b => b.bottom)) + pad) - y]
  }, [sels, pad])
  if (!box) throw new Error('nothing to picture: ' + name)
  await s.page.screenshot({ path: `${L.OUT}/${size}-${name}.png` })
  crops[name] = box; say('   [pic]', name, box.map(Math.round))
}
const yes = s => async () => { await hit(s, vis(s, '[data-testid="oilconf-yes"], [data-testid="oilconf"] button:has-text("Yes")').first(), 300); await hit(s, vis(s, '[data-testid="oilconf"] button').last(), 900) }
const FOOT = '.airpop-foot'
/* Ranger files it for Hex alone, then adds the others: so Hex's window can be changed today (D4665), and the drawing stands on a real one */
const make = async (s, type, title, day) => {
  await L.file(s, { type, title, day, people: ['Hex'], drop: ['Ranger'], pics: false, oil: yes(s) })
  await L.openRow(s, title)
  if (!(await vis(s, '#inpEditPop [data-pp]').count())) await hit(s, '[data-testid="pp-several"]', 300)
  for (const p of MORE) await L.puck(s, p, true)
  await hit(s, '#inpEditSave', 900); await L.afterSave(s, yes(s)); say('row', await L.rowText(s, title))
}
/* DRAWN: "Take me out" beside Delete, the button those named have today */
const drawOut = s => s.page.evaluate(() => {
  const del = document.querySelector('#inpEditDel'); if (document.querySelector('[data-drawn="out"]')) return
  const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn'; b.textContent = 'Take me out'; b.dataset.drawn = 'out'; del.after(b)
})
/* Delete's look at rest, read before it is pressed and put back once its card hangs from another button: under the finger or the mouse it is lit */
const restOf = s => s.page.evaluate(() => { const c = getComputedStyle(document.querySelector('#inpEditDel')); window.__rest = [c.backgroundColor, c.backgroundImage, c.borderColor, c.color, c.boxShadow] })
/* DRAWN: the unsaved line on the real Delete card, under the names, as a second line of the same kind; the card grows upward */
const drawLine = (s, w) => s.page.evaluate(w => {
  const c = document.querySelector('.askcard'), n = c.querySelector('.askcard-sub'), was = c.getBoundingClientRect()
  const e = n.cloneNode(); e.textContent = w; e.dataset.drawn = 'unsaved'; n.after(e)
  c.style.top = (parseFloat(c.style.top) || 0) - (c.getBoundingClientRect().bottom - was.bottom) + 'px'
}, w)
/* DRAWN: the real Delete card, its words changed, hung from another button by ui/AskCard.tsx's own sums */
const drawCard = (s, at, q, sub, btns) => s.page.evaluate(([at, q, sub, btns]) => {
  const c = document.querySelector('.askcard'), ctl = document.querySelector(at), fr = ctl.closest('.floatwin, .bidsheet, [role="dialog"], dialog').getBoundingClientRect()
  c.querySelector('.askcard-q').textContent = q
  const n = c.querySelector('.askcard-sub'); if (sub) n.textContent = sub; else n.style.display = 'none'
  const bs = [...c.querySelectorAll('.askcard-btns .abtn')], keep = [bs[0], bs[bs.length - 1]]
  bs.forEach(b => { b.style.display = 'none' })
  keep.forEach((b, i) => { b.style.display = ''; b.textContent = btns[i]; b.style.flex = '1 1 0' })
  c.dataset.drawn = 'card'
  const del = document.querySelector('#inpEditDel').style, [bg, im, bc, co, sh] = window.__rest
  del.transition = 'none'; del.backgroundColor = bg; del.backgroundImage = im; del.borderColor = bc; del.color = co; del.boxShadow = sh
  const r = ctl.getBoundingClientRect(), o = c.getBoundingClientRect(), inside = fr.width - 8 >= 304
  const lo = inside ? Math.max(8, fr.left + 4) : 8, hi = inside ? Math.min(innerWidth - 8, fr.right - 4) : innerWidth - 8
  let left = (r.left + r.right) / 2 > (fr.left + fr.right) / 2 ? r.right - o.width : r.left
  left = Math.min(Math.max(left, lo), Math.max(lo, hi - o.width))
  const below = r.bottom + 9 + o.height <= innerHeight - 8, top = below ? r.bottom + 9 : r.top - 9 - o.height
  c.style.left = (parseFloat(c.style.left) || 0) + left - o.left + 'px'; c.style.top = (parseFloat(c.style.top) || 0) + top - o.top + 'px'
  c.classList.remove('ac-below', 'ac-above', 'ac-free'); c.classList.add(below ? 'ac-below' : 'ac-above')
  c.style.setProperty('--ac-px', Math.round((r.left + r.right) / 2 - left) + 'px')
  const e = c.getBoundingClientRect(); return { card: [e.x, e.y, e.width, e.height].map(Math.round), at: [r.x, r.y, r.width, r.height].map(Math.round) }
}, [at, q, sub, btns])
/* the ring that shows him what is new: an outline, which takes no room; checked not to move the box */
const ring = (s, sel, off = 3) => s.page.evaluate(([sel, off]) => {
  const box = e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].join() }
  for (const e of document.querySelectorAll(sel)) { const was = box(e); e.style.outline = '2px solid #ffb020'; e.style.outlineOffset = off + 'px'; if (box(e) !== was) throw new Error('the ring moved ' + sel) }
}, [sel, off])
const footSays = s => s.page.evaluate(() => {
  const f = [...document.querySelectorAll('.airpop-foot')].find(e => e.getClientRects().length), box = e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round).join(' ') }
  return [box(f), ...[...f.children].filter(k => k.textContent.trim() || k.querySelector('svg')).map(k => (k.textContent.trim() || 'icon') + ' @ ' + box(k))]
})
const cardOff = async s => { await s.page.keyboard.press('Escape'); await sleep(300); await L.closeFloats(s) }
await L.run(size, async () => {
  const s = await L.world(size, 'k-' + size, items)
  await L.signIn(s, 'ranger'); await make(s, 'Meeting', B, WED); await make(s, 'Duty', D, SAT)
  /* today: one named in it, and one not named in it */
  await L.as(s, 'tally'); await L.openRow(s, B); say('tally today', await footSays(s)); await pic(s, '9-today', [FOOT])
  await L.as(s, 'outlaw'); await L.openRow(s, B); say('outlaw today', await footSays(s)); await pic(s, '10-today', [FOOT])
  await s.page.evaluate(w => { const t = document.querySelector('[data-testid="inped-ro"]'); t.textContent = w; t.dataset.drawn = 'line' }, W.line); await ring(s, '[data-drawn="line"]')
  say('outlaw new', await footSays(s)); await pic(s, '10-new', [FOOT])
  /* new: one named in it */
  await L.as(s, 'hex'); await L.openRow(s, B); say('hex real', await footSays(s))
  await drawOut(s); say('hex new', await footSays(s)); await ring(s, '[data-drawn="out"]'); await pic(s, '9-new', [FOOT]); await pic(s, '9-window', ['.inpedwin', '#inpEditPop'], 4)
  await vis(s, '#inpEditRmk').first().fill('Bring the new range card'); await s.page.evaluate(() => { document.querySelector('[data-drawn="out"]').style.outline = '' })
  await restOf(s); await hit(s, '#inpEditDel', 500); say('delete card', await s.page.evaluate(() => document.querySelector('.askcard').innerText)); await pic(s, '9-delete', [FOOT, '.askcard'])
  await drawLine(s, W.unsaved); await ring(s, '[data-drawn="unsaved"]', 1); await pic(s, '9-delete-new', [FOOT, '.askcard']); await s.page.evaluate(() => document.querySelector('[data-drawn="unsaved"]').remove())
  say('out card', await drawCard(s, '[data-drawn="out"]', 'Take yourself out of this input? It stays for the other 3 people.', W.unsaved, ['Take me out', 'Stay in'])); await ring(s, '.askcard-sub', 1)
  await pic(s, '9-card', [FOOT, '.askcard']); await cardOff(s)
  /* several taken off in one Save */
  await L.openRow(s, B); for (const p of MORE) await L.puck(s, p, false)
  await drawOut(s); say('picked', await L.picked(s)); await s.page.evaluate(() => document.querySelector('.pp-top').scrollIntoView({ block: 'center' })); await sleep(300); await pic(s, '11-picks', ['.pp-top'])
  await restOf(s); await hit(s, '#inpEditDel', 500)
  say('off card', await drawCard(s, '#inpEditSave', W.offq, W.offnames, [W.offyes, W.offno])); await ring(s, '.askcard'); await pic(s, '11-card', [FOOT, '.askcard']); await cardOff(s)
  /* the bell: two real lines, their words changed */
  for (const t of [D, B]) { await L.openRow(s, t); await vis(s, '#inpEditRmk').first().fill('Bring the new range card'); await hit(s, '#inpEditSave', 900); await L.afterSave(s, yes(s)) }
  await L.as(s, 'tally'); await L.closeFloats(s); await hit(s, '#notifyBell', 800)
  const set = w => s.page.evaluate(w => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(line => {
    const k = Object.keys(w).find(k => line.innerText.includes(k))
    const t = [...line.querySelectorAll('*')].reverse().find(e => (e.textContent || '').trim().endsWith('· Hex'))
    if (t && k) { t.textContent = w[k] + ' · Hex'; line.dataset.drawn = 'bell'; t.dataset.said = '1'; line.dataset.k = k }
    return line.innerText.split('\n').join(' / ')
  }), w)
  say('bell real', await set({})); await pic(s, '12-real', ['[data-testid="bell-list"]'], 4)
  say('bell new', await set({ [D]: W.oil, [B]: W.doc })); await ring(s, '.bl-line[data-drawn]', -3); await pic(s, '12-oil', [`.bl-line[data-k="${D}"]`], 0); await pic(s, '12-doc', [`.bl-line[data-k="${B}"]`], 0)
  say('bell gone', await set({ [D]: W.gone })); await pic(s, '12-gone', [`.bl-line[data-k="${D}"]`], 0)
  say('errors', s.errs); await s.ctx.close()
})
writeFileSync(`${L.OUT}/crops-${size}.json`, JSON.stringify(crops))
await L.end()
