You are Astra, Seat 3: a fresh, blind code reader, 9540e93caa.

**Five predicted misses. One is ordinary.** All five tests await the host’s run. Each predicts zero new and no NEW line where there should be one new change with a marked line.

### 1. ORDINARY — Removing sorted In-times

Saber enters two reporting times and presses Auto sort. Hunter removes both. Saber loses the warning that her reporting instructions are gone. Sorting records the action but leaves a gap in the history of the times themselves. Adding, sorting and removing reporting instructions are ordinary scheduling work. D3954, D4571, D4583. If confirmed, D4580 applies.

### 2. RARE — Meeting loses its printed end date

Hunter shortens a two-day meeting to one day, then restores both days with the end-date tick off. The dates match again, but the printed date disappears. Both saves together are needed. D953, D4195.

### 3. RARE — Attachment loses its destination

Hunter changes “Attach · 145 Sqn” to Course, then back to Attach. The destination disappears without its own history line. Requires changing the kind twice. D1373, D4195.

### 4. RARE — Traffic split at a middle dot

Hunter divides one Traffic entry into two at its typed “ · ”. The history reads both arrangements identically. Requires that precise punctuation. D3466, D4195.

### 5. RARE — Withdrawal after 2,000 later entries

Saber publishes Friday. Enough subsequent work removes the publication from history. Hunter withdraws Friday. The withdrawal remains recorded but goes unnoticed. D4292.

### Tests

Append together beside the existing fresh-count tests, using their helpers.

