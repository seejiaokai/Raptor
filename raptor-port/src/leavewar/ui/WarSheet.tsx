// Creating a leave war: a name and two dates.
//
// The span is whatever the admin asks for, down to a single month. A quarter
// is the common case, not a rule — nothing here rounds the dates to one or
// offers a list of quarters to pick from, because that would take away the
// flexibility the owner asked for.
//
// Shares the `.bidsheet` shell with the bid and decision sheets so every
// sheet in the app reads as the same object in the same place.

import { useState } from 'react'
import { addDays, localToday } from '../engine'
import { clashingWar, createWar, createWarProblem, focusDay, getState, selectWar } from '../state/store'
import { RangePicker, type Range } from './RangePicker'
import { shortSpan } from './dates'
import { warAutoName } from './warname'
import './bidpicker.css'
import { Sheet, SheetX } from './Sheet'
import { changedBoxes } from './sheetcount'
import { askOtherSheets } from './sheetask'
import { showWarGrid } from '../sync'

const WHY: Record<string, string> = {
  overlap: 'Those dates overlap a leave war that already exists. A day can only belong to one.',
  backwards: 'The end date is before the start date.',
  unnamed: 'Give it a name.',
  forbidden: 'Only an admin can create a leave war.',
}

/** The day after the last war ends — the month a new war almost always
 *  starts in, and therefore the one worth opening the calendar on. NOT a
 *  bound: a war earlier than every existing one is unusual but legal, and
 *  forbidding it to save a few taps would be the wrong trade. */
function nextFreeDay(): string {
  const ends = getState().wars.map(w => w.period.end)
  /* no war yet (a shared store's first — [DB-READINESS] group A, phase 5): this month, never a fixed demo date */
  return ends.length ? addDays(ends.reduce((a, b) => (a > b ? a : b)), 1) : localToday().slice(0, 8) + '01'
}

