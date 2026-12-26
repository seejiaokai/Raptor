# The red-first tests chat 375 wrote for the fix round (failing on 5edc2a912), set aside unrun but the first

Apply with `git apply` from the repo root. The first (the wrong period) was run and FAILS on 5edc2a912 as expected; the other two were written, not yet run.

```diff
diff --git a/raptor-port/src/leavewar/undoland.test.ts b/raptor-port/src/leavewar/undoland.test.ts
index 9e0e012bd..15967c7bc 100644
--- a/raptor-port/src/leavewar/undoland.test.ts
+++ b/raptor-port/src/leavewar/undoland.test.ts
@@ -86,6 +86,20 @@ describe('Undo and Redo ask softly', () => {
     expect(globalUndo().ok).toBe(true)
     expect(ask()).toMatchObject({ date: '2026-02-09', soft: true })
   })
+  /* BOTH BLIND READS OF D672'S ROW (chat 375 — the fresh Opus F3a, Astra F6): a day's class shows on the Leave War as well
+     as the calendars, so pressed on the war its Undo stays there — but only a step whose own page is the war asked the grid
+     for a day, so the class changed back on 5 Nov while he looked at February, unseen (D670 (2) names "a day's class";
+     D672). Pressed on the war, its day is asked softly too. */
+  it("a day's class changed, Undo and Redo pressed on the Leave War: its day asked softly", () => {
+    setPage('leavewar')
+    setFlyDays([{ iso: '2026-11-05', cls: 'night' }])
+    focusDay('2026-02-02')
+    expect(globalUndo().ok).toBe(true)
+    expect(ask(), 'Undo').toMatchObject({ date: '2026-11-05', soft: true })
+    focusDay('2026-02-02')
+    expect(globalRedo().ok).toBe(true)
+    expect(ask(), 'Redo').toMatchObject({ date: '2026-11-05', soft: true })
+  })
 })
 
 /* AN UNDO PRESSED ON ANOTHER PAGE, WITH THE WAR LEFT FROM BALANCES (the fresh Opus read of [LW-RETURN-KEEPS-SEARCH], F2,
@@ -135,6 +149,27 @@ describe('an Undo from another page with Balances left up (D672, D3606)', () =>
     expect(lwPage(), 'Redo: the grid, not Balances').toBe('grid')
     setBalancesUp(false)
   })
+  /* ASTRA'S READ OF D672'S ROW (chat 375, F1): an OIL award, and leave placed and approved, leave no war record and no
+     cell — the period they were made in was not known to the landing, so with another period picked since, the Undo asked
+     THAT period's grid for a day it does not hold (and brought a man's row into view in the wrong year). The day's own
+     period comes forward first. */
+  it('an award and approved leave made in one period, another period picked since: Undo and Redo bring their own period forward', async () => {
+    const { placeApproved } = await import('./state/store')
+    setPage('leavewar')
+    const first = getState().currentId
+    const pid = getState().people[0].id
+    const { grantOil } = await import('./state/store')
+    expect(grantOil([pid], 1, '2026-02-10', 'walk')).toBeNull()
+    expect(placeApproved([{ personId: pid, date: '2026-09-15' }], 'LL').written).toBe(1)
+    createWar('Next', '2031-01-01', '2031-12-31')
+    const next = getState().wars.find(w => w.period.name === 'Next')!.period.id
+    for (const [step, date] of [[globalUndo, '2026-09-15'], [globalUndo, '2026-02-10'], [globalRedo, '2026-02-10'], [globalRedo, '2026-09-15']] as const) {
+      selectWar(next)
+      expect(step().ok).toBe(true)
+      expect(getState().currentId, `${step.name} of ${date}: its own period in front`).toBe(first)
+      expect(ask()).toMatchObject({ date, soft: true })
+    }
+  })
   /* THE FRESH OPUS READ OF THE FIX ABOVE (chat 358, 11 Dec 26): that fix landed on the leave's FIRST day — a day cut from
      the end of a long approved leave, undone on the grid with the change in view, moved the grid to the leave's start, the
      day put back out of view (D670, D672). The day that changed is asked: the one covered by one side and not the other. */
diff --git a/raptor-port/src/state/undo-wire.test.ts b/raptor-port/src/state/undo-wire.test.ts
index 8eebfa0e9..9fbf4a658 100644
--- a/raptor-port/src/state/undo-wire.test.ts
+++ b/raptor-port/src/state/undo-wire.test.ts
@@ -694,4 +694,21 @@ describe('whose row an Undo of a Leave War step brings into view (D672)', () =>
     expect(_lwPersonOf(notWar), 'a step of the Inputs page is not the war’s').toBeNull()
     expect(_lwPersonOf({ type: 'lw.balance', forward: [{ collection: 'lw.profile', id: 'p', before: null, after: {} }] } as any)).toBeNull()
   })
+  /* BOTH BLIND READS OF THIS BUILD (chat 375 — Astra F2, the fresh Opus F4): the day and the man were read by two separate
+     searches — the day the earliest changed over ALL the step's inputs, the man the first input's — so one step over two
+     men's approved leave (a block deleted, a drag moved) asked for one man's row on the OTHER man's day, a cell that never
+     changed. Read in one pass: the earliest day changed, and the man whose input changed it. */
+  it("one step over two men's approved leave: the earliest day changed, and the man whose day it is", () => {
+    const leave = (iid: string, p: string, date: string) => ({ iid, type: 'LL', date, yr: 2026, people: [{ p }] })
+    const del = { type: 'lw.clear', forward: [
+      { collection: 'inputs', id: 'a', before: leave('a', 'hex', 'Feb 26'), after: null },
+      { collection: 'inputs', id: 'b', before: leave('b', 'slipway', 'Feb 9'), after: null },
+    ] } as any
+    expect(_lwLandingOf(del, false)).toEqual({ date: '2026-02-09', person: 'slipway' })
+    const back = { ...del, forward: [...del.forward].reverse() }
+    expect(_lwLandingOf(back, false), 'the order the step wrote them in does not matter').toEqual({ date: '2026-02-09', person: 'slipway' })
+    /* a war record's cell id still names its own man and day */
+    const cell = { type: 'lw.edit', forward: [{ collection: 'lw.cell', id: 'w26:slipway:2026-02-09', before: null, after: [{ id: 'r1' }] }] } as any
+    expect(_lwLandingOf(cell, false)).toEqual({ date: '2026-02-09', person: 'slipway' })
+  })
 })
```
