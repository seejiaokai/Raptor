/* Walker A — W1 (F11, F19, F21, A9, A14), desktop: Edit Schedule's week list. The ✕ hover on a Conflict and on one line of
   every other kind present; ✕ pressed on each (picture straight after the press, then the note read); the flag-again
   hover and note once; then a Conflict's item time moved (still overlapping) — stays hidden — and a word-kept line's
   time moved — it returns. */
import { open, go, pic, freshOut, check, record, summary, DESK } from './r3w-a-lib.mjs'
import { openList, readList, findLine, hoverBtn, pressBtn, noteGone, typeBox, sleep } from './r3w-a-lib.mjs'
console.log('r3w-a-w1 v1')
freshOut()
const HOV2 = 'Hide this warning. No flag. It remains hidden when the same man is on the same 2 items or timing changed. Else it comes back.'
const HOVW = 'Hide this warning — it flags no puck and is not counted; it comes back if the situation changes'
const NOTE2 = 'Warning hidden: no flag, not counted. It stays hidden while the same man is on the same two items, even if their times change.'
const NOTEW = 'Warning hidden: no flag, not counted. It returns if the warning changes.'
const { browser, page, errors } = await open({ vp: DESK })
await go(page, 'editsched')

/* one line of each kind across the week (Conflict: Piston's on day 0, kept for the time move) */
const picks = []
const seen = new Set()
for (let di = 0; di < 7; di++) {
  await openList(page, di)
  const L = await readList(page, di)
  for (const l of L.lines) {
    if (seen.has(l.code)) continue
    if (l.code === 'Conflict' && !/Piston/.test(l.text)) continue
    seen.add(l.code); picks.push({ di, code: l.code, text: l.text, btn: l.btn })
  }
}
/* a second Conflict too: Saint's on day 1 (a flying line and an input row), and Piston's brief line, for the move */
console.log('kinds found:', picks.map(p => `d${p.di}:${p.code}${p.btn ? '' : ' (no button)'}`).join(' | '))

