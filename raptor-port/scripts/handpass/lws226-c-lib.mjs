// lws226-c-lib.mjs — walker C's reads (chat 226's FULL check, PR 875), on top of walker B's (lws226-b-lib.mjs) and A's driver.
// Set process.env.OUT (and PORT) BEFORE importing: the A driver reads them once, at import.
//   The new build is served on 4226 (bundle index-q6Qfxm3C.js); the old build (main before tonight) on 4227 (index-DqXSy5nh.js).
const B = await import('./lws226-b-lib.mjs')
export { B }
export const L = B.L
export const { T, sleep, note, shot } = L
export const R = 'bane', C = 'psy', H = 'rocky'  // Ranger (pilot), Cutter (WSO), Hex (WSO)
export const BUNDLE = { 4226: 'assets/index-q6Qfxm3C.js', 4227: 'assets/index-DqXSy5nh.js' }

export async function prove(S) {
  const html = await (await fetch(L.BASE)).text()
  const m = html.match(/assets\/index-[^"]+\.js/)
  const want = BUNDLE[L.PORT]
  L.check(S, 'bundle', m && m[0] === want, `port ${L.PORT}: served bundle ${m && m[0]} (expected ${want})`)
}
/* the admin opens a month for bidding through the app's own "Open for bidding" window (b5m's recipe) */
export async function openBidding(S, month = '2026-12') {
  const P = S.P
  await B.grid(S)
  const tap = async loc => { await loc.scrollIntoViewIfNeeded().catch(() => {}); if (S.phone) await loc.tap(); else await loc.click(); await sleep(500) }
  await tap(P.locator(T('open-chip')))
  await tap(P.locator(`[data-testid="od-month-${month}"]`))
  if (await P.locator(T('od-apply')).isVisible().catch(() => false)) await tap(P.locator(T('od-apply')))
  if (await P.locator(T('open-dates-close')).isVisible().catch(() => false)) await tap(P.locator(T('open-dates-close')))
  return P.evaluate(() => document.querySelector('[data-testid="open-chip"]')?.textContent.trim())
}
/* every figure a balance case reads, in one go: LVE beside the name, the Balances row (both views), the person window */
export async function figs(S, pid, label) {
  await B.grid(S)
  const lve = await B.readLve(S.P, pid)
  const bal = await B.balRow(S, pid, label)
  const pw = await B.personWin(S, pid, label ? label + '-person' : null)
  return { lve: lve?.fb, bal: bal.bal, taken: bal.taken, pwText: pw?.text, pwLines: pw?.lines, pics: [...bal.pics, pw?.pic].filter(Boolean) }
}
/* the visible words of an element (parts with a width only) */
export const words = (P, sel) => P.evaluate(s => { const w = document.querySelector(s); if (!w) return null; return [...w.querySelectorAll('*')].filter(k => !k.children.length && k.getBoundingClientRect().width > 1 && k.textContent.trim()).map(k => k.textContent.trim()).join(' · ') }, sel)
/* the stored inputs of one man (the app's own list) */
export const inputsOf = (P, pid) => P.evaluate(p => window.INPUTS.filter(r => JSON.stringify(r).includes('"' + p + '"')).map(r => ({ iid: String(r.iid), type: r.type, date: r.date, end: r.endDate, half: r.half, allday: r.allday, raw: JSON.stringify(r).slice(0, 300) })).filter(r => /Dec/.test(r.date || '')), pid)
/* the top bar's Undo / Redo (the app's own buttons) */
export async function undo(S) { const b = S.P.locator('#undoBtn'); const on = await b.isEnabled().catch(() => false); const title = await b.getAttribute('title').catch(() => null); if (on) { if (S.phone) await b.tap(); else await b.click(); await sleep(700) } return { on, title } }
export async function redo(S) { const b = S.P.locator('#redoBtn'); const on = await b.isEnabled().catch(() => false); const title = await b.getAttribute('title').catch(() => null); if (on) { if (S.phone) await b.tap(); else await b.click(); await sleep(700) } return { on, title } }
/* toasts / notes left on screen */
export const toasts = P => P.evaluate(() => [...document.querySelectorAll('.toast, [role=status], [role=alert], .snack, #toast')].filter(e => e.getBoundingClientRect().width > 1 && e.textContent.trim()).map(e => e.textContent.trim().replace(/\s+/g, ' ')))
