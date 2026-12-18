/* [AL-LOOK] FULL walk (1 Dec 26) — THE DRAWING CHECK (his D1494, D1495; the plan's §4). Measures every amendment mark of
   the approved try-out (docs/mock/2026-11-26-al-colours/index.html, opened on HIS pick: his look, his seven colours,
   "latest out + waiting" lined, the mixed puck mark) and of the build, on the SAME staged Monday — the try-out's own
   complex day, staged on this build by the drawing's own stage script (stage2.mjs: the stores cx-waiting, AL7 waiting,
   and cx-out, all seven out) — at his iPhone's size (402, WebKit) and a desktop's (1536, Chromium), on Edit Schedule,
   View-only Sched and the Scheduler Board. Each mark is matched by its own key (data-txt / data-bfld / data-slot) and
   compared: its words' colour, the line's style, thickness and offset and its clearance (the try-out's own measure,
   e2e/al-measure.txt), a puck mark's words, size, place on its puck and fill / edge, the key line's place, letters and
   entries. Every difference over ~2px, and every colour or style difference, is listed, with the pair pictured.
   Settings: ALW_URL (the build), ALW_STATE (the folder stage2 wrote), ALW_OUT (pictures), ALW_LOG.
   Run from raptor-port/: node scripts/handpass/alw-draw.mjs */
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { join, extname, normalize, resolve } from 'node:path'
import { mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs'
const require = createRequire(process.cwd() + '/package.json')
const { chromium, webkit } = require('@playwright/test')
console.log('alw-draw v1')
const URL_ = process.env.ALW_URL || 'http://127.0.0.1:4839/'
const STATE = process.env.ALW_STATE
const OUT = process.env.ALW_OUT || resolve('docs/img/handpass/2026-12-01-al-look/draw')
const LOGF = process.env.ALW_LOG || null
mkdirSync(OUT, { recursive: true })
const MOCK = resolve('docs/mock/2026-11-26-al-colours')
const MEASURE = readFileSync(resolve('e2e/al-measure.txt'), 'utf8')
const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.css': 'text/css', '.js': 'text/javascript' }
const srv = createServer((q, r) => { const f = join(MOCK, normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^[\\/]+/, '') || 'index.html')
  if (!f.startsWith(MOCK) || !existsSync(f)) { r.writeHead(404); return r.end() }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)) })
await new Promise(ok => srv.listen(0, '127.0.0.1', ok))
/* the board is always in the page, hidden while closed: "up" is a box on screen */
const bUp = p => p.evaluate(() => { const b = document.querySelector('#schedBoard'); return !!b && b.getBoundingClientRect().width > 0 })
const TRY = `http://127.0.0.1:${srv.address().port}/index.html`
const SIZES = { D: [chromium, { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 }], P: [webkit, { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }] }
const rows = [], errs = []

