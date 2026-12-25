// the demo's lines as the screen shows them, and shared reads
import * as L from './lib.mjs'
export const M13 = ['09:40H: FIRST WAVE VL IN TIME + WX/NOTAMS', '10:40H: FIRST WAVE RU IN TIME + WX/NOTAMS']
export const M20 = ['05:40H: FIRST WAVE VL IN TIME + WX/NOTAMS', '05:40H: FIRST WAVE RU IN TIME + WX/NOTAMS']
/* the In-time lines inside each saved week */
export async function rows(w, quiet) {
  await w.page.waitForTimeout(600)
  const s = await L.store(w.page); let t = ''
  for (const k of Object.keys(s).sort()) if (/^raptor:weeks\//.test(k)) t += k.slice(13) + ' ' + (s[k].match(/"intimes":\[[^\]]*\]/g) || []).join(' ') + '\n'
  if (!quiet) L.say('  saved weeks:\n' + t)
  return t
}
/* the count and the lines of All changes, in the week of 20 Jul then of 13 Jul; null = do not check */
export async function histBoth(w, n20, n13) {
  for (const [iso, n] of [['2026-07-20', n20], ['2026-07-13', n13]]) {
    await L.toDate(w, iso)
    const t = await L.history(w, 'hist-' + iso.slice(8)), c = (t.match(/All changes (\d+)/) || [, '0'])[1]
    const body = t.split('Who\n').pop().replace(/\n/g, ' | ').slice(0, 420)
    if (n != null) L.check(+c === n, `All changes, week of ${iso}: ${n} expected`, c + ': ' + body)
    else L.say('  All changes ' + iso + ' ' + c + ': ' + body)
  }
}
export const undoState = p => p.evaluate(() => { const o = id => { const b = [...document.querySelectorAll('#' + id)].find(b => b.getBoundingClientRect().width); return !b ? 'absent' : b.disabled || b.getAttribute('aria-disabled') === 'true' ? 'off' : 'on' }; return 'undo ' + o('undoBtn') + ', redo ' + o('redoBtn') })
