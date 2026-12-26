// k-rows v1 - cards 79/80 (the "changed while it was open" note), 81 (the smallest iPhone at 200%), 83 (a row pressed in
// its half under the band), 85 (the list under Users greyed by a search left typed) and 87 (where the "posting in" tag
// sits on a fold's row, against the drawing he approved on card 72). Every set-up a press; a look not built is drawn
// over the running page by script.
//   80 - Saber (master admin, home 142), world `cards`: on 150's page he gives Osprey (149's member) View of 150, Save.
//        On 142's page he opens Osprey's row under "149", picks View, then presses Undo in the top bar (it takes back
//        the View of 150): the row stays open; Save -> the note, nothing saved. (Walker E's J59, re-pressed.)
//   81 - Hunter, jump142, the smallest iPhone (375 wide) with Safari's page zoom at 200% - drawn as a screen 188x334 at 4x
//        density (the walkers' stand-in; a real zoom is his phone's own) - scrolled halfway down Users.
//   83 - Hunter, jump142, his PC: the page halfway down, a row whose top half is under the stuck top row; pressed in
//        its half below: it opens where it stood (as built - fix round 1's F5); the other look - the page brought down
//        so the opened row's name sits just under the band - drawn by a script scroll.
//   85 - Hunter, jump142, his PC: "cinc" typed in the search on Users, then "Squadrons" pressed in the left column: the
//        list under Users as built (greyed); the other - every jump live - drawn by taking the grey off by script.
//   87 - Hunter, world `cards`, his PC and his iPhone: 142's Users, "149" opened, Heron's row with "posting in 14 Dec".
// node docs/mock/2026-12-03-msq-s2-u6-cards2/k-rows.mjs [80,81,83,85,87]   (from raptor-port/, under the checks lock)
import { open, done, closeAll, signIn, users, adminCat, pick, press, pressHere, sleep, say, fact, ring, unmark, shot, boxOf, vis, heads, lit, noteNow, foldUnit, rest } from './k-lib.mjs'
const WHICH = (process.argv[2] || '80,81,83,85,87').split(',')
const rowOf = (s, cs, within) => s.page.evaluate(([cs, within]) => {
  const r = [...document.querySelectorAll(within + ' .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs && r.getBoundingClientRect().height > 1)
  if (!r) return null; const b = r.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, pid: r.dataset.person }
}, [cs, within])
const FOLDS = '[data-testid="acc-folds"]'
/* (opened only where it is folded: a fold opened on one squadron's page is still open on the next) */
async function openFold(s, num) {
  const u = await foldUnit(s, num)
  const open = await s.page.evaluate(u => [...document.querySelectorAll(`#page-admin [data-fold="${u}"]`)].some(b => b.getBoundingClientRect().width > 1 && b.getAttribute('aria-expanded') === 'true'), u)
  if (!open) await press(s, `#page-admin [data-fold="${u}"]`, 900)
  return u
}
/* the note, caught while it shows */
async function catchNote(s, ms = 2500) { const t0 = Date.now(); while (Date.now() - t0 < ms) { const n = await noteNow(s); if (n) return n; await sleep(60) } return '' }

if (WHICH.includes('80')) {
  const s = await open('cards', { size: 'desk' })
  try {
    await signIn(s, 'ad')
    await pick(s, 150); await users(s); await sleep(900)
    const u150 = await openFold(s, 149)
    say('  150 page', JSON.stringify(await heads(s)), 'fold', u150, JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-folds"] .acc-row[data-person]')].map(r => r.dataset.person + ':' + r.getBoundingClientRect().height))))
    await shot(s, '../../../.tmp/u6-cards2/k80-150-fold')
    say('  osprey row html', await s.page.evaluate(() => document.querySelector('#page-admin [data-testid="acc-folds"] .acc-row[data-person="osp9"]')?.outerHTML.slice(0, 700)))
    await press(s, `#page-admin ${FOLDS} .acc-row[data-person="osp9"] .acc-tap`, 800)
    await press(s, `#page-admin .acc-edit [aria-label="Access to 150"] button[data-line="view"]`, 400)
    await press(s, '#accEdSave', 1200)
    const n1 = await noteNow(s)
    await pick(s, 142); await users(s); await sleep(900)
    await openFold(s, 149)
    await press(s, `#page-admin ${FOLDS} .acc-row[data-person="osp9"] .acc-tap`, 800)
    await press(s, `#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="view"]`, 500)
    const undoTitle = await s.page.evaluate(() => document.getElementById('undoBtn')?.getAttribute('title') || document.getElementById('undoBtn')?.getAttribute('aria-label'))
    const row0 = await rowOf(s, 'Osprey', FOLDS)
    await s.page.evaluate(y => window.scrollBy(0, y - 300), row0.y); await sleep(600)
    await pressHere(s, '#undoBtn', 0)
    const n2 = await catchNote(s, 1500)
    /* round 3 (chat 238, his question): the picture taken while the Undo's own note still shows, cut tall enough to hold it */
    const row = await rowOf(s, 'Osprey', FOLDS)
    const undo = await boxOf(s, '#undoBtn')
    const toast1 = await boxOf(s, '#toastEl')
    const open1 = await s.page.evaluate(() => !!document.querySelector('#page-admin .acc-edit'))
    if (row) await ring(s, row)
    if (undo) await ring(s, undo)
    if (toast1) await ring(s, toast1)
    await shot(s, 'c78-undo-d', { x: 300, y: 0, w: 1236, h: 730 }, 0)
    await unmark(s)
    await press(s, '#accEdSave', 0)
    const n3 = await catchNote(s, 2500)
    await sleep(150)
    const toast = await boxOf(s, '#toastEl')
    const open2 = await s.page.evaluate(() => !!document.querySelector('#page-admin .acc-edit'))
    const row2 = await rowOf(s, 'Osprey', FOLDS)
    if (toast) await ring(s, toast)
    await shot(s, 'c78-refused-d', { x: 300, y: 0, w: 1236, h: 730 }, 0)
    await unmark(s)
    fact('c78', { world: 'cards', who: 'Saber', given150: n1, undoTitle, undoNote: n2, rowOpenAfterUndo: open1, saveNote: n3, rowOpenAfterSave: open2, toast, row, row2, errs: s.errs })
  } finally { await done(s) }
}

if (WHICH.includes('81')) {
  const s = await open('jump142', { size: 'se200' })
  try {
    await signIn(s, 'ad2'); await users(s); await sleep(900)
    await s.page.evaluate(() => window.scrollTo(0, Math.round((document.documentElement.scrollHeight - innerHeight) / 2))); await rest(s); await sleep(800)
    const m = await s.page.evaluate(() => {
      const bar = document.querySelector('.topbar, header'), top = document.getElementById('accTop'), jumps = document.querySelector('.od-jumps')
      const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) } }
      return { vh: innerHeight, vw: innerWidth, bar: r(bar), top: r(top), jumps: r(jumps), stuck: top?.hasAttribute('data-stuck'), look: jumps?.dataset.look }
    })
    say('  81', JSON.stringify(m))
    await shot(s, 'c79-raw-p', null)
    /* the marks: the top bar and the pinned rows, and what is left for the list */
    const pinFoot = Math.max(m.top?.bottom ?? 0, m.jumps?.bottom ?? 0) + 10
    await s.page.evaluate(([barFoot, pinFoot, vh]) => {
      const mk = (top, h, txt, col) => {
        const d = document.createElement('div'); d.className = 'k-mark'
        Object.assign(d.style, { position: 'fixed', left: '2px', right: '2px', top: top + 'px', height: h + 'px', border: '2px dashed ' + col, borderRadius: '4px', zIndex: 2147483646, pointerEvents: 'none' })
        document.body.appendChild(d)
        const t = document.createElement('div'); t.className = 'k-mark'; t.textContent = txt
        Object.assign(t.style, { position: 'fixed', right: '4px', top: (top + h - 16) + 'px', zIndex: 2147483647, pointerEvents: 'none', background: col, color: '#04211d', font: '700 9px/1.2 Arial, sans-serif', padding: '2px 4px', borderRadius: '3px' })
        document.body.appendChild(t)
      }
      mk(barFoot, pinFoot - barFoot, 'stays at the top', '#14B8A6')
      mk(pinFoot, vh - pinFoot - 2, 'the list', '#FBBF24')
    }, [m.bar?.bottom ?? 49, pinFoot, m.vh])
    await shot(s, 'c79-se200-p', null)
    await unmark(s)
    fact('c79', { world: 'jump142', who: 'Hunter', size: 'the 375-wide iPhone at 200%: a 188x334 screen at 4x (a stand-in)', measured: m, pinFoot, listLeft: m.vh - pinFoot, errs: s.errs })
  } finally { await done(s) }
}