let k = 0
for (const p of picks) {
  k++
  await openList(page, p.di)
  const L = await readList(page, p.di)
  const l = L.lines.find(x => x.code === p.code && (p.code !== 'Conflict' || /Piston/.test(x.text)))
  if (!l.btn) { record(`W1-${k} ${p.code}`, `day ${p.di}: no ✕ on this line at all — "${l.text.slice(0, 140)}"`); await pic(page, `k${k}-nobutton`, page.locator(`#eWeek .day[data-day="${p.di}"] .witem[data-wdi="${l.wdi}"][data-wix="${l.ix}"]`).first()); continue }
  const sel = `#eWeek .day[data-day="${p.di}"] [data-woff="${p.di}.${l.ix}"]`
  const h = await hoverBtn(page, sel, `k${k}-hover-${p.code.replace(/[^A-Za-z]+/g, '').slice(0, 18)}`)
  const want = p.code === 'Conflict' ? HOV2 : HOVW
  check(`W1-${k}h ${p.code} hover`, h.title === want, `day ${p.di} "${l.text.slice(0, 90)}" · hover "${h.title}"`)
  await noteGone(page)
  const r = await pressBtn(page, sel, `k${k}-press-${p.code.replace(/[^A-Za-z]+/g, '').slice(0, 18)}`)
  const wantN = p.code === 'Conflict' ? NOTE2 : NOTEW
  check(`W1-${k}n ${p.code} note`, r.note === wantN, `note "${r.note}" (read ${r.ms}ms after the press: "${r.quick}")`)
  const after = findLine(await readList(page, p.di), new RegExp(l.text.slice(l.code.length + 1, l.code.length + 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  check(`W1-${k}s ${p.code} struck`, after && after.hid && after.struck && after.btn === '↺', `after: hid ${after && after.hid}, struck ${after && after.struck}, button ${after && after.btn}`)
}
/* the count on the bar of day 0 after the hides */
const d0 = await readList(page, 0)
record('W1-bar', `day 0's bar after the hides: "${d0.bar}"`)
await pic(page, 'day0-list-after-hides', page.locator('#eWeek .day[data-day="0"] [data-dwbox="0"]'))

/* flag-again once: on Piston's Long day line (day 0) */
{
  const L = await readList(page, 0); const l = L.lines.find(x => x.code === 'Long day' && x.hid)
  if (l) {
    const sel = `#eWeek .day[data-day="0"] [data-woff="0.${l.ix}"]`
    const h = await hoverBtn(page, sel, 'flagagain-hover')
    check('W1-fa hover', h.title === 'Flag this again', `hover "${h.title}"`)
    await noteGone(page)
    const r = await pressBtn(page, sel, 'flagagain-press')
    check('W1-fa note', r.note === 'Warning flagged again', `note "${r.note}"`)
  } else record('W1-fa', 'no hidden Long day line found')
}

/* hide Piston's Overlap flight brief too (a word-kept line), then move the STANDARDISATION MEETING 13:30–14:30 to 13:35–14:35:
   still overlapping RU BFM (T/O 13:40) — the Conflict must stay hidden; the brief line's words change — it must return */
{
  let L = await readList(page, 0)
  const br = L.lines.find(x => x.code === 'Overlap flight brief' && /Piston/.test(x.text))
  if (br && !br.hid) { await noteGone(page); const r = await pressBtn(page, `#eWeek .day[data-day="0"] [data-woff="0.${br.ix}"]`, 'piston-brief-hide'); record('W1-mv0', `Piston's brief line hidden, note "${r.note}"`) }
  L = await readList(page, 0)
  const c0 = L.lines.find(x => x.code === 'Conflict' && /Piston/.test(x.text)), b0 = L.lines.find(x => x.code === 'Overlap flight brief' && /Piston/.test(x.text))
  record('W1-mv1', `before the move: Conflict "${c0.text.slice(0, 100)}" hid ${c0.hid} · brief "${b0.text.slice(0, 100)}" hid ${b0.hid}`)
  const scope = '#eWeek .day[data-day="0"]'
  const t1 = await typeBox(page, scope, 'ap:0.4.str', '1335')
  const t2 = await typeBox(page, scope, 'ap:0.4.end', '1435')
  await openList(page, 0)
  L = await readList(page, 0)
  const c1 = L.lines.find(x => x.code === 'Conflict' && /Piston/.test(x.text)), b1 = L.lines.filter(x => x.code === 'Overlap flight brief' && /Piston/.test(x.text))
  record('W1-mv2', `typed ${t1}/${t2}; the row now reads ${JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="0"] [data-txt^="ap:0.4."]')].map(e => e.textContent.trim())))}`)
  check('W1-mv conflict stays hidden', c1 && c1.hid && c1.btn === '↺', `Conflict after: "${c1 && c1.text.slice(0, 120)}" hid ${c1 && c1.hid} button ${c1 && c1.btn}`)
  check('W1-mv brief line returns', b1.length && b1.every(x => !x.hid) && b1.some(x => /13:35/.test(x.text)), `brief lines after: ${JSON.stringify(b1.map(x => [x.text.slice(0, 110), x.hid]))}`)
  record('W1-mv bar', `day 0's bar now "${L.bar}"`)
  await pic(page, 'after-move', page.locator('#eWeek .day[data-day="0"] [data-dwbox="0"]'))
  /* Piston's puck on RU BFM: ring? */
  const pk = await page.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="0"] .puck[data-person="pump"]')].map(e => ({ cls: e.className, title: e.getAttribute('title'), chip: e.querySelector('.lchip')?.textContent || '' })))
  record('W1-mv puck', `Piston's pucks on day 0 after: ${JSON.stringify(pk)}`)
  await pic(page, 'piston-pucks', page.locator('#eWeek .day[data-day="0"] .puck[data-person="pump"]').first(), 60)
}
console.log('errors', JSON.stringify(errors))
summary()
await browser.close()
