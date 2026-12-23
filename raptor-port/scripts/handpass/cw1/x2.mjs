import * as I from './lib.mjs'
await I.run('x2', ['cr'], async (w, k) => {
  for (const s of ['week', 'board']) {
    await I.show(w, s, 0)
    I.rec(s, await w.page.evaluate(r => [...document.querySelectorAll(r + ' .empty[data-slot], ' + r + ' .empty-slot[data-slot], ' + r + ' [data-slot$=".+"]')].filter(e => e.getClientRects().length && (r !== '#eWeek' || e.closest('.day')?.dataset.day === '0')).map(e => { const b = e.getBoundingClientRect(); return `${e.dataset.slot} <${e.tagName}.${e.className}> ${Math.round(b.width)}x${Math.round(b.height)} "${e.textContent}" beside ${e.previousElementSibling?.textContent}` }), I.root(s)))
  }
  I.rec('slots', await w.page.evaluate(() => [...document.querySelectorAll('#schedBoard [data-slot]')].filter(e => e.getClientRects().length).map(e => e.dataset.slot + '=' + e.className + '=' + e.textContent.slice(0, 12)).slice(0, 70)))
})