export function WarSheet({ onClose, initial = null, raised = false }: {
  onClose: () => void
  /** dates already picked when it opens — the run no leave period covers, when the Holidays list in Days asked for the
   *  sheet (ui/warask.ts); he may still change them. "+ New" opens it with none. */
  initial?: Range | null
  /** drawn above the scheduler's movable windows — set with `initial`, for the same ask (Sheet.tsx) */
  raised?: boolean
}) {
  /* THE NAME FOLLOWS THE DATES (his D2158 — warname.ts): until he types one, the box holds the name the dates give, and
     changes whenever they do. A name he types is his and is kept when the dates change afterwards; a box he empties stays
     empty while he types, and follows the dates again at their next change (the agent's readings, told to him) — so
     clearing it to type afresh never refills it under his fingers. `typed` null = following the dates. */
  const [typed, setTyped] = useState<string | null>(null)
  const [range, setRange] = useState<Range | null>(initial)
  const start = range?.from ?? ''
  const end = range?.to ?? ''
  const name = typed ?? warAutoName(start, end)
  // A refusal has to SAY why, or the button reads as broken. The store
  // returns the reason; this turns it into the sentence an admin needs.
  const [problem, setProblem] = useState('')

  const ready = Boolean(name.trim() && start && end)

  /* ANOTHER LEAVE WAR WINDOW ASKED ABOUT FIRST (G1-fix3 item 4 — the third reads' Opus F1, Fable F2, Astra's claim; his
     D3349): Create puts the new period on screen, which drops "Selected days" or the Required panel with what was typed.
     Where another of the war's windows would lose two boxes, "Discard what you typed?" first, at Create, before anything is
     made (sheetask.ts askOtherSheets — this window's own count left out, Create being its Save): Keep editing — nothing
     created, every window as typed; Discard — the other windows closed as a door closes them, then created and switched.
     Nothing at risk: created at once, as before.
     A CREATE THAT WILL BE REFUSED ASKS NOTHING (G1-fix4 item 1 — the fourth reads' Fable F1, Opus F1, the security read's
     aside A): dates over a period already there, backwards, no name or no right — `create()` at once, its sentence said,
     nothing asked, nothing closed (before, Discard closed "Selected days" and only then was Create refused). And the same
     test is the ask's `still`, judged again after his Discard before anything closes: a period made meanwhile over these
     dates, or his right gone, closes nothing and makes nothing, as the helper's every `still` (createWar judges it once more
     as the belt) */
  const createPress = (btn: HTMLElement) => {
    if (createWarProblem(name, start, end)) { create(); return }
    const asked = askOtherSheets({ own: btn.closest('.bidsheet'), at: btn, still: () => !createWarProblem(name, start, end) })
    if (!asked) { create(); return }
    /* A CREATE REFUSED AFTER THE CARD SAYS WHY (G1-fix5 item 4 — the fifth reads' Opus F4): a period made meanwhile over these
       dates was refused in silence after his Discard; `create()` writes nothing on a refusal and says its sentence, so it is
       called then too (and after Keep editing, where the dates are now taken: the sentence is true, nothing is made) */
    void asked.then(go => { if (go || createWarProblem(name, start, end)) create() })
  }
  const create = () => {
    const result = createWar(name, start, end)
    if (result === 'created') {
      // Go straight to the war just made and land on its first day (owner,
      // 2 Sep 26 — "when I create a new period it should snap me to the
      // earliest date I created, and the period button will show the newly
      // created period"). This REVERSES the earlier "a new war doesn't take
      // the screen" rule: the owner's flow is now create-then-work-in-it, so
      // selecting it and jumping to its start is the thing that saves the
      // taps. Wars don't overlap, so start+end names exactly the new one.
      const made = getState().wars.find(w => w.period.start === start && w.period.end === end)
      /* …on the grid, for a sheet another page asked for (`initial` — the Calendar's new-period offer, sync.ts
         openNewPeriod): since his D3606 a war left from Balances keeps Balances up, and the first day of the period just
         made is shown on the grid. Only here, at the period made — a cancelled or refused ask leaves the page he left
         (Astra's read of [LW-RETURN-KEEPS-SEARCH], finding 1; the fix round's narrow read, finding 1). "+ New period"
         pressed on the war itself is as before. */
      if (made && initial) showWarGrid()
      if (made) { selectWar(made.period.id); focusDay(start) }
      return onClose()
    }
    // An overlap NAMES the war it hit. The generic sentence sent the owner
    // hunting: they typed 2027 dates, were told "overlap", and concluded the
    // rule was broken because nothing on screen mentioned the 2027 war that
    // already existed. Which war, and over which dates, is the whole answer.
    if (result === 'overlap') {
      const clash = clashingWar(start, end)
      if (clash) {
        return setProblem(
          `${shortSpan(start, end)} is already covered by ${clash.name} ` +
          `(${shortSpan(clash.start, clash.end)}). A day can only belong to one leave war.`,
        )
      }
    }
    setProblem(WHY[result] ?? 'That leave war could not be created.')
  }

  return (
    /* (G1-1: its name once he types it — the name the dates give is the app's, D2158 — and its dates) */
    <Sheet testid="war-sheet" label="New leave war" onClose={onClose} raised={raised}
      count={{ boxes: changedBoxes([typed, range], [null, initial]) }}>
      <div className="bidsheet-hd">
        <span className="who">NEW LEAVE WAR</span>
        <SheetX testid="war-cancel" label="Cancel" />
      </div>

      <div className="bidsheet-row">
        <span className="lab">Name</span>
        <input
          className="dateinput namein"
          data-testid="war-name"
          aria-label="Name"
          placeholder="JUL - SEP 26"
          value={name}
          onChange={e => { setTyped(e.target.value); setProblem('') }}
        />
      </div>

      {/* ONE calendar, not two date fields. The owner asked for this
          directly: "instead of clicking 2 calendars for start and end date.
          After I select start date it will allow me to click the next date as
          the end date on the same calendar and show the dates I selected."
          Two native pickers cannot show a range at all — the first has closed
          before the second opens. */}
      <div className="bidsheet-row">
        <span className="lab">Dates</span>
        <RangePicker
          testid="war"
          anchor={nextFreeDay()}
          value={range}
          onChange={r => { setRange(r); setProblem(''); if (typed !== null && !typed.trim()) setTyped(null) }}
        />
      </div>

      <div className="bidsheet-row">
        <span className="lab" />
        {/* It lands in draft and does not take the screen — opening it is a
            separate act, taken when the schedule firms up. */}
        <button className="dchip approve" data-testid="war-create" disabled={!ready} onClick={e => createPress(e.currentTarget)}>
          Create
        </button>
        <span className="note">Starts in draft. Any span, down to a single month.</span>
        {problem && <span className="note warn" data-testid="war-problem">{problem}</span>}
      </div>
    </Sheet>
  )
}
