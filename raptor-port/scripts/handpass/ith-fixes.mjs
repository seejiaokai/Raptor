/* The re-walk's recipe for the In-time heights fixes (D4315, D4316, 22 Dec 26): the red note, a formation whose callsign
   holds a height's mark, a pasted list or table, a published day. Monday, WAVE 1 (VL, RU), through the app's own controls.
   One group and size per run, so several run side by side: node … ith-fixes.mjs note|names|paste|published|owed [phone] */
import * as I from './ith-lib.mjs'
const group = process.argv[2] || 'note', phone = process.argv[3] === 'phone', T = `${group}-${phone ? 'ph' : 'dk'}`
console.log(`ith-fixes v3 ${T} · build ${I.bundle()}`)
const D = 0, G = 0, NB = '\u00a0'

/* the board's own callsign box of the wave's n-th formation */
export async function rename(w, n, value) {
  await I.show(w, 'board', D)
  const el = w.page.locator(`#schedBoard [data-bfld="ff:${D}.${G}.${n}.cs"]:visible`).first()
  await I.press(w, el); await I.sleep(120)
  await w.page.keyboard.press('Control+A'); await w.page.keyboard.type(value, { delay: 10 })
  await w.page.keyboard.press('Enter'); await I.sleep(500)   // never Tab: the caret would stand in the next box and the screen wait to redraw
  return w.page.evaluate(([d, g, k]) => window.DAYS[d].waves[g].formations[k].cs, [D, G, n])
}
/* "+ In-time" copies the wave's earliest in-time: the app's own word for what it read. The line is taken off again */
export async function fill(w, surf) {
  const before = (await I.state(w, surf, D, G)).stored.length
  await I.addLine(w, surf, D, G)
  const made = (await I.state(w, surf, D, G)).drawn[before]
  await I.dropLine(w, surf, D, G, before)
  return (made || '').slice(0, 5)
}
/* paste what another program puts on the clipboard: its words, and its own list, table or headings */
async function paste(w, surf, html, text) {
  const el = w.page.locator(I.lineSel(surf, D, G, 0)).first()
  await I.press(w, el)
  await w.page.evaluate(([h, t]) => navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([h], { type: 'text/html' }), 'text/plain': new Blob([t], { type: 'text/plain' }) })]), [html, text])
  await w.page.keyboard.press('Control+A'); await w.page.keyboard.press('Control+V'); await I.sleep(250)
  return el.evaluate(e => e.innerHTML)
}
const plain = t => t.replaceAll(NB, ' ')   // this browser's box makes a pasted hard space a plain one; intimeheights.test.ts holds the hard one
const one = async (w, surf) => { while ((await I.state(w, surf, D, G)).stored.length > 1) await I.dropLine(w, surf, D, G, 1) }
const pend = w => w.page.evaluate(() => [...document.querySelectorAll('#schedBoard *, #eWeek .day[data-day="0"] *')].filter(e => e.getClientRects().length && !e.children.length && /\bpending\b/i.test(e.textContent)).map(e => e.textContent.trim())[0] || 'none')

