// e-s1 v1 - walker E: J02 (each other Admin page with the list standing, his PC), J05 (a short page: 149 on cards, at
// PC67 and W2560) and J06 (the lit jump following a slow wheel, PC67 and W2560: jump142 Hunter, cards Kestrel 149).
// Every frame recorded in the page (d-lib's recorder): scrollY, the lit jump, the white mark, the painted colour.
import { open, signIn, users, go, adminCat, jumps, jstr, lit, line, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, assertWhole, sleep, pressAt, boxOf, wheel, frames, recStart, recStop, recSum, row, dump, column, curPage } from './e-lib.mjs'
const ONLY = (process.env.ONLY || 'J02,J05,J06').split(',')
say('e-s1 v1', ONLY)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const SIZES = { PC67: { dz: 0.67 }, W2560: { scale: 1, w: 2560, h: 1300 } }
const pad = s => s.page.evaluate(() => { const cs = getComputedStyle(document.documentElement); return { pad: cs.scrollPaddingTop, band: cs.getPropertyValue('--pin-band').trim() || '(none)', stuck: !!document.querySelector('[data-stuck]'), topShown: (document.getElementById('accTop')?.getBoundingClientRect().height || 0) > 0 } })
const entryBoxes = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin button.adm-cat, #page-admin .adm-jumps button.adm-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1).map(b => { const r = b.getBoundingClientRect(); return (b.dataset.jump || b.textContent.replace(/\s+/g, ' ').trim().slice(0, 14)) + '@' + Math.round(r.top * 10) / 10 + (b.classList.contains('on') ? '*' : '') }))

