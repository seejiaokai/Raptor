/* [AL-LOOK] answers' walk, walker A — S12 (A23): print and export from View-only Sched with the busy Wednesday.
   "Export to Excel (CSV)" pressed → the downloaded file read; "Export as PDF (print)" pressed → the print document the
   app builds read (its hidden frame) and pictured; the page itself under print media pictured and its words read.
   ALW_SIZE=D|P node scripts/handpass/alw-r2a-s12.mjs */
import { L } from './alw-r2a-lib.mjs'
import { readFileSync } from 'node:fs'
const SIZE = process.env.ALW_SIZE || 'D', SCR = process.env.ALW_SCR
const { b, ctx, p } = await L.world(SIZE, `${SCR}/r2a-busy.json`)
await p.addInitScript(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1 } })
await L.signIn(p); await L.weekDay(p, 2, process.env.ALW_PAGE || 'viewsched'); await L.wait(p, 600)
const bad = s => (String(s).match(/changed in AL\d+|waiting to go out as AL\d+|Empty, changed/g) || [])
/* CSV */
const csvBtn = p.locator('#vWeek ~ * #exportSched, #exportSched').filter({ visible: true }).first(); L.log('all csv', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('[id=exportSched]')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.y), r.width, getComputedStyle(e).visibility, e.checkVisibility ? e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) : '?', (e.closest('[class*=page]') || {}).className] })))); L.log('csv box', JSON.stringify(await p.evaluate(() => { const e = document.getElementById('exportSched'); if (!e) return 'absent'; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, getComputedStyle(e).display, e.closest('[hidden], .hide') ? 'in hidden' : ''] }))); await csvBtn.scrollIntoViewIfNeeded().catch(() => {})
L.log('CSV button shown', await csvBtn.count())
let csv = ''
if (await csvBtn.count()) {
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(e => null), csvBtn.click()])
  if (dl) { const f = `${SCR}/r2a-export-${SIZE}.csv`; await dl.saveAs(f); csv = readFileSync(f, 'utf8') }
}
const wedLines = csv.split('\n').filter(l => /15\/0?7|Wed/.test(l))
L.log('CSV bytes', csv.length, 'Wednesday lines', wedLines.length, 'sample', JSON.stringify(wedLines.slice(0, 3)))
L.check('S12-csv-' + SIZE, csv.length > 0 && bad(csv).length === 0 && /Blade/.test(csv) && !/Cinch/.test(csv), 'the CSV: no spoken phrase; the issued names (AL2\'s Blade in, the waiting Cinch not)', { bytes: csv.length, phrases: bad(csv), blade: /Blade/.test(csv), cinch: /Cinch/.test(csv) })
/* PDF (print) */
const pdfBtn = p.locator('#exportPdf').first()
L.log('PDF button shown', await pdfBtn.count())
if (await pdfBtn.count()) {
  await pdfBtn.click(); await L.wait(p, 1500)
  const doc = await p.evaluate(() => { const f = [...document.querySelectorAll('iframe')].pop(); try { return f && f.contentDocument ? f.contentDocument.body.innerText : 'no frame' } catch (e) { return 'ERR ' + e.message } })
  const html = await p.evaluate(() => { const f = [...document.querySelectorAll('iframe')].pop(); try { return f && f.contentDocument ? f.contentDocument.documentElement.outerHTML : '' } catch (e) { return '' } })
  L.log('print doc chars', doc.length, 'printed calls', await p.evaluate(() => window.__printed || 0))
  if (html) { const pg = await ctx.newPage(); await pg.setContent(html); await pg.screenshot({ path: `${L.OUT}/${L.TAG}-S12-${SIZE}-pdf-doc.png`, fullPage: false }); await pg.close() }
  L.check('S12-pdf-' + SIZE, doc.length > 50 && bad(doc).length === 0 && !/alsr/.test(html), 'the print document: no spoken phrase, no hidden-words element', { chars: doc.length, phrases: bad(doc), wedSample: (doc.match(/Wed[\s\S]{0,300}/) || [''])[0].slice(0, 300) })
}
/* the page itself printed (the browser's own Print of the page) */
await p.emulateMedia({ media: 'print' }); await L.wait(p, 400)
const pt = await p.evaluate(() => { const d = document.querySelector('#vWeek section.day[data-day="2"]'); if (!d) return null; const vis = [...d.querySelectorAll('.alsr')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }); return { shown: d.getBoundingClientRect().width > 0, alsrDrawnBig: vis.length, innerText: d.innerText } })
L.check('S12-pageprint-' + SIZE, pt && pt.alsrDrawnBig === 0, 'the page under print media: the hidden words stay 1px-clipped (nothing printed)', pt && { shown: pt.shown, alsrDrawnBig: pt.alsrDrawnBig, phrasesInInnerText: bad(pt.innerText).length })
await L.pic(p, `S12-${SIZE}-page-print-media`, '#vWeek section.day[data-day="2"] .acrow', 20)
await p.emulateMedia({ media: 'screen' })
L.log('errors', JSON.stringify(p.errs))
await b.close()