let code = 1
try {
  const w = await I.world({ phone })
  await w.ctx.grantPermissions(['clipboard-read', 'clipboard-write'])
  const surfs = ['week', 'board']

  if (group === 'note') for (const surf of surfs) {
    await I.show(w, surf, D); await one(w, surf)
    for (const [typed, stored, told, at] of [
      ['1200FT IN TIME', '1200FT IN TIME', true], ['2400 FT IN TIME', '2400 FT IN TIME', true], [`VL IN${NB}TIME 1200 FT`, `VL IN${NB}TIME 1200 FT`, true], ['VL IN\u2011TIME 1200 FT', 'VL IN\u2011TIME 1200 FT', true],
      ['A200 IN TIME', 'A200 IN TIME', false], ['HELO 500FT', 'HELO 500FT', false], ['VL 1200FT IN TIME 0900', 'VL 1200FT IN TIME 09:00', false],
      ['199.0900', '199.09:00', false, '09:00'], ['500 FT:1000 FT IN TIME 0900', '500 FT:1000 FT IN TIME 09:00', false, '09:00'], ['0900:500 FT', '09:00:500 FT', false, '09:00'], ['500\u20111000 FT IN TIME 0900', '500\u20111000 FT IN TIME 09:00', false, '09:00'],
    ]) {
      if (typed.includes(NB)) await paste(w, surf, typed.replaceAll(NB, '&nbsp;'), typed)   // typed, the browser makes a hard space a plain one
      else await I.typeLine(w, surf, D, G, 0, typed, 'stay')
      const live = await I.state(w, surf, D, G)
      await w.page.keyboard.press('Enter'); await I.sleep(450)
      const s = await I.state(w, surf, D, G)
      I.check(`${surf} "${typed}" stored, drawn, the note while typing and after`, [plain(s.stored[0]), plain(s.drawn[0]), !!live.note, !!s.note], [plain(stored), plain(stored), told, told])
      if (told || /199/.test(typed)) await I.waveShot(w, surf, D, G, `${T}-${surf}-${typed.replace(/[^A-Z0-9]+/gi, '_')}`)
      await I.typeLine(w, surf, D, G, 0, null, 'Enter')
      I.check(`${surf} "${typed}" in and out`, plain((await I.state(w, surf, D, G)).stored[0]), plain(stored))
      if (at) I.check(`${surf} "${typed}" is read as`, await fill(w, surf), at)
    }
  }

  if (group === 'names') {
    await I.show(w, 'board', D); await one(w, 'board')
    for (const [cs, typed, stored, at, asRU] of [
      ['FT', '600 FT IN TIME', '06:00 FT IN TIME', '06:00', '600 FT IN TIME'], ['A22', 'A22 - 530', 'A22 - 05:30', '05:30', 'A22 - 530'], ['BLUE FL', 'BLUE FL 530', 'BLUE FL 05:30', '05:30', 'BLUE FL 530'],
    ]) {
      I.record('renamed RU to', await rename(w, 1, cs))
      for (const surf of ['board', 'week']) {
        await I.show(w, surf, D)
        for (const leave of ['Tab', 'Enter', 'away']) {
          await I.typeLine(w, surf, D, G, 0, 'VL IN TIME 0900', 'Enter')
          await I.typeLine(w, surf, D, G, 0, typed, leave)
          const s = await I.state(w, surf, D, G)
          I.check(`${surf}, formation ${cs}, "${typed}" ${leave}`, [s.stored[0], s.drawn[0]], [stored, stored])
        }
        await I.typeLine(w, surf, D, G, 0, 'half typed', 'Escape')
        const e = await I.state(w, surf, D, G); I.check(`${surf}, ${cs}, Escape`, [e.stored[0], e.drawn[0]], [stored, stored])
        await I.waveShot(w, surf, D, G, `${T}-${surf}-${cs.replace(' ', '_')}`)
        I.check(`${surf}, ${cs}, read as`, await fill(w, surf), at)
      }
      await I.reload(w); await I.show(w, 'board', D)
      I.check(`${cs}, after a reload`, (await I.state(w, 'board', D, G)).stored[0], stored)
      await rename(w, 1, 'RU')
      I.check(`${cs} back to RU: the time outlives it`, [(await I.state(w, 'board', D, G)).stored[0], await fill(w, 'board')], [stored, at])
      /* the other way: a height typed while no formation has the name, which then takes it, no line touched */
      await I.typeLine(w, 'board', D, G, 0, typed, 'Enter')
      I.check(`no formation ${cs}: a height`, (await I.state(w, 'board', D, G)).drawn[0], asRU)
      await rename(w, 1, cs)
      const n = await I.state(w, 'board', D, G)
      I.record(`the name taken after: stored, drawn, bold`, [n.stored[0], n.drawn[0], n.bold[0]])
      I.check(`the name taken after: read as`, await fill(w, 'board'), at)
      await I.typeLine(w, 'board', D, G, 0, null, 'Enter')
      I.check('a visit writes nothing', (await I.state(w, 'board', D, G)).stored[0], asRU)
      await I.waveShot(w, 'board', D, G, `${T}-board-${cs.replace(' ', '_')}-after`)
      await rename(w, 1, 'RU')
      I.check('and back: the height as typed', (await I.state(w, 'board', D, G)).drawn[0], asRU)
    }
  }

  if (group === 'paste') for (const surf of surfs) {
    await I.show(w, surf, D); await one(w, surf)
    for (const [name, html, text, stored] of [
      ['list', '<ul><li>500 FT</li><li>FL 240 IN TIME 0900</li></ul>', '500 FT\nFL 240 IN TIME 0900', '500 FT FL 240 IN TIME 09:00'],
      ['nested list', '<ul><li>VL<ul><li>500 FT</li></ul></li><li>IN TIME 0900</li></ul>', 'VL\n500 FT\nIN TIME 0900', 'VL 500 FT IN TIME 09:00'],
      ['table', '<table><tbody><tr><td>VL IN TIME</td><td>0900</td></tr></tbody></table>', 'VL IN TIME\t0900', 'VL IN TIME 09:00'],
      ['headings', '<h3>VL IN TIME</h3><h3>0900</h3>', 'VL IN TIME\n0900', 'VL IN TIME 09:00'],
      ['words styled apart', '<p>VL <b>500</b> <i>FT</i> IN TIME <span style="color:red">0900</span></p>', 'VL 500 FT IN TIME 0900', 'VL 500 FT IN TIME 09:00'],
    ]) {
      const inbox = await paste(w, surf, html, text)
      I.record(`${surf} ${name}, in the box`, inbox)
      await I.waveShot(w, surf, D, G, `${T}-${surf}-${name.replace(/ /g, '_')}-in-the-box`)
      await w.page.keyboard.press('Enter'); await I.sleep(450)
      const s = await I.state(w, surf, D, G)
      I.check(`${surf} ${name}: one line, stored and drawn`, [s.stored, s.drawn[0].replaceAll(NB, ' '), !!s.note], [[stored], stored, false])
    }
    await I.reload(w)
    I.check(`${surf}: after a reload`, await w.page.evaluate(() => window.DAYS[0].waves[0].intimes), ['VL 500 FT IN TIME 09:00'])
  }

  if (group === 'published') {
    await I.show(w, 'board', D); await one(w, 'board')
    await I.typeLine(w, 'board', D, G, 0, '600 FT IN TIME', 'Enter')
    I.record('publish', await I.LIB.publish(w.page, D))
    await I.typeLine(w, 'board', D, G, 0, null, 'Enter')
    I.check('a visit on the published day: nothing pending', await pend(w), 'none')
    await rename(w, 1, 'FT')
    const a = await I.state(w, 'board', D, G); I.record('RU renamed FT: stored, drawn, mark, pending', [a.stored, a.drawn, a.mark, await pend(w)])
    await I.waveShot(w, 'board', D, G, `${T}-renamed`)
    await I.typeLine(w, 'board', D, G, 0, null, 'Enter')
    const b = await I.state(w, 'board', D, G); I.check('a visit after the rename adds no change', [b.stored, b.mark, await pend(w)], [a.stored, a.mark, await pend(w)])
    await I.typeLine(w, 'board', D, G, 0, '600 FT IN TIME ', 'Enter')
    I.check('the same words typed again', (await I.state(w, 'board', D, G)).stored[0], '600 FT IN TIME')
    await rename(w, 1, 'RU')
    I.check('renamed back: nothing pending', await pend(w), 'none')
    await I.typeLine(w, 'board', D, G, 0, 'VL 1200FT IN TIME 0900', 'Enter'); await I.undo(w)
    I.check('Undo', (await I.state(w, 'board', D, G)).stored[0], '600 FT IN TIME')
    await I.redo(w); I.check('Redo', (await I.state(w, 'board', D, G)).stored[0], 'VL 1200FT IN TIME 09:00')
    await I.waveShot(w, 'board', D, G, `${T}-redo`)
    await I.LIB.closeBoard(w.page); await I.LIB.go(w.page, 'viewsched'); await I.sleep(600)
    const view = () => w.page.evaluate(() => [...document.querySelectorAll('#vWeek .day[data-day="0"] .intimes')].filter(e => e.getClientRects().length).slice(0, 1).map(e => [[...e.children].map(c => c.textContent), e.querySelectorAll('[contenteditable=true], .itx').length]))
    I.check('View-only, as issued', await view(), [[['600 FT IN TIME'], 0]])
    await I.shot(w, `${T}-viewonly`)
    I.check('saved', await (async () => { await I.reload(w); return w.page.evaluate(() => window.DAYS[0].waves[0].intimes) })(), ['VL 1200FT IN TIME 09:00'])
  }

  /* the host's own repeat of the first walk's two older finds, each with an ordinary line */
  if (group === 'owed') {
    await I.show(w, 'board', D)
    await I.typeLine(w, 'board', D, G, 0, 'VL IN TIME 0900', 'Enter'); await I.typeLine(w, 'board', D, G, 1, 'RU IN TIME 0910', 'Enter')   // tidy words, or the put-back differs by its colon
    const start = await I.state(w, 'board', D, G); I.record('start', start.stored)
    I.record('publish', await I.LIB.publish(w.page, D))
    await I.typeLine(w, 'board', D, G, 0, 'VL IN TIME 0915', 'Enter')
    I.record('changed: pending, marks', [await pend(w), (await I.state(w, 'board', D, G)).mark]); await I.waveShot(w, 'board', D, G, `${T}-1-changed`)
    await I.typeLine(w, 'board', D, G, 0, start.stored[0], 'Enter')
    I.record('typed back: pending, marks', [await pend(w), (await I.state(w, 'board', D, G)).mark]); await I.waveShot(w, 'board', D, G, `${T}-2-typed-back`)
    await I.typeLine(w, 'board', D, G, 1, 'RU IN TIME 0930', 'Enter')
    await I.LIB.closeBoard(w.page); await I.LIB.go(w.page, 'viewsched'); await I.sleep(600)
    const sel = w.page.locator('#vWeek .day[data-day="0"] select[data-vwork="0"]').first()
    I.record('View-only picker', await sel.locator('option').allTextContents()); await sel.selectOption({ index: 1 }); await I.sleep(900)
    const chip = w.page.locator('#vWeek .day[data-day="0"] [data-pendlist]:visible, #vWeek .day[data-day="0"] button:visible:has-text("pending")').first()
    if (phone) await chip.tap(); else await chip.click()
    await I.sleep(700); await I.shot(w, `${T}-3-list`)
    const entry = w.page.locator('[data-pl]:visible, [data-plgo]:visible, .pendrow:visible, .pl-row:visible, [class*="pl-"]:visible').filter({ hasText: 'RU IN TIME 09:30' }).first()
    I.record('entry', await entry.textContent()); if (phone) await entry.tap(); else await entry.click()
    await I.sleep(900); I.record('said', await w.page.evaluate(() => [...document.querySelectorAll('.toast, [role=status], #toast')].filter(e => e.getClientRects().length).map(e => e.textContent.trim())))
    await I.shot(w, `${T}-4-tapped`)
  }

  I.check('page errors', w.errors, [])
  await w.browser.close()
  code = I.tally()
} catch (e) { console.log('STOPPED ' + (e.stack || e)); I.tally() }
await I.finishWalk(code)
