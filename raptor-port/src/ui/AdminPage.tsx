/* The Admin page — the seventh tab, always last (owner, 23 Aug 26; laid out as
   a settings console 25 Aug 26). The admin-only tools that used to be scattered
   as topbar buttons and modal pencils gather on a page of their own: Manage
   users moved here whole from the old #userModal, and the two template editors
   get front-door openers beside the picker pencils that already reach them.

   The LAYOUT is a category rail on the left and one content pane on the right,
   the way a settings screen reads (owner, 25 Aug 26 — "the smaller left side has
   the categories and the right side is the pages for settings"). On a wide
   screen the rail and pane sit side by side; on a phone the rail IS the screen
   and tapping a category drills into its pane with a back arrow, which is how a
   two-pane settings layout survives a narrow phone. More categories are one
   entry in CATS each — the owner is filling this in over time.

   The NAV hides the tab from a member, but the PAGE is the gate, not the nav
   (the 6 Aug lesson — role checks live at the page and the write path): a member
   forced onto this page by URL-less state poking gets #admDeny, and the write
   handlers below still check canEditSched() themselves, so neither guard trusts
   the other. Every category panel stays mounted (only the active one shows), so
   the template openers and the user tools keep their stable ids wherever the
   rail happens to be pointing. */
import { useEffect, useState } from 'react'
import { canEditSched } from '../state/auth'
import { isAdmin, me } from '../state/perms'
import { UNIT } from '../engine/unitview'
import { waitingCount } from '../state/accounts'
import { ADMINOPEN, clearAdminOpen } from '../state/view'
import { UsersPanel } from './UsersPanel'
import { useWide } from './UsersJumps'
import { notify } from '../state/store'
import { HOOKS } from '../engine/hooks'
import { setTplEdit, setDayTplEdit, setWaveEdit } from './pops'
import { kindLabel } from '../engine/wavetpl'
import { secDefault, moveSecDefault, secDefaultSave, secDefaultReset, waveDefault, waveDefaultView, moveWaveDefault, waveDefaultSave, waveDefaultReset } from '../engine'
import { clearHistoryData, clearEditHistory, type ClearMode } from './inputedit'
import { useVersion } from './useStore'
import { UsersIcon, SlidersIcon, DatabaseIcon, MapPinIcon, PaletteIcon } from './icons'
import { DisplayPanel } from './DisplayPanel'
import { displayHasSection } from '../state/displaycolours'
import { SquadronsPanel } from './SquadronsPanel'
import { noAdminLine } from './squadrons-model'
import { DateBox } from './DateBox'
import { DateCal } from './DateCal'
import { sayDateYY } from './daysfmt'
import { sqnNum } from './export'
import { useGuardOpen } from './guard'

/* The rail is data-driven so a new settings category is one row here plus its
   panel below — nothing else in the layout moves. */
/* (exported for its test: the column is drawn from this list, and the test counts the entries from it — S2's step U6,
   its brief's decision 4) */
// eslint-disable-next-line react-doctor/only-export-components -- the one list the column is drawn from, read by its test (U6 decision 4)
export const CATS = [
  { id: 'users', label: 'Users', sub: 'Sign-in and roster', icon: <UsersIcon /> },
  /* the squadrons and their places, for every admin (batch 1's second half §6 — D2110, D2196; pictures b1-3, p7): its
     tile wears the map pin, never Users' people (one thing, one icon — D1134); "Places" its grey line until batch 2's
     detachments */
  { id: 'squadrons', label: 'Squadrons', sub: 'Places', icon: <MapPinIcon /> },
  { id: 'config', label: 'Squadron config', sub: 'Duty, day & wave templates', icon: <SlidersIcon /> },
  { id: 'data', label: 'Data', sub: 'Storage & cleanup', icon: <DatabaseIcon /> },
]
/* DISPLAY — at the foot of the list, as drawn (the bell section's step BL2; his D2639, D2640; the approved drawings e3g,
   s3-8-d-column, s3-8-p-list), ONLY for one whose bell can show more than one squadron (D2731 Q1: "No Display card for
   him at all until something on it applies to him" — Kestrel, 149's admin alone, his list ends at Data; Q2: what counts
   is "can show", not what is switched on today — state/displaycolours.ts displayHasSection). Its small line names its
   one section until a second comes (D2640; the line as drawn, approved with the page — D2731). */
