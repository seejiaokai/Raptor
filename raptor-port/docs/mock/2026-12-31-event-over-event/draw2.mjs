/* [EVENT-WINDOW-LEADS] 27 and 28, the two designs drawn over the running app (chat 706, 31 Dec 26). Nothing in the app is changed.
   DRAWN: the amber line above Save, in the approved line's own style (.evloses, docs/mock/2026-12-31-lw-windows-keys/v2.mjs). What A leaves on the grid is REAL: the same event made on Event 2 through the app itself.
   Words: words.json beside this file. Where each marked thing stands: boxes.json, for crop.py. */
import { readFileSync, writeFileSync } from 'node:fs'
import { play, OUT, WIN } from './kit.mjs'
const W = JSON.parse(readFileSync(OUT + 'words.json', 'utf8')), BOX = {}
const ev = (l, n) => `[data-testid="event-${l}-2026-12-${n}"]`, bar = (l, n) => `[data-testid="event-band-${l}-2026-12-${n}"]`
const CSS = `#page-leavewar .bidsheet .evloses { flex: none; margin: 0; font-size: 12.5px; font-weight: 700; line-height: 1.45; color: #F2C879; overflow-wrap: anywhere; }`
/* a picture, and where the things it is about stand in it */
const pic = async (s, name, sel) => {
  await s.wait(300)
  BOX[(s.phone ? 'p-' : 'd-') + name] = await s.p.evaluate(sel => sel.map(q => { const e = document.querySelector(q); if (!e) throw new Error('not there: ' + q); const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] }), sel)
  await s.shot(name)
}
const line = async (s, text) => {
  await s.p.addStyleTag({ content: CSS })
  const r = await s.p.evaluate(([w, text]) => {
    const said = document.querySelector(w + ' .evsaid'); said.querySelector('.evloses')?.remove()
    const l = document.createElement('p'); l.className = 'evloses'; l.textContent = text; said.prepend(l)
    const a = l.getBoundingClientRect(), v = said.getBoundingClientRect(), c = getComputedStyle(l)
    return { lines: Math.round(a.height / 18), whole: a.top >= v.top && a.bottom <= v.bottom + 1, size: c.fontSize, colour: c.color }
  }, [WIN, text])
  if (!r.whole) throw new Error('the line is cut: ' + JSON.stringify(r)); return JSON.stringify(r)
}
const off = async s => { await s.open(0, 16); await s.fill({ preset: 'Off day' }); await s.save() }
const camp = async s => { await s.open(0, 16); await s.fill({ name: 'Camp', to: 17 }); await s.save() }
const exercise = async (s, row) => { await s.open(row, 14); await s.fill({ name: 'Exercise', to: 18 }) }
const ph = async (s, row) => { await s.open(row, 14); await s.fill({ preset: 'PH', to: 18, repeat: true }) }
const L = WIN + ' .evloses'
await play({
  '27 windows': async (s, say) => {
    await off(s); await pic(s, 'before27', [ev(0, 16)]); await exercise(s, 0)
    say('A', await line(s, W.a27)); await pic(s, 'a27-window', [L]); say('B', await line(s, W.b27)); await pic(s, 'b27-window', [L])
  },
  '28 windows': async (s, say) => {
    await camp(s); await pic(s, 'before28', [bar(0, 16)]); await ph(s, 0)
    say('A', await line(s, W.a28)); await pic(s, 'a28-window', [L]); say('B', await line(s, W.b28)); await pic(s, 'b28-window', [L])
  },
  '27 A after': async (s, say) => { await off(s); await exercise(s, 1); await s.save(); say(await s.row()); await pic(s, 'a27-after', [ev(0, 16), bar(1, 14)]) },
  '28 A after': async (s, say) => { await camp(s); await ph(s, 1); await s.save(); say(await s.row()); await pic(s, 'a28-after', [bar(0, 16), ev(1, 14), ev(1, 15), ev(1, 16), ev(1, 17), ev(1, 18)]) },
  '27 today after': async (s, say) => { await off(s); await exercise(s, 0); await s.save(); say(await s.row()); await pic(s, 't27-after', [bar(0, 14)]) },
  '28 today after': async (s, say) => { await camp(s); await ph(s, 0); await s.save(); say(await s.row()); await pic(s, 't28-after', [bar(0, 16)]) },
})
writeFileSync(OUT + 'boxes.json', JSON.stringify(BOX))
