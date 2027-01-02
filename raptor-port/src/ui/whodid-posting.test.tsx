// @vitest-environment jsdom
/* "TO GO OUT" AFTER A POSTING OUT WITH DELETE HAS RUN BY ITSELF (D4780, D2808): the run keeps what it did to each input, with no name, each line saying whose
   posting it was (ELogRow.po), and the list names whoever set that posting, counted from when it ran. Nothing is worked out from how the meeting looks
   afterwards: an ordinary edit before the night or after it makes such a guess wrong (2 Jan 27). */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { on, pastMidnight, PID, signInAs, signOut, useMsqWorld } from '../test-support/msq-world'
import { as, plainDay, useFriday } from '../test-support/waiting-doors'
import * as K from '../test-support/ground-load-kit'
import { DAYS } from '../engine/data'
import { ELOG, elogLoad, weekDates } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { INPUTS, inputSpanIso } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { CURWEEK } from '../engine/waves'
import { postOut, undoPostOut } from '../leavewar/sync'
import { linesFor } from './changesmodel'
import { storyOf } from './histbubble'
import { setInpField } from './inputedit'
import { pendListHTML } from './pendlist'

const { MON, TUE, WED, THU, FRI, card, file, go, inp, iso, pub, save, settle, span } = K
useMsqWorld(); useFriday()
let toast: typeof HOOKS.toast
const empty = async (...ns: number[]) => { for (const n of ns) { await go(n); for (const d of DAYS as any[]) d.ground = []; await settle() } }
beforeEach(async () => { plainDay(); as('saber', 7); (INPUTS as any[]).splice(0); await empty(7, FRI); toast = HOOKS.toast; HOOKS.toast = (() => {}) as any })
afterEach(async () => { HOOKS.toast = toast; await go(FRI) })

/** the day's lines of "To go out", as they read once the history is read back from the store */
const said = async (n: number, of = /Review|Order changed/): Promise<string[]> => {
  await go(n); elogLoad()
  const d = document.createElement('div'); d.innerHTML = pendListHTML(K.ix(n))
  return [...d.querySelectorAll('.pl-item')].map(x => (x.textContent || '').replace(/\s+/g, ' ')).filter(x => of.test(x) && !/Conflict/.test(x))
}
const published = async (...ns: number[]) => { on(15, 8); for (const n of ns) await pub(n); signOut(); as('hunter', 9) }
/** set by one of them at ten o'clock on the 15th, for that day; then the nights to it, whoever is signed in as each turns */
const posting = (who: string, from: number, by: 'saber' | 'hunter' = 'saber', h = 10) => { signOut(); as(by, h); expect(postOut(who, iso(from), 'delete')).toBe(true) }
const nights = async (k: number) => { await settle(); for (let i = 0; i < k; i++) { pastMidnight(); await settle() } }
const last = () => inputSpanIso(inp())?.[1]
const SABER = 'Saber15/7 10:00', HUNTER = 'Hunter15/7 09:00'

it.each([[MON, WED], [WED, WED], [WED, THU]])('published from day %i to %i, made longer since, then cut: whoever set the posting, not who made it longer', async (a, b) => {
  await file([PID.ranger], a, b); await published(WED); expect(await span(a, b + 2)).toBe(true)
  posting(PID.ranger, b + 2); await nights(b); expect(last()).toBe(iso(b + 1))
  expect(await said(WED)).toEqual([expect.stringContaining(SABER)])
})
it('somebody put in after the cut: the cut is still the posting\'s, the newcomer is theirs who put them in', async () => {
  await file([PID.ranger], WED, FRI); await published(WED); posting(PID.ranger, FRI); await nights(2); expect(last()).toBe(iso(THU))
  signOut(); as('hunter', 10, 0, 17); expect(await save({}, 'Review', [PID.ranger, 'rocky'])).toBe(true)
  expect(await said(WED)).toEqual(expect.arrayContaining([expect.stringMatching(/Saber15\/7 10:00.*till 16 Jul/), expect.stringMatching(/Hunter17\/7 10:00.*Hex added/)]))
})
it.each([['to somebody else, Friday put back, in one save', { start: iso(WED), end: iso(FRI) }, ['rocky']], ['its days alone put back', { start: iso(WED), end: iso(FRI) }, undefined], ['to somebody else alone', {}, ['rocky']]] as const)(
  'its line gone to Wednesday as the posting cut it, then handed on (%s): where the line went is still the posting\'s', async (_, patch, who) => {
    await file([PID.ranger], WED, FRI); await card('x', WED); await card('g', FRI); await published(WED, THU, FRI)
    posting(PID.ranger, THU); await nights(1); expect([last(), K.where()]).toEqual([iso(WED), expect.anything()])
    signOut(); as('hunter', 10, 0, 16); expect(await save(patch, 'Review', who && [...who])).toBe(true)
    const moved = [...await said(WED), ...await said(FRI)].filter(x => /on the programme/.test(x))
    expect(moved).toHaveLength(2); for (const x of moved) expect(x).toContain(SABER)
    expect((await said(THU)).join(' ')).not.toContain('earlier')
  })