// eslint-disable-next-line react-doctor/only-export-components -- read by the page's own list below and by its test
export const DISPLAY_CAT = { id: 'display', label: 'Display', sub: 'Squadron colours', icon: <PaletteIcon /> }
const catsFor = (pid: string | null): typeof CATS => (displayHasSection(pid) ? [...CATS, DISPLAY_CAT] : CATS)

/* ---- One clearing control (owner, 25 Aug 26 — "There should be an option
   for data range selected, specific date and option for anything older than
   this date"): the period grammar, the date fields it needs, and the two-tap
   confirm, shared by the two sweeps on the Data panel so their behaviour
   cannot drift. `run` is the gated funnel in inputedit.tsx — the control
   itself never touches data, it only asks (dry) and then asks for real.
   First tap: dry-count and arm the button with the number; second tap: act.
   Changing the period or any date DISARMS — an armed count must always be
   the count the second tap clears. A zero count never arms: the toast says
   so instead of offering a no-op confirm (a silent no-op reads as a broken
   button — the 12 Aug 26 audit rule). State is chrome, like `drilled`. */
/* A REFUSED SAVE IS ANSWERED BELOW ZERO by `run` (inputedit.tsx clearHistoryData, clearEditHistory): the form then says
   the generic words and clears nothing — never "Cleared 3 items" for a save that did not happen (helper "left2", 21 Nov
   26). KEYED BY THE SQUADRON IN VIEW — the one whose calendar and history `run` clears: a change of squadron (his own
   move taking effect at midnight) puts the form back to its first state, so a count armed for 142 is never the count
   the second tap clears on 149 (the same day's fault: 142's "Tap again to clear 3 items" cleared 149's 4). */
type ClearProps = {
  idp: string; act: string; note: string; zero: string; unit: [string, string]
  run: (mode: ClearMode, a: string, b: string, dry?: boolean) => number
  /* the guard's row for this form (G1-6d, below) — none in its own test */
  guard?: 'clearold' | 'clearlog'
}
/* exported for its own test (ui/adminclear.test.tsx) — it is drawn only by this page */
export function ClearControl(props: ClearProps) {
  useVersion()
  return <ClearForm key={UNIT} {...props} />
}
/* A FORM OF TWO BOXES (G1-6d — his D3446, card 156 part 2: "Admin → Data's two clear forms count ('Old clutter' and 'Edit
   history': the Period and its dates; a date alone is one box)"; picture 08): the Period off its first choice, and its dates
   (one control however many days it holds — D3613 Q-B), reported to the guard (ui/guard.ts `clearold`, `clearlog`), so a page
   change and Logout — and, since the fix round's item 9 (chat 325), a pick of another squadron and the view switch — ask
   "Discard what you typed?" first at two. Its closer, handed over while the form is drawn, puts the form back as it opens —
   disarmed, nothing cleared; every door's closing runs it, and neither answer ever clears anything. No row (its own test):
   nothing reported. (Each row named in a call of its own, so the guard's roll-call reads that this frame hands it over) */
