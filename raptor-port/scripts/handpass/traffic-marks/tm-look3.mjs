/* his look page, round 3 (chat 287, 5 Dec 26): the fresh Fable design check's three points drawn on the built app —
   I (a removed line says what it was: a bubble drawn over the real window, nothing built), J (the waiting ring's line
   1px, not 1.5px — today and drawn, at a desk at 100% and on his phone), K (every line removed: the dots at the
   sentence's edge and the typing list's sentence reworded — drawn). Every state is made through the app's own controls;
   the drawn changes are a style or a text laid on top of the real window for the picture only. run from raptor-port:
   TM_URL=http://localhost:4297/ TM_OUT=docs/mock/2026-12-04-traffic-look/img3 SZ=P DPR_P=3 node <this file>
   TM_URL=http://localhost:4297/ TM_OUT=docs/mock/2026-12-04-traffic-look/img3 SZ=D DPR_D=1 ONLY=J node <this file> */
import * as L from './tm-lib.mjs'
import * as X from './tm-fix.mjs'
const SZ = process.env.SZ || 'P'
const ONLY = process.env.ONLY || 'IJK'
const fresh = async (di) => { const w = await L.world(SZ); await L.signIn(w.p); await L.go(w.p, 'editsched'); await L.weekDay(w.p, di); return w }
const shot = async (p, name) => { const r = await L.rowsKey(p); L.log(`${name}: ${r}`); await L.airPic(p, `${name}-${SZ}`); return r }
const errs = []
const setPub = async (p, di, gi, lines) => {
  await L.weekDay(p, di)
  L.log('lines', await L.setLines(p, '#eWeek', di, gi, lines))
  L.log('publish', JSON.stringify(await L.publishDay(p, di)))
}
const THIN = '#airBody .trgone > span[data-aln]{border-width:1px !important}'

if (ONLY.includes('I')) { /* I: AL1 removed the HELO; Ranger's View-only window; then a bubble drawn under the dot */
  const { b, p } = await fresh(X.DI)
  await setPub(p, X.DI, X.GI, [X.F, X.H, X.K, X.R])
  await L.openAir(p, '#eWeek', X.DI, X.GI); await L.pressX(p, 1); await L.closeAir(p)
  L.log('AL1', JSON.stringify(await L.publishAL(p, X.DI)))
  await L.weekDay(p, X.DI, 'viewsched')
  L.log('view open', await L.openAir(p, '#vWeek', X.DI, X.GI))
  await shot(p, 'i1-today')
  const bubble = (head, line = X.H) => p.evaluate(([line, head]) => {
    document.querySelectorAll('.mockbub').forEach(n => n.remove())
    const d = document.querySelector('#airBody .trgone > span:is([data-alc],[data-aln])'); if (!d) return 'no dot'
    const r = d.getBoundingClientRect()
    const bub = document.createElement('div')
    bub.className = 'histbub mockbub'
    bub.style.cssText = `position:fixed;left:${Math.max(8, r.left - 14)}px;top:${r.bottom + 6}px;z-index:99999;max-width:300px`
    bub.innerHTML = `<div class="hb-what">${head}</div><ol class="hb-all"><li><span class="hb-chg">${line}</span></li></ol>`
    document.body.appendChild(bub)
    return `${Math.round(r.left)},${Math.round(r.top)}`
  }, [line, head])
  L.log('bubble at', await bubble('Removed at AL1'))
  await L.wait(p, 300)
  await L.pic(p, `i2-drawn-${SZ}`, '#airpop .airpop-box', 8)
  await L.closeAir(p)
  /* the same, waiting: Edit Schedule on the next day, the HELO ✕ before AL1 goes out */
  await L.go(p, 'editsched')
  await setPub(p, 2, 1, [X.F, X.H, X.K, X.R])
  await L.openAir(p, '#eWeek', 2, 1); await L.pressX(p, 1)
  L.log('bubble at', await bubble('Removed: goes out as AL1'))
  await L.wait(p, 300)
  await L.pic(p, `i3-waiting-drawn-${SZ}`, '#airpop .airpop-box', 8)
  /* the swap: the words of two lines swapped; the app draws a ring though nothing was removed */
  await L.closeAir(p)
  await setPub(p, 3, 1, ['AAA LINE', 'BBB LINE'])
  await L.openAir(p, '#eWeek', 3, 1)
  await L.typeLine(p, 0, 'BBB LINE'); await L.typeLine(p, 1, 'AAA LINE')
  L.log('bubble at', await bubble('Removed: goes out as AL1', 'BBB LINE'))
  await L.wait(p, 300)
  await L.pic(p, `i4-swap-drawn-${SZ}`, '#airpop .airpop-box', 8)
  errs.push(...p.errs); await b.close()
}
if (ONLY.includes('J')) { /* J: AL1 out removed the HELO (filled dot); the TANKER ✕ waits for AL2 (ring) — today, then 1px */
  const { b, p } = await fresh(X.DI)
  await setPub(p, X.DI, X.GI, [X.F, X.H, X.K, X.R])
  await L.openAir(p, '#eWeek', X.DI, X.GI); await L.pressX(p, 1); await L.closeAir(p)
  L.log('AL1', JSON.stringify(await L.publishAL(p, X.DI)))
  await L.openAir(p, '#eWeek', X.DI, X.GI); await L.pressX(p, 1)
  await shot(p, 'j1-today')
  const st = await p.addStyleTag({ content: THIN })
  await L.wait(p, 200)
  await shot(p, 'j2-thin')
  await st.evaluate(n => n.remove())
  await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
if (ONLY.includes('K')) { /* K: every line removed, waiting (typing list); then View-only after AL1 — today, then drawn */
  const { b, p } = await fresh(X.DI)
  await setPub(p, X.DI, X.GI, [X.T, X.F, X.K])
  await L.openAir(p, '#eWeek', X.DI, X.GI)
  for (let k = 0; k < 5; k++) { const n = await p.locator('#airBody [data-airi]').count(); if (!n) break; await L.pressX(p, n - 1) }
  await shot(p, 'k1-typing-today')
  const draw = (from, to) => p.evaluate(([from, to]) => {
    const words = [...document.querySelectorAll('#airBody div, #airBody span')].find(e => e.children.length === 0 && e.textContent.trim() === from)
    const dots = [...document.querySelectorAll('#airBody .trgone > span:is([data-alc],[data-aln])')]
    if (!words || !dots.length) return `words ${!!words} dots ${dots.length}`
    const dx = words.getBoundingClientRect().left - dots[0].getBoundingClientRect().left
    dots.forEach(d => { d.style.transform = `translateX(${dx}px)` })
    if (to) words.textContent = to
    return `moved ${Math.round(dx)}px`
  }, [from, to])
  L.log('drawn', await draw('No traffic booked yet — add a row.', 'No traffic booked. Add a row.'))
  await shot(p, 'k2-typing-drawn'); await L.closeAir(p)
  L.log('AL1', JSON.stringify(await L.publishAL(p, X.DI)))
  await L.weekDay(p, X.DI, 'viewsched')
  L.log('view open', await L.openAir(p, '#vWeek', X.DI, X.GI))
  await shot(p, 'k3-view-today')
  L.log('drawn', await draw('No traffic booked.', null))
  await shot(p, 'k4-view-drawn'); await L.closeAir(p)
  errs.push(...p.errs); await b.close()
}
L.log('ERRORS', JSON.stringify(errs))