```tsx
describe('Blind read 600 — Seat 3', () => {
  const check = () => {
    as('saber')
    expect([chgDayNew(FRI), news().length > 0]).toEqual([1, true])
  }

  const wave = () => (DAYS[FRI] as any).waves[0]

  const times = async (next: string[]) => {
    schedWriteValue(SCHED_TYPES.text, () => {
      const was = wave().intimes.slice()
      wave().intimes = next
      markInTimes(FRI, 0, was)
      afterSchedMutate()
      return true
    }, { key: `it:${FRI}.0` })
    await settle()
    expect(wave().intimes).toEqual(next)
  }

  it('1 — Hunter removes both In-times after Saber auto-sorted them', async () => {
    await board()
    const late = 'RU IN TIME 09:00'
    const early = 'VL IN TIME 07:00'
    await times([late])
    await times([late, early])
    press({ sortsec: `w.${FRI}.0` })
    await settle()
    expect(wave().intimes).toEqual([early, late])
    expect(fresh()).toBe(0)

    as('hunter')
    for (let i = 0; i < 2; i++) {
      const target = document.createElement('button')
      target.dataset.itdel = `${FRI}|0|0`
      document.body.appendChild(target)
      routeClick({
        target, detail: 1, stopPropagation() {}, preventDefault() {}
      } as any)
      target.remove()
      await settle()
    }
    expect(wave().intimes).toEqual([])
    check()
  })

  const rec = () =>
    (INPUTS as any[]).find(r => r.remarks === 'Seat three')

  const create = async (type: string, extra: object) => {
    as('saber')
    expect(commitNewInput({
      ...draftOf({
        person: PID.ranger, type, date: 'Jul 17', yr: 2026,
        allday: false, s: 540, e: 600, remarks: 'Seat three'
      }),
      start: fri(), end: fri(), ...extra
    })).toBe(true)
    await settle()
    expect(rec()).toBeTruthy()
  }

  const save = async (patch: object) => {
    expect(commitInput(
      rec(), { ...draftOf(rec()), ...patch }, [PID.ranger]
    )).toBe(true)
    await settle()
  }

  it('2 — original meeting dates restored with till date switched off', async () => {
    const { remarksShown } = await import('../engine/inputs')
    const thu = weekDates(CURWEEK)[3]!
    await create('Meeting', { start: thu, end: fri() })
    expect(remarksShown(rec())).toContain('till')
    publish()
    await settle()
    expect(dayShownPendCount(FRI)).toBe(0)

    as('hunter')
    await save({ start: fri(), end: fri(), till: undefined })
    await save({ start: thu, end: fri(), till: false })
    expect(remarksShown(rec())).toBe('Seat three')
    expect(dayShownPendCount(FRI)).toBeGreaterThan(0)
    check()
  })

  it('3 — Attach changed to Course and back loses its destination', async () => {
    const { inpLabel } = await import('../engine/inputs')
    await create('Attach', { to: '145 Sqn' })
    expect(inpLabel(rec())).toContain('145 Sqn')
    publish()
    await settle()
    expect(dayShownPendCount(FRI)).toBe(0)

    as('hunter')
    await save({ type: 'CSE' })
    expect(rec().to).toBeFalsy()
    await save({ type: 'Attach' })
    expect(rec().type).toBe('Attach')
    expect(inpLabel(rec())).not.toContain('145 Sqn')
    expect(dayShownPendCount(FRI)).toBeGreaterThan(0)
    check()
  })

  it('4 — Traffic split into two entries at a typed middle dot', async () => {
    const { markEdit } = await import('../engine/publish')
    await board()
    const traffic = async (next: string[]) => {
      schedWriteValue(SCHED_TYPES.text, () => {
        const was = wave().traffic.slice()
        wave().traffic = next
        markEdit(`tr:${FRI}.0`, was.join(' · '), next.join(' · '))
        afterSchedMutate()
        return true
      }, { key: `tr:${FRI}.0` })
      await settle()
      expect(wave().traffic).toEqual(next)
    }

    await traffic(['TANKER 1000 · HELO 1100'])
    publish()
    await settle()
    expect(dayShownPendCount(FRI)).toBe(0)

    as('hunter')
    await traffic(['TANKER 1000'])
    await traffic(['TANKER 1000', '1 X … / … / … / …'])
    await traffic(['TANKER 1000', 'HELO 1100'])
    expect(dayShownPendCount(FRI)).toBeGreaterThan(0)
    check()
  })

  it('5 — withdrawal of her own issue after its publication left history', async () => {
    as('saber')
    publish()
    await settle()
    const issued = ELOG.rows.filter(
      r => r.date === fri() && histKind(r) === 'issue'
    )
    expect(issued.length).toBeGreaterThan(0)
    for (let i = 0; i < 2000; i++) logAction(0, 'older work ' + i)
    await settle()
    expect(ELOG.rows.some(r => issued.includes(r))).toBe(false)
    expect(dayApproved(FRI)).toBe(true)

    as('hunter')
    expect((commitUnpublish(FRI) as { ok?: boolean }).ok).toBe(true)
    await settle()
    expect(dayApproved(FRI)).toBe(false)
    as('saber')
    expect([chgDayNew(FRI), news().map(l => l.title)])
      .toEqual([1, ['The Original withdrawn']])
  })
})
```

### Coverage

Read the change, count and history writers, supplied tests and model. Traced typing, dragging, buttons, Inputs, Leave War, Quals, templates, sorting and input takeovers. Ordinary direct edits, membership changes and the combined date-and-detail save appear sound.

Earlier readers’ conclusions appeared in required test descriptions and code comments. I opened no separate report.

Rulings: None made this session.  
Not checked: Runtime results, browser behaviour and exhaustive combinations.  
Walk: Not run. Nothing changed.

FIND 1 | TODAY | Saber and Hunter ; Friday wave ; enter two In-times, Auto sort, remove both  
FIND 2 | TODAY | Hunter ; Inputs ; shorten meeting, restore dates unticked  
FIND 3 | TODAY | Hunter ; Inputs ; Attach to Course to Attach  
FIND 4 | TODAY | Hunter ; Traffic ; split at middle dot  
FIND 5 | TODAY | Saber and Hunter ; Friday ; publish, 2,000 later entries, withdraw

Then what you did not check. End with one line a finding, `FIND <n> | TODAY | <who> ; <where> ; <presses>`, or `NOT TODAY`.