function useClearCounted(guard: ClearProps['guard'], mode: ClearMode, a: string, b: string, reset: () => void): void {
  const boxes = (mode !== 'before' ? 1 : 0) + (a || b ? 1 : 0)
  useGuardOpen('clearold', guard === 'clearold', reset, guard === 'clearold' && boxes > 0, { boxes })
  useGuardOpen('clearlog', guard === 'clearlog', reset, guard === 'clearlog' && boxes > 0, { boxes })
}
function ClearForm(props: ClearProps) {
  const [mode, setMode] = useState<ClearMode>('before')
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [armed, setArmed] = useState(-1)
  useClearCounted(props.guard, mode, a, b, () => { setMode('before'); setA(''); setB(''); setArmed(-1) })
  const ready = !!a && (mode !== 'range' || !!b)
  const go = () => {
    if (!canEditSched() || !ready) return
    if (armed < 0) {
      const n = props.run(mode, a, b, true)
      if (!n) return HOOKS.toast(props.zero)
      setArmed(n)
      return
    }
    const n = props.run(mode, a, b)
    setArmed(-1)
    if (n < 0) return HOOKS.toast('This change could not be saved.', 'warn')
    HOOKS.toast(n ?`Cleared ${n} ${n === 1 ? props.unit[0] : props.unit[1]}` : props.zero)
  }
  /* THE APP'S OWN DATE BOX for the one date of "older than" and "a specific date"; for "a date range", ONE calendar
     drawn in the form itself — two taps make the run, and it is said in words beneath (owner D796, D797; before, two of
     the phone's own date boxes). A run is always whole: one tap is a run of one day. A date picked in a one-date mode
     drops a range's old end, so back on "a date range" it is a run of THAT day — never a run to an end chosen earlier,
     in another month, on a form that clears for good (the read of the finished code, 13 Oct 26 — F6). */
  const date = (lbl: string, v: string, set: (x: string) => void, id: string) => (
    <div className="mfield"><label htmlFor={id}>{lbl}</label>
      <DateBox id={id} label={lbl} value={v} onChange={x => { set(x); setB(''); setArmed(-1) }} /></div>
  )
  return (<div className="adm-clear" id={props.idp + 'Form'}>
    {/* each label names its box (React Doctor label-has-associated-control, 8 Nov 26): a press on "Period" puts the keys
        on its list; "Dates" heads a calendar, not a box, so it is the label's look on a plain line that names the
        calendar for a screen reader; nothing drawn changes */}
    <div className="mfield"><label htmlFor={props.idp + 'Mode'}>Period</label>
      <select id={props.idp + 'Mode'} value={mode} aria-label="Which period to clear"
        onChange={e => {
          const m = e.target.value as ClearMode
          setMode(m); setArmed(-1)
          /* the calendar shows the one date already chosen as a run of one day — so it IS one, not half of one */
          if (m === 'range' && a && (!b || b < a)) setB(a)
        }}>
        <option value="before">Anything older than a date</option>
        <option value="on">A specific date</option>
        <option value="range">A date range</option>
      </select></div>
    {mode === 'range'
      ? <div className="mfield"><span className="mfield-lbl" id={props.idp + 'RunLbl'}>Dates</span>
          <div className="dcal-inline" id={props.idp + 'Run'} data-from={a} data-to={b} role="group" aria-labelledby={props.idp + 'RunLbl'}>
            <DateCal mode="run" tid={props.idp + 'Run'} from={a} to={b}
              onRun={(f, t) => { setA(f); setB(t); setArmed(-1) }}
              foot={!a ? 'Tap the first day, then the last.' : a === b || !b ? sayDateYY(a) : `${sayDateYY(a)} to ${sayDateYY(b)}`} />
          </div>
        </div>
      : date(mode === 'before' ? 'Older than' : 'Date', a, setA, props.idp + 'Date')}
    <button className={'abtn' + (armed >= 0 ? ' danger' : '')} id={props.idp} style={{ width: '100%' }}
      onClick={go} disabled={!ready}>
      {armed >= 0 ? `Tap again to clear ${armed} ${armed === 1 ? props.unit[0] : props.unit[1]}` : props.act}
    </button>
    <p className="adm-note">{props.note}</p>
  </div>)
}

/* The "Show / hide each + Wave entry" list used to live here (owner, 25 Aug 26).
   It moved to the + Wave menu on 29 Aug 26 pt.3, and on 30 Aug 26 folded into the
   one Flying-waves sheet (ui/WaveTplModal.tsx) — editing a wave and showing/hiding/
   deleting it now happen in the single sheet, opened where a wave is added and from
   the button below. Same admin-only gate either way (canEditSched === admin). */

/* THE DEFAULT ARRANGEMENT (owner, 29 Aug 26 pt.2 — "allow the default arrangement
   of a schedule to be configured in admin … even to the arrangement of the waves
   under display"). Two ordered lists an admin sets ONCE:
   • Section order — the house order the five schedule blocks show in on Edit
     Schedule and the Scheduler Board (engine/order.ts secDefault → secOrder). A day
     someone has arranged by hand keeps its own order; every other day follows this.
     Pure display — it moves no data and cannot touch the rules.
   • Flying-wave order — the house order NEW waves are placed in (engine/reorder.ts
     waveDefault → board.ts addWave), applied only as a wave is added to a schedule
     that has not been signed off, so a fresh week builds up SC-on-top (or whatever
     the admin chose). It never re-orders a planned day and never touches a signed
     -off one. Off by default: with no order set, a new wave is added at the bottom,
     exactly as before.
   Same ▲▼ nudge idiom as the per-day Arrange sheet, reusing its .arrsec and .tnudge
   styles. Each nudge persists at once (secDefaultSave / waveDefaultSave). */
