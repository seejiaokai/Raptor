/* [AL-LOOK] FULL walk, walker B — reopens a store the staging run saved (its own port) at one size and reads + pictures
   every mark of Wednesday on Edit Schedule, the board, and View-only Sched (working and issued), each mark framed by
   itself. ALW_LOOK=1 also opens the look back at AL1 (the week's plans menu, then the board's own).
   ALW_URL ALW_OUT ALW_TAG ALW_SCR  ALW_STATE=<saved json> ALW_NAME=<state name> ALW_SIZE=D|P node scripts/handpass/alw-b-look.mjs */
import * as L from './alw-lib.mjs'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
const SCR = process.env.ALW_SCR, STATE = process.env.ALW_STATE, NAME = process.env.ALW_NAME || 'x', SIZE = process.env.ALW_SIZE || 'D'
const LOOK = process.env.ALW_LOOK === '1', PAGES = (process.env.ALW_PAGES || 'edit,board,view').split(',')
const DI = 2
/* a desktop at a 1.25 pixel scale (the closest this driver gives to a real window at 125%; not a real window) */
L.SIZES.D125 = { eng: L.SIZES.D.eng, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 } }
L.log('alw-b-look v1', NAME, SIZE, STATE)
const { b, p } = await L.world(SIZE, STATE)
await L.signIn(p)
const st = await L.dayState(p, DI)
L.log('reopened: Wednesday', JSON.stringify(st))
L.check(`open-${NAME}-${SIZE}`, st.orig === true, 'the saved world reopened with Wednesday published', st)
const MSEL = '[data-alc],[data-aln],.algone,.alkey,.stgone'
/* the deeper read: every mark plus every store chip and in-time line inside root, with ::before / ::after and the drawn line */
const deep = root => p.evaluate(([root, MSEL]) => {
  const R = document.querySelector(root); if (!R) return { none: root }
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }
  const ps = (e, w) => { const a = getComputedStyle(e, w); return a.content && a.content !== 'none' && a.content !== 'normal' ? { c: a.content, w: a.width, h: a.height, bg: a.backgroundColor, bgi: a.backgroundImage === 'none' ? '' : a.backgroundImage.slice(0, 80), bb: a.borderBottomStyle + ' ' + a.borderBottomWidth + ' ' + a.borderBottomColor, bt: a.borderTopStyle + ' ' + a.borderTopColor, col: a.color, pos: a.position + ' ' + a.top + '/' + a.right + '/' + a.bottom + '/' + a.left, disp: a.display } : null }
  const rows = []
  const els = new Set([...R.querySelectorAll(MSEL), ...R.querySelectorAll('[data-store],.itline,[data-airkey],.airbtn')])
  for (const e of els) {
    if (!vis(e)) continue
    const cs = getComputedStyle(e), r = e.getBoundingClientRect()
    rows.push({ cls: e.tagName.toLowerCase() + '.' + String(e.className).trim().split(/\s+/).join('.'),
      key: e.getAttribute('data-txt') || e.getAttribute('data-slot') || e.getAttribute('data-bfld') || e.getAttribute('data-fill') || e.getAttribute('data-store') || e.getAttribute('data-area') || e.getAttribute('data-atime') || e.getAttribute('data-itline') || e.getAttribute('data-air') || '',
      st: e.hasAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : e.hasAttribute('data-alo') ? 'old' + e.getAttribute('data-alc') : e.hasAttribute('data-alc') ? 'new' + e.getAttribute('data-alc') : '',
      text: ((e.value != null && /INPUT|TEXTAREA/.test(e.tagName)) ? e.value : (e.innerText || '')).replace(/\s+/g, ' ').trim().slice(0, 50),
      ph: e.getAttribute('placeholder') || e.getAttribute('data-ph') || '',
      color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle + ' ' + cs.textDecorationColor + ' ' + cs.textDecorationThickness + ' off' + cs.textUnderlineOffset,
      border: cs.borderTopStyle + ' ' + cs.borderTopColor, outline: cs.outlineStyle === 'none' ? '' : cs.outlineStyle + ' ' + cs.outlineColor, bg: cs.backgroundColor, bgi: cs.backgroundImage === 'none' ? '' : cs.backgroundImage.slice(0, 120),
      before: ps(e, '::before'), after: ps(e, '::after'), box: [r.x, r.y, r.width, r.height].map(Math.round) })
  }
  return rows
}, [root, MSEL])
let shotN = 0
/* frame each marked element by itself: scrolled into view (centre), clipped with 30px round it */
async function frame(root, page, rows) {
  const loc = p.locator(`${root} :is(${MSEL})`)
  const n = await loc.count(); const files = []
  for (let i = 0; i < n; i++) {
    const e = loc.nth(i)
    const bb0 = await e.boundingBox().catch(() => null); if (!bb0 || bb0.width === 0) continue
    const info = await e.evaluate(x => (x.getAttribute('data-txt') || x.getAttribute('data-slot') || x.getAttribute('data-bfld') || x.getAttribute('data-area') || x.getAttribute('data-atime') || x.className.split(' ')[0] || x.tagName).replace(/[^a-zA-Z0-9.]+/g, '_'))
    await e.evaluate(x => x.scrollIntoView({ block: 'center', inline: 'center' })); await L.wait(p, 60)
    const bb = await e.boundingBox(); if (!bb) continue
    const vw = p.viewportSize(), pad = 30
    const clip = { x: Math.max(0, bb.x - pad), y: Math.max(0, bb.y - pad) }
    clip.width = Math.min(vw.width - clip.x, bb.width + pad * 2); clip.height = Math.min(vw.height - clip.y, Math.min(bb.height, 300) + pad * 2)
    if (clip.width < 4 || clip.height < 4) continue
    const f = `${L.TAG}-${NAME}-${SIZE}-${page}-${String(++shotN).padStart(3, '0')}-${info}.png`
    await p.screenshot({ path: path.join(L.OUT, f), clip }); files.push(f)
  }
  return files
}
const out = { name: NAME, size: SIZE, st }
async function readPage(page, root) {
  const rows = await deep(root); const key = await L.keyLine(p, root)
  const files = await frame(root, page, rows)
  out[page] = { rows, key, files }
  L.log(`READ ${NAME} ${SIZE} ${page}: ${rows.length} rows, ${files.length} pictures, key "${key && key.text}"`)
}
if (PAGES.includes('edit')) { await L.weekDay(p, DI); await readPage('edit', L.daySel(DI)) }
if (PAGES.includes('board')) { await L.weekDay(p, DI); await L.openBoard(p, DI); await readPage('board', '#schedBoard'); await L.closeBoard(p) }
if (PAGES.includes('view')) {
  await L.go(p, 'viewsched'); await L.weekDay(p, DI, 'viewsched')
  const vsel = `#vWeek select[data-vwork="${DI}"]`
  const has = await p.locator(vsel).count()
  out.viewPicker = has ? await p.locator(vsel).inputValue() : null
  await readPage('view-' + (out.viewPicker || 'only'), L.daySel(DI, 'v'))
  if (has) { const other = out.viewPicker === 'issued' ? 'working' : 'issued'; await p.selectOption(vsel, other); await L.wait(p, 700); await readPage('view-' + other, L.daySel(DI, 'v')); await p.selectOption(vsel, out.viewPicker); await L.wait(p, 400) }
  await L.go(p, 'editsched')
}
if (LOOK) {
  /* the week's look back at AL1 */
  await L.weekDay(p, DI)
  await p.locator(`#eWeek [data-planmenu="${DI}"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
  const r1 = p.locator('.wavemenu [data-planpv]').filter({ hasText: /AL1/ }).filter({ visible: true }).first()
  if (await r1.count()) { await r1.click(); await L.wait(p, 900); await readPage('look1-edit', L.daySel(DI)); const back = p.locator(`#eWeek [data-golive="${DI}"]`).filter({ visible: true }).first(); if (await back.count()) { await back.click(); await L.wait(p, 600) } else L.log('no way back on the week') }
  else L.log('NO AL1 row in the week plans menu')
  /* the board's own look back */
  await L.openBoard(p, DI)
  const bm = p.locator(`#schedBoard [data-planmenu="${DI}"]`).filter({ visible: true }).first()
  if (await bm.count()) {
    await bm.click(); await L.wait(p, 500)
    const r2 = p.locator('.wavemenu [data-planpv]').filter({ hasText: /AL1/ }).filter({ visible: true }).first()
    if (await r2.count()) { await r2.click(); await L.wait(p, 900); await readPage('look1-board', '#schedBoard'); const back = p.locator(`#schedBoard [data-golive="${DI}"]`).filter({ visible: true }).first(); out.boardBack = await back.count(); if (out.boardBack) { await back.click(); await L.wait(p, 600) } }
    else L.log('NO AL1 row in the board plans menu')
  } else L.log('NO plans menu on the board')
  await L.closeBoard(p)
}
out.errs = p.errs
writeFileSync(path.join(SCR, `b-look-${NAME}-${SIZE}.json`), JSON.stringify(out, null, 1))
L.log('errors', JSON.stringify(p.errs))
await b.close()
