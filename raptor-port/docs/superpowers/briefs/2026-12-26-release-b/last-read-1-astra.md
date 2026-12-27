**Three findings. Two hide changes.** These are findings from reading the code. The host still needs to run the tests below.

### 1. Moving ALL AVAIL onto ALL can hide who joined

**RARE · Hides a change · D44, D45, D99, D4165, 27 Dec “1 A”**

STORES at 11:00 holds ALL and ALL AVAIL. BRIEF at 15:00 holds ALL. Ranger has another job at 11:00.

The scheduler drags ALL AVAIL from STORES to BRIEF. Ranger joins the people it represents.

They see **1 pending**, the move. They should see **2 pending**, including Ranger joining. The reverse loses Ranger just as silently.

Both rows retain their original lists for ALL, so the comparison of the moved ALL AVAIL never starts. Even when STORES originally held only ALL AVAIL, the people line describes the old row disappearing and misses Ranger joining.

Append to `raptor-port/src/state/pendcrowd.test.ts`

```ts
it.each([true, false])(
  '1 A: moving onto ALL names Ranger joining, ALL left behind = %s',
  async keep => {
    await go(() => {
      job(SAT, 'STORES', '11:00', '12:00', keep ? 'all' : A)
      if (keep) put(SAT, 'STORES', { more: [A] })
      job(SAT, 'BRIEF', '15:00', '16:00', 'all')
      job(SAT, 'EARLY', '11:00', '12:00', 'bane')
    }, SAT)

    expect(crowd(SAT)).not.toContain('bane')
    put(SAT, 'STORES', keep ? { more: [] } : { who: '' })
    put(SAT, 'BRIEF', { more: [A] })

    expect(crowd(SAT, 'BRIEF')).toContain('bane')
    expect(reads(SAT)).toEqual([2, 1])
    expect(said(SAT)).toContain(cs('bane'))
  }
)

it('1 A: moving between two rows retaining ALL names Ranger leaving', async () => {
  await go(() => {
    job(SAT, 'STORES', '11:00', '12:00', 'all')
    put(SAT, 'STORES', { more: [A] })
    job(SAT, 'BRIEF', '15:00', '16:00', 'all')
    job(SAT, 'LATE', '15:00', '16:00', 'bane')
  }, SAT)

  expect(crowd(SAT)).toContain('bane')
  put(SAT, 'STORES', { more: [] })
  put(SAT, 'BRIEF', { more: [A] })

  expect(crowd(SAT, 'BRIEF')).not.toContain('bane')
  expect(reads(SAT)).toEqual([2, 1])
  expect(said(SAT)).toContain(cs('bane'))
})
```

### 2. A change to who earns OIL disappears beside a changed crowd

**RARE · Hides a change · D45, D99, D109**

The scheduler moves Saturday’s STORES to an hour when Ranger is busy. They then open OIL Earn and switch on **No OIL earned**.

“To go out” says exactly what it said before that switch. It names Ranger leaving and says nothing about everybody losing the day’s OIL.

The existing single earnings item can carry both facts. Its wording currently chooses the crowd alone. This appears to predate the patch.

Append to `raptor-port/src/state/pendcrowd.test.ts`

```ts
it('D45 D99: a changed crowd cannot hide No OIL earned', async () => {
  const { setOilBlanket } = await import('../ui/oilmode')
  await go(() => {
    job(SAT, 'STORES', '11:00', '12:00', A)
    job(SAT, 'LATE JOB', '15:00', '16:00', 'bane')
  }, SAT)

  put(SAT, 'STORES', { str: '15:00', end: '16:00' })
  expect(reads(SAT)).toEqual([2, 1])
  expect(said(SAT)).toContain(cs('bane'))

  const words = () => {
    const d = document.createElement('div')
    d.innerHTML = pendListHTML(SAT)
    return [...d.querySelectorAll('.pl-item')]
      .map(x => x.textContent || '')
  }
  const before = words()

  setOilBlanket(SAT, true)
  expect(oilEvidence(SAT).d.blanket).toBe(1)
  expect(said(SAT)).toContain(cs('bane'))
  expect(words()).not.toEqual(before)
})
```

### 3. A newly filed meeting keeps the first writer’s name

**EVERYDAY · Wrong name and time · No change hidden · D99, D119, 27 Dec “2 B”**

After publication, Saber files Review at 10:00. Hunter changes its title to Safety review at 11:00.

The scheduler sees Safety review credited to Saber at 10:00. It should show Hunter at 11:00, with Undo restoring Saber and Redo restoring Hunter. The wrong time can also put the line too far down.

For a new filing, the author check stops before considering the later title.

Append to `raptor-port/src/ui/pendwho.test.tsx`

```ts
it('2 B: a new meeting carries its latest title writer through Undo and Redo', async () => {
  as('saber', 9)
  await publish()
  as('saber', 10)
  await file([PID.ranger])
  as('hunter', 11)
  await save({ title: 'Safety review' })

  expect(one('Safety review').slice(2))
    .toEqual(['Hunter', at('11:00')])

  await undo()
  expect(one('Review').slice(2))
    .toEqual(['Saber', at('10:00')])

  await redo()
  expect(one('Safety review').slice(2))
    .toEqual(['Hunter', at('11:00')])
})
```

### What held up

I traced departures and arrivals through inputs, overlapping jobs, changed hours, moves, cancellations and roster changes. Ordinary unchanged-hour cases and the separate leave-plus-job count held up. The removed-person landing follows the vacated place. I found no crash through the history reader’s checks on saved records. The switched-off count is unchanged.

I encountered earlier readers’ conclusions in the supplied test comments. I read no separate reviewer report.

**Rulings:** None made this session.

**Not checked:** No tests, browser walk, reload or speed measurement. I did not exhaustively verify saved plans, withdrawals, other squadrons, off-screen weeks, archived people or Leave War moves. No files changed.

FIND 1 | TODAY | Scheduler ; published ground rows ; drags ALL AVAIL onto a row already holding ALL  
FIND 2 | TODAY | Scheduler ; published Saturday ; changes STORES hours then switches on No OIL earned  
FIND 3 | TODAY | Second scheduler ; newly filed meeting ; changes its title before amendment