/* what each mark draws, by its key, read in the page (the same function in both) */
const MEASURE_FN = `(rootSel) => {
  const root = document.querySelector(rootSel); if (!root) return { none: rootSel }
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }
  const px = v => parseFloat(v) || 0
  const out = {}, seen = {}
  for (const e of root.querySelectorAll('[data-alc],[data-aln]')) {
    if (!vis(e) || e.matches('.verchip,.alk,.alx-k,.dip-al,.al-tag') || e.closest('.alpanel,.alkey,.alx-key')) continue
    let key = e.getAttribute('data-txt') || e.getAttribute('data-bfld') || e.getAttribute('data-slot') || e.getAttribute('data-area') || e.getAttribute('data-atime') || e.getAttribute('data-itline') || e.getAttribute('data-store') || ''
    if (!key) { const c = (String(e.className).split(' ')[0] || e.tagName.toLowerCase()); seen[c] = (seen[c] || 0) + 1; key = '~' + c + '#' + seen[c] }
    const cs = getComputedStyle(e), r = e.getBoundingClientRect(), seat = e.classList.contains('seat')
    const m = { st: e.hasAttribute('data-aln') ? 'wait' : 'out', n: e.getAttribute('data-aln') || e.getAttribute('data-alc'), tag: e.tagName.toLowerCase(), seat }
    if (seat) {
      const a = getComputedStyle(e, '::after')
      m.after = a.content === 'none' ? null : { c: a.content, w: Math.round(px(a.width) + px(a.paddingLeft) + px(a.paddingRight) + px(a.borderLeftWidth) + px(a.borderRightWidth)), h: Math.round(px(a.height) + px(a.paddingTop) + px(a.paddingBottom) + px(a.borderTopWidth) + px(a.borderBottomWidth)), top: a.top, right: a.right, bg: a.backgroundColor, bd: a.borderTopStyle + ' ' + a.borderTopColor, col: a.color, fs: a.fontSize, rad: a.borderTopLeftRadius }
      const nm = e.querySelector('.nm'); m.nameColor = nm ? getComputedStyle(nm).color : null
      m.outline = cs.outlineStyle; m.boxShadow = cs.boxShadow.slice(0, 40)
    } else {
      m.color = cs.color; m.deco = cs.textDecorationLine; m.decoStyle = cs.textDecorationStyle; m.thick = cs.textDecorationThickness; m.off = cs.textUnderlineOffset
      m.outline = cs.outlineStyle === 'none' ? 'none' : cs.outlineStyle; m.bgi = cs.backgroundImage === 'none' ? 'none' : cs.backgroundImage.slice(0, 50)
      m.text = ((e.value != null && /INPUT|TEXTAREA/.test(e.tagName)) ? e.value : e.textContent).trim().slice(0, 30)
      m.after = (a => a.content && a.content !== 'none' && a.content !== 'normal' ? a.content.slice(0, 20) : null)(getComputedStyle(e, '::after'))
    }
    m.h = Math.round(r.height)
    out[key] = m
  }
  const gaps = (window.ALXmeasure ? window.ALXmeasure(rootSel) : [])
  const k = [...root.querySelectorAll('.alkey, .alx-key')].filter(vis)[0]
  let key = null
  if (k) { const kr = k.getBoundingClientRect(), sl = k.previousElementSibling, slr = sl ? sl.getBoundingClientRect() : null, kc = getComputedStyle(k)
    const first = k.firstElementChild, fr = first ? first.getBoundingClientRect() : kr
    key = { text: k.textContent.replace(/\\s+/g, ' ').trim(), inset: Math.round(fr.left - (k.parentElement.getBoundingClientRect().left)), belowSigned: slr ? Math.round(kr.top - slr.bottom) : null, h: Math.round(kr.height),
      font: kc.fontSize + ' ' + kc.fontWeight + ' ' + kc.letterSpacing + ' ' + kc.textTransform, hcol: first ? getComputedStyle(first).color : null,
      entries: [...k.querySelectorAll('.alk, .alx-k')].map(x => { const c = getComputedStyle(x); return x.textContent.trim() + ' ' + c.color + ' ' + c.textDecorationLine + ' ' + c.textDecorationStyle }) } }
  return { marks: out, gaps, key }
}`

async function measureIn(p, rootSel) { await p.addScriptTag({ content: MEASURE }).catch(() => {}); return p.evaluate(`(${MEASURE_FN})(${JSON.stringify(rootSel)})`) }

async function shotAround(p, rootSel, key, file) {
  const ok = await p.evaluate(([rootSel, key]) => {
    const root = document.querySelector(rootSel); if (!root) return null
    const e = key.startsWith('~') ? null : [...root.querySelectorAll('[data-txt="' + key + '"],[data-bfld="' + key + '"],[data-slot="' + key + '"]')].find(x => x.getBoundingClientRect().width > 0)
    if (!e) return null
    e.scrollIntoView({ block: 'center', inline: 'center' }); const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]
  }, [rootSel, key])
  if (!ok) return null
  const vw = p.viewportSize(), pad = 26
  const clip = { x: Math.max(0, ok[0] - pad), y: Math.max(0, ok[1] - pad) }
  clip.width = Math.min(vw.width - clip.x, ok[2] + pad * 2); clip.height = Math.min(vw.height - clip.y, ok[3] + pad * 2)
  if (clip.width < 4 || clip.height < 4) return null
  await p.screenshot({ path: file, clip }); return file
}

const TRY_ROOT = '.tt-surf.on'
const BUILD = { edit: ['editsched', '#eWeek section.day[data-day="0"]'], view: ['viewsched', '#vWeek section.day[data-day="0"]'], board: ['board', '#schedBoard'] }

