// @vitest-environment jsdom
/* WHO "TO GO OUT" NAMES FOR A PERSON IN AN INPUT, AND FOR A POSTING ([ASTRA-LOOK-BACK-FAULTS]; the names plan §12, 2 and 3; D4780, D4782). Each case
   is one a fresh reader pressed on 29 Dec 26 and found named wrong, or not at all: a person who moved between a meeting and another place, a
   posting out that deletes them, its date changed by a second hand, and a SANS availability a posting hides. Pressed by the app's own controls
   (test-support/waiting-doors.ts); the clock is moved past midnight where a posting runs by itself. */
import { describe, expect, it } from 'vitest'
import { pastMidnight, PID, signOut, useMsqWorld } from '../test-support/msq-world'
import { accept, as, file, FRI, load, meeting, moveTo, plainDay, plan, publish, remove, said, save, seat, settle, two, useFriday, version, whoFor } from '../test-support/waiting-doors'
import { route } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { elogLoad } from '../engine/editlog'
import { HOOKS } from '../engine/hooks'
import { dayShownPendCount } from '../engine/publish'
import { PEOPLE } from '../engine/people'
import { archivePerson, postOut, restoreArchivedPerson } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { updatePersonField } from '../state/quals-write'
import { setBoardDay } from '../state/view'
import { accCtl } from './html'
import { commitNewInput } from './inputedit'

useMsqWorld(); useFriday()

const R = PID.ranger
const post = async (pid: string, d: number, outcome: 'overseas' | 'sans' | 'delete') => { expect(postOut(pid, '2026-07-' + d, outcome)).toBe(true); await settle() }
const night = async () => { pastMidnight(); await settle() }
/** the lines that hold these words are one, and this person's; the same once the history is read back from the store */
const one = (words: RegExp, who: string) => { expect(whoFor(words), JSON.stringify(said())).toEqual([who]); elogLoad(); expect(whoFor(words)).toEqual([who]) }

describe('a person who moved between a meeting and another place', () => {
  const out = async (before?: () => Promise<unknown>) => { plainDay(); as('saber', 7); await file([R, 'pike']); await before?.(); await publish() }
  const moved = () => said().filter(l => l.where === 'Nomad').map(l => [l.what, l.who, l.when])
  const sodb = (v = 'pike') => seat(`a:${FRI}.1.0`, v)
  const off = async (how: string) => { if (how === 'rejected') await accept('x'); else if (how === 'deleted') await remove(); else await moveTo(3) }

  it.each(['rejected', 'moved to Thursday', 'deleted'])('put on SODB by Saber, the meeting then %s by Hunter: the move came true with Hunter', async how => {
    await out(); as('saber', 8); await sodb(); as('hunter', 9); await off(how)
    expect(moved()).toEqual([['Review → SODB', 'Hunter', '15/7 09:00']])
  })
  it.each(['rejected', 'moved to Thursday', 'deleted'])('…taken out of the meeting and put back in before that (%s): the same', async how => {
    await out(); as('saber', 8); await save({}, 'Review', [R]); await save({}, 'Review', [R, 'pike']); await sodb()
    as('hunter', 9); await off(how)
    expect(moved()).toEqual([['Review → SODB', 'Hunter', '15/7 09:00']])
  })
  it('taken off SODB by Saber, the rejected meeting accepted by Hunter: they came to it with Hunter', async () => {
    await out(async () => { await sodb(); await accept('x') }); as('saber', 8); await sodb(''); as('hunter', 9); await accept('g')
    expect(moved()).toEqual([['SODB → Review', 'Hunter', '15/7 09:00']])
  })
  it('rejected by Hunter, and moved to Thursday by Saber after: it was off the day already', async () => {
    await out(); as('saber', 8); await sodb(); as('hunter', 9); await off('rejected'); as('saber', 10); await off('moved')
    expect(moved()).toEqual([['Review → SODB', 'Hunter', '15/7 09:00']])
  })
  it('put in the rejected meeting by Saber, and it is accepted by Hunter: the newest of the two', async () => {
    await out(async () => { await save({}, 'Review', [R]); await sodb(); await accept('x') }); as('saber', 8); await sodb(''); await save({}, 'Review', [R, 'pike'])
    as('hunter', 9); await accept('g')
    expect(moved()).toEqual([['SODB → Review', 'Hunter', '15/7 09:00']])
  })
  it('people changed by Saber, the meeting deleted by Hunter, and the version with it loaded by Saber: it is Hunter’s deletion still, and that alone', async () => {
    await out(); const v0 = version(); as('saber', 8); await save({}, 'Review', [R, 'bullet']); as('hunter', 9); await remove(); as('saber', 10); await load(v0)
    expect(said()).toMatchObject([{ what: 'on the programme → deleted', who: 'Hunter', when: '15/7 09:00' }])
  })
})