const ADEF_SEC_LABEL: Record<string, string> = {
  notes: 'Overall notes', prog: 'Common Programme', waves: 'Flying waves', duty: 'Duties', sims: 'Sims', ground: 'Ground Programme',
  inputs: 'Personal Inputs', avail: 'Available crew', sans: 'SANS availability', unav: 'Unavailable',
}
/* `ro`: the squadron in view is not his to change (D2317) — every control greyed, as the drawing f1a draws it */
function ArrangeDefaults({ ro }: { ro: boolean }) {
  const sec = secDefault()
  const wav = waveDefaultView()
  const waveOn = waveDefault().length > 0
  const nudgeSec = (key: string, dir: number) => { if (!canEditSched()) return; if (moveSecDefault(key, dir)) { secDefaultSave(); notify() } }
  const nudgeWav = (key: string, dir: number) => { if (!canEditSched()) return; if (moveWaveDefault(key, dir)) { waveDefaultSave(); notify() } }
  const resetSec = () => { if (!canEditSched()) return; secDefaultReset(); secDefaultSave(); notify() }
  const resetWav = () => { if (!canEditSched()) return; waveDefaultReset(); waveDefaultSave(); notify() }
  const row = (key: string, i: number, len: number, label: string, up: () => void, down: () => void) => (
    <div className="arrsec-row" key={key} data-adefrow={key}>
      <span className="grip">
        <button className="tnudge" aria-label={`Move ${label} up`} disabled={ro || i === 0} onClick={up}>▲</button>
        <button className="tnudge" aria-label={`Move ${label} down`} disabled={ro || i === len - 1} onClick={down}>▼</button>
      </span>
      <span className="arrsec-name">{label}</span>
      <span className="arrsec-pos">{i + 1}</span>
    </div>
  )
  return (
    <div className="adm-arrdef">
      <div className="arrsec-subh">Section order</div>
      <div className="arrsec-list" id="admSecDefault">
        {sec.map((key, i) => row(key, i, sec.length, ADEF_SEC_LABEL[key] || key,
          () => nudgeSec(key, -1), () => nudgeSec(key, 1)))}
      </div>
      <p className="adm-note">The order the day’s panels show in. The schedule sections apply on both Edit Schedule and the Scheduler Board; the crew lists (Personal Inputs, Available crew, SANS, Unavailable) reorder on the Scheduler Board only. A day arranged on its own keeps its own order.</p>
      <button className="abtn" id="admSecDefReset" onClick={resetSec} disabled={ro} style={{ marginTop: 2 }}>Reset to standard order</button>
      <div className="arrsec-subh" style={{ marginTop: 16 }}>Flying-wave order</div>
      <div className="arrsec-list" id="admWaveDefault">
        {wav.map((key, i) => row(key, i, wav.length, kindLabel(key as any),
          () => nudgeWav(key, -1), () => nudgeWav(key, 1)))}
      </div>
      <p className="adm-note">
        {waveOn
          ? 'A new wave added to a schedule that isn’t signed off lands in this order (e.g. SC on top). It never re-orders a day already planned, or a signed-off day.'
          : 'Off — a new wave is added at the bottom. Move a wave type to set the order new waves are placed in on a fresh schedule.'}
      </p>
      {waveOn && <button className="abtn" id="admWaveDefOff" onClick={resetWav} disabled={ro} style={{ marginTop: 2 }}>Turn off wave order</button>}
    </div>
  )
}

/* SQUADRON CONFIG FOLLOWS THE SQUADRON IN VIEW (his D2317 — the drawings f1a, f1b, draw-f.mjs f1): its templates and
   default arrangement load with the schedule in view's settings, so its heading names that squadron ("Squadron config ·
   149", for his own as well — f1b), and he may change it only as an admin of it — step A's "schedule" kind (auth.ts
   canEditSched → perms.ts maySchedEditPage), the same question Logic and the template editors ask */
const paneTitle = (c: { id: string; label: string }): string => (c.id === 'config' ? `${c.label} · ${sqnNum('schedule')}` : c.label)
/* the panel's controls — the front doors to the template editors (the modals are App-level siblings, App.tsx; these
   buttons set the same pops.ts flags the picker pencils set). NOT HIS TO CHANGE (D2317): the set-up is the squadron in
   view's and he is no admin of it — a View holder with 149 picked: the line names it as drawn, every control below is
   greyed, and each door still asks again */
