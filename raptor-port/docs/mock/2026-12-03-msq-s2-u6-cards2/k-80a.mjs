// k-80a v1 - card 80's choice A drawn, and its as-built phone picture. World `world` as laid (the same as c80-*-d.png):
// Torch (142's pilot) stands posted out of 142 since 13 Jan with nothing else picked (demo data; no press made), still
// listed under People with his "posted out 13 Jan" tag. Hunter (142's admin, ad2) on 142's Users.
//   A (drawn by script over the running page, never written into the app): Torch's own row moved out of People into an
//   Outgoing group - the app's own Outgoing group markup, read from 142's page on world `cards` (k-look.mjs ->
//   .tmp/u6-cards2/look.json: Cinch's group there), its row taken out and Torch's put in, placed where the app places
//   Outgoing (after People's list, before "From other squadrons"); his tag kept; "People · 60"; the list under Users
//   (and the phone's jump row) gets the app's own Outgoing line, "Outgoing 1", after People, People reading 60.
//   c80-a-users-d / -p: the People number and Torch under Outgoing in one screen; c80-a-squadrons-d: Admin -> Squadrons,
//   the list under Users reading People 60 / Outgoing 1 beside "142 · 60 people". c80-asbuilt-p: as built on his iPhone.
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-80a.mjs   (via k-run.sh, from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { open, done, closeAll, signIn, users, adminCat, sleep, say, fact, ring, unmark, shot, boxOf, heads, lit, TMP } from './k-lib.mjs'
const LOOK = JSON.parse(readFileSync(resolve(TMP, 'look.json'), 'utf8'))
const SRC = { outGrp: LOOK['cards-desk'].outGrp, jumps: LOOK['cards-desk'].jumpsHtml, odJumps: LOOK['cards-phone'].odJumpsHtml }
const union = bs => { bs = bs.filter(Boolean); const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y)); return { x, y, w: Math.max(...bs.map(b => b.x + b.w)) - x, h: Math.max(...bs.map(b => b.y + b.h)) - y } }
const torchBox = s => s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() === 'Torch' && r.getBoundingClientRect().height > 1); if (!r) return null; const b = r.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, grp: r.closest('.od-grp')?.id || 'people' } })
const read = s => s.page.evaluate(() => {
  const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
  return {
    peopleHead: t(document.getElementById('accPeopleHead')),
    peopleRows: document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]').length,
    outgoing: [...document.querySelectorAll('#accOutgoing .acc-row[data-person]')].map(r => t(r.querySelector('.acc-name')?.childNodes[0]) + ' [' + t(r.querySelector('.od-po')) + ']'),
    jumps: [...document.querySelectorAll('.adm-jump, .od-jump')].filter(b => b.getBoundingClientRect().width > 1).map(b => t(b) + (b.classList.contains('on') ? ' (lit)' : '')),
    squadrons: (document.querySelector('#sqList')?.innerText || '').replace(/\n+/g, ' | '),
  }
})
/* THE DRAWING of the list under Users / the phone's jump row: People 60, the app's own Outgoing line after it (lit when
   asked - the lit line follows the part of the page in view) */
function jumpsA([src, odSrc, litOut]) {
  const mk = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild }
  const setN = (b, n) => { const e = b.querySelector('.adm-jump-n, .od-jump-n'); if (e) e.textContent = n }
  const out = []
  const ul = document.querySelector('#page-admin .adm-jumps')
  if (ul) {
    const pb = ul.querySelector('[data-jump="people"]'); if (pb) setN(pb, '60')
    if (!ul.querySelector('[data-jump="outgoing"]')) { const li = [...mk(src).children].find(li => li.querySelector('[data-jump="outgoing"]')); setN(li, '1'); pb.closest('li').after(li) }
    out.push('desk')
  }
  const od = document.querySelector('#page-admin .od-jumps')
  if (od) {
    od.querySelectorAll('[data-jump="people"], [data-probe="people"]').forEach(b => setN(b, '60'))
    if (!od.querySelector('[data-jump="outgoing"]')) {
      const o = mk(odSrc); const b = o.querySelector('[data-jump="outgoing"]'), p = o.querySelector('[data-probe="outgoing"]')
      setN(b, '1'); setN(p, '1')
      od.querySelector('[data-jump="people"]').after(b); od.querySelector('[data-probe="people"]')?.after(p)
    }
    out.push('phone')
  }
  if (litOut) document.querySelectorAll('.adm-jump, .od-jump').forEach(b => { const on = b.dataset.jump === 'outgoing'; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current') })
  return out
}
/* THE DRAWING of the list: Torch's row moved into the app's own Outgoing group, People's heading 60 */
function listA(grpHtml) {
  const t = document.createElement('template'); t.innerHTML = grpHtml.trim(); const g = t.content.firstElementChild
  g.querySelectorAll('.acc-row').forEach(r => r.remove())
  const h = g.querySelector('.od-fold'); [...h.childNodes].filter(x => x.nodeType === 3).forEach(x => x.remove()); h.appendChild(document.createTextNode('Outgoing · 1'))
  const torch = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].find(r => r.querySelector('.acc-name')?.childNodes[0]?.textContent?.trim() === 'Torch')
  if (!torch) return 'no Torch'
  g.querySelector('.acc-list').appendChild(torch)
  const others = document.getElementById('accOthers'); others.parentElement.insertBefore(g, others)
  const ph = document.getElementById('accPeopleHead'); ph.textContent = 'People · 60'
  return 'moved'
}
async function centre(s, y) { await s.page.evaluate(y => window.scrollBy(0, y), y); await sleep(800) }

