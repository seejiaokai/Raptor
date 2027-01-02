/* b7 (b), the rest: two quick presses on the question's Discard, on the holiday form's Delete and on the sheet's Add. F. The sheet is the app's own export with one holiday written in. */
import { run } from './ev-lib.mjs'
import { createRequire } from 'node:module'
import fs from 'node:fs'
const req = createRequire(process.cwd() + '/package.json')
const val = k => k.p.evaluate(() => document.querySelector('[data-testid="event-text"]')?.value)
const state = async (k, lab) => k.say(lab, '| page', await k.where(), '| up', await k.up(), '| OIL', await k.text('win-oilday'), '| name', await val(k), '| grid', await k.grid(), '| undo', await k.arrow(), '| note', await k.note(), '| card', await k.card(), '| lines', await k.lines())
const go = async k => { await k.camp(); await k.away(); await k.holidays() }
const twice = async (k, s, gap) => { await k.pic('before'); await state(k, 'before'); await k.twice(s, gap); await k.pic('after-twice'); await state(k, 'after two presses'); await k.wait(900); await state(k, 'a second later') }
const jobs = []
for (const gap of [120, 250]) {
  jobs.push([`b7b2-qdisc-${gap}`, 'F', async k => { await go(k); await k.hol('2026-07-14'); await k.type('hol-name', 'Camp H'); await k.press('hol-save', 700); await twice(k, 'discard-go', gap) }])
  jobs.push([`b7b2-del-${gap}`, 'F', async k => { await go(k); await k.hol('2026-07-14'); await twice(k, 'hol-delete', gap); if (await k.has('discard-go')) { await k.pic('the-question'); await k.twice('discard-go', gap); await k.pic('discard-twice'); await state(k, 'the question’s Discard twice') } }])
  jobs.push([`b7b2-add-${gap}`, 'F', async k => {
    await go(k); const [d] = await Promise.all([k.p.waitForEvent('download'), k.press('hol-export', 800)]); const name = d.suggestedFilename(), f = `/tmp/walk/sheet-${gap}-${name}`; await d.saveAs(f); k.say('the sheet', name, fs.statSync(f).size)
    let out = f
    if (/csv$/i.test(name)) { const t = fs.readFileSync(f, 'utf8'); k.say(t.slice(0, 600)); const l = t.trimEnd().split(/\r?\n/), last = l.find(x => /Camp/.test(x)); fs.writeFileSync(f, t.trimEnd() + '\r\n' + last.replace(/Camp/g, 'Fest').replace(/14/g, '23').replace(/CAM/, 'FES').replace(/Tue/g, 'Thu') + '\r\n') }
    else { let X; for (const m of ['xlsx', 'exceljs', 'xlsx-js-style']) { try { X = [m, req(m)]; break } catch { /* next */ } } k.say('read with', X?.[0]); if (!X) return; const wb = X[1].readFile(f), ws = wb.Sheets[wb.SheetNames[0]], rows = X[1].utils.sheet_to_json(ws, { header: 1 }); k.say(rows.slice(0, 12)); const camp = rows.find(r => r.some(c => /Camp/.test(String(c)))); k.say('the row copied', camp); const nu = camp.map(c => typeof c === 'number' && c > 40000 ? c + 9 : String(c).replace('Camp', 'Fest').replace('CAM', 'FES').replace(/14/g, '23').replace('Tue', 'Thu')); X[1].utils.sheet_add_aoa(ws, [nu], { origin: -1 }); X[1].writeFile(wb, f) }
    const [c] = await Promise.all([k.p.waitForEvent('filechooser'), k.press('hol-import', 500)]); await c.setFiles(out); await k.wait(1200); k.say('read', await k.text('hol-pv-counts'), await k.text('hol-pv-err')); if (!await k.has('hol-pv-add')) { await k.pic('preview'); k.say(await k.text('hol-preview')); return }
    await twice(k, 'hol-pv-add', gap); if (await k.has('discard-go')) { await k.twice('discard-go', gap); await k.pic('discard-twice'); await state(k, 'the question’s Discard twice'); await k.pic('end') } }])
}
await run(jobs, +(process.env.MOST || 3))
