// c-draw2 v1 - round 2 of cards 70-73, after the words' review (a fresh Fable 5.2, CARDS-fable-review.md) and the
// coordinator's calls on it. The same build, world and kit as c-draw.mjs (drawJumps and look imported from there would
// run its scenes, so the two in-page functions this needs are re-read from c-draw.mjs's own text - one copy, never two).
//   70m - his iPhone at 100% and 125%: the planned row (equal shares; at 125% the counts left out) - does each look fit?
//         a measure only, for the card's sentence about normal size and 125%
//   71  - A drawn with the empty strip under the two heads CLOSED (the list box ends at the heads' own rule); A and B on
//         the phone taken from the same scroll place (the page's top), top edges matched; the desktop pair redrawn too
//   72  - the new A: "149 - 9 people", and Heron's row in the opened 149 fold carrying the app's own incoming tag - its
//         markup read off 149's own page (Kestrel, Heron under Incoming) and copied, no word added; B: as built
// node docs/mock/2026-12-03-msq-s2-u6-cards/c-draw2.mjs [70m,71,72]   (from raptor-port/, the build served on 4761)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { world, signIn, users, sleep, say, close, closeAll, TMP, OUT, shot, foldUnit, foldSel, tap } from './c-lib.mjs'
say('c-draw2 v1')
const WHICH = (process.argv[2] || '70m,71,72').split(',')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const RING = '2px dashed #0D9488'
const fact = (name, o) => writeFileSync(resolve(OUT, name + '.txt'), JSON.stringify(o, null, 1))
/* drawJumps, read from c-draw.mjs's text (the function whole, as declared there) */
const SRC = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), 'c-draw.mjs'), 'utf8')
const fnText = name => { const a = SRC.indexOf(`function ${name}(`); const b = SRC.indexOf('\n}\n', a); return SRC.slice(a, b + 2) }
const drawJumps = new Function('return ' + fnText('drawJumps'))()

/* ---------------- 70m: normal size and 125% ---------------- */
if (WHICH.includes('70m')) {
  for (const zoom of [1, 1.25]) {
    const w = await world({ size: 'phone', zoom, state: st('cards') })
    try {
      await signIn(w, 'ad2'); await users(w); await sleep(600)
      await w.page.evaluate(drawJumps, { phone: true, lit: 'people', ring: null })
      const m = await w.page.evaluate(zoom => {
        const row = document.getElementById('u6Jumps'), bs = [...row.children]
        const fitsEach = () => bs.every(b => b.scrollWidth <= b.clientWidth + 1)
        const out = { zoom, rowW: Math.round(row.getBoundingClientRect().width), equalWithCounts: fitsEach() }
        /* the plan's third look: counts out, each as wide as its word */
        for (const b of bs) { b.style.flex = '0 0 auto'; b.children[1].style.display = 'none' }
        const last = bs[bs.length - 1].getBoundingClientRect(), r = row.getBoundingClientRect()
        out.wordsOnlyEnd = Math.round(last.right); out.rowEnd = Math.round(r.right); out.wordsOnlyFit = last.right <= r.right + 1
        for (const b of bs) { b.style.flex = '1 1 0'; b.children[1].style.display = '' }
        return out
      }, zoom)
      fact(`c70-measure-z${zoom * 100}`, { ...m, errs: w.errs })
      say('  measured', JSON.stringify(m))
    } finally { await close(w) }
  }
}

