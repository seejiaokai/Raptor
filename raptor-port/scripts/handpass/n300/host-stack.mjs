// n300 host-stack v1 (6 Dec 26) - reads (never changes) what makes a stacking context above the Tracker's host, and the
// floating windows' layer, on the frozen build: for the Tracker-question-under-the-Calendar fix (FX2).
import * as K from './kr-d-lib.mjs'
const { say, sleep } = K
const s = await K.open('base')
await K.signIn(s, 'ad2')
await K.go(s, 'tracker'); await sleep(1500)
const r = await s.page.evaluate(() => {
  const out = []
  let e = document.querySelector('.trk-host') || document.getElementById('page-tracker')
  while (e && e !== document.documentElement) {
    const c = getComputedStyle(e)
    out.push(`${e.tagName}#${e.id}.${String(e.className).slice(0, 40)} pos=${c.position} z=${c.zIndex} tr=${c.transform} contain=${c.contain} iso=${c.isolation} cv=${c.contentVisibility} op=${c.opacity} filt=${c.filter} wc=${c.willChange}`)
    e = e.parentElement
  }
  return out
})
for (const l of r) say(l)
await K.done(s); await K.closeAll()
