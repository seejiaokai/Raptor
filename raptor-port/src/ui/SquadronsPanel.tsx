/* ADMIN → SQUADRONS (batch 1's second half, plan §6 — P2, PG1, D2110, D2196, D2298, D2306, D2308, D2336; the approved
   pictures docs/mock/2026-11-22-msq-b1-screens/img/b1-3, b1-4, b1-9, b1-10 and p7). Screen parts only: what they show
   is read by ui/squadrons-model.ts, and every change goes through state/units.ts's doors — one command each, one Undo
   step each, the commit gate judging the same rows again.

   Laid out from Admin → Users' own parts, as drawn: a "Squadrons · N" heading over a row per squadron (its place today
   and its people), "+ New squadron" under them for a master admin only, then "Places · N", a row per place (the
   squadrons at it and its time zone for today, "142 · 149 · Perth · GMT+8"). A tapped row opens its form underneath, one
   at a time, as a person's row does on Users — and, as there, another row or "+ New squadron" pressed over a form with two
   or more boxes changed asks "Discard what you typed?" first (his D3413 139 A; G1-5).
   - A squadron's row opens only for an admin of it (the move door's own check, units.ts mayMoveUnit): its Place list,
     ending "+ New place…", which opens the new place's name and time zone in the same form (D2298) — the move and its
     new place one command — and D2306's line "Saved at once. The new place applies from tomorrow." (D2119, D2160).
   - A squadron with no admin of its own says so on its row, to a master admin alone, with "Make an admin on 150 →" beside
     the row's own button (his D4720 — makeAdminOn, below; drawn docs/mock/2026-12-28-no-admin-v2/).
   - A place's row opens for every admin: its name and time zone; where the door would refuse him (units.ts
     placeChangeProblem — an admin of every squadron at it, today or from a later day, a master admin always) both
     boxes and Save are greyed and the door's own words say why (D2336). The drawing greyed only the time zone (p7); the
     door refuses a rename of the place too, so the name is greyed with it — greyed states match what the door refuses.
   - "+ New squadron" (D2308, D2298): the number (a faded "150"), the place, "Give Plan to" — only the admins the door
     would take (units.ts firstAdminProblem) — and D4720's line with the number typed filled in; Save makes the
     squadron, its place row, the new place if one is typed and that admin's Plan as ONE command (addUnit). The new
     squadron's row then wears the app's just-added mark for its six seconds (D850, D876 — Users' acc-ring). */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { HOOKS } from '../engine/hooks'
import { askDiscardAt } from '../state/guard'

/* THE OPEN ROW'S TOP RIGHT CORNER, FOR "DISCARD WHAT YOU TYPED?" AT ESCAPE (G1-5 part (g) — his D3492, card 159 A; the same
   mark as Admin → Users', ui/UsersPanel.tsx ASK_CORNER: the card stands 8px in from the row's right edge, 48px down from its
   top, as ui/AskCard.tsx stands it in a window with no ✕ — named for his look in the G1-5 report as R15, reached without the card's file) */
const ASK_CORNER = { position: 'absolute', right: 8, top: 39, width: 44, height: 0, pointerEvents: 'none' } as const
const AT_CORNER = { position: 'relative' } as const
const Corner = () => <span data-ask-corner="" aria-hidden="true" style={ASK_CORNER} />
import { useEscRow } from './sheetfocus'
import { eatAnswerTwin } from './AskCard'
import { notify } from '../state/store'
import { pickSquadron } from '../state/pick'
import { isAdmin, me } from '../state/perms'
import { UNIT } from '../engine/unitview'
import { openAdminUsers } from './adminopen'
import { addUnit, moveUnit, setPlace, placeChangeProblem, mayMoveUnit, placeById, placeOfOn, places, todayIso, unitById, type UnitSave, type NewPlace } from '../state/units'
import { accountById } from '../state/accounts'
import { PEOPLE } from '../engine/people'
import { actorIsMaster } from './useraccess-model'
import { squadronRows, placeRows, tzChoices, firstAdminChoices, newSqnNote, NUM_EXAMPLE, NEW_PLACE } from './squadrons-model'
import { useVersion } from './useStore'
import { useGuardSection, useGuardOpen } from './guard'
import { UNIT_PFX, PLACE_PFX } from '../state/units-model'

