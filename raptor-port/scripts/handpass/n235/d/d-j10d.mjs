// d-j10d v1 - walker D: J10 (d) traced - Enter on "Incoming", quickly Shift+Tab, Enter on what has the keys; the focus
// and scrollY read after each key and every frame recorded. Run twice (REP), the second from a press by Tab from the column.
import { open, signIn, users, lit, line, shot, say, J, closeAll, done, toTop, settle, assertWhole, sleep, recStart, recStop, recSum, pressAt } from './d-lib.mjs'
say('d-j10d v1')
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const F = () => P.evaluate(() => { const a = document.activeElement; return { tag: a?.tagName, id: a?.id, jump: a?.dataset?.jump || null, head: a?.closest('[id$="Head"]')?.id || null, txt: (a?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30), y: Math.round(scrollY) } })
for (const rep of [1, 2]) {
  await toTop(s)
  if (rep === 1) await P.evaluate(() => document.querySelector('#page-admin .adm-jumps [data-jump="incoming"]').focus({ preventScroll: true }))
  else { await P.evaluate(() => document.querySelector('#page-admin .adm-jumps [data-jump="outgoing"]').focus({ preventScroll: true })); await P.keyboard.press('Tab') }
  const trace = [{ at: 'start', ...(await F()) }]
  await recStart(s)
  await P.keyboard.press('Enter'); trace.push({ at: 'after Enter', ...(await F()) })
  await sleep(60); trace.push({ at: '+60ms', ...(await F()) })
  await P.keyboard.press('Shift+Tab'); trace.push({ at: 'after Shift+Tab', ...(await F()) })
  await P.keyboard.press('Enter'); trace.push({ at: 'after Enter 2', ...(await F()) })
  await settle(s); await sleep(1800)
  const r = recSum(await recStop(s))
  trace.push({ at: 'rest', ...(await F()) })
  const L = await line(s)
  say('REP', rep, J({ trace, lit: r.litSeq, white: r.whiteSeq, lastScroll: r.lastScroll, y: L.y, max: L.max, heads: Object.fromEntries(Object.entries(L.heads).map(([k, v]) => [k, v.top])) }))
  await shot(s, `J10-d-trace-${rep}`)
}
say('errs', s.errs)
await done(s); await closeAll()
