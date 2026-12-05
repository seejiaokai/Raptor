/* walker A — View-only's sequences and odd days: S35 (four windows in a row), Astra 2 (issued then working on an AL2 day),
   S17's way back to "as issued" without a reload, Astra 22 (the working draft: typing, keys, delete tried — nothing may
   change), S23 (the Traffic word's mark on each face), Astra 23 / S18 (a never-published day from empty to its first line,
   every permitted page). Run: node scripts/handpass/tf-walk-A-misc.mjs [ids] [D|P] */
import { world, signIn, signOut, go, log, pic, press, airWin, vface, airBtns, sigOf, check, results, saveResults, allErrs, st, wait, SCR } from './tf-walk-A-lib.mjs'
import { setTraffic, trOf, openBoard, closeBoard } from './tf-walk-A-fix.mjs'
log('tf-walk-A-misc v1')
const onlyIds = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null
const sizes = process.argv[3] ? process.argv[3].split(',') : ['D', 'P']
const RO = w => w.open && w.boxes === 0 && w.del === 0 && !w.add && !w.done
const S = w => w.open ? `${w.title} ${JSON.stringify(w.lines)}${w.empty ? ' "' + w.empty + '"' : ''}${RO(w) ? ' read-only' : ` EDIT(boxes ${w.boxes}, ✕ ${w.del}, add ${w.add}, done ${w.done})`}` : 'NOTHING OPEN'
async function toDay(p, di, w = 'v') { await p.evaluate(([di, w]) => { const d = document.querySelector(`#${w}Week .day[data-day="${di}"]`); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }, [di, w]); await wait(p, 400) }
async function face(p, di, f) { const s = p.locator(`#vWeek .day[data-day="${di}"] select[data-vwork]`).first(); await s.selectOption(f); await wait(p, 700); await toDay(p, di) }
async function open(p, di, air, name, w = 'v') {
  const pics = await press(p, p.locator(`#${w}Week .day[data-day="${di}"] [data-air="${air}"]`).first(), name)
  return { w: await airWin(p), pics: pics.join(' ') }
}
async function close(p) { if ((await airWin(p)).open) { await p.locator('#airClose').click(); await wait(p, 400) } }
const T = {
  /* S35 + S17's way back: issued W1, issued W2, working W1, issued W1 — each its own face's lines */
  S35: async (p, size, rk) => {
    await go(p, 'viewsched'); await toDay(p, 0)
    const s0 = await sigOf(p)
    const seq = []
    let r = await open(p, 0, '0|0', `S35-${size}-${rk}-1-issued-w1`); seq.push(['issued 0|0', r]); await close(p)
    r = await open(p, 0, '0|1', `S35-${size}-${rk}-2-issued-w2`); seq.push(['issued 0|1', r]); await close(p)
    await face(p, 0, 'working')
    /* in the working copy WAVE 1 now sits second (the new wave went in front) */
    const wb = (await airBtns(p, 0, 'v')).filter(x => x.vis)
    r = await open(p, 0, wb[1].air, `S35-${size}-${rk}-3-working-w1`); seq.push(['working ' + wb[1].air, r]); await close(p)
    await face(p, 0, 'issued')
    r = await open(p, 0, '0|0', `S35-${size}-${rk}-4-issued-w1-again`); seq.push(['issued again 0|0', r]); await close(p)
    const s1 = await sigOf(p)
    const want = [['Traffic · WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['Traffic · WAVE 2', ['BRAVO 1']], ['Traffic · WAVE 1', ['ALPHA 1', 'ALPHA 2', 'SECRET 9']], ['Traffic · WAVE 1', ['ALPHA 1', 'ALPHA 2']]]
    seq.forEach(([lab, r], i) => check(`S35 ${size} ${rk} #${i + 1}`, RO(r.w) && r.w.title === want[i][0] && JSON.stringify(r.w.lines) === JSON.stringify(want[i][1]), `${lab}: ${want[i][0]} ${JSON.stringify(want[i][1])} read only`, S(r.w), r.pics))
    check(`S35 ${size} ${rk} records`, s0.days === s1.days && s0.lsTotal === s1.lsTotal && s0.pend === s1.pend, 'nothing changed by four windows and two face switches', `store ${s0.lsTotal}->${s1.lsTotal} pend ${s0.pend}->${s1.pend}`)
  },
  /* Astra 2: Wednesday at AL2 with DRAFT ONE waiting — issued, close, working, reopen */
  A2seq: async (p, size, rk) => {
    await go(p, 'viewsched'); await toDay(p, 2)
    const f0 = await vface(p, 2)
    let r1 = await open(p, 2, '2|0', `A2seq-${size}-${rk}-1-issued`); await close(p)
    await face(p, 2, 'working'); const f1 = await vface(p, 2)
    let r2 = await open(p, 2, '2|0', `A2seq-${size}-${rk}-2-working`); await close(p)
    check(`A2seq ${size} ${rk} issued`, RO(r1.w) && JSON.stringify(r1.w.lines) === '["AL2 ONE"]', `"${f0.sel}": WAVE 1 lists AL2 ONE, read only`, S(r1.w), r1.pics)
    check(`A2seq ${size} ${rk} working`, RO(r2.w) && JSON.stringify(r2.w.lines) === '["DRAFT ONE"]', `"${f1.sel}" (bar: ${f1.bar}): WAVE 1 lists DRAFT ONE, read only`, S(r2.w), r2.pics)
  },
  /* Astra 22: the working draft with a new wave — every way of writing tried on the read-only list; nothing may change */
  A22: async (p, size, rk) => {
    await go(p, 'viewsched'); await toDay(p, 0); await face(p, 0, 'working')
    const f = await vface(p, 0)
    const btns = (await airBtns(p, 0, 'v')).filter(x => x.vis)
    const s0 = await sigOf(p)
    const r = await open(p, 0, btns[0].air, `A22-${size}-${rk}-1-new-wave`)
    check(`A22 ${size} ${rk} open`, RO(r.w) && JSON.stringify(r.w.lines) === '["EARLY 1 NEW WAVE ONLY"]', `working draft (${f.sel}; bar "${f.bar}"): the new wave's window lists its working line, read only`, S(r.w), r.pics)
    /* tries: click a line, type, select-all + Delete, Backspace, paste, Tab, Enter */
    const line = p.locator('#airBody .airview > div').first()
    if (await line.count()) { await line.click(); await wait(p, 150) }
    await p.keyboard.type('XYZ', { delay: 20 }); if (size === 'D') await p.keyboard.press('Backspace')  /* WebKit's Backspace is the browser's Back (probe2) */; await p.keyboard.press('Control+A'); await p.keyboard.press('Delete')
    await p.evaluate(() => { const dt = new DataTransfer(); dt.setData('text/plain', 'PASTED'); const t = document.activeElement || document.body; t.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })) })
    const tabs = []
    for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); tabs.push(await p.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.tagName + '.' + a.className + (a.dataset.air ? '[' + a.dataset.air + ']' : '')) : null })) }
    const w2 = await airWin(p); const pp = await pic(p, `A22-${size}-${rk}-2-after-tries`)
    const s1 = await sigOf(p)
    check(`A22 ${size} ${rk} tries`, JSON.stringify(w2.lines) === JSON.stringify(r.w.lines) && s0.days === s1.days && s0.lsTotal === s1.lsTotal, 'typing, Delete, Backspace, a paste and Tab on the read-only list change nothing', `window now ${S(w2)}; Tab went to ${JSON.stringify(tabs)}; store ${s0.lsTotal}->${s1.lsTotal}; days same ${s0.days === s1.days}`, pp)
    await close(p)
    /* the keyboard's way in (D only): Tab to the first Traffic button, Enter */
    if (size === 'D') {
      await p.locator(`#vWeek .day[data-day="0"] [data-air="${btns[1].air}"]`).first().focus()
      await p.keyboard.press('Enter'); await wait(p, 500)
      const wk = await airWin(p); const pk = await pic(p, `A22-${size}-${rk}-3-enter`)
      check(`A22 ${size} ${rk} enter`, RO(wk) && wk.title === 'Traffic · WAVE 1' && wk.lines.includes('SECRET 9'), 'Enter on a focused Traffic button opens its working list, read only', S(wk), pk)
      await p.keyboard.press('Escape'); await wait(p, 400)
      const fa = await p.evaluate(() => { const a = document.activeElement; return a ? a.dataset.air || a.id || a.tagName : null })
      check(`A22 ${size} ${rk} escape`, !(await airWin(p)).open ? 'RECORDED' : false, 'Escape closes it; where the keys went', `window open ${(await airWin(p)).open}; keys on ${fa}`)
    }
  },
  /* S23: the Traffic word's mark — issued face: WAVE 1 in AL2's colour, solid; WAVE 2 none. Working: both dotted. */
  S23: async (p, size, rk) => {
    await go(p, 'viewsched'); await toDay(p, 2)
    const read = () => p.evaluate(() => [...document.querySelectorAll('#vWeek .day[data-day="2"] [data-air]')].map(b => { const cs = getComputedStyle(b); return { air: b.dataset.air, alc: b.getAttribute('data-alc'), aln: b.getAttribute('data-aln'), alo: b.hasAttribute('data-alo'), color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle + ' ' + cs.textDecorationColor } }))
    const i = await read(); const pi = await pic(p, `S23-${size}-${rk}-1-issued-marks`, '#vWeek .day[data-day="2"] [data-air="2|0"]', 120)
    const key = await p.evaluate(() => { const k = document.querySelector('#vWeek .day[data-day="2"] .alkey, #vWeek .day[data-day="2"] [class*=changed]'); return k ? k.textContent.replace(/\s+/g, ' ').trim() : null })
    check(`S23 ${size} ${rk} issued`, 'RECORDED', 'issued face: WAVE 1\'s Traffic in AL2\'s colour, solid; WAVE 2\'s unmarked', `${JSON.stringify(i)}; key ${key}`, pi)
    const okI = i[0] && i[0].alc && !i[0].aln && i[1] && !i[1].alc && !i[1].aln && !/dotted|dashed/.test(i[0].deco)
    check(`S23 ${size} ${rk} issued-judged`, !!okI, 'issued: W1 marked (solid), W2 unmarked', JSON.stringify(i.map(x => [x.air, x.alc, x.aln, x.deco])))
    await face(p, 2, 'working')
    const w = await read(); const pw = await pic(p, `S23-${size}-${rk}-2-working-marks`, '#vWeek .day[data-day="2"] [data-air="2|0"]', 120)
    const okW = w.length === 2 && w.every(x => x.aln)
    check(`S23 ${size} ${rk} working`, okW ? 'RECORDED' : false, 'working draft: both waves\' Traffic marked as waiting (dotted)', JSON.stringify(w), pw)
    const r1 = await open(p, 2, '2|1', `S23-${size}-${rk}-3-working-w2`); await close(p)
    await face(p, 2, 'issued')
    const r2 = await open(p, 2, '2|1', `S23-${size}-${rk}-4-issued-w2`); await close(p)
    check(`S23 ${size} ${rk} lists`, JSON.stringify(r1.w.lines) === '["DRAFT TWO"]' && JSON.stringify(r2.w.lines) === '["ORIG TWO"]', 'the window agrees with each face: working DRAFT TWO, issued ORIG TWO', `${S(r1.w)} | ${S(r2.w)}`, r1.pics + ' ' + r2.pics)
  },
  /* Astra 23 / S18: Thursday, never published — empty WAVE 2 opened everywhere, a first line added on Edit Schedule */
  A23: async (p, size, rk) => {
    if (rk !== 'a') return
    await go(p, 'viewsched'); await toDay(p, 3)
    const fv = await vface(p, 3)
    let r = await open(p, 3, '3|1', `A23-${size}-1-view-empty`); await close(p)
    check(`A23 ${size} view-empty`, RO(r.w) && r.w.empty === 'No traffic booked.', `View-only, admin, never-published Thursday (picker "${fv.sel}"): WAVE 2 "No traffic booked.", read only`, S(r.w), r.pics)
    await go(p, 'editsched'); await toDay(p, 3, 'e')
    r = await open(p, 3, '3|1', `A23-${size}-2-edit-empty`, 'e'); await close(p)
    check(`A23 ${size} edit-empty`, r.w.open && r.w.add && r.w.done && /add a row/.test(r.w.empty), 'Edit Schedule: the editing window, empty, offers Add row', S(r.w) + ' empty="' + r.w.empty + '"', r.pics)
    await setTraffic(p, 3, 1, ['THU FIRST'])
    await openBoard(p, 3)
    const bb = p.locator('#schedBoard [data-air="3|1"]').filter({ visible: true }).first()
    const pb = (await press(p, bb, `A23-${size}-3-board`)).join(' '); const wb = await airWin(p)
    check(`A23 ${size} board`, wb.open && wb.boxes === 1 && wb.add && wb.done && JSON.stringify(wb.lines) === '["THU FIRST"]', 'the Scheduler Board: the editing window with the first line', S(wb), pb)
    await close(p); await closeBoard(p)
    await go(p, 'viewsched'); await toDay(p, 3)
    r = await open(p, 3, '3|1', `A23-${size}-4-view-first`); await close(p)
    check(`A23 ${size} view-first`, RO(r.w) && JSON.stringify(r.w.lines) === '["THU FIRST"]', 'View-only, admin: the first line, read only; still a draft day', S(r.w) + ' face ' + JSON.stringify(await vface(p, 3)), r.pics)
    await signOut(p); await signIn(p, 'us', 'us'); await go(p, 'viewsched'); await toDay(p, 3)
    r = await open(p, 3, '3|1', `A23-${size}-5-member-first`); await close(p)
    check(`A23 ${size} member-first`, RO(r.w) && JSON.stringify(r.w.lines) === '["THU FIRST"]', 'View-only, member: the first line, read only', S(r.w) + ' face ' + JSON.stringify(await vface(p, 3)), r.pics)
    r = await open(p, 3, '3|0', `A23-${size}-6-member-w1`); await close(p)
    check(`A23 ${size} member-w1`, RO(r.w) && JSON.stringify(r.w.lines) === '["THU 1"]', 'View-only, member: WAVE 1 THU 1, read only', S(r.w), r.pics)
  },
}
/* S36's third leg: a day at the Original with nothing waiting — Edit Schedule's (editing) window lists the same lines */
T.S36e = async (p, size, rk) => {
  if (rk !== 'a') return
  await go(p, 'editsched'); await toDay(p, 0, 'e')
  const out = []
  for (const air of ['0|0', '0|1']) { const r = await open(p, 0, air, `S36e-${size}-${air.replace('|', '_')}-edit`, 'e'); out.push(r); await close(p) }
  check(`S36e ${size}`, JSON.stringify(out.map(r => r.w.lines)) === JSON.stringify([['ALPHA 1', 'ALPHA 2'], ['BRAVO 1']]) && out.every(r => r.w.boxes > 0 && r.w.add && r.w.done), 'Edit Schedule (admin): the editing window lists the same lines as the issued and working faces', out.map(r => S(r.w)).join(' | '), out.map(r => r.pics).join(' '))
}
const WORLD = { S36e: 'base', S35: 's2', A2seq: 'base', A22: 's2', S23: 'base', A23: 'base' }
for (const size of sizes) for (const [id, fn] of Object.entries(T)) {
  if (onlyIds && !onlyIds.includes(id)) continue
  for (const [rk, u, pw] of [['m', 'us', 'us'], ['a', 'ad', 'a']]) {
    if (id === 'A23' && rk === 'm') continue
    const { b, p } = await world(size, st(WORLD[id]))
    try { await signIn(p, u, pw); await fn(p, size, rk) } catch (e) { check(`${id} ${size} ${rk}`, 'NOT WALKED', 'script error', e.message); await pic(p, `${id}-${size}-${rk}-ERR`).catch(() => {}) }
    if (p.errs.length) log(id, size, rk, 'ERRORS', JSON.stringify(p.errs))
    await b.close()
  }
}
saveResults(`${SCR}/misc-${(onlyIds || ['all']).join('_')}-${sizes.join('')}.json`)
log('COUNTS', JSON.stringify(results.reduce((a, r) => (a[r.res] = (a[r.res] || 0) + 1, a), {})), 'errors', JSON.stringify(allErrs))