if (ONLY.includes('J02')) {
  const s = await open('jump142'); const P = s.page
  await signIn(s, 'ad2'); await users(s); await assertWhole(s)
  const out = []
  for (const label of ['Squadrons', 'Squadron config', 'Data']) {
    const tag = label.replace(/\s+/g, '')
    const sel = await P.evaluate(label => { const c = [...document.querySelectorAll('#page-admin button.adm-cat')].find(b => b.getBoundingClientRect().width > 1 && new RegExp('^\\s*' + label + '(?!\\s*config)').test(b.textContent.replace(/\s+/g, ' ').trim())); if (!c) return null; c.setAttribute('data-ewc', label); return `[data-ewc="${label}"]` }, label)
    const b = await boxOf(s, sel); await P.mouse.move(b.x + b.w / 2, b.y + b.h / 2); await sleep(200)
    const before = await entryBoxes(s); await shot(s, `J02-1-${tag}-hover`)
    await P.mouse.down(); await P.mouse.up(); await frames(s, 2)
    const atOnce = await entryBoxes(s); await shot(s, `J02-1-${tag}-pressed`)
    await sleep(700)
    const after = await entryBoxes(s), js = await jumps(s), pd = await pad(s), col = await column(s)
    const scroll = await P.evaluate(() => [Math.round(scrollY), document.scrollingElement.scrollHeight, innerHeight])
    await shot(s, `J02-${tag}-page`)
    out.push({ label, before, atOnce, after, jumps: jstr(js), anyLit: js.some(j => j.on), pad: pd, colH: col?.h, scroll })
    say('J02', label, J(out.at(-1)))
    await adminCat(s, 'Users'); await sleep(500)
    out.at(-1).back = { jumps: jstr(await jumps(s)), pad: await pad(s) }
  }
  const moved = out.filter(o => { const a = o.before.map(x => x.split('@')[1].replace('*', '')), b = o.atOnce.map(x => x.split('@')[1].replace('*', '')); return J(a) !== J(b) })
  row('J02 1-2, 4', !moved.length && out.every(o => !o.anyLit && o.pad.pad.startsWith('0') && !o.pad.stuck && /people[^|]*\*/.test(o.back.jumps)) ? 'PASS' : 'FAIL', out, out.flatMap(o => [`J02-1-${o.label.replace(/\s+/g, '')}-pressed.png`, `J02-${o.label.replace(/\s+/g, '')}-page.png`]))
  // step 8 (part): Data's period choices - read what each draws, the clear button armed once, never the second press
  await adminCat(s, 'Data'); await sleep(500)
  const data = await P.evaluate(() => ({ selects: [...document.querySelectorAll('#page-admin select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + ':' + [...e.options].map(o => o.textContent.trim()).join('/')), buttons: [...document.querySelectorAll('#page-admin button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)).slice(0, 30) }))
  say('J02 data', J(data)); await shot(s, 'J02-8-data')
  row('J02 3, 5-8', 'NOT WALKED', { reason: 'time (90-minute cap): the place form, + New squadron, Kestrel on Squadrons, the template windows and the Data periods not pressed through; Data page read only', data }, ['J02-8-data.png'])
  say('errs', s.errs); await done(s)
}

async function pressRun(s, k, tag) {
  await recStart(s); await pressAt(s, JS(k), 0); await frames(s, 2)
  await settle(s); const l = await line(s); await sleep(450); await shot(s, `${tag}-white`)
  await sleep(1300); const r = await recStop(s); const sum = recSum(r)
  return { k, head: l.heads[k]?.top, line: l.line, y: l.y, max: l.max, litEnd: (await lit(s)).join('+'), litSeq: sum.litSeq, whiteSeq: sum.whiteSeq.filter(Boolean), moved: sum.lastScroll != null }
}

for (const [SZ, size] of Object.entries(SIZES)) {
  if (ONLY.includes('J05')) {
    const k = await open('cards', size); const K = k.page
    await signIn(k, 'ad9'); await users(k)
    const js = await jumps(k); const L0 = await line(k)
    say('J05', SZ, jstr(js), J({ max: L0.max, vh: L0.vh }))
    await shot(k, `J05-${SZ}-0-top`)
    const out = { max: L0.max, jumps: jstr(js) }
    if (L0.max <= 0) {
      out.inc = await pressRun(k, 'incoming', `J05-${SZ}-1-incoming`)
      await wheel(k, 300); await settle(k); await sleep(300); out.afterWheel = (await lit(k)).join('+'); await shot(k, `J05-${SZ}-2-after-wheel`)
      await wheel(k, -300); await settle(k); out.afterWheelUp = (await lit(k)).join('+')
    } else {
      out.presses = []
      for (const start of ['top', 'half', 'foot']) for (const key of js.map(j => j.k)) {
        if (start === 'top') await toTop(k); else if (start === 'foot') await toFoot(k); else { await toTop(k); await toY(k, Math.round(L0.max / 2)) }
        const r = await pressRun(k, key, `J05-${SZ}-${start}-${key}`); out.presses.push({ start, ...r })
      }
      out.travel = []
      for (const at of ['top', 'half', 'foot']) { if (at === 'top') await toTop(k); else if (at === 'foot') await toFoot(k); else await toY(k, Math.round(L0.max / 2)); out.travel.push({ at, y: await K.evaluate(() => Math.round(scrollY)), lit: (await lit(k)).join('+') }); await shot(k, `J05-${SZ}-travel-${at}`) }
    }
    say('J05', SZ, J(out))
    const ok = L0.max <= 0 ? out.inc.litEnd === 'incoming' && !out.inc.moved && out.inc.whiteSeq.includes('incoming') && out.afterWheel === 'incoming' : true
    row(`J05 ${SZ}`, L0.max <= 0 ? (ok ? 'SHOW HIM' : 'FAIL') : 'RECORD', out, L0.max <= 0 ? [`J05-${SZ}-0-top.png`, `J05-${SZ}-1-incoming-white.png`, `J05-${SZ}-2-after-wheel.png`] : [`J05-${SZ}-travel-top.png`, `J05-${SZ}-travel-half.png`, `J05-${SZ}-travel-foot.png`])
    say('errs', k.errs); await done(k)
  }
  if (ONLY.includes('J06')) {
    for (const [wn, who] of [['jump142', 'ad2'], ['cards', 'ad9']]) {
      const s = await open(wn, size); const P = s.page
      await signIn(s, who); await users(s)
      const L0 = await line(s)
      const seq = []; let last = null
      if (L0.max > 0) {
        await toTop(s)
        for (const dir of [1, -1]) {
          for (let i = 0; i < 400; i++) {
            const [y, m] = await P.evaluate(() => [scrollY, document.scrollingElement.scrollHeight - innerHeight])
            if ((dir > 0 && y >= m - 1) || (dir < 0 && y <= 0)) break
            const near = dir > 0 ? m - y < 900 : y > m - 900 || y < 600
            await wheel(s, (near ? 20 : 300) * dir); await frames(s, 3)
            const l = (await lit(s)).join('+')
            if (l !== last) { const L = await line(s); seq.push({ dir, y: L.y, max: L.max, lit: l, heads: Object.fromEntries(Object.entries(L.heads).map(([kk, v]) => [kk, v.top])) }); await shot(s, `J06-${SZ}-${wn}-${dir > 0 ? 'down' : 'up'}-${seq.length}-${l}`); last = l }
          }
          await settle(s)
        }
      }
      const d = seq.filter(x => x.dir > 0).map(x => x.lit), u = seq.filter(x => x.dir < 0).map(x => x.lit)
      const keys = (await jumps(s)).map(j => j.k)
      const ok = L0.max <= 0 || (J(d) === J(keys) && (J(u) === J([...keys].reverse()) || J(u) === J([...keys].reverse().slice(1))))
      say('J06', SZ, wn, J({ max: L0.max, line: L0.line, down: d, up: u }))
      row(`J06 ${SZ} ${wn}`, L0.max <= 0 ? 'RECORD' : ok ? 'PASS' : 'FAIL', { max: L0.max, line: L0.line, keys, down: d, up: u, seq }, seq.map((x, i) => `J06-${SZ}-${wn}-${x.dir > 0 ? 'down' : 'up'}-${i + 1}-${x.lit}.png`).slice(0, 8))
      if (L0.max <= 0) await shot(s, `J06-${SZ}-${wn}-noscroll`)
      say('errs', s.errs); await done(s)
    }
  }
}
dump('s1.json')
await closeAll()