describe('a posting out with "Delete", once it has run', () => {
  it('takes a person off their seat, off a shared meeting and off one of their own: whoever set it', async () => {
    plainDay(); as('saber', 7); await file(['rocky'], 'Lunch'); await file(['rocky', R]); await publish()
    await post('rocky', 16, 'delete'); signOut(); as('hunter', 9); await night()
    expect(PEOPLE.rocky!.deleted).toBeTruthy()
    one(/FCP/, 'Saber'); one(/Review/, 'Saber'); one(/Lunch/, 'Saber')
  })
  it('a meeting moved off the day by Hunter first: "no longer on this day" is Hunter’s, and once the posting has deleted it, "deleted" is Saber’s', async () => {
    plainDay(); as('saber', 7); await file(['rocky']); await publish()
    await post('rocky', 16, 'delete'); signOut(); as('hunter', 9); await moveTo(5); one(/Review.*no longer/, 'Hunter')
    await night(); expect(PEOPLE.rocky!.deleted).toBeTruthy(); one(/Review.*deleted/, 'Saber')
  })
  it('a meeting of two people, each deleted by a posting set by another: the one that ran last', async () => {
    plainDay(); as('saber', 7); await file(['rocky', 'pike']); await publish()
    await post('rocky', 16, 'delete'); signOut(); as('hunter', 9); await post('pike', 17, 'delete')
    await night(); await night(); expect([PEOPLE.rocky!.deleted, PEOPLE.pike!.deleted].every(Boolean)).toBe(true)
    one(/Review/, 'Hunter')
  })
  it('deleted by hand: whoever did it', async () => {
    plainDay(); as('saber', 7); await file(['rocky']); await publish()
    signOut(); as('hunter', 8); expect(deletePerson('rocky')).toBeNull(); await settle()
    one(/Review/, 'Hunter'); one(/FCP/, 'Hunter')
  })
})

describe('a posting out names whoever set the date it ran on', () => {
  it('Friday by Saber, brought forward to Thursday by Hunter: Hunter, on Thursday and on Friday', async () => {
    plainDay(); as('saber', 7); await publish(); await post(R, 17, 'overseas'); signOut(); as('hunter', 8); await post(R, 16, 'overseas')
    await night(); one(/Posted out/, 'Hunter'); await night(); one(/Posted out/, 'Hunter')
  })
  it('Thursday by Saber before the day went out, put off to Friday by Hunter: nothing on Thursday, Hunter on Friday', async () => {
    plainDay(); as('saber', 7); await post(R, 16, 'overseas'); await publish(); signOut(); as('hunter', 8); await post(R, 17, 'overseas')
    await night(); expect(whoFor(/Posted out/)).toEqual([]); await night(); one(/Posted out/, 'Hunter')
  })
  it('set before the day went out, and nobody touched it since: whoever set it', async () => {
    plainDay(); as('hunter', 7); await post(R, 16, 'overseas'); signOut(); as('saber', 8); await publish()
    await night(); one(/Posted out/, 'Hunter')
  })
  it('put off past the day: it never shows', async () => {
    plainDay(); as('saber', 7); await publish(); await post(R, 16, 'overseas'); signOut(); as('hunter', 9); await post(R, 18, 'overseas')
    await night(); expect(whoFor(/Posted out/)).toEqual([]); await night(); expect(whoFor(/Posted out/)).toEqual([])
  })
  it('SANS by Saber, made Overseas for the same date by Hunter: Hunter', async () => {
    plainDay(); as('saber', 7); await publish(); await post(R, 16, 'sans'); signOut(); as('hunter', 9); await post(R, 16, 'overseas')
    await night(); one(/Posted out/, 'Hunter')
  })
  it('set for today, it runs at once; its date, past by then, put a day back by another hand: they were out already, so whoever set it', async () => {
    plainDay(); as('saber', 7); await publish(); await post(R, 15, 'overseas'); one(/Posted out/, 'Saber')
    signOut(); as('hunter', 9); await post(R, 14, 'overseas'); one(/Posted out/, 'Saber')
  })
  it('set for Thursday by Saber, archived by hand on Wednesday by Hunter: Hunter, on every day', async () => {
    plainDay(); as('saber', 7); await publish(); await post(R, 16, 'overseas'); signOut(); as('hunter', 9); expect(archivePerson(R).bad).toBeNull(); await settle()
    one(/Posted out/, 'Hunter'); await night(); one(/Posted out/, 'Hunter')
  })
  it('archived as the day went out, and restored by Hunter: Hunter', async () => {
    plainDay(); as('saber', 7); expect(archivePerson(R).bad).toBeNull(); await settle(); await publish(); signOut(); as('hunter', 9)
    expect(restoreArchivedPerson(R, '2026-07-15')).toBe(true); await settle(); expect((PEOPLE[R] as any).archived).toBeFalsy()
    one(/posted out/i, 'Hunter')
  })
  it('beside a Quals change made after it was set and before it ran: the posting is the later part', async () => {
    plainDay(); as('saber', 7); await publish(); await post(R, 16, 'overseas'); signOut(); as('hunter', 8)
    expect(updatePersonField(R, { tick: 'sxo' } as any)).toBeNull(); await settle(); one(/SXO/, 'Hunter')
    await night(); one(/Posted out.*SXO/, 'Saber')
  })
})