for (const size of ['D', 'P']) {
  const [eng, opts] = SIZES[size]
  /* the drawing */
  const tb = await eng.launch(); const tp = await (await tb.newContext(opts)).newPage()
  tp.on('pageerror', e => errs.push('try ' + size + ' ' + e.message))
  await tp.goto(TRY); await tp.waitForTimeout(600)
  const press = async (set, val) => { if (size === 'P' && !(await tp.locator('.tt-strip.open').count())) await tp.click('#ttMore'); await tp.click(`[data-set="${set}"][data-val="${val}"]`); await tp.waitForTimeout(250) }
  const opened = await tp.evaluate(() => [...document.querySelectorAll('[data-set].on')].map(b => b.dataset.set + '=' + b.dataset.val).join(' '))
  console.log(size, 'try-out opens on', opened)
  for (const st of ['waiting', 'out']) {
    /* the build in the same staged store */
    const bb = await eng.launch(); const bctx = await bb.newContext({ ...opts, storageState: join(STATE, `cx-${st}.json`) })
    await bctx.clock.install({ time: new Date('2026-07-15T09:00:00') })
    const bp = await bctx.newPage(); bp.on('pageerror', e => errs.push('build ' + size + ' ' + e.message))
    await bp.goto(URL_); await bp.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 30000 })
    if (await bp.locator('#luser').count()) { await bp.fill('#luser', 'ad'); await bp.fill('#lpass', 'a'); await bp.click('#loginForm button[type=submit]') }
    await bp.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 }); await bp.waitForTimeout(800)
    const als = await bp.evaluate(() => (window.SCHED.als || []).filter(a => +a.di === 0).length)
    console.log(size, st, 'build store: Monday amendments out =', als)
    for (const surf of ['edit', 'view', 'board']) {
      await press('st', st); await press('surf', surf)
      const T = await measureIn(tp, TRY_ROOT)
      const [pg, rootSel] = BUILD[surf]
      if (pg === 'board') {
        if (!(await bUp(bp))) { await bp.evaluate(() => window.go('editsched')); await bp.waitForTimeout(600); await bp.locator('#eWeek [data-sbday="0"]').filter({ visible: true }).first().click(); await bp.waitForSelector('#schedBoard'); await bp.waitForTimeout(800) }
      } else {
        if (await bUp(bp)) { await bp.keyboard.press('Escape'); await bp.waitForTimeout(400); const done = bp.locator('#schedBoard button').filter({ hasText: /Done/ }).first(); if (await done.count()) { await done.click(); await bp.waitForTimeout(600) } }
        await bp.evaluate(t => window.go(t), pg); await bp.waitForTimeout(700)
        await bp.evaluate(s => { const d = document.querySelector(s); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }, rootSel); await bp.waitForTimeout(400)
      }
      const B = await measureIn(bp, rootSel)
      const tag = `${size}-${surf}-${st}`
      writeFileSync(join(OUT, `raw-${tag}.json`), JSON.stringify({ T, B }, null, 1))
      const tk = Object.keys(T.marks || {}), bk = Object.keys(B.marks || {})
      const diffs = []
      for (const k of tk) {
        const t = T.marks[k], b = (B.marks || {})[k]
        if (!b) { diffs.push([k, 'missing in the build', JSON.stringify(t).slice(0, 120)]); continue }
        if (t.st !== b.st || t.n !== b.n) diffs.push([k, 'state', `try ${t.st}${t.n} · build ${b.st}${b.n}`])
        if (t.seat) {
          const ta = t.after, ba = b.after
          if (!!ta !== !!ba) diffs.push([k, 'puck mark presence', `try ${JSON.stringify(ta)} · build ${JSON.stringify(ba)}`])
          else if (ta) {
            if (ta.c !== ba.c) diffs.push([k, 'puck mark words', `try ${ta.c} · build ${ba.c}`])
            if (Math.abs(ta.w - ba.w) > 2 || Math.abs(ta.h - ba.h) > 2) diffs.push([k, 'puck mark size', `try ${ta.w}x${ta.h} · build ${ba.w}x${ba.h}`])
            if (ta.top !== ba.top || ta.right !== ba.right) diffs.push([k, 'puck mark place', `try ${ta.top}/${ta.right} · build ${ba.top}/${ba.right}`])
            if (ta.bg !== ba.bg || ta.bd !== ba.bd || ta.col !== ba.col) diffs.push([k, 'puck mark fill/edge/words colour', `try ${ta.bg} ${ta.bd} ${ta.col} · build ${ba.bg} ${ba.bd} ${ba.col}`])
          }
          if (t.nameColor !== b.nameColor) diffs.push([k, 'puck name colour', `try ${t.nameColor} · build ${b.nameColor}`])
        } else {
          if (t.color !== b.color) diffs.push([k, 'words colour', `try ${t.color} · build ${b.color}`])
          if (t.deco !== b.deco || (t.deco !== 'none' && t.decoStyle !== b.decoStyle)) diffs.push([k, 'line', `try ${t.deco} ${t.decoStyle} · build ${b.deco} ${b.decoStyle}`])
          if (t.deco !== 'none' && b.deco !== 'none' && (t.thick !== b.thick || t.off !== b.off)) diffs.push([k, 'line thickness/offset', `try ${t.thick}/${t.off} · build ${b.thick}/${b.off}`])
          if (t.outline !== b.outline) diffs.push([k, 'outline', `try ${t.outline} · build ${b.outline}`])
          if (t.bgi !== b.bgi) diffs.push([k, 'drawn line (background)', `try ${t.bgi} · build ${b.bgi}`])
          if (Math.abs(t.h - b.h) > 2) diffs.push([k, 'height', `try ${t.h} · build ${b.h}`])
        }
      }
      for (const k of bk) if (!(T.marks || {})[k]) diffs.push([k, 'in the build only', JSON.stringify(B.marks[k]).slice(0, 120)])
      /* the clearance under each line: at least 2px to anything drawn, never cut */
      const tight = (B.gaps || []).filter(g => g.gap < 2 || (g.cut != null && g.cut < 0))
      for (const g of tight) diffs.push(['~gap ' + g.place, 'line clearance under 2px or cut', `${g.state} gap ${g.gap} to ${g.to} cut ${g.cut}`])
      /* the key line */
      const tkL = T.key, bkL = B.key
      if (!!tkL !== !!bkL) diffs.push(['~key', 'key line presence', `try ${tkL && tkL.text} · build ${bkL && bkL.text}`])
      else if (tkL) {
        if (tkL.text !== bkL.text) diffs.push(['~key', 'key words', `try "${tkL.text}" · build "${bkL.text}"`])
        if (Math.abs(tkL.inset - bkL.inset) > 2) diffs.push(['~key', 'key left inset', `try ${tkL.inset} · build ${bkL.inset}`])
        if (tkL.belowSigned != null && bkL.belowSigned != null && Math.abs(tkL.belowSigned - bkL.belowSigned) > 2) diffs.push(['~key', 'key distance under the Signed line', `try ${tkL.belowSigned} · build ${bkL.belowSigned}`])
        if (Math.abs(tkL.h - bkL.h) > 2) diffs.push(['~key', 'key height', `try ${tkL.h} · build ${bkL.h}`])
        if (tkL.font !== bkL.font) diffs.push(['~key', 'key letters', `try ${tkL.font} · build ${bkL.font}`])
        if (JSON.stringify(tkL.entries) !== JSON.stringify(bkL.entries)) diffs.push(['~key', 'key entries', `try ${tkL.entries.join(' | ')} · build ${bkL.entries.join(' | ')}`])
      }
      /* pictures of each differing mark, the drawing beside the build */
      let pn = 0
      for (const d of diffs) {
        if (d[0].startsWith('~') || pn >= 40) continue
        const a = await shotAround(tp, TRY_ROOT, d[0], join(OUT, `${tag}-${String(++pn).padStart(2, '0')}-try.png`))
        const b = await shotAround(bp, rootSel, d[0], join(OUT, `${tag}-${String(pn).padStart(2, '0')}-build.png`))
        d.push((a ? 'try ' : '') + (b ? 'build ' : '') + `${tag}-${String(pn).padStart(2, '0')}`)
      }
      await tp.evaluate(s => { const e = document.querySelector(s); e && e.scrollIntoView({ block: 'start' }) }, TRY_ROOT)
      await tp.screenshot({ path: join(OUT, `${tag}-whole-try.png`) }); await bp.evaluate(() => window.scrollTo(0, 0)); await bp.screenshot({ path: join(OUT, `${tag}-whole-build.png`) })
      console.log(`${tag}: try ${tk.length} marks, build ${bk.length} marks, ${diffs.length} differences`)
      rows.push({ tag, tryMarks: tk.length, buildMarks: bk.length, tryKey: tkL && tkL.text, buildKey: bkL && bkL.text, diffs })
    }
    await bb.close()
  }
  await tb.close()
}
srv.close()
writeFileSync(join(OUT, 'drawcheck.json'), JSON.stringify({ rows, errs }, null, 1))
const md = rows.map(r => `### ${r.tag} — drawing ${r.tryMarks} marks, build ${r.buildMarks}\nkey: drawing "${r.tryKey}" · build "${r.buildKey}"\n\n| mark | difference | values | pictures |\n|---|---|---|---|\n` + r.diffs.map(d => `| ${d[0]} | ${d[1]} | ${String(d[2]).replace(/\|/g, '/')} | ${d[3] || ''} |`).join('\n')).join('\n\n')
writeFileSync(join(OUT, 'drawcheck.md'), md + '\n\nErrors: ' + (errs.join(' | ') || 'none') + '\n')
console.log('done; errors:', errs.length)