if (WHICH.includes('83')) {
  const s = await open('jump142', { size: 'desk' })
  try {
    await signIn(s, 'ad2'); await users(s); await sleep(900)
    await s.page.evaluate(() => window.scrollTo(0, 2100)); await rest(s); await sleep(700)
    const foot = await s.page.evaluate(() => Math.round(document.getElementById('accTop').getBoundingClientRect().bottom))
    /* the first row below the band, brought up so its top half is under it */
    const r0 = await s.page.evaluate(foot => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].map(r => [r, r.getBoundingClientRect()]).find(([, b]) => b.top > foot + 2); return r ? { cs: r[0].querySelector('.acc-name').childNodes[0].textContent.trim(), top: r[1].top, h: r[1].height } : null }, foot)
    await s.page.evaluate(d => window.scrollBy(0, d), Math.round(r0.top - foot + r0.h * 0.45)); await rest(s); await sleep(700)
    const r1 = await rowOf(s, r0.cs, '[data-testid="acc-groups"]')
    const y0 = await s.page.evaluate(() => scrollY)
    await s.page.mouse.click(r1.x + 140, Math.round((foot + r1.y + r1.h) / 2)); await sleep(1200)
    const r2 = await rowOf(s, r0.cs, '[data-testid="acc-groups"]')
    const y1 = await s.page.evaluate(() => scrollY)
    const opened = await s.page.evaluate(() => !!document.querySelector('#page-admin .acc-edit'))
    /* (the ring on the part of his row still in sight: his name is under the stuck top row) */
    await ring(s, { x: r2.x, y: foot + 4, w: r2.w, h: Math.max(8, r2.y + 51 - foot - 4) }, `${r0.cs}'s name is under the search row`, 'right')
    await shot(s, 'c81-asbuilt-d', { x: 560, y: 0, w: 976, h: 520 }, 0)
    await unmark(s)
    /* the other: the page brought down so the opened row's name sits just under the band */
    await s.page.evaluate(d => window.scrollBy(0, d), Math.round(r2.y - foot - 4)); await sleep(700)
    const r3 = await rowOf(s, r0.cs, '[data-testid="acc-groups"]')
    await ring(s, { x: r3.x, y: r3.y, w: r3.w, h: 50 })
    await shot(s, 'c81-other-d', { x: 560, y: 0, w: 976, h: 520 }, 0)
    await unmark(s)
    fact('c81', { world: 'jump142', who: 'Hunter', bandFoot: foot, row: r0.cs, before: r1, pageBefore: y0, after: r2, pageAfter: y1, opened, other: r3, errs: s.errs })
  } finally { await done(s) }
}

