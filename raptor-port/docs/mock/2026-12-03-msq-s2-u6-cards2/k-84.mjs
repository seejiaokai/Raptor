// k-84 v2 - card 84 (his idea: every other squadron's section at the foot of Admin -> Users laid out like his own list,
// People / Outgoing / Incoming inside it). World `cards`, the day as it is (3 Dec 26, the test browser's clock = now).
//   Set-up by presses: Kestrel (149's admin, ad9) posts Harrier (149's pilot) out of 149 on the Leave War, nothing else
//   picked, 16 Jul 27 - a man leaving 149 on a date still to come. Heron (149's WSO) already joins 149 on 14 Dec in the
//   demo data - the man arriving. Read: 149's own Users (Kestrel) - its groups, Harrier's tag, Heron's, the headings'
//   markup; 150's own Users (Mako) - its one man, Mako, stands under Outgoing there (posting out 4 Jan, Overseas Sqn).
//   Hunter (142's admin, ad2) on 142's Users opens "149" at the foot: as built, then drawn the new way by script (the
//   app's own markup moved and cloned: the own page's group shells and headings, the People heading, the tags copied
//   whole from the squadron's own page) - never written into the app. His PC (the whole section in one picture: a
//   full-page capture, the marks placed on the page, not the window) and his iPhone (the desk's world saved after the
//   posting, laid on the phone). Extra: c84-a2-* (Heron's dated tag taken off, as the brief's words had it) and
//   c84-a150-d (150 drawn the same way - its one man is leaving, so it is not a section with nobody moving).
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-84.mjs   (via k-run.sh, from raptor-port/)
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, signOut, users, press, sleep, say, fact, unmark, shot, boxOf, heads, postOut, sgToday, foldUnit, OUT, TMP } from './k-lib.mjs'
const TODAY = sgToday()
const POST = '2027-07-16'
const FOLDS = '#page-admin [data-testid="acc-folds"]'
const rowBox = (s, cs, within) => s.page.evaluate(([cs, within]) => {
  const r = [...document.querySelectorAll(within + ' .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs && r.getBoundingClientRect().height > 1)
  if (!r) return null; const b = r.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, pid: r.dataset.person }
}, [cs, within])
const allBoxes = (s, sel) => s.page.evaluate(sel => [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect()).filter(r => r.width > 1).map(r => ({ x: r.left, y: r.top, w: r.width, h: r.height })), sel)
async function openFold(s, num) {
  const u = await foldUnit(s, num)
  const isOpen = await s.page.evaluate(u => [...document.querySelectorAll(`#page-admin [data-fold="${u}"]`)].some(b => b.getBoundingClientRect().width > 1 && b.getAttribute('aria-expanded') === 'true'), u)
  if (!isOpen) await press(s, `#page-admin [data-fold="${u}"]`, 900)
  return u
}
const foldRows = (s, u) => s.page.evaluate(u => [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person]`)].map(r => ({ cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), sub: (r.querySelector('.od-ssub, .acc-sub')?.textContent || '').replace(/\s+/g, ' ').trim(), tags: [...r.querySelectorAll('.od-po')].map(t => t.textContent.trim()) })), u)
async function bringUnderBand(s, sel, gap = 10) {
  for (let i = 0; i < 3; i++) {
    const m = await s.page.evaluate(sel => {
      const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().height > 0)
      /* the stuck band's foot: the search row, and on a phone the jump row under it */
      const band = Math.max(0, ...['#accTop', '#page-admin .od-jumps'].map(q => document.querySelector(q)).filter(x => x && x.getBoundingClientRect().height > 0).map(x => x.getBoundingClientRect().bottom))
      return e ? { y: e.getBoundingClientRect().top, band } : null
    }, sel)
    if (!m) return
    await s.page.evaluate(d => window.scrollBy(0, d), Math.round(m.y - m.band - gap)); await sleep(500)
  }
}
/* a squadron's own page: what it shows and the markup to clone */
const ownRead = s => s.page.evaluate(() => {
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  const grp = id => { const g = document.getElementById(id); if (!g) return null; const c = g.cloneNode(true); c.querySelectorAll('.acc-row').forEach(r => r.remove()); return { shell: c.outerHTML, rows: [...g.querySelectorAll('.acc-row[data-person]')].map(r => ({ cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), sub: t(r.querySelector('.acc-sub')), tag: r.querySelector('.od-po')?.outerHTML || null })) } }
  const ph = document.getElementById('accPeopleHead')
  const people = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].map(r => ({ cs: r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim(), tag: t(r.querySelector('.od-po')) }))
  return { peopleHead: ph ? ph.outerHTML : null, people, outgoing: grp('accOutgoing'), incoming: grp('accIncoming') }
})
/* THE MARK on the page itself (absolute, in the page's own coordinates), so a full-page capture keeps it in place */
const ringAbs = (s, b) => s.page.evaluate(b => {
  const r = document.createElement('div'); r.className = 'k-mark'
  Object.assign(r.style, { position: 'absolute', left: (b.x + scrollX - 4) + 'px', top: (b.y + scrollY - 4) + 'px', width: (b.w + 8) + 'px', height: (b.h + 8) + 'px', border: '2px dashed #14B8A6', borderRadius: '8px', zIndex: 2147483646, pointerEvents: 'none' })
  document.body.appendChild(r)
}, b)
/* his PC: the part from one box's top to another's foot, captured whole (the page taller than the window) */
async function shotSpan(s, name, topSel, footSel) {
  const r = await s.page.evaluate(([a, b]) => {
    const A = document.querySelector(a).getBoundingClientRect(), B = [...document.querySelectorAll(b)].filter(e => e.getBoundingClientRect().height > 0).pop().getBoundingClientRect()
    const L = document.querySelector('#page-admin [data-testid="acc-folds"]').getBoundingClientRect()
    return { x: L.left - 20 + scrollX, y: A.top + scrollY - 16, w: L.width + 40, h: B.bottom - A.top + 32 }
  }, [topSel, footSel])
  await s.page.mouse.move(2, 400); await sleep(250)
  await s.page.screenshot({ path: resolve(OUT, name + '.png'), fullPage: true, clip: { x: r.x, y: r.y, width: r.w, height: r.h }, scale: 'device' })
  say('  picture', name + '.png', JSON.stringify(r))
  return r
}
const ringAll = async (s, rings) => { for (const r of rings) for (const b of (typeof r === 'string' ? [await rowBox(s, r, FOLDS)] : await allBoxes(s, r.sel))) if (b) await ringAbs(s, b) }

const facts = { world: 'cards', day: `${TODAY} (the day as it is; no clock moved)`, set: [], read: {}, pictures: {} }
let saved = null, own = null, own150 = null
const s = await open('cards', { size: 'desk', clock: new Date() })
try {
  await signIn(s, 'ad9')
  const po = await postOut(s, 'Harrier', null, POST, TODAY)
  facts.set.push({ pressed: 'Kestrel (ad9) posted Harrier out of 149 on the Leave War, nothing else picked, ' + POST, result: po })
  await users(s); await sleep(1000)
  own = await ownRead(s)
  facts.read.own149 = { by: 'Kestrel (ad9), 149 his home', heads: await heads(s), people: own.people.map(p => p.cs + (p.tag ? ' [' + p.tag + ']' : '')), outgoing: own.outgoing?.rows.map(r => r.cs + ' [' + r.sub + ']'), incoming: own.incoming?.rows.map(r => r.cs + ' [' + r.sub + ']') }
  say('  149 own', JSON.stringify(facts.read.own149))
  await signOut(s)
  await signIn(s, 'mako'); await users(s); await sleep(1000)
  own150 = await ownRead(s)
  facts.read.own150 = { by: 'Mako (150 admin)', heads: await heads(s), people: own150.people.map(p => p.cs), outgoing: own150.outgoing?.rows.map(r => r.cs + ' [' + r.sub + ']'), incoming: own150.incoming?.rows.map(r => r.cs) }
  say('  150 own', JSON.stringify(facts.read.own150))
  await signOut(s)
  saved = await s.ctx.storageState(); writeFileSync(resolve(TMP, 'world84.json'), JSON.stringify(saved))
  await signIn(s, 'ad2'); await users(s); await sleep(1000)
  const u149 = await openFold(s, 149), u150 = await openFold(s, 150)
  facts.read.hunter142 = { heads: await heads(s), fold149: await foldRows(s, u149), fold150: await foldRows(s, u150) }
  say('  folds', JSON.stringify(facts.read.hunter142))
  await bringUnderBand(s, `#page-admin [data-fold="${u149}"]`)
  const F149 = `#page-admin [data-fold="${u149}"]`, F150 = `#page-admin [data-fold="${u150}"]`
  await ringAll(s, [{ sel: F149 }, 'Harrier', 'Heron'])
  facts.pictures['c84-asbuilt-d'] = await shotSpan(s, 'c84-asbuilt-d', F149, `${FOLDS} .acc-list[data-unit="${u149}"]`)
  await unmark(s)
  facts.read.drawn149 = await s.page.evaluate(draw, [u149, own, ['Harrier'], ['Heron'], true])
  say('  drawn', JSON.stringify(facts.read.drawn149))
  await ringAll(s, [{ sel: `.k84-h[data-u="${u149}"]` }])
  facts.pictures['c84-a-d'] = await shotSpan(s, 'c84-a-d', F149, `.k84-g[data-u="${u149}"]`)
  await unmark(s)
  /* the extra: Heron's dated tag taken off */
  await s.page.evaluate(u => document.querySelectorAll(`.k84-g[data-u="${u}"][data-k="incoming"] .od-po`).forEach(e => e.remove()), u149)
  await ringAll(s, [{ sel: `.k84-h[data-u="${u149}"]` }])
  facts.pictures['c84-a2-d'] = await shotSpan(s, 'c84-a2-d', F149, `.k84-g[data-u="${u149}"]`)
  await unmark(s)
  /* the extra: 150 drawn the same way (Mako, its one man, under Outgoing on 150's own page) */
  facts.read.drawn150 = await s.page.evaluate(draw, [u150, own150, ['Mako'], [], true])
  say('  drawn 150', JSON.stringify(facts.read.drawn150))
  await ringAll(s, [{ sel: `.k84-h[data-u="${u150}"]` }])
  facts.pictures['c84-a150-d'] = await shotSpan(s, 'c84-a150-d', F150, `.k84-g[data-u="${u150}"]`)
  await unmark(s)
  facts.errsDesk = s.errs
} finally { await done(s) }

const p = await open(saved, { size: 'phone', clock: new Date() })
try {
  await signIn(p, 'ad2'); await users(p); await sleep(1000)
  const u149 = await openFold(p, 149)
  await bringUnderBand(p, `#page-admin [data-fold="${u149}"]`)
  const shootP = async (name, rings) => { await ringAll(p, rings); await shot(p, name, { x: 0, y: 0, w: 402, h: 874 }, 0); await unmark(p) }
  await shootP('c84-asbuilt-p', [{ sel: `#page-admin [data-fold="${u149}"]` }, 'Harrier', 'Heron'])
  facts.read.drawnPhone = await p.page.evaluate(draw, [u149, own, ['Harrier'], ['Heron'], true])
  await bringUnderBand(p, `#page-admin [data-fold="${u149}"]`)
  await shootP('c84-a-p', [{ sel: '.k84-h' }])
  await p.page.evaluate(u => document.querySelectorAll(`.k84-g[data-u="${u}"][data-k="incoming"] .od-po`).forEach(e => e.remove()), u149)
  await shootP('c84-a2-p', [{ sel: '.k84-h' }])
  facts.errsPhone = p.errs
} finally { await done(p) }
await closeAll()
fact('c84', facts)

/* THE DRAWING - runs in the page. A squadron's fold list split the way its own page splits it: People (the own page's
   People heading, inside a copy of the own page's group shell so it gets a group's spacing), the men staying; then the
   own page's Outgoing group shell holding the men leaving, each tag copied whole from his row on the own page; then its
   Incoming shell holding the men arriving, the fold's "posting in" tag replaced by the own page's tag on his Incoming
   row. A group with nobody in it is not drawn, as on the own page. Ids dropped from every clone. */
function draw([u, own, leaving, arriving]) {
  const list = document.querySelector(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"]`)
  const shellSrc = own?.outgoing?.shell || own?.incoming?.shell
  if (!list || !shellSrc || !own?.peopleHead) return { ok: false, why: 'missing', list: !!list }
  const mk = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; e.removeAttribute('id'); e.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); e.removeAttribute('data-testid'); return e }
  const setHead = (h, word, n) => { const tgt = h.querySelector('button') || h; [...tgt.childNodes].filter(x => x.nodeType === 3).forEach(x => x.remove()); tgt.appendChild(document.createTextNode(`${word} · ${n}`)); h.classList.add('k84-h'); h.dataset.u = u }
  const name = r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim()
  const rows = [...list.querySelectorAll('.acc-row[data-person]')]
  const L = rows.filter(r => leaving.includes(name(r))), A = rows.filter(r => arriving.includes(name(r)))
  const tagged = []
  for (const r of L) { const tag = own.outgoing?.rows.find(x => x.cs === name(r))?.tag; const sub = r.querySelector('.od-ssub'); if (tag && sub) { sub.insertBefore(mk(tag), sub.querySelector('.acc-tag.you') || null); tagged.push(name(r) + ': ' + mk(tag).textContent) } }
  for (const r of A) { const tag = own.incoming?.rows.find(x => x.cs === name(r))?.tag; const old = r.querySelector('.od-ssub .od-po'); if (old && tag) { tagged.push(name(r) + ': ' + old.textContent + ' -> ' + mk(tag).textContent); old.replaceWith(mk(tag)) } }
  const staying = rows.filter(r => !L.includes(r) && !A.includes(r))
  const grp = (word, n, h4html, rowsIn, key, shell = shellSrc) => {
    const g = mk(shell); g.classList.add('k84-g'); g.dataset.u = u; g.dataset.k = key
    let h = g.querySelector('h4'); if (h4html) { const nh = mk(h4html); nh.removeAttribute('tabindex'); h.replaceWith(nh); h = nh }
    setHead(h, word, n)
    const l2 = list.cloneNode(false); l2.removeAttribute('id'); g.querySelector('.acc-list').replaceWith(l2); rowsIn.forEach(r => l2.appendChild(r)); return g
  }
  const gP = grp('People', staying.length, own.peopleHead, staying, 'people')
  list.replaceWith(gP)
  let last = gP
  if (L.length) { const g = grp('Outgoing', L.length, null, L, 'outgoing', own.outgoing?.shell || shellSrc); last.after(g); last = g }
  if (A.length) { const g = grp('Incoming', A.length, null, A, 'incoming', own.incoming?.shell || shellSrc); last.after(g); last = g }
  /* Outgoing / Incoming take their own shell's heading (the ▾ heading); People takes the own page's plain People heading */
  return { ok: true, people: staying.length, staying: staying.map(name), leaving: L.map(name), arriving: A.map(name), tagged }
}