describe('a SANS availability still filed, no longer shown because they are not SANS that day', () => {
  const avail = (person: string) => expect(commitNewInput({ _new: true, person, type: 'SANS Availability', start: '2026-07-17', allday: true, s: 360, e: 1080, sans: { f: true } } as any)).toBe(true)
  it('hidden by Hunter, who put the posting off a day: Hunter, and after a plan is picked too; shown again by Saber: Saber', async () => {
    plainDay(); as('saber', 7); await post('rocky', 17, 'sans'); avail('rocky'); await settle(); const { a } = await two(); await publish()
    signOut(); as('hunter', 8); await post('rocky', 18, 'sans'); one(/availability/i, 'Hunter')
    signOut(); as('saber', 9); await plan(a); one(/availability/i, 'Hunter')
    await post('rocky', 17, 'sans'); expect(whoFor(/availability/i)).toEqual([])
  })
  it('hidden as the day went out, and shown by Hunter’s change: Hunter', async () => {
    plainDay(); as('saber', 7); await post('rocky', 17, 'sans'); avail('rocky'); await settle(); await post('rocky', 18, 'sans'); await publish()
    signOut(); as('hunter', 8); await post('rocky', 17, 'sans'); one(/SANS Availability/, 'Hunter')
  })
})

/* the last read, 29 Dec 26 (Astra 1's finds 3 and 5) */
describe('a meeting of several days', () => {
  /** the meeting's lines are one, and this person's. Not a line of the warnings: a meeting of two days whose row moved off a published day stands in conflict
      with itself there, on the live app too: [MIDNIGHT-CLASHES] */
  const its = (who: string) => { const l = said().filter(x => /Review/.test(`${x.where} ${x.what}`) && !/^Conflict: /.test(x.what)); expect(l.map(x => x.who), JSON.stringify(said())).toEqual([who]) }
  it('cut short by the posting out that deletes its one person: whoever set the posting', async () => {
    plainDay(); as('saber', 7); await file(['rocky']); await save({ start: '2026-07-15', end: '2026-07-17' }); await publish()
    await post('rocky', 16, 'delete'); signOut(); as('hunter', 9); await night(); elogLoad()
    expect(PEOPLE.rocky!.deleted).toBeTruthy(); expect(meeting()).toBeTruthy(); its('Saber')
  })
  it('…taken off the day by another before the posting ran: theirs', async () => {
    plainDay(); as('saber', 7); await file(['rocky']); await save({ start: '2026-07-15', end: '2026-07-17' }); await publish()
    as('saber', 8); await post('rocky', 16, 'delete'); as('hunter', 9); await save({ start: '2026-07-15', end: '2026-07-16' }); signOut(); as('saber', 10); await night()
    its('Hunter')
  })
  /* who was in it as the postings ran, not as the day went out (the read of the mends, 29 Dec 26) */
  const LONG = { start: '2026-07-15', end: '2026-07-17' }
  it.each([['one day', {}], ['several days', LONG]])('handed to another man, both then posted out (%s): the posting of the man it was handed to', async (_, span) => {
    plainDay(); as('saber', 7); await file(['rocky']); await save(span); await publish(); await post('rocky', 16, 'delete')
    signOut(); as('hunter', 9); await save({}, 'Review', ['pike']); await post('pike', 16, 'delete'); await night(); its('Hunter')
  })
  it.each([['one day', {}], ['several days', LONG]])('one of two taken out by another, the last man posted out (%s): whoever set his posting', async (_, span) => {
    plainDay(); as('saber', 7); await file(['rocky', 'pike']); await save(span); await publish(); await post('rocky', 16, 'delete')
    signOut(); as('hunter', 9); await save({}, 'Review', ['rocky']); await night(); its('Saber')
  })
  it('its first man posted out later, when no longer in it: the posting that ended it', async () => {
    plainDay(); as('saber', 7); await file(['rocky']); await publish(); await post('rocky', 17, 'delete')
    signOut(); as('hunter', 9); await save({}, 'Review', ['pike']); await post('pike', 16, 'delete'); await night(); await night(); its('Hunter')
  })
  const put = async (di: number) => {
    setBoardDay(di); const box = document.createElement('div'); box.innerHTML = accCtl(di, meeting()); document.body.append(box)
    try { route({ ...box.querySelector<HTMLElement>('[data-acc="g"]')!.dataset } as Record<string, string>) } finally { box.remove() }
    await settle(); setBoardDay(FRI)
  }
  const rows = (di: number) => (DAYS[di] as any).ground.filter((g: any) => g.src === meeting().iid).length
  it.each([['Friday', 'Thursday', FRI, 3], ['Thursday', 'Friday', 3, FRI]] as const)('its row moved from %s to %s: one line on Friday, named for its mover, whichever plan is picked', async (_f, _t, from, to) => {
    plainDay(); as('saber', 7); await file(['badger']); await save({ start: '2026-07-16', end: '2026-07-17' })
    if (!rows(from)) { await accept('x'); await put(from) }
    const { a } = await two(); await publish(); expect([rows(from), rows(to)]).toEqual([1, 0])
    as('hunter', 8); await accept('x'); await put(to); expect([rows(from), rows(to)]).toEqual([0, 1])
its('Hunter'); as('saber', 9); await plan(a); its('Hunter')
  })
  /* one line, two parts, by two people: the newest is named (the read of the mends, 29 Dec 26) */
  it.each([['Friday', 'Thursday', FRI, 3, 'move last'], ['Thursday', 'Friday', 3, FRI, 'move last'], ['Friday', 'Thursday', FRI, 3, 'time last'], ['Thursday', 'Friday', 3, FRI, 'time last']] as const)('its row moved from %s to %s and its time changed (%#): whoever did the last of the two', async (_f, _t, from, to, last) => {
    plainDay(); as('saber', 7); await file(['badger']); await save({ start: '2026-07-16', end: '2026-07-17' }); if (!rows(from)) { await accept('x'); await put(from) }
    const { a } = await two(); await publish(); const move = async () => { await accept('x'); await put(to) }, time = () => save({ sTime: '09:10' })
    as('hunter', 8); await (last === 'move last' ? time() : move()); as('saber', 10); await (last === 'move last' ? move() : time())
    its('Saber'); as('hunter', 11); await plan(a); its('Saber')
  })
  /* the last read, 29 Dec 26: moving the first day alone turns "till <date>" on or off, and nobody was asked who moved it */
  const TF = { start: '2026-07-16', end: '2026-07-17' }, F = { start: '2026-07-17', end: '2026-07-17' }
  const out = async (days: object, row = FRI) => { plainDay(); as('saber', 7); await file(['badger']); await save(days); if (!rows(row)) { await accept('x'); await put(row) } await publish() }
  const again = async (di: number) => { await accept('x'); await put(di) }
  it('its first day moved from Friday to Thursday: whoever moved it', async () => { await out(F); as('hunter', 8); await save(TF); its('Hunter') })
  it('…and from Thursday to Friday', async () => { await out(TF); as('hunter', 8); await save(F); its('Hunter') })
  /* the read of the sheets, 29 Dec 26 (three readers apart): the date moved again, the words on this day as they were, took the name from whoever turned them on */
  it.each([
    ['on by the first day, which another moves on', F, TF, { start: '2026-07-15', end: '2026-07-17' }],
    ['on by the last day, the first day then moved by another', F, { start: '2026-07-17', end: '2026-07-18' }, { start: '2026-07-16', end: '2026-07-18' }],
    ['off, one day of several, whose hours another then changes', TF, F, { sTime: '09:00' }],
  ])('"till <date>" turned %s: whoever turned it, on every plan', async (_, days, first, second) => {
    await out(days); const { a, b } = await two(); as('hunter', 8); await save(first); its('Hunter'); as('saber', 9); await save(second); its('Hunter')
    await plan(a); its('Hunter'); await plan(b); its('Hunter')
  })
  it.each(['the day last', 'the time last'])('its time changed by one, its first day by another, in one line (%s): the newest', async last => {
    await out(F); const day = () => save(TF), time = () => save({ sTime: '09:30' })
    as('hunter', 8); await (last === 'the day last' ? time() : day()); as('saber', 9); await (last === 'the day last' ? day() : time()); its('Saber')
  })
  it('rejected and put back where it stood changes nothing: the row then brought to Friday by its dates is theirs who changed those', async () => {
    await out(TF, 3); as('hunter', 8); await again(3); expect(said()).toEqual([]); as('saber', 10); await save(F); its('Saber')
  })
  it('…and its row moved by one, its time changed by another, then rejected and put back there by the first: still the other', async () => {
    await out(TF); as('hunter', 8); await again(3); as('saber', 9); await save({ sTime: '09:10' }); its('Saber'); as('hunter', 10); await again(3); its('Saber')
  })
})
