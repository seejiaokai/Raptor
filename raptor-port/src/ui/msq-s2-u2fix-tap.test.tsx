// @vitest-environment jsdom
/* U2 FIX ROUND 1, FIX 7 (opus1 F3, opus2 F3, Astra 4 — the brief docs/superpowers/briefs/2026-11-27-msq-s2-u2fix-brief.md):
   a tap on a Plan line about a man with no row on that squadron's Admin → Users today opens nothing — the line is read
   and stays as the record (D1691, the archived case's road). "Has a row there" is the panel's own listing rule
   (ui/userslist-model.ts hasUsersRow, over usersListOf). Not by a search (Astra's alternative — his proof-4 expects the
   other answer and is kept out). Copied from opus1's and opus2's proof-3, with "made a member" and "he moved" added, and
   the line that still opens his row held.
   CHANGED by U3 (R8, D2730 Q4's last branch): a live man of another squadron has a row on the page now, in his own
   squadron's fold, so the three "opens nothing" cases open his fold, ringed; what still opens nothing is a man with no
   row at all (msq-s2-u2-tap's archived man). */
import { describe, it, expect, afterEach } from 'vitest'
import { withThird, signInAs, PID, ACCT, third, moveMan } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { CURPAGE } from '../state/view'
import { BELLLIST } from './pops'
import { NOTICES, type Notice } from '../state/notices'
import { isUnread } from '../state/noticeseen'
import { saveAccess, updateAccount, ACCOUNTS_LIST } from '../state/accounts'
import { lineOpens } from './topstate'
import { hasUsersRow } from './userslist-model'
import { todayIso } from '../state/units'
import { $, app, press, tid, guardTeardown, doing, otherMan, typeIn } from '../test-support/msq-guard-testkit'
import { openAdminUsers } from './adminopen'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown() })
/* (the testkit's app() names three of the world's sign-ins; Kestrel's is the world's own too — msq-world SIGN) */
const kestrelApp = () => app('kestrel' as Parameters<typeof app>[0])

const lineFor = (who: string, c: string): Notice => {
  const n = NOTICES.find(x => String(x.to) === PID.hunter && (x.what?.[0] as any)?.k === 'sqplan' && (x.what?.[0] as any)?.who === who && (x.what?.[0] as any)?.c === c)
  expect(n, `the premise: the squadron's "${c}" line on Hunter's bell`).toBeTruthy()
  return n!
}
const rowOf = (pid: string) => $(`#page-admin .acc-row[data-person="${pid}"]`)
async function pressLine(n: Notice) {
  if (!BELLLIST) await press($('#notifyBell'), 'the bell')
  await press(tid(`bell-line-${n.id}`), 'the line')
}
/* opens his fold (U3 — R8, D2730 Q4's last branch): a live man of another squadron has a row on 149's Admin → Users now,
   in that squadron's fold at the page's foot, so the tap enters 149, opens "▾ <his squadron>" and rings his row there —
   as the landing opens the Archived fold for an archived man. Before U3 these three opened nothing (U2 fix 7). */
async function opensHisFold(n: Notice, pid: string, unit: string, reader: string) {
  const fold = $(`#page-admin [data-testid="acc-folds"] [data-fold="${unit}"]`)
  const row = $(`#page-admin [data-testid="acc-folds"] .od-list[data-unit="${unit}"] .acc-row[data-person="${pid}"]`)
  expect({ unit: UNIT, page: CURPAGE, fold: fold?.getAttribute('aria-expanded') ?? null, ringed: !!row?.classList.contains('acc-ring'), onPeople: !!$(`#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"]`), unread: isUnread(n, reader) })
    .toEqual({ unit: 'u149', page: 'admin', fold: 'true', ringed: true, onPeople: false, unread: false })
}

