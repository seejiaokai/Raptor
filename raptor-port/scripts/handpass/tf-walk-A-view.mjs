/* walker A — View-only Sched's faces: each world opened at each size as each role; on the chosen face of the day every
   Traffic button pressed in turn (a mouse click on D, a finger on P with its picture ~60ms after the lift), the window read
   (title, lines, typing boxes, row ✕, Add row, Done), pictured, closed by its own ✕; the app's records compared before
   and after. Run: node scripts/handpass/tf-walk-A-view.mjs [caseIds,comma] [D|P] */
import { world, signIn, go, log, pic, press, airWin, vface, airBtns, sigOf, check, results, saveResults, allErrs, st, wait, SCR } from './tf-walk-A-lib.mjs'
log('tf-walk-A-view v1')
const onlyIds = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null
const sizes = process.argv[3] ? process.argv[3].split(',') : ['D', 'P']
const RO = w => w.open && w.boxes === 0 && w.del === 0 && !w.add && !w.done
const NONE = 'No traffic booked.'
/* each case: the world, the day, the face, and what each button (in the order drawn) must open */
const CASES = [
  { id: 'S36', state: 'base', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S36w', state: 'base', di: 0, face: 'working', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S1', state: 's1', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'A1', state: 'a1', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S2', state: 's2', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S17', state: 's2', di: 0, face: 'working', exp: [[null, ['EARLY 1 NEW WAVE ONLY']], ['WAVE 1', ['ALPHA 1', 'ALPHA 2', 'SECRET 9']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S3', state: 's3', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S3w', state: 's3', di: 0, face: 'working', exp: [['WAVE 2', ['BRAVO 1']]] },
  { id: 'S4', state: 's4', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S4w', state: 's4', di: 0, face: 'working', exp: [['WAVE 2', ['BRAVO 1']], [null, ['ALPHA 1', 'ALPHA 2']]] },
  { id: 'S5', state: 's5', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S5w', state: 's5', di: 0, face: 'working', exp: [['WAVE 1', NONE], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S6', state: 's6', di: 1, face: 'issued', exp: [['WAVE 1', ['TUE 1']], ['WAVE 2', NONE]] },
  { id: 'S6w', state: 's6', di: 1, face: 'working', exp: [['WAVE 1', ['TUE 1']], ['WAVE 2', ['NEW 1']]] },
  { id: 'A8', state: 'a8', di: 1, face: 'issued', exp: [['WAVE 1', NONE], ['WAVE 2', NONE]] },
  { id: 'A8w', state: 'a8', di: 1, face: 'working', exp: [['WAVE 1', ['TUE UNPUBLISHED']], ['WAVE 2', NONE]] },
  { id: 'S8', state: 's8', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S8w', state: 's8', di: 0, face: 'working', exp: [] },
  { id: 'S39', state: 's39', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S39w', state: 's39', di: 0, face: 'working', exp: [['WAVE 1', ['ALPHA 1', 'ALPHA 2']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'A6a', state: 'a6a', di: 3, face: 'issued', exp: [['WAVE 2', ['THU A']], ['WAVE 2', ['THU B']]] },
  { id: 'A6aw', state: 'a6a', di: 3, face: 'working', exp: [['WAVE 2', ['THU B']], ['WAVE 2', ['THU A CHANGED']]] },
  { id: 'A6b', state: 'a6b', di: 3, face: 'issued', exp: [['WAVE 2', ['THU B']], ['WAVE 2', ['THU A CHANGED']]] },
  { id: 'A7a', state: 'a7a', di: 3, face: 'issued', exp: [['WAVE 1', ['THU 1']], ['WAVE 2', ['THU 2']]] },
  { id: 'A7b', state: 'a7b', di: 3, face: 'issued', exp: [['WAVE 2', ['THU 2']], ['WAVE 1', ['REPLACEMENT']]] },
  { id: 'S38', state: 's38', di: 0, face: 'issued', exp: [['WAVE 1', ['REPUB 1']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'S30', state: 's30', di: 0, face: 'issued', exp: [['WAVE 1', ['ALPHA 1 AL1']], ['WAVE 2', ['BRAVO 1']]] },
  { id: 'A2', state: 'base', di: 2, face: 'issued', exp: [['WAVE 1', ['AL2 ONE']], ['WAVE 2', ['ORIG TWO']]] },
  { id: 'A2w', state: 'base', di: 2, face: 'working', exp: [['WAVE 1', ['DRAFT ONE']], ['WAVE 2', ['DRAFT TWO']]] },
  { id: 'S18', state: 'base', di: 3, face: 'draft', exp: [['WAVE 1', ['THU 1']], ['WAVE 2', NONE]] },
]
const roles = [['m', 'us', 'us'], ['a', 'ad', 'a']]

async function setFace(p, di, face) {
  if (face === 'draft') return 'never published'
  const sel = p.locator(`#vWeek .day[data-day="${di}"] select[data-vwork]`).first()
  if (!(await sel.count())) return 'NO SELECTOR'
  const want = face === 'working' ? 'working' : 'issued'
  if ((await sel.inputValue()) !== want) { await sel.selectOption(want); await wait(p, 700) }
  return sel.inputValue()
}
async function toDay(p, di) {
  await p.evaluate(di => { const d = document.querySelector(`#vWeek .day[data-day="${di}"]`); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }, di)
  await wait(p, 400)
}

for (const size of sizes) for (const c of CASES) {
  if (onlyIds && !onlyIds.includes(c.id)) continue
  for (const [rk, u, pw] of roles) {
    const tag = `${c.id}-${size}-${rk}`
    const { b, p } = await world(size, st(c.state))
    try {
      await signIn(p, u, pw)
      await go(p, 'viewsched')
      await toDay(p, c.di)
      const fv = await setFace(p, c.di, c.face)
      await toDay(p, c.di)
      const face = await vface(p, c.di)
      const btns = (await airBtns(p, c.di, 'v')).filter(x => x.vis)
      const s0 = await sigOf(p)
      const facePic = await pic(p, `${tag}-0-face`)
      log(tag, 'face', fv, JSON.stringify(face), 'buttons', JSON.stringify(btns))
      check(`${c.id} ${size} ${rk} buttons`, btns.length === c.exp.length, `${c.exp.length} Traffic buttons drawn on the ${c.face} face`, `${btns.length}: ${JSON.stringify(btns.map(x => x.air + (x.ver ? '@' + x.ver : '')))}; face ${JSON.stringify(face)}`, facePic)
      for (let i = 0; i < btns.length; i++) {
        const loc = p.locator(`#vWeek .day[data-day="${c.di}"] [data-air="${btns[i].air}"]`).first()
        const pics = await press(p, loc, `${tag}-${i + 1}-open`)
        const w = await airWin(p)
        const e = c.exp[i]
        let ok = w.open && RO(w)
        let why = []
        if (!w.open) why.push('nothing opened')
        if (w.open && !RO(w)) why.push('EDITING CONTROLS')
        if (e) {
          if (e[0] && w.title !== `Traffic · ${e[0]}`) { ok = false; why.push('title') }
          if (Array.isArray(e[1])) { if (JSON.stringify(w.lines) !== JSON.stringify(e[1])) { ok = false; why.push('lines') } }
          else if (w.lines.length || w.empty !== e[1]) { ok = false; why.push('empty-words') }
        }
        check(`${c.id} ${size} ${rk} btn${i + 1}`, ok, `${c.face} face: button ${i + 1} opens ${e ? (e[0] || '(its wave)') + ' ' + JSON.stringify(e[1]) : '?'} read only`,
          `${JSON.stringify(w)} ${why.join(',')}`, pics.join(' '))
        if (w.open) { await p.locator('#airClose').click(); await wait(p, 400) }
        const s1 = await sigOf(p)
        const same = s1.days === s0.days && s1.pend === s0.pend && s1.edits === s0.edits && s1.lsTotal === s0.lsTotal && JSON.stringify(s1.undo) === JSON.stringify(s0.undo)
        if (!same) check(`${c.id} ${size} ${rk} btn${i + 1} nochange`, false, 'opening and closing changed nothing', JSON.stringify({ s0: { ...s0, days: s0.days.slice(0, 200) }, s1: { ...s1, days: s1.days.slice(0, 200) } }))
      }
      const s2 = await sigOf(p)
      check(`${c.id} ${size} ${rk} records`, s2.days === s0.days && s2.pend === s0.pend && s2.edits === s0.edits && s2.lsTotal === s0.lsTotal, 'records unchanged after every window opened and closed', `pend ${s0.pend}->${s2.pend} edits ${s0.edits}->${s2.edits} store ${s0.lsTotal}->${s2.lsTotal} undo ${JSON.stringify(s0.undo)}->${JSON.stringify(s2.undo)}`)
      const fAfter = await vface(p, c.di)
      if (JSON.stringify(fAfter) !== JSON.stringify(face)) check(`${c.id} ${size} ${rk} face`, false, 'the face behind unchanged', JSON.stringify([face, fAfter]))
    } catch (e) { check(`${tag}`, 'NOT WALKED', 'script error', e.message); await pic(p, `${tag}-ERR`).catch(() => {}) }
    if (p.errs.length) log(tag, 'ERRORS', JSON.stringify(p.errs))
    await b.close()
  }
}
saveResults(`${SCR}/view-${(onlyIds || ['all']).join('_')}-${sizes.join('')}.json`)
const cnt = results.reduce((a, r) => (a[r.res] = (a[r.res] || 0) + 1, a), {})
log('COUNTS', JSON.stringify(cnt), 'errors', JSON.stringify(allErrs))