it('a shared meeting filed after the days went out: each part is its own maker\'s, on every day of it', async () => {
  await published(WED, THU); await file([PID.ranger, 'rocky'], WED, FRI); posting(PID.ranger, FRI); await nights(2)
  for (const n of [WED, THU]) {
    const its = await said(n, /./)
    expect(its.find(l => l.startsWith('Hex'))).toContain('Hunter'); expect(its.find(l => l.startsWith('Ranger'))).toContain(SABER)
  }
})
it('a posting that changed nothing of a part cut by hand before it is not named', async () => {
  await file([PID.ranger, 'rocky'], WED, FRI); await card('x', WED); await card('u', WED); await published(WED, THU); expect(await span(WED, THU)).toBe(true)
  on(15, 9, 5); expect(setInpField(inp(), 'str', '08:45', PID.ranger)).toBe(true); await settle()
  const own = async () => [...await said(WED, /his own now/), ...await said(THU, /his own now/)], before = await own()
  expect(before).toEqual(Array(2).fill(expect.stringContaining('Hunter15/7 09:05')))
  const was = JSON.stringify(INPUTS); posting(PID.ranger, FRI); await nights(2); expect(JSON.stringify(INPUTS)).toBe(was); expect(await own()).toEqual(before)
})
it.each([true, false])('the line comes back to Wednesday in another order ("till" shown: %s): the new order is the posting\'s, not theirs who accepted it on Friday', async till => {
  await K.line(WED, 'MAP', '08:00'); await file([PID.ranger], WED, FRI, 'Review', 9, { till }); await K.drag(WED, 'REVIEW', 'MAP'); await published(WED)
  await card('x', WED); on(15, 9, 10); await card('g', FRI); posting(PID.ranger, FRI); await nights(2)
  expect(K.names(K.sheet(WED))).toBe('MAP. REVIEW'); expect((await said(WED)).filter(x => /Order/.test(x))).toEqual([expect.stringContaining(SABER)])
})
it('moved by hand again after the cut: whoever moved it', async () => {
  await file([PID.ranger], WED, FRI); await card('x', WED); await card('g', FRI); await published(WED); posting(PID.ranger, FRI); await nights(2)
  signOut(); as('hunter', 10, 0, 17); await card('x', WED); on(17, 10, 5); await card('g', THU); on(17, 10, 10); await card('x', THU); on(17, 10, 15); await card('g', WED)
  expect((await said(WED)).filter(x => /on the programme/.test(x))).toEqual([expect.stringContaining('Hunter17/7 10:15')])
})

