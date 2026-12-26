You are Astra, Seat 2: a fresh, blind code reader, 9540e93caa

BLIND-READ-600-SEAT-2. Exported copy dated 26 December, 17:51. The specified handoff, backlog items, evidence, walk records and reports were excluded. I encountered earlier readers’ conclusions in the required tests, including the moved meeting, restored published day and weekly list cases. I opened no withheld material.

**Five predicted failures. None run.** The host must reproduce each before it counts. The first two would trigger D4580 and D4583 if confirmed.

### 1. End alone — ORDINARY

Hunter changes a meeting’s start in Inputs. Saber changes only its end on the schedule. His start disappears from NEW. It should remain **1 new**. Adjusting different ends of a meeting is everyday work. D4569, D4297.

### 2. Second attendee — ORDINARY

Hunter adds himself to Ranger’s meeting. Saber adds herself on the schedule. Hunter’s addition disappears from NEW although he remains attending. It should remain **1 new**. Adding attendees separately is ordinary work. D4569, D736.

### 3. Old day — ORDINARY

Hunter files Friday’s meeting and changes a programme time. Saber moves the meeting to Thursday, then marks Friday’s one new time seen. Thursday loses its warning too. The meeting should remain **1 new** there. Rescheduling and clearing one day are ordinary work. D4571, D4190, D4209.

### 4. Two plans — RARE

Saber sets Plan B to 11:15. Hunter independently sets A to 11:15. Saber returns to B. Hunter changes B back to 11:00. Nothing reads new. His change should count **1**. The matching intermediate times make this rare. D3954, D4569.

### 5. Older issue — RARE

Saber publishes Friday. After 2,000 intervening history lines, Hunter withdraws it. The withdrawal is listed but never NEW. It should count **1**. This requires unusually heavy intervening work. D4292.

### Tests for the host

Append these at the outer level of `draft-count-fresh.test.tsx`, using its existing helpers.

