// rr-b-5 v1 (walker B) - how long the "Undid: ..." note stands over his row on the phone (Undo from the war, last man)
import * as L from './rr-b-lib.mjs'
const { sleep, say, row } = L
console.log('rr-b-5 v1')
const DAY = '2026-02-09'
L.lot('note', 'rr-b-5 v1')
const s = await L.newRun(L.PHONE)
await L.signIn(s, 'ad'); await L.goTo(s, 'leavewar'); await sleep(1500)
const ids = await L.rowIds(s); const pid = ids[ids.length - 1]
await L.placeLL(s, pid, DAY, 'n-01')
await sleep(4000)
await L.toTop(s)
await s.page.evaluate(([pid, iso]) => {
  window.__n = []; const t0 = performance.now(); let on = true
  const tick = () => { if (!on) return; const t = document.getElementById('toastEl'); const r = t && t.getBoundingClientRect(); const vis = r && r.width > 1 && getComputedStyle(t).opacity !== '0'
    const row = document.querySelector(`#page-leavewar [data-testid="row-${pid}"]`); const rr = row && row.getBoundingClientRect()
    window.__n.push([Math.round(performance.now() - t0), vis ? Math.round(r.top) : null, vis ? Math.round(r.bottom) : null, rr ? Math.round(rr.top) : null, rr ? Math.round(rr.bottom) : null, Math.round(scrollY), vis ? t.textContent.trim().slice(0, 30) : null]); requestAnimationFrame(tick) }
  window.__stop = () => { on = false }; requestAnimationFrame(tick)
}, [pid, DAY])
const b = await L.boxOf(s, '#undoBtn')
await s.page.touchscreen.tap(b.x + b.w / 2, b.y + b.h / 2)
await sleep(5000)
const fr = await s.page.evaluate(() => { window.__stop(); return window.__n })
const withNote = fr.filter(f => f[1] !== null)
say('frames', fr.length, 'note first at', withNote[0] && withNote[0][0], 'last at', withNote.length && withNote[withNote.length - 1][0])
const cov = withNote.filter(f => f[3] !== null && f[1] < f[4] && f[2] > f[3])
say('frames where the note box overlaps his row', cov.length, 'of', withNote.length, 'first overlap', JSON.stringify(cov[0]), 'last', JSON.stringify(cov[cov.length - 1]))
row('NOTE phone: how long the Undid note covers the last man row', 'RECORD', { noteFrom: withNote[0] && withNote[0][0], noteTo: withNote.length && withNote[withNote.length - 1][0], overlapFrames: cov.length, sampleRow: cov[0] }, [])
await L.finish()
