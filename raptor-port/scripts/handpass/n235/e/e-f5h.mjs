// e-f5h v1 - walker E: a lead from the re-walk at PC200 - Hunter's own row, pressed in its half showing under the band,
// opened nothing. Is that the band or his own row? (1) Hunter's row pressed whole in the middle of the screen; (2) again
// half under the band (as in e-rw1); (3) another man's row pressed at the same depth under the band. Hunter, jump142.
import { open, signIn, users, shot, say, J, closeAll, done, toTop, toY, settle, sleep, openRowInfo, wheel } from './e-lib.mjs'
const DZ = +(process.env.E_DZ || 2)
say('e-f5h v1', DZ)
const s = await open('jump142', { dz: DZ }); const P = s.page
await signIn(s, 'ad2'); await users(s)
const Y = () => P.evaluate(() => Math.round(scrollY))
const rowBox = cs => P.evaluate(cs => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs); if (!r) return null; const q = r.getBoundingClientRect(), t = r.querySelector('.acc-tap').getBoundingClientRect(); const cs2 = getComputedStyle(document.documentElement); const L = (parseFloat(cs2.scrollPaddingTop) || 0) + (parseFloat(cs2.getPropertyValue('--pin-band')) || 0); return { top: Math.round(q.top), bottom: Math.round(q.bottom), tapTop: Math.round(t.top), tapBottom: Math.round(t.bottom), x: Math.round(t.left + Math.min(200, t.width / 2)), L: Math.round(L), vh: innerHeight } }, cs)
const out = []
async function bring(cs, wantTop) {
  await toTop(s); await toY(s, 1300)
  for (let i = 0; i < 30; i++) { const b = await rowBox(cs); if (!b) return null; const d = b.top - wantTop; if (Math.abs(d) <= 3) return b; await wheel(s, Math.max(-300, Math.min(300, d)), 600, 300); await settle(s) }
  return rowBox(cs)
}
for (const [cs, how] of [['Hunter', 'mid'], ['Hunter', 'half'], ['Hornet', 'half'], ['Fable', 'half']]) {
  await P.keyboard.press('Escape'); await sleep(300)
  const b = await bring(cs, how === 'mid' ? 200 : 111)
  if (!b) { out.push({ cs, how, none: true }); continue }
  const y = how === 'mid' ? Math.round((b.tapTop + b.tapBottom) / 2) : Math.round(Math.min(b.tapBottom - 4, b.L + (b.tapBottom - b.L) / 2))
  const under = await P.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return (e?.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || '') + ' ' + (e?.className || e?.tagName) }, [b.x, y])
  const y0 = await Y(); await P.mouse.click(b.x, y); await sleep(700); await settle(s)
  const o = await openRowInfo(s)
  const r = { cs, how, box: b, pressY: y, under, y0, y1: await Y(), opened: o?.name || null, rowTop: o?.top, edBottom: o?.bottom }
  out.push(r); say('F5H', J(r)); await shot(s, `RW-F5H-pc${Math.round(DZ * 100)}-${cs}-${how}`)
}
say('errs', s.errs)
await done(s); await closeAll()
