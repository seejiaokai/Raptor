// d-s13g v1 (chat 227, walker D) - S13.g again, pictured whole: Personnel ticked, "zzqq", the Filter panel opened and left
// open - is the panel drawn whole over a short page? Kestrel on 149 (world.json). Also the same panel with no search (the
// long page) for comparison.
// node scripts/handpass/n227/d/d-s13g.mjs   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, users, sleep, say, J, find, clearFind, filterOpen, filterClose, tick, clearTicks, shot, row, TMP } from './d-lib.mjs'
say('d-s13g v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const panelBox = s => s.page.evaluate(() => {
  const p = document.querySelector('#accFilterPanel'); if (!p) return null
  const r = p.getBoundingClientRect()
  /* every ancestor that clips (overflow other than visible), and its box */
  const clips = []; for (let e = p.parentElement; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (c.overflow !== 'visible' || c.overflowY !== 'visible' || c.clipPath !== 'none') { const b = e.getBoundingClientRect(); clips.push({ el: (e.id ? '#' + e.id : '.' + String(e.className).split(' ')[0]), overflow: c.overflow + '/' + c.overflowY, top: Math.round(b.top), bottom: Math.round(b.bottom) }) } }
  /* is the panel's last tick box drawn on top at its own middle? */
  const ticks = [...p.querySelectorAll('[data-ftick]')]; const last = ticks[ticks.length - 1]; const lb = last.getBoundingClientRect()
  const at = document.elementFromPoint(lb.left + lb.width / 2, lb.top + lb.height / 2)
  return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), vh: innerHeight, clips, lastTick: last.dataset.ftick, lastTickBox: [Math.round(lb.top), Math.round(lb.bottom)], lastTickHit: !!(at && last.contains(at)), hitIs: at ? (at.id || at.className || at.tagName).toString().slice(0, 40) : null }
})
const s = await mk({ state: W('world.json') })
try {
  await signIn(s, 'kestrel'); await users(s)
  await tick(s, 'seat', 'Personnel'); await find(s, 'zzqq'); await filterOpen(s); await sleep(300)
  const a = await panelBox(s); const pa = await shot(s, 'S13-g2-panel-open-short-page')
  await filterClose(s); await clearFind(s); await filterOpen(s); await sleep(300)
  const b = await panelBox(s); const pb = await shot(s, 'S13-g2-panel-open-long-page')
  row('S13.g2 RECORD the Filter panel open over the short page ("Nobody matches." alone) beside the long page', a && a.lastTickHit ? 'PASS' : 'FAIL', `short page: ${J(a)} || long page: ${J(b)}`, [pa, pb])
  /* the same with no tick at all: "zzqq" alone, the panel opened, a real mouse press at the WSOs box's middle */
  await filterClose(s); await clearTicks(s); await find(s, 'zzqq'); await filterOpen(s); await sleep(300)
  const c = await panelBox(s)
  const wb = await s.page.evaluate(() => { const b = document.querySelector('#accFilterPanel [data-ftick="seat:WSOs"]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 } })
  await s.page.mouse.click(wb.x, wb.y); await sleep(400)
  const after = await s.page.evaluate(() => ({ panel: !!document.querySelector('#accFilterPanel'), wsos: document.querySelector('#accFilterPanel [data-ftick="seat:WSOs"]')?.getAttribute('aria-pressed') ?? null, fb: document.querySelector('#accFilter')?.textContent.trim() }))
  const pc = await shot(s, 'S13-g2-panel-open-zzqq-no-tick')
  row('S13.g2b "zzqq" alone (no tick), the panel opened, a mouse press on WSOs: is it pressable?', after.wsos === 'true' ? 'PASS' : 'FAIL', `panel ${J(c)}; pressed at ${J(wb)} -> ${J(after)}`, pc)
  row('S13g errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
} finally { await done(s); await closeAll() }
