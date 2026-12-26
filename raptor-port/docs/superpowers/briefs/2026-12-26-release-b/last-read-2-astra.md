# Astra · Seat 2 · BLIND-READ-611-LAST-2

**Three authorship faults found by reading.** None hides a change or alters the pending number. All three need the host’s failing run before they count.

### 1. An In-time reorder loses its author — EVERYDAY

Hunter drags the third In-time line to the top. Saber then corrects another line’s time. Opening “To go out” shows the reorder as **earlier**, losing Hunter’s name and time. The order should still belong to Hunter.

The list recognises the saved order only while every line’s wording remains identical. Preserve the order of the matched lines through later time corrections.

D99, D119, D4532 and 27 Dec answer 2 B.

Append to `raptor-port/src/ui/pendwho.test.tsx`:

```tsx
it('an In-time reorder keeps its writer after another line is retimed', async () => {
  const { moveInTime } = await import('../engine/reorder')
  const { markInTimes } = await import('../engine/publish')
  flight('bane', 'pike')
  const wave = () => (DAYS[FRI] as any).waves[0]
  wave().intimes = [
    'VL IN TIME 07:00',
    'RU IN TIME 08:00',
    'ST IN TIME 09:00',
  ]
  as('saber', 9)
  await publish()

  as('hunter', 10)
  await value(() => moveInTime(FRI, 0, 2, 0))
  expect(one('order changed').slice(2))
    .toEqual(['Hunter', at('10:00')])

  as('saber', 11)
  write(() => {
    const was = wave().intimes
    wave().intimes = [
      'ST IN TIME 09:00',
      'VL IN TIME 07:10',
      'RU IN TIME 08:00',
    ]
    markInTimes(FRI, 0, was)
  })
  await settle()

  expect(one('order changed').slice(2))
    .toEqual(['Hunter', at('10:00')])
})
```

### 2. Someone else gets the credit for taking Pike out — RARE

Hunter deletes and refiles the same shared local leave for Ranger and Pike. Saber subsequently takes Pike out. The pending line says **Hunter at 10:00**. It should say **Saber at 11:00**.

The comparison correctly pairs the two filings. The search for the writer follows the old filing alone and finds Hunter’s deletion. Follow the replacement filing for changes to its people.

D99, D119, D4165 and 27 Dec answer 2 B.

Append to `raptor-port/src/ui/pendwho.test.tsx`:

```tsx
it('taking someone off refiled shared leave names the later editor', async () => {
  const day = weekDates(CURWEEK)[FRI]!
  const leave = () => (INPUTS as any[]).find(
    r => r.type === 'LL' &&
      String(r.remarks).includes('Shared trip')
  )
  const fileLeave = async () => {
    expect(commitInput(null, {
      type: 'LL',
      start: day,
      end: day,
      allday: true,
      remarks: 'Shared trip',
    } as any, [PID.ranger, 'pike'])).toBe(true)
    await settle()
  }

  as('saber', 9)
  await fileLeave()
  await publish()
  const oldId = leave().iid

  as('hunter', 10)
  expect(removeInput(leave())).toBe(true)
  await settle()
  await fileLeave()
  expect(leave().iid).not.toBe(oldId)

  as('saber', 11)
  expect(commitInput(leave(), draftOf(leave()), [PID.ranger]))
    .toBe(true)
  await settle()

  expect(one('taken out').slice(2))
    .toEqual(['Saber', at('11:00')])
})
```

### 3. Auto sort borrows the plan switcher’s name — RARE

Hunter switches back to a plan identical to the published day. Nothing is pending. Saber then presses Auto sort on a wave whose only change is the In-time order. “To go out” credits **Hunter**.

Saber made the change. If the history cannot establish that, leave the name blank. A plan switch that explicitly reported no differences cannot explain the later reorder.

D99, D119, D4585 and 27 Dec answer 2 B.

Append to `raptor-port/src/ui/pendwho.test.tsx`:

```tsx
it('Auto sort cannot borrow the name of an unchanged plan switch', async () => {
  const { boardMbtn } = await import('./board')
  flight('bane', 'pike')
  const wave = () => (DAYS[FRI] as any).waves[0]
  wave().intimes = [
    'RU IN TIME 08:00',
    'VL IN TIME 07:00',
  ]
  as('saber', 9)
  await publish()
  await value(() => draftDup(FRI))
  const first = dayDrafts(FRI)[0]!.id

  as('hunter', 10)
  await value(() => switchDraft(FRI, first))
  expect(all()).toEqual([])

  as('saber', 11)
  setBoardDay(FRI)
  const button = document.createElement('button')
  button.className = 'mbtn'
  button.dataset.sortsec = `w.${FRI}.0`
  document.body.appendChild(button)
  try {
    boardMbtn({ target: button } as any)
    await settle()
  } finally {
    button.remove()
  }

  expect(wave().intimes).toEqual([
    'VL IN TIME 07:00',
    'RU IN TIME 08:00',
  ])
  expect(one('order changed')[2]).not.toBe('Hunter')
})
```

### What looked sound

I read the supplied change against the history writers, including Undo and Redo, Inputs, Leave War, Quals, Logic, plans, templates and version loads. I found no further hidden change, everyday counting fault or demonstrated crash from stored older history. The ALL AVAIL treatment and landing on the vacated place looked consistent with the rulings. The list prepares its history once per opening.

**Blindness:** Supplied test comments disclosed earlier readers’ findings about attribution and landing. I read no separate review report.

**Rulings:** None added.

**Not checked:** No tests, browser walk, timing measurements or live stored data. Read-only exported HEAD. No files changed.

FIND 1 | TODAY | Scheduler ; Board In-time ; Drag a line then retime another and open pending  
FIND 2 | TODAY | Scheduler ; Inputs shared local leave ; Delete and refile then take Pike out and open pending  
FIND 3 | TODAY | Scheduler ; Board wave ; Switch to an unchanged plan then Auto sort and open pending
