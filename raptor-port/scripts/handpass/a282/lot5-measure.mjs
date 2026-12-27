// Lot L5 — the bell's list MEASURED: the names' one column, the number boxes, the home number and the age on one row,
// a long list's "↓ N more" and a line scrolled into sight, the Show row one row that slides, side-by-side boxes one height
// — at the phone's 402 (WebKit, an iPhone's engine and letters), the desktop's 1536 and a Chromium STARTED at 125% (his
// PC); and the build beside the approved drawings e3d / e3h / e3d2, side by side for the host's eye (D1424, D1494; the
// drawing check's part list for these screens is NOT written — the sheet says "not compared" until it is). His D2624,
// D2638, D2321, D686; lessons 9, 11, 15, 17, 23b, 27, 31. Chat A282's FULL check, 5 Dec 26. Scenarios C50–C54.
//   cd raptor-port && node scripts/handpass/a282/lot5-measure.mjs --out <folder> [--base …] [--dist …] [--only d,p,z]
// (--only here picks the SIZES: d desktop 1536, p phone 402, z desktop at 125%)
import * as L from './a282-lib.mjs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
const { say, row, check, J, sleep } = L
L.lot('L5-measure', 'a282 lot5-measure v1')
const DRAWN = resolve(dirname(fileURLToPath(import.meta.url)), '../../../docs/mock/2026-11-25-msq-pick-guard-q3/drawn')

async function world(s) {
  await L.signIn(s, 'ad', 'a')
  await L.setAccess(s, 'Hunter', '149', 'plan')
  await L.addPerson(s, { cs: 'Kingfisherxl', ini: 'KX', seat: 'FCP', signin: 'king@mail', role: 'admin' })
  await L.setAccess(s, 'Kingfisherxl', '149', 'plan')
  await L.newSquadron(s, 150, 'Kestrel · 149')
  await L.pick(s, 150); await L.addPerson(s, { cs: 'Mako', ini: 'MK', seat: 'FCP', signin: 'mako', role: 'admin' }); await L.pick(s, 142)
  await L.setAccess(s, 'Hunter', '150', 'view')
  await L.as(s, 'mako', 'x'); await L.setAccess(s, 'Hunter', '150', 'plan')
  for (let i = 0; i < 2; i++) { await L.setAccess(s, 'Kestrel', '150', 'none'); await L.setAccess(s, 'Kestrel', '150', 'plan') }
  await L.as(s, 'ad9'); for (let i = 0; i < 4; i++) { await L.setAccess(s, 'Kingfisherxl', '149', 'none'); await L.setAccess(s, 'Kingfisherxl', '149', 'plan') }
  await L.as(s, 'ad', 'a'); await L.pick(s, 149); for (let i = 0; i < 3; i++) { await L.setAccess(s, 'Kestrel', '142', 'plan'); await L.setAccess(s, 'Kestrel', '142', 'none') }
  await L.pick(s, 142)
  for (const n of [145, 146, 147]) await L.newSquadron(s, n, 'Hunter · 142')
}
/* the measures of one open list */
const measure = s => s.page.evaluate(() => {
  const L = document.querySelector('[data-testid="bell-list"]'); if (!L) return null
  const r1 = v => Math.round(v * 10) / 10
  const lr = L.getBoundingClientRect()
  const lines = [...L.querySelectorAll('.bl-line')].map(b => {
    const t = b.querySelector('.bl-t'), name = b.querySelector('.bl-name'), col = b.querySelector('.bl-col'), num = col?.querySelector('.bl-sqn'), ago = b.querySelector('.bl-ago')
    const after = name?.nextElementSibling?.classList.contains('bl-sqn') ? name.nextElementSibling : null
    const R = e => e ? e.getBoundingClientRect() : null
    const nr = R(name), cr = R(col), ar = R(ago), tr = R(t), fr = R(after), mr = R(num)
    const lh = t ? parseFloat(getComputedStyle(t).lineHeight) || 16 : 16
    /* the number's centring: its text's ink box against its box (a Range over the text) */
    let centre = null; if (num) { const rg = document.createRange(); rg.selectNodeContents(num); const ir = rg.getBoundingClientRect(); centre = r1((ir.left + ir.width / 2) - (mr.left + mr.width / 2)) }
    return { words: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 70), nameLeft: nr ? r1(nr.left) : null, nameTop: nr ? r1(nr.top) : null,
      col: cr ? { left: r1(cr.left), right: r1(cr.right) } : null, num: mr ? { t: num.textContent.trim(), left: r1(mr.left), w: r1(mr.width), h: r1(mr.height), centre } : null,
      gap: cr && nr ? r1(nr.left - cr.right) : null, after: fr ? { t: after.textContent.trim(), left: r1(fr.left), right: r1(fr.right), top: r1(fr.top) } : null,
      ago: ar ? { right: r1(ar.right), top: r1(ar.top), w: r1(ar.width) } : null, titleRows: tr ? Math.round(tr.height / lh) : null, top: r1(R(b).top), bottom: r1(R(b).bottom) }
  })
  const show = [...L.querySelectorAll('[data-testid="bell-show"] button')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), top: r1(r.top), h: r1(r.height), left: r1(r.left), right: r1(r.right) } })
  const sr = L.querySelector('[data-testid="bell-show"]'), sc = L.querySelector('.bl-scroll'), foot = L.querySelector('.bl-foot'), mark = L.querySelector('[data-testid="bell-markall"]')
  return { list: { left: r1(lr.left), right: r1(lr.right), top: r1(lr.top), bottom: r1(lr.bottom) }, vw: innerWidth, vh: innerHeight, lines, show,
    showRow: sr ? { sw: sr.scrollWidth, cw: sr.clientWidth, h: r1(sr.getBoundingClientRect().height), ox: getComputedStyle(sr).overflowX } : null,
    scroll: sc ? { top: sc.scrollTop, sh: sc.scrollHeight, ch: sc.clientHeight } : null, more: (L.querySelector('[data-testid="bell-more"]')?.textContent || '').trim() || null,
    foot: foot ? { top: r1(foot.getBoundingClientRect().top) } : null, mark: mark ? { top: r1(mark.getBoundingClientRect().top), h: r1(mark.getBoundingClientRect().height) } : null, winY: scrollY }
})
/* the build's crop beside the approved drawing, one picture for the host's eye */
async function sideBySide(p, drawing, buildFile, name) {
  const page = await p.ctx.newPage()
  /* (v2: as data addresses — a page set from a string may not load file:// pictures; the dry run's first side-by-side was blank) */
  const data = f => 'data:image/png;base64,' + readFileSync(f).toString('base64')
  const a = data(resolve(DRAWN, drawing)), b = data(buildFile)
  await page.setContent(`<body style="margin:0;background:#222;color:#ddd;font:14px sans-serif;display:flex;gap:16px;padding:12px"><div><div>APPROVED: ${drawing}</div><img src="${a}" style="max-width:760px"></div><div><div>BUILD (72408e166 dry run)</div><img src="${b}" style="max-width:760px"></div></body>`)
  await page.waitForLoadState('load'); await sleep(300)
  await L.shot({ page }, name); await page.close()
}