/* a door's answer said: refused — its words in the warning toast, the form kept; saved — the toast's words if any, then
   `then`. A save the command queued (a commit in flight) is answered when it lands. */
const run = (r: UnitSave, ok: string | null, then: (r: UnitSave) => void) => {
  const done = (x: UnitSave) => {
    if (!x.ok) { HOOKS.toast(x.message || 'This change could not be saved.', 'warn'); notify(); return }
    if (ok) HOOKS.toast(ok)
    notify(); then(x)
  }
  if (r.pending) void r.pending.then(done); else done(r)
}
/* "MAKE AN ADMIN ON 150 →" (his D4720): 150 brought into view by the pick's own door, then its Admin → Users, whole and at
   its top (`whole` — state/view.ts ADMINOPEN), where the line at the top says how. As "Edit on 142 →" (ui/UsersPanel.tsx
   editOnPress): judged at the press, by the pick after every wait ("Discard what you typed?", a save, the Tracker's
   question) before anything closes, and once more as it lands — with 150 in view already too, where the pick returns at
   once and asks nothing. The judgement: the same person signed in, still a master admin with the role in force, the squadron
   still there. Not so: nothing picked or opened, and the page drawn again, so the button goes; no words of its own.
   (actorIsMaster reads the account's switch alone, so the role in force is asked beside it) */
const mayMakeOn = (u: string): boolean => actorIsMaster() && isAdmin() && !!unitById(u)
function makeAdminOn(u: string): void {
  if (!mayMakeOn(u)) { notify(); return }
  const who = me()
  /* THE SECOND TAP OF A DOUBLE TAP PRESSES NOTHING ON WHAT ARRIVES (his design lesson 51): on a phone "+ Add a person" comes up
     just where this button stood, and the second tap opened its form (the walk of 28 Dec 26). The app's one eater, its time
     run from when he can see the page; nothing on that page stood here before, so nothing is spared */
  const landed = () => { if (UNIT === u && me() === who && mayMakeOn(u)) openAdminUsers({ whole: true }, () => eatAnswerTwin(() => false)) }
  const r = pickSquadron(u, { still: () => me() === who && mayMakeOn(u), gone: () => notify() })
  if (r) void r.then(landed)
  else landed()
}
/* the app's just-added mark's six seconds (state/view.ts FRESH_MS; Users' acc-ring) */
const RING_MS = 6000

/* THE PLACE LIST AND, ON "+ New place…", THE NEW PLACE'S NAME AND TIME ZONE IN THE SAME FORM (D2298) — shared by a
   squadron's move and "+ New squadron" */
interface PlacePick { place: string; name: string; tz: string }
const sortedPlaces = () => places().slice().sort((a, b) => a.name.localeCompare(b.name))
const firstPlace = (): string => sortedPlaces()[0]?.id ?? NEW_PLACE
/* a new place's time zone starts on the first place's — the zone the squadrons here already share */
const startTz = (): string => placeById(firstPlace())?.tz ?? 'Australia/Perth'
const pickOf = (p: PlacePick): string | NewPlace => (p.place === NEW_PLACE ? { name: p.name, tz: p.tz } : p.place)
/* G1-1 — THE BOXES A PLACE PICK HOLDS THAT DIFFER FROM HOW IT OPENED (his D3613 Q-B: one control one box, counted while it
   differs; ui/guard.ts useGuardCount): the Place list, and with "+ New place…" picked its name and time zone */
const pickBoxes = (p: PlacePick, p0: PlacePick): number =>
  (p.place !== p0.place ? 1 : 0) + (p.place === NEW_PLACE ? (p.name !== p0.name ? 1 : 0) + (p.tz !== p0.tz ? 1 : 0) : 0)

