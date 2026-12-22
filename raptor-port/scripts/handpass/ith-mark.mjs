/* The amendment mark on a changed In-time line, straight after the change and later, on the board and the week: a line with a
   height beside an ordinary one, so a missing mark is told apart from this job's work ([INTIME-BOX-HEIGHTS], D2977). Monday, WAVE 1.
   node … ith-mark.mjs board | week [Tab | Enter | away] */
import * as I from './ith-lib.mjs'
const surf = process.argv[2] || 'board', leave = process.argv[3] || 'Tab', D = 0, G = 0
console.log(`ith-mark v2 ${surf} ${leave} · build ${I.bundle()}`)
let code = 1
try {
  for (const [name, i, text] of [['ordinary', 1, 'RU IN TIME 1045'], ['height', 0, 'VL 500 FT IN TIME 0900']]) {
    const w = await I.world()
    await I.show(w, 'board', D)
    I.record(`${name}: publish`, await I.LIB.publish(w.page, D))
    await I.show(w, surf, D)
    const seen = async when => I.record(`${name}: ${when}`, await w.page.evaluate(sel => {
      const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length); if (!e) return 'no line'
      const c = getComputedStyle(e), a = document.activeElement
      return { mark: (e.getAttribute('data-aln') || e.getAttribute('data-alc') || '-') + ' ' + c.textDecorationLine + ' ' + c.textDecorationStyle + ' ' + c.color, words: e.textContent,
        caret: a === document.body ? 'nowhere' : `${a.tagName} ${a.getAttribute('data-edkey') || a.getAttribute('data-txt') || a.className}`.slice(0, 60) }
    }, I.lineSel(surf, D, G, i).replace(':visible', '')))
    await I.typeLine(w, surf, D, G, i, text, leave); await seen('0.5 s after')
    await I.sleep(1500); await seen('2 s after')
    await I.waveShot(w, surf, D, G, `mark-${surf}-${leave}-${name}-1-typed`)
    /* away and back, nothing reloaded */
    if (surf === 'board') { await I.LIB.closeBoard(w.page); await I.show(w, 'board', D) } else { await I.show(w, 'board', D); await I.show(w, 'week', D) }
    await I.sleep(500); await seen('closed and opened again')
    I.record('errors', w.errors); await w.browser.close()
  }
  code = 0
} catch (e) { console.log('STOPPED ' + (e.stack || e)) }
await I.finishWalk(code)
