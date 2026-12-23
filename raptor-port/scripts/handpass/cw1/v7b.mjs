import * as I from './lib.mjs'
/* what "All changes" keeps of an Auto sort and of a change taken back by Undo — this build beside the live one */
await I.run('v7b', ['desk'], async (w, k) => {
  const s = 'board', all = async () => {
    await I.press(w, '#schedBoard .dpendbtn'); await I.sleep(300); await I.press(w, w.page.locator('.chgwin .win-tab', { hasText: 'All changes' }).first(), { noscroll: true })
    const t = await w.page.evaluate(() => [...document.querySelectorAll('.chgwin .cw-body .cw-g')].map(g => g.innerText.replace(/\s+/g, ' ').slice(0, 420)))
    await I.shot(w, 'v7-desk-board-after-sort-and-undo'); await I.press(w, w.page.locator('.chgwin .win-x:visible').first(), { noscroll: true }); return t
  }
  await I.show(w, s, 0); await I.typeLine(w, s, 0, 0, 0, '1100H: FIRST WAVE', 'Enter'); await I.press(w, '#schedBoard [data-sortsec="w.0.0"]'); I.rec(I.TAG + 'after Auto sort', [(await I.read(w, s)).stored, await all()])
  await I.typeLine(w, s, 0, 0, 0, '1045H: X', 'Enter'); await I.undoB(w, s); I.rec(I.TAG + 'after a change and its Undo', [(await I.read(w, s)).stored, await all()])
  // the split by a new line in place of the comma
  await I.mon1(w, s, 'VL IN TIME 09:00, RU IN TIME 10:00'); await I.press(w, I.lineSel(s, 0, 0, 0)); await I.key(w, 'Home'); for (let i = 0; i < 16; i++) await I.key(w, 'ArrowRight'); await I.key(w, 'Delete'); await I.key(w, 'Delete'); await I.key(w, 'Shift+Enter'); await I.key(w, 'Tab'); await I.sleep(300); await I.press(w, I.blankSel(s, 0), { fx: .02, fy: .1 })
  I.rec(I.TAG + 'the split', [(await I.read(w, s)).stored, (await all())[0]])
})