function NewPlaceFields(p: { nameId: string; tzId: string; pick: PlacePick; onChange: (x: PlacePick) => void }) {
  return (
    <div className="adm-2col">
      <div className="mfield"><label htmlFor={p.nameId}>New place's name</label>
        <input id={p.nameId} value={p.pick.name} maxLength={60} autoComplete="off"
          onChange={e => p.onChange({ ...p.pick, name: e.target.value })} /></div>
      <div className="mfield"><label htmlFor={p.tzId}>Time zone</label>
        <select id={p.tzId} value={p.pick.tz} onChange={e => p.onChange({ ...p.pick, tz: e.target.value })}>
          {tzChoices(todayIso(), [p.pick.tz]).map(z => <option key={z.tz} value={z.tz}>{z.label}</option>)}
        </select></div>
    </div>
  )
}
function PlaceOptions() {
  return <>{sortedPlaces().map(pl => <option key={pl.id} value={pl.id}>{pl.name}</option>)}<option value={NEW_PLACE}>+ New place…</option></>
}

/* ---- a squadron's place (b1-4) ---- */
function MoveEditor(p: { unit: string; onClose: () => void }) {
  const [pick0] = useState<PlacePick>(() => ({ place: placeOfOn(p.unit, todayIso())?.id ?? firstPlace(), name: '', tz: startTz() }))
  const [pick, setPick] = useState<PlacePick>(pick0)
  /* counted for the guard once anything differs from how the row opened (D2598, §3.2 (h); ui/guard.ts); its Cancel handed
     over while it is open, changed or not, for a door to close it by (step KR — D2825, 205's answer) */
  useGuardOpen('sqnmove', true, p.onClose, JSON.stringify(pick) !== JSON.stringify(pick0),
    { boxes: pickBoxes(pick, pick0), record: { coll: 'settings', id: UNIT_PFX + p.unit } })
  const save = () => run(moveUnit(p.unit, pickOf(pick)), 'Saved', () => p.onClose())
  return (
    <div className="acc-edit" data-moving={p.unit}>
      <div className="adm-2col">
        <div className="mfield"><label htmlFor="sqPlace">Place</label>
          <select id="sqPlace" value={pick.place} onChange={e => setPick({ ...pick, place: e.target.value })}><PlaceOptions /></select></div>
      </div>
      {pick.place === NEW_PLACE && <NewPlaceFields nameId="sqPlaceName" tzId="sqPlaceTz" pick={pick} onChange={setPick} />}
      <p className="acc-sub sq-note" id="sqMoveNote">Saved at once. The new place applies from tomorrow.</p>
      <div className="acc-acts">
        <button className="abtn primary" id="sqMoveSave" onClick={save}>Save</button>
        <button className="abtn" id="sqMoveCancel" onClick={p.onClose}>Cancel</button>
      </div>
    </div>
  )
}