```tsx
const seat2Known = async () => {
  as('ranger', 'viewsched')
  fileMeeting()
  await settle()
  as('saber')
  expect(markSeen(linesFor([fri()]).flatMap(l => l.rows))).toBe(true)
  expect(chgDayNew(FRI)).toBe(0)
  as('hunter')
  setPage('inputs')
}

it('Seat 2 — End alone', async () => {
  await seat2Known()
  expect(commitInput(meeting(), {
    ...draftOf(meeting()), s: 555, sTime: '09:15'
  }, [PID.ranger])).toBe(true)
  await settle()

  as('saber')
  expect(chgDayNew(FRI)).toBe(1)
  expect(meetingRow()).toBeGreaterThanOrEqual(0)
  expect(writeText(
    `gr:${FRI}.${meetingRow()}.end`, '10:30'
  )).toBe(true)
  await settle()

  expect([meeting().s, meeting().e]).toEqual([555, 630])
  expect([
    chgDayNew(FRI), weekNew(), news().map(l => l.pid)
  ]).toEqual([1, 1, [PID.hunter]])
})

it('Seat 2 — Second attendee', async () => {
  await seat2Known()
  changeMeeting(fri(), [PID.ranger, PID.hunter])
  await settle()

  as('saber')
  expect(chgDayNew(FRI)).toBe(1)
  expect(meetingRow()).toBeGreaterThanOrEqual(0)
  expect(rowPut(
    `g:${FRI}.${meetingRow()}.+`, PID.saber
  )).toBe('done')
  await settle()

  expect(idsOf(meeting())).toEqual(expect.arrayContaining([
    PID.ranger, PID.hunter, PID.saber
  ]))
  expect([
    chgDayNew(FRI),
    news().flatMap(l => l.rows.map(r => r.sub))
  ]).toEqual([1, [PID.hunter]])
})

it('Seat 2 — Old day', async () => {
  as('hunter')
  fileMeeting()
  await settle()
  expect(writeText(`ap:${FRI}.0.str`, '07:11')).toBe(true)
  await settle()

  as('saber')
  const thu = weekDates(CURWEEK)[3]!
  expect(commitInput(meeting(), {
    ...draftOf(meeting()), start: thu, end: thu
  }, [PID.ranger])).toBe(true)
  await settle()

  expect([chgDayNew(3), chgDayNew(FRI)]).toEqual([1, 1])
  expect(news(FRI).some(l => l.iid === meeting().iid)).toBe(false)
  expect(news(3).some(l => l.iid === meeting().iid)).toBe(true)

  expect(markSeen(
    linesFor([fri()]).flatMap(l => l.rows)
  )).toBe(true)

  expect([
    chgDayNew(FRI), chgDayNew(3),
    news(3).some(l => l.iid === meeting().iid)
  ]).toEqual([0, 1, true])
})

it.each([false, true])(
  'Seat 2 — Two plans, delete Plan A = %s',
  async deleteA => {
    SCHED.drafts = {}
    SCHED.curDraft = {}
    await board()

    const b = draftDup(FRI)!
    logAction(FRI, `Plan "${b.name}" created — a copy of the day as it stood`)
    afterSchedMutate()
    await settle()
    const a = dayDrafts(FRI).find(p => p.id !== b.id)!

    const time = async (value: string) => {
      expect(writeText(`gr:${FRI}.0.str`, value)).toBe(true)
      await settle()
    }
    const pick = async (id: string) => {
      expect(switchDraft(FRI, id)).toBe(true)
      await settle()
    }

    await time('11:15')
    expect(writeText(`gr:${FRI}.0.rmks`, 'B only')).toBe(true)
    await settle()
    await pick(a.id)
    expect(ground()[0].str).toBe('11:00')

    as('hunter')
    await time('11:15')
    as('saber')
    await pick(b.id)
    expect(ground()[0]).toMatchObject({
      str: '11:15', rmks: 'B only'
    })

    if (deleteA) {
      const { draftDelete } = await import('../engine/drafts')
      expect(schedWriteValue(SCHED_TYPES.draftDelete, () => {
        const ok = draftDelete(FRI, a.id)
        if (ok) HOOKS.histPush()
        return ok
      })).toBe(true)
      await settle()
      expect(dayDrafts(FRI)).toHaveLength(0)
    }

    as('hunter')
    await time('11:00')
    as('saber')
    expect(ground()[0].str).toBe('11:00')
    expect([
      chgDayNew(FRI), news().map(l => l.to)
    ]).toEqual([1, ['11:00']])
  }
)

it('Seat 2 — Older issue', async () => {
  as('saber')
  publish()
  await settle()

  for (let i = 0; i < 2000; i++) {
    logAction(0, 'other work ' + i)
  }
  await settle()
  expect(ELOG.rows.some(r => r.date === fri())).toBe(false)

  as('hunter')
  expect(commitUnpublish(FRI)).toMatchObject({ ok: true })
  await settle()

  as('saber')
  elogLoad()
  expect(dayApproved(FRI)).toBe(false)
  expect(linesFor([fri()]).some(
    l => l.title === 'The Original withdrawn'
  )).toBe(true)
  expect([
    chgDayNew(FRI), news().map(l => l.title)
  ]).toEqual([1, ['The Original withdrawn']])
})
```

**Read and found sound** — ordinary Undo and Redo around a mark, the supplied published-day restoration cases, moving and editing together, and separate personal marks across sign-ins. I traced the count, history writers, window, plan changes, week loading and supplied tests.

**Rulings:** None made.

**Not checked:** No tests or browser runs. No independent security review. Another person editing while someone retains their Undo list is unavailable today. No files changed.

FIND 1 | TODAY | Saber ; Friday meeting ; change only the end after Hunter changes the start  
FIND 2 | TODAY | Saber ; Friday meeting ; add herself after Hunter joins  
FIND 3 | TODAY | Saber ; Thursday and Friday ; move meeting then mark Friday seen  
FIND 4 | TODAY | Saber ; Friday plans ; switch back after matching edits then Hunter restores the time  
FIND 5 | TODAY | Saber ; published Friday ; Hunter withdraws after 2,000 intervening lines

Each finding: what the person does, what they see, what they should see, ORDINARY or RARE, the test's name and its result, the ruling. Then what you read and found sound. Then what you did not check. End with one line a finding, `FIND <n> | TODAY | <who> ; <where> ; <presses>`, or `NOT TODAY`.