/* ---------------- 71: the strip closed in A; matched phone pair ---------------- */
if (WHICH.includes('71')) {
  for (const phone of [false, true]) {
    for (const k of ['keep', 'gone']) {
      const w = await world({ size: phone ? 'phone' : 'desk', state: st('cards') })
      try {
        await signIn(w, 'mako'); await users(w); await sleep(800)
        const r = await w.page.evaluate(k => {
          const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
          const list = document.querySelector('#page-admin #accList')
          const line = list.querySelector('#accNoMatch'), cols = list.querySelector('.od-cols')
          const before = { line: !!line, cols: !!cols }
          line?.remove()
          if (k === 'keep') {
            /* nothing under the heads takes no space: the list box ends at the heads' own rule */
            const top = list.getBoundingClientRect().top, foot = cols.getBoundingClientRect().bottom
            list.style.height = Math.round(foot - top) + 'px'; list.style.paddingBottom = '0'; list.style.marginBottom = '0'; list.style.overflow = 'hidden'
          } else list.remove()
          const head = document.querySelector('#page-admin .od-head').getBoundingClientRect()
          const out = document.querySelector('#page-admin button[data-group="outgoing"]').getBoundingClientRect()
          const c2 = document.querySelector('#page-admin #accList .od-cols')
          return { before, after: { line: !!document.querySelector('#page-admin #accList #accNoMatch'), cols: !!c2 },
            headFoot: Math.round(head.bottom), colsFoot: c2 ? Math.round(c2.getBoundingClientRect().bottom) : null, outTop: Math.round(out.top),
            gapAboveOutgoing: Math.round(out.top - (c2 ? c2.getBoundingClientRect().bottom : head.bottom)), head: t(document.querySelector('#page-admin .od-head')) }
        }, k)
        /* the same scroll place for A and B: on a desktop People's heading 70 under the bar (the page is long enough on
           both); on a phone the page's top, which both reach */
        if (!phone) await w.page.evaluate(() => { const h = document.querySelector('#page-admin .od-head'); const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom; window.scrollBy(0, h.getBoundingClientRect().top - bar - 70) })
        else await w.page.evaluate(() => window.scrollTo(0, 0))
        await sleep(300)
        const sy = await w.page.evaluate(() => window.scrollY)
        await w.page.evaluate(RING => {
          const h = document.querySelector('#page-admin .od-head').getBoundingClientRect()
          const c = document.querySelector('#page-admin #accList .od-cols')
          const foot = c ? c.getBoundingClientRect().bottom : h.bottom
          const m = document.createElement('div')
          m.style.cssText = `position:absolute;left:${h.left - 6 + scrollX}px;top:${h.top - 5 + scrollY}px;width:${document.querySelector('#page-admin .adm-pane-body').getBoundingClientRect().right - h.left - 4}px;height:${foot - h.top + 10}px;border:${RING};border-radius:6px;pointer-events:none;z-index:50`
          document.body.append(m)
        }, RING)
        const name = `c71-${k}-${phone ? 'p' : 'd'}`
        const clip = await w.page.evaluate(phone => {
          const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom
          const pane = document.querySelector('#page-admin .adm-pane').getBoundingClientRect()
          const wait = document.querySelector('#page-admin #accWaitHead')?.getBoundingClientRect()
          const row = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => /Mako/.test(r.textContent)).getBoundingClientRect()
          const y = Math.round(Math.max(bar, (wait ? wait.top : bar) - 14))
          return phone ? { x: 0, y, w: innerWidth, h: Math.round(Math.min(innerHeight, row.bottom + 24) - y) }
            : { x: Math.round(pane.left), y, w: Math.round(pane.width), h: Math.round(Math.min(innerHeight, row.bottom + 24) - y) }
        }, phone)
        await shot(w, name, clip)
        fact(name, { k, phone, scrollY: sy, r, clip, errs: w.errs })
        say('  drew', name, 'scrollY', sy, JSON.stringify(r))
      } finally { await close(w) }
    }
  }
}