if (WHICH.includes('85')) {
  const s = await open('jump142', { size: 'desk' })
  try {
    await signIn(s, 'ad2'); await users(s); await sleep(900)
    await press(s, '#accFind', 300); await s.page.keyboard.type('cinc', { delay: 60 }); await sleep(700)
    await press(s, s.page.locator('#page-admin button.adm-cat').filter({ visible: true }).filter({ hasText: /^\s*Squadrons/ }).first(), 1200)
    const a = await lit(s)
    const col = await boxOf(s, '#page-admin .adm-jumps')
    await ring(s, col)
    await shot(s, 'c82-asbuilt-d', { x: 300, y: 64, w: 720, h: 420 }, 0)
    await unmark(s)
    await s.page.evaluate(() => document.querySelectorAll('.adm-jump.off').forEach(b => { b.classList.remove('off'); b.removeAttribute('aria-disabled') }))
    await ring(s, col)
    await shot(s, 'c82-other-d', { x: 300, y: 64, w: 720, h: 420 }, 0)
    await unmark(s)
    fact('c82', { world: 'jump142', who: 'Hunter', search: 'cinc', jumpsOnSquadrons: a, errs: s.errs })
  } finally { await done(s) }
}

if (WHICH.includes('87')) {
  for (const size of ['desk', 'phone']) {
    const s = await open('cards', { size })
    try {
      await signIn(s, 'ad2'); await users(s); await sleep(900)
      await openFold(s, 149)
      const h0 = await rowOf(s, 'Heron', FOLDS)
      await s.page.evaluate(y => window.scrollBy(0, y - 300), h0.y); await sleep(700)
      const h = await rowOf(s, 'Heron', FOLDS)
      const gap = await s.page.evaluate(pid => {
        const sub = document.querySelector(`#page-admin [data-testid="acc-folds"] .acc-row[data-person="${pid}"] .od-ssub`)
        const tag = sub?.querySelector('.od-po'); if (!tag) return null
        const kids = [...sub.childNodes].filter(n => n !== tag)
        const rg = document.createRange(); rg.setStartBefore(sub.firstChild); rg.setEndBefore(tag)
        const words = rg.getBoundingClientRect(), t = tag.getBoundingClientRect()
        return { wordsRight: Math.round(words.right), tagLeft: Math.round(t.left), gap: Math.round(t.left - words.right), tagTop: Math.round(t.top), wordsTop: Math.round(words.top), marginLeft: getComputedStyle(tag).marginLeft }
      }, h.pid)
      await ring(s, h)
      await shot(s, `c83-build-${size === 'desk' ? 'd' : 'p'}`, size === 'desk' ? { x: h.x - 20, y: h.y - 120, w: h.w + 40, h: h.h + 240 } : { x: 0, y: h.y - 140, w: 402, h: h.h + 280 }, size === 'desk' ? 10 : 0)
      await unmark(s)
      fact(`c83-${size === 'desk' ? 'd' : 'p'}`, { world: 'cards', who: 'Hunter', heron: h, gap, errs: s.errs })
    } finally { await done(s) }
  }
}
await closeAll()
