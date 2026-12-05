// rw4-rec v1 - U6 re-walk of fix round 4 (3 Dec 26): a timed recorder run in the page, for either walker library.
// Every frame: time, scrollY, the lit jump(s), the white heading(s). Every event, timed: each press (pointerdown /
// touchstart, with the jump it landed on), each wheel, key, touchmove, scroll, and each change of a heading's white mark
// (data-jumpwhite on/fade/gone, by a MutationObserver - so the white's time is exact, not a frame's).
// Times are ms from recStart. Selectors cover the desktop's list (.adm-jump) and the phone's row (.od-jump).
const HEADS = [['people', 'accPeopleHead'], ['outgoing', 'accOutHead'], ['incoming', 'accInHead'], ['others', 'accOtherHead']]
const JSEL = '.od-jumps > button.od-jump[data-jump], #page-admin .adm-jumps button.adm-jump[data-jump]'
export const rec4Start = page => page.evaluate(([HEADS, JSEL]) => {
  const t0 = performance.now(), T = () => Math.round(performance.now() - t0)
  const out = { frames: [], ev: [] }
  let on = true
  const litNow = () => [...document.querySelectorAll(JSEL)].filter(b => b.getBoundingClientRect().width > 1 && b.classList.contains('on')).map(b => b.dataset.jump).join('+')
  const whNow = () => HEADS.filter(([k, id]) => document.getElementById(id)?.hasAttribute('data-jumpwhite')).map(([k]) => k).join('+')
  const f = () => { if (!on) return; out.frames.push([T(), Math.round(scrollY), litNow(), whNow()]); requestAnimationFrame(f) }
  const mo = new MutationObserver(ms => { for (const m of ms) { const k = HEADS.find(([, id]) => id === m.target.id)?.[0]; out.ev.push([T(), 'white', k, m.target.getAttribute('data-jumpwhite') ?? 'gone']) } })
  for (const [, id] of HEADS) { const e = document.getElementById(id); if (e) mo.observe(e, { attributes: true, attributeFilter: ['data-jumpwhite'] }) }
  const jumpOf = e => e?.closest?.('[data-jump]')?.dataset.jump || null
  const L = {
    pointerdown: e => out.ev.push([T(), 'press', jumpOf(e.target)]),
    touchstart: e => out.ev.push([T(), 'touch', jumpOf(e.target)]),
    wheel: e => out.ev.push([T(), 'wheel', Math.round(e.deltaY)]),
    keydown: e => out.ev.push([T(), 'key', e.key]),
    touchmove: e => out.ev.push([T(), 'touchmove']),
    scroll: () => out.ev.push([T(), 'scroll', Math.round(scrollY), litNow()]),
    scrollend: () => out.ev.push([T(), 'scrollend', Math.round(scrollY)]), // (v2: the browser's own end of scrolling)
  }
  for (const [n, fn] of Object.entries(L)) addEventListener(n, fn, { capture: true, passive: true })
  requestAnimationFrame(f)
  window.__r4 = { stop: () => { on = false; mo.disconnect(); for (const [n, fn] of Object.entries(L)) removeEventListener(n, fn, { capture: true }); return out } }
}, [HEADS, JSEL])
export const rec4Stop = page => page.evaluate(() => window.__r4.stop())
/* the summary: the lit sequence (with the time each began), the white's on-time per heading, the scrolls' first and last,
   the presses */
export function rec4Sum(r) {
  const fr = r.frames
  const litSeq = []
  for (const x of fr) if (!litSeq.length || litSeq.at(-1)[1] !== x[2]) litSeq.push([x[0], x[2]])
  const scrolls = r.ev.filter(e => e[1] === 'scroll')
  const presses = r.ev.filter(e => e[1] === 'press' || e[1] === 'touch')
  const inputs = r.ev.filter(e => ['wheel', 'key', 'touchmove'].includes(e[1]))
  const whites = r.ev.filter(e => e[1] === 'white')
  return {
    frames: fr.length, y0: fr[0]?.[1], y1: fr.at(-1)?.[1], litSeq: litSeq.map(([t, l]) => `${t}:${l || '-'}`).join(' '),
    litEnd: fr.at(-1)?.[2], whiteEv: whites.map(e => `${e[0]}:${e[2]}=${e[3]}`).join(' '),
    scrolls: scrolls.length, firstScroll: scrolls[0]?.[0] ?? null, lastScroll: scrolls.at(-1)?.[0] ?? null,
    presses: presses.map(e => `${e[0]}:${e[1]}:${e[2]}`).join(' '), inputs: inputs.map(e => `${e[0]}:${e[1]}${e[2] != null ? ':' + e[2] : ''}`).join(' '),
    twoLit: fr.filter(x => x[2].includes('+')).length, noneLit: fr.filter(x => !x[2]).length,
  }
}
/* the time the white went on for heading k, and the lit jump at every frame after time t */
export const whiteOnAt = (r, k) => r.ev.find(e => e[1] === 'white' && e[2] === k && e[3] === 'on')?.[0] ?? null
export const pressAtT = (r, k) => r.ev.find(e => (e[1] === 'press' || e[1] === 'touch') && e[2] === k)?.[0] ?? null
export const litAfter = (r, t) => [...new Set(r.frames.filter(x => x[0] >= t).map(x => x[2]))]
/* where each heading stands against the app's stopping line (the root's pad = bar + --pin-band, + 8) */
export const heads = page => page.evaluate(HEADS => {
  const cs = getComputedStyle(document.documentElement)
  const ln = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0) + 8
  const o = { line: Math.round(ln * 10) / 10, y: Math.round(scrollY), max: Math.round(document.scrollingElement.scrollHeight - innerHeight) }
  for (const [k, id] of HEADS) { const e = document.getElementById(id); if (e && e.getBoundingClientRect().height > 0) o[k] = Math.round((e.getBoundingClientRect().top - ln) * 10) / 10 }
  return o
}, HEADS)
/* a finger that moves nothing, the stand-in (Playwright's WebKit has no drag): a touchmove sent to the page's list, as
   the pixel of movement in a real tap or a finger laid on the page sends one; nothing scrolled */
export const fingerNothing = page => page.evaluate(() => {
  const t = document.elementFromPoint(innerWidth / 2, innerHeight * 0.7) || document.body
  let ev
  try { ev = new TouchEvent('touchmove', { bubbles: true, cancelable: true }) } catch { ev = new Event('touchmove', { bubbles: true, cancelable: true }) }
  t.dispatchEvent(ev); return ev.constructor.name
})