/* ---------------- 72: the new A - 9 and Heron's row tagged ---------------- */
if (WHICH.includes('72')) {
  /* the tag, read off 149's own page: Kestrel, Heron under Incoming */
  let tag = null
  {
    const w = await world({ size: 'desk', state: st('cards') })
    try {
      await signIn(w, 'ad9'); await users(w); await sleep(800)
      tag = await w.page.evaluate(() => {
        const row = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => /Heron/.test(r.querySelector('.acc-name')?.textContent || ''))
        if (!row) return null
        const tags = [...row.querySelectorAll('.od-po, .acc-tag')].filter(e => /posting in/i.test(e.textContent))
        const g = row.closest('[data-unit], .od-grp, section, div')
        return tags.length ? { html: tags[0].outerHTML, text: tags[0].textContent.replace(/\s+/g, ' ').trim(), cls: tags[0].className, rowText: row.textContent.replace(/\s+/g, ' ').trim(), under: document.querySelector('#page-admin button[data-group="incoming"]')?.textContent.replace(/\s+/g, ' ').trim() } : { html: null, rowHtml: row.outerHTML.slice(0, 1500) }
      })
      await w.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => /Heron/.test(r.querySelector('.acc-name')?.textContent || '')); r?.scrollIntoView({ block: 'center' }) })
      await sleep(300)
      const clip = await w.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row[data-person]')].find(r => /Heron/.test(r.querySelector('.acc-name')?.textContent || '')).getBoundingClientRect(); const pane = document.querySelector('#page-admin .adm-pane').getBoundingClientRect(); const h = document.querySelector('#page-admin button[data-group="incoming"]').getBoundingClientRect(); return { x: Math.round(pane.left), y: Math.round(h.top - 12), w: Math.round(pane.width), h: Math.round(r.bottom + 12 - h.top + 12) } })
      await shot(w, 'c72-source-149-d', clip)
      fact('c72-source-149-d', { tag, clip, errs: w.errs })
      say('  tag', JSON.stringify(tag))
    } finally { await close(w) }
  }
  if (!tag?.html) throw new Error('no incoming tag found on 149: ' + JSON.stringify(tag))
  for (const phone of [false, true]) {
    for (const k of ['a', 'a-open', 'b', 'b-open']) {
      const w = await world({ size: phone ? 'phone' : 'desk', state: st('cards') })
      try {
        await signIn(w, 'ad2'); await users(w); await sleep(800)
        const u = await foldUnit(w, 149)
        if (k.endsWith('open')) await tap(w, foldSel(u), 900)
        const r = await w.page.evaluate(([u, k, html]) => {
          const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
          const b = document.querySelector(`#page-admin [data-fold="${u}"]`)
          const before = t(b)
          if (k.startsWith('a')) {
            b.textContent = b.textContent.replace(/10 people/, '9 people')
            const row = [...b.parentElement.querySelectorAll('.acc-row[data-person]')].find(r => /Heron/.test(r.textContent))
            if (row) {
              const sub = row.querySelector('.acc-sub') || row.querySelector('.acc-name')?.parentElement
              const tmp = document.createElement('span'); tmp.innerHTML = html
              const tg = tmp.firstElementChild; sub.append(' ', tg)
            }
          }
          const rows = [...(b.parentElement.querySelectorAll('.acc-row[data-person]'))].map(r => t(r))
          return { before, after: t(b), rows }
        }, [u, k, tag.html])
        await w.page.evaluate(u => { const b = document.querySelector(`#page-admin [data-fold="${u}"]`); const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom; window.scrollBy(0, b.getBoundingClientRect().top - bar - 120) }, u)
        await sleep(300)
        await w.page.evaluate(([u, RING, open]) => {
          const b = document.querySelector(`#page-admin [data-fold="${u}"]`); b.style.outline = RING; b.style.outlineOffset = '3px'
          if (open) { const r = [...document.querySelectorAll(`#page-admin [data-unit="${u}"] .acc-row[data-person]`)].find(r => /Heron/.test(r.textContent)); if (r) { r.style.outline = RING; r.style.outlineOffset = '2px' } }
        }, [u, RING, k.endsWith('open')])
        const name = `c72-${k}-${phone ? 'p' : 'd'}`
        const clip = await w.page.evaluate(([u, phone, open]) => {
          const bar = document.querySelector('#shell > .topbar').getBoundingClientRect().bottom
          const b = document.querySelector(`#page-admin [data-fold="${u}"]`).getBoundingClientRect()
          const pane = document.querySelector('#page-admin .adm-pane').getBoundingClientRect()
          let foot = b.bottom + 110
          if (open) { const r = [...document.querySelectorAll(`#page-admin [data-unit="${u}"] .acc-row[data-person]`)].find(r => /Kestrel/.test(r.textContent)); if (r) foot = r.getBoundingClientRect().bottom + 10 }
          const y = Math.max(bar, b.top - 110), h = Math.min(innerHeight, foot) - y
          return phone ? { x: 0, y: Math.round(y), w: innerWidth, h: Math.round(h) } : { x: Math.round(pane.left), y: Math.round(y), w: Math.round(pane.width), h: Math.round(h) }
        }, [u, phone, k.endsWith('open')])
        await shot(w, name, clip)
        fact(name, { k, phone, tag: tag.text, r, clip, errs: w.errs })
        say('  drew', name, JSON.stringify(r).slice(0, 300))
      } finally { await close(w) }
    }
  }
}
await closeAll()