/* ---- who is signed in as the day turns, and when the posting runs ---- */
it.each(['nobody', 'a member', 'another admin'])('%s signed in as the night passes: the same', async who => {
  await file(['rocky'], WED, FRI); await published(WED); posting('rocky', FRI); signOut()
  if (who === 'a member') signInAs('ranger'); if (who === 'another admin') as('hunter', 11)
  await nights(2); signOut(); as('hunter', 9, 0, 17); await settle(); expect((PEOPLE as any).rocky.deleted).toBe(true)
  expect(await said(WED)).toEqual([expect.stringMatching(/Saber15\/7 10:00.*till 16 Jul/)])
})
it('run late, the app not opened for days: cut from the day it ran, and still whoever set it', async () => {
  await file([PID.ranger], WED, 8); await published(WED); posting(PID.ranger, FRI); await settle(); signOut()
  on(18, 8); await nights(1); expect(last()).toBe(iso(5)); as('hunter', 9, 0, 19); expect(await said(WED)).toEqual([expect.stringMatching(/Saber15\/7 10:00.*till 18 Jul/)])
})
it('its date changed by another before it runs: whoever set the date it ran on', async () => {
  await file([PID.ranger], WED, FRI); await published(WED); posting(PID.ranger, FRI); posting(PID.ranger, THU, 'hunter', 11); await nights(1); expect(last()).toBe(iso(WED))
  expect(await said(WED)).toEqual([expect.stringContaining('Hunter15/7 11:00')])
})
it('…taken back by one and set again by another: whoever set the one that ran', async () => {
  await file([PID.ranger], WED, FRI); await published(WED); posting(PID.ranger, FRI); on(15, 10, 30); expect(undoPostOut(PID.ranger)).toBe(true); await settle()
  posting(PID.ranger, FRI, 'hunter', 11); await nights(2); expect(last()).toBe(iso(THU)); expect(await said(WED)).toEqual([expect.stringContaining('Hunter15/7 11:00')])
})
it('two postings of one night, set by two people: a shared meeting\'s parts each by their own, and two meetings\' lines each by theirs', async () => {
  await file([PID.ranger, 'rocky'], WED, FRI); await file([PID.ranger], WED, FRI, 'Dental', 11); await file(['rocky'], WED, FRI, 'Sync', 13)
  for (const t of ['Dental', 'Sync']) { await card('x', WED, t); await card('g', FRI, t) }
  await published(WED); posting(PID.ranger, FRI); posting('rocky', FRI, 'hunter', 11); await nights(2)
  const its = await said(WED, /./), of = (r: RegExp) => its.filter(x => r.test(x))
  for (const [r, who] of [[/Dental/, SABER], [/Sync/, 'Hunter15/7 11:00'], [/^Ranger.*Review/, SABER], [/^Hex.*Review/, 'Hunter15/7 11:00']] as const) {
    expect.soft(of(r).length, `${r} ${JSON.stringify(its)}`).toBeGreaterThan(0); for (const x of of(r)) expect.soft(x).toContain(who)
  }
})
/* ("till" not shown too: then the move alone says whose it was) */
it.each([[['Dental', PID.ranger, WED], ['Sync', 'rocky', FRI], true], [['Sync', 'rocky', FRI], ['Dental', PID.ranger, WED], true], [['Dental', PID.ranger, WED], ['Sync', 'rocky', FRI], false], [['Sync', 'rocky', FRI], ['Dental', PID.ranger, WED], false]] as const)('two postings of one night, and one of two meetings moves by it: its move is theirs who set that one (%#)', async (a, b, till) => {
  for (const [t, who, stands] of [a, b]) { await file([who], WED, FRI, t, 11, { till }); if (stands !== WED) { await card('x', WED, t); await card('g', stands, t) } }
  await published(WED); posting(PID.ranger, FRI); posting('rocky', FRI, 'hunter', 11); await nights(2)
  const its = await said(WED, /Dental|Sync/); expect(its).toHaveLength(till ? 2 : 1)
  for (const x of its) expect(x).toContain(/Sync/.test(x) ? 'Hunter15/7 11:00' : SABER)
})
it('two postings of one night take two people out of a meeting that stays: each by whoever set theirs', async () => {
  await file([PID.ranger, 'rocky', 'pike'], FRI); await published(FRI); posting(PID.ranger, THU); posting('rocky', THU, 'hunter', 11); await nights(1)
  const its = await said(FRI), of = (cs: string) => its.filter(x => x.includes(cs))
  expect([of('Ranger').length, of('Hex').length], JSON.stringify(its)).toEqual([1, 1])
  expect(of('Ranger')[0]).toContain(SABER); expect(of('Hex')[0]).toContain('Hunter15/7 11:00')
})
it.each([[WED, FRI], [THU, FRI]])('its line on the day the posting ran on, cut, then its dates put back to day %i to %i: it stands there once', async (a, b) => {
  await file([PID.ranger], WED, FRI); await card('x', WED); await card('g', THU); await published(WED, THU)
  posting(PID.ranger, THU); await nights(1); signOut(); as('hunter', 9, 0, 16); expect(await span(WED, FRI)).toBe(true); if (a !== WED) expect(await span(a, b)).toBe(true)
  await go(a); expect((DAYS as any[]).flatMap(d => d.ground).filter(g => g.src)).toHaveLength(1)
  for (const n of [WED, THU]) for (const x of await said(n)) expect(x).not.toContain('earlier')
})
it('a meeting wholly after the date goes with them: whoever set the posting', async () => {
  await file([PID.ranger], FRI); await published(FRI); posting(PID.ranger, THU); await nights(1); expect(inp()).toBeUndefined()
  const its = await said(FRI); expect(its).toHaveLength(1); expect(its[0]).toContain(SABER)
})
it('a step undone and done again after the run keeps the posting\'s name', async () => {
  await file([PID.ranger], WED, FRI); await published(WED); posting(PID.ranger, FRI); await nights(2)
  signOut(); as('hunter', 9, 0, 17); expect(await save({ remarks: 'BRING' })).toBe(true); await K.undo(); expect((await said(WED)).join(' ')).toContain(SABER)
  await K.redo(); expect((await said(WED)).join(' ')).not.toContain('earlier')
})