/* ---- "+ New squadron" (b1-9, b1-10) ---- */
function NewSquadron(p: { onClose: () => void; onMade: (id: string) => void }) {
  const [num, setNum] = useState('')
  const [pick0] = useState<PlacePick>(() => ({ place: firstPlace(), name: '', tz: startTz() }))
  const [pick, setPick] = useState<PlacePick>(pick0)
  const [admin, setAdmin] = useState('')
  /* counted for the guard once anything is typed or changed in it (D2598; ui/guard.ts); its Cancel handed over while it is
     open (step KR) */
  useGuardOpen('newsqn', true, p.onClose, num !== '' || admin !== '' || JSON.stringify(pick) !== JSON.stringify(pick0),
    { boxes: (num !== '' ? 1 : 0) + (admin !== '' ? 1 : 0) + pickBoxes(pick, pick0) })
  const admins = firstAdminChoices(todayIso())
  /* THE ONE PICKED IS OFFERED NO LONGER — the step that made him an admin undone with the form open (the walk of 28 Dec 26):
     the pick goes, so the box, the line under it and Save say one thing ("Pick an admin to give Plan to."), and a Redo does
     not bring it back (an undone value never returns by itself — his D4360). Put right while rendering, never a frame late */
  if (admin && !admins.some(a => a.id === admin)) setAdmin('')
  const fa = admin ? accountById(admin) : undefined
  const faCs = fa ? String((PEOPLE as any)[fa.pid]?.cs ?? '') : null
  const save = () => run(addUnit(num, pickOf(pick), admin || undefined), null, r => { if (r.id) p.onMade(r.id) })
  return (
    <div className="acc-row od-row od-row-on" data-new-sqn="1" style={AT_CORNER}>
      {/* (its top right corner, for "Discard what you typed?" at Escape — as its siblings' — G1-fix2 item 15) */}
      <Corner />
      <div className="acc-main">
        <span className="acc-name">New squadron</span>
        <span className="acc-sub">Not saved yet</span>
      </div>
      <span className="od-rc" />
      <div className="acc-edit">
        <div className="adm-2col">
          <div className="mfield"><label htmlFor="sqNewNum">Squadron number</label>
            {/* (no limit on the box: it cut a longer number pasted in to its first five and saved that; Save refuses it in words, his D3330) */}
            {/* eslint-disable-next-line react-doctor/no-autofocus -- "+ New squadron" is pressed to type a number: the caret waits in its box, as the request card's first box takes it */}
            <input id="sqNewNum" value={num} placeholder={NUM_EXAMPLE} autoComplete="off" autoFocus
              onChange={e => setNum(e.target.value)} /></div>
          <div className="mfield"><label htmlFor="sqNewPlace">Place</label>
            <select id="sqNewPlace" value={pick.place} onChange={e => setPick({ ...pick, place: e.target.value })}><PlaceOptions /></select></div>
        </div>
        {pick.place === NEW_PLACE && <NewPlaceFields nameId="sqNewPlaceName" tzId="sqNewTz" pick={pick} onChange={setPick} />}
        <div className="adm-2col">
          <div className="mfield"><label htmlFor="sqNewAdmin">Give Plan to</label>
            <select id="sqNewAdmin" value={admin} onChange={e => setAdmin(e.target.value)}>
              <option value="">Pick an admin…</option>
              {admins.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
            </select></div>
        </div>
        <p className="acc-sub sq-note" id="sqNewNote">{newSqnNote(num, faCs, pick.place === NEW_PLACE ? pick.name : null)}</p>
        <div className="acc-acts">
          <button className="abtn primary" id="sqNewSave" onClick={save}>Save</button>
          <button className="abtn" id="sqNewCancel" onClick={p.onClose}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

/* ---- a place's name and time zone (p7) ---- */
function PlaceEditor(p: { id: string; onClose: () => void }) {
  const pl = placeById(p.id)
  const [name, setName] = useState(pl?.name ?? '')
  const [tz, setTz] = useState(pl?.tz ?? '')
  /* counted for the guard once its name or time zone differs from the place's (D2598, §3.2 (h); ui/guard.ts); its Cancel
     handed over while it is open (step KR) */
  useGuardOpen('placeedit', true, p.onClose, name !== (pl?.name ?? '') || tz !== (pl?.tz ?? ''),
    { boxes: (name !== (pl?.name ?? '') ? 1 : 0) + (tz !== (pl?.tz ?? '') ? 1 : 0), record: { coll: 'settings', id: PLACE_PFX + p.id } })
  const why = placeChangeProblem(p.id)
  const save = () => {
    if (pl && name === pl.name && tz === pl.tz) return p.onClose()
    run(setPlace({ id: p.id, name, tz }), 'Saved', () => p.onClose())
  }
  return (
    <div className="acc-edit" data-placing={p.id}>
      <div className="adm-2col">
        <div className="mfield"><label htmlFor="plName">Name</label>
          <input id="plName" value={name} maxLength={60} autoComplete="off" disabled={!!why} onChange={e => setName(e.target.value)} /></div>
        <div className="mfield"><label htmlFor="plTz">Time zone</label>
          <select id="plTz" value={tz} disabled={!!why} onChange={e => setTz(e.target.value)}>
            {tzChoices(todayIso(), [tz]).map(z => <option key={z.tz} value={z.tz}>{z.label}</option>)}
          </select></div>
      </div>
      {why && <p className="adm-note sq-why" id="plWhy">{why}</p>}
      <div className="acc-acts">
        <button className="abtn primary" id="plSave" disabled={!!why} onClick={save}>Save</button>
        <button className="abtn" id="plCancel" onClick={p.onClose}>Cancel</button>
      </div>
    </div>
  )
}

type Open = { kind: 'unit' | 'place'; id: string } | { kind: 'new' } | null
export function SquadronsPanel({ shown = true }: { shown?: boolean } = {}) {
  useVersion()
  const today = todayIso()
  const [open, setOpen] = useState<Open>(null)
  /* WHETHER THIS SECTION IS IN SIGHT: the Admin page's own `shown`, handed on as it is. The guard's note named the
     section by it — "…on Squadrons", D2814, said while "+ New squadron", a squadron's row or a place's row here was
     unfinished and another Admin section showed — until KR-5 took those words out (his D2825 replaced D2814: a door now
     closes the work); nothing reads it now — kept for G1-1 (KR-5 brief, Part B; ui/guard.ts squadronsOutOfSight) */
  useGuardSection('squadrons', shown)
  /* the squadron just made, wearing the just-added mark for its six seconds */
  const [ring, setRing] = useState<string | null>(null)
  useEffect(() => {
    if (!ring) return
    const t = setTimeout(() => setRing(null), RING_MS)
    return () => clearTimeout(t)
  }, [ring])
  const master = actorIsMaster(), reminds = master && isAdmin()
  const sq = squadronRows(today)
  const pls = placeRows(today)
  const making = !!open && open.kind === 'new'
  const isOpen = (kind: 'unit' | 'place', id: string) => !!open && open.kind === kind && open.id === id
  /* ANOTHER FORM OPENED IN THE PLACE OF A HALF-TYPED ONE ASKS FIRST (G1-5 — his D3413 139 A: "another squadron's row with
     '+ New squadron' half filled asks first"; the page's "another row opened on Users or Squadrons" read as covering every
     way round — named for his look in the G1-5 report: R6). The one open form with two or more boxes changed → "Discard what you
     typed?" under the row or button pressed, the form named (ui/discard-names.ts); fewer, it opens quietly, as before.
     Discard opens the one pressed only where the open form is still the one asked about and the one pressed can still
     be opened — its row still listed, a squadron's still his to move, "+ New squadron" still a master admin's; else
     nothing opens (the Fable check's F1). Keep editing: nothing opens */
  const formOf = (o: Exclude<Open, null>): string => (o.kind === 'unit' ? 'sqnmove' : o.kind === 'place' ? 'placeedit' : 'newsqn')
  const same = (a: Open, b: Open): boolean => JSON.stringify(a) === JSON.stringify(b)
  const canOpen = (o: Exclude<Open, null>): boolean => {
    const d = todayIso()
    return o.kind === 'new' ? actorIsMaster()
      : o.kind === 'unit' ? squadronRows(d).some(r => r.id === o.id) && mayMoveUnit(o.id)
        : placeRows(d).some(r => r.id === o.id)
  }
  const swapTo = (next: Exclude<Open, null>) => {
    if (open && !same(open, next)) {
      const was = open
      const asked = askDiscardAt({}, [formOf(open)])
      if (asked) {
        void asked.go.then(go => { if (go && canOpen(next)) setOpen(cur => (same(cur, was) ? next : cur)) })
        return
      }
    }
    setOpen(next)
  }
  /* THE OPEN ROW CLOSED BY ITS OWN NAME PRESSED AGAIN, OR BY ESCAPE — ASKING FIRST (G1-5 part (g) — his D3492: card 160 A, "a
     squadron's row on Admin → Squadrons pressed again the same", the card under the name; card 159 A, at Escape the card at
     the row's own top right corner, `at`): two or more boxes changed → "Discard what you typed?"; Discard closes it where it
     is still the row asked about; fewer, it closes at once as before */
  const closeAsking = (at?: HTMLElement | null) => {
    const was = open
    const asked = was ? askDiscardAt({}, [formOf(was)], at ?? undefined) : null
    if (!asked) { setOpen(null); return }
    void asked.go.then(go => { if (go) setOpen(cur => (same(cur, was) ? null : cur)) })
  }
  const toggle = (kind: 'unit' | 'place', id: string) => (isOpen(kind, id) ? closeAsking() : swapTo({ kind, id }))
  const close = () => setOpen(null)
  /* ESCAPE CLOSES AN OPENED ROW AS ITS CANCEL DOES ((p), his D2396: "The rows on Admin → Squadrons, which open the same way,
     get the same" — narrowed by D3413 140 A and D3492: over two or more boxes changed it asks first, above), while this page
     is on his screen. Its closer reads the latest draw.
     …AND "+ NEW SQUADRON" THE SAME (G1-fix2 item 15 — the full check's C-A09 / C-E08): it was left out as "a form of typed
     words, not a row", so Escape did nothing on it while every other Admin form — "Add a person" among them — closes on
     Escape, quietly at one box, asking at two with the card at its top right corner (his D3492 card 159 A, D3413 140 A).
     THE COORDINATOR'S READING (no ruling names this form's Escape), put to him: it does the same, the same corner mark, the
     keys back on "+ New squadron" once it closes */
  const rowKey = shown && open ? (open.kind === 'new' ? (master ? 'new:' : null) : `${open.kind}:${open.id}`) : null
  const rowEl = (k: string) => {
    if (k === 'new:') return document.querySelector<HTMLElement>('[data-new-sqn]')
    const [kind, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)]
    return document.querySelector<HTMLElement>(`.acc-row[data-${kind}="${CSS.escape(id)}"]`)
  }
  const escRef = useRef<() => void>(() => {})
  useLayoutEffect(() => { escRef.current = () => { closeAsking(rowKey ? rowEl(rowKey)?.querySelector<HTMLElement>(':scope > [data-ask-corner]') ?? null : null) } })
  useEscRow(rowKey, rowEl, () => escRef.current(), undefined,
    k => (k === 'new:' ? document.querySelector<HTMLElement>('#sqNew') : rowEl(k)?.querySelector<HTMLElement>('.acc-tap') ?? null))
  return (
    <>
      <h4 className="adm-sub">Squadrons · {sq.length}</h4>
      <div className="acc-list od-list" id="sqList">
        {sq.map(r => {
          const may = mayMoveUnit(r.id)
          const on = may && isOpen('unit', r.id)
          return (
            <div key={r.id} className={'acc-row od-row' + (on ? ' od-row-on' : '') + (ring === r.id ? ' acc-ring' : '')} data-unit={r.id}
              style={on ? AT_CORNER : undefined}>
              {on && <Corner />}
              <button className="acc-main acc-tap" disabled={!may} onClick={() => toggle('unit', r.id)}
                title={may ? `Change ${r.num}'s place` : `Only an admin of ${r.num} can change its place.`}>
                <span className="acc-name">{r.num}</span>
                <span className="acc-sub">{r.sub}</span>
                {reminds && r.noAdmin && <span className="acc-sub">{r.noAdmin === 'nobody' ? 'No admin of its own. Only a master admin can plan it.' : 'No admin of its own.'}</span>}
              </button>
              <span className="od-rc" />
              {reminds && r.noAdmin && <span className="acc-acts"><button type="button" className="acc-jump" onClick={() => makeAdminOn(r.id)}>{`Make an admin on ${r.num} →`}</button></span>}
              {on && <MoveEditor unit={r.id} onClose={close} />}
            </div>
          )
        })}
        {making && master && <NewSquadron onClose={close} onMade={id => { setOpen(null); setRing(id) }} />}
      </div>
      {master && !making && (
        <div className="sq-add"><button className="abtn" id="sqNew" onClick={() => swapTo({ kind: 'new' })}>+ New squadron</button></div>
      )}
      <div className="sq-places">
        <h4 className="adm-sub">Places · {pls.length}</h4>
        <div className="acc-list od-list" id="sqPlaces">
          {pls.map(r => {
            const on = isOpen('place', r.id)
            return (
              <div key={r.id} className={'acc-row od-row' + (on ? ' od-row-on' : '')} data-place={r.id} style={on ? AT_CORNER : undefined}>
                {on && <Corner />}
                <button className="acc-main acc-tap" onClick={() => toggle('place', r.id)} title={`Change ${r.name}`}>
                  <span className="acc-name">{r.name}</span>
                  <span className="acc-sub">{r.sub}</span>
                </button>
                <span className="od-rc" />
                {on && <PlaceEditor id={r.id} onClose={close} />}
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}