describe('U2 fix 7, re-pointed by U3 (R8, D2730 Q4) — a tap on a Plan line about a man of another squadron opens his fold on 149', () => {
  it('"Plan of 149 ended": Kestrel (149\'s own admin) gives Mako (150\'s own admin) Plan of 149, then ends it; Hunter taps the line — 149 entered, "▾ 150" opened, Mako ringed', async () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: given').toBeNull()
    expect(saveAccess(ACCT.mako, { grants: { u149: 'none' } }), 'setup: ended').toBeNull()
    const n = lineFor(PID.mako, 'ended')
    await app('hunter')
    await doing(() => {})
    expect(hasUsersRow('u149', todayIso(), PID.mako), 'the premise: Mako has a row on 149\'s Admin → Users — in 150\'s fold').toBe(true)
    expect(lineOpens(n, 'entered')).toBe('admin')
    await pressLine(n)
    await opensHisFold(n, PID.mako, third.u150, PID.hunter)
  })
  it('"Plan of 149 ended: made a member": Saber (master admin) makes Hunter (142\'s admin, Plan of 149) a member; Kestrel taps the line — "▾ 142" opened, Hunter ringed', async () => {
    signInAs('saber')
    expect(updateAccount(ACCT.hunter, { role: 'main' }), 'setup: Saber makes Hunter a member — his Plan of 149 ends').toBeNull()
    const n = NOTICES.find(x => String(x.to) === PID.kestrel && (x.what?.[0] as any)?.k === 'sqplan' && (x.what?.[0] as any)?.who === PID.hunter && (x.what?.[0] as any)?.c === 'member')
    expect(n, 'the premise: 149\'s "made a member" line on Kestrel\'s bell').toBeTruthy()
    await kestrelApp()
    await doing(() => {})
    expect(hasUsersRow('u149', todayIso(), PID.hunter), 'the premise: Hunter has a row on 149\'s Admin → Users — in 142\'s fold').toBe(true)
    expect(lineOpens(n!, 'here')).toBe('admin')
    if (!BELLLIST) await press($('#notifyBell'), 'the bell')
    await press(tid(`bell-line-${n!.id}`), 'the line')
    await opensHisFold(n!, PID.hunter, 'u142', PID.kestrel)
  })
  it('"Plan of 149 ended: he moved to 150": Saber (master admin) moves Hunter (Plan of 149) to 150, past midnight; Kestrel taps the line — "▾ 150" opened, Hunter ringed', async () => {
    signInAs('saber')
    expect(moveMan(PID.hunter, third.u150), 'setup: Saber moves Hunter to 150 from tomorrow').toMatchObject({ ok: true })
    const { pastMidnight } = await import('../test-support/msq-world')
    pastMidnight()
    const n = NOTICES.find(x => String(x.to) === PID.kestrel && (x.what?.[0] as any)?.k === 'sqplan' && (x.what?.[0] as any)?.who === PID.hunter && (x.what?.[0] as any)?.c === 'moved')
    expect(n, 'the premise: 149\'s move line on Kestrel\'s bell').toBeTruthy()
    await kestrelApp()
    await doing(() => {})
    expect(hasUsersRow('u149', todayIso(), PID.hunter), 'the premise: Hunter has a row on 149\'s Admin → Users — in 150\'s fold').toBe(true)
    expect(lineOpens(n!, 'here')).toBe('admin')
    if (!BELLLIST) await press($('#notifyBell'), 'the bell')
    await press(tid(`bell-line-${n!.id}`), 'the line')
    await opensHisFold(n!, PID.hunter, third.u150, PID.kestrel)
  })
  /* (re-pointed at step KR-4 — his D2825: was "he stays on 142, his row and typing stay; the line stays unread under the Blocked
     note (U3)". The row with typing is open work: the line closes it, the typing dropped, and goes through to Mako's fold) */
  it('a row open with typing (the host\'s addition, U3): Hunter on 142\'s Admin → Users taps "Plan of 149 ended" about Mako — the row closed, its typing saved nowhere, 149 entered, Mako\'s fold opened and ringed, the line read, no note (D2825)', async () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } }), 'setup: given').toBeNull()
    expect(saveAccess(ACCT.mako, { grants: { u149: 'none' } }), 'setup: ended').toBeNull()
    const n = lineFor(PID.mako, 'ended')
    await app('hunter')
    await doing(() => { openAdminUsers({}) })
    expect([UNIT, CURPAGE], 'the premise: Hunter on 142\'s Admin page').toEqual(['u142', 'admin'])
    const man = otherMan()
    expect(man, 'the premise: a 142 man whose row Hunter may open').toBeTruthy()
    await press($(`[data-person="${man}"] .acc-tap`), 'his row')
    expect($('#accEdName'), 'the premise: the row is open').not.toBeNull()
    await typeIn('#accEdName', 'typed@mail')
    const accounts = JSON.stringify(ACCOUNTS_LIST)
    await pressLine(n)
    /* U3 (R8, D2730 Q4): Mako has a row on 149's Admin → Users now, in 150's fold, so this line opens something. Since step
       KR-4 (his D2825) the open row no longer refuses it: closed by its own way out, its typing dropped, and the line goes
       on to Mako's fold — the line read, nothing said */
    expect({ open: !!$('#accEdName') && ($('#accEdName') as HTMLInputElement).value === 'typed@mail', blocked: /Blocked/.test(document.body.textContent ?? '') }, 'the typed row gone, no note')
      .toEqual({ open: false, blocked: false })
    expect(JSON.stringify(ACCOUNTS_LIST), 'the typing saved nowhere').toBe(accounts)
    await opensHisFold(n, PID.mako, third.u150, PID.hunter)
  })
  it('held: "Given Plan of 149" still opens 149\'s Admin → Users at his row, ringed — he holds Plan, so he has a row', async () => {
    signInAs('kestrel')
    expect(saveAccess(ACCT.mako, { grants: { u149: 'plan' } })).toBeNull()
    const n = lineFor(PID.mako, 'given')
    await app('hunter')
    expect(hasUsersRow('u149', todayIso(), PID.mako)).toBe(true)
    await pressLine(n)
    expect([UNIT, CURPAGE]).toEqual(['u149', 'admin'])
    expect(!!rowOf(PID.mako)?.classList.contains('acc-ring'), 'Mako\'s row ringed').toBe(true)
  })
})