const facts = { world: 'world (as laid; no press but signing in and opening pages)', who: 'Hunter (ad2), 142 admin', day: '3 Dec 26 (the day as it is)', torch: 'posted out of 142 on 13 Jan, nothing else picked (demo data)', clonedFrom: "142's Outgoing group and list-under-Users line on world `cards` (Cinch's group), read by k-look.mjs", desk: {}, phone: {} }
/* his PC */
const s = await open('world', { size: 'desk', clock: new Date() })
try {
  await signIn(s, 'ad2'); await users(s); await sleep(1000)
  facts.desk.asBuilt = { heads: await heads(s), ...(await read(s)) }
  facts.desk.listA = await s.page.evaluate(listA, SRC.outGrp)
  await s.page.evaluate(jumpsA, [SRC.jumps, SRC.odJumps, false])
  const g = await boxOf(s, '#accOutgoing')
  await centre(s, g.y - 380)
  await s.page.evaluate(jumpsA, [SRC.jumps, SRC.odJumps, true]); await sleep(300)
  facts.desk.drawn = { heads: await heads(s), ...(await read(s)) }
  const jp = await boxOf(s, '.adm-jump[data-jump="people"]'), jo = await boxOf(s, '.adm-jump[data-jump="outgoing"]')
  const grp = await boxOf(s, '#accOutgoing'), tb = await torchBox(s)
  facts.desk.torchA = tb
  await ring(s, union([jp, jo])); await ring(s, union([grp]))
  await shot(s, 'c80-a-users-d', { x: 300, y: 64, w: 1180, h: 660 }, 0)
  await unmark(s)
  await adminCat(s, 'Squadrons'); await sleep(900)
  await s.page.evaluate(jumpsA, [SRC.jumps, SRC.odJumps, false]); await sleep(300)
  /* on Squadrons no line of the list under Users is lit (as built, c80-squadrons-d): the lit mark drawn on Users taken off */
  await s.page.evaluate(() => document.querySelectorAll('.adm-jump').forEach(b => { b.classList.remove('on'); b.removeAttribute('aria-current') }))
  facts.desk.squadrons = await read(s)
  const line = await s.page.evaluate(() => {
    const es = [...document.querySelectorAll('#sqList *')].filter(e => { const t = e.textContent.trim(); return t.startsWith('142') && /people|person/.test(t) && e.getBoundingClientRect().height > 20 })
    es.sort((a, b) => a.getBoundingClientRect().height - b.getBoundingClientRect().height)
    const e = es[0]; if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }
  })
  const jp2 = await boxOf(s, '.adm-jump[data-jump="people"]')
  if (line) await ring(s, line)
  if (jp2) await ring(s, jp2)
  await shot(s, 'c80-a-squadrons-d', { x: 300, y: 64, w: 1180, h: 360 }, 0)
  await unmark(s)
  facts.desk.errs = s.errs
} finally { await done(s) }
/* his iPhone */
const p = await open('world', { size: 'phone', clock: new Date() })
try {
  await signIn(p, 'ad2'); await users(p); await sleep(1000)
  const bandFoot = () => p.page.evaluate(() => Math.max(0, ...['#accTop', '#page-admin .od-jumps'].map(q => document.querySelector(q)).filter(Boolean).map(x => x.getBoundingClientRect().bottom)))
  let tb = await torchBox(p)
  await centre(p, tb.y - 430)
  tb = await torchBox(p)
  facts.phone.asBuilt = { band: await bandFoot(), torch: tb, lit: await lit(p), ...(await read(p)) }
  await ring(p, await boxOf(p, '.od-jump[data-jump="people"]')); await ring(p, tb)
  await shot(p, 'c80-asbuilt-p', { x: 0, y: 0, w: 402, h: 874 }, 0)
  await unmark(p)
  facts.phone.listA = await p.page.evaluate(listA, SRC.outGrp)
  await p.page.evaluate(jumpsA, [SRC.jumps, SRC.odJumps, false]); await sleep(300)
  const g = await boxOf(p, '#accOutgoing')
  await centre(p, g.y - 430)
  await p.page.evaluate(jumpsA, [SRC.jumps, SRC.odJumps, true]); await sleep(300)
  facts.phone.drawn = { band: await bandFoot(), torch: await torchBox(p), ...(await read(p)) }
  await ring(p, union([await boxOf(p, '.od-jump[data-jump="people"]'), await boxOf(p, '.od-jump[data-jump="outgoing"]')])); await ring(p, await boxOf(p, '#accOutgoing'))
  await shot(p, 'c80-a-users-p', { x: 0, y: 0, w: 402, h: 874 }, 0)
  await unmark(p)
  facts.phone.errs = p.errs
} finally { await done(p) }
await closeAll()
fact('c80a', facts)
say('c80a', JSON.stringify(facts))