const SIZES = [['d', { size: L.DESK }], ['p', { size: L.PHONE }], ['z', { size: L.DESK, dz: 1.25 }]]
for (const [tag, opt] of SIZES) {
  if (!L.want(tag) && L.ONLY.length) continue
  const p = await L.profile(opt); const s = await L.win(p)
  await world(s)
  await L.as(s, 'ad2'); await L.bellOpen(s)
  await L.showSet(s, { '142': true, '149': true, '150': true })
  await s.page.evaluate(() => document.querySelector('.bl-scroll')?.scrollTo(0, 0)); await sleep(400)
  const m = await measure(s); const pic = await L.shot(s, `C50${tag}-hunter-three-on`, '[data-testid="bell-list"]')
  const lines = m.lines, numbered = lines.filter(l => l.num), lefts = [...new Set(lines.map(l => l.nameLeft))]
  check(`C50${tag} premise: Hunter\'s list holds numbered lines of 142, 149 and 150 and his own account\'s lines`, ['142', '149', '150'].every(n => numbered.some(l => l.num.t === n)) && lines.some(l => !l.num), { n: lines.length, nums: numbered.map(l => l.num.t) }, [pic])
  check(`C50${tag} every bold name starts at one left edge (to half a pixel), numbered or not (BL1: "the names start in one column")`, Math.max(...lefts) - Math.min(...lefts) <= 0.5, { lefts }, [pic])
  check(`C50${tag} every number box the same width, its number centred (within 0.5px)`, new Set(numbered.map(l => l.num.w)).size === 1 && numbered.every(l => Math.abs(l.num.centre) <= 0.5), { widths: [...new Set(numbered.map(l => l.num.w))], centres: numbered.map(l => l.num.centre) })
  check(`C50${tag} nothing before the box but the dot; 7px between box and name (the drawing script\'s measure, ±1)`, numbered.every(l => l.gap >= 6 && l.gap <= 8), { gaps: [...new Set(numbered.map(l => l.gap))] })
  const homes = lines.filter(l => l.after)
  check(`C50${tag} a line with a home number keeps its age at the right inside the list, on the title\'s row (the age not pushed off)`, homes.length > 0 && homes.every(l => l.ago && l.ago.right <= m.list.right && Math.abs(l.ago.top - l.nameTop) <= 4 && l.after.right < l.ago.right - l.ago.w + 1), { homes: homes.map(l => ({ w: l.words, after: l.after, ago: l.ago })) }, [pic])
  row(`C50${tag} RECORD: a title that wraps — where its second row starts; how many rows each title takes`, 'RECORD', { rows: lines.map(l => [l.words.slice(0, 40), l.titleRows]) }, [pic])
  /* C54 (lesson 23b, 27): side-by-side boxes — the Show buttons one height and one line */
  check(`C54${tag} the Show buttons one height and on one line (lesson 23b)`, m.show.length > 1 && new Set(m.show.map(x => x.h)).size === 1 && new Set(m.show.map(x => x.top)).size === 1, { show: m.show, mark: m.mark })
  check(`C51${tag} the Show row is ONE row that slides sideways, never wrapping (D2321)`, m.showRow && m.showRow.h <= 34 && (m.showRow.sw <= m.showRow.cw || /auto|scroll/.test(m.showRow.ox)), { showRow: m.showRow })
  /* C51: "↓ N more", a line scrolled into sight, the page behind */
  if (!m.more) row(`C51${tag} "↓ N more"`, 'NOT WALKED', { why: 'the list fits — no line out of sight', scroll: m.scroll })
  else {
    const seen = [m.more]; const y0 = m.winY
    const box = await L.boxOf(s, '.bl-scroll')
    for (let i = 0; i < 40; i++) {
      if (s.phone) await s.page.evaluate(() => { const e = document.querySelector('.bl-scroll'); e.scrollTop += 60 }); else { await s.page.mouse.move(box.x + box.w / 2, box.y + box.h / 2); await s.page.mouse.wheel(0, 60) }
      await sleep(160); const t = await s.page.evaluate(() => (document.querySelector('[data-testid="bell-more"]')?.textContent || '').trim() || null); if (seen[seen.length - 1] !== t) seen.push(t); if (!t) break
    }
    await sleep(800)
    const m2 = await measure(s); const pic2 = await L.shot(s, `C51${tag}-scrolled-to-end`, '[data-testid="bell-list"]')
    const nums = seen.filter(Boolean).map(x => +(x.match(/\d+/) || [0])[0])
    check(`C51${tag} "↓ N more" counts down as the list scrolls and goes at its end (as today)`, nums.every((n, i) => i === 0 || n <= nums[i - 1]) && seen[seen.length - 1] === null, { seen })
    const low = m2.lines.filter(l => l.num && l.top >= m2.list.top && l.bottom <= (m2.foot?.top ?? 9999)).slice(-2)
    check(`C51${tag} a line scrolled into sight has its number, its colour and the same name edge as the lines above`, low.length > 0 && low.every(l => l.nameLeft === lefts[0]), { low, edge: lefts[0] }, [pic2])
    check(`C51${tag} the page behind never scrolls while the list does (D686)`, m2.winY === y0, { y0, y1: m2.winY })
  }
  await L.bellClose(s)
  /* Saber with six squadrons on: the Show row slides (the phone) */
  await L.as(s, 'ad', 'a'); await L.bellOpen(s); const b6 = await L.bellRead(s); await L.showSet(s, Object.fromEntries(b6.show.map(x => [x.t, true])))
  const m6 = await measure(s); const pic6 = await L.shot(s, `C51${tag}-saber-six-on`, '[data-testid="bell-list"]')
  check(`C51${tag} Saber, six squadrons on: the Show row stays one row; it slides sideways where wider than the list`, m6.showRow && m6.showRow.h <= 34 && new Set(m6.show.map(x => x.top)).size === 1, { showRow: m6.showRow, n: m6.show.length }, [pic6])
  await L.bellClose(s)
  /* C52: the build beside the drawings (Hunter's list, read and unread) */
  if (tag !== 'z') {
    await L.as(s, 'ad2'); await L.bellOpen(s); await s.page.evaluate(() => document.querySelector('.bl-scroll')?.scrollTo(0, 0)); await sleep(300)
    const crop = await L.shot(s, `C52${tag}-build-for-drawing`, '[data-testid="bell-list"]'); await L.bellClose(s)
    const file = resolve(process.argv[process.argv.indexOf('--out') + 1], 'L5-measure', L.ONLY.length ? 'only-' + L.ONLY.join('-') : '', crop)
    for (const d of tag === 'd' ? ['e3d-d-both-crop.png', 'e3h-d-bell-crop.png', 'e3d2-d-both-read-crop.png'] : ['e3d-p-both-crop.png', 'e3h-p-bell-crop.png']) await sideBySide(p, d, file, `C52${tag}-beside-${d.replace('.png', '')}`)
    row(`C52${tag} beside the approved drawings — NOT COMPARED by script (no drawing-check part list for the bell yet); the host compares by eye and names each difference over ~2px (D1424, D1494)`, 'RECORD', { drawings: tag === 'd' ? 'e3d, e3h, e3d2' : 'e3d-p, e3h-p' })
  }
  await p.ctx.close()
}

await L.finish()
