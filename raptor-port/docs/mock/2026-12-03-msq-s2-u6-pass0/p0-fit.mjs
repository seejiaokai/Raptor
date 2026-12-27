// p0-fit - the phone's row of jumps (R4): each label's natural width in the app's filter chip, with and without its
// count, in the font the test browser draws (WebKit on Windows: Arial - see the report), against the row's width at each
// size and zoom; which of R4's three looks each gets, and where even the third overruns.
// node docs/mock/2026-12-03-msq-s2-u6-pass0/p0-fit.mjs   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, FACT, close, closeAll, DRAWTMP } from './p0-lib.mjs'
const st = n => JSON.parse(readFileSync(resolve(DRAWTMP, n + '.json'), 'utf8'))
const w = await world({ size: 'phone', state: st('jump142') })
try {
  await signIn(w, 'ad2'); await users(w)
  const m = await w.page.evaluate(() => {
    const host = document.querySelector('#page-admin .od-findrow')
    const nat = (word, n) => { const b = document.createElement('button'); b.className = 'fchip'; b.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;height:28px;display:inline-flex;align-items:center;gap:4px'; const a = document.createElement('span'); a.textContent = word; b.append(a); if (n != null) { const c = document.createElement('span'); c.textContent = n; b.append(c) } host.appendChild(b); const x = b.getBoundingClientRect().width; b.remove(); return Math.round(x * 10) / 10 }
    const pad = (() => { const b = document.createElement('button'); b.className = 'fchip'; host.appendChild(b); const c = getComputedStyle(b); const p = parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) + parseFloat(c.borderLeftWidth) * 2; b.remove(); return p })()
    const rowW = Math.round(host.getBoundingClientRect().width * 10) / 10
    const words = ['People', 'Outgoing', 'Incoming', 'Others']
    return { pad, rowW, withCount: words.map((x, i) => nat(x, ['59', '1', '1', '1'][i])), twoFig: words.map((x, i) => nat(x, ['59', '12', '10', '14'][i])), wordsOnly: words.map(x => nat(x)) }
  })
  /* the row is the card's width less its padding: 402 - 2x21 - 2x16 = 328 at 100% on his iPhone; a zoom divides the
     screen's CSS width */
  const rows = { 'iPhone 402 @100%': 328, 'iPhone @125%': 402 / 1.25 - 74, 'iPhone @150%': 402 / 1.5 - 74, 'iPhone @200%': 402 / 2 - 74, 'SE 375 @100%': 301, 'SE @125%': 375 / 1.25 - 74, 'SE @150%': 375 / 1.5 - 74, 'SE @200%': 375 / 2 - 74 }
  /* (the jumps take the chip with 2px each side, as the nav designer's 78px four do — "at the chip's own side padding the
     four do not fit 328px" — so each natural width less the chip's own padding, plus 4) */
  const slim = a => a.map(x => Math.round((x - m.pad + 4) * 10) / 10)
  m.withCount = slim(m.withCount); m.twoFig = slim(m.twoFig); m.wordsOnly = slim(m.wordsOnly)
  const sum = a => a.reduce((s, x) => s + x, 0) + 6 * (a.length - 1)
  const look = (r, wc) => (Math.max(...wc) <= (r - 18) / 4 ? 'equal' : sum(wc) <= r ? 'by words' : sum(m.wordsOnly) <= r ? 'no counts' : 'OVERRUNS even with no counts')
  const out = {}
  for (const [k, r] of Object.entries(rows)) out[k] = { row: Math.round(r), oneFig: look(r, m.withCount), twoFig: look(r, m.twoFig) }
  FACT('fit', { ...m, needs: { equalOneFig: Math.ceil(Math.max(...m.withCount) * 4 + 18), byWordsOneFig: Math.ceil(sum(m.withCount)), byWordsTwoFig: Math.ceil(sum(m.twoFig)), noCounts: Math.ceil(sum(m.wordsOnly)) }, looks: out })
} finally { await close(w); await closeAll() }
