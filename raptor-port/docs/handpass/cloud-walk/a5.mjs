/* a5: a sheet brought in */
import fs from 'node:fs'
import { run } from './ev-lib.mjs'
import { h } from './h.mjs'
const start = async k => { const H = h(k); await k.camp(); await k.away(); await k.holidays(); return H }
const backToWar = async (k, H) => { await H.shutCal(); await k.war(null); await H.snap('war'); await H.ev('event window') }
const jobs = [
  ['a5a', 'P', async k => { const H = await start(k)
    const [dl] = await Promise.all([k.p.waitForEvent('download'), k.press('hol-export', 800, 'exported')]); const f = `/tmp/walk/live/${k.id}-out.csv`; await dl.saveAs(f); k.say('exported', dl.suggestedFilename(), fs.readFileSync(f, 'utf8')); await H.snap('export')
    await H.sheet('three', H.SHEET); await k.pic('read'); await H.snap('read'); await k.press('hol-next', 500); k.say('year', await k.text('hol-year'), (await k.text('win-days')).slice(0, 500)); await k.pic('year-next'); await k.press('hol-prev', 500); k.say('year', await k.text('hol-year'), 'sheet still up', await k.has('hol-preview')); await k.pic('year-back'); if (await k.has('hol-pv-cancel')) await k.press('hol-pv-cancel', 500); await H.snap('Cancel'); await H.lines('Cancel'); await H.arrows('Cancel'); await backToWar(k, H); await k.pic('war')
  }],
  ['a5bc', 'P', async k => { const H = await start(k)
    await H.sheet('three', H.SHEET); await k.press('hol-pv-add', 600, 'asked'); await H.snap('Add'); await H.keep('kept'); await H.snap('kept'); k.say('preview', await k.text('hol-preview')); await k.press('hol-pv-add', 600); await H.snap('Add 2'); await k.key('Escape'); await H.snap('Escape'); k.say('preview', await k.text('hol-preview')); await H.arrows('Escape')
    await k.press('hol-pv-add', 600); await H.snap('Add 3'); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('Discard'); k.say('added note', await k.text('hol-added-note')); await H.arrows('Discard'); if (await k.has('win-oilday')) { await k.pic('oil'); await H.later() } await k.pic('added'); await H.year(2027); await H.lines('2027', '.'); await k.pic('added-2027'); await H.year(2026)
    k.say('undo', await k.undo()); await H.lines('undo'); await H.year(2027); await H.lines('undo 2027', '.'); k.say('redo', await k.redo()); await H.lines('redo 2027', '.'); await H.year(2026); await H.lines('redo'); if (await k.has('win-oilday')) await H.later(); await backToWar(k, H); k.say('grid', await k.grid())
  }],
  ['a5c', 'L', async k => { const H = await start(k)
    await H.sheet('three', H.SHEET); await k.press('hol-pv-add', 600, 'asked'); await H.snap('Add'); await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('Discard'); k.say('added note', await k.text('hol-added-note')); await H.arrows('Discard'); if (await k.has('win-oilday')) { await k.pic('oil'); await H.later() } await k.pic('added')
    k.say('undo', await k.undo()); await H.lines('undo'); k.say('redo', await k.redo()); await H.lines('redo'); if (await k.has('win-oilday')) await H.later(); await H.year(2027); await H.lines('redo 2027', '.'); await backToWar(k, H); k.say('grid', await k.grid())
  }],
  ['a5d', 'P', async k => { const H = await start(k)
    await H.sheet('one27', [H.SHEET[2]]); await k.press('hol-pv-add', 800, 'added'); await H.snap('Add'); k.say('added note', await k.text('hol-added-note')); await H.lines('2026', '.'); k.say('year shown', await k.text('hol-year')); await H.year(2027); await H.lines('2027', '.'); await backToWar(k, H); await k.pic('war')
  }],
  ['a5e', 'P', async k => { const H = await start(k)
    await H.sheet('many', [...H.SHEET, H.SHEET[0], '2026-13-40,2026-13-40,Bad,Off day,BAD', '2026-07-14,2026-07-14,Camp,Off day,CAM']); await k.pic('read'); k.say('preview', await k.text('hol-preview'))
    await k.press('hol-add', 700); await H.fill('off', 'Fest', '2027-01-06'); await k.press('hol-save', 800, 'fest-saved'); await H.snap('Fest in 2027 saved'); k.say('preview', await k.text('hol-preview'), 'err', await k.text('hol-pv-err'), 'button', await k.text('hol-pv-add'))
    await k.press('hol-pv-add', 700, 'stop'); await H.snap('Add'); k.say('preview', await k.text('hol-preview'), 'counts', await k.text('hol-pv-counts'), 'err', await k.text('hol-pv-err'), 'button', await k.text('hol-pv-add')); await H.lines('after the stop')
    await k.press('hol-pv-add', 700, 'asked'); await H.snap('Add 2'); if (await k.has('discard-card')) await H.drop('discarded', 900); await H.snap('Discard'); await H.lines('end'); k.say('added note', await k.text('hol-added-note')); if (await k.has('win-oilday')) await H.later(); await H.year(2027); await H.lines('2027', '.')
  }],
  ['a5f', 'P', async k => { const H = await start(k)
    await H.sheet('same', ['2026-07-14,2026-07-14,Camp,Off day,CAM', '2026-08-09,2026-08-09,PH,PH,PH']); await k.pic('read'); k.say('preview', await k.text('hol-preview')); k.say('button disabled?', await k.has('hol-pv-add') ? await k.L('hol-pv-add').evaluate(b => [b.disabled, b.getAttribute('aria-disabled')]) : 'no button'); await H.snap('read')
    if (await k.has('hol-pv-add')) { await k.poke('hol-pv-add'); await H.snap('pressed anyway') } await k.pic('pressed'); await H.lines('end')
  }],
]
await run(jobs)
