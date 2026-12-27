// f-jump v2 (v2: the white judged as the app's near-white, every channel >= 235, not pure 255) - walker F's shared step: from another Admin page press one jump under "Users" at its own middle, and read
// everything D3169 promises: Users opens, the search box empty, the whole list back, that jump lit, its heading at the
// stopping line (or the page at its end), the white seen in PAINTED colour on the frames. Built on f-lib (e-lib's copy).
import * as L from './f-lib.mjs'
const { say, J } = L
export const PAGES = ['Squadrons', 'Squadron config', 'Data']
const HID = { people: 'accPeopleHead', outgoing: 'accOutHead', incoming: 'accInHead', others: 'accOtherHead' }
const ABBR = { people: 'p', outgoing: 'o', incoming: 'i', others: 'x' }
export async function toPage(s, label) { const ok = await L.adminCat(s, label); await L.sleep(300); return ok }
/* type a search on Users (Users must be on screen): emptied by the keys first */
export async function search(s, str) { await L.clearFind(s); if (str) await L.typeFind(s, str) }
export async function jumpFrom(s, k, { pic = null, wantWhole = 'People · 59' } = {}) {
  const before = await L.jumps(s)
  const jb = before.find(j => j.k === k)
  await L.recStart(s)
  const at = await L.pressAt(s, `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`, 0)
  await L.frames(s, 2)
  if (pic) await L.shot(s, pic + '-first')
  await L.settle(s)
  const l1 = await L.line(s)
  if (pic) await L.shot(s, pic + '-stop')
  await L.sleep(1600)
  const rec = await L.recStop(s); const r = L.recSum(rec)
  const l2 = await L.line(s)
  const cur = await L.curPage(s)
  const m = await L.map(s)
  const headTxt = await s.page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim() || null)
  const colSeq = rec.frames.map(f => (f[4].split(' ').find(x => x.startsWith(ABBR[k])) || '').slice(1)).filter((x, j, a) => j === 0 || x !== a[j - 1])
  const head = l1.heads[k]
  const atLine = head ? Math.abs(head.top - l1.line) <= 2 : false
  const atEnd = l1.y >= l1.max - 1 && head && head.top >= l1.line - 2 && head.top < l1.vh
  const out = {
    k, pressedAt: at, before: { off: jb?.off, dis: jb?.dis, on: jb?.on }, cur, find: m.find, nomatch: m.toks?.filter(t => /NOMATCH/.test(t)) || [],
    peopleHead: headTxt, rows: (m.toks || []).filter(t => /^[poixvf]:/.test(t)).length,
    lit: (await L.lit(s)), litSeq: r.litSeq, twoLit: r.twoLit, whiteSeq: r.whiteSeq, colSeq, whiteAfter: l2.heads[k]?.white,
    head: head?.top, line: l1.line, y: l1.y, max: l1.max, atLine, atEnd, wide: m.wide
  }
  out.ok = !!(cur === 'admin' && m.find === '' && out.nomatch.length === 0 && (headTxt || '').includes(wantWhole) && r.litSeq.at(-1) === k && out.lit.join('+') === k && !r.twoLit && r.whiteSeq.includes(k) && colSeq.some(c => c.split('.').every(v => +v >= 235)) && !out.whiteAfter && (atLine || atEnd) && !jb?.off)
  return out
}
export const brief = o => `${o.k}: ${o.ok ? 'ok' : 'NOT'} cur=${o.cur} find="${o.find}" nomatch=${o.nomatch.length} ppl="${o.peopleHead}" rows=${o.rows} lit=${o.lit.join('+')} litSeq=${o.litSeq.join('>')} white=${o.whiteSeq.join('>')} col=${o.colSeq.join('>')} head=${o.head} line=${o.line} y=${o.y}/${o.max} grey-before=${o.before.off}`
