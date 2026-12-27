// @vitest-environment jsdom
/* ADMIN → USERS ACROSS SQUADRONS — STEP U2L: A TAP ON ONE OF D2808'S FOUR LINES (the brief
   docs/superpowers/briefs/2026-11-28-msq-s2-d2826-u2l-brief.md, BRIEF 2 §3.7, §6 item 11; the orchestrator's decision 3).
   The four ride U2's existing `sqplan` key (ui/topstate.ts — unchanged, chat 204's file): a man archived, posted out
   overseas or deleted has no row on 149's page (planRow false), and a man made a master admin holds no Plan of 149 any
   more (userslist-model.ts hasUsersRow false) — so each tap opens nothing, marks the line read, enters nothing, and the
   line stays as the record (D1691, D2730 Q4). The master's was named "— changes at U3", and U3 has changed it: his
   home's fold gives him a row and the tap opens it (U3's decision 11, R8).
   EVERY PRESS IS THE WHOLE SEQUENCE ON THE REAL CONTROLS: the bell, then its line. Each line is written by the real door
   (Saber's Archive, Post out, Delete, master admin mark), not by hand.
   The world: three squadrons (withThird — his D2630), Wed 15 Jul 26. Kestrel is 149's own admin, so 149's lines reach
   his bell, his own 149 in view. */
import { describe, it, expect, afterEach } from 'vitest'
import { withThird, signInAs, PID, ACCT } from '../test-support/msq-world'
import { UNIT } from '../engine/unitview'
import { CURPAGE } from '../state/view'
import { BELLLIST } from './pops'
import { NOTICES, type Notice } from '../state/notices'
import { isUnread } from '../state/noticeseen'
import { setMaster, ACCOUNTS_LIST } from '../state/accounts'
import { todayIso } from '../state/units'
import { archivePerson, postOut } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { lineOpens } from './topstate'
import { $, app, press, tid, guardTeardown, doing } from '../test-support/msq-guard-testkit'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

withThird()
afterEach(async () => { await guardTeardown() })

/* the squadron's Plan line about Hunter on Kestrel's bell, as the door wrote it — of this ending */
const lineOn = (c: string): Notice => {
  const n = NOTICES.find(x => String(x.to) === PID.kestrel && (x.what?.[0] as any)?.k === 'sqplan' && (x.what?.[0] as any)?.who === PID.hunter && (x.what?.[0] as any)?.c === c)
  expect(n, `the premise: the "${c}" line on Kestrel's bell`).toBeTruthy()
  return n!
}
async function pressLine(n: Notice) {
  if (!BELLLIST) await press($('#notifyBell'), 'the bell')
  expect(BELLLIST, 'the premise: the bell\'s list is open').toBe(true)
  expect(tid(`bell-line-${n.id}`), 'the premise: the line is drawn in his bell').not.toBeNull()
  await press(tid(`bell-line-${n.id}`), 'the line')
}
/* the tap: nothing opened, nothing entered (149 stays in view as it was), the line read and kept */
async function tapsToNothing(n: Notice) {
  /* (the guard rail's kit types `app` for three of the world's people; its signInAs takes any — Kestrel included. The
     kit is the guard rail's file, so the cast is here, not a change there) */
  await app('kestrel' as Parameters<typeof app>[0])
  await doing(() => {})
  expect(UNIT, 'the premise: Kestrel on his own 149').toBe('u149')
  const page = CURPAGE
  expect(lineOpens(n, 'entered'), 'lineOpens: nothing').toBeNull()
  await pressLine(n)
  expect(CURPAGE, 'no page opened').toBe(page)
  expect(CURPAGE, 'no Admin page').not.toBe('admin')
  expect(UNIT, 'nothing entered: 149 stays in view').toBe('u149')
  expect(isUnread(n, PID.kestrel), 'the line read').toBe(false)
  expect(NOTICES.some(x => x.id === n.id), 'the line kept as the record').toBe(true)
}

describe('a tap on one of D2808\'s four lines (§3.7): opens nothing, enters nothing, marks it read', () => {
  it('"Plan of 149 ended: archived · Saber"', async () => {
    signInAs('saber')
    expect(archivePerson(PID.hunter).bad).toBeNull()
    await tapsToNothing(lineOn('archived'))
  })
  it('"Plan of 149 ended: posted out overseas · Saber" (run at once)', async () => {
    signInAs('saber')
    expect(postOut(PID.hunter, todayIso(), 'overseas')).toBe(true)
    await tapsToNothing(lineOn('overseas'))
  })
  it('"Plan of 149 ended: deleted · Saber" (no row left — D1691)', async () => {
    signInAs('saber')
    expect(deletePerson(PID.hunter)).toBeNull()
    await tapsToNothing(lineOn('deleted'))
  })
  /* U3 (decision 11, R8 — D2730 Q4's last branch): the pin "changes at U3" turned into the rule's test. Hunter, made a
     master admin, holds no Plan of 149, but he is a live man of 142, so 149's page carries his row in 142's fold: the
     tap enters 149's Admin → Users, opens "▾ 142" and rings him there, and the line is read.
     (RE-POINTED BY NAME AT U5'S PASS B1 — the U5 brief's R2, R9; his D2652 N3 d, D2730 Q4: made a master admin, Hunter is
     a master admin of another squadron, so he stands in 149's "From other squadrons" as well as under 142 — and a line
     that lands on a man standing in the block rings him in the block; "▸ 142" stays folded as he left it.) */
  it('"Plan of 149 ended: made a master admin · Saber" (master admin) — Kestrel (149\'s own admin) taps it: 149\'s Admin → Users, Hunter (142\'s admin, now a master admin) ringed in "From other squadrons", "▸ 142" left folded (re-pointed at U5 B1)', async () => {
    signInAs('saber')
    expect(setMaster(ACCT.hunter, true).ok).toBe(true)
    expect(ACCOUNTS_LIST.find(a => a.id === ACCT.hunter)?.master, 'the premise: made one').toBe(true)
    const n = lineOn('master')
    await app('kestrel' as Parameters<typeof app>[0])
    await doing(() => {})
    expect(UNIT, 'the premise: Kestrel on his own 149').toBe('u149')
    expect(lineOpens(n, 'entered'), 'lineOpens: his row, in 142\'s fold').toBe('admin')
    await pressLine(n)
    const row = $(`#page-admin [data-testid="acc-others"] #accOtherList .acc-row[data-person="${PID.hunter}"]`)
    expect({ unit: UNIT, page: CURPAGE, fold: $('#page-admin [data-fold="u142"]')?.getAttribute('aria-expanded') ?? null, ringed: !!row?.classList.contains('acc-ring'), unread: isUnread(n, PID.kestrel) })
      .toEqual({ unit: 'u149', page: 'admin', fold: 'false', ringed: true, unread: false })
  })
})
