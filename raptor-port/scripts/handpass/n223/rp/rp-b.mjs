// rp-b - re-walk item 1 (fault B): the role words on the short rows, the gap round every dot, where a line wraps; the
// whole rows (People, the posting tag) the fix must not have changed. Kestrel and Saber on 149's page; Saber on 142's.
// Phone 402 (the brief's size); then, to find a wrapped line, the same rows at 375 and 320 wide (extra, labelled).
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { world, signIn, signOut, users, tap, sleep, say, FACT, close, closeAll, TMP, OUT, ROOT, press, shot, rowSel, foldSel, foldUnit, pick, PID, usersRead } from './rp-lib.mjs'
say('rp-b v2 (close-ups centred; the side-by-side sheet)')
const WORLD = resolve(TMP, 'world.json')
/* every drawn sub line: its words, its pieces, the gap each side of every dot (ink to ink, from per-letter boxes), its
   lines (by letter tops) and where each line's first letter starts against the line's own left edge */
const measure = (w, scope) => w.page.evaluate(scope => {
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const out = []
  for (const row of document.querySelectorAll(scope + ' .acc-row[data-person]')) {
    if (!shown(row)) continue
    const sub = row.querySelector('.acc-sub'); if (!sub || !shown(sub)) continue
    const sb = sub.getBoundingClientRect()
    const chars = []
    const walk = document.createTreeWalker(sub, NodeFilter.SHOW_TEXT)
    let n
    while ((n = walk.nextNode())) {
      const host = n.parentElement
      if (!shown(host)) continue
      for (let i = 0; i < n.data.length; i++) {
        const ch = n.data[i]; if (/\s/.test(ch)) continue
        const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1)
        const rr = rg.getBoundingClientRect(); if (rr.width < 0.1) continue
        chars.push({ ch, l: rr.left, r: rr.right, t: Math.round(rr.top), cls: host.className })
      }
    }
    const gaps = []
    chars.forEach((c, i) => {
      if (c.ch !== '·') return
      const p = chars[i - 1], q = chars[i + 1]
      gaps.push({ before: p && p.t === c.t ? +(c.l - p.r).toFixed(1) : null, after: q && q.t === c.t ? +(q.l - c.r).toFixed(1) : null, piece: c.cls })
    })
    const tops = [...new Set(chars.map(c => c.t))]
    const lines = tops.map(t => { const cs = chars.filter(c => c.t === t); return { top: t, startX: +(cs[0].l - sb.left).toFixed(1), first: cs.slice(0, 6).map(c => c.ch).join(''), cls: cs[0].cls } })
    out.push({
      pid: row.dataset.person, name: (row.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(),
      sub: sub.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim(), cls: sub.className,
      rw: [...sub.querySelectorAll('.od-rw')].map(e => ({ t: e.textContent, shown: shown(e) })),
      po: [...sub.querySelectorAll('.od-po')].map(e => e.textContent), tag: [...row.querySelectorAll('.acc-tag')].map(e => e.textContent),
      gaps, lines, subW: Math.round(sb.width), box: (() => { const r = row.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } })(),
    })
  }
  return out
}, scope)
const sum = rows => {
  const all = rows.flatMap(r => r.gaps.flatMap(g => [g.before, g.after])).filter(x => x != null)
  return { rows: rows.length, withRoleWord: rows.filter(r => r.rw.some(x => x.shown)).length, gapMin: Math.min(...all), gapMax: Math.max(...all), wrapped: rows.filter(r => r.lines.length > 1).map(r => ({ name: r.name, sub: r.sub, lines: r.lines })) }
}
/* a close-up of one row at the phone's own pixel density (3x) */
async function rowPic(w, pid, unit, name) {
  const sel = unit === 'people' ? `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"]` : `#page-admin [data-testid="acc-folds"] [data-unit="${unit}"] .acc-row[data-person="${pid}"]`
  await w.page.evaluate(sel => document.querySelector(sel)?.scrollIntoView({ block: 'center' }), sel); await sleep(300)
  const b = await w.page.locator(sel).first().boundingBox()
  const file = resolve(OUT, name + '.png')
  await w.page.screenshot({ path: file, scale: 'device', clip: { x: 0, y: Math.max(0, b.y - 4), width: 402, height: b.height + 8 } })
  return file
}
const fold = async (w, unit) => { const r = await usersRead(w); return r.folds.find(f => f.unit === unit) }
const ensureOpen = async (w, unit, name) => { if (!(await fold(w, unit))?.open) { if (name) await press(w, foldSel(unit), name); else await tap(w, foldSel(unit), 600) } }
const only = process.env.ONLY || ''
if (!only || only === '402') {
  const w = await world({ state: WORLD })
  try {
    /* Kestrel, 149's page: both folds open; every short row read */
    await signIn(w, 'ad9'); await users(w)
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(500)
    await shot(w, 'B-1-kes-foot')
    await press(w, foldSel(u142), 'B-2-kes-142-open')
    await ensureOpen(w, u150, 'B-3-kes-150-open')
    const k142 = await measure(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u142}"]`)
    const k150 = await measure(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u150}"]`)
    const kPeople = await measure(w, '#page-admin [data-testid="acc-groups"]')
    FACT('B.kes.142.sum', sum(k142)); FACT('B.kes.150.sum', sum(k150))
    FACT('B.kes.named', [...k142, ...k150].filter(r => /^(Hunter|Saber|Ranger|Mako)$/.test(r.name)).map(r => ({ name: r.name, sub: r.sub, cls: r.cls, rw: r.rw, gaps: r.gaps, lines: r.lines.length })))
    FACT('B.kes.noRoleWord', k142.filter(r => !r.rw.length).map(r => r.name + ': ' + r.sub).slice(0, 70))
    FACT('B.kes.roleWords', [...new Set([...k142, ...k150].flatMap(r => r.rw.map(x => x.t + (x.shown ? '' : '(HIDDEN)'))))])
    FACT('B.kes.people', kPeople.map(r => ({ name: r.name, sub: r.sub, cls: r.cls, rw: r.rw, po: r.po, gaps: r.gaps.map(g => g.before + '/' + g.after) })))
    for (const [pid, nm] of [[PID.ad2, 'hunter'], [PID.ad, 'saber'], [PID.us, 'ranger']]) await rowPic(w, pid, u142, `B-4-kes-row-${nm}`)
    const mk = k150[0]; if (mk) await rowPic(w, mk.pid, u150, 'B-4-kes-row-mako')
    await rowPic(w, PID.ad2, 'people', 'B-4-kes-people-hunter')
    /* Hunter's short row opened (the opened row's own line) */
    await press(w, rowSel(PID.ad2, u142), 'B-5-kes-hunter-open')
    FACT('B.kes.hunterOpen', (await measure(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u142}"]`)).filter(r => r.name === 'Hunter').map(r => ({ sub: r.sub, gaps: r.gaps, lines: r.lines })))
    await rowPic(w, PID.ad2, u142, 'B-5b-kes-hunter-open-close-up')
    await press(w, '#accEdCancel', 'B-5c-kes-hunter-cancel')
    /* People's whole rows at the top: the posting tag and role words as before */
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(400)
    const pb = await w.page.locator('#page-admin [data-testid="acc-groups"]').first().boundingBox()
    await shot(w, 'B-6-kes-people-whole-rows', { x: 0, y: pb.y, w: 402, h: Math.min(700, pb.height) })
    await signOut(w)
    /* Saber, 149's page: his own row under 142 with the "you" tag */
    await signIn(w, 'ad'); await pick(w, 149); await users(w)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(400)
    await press(w, foldSel(u142), 'B-7-sab-142-open')
    const s142 = await measure(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u142}"]`)
    FACT('B.sab.142.sum', sum(s142))
    FACT('B.sab.named', s142.filter(r => /^(Hunter|Saber|Ranger)$/.test(r.name)).map(r => ({ name: r.name, sub: r.sub, rw: r.rw, tag: r.tag, gaps: r.gaps, lines: r.lines })))
    await rowPic(w, PID.ad, u142, 'B-8-sab-row-saber-you')
    /* Saber, 142's page: People's whole rows (posting tags, role words), the 149 fold's short rows */
    await pick(w, 142); await users(w)
    const p142 = await measure(w, '#page-admin [data-testid="acc-groups"]')
    FACT('B.sab.142people.sum', { rows: p142.length, withPo: p142.filter(r => r.po.length).map(r => r.name + ': ' + r.sub), cls: [...new Set(p142.map(r => r.cls))], rwShown: p142.filter(r => r.rw.some(x => x.shown)).length })
    FACT('B.sab.142people.sample', p142.filter(r => /^(Hunter|Ranger|Saber|Ace|Anvil)$/.test(r.name) || r.po.length).map(r => ({ name: r.name, sub: r.sub, gaps: r.gaps.map(g => g.before + '/' + g.after) })))
    const withPo = p142.find(r => r.po.length)
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    const qb = await w.page.locator('#page-admin [data-testid="acc-groups"]').first().boundingBox()
    await shot(w, 'B-9-sab-142-people-whole-rows', { x: 0, y: qb.y, w: 402, h: 520 })
    if (withPo) await rowPic(w, withPo.pid, 'people', 'B-9b-sab-142-people-posting-tag')
    const u149 = await foldUnit(w, 149)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(400)
    await press(w, foldSel(u149), 'B-10-sab-142-149-open')
    const f149 = await measure(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u149}"]`)
    FACT('B.sab.149fold.sum', sum(f149)); FACT('B.sab.149fold', f149.map(r => r.name + ': ' + r.sub))
    await rowPic(w, PID.ad9, u149, 'B-10b-sab-row-kestrel')
    await signOut(w)
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'narrow') {
  for (const width of [375, 320]) {
    const w = await world({ state: WORLD })
    try {
      await w.page.setViewportSize({ width, height: 800 }); await sleep(400)
      await signIn(w, 'ad'); await pick(w, 149); await users(w)
      const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
      await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(400)
      await press(w, foldSel(u142), `B-11-w${width}-142-open`)
      await ensureOpen(w, u150)
      const all = [...await measure(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u142}"]`), ...await measure(w, `#page-admin [data-testid="acc-folds"] [data-unit="${u150}"]`), ...await measure(w, '#page-admin [data-testid="acc-groups"]')]
      const s = sum(all)
      FACT(`B.w${width}.sum`, s)
      FACT(`B.w${width}.wide`, await w.page.evaluate(() => document.documentElement.scrollWidth))
      for (const r of all.filter(r => r.lines.length > 1).slice(0, 3)) {
        const unit = (await w.page.evaluate(pid => document.querySelector(`#page-admin [data-testid="acc-folds"] .acc-row[data-person="${pid}"]`)?.closest('[data-unit]')?.dataset.unit, r.pid)) || 'people'
        const sel = unit === 'people' ? `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${r.pid}"]` : `#page-admin [data-testid="acc-folds"] [data-unit="${unit}"] .acc-row[data-person="${r.pid}"]`
        const l = w.page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await sleep(200)
        const b = await l.boundingBox()
        await w.page.screenshot({ path: resolve(OUT, `B-12-w${width}-wrap-${r.name}.png`), scale: 'device', clip: { x: 0, y: Math.max(0, b.y - 4), width, height: b.height + 8 } })
        FACT(`B.w${width}.wrapRow.${r.name}`, { unit, sub: r.sub, lines: r.lines, gaps: r.gaps })
      }
      /* the open short row of the longest line, to find a wrap inside an opened row */
      await signOut(w)
    } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
  }
}
await closeAll()
