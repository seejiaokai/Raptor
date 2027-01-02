/* small helpers shared by this walker's scripts; they only press and read */
import fs from 'node:fs'
export const h = k => {
  const o = {
    /* the question standing now (or not), what is up, which page, who holds the keys, the passing note */
    snap: async lab => { const c = await k.has('.askcard') ? await k.text('.askcard') : 'NO QUESTION'; k.say(`${lab} => ${c} | up ${(await k.up()).join(',')} | ${await k.where()} | keys: ${await k.keys()} | note: ${await k.note()}`); return c },
    keep: async (lab) => { await k.press('discard-stay', 500, lab) },
    drop: async (lab, n = 700) => { await k.press('discard-go', n, lab) },
    /* what the event window's boxes read */
    ev: async lab => { if (!await k.has('event-sheet')) { k.say(`${lab}: event window not in sight`); return } const v = async s => await k.has(s) ? await k.L(s).inputValue() : '-'; const on = await k.p.evaluate(() => [...document.querySelectorAll('[data-testid="event-sheet"] button')].filter(b => b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true' || b.classList.contains('on')).map(b => b.textContent.trim())); k.say(`${lab}: Name "${await v('event-text')}" On grid "${await v('event-short')}" lit ${JSON.stringify(on)} dates "${await k.text('event-selection')}" problem "${await k.text('event-problem')}"`) },
    /* what the holiday form reads */
    form: async lab => { if (!await k.has('win-holiday')) { k.say(`${lab}: no holiday form`); return } const t = await k.text('win-holiday'); k.say(`${lab}: FORM name "${await k.L('hol-name').inputValue()}" grid "${await k.L('hol-short').inputValue()}" :: ${t.replace(/.*25 26 27 28 29 30( 31)?/, '')}`) },
    lines: async (lab, re) => k.say(`${lab}: list ${JSON.stringify(await k.lines(re))}`),
    arrows: async lab => k.say(`${lab}: ${await k.arrow()} || ${await k.arrow('redo')}`),
    /* one day alone in the form: pressed, and pressed again where a day was picked before */
    alone: async (iso) => { await k.date(iso, 'holcal'); await k.press(`holcal-day-${iso}`, 300) },
    /* a new holiday filled */
    fill: async (kind, name, iso) => { await k.press('hol-kind-' + kind, 250); await k.type('hol-name', name); await k.date(iso, 'holcal') },
    newHol: async (kind, name, iso, save = true) => { await k.press('hol-add', 700); await o.fill(kind, name, iso); if (save) { await k.press('hol-save', 900); if (await k.has('win-oilday')) await o.later() } },
    later: async () => { k.say('OIL list: ' + (await k.text('win-oilday')).slice(0, 300)); const l = k.p.getByTestId('win-oilday').getByRole('button', { name: 'Later' }); await k.press(l, 600) },
    /* every window of the Calendar shut */
    shutCal: async () => { for (let i = 0; i < 3; i++) { const u = await k.up(); if (u.includes('win-holiday')) await k.press('win-holiday-x', 500); else if (u.includes('win-days')) await k.press('win-days-x', 500); else break } const s = k.p.locator('[id$="set-x"], [data-testid$="set-x"]').filter({ visible: true }).first(); if (await s.count()) await k.press(s, 400) },
    year: async y => { for (let i = 0; i < 6; i++) { const n = +(await k.text('hol-year')); if (n === y) return; await k.press(n < y ? 'hol-next' : 'hol-prev', 350) } },
    view: async label => { await k.L('war-picker').selectOption({ label }); await k.wait(1100) },
    sheet: async (file, rows) => { const f = `/tmp/walk/live/${k.id}-${file}.csv`; fs.writeFileSync(f, 'From,To,Name,Kind,On grid\n' + rows.join('\n') + '\n'); const [c] = await Promise.all([k.p.waitForEvent('filechooser'), k.press('hol-import', 200)]); await c.setFiles(f); await k.wait(900); k.say(`sheet ${file}: "${await k.text('hol-pv-counts')}" | err "${await k.text('hol-pv-err')}" | button "${await k.text('hol-pv-add')}" | ${(await k.text('hol-preview') || '').slice(0, 420)}`) },
    SHEET: ['2026-07-21,2026-07-21,Visit,Off day,VIS', '2026-07-22,2026-07-22,Fest,PH,FES', '2027-01-06,2027-01-06,Fest,Off day,FES'],
  }
  return o
}