/* ---- what is kept, and what is not shown ---- */
it('the run\'s lines carry no name, say whose posting it was, and stand in no list, dot or bubble; a line with no posting to find reads "earlier"', async () => {
  await file([PID.ranger], WED, FRI); await published(WED); const days = weekDates(CURWEEK)
  posting(PID.ranger, FRI); await nights(2); await go(WED); elogLoad()
  const its = ELOG.rows.filter(r => r.po && r.iid); expect(its.length).toBeGreaterThan(0)
  expect(its.every(r => !r.who && r.pid == null && r.po === PID.ranger)).toBe(true)
  expect(linesFor(days).some(l => l.rows.some(r => r.po && r.iid))).toBe(false)
  const row = document.createElement('div'); row.innerHTML = `<div class="day" data-day="${WED}"><span data-slot="iu:${inp().iid}"></span></div>`
  const told = storyOf(row.querySelector('span')!); expect(told.length).toBeGreaterThan(0); expect(told.some(r => r.po)).toBe(false)
  for (const r of ELOG.rows) if (r.fld === 'posting') r.sub = 'nobody'
  const d = document.createElement('div'); d.innerHTML = pendListHTML(WED); const its2 = [...d.querySelectorAll('.pl-item')].map(x => x.textContent || '').filter(x => /Review/.test(x))
  expect(its2).toEqual([expect.stringContaining('earlier')])
})
it('a history kept before the run told anything of itself: "earlier", and nothing breaks', async () => {
  await file([PID.ranger], WED, FRI); await published(WED); posting(PID.ranger, FRI); await nights(2); await go(WED); elogLoad()
  for (let i = ELOG.rows.length - 1; i >= 0; i--) if (ELOG.rows[i]!.po) ELOG.rows.splice(i, 1)
  const d = document.createElement('div'); d.innerHTML = pendListHTML(WED)
  expect([...d.querySelectorAll('.pl-item')].map(x => x.textContent || '').filter(x => /Review/.test(x))).toEqual([expect.stringContaining('earlier')])
})
it('the other squadron\'s man goes while this one is on screen: its own list names whoever set it, and never anybody else', async () => {
  signOut(); signInAs('kestrel'); await settle(); await empty(FRI); await file(['osp9'], WED, FRI); await file(['osp9'], WED, FRI, 'Sync', 13); await card('x', WED, 'Sync'); await card('g', FRI, 'Sync')
  on(15, 8); await pub(WED); on(15, 10); expect(postOut('osp9', iso(FRI), 'delete')).toBe(true); await settle(); signOut(); as('hunter', 11); await nights(2)
  signOut(); on(17, 9); signInAs('kestrel'); await settle(); expect((PEOPLE as any).osp9.deleted).toBe(true)
  expect(await said(WED)).toEqual([expect.stringMatching(/Kestrel15\/7 10:00.*till 16 Jul/)])
  const sync = await said(WED, /Sync/); expect(sync).toHaveLength(1); expect(sync[0]).toMatch(/Kestrel15\/7 10:00/)
})
it('…and Tuesday, which it never covered, tells nothing', async () => {
  await file([PID.ranger], WED, FRI); await published(TUE, WED); posting(PID.ranger, FRI); await nights(2); expect(await said(TUE)).toEqual([])
})