function SquadronConfig() {
  const ro = !canEditSched()
  const num = sqnNum('schedule')
  const door = (open: (on: boolean) => void) => () => { if (!canEditSched()) return; open(true); notify() }
  return (<>
    {ro && <p className="adm-note adm-cfg-ro" id="admCfgRo">{`This is ${num}'s set-up. Only an admin of ${num} can change it.`}</p>}
    <h4 className="adm-sub">Default arrangement</h4>
    <ArrangeDefaults ro={ro} />
    <hr className="adm-sep" />
    <button className="abtn" id="admDutyTpl" disabled={ro} onClick={door(setTplEdit)}>Duty templates…</button>
    <p className="adm-note">A duty template is a saved duty block — its rows and times — that "+ Block" copies onto any day as a plain, conflict-checked desk.</p>
    <button className="abtn" id="admDayTpl" disabled={ro} onClick={door(setDayTplEdit)}>Day templates…</button>
    <p className="adm-note">A day template is a whole captured day — waves, duties, sims and ground rows — recaptured off a real day and re-applied from the day-templates picker.</p>
    <button className="abtn" id="admWaveTpl" disabled={ro} onClick={door(setWaveEdit)}>Wave templates…</button>
    <p className="adm-note">A wave template is a saved flying wave — its rule-set and lines — that "+ Wave" drops onto any day.</p>
  </>)
}

/* how long a row a bell's posting line lands on stays ringed — the app's one just-added mark's six seconds (state/view.ts
   FRESH_MS; 06-inputs.css inflash) */
const RING_MS = 6000
/* THE INTENT TAKEN WHILE DRAWING, NOT IN AN EFFECT (U1's sixth round — Astra's finding 2 of the fifth read): taken in an
   effect, the intent reached Users one draw late — Users' first draw responding to it still had the old `ring`, judged a
   row whose man's move had landed unseen and queued the row-changed note, before the landing that should have closed it
   silently (his own bell tap, as his pick is) arrived. Taken here, React draws the Admin page again at once with the
   intent in hand, before Users draws — React's own pattern for state that follows a value, as Users' useOpenRequest is.
   Only the clearing of the app's record, a write outside this page, stays an effect, as do the scroll and the ring's
   timer. (A hook of its own, out of AdminPage, so the page's own control flow stays small — the code check.) */
function useAdminIntent(
  setCat: (c: string) => void, setDrilled: (d: boolean) => void, setOpenNew: (n: number) => void,
  setRing: (r: { seq: number; pid: string; on: boolean; open?: true } | null) => void, setWhole: (n: number) => void,
): void {
  const intentSeq = ADMINOPEN ? ADMINOPEN.seq : 0
  const [taken, setTaken] = useState(0)
  if (ADMINOPEN && ADMINOPEN.seq !== taken) {
    const it = ADMINOPEN
    setTaken(it.seq)
    /* (Users, or the panel the intent names — Squadrons for an Undo of "+ New squadron", the fix read's A3) */
    setCat(it.cat ?? 'users'); setDrilled(true)
    setOpenNew(it.newPerson ? it.seq : 0)
    /* (`whole` — "Make an admin on 150 →": Users whole and at its top — his D4720) */
    setWhole(it.whole ? it.seq : 0)
    /* (`open` — "Edit on 142 →" (S2's step U3): his row opened as well as ringed — Users opens it, decisions 6 and 12) */
    setRing(it.person ? { seq: it.seq, pid: it.person, on: true, ...(it.open ? { open: it.open } : {}) } : null)
  }
  useEffect(() => {
    if (ADMINOPEN && ADMINOPEN.seq === taken) clearAdminOpen()
  }, [intentSeq, taken])
}
/* USERS ASKED FOR WHOLE AND AT ITS TOP, by the press's number (state/view.ts ADMINOPEN `whole` — his D4720); 0 for every other
   way in. Spent once this page stops being drawn for him — the member view: a Users list drawn afresh as he comes back would
   take a kept press as a new one */
