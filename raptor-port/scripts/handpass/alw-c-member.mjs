/* [AL-LOOK] walker C — two follow-ups of the plain-user round: (1) does the MEMBER see View-only Sched's issued /
   working-draft picker, and if he picks the working draft, does he see what waits? (2) the PDF export: where its print
   page is built (a frame?), and whether it carries any amendment mark. Wednesday published, one time changed (waiting).
   ALW_SIZE=D node scripts/handpass/alw-c-member.mjs */
import { L, keyGeo, visText } from './alw-c-lib.mjs'
const SIZE = process.env.ALW_SIZE || 'D'
const DI = 2
const { b, ctx, p } = await L.world(SIZE)
await L.signIn(p)
const pub = await L.publishDay(p, DI)
L.check(`M0-${SIZE}`, pub.st.orig === true, 'Wednesday published', pub)
await L.typeKey(p, 'ff:2.0.0.to', '1050')
const st = await L.dayState(p, DI)
L.log('after typing', st)
/* (2) the PDF */
const frames0 = p.frames().length
const popP = ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null)
await p.locator('#exportPdf').filter({ visible: true }).first().click(); await L.wait(p, 2000)
const pop = await popP
const fr = p.frames().map(f => f.url().slice(0, 80))
L.log('frames before', frames0, 'after', fr, 'popup', !!pop)
let pdfText = null, pdfMarks = null
const targets = [...(pop ? [pop.mainFrame()] : []), ...p.frames().filter(f => f !== p.mainFrame())]
for (const f of targets) {
  const t = await f.evaluate(() => ({ text: document.body ? document.body.innerText.slice(0, 1500) : '', marks: [...document.querySelectorAll('[data-alc],[data-aln],.algone,.alkey')].length, html: document.body ? document.body.innerHTML.length : 0 })).catch(e => ({ err: e.message }))
  L.log('frame', f.url().slice(0, 60), JSON.stringify(t).slice(0, 1200))
  if (t.text) { pdfText = t.text; pdfMarks = t.marks }
}
/* a print area inside the page itself? */
const pa = await p.evaluate(() => { const c = [...document.querySelectorAll('#printArea, .printarea, .print-only, [class*="print"]')].map(e => ({ cls: String(e.className).slice(0, 40), id: e.id, len: e.innerHTML.length, txt: e.innerText.slice(0, 300) })); return c.slice(0, 5) })
L.log('print areas in the page', JSON.stringify(pa))
L.check(`C3-pdf-${SIZE}`, pdfText != null ? (pdfMarks === 0 && !/goes out as|Changed at/i.test(pdfText)) : 'NOT WALKED', 'the PDF\'s print page carries no amendment marks', { popup: !!pop, frames: fr, marks: pdfMarks, text: pdfText && pdfText.slice(0, 400), printAreas: pa })
if (pop) { await pop.screenshot({ path: `${L.OUT}/c-pdf-popup-${SIZE}.png` }).catch(() => {}); await pop.close().catch(() => {}) }
/* (1) the member */
await L.signOut(p); await L.signIn(p, 'us', 'us')
const who = await p.evaluate(() => { const r = document.getElementById('roleBadge'); return r ? r.innerText.trim() : null })
L.log('signed in as', who)
await L.weekDay(p, DI, 'viewsched')
const vd = L.daySel(DI, 'v'), vsel = `#vWeek select[data-vwork="${DI}"]`
const pk = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { shown: r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden', box: [r.x, r.y, r.width, r.height], val: e.value, opts: [...e.options].map(o => o.value + ':' + o.textContent.trim()) } }, vsel)
L.log('member picker', JSON.stringify(pk))
await L.pic(p, `M1-${SIZE}-member-dayhead`, `${vd} .alkey`, 150)
const k0 = await keyGeo(p, vd)
const mk0 = (await L.marks(p, vd)).filter(x => x.st)
let k1 = null, mk1 = null
if (pk && pk.shown && pk.opts.some(o => o.startsWith('working'))) {
  await p.selectOption(vsel, 'working'); await L.wait(p, 600)
  k1 = await keyGeo(p, vd); mk1 = (await L.marks(p, vd)).filter(x => x.st)
  await L.pic(p, `M1-${SIZE}-member-working`, `${vd} .alkey`, 150)
  await L.pic(p, `M1-${SIZE}-member-working-time`, `${vd} .tox`, 60)
}
L.check(`A6-member-picker-${SIZE}`, !(pk && pk.shown) ? true : (k1 && /waiting/i.test(k1.text) ? false : 'READING'), 'a member is never shown what waits (the working draft is the admin\'s)', { who, picker: pk, keyIssued: k0 && k0.text, marksIssued: mk0.map(x => x.st + ' ' + x.text), keyWorking: k1 && k1.text, marksWorking: mk1 && mk1.map(x => x.st + ' ' + x.text + ' ' + x.deco) })
L.log('errors', p.errs)
await b.close()