function useWhole(admin: boolean): [number, (n: number) => void] {
  const [whole, setWhole] = useState(0)
  if (!admin && whole) setWhole(0)
  return [whole, setWhole]
}
/* THE PAGE'S SQUADRON HAS NO ADMIN OF ITS OWN (his D4720; drawn docs/mock/2026-12-28-no-admin-v2/img, 3 and 4): Squadron
   config's grey line, 16px over Users' top row — the room that row paints in the card's colour above itself (postout.css
   .od-topwrap::before); only while Users is the page open (`open`) */
function NoAdminLine(p: { open: string }) {
  const words = p.open === 'users' ? noAdminLine() : null
  return words ? <p className="adm-note" id="accNoAdmin" style={{ margin: '0 0 16px' }}>{words}</p> : null
}
export function AdminPage() {
  useVersion()
  /* which category the pane shows; `drilled` only matters on a phone, where the
     rail and pane share the screen — it flips from the list to the detail */
  const [cat, setCat] = useState<string>(() => ADMINOPEN?.cat ?? 'users')
  /* arriving by the bell or Quals' "+ Add person" opens Users straight away — on a phone
     drilled in, never the category list first ([ACCOUNTS-NEW-PERSON]) */
  const [drilled, setDrilled] = useState(() => !!ADMINOPEN)
  const [openNew, setOpenNew] = useState(0)
  /* a man to bring into view and ring on Users (a bell's posting line — [POSTOUT-RUN-NOTICE]): `seq` the tap, `on` while his
     row wears the just-added mark — its six seconds */
  const [ring, setRing] = useState<{ seq: number; pid: string; on: boolean; open?: true } | null>(null)
  /* the Users entry's place for the list of jumps, handed down as state through a callback ref — a parent's ref is not yet
     set when its child first draws (S2's step U6 — its brief's decision 2) */
  const [jumpsAt, setJumpsAt] = useState<HTMLElement | null>(null)
  /* DRAWN AGAIN AS THE WINDOW IS DRAWN ACROSS THE PAGE'S OWN BREAKPOINT (U6 fix round 2 — walker E's F-E2): whether a page
     is on his screen is asked of the window's width at each draw (below), and nothing drew this page again when the width
     alone changed — so the phone's first Admin screen, its window then drawn to a desktop's width, showed Users with its
     list of jumps while the page still held "Users is not on his screen": no jump lit, none following the list, no pad
     and no band on the root, so rows reached by Tab stood hidden under the stuck row. (And the other way: a desktop's
     Users, the window drawn narrow, kept the pad and its watchers on the phone's first screen.) */
  useWide()
  /* this category's page is on his screen: chosen, and on a phone drilled in */
  const onScreen = (c: string): boolean => cur === c && (drilled || !HOOKS.isPhone())
  const admin = isAdmin()
  /* THE ONE CONSUMER of "open Admin → Users" (state/view.ts ADMINOPEN — Fable F2, Astra 4):
     keyed on its `seq`, so it works whether this page was just mounted or was already up
     (on Squadron config, say), and a second press is a new intent. `drilled` is inert on a
     desktop (the rail and the pane sit side by side there). */
  const [whole, setWhole] = useWhole(admin)
  useAdminIntent(setCat, setDrilled, setOpenNew, setRing, setWhole)
  /* THE RING'S SIX SECONDS, an effect of its own keyed on the tap: the intent's effect above runs again the moment ADMINOPEN
     is cleared, and a timer it cleaned up there left the ring on for good (the walk's B4); keyed here, a second tap starts
     its own six seconds and a page left takes its timer with it */
  const ringingSeq = ring && ring.on ? ring.seq : 0
  useEffect(() => {
    if (!ringingSeq) return
    /* (cleared whole, not left switched off: a Users list drawn again under this page — the member view switched and back —
       would take a kept tap as new and open the fold again; the fix round's read, 5) */
    const t = setTimeout(() => setRing(r => (r && r.seq === ringingSeq ? null : r)), RING_MS)
    return () => clearTimeout(t)
  }, [ringingSeq])
  const waiting = admin ? waitingCount() : 0
  /* the forced-member render — this is what makes the page gate non-vacuous:
     the nav already hides the tab, so the only way here as a member is state
     poking, and the answer is a message, never the tools */
  if (!admin) return <div className="adm-deny" id="admDeny">Admin tools are for schedulers. Ask an admin to change users or templates.</div>
  const open = (id: string) => { setCat(id); setDrilled(true) }
  const openUsers = () => open('users')
  /* the list for him now (Display only where it has something for him — above); a page no longer in it — Display, his
     Plan of the other squadron ended — shows Users, as an unknown one always has */
  const cats = catsFor(me() == null ? null : String(me()))
  const active = cats.find(c => c.id === cat) || cats[0]!
  const cur = active.id
  return (
    <div className="adm-inner">
      <div className={'adm-shell' + (drilled ? ' drilled' : '')}>
        {/* ---- the category rail: the page's index, and the whole screen on a
            phone until a category is tapped ---- */}
        <nav className="adm-rail" aria-label="Admin categories">
          <h2>Admin</h2>
          {cats.map(c => {
            const entry = (
              <button key={c.id} type="button" className={'adm-cat' + (c.id === cur ? ' on' : '')}
                aria-current={c.id === cur ? 'page' : undefined} onClick={() => open(c.id)}>
                <span className="adm-cat-ic">{c.icon}</span>
                <span className="adm-cat-tx">
                  <span className="adm-cat-l">{c.label}{c.id === 'users' && waiting > 0 && <span className="navbadge">{waiting}</span>}</span>
                  <span className="adm-cat-s">{c.id === 'users' && waiting > 0 ? `${waiting} waiting for access` : c.sub}</span>
                </span>
                <span className="adm-cat-chev" aria-hidden="true">›</span>
              </button>
            )
            /* THE USERS ENTRY IN A CARD OF ITS OWN, ITS BUTTON THEN THE LIST OF JUMPS SIDE BY SIDE IN THE DOCUMENT — never a
               button inside a button (S2's step U6, Pass B — its brief's decision 3; his D2652 way A, drawn s2-02-d-column):
               the class `adm-cat`, `.on`, `aria-current` and the words stay on the button alone, so every reader that finds
               the entry by them still presses the entry; the card draws the lit look once (15-admin-help.css). The list is
               UsersPanel's, drawn into the empty place below through a portal (decision 2 — its view, never a copy), at a
               desktop's width, on every Admin page (his D3104). On a phone the card is no box at all and the place is
               empty. */
            return c.id === 'users'
              ? <div key={c.id} className={'adm-catcard' + (c.id === cur ? ' on' : '')}>{entry}<div className="adm-jumpslot" ref={setJumpsAt} /></div>
              : entry
          })}
        </nav>
        {/* ---- the content pane: the active category's page. The back arrow is
            phone-only (the rail is always in view on a wide screen) ---- */}
        <div className="adm-pane">
          <div className="adm-pane-head">
            <button type="button" className="adm-back" onClick={() => setDrilled(false)} aria-label="Back to categories">‹</button>
            <h3>{paneTitle(active)}</h3>
          </div>
          <div className="adm-pane-body">
            {/* (above the marker below, so the marker still stands right over the top row) */}
            <NoAdminLine open={cur} />
            {/* THE MARK AT THE HEAD OF THE OPEN PAGE (S2's step U6 — his D3102; Pass 0 §8 answer 1): 1px, taking no room,
                standing where Admin → Users' top row stands at rest; read by one watcher, only while Users is on his
                screen, that says when the row is stuck under the top bar, so its hairline shows only then
                (ui/UsersJumps.tsx usePinnedTop). Here, not in Users' own section, whose first thing stays its top row
                (msq-guard-g G3). */}
            <div className="od-stuckmark" id="accStuckMark" aria-hidden="true" />
            {/* ---- Users — the accounts ([ACCOUNTS], D166 (1), D204, 26 Sep 26): who can
                sign in, as which callsign, admin or member; the requests waiting (the
                guest switch went with the guest view, D2239). Replaces the reference's Manage-users list, which drove
                nothing. ---- */}
            <section className={'adm-panel' + (cur === 'users' ? ' on' : '')} id="admUsers">
              {/* `shown`: the waiting list is on his screen — Users chosen, and on a phone
                  drilled in (the category list alone does not count — D216, D227) */}
              {/* (`jumpsAt` — the Users entry's empty place for the list of jumps; `openUsers` — a jump pressed while
                  another Admin page is open opens Users, the run asked once Users is shown (his D3104). The list standing
                  never makes Users count as on his screen: `shown` is unchanged — D216, D227) */}
              <UsersPanel shown={onScreen('users')} openNew={openNew} ring={ring} whole={whole} jumpsAt={jumpsAt} openUsers={openUsers} />
            </section>
            {/* ---- Squadrons — each squadron and its place, the places and their time zones, "+ New squadron" for a
                master admin (ui/SquadronsPanel.tsx) ---- */}
            <section className={'adm-panel' + (cur === 'squadrons' ? ' on' : '')} id="admSquadrons">
              <SquadronsPanel shown={onScreen('squadrons')} />
            </section>
            {/* ---- Squadron configuration — front doors to the two template
                editors. The modals are App-level siblings (App.tsx), so they
                paint over this page exactly as they do over any other; these
                buttons just set the same pops.ts flags the picker pencils set. ---- */}
            <section className={'adm-panel' + (cur === 'config' ? ' on' : '')} id="admConfig">
              <SquadronConfig />
            </section>
            {/* ---- Data & persistence — the honesty card. This page is where the
                real controls land when the shared database arrives; until then the
                truth is stated rather than implied. ---- */}
            {/* ---- Display — how things look on his own screen; "Squadron colours" its one section (ui/DisplayPanel.tsx —
                the bell section's step BL2). Drawn only while the entry is in his list (catsFor, above) ---- */}
            {cats.includes(DISPLAY_CAT) && <section className={'adm-panel' + (cur === 'display' ? ' on' : '')} id="admDisplay">
              {/* keyed by whether it is on screen: hidden, it starts afresh, so a slide not saved is dropped on leaving (his
                  D3400 — ui/DisplayPanel.tsx) */}
              <DisplayPanel key={onScreen('display') ? 'on' : 'off'} />
            </section>}
            <section className={'adm-panel' + (cur === 'data' ? ' on' : '')} id="admData">
              {/* Clear old data (owner, 25 Aug 26 — "clear a set date of history
                  data. Wipe it clean so that the app stays snappy", widened the
                  same day to the full period grammar). The ids the pins hold:
                  #admWipeMode/#admWipeDate/#admWipe — and, for a date range, the one
                  calendar #admWipeRun (two date boxes until [ONE-DATE-CALENDAR], 13 Oct 26). */}
              {/* (each heading and its form in a part of its own, so "Keep editing" brings both back: ui/guard.ts formEl) */}
              <div className="adm-part"><h4 className="adm-sub">Old clutter</h4>
              <ClearControl idp="admWipe" act="Clear old clutter…" guard="clearold"
                zero="No old clutter in that period" unit={['item', 'items']}
                note="Removes only old calendar pucks and day notes in the chosen period. It never deletes a leave, medical or duty entry (so no balance changes), never a saved week, and never the week you're viewing. Anything only partly inside the period is kept whole."
                run={clearHistoryData} /></div>
              {/* PROTOTYPE TRUTHS, off-screen by owner's word (25 Aug 26): the
                  on-screen note above is the DATABASE-ERA wording. What it
                  deliberately does not say, kept here so the migration remembers:
                  - CLUTTER-ONLY since 13 Sep 26 ([SYNC-INTEG] P4): the sweep
                    clears only PLANPUCKS + DAYRMK in the period, as ONE session-
                    undo step (writeInputsBatch). It no longer deletes any input,
                    moves any balance, drops any stashed week, or touches the
                    loaded week — the two data-loss faces the red-team found
                    (SYNC-003 issuance history, SYNC-005 authored-week
                    resurrection) are designed out by not dropping stashes at all.
                  - Everything in this prototype is session-only (reload forgets;
                    nothing leaves this browser). The shared live database is the
                    stated end-state (docs/architecture-direction.md §Parked direction), this panel is where its real
                    controls land, and this wipe becomes a DB delete behind the
                    same button. */}
              <hr className="adm-sep" />
              {/* Clear edit history (owner, 25 Aug 26 — "also be able to just
                  clear the history of edits"). Same grammar, same two-tap; acts
                  on WHEN the edit was made (the date the History list prints),
                  and the schedule itself is untouched. Permanent for real even
                  today — the edit log was never inside the undo snapshot. */}
              <div className="adm-part"><h4 className="adm-sub">Edit history</h4>
              <ClearControl idp="admLog" act="Clear edit history…" guard="clearlog"
                zero="No edits on record in that period" unit={['entry', 'entries']}
                note="Permanently removes entries from the edit history — the record of who changed what — made in the chosen period. The schedule itself is not touched."
                run={clearEditHistory} /></div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
