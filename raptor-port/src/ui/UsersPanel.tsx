/* ADMIN → USERS — ONE DOOR FOR A PERSON'S WHOLE STATE ([ONE-DOOR], 27 Sep 26).

   Owner, D309 / D310 ("one door as proposed, Quals loses archive"): Admin → Users shows every PERSON — not only the
   accounts — with a dot for Sign-in and one for Roster (green / red; grey = no sign-in), and carries every action on
   him: Active → Suspend · Archive · Delete; Suspended → Enable · Archive · Delete; no sign-in → Give sign-in · Archive ·
   Delete; Archived (a folded "▸ Archived · N" group) → Restore · Delete; Waiting → Give access · Refuse; a posting
   waiting for its date shown on his row. Archive also suspends the sign-in; Restore brings both back and asks the
   post-in date (D308); the man himself is then told to check his quals (D305). D322: the approved mock-up
   (docs/mock/one-door.html) is the design of record, with the agent's own calls on it — Archive one tap; Restore turns
   the sign-in on whatever suspended it; no Enable on an archived row; renaming a man ON the roster stays on Quals
   (D218), an archived man is renamed here (D295); A to Z with a search box; nothing reorders itself. D323: Archive is
   "posted out from today" on the Leave War, his past kept. The add form makes a NEW person only (a man already on
   the roster gets his sign-in on his own row), with his post-in date (D308).

   Before it ([ACCOUNTS], [ACCOUNTS-NEW-PERSON], 26 Sep 26): D166 (1) accounts — a sign-in name (which stands for the
   defence mail address), admin or member, the callsign it belongs to; D204 a new user joins either way — added here,
   or he asks and is given access here (a typed callsign never claims a puck by itself); D214 / D217 the one door for a
   new person, the same fields as the sign-up; D219 "Callsign/Name", D220 "Pilot" / "WSO" / "Personnel (ground crew)",
   D226 a name over 14 letters said never cut, D225 initials never required; the admins' bell (D216, D227) goes out for
   an admin once THIS list has been on his screen (`shown`, from the Admin page — on a phone, drilled in).

   Every write goes through state/accounts.ts, state/roster-add.ts, state/person-delete.ts or leavewar/sync.ts (Archive,
   Restore — they write the war too), each checking the permission itself and saying why when it refuses; this panel
   only asks and toasts. The words read as the database-era app will (25 Aug 26); the prototype truths live in
   state/accounts.ts, not on screen. */
import { SrchIcon } from './icons'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { discardStanding } from './discard'
import { lastCaret, caretBack } from './lastcaret'
import { UsersJumps, useWide, usePinnedTop, useListRemade, useNameInSight, atPage, keyScrolls } from './UsersJumps'
import { PEOPLE, nameToId, archivedHolders } from '../engine/people'
import { HOOKS } from '../engine/hooks'
import { undoNoteReplaced } from '../state/undo-wire'
import { plansNow, withPlanLost, type PlansWas } from '../state/planlost'
import { useUndoMark } from './undofollow'
import { elogWhen } from '../engine/editlog'
import {
  accountOfPid, linkablePeople, addAccount, updateAccount, waitingHere, unseenRequests,
  approveRequest, approveRequestNew, addPersonAndAccount, declineRequest, saveAccess,
  requestSummary, accessAlert, markRequestsSeen, MAX_SIGNIN, isAdminAccount, signedInAccount, levelIn, sessionLapsed, sessionNow, mayGivePlanNow,
  REQ_PFX, type Account, type AccountRole, type AccessRequest, type AccessSave, type AccessLine,
  ACCOUNTS_LIST, ACCOUNT_PFX, accountByName, accountRowsNow, accountsReadFrom, adminNow, levelAcct, normName,
} from '../state/accounts'
import { RoleBox, RoleNote, SignInNote, SquadronLines, RolesFold } from './UserAccess'
import { DRAWER, setDrawer } from './pops'
import {
  accessLinesOf, alsoPlansOf, rolePickOf, actorIsMaster, shortRoleOf, holdsHereOf, noSignInWords, changedWhileOpenWords, unsavedLostWords,
  notAddedWords, memberNotAddedWords, newDayWords, accessMark, accessChangedSince, type RolePick, type AccessMark,
} from './useraccess-model'
import {
  SEATS, catsFor, MAX_CS, MAX_INITIALS, CALLSIGN_LABEL, CS_TOO_LONG, callsignProblem, nextFreeCallsign, notAdminAddWords, type NewPerson,
} from '../state/roster-add'
import { SESSION } from '../state/auth'
import { me, pageUnit, adminOfUnit, isAdmin, pageOffered } from '../state/perms'
import { todayIso, homeOn, unitById, unitRowsAfter, homeBefore, levelBefore } from '../state/units'
import {
  usersView, withPage, filterCount, NO_FILTER, NO_CHOICES, ARCHIVED, OTHERS, VIEW_ONLY, OUTGOING, INCOMING,
  jumpsOf, jumpFolds, landingJump, foldIsOpen, ticksHideGroup,
  type UsersFilter, type UsersView, type UsersFold, type FoldParts, type FoldChoices, type PageGroup, type GroupKey, type JumpKey,
} from './usersfilter-model'
import { UsersFilterBox, ShowingLine, FILTER_ESC } from './UsersFilter'
import { useEscRow, escCloses, escToTop, keysBack } from './sheetfocus'
import { eatSecondPress, manOf, useStoodThere } from './stoodthere'
import { notify, subscribe } from '../state/store'
/* ("Edit on 142 →" — the pick's own door and the app's one landing road: editOnPress) */
import { UNIT } from '../engine/unitview'
import { pickSquadron } from '../state/pick'
import { openAdminUsers } from './adminopen'
import { enteredByPick } from '../state/typing-hold'
import { deletePerson, effectiveToday } from '../state/person-delete'
import { updatePersonField } from '../state/quals-write'
import { markBack, requestAdminUsers } from '../state/view'
import {
  postingHeldNote, postingPendingTag, postingAheadOf, archivedLine, archivePerson, restoreArchivedPerson, restoreArchivedAs, restoreProblem,
} from '../leavewar/sync'
import './postout.css'
import { DateBox } from './DateBox'
import { useGuardSection, useGuardOpen, useGuardClosesAt, formCount, closeNamedForm, usersOutOfSight } from './guard'
import { askDiscardAt, type StepChange } from '../state/guard'
import { setRingLoses, setNamedFormCloser } from './topstate'

const P = (pid: string): any => (PEOPLE as any)[pid]
/* ROW 6'S READER, INSTALLED INTO THE BELL'S SEAM AS THIS FILE LOADS (G1-5 — the brief's Fable check F2; ui/topstate.ts
   ringAsks): the rows a bell line's ring on this page would close — the man's row and the archived man's, while open and
   about another man than the line's (the ring leaves his own row open — useRingLanding). The man compared as text on both
   sides */
setRingLoses(pid => (['userrow', 'archrow'] as const).filter(id => {
  const c = formCount(id)
  return !!c && String(c.record?.id ?? '') !== String(pid)
}))
/* …AND THE TOP BAR'S UNDO AND REDO ARE HANDED THE QUIET CLOSER OF A NAMED FORM (G1-5 part (d) — his D3442 reading 10, D3446
   card 158: after Discard no second note), through the same seam: this file loads with the app's shell (Shell → AdminPage),
   and with it ui/guard.ts, whose closer it is */
setNamedFormCloser(closeNamedForm)
/* THE OPEN FORM'S TOP RIGHT CORNER, FOR "DISCARD WHAT YOU TYPED?" AT ESCAPE (G1-5 part (g) — his D3492, card 159 A: "the card
   at the open form's top right corner, inside it", one place for every form with no ✕, as his D3436 152 A for a window):
   a mark of no size the card hangs from, so it stands where ui/AskCard.tsx's no-control place stands in a window — 8px in
   from the form's right edge, 48px down from its top (round five measured right −8, top +48), its small pointer 22px from
   the card's right. A Users row and "Add a person" are no window, so the card's own frame cannot be them: this mark,
   inside the form, is its control instead (named for his look in the G1-5 report as R15 — the place his card drew, reached without the card's
   file). Drawn only while the form is open; never pressed, never read aloud */
const ASK_CORNER = { position: 'absolute', right: 8, top: 39, width: 44, height: 0, pointerEvents: 'none' } as const
const AT_CORNER = { position: 'relative' } as const
const Corner = () => <span data-ask-corner="" aria-hidden="true" style={ASK_CORNER} />
/** the open form's corner mark, where the card at Escape hangs */
const cornerOf = (form: Element | null): HTMLElement | null => form?.querySelector<HTMLElement>(':scope > [data-ask-corner]') ?? null
const cs = (pid: string) => (P(pid) ? String(P(pid).cs) : '')
/* `unit` — whose men are offered: the page's squadron by default; a request's own squadron when approving it (§5) */
function PuckSelect(p: { id: string; value: string; keep?: string; unit?: string; onChange: (v: string) => void }) {
  const opts = linkablePeople(p.keep, p.unit)
  return (
    <select id={p.id} value={p.value} aria-label="The callsign or name this account belongs to" onChange={e => p.onChange(e.target.value)}>
      <option value="">Pick a callsign or name…</option>
      {opts.map(id => <option key={id} value={id}>{cs(id)}</option>)}
    </select>
  )
}
/* the Role box of a new person's sign-in (the add form, a request's approval): Member or Admin, the short words of D2305.
   `unit` — the squadron the man will be an admin of: "+ Add a person"'s the page's (pageUnit('own') — where the door puts
   his home), Give access's the request's own. "Admin" is greyed, with the one grey line under the box, where the signed-in
   person may not make an admin of it (his D2730 Q8, D2806) — read afresh from his right on every draw
   (state/accounts.ts mayGivePlanNow), never held by the form: no field of the open work's record carries it (the U2
   brief's §6), and the door judges the press again whatever the box showed. */
function RoleSelect(p: { id: string; value: AccountRole; unit: string; onChange: (v: AccountRole) => void }) {
  const adminOff = mayGivePlanNow(p.unit) ? null : p.unit
  return <>
    <select id={p.id} value={p.value} aria-label="Member or admin" aria-describedby={adminOff ? `${p.id}Note` : undefined}
      onChange={e => p.onChange(e.target.value as AccountRole)}>
      <option value="main">Member</option>
      <option value="admin" disabled={!!adminOff}>Admin</option>
    </select>
    {adminOff && <RoleNote id={`${p.id}Note`} unit={adminOff} />}
  </>
}
/* THE RECEIPT, AND WHAT THE SAVE HAS COST (his D4720 — state/planlost.ts: "Saved. Only a master admin can plan 150 now. …", in
   amber). `PLANS_WAS` — who could plan each squadron just before this press wrote, read once, by the page's afterWrite.
   Read against what stands once the press has settled: the redraw here is what lets a posting run that was waiting, and
   that posting can end the last Plan. So the page is drawn FIRST, the notes that raises held, then the one receipt, then
   those notes, in the order they always had: said before and again after, the page's own batch would join both. The app's
   notes are put back whatever the drawing does */
let PLANS_WAS: PlansWas | null = null
const receipt = (ok: string): void => {
  const say = HOOKS.toast, held: any[][] = []
  HOOKS.toast = (...a: any[]) => { held.push(a) }
  try { notify() } finally { HOOKS.toast = say }
  const n = PLANS_WAS ? withPlanLost(ok, PLANS_WAS) : { msg: ok, lost: false }
  if (n.lost) HOOKS.toast(n.msg, 'warn'); else HOOKS.toast(n.msg)
  for (const a of held) (HOOKS.toast as any)(...a)
}
const done = (bad: string | null, ok: string) => { if (bad) { HOOKS.toast(bad, 'warn'); notify() } else receipt(ok); return !bad }
/* the post-in date box (D308): opens on today; the account works at once, the Leave War counts him from the date.
   `onSelect` — every pick, the day already shown included (ui/DateBox.tsx): the archived row's and Give access's boxes
   mark the date his by it (the plan's §1.3) */
function PostInField(p: { id: string; value: string; onChange: (v: string) => void; onSelect?: (v: string) => void }) {
  return (
    <div className="mfield"><label htmlFor={p.id}>Post in</label>
      <DateBox id={p.id} label="Post in" value={p.value} onChange={p.onChange} onSelect={p.onSelect} /></div>
  )
}

/* PERSON — "On the roster" | "New person" (the approved mock-up's segmented pair — Give access only now) */
type Mode = 'roster' | 'new'
function PersonChoice(p: { idp: string; mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <>
      {/* the label's look on a plain line (React Doctor label-has-associated-control, 8 Nov 26): "Person" heads two
          buttons, not a box, and the group carries its own name for a screen reader; nothing drawn changes */}
      <div className="mfield"><span className="mfield-lbl">Person</span></div>
      <div className="acc-acts acc-mode" role="group" aria-label="Someone on the roster, or a new person">
        <button type="button" id={`${p.idp}ModeRoster`} className={'abtn' + (p.mode === 'roster' ? ' primary' : '')}
          aria-pressed={p.mode === 'roster'} onClick={() => p.onChange('roster')}>On the roster</button>
        <button type="button" id={`${p.idp}ModeNew`} className={'abtn' + (p.mode === 'new' ? ' primary' : '')}
          aria-pressed={p.mode === 'new'} onClick={() => p.onChange('new')}>New person</button>
      </div>
    </>
  )
}
/* the four New person fields in two columns — the SAME fields the sign-up card asks (D214) */
function PersonFields(p: { idp: string; np: NewPerson; onChange: (np: NewPerson) => void; csRef?: React.Ref<HTMLInputElement> }) {
  const { np } = p
  const set = (patch: Partial<NewPerson>) => p.onChange({ ...np, ...patch })
  return (
    <>
      <div className="adm-2col">
        <div className="mfield"><label htmlFor={`${p.idp}Cs`}>{CALLSIGN_LABEL}</label>
          {/* no maxLength (D226): a longer name is said, never quietly cut */}
          <input id={`${p.idp}Cs`} ref={p.csRef} autoComplete="off" value={np.cs} onChange={e => set({ cs: e.target.value })} />
          {np.cs.trim().length > MAX_CS && <span className="cs-long" id={`${p.idp}CsLong`}>{CS_TOO_LONG}</span>}</div>
        <div className="mfield"><label htmlFor={`${p.idp}Ini`}>Initials</label>
          <input id={`${p.idp}Ini`} autoComplete="off" maxLength={MAX_INITIALS} value={np.ini} onChange={e => set({ ini: e.target.value })} /></div>
      </div>
      <div className="adm-2col">
        <div className="mfield"><label htmlFor={`${p.idp}Seat`}>Pilot, WSO or personnel</label>
          <select id={`${p.idp}Seat`} value={np.seat}
            onChange={e => { const v = e.target.value; set({ seat: v, cat: catsFor(v).includes(np.cat) ? np.cat : '' }) }}>
            <option value="">Pick…</option>
            {SEATS.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
          </select></div>
        {/* personnel hold no CAT (26 Aug 26) */}
        <div className="mfield"><label htmlFor={`${p.idp}Cat`}>CAT</label>
          {np.seat === 'GND'
            ? <select id={`${p.idp}Cat`} disabled value=""><option value="">None — personnel</option></select>
            : <select id={`${p.idp}Cat`} value={np.cat} onChange={e => set({ cat: e.target.value })}>
                <option value="">Pick…</option>
                {(np.seat ? catsFor(np.seat) : []).map(k => <option key={k} value={k}>{k}</option>)}
              </select>}</div>
      </div>
    </>
  )
}

/* what a request's typed callsign matches on the roster, for the Give access form's default and its note — named by
   the matched person's CALLSIGN, never an id (Fable F14); a placeholder (ALL / ALL AVAIL) is nobody to link, so it opens
   New person, which refuses it as taken. A person who ALREADY HAS AN ACCOUNT is not in the picker (one account per
   person, D166), so the note says so instead of asking the admin to pick him (Fable's code read #1) — it names both
   ways out (him on a new sign-in — renaming his account's sign-in answers this request, accounts.ts updateAccount — or
   someone else). The account is checked BEFORE archived (Fable's and Astra's fix checks #1). */
const SOMEONE_ELSE = 'If it is someone else, choose New person and give them another callsign or name.'
/* the signed-in admin's OWN account — its row cannot be opened (another admin changes it) */
const isOwnAccount = (a: Account) => !!(SESSION && SESSION.user === a.id) || (me() != null && a.pid === me())
function rosterMatch(r: AccessRequest): { pid: string; note: string } | null {
  /* a typed callsign finds the man ON THE ROSTER only ([POST-OUT-OUTCOMES], D286 (2)) — an archived man's callsign is
     free, so a request under it opens on New person (archivedNote) */
  const hit = r.cs ? nameToId(r.cs) : undefined
  const p = hit && P(hit)
  if (!hit || !p || p.special || p.archived) return null
  /* a man of another squadron than the one he asked to join is nobody to link him to (§5 — linking offers that
     squadron's men only): New person opens, which says the callsign is taken */
  if (homeOn(hit, todayIso()) !== r.unit) return null
  const same = String(p.cs).toLowerCase() === r.cs.trim().toLowerCase()
  const acct = accountOfPid(hit)
  if (acct) {
    const him = isOwnAccount(acct)
      ? "It is your own account: if it is you on a new sign-in, another admin must change its sign-in on your row — you can't change your own."
      : `If it is them on a new sign-in, change the sign-in on ${p.cs}'s row — that answers this request.`
    return { pid: hit, note: `He typed ${r.cs} — ${same ? `${p.cs} already has` : `that is ${p.cs}, who already has`} an account (${acct.name}), so they can't be picked here. ${him} ${SOMEONE_ELSE}` }
  }
  return { pid: hit, note: same ? `He typed ${r.cs} — ${p.cs} is on the roster. Pick them if this is them.`
    : `He typed ${r.cs} — that is ${p.cs}. Pick them if this is them.` }
}
/* D286 reading (5), in D300's few words: a request whose callsign only an ARCHIVED man holds opens on New person,
   saying so, and names the way it is HIM — since the one door (D310, D322) an archived row edits no sign-in, so it is
   Restore first, then his sign-in on his row, with or without an account (the final code read, Fable, 27 Sep 26: it
   said "change his account's sign-in instead", a door the archived row no longer has) */
function archivedNote(r: AccessRequest): string | null {
  const held = r.cs ? archivedHolders(r.cs) : []
  if (!held.length) return null
  return `An archived man is already ${r.cs.trim()} — this makes a new person. If it is him, restore him first (▸ Archived), then give him his sign-in on his row.`
}

/* GIVE ACCESS IS ONE PIECE OF OPEN WORK, HELD BY THE PAGE (U1's eighth round — the plan
   docs/superpowers/plans/2026-11-27-msq-s2-open-work-judge.md §1.1; lifted out of Waiting, which holds no state now).
   WHAT IT WAS STARTED ON (GiveOn): the page's squadron, the squadron in view and who is looking at the press; the request
   as the form shows, fills or sends it (`req` — its id, name, callsign, initials, seat, CAT, squadron and when, as stored
   at the press; NEVER `seenBy`, which every accounts reload rebuilds, perhaps in another order — holding it closed a
   changed form at an unrelated Undo); and the mode it opened on (`mode0` — On the roster where the request's callsign
   matched the roster at the press), held, never worked out again from the roster. It keeps NO copy of the roster-match
   note, the archived note or the picker's men: those are drawn live, and a pick they have made stale is refused by the
   door in its own words — nothing wrong is written.
   WHAT HE TYPED (GiveTyped), each field with its own "he set this" mark, cleared only when the form goes; the Post in
   box he never set shows today live, worked out in its own draw (Waiting). `callsign` — the one the request asked as,
   for the note. `drawn` — was the form on his screen at the last draw (Users shown), for the note. */
type GiveOn = StartedOn & { req: string; mode0: Mode }
type GiveTyped = {
  mode: Mode; np: NewPerson; pid: string; role: AccountRole; postIn: string
  set: { mode?: true; np?: true; pid?: true; role?: true; postIn?: true }
}
type Drawn = { onScreen: boolean }
type GiveWork = { id: string; on: GiveOn; typed: GiveTyped; callsign: string; drawn: Drawn }
/* the request as the form shows, fills or sends it — never `seenBy` (above) */
const reqKey = (r: AccessRequest): string =>
  JSON.stringify({ id: r.id, name: r.name, cs: r.cs, ini: r.ini, seat: r.seat, cat: r.cat, unit: r.unit, at: r.at })
/* a fresh form from the request (Cancel discards edits); switching On the roster ↔ New person keeps what each half
   holds; New person asks the post-in date (D308), showing today until he picks one */
function giveFrom(r: AccessRequest): { on: GiveOn; typed: GiveTyped; callsign: string } {
  const mode0: Mode = rosterMatch(r) ? 'roster' : 'new'
  return {
    on: { unit: pageUnit('own'), view: pageUnit('schedule'), actor: actorNow(), req: reqKey(r), mode0 },
    typed: { mode: mode0, np: { cs: r.cs, ini: r.ini, seat: r.seat, cat: r.cat }, pid: '', role: GIVE_ROLE0, postIn: '', set: {} },
    callsign: r.cs,
  }
}
/* DOES THE FORM HOLD A CHANGE — the guard's count (ui/guard.ts, D2598) and the note's: a field he SET whose value is not
   the one it opened on; the mode against the one it opened on (`mode0`), the New person fields against the request's
   own; a date he picked always (the plan's §1.2). A Role put back to Member, a callsign typed back, is not counted. */
/* (the Role the form opens on — one home for the value giveFrom starts the form with and giveDiffers compares against:
   a typed choice set back to where it opened is no change. It decides nothing about who may give access — that is the
   doors' and state/perms.ts's — so it is no authority read, D200's scan) */
const GIVE_ROLE0: AccountRole = 'main'
/* G1-1 — GIVE ACCESS'S BOXES THAT DIFFER FROM HOW IT OPENED, one a control (his D3613 Q-B), by giveDiffers' own readings
   below: On the roster / New person, the roster pick, the role, the post-in date, and each of the new person's four boxes
   against the request's own */
const NP_BOXES = ['cs', 'ini', 'seat', 'cat'] as const
const npBoxes = (np: NewPerson, was: NewPerson): number => NP_BOXES.filter(k => String(np[k] ?? '') !== String(was[k] ?? '')).length
function giveBoxes(g: GiveWork): number {
  const t = g.typed, s = t.set
  let n = (s.mode && t.mode !== g.on.mode0 ? 1 : 0) + (s.pid && t.pid !== '' ? 1 : 0) + (s.role && t.role !== GIVE_ROLE0 ? 1 : 0) + (s.postIn ? 1 : 0)
  if (s.np) { const r = JSON.parse(g.on.req) as AccessRequest; n += npBoxes(t.np, { cs: r.cs, ini: r.ini, seat: r.seat, cat: r.cat }) }
  return n
}
/* …and how many are LOST where his own Undo or Redo closes the form (lostBoxes below, the row's), box by box: one whose value
   the request was in fact given with is no loss: the man, the role. (A new person's boxes always are: adding him is no step an
   Undo or Redo takes, so none gives the request with them.) */
function giveLost(g: GiveWork): number {
  // eslint-disable-next-line react-doctor/no-unsafe-json-parse -- the form's own copy of the request, written by reqKey as it opened, never read from a store
  const t = g.typed, s = t.set, r = JSON.parse(g.on.req) as AccessRequest, a = accountByName(r.name)
  const linked = !!a && t.mode === 'roster' && a.pid === t.pid
  return (s.mode && t.mode !== g.on.mode0 && !linked ? 1 : 0) + (s.pid && t.pid !== '' && a?.pid !== t.pid ? 1 : 0)
    + (s.role && t.role !== GIVE_ROLE0 && a?.role !== t.role ? 1 : 0) + (s.postIn ? 1 : 0)
    + (s.np ? npBoxes(t.np, { cs: r.cs, ini: r.ini, seat: r.seat, cat: r.cat }) : 0)
}
function giveDiffers(g: GiveWork): boolean {
  const t = g.typed, s = t.set
  if (s.mode && t.mode !== g.on.mode0) return true
  if (s.pid && t.pid !== '') return true
  if (s.role && t.role !== GIVE_ROLE0) return true
  if (s.postIn) return true
  if (!s.np) return false
  const r = JSON.parse(g.on.req) as AccessRequest
  return JSON.stringify(t.np) !== JSON.stringify({ cs: r.cs, ini: r.ini, seat: r.seat, cat: r.cat })
}
/* THE FORM'S PRESS ASKS FIRST (the eighth round — Give access had no such check): a started-on fact changed, or the New
   person Post in box he never set showed a day no longer today (`day`, the box's own draw's) → nothing is sent, the form
   closes, the note naming the request (his D2730 Q13 words). A request already gone is NOT judged here: the door is
   called and its own refusal stands ("That request is gone" — the press's caller). True when the press may go on.
   (Since the ninth round the note is not said here: `onClose(true)` hands the close to the page, which says it together
   with any other piece of open work no longer as it was started — the page's closeFound.) */
function giveAsked(g: GiveWork, day: string | undefined, onClose: (found?: true) => void): boolean {
  if (judgeGive(g, 'press', day) === 'ok') return true
  onClose(true)
  return false
}

/* THE WAITING LIST AND ITS ONE GIVE ACCESS FORM — drawn from what the page holds (`give`), holding no state of its own: a
   regrouping or the fold never remakes the form's work. The page judges the form on every draw (useOpenWorkJudged) and
   as it goes (useNoteAsPageGoes); its report to the guard is the page's too. */
function Waiting(p: {
  give: GiveWork | null; onTyped: (t: GiveTyped) => void; onOpen: (r: AccessRequest) => void; onClose: (found?: true) => void
  afterWrite: (write: () => void) => void
  /* (Refuse's write — a write outside the three forms, every piece of open work judged in its batch: the page's
     outsideWrite, the eleventh round; "Add a person" with them since his D2826) */
  outsideWrite: (write: () => void) => void
}) {
  /* the page's squadron's requests only, those he is an admin of (§5 — accounts.ts waitingHere) */
  const reqs = waitingHere()
  if (!reqs.length) return <p className="adm-note" id="admNoWaiting">Nobody is waiting for access.</p>
  return (
    <div className="acc-list" id="admWaiting">
      {reqs.map(r => {
        const sum = requestSummary(r)
        const g = p.give && p.give.id === r.id ? p.give : null
        return (
          <div className="acc-row req" key={r.id} data-req={r.id}>
            <div className="acc-main">
              <span className="acc-name">{r.name}</span>
              <span className="acc-sub">asked as <b>{r.cs}</b>{sum ? ` · ${sum}` : ''} · {elogWhen(r.at)}</span>
            </div>
            {!g
              ? <div className="acc-acts">
                  {/* D309 / D310: "Give access · Refuse" (were Approve · Decline) */}
                  <button className="abtn primary" data-approve={r.id} onClick={() => p.onOpen(r)}>Give access</button>
                  {/* (his request gone, the next one's Refuse, or a man's name, stands under the finger: `pressClose`'s rule. One
                      refused by the app keeps its button, and its second press is its own) */}
                  <button className="abtn" data-decline={r.id} onClick={() => {
                    p.outsideWrite(() => { done(declineRequest(r.id), `Refused ${r.name}`) })
                    if (!waitingHere().some(x => x.id === r.id)) eatSecondPress()
                  }}>Refuse</button>
                </div>
              : <GiveForm r={r} g={g} onTyped={p.onTyped} onClose={p.onClose} afterWrite={p.afterWrite} />}
          </div>
        )
      })}
    </div>
  )
}
/* ONE REQUEST'S OPEN GIVE ACCESS FORM. Every change sets its field's mark, inline. The New person Post in box shows the
   date he picked, or today live, worked out in this very draw (`day`); that day is the box's value AND the date "Add
   person and give access" sends.
   Its press's write runs through the page's afterWrite (the tenth round — opus1 F2/F3, opus2 F3 of the ninth read): the
   receipt, or the door's own words, then the note of the open row where this write left it no longer as it was opened —
   one batch, one line, so the row's note never replaces what this press said. */
function GiveForm(p: {
  r: AccessRequest; g: GiveWork; onTyped: (t: GiveTyped) => void; onClose: (found?: true) => void; afterWrite: (write: () => void) => void
}) {
  const { r, g } = p
  const a = g.typed
  const match = rosterMatch(r)
  const day = a.set.postIn ? a.postIn : effectiveToday()
  const go = () => {
    if (!giveAsked(g, a.mode === 'new' ? day : undefined, p.onClose)) return
    p.afterWrite(() => {
      const bad = a.mode === 'new' ? approveRequestNew(r.id, a.np, a.role, day) : approveRequest(r.id, a.pid, a.role)
      const who = a.mode === 'new' ? `${a.np.cs.trim()} added — ${r.name} can sign in now` : `${r.name} can sign in now`
      /* a request already gone (answered meanwhile, nothing redrawn): the door's own words stand, said by done, and the
         form goes with this press — it is drawn inside its request's row, so it cannot stay once the request is gone */
      if (done(bad, who) || !waitingHere().some(x => x.id === r.id)) p.onClose()
    })
  }
  return (
    <div className="acc-edit" data-approving={r.id}>
      <PersonChoice idp="apv" mode={a.mode} onChange={m => p.onTyped({ ...a, mode: m, set: { ...a.set, mode: true } })} />
      {a.mode === 'new'
        ? <>
            <PersonFields idp="apv" np={a.np} onChange={np => p.onTyped({ ...a, np, set: { ...a.set, np: true } })} />
            <p className="adm-note acc-note" id="apvNote">{archivedNote(r) ?? 'Filled from what he gave when he signed up — change anything before you give access.'}</p>
          </>
        : <>
            <div className="mfield"><label htmlFor="apvPid">{CALLSIGN_LABEL}</label>
              <PuckSelect id="apvPid" value={a.pid} unit={r.unit} onChange={v => p.onTyped({ ...a, pid: v, set: { ...a.set, pid: true } })} /></div>
            {match && <p className="adm-note acc-note" id="apvNote">{match.note}</p>}
          </>}
      <div className="adm-2col">
        {/* every pick in the calendar marks the date his, the day already shown included (onSelect); onChange, called
            after it for a day that differs, has nothing more to write — onSelect has written the same pick */}
        {a.mode === 'new' && <PostInField id="apvPostIn" value={day} onChange={() => {}}
          onSelect={v => p.onTyped({ ...a, postIn: v, set: { ...a.set, postIn: true } })} />}
        <div className="mfield"><label htmlFor="apvRole">Role</label>
          <RoleSelect id="apvRole" value={a.role} unit={r.unit} onChange={v => p.onTyped({ ...a, role: v, set: { ...a.set, role: true } })} /></div>
      </div>
      <div className="acc-acts">
        <button className="abtn primary" id="apvGo" onClick={go}>{a.mode === 'new' ? 'Add person and give access' : 'Give access'}</button>
        <button className="abtn" id="apvCancel" onClick={() => p.onClose()}>Cancel</button>
      </div>
    </div>
  )
}

/* "Pilot · CAT C" / "WSO · CAT B" / "Personnel" — the seat and CAT under his callsign */
function seatText(p: any): string {
  if (!p) return ''
  if (p.pers || p.seat === 'GND') return 'Personnel'
  return `${p.seat === 'FCP' ? 'Pilot' : 'WSO'}${p.q ? ` · CAT ${p.q}` : ''}`
}
/* THE TWO DOTS (D309 "green or red dot for status, account and roster"): colour is never the only sign — each dot
   carries its state in words (title, aria-label) */
function Dot(p: { kind: 'on' | 'off' | 'none'; tip: string; testid: string }) {
  return (
    <span className="od-c" title={p.tip} aria-label={p.tip} role="img" data-testid={p.testid}>
      <i className={p.kind === 'on' ? 'g' : p.kind === 'off' ? 'r' : ''} />
    </span>
  )
}
function Dots(p: { pid: string; a: Account | undefined; archived: boolean }) {
  const sin: 'on' | 'off' | 'none' = !p.a ? 'none' : p.a.on ? 'on' : 'off'
  return (
    <>
      <Dot kind={sin} testid={`dot-signin-${p.pid}`} tip={sin === 'on' ? 'Can sign in' : sin === 'off' ? 'Sign-in suspended' : 'No sign-in'} />
      <Dot kind={p.archived ? 'off' : 'on'} testid={`dot-roster-${p.pid}`} tip={p.archived ? 'Archived' : 'On the roster'} />
    </>
  )
}
/* D287 / D298 / D300: the delete's second tap names what goes — once, in few words (the approved picture 2b) */
const DELETE_GOES = 'Goes: his account, his Quals row, every day still to come. Days he flew keep his puck. Can’t be undone.'

const roleWordOf = (a: Account | undefined) => (a ? (isAdminAccount(a) ? 'Admin' : 'Member') : '')
/* the line under his callsign on his roster row — his sign-in, role, seat and CAT, a posting waiting, "you". A piece of
   its own with the editor below (React Doctor no-high-complexity-react-function, 8 Nov 26); drawn exactly as before */
function PersonSub(p: { pid: string; a: Account | undefined; person: any; roleWord: string; own: boolean }) {
  const tag = postingPendingTag(p.pid)
  /* "· also plans 149" (pictures p2a, p2b — D2303's row): the same on his own squadron's list and on 149's */
  const plans = alsoPlansOf(p.a, p.pid)
  return (
    <span className="acc-sub">
      {p.a ? <b>{p.a.name}</b> : 'no sign-in'}
      {p.roleWord && <span className="od-rw"> · {p.roleWord}</span>}
      {' · '}{seatText(p.person)}
      {plans && <span className="od-plans" data-testid={`plans-${p.pid}`}> · {plans}</span>}
      {tag && <span className="od-po" data-testid={`po-tag-${p.pid}`}>{tag}</span>}
      {p.own && <span className="acc-tag you">you</span>}
    </span>
  )
}

/* a man of another squadron on this list (found by search, or a Plan holder of it): his squadron's number, for the grey
   badge by his name (picture rB2 — the badge approved for Ranger's row on 149's list); null for the page's own */
function otherSqnOf(pid: string, R: Reads = LIVE): string | null {
  const home = R.home(pid)
  return !!home && home !== pageUnit('own') ? String(unitById(home)?.num ?? home) : null
}
/* FOREIGN HERE (his D2625, D2652 N3 e, D2655 D5; the plan §19.1 with §21.2's step-0 block): his home that day is not the
   page's squadron. Every rule of the short row hangs on this one predicate and on nothing else — what his row shows,
   what it opens to, and the judging again at its Save. */
const foreignHere = (pid: string, R: Reads = LIVE): boolean => otherSqnOf(pid, R) !== null
/* AN OPEN ROW, AS IT WAS JUDGED AT THE PRESS THAT OPENED IT (U1's fix — the Opus read's F1 and F2, the security read's A1–
   A7, chat 199; widened by its second round, the four reads of chat 205): the squadron whose page it opened on (`unit`),
   whether it opened short — another squadron's man there — or whole (`short`), HIS HOME SQUADRON THAT DAY (`home`),
   WHETHER HE WAS ARCHIVED (`arch`), and the squadron in view (`view` — what tells the signed-in person's own pick from any
   other change of the squadron in view: the one judge's step 2, below). Since the fourth round it holds THE COPY of everything
   the row shows and could write over (`shown` — below). Held by the page for every open row — the archived man's too —
   and handed WHOLE to whichever of the three editors the row draws: none of them rebuilds a part of it.
   (WHO IS LOOKING is REQUIRED at every judging since the fifth round — adminThere, below — and, since the eighth, also
   COMPARED: `actor`, the signed-in account at the press, part of what every piece of open work was started on.)
   ONE RECORD OF OPEN WORK (U1's eighth round — the plan docs/superpowers/plans/2026-11-27-msq-s2-open-work-judge.md §1):
   every piece of open work — this row, and Give access below — is held by the page with WHAT IT WAS STARTED ON
   (StartedOn: the page's squadron, the squadron in view, who is looking), a copy of the STORED facts it shows (never a
   value made from the clock) and what he typed, each field with its own "he set this" mark; and one judge reads every
   entry alike (judge, below). */
type StartedOn = {
  unit: string          // pageUnit('own') at the press that opened it — the page's squadron
  view: string          // pageUnit('schedule') at that press — the squadron in view
  actor: string | null  // who is looking: the signed-in account (a hand-made test session: null)
}
type OpenedOn = StartedOn & { short: boolean; home: string | null; arch: boolean; shown: Shown | null; access: string | null; mark: AccessMark }
/* who is looking now, as `actor` holds it */
const actorNow = (): string | null => signedInAccount()?.id ?? null
/* THE COPY — THE ONE GUARD (U1's fourth round, chat 205; his D2404 — a guard rail before another patch). Three fix rounds
   each closed another stale-row case; they were one fault: an opened row worked from what it read when it opened, and
   only some of that was judged against the store as it is now. So an opened row keeps a copy of EVERYTHING it shows and
   could write over, taken at the press that opened it and held by the page with the four facts above:
   - whether he has a sign-in and which account it is (`acct`), its sign-in name, his role as the Role box shows it — the
     master admin mark first — and whether it is switched on;
   - each other squadron's line as the row shows it (`lines`), and his callsign;
   - on an archived man's row, what its callsign box opens on too: whether a man on the roster holds his callsign
     (`taken`) and the callsign its box opens on (his own, or the next free one). NOT the post-in date since the eighth
     round: it was the clock's value, never a stored fact, and holding it made "untouched" a guess from equal dates
     (the plan's §1.3) — a box he never set shows today live, in its own draw (ArchivedEditor).
   ONE READER (shownOf) BUILDS IT AND THE EDITORS DRAW FROM IT AND FROM NOTHING ELSE OF HIS — the whole row's and the
   archived row's editors are handed the copy and read no account, no person and no line themselves, so a field one of
   them shows is in the copy by construction (ui/msq-s2-rejudge4.test.tsx §20 holds that: the names each editor may use,
   and every stored field of the man changed in turn under his open row). Compared whole with the store on every draw of
   the page, on every draw of the row's editor and at the head of every action the row takes (rowChanged): anything
   different → nothing is written, the row closes, the passing note (his D2730 Q13), once. That closes at once a sign-in
   given or taken under an open whole row (it turned "Give sign-in" into "Save" under the admin's hand, and that Save
   demoted and renamed the man another admin had just made — the fresh Opus's finding 1 of the third read); a role, a
   name or a line changed by another admin or by the signed-in admin's own Undo or Redo and then written back by the
   row's Save; and the whole row keeping the squadron lines it opened with.
   THE SHORT ROW HOLDS NO COPY (null): it follows the store on every draw, as the second round built it and two reads
   passed — his account, the line he holds and his home's number read afresh, his Save comparing the admin's pick with
   the store at that moment (ForeignEditor, below). A sign-in given under its open "No sign-in" words, and one taken
   away, are followed live too while no pick is made (msq-s2-rejudge3.test.tsx §15 pins both); what it does not follow —
   which sign-in the admin's pick was made on — is held with the pick (Typed, below), and a pick whose sign-in is no
   longer his closes the row (pickCannotGo, below — the sixth round).
   …BUT ITS SAVE COMPARES WHAT HE HELD WHEN IT OPENED (`access`, accessOf below — U6, his D3101: a Save stops with the
   note whenever another admin changed that man while the row was open, whatever else was pressed meanwhile). Following
   the store live, the short row had nothing to compare at its Save but the draw before it: where any redraw came between
   another admin's change and the Save — a fold opened ("▸ 150"), a search typed and cleared — the page carried the row to
   where he then stood (U5's R8) and its Save wrote the pick over that change, with no note (the security reader's N1 of
   U5; Pass 0's proof, now ui/msq-s2-u6-d3101.test.tsx). So the row still SHOWS the store live, as above, and only its
   Save asks whether his access is still what it was at the press that opened it.
   WHAT THE ADMIN TYPES OR PICKS IS NEVER THE COPY: "changed" always means the STORE differs from the copy. */
type Shown = {
  acct: string | null; name: string; role: RolePick; on: boolean; lines: Record<string, AccessLine>; cs: string
  taken: boolean; box: string
}
type RowKind = 'whole' | 'short' | 'arch'
/* (an archived man's row is the archived row. THE ARCHIVED FOLD HOLDS THE PAGE'S OWN SQUADRON'S MEN ONLY, BY EVERY ROAD (U3 —
   the security read of U1, finding B; his D2654 E8): the master admin's Squadron tick that once listed another
   squadron's archived men in it, Restore and Delete live, is retired; no folded group lists the archived; the search
   finds none of another squadron's. And the belt: ArchivedRow draws nothing for a man who is not the page's own — its
   editor, his callsign box, Restore and Delete never stand on another squadron's page, whatever reaches the fold) */
const kindOf = (on: { short: boolean; arch: boolean }): RowKind => (on.arch ? 'arch' : on.short ? 'short' : 'whole')
function shownOf(pid: string, kind: RowKind, R: Reads = LIVE): Shown | null {
  if (kind === 'short') return null
  const a = R.account(pid)
  const callsign = R.person(pid) ? String(R.person(pid).cs) : ''
  /* THE ROLE HIS ACCOUNT GIVES TODAY, as his row's badge reads it (roleWordOf — accounts.ts adminNow), never the stored
     role alone (the sign-in re-walk, 22 Nov 26): an admin who moved squadron is a member of the one he joined (K3, D2160)
     while his account still stores "admin", so the box opened on Admin beside a row reading MEMBER, and saving Admin
     changed nothing and said nothing. Picking Admin and saving now sends the role, and the account door records it for
     the squadron he is in today (accounts.ts updateAccount, adminRecFor). The master mark is the box's third choice
     (D2303). */
  const role = rolePickOf(a, a && R.isAdmin(a) ? 'admin' : 'main')
  const arch = kind === 'arch'
  const taken = arch && !!callsignProblem(callsign, pid)
  return {
    acct: a ? a.id : null, name: a ? a.name : '', role, on: !!a && a.on, lines: R.lines(a, pid), cs: callsign,
    taken, box: !arch ? '' : taken ? nextFreeCallsign(callsign, pid) : callsign,
  }
}
const sameShown = (x: Shown | null, y: Shown | null): boolean => JSON.stringify(x) === JSON.stringify(y)
/* THE SHORT ROW'S HOLD OF HIS ACCESS (U6, his D3101 — above): his sign-in AND ITS NAME, his role as the Role box would
   read it (the master admin mark first), whether it is switched on, and every squadron's line he holds — not only the
   page's: "another admin changed that man" is any of them; his own name, callsign and seat are not access and stay out
   (his D3168, 3 Dec 26 — his answer to D3101's open point, U6's build report §1 item 2: only his sign-in or access stops a Save on
   the short row; his callsign, name or seat alone does not). Taken at the press that
   opened the row (judgedNow) and read again only at its Save; null on the whole and the archived row, whose copy
   (`shown`) already holds all of this and is compared on every draw.
   THE SIGN-IN'S NAME IS PART OF HIS SIGN-IN (fix round 3 — Astra 1, the host's settling): it was left out, so another
   admin renaming his sign-in under the open short row let its Save write the pick with no note, or close the row
   without a word where no pick was made.
   AND A CHANGE PUT BACK IS STILL A CHANGE (fix round 3 — Astra 2, the security reader's R-1): equal values at the Save
   say nothing of what happened between, so every opened row also holds a MARK (`mark` — useraccess-model.ts
   accessMark) and asks whether any change of his access was recorded after it (accessChangedSince): the short row at
   its Save, beside this comparison; the whole and the archived row wherever they are judged (judgeRow) — their copy,
   compared on a draw, had the same hole where a change and its reversal both landed before the next draw. The mark is
   taken only where the copy is (judgedNow): a fresh opening, or the row's own write that left it open (ownWrite). */
function accessOf(pid: string): string {
  const a = accountOfPid(pid)
  return JSON.stringify({ acct: a ? a.id : null, name: a ? a.name : '', role: rolePickOf(a, a && isAdminAccount(a) ? 'admin' : 'main'), on: !!a && a.on, lines: accessLinesOf(a, pid) })
}
/* WHO IS LOOKING (the fourth round — the security reader's finding 1 and the fresh Fable's finding 1 of the third read,
   found blind by both): whether the signed-in person's ACCOUNT, as it stands in the store today, still makes him an admin
   of the squadron the row opened on — its own admin, a Plan holder of it, or a master admin. Hunter, working 149 by his
   Plan with a 149 man's row open, moved to 149 at midnight: none of the row's own facts changed — the page still 149's,
   the man still 149's own — yet the move made him a member there (K3), the Admin page went, and his row and his typing
   went with it without a word. The same when another admin makes him a member under his open row (his home does not
   change then, so this asks about his standing, never only his home). A master admin who moves stays an admin of every
   squadron and keeps his row. Read from the store, not from the session: the session still says "admin" until the app
   makes it again after the next draw (ui/App.tsx), and with nothing redrawn a press must ask the same. It decides only
   whether an open row closes — it offers no control and lets no write through (the doors judge every write themselves).
   A session with no account behind it (a hand-made test session) has no standing to lose.
   REQUIRED, NOT ONLY COMPARED — AND HIS SESSION MUST STILL STAND (the fifth round — the security reader's findings 1a and
   1b, Astra's finding 1). The fourth round asked only his LEVEL, answered "that admin" when his account was gone, and
   only compared the answer with what it was at the press. So (1a) the signed-in admin suspended, archived or deleted by
   another admin under his open row, nothing redrawn — a level does not ask whether his sign-in is on or his person
   still there — and Save, Suspend, Archive and Delete still wrote; (1b) made a member, nothing redrawn, and THEN he
   pressed a row open on the page still standing: it opened with "not that admin" as its baseline, the comparison never
   fired, and Save and Suspend wrote. Now it first asks the app's own question — does his session still stand
   (state/accounts.ts sessionLapsed: suspended, archived, deleted, his account gone, its role changed, put on another
   person; a hand-made session never lapses) — and an opened row REQUIRES the answer at every judging (rowChanged), and
   a press opens no row without it (UsersPanel's toggle). His own Logout and his own switch to the member view change
   neither answer: nobody signed in has no account to ask of, and the member view leaves his account as it was. */
const adminThere = (unit: string): boolean => {
  if (sessionLapsed()) return false
  const a = signedInAccount()
  return !a || levelIn(a.id, unit, todayIso()) === 'admin'
}
/* …and the same asked of his ACCOUNT alone, whether or not his session still stands: is the signed-in account, as stored
   today, an admin of that squadron (pressAdd's refusal of a man made a member — fix round 4). A session with no account
   behind it never lapses, so it is never asked of one. */
const adminByAccount = (unit: string): boolean => {
  const a = signedInAccount()
  return !!a && levelIn(a.id, unit, todayIso()) === 'admin'
}
/* WHAT THE JUDGE READS OF THE STORE — THE STORE AS IT IS, OR AS AN UNDO OR REDO WOULD LEAVE IT (G1-4 part (e) — the second
   Fable check's F4, F8; his D3413 137 A: the Undo asks only where its step would close the form). Not a second rule beside
   the judge: judgeRow and judgeGive themselves, every clause but byHisPick (his own pick, never a step), their reads
   handed in. LIVE reads the store; afterStep(changes) reads it with the step's images laid on, read and never written:
   the man (the roster's `people` rows), the sign-ins (their rows, read the loader's own way — accountsReadFrom), the
   squadron rows (his home, the Plan and View lines — units.ts unitRowsAfter, the commit gate's reading), the record of
   changes with the step counted after it (accessChangedSince's `step`), and who is looking — his session lapses where
   the step takes his sign-in, switches it off, changes its role or its man, or archives or deletes him (accounts.ts
   sessionNow's reasons), else his level over the rows after. Read on the store as it is, by both: the archived row's
   callsign box (whether another man holds his callsign — the whole roster), the page and the squadron in view (a step
   that moves them is the landing's, asked before this), and the requests waiting (Give access's own row is read from
   the step). */
type Reads = {
  person: (pid: string) => any
  account: (pid: string) => Account | undefined
  home: (pid: string) => string | null
  isAdmin: (a: Account | undefined) => boolean
  lines: (a: Account | undefined, pid: string) => Record<string, AccessLine>
  since: (pid: string, mark: AccessMark) => boolean
  adminOf: (unit: string) => boolean
  /* (Give access's request, by its id, as the step leaves it: undefined — the step does not touch it; null — gone) */
  request: (id: string) => unknown
  accounts: () => readonly Account[]
  live: boolean
}
const LIVE: Reads = {
  person: P, account: accountOfPid, home: pid => homeOn(pid, todayIso()), isAdmin: isAdminAccount,
  lines: (a, pid) => accessLinesOf(a, pid), since: accessChangedSince, adminOf: adminThere, request: () => undefined,
  accounts: () => ACCOUNTS_LIST, live: true,
}
function afterStep(changes: readonly StepChange[]): Reads {
  const iso = todayIso()
  const rows = unitRowsAfter(changes.map(c => ({ ...c, id: String(c.id) })))
  const people = new Map<string, unknown>(), reqs = new Map<string, unknown>()
  const acctRows = accountRowsNow()
  for (const c of changes) {
    const after = c.op === 'delete' ? null : c.after ?? null
    const id = String(c.id)
    if (c.collection === 'people') people.set(id, after)
    else if (c.collection === 'settings' && id.startsWith(ACCOUNT_PFX)) { if (after == null) acctRows.delete(id.slice(ACCOUNT_PFX.length)); else acctRows.set(id.slice(ACCOUNT_PFX.length), after) }
    else if (c.collection === 'settings' && id.startsWith(REQ_PFX)) reqs.set(id.slice(REQ_PFX.length), after)
  }
  const person = (pid: string): any => (people.has(pid) ? people.get(pid) ?? undefined : P(pid))
  const list = accountsReadFrom(acctRows, undefined, person)
  const account = (pid: string) => list.find(a => a.pid === pid)
  const isAdmin = (a: Account | undefined) => adminNow(a, iso, rows)
  const adminOf = (unit: string): boolean => {
    if (sessionLapsed()) return false
    const now = signedInAccount()
    if (!now) return true
    const a = list.find(x => x.id === now.id)
    const man = a ? person(a.pid) : undefined
    if (!a || !a.on || a.pid !== now.pid || isAdmin(a) !== isAdminAccount(now) || !man || man.archived || man.deleted) return false
    return levelBefore(levelAcct(a), unit, iso, rows) === 'admin'
  }
  return {
    person, account, home: pid => homeBefore(pid, iso, rows), isAdmin, lines: (a, pid) => accessLinesOf(a, pid, iso, rows),
    since: (pid, mark) => accessChangedSince(pid, mark, { changes }), adminOf, request: id => reqs.get(id), accounts: () => list,
    live: false,
  }
}
const judgedNow = (pid: string): OpenedOn => {
  const unit = pageUnit('own'), short = foreignHere(pid), arch = !!P(pid)?.archived
  return {
    unit, view: pageUnit('schedule'), actor: actorNow(),
    short, home: homeOn(pid, todayIso()), arch, shown: shownOf(pid, kindOf({ short, arch })),
    access: kindOf({ short, arch }) === 'short' ? accessOf(pid) : null, mark: accessMark(pid),
  }
}
/* THE SHORT ROW'S PICK AND THE LINE HE HOLDS — ONE READER FOR ITS EDITOR AND FOR THE PAGE (the fifth round): what he
   holds, read from the store as it stands, and the admin's pick, where it was made on the sign-in he holds now (Typed,
   below). The short row's editor draws from it and its Save reads it once more; the page works the row's report to the
   leave-guard out from the same answer (shortUnsaved) — so the row's "not saved" mark and the guard's count cannot
   disagree. */
function shortHeld(pid: string, unit: string, t: Typed) {
  const a = accountOfPid(pid)
  const rolePick = rolePickOf(a, a && isAdminAccount(a) ? 'admin' : 'main')
  const picked = a && t.pick && t.pick.acct === a.id ? t.pick.line : null
  return { a, rolePick, picked, line: (accessLinesOf(a, pid)[unit] ?? 'none') as AccessLine }
}
/* its change not saved: a pick made, on the sign-in he holds, that is not the line he holds now (a master admin's row has
   no line to pick) */
const shortUnsaved = (h: ReturnType<typeof shortHeld>): boolean => !!h.a && h.rolePick !== 'master' && h.picked !== null && h.picked !== h.line
/* A PICK MADE THAT CAN NO LONGER BE SENT — his sign-in gone, put on another account, or he is by now a master admin (the
   fifth round — the security reader and the fresh Fable, by reading — for the master mark; the sixth round — the fresh
   Opus 1's and 2's finding 1, Astra's finding 1, found blind by all three — for the sign-in). A master admin has full
   access and no line; a pick made on a sign-in that is no longer his is never carried onto another. The fifth round
   asked only the master mark on a draw and caught the sign-in only at Save, so a page that redrew after his sign-in went
   dropped the pick without a word — the row fell back to "No sign-in…" with Cancel alone, or to the new sign-in's line
   untouched — and one person could do it: the admin's own Undo of giving the sign-in, his Redo then bringing the pick
   back "not saved" with no press. His row did change while it was open: on every draw as at Save, the row closes — with
   the note where it was on the page, silently where he had put it away (rowChanged, below; useOpenWorkJudged). A short row
   with NO pick still follows his sign-in live, given or taken (msq-s2-rejudge3.test.tsx §15). */
const pickCannotGo = (pid: string, t: Typed | null | undefined, R: Reads = LIVE): boolean => {
  if (!t || !t.pick) return false
  const a = R.account(pid)
  return !a || a.id !== t.pick.acct || a.master === true
}
/* THE ROW CHANGED UNDER IT (his D2730 Q13): ANY of the four facts no longer holds — the page's squadron is another;
   "another squadron's man here" flipped; his home is no longer the one the row opened on (a move from one other squadron
   to another leaves him another squadron's man here, yet ends what he held of this one and whose admin to ask — the
   Fable read 3, Astra 4); he was archived or restored under it (an open row is never carried from his roster row to his
   archived row or back — the Fable read 2, the security read) — OR the signed-in person is no longer an admin of the
   squadron it opened on, his session standing (adminThere — required, never compared), OR anything in the copy differs
   from the store (shownOf, as the row opened: whole or archived), OR HE WAS DELETED (the fifth round — the security
   reader's finding 2: an archived man with NO sign-in, deleted under his open archived row, changes nothing the copy
   holds — no account to lose, his callsign as it was — so "Save name" renamed the deleted man and said so; the page's
   draw rule tests "deleted" first and closes his row with no note, a press gives the usual note and writes nothing),
   OR — the short row — the pick the admin made can no longer be sent (`t`, where the caller holds what is typed:
   pickCannotGo). Asked by the page on every draw, by each editor on every draw of its own, and at the head of every
   action an editor takes. Since the eighth round it is the row half of the one judge (below), and the squadron in view
   IS part of it: no open work outlives a change of the squadron in view (the judge's step 2). */
const rowChanged = (pid: string, on: OpenedOn, t?: Typed | null): boolean => judgeRow(pid, on, t ?? null) !== 'ok'

/* ---- THE ONE JUDGE (U1's eighth round — the plan docs/superpowers/plans/2026-11-27-msq-s2-open-work-judge.md §2) ----
   Every piece of open work — the open row, and Give access — is judged by this one rule, on every draw of the page and
   of an editor, before every press and as the page goes; each started-on fact is COMPARED, never guessed. In this order:
   1. `gone` — a row whose man is deleted (first, as since the fifth round: the note ends "Open it again.", untrue of a
      man who is gone — D1625);
   2. `pick` — the squadron in view moved by his own pick or bell tap (state/typing-hold.ts enteredByPick, which
      state/store.ts enterSquadron sets at EVERY change of the squadron in view). This is no longer the old guess: since
      every entry closes at ANY change of the squadron in view (step 3), no entry outlives one, so the flag is read only
      on the draw right after the very change that set it. The core's K4 / K5 refuse a pick or the member-view switch
      while any entry differs, so a pick closes only unchanged work. (A bell tap that enters another squadron is not
      refused today — state/belltap.ts never asks the guard — so it closes changed work too, silently: not closed here,
      the plan's §3);
   3. `changed` — a started-on fact differs (the page's squadron, the squadron in view, who is looking, or he is no
      longer that squadron's admin — adminThere, required), or the kind's stored facts differ: a row's on a draw, at a
      press and as the page goes; Give access's — its request no longer waiting, or no longer as it was — on a draw and
      as the page goes only: at a press a request already gone is the door's to say (giveAsked);
   3a. at a press that relies on what a Post in box showed (`day`): the box he never set showed a day that is no longer
      today (dayGone) — `changed`;
   4. `ok` otherwise.
   "Add a person" is judged by the same rule with one step more, `moved` — his own home moved (judgeAdd, below) — or,
   his home moved onto the very squadron the form is on and he only a member there, `joined` (his D2961). */
type Why = 'ok' | 'gone' | 'pick' | 'changed' | 'moved' | 'joined'
type At = 'draw' | 'press' | 'leaving'
type Entry = ({ kind: 'row' } & RowWork) | ({ kind: 'give' } & GiveWork) | ({ kind: 'add' } & AddWork)
const startedOnChanged = (on: StartedOn, R: Reads = LIVE): boolean =>
  pageUnit('own') !== on.unit || pageUnit('schedule') !== on.view || actorNow() !== on.actor || !R.adminOf(on.unit)
/* (over the rows as a step would leave them — never asked: a step is never his own pick) */
const byHisPick = (on: StartedOn, R: Reads = LIVE): boolean => R.live && pageUnit('schedule') !== on.view && enteredByPick()

/* "ADD A PERSON" IS THE THIRD PIECE OF OPEN WORK (his D2826, 27 Nov 26; the plan's §8; Brief 1 of
   docs/superpowers/briefs/2026-11-28-msq-s2-d2826-u2l-brief.md, the orchestrator's decisions (a)–(j) at its head). Before
   it the form kept its typing in five values of the page's own, judged by nothing: Saber's typing was carried onto 150's
   page without a word when his own move to 150 landed at midnight, and Add made the man 150's; Hunter's vanished with the
   Admin page, and nothing was said (chat 205's fixread7, opus1 F2 and F3). Now the page holds it in its one record with
   the row and Give access.
   WHAT IT WAS STARTED ON (AddOn): the three facts every entry holds, and HIS OWN HOME THAT DAY (`mine` — his D2826's words
   are true only of his own move, so only his move says them). WHAT HE TYPED (AddTyped), each field with its own "he set
   this" mark, cleared only when the entry goes (the plan's §1.2). The entry is taken at "+ Add a person"'s press, at
   Quals' "+ Add person" (useOpenRequest) — only while the form is closed: an open, typed form is kept as it is ((j)) —
   and again after an add that succeeds, the form staying open and empty for the next man.
   THE JUDGE (judgeAdd): his own pick — silent (D2825); WHO IS LOOKING changed, or his session is no longer his (stillHim,
   below — suspended, archived, deleted; his session made again as a member by his own move is still his) — `changed`,
   silent (the note is said only to the person who typed: §9); HIS HOME TODAY IS NOT `mine` — `moved`: the form
   closes with his D2826 note, for a master admin who keeps the page and an admin who loses it alike, on whatever
   squadron's page it was opened (a master admin working 149 by a pick: "…was not added to 149." — (e)) — save a move
   ONTO that very squadron: kept where he may still add there (his D2960), `joined` where it made him a member there,
   closed with his D2961 note; any other started-on fact differs — `changed`, silent (a reading: no words are ruled for
   it — (d)). (A press relying on a Post in box he never set that showed a day gone by is the press's own, pressAdd: his
   D2962 keeps the form.)
   THE NOTE (noteOwed): `moved` or `joined`, and something typed or picked (addFormDiffers) — with nothing in it the form
   goes without a word ((c), D2826 "half typed"). Not asked whether the form was on his screen: the form put out of
   sight by another Admin card also closes with the note ((g)). */
type AddOn = StartedOn & { mine: string | null }
type AddTyped = {
  name: string; np: NewPerson; role: AccountRole; postIn: string
  set: { name?: true; np?: true; role?: true; postIn?: true }
}
type AddWork = { on: AddOn; typed: AddTyped }
/* his own home today, as `mine` holds it (nobody signed in, or a person with no home: null — no move to judge) */
const mineNow = (): string | null => { const m = me(); return m ? homeOn(m, todayIso()) : null }
/* a fresh entry: the form as it opens, empty, its Post in box showing today live (never held — the plan's §1.3) */
const addFrom = (): AddWork => ({
  on: { unit: pageUnit('own'), view: pageUnit('schedule'), actor: actorNow(), mine: mineNow() },
  typed: { name: '', np: BLANK, role: 'main', postIn: '', set: {} },
})
/* HIS SESSION IS STILL HIS: it stands, or the app will make it again from the same account for the same person — his own
   move day come, an admin who moved now a member where he joined (K3, D2160; state/accounts.ts sessionNow). Suspended,
   archived, deleted, his account gone or put on another person: not his any more — no note is said then. */
const stillHim = (): boolean => {
  const n = sessionNow()
  return n === undefined || (!!n && !!SESSION && n.user === SESSION.user && n.pid === SESSION.pid)
}
/* HIS MOVE TO THE VERY SQUADRON THE FORM IS ON (his D2960, D2961 — 29 Nov 26, after D2826's FULL check: the readers' B1
   = Fable F1). D2826's words are untrue of it ("You are 150’s from today, so Bandit was not added to 150."), so his home
   now being the form's squadron is never `moved`: where he may still add there (a master admin working 150 by a pick,
   moving to 150) it falls through to the started-on facts and the admin-there check, and the form stays as typed, Add
   adding the man to that squadron (D2960); where the move made him a member there (an admin holding Plan of 149 moving to
   149 — K3) it is `joined`, closing the form with his D2961 note (D2961). D2826 stays for a move away from it. */
function judgeAdd(a: AddWork, day?: string): Why {
  if (byHisPick(a.on)) return 'pick'
  if (actorNow() !== a.on.actor || !stillHim()) return 'changed'
  const home = mineNow()
  if (a.on.mine !== null && home !== null && home !== a.on.mine) {
    if (home !== a.on.unit) return 'moved'
    if (!adminThere(a.on.unit)) return 'joined'
  }
  if (startedOnChanged(a.on)) return 'changed'
  return dayGone(a.typed, day) ? 'changed' : 'ok'
}
/* a squadron's number, for the note */
const numOf = (u: string | null): string => (u ? String(unitById(u)?.num ?? u) : '')
/* THE SENTENCE AN ENTRY'S NOTE SAYS: a row's or Give access's his D2730 Q13 words, naming the man or the request; the add
   form's his D2826 words (his D2902's with no callsign typed) — "150" his home today, "142" the squadron the form was
   opened on, the callsign as typed — or, where his home today IS the squadron the form is on (asked only when the form
   closed `joined`: a `moved` home is never the form's), his D2961 words, "149" that squadron */
const sentenceOf = (w: Entry): string => {
  if (w.kind === 'row') return changedWhileOpenWords(cs(w.pid))
  if (w.kind === 'give') return changedWhileOpenWords(w.callsign)
  const home = mineNow(), who = w.typed.np.cs.trim()
  return home === w.on.unit ? memberNotAddedWords(numOf(w.on.unit), who) : notAddedWords(numOf(home), who, numOf(w.on.unit))
}
/* (a row's stored facts are judged alike on a draw, at a press and as the page goes) */
function judgeRow(pid: string, on: OpenedOn, t: Typed | null, day?: string, R: Reads = LIVE): Why {
  if (R.person(pid)?.deleted) return 'gone'
  if (byHisPick(on, R)) return 'pick'
  if (startedOnChanged(on, R)) return 'changed'
  if (foreignHere(pid, R) !== on.short || R.home(pid) !== on.home || !!R.person(pid)?.archived !== on.arch
    || !sameShown(shownOf(pid, kindOf(on), R), on.shown) || (on.short && pickCannotGo(pid, t, R))) return 'changed'
  /* (the whole and the archived row: his access changed and put back since the copy was taken — fix round 3, accessOf's
     comment. Never asked of the short row here: it follows his access live and asks only at its Save) */
  if (!on.short && R.since(pid, on.mark)) return 'changed'
  return dayGone(t, day) ? 'changed' : 'ok'
}
function judgeGive(g: GiveWork, at: At, day?: string, R: Reads = LIVE): Why {
  if (byHisPick(g.on, R)) return 'pick'
  if (startedOnChanged(g.on, R)) return 'changed'
  if (at !== 'press') {
    const r = waitingHere().find(x => x.id === g.id)
    if (!r || reqKey(r) !== g.on.req) return 'changed'
    /* (over a step: its own image of the request — gone, or no longer as the form was opened on — and a sign-in made under
       its name, which answers it: the loader drops it then) */
    const img = R.request(g.id) as AccessRequest | null | undefined
    if (img === null || (img !== undefined && reqKey({ ...img, name: normName(img.name) }) !== g.on.req)) return 'changed'
    if (!R.live && R.accounts().some(a => a.name === normName((img ?? r).name))) return 'changed'
  }
  return dayGone(g.typed, day) ? 'changed' : 'ok'
}
/* DOES THIS STEP CLOSE THE OPEN WORK — the judge over the rows as the step would leave them (afterStep, above): handed to
   the Undo's question while the row or Give access is open (ui/guard.ts useGuardClosesAt) */
const rowClosesAt = (w: RowWork, changes: readonly StepChange[]): boolean => judgeRow(w.pid, w.on, w.typed, undefined, afterStep(changes)) !== 'ok'
const giveClosesAt = (g: GiveWork, changes: readonly StepChange[]): boolean => judgeGive(g, 'draw', undefined, afterStep(changes)) !== 'ok'
function judge(w: Entry, at: At, day?: string): Why {
  return w.kind === 'row' ? judgeRow(w.pid, w.on, w.typed, day) : w.kind === 'give' ? judgeGive(w, at, day) : judgeAdd(w, day)
}
/* IS THE NOTE OWED for an entry closed on a draw or as the page goes — one rule, said once: it closed `changed`, it was
   on his screen at the last draw (`onScreen` — for a row the page's own record of its last draw, SeenAt), and it is a
   row or a Give access that holds a change. A row says it whether or not anything was typed (his D2730 Q13 as built since
   round 1); Give access only where it holds a change (the seventh round's pin). At a press the pressed entry always says
   it, and the other piece of open work by this same rule, all in one batch (closedAtPress — the ninth round).
   "Add a person" by its own rule (his D2826 — judgeAdd, above): closed by his own move with something in it. */
const noteOwed = (w: Entry, why: Why, onScreen: boolean): boolean =>
  w.kind === 'add' ? (why === 'moved' || why === 'joined') && addFormDiffers(w)
    : why === 'changed' && onScreen && (w.kind === 'row' || giveDiffers(w))
/* the notes owed at one moment, said together — each sentence whole (sentenceOf), in order — the row, Give access, the
   add form — through the app's one note batch (ui/toast.ts toastBatch, installed at boot): the passing note is one
   element whose text each call replaces, so two calls would show only the second (Astra 3 of the plan's red team). One
   note: the same call, the same words as ever. */
function sayChanged(sentences: string[]): void {
  HOOKS.toastBatch(() => { for (const s of sentences) HOOKS.toast(s, 'warn') })
}
/* WHAT THE ADMIN HAS TYPED OR PICKED IN THE OPEN ROW — HIS, NEVER THE COPY — HELD BY THE PAGE WITH THE OPEN ROW (the fourth
   round — Astra's finding 1 of the third read). Each group of the list draws under its own parent, so a man who moves
   from one group to another has his editor made anew; what the admin had picked or typed lived inside the editor and went
   with it, without a word — Saber's unsaved View for Hunter, when his own Undo moved Hunter from under 149's heading to
   under 150's. The page holds it: started from the copy at a fresh opening, cleared at close, handed to whichever editor
   the row draws. So a regrouping alone — and a row he hid by his own search and brought back — keeps his outstanding
   choice while the row stays open.
   `pick` — the short row's: the line he picked, WITH THE SIGN-IN IT WAS PICKED ON (the one thing the short row does not
   follow live): a pick counts only while that sign-in is still the man's, so it is never carried onto a sign-in given to
   him later.
   `box`, `postIn` — THE ARCHIVED ROW'S TWO BOXES, THE PAGE'S TOO (the fifth round — the fresh Opus 1, Astra 2, the fresh
   Fable 1; the backlog's [USERS-ARCH-FOLD-DRAFT], older than this step). The fourth round left them in the archived row's
   editor ("the Archived fold is one list, never regrouped") — which missed the fold itself: shutting it, a search or a
   Filter tick that hides the row makes the editor anew, and the row came back OPEN on his old callsign and today's date,
   what the admin had typed gone without a word. Started from the copy at each fresh opening, thrown away at close, as
   the rest is.
   `set` — HIS OWN "HE SET THIS" MARK ON EACH FIELD (the eighth round, the plan's §1.2): set by his own change in the
   editor, inline, and cleared only when the entry goes — Cancel, his own finishing press, any close. No value he types
   or picks clears a mark, whatever it equals: "untouched" is never read from equal values again. A field not set shows
   the copy — for the post-in date, today live (ArchivedEditor). The short row's `pick` is its own mark (null: not set). */
type Typed = {
  name: string; role: RolePick; lines: Record<string, AccessLine>; pick: { acct: string; line: AccessLine } | null
  box: string; postIn: string
  set: { name?: true; role?: true; lines?: true; box?: true; postIn?: true }
}
const typedFrom = (s: Shown | null): Typed => ({
  name: s ? s.name : '', role: s ? s.role : 'main', lines: s ? s.lines : {}, pick: null, box: s ? s.box : '', postIn: '', set: {},
})
/* THE BELT, AT THE HEAD OF EVERY WRITE AN OPENED ROW MAKES — one for all three editors: the whole row's Save, Suspend /
   Enable, Give sign-in, Archive and Delete; the short row's Save; the archived row's Restore, "Restore as", Save name and
   Delete (both of Delete's taps, the arming one too). The page closes a row whose judgement changed when it next draws,
   but his move landing as the date rolls past its day redraws nothing, so each press asks again first: where the row
   changed under it, nothing is sent, the row closes, and the passing note says so (his D2730 Q13 — the one note, the
   existing words). True when the press may go on. (`t` — what is typed, where the row's change can hang on it: the
   short row's pick.)
   `day` — THE DAY THE ARCHIVED ROW'S POST-IN BOX SHOWED in the draw whose press this is (the eighth round, the plan's
   §2.1 step 3a): a box he never set showed a day that is no longer today — his move or the clock past midnight with
   nothing redrawn — so a press on that screen is refused whatever it writes: Restore and "Restore as" would send that
   day, and Save name and Delete keep the same check (msq-s2-rejudge4.test.tsx §19 pins both since round 4).
   THE NOTE IS THE PAGE'S TO SAY (the ninth round — Astra 1, the fresh Opus 1's and 2's F1 of the eighth read): the press
   said its note straight to the passing note and the close redrew the page, whose judging then said the OTHER piece of
   open work's note — one element, so the second replaced the first. `onClose(true)` — "closed, found changed" — hands it
   to the page, which closes every piece of open work no longer as it was started and says all their notes in one batch,
   this row's first (UsersPanel's closeFound). A deleted man's row pressed still says its note (the judge's `gone` is
   silent only on a draw and as the page goes).
   `listed` — IS HE STILL ON THE PAGE'S LIST, as the page stands at this press: his search, his ticks and his fold as they
   were drawn, the store as it is now (the tenth round — the security reader's F1 = Astra 1 of the ninth read). The draw
   closes a row whose man left the list by no act of his (useOpenWorkJudged's `left`), but the judge never asked it, so
   with nothing redrawn a press still wrote: Saber, on 149, had picked View on Hunter's short row (listed only for his
   Plan of 149) and Kestrel took the Plan — Save gave Hunter View; a Role or CAT tick no longer keeping the man let a
   whole row's Save write the same way. A page function, never a value of the man (UsersPanel's listedNow): an editor
   only asks it. Not listed → nothing is sent, the row closes, the note, as the draw would. */
function askAgain(pid: string, on: OpenedOn, onClose: (found?: true) => void, listed: (pid: string) => boolean, t?: Typed, day?: string): boolean {
  if (judgeRow(pid, on, t ?? null, day) === 'ok' && listed(pid)) return true
  onClose(true)
  return false
}
/* a press that sends, or stands on, the day a box showed: the box he never set showed a day that is no longer today */
const dayGone = (t: { set: { postIn?: true } } | null | undefined, day: string | undefined): boolean =>
  day !== undefined && !t?.set.postIn && day !== effectiveToday()
/* AN EDITOR JUDGES ITSELF ON ITS OWN DRAWS TOO (Astra 2): typing in an opened row redraws its editor alone — a draw the
   page does not judge — so after his move landed with nothing redrawn, the first key drew the whole editor again for a man
   by then another squadron's. Each editor asks on every draw; where the row changed it draws nothing (the caller returns
   null on `true`) and, once that draw is committed and before it is painted, asks the page to draw again — the page's own
   judging then closes the row and raises the note by its one rule (useOpenWorkJudged). So the note has one home: never
   twice with the page's own, and once where a draw runs twice (React's strict mode — asking the page twice draws it
   twice, and the second finds the row already closed). */
function useJudgedOnDraw(pid: string, on: OpenedOn, onStale: () => void, t?: Typed): boolean {
  const stale = rowChanged(pid, on, t)
  useLayoutEffect(() => { if (stale) onStale() }, [stale, onStale])
  return stale
}

/* THE SHORT ROW'S SECOND LINE — seat and CAT, his role in words, what he already holds of the page's squadron, "you" on
   the signed-in admin's own (ui/useraccess-model.ts shortRoleOf, holdsHereOf). No sign-in name, no posting tag, no held
   note: those are his own squadron's (D2625 — only what identifies him and this squadron's line) — save one: IN HIS
   SQUADRON'S FOLD (`inFold`) A MAN ARRIVING OR LEAVING CARRIES THE TAG HIS OWN SQUADRON'S PAGE DRAWS FOR HIM under
   Incoming or Outgoing — "posting in 14 Dec", "posting out 4 Jan · Overseas Sqn" (his D3128, 3 Dec 26 — card 72's A: the
   fold's heading counts as of today, leaving the arriving man out until his post-in date, so his row says why; and his
   D3166, 3 Dec 26 — card 84's A: the fold, opened, is laid out as that page is, each man under Outgoing wearing the tag
   that page draws). The very tag (PersonSub, through the one posting reader): its class, words and test id. */
function ShortSub(p: { pid: string; a: Account | undefined; person: any; unit: string; own: boolean; inFold: boolean }) {
  const role = shortRoleOf(p.a)
  const holds = holdsHereOf(p.a, p.unit)
  const plans = !!holds && holds.startsWith('also plans')
  const moving = p.inFold && postingAheadOf(p.pid) ? postingPendingTag(p.pid) : null
  /* (`od-ssub` — the short row's own line: his role in words at every width, each piece one space from the last —
     postout.css; fix round 1, walker D's F1 and L3) */
  return (
    <span className="acc-sub od-ssub">
      {seatText(p.person)}
      {role && <span className="od-rw"> · {role}</span>}
      {holds && <span className="od-plans" data-testid={`${plans ? 'plans' : 'views'}-${p.pid}`}> · {holds}</span>}
      {moving && <span className="od-po" data-testid={`po-tag-${p.pid}`}>{moving}</span>}
      {p.own && <span className="acc-tag you">you</span>}
    </span>
  )
}

/* THE SHORT ROW, OPENED — ONE LINE, THE PAGE'S SQUADRON'S, WITH SAVE AND CANCEL, AND NOTHING ELSE (D2625, D2655 D5): no
   sign-in box, no Role box, no other squadron's line, no Suspend, Archive or Delete — not greyed, not drawn. A man with no
   sign-in opens to words in place of the line, and Cancel alone (none of the whole row's give-a-sign-in branch).
   ITS OWN SAVE — WHAT KEEPS THE REST SAFE, NOT THE HIDING (Astra 2 of the plan's third read): it sends this squadron's
   line and nothing else — never the sign-in name, the role, the master mark or another squadron's line — and never goes
   through the whole row's accessWant / rename path. The whole row captures his name and role when it opens, so an Undo of
   a rename under it would be sent again with the line.
   JUDGED AGAIN ON EVERY DRAW AND AT ITS SAVE, AS EVERY OPENED ROW IS (U1's two fix rounds — rowChanged, above): the page
   closes it the moment the judgement it opened on no longer holds; its own draws ask too (useJudgedOnDraw); and its Save
   asks once more first (askAgain) — where the row changed, nothing is sent, the row closes, and the passing note says so
   (his D2730 Q13). The judgement is held by the page (UsersPanel's editOn) from the press that opened it and handed
   whole (`on`).
   IT SHOWS THE LINE HE HOLDS TODAY, AND HOLDS ONLY WHAT THE ADMIN PICKED (the Fable read 4, the Opus read 2 — it held his
   line from the press that opened it, so another admin's change of it, or the admin's own Undo, left the open row showing
   a line he no longer held beside its own second line saying the opposite, and its Save, comparing with the old line,
   sent nothing and said nothing): his account, his line and his home squadron's number are read afresh on every draw, so
   an untouched row always shows today's; `picked` is the admin's own choice, null until he makes one. Its change not
   saved is marked on the row (`data-unsaved`): picked, and not the line he holds now — and that very test is the row's
   report to the leave-guard, worked out by the page as the whole row's and the archived row's are (shortUnsaved, above;
   UsersPanel's useRowReports — the fifth round: the short row reported nothing). Save reads the line he holds once more
   (a press with nothing redrawn) and sends only a pick that differs from it. The row stays open across such a change —
   he is still another squadron's man on the same page — never closed for it, WHILE HE STAYS ON THE PAGE'S LIST: a Plan
   holder listed only for his Plan leaves the list when it goes, and the page then closes the row with the note
   (useOpenWorkJudged — the third round, the Fable read 3).
   A PICK PUT BACK BY HAND IS LET GO (the third round — the security read 1): a press of the very line he holds was kept as
   a pick, so View pressed and then None pressed again left a row reading as untouched yet holding "None"; when another
   admin then gave him View, the row turned, with no press, into a change back to None, and its Save undid the other
   admin's act — at worst gave back a Plan lowered on purpose. Pressing the line the row shows him holding lets the pick
   go, so the row is the untouched row it reads as.
   THE PICK IS HELD BY THE PAGE, WITH THE SIGN-IN IT WAS MADE ON (the fourth round — Astra's finding 1; Typed, above): it
   was this editor's own, so a regrouping of the list, which makes the editor anew, dropped it without a word. And it
   counts only while that sign-in is still his: where his sign-in was put on another man and he was later given a new
   one, the row shows the new sign-in's line untouched.
   A PICK THAT CAN NO LONGER BE SENT IS NEVER DROPPED WITHOUT A WORD (the fifth round — the security reader and the fresh
   Fable, by reading): a pick made, then the man made a master admin by another admin — or his sign-in put on another
   man — and Save closed the row with nothing sent and nothing said. Made a master admin, or his sign-in gone or put on
   another account, the row counts as changed: it closes with the note on the draw where a draw comes, and at Save where
   none does (rowChanged's pickCannotGo — the sixth round brought the sign-in into the draw; before it a draw fell back to
   "No sign-in…", the pick gone without a word). With no pick made, his sign-in given or taken is followed live, as the
   third round built and pinned it.
   A PICK MADE EQUAL TO HIS LINE BY ANY ROUTE IS LET GO (the sixth round — the fresh Opus 1's finding 2): another admin's
   change that makes the line he holds equal to the pick left the row reading untouched yet still holding it, and when
   that admin later changed the line again the row turned, with no press, into a change — its Save undoing his latest
   act, the very shape the hand put-back above closes. The page lets the pick go on the draw that finds it equal
   (useOpenWorkJudged), as the press here lets go a pick put back by hand. */
function ForeignEditor(p: {
  pid: string; on: OpenedOn; typed: Typed; onTyped: (t: Typed) => void; onClose: (found?: true) => void; onStale: () => void
  listed: (pid: string) => boolean; afterWrite: (write: () => void) => void
}) {
  const stale = useJudgedOnDraw(p.pid, p.on, p.onStale, p.typed)
  const unit = p.on.unit
  /* "EDIT ON 142 →" — his squadron to pick, where it is the signed-in person's to act on, read afresh on every draw
     (editOnHome, below), never kept in the copy */
  const jumpTo = editOnHome(p.pid, p.on)
  /* what he holds, read from the store as it stands — on every draw, and once more at Save — and the admin's pick, where
     it was made on the sign-in he holds now (shortHeld, above) */
  const { a, rolePick, picked, line: lineNow } = shortHeld(p.pid, unit, p.typed)
  const line = picked ?? lineNow
  const unsaved = shortUnsaved({ a, rolePick, picked, line: lineNow })
  const save = () => {
    if (!askAgain(p.pid, p.on, p.onClose, p.listed, p.typed)) return
    /* (HIS ACCESS CHANGED SINCE THE ROW OPENED — by another admin, or the admin's own Undo — whatever was pressed between:
       nothing is sent, the row closes, and the page says the one note, as askAgain's refusal does — his D3101. Asked of
       every Save, a pick made or not: "nothing was saved" is true either way. What he holds now compared with what he
       held then, AND whether any change of it was recorded between — one put back since is still a change: fix round 3.) */
    if (accessOf(p.pid) !== p.on.access || accessChangedSince(p.pid, p.on.mark)) return p.onClose(true)
    const held = shortHeld(p.pid, unit, p.typed)
    /* (a pick made that is no longer on the sign-in he holds: his row changed while it was open) */
    if (p.typed.pick && held.picked === null) return p.onClose(true)
    if (!held.a || held.rolePick === 'master' || held.picked === null || held.picked === held.line) return p.onClose()
    const to = held.a.id, line = held.picked
    /* (the write and the other piece of open work judged with it, its note after this receipt — the page's afterWrite) */
    p.afterWrite(() => { if (done(saveAccess(to, { grants: { [unit]: line } }), 'Saved')) p.onClose() })
  }
  if (stale) return null
  return (
    /* (the man, never his account — U3, decision 2: no account id in another squadron's man's markup, PersonRow) */
    <div className="acc-edit" data-editing={p.pid} data-short="1" {...(unsaved ? { 'data-unsaved': 'true' } : {})}>
      {a
        ? <SquadronLines pid={p.pid} hasSignIn rolePick={rolePick} only={unit} now={{ [unit]: lineNow }} pick={{ [unit]: line }}
            onPick={(u, v) => {
              if (u !== unit) return
              /* THE PRESS IS JUDGED FIRST, AND COMPARED WITH THE LINE HE HOLDS AT THE PRESS (the ninth round — Astra 2 of
                 the eighth read): it compared with the line of the last draw, so where another admin had changed his line
                 with nothing redrawn — Saber took Ranger's View of 149 after Kestrel picked None — Kestrel's press of View
                 read as a put-back, the pick was let go, the row showed None and Save sent nothing: his deliberate View
                 dropped without a word. So: the row judged first, the pick held with it (where it changed under him the
                 page is asked to draw again, and its judging closes the row and says so); then the line he holds read
                 afresh, from the store; the pick let go only where the line pressed IS that fresh line, on the very
                 sign-in the screen showed (the hand put-back, round 3's security read); otherwise his choice is kept.
                 The pick is always made on the sign-in the screen showed (`a`), never on one read afresh: where his
                 sign-in was put on another man and he was given a new one with nothing redrawn, a press made on the old
                 screen must land on neither (the sixth read's security pin S1) — the pick made on a sign-in no longer
                 his closes the row with the note on the draw this press causes (pickCannotGo). (A pick the store has
                 since made equal is still let go on the next draw — pickNowHeld.)
                 STILL LISTED, AND NEVER A MASTER ADMIN'S PUT-BACK (the tenth round): a man who left the page's list
                 by another admin's change, nothing redrawn, is not picked for — the page is asked to draw again, and
                 its judging closes the row with the note (`left` — the security reader's F1); and a man made a master
                 admin unseen holds no line, yet the store reads 'none' for him, so a press of None was taken for a
                 put-back and let go without a word (opus2 F2 of the ninth read): his pick is held, and the draw it
                 causes closes the row with the note (pickCannotGo).
                 REFUSED BY THE LIST AT THE PRESS, THE ONE PATH OF A REFUSED PRESS (U5's Pass B1 — the orchestrator's read
                 of 1 Dec 26, his answer D5's one rule): a man no longer where the screen shows him — off the list, or his
                 standing in "From other squadrons" changed unseen (R8a) — is refused as askAgain refuses a Save: the row
                 closes, nothing written, the note, the other open work judged in the same batch (closeFound). Before, it
                 asked the page to draw again; where the draw still showed his row — carried to where he now stands (R8) —
                 the judge kept it open and the press was dropped without a word (§62's proof 2 under R8a). */
              if (rowChanged(p.pid, p.on, p.typed)) { p.onStale(); return }
              if (!p.listed(p.pid)) { p.onClose(true); return }
              const fresh = shortHeld(p.pid, unit, p.typed)
              const putBack = !!fresh.a && fresh.a.id === a.id && fresh.rolePick !== 'master' && v === fresh.line
              p.onTyped({ ...p.typed, pick: putBack ? null : { acct: a.id, line: v } })
            }} />
        : <p className="adm-note acc-note" id="accEdNoSignIn">{noSignInWords(otherSqnOf(p.pid) ?? '')}</p>}
      <div className="acc-acts">
        {a && <button className="abtn primary" id="accEdSave" onClick={save}>Save</button>}
        <button className="abtn" id="accEdCancel" onClick={() => p.onClose()}>Cancel</button>
        {/* right of Save · Cancel in the one row, the roles fold's link look (drawn u6-*-edit); on a phone it wraps to a
            line of its own only where it does not fit (the row's own wrap) */}
        {jumpTo && <button type="button" className="acc-jump" id="accEdEditOn" onClick={() => editOnPress(p)}>{`Edit on ${numOf(jumpTo)} →`}</button>}
      </div>
    </div>
  )
}
/* "EDIT ON 142 →" (S2's step U3 — his D2652 N5, D2654 E8; the brief's R7 and the orchestrator's decisions 5, 6, 12, 13):
   on another squadron's man's opened short row, a way to change the rest of his row — on his own squadron's page.
   WHO SEES IT: whoever may act as an admin of his home squadron that day — its own admins, a Plan holder of it, a master
   admin (adminOfUnit, read afresh on every draw) — while the man is still that squadron's own; never Kestrel (149's own
   admin) on Ranger's (142's member) row. Shown on a row with no sign-in too, beside Cancel (decision 5). */
/* (THE MAN HIMSELF STILL THERE — G1-fix9 item 1, Astra's read of fix round 8, finding 1: a current person record, not
   deleted, not a special one — a deleted man keeps his home history, so his home alone still answered true, and Discard
   dropped the typed form for 142's page, where he has no row. An archived man is not turned away here: his row is still
   one to open) */
const mayEditOn = (pid: string, home: string): boolean => {
  const man = P(pid)
  return !!man && !man.deleted && !man.special && adminOfUnit(home) && homeOn(pid, todayIso()) === home
}
const editOnHome = (pid: string, on: OpenedOn): string | null =>
  on.home && on.home !== on.unit && mayEditOn(pid, on.home) ? on.home : null
/* THE PRESS, in this order:
   1. the row judged first, as its Save is (askAgain): a row that changed while it was open — his move landed with
      nothing redrawn — picks nothing, closes, and says his D2730 Q13 note;
   2. the destination judged again at the press (decision 13 — Astra 6): no longer an admin of his home squadron, or the
      man no longer its own, and nothing is picked — the page drawn again, so the link goes; nothing said, no new words
      being written for it (decision 13; D1625);
   3. the pick's own door (state/pick.ts pickSquadron — K4), with no `from`: what it refuses changes nothing, its
      "Blocked:" note where the door puts it (decision 6); after a wait (a card, a save, the Tracker's question) the pick
      judges the target again itself and stops before anything closes (the `still` below — G1-fix8 item 1);
   4. once it has landed — the squadron picked in view — the destination judged once more (decision 13: a right lowered
      while the door waited opens no whole row); then the app's one landing road, Admin → Users at his row, opened whole
      and ringed, the Filter's ticks and the search let go (`open` — decisions 6 and 12). A pick refused, or a Stay to
      the Tracker's question, leaves the squadron as it was, so nothing opens. */
function editOnPress(p: { pid: string; on: OpenedOn; typed: Typed; onClose: (found?: true) => void; listed: (pid: string) => boolean }): void {
  if (!askAgain(p.pid, p.on, p.onClose, p.listed, p.typed)) return
  const home = p.on.home
  if (!home || !mayEditOn(p.pid, home)) { notify(); return }
  /* (its second press lands on nothing of the page it brought: `pressClose`'s rule) */
  const landed = () => { if (UNIT === home && mayEditOn(p.pid, home)) { eatSecondPress(); openAdminUsers({ person: p.pid, open: true }) } }
  /* THE TARGET, CAPTURED AT THE PRESS AND HANDED TO THE PICK (G1-fix8 item 1 — Astra's read of fix round 7, finding 2): the
     same person signed in, the man still his home squadron's own, the admin still its admin — judged by the pick after
     every wait ("Discard what you typed?", a save, the Tracker's question) and before anything closes. Gone: nothing is
     closed or picked, and the page is drawn again, so its own judging closes his row and says its one note (his D2730
     Q13 — never a second note from here) */
  const who = me()
  const r = pickSquadron(home, { still: () => me() === who && mayEditOn(p.pid, home), gone: () => notify() })
  if (r) void r.then(landed)
  else landed()
}
/* THE ROW'S ONE SAVE (D2303): the role, the master mark and every squadron's line changed, as saveAccess takes them —
   Master admin picked, the lines are not sent (the door drops his rights with the mark, R-O10); null, nothing changed */
/* (`pickNow` — his role as the copy holds it, the master mark first: "master" there is the mark on his account) */
function accessWant(role: RolePick, pickNow: RolePick, lines: Record<string, AccessLine>, linesNow: Record<string, AccessLine>): AccessSave | null {
  const want: AccessSave = {}
  if (role !== pickNow) {
    if (role === 'master') { want.role = 'admin'; want.master = true }
    else { want.role = role; if (pickNow === 'master') want.master = false }
  }
  const changed = Object.keys(lines).filter(u => lines[u] !== linesNow[u])
  if (role !== 'master' && changed.length) want.grants = Object.fromEntries(changed.map(u => [u, lines[u]!]))
  return want.role !== undefined || want.master !== undefined || want.grants ? want : null
}
/* WHAT OF HIS ROW IS THE SIGNED-IN ADMIN'S TO CHANGE (D2191, R3, 5b — picture rB2): his sign-in, role, Suspend, Archive and
   Delete are an admin of his own squadron's (a man found by search, or a Plan holder from another squadron, shows only the
   lines of squadrons the admin may give access to live); a master admin's role a master admin's alone (setMaster).
   These are the SIGNED-IN admin's rights, read afresh on every draw and judged again by the doors at every write — never
   a fact of the man, so no part of the copy (`role` — his role as the COPY holds it, the master mark first: `s.role`).
   `adminOff` (U2, his D2730 Q8, D2806): his home that day — the squadron whose admin he would be — where "Admin" is
   greyed in his Role box, with its one grey line, because the signed-in person may not make an admin of it
   (state/accounts.ts mayGivePlanNow, the doors' own reader); else null. Judged on the copy's role, never on what is
   picked: a man already an admin ('admin' or 'master') is never greyed, so Member picked on an admin's row can be put
   back to Admin before Save. Not asked where the whole box is greyed (roleLocked) — one reason at a time — nor for a man
   with no home known: there is no squadron to name, and the door refuses that press in its own words. His home is one
   of the four judged facts of the open row (OpenedOn's `home`), so while the row stands this is that very squadron.
   `nameOff` (his D2998, 28 Nov 26): his home that day where his SIGN-IN box is greyed, with its one grey line — the
   man an admin of it by the copy's role (as the row opened, like the Role box: Member picked keeps it greyed), and the
   signed-in person one who may not make an admin of it (mayGivePlanNow, the very reader the doors ask: changing that
   sign-in hands his admin seat to another, state/accounts.ts makeAdminOfStep); else null. A master admin's row keeps
   its own rules, and a row greyed whole (`rest`) shows one reason, its own. */
function rowLocks(pid: string, role: RolePick): { rest: boolean; roleLocked: boolean; adminOff: string | null; nameOff: string | null } {
  const home = homeOn(pid, todayIso())
  const rest = !home || adminOfUnit(home)
  const roleLocked = !rest || (role === 'master' && !actorIsMaster())
  const adminOff = !roleLocked && home && role !== 'admin' && role !== 'master' && !mayGivePlanNow(home) ? home : null
  const nameOff = rest && home && role === 'admin' && !mayGivePlanNow(home) ? home : null
  return { rest, roleLocked, adminOff, nameOff }
}

/* ONE ROW PER PERSON ON THE ROSTER (D309, D310). Tap it for his sign-in, his role and his state's buttons — never your
   own row (another admin changes it). A whole row with an account keeps `data-acct` (the account's id) beside
   `data-person`; ANOTHER SQUADRON'S MAN'S SHORT ROW DOES NOT (U3, the brief's decision 2 — the security read's
   [MSQ-S2-U1-READS-LEFT] (c): with every squadron's live men one tap away in their groups, every sign-in's account id —
   the seeded ones spell sign-in names — stood in 149's page, which his row there hides, D2625).
   `bare` — drawn inside another squadron's folded group: no grey number by his name (his D2652 N4 — the group's heading
   names his squadron). */
/* (`listed`, `afterWrite` — the page's own two functions, handed on to the editor: is he still on the page's list at a
   press (askAgain), and run a write with the other piece of open work judged in its batch (UsersPanel's afterWrite)) */
// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- one man's row, whole or short, drawn from one copy of open work and its locks; split, a part could read a field the copy does not hold and an open row stay open on stale facts (msq-s2-rejudge4 §20 pins what it may read); the per-squadron edit-rights branching; the split filed for the tidiness audit before the database step ([USERS-PANEL-SPLIT], D486)
function PersonRow(p: {
  pid: string; open: boolean; openOn?: OpenedOn | null; typed?: Typed | null; onTyped: (t: Typed) => void
  ringed?: boolean; onToggle: () => void; onClose: (found?: true) => void; onStale: () => void
  listed: (pid: string) => boolean; afterWrite: (write: () => void) => void; bare?: boolean
}) {
  const person = P(p.pid)
  const a = accountOfPid(p.pid)
  const own = (a && isOwnAccount(a)) || (me() != null && p.pid === me())
  const callsign = cs(p.pid)
  /* his posting out has come and is waiting — why (the last admin; a stored week), on his row, his own included */
  const held = postingHeldNote(p.pid)
  const roleWord = roleWordOf(a)
  const other = otherSqnOf(p.pid)
  /* ANOTHER SQUADRON'S MAN HERE: the short row (ForeignEditor, above). An OPENED row is drawn as it was judged at the
     press that opened it, held by the page with the squadron it opened on (`openOn` — UsersPanel's editOn; held there,
     not here, because a pick can draw this row afresh in another group). The page judges it again on every draw and
     closes it the moment that judgement changes (UsersPanel's useOpenWorkJudged — U1's fix, the two reads of chat 199), so
     an open row is never swapped for the other kind and never carried onto another squadron's page; its editor judges
     itself on its own draws too (useJudgedOnDraw — the second round, chat 205). A closed row reads it afresh on every
     draw. */
  const openOn = p.open ? p.openOn ?? null : null
  const short = p.open ? !!openOn?.short : foreignHere(p.pid)
  return (
    <div className={'acc-row od-row' + (p.open ? ' od-row-on' : '') + (p.ringed ? ' acc-ring' : '')} data-person={p.pid} {...(a && !short ? { 'data-acct': a.id } : {})}
      style={p.open ? AT_CORNER : undefined}>
      {p.open && <Corner />}
      <button className="acc-main acc-tap" disabled={!!own} onClick={p.onToggle}
        title={own ? 'Your own account — another admin can change it' : `Change ${callsign}`}>
        <span className="acc-name">{callsign}{other && !p.bare && <span className="acc-sqn" data-testid={`sqn-${p.pid}`}>{other}</span>}</span>
        {short
          ? <ShortSub pid={p.pid} a={a} person={person} unit={openOn?.unit ?? pageUnit('own')} own={!!own} inFold={!!p.bare} />
          : <PersonSub pid={p.pid} a={a} person={person} roleWord={roleWord} own={!!own} />}
      </button>
      {/* (no dots and no role badge on the short row — D2654 E9g, D2655 D5) */}
      {!short && <Dots pid={p.pid} a={a} archived={false} />}
      {!short && <span className="od-rc">{a && <span className={'ub ' + a.role}>{roleWord}</span>}</span>}
      {!short && held && <span className="acc-held" data-testid={`acc-held-${a ? a.id : p.pid}`}>{held}</span>}
      {/* (never PersonEditor for another squadron's man here, by any route: the page closes a row whose judgement changed
          before it is drawn again, the second term holds it for this row's own draw, and the editor judges itself on a
          draw of its own, which neither the page nor this row sees) */}
      {p.open && !own && openOn && p.typed && (openOn.short
        ? <ForeignEditor pid={p.pid} on={openOn} typed={p.typed} onTyped={p.onTyped} onClose={p.onClose} onStale={p.onStale}
            listed={p.listed} afterWrite={p.afterWrite} />
        : !foreignHere(p.pid) && openOn.shown && <PersonEditor pid={p.pid} on={openOn} s={openOn.shown} typed={p.typed} onTyped={p.onTyped}
            onClose={p.onClose} onStale={p.onStale} listed={p.listed} afterWrite={p.afterWrite} />)}
    </div>
  )
}

/* HIS OPEN ROW'S EDITOR — his sign-in, his role and his state's buttons. A piece of its own (React Doctor
   no-high-complexity-react-function, 8 Nov 26).
   IT READS THE MAN ONLY THROUGH THE COPY (`s` — the page's, taken at the press that opened the row: shownOf). His account,
   his sign-in name, his role, whether it is switched on, every squadron's line and his callsign come from it and from
   nowhere else, and every write names his account by it. The row is judged against the store before every draw and at
   the head of every action (rowChanged), so while it stands the copy IS the store — and the moment they differ the row
   closes, with nothing written. No reader of his account or his person belongs in this function: a value it needs is
   added to the copy. msq-s2-rejudge4.test.tsx §20 holds what a test of the file can: the names this function may use
   (a reader called by name in it fails), the props it is handed and reads (a value of the man handed in as a new prop
   fails), and the names its parts rowLocks, SquadronLines and lineState may use — its own comment says what that still
   does not prove.
   WHAT IS TYPED OR PICKED — the sign-in box, the Role box, the lines — is the admin's, held by the page with the open row
   (`typed`, started from the copy at each fresh opening), so the list regrouping under it never drops it. */
/* HAS THE ADMIN TYPED OR PICKED ANYTHING IN THE WHOLE ROW — the sign-in, the Role, a squadron's line: what is typed (the
   page's) against the copy the row opened on, never a second read of the man. The whole row's part of the open row's
   report to the leave-guard, which the page works out (rowWork, below — the fifth round moved the report out of the
   editor: a row he hid by his own search kept its typing, the page's, yet stopped counting when its editor went). */
/* (since the eighth round a field counts only where HE SET it — its mark — and its value is not the copy's: a value put
   back by hand is not counted, and equality never makes a mark — the plan's §1.2) */
const typedDiffers = (t: Typed, s: Shown): boolean =>
  (!!t.set.name && t.name !== s.name) || (!!t.set.role && t.role !== s.role)
  || (!!t.set.lines && JSON.stringify(t.lines) !== JSON.stringify(s.lines))
/* …AND IN THE ARCHIVED ROW'S TWO BOXES — the callsign read TRIMMED, as every other reading of it is (the fresh Fable's
   finding 5: a callsign typed with a space after it still counted after Save name had saved it) */
/* (the post-in date: his mark alone — a date he picked always counts, even the day the box opened on: the copy holds no
   date to compare with, the plan's §1.2) */
const boxesDiffer = (t: Typed, s: Shown): boolean => (!!t.set.box && t.box.trim() !== s.box) || !!t.set.postIn
/* THE OPEN ROW'S REPORT TO THE LEAVE-GUARD, FROM WHAT THE PAGE HOLDS (the fifth round — the fresh Opus 2 and 3, the fresh
   Fable 4, the security reader's note; agreed with the core's chat 204, whose guard it is): the open row, its copy and
   what is typed in it — never from an editor, which is drawn only while the row is on the list. So a row hidden by his
   own search, a Filter tick or the shut Archived fold still counts (the guard's doors do not need the row on screen),
   and the short row counts too. Which report: a man's roster row, whole or short ('user'), or an archived man's
   ('arch'); null — nothing open, or nothing typed that differs:
   - a WHOLE row: what is typed differs from its copy (typedDiffers);
   - a SHORT row: the pick differs from the line he holds now — the very test that marks it "not saved" (shortUnsaved);
   - an ARCHIVED row: its two boxes differ from its copy (boxesDiffer). */
/* G1-1 — HOW MANY OF THE OPEN ROW'S BOXES DIFFER FROM ITS COPY (his D3349, D3613 Q-B: one control one box, counted while it
   differs from how the row opened; typed and put back, not counted — ui/guard.ts useGuardCount). The same three readings
   as rowWork below, box by box: a whole row's sign-in, its role and each other squadron's access line (a line is one
   control); a short row's pick; an archived row's callsign and its post-in date (a date he picked always counts, as
   boxesDiffer says) */
const linesBoxes = (a: Record<string, AccessLine>, b: Record<string, AccessLine>): number =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(u => JSON.stringify(a[u] ?? null) !== JSON.stringify(b[u] ?? null)).length
function rowBoxes(pid: string, on: OpenedOn, t: Typed): number {
  const kind = kindOf(on)
  if (kind === 'short') return shortUnsaved(shortHeld(pid, on.unit, t)) ? 1 : 0
  const s = on.shown
  if (!s) return 0
  if (kind === 'arch') return (t.set.box && t.box.trim() !== s.box ? 1 : 0) + (t.set.postIn ? 1 : 0)
  return (t.set.name && t.name !== s.name ? 1 : 0) + (t.set.role && t.role !== s.role ? 1 : 0)
    + (t.set.lines ? linesBoxes(t.lines, s.lines) : 0)
}
/* …AND HOW MANY OF THEM ARE LOST where his own Undo or Redo closes the row: a box whose value is the very one that stands now
   is no loss (the short check, 27 Dec 26: Member picked, and the Undo made him a member). A line he never touched is not his. */
function lostBoxes(pid: string, on: OpenedOn, t: Typed): number {
  const was = on.shown, now = judgedNow(pid).shown
  /* (a short row's pick, its sign-in gone with the Undo too) */
  if (kindOf(on) === 'short') { const h = shortHeld(pid, on.unit, t); return t.pick && !(h.picked !== null && h.picked === h.line) ? 1 : 0 }
  /* (an archived row: the Undo or Redo of his "Save name" lands here, at his row, and closes it, so a name typed that is the one it brings
     back is no loss either: his callsign, never the box's own offer, "Ranger 2", where that is taken. A post-in date he picked is, whatever it is) */
  if (kindOf(on) === 'arch' && was && now) return (t.set.box && ![was.box, now.cs].includes(t.box.trim()) ? 1 : 0) + (t.set.postIn ? 1 : 0)
  if (kindOf(on) !== 'whole' || !was || !now) return rowBoxes(pid, on, t)
  const line = (l: Record<string, AccessLine>, u: string) => JSON.stringify(l[u] ?? null)
  const units = t.set.lines ? [...new Set([...Object.keys(t.lines), ...Object.keys(was.lines)])] : []
  /* (the name as Save keeps it: capitals and spaces round it are no other name) */
  const name = normName(t.name)
  return (t.set.name && name !== was.name && name !== now.name ? 1 : 0) + (t.set.role && t.role !== was.role && t.role !== now.role ? 1 : 0)
    + units.filter(u => line(t.lines, u) !== line(was.lines, u) && line(t.lines, u) !== line(now.lines, u)).length
}
function rowWork(pid: string | null, on: OpenedOn | null, t: Typed | null): 'user' | 'arch' | null {
  if (!pid || !on || !t) return null
  const kind = kindOf(on)
  if (kind === 'short') return shortUnsaved(shortHeld(pid, on.unit, t)) ? 'user' : null
  if (!on.shown) return null
  if (kind === 'arch') return boxesDiffer(t, on.shown) ? 'arch' : null
  return typedDiffers(t, on.shown) ? 'user' : null
}
/* (the two reports as the guard's rows name them — `userrow` a man's roster row, whole or short, `archrow` an archived
   man's; each counts while it is so and leaves with the page. Step KR-1b (his D2825 — the KR plan §3's table, §10): while
   the row is OPEN, changed or not, its close is handed to the guard (ui/guard.ts useGuardOpen) — closeRow called with no
   argument, the silent close: it lets go, says nothing, writes nothing (205's answer, 27 Nov). What the row counts stays
   rowWork's until the doors are converted, so an opened, unchanged row still counts nothing (D2598) and no refusal is
   added) */
function useRowReports(pid: string | null, on: OpenedOn | null, t: Typed | null, close: () => void): void {
  const work = rowWork(pid, on, t)
  const open = pid && on ? (kindOf(on) === 'arch' ? 'arch' : 'user') : null
  /* (G1-1: the boxes changed, and the record the row edits — the man himself) */
  const count = pid && on && t ? { boxes: rowBoxes(pid, on, t), record: { coll: 'people', id: pid } } : null
  useGuardOpen('userrow', open === 'user', close, work === 'user', count)
  useGuardOpen('archrow', open === 'arch', close, work === 'arch', count)
  /* (G1-4 part (e): whether an Undo or Redo would close it — the judge over the rows as the step would leave them) */
  const closesAt = (changes: readonly StepChange[]) => !!pid && !!on && !!t && rowClosesAt({ pid, on, typed: t }, changes)
  useGuardClosesAt('userrow', open === 'user', closesAt)
  useGuardClosesAt('archrow', open === 'arch', closesAt)
}
function PersonEditor(p: {
  pid: string; on: OpenedOn; s: Shown; typed: Typed; onTyped: (t: Typed) => void; onClose: (found?: true) => void; onStale: () => void
  listed: (pid: string) => boolean; afterWrite: (write: () => void) => void
}) {
  const { s, typed } = p
  const { name, role, lines } = typed
  const has = s.acct !== null
  /* judged again on every draw of its own (useJudgedOnDraw), and at the head of every action this row takes — Save,
     Suspend / Enable, Give sign-in, Archive, Delete — by the judgement the page holds, whole, and whether he is still on
     the page's list (askAgain, the one belt); every write then runs through the page's afterWrite, so the other piece of
     open work it closes is named after this press's own receipt, never in its place (the tenth round) */
  const stale = useJudgedOnDraw(p.pid, p.on, p.onStale)
  const stillHis = (): boolean => askAgain(p.pid, p.on, p.onClose, p.listed)
  const { rest, roleLocked, adminOff, nameOff } = rowLocks(p.pid, s.role)
  /* the delete's first tap arms it; Cancel, closing the editor or another row disarms it (the editor unmounts — a
     regrouping disarms it too: a delete is never left armed across a redraw of the list) */
  const [armDel, setArmDel] = useState(false)
  const save = () => {
    if (!s.acct || !stillHis()) return
    /* the role, the mark, every squadron's line AND his sign-in in ONE command (accounts.ts saveAccess — one Undo step;
       every part checked before anything is written — the final reads, R4: the rename ran after as a second command, so
       a refused rename left the access saved); a rename alone through its own door, one command as before */
    const want = accessWant(role, s.role, lines, s.lines)
    const renamed = name !== s.name
    if (!want && !renamed) return p.onClose()
    const acct = s.acct
    p.afterWrite(() => {
      const bad = want ? saveAccess(acct, renamed ? { ...want, name } : want) : updateAccount(acct, { name })
      if (done(bad, 'Saved')) p.onClose()
    })
  }
  const onOff = () => {
    if (!s.acct || !stillHis()) return
    const acct = s.acct, enabling = !s.on
    p.afterWrite(() => {
      if (done(updateAccount(acct, { on: enabling }), s.on ? `${s.cs} suspended` : `${s.cs} can sign in again`)) {
        /* D284, D307: enabling his account is one of the "he's back" acts — the Quals prompt to check his quals */
        if (enabling) { markBack(p.pid); notify() }
        p.onClose()
      }
    })
  }
  const archive = () => {
    if (!stillHis()) return
    p.afterWrite(() => {
      const r = archivePerson(p.pid)
      if (done(r.bad, r.said)) p.onClose()
    })
  }
  const del = () => {
    if (!stillHis()) return
    if (!armDel) { setArmDel(true); return }
    p.afterWrite(() => { if (done(deletePerson(p.pid), `${s.cs} deleted`)) p.onClose() })
  }
  if (stale) return null
  return (
    <div className="acc-edit" data-editing={s.acct ?? p.pid}>
      <div className="adm-2col">
        <div className="mfield"><label htmlFor={has ? 'accEdName' : 'accGiveName'}>Sign-in (defence mail)</label>
          {/* (greyed, with its one grey line under it, on a row of his squadron's admin for one who may not make an admin
              of it — his D2998, the drawing signin-box: read only, not disabled, so the keyboard still reaches and reads
              it as the app's other read-only boxes are; the row's own disabled fade is worn by [readonly] too) */}
          <input id={has ? 'accEdName' : 'accGiveName'} value={name} maxLength={MAX_SIGNIN} placeholder="name@mail" disabled={!rest}
            readOnly={!!nameOff} aria-describedby={nameOff ? 'accEdNameNote' : undefined}
            onChange={e => p.onTyped({ ...typed, name: e.target.value, set: { ...typed.set, name: true } })} />
          {nameOff && <SignInNote id="accEdNameNote" unit={nameOff} />}</div>
        <div className="mfield"><label htmlFor={has ? 'accEdRole' : 'accGiveRole'}>Role</label>
          {/* (no sign-in yet: Member or Admin — the mark is given on an account, D2320) */}
          {/* ("Admin" greyed with its one line under the box where he may not make an admin of the man's squadron — D2806,
              the drawings q13-d-rec, q13-p-rec; rowLocks hands none to a box greyed whole) */}
          <RoleBox id={has ? 'accEdRole' : 'accGiveRole'} value={role} disabled={roleLocked} masterOff={!has || !actorIsMaster()}
            adminOff={adminOff} onChange={v => p.onTyped({ ...typed, role: v, set: { ...typed.set, role: true } })} /></div>
      </div>
      {/* every other squadron's line, as it stands (the copy's) and as picked (ui/UserAccess.tsx) */}
      <SquadronLines pid={p.pid} hasSignIn={has} rolePick={role} now={s.lines} pick={lines}
        onPick={(u, v) => p.onTyped({ ...typed, lines: { ...lines, [u]: v }, set: { ...typed.set, lines: true } })} />
      {/* what each role may see and do, under the lines where roles and access are given (D2302, D2305) */}
      <RolesFold />
      <div className="acc-acts">
        {has
          ? <>
              <button className="abtn primary" id="accEdSave" onClick={save}>Save</button>
              {/* D285: "Suspend" / "Enable" — a man away is suspended, and enabled when he is back */}
              <button className="abtn" id="accEdOnOff" disabled={!rest} onClick={onOff}>{s.on ? 'Suspend' : 'Enable'}</button>
            </>
          : <button className="abtn primary" id="accGive" onClick={() => {
              if (!stillHis()) return
              p.afterWrite(() => { if (done(addAccount(name, p.pid, role === 'master' ? 'admin' : role), `${s.cs} can sign in now`)) p.onClose() })
            }}>Give sign-in</button>}
        {/* D310, D322, D323: Archive — one tap; it also suspends his sign-in; on the war "posted out from today" */}
        <button className="abtn" id="accEdArchive" disabled={!rest} onClick={archive}>Archive</button>
        {/* D287, D298 "Delete": his account and his person (a hidden mark underneath, D290); asks twice, says what goes */}
        <button className={'abtn danger' + (armDel ? ' del-armed' : '')} id="accEdDel" disabled={!rest} onClick={del}>
          {armDel ? `Tap again to delete ${s.cs}` : 'Delete'}</button>
        <button className="abtn" id="accEdCancel" onClick={() => p.onClose()}>Cancel</button>
      </div>
      {armDel && <p className="adm-note acc-note acc-del-note" id="accEdDelNote">{DELETE_GOES}</p>}
    </div>
  )
}

/* AN ARCHIVED MAN (D310 — moved here from Quals' Archived list with its Restore, "Restore as" and rename, D295): his
   callsign box (rename; and when a man ON the roster holds his callsign, it opens on the next free one — D286 (1)), the
   post-in date (D308, opening on today), Restore (or "Restore as <typed>"), Save name (a rename alone — D295), Delete
   (two taps). Restore brings his sign-in back with him (D322) and opens a new stint on the war (D320).
   OPENED, IT IS HELD AND JUDGED AS EVERY OPENED ROW IS (the second fix round — Astra 1, the Fable read 1 and 2, the security
   read 1): the page hands it the judgement of the press that opened it (`openOn`) and it draws its editor only with it —
   so an open roster row is never carried here when he is archived under it — and the editor's every write asks again
   first. An archived man can have a move waiting, and his row was the one place a write still landed unasked. */
function ArchivedRow(p: {
  pid: string; open: boolean; openOn?: OpenedOn | null; typed?: Typed | null; onTyped: (t: Typed) => void
  ringed?: boolean; onToggle: () => void; onClose: (found?: true) => void; onStale: () => void; onWrote: () => void
  listed: (pid: string) => boolean; afterWrite: (write: () => void) => void
}) {
  const person = P(p.pid)
  const a = accountOfPid(p.pid)
  const callsign = cs(p.pid)
  /* (the belt — kindOf's comment, above: never another squadron's archived man on this page) */
  if (foreignHere(p.pid)) return null
  return (
    <div className={'acc-row od-row' + (p.open ? ' od-row-on' : '') + (p.ringed ? ' acc-ring' : '')} data-person={p.pid} data-archived="1" {...(a ? { 'data-acct': a.id } : {})}
      style={p.open ? AT_CORNER : undefined}>
      {p.open && <Corner />}
      <button className="acc-main acc-tap" onClick={p.onToggle} title={`Restore or delete ${callsign}`}>
        <span className="acc-name">{callsign}</span>
        <span className="acc-sub">{a ? <b>{a.name}</b> : 'no sign-in'}{' · '}{seatText(person)}</span>
        {/* D329: how and when he came to be archived — one line */}
        {archivedLine(p.pid) && <span className="acc-sub od-archline" data-testid={`arch-line-${p.pid}`}>{archivedLine(p.pid)}</span>}
      </button>
      <Dots pid={p.pid} a={a} archived />
      <span className="od-rc">{a && <span className={'ub ' + a.role}>{isAdminAccount(a) ? 'Admin' : 'Member'}</span>}</span>
      {p.open && p.openOn && p.openOn.shown && p.typed && <ArchivedEditor pid={p.pid} on={p.openOn} s={p.openOn.shown}
        typed={p.typed} onTyped={p.onTyped} onClose={p.onClose} onStale={p.onStale} onWrote={p.onWrote}
        listed={p.listed} afterWrite={p.afterWrite} />}
    </div>
  )
}

/* HIS OPEN ARCHIVED ROW'S EDITOR — the callsign box, the post-in date and the buttons. A piece of its own (React Doctor
   no-high-complexity-react-function, 8 Nov 26).
   WHAT IS TYPED IN ITS TWO BOXES IS THE PAGE'S (`typed` — the fifth round; Typed, above), as the whole row's typing is:
   started by the page from the copy at each fresh opening — his callsign (or the next free one) and today, as before —
   and thrown away when the row closes; so the fold shut, a search or a tick that hides the row never drops it. Only the
   refusal under the boxes (`err`) and the armed Delete stay this editor's own: a Delete is never left armed across a
   redraw of the list, as on the whole row.
   IT READS THE MAN ONLY THROUGH THE COPY, as the whole row's editor does (`s` — shownOf): whether he has a sign-in, his
   callsign, whether a man on the roster holds it, and what the two boxes open on. Where any of it changes under the
   open row — another admin renames him, a man on the roster takes his callsign — the row closes with the note, as every
   opened row does.
   THE POST-IN DATE IS NO PART OF THE COPY (the eighth round, the plan's §1.3): the box shows the date he picked — his
   mark set by every pick in the calendar, the day already shown included — or, where he never set it, TODAY, worked out
   in this very draw (`day`); that day is the box's value AND the date Restore and "Restore as" send, so a press sends
   exactly the day on screen. A press on a box he never set that shows a day no longer today (his move or the clock past
   midnight, nothing redrawn) is refused, the note said (askAgain's `day`). The clock alone never closes the row.
   Judged again on every draw of its own (useJudgedOnDraw), and at the head of Restore, "Restore as", Save name and both
   of Delete's taps (askAgain, the one belt) — by the judgement held at the press, whole. (Another squadron's archived
   man never reaches it since U3: the Squadron tick that listed him is retired and ArchivedRow draws nothing for him —
   kindOf's comment.)
   `onWrote` — Save name is the one action of any opened row that leaves it open, and it changes the very callsign the
   copy holds: the page is told the write was this row's own and takes a FRESH COPY after it (a row's own actions never
   trip the guard), and never reads his leaving the list — the search no longer matching — as a change made under the
   admin (useOpenWorkJudged — a row's own writes raise no note). What he typed stays as he typed it: the callsign box,
   now the saved name, and THE POST-IN DATE HE PICKED, which the next Restore still uses. */
function ArchivedEditor(p: {
  pid: string; on: OpenedOn; s: Shown; typed: Typed; onTyped: (t: Typed) => void; onClose: (found?: true) => void; onStale: () => void
  onWrote: () => void; listed: (pid: string) => boolean; afterWrite: (write: () => void) => void
}) {
  const { s, typed } = p
  const { box } = typed
  const has = s.acct !== null
  /* the day the post-in box shows in this draw — his, or today live (above) — and so the day its presses send */
  const day = typed.set.postIn ? typed.postIn : effectiveToday()
  const stale = useJudgedOnDraw(p.pid, p.on, p.onStale, typed)
  /* (still on the page's list too, and every write through the page's afterWrite — as the whole row's, the tenth round) */
  const stillHis = (): boolean => askAgain(p.pid, p.on, p.onClose, p.listed, typed, day)
  const callsign = s.cs
  const taken = s.taken
  const [err, setErr] = useState('')
  const [armDel, setArmDel] = useState(false)
  const want = box.trim()
  const renamed = want !== callsign
  const restore = () => {
    if (!stillHis()) return
    p.afterWrite(() => {
      const bad = renamed
        ? restoreArchivedAs(p.pid, want, day)
        : restoreProblem(p.pid, day) || callsignProblem(callsign, p.pid) || (restoreArchivedPerson(p.pid, day) ? null : 'That did not save')
      if (bad) { setErr(bad); return }
      done(null, `${want} restored — ${has ? 'he can sign in, and ' : ''}he'll be asked to check his quals and CAT`); p.onClose()
    })
  }
  const saveName = () => {
    if (!stillHis()) return
    p.afterWrite(() => {
      const bad = callsignProblem(want, p.pid)
      if (bad) { setErr(bad); return }
      const r = updatePersonField(p.pid, { callsign: want })
      if (r && r !== 'unchanged') { setErr(r); return }
      HOOKS.toast(`Renamed ${want}`); p.onWrote(); notify()
    })
  }
  const del = () => {
    if (!stillHis()) return
    if (!armDel) { setArmDel(true); return }
    p.afterWrite(() => { if (done(deletePerson(p.pid), `${callsign} deleted`)) p.onClose() })
  }
  if (stale) return null
  return (
    <div className="acc-edit" data-restoring={p.pid}>
      <div className="adm-2col">
        <div className="mfield"><label htmlFor="accArCs">{CALLSIGN_LABEL}</label>
          <input id="accArCs" value={box} autoComplete="off" onChange={e => { p.onTyped({ ...typed, box: e.target.value, set: { ...typed.set, box: true } }); setErr('') }} /></div>
        {/* every pick in the calendar marks the date his, the day already shown included (onSelect); onChange, called
            after it for a day that differs, has nothing more to write — onSelect has written the same pick */}
        <PostInField id="accArPostIn" value={day} onChange={() => {}}
          onSelect={v => { p.onTyped({ ...typed, postIn: v, set: { ...typed.set, postIn: true } }); setErr('') }} />
      </div>
      {taken && <p className="od-err" id="accArTaken">{callsign} is taken on the roster — give him another callsign.</p>}
      {err && <p className="od-err" id="accArErr">{err}</p>}
      <p className="od-said">{has ? 'He can sign in at once; the Leave War counts him from the post-in date.' : 'The Leave War counts him from the post-in date.'}</p>
      <div className="acc-acts">
        <button className="abtn primary" id="accArRestore" onClick={restore}>{renamed ? `Restore as ${want || '…'}` : 'Restore'}</button>
        {renamed && <button className="abtn" id="accArSave" onClick={saveName}>Save name</button>}
        <button className={'abtn danger' + (armDel ? ' del-armed' : '')} id="accArDel" onClick={del}>
          {armDel ? `Tap again to delete ${callsign}` : 'Delete'}</button>
        <button className="abtn" id="accArCancel" onClick={() => p.onClose()}>Cancel</button>
      </div>
      {armDel && <p className="adm-note acc-note acc-del-note" id="accArDelNote">{DELETE_GOES}</p>}
    </div>
  )
}

const BLANK: NewPerson = { cs: '', ini: '', seat: '', cat: '' }
/* the column heads over the two dots, drawn once over each list */
const Cols = () => (
  <div className="od-cols" aria-hidden="true"><span className="od-grow" /><span className="od-c">Sign-in</span><span className="od-c">Roster</span><span className="od-rc" /></div>
)

/* A BELL'S POSTING LINE LANDS HERE ([POSTOUT-RUN-NOTICE] — D1547: "a tap opening his row on Admin → Users"; the drawing
   of record docs/mock/2026-11-05-postout-bell/, pictures 3). Each new tap (its `seq`), worked out as the list draws — no
   effect, no second draw: the search cleared so it cannot hide him, the Archived fold opened for an archived man; what he
   has half-typed here (a new person, a row's change) is left as it is (the build's code read, 3 — the list was once drawn
   afresh for each tap and lost it). Once his row is drawn it is brought into view, wearing the app's one just-added mark
   (the board's plain blue ring, no glow — D860, D876) while the Admin page holds `ring.on`. Answers the man ringed now.
   A LANDING FOR ANOTHER MAN CLOSES THE OPEN ROW, WITH NO NOTE (the fourth round — the fresh Opus's finding 2 of the third
   read): the landing clears the search and moves the Archived fold, and the third round's "did he put it away himself"
   then read that as his own putting-away — so an open row found by the search was held out of sight, the pick in it lost
   without a word, and it came back OPEN with no press when he searched again. A bell tap is his own act, as his pick of
   a squadron is: the open row closes in that draw, before the search and the fold change. A landing for the very man
   whose row is open leaves it open, and he is brought into view: where he is on the list only by the search (another
   squadron's man found by it — the seventh round, the fresh Opus 2's finding 1 of the sixth read), the search is KEPT,
   so his open row stays on the page, ringed — clearing it took him off the list and held his open row, and what he had
   picked in it, out of sight. Otherwise the search is cleared, as before. (`open` — whose row is open; `close` — the
   page's; `listedWithoutSearch` — would this man be on the list with the search empty, the page's ticks as they are.)
   …AND THAT CLOSE IS SILENT EVEN WHERE THE ROW HAD CHANGED UNSEEN (the fifth round — Astra's finding 3, the fresh Fable's
   6): the close only ASKS the page to let the row go — this draw still has the old row in hand — and the judging later in
   the same draw then found a row whose man's move had landed with nothing redrawn, and said the note about his own act.
   So the landing also answers `closedNow` for the draw it closed a row in, and the page hands the judging no open row
   for that draw (UsersPanel). A landing for the man whose row is open closes nothing and is judged as before.
   SINCE THE EIGHTH ROUND (the plan's §2.3, §2.6): the landing writes no open work itself — `closedNow` is handed to the
   page's one judging of the draw (useOpenWorkJudged), which closes the row there, silently, so no second writer can bring
   it back open; Give access is left as it is. And a landing on the man whose row is open brings him into view by the
   search: listed with the search empty → the search cleared (as before); else, where the search as it stands finds him
   (`foundNow`) → kept (the seventh round); else → the search cleared too (U4's fix round 1 — the fresh Fable reader's
   finding 1, the build brief's R9). It read his callsign once (Astra-7 #2, opus2-7 #3), from before U3's folds; since
   them every live man stands on some list with no search, so he is unlisted only where a Filter tick hides him — and the
   search only narrows what the ticks leave, so his callsign could never bring him into view, and since U4 a typed search
   hides every group with no match: the page under the top row went to "Nobody matches." alone, behind a search he never
   typed. The Filter's ticks are never touched: where a tick hides him, his row stays held out of sight, as before (the
   plan's §3; whether a bell tap should let go of a hiding tick is his question, not built).
   A LANDING ON A MAN IN ONE OF THE OTHER SQUADRONS' GROUPS OPENS HIS GROUP FOR HIM (U3 — his D2730 Q4's last branch, the
   brief's R8), as it opens the Archived fold for an archived man: a Plan line about a man of another squadron who stands
   on no list of the page's own (his Plan ended — "Plan of 149 ended", made a member, made a master admin, moved to 150)
   lands under his own squadron's heading, opened, his row ringed. (`landFold` — the group to open for him, null where he
   stands on People or in none; his search let go with it, as typing does.)
   A LANDING THAT OPENS HIS ROW ("Edit on 142 →" — S2's step U3, his D2652 N5; `open`): the Filter's ticks and the search
   are let go, so neither can hide the row (the brief's decision 12; since his D3315 the pick that brings it clears them too), and the landing hands
   the page's ONE write of open work the man to open (`openFor`, for this draw only — useOpenWorkJudged takes it under
   openWork's own check, never a second writer: the plan's §2.3). Ringed as every landing is (decision 6). */
type Ring = { seq: number; pid: string; on: boolean; open?: true } | null | undefined
/* what a landing does to the search: '' clears it, null keeps it — kept only where the open man is off the list with no
   search yet found by the search as it stands; cleared wherever else (the comment above) */
const landingSearch = (open: string | null, pid: string, listed: (pid: string) => boolean, found: (pid: string) => boolean): string | null =>
  open !== pid || listed(pid) || !found(pid) ? '' : null
/* a new tap's writes to the page around the list — the search, the ticks (only where it opens his row), the Archived
   fold, his group (the comment above); a function of its own, so the hook's own control flow stays small (the code
   check) */
/* (`listed` and `landFold` read the page with no search under the ticks given: the ticks as they stand, or none — his
   D3005, below) */
type LandWrites = {
  setFind: (v: string) => void; setFilt: (f: UsersFilter) => void; setFolds: SetOf<Folds>; filt: UsersFilter
  listed: (pid: string, f: UsersFilter) => boolean; found: (pid: string) => boolean; landFold: (pid: string, f: UsersFilter) => string[]
}
/* (THE ARCHIVED FOLD — U4's R3a: its two layers are the folds' own, under ARCHIVED. A landing sets his choice with no
   search as the landing always set the fold: open for an archived man (R9 — so clearing a later search keeps it open),
   shut for any other — kept as before U4, pinned by msq-s2-rejudge4 §22 — and lets go of his press on it during the
   search as it stood, as a change of the search does. Only his own searches keep his choice across them: A5. And
   wherever the landing changes the search, his presses on every group during the search as it stood are let go too, as
   his own change of the search lets them go — none carried into a search he did not type: U4's fix round 1, the fresh
   Fable reader's finding 1)
   (A TICK THAT HIDES HIM — his D3005, 1 Dec 26, U4's Q2: a tap on a man the Filter's ticks hide lets go of the ticks, as
   it lets go of the search, so he shows, ringed; before it the tap rang nothing, U4's walk U34-alt-4b. Every tick goes,
   not only the one hiding him, as the search goes whole (ruled D3007); ticks that leave him on the page stay, as the
   ordinary landing keeps them. Read with no search, as `listed` is: a search alone never counts as a tick hiding him.) */
function landWrites(r: { pid: string; open?: true }, open: string | null, w: LandWrites): void {
  const ticksHide = !r.open && !w.listed(r.pid, w.filt) && w.listed(r.pid, NO_FILTER)
  const f = r.open || ticksHide ? NO_FILTER : w.filt
  const to = r.open ? '' : landingSearch(open, r.pid, pid => w.listed(pid, f), w.found)
  if (to !== null) w.setFind(to)
  if (f !== w.filt) w.setFilt(NO_FILTER)
  const arch = !!P(r.pid)?.archived
  /* (the folds to open for him — his group, or since U5's Pass B1 the block, and "View only" with it: R9) */
  const us = w.landFold(r.pid, f)
  w.setFolds(f => {
    const q = { ...f.q }
    delete q[ARCHIVED]
    const tap = { ...f.tap, [ARCHIVED]: arch, ...Object.fromEntries(us.map(u => [u, true])) }
    return { tap, q: us.length || to !== null ? {} : q }
  })
}
function useRingLanding(ring: Ring, open: string | null, w: LandWrites): { ringPid: string | null; closedNow: boolean; openFor: string | null } {
  const [ringSeen, setRingSeen] = useState(0)
  let closedNow = false, openFor: string | null = null
  if (ring && ring.seq !== ringSeen) {
    setRingSeen(ring.seq)
    closedNow = !!open && open !== ring.pid
    openFor = ring.open ? ring.pid : null
    landWrites(ring, open, w)
  }
  const ringPid = ring && ring.on ? ring.pid : null
  const ringAt = ring && ring.on ? ring.seq : 0
  useEffect(() => {
    if (!ringPid) return
    const row = Array.from(document.querySelectorAll<HTMLElement>(`#page-admin .acc-row[data-person="${CSS.escape(ringPid)}"]`)).find(x => x.getBoundingClientRect().height > 0)
    row?.scrollIntoView?.({ block: 'center' })
  }, [ringPid, ringAt])
  return { ringPid, closedNow, openFor }
}

/* `shown` — this list is on the admin's screen (the Admin page decides: Users chosen, and on a phone drilled in);
   `openNew` — a non-zero, changing value opens the add form with its callsign box ready (Quals'
   "+ Add person", through the Admin page — state/view.ts ADMINOPEN);
   `ring` — a man to bring into view, ringed while `on` (a bell's posting line — [POSTOUT-RUN-NOTICE]) */
/* (THE FILTER'S TICKS — the hook that cleared a master admin's Squadron ticks at a pick ((j), his D2396) went with the
   ticks, U3 — his D2654 E8; since his D3315 every change of the squadron in view takes the Seat, CAT and Role ticks and the
   search off: UsersPanel, "A CHANGE OF THE SQUADRON IN VIEW") */
/* ALL OPEN WORK IS JUDGED AGAIN ON EVERY DRAW (U1's fix — the two reads of chat 199: a row opened whole stayed the whole
   editor across a pick or his move landing; a short row held across a pick showed the old squadron's line). Set while
   drawing, as the squadron in view is held, so no frame draws the work as it was: where an entry's judgement now
   differs from the one it was started on (the one judge, above) the entry closes and nothing typed is carried over.
   Closed by his own pick or bell tap: no note, his own act. Closed any other way (a move landed, an Undo, another's
   change, his own move at midnight, a right of his ended): the passing note (his D2730 Q13), once, by the one rule
   (noteOwed) — raised after the draw, not in it, so a draw run twice (React's strict mode) never says it twice.
   THE NOTE IS OWED WHENEVER HE DID NOT PICK (the second round — the Opus read 1, Astra 3, the Fable read 5). "The page's
   squadron changed" once stood in for "he picked", so a Plan of his taken or lowered by another admin, or his own move
   at midnight, closed the row and dropped his typing in silence. His pick is read from the app's own record of one, on
   the draw right after the change it made (the judge's step 2). (The second round's re-hold of the squadron in view on
   every draw the row survived, and closedByHisPick with it, went with the eighth round: no entry outlives a change of the
   squadron in view, so no earlier pick is ever taken for the cause of a later close.) */

/* THE PAGE AROUND THE OPEN ROW, AS IT STOOD AT A DRAW (the third round — the Fable read 2 and 3): whether the row was on
   the list as drawn (`drawn` — rowInView), and what of the page is the admin's own to change — his search (`q`), the
   Filter's ticks (`filt`), his choices on the Archived fold (since U4 in `fold`, the folds' two layers — below) — with the
   count of the open row's own writes that left it open (`wrote` — the archived row's Save name). Held by the page for the
   open row from the press that opened it (`SeenAt`, with whose row), and held again on every draw the row survives — a
   state value compared while drawing, as the squadron in view is held, never a ref read in a draw.
   IT ANSWERS TWO THINGS the held judgement cannot:
   - WAS THE ROW ON THE PAGE AT THE LAST DRAW. An open row the admin put out of sight himself — his search, a tick, the
     fold shut — stays "open" to the page (older than this step, left so). When it then changes under him it still closes,
     but nothing is said: the note about a row he put away, perhaps hours before, was said about nothing he could see.
   - DID IT LEAVE THE LIST BY NO ACT OF HIS. It was drawn at the last draw, is not drawn now, and his search, ticks and
     fold — and the row's own writes — are what they were: someone else's change, or his own Undo, took the man off the
     list (a Plan holder listed only for his Plan, when the Plan goes; a tick or the search no longer matching a man another
     admin changed). The row was simply not drawn while the page went on holding it — the admin's pick lost without a
     word, and a later search drawing his row OPEN with no press. It closes with the note. Where he put it away himself,
     it is held and nothing is said, as above.
   LEAVING ADMIN → USERS IS ONE MORE WAY HE PUTS A ROW AWAY (the fourth round — Astra's finding 2 of the third read): the
   Admin page keeps this list mounted while another of its cards is shown, and on a phone while its list of cards is, and
   says which through `shown`. That was not part of "was it drawn", so a row put away by pressing Admin → Data still said
   the note when the man's move landed at midnight. `shown` joins the picture: a row is drawn only while Users is on his
   screen, and a change of `shown` is his own act — the row is held, judged all the same, and closed without a word.
   A ROW HE PUT AWAY IS STILL ASKED WHETHER ITS MAN IS ON THE LIST (the fifth round — the fresh Fable's finding 2). "Left
   the list by no act of his" was asked only of a row drawn at the last draw; a row he had put away himself was never
   asked again, and a short row holds no copy, so nothing else closed it. Saber gave Mako Plan of 149, opened Mako's short
   row, picked View (to LOWER the Plan), typed something else in the search — or went to another Admin card — and pressed
   Undo: Mako was off 149's list. Found again by the search, the row was drawn OPEN with no press, View picked, "not
   saved" — and its Save GAVE View to a man who held nothing. So the page also remembers his search and his ticks (his
   fold no longer since U4's fix round 3 — ListAt, below) AS THEY STOOD WHEN THE ROW WAS LAST ON THE PAGE (`at`, held
   with the picture and carried while the row is out of
   sight), and of a row that was out of sight at the last draw it asks, on every draw — the one that brings it back
   too: would he still be on the list as it stood then (`still` — stillListed, below)? Where not, the row closes, with
   no note: it was not on the page. A row its OWN write took off the list (the archived row's Save name, the search no
   longer matching his new callsign) is not asked: the list as it stood no longer says anything of him, so nothing is
   held of it until the row is on the page again (`at` null — UsersPanel's ownWrite), and the row stays held, as it was. */
/* (U3 WIDENS IT WITH HIS FOLDS — `fold`, the other squadrons' groups as he folded and opened them (Folds, below), his own
   act like the search, the ticks and the Archived fold — so a change of a fold is never read as the row leaving the list
   by no act of his. The open-work plan §2.5 kept PageAt as the admin's own controls; the folds are one more of them. The
   list as it stood (ListAt) needs no fold: a group's fold never hides the open row — rowInView, below.) */
/* (…AND WHERE THE ROW STOOD — `place`, People or a group (openPlace): never his own act, so not compared as one, but held
   with the list as it stood, so a row he put away whose man has since been carried elsewhere — his Plan taken: People →
   his home's group — is not "still listed" where it was: it closes, silently, as before U3 (the fifth round's finding 2:
   never brought back open with a pick its Save would give). A row ON the page when it is carried follows him, drawn
   open (R5).) */
/* (…AND WHETHER HE STOOD ON PEOPLE — `people` (U3's fix round 1 — the read of four's Fable F1 and Opus 1, one root): a
   Plan holder stands on People AND under his home's heading (decision 1), and a row pressed open UNDER THE HEADING keeps
   its place when his Plan goes — the heading holds him either way — so `place` alone let that copy past both guards. What
   they guard is "his Plan is what the screen showed": held here as the one fact a Plan gives the page — he is on People —
   whichever of his two rows was pressed. A row he put away whose People standing has since changed, either way — he has
   left People, or come onto it (a Plan given unseen: fix round 2, the read of four on round 1) — is not "still listed":
   it closes, silently (stillListed); a press on a screen whose People no longer says of him what it showed, nothing
   redrawn, is refused with the note (UsersPanel's listedNow). A row ON the page when he is regrouped is still carried, R5.) */
/* (U4 — R3a: THE ARCHIVED FOLD'S TWO LAYERS ARE THE FOLDS' OWN, under ARCHIVED — his choice with no search, and his press
   during the search as it stands. So PageAt's `fold` carries them, and his press on "▾ Archived" is his own act like any
   fold's: a row it puts away is held, with no note. The list as it stood (ListAt) holds no fold, the Archived fold's
   neither: the list as it stood is taken only where the row is on the page — pressed open, drawn, or opened by a landing,
   which opens an archived man's fold for him (landWrites) — so an archived man's fold was open then, by his tap, a match,
   a landing, or held open on his row (UsersPanel's archHeld); and whether he is still on that list is whether
   the search and ticks as they stood still keep him in it (stillListed; U4's fix round 3 — round 2's narrow read,
   finding 1: read without the hold, the fold open on his row by the hold alone was read as shut, and the row closed
   silently, his typing lost, the moment anything put it out of sight)) */
/* (…AND HIS STANDING IN "FROM OTHER SQUADRONS" — `block` (S2's step U5, Pass B1 — the brief's R8a; the red team's Astra
   A1 and fresh Opus O2): once the Plan holders left People (R3) `people` is false for every man of another squadron on
   every draw, and his home-fold copy's place never moves when his right does — so both guards went dead, and a Save from
   "▾ 142" after his Plan was taken unseen gave the View picked. The one fact a right in the page's squadron now gives the
   page is where he stands in the block — named (Plan, or a master admin), "View only", or none — read from the model's
   block lists, taken at the press, held beside `people` and compared exactly as it is, whichever of his two rows was
   pressed (the block's, or his home fold's): a press on a screen that no longer shows his standing, nothing redrawn, is
   refused with the note (listedNow); a row he put away whose standing changed comes back closed, silently (stillListed);
   a row on the page when he is regrouped is carried, R8. `people` stays for the page's own men.) */
type BlockAt = 'named' | 'view' | null
type PageAt = { drawn: boolean; shown: boolean; q: string; filt: UsersFilter; fold: Folds; place: string | null; people: boolean; block: BlockAt; wrote: number; still: boolean }
type ListAt = { q: string; filt: UsersFilter; place: string | null; people: boolean; block: BlockAt }
/* is this man's row among People's on this list — a man of the page's own (a Plan holder whose home cannot be read too,
   Pass 0's D6) */
const onPeople = (v: UsersView, pid: string | null): boolean => !!pid && v.groups.some(g => g.rows.includes(pid))
/* where he stands in "From other squadrons" on this list (R8a, above) */
const blockAt = (v: UsersView, pid: string | null): BlockAt =>
  !pid ? null : v.others.rows.includes(pid) ? 'named' : v.viewOnly.rows.includes(pid) ? 'view' : null
type SeenAt = PageAt & { pid: string; at: ListAt | null }
const hisOwnAsBefore = (was: PageAt, now: PageAt): boolean =>
  was.shown === now.shown && was.q === now.q && was.filt === now.filt && was.fold === now.fold
  && was.wrote === now.wrote
/* would the open row's man still be on the list, with his search and ticks as they stood when his row was last on the
   page — asked only of a row that was out of sight at the last draw (true otherwise: a row that was on the page was on
   the list, and one that left it then is "left the list by no act of his", above). The Archived fold read as open: it
   was open on his row when the list as it stood was taken (ListAt, above) */
function stillListed(pid: string | null, seen: SeenAt | null, unit: string, today: string, openAt: string): boolean {
  if (!pid || !seen || seen.pid !== pid || seen.drawn || !seen.at) return true
  const v = usersView(unit, today, seen.at.q, seen.at.filt)
  /* (a man of the page's own moving among People, Outgoing and Incoming stands as he stood — OWN_AT, below: U5's fix
     round 2, the read of four's Fable 1; a change in the block, or onto or off the page's own, still closes it) */
  return rowInView(v, pid, true)
    && (seen.at.place === null || samePlace(openPlace(v, pid, openAt), seen.at.place))
    && ownAsHeld(seen.at.people, seen.at.place) === ownStanding(v, pid) && seen.at.block === blockAt(v, pid)
}
/* A SHORT ROW'S PICK THAT NOW EQUALS THE LINE HE HOLDS — by another admin's change, or the admin's own Undo — let go on
   the draw that finds it so (the sixth round — the fresh Opus 1's finding 2; ForeignEditor's comment): the row is then
   the untouched row it reads as, and follows later changes. Asked only of a row the judging kept open — a pick whose
   sign-in is no longer his has closed it first (pickCannotGo). The pick read through shortHeld, as the row's own mark is. */
const pickNowHeld = (pid: string, on: OpenedOn, t: Typed | null): boolean => {
  if (!on.short || !t || !t.pick) return false
  const h = shortHeld(pid, on.unit, t)
  return h.picked !== null && h.picked === h.line
}
/* THE OPEN ROW AS THE PAGE HOLDS IT — whose row, what it was started on and the copy (`on`), what he typed (`typed`) —
   and ALL OPEN WORK (the one record — the plan's §1.1): the row and Give access, each slot one entry or none. */
type RowWork = { pid: string; on: OpenedOn; typed: Typed }
/* (`add` — "Add a person", the third entry since his D2826: AddWork, above) */
type OpenWork = { row: RowWork | null; give: GiveWork | null; add: AddWork | null }
const NO_WORK: OpenWork = { row: null, give: null, add: null }
type Slot = 'row' | 'give' | 'add'
const SLOTS: readonly Slot[] = ['row', 'give', 'add']
const entryOf = (w: OpenWork, k: Slot): Entry | null =>
  k === 'row' ? (w.row ? { kind: 'row', ...w.row } : null)
    : k === 'give' ? (w.give ? { kind: 'give', ...w.give } : null)
      : (w.add ? { kind: 'add', ...w.add } : null)
/* ONE WRITE OF THE OPEN WORK PER DRAW (the plan's §2.3 — the red team's opus1 F3): several things change it in one draw —
   a landing's close, the judge's closes, the short row's settle step, Give access's `drawn` re-held — and a second
   writer of `{ ...work, … }` would overwrite the first (a row closed by a landing brought back open, with his typing).
   So this one hook works the next record out once, from the record as it stands, and writes it once, only where it
   differs; every other write of it (the editors' typing, opening, closing, the row's own write) is a write that reads
   the record as React holds it at that moment (`setWork(w => …)`).
   - THE ROW: closed silently by a landing for another man (`closedNow` — his own act, useRingLanding); else judged — gone
     (silent), his pick (silent), changed (the note, where it was on the page at the last draw: `wasDrawn`); and, judged
     unchanged, the list around it as today (`left` — it left the list by no act of his: the note; `lost` — a row he had
     put away whose man is off the list as it stood then: silent); kept, the short row's pick now held let go
     (pickNowHeld) and the page around it held again (`see`).
   - GIVE ACCESS: judged — closed where not ok, the note by the one rule (noteOwed: changed, on his screen at the last
     draw, holding a change); kept, whether it is on his screen held again (`shown`).
   - "ADD A PERSON" (his D2826): judged — closed where not ok, the note by its own rule (noteOwed: his own move, something
     in it); kept after his move onto its own squadron (his D2960), his home taken afresh (fix round 3). Where none is open and Quals' "+ Add person" asks for it on this draw (`openAdd` — useOpenRequest), it is
     taken here, in this one write: a request written by its own writer in the same draw would be replaced by this
     write's value (the brief's §3.5). An entry closed on this draw is not opened again by it.
   The notes owed are said together (sayChanged), after the draw, by one effect keyed on one page state set in the
   idempotent shape (never an updater), so React's strict mode says them once. */
// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- the one judge: every piece of open work judged in one pass on one draw, its notes said once; split, two judges could disagree on one draw (plans/2026-11-27-msq-s2-open-work-judge.md); the per-squadron edit-rights branching; the split filed for the tidiness audit before the database step ([USERS-PANEL-SPLIT], D486)
function useOpenWorkJudged(
  work: OpenWork, setWork: (w: OpenWork) => void, see: (s: SeenAt) => void,
  j: { closedNow: boolean; seen: SeenAt | null; now: PageAt; shown: boolean; openAdd: boolean; openFor: string | null },
): void {
  const [note, setNote] = useState<{ seq: number; owed: Owed[] } | null>(null)
  /* (his own Undo or Redo since the last draw — ui/undofollow.ts) */
  const undone = useUndoMark(), undoneSeen = useRef(undone)
  let next = work
  const owed: Owed[] = []
  const r = work.row
  if (r && j.closedNow) next = { ...next, row: null }
  else if (r) {
    const { pid, on, typed: t } = r
    const was = j.seen && j.seen.pid === pid ? j.seen : null
    /* (a row with nothing held of its last draw was pressed a moment ago: it was on the page) */
    const wasDrawn = was ? was.drawn : true
    /* (DELETED UNDER IT — another admin's delete; the row's own Delete closes it in the same press: the judge's `gone`,
       closed with NO note. The note ends "Open it again.", untrue of a man who is gone, and new words are not written
       here — D1625. A delete marks him `deleted` and archived with it, state/person-delete.ts deletePerson, so the
       judge asks "deleted" first.) */
    const why = judge({ kind: 'row', ...r }, 'draw')
    const left = why === 'ok' && !!was && was.drawn && !j.now.drawn && hisOwnAsBefore(was, j.now)
    /* (a row he had put away, whose man is off the list as it stood when the row was last on the page: above — `still`
       is true for any row that was on the page at the last draw, so this is never said) */
    const lost = why === 'ok' && !j.now.still
    if (why !== 'ok' || left || lost) {
      next = { ...next, row: null }
      /* (out of sight, silent as ever, but for his own Undo: what he had typed goes by his own press, so it is said) */
      const owe = left || noteOwed({ kind: 'row', ...r }, why, true)
      if (owe || lost) owed.push({ says: owe && wasDrawn ? changedWhileOpenWords(cs(pid)) : null, afterUndo: unsaved(cs(pid), 'row', lostBoxes(pid, on, t)) })
    } else {
      if (pickNowHeld(pid, on, t)) next = { ...next, row: { ...r, typed: { ...t, pick: null } } }
      /* (the list as it stood is taken afresh only on a draw the row is on the page; out of sight it is carried) */
      if (!was || was.drawn !== j.now.drawn || was.place !== j.now.place || was.people !== j.now.people || was.block !== j.now.block
        || !hisOwnAsBefore(was, j.now))
        see({ pid, ...j.now, at: j.now.drawn || !was ? { q: j.now.q, filt: j.now.filt, place: j.now.place, people: j.now.people, block: j.now.block } : was.at })
    }
  }
  /* THE ROW A LANDING OPENS ("Edit on 142 →" — S2's step U3, his D2652 N5; useRingLanding's `openFor`): taken here, in
     this one write, after the row above was judged — the short row on the squadron left closes by his own pick, silently,
     and his row on the squadron picked opens in the same write, its copy taken now (judgedNow — whole where his home is
     the page's, U3's security item 4) — under openWork's own check: nothing opens for one who is not, by his account
     today, an admin of the page's squadron. (Where his session no longer stands, openWork's repaint is not asked from
     inside a draw: the row simply does not open, and the app's own check of his session runs on its next draw.) */
  if (j.openFor && !next.row && adminThere(pageUnit('own'))) {
    const on = judgedNow(j.openFor)
    next = { ...next, row: { pid: j.openFor, on, typed: typedFrom(on.shown) } }
  }
  const g = work.give
  if (g) {
    const why = judge({ kind: 'give', ...g }, 'draw')
    if (why !== 'ok') {
      next = { ...next, give: null }
      if (noteOwed({ kind: 'give', ...g }, why, true)) owed.push({ says: g.drawn.onScreen ? changedWhileOpenWords(g.callsign) : null, afterUndo: unsaved(g.callsign, 'request', giveLost(g)) })
    } else if (g.drawn.onScreen !== j.shown) next = { ...next, give: { ...g, drawn: { onScreen: j.shown } } }
  }
  const a = work.add
  if (a) {
    const e: Entry = { kind: 'add', ...a }
    const why = judge(e, 'draw')
    if (why !== 'ok') {
      next = { ...next, add: null }
      if (noteOwed(e, why, true)) { const says = sentenceOf(e); owed.push({ says, afterUndo: says }) }
    } else {
      /* (HIS HOME TAKEN AFRESH where the form is kept though his home today is not the one it holds — his own move onto
         the form's very squadron, kept by his D2960 (fix round 3 — Astra F2, Fable F1, the security reader's S2): the
         entry held his OLD home, so every later judging read "his home moved" again — another admin taking his master
         mark said his D2961 words ("…a member of 150 from today…"), where the same act with no earlier move is silent
         ((d)); and his next move, back to that old home, was no move at all and closed the form without his D2826 note.
         Only `mine` is taken afresh, in this one write — the squadron, who is looking, the typing and its marks kept
         (never addFrom(), which empties the form). A move that itself makes him a member there is judged `joined` above,
         before this, so his D2961 stands as built.) */
      const home = mineNow()
      if (a.on.mine !== null && home !== null && home !== a.on.mine) next = { ...next, add: { ...a, on: { ...a.on, mine: home } } }
    }
  } else if (j.openAdd && adminThere(pageUnit('own'))) next = { ...next, add: addFrom() }
  if (next !== work) setWork(next)
  if (owed.length) setNote({ seq: (note?.seq ?? 0) + 1, owed })
  /* HIS OWN UNDO KEEPS ITS NOTE: "Undid: Ranger’s role" was replaced here by "Ranger’s row changed while it was open, so nothing
     was saved.", so he pressed again and an older change went (the full check, 27 Dec 26, [UNDO-RECEIPT-REPLACED]). What he
     had typed is said after it, in the one note (his D4359's way, state/undo-wire.ts undoNoteReplaced); nothing typed,
     nothing more. */
  useEffect(() => {
    if (!note) return
    if (undone !== undoneSeen.current) undoNoteReplaced(note.owed.flatMap(o => (o.afterUndo ? [o.afterUndo] : [])))
    else sayChanged(note.owed.flatMap(o => (o.says ? [o.says] : [])))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- said once a note: an Undo that owes none must not say the last one again
  }, [note])
  useEffect(() => { undoneSeen.current = undone })
}
/* a note owed: its words (none: silent), and what is said in its place after his own Undo's (none: nothing of his was lost) */
type Owed = { says: string | null; afterUndo: string | null }
const unsaved = (callsign: string, what: 'row' | 'request', boxes: number): string | null => (boxes ? unsavedLostWords(callsign, what, boxes) : null)
/* THE NOTE WHEN THE APP ITSELF TAKES THE ADMIN PAGE AWAY (the third round — the Opus read 1, the Fable read 1). The list
   is drawn only while the app is on the Admin page (ui/Shell.tsx). A right of his lowered — his Plan of the squadron in
   view made a View — moves his own pages home and, in the same step, lands him on that squadron's View-only Sched (a
   squadron he only views offers no Admin page — state/store.ts, D2381): the list is taken off the page before it is drawn
   again, so the judging on a draw never ran and his open work and his typing went without a word. The page keeps the
   open work of its last draw in a ref (written after each draw, read only as the page goes) and judges each entry once
   more at that moment, by the same rule as a draw (noteOwed) — Give access as well as the row since the eighth round
   (Astra's finding 1 of the seventh read) — and says every note owed together (sayChanged).
   SILENT FOR EVERY WAY HE LEAVES (settled with the core's chat 204), each held by a test of the whole app:
   - another tab pressed: the Admin page is still his to open (`pageOffered`), so it was not taken from him — even where
     the work had changed under him with nothing redrawn, the leaving is his own;
   - Logout, and the switch to the member view: the role in force is no longer an admin's (`isAdmin`) — the member view
     moves his own pages home, which alone would read as a change. (Where another admin makes him a member under his
     open row the note IS said since the fourth round — on the draw before the page goes, never here: adminThere);
   - his own pick of a squadron he only views: the judge's `pick`, by the same rule as a draw;
   - work already closed, or put out of sight himself (not on his screen at the last draw): nothing was open to him;
   - a man deleted under it: no note, as on a draw (the judge's `gone`).
   Under React's strict mode the effect is set up, torn down and set up again only as the page first draws, when nothing
   is open — so it says nothing then, and once when the page really goes.
   (His own standing gone — his own move's day come, or another admin made him a member — needs nothing here: the page
   draws once more before the app makes his session again (ui/App.tsx), and that draw's judging closes the work with the
   note — adminThere, above.) */
type Leaving = { w: Entry; onScreen: boolean }
const takenAwayUnder = (o: Leaving): boolean =>
  isAdmin() && !pageOffered('admin') && noteOwed(o.w, judge(o.w, 'leaving'), o.onScreen)
/* (`rowOnScreen` — the open row on his screen at this draw: on the list and Users shown; Give access holds its own) */
function useNoteAsPageGoes(work: OpenWork, rowOnScreen: boolean): void {
  const last = useRef<Leaving[]>([])
  useEffect(() => {
    last.current = [
      ...(work.row ? [{ w: { kind: 'row' as const, ...work.row }, onScreen: rowOnScreen }] : []),
      ...(work.give ? [{ w: { kind: 'give' as const, ...work.give }, onScreen: work.give.drawn.onScreen }] : []),
      /* ("Add a person" by its own rule — his D2826: its note is not asked whether it was on his screen) */
      ...(work.add ? [{ w: { kind: 'add' as const, ...work.add }, onScreen: true }] : []),
    ]
  }, [work, rowOnScreen])
  useEffect(() => () => {
    const owed = last.current.filter(takenAwayUnder).map(o => sentenceOf(o.w))
    if (owed.length) sayChanged(owed)
  }, [])
}
/* A PRESS THAT FOUND ITS WORK CHANGED CLOSES EVERY PIECE NO LONGER AS IT WAS, AND NAMES THEM ALL AT ONCE (U1's ninth round
   — Astra 1, the fresh Opus 1's and 2's F1 of the eighth read). Hunter, 142's admin, had Ranger's whole row changed and
   Give access changed, both on his screen; his own move to 150 landed at midnight with nothing redrawn; he pressed
   Ranger's Save. The press said Ranger's note at once and closed the row; the close redrew the page, and its judging then
   found Give access changed too and said Newface's note — the passing note is one element, so Newface's replaced Ranger's
   and only one sentence was ever on his screen. Now the press decides for every piece at that one moment:
   - the pressed one closes and is named first — always, as a press that finds its work changed always says so (a deleted
     man's row too: the judge's `gone` is silent only on a draw and as the page goes);
   - the other piece is judged as the draw that follows would judge it ('draw' — the builder's reading, READING D2730: a request already
     gone is the door's to say only when ITS OWN form is pressed, so beside a press of the row the form is judged by its
     request too, and the draw after has nothing left to say over the row's note): where it is not ok it closes too, and
     it is named where the one rule says so (noteOwed — changed, on his screen at the last draw: a piece he had put out of
     sight, or an unchanged Give access, goes without a word).
   The page closes both in one write and says the names in one batch (sayChanged). `rowOnScreen` — the open row on his
   screen at the last draw; Give access holds its own.
   THE OTHER PIECE IS JUDGED AS THE DRAW JUDGES IT, ALL OF IT (the tenth round — opus2 F1 = Astra 2 of the ninth read): the
   one judge, and then, for a row the judge keeps, the draw's two checks of the list around it — `left` (it was on his
   screen at the last draw and is no longer on the list, by no act of his: closed, the note) and `lost` (a row he had put
   out of sight whose man is off the list as it stood then: closed, silently). Without them a refused Give access beside
   a short row whose man had lost his Plan unseen said the form's note, and the draw after said the row's in a batch of
   its own, replacing it. (`x` — the page at this press: the row on his screen at the last draw, is he listed now, would
   he be on the list as it stood when last on the page — UsersPanel's pressAt.) */
/* (…AND THE OTHER PIECE'S OWN MAN CARRIED AS THE DRAW CARRIES HIM — `carried`, U5's fix round 2, the read of four's
   Fable 2: Refuse pressed past midnight with nothing redrawn, beside a row whose man the day moved from Outgoing to
   People, closed the row with the note, his typing lost, where the draw a moment later would have carried it to People,
   typing kept, no note. `listed` asks the pressed row's own press whether the screen still shows him where he stands —
   refused where not, as ruled; the OTHER piece is judged as the draw judges it, so it asks `carried`: a man of the page's
   own moving among People, Outgoing and Incoming still stands as he stood (UsersPanel's carriedNow, OWN_AT); his block
   standing stays exact, R8a.) */
type PressAt = { rowOnScreen: boolean; listed: (pid: string) => boolean; carried: (pid: string) => boolean; still: (pid: string) => boolean }
const KEEP = { close: false, named: false }
function otherAtPress(e: Entry, x: PressAt): { close: boolean; named: boolean } {
  const why = judge(e, 'draw')
  if (e.kind === 'give') return why === 'ok' ? KEEP : { close: true, named: noteOwed(e, why, e.drawn.onScreen) }
  /* ("Add a person", his D2826: as the draw judges it — closed where not ok, named by its own rule) */
  if (e.kind === 'add') return why === 'ok' ? KEEP : { close: true, named: noteOwed(e, why, true) }
  if (why !== 'ok') return { close: true, named: noteOwed(e, why, x.rowOnScreen) }
  if (x.rowOnScreen && !x.carried(e.pid)) return { close: true, named: true }
  return x.still(e.pid) ? KEEP : { close: true, named: false }
}
type Closed = Record<Slot, boolean>
function closedAtPress(w: OpenWork, pressed: Slot, x: PressAt): Closed & { said: string[] } {
  const said: string[] = []
  const c: Closed = { row: false, give: false, add: false }
  const p = entryOf(w, pressed)
  if (p) { c[pressed] = true; said.push(sentenceOf(p)) }
  /* (the others in the one order — the row, Give access, the add form — the pressed one named first, above) */
  for (const k of SLOTS) {
    const e = k === pressed ? null : entryOf(w, k)
    if (!e) continue
    const o = otherAtPress(e, x)
    c[k] = o.close
    if (o.named) said.push(sentenceOf(e))
  }
  return { ...c, said }
}
/* THE PAGE'S PRESS PATHS — a plain function of the page's record and setters, out of UsersPanel so the component stays
   within the code check's size (the tenth round; as addFormDiffers and useOpenRequest are).
   `x` — THE PAGE AT THIS PRESS (PressAt): the open row on his screen at the last draw (`rowOnScreen`); IS THIS MAN ON THE
   PAGE'S LIST NOW (`listed` — UsersPanel's listedNow: the list worked out again from the store as it is at the press,
   with his search, his ticks and his fold as the draw holds them — what the draw's `left` asks, asked at the press too:
   askAgain, the short row's line press, and the other piece of open work — otherAtPress; only a row drawn at the last
   draw can be pressed, so "not listed" means he left the list after that draw, by no act of the admin's — the security
   reader's F1 of the ninth read); and would he be on the list as it stood when his row was last on the page (`still`).
   CLOSING A PIECE OF OPEN WORK — Cancel, his own finishing press, Escape (`found` absent) — or, `found` true, a press that
   found it changed (askAgain, giveAsked, the short row's Save): then every piece of open work no longer as it was started
   closes at that one moment and their notes are said together, the pressed one's first (closedAtPress — the ninth
   round). The record is the one of the draw whose press this is, which is the one on his screen; the slots are let go by
   a write that reads the record as React holds it (`setWork(w => …)`), each only where it still holds the very work of
   that draw.
   A PRESS THAT WRITES KEEPS ITS OWN RECEIPT (`afterWrite` — the tenth round, opus1 F2/F3 = opus2 F3 of the ninth read).
   Hunter typed a sign-in on Drifter's row, then gave Newface access On the roster as Drifter: the write said "newface@mail
   can sign in now", and the redraw then found Drifter's row changed (he has a sign-in now) and said its note in a batch
   of its own — the passing note is one element, so the receipt was replaced by "nothing was saved", about his own act a
   moment ago; the same for the door's own words ("That request is gone") beside a row another admin had changed. Now
   every writing press of an open piece of work runs its write here, inside the app's one note batch: the write (its
   receipt, or the door's own words, and its own close), then the OTHER piece of open work judged at once as the next draw
   would judge it (otherAtPress — the draw's `left` and `lost` too), let go where it is not ok and its note said in the
   same batch where the one rule owes it — receipt first, then the note, one line. The draw that follows finds it already
   closed and says nothing.
   …AND A WRITING PRESS THAT IS NO PIECE OF OPEN WORK KEEPS ITS RECEIPT TOO (`addWrite` — the eleventh round, opus1 F1/F2,
   opus2 F1 and Astra F1 of the tenth read): "+ Add a person" and Refuse on the waiting list. Hunter had Give access open
   and changed on Newface's request and added a person with the sign-in newface@mail: the add answered the request, the
   redraw closed the form and said its note in a batch of its own, and "… can sign in now" was replaced; an add under an
   archived man's callsign did the same to his open row, and Refuse past midnight to a row whose man's move had landed
   unseen. The add form and the waiting list are in neither slot, so here BOTH pieces are the other: each present one
   judged at once after the write (otherAtPress), every one that closes let go in one write, the callsigns owed a note
   said after the receipt — the row's first, then the form's — in the same one batch.
   SINCE HIS D2826 "ADD A PERSON" IS THE THIRD PIECE OF OPEN WORK (the orchestrator's (i) — the ninth and eleventh rounds'
   faults again, were it left out): its own press is a pressed slot (`addFound` — the form found changed at its press:
   its note first; `addWrite` — its write, the row and Give access the others), and every other press judges it as one
   of the others — a row's Save, Give access's press, each other's close at a press. Refuse on the waiting list is a write
   outside the three forms (`outsideWrite`): after it all three are judged. Every note owed and the press's own receipt
   in ONE batch, in order: the press's own, then the row, Give access, the add form. */
type SetOf<T> = (v: T | ((cur: T) => T)) => void
function pressPaths(work: OpenWork, setWork: SetOf<OpenWork>, setSeen: SetOf<SeenAt | null>, x: PressAt) {
  const dropWork = (c: Closed) => {
    /* (the add entry is known by what it was started on — kept whole across his typing, made anew when taken again) */
    const rowPid = work.row?.pid, giveId = work.give?.id, addOn = work.add?.on
    setWork(cur => ({
      row: c.row && cur.row && cur.row.pid === rowPid ? null : cur.row,
      give: c.give && cur.give && cur.give.id === giveId ? null : cur.give,
      add: c.add && cur.add && cur.add.on === addOn ? null : cur.add,
    }))
    if (c.row) setSeen(null)
  }
  /* (A PRESS REFUSED AT ITS OWN CHECK WRITES NOTHING, SO NOTHING HAS YET BROUGHT THE STORE UP TO THE PRESS — the walk's
     F-S19, 29 Nov 26: Saber's move landed past midnight with nothing redrawn; Give access, refused for its Post in box,
     closed and said its note with the add form's, but Ranger's open row was judged on a page still 142's — his move's
     entry of 150 is made by the next notify (state/store.ts maybeReenter), which a writing press runs inside its own
     write (`done`) and a refused one never did — so the row read unchanged, stayed open, and the app's wake a moment
     later closed it and said its note alone, replacing this batch. So the press runs that same notify first, inside the
     one batch, and every piece is judged on the store as the next draw will find it.) */
  const closeFound = (pressed: Slot) => {
    HOOKS.toastBatch(() => {
      notify()
      const c = closedAtPress(work, pressed, x)
      dropWork(c)
      if (c.said.length) sayChanged(c.said)
    })
  }
  const afterWrite = (pressed: Slot | 'none', write: () => void): void => {
    HOOKS.toastBatch(() => {
      /* (every write of the page passes here: who can plan each squadron is read once, just before it — `receipt`) */
      PLANS_WAS = plansNow()
      try { write() } finally { PLANS_WAS = null }
      const c: Closed = { row: false, give: false, add: false }
      const said: string[] = []
      for (const k of SLOTS) {
        const e = k === pressed ? null : entryOf(work, k)
        if (!e) continue
        const o = otherAtPress(e, x)
        c[k] = o.close
        if (o.named) said.push(sentenceOf(e))
      }
      if (c.row || c.give || c.add) dropWork(c)
      if (said.length) sayChanged(said)
    })
  }
  return {
    /* (closeRow and closeGive called with no argument — Cancel, his own finishing press, Escape — let go their own slot
       and nothing else: silent, nothing written. KR's closer calls them so: the section chat S1's ask) */
    closeRow: (found?: true) => {
      if (found === true) { closeFound('row'); return }
      setWork(w => (w.row ? { ...w, row: null } : w)); setSeen(null)
    },
    closeGive: (found?: true) => {
      if (found === true) { closeFound('give'); return }
      setWork(w => (w.give ? { ...w, give: null } : w))
    },
    addFound: () => closeFound('add'),
    rowWrite: (write: () => void) => afterWrite('row', write),
    giveWrite: (write: () => void) => afterWrite('give', write),
    addWrite: (write: () => void) => afterWrite('add', write),
    outsideWrite: (write: () => void) => afterWrite('none', write),
  }
}

/* DOES THE FORM HOLD A CHANGE — the guard's count (D2598, §18.3; ui/guard.ts's `addperson` row) and his D2826 note's: a
   field he SET whose value is not the one a fresh form opens on; a date he picked always, the day already shown included
   (the plan's §1.2 — since his D2826 the mark, never a held "date it opened on", which made an untouched date a guess
   from equal values). A callsign typed back to empty, a Role put back to Member, is not counted. Folded counts nothing:
   the form's entry goes with it. (A plain function, out of UsersPanel, so the component's own control flow stays small —
   the code check, 26 Nov 26.) */
/* G1-1 — "ADD A PERSON"'S BOXES THAT DIFFER FROM A FRESH FORM, one a control (his D3613 Q-B), by addFormDiffers' readings
   below: the sign-in, each of the person's four boxes, the role, the post-in date */
function addBoxes(a: AddWork | null): number {
  if (!a) return 0
  const t = a.typed, s = t.set
  // the Role box against the value a fresh form opens on (Member) — a form's own default, not who may do what (as
  // addFormDiffers reads it, so the authority scan sees no role decided here)
  const role = t.role
  return (s.name && t.name !== '' ? 1 : 0) + (s.np ? npBoxes(t.np, BLANK) : 0) + (s.role && role !== 'main' ? 1 : 0) + (s.postIn ? 1 : 0)
}
function addFormDiffers(a: AddWork | null): boolean {
  if (!a) return false
  const t = a.typed, s = t.set
  // the Role box against the value a fresh form opens on (Member) — a form's own default, not who may do what
  const role = t.role
  return (!!s.name && t.name !== '') || (!!s.np && JSON.stringify(t.np) !== JSON.stringify(BLANK))
    || (!!s.role && role !== 'main') || !!s.postIn
}
/* A NEW REQUEST OPENS THE ADD FORM (Quals' "+ Add person" — React's own pattern for state that follows a prop, the code
   check, 26 Nov 26): a non-zero `openNew` not yet seen asks for it on this very draw, so the render that draws the form
   is the one the page's focus effect runs after; a form Cancel folded stays folded until `openNew` changes again. SINCE
   HIS D2826 IT WRITES NO OPEN WORK ITSELF: the ask is handed to the page's one judging of the draw (useOpenWorkJudged),
   which takes the entry in its one write — and only while the form is closed ((j)). The focus request is a ref, never
   written during a render, so it is set in an effect keyed on the request. (A hook of its own, out of UsersPanel, for
   the same reason addFormDiffers is.) */
function useOpenRequest(openNew: number | undefined, wantFocus: React.MutableRefObject<number>): boolean {
  const [seen, setSeen] = useState(0)
  const req = openNew ?? 0
  let ask = false
  if (req !== seen) {
    setSeen(req)
    ask = req !== 0
  }
  useEffect(() => { if (openNew) wantFocus.current = openNew }, [openNew, wantFocus])
  return ask
}
/* "ADD PERSON" — THE PRESS JUDGES FIRST (his D2826; the brief's §3.4, §3.10): `a` is the record of the draw whose press
   this is, which is the one on his screen; `day` the day its Post in box showed in that draw (UsersPanel's addDay).
   - HIS OWN MOVE LANDED (`moved` — with nothing redrawn too: the clock past midnight, the app's wake not yet fired), or
     his move onto the form's own squadron made him a member there (`joined`, his D2961): nothing is sent, the form
     closes, his D2826 note (his D2961's) — always at a press (the brief's §3.4), in one batch with the notes of any
     other piece of open work no longer as it was (addFound, closedAtPress). A move onto the form's squadron where he may
     still add there is neither (his D2960): the press goes on as below.
   - HIS SESSION NO LONGER HIS (stillHim — suspended, archived, deleted, his account gone or put on another person, with
     nothing redrawn; the D2826 read's A1, Fable F2 = Opus F1): stopped here, at the press — nothing is sent, nothing is
     said, and the app is asked to repaint, which ends his session (openWork's way; the fifth round's 1a for a row and
     Give access). The door does not refuse such a session, so it is never left to the door: Bandit was added, with his
     receipt, by a suspended admin.
   - HIS SESSION STILL HIS, BUT NO LONGER WHAT HIS ACCOUNT GIVES, AND HIS ACCOUNT NO LONGER AN ADMIN OF THE FORM'S
     SQUADRON — another admin made him a member, nothing redrawn (fix round 4, the read of fix round 3: Fable F1 = the
     fresh Opus's finding 2 = the security reader's observation): refused here, at the press, in the door's own words
     (state/roster-add.ts notAdminAddWords — "Only an admin can add a person" with a sign-in typed, "…someone" with
     none; no new words), nothing sent, and the app repaints as after any refusal, which makes his session a member's.
     It is never left to the door: the door reads the SESSION's role, still admin until the app makes it again
     (perms.ts mayManageRoster, adminOfUnit — the account read "with the role in force, admin"), so its own check of
     his right passed, only the save gate refused, and he read "That did not save" — or, Role on Admin, the
     make-an-admin sentence — the door handed a day gone by past midnight. Asked of his ACCOUNT (adminByAccount), not
     of the lapse alone: a session the app would make again that leaves him an admin of this squadron is an honest
     add, and goes on as below.
   - A POST IN BOX HE NEVER SET SHOWED A DAY GONE BY (pressed just past an ordinary midnight, nothing redrawn — his
     D2962, 29 Nov 26, replacing the builder's own choice (f), which reused D2730 Q13's "…row changed while it was open…"
     words and dropped the typing; those words stay for an open row): nothing is sent, the form is KEPT as typed, the
     app is asked to repaint (notify) so the box shows today, and his D2962 note is said once — with a callsign typed or
     none. Through the press's one batch (addWrite: the repaint and the note are this press's own, then any other piece
     of open work judged beside it), so the draw after says nothing over it. A second press sends the new day. ONLY
     WHERE A SECOND PRESS COULD ADD — his right there still standing (adminThere; fix round 3 — all four readers of
     rounds 1–2: Astra F1, the fresh Opus's proof 2 A, the security reader's S1): his right there lost at the same
     midnight with nothing redrawn, D2962's note told him to press a button the next draw takes away, on a squadron he
     can no longer add to. Such a press is refused in the door's own words ((d)), and the day gone by is never
     written: a Plan lowered or a master mark taken goes on to the door below, which asks his right there before the
     date (state/roster-add.ts newHomeProblem before postInProblem, in addRosterPerson and in state/accounts.ts
     addPersonAndAccount alike); made a member, the press itself refuses, the bullet above — the day is handed to
     nothing. (A press judged `changed` for another reason, his right standing — the page's squadron changed under the
     form, nothing redrawn — still takes D2962's path, so it does not reach the door with yesterday's date; the next
     draw then closes the form: no ruled words fit that case — open, filed for him, [MSQ-S2-D2826-LEADS] lead 6.)
   - OTHERWISE IT GOES TO THE DOOR, FOR THE SQUADRON THE FORM WAS OPENED ON (`on.unit` — never the page's squadron read
     again: the brief's §3.10). Judged unchanged, that is the page's squadron, the squadron in view (D2729 Q1), and the
     door does as before. Judged changed by anything but his move, his session still his and still giving him the admin
     role — his right to add there lost by a Plan lowered or a master mark taken — the press is never a silent no-op
     ((d)): the door's own refusal is said ("Only an admin can add a person", its backstop for a squadron not his —
     state/roster-add.ts newHomeProblem), the form left as typed; it can never add the man to another squadron. (His
     own pick with nothing redrawn — the reading: the same door, for the squadron the screen still shows.)
   The day sent is `day`. (A plain function, out of UsersPanel, for the same reason addFormDiffers is.) */
function pressAdd(a: AddWork, day: string, p: { addFound: () => void; addWrite: (write: () => void) => void; reset: () => void }): void {
  const why = judgeAdd(a)
  if (why === 'moved' || why === 'joined') { p.addFound(); return }
  if (!stillHim()) { notify(); return }
  const t = a.typed
  const who = t.np.cs.trim()
  if (sessionLapsed() && !adminByAccount(a.on.unit)) { p.addWrite(() => { done(notAdminAddWords(!!t.name.trim()), '') }); return }
  if (dayGone(t, day) && adminThere(a.on.unit)) { p.addWrite(() => { notify(); sayChanged([newDayWords]) }); return }
  const nm = t.name.trim().toLowerCase()
  const ok = nm ? `${who} added — ${nm} can sign in now` : `${who} added to the roster — set flight and quals on the Quals page`
  p.addWrite(() => { if (done(addPersonAndAccount(t.name, t.np, t.role, day, a.on.unit), ok)) p.reset() })
}
/* IS THIS MAN'S ROW ON THE LIST AS IT IS DRAWN: not hidden by a tick or the search, his Archived fold open — or in one of
   the other squadrons' groups (U3 — his D2629, D2652 N13 c). A group's fold never hides an open row: the group holding
   the open row is drawn open while the row is open (the U3 brief's R5 and decision 3 — the red team's Opus 3.2), and his
   own press folding it closes the row first (his D2654 E9h — UsersPanel's pressFold); so the only man asked of a group
   is one the page draws, or one a landing opens his group for (useRingLanding). "From other squadrons" and its "View
   only" are groups the same way (U5's Pass B1 — the brief's R7: the fold holding the open row is held open, the block
   with "View only"), and Outgoing and Incoming (U5's Pass C — his D3081: a man coming or going stands there alone). */
const rowInView = (v: UsersView, pid: string | null, archOpen: boolean): boolean =>
  !!pid && (v.groups.some(g => g.rows.includes(pid)) || (archOpen && v.archived.includes(pid))
    || GROUP_AT.some(at => placeHolds(v, pid, at)) || v.folds.some(f => f.rows.includes(pid)))
/* THE FOLDS, HIS OWN (U3 — his D2629, D2652 N13 c; the brief's R1, R4; the Archived fold's with them since U4 — R3a, A5,
   under ARCHIVED): `tap` — his taps, each heading folded until he opens it, kept while the page is mounted; `q` — his
   presses while the search as it stands is typed, let go the moment it changes, so a heading the search opened that he
   folds stays folded until the search changes. Which is open is the model's one rule (usersfilter-model.ts foldIsOpen —
   the group holding the open row; else, while a search is typed, his press during it, or a match or his tap; else his
   tap), so clearing a search puts every fold back as he left it, the Archived fold included. */
type Folds = FoldChoices
const NO_FOLDS: Folds = NO_CHOICES
/* where the page draws a man's row: People (`PEOPLE_AT`), Outgoing (OUTGOING), Incoming (INCOMING), "From other
   squadrons" (OTHERS) or its "View only" (VIEW_ONLY), or the squadron of a folded group. (U5's Pass B1 and C — the
   brief's decision 4, Pass 0's item 18: U5's four keys are the model's own fold keys, 'outgoing', 'incoming', 'others'
   and 'viewonly' — never a squadron's id ('u…'), never '' or ARCH_AT's '#', holding no '|' (Escape's `place|pid`) — so
   the place a row is held in is the very fold the model holds open on it, and a group's key is its place's.) */
const PEOPLE_AT = ''
/* U5's places, in the order openPlace asks them: the squadron's own men coming or going first (Outgoing, Incoming — never
   a man of the block or of a fold, so they sit with People), then the block's named rows and its "View only", which stay
   ahead of the squadrons' folds (his D3084) */
const GROUP_AT: readonly string[] = [OUTGOING, INCOMING, OTHERS, VIEW_ONLY]
/* …and the list each draws its rows in (Escape's readers, below) */
const GROUP_LIST: Readonly<Record<string, string>> = { [OUTGOING]: '#accOutList', [INCOMING]: '#accInList', [OTHERS]: '#accOtherList', [VIEW_ONLY]: '#accViewList' }
/* the rows a place draws on this list: one of U5's groups, by its key */
const groupRows = (v: UsersView, at: string): string[] =>
  at === OUTGOING ? v.outgoing.rows : at === INCOMING ? v.incoming.rows : at === OTHERS ? v.others.rows : v.viewOnly.rows
/* does this place hold him on this list */
const placeHolds = (v: UsersView, pid: string, at: string): boolean =>
  at === PEOPLE_AT ? v.groups.some(g => g.rows.includes(pid))
    : GROUP_AT.includes(at) ? groupRows(v, at).includes(pid)
      : v.folds.some(f => f.unit === at && f.rows.includes(pid))
/* THE PAGE'S OWN MAN'S ONE STANDING (U5's fix round 2 — the read of four's Fable 1 and 2): People, Outgoing and Incoming
   are one standing for a man of the page's own — he is in exactly one of them (his D3081), and he moves between them by
   no act of anyone on this page (a posting landing at midnight; a posting set, moved or undone through the Leave War's
   door) with nothing about his rights changed. So where a row he put away — or the other piece of open work at a press —
   is asked whether its man still stands as he stood, a move among the three is the same standing: the row follows him,
   his typing kept, no note, as a row on the page does (R8). The block's fact (`blockAt`, R8a) stays exact, and so does
   the pressed row's own press (UsersPanel's listedNow): a press on a screen still showing him where he no longer stands
   is refused, as ruled. */
const OWN_AT: readonly string[] = [PEOPLE_AT, OUTGOING, INCOMING]
/* does he stand among the page's own on this list (People, Outgoing or Incoming) */
const ownStanding = (v: UsersView, pid: string): boolean => OWN_AT.some(at => placeHolds(v, pid, at))
/* …and did the screen that held the row show him so — on People, or his row's place Outgoing or Incoming */
const ownAsHeld = (people: boolean, place: string | null): boolean => people || place === OUTGOING || place === INCOMING
/* the same place, People, Outgoing and Incoming read as one */
const samePlace = (a: string | null, b: string | null): boolean =>
  a === b || (a !== null && b !== null && OWN_AT.includes(a) && OWN_AT.includes(b))
/* WHERE THE OPEN ROW IS DRAWN — ONE OPENED ROW A PAGE (the U3 brief's decision 1 — the red team's Opus 3.1, his D2730 Q6's
   rule): a man of another squadron holding a right in the page's squadron stands in "From other squadrons" and under his
   home's heading (D2652 N4; on People until U5 moved the Plan holders off it — the U5 brief's R3), and his row opens in
   the one place he pressed it (`at`); while that place holds him it is drawn there and nowhere else. A regrouping by no
   act of his (a Plan taken or lowered, his Undo) takes the row to where he now stands — People first, then the block's
   named rows, then its "View only", then his group (U5's R8: a Plan lowered to View carries it into "View only"; a Plan
   ended, under his home's heading) — so it is never dropped (R5: "a regrouping never drops what he picked"); null where no
   list holds him (his search or a tick hides him). HIS SEARCH TAKES IT THE SAME ROAD (U5's Pass B2 — his D3084, his
   question 59): while a search is typed his home's fold leaves out a man the block shows (shown once — the model's R6),
   so a row pressed open in that fold no longer finds him there and is drawn in the block (or its "View only"), what he
   picked kept; cleared, the fold holds him again and the row is back where he pressed it (`at` is never rewritten). The
   search is his own act (PageAt's `q`), so the judge never reads the move as his row leaving the list.
   A MAN OF THE SQUADRON'S OWN COMING OR GOING (U5's Pass C — his D3081) stands in one place only — People, Outgoing or
   Incoming, never two — so his row needs no choosing; the same road carries it where the day takes him (the brief's R8: a
   posting's day passing — past midnight Outgoing → People, a post-in come Incoming → People; a posting set or undone by
   another admin the other way). People, Outgoing and Incoming are asked first, the page's own men, then the block, which
   stays ahead of the folds (D3084). */
function openPlace(v: UsersView, pid: string | null, at: string): string | null {
  if (!pid) return null
  if (placeHolds(v, pid, at)) return at
  return [PEOPLE_AT, ...GROUP_AT].find(x => placeHolds(v, pid, x)) ?? v.folds.find(f => f.rows.includes(pid))?.unit ?? null
}
/* (IS A GROUP DRAWN OPEN — the page's own rule moved to the model at U4, one place: usersfilter-model.ts foldIsOpen;
   read from the view's `order`) */
/* THE OPEN ROW ON THE PAGE, FOR ESCAPE (useEscRow's `row`): named `place|pid` — the list its place names (People's, a
   group's, the Archived fold's), his row in it; else his row wherever the page draws it, the open one first */
const ARCH_AT = '#'
function escRowAt(key: string): HTMLElement | null {
  const cut = key.indexOf('|'), at = key.slice(0, cut), who = `.acc-row[data-person="${CSS.escape(key.slice(cut + 1))}"]`
  const list = at === ARCH_AT ? '#accArchList' : at === PEOPLE_AT ? '[data-testid="acc-groups"]'
    : GROUP_AT.includes(at) ? GROUP_LIST[at]
      : `[data-testid="acc-folds"] .acc-list[data-unit="${CSS.escape(at)}"]`
  return document.querySelector<HTMLElement>(`${list} ${who}`)
    ?? document.querySelector<HTMLElement>(`.od-row-on${who}`) ?? document.querySelector<HTMLElement>(who)
}
/* …AND WHERE THE KEYS GO ONCE ESCAPE HAS CLOSED IT (useEscRow's `back`). ONE EXIT (fix round 4 — the read of four on
   round 3, R4-1 and R4-2; his D2404, D2238: the same promise had broken three times here, each time on a road that
   returned before the last resorts): the function only LISTS candidates, in order, and its one tail returns the first
   the page draws. Every key — People's, a group's, the Archived fold's — goes through that tail, and the search box,
   which the page always draws, is always last: so the answer is never nothing, never the page body.
   THE ORDER, FOR EVERY KEY:
   1. HIS PLACE, where the row was open — that exact row's button where it is still drawn; else the heading over that
      list: a group's heading (the group stood open only because it held the open row, and folded back as he left it
      the moment the row closed — R4, fix round 2's R2-2: no heading press is made up to keep the keys), or the Archived
      fold's button for a row opened in that fold (R4-1: the man deleted unseen, the fold still standing over other
      men). People has no heading. The nearest thing still on the page where he was working (the design guide §2: the
      opener, or the nearest sensible place when it is gone); never another copy of the man while a row or heading of
      his place stands (round 2: never his other copy on People — he did not open that one).
   2. WHERE HE STANDS TODAY (fix round 3's R3-1 — a Plan gone, a move, with nothing redrawn): his row under his home's
      heading where it is drawn, else that heading — only for a man live today — an archived or deleted man stands under
      no heading (fix round 5: a group lists live men only, so Enter on it would open a list that does not hold him).
   3. His row wherever the page still draws it.
   4. The Archived fold's button — ONLY for a man that fold holds: archived, NOT deleted, of the page's own squadron
      (R4-2: for any other man, Enter there would open other men's archived records).
   5. The search box.
   (A man moved between two other squadrons unseen: the old squadron's heading, step 1, comes before his row where he
   now stands, step 2 — round 3's order, kept: the keys stay where he was working.) */
function escBackAt(key: string): HTMLElement | null {
  const cut = key.indexOf('|'), at = key.slice(0, cut), pid = key.slice(cut + 1)
  const folds = '[data-testid="acc-folds"]', who = `.acc-row[data-person="${CSS.escape(pid)}"] .acc-tap`
  /* a squadron's group: his row in it, then its heading */
  const under = (u: string | null): string[] => (!u ? []
    : [`${folds} .acc-list[data-unit="${CSS.escape(u)}"] ${who}`, `${folds} [data-fold="${CSS.escape(u)}"]`])
  const ARCH_HEAD = '#accArchToggle', man = P(pid)
  const live = !!man && !man.archived && !man.deleted
  /* (one of U5's groups — Outgoing, Incoming (Pass C), "From other squadrons" (Pass B1): his row in it, then its heading;
     "View only" — his row in it, its pill, then the block's heading, which folds back over it where the block stood open
     only on his row) */
  const head = (g: string) => `[data-group="${g}"]`
  const place = at === ARCH_AT ? [`#accArchList ${who}`, ARCH_HEAD]
    : at === PEOPLE_AT ? [`[data-testid="acc-groups"] ${who}`]
      : at === VIEW_ONLY ? [`${GROUP_LIST[VIEW_ONLY]} ${who}`, head(VIEW_ONLY), head(OTHERS)]
        : GROUP_AT.includes(at) ? [`${GROUP_LIST[at]} ${who}`, head(at)] : under(at)
  const archHoldsHim = !!man?.archived && !man.deleted && !foreignHere(pid)
  const order = [...place, ...(live ? under(homeOn(pid, todayIso())) : []), who, ...(archHoldsHim ? [ARCH_HEAD] : []), '#accFind']
  for (const sel of order) { const el = document.querySelector<HTMLElement>(sel); if (el) return el }
  return null
}
/* the words on a group's heading, the arrow as the Archived fold's: "▸ 142 · 38 people" (D2629; W6.folded) */
const foldWords = (f: UsersFold, open: boolean): string => `${open ? '▾' : '▸'} ${f.head}`
/* A GROUP'S HEADING THAT FOLDS (S2's step U5 — the brief's R7; his D2650; built as the approved drawings built it, chat
   230's REPORT §"The one drawing"): the page's own heading look (.adm-sub, as "People · 10") holding a plain button, the
   fold mark before the words (▾ open, ▸ folded — WN.open / WN.closed), `aria-expanded`, in the keys' reach; `data-group`,
   never `data-fold` (Pass 0's D4 — `[data-fold]` stays a squadron's fold). One piece for "From other squadrons" now and
   for Outgoing and Incoming in Pass C — never a copy each (the brief's §5 Pass B). */
function GroupHead(p: { id: string; group: string; open: boolean; words: string; onPress: () => void }) {
  return (
    <h4 className={'adm-sub od-ghead' + (p.open ? '' : ' od-shut')} id={p.id}>
      <button type="button" className="od-fold" data-group={p.group} aria-expanded={p.open} onClick={p.onPress}>
        <span className="od-mk">{p.open ? '▾ ' : '▸ '}</span>{p.words}
      </button>
    </h4>
  )
}
/* "FROM OTHER SQUADRONS" (S2's step U5, Pass B1 — his D2641, D2652 N3 b–e, N4, N13 e; the brief's R2, R7; drawn s2-08,
   s2-13, s2-14, s2-37, chat 230's q59-rec-* and q00-empty-fold): who from outside holds Plan or View of the page's
   squadron, and the other squadrons' master admins — the model's `others` and `viewOnly` (usersfilter-model.ts placesOf),
   drawn exactly as the model answers them. Its heading with its whole count, none when nobody (W6.fromOther); open, its
   named rows — each man's short row, wearing his squadron's grey number (he stands outside his heading, N4) — then "▸ View
   only · n" in the squadron folds' look (W6.viewOnly), closed at first; nobody — one grey line (W6.nobodyOutside). A
   Filter tick that hides everyone in it, with no search: "Nobody matches." under the heading in a class of its own, never
   a second #accNoMatch, and "View only" staying, opening to nothing (his D3085). A container of its own, outside People's
   and the folds' (Pass 0's D3). */
type DrawRow = (pid: string, at: string) => React.ReactNode
/* ONE GROUP WITH A HEADING THAT FOLDS (S2's step U5 — the brief's §5 Pass B: "one small piece used three times, not three
   copies"): its container (a test id of its own — Pass 0's D3), its heading (GroupHead), and, open, what leads it (the
   block's empty line), "Nobody matches." where a Filter tick with no search hides everyone in it (his D3085 — in a class
   of its own, never a second #accNoMatch), its rows in a list of its own, then what follows them (the block's "View
   only"). Each row through the page's own `row`, at the group's place key. */
function FoldGroup(p: {
  box: string; testid: string; head: string; list: string; at: string; g: PageGroup; words: string; emptied: boolean
  row: DrawRow; press: (at: string) => void; lead?: React.ReactNode; children?: React.ReactNode
  /* (inside another squadron's fold — SquadronParts: its list is that squadron's, `data-unit`, as the fold's own is) */
  unit?: string
}) {
  return (
    <div className="od-grp" id={p.box} data-testid={p.testid}>
      <GroupHead id={p.head} group={p.at} open={p.g.open} words={p.words} onPress={() => p.press(p.at)} />
      {p.g.open && (
        <>
          {p.lead}
          {p.emptied && <p className="adm-note od-gline od-gnomatch">Nobody matches.</p>}
          {p.g.rows.length > 0 && <div className="acc-list od-list" id={p.list} data-unit={p.unit}>{p.g.rows.map(pid => p.row(pid, p.at))}</div>}
          {p.children}
        </>
      )}
    </div>
  )
}
function OthersBlock(p: {
  others: PageGroup; viewOnly: PageGroup; unit: string; searching: boolean; row: DrawRow; press: (at: string) => void
}) {
  const { others: o, viewOnly: vo } = p
  return (
    <FoldGroup box="accOthers" testid="acc-others" head="accOtherHead" list="accOtherList" at={OTHERS} g={o}
      words={o.count ? `From other squadrons · ${o.count}` : 'From other squadrons'} row={p.row} press={p.press}
      emptied={!p.searching && o.count > 0 && o.rows.length === 0 && vo.rows.length === 0}
      lead={!o.count && <p className="adm-note od-gline" id="accOtherNone">{`Nobody from another squadron plans or views ${numOf(p.unit)}.`}</p>}>
      {vo.shows && (
        <div className="od-arch" id="accViewOnly">
          <button className="abtn" id="accViewToggle" data-group={VIEW_ONLY} aria-expanded={vo.open} onClick={() => p.press(VIEW_ONLY)}>
            {`${vo.open ? '▾' : '▸'} View only · ${vo.count} ${vo.count === 1 ? 'person' : 'people'}`}
          </button>
          {vo.open && <div className="acc-list od-list" id="accViewList">{vo.rows.map(pid => p.row(pid, VIEW_ONLY))}</div>}
        </div>
      )}
    </FoldGroup>
  )
}
/* OUTGOING AND INCOMING (S2's step U5, Pass C — his D2643, D2650, D3081, D3082, D3083, D3085, D3086; the brief's R4, R7;
   drawn s2-23 for the groups' look, q57-rec1, q60-rec1, q61-rec1): the squadron's own men with a posting out, or a
   post-in, still to come — the model's `outgoing` and `incoming` (usersfilter-model.ts placesOf), by date, soonest first,
   A to Z within a date. Each where it shows (on the page while anyone is in it, N13 e; while a search is typed only on a
   match — D2647), Outgoing first; its heading "Outgoing · 3" (W6.outgoing / W6.incoming) with its whole count; open at
   first (D2650); his rows his full People row (PersonRow at the group's place — sign-in, dots, badge, the amber tag,
   "you"), opening as People's opens (D2730 Q6, D3082); no column heads (s2-23). A Filter tick that hides everyone in one,
   with no search: its heading and "Nobody matches." (D3085). */
const MOVING = [[OUTGOING, 'Outgoing', 'accOutgoing', 'acc-outgoing', 'accOutHead', 'accOutList'],
  [INCOMING, 'Incoming', 'accIncoming', 'acc-incoming', 'accInHead', 'accInList']] as const
function MovingGroups(p: { grp: (k: string) => PageGroup; searching: boolean; row: DrawRow; press: (at: string) => void }) {
  return (
    <>
      {MOVING.map(([at, word, box, testid, head, list]) => {
        const g = p.grp(at)
        return g.shows && <FoldGroup key={at} box={box} testid={testid} head={head} list={list} at={at} g={g} words={`${word} · ${g.count}`}
          emptied={!p.searching && g.rows.length === 0} row={p.row} press={p.press} />
      })}
    </>
  )
}
/* ANOTHER SQUADRON'S FOLD, OPENED, LAID OUT AS ITS OWN PAGE IS (his D3166, 3 Dec 26 — card 84's A, drawn c84-a-d and
   c84-a-p; narrowing D3128's one list): where anyone of the squadron is leaving or joining (the model's `parts` —
   usersfilter-model.ts partsOf, the own page's one rule), "People · n" in the own page's People heading look, then
   "Outgoing · n" and "Incoming · n" as the own page's folding headings (FoldGroup — the same piece, never a copy), each
   counting its whole rows, its men leaving or joining by date, each wearing the tag his own squadron's page draws
   (ShortSub). Each part shows as the own page's does: with no search, a part with anyone in it (People always), "Nobody
   matches." where a tick empties it (his D3085), nothing under "People · 0" (D3099); while a search is typed, only a part
   with a match (D2647). Outgoing and Incoming fold, open at first (D2650), by the page's one fold rule (foldIsOpen —
   their keys `partKey`, never a squadron's id, never one of U5's keys); a part holding the open row is held open. Every
   row is still the squadron's fold's own (`row(pid, unit)`, its list `data-unit` the squadron's), so the open row's place,
   Escape and the bell's landing read the fold as before. */
const PARTS = [['outgoing', 'Outgoing', 'Out'], ['incoming', 'Incoming', 'In']] as const
const partKey = (unit: string, part: 'outgoing' | 'incoming'): string => `${unit}>${part}`
/* the part of a squadron's fold a man stands in, Outgoing's or Incoming's key — none for People, which never folds */
const partOf = (v: UsersView, unit: string, pid: string | null): string[] => {
  const x = v.folds.find(f => f.unit === unit)?.parts
  return !x || !pid ? [] : PARTS.flatMap(([k]) => (x[k].rows.includes(pid) ? [partKey(unit, k)] : []))
}
function SquadronParts(p: {
  f: UsersFold; parts: FoldParts; searching: boolean; row: DrawRow
  open: (at: string, rows: string[]) => boolean; press: (at: string, open: boolean) => void
}) {
  const { f, parts } = p
  const ppl = parts.people
  return (
    <>
      {/* (People in a group's box, as the drawing set it — the group's spacing — under the own page's People heading look) */}
      {(!p.searching || ppl.rows.length > 0) && (
        <div className="od-grp" data-testid="acc-fold-people">
          <h4 className="adm-sub">People · {ppl.count}</h4>
          {ppl.rows.length > 0
            ? <div className="acc-list od-list" data-unit={f.unit}>{ppl.rows.map(pid => p.row(pid, f.unit))}</div>
            : !p.searching && ppl.count > 0 && <p className="adm-note od-gline od-gnomatch">Nobody matches.</p>}
        </div>
      )}
      {PARTS.map(([k, word, s]) => {
        const x = parts[k], at = partKey(f.unit, k)
        if (p.searching ? !x.rows.length : !x.count) return null
        const g: PageGroup = { key: `sqn:${f.unit}`, onPage: true, rows: x.rows, shows: true, open: p.open(at, x.rows), count: x.count }
        return <FoldGroup key={k} box={`accF${s}-${f.unit}`} testid={`acc-fold-${k}`} head={`accF${s}Head-${f.unit}`} list={`accF${s}List-${f.unit}`}
          unit={f.unit} at={at} g={g} words={`${word} · ${x.count}`} emptied={!p.searching && x.rows.length === 0}
          row={pid => p.row(pid, f.unit)} press={() => p.press(at, g.open)} />
      })}
    </>
  )
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- the page holds the one record of open work, its press paths and the bell's landing in one set of state; split, the order its hooks and effects run in would move under the security-read guard; the per-squadron edit-rights branching; U3's folds and the open row's place (one opened row a page) took it past 300 lines, and they read the same state; the split filed for the tidiness audit before the database step ([USERS-PANEL-SPLIT], D486)
export function UsersPanel(p: { shown?: boolean; openNew?: number; ring?: Ring; whole?: number; jumpsAt?: HTMLElement | null; openUsers?: () => void } = {}) {
  /* ALL OPEN WORK — the open row and Give access, each with what it was started on, its copy and what he typed (OpenWork,
     the plan's §1.1): the one record, judged on every draw by useOpenWorkJudged, which alone writes it in a draw */
  const [work, setWork] = useState<OpenWork>(NO_WORK)
  const editing = work.row?.pid ?? null, editOn = work.row?.on ?? null, typed = work.row?.typed ?? null
  /* …and the page around the open row as it stood at the last draw (PageAt, above) — set by `toggle`, held again by the
     judging on every draw the row survives; `wrote` counts the open row's own writes that left it open */
  const [seen, setSeen] = useState<SeenAt | null>(null)
  const [wrote, setWrote] = useState(0)
  /* THE OPEN ROW'S OWN WRITE THAT LEFT IT OPEN (the archived row's Save name): counted, so his leaving the list by it is
     never read as a change made under the admin — and A FRESH COPY taken, the store read after the write, so the row's
     own action never trips its guard (the press asked again first, so nothing else differs; the squadron in view is
     kept as held, and who is looking).
     (The seventh round's keeping of the copy's post-in date went with the eighth: the copy holds no date, and a date he
     picked keeps its own mark across Save name — the plan's §1.3.) */
  const ownWrite = useCallback((pid: string) => {
    const fresh = judgedNow(pid)
    setWrote(n => n + 1)
    setWork(w => (w.row && w.row.pid === pid ? { ...w, row: { ...w.row, on: { ...fresh, view: w.row.on.view, actor: w.row.on.actor } } } : w))
    /* (…and the list as it stood when the row was last on the page says nothing of him after his own rename: let go, and
       taken afresh at the next draw his row is on the page — SeenAt's `at`) */
    setSeen(s => (s ? { ...s, at: null } : s))
  }, [])
  const setRowTyped = (t: Typed) => setWork(w => (w.row ? { ...w, row: { ...w.row, typed: t } } : w))
  const setGiveTyped = (t: GiveTyped) => setWork(w => (w.give ? { ...w, give: { ...w.give, typed: t } } : w))
  /* OPENING WORK — THE ONE PLACE AN ENTRY IS PUT IN (the plan's §2.7): a row (`toggle`) or Give access (its button).
     NOTHING OPENS FOR A MAN WHO IS NOT, BY HIS ACCOUNT TODAY, AN ADMIN OF THE PAGE'S SQUADRON (the fifth round — the
     security reader's finding 1b; adminThere — and, since the eighth, for Give access too: opus2 F7 of the plan's red
     team): the page may still be standing after another admin made him a member, or suspended him, with nothing redrawn.
     Where his session no longer stands the app is asked to repaint, so it ends his session or makes it again at once
     (ui/App.tsx) — the press itself opens nothing and says nothing. It replaces what the slot holds: where the slot's form
     holds two or more boxes changed, the press asks "Discard what you typed?" first (his D3413 139 A, narrowing D2821 —
     `toggle` and `openGive` below, G1-5); with fewer it replaces it without a word, as before (D2821).
     "+ Add a person" (his D2826): its entry is taken only while the form is closed — an open form is kept as it is ((j)). */
  const openWork = (slot: Slot, entry: RowWork | GiveWork | AddWork): boolean => {
    if (!adminThere(pageUnit('own'))) { if (sessionLapsed()) notify(); return false }
    setWork(w => (slot === 'row' ? { ...w, row: entry as RowWork } : slot === 'give' ? { ...w, give: entry as GiveWork }
      : w.add ? w : { ...w, add: entry as AddWork }))
    return true
  }

  /* an opened row's editor found, on a draw of its own, that the row changed under it (useJudgedOnDraw): the page draws
     again, and its judging (below, once the list is worked out) closes the row and says so. One name for the whole life
     of the page, so an editor's effect runs once for it. */
  const [, setJudgedAgain] = useState(0)
  const judgeAgain = useCallback(() => setJudgedAgain(n => n + 1), [])
  const [find, setFind] = useState('')
  /* the folds, his own (Folds, above — U3's, and since U4 the Archived fold's too, under ARCHIVED: his tap, and his press
     during this search — the walk's design, Fable R7: a press folds it while a search matches; R3a: clearing the search
     no longer wipes his tap), and where the open row was pressed open: People or a group (`openAt` — openPlace, above:
     one opened row a page) */
  const [folds, setFolds] = useState<Folds>(NO_FOLDS)
  const [openAt, setOpenAt] = useState(PEOPLE_AT)
  /* THE ARCHIVED FOLD HELD OPEN ON HIS OPEN ARCHIVED ROW (U4's fix round 2 — `archOver`, the archived man whose open row
     the fold has been drawn on, or whose row he pressed open in it — fix round 3; read where the list is worked out,
     below: `archHeld`) */
  const [archOver, setArchOver] = useState<string | null>(null)
  /* "ADD A PERSON"'S TYPING IS THE PAGE'S RECORD'S (his D2826 — AddWork, above): what he typed, each field with its mark,
     written by functional writes, as the row's and Give access's are. The Post in box he never set shows today, worked
     out in this very draw (`addDay`) — that day is the box's value AND the date Add sends (the plan's §8 / §1.3): an
     untouched form left open past midnight shows the new day, and is still not counted (K2b — its marks are empty). */
  const addT = work.add?.typed ?? null
  const setAddTyped = (f: (t: AddTyped) => AddTyped) => setWork(w => (w.add ? { ...w, add: { ...w.add, typed: f(w.add.typed) } } : w))
  const addDay = addT && addT.set.postIn ? addT.postIn : effectiveToday()
  /* (Add a person's Home squadron box is gone — his D2729 Q1, 26 Nov 26: a new man always joins the squadron in view, for
     every admin on every page; the helper that offered its choices went with U3) */
  /* ADD A PERSON OPENS IN PLACE, UNDER THE PAGE'S TOP ROW (his D2599, D2628, D2655, D2652 N13 i): folded until "+ Add a
     person" is pressed. While it is open the opener is NOT on the page — never two add buttons on screen at once (his
     D2726, D2729 Q10). Only Cancel or Escape folds it — its entry let go, so a fold never keeps typing a later step would
     have to count (the plan's Opus F-h) — and the one judge closes it (his D2826); an add empties it and leaves it open
     for the next man, its entry taken again. Open exactly while the record holds its entry. */
  const adding = !!work.add
  /* the filter's ticks (D2335 — ui/usersfilter-model.ts); kept while the page is open, as the search is */
  const [filt, setFilt] = useState<UsersFilter>(NO_FILTER)
  /* A CHANGE OF THE SQUADRON IN VIEW OPENS ITS LIST WHOLE (his D3315, 5 Dec 26 — "A1", stating his D3293 "A" whole: "it's a
     new page"; the drawing docs/mock/2026-12-04-users-switch-clears/): the Filter's ticks and the search go, and the
     search's presses on the groups with them (Folds' `q`) — at EVERY change of the page's squadron, whatever made it: the
     squadron picker, a bell line or "Edit on 142 →" bringing another squadron, his own move at midnight, a pick made while
     another Admin card shows (this list stays mounted there). Until 5 Dec they carried over a pick, the builder's choice
     when the Squadron ticks were retired (D2654). Within one squadron nothing here runs: a jump (D3305, D3289) and a bell
     line about a man of the squadron in view (D3007) keep what they keep. Held while drawing, as UsersJumps holds its
     `unitWas`, so no frame draws the new squadron narrowed; read by the landing below in this same draw (`moved`).
     …AND WHERE HE ASKED FOR THE PAGE WHOLE (`whole` — "Make an admin on 150 →", his D4720), its squadron in view already or
     not: the line at the top tells him to open a member, whom an old search could hide. Each press by its number, once. */
  const unitNow = pageUnit('own')
  const [listUnit, setListUnit] = useState(unitNow)
  const [wholeSeen, setWholeSeen] = useState(0)
  const whole = p.whole ?? 0
  const moved = listUnit !== unitNow || (whole !== 0 && whole !== wholeSeen)
  if (moved) {
    setListUnit(unitNow); setWholeSeen(whole)
    if (find) setFind('')
    if (filt !== NO_FILTER) setFilt(NO_FILTER)
    setFolds(fo => (Object.keys(fo.q).length ? { ...fo, q: {} } : fo))
  }
  /* (the search and the ticks as this draw's landing must read them: already gone where the squadron just changed) */
  const findIn = moved ? '' : find, filtIn = moved ? NO_FILTER : filt
  const addRef = useRef<HTMLDivElement>(null)
  const csRef = useRef<HTMLInputElement>(null)
  const openRef = useRef<HTMLButtonElement>(null)

  /* D216, D227 — the list has been on this admin's screen: his bell goes out */
  useEffect(() => {
    /* (the requests SHOWN — the page's squadron's — never the whole list: another squadron's stays new, §5, R-O9) */
    const here = pageUnit('own')
    if (!p.shown || !unseenRequests().some(r => r.unit === here)) return
    const bad = markRequestsSeen()
    if (!bad) notify()
  })
  /* Quals' "+ Add person" (D217): the form in view, the callsign box ready — after the render that drew it (the walk,
     26 Sep 26: a focus asked on a timer landed before the real browser had drawn the box) */
  /* …the form opened for it at the top of the page (D2628 C11), so the scroll only brings the top into sight — no scroll
     to a foot. The opener's own press asks the same focus (-1: any value but 0). */
  const wantFocus = useRef(0)
  /* (useOpenRequest, above: declared before the focus effect, so its own effect runs first in the same commit) */
  const openAdd = useOpenRequest(p.openNew, wantFocus)
  /* ON A DESKTOP THE PAGE GOES BACK TO ITS TOP (his D3102, card 67: "Pressing '+ Add a person' from halfway down brings the
     page back to its top, the form opening under the row as today"; U6 fix round 1 — walker D's F6): the stuck row can be
     pressed from anywhere down the list, and "nearest" brought the form only to the foot of the stuck band — the page
     stopped 64px short of its top, the card's "USERS" head out of sight. Now the page is put at its top, as Quals' opener
     already lands it, the form 10 under the row in sight there, and the keys go to Callsign asking no scroll of their own.
     A phone keeps its own: its "+ Add a person" is not pinned, so it is pressed only near the top. */
  useEffect(() => {
    if (!wantFocus.current || !csRef.current) return
    wantFocus.current = 0
    if (HOOKS.isPhone()) { addRef.current?.scrollIntoView?.({ block: 'nearest' }); return }
    if (window.scrollY) window.scrollTo(0, 0)
    csRef.current.focus({ preventScroll: true })
  })

  /* a bell's posting line landing here ([POSTOUT-RUN-NOTICE]) — useRingLanding, above: a landing for another man closes
     the open row, and says so for this draw (`closedNow`), in which the row is no longer the page's to judge — the page's
     one judging closes it (useOpenWorkJudged) */
  const listedWithoutSearch = (pid: string, f: UsersFilter): boolean =>
    rowInView(usersView(pageUnit('own'), todayIso(), '', f), pid, !!P(pid)?.archived)
  /* (…and whether the search as it stands finds him — his fold opened for him by the landing where he is archived) */
  const foundNow = (pid: string): boolean =>
    rowInView(usersView(pageUnit('own'), todayIso(), findIn.trim().toLowerCase(), filtIn), pid, !!P(pid)?.archived)
  /* (…and the folds to open for him where he is not on People, with the search let go — R8, his D2730 Q4: since U5's
     Pass B1 a man who stands in "From other squadrons" first (the brief's R9; drawn s2-34), "View only" opened for him
     with the block it sits in (A4, O4), each written to his no-search choices; since Pass C a man coming or going, Outgoing
     or Incoming — where he alone stands (his D3081); else his squadron's group, as before) */
  const landFold = (pid: string, ff: UsersFilter): string[] => {
    const v = usersView(pageUnit('own'), todayIso(), '', ff)
    const at = openPlace(v, pid, PEOPLE_AT)
    /* (…and under another squadron's fold, the part of it he stands in — his D3166: SquadronParts) */
    return at === null || at === PEOPLE_AT ? [] : at === VIEW_ONLY ? [OTHERS, VIEW_ONLY] : [at, ...partOf(v, at, pid)]
  }
  const { ringPid, closedNow, openFor } = useRingLanding(p.ring, editing, { setFind, setFilt, setFolds, filt: filtIn, listed: listedWithoutSearch, found: foundNow, landFold })
  /* (the row a landing opens is pressed open on People: one opened row a page, openPlace) */
  if (openFor && openAt !== PEOPLE_AT) setOpenAt(PEOPLE_AT)
  const openPid = closedNow ? null : editing, openOn = closedNow ? null : editOn

  const hasName = !!addT?.name.trim()
  /* (after an add that succeeds: the entry emptied and taken again, the form staying open for the next man) */
  const resetAddForm = () => { eatSecondPress(); setWork(w => (w.add ? { ...w, add: addFrom() } : w)) }
  /* …AND WHETHER THIS SECTION IS IN SIGHT: the Admin page's own `shown`, handed on as it is. The guard's note named the
     section by it — his "save or cancel the open row on Users", D2627 A6, said while the open row on Users, "Add a
     person" or "Give access" was held and another Admin section showed — until KR-5 took those words out (his D2825: a
     door now closes the work); nothing reads it now — kept for G1-1 (KR-5 brief, Part B; ui/guard.ts usersOutOfSight) */
  useGuardSection('users', !!p.shown)
  /* Add — the press judges first (pressAdd, above): the record and the day of the draw whose press this is */
  const add = () => { if (work.add) pressAdd(work.add, addDay, { addFound: () => { eatSecondPress(); addFound() }, addWrite, reset: resetAddForm }) }
  /* Cancel, and Escape as it leaves an opened row ((p), his D2396): the form's entry let go — emptied and folded — the
     opener back with the keys on it (the design guide §2 — the keys go back to the button that opened it). Callable with
     no argument, silent, writing nothing: KR's closer will call it so (the section chat S1's ask). */
  const addShutting = useRef(false)
  const shutAdd = () => { setWork(w => (w.add ? { ...w, add: null } : w)); addShutting.current = true }
  /* the form's report to the guard — counted while addFormDiffers (above); while the form is open, changed or not, shutAdd
     is its close (step KR-1b — the KR plan §3's table, §10: silent, writing nothing, as its Cancel) */
  useGuardOpen('addperson', adding, shutAdd, adding && addFormDiffers(work.add), adding ? { boxes: addBoxes(work.add) } : null)
  useEffect(() => {
    /* only while it is on his screen (Users chosen), as the opened row's Escape; an open Filter panel answers first */
    if (!adding || !p.shown) return
    /* (over two or more boxes changed it asks first, the card at the form's top right corner — G1-5 part (g), his D3492,
       card 159 A: escAdd, read from the latest draw) */
    const off = escCloses(() => addRef.current, () => { latest.current?.escAdd() }, null, { id: 'accAddBlock', inPlace: true })
    escToTop(FILTER_ESC)
    return off
  // eslint-disable-next-line react-hooks/exhaustive-deps -- on the form's opening and closing only: what Escape runs is read from the latest draw
  }, [adding, p.shown])
  useEffect(() => {
    if (adding || !addShutting.current) return
    addShutting.current = false
    keysBack(() => openRef.current)
  }, [adding])
  /* the search (the agent's call on the approved page): a callsign or a sign-in name, anywhere in it; the Archived
     group opens while it holds a match */
  const q = find.trim().toLowerCase()
  /* (the list made again by the search or the Filter — the browser's own scroll anchoring off for that one draw, so the
     page stays where it stands: ui/UsersJumps.tsx useListRemade — U6 fix round 2, walker Q's F-Q1) */
  useListRemade(q, filt)
  /* BY SQUADRON (batch 1's second half §4 item 1 — 7a, R-O4, 5b; O3): the page's squadron's people, its Plan holders and
     its archived men; each other squadron's live men in a folded group of its own at the page's foot (U3 — his D2629,
     D2652 N13 c; ui/userslist-model.ts foldsOf), which the search opens where it finds one by his callsign (D2730 Q9).
     The heading counts the squadron's own people only. */
  /* THE FILTER (D2335, D2307): the rows a tick keeps, A to Z, never reordered (D322), inside the folded groups too; a
     master admin's Squadron ticks are retired (his D2654 E8 — ui/usersfilter-model.ts) */
  const unit = pageUnit('own'), today = todayIso()
  const rows0 = usersView(unit, today, q, filt)
  /* where the open row is drawn (openPlace — one opened row a page) */
  const rowPlace = openPlace(rows0, editing, openAt)
  /* …AND WHERE THE OPEN ROW IS HELD while his search or a tick hides it (fix round 1 — the read of four's Astra 1, the
     walkers' F-L1): its place on the list with no search and no tick. The group holding the open row is never FOLDED by
     the search (decision 3, as the orchestrator's decision 3 of U4 narrows it): a search that hides the row's man leaves
     the row held, with what he picked, and its group open underneath — drawn, on whatever the search leaves in it, where
     the search leaves anything in it; hidden, as the row is, where it leaves nothing (his D2647: a group with no match
     hides), and back open on clearing. A press folding that heading closes the row as its Cancel does (his D2654 E9h),
     seen or not. */
  const heldPlace = rowPlace ?? (editing ? openPlace(usersView(unit, today, '', NO_FILTER), editing, openAt) : null)
  /* THE PAGE'S ONE ORDERED LIST OF GROUPS (U4 — usersfilter-model.ts `order`; his D2647, D2652 N13, D3092–D3095): what
     shows, what is open, "Nobody matches." and the two rules — the page draws exactly this. The requests waiting are
     the Waiting list's own (waitingHere), never filtered by the search (D3092). */
  /* …AND THE ARCHIVED FOLD IS HELD OPEN ON HIS OPEN ARCHIVED ROW THE SAME WAY (U4's fix round 2 — the narrow read of
     round 1, findings A and B): an archived man's row has no place on the lists (openPlace: none), so the fold itself is
     the held group (the model's `held`: ARCHIVED) from his press opening the row in it (toggle — fix round 3), or the
     draw his open row is first drawn in it (a landing: `archOver`, set below once `drawn` is known), until the row is
     closed, another's, or its man restored — or until his own press on
     "▾ Archived" folds it over the row (pressArch: held and counted, R3a's pin; drawn on his row again, it is held
     again). Nothing is written to his own choices (`folds`), so once the row is closed the fold is back as he left it,
     whatever the search did meanwhile (R3, R7: "its fold state underneath kept"); and the hold is the row's, not one
     path's: the search box, the row's own Save name out of the search, a landing — whatever hides the row or changes
     the search, the fold is open on it when it is back. */
  const archMan = editing && P(editing)?.archived ? editing : null
  const archHeld = archMan !== null && archOver === archMan
  const view = withPage(rows0, q, { waiting: waitingHere().length, folds, held: heldPlace ?? (archHeld ? ARCHIVED : null) })
  const grp = (k: string): PageGroup => view.order.find(g => g.key === k)!
  /* ANOTHER SQUADRON'S FOLD, ITS OUTGOING AND INCOMING (his D3166 — SquadronParts, above): open by the page's one fold
     rule, open at first; the part holding the open row held open, as its fold is (`heldPart`); a press folding it over
     that row closes the row first, as pressFold does.
     THE PART READ FROM THE WHOLE LIST, AS THE HELD PLACE IS (the FULL check's fix — Fable's F2, Astra's 1, chat 248): read
     from the rows the search and the ticks keep, a row the search hid had no part, so "Outgoing" folded over it neither
     closed it nor kept his fold once the search was cleared — while the squadron's own heading did both (his D2654 E9h:
     the row closes whether or not the search shows it) — the whole list built only where the open row stands in another
     squadron's fold, never on every draw of an open row (the narrow read's tidiness note, chat 248) */
  const heldPart = heldPlace && editing && view.folds.some(f => f.unit === heldPlace)
    ? (partOf(usersView(unit, today, '', NO_FILTER), heldPlace, editing)[0] ?? null) : null
  const partOpen = (at: string, rows: string[]): boolean => foldIsOpen(at, !!q && rows.length > 0, folds, !!q, heldPart, true)
  const people0 = grp('people'), arch0 = grp('archived')
  const archShown = view.archived
  const archOpenNow = arch0.open
  const isOpen = (f: UsersFold): boolean => grp(`sqn:${f.unit}`).open
  /* is this man on the page's list at a press — PressAt's `listed`, above (the tenth round) — AND, FOR THE OPEN ROW, STILL
     WHERE THE SCREEN PRESSED SHOWED HIM (U3): a regrouping by no act of his (a Plan taken: People → his home's group) is
     drawn, and kept, on the next draw (openPlace, R5); but a press on a screen that still shows him where he no longer
     stands, nothing redrawn, is a press on a row that changed under it — refused with the note, as the tenth round's
     `listed` refused a man who had left the list (the security reader's F1 of the ninth read, kept for the Plan holder
     who since U3 stays on the page under his home's group) — AND STILL ON PEOPLE, OR OFF IT, AS THAT SCREEN SHOWED HIM
     (`rowOnPeople` — fix round 1, PageAt's `people`): opened under his home's heading the row's place never moves, so
     the place alone let that copy's Save through; either way round — a Plan taken, or one given, unseen — is refused */
  /* (…AND STILL WHERE THAT SCREEN SHOWED HIM IN "FROM OTHER SQUADRONS" — `rowBlock`, U5's R8a, PageAt above: named, "View
     only" or none — so the copy under his home's heading, whose place never moves, is refused too) */
  const rowOnPeople = onPeople(view, editing), rowBlock = blockAt(view, editing)
  /* A SEARCH CLEARED WHILE A ROW IS OPEN BRINGS THAT ROW INTO VIEW (U6 Pass E — his D3098, 2 Dec 26, card 62): the
     search put back to nothing (spaces alone search nothing) with a row open — his unsaved pick on it — and the page,
     redrawn whole, may have carried the row far from where he was (a row followed into "From other squadrons" while
     searching comes back in its squadron's fold — his D3084 — about 1,240px below, Pass 0 measured). So, after the draw
     that put it back, the open row is asked into view "nearest": it stops under the pinned rows (the root's pad — Pass
     C2, both devices), and nothing moves where it is already in sight. Asked on the frame after that draw, so it lands
     after any move the browser makes for the box being typed in (measured on WebKit and Chromium: the whole row in sight
     at the window's foot — U6's build report, Pass E). Typing, or a search changed but not cleared, asks nothing. */
  /* …NOT WHERE A JUMP PRESSED ON ANOTHER ADMIN PAGE CLEARED IT (the FULL check's F-1, chat 248 — the walk's F-1 a and b,
     every reader's F1): his D3169 (3 Dec 26) opens Users AT THE GROUP PRESSED, the search cleared; D3098 (2 Dec 26) was
     written for the box emptied on Users itself. Met on this road, the row's scroll ran a frame after the jump's, cut its
     glide short and left the page at the open row with the pressed jump lit — the later ruling wins, so the jump's
     clearing (`findByJump`, set by the press only where a search stood to clear) asks no scroll of the row; spent on the
     draw that clears it, so the box emptied by hand later still brings the row back. */
  const findByJump = useRef(false)
  /* (…and the row's scroll still waiting for its frame gives way to a jump pressed before it — the narrow read's Astra 2,
     chat 248: `openFold`, below, cancels it, as it cancels the pick's top asked again, `pickFrame`) */
  const rowFrame = useRef(0), pickFrame = useRef(0), stopPick = useRef<() => void>(() => {})
  const qBefore = useRef(q)
  useEffect(() => {
    const was = qBefore.current
    qBefore.current = q
    const byJump = findByJump.current
    findByJump.current = false
    if (!was || q || !editing || byJump) return
    const pid = editing
    rowFrame.current = requestAnimationFrame(() => {
      rowFrame.current = 0
      document.querySelector<HTMLElement>(`.acc-row.od-row-on[data-person="${CSS.escape(pid)}"]`)?.scrollIntoView?.({ block: 'nearest' })
    })
    return () => { cancelAnimationFrame(rowFrame.current); rowFrame.current = 0 }
  }, [q, editing])
  const listedNow = (pid: string): boolean => {
    const v = usersView(pageUnit('own'), todayIso(), q, filt)
    return rowInView(v, pid, archOpenNow)
      && (pid !== editing || (openPlace(v, pid, openAt) === rowPlace && onPeople(v, pid) === rowOnPeople && blockAt(v, pid) === rowBlock))
  }
  /* …and, for the OTHER piece of open work at a press, is the open row's man where the draw would carry him (PressAt's
     `carried` — U5's fix round 2, Fable 2): as listedNow, but People, Outgoing and Incoming one standing for the page's
     own man (OWN_AT); the block fact exact */
  const carriedNow = (pid: string): boolean => {
    const v = usersView(pageUnit('own'), todayIso(), q, filt)
    return rowInView(v, pid, archOpenNow)
      && (pid !== editing || (samePlace(openPlace(v, pid, openAt), rowPlace)
        && ownAsHeld(rowOnPeople, rowPlace) === ownStanding(v, pid) && blockAt(v, pid) === rowBlock))
  }
  /* ALL OPEN WORK IS JUDGED AGAIN ON THIS DRAW (useOpenWorkJudged) — here, once the list is worked out, because the
     judging asks whether the row is on it: by what each entry was started on, and the row by the page around it as it
     stood at the last draw. And once more as the page goes (useNoteAsPageGoes). */
  /* (drawn: on the list AND Users on his screen — a row is not on the page while another Admin card is, or, on a phone,
     the list of cards: PageAt, above) */
  const shown = !!p.shown
  useStoodThere(shown)
  /* (a desktop's width — the list of jumps and the top row's band are a desktop's (S2's step U6, Pass B — R2; his D3102);
     on a phone the search and the row of jumps are pinned instead (Pass C2 — R8): the root's pad and the hairline's watcher
     for whichever is pinned, only while Users is on his screen — ui/UsersJumps.tsx usePinnedTop) */
  const wide = useWide()
  usePinnedTop(shown, wide)
  /* A BELL'S LANDING IS SPENT ONCE USERS HAS LEFT HIS SCREEN (U6 fix round 3 — the fresh Opus read's finding 3; R7 point
     0): the jumps part remembers the landings it has taken only while it is drawn, and a phone's row is drawn afresh each
     time Users comes back — so, Users left and entered again inside the ring's six seconds, the same landing was taken as
     new and its jump held again with nothing scrolled. Held here, where the page stays: a landing seen while Users was on
     his screen is spent once Users is not, and the jumps are handed none for it after (the place decides). Settled in the
     draw, React's way for state that follows a value. */
  const [landShown, setLandShown] = useState(0)
  const [landSpent, setLandSpent] = useState(0)
  const ringSeq = p.ring && p.ring.on ? p.ring.seq : 0
  if (ringSeq && shown && landShown !== ringSeq) setLandShown(ringSeq)
  if (ringSeq && !shown && landShown === ringSeq && landSpent !== ringSeq) setLandSpent(ringSeq)
  const drawn = shown && rowInView(view, editing, archOpenNow)
  /* (the Archived fold's hold, above: let go the moment the open row is no longer that archived man's — closed, another
     man's, restored — so nothing of it outlives the row; taken where his open archived row is drawn in the fold (his
     press on the row takes it itself, in the same write that opens the row — toggle, fix round 3). Written
     during the draw, as `openAt` is for a landing: the page draws again at once with it.) */
  if (archOver !== null && archOver !== archMan) setArchOver(null)
  else if (drawn && archMan !== null && archOver !== archMan) setArchOver(archMan)
  /* (…and, while it is out of sight, whether its man would still be on the list as it stood when his row was last on the
     page — stillListed, above) */
  const still = stillListed(editing, seen, unit, today, openAt)
  useOpenWorkJudged(work, setWork, setSeen, {
    closedNow, seen, now: { drawn, shown, q, filt, fold: folds, place: rowPlace, people: rowOnPeople, block: rowBlock, wrote, still }, shown, openAdd, openFor,
  })
  useNoteAsPageGoes(work, drawn)
  /* closing a piece of open work, and running a press's write — pressPaths, above (the page at this press: PressAt) */
  const { closeRow, closeGive, addFound, rowWrite, giveWrite, addWrite, outsideWrite } = pressPaths(work, setWork, setSeen, {
    rowOnScreen: drawn, listed: listedNow, carried: carriedNow, still: pid => stillListed(pid, seen, pageUnit('own'), todayIso(), openAt),
  })
  /* A PRESS THAT TAKES THE OPENED ROW AWAY IS ONE PRESS, HOWEVER FAST HE MAKES IT TWICE (his design lesson 51; ui/stoodthere.ts
     eatSecondPress, which spares what stood there all along — the walk of 28 Dec 26, lead 5): the list moves up as the row
     closes, and the second half of a quick double press on Save, Suspend or Cancel fell on the row now under the finger and opened it. Every close made by a press inside the
     row comes through here, one refused because the row had changed among them; a save refused closes nothing, so its second
     press is Save's again. The doors, the headings and Escape call `closeRow` itself: no press inside the row is behind them */
  const pressClose = (found?: true) => { eatSecondPress(); closeRow(found) }
  /* (THE SAME RULE WHEREVER A PRESS TAKES ITS OWN BUTTON AWAY and another control stands there: Give access and the form it opens, that
     form's own Give access and Cancel, Refuse, "+ Add a person", its Cancel and an add that went through, "Save name", which leaves its
     place to Delete, "Clear" by the Filter's count, "Edit on 142 →". Refused by the app, each keeps its button and its second press) */
  /* …AND A NAME PRESSED WHILE A ROW IS OPEN (`toggle`): that row goes, the list moves, and the second half of the same double
     press does nothing on what came under the finger — another man's row, or the "Archive" of the very man just opened. The name
     pressed is spared: it stood there all along, and pressed again it opens or folds him as ever */
  const pressName = (pid: string) =>
    eatSecondPress(el => manOf(el) === pid)
  /* THE OPEN ROW'S REPORT TO THE LEAVE-GUARD (D2595, D2598; ui/guard.ts's `userrow` and `archrow` rows) — from what the
     page holds, so a row out of sight still counts (useRowReports and rowWork, above) */
  useRowReports(openPid, openOn, typed, () => closeRow())
  /* …AND GIVE ACCESS'S (ui/guard.ts's `giveaccess` row — D2598): counted while the form the page holds has a change
     (giveDiffers); the page drops a form whose request is gone in the same draw, before this is reported. While it is
     open, changed or not, closeGive called with no argument is its close (step KR-1b: silent, writing nothing) */
  useGuardOpen('giveaccess', !!work.give, () => closeGive(), !!work.give && giveDiffers(work.give),
    work.give ? { boxes: giveBoxes(work.give), record: { coll: 'settings', id: REQ_PFX + work.give.id } } : null)
  useGuardClosesAt('giveaccess', !!work.give, changes => !!work.give && giveClosesAt(work.give, changes))
  /* (opening a row also holds how it is judged at this press — the page's squadron, short or whole, his home, archived or
     not, the squadron in view and the copy of all it shows: OpenedOn — the page around it: a row pressed is on the page,
     wherever Users is on his screen — and what will be typed in it, started from the copy) */
  /* (`at` — where it was pressed: People or a group. ONE OPENED ROW A PAGE (decision 1, his D2730 Q6's rule): his row
     pressed where it is open closes it; pressed in the other place he stands, it opens there afresh and the first closes,
     as opening another man's row replaces an open one — D2821, narrowed by his D3413 139 A: over a row with two or more
     boxes changed it asks first, below) */
  const toggle = (pid: string, at: string) => {
    /* (an archived man's row stands in the Archived fold alone: no place to choose — rowPlace null) */
    /* HIS OWN NAME PRESSED AGAIN folds the row — over two or more boxes changed it asks "Discard what you typed?" first, the
       card under the name (G1-5 part (g) — his D3492, card 160 A); fewer, it folds quietly as before. Discard folds it, where
       it is still his open row; Keep editing leaves it */
    if (editing === pid && (rowPlace === null || rowPlace === at)) { closeAsking(); return }
    /* ANOTHER ROW OPENED IN THE PLACE OF A HALF-TYPED ONE ASKS FIRST (G1-5 — his D3413 139 A, D3349; round two's picture
       03): the open row, whole or archived, with two or more boxes changed → "Discard what you typed?" under the row
       pressed, named by its callsign (a short row holds one box: it never asks). Keep editing — nothing opens. Discard —
       the row pressed opens from the page as it then stands (`latest`), only where the open row is still the one asked
       about and the man pressed can still be opened there; else nothing opens and nothing closes (the Fable check's F1;
       named for his look in the G1-5 report: R11). The first row's typing goes as the press drops it today — no note: the replace is
       his own act */
    if (editing) {
      const was = editing
      const asked = askDiscardAt({}, ['userrow', 'archrow'])
      if (asked) {
        void asked.go.then(go => {
          const l = latest.current
          if (go && l && l.work.row?.pid === was && l.canOpen(pid, at)) l.openRow(pid, at)
        })
        return
      }
      pressName(pid)
    }
    openRow(pid, at)
  }
  /* …the opening itself, once nothing is at risk or he answered Discard */
  const openRow = (pid: string, at: string) => {
    /* (no row opens on a session that no longer stands — openWork, above) */
    const on = judgedNow(pid)
    if (!openWork('row', { pid, on, typed: typedFrom(on.shown) })) return
    setOpenAt(at)
    /* (the Archived fold's hold passes to the man pressed, in this same write: his row is pressed in the fold as it is
       drawn open, so the fold is open on it — taken on the next draw instead, the hold on the row closed would be let go
       first, the fold drawn shut over the row just pressed, and the row closed with the note. U4's fix round 3 — round
       2's narrow read, finding 2. Any other man's row: no hold.) */
    setArchOver(P(pid)?.archived ? pid : null)
    /* (where it stands: the place pressed — none for an archived man's row, in the Archived fold alone) */
    const place = P(pid)?.archived ? null : at
    /* (…and whether the screen pressed shows him on People, and where in "From other squadrons" — PageAt's `people` and
       `block`, R8a) */
    const people = onPeople(view, pid), block = blockAt(view, pid)
    setSeen({ pid, drawn: shown, shown, q, filt, fold: folds, place, people, block, wrote, still: true, at: { q, filt, place, people, block } })
    /* (…and, once it is drawn open, his name brought out from under the pinned rows where it is under them — slideName) */
    slideFor.current = pid
  }
  /* A ROW PRESSED OPEN HALF UNDER THE PINNED ROWS SLIDES JUST ENOUGH THAT HIS NAME SHOWS (his D3222, 3 Dec 26 — card
     81's A, the builder's call: "as little movement as shows the name", a desktop and a phone alike — ui/UsersJumps.tsx
     useNameInSight): after the draw that opened it, before it is painted, once — the row a press opened (`toggle`), never
     a landing's (which brings his row to the screen's middle) */
  const slideFor = useRef<string | null>(null)
  useNameInSight(slideFor, editing, shown, !wide)
  /* A HEADING THAT FOLDS (chat 644, 29 Dec 26): with the page at its foot the shorter page comes down under the finger, and the second half of
     a double press opened the man who came. The heading itself is spared, as the name pressed is (`pressName`): pressed again it unfolds */
  const pressHead = (at: string) => eatSecondPress(el => {
    const h = el.closest<HTMLElement>('[data-fold], [data-group], #accArchToggle')
    return !!h && (h.dataset.fold ?? h.dataset.group ?? ARCHIVED) === at
  })
  /* THE ARCHIVED FOLD'S BUTTON (U4 — R3a): a press while a search is typed holds until the search changes (the walk's
     design, Fable R7); otherwise it is his tap, kept across every later search (A5). Pressed while it is held open on
     his open archived row (`archHeld`), the hold is let go first, so his press folds it over the row — the row held and
     counted, as before (R3a's pin; fix round 2) */
  const pressArch = () => {
    const open = archOpenNow
    if (open) pressHead(ARCHIVED)
    if (open && archHeld) setArchOver(null)
    setFolds(fo => (q ? { ...fo, q: { ...fo.q, [ARCHIVED]: !open } } : { ...fo, tap: { ...fo.tap, [ARCHIVED]: !open } }))
  }
  /* A HEADING PRESSED (U3): where the open row stands in that group and the press folds it, the row closes first as its
     Cancel does — nothing written, no note, what was picked dropped (his D2654 E9h, as recommended) — then the fold. A
     press while a search is typed holds until the search changes (Folds' `q`); otherwise it is his tap. `at` — a
     squadron's id, or one of U5's groups' keys — the block's or "View only"'s since Pass B1, Outgoing's or Incoming's
     since Pass C (E9h names them, the brief's R7; the Archived fold keeps pressArch — A2). */
  const pressFold = (at: string) => {
    const open = grp(GROUP_AT.includes(at) ? at : `sqn:${at}`).open
    /* (the held place: the row closes whether or not the search shows it — fix round 1. And a fold pressed over his open
       row is his fold of that heading, kept when the search changes — his tap as well as the press during the search —
       so the group he folded over it is not drawn open again the moment he clears the search. The block folded over a
       row held in "View only", which sits inside it, closes that row too, once — A4, O4.) */
    const over = open && (heldPlace === at || (at === OTHERS && heldPlace === VIEW_ONLY))
    if (open) pressHead(at)
    if (over) closeRow()
    setFolds(fo => (q ? { tap: over ? { ...fo.tap, [at]: false } : fo.tap, q: { ...fo.q, [at]: !open } } : { ...fo, tap: { ...fo.tap, [at]: !open } }))
  }
  /* …and the Outgoing or Incoming heading inside another squadron's fold (his D3166): the same, its open state handed in
     (partOpen) and the part holding the open row its held place (heldPart) */
  const pressPart = (at: string, open: boolean) => {
    const over = open && heldPart === at
    if (open) pressHead(at)
    if (over) closeRow()
    setFolds(fo => (q ? { tap: over ? { ...fo.tap, [at]: false } : fo.tap, q: { ...fo.q, [at]: !open } } : { ...fo, tap: { ...fo.tap, [at]: !open } }))
  }
  /* Give access's button: a fresh form from the request, on his screen as it opens. Over another request's Give access
     with two or more boxes changed it asks first (G1-5 — his D3413 139 A): Discard opens the one pressed only where the
     open form is still the one asked about and the request pressed is still waiting — its form built from the list as it
     then stands, never the record this press closed over (the Fable check's F1) */
  const openGiveFor = (id: string) => {
    const r = waitingHere().find(x => x.id === id)
    if (r) openWork('give', { id: r.id, ...giveFrom(r), drawn: { onScreen: shown } })
  }
  const openGive = (r: AccessRequest) => {
    if (work.give && work.give.id !== r.id) {
      const was = work.give.id
      const asked = askDiscardAt({}, ['giveaccess'])
      if (asked) {
        void asked.go.then(go => { const l = latest.current; if (go && l && l.work.give?.id === was) l.openGiveFor(r.id) })
        return
      }
    }
    eatSecondPress()
    openWork('give', { id: r.id, ...giveFrom(r), drawn: { onScreen: shown } })
  }
  /* (can the man pressed still be opened where he was pressed — on the list as the page now stands, at that place; an
     archived man in the Archived fold — read through `latest` by a Discard answered later: F1) */
  const canOpen = (pid: string, at: string): boolean => {
    const v = usersView(pageUnit('own'), todayIso(), q, filt)
    return rowInView(v, pid, archOpenNow) && (!!P(pid)?.archived || placeHolds(v, pid, at))
  }
  /* THE PAGE AS IT NOW STANDS, FOR AN ANSWER GIVEN LATER (G1-5): written after every commit (the pattern of FloatWindow.tsx's
     closeRef), so a Discard pressed after the card stood a while opens from the latest draw, never this press's closure */
  /* THE OPEN ROW CLOSED BY ITS OWN NAME PRESSED AGAIN, OR BY ESCAPE — ASKING FIRST (G1-5 part (g) — his D3492: card 160 A, the
     card under the name, the control pressed; card 159 A, at Escape the card at the row's own top right corner, `at`): two
     or more boxes changed → "Discard what you typed?"; Discard closes it where it is still the row asked about; fewer, it
     closes at once as before (D2396 (p), as his D3413 140 A and D3492 narrowed it). Never inside closeRow, which is the
     doors' quiet closer too (the G1-6 check's F3) */
  /* (closed with nothing asked, by his name: `pressName`, above; Escape is a key, which it leaves alone) */
  const closeAsking = (at?: HTMLElement | null) => {
    const was = editing
    const asked = was ? askDiscardAt({}, ['userrow', 'archrow'], at ?? undefined) : null
    if (was && !asked) pressName(was)
    if (!asked) { closeRow(); return }
    void asked.go.then(go => { const l = latest.current; if (go && l && l.work.row?.pid === was) l.closeRow() })
  }
  /* …and "Add a person" at Escape (card 159 A — the card at the form's top right corner); never inside shutAdd, its Cancel
     and the doors' quiet closer */
  const escAdd = () => {
    const asked = askDiscardAt({}, ['addperson'], cornerOf(addRef.current))
    if (!asked) { shutAdd(); return }
    void asked.go.then(go => { if (go && latest.current?.work.add) latest.current.shutAdd() })
  }
  /* KEEP EDITING BRINGS BACK A ROW HIS SEARCH OR A FILTER TICK HIDES (his D3492, card 161 — D3413 142 A, D3442 reading 1):
     at any card that named the open row, Keep editing while the row is not drawn for the search or the ticks lets go of
     the search, and of the ticks where they still hide it (named for his look in the G1-5 report as R16, from D3005 and D3007 — a bell tap on
     a hidden man lets go of them), Users brought back where another section shows; the row then shown with the keys in
     the box typed in last, else its first box. The card itself finds no box in a row that is not drawn, so this follows
     its answer — a step after the press, not inside its handler. That this is enough is the builder's reading, not his
     words (READING D3413): his D820 says schedulers work mostly at a desk; his D3413 142 A asks for the keyboard up on his iPhone, and
     whether an iPhone raises it for a caret given just after the press is a question for a walk on his iPhone */
  const rowHidden = (): boolean => !!editing && !rowInView(view, editing, archOpenNow) && (!!q || filterCount(filt) > 0)
  const reveal = (pid: string) => {
    /* (the ☰ menu the question came from gone FIRST, as backToHisBox does it (DiscardCard.tsx): closing, it puts the page's old place back, and it closed
       after his row was shown and carried it out of sight; 31 Dec 26, [FIRST-ADMIN-WALK-LEADS] (45)) */
    if (DRAWER) flushSync(() => { setDrawer(false); notify() })
    flushSync(() => {
      if (find) setFind('')
      if (filterCount(filt) > 0 && !listedWithoutSearch(pid, filt)) setFilt(NO_FILTER)
      if (usersOutOfSight()) { requestAdminUsers(false); notify() }
    })
    const form = document.querySelector<HTMLElement>(`[data-person="${CSS.escape(pid)}"].od-row-on`)
    if (!form) return
    const last = lastCaret()
    const box = last && form.contains(last.box) ? last.box : form.querySelector<HTMLElement>('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])')
    if (!box) return
    box.scrollIntoView?.({ block: 'nearest' })
    caretBack(box)
  }
  const watched = useRef<object | null>(null)
  useEffect(() => subscribe(() => {
    const s = discardStanding(), l = latest.current
    if (!s || s === watched.current || !l) return
    watched.current = s
    const pid = l.work.row?.pid
    if (!pid || !s.forms.some(f => f.name === cs(pid))) return
    void s.done.then(go => { const m = latest.current; if (!go && !discardStanding() && m && m.work.row?.pid === pid && m.rowHidden()) m.reveal(pid) })
  }), [])
  const latest = useRef<{
    work: OpenWork; openRow: (pid: string, at: string) => void; openGiveFor: (id: string) => void; canOpen: (pid: string, at: string) => boolean
    closeRow: () => void; closeAsking: (at?: HTMLElement | null) => void; shutAdd: () => void; escAdd: () => void; rowHidden: () => boolean; reveal: (pid: string) => void
  } | null>(null)
  useLayoutEffect(() => { latest.current = { work, openRow, openGiveFor, canOpen, closeRow, closeAsking, shutAdd, escAdd, rowHidden, reveal } })
  /* (Escape's closers, handed once to their listeners and reading the latest draw) */
  const escRowAsking = () => { latest.current?.closeAsking(cornerOf(document.querySelector('.acc-row.od-row-on[data-person]'))) }
  /* ESCAPE CLOSES THE OPENED ROW AS ITS CANCEL DOES ((p), his D2396 — narrowed by D3413 140 A and D3492: over two or more boxes
     changed it asks "Discard what you typed?" first): nothing saved, the keys back on the row;
     an open Filter panel answers first. Only while the row is on his screen: Users chosen, the row not hidden by a tick
     or the search. */
  /* (WHERE HE STANDS IN TWO PLACES — decision 1 — THE COPY THAT WAS OPENED, open and closed alike: the row is named to
     Escape by its place and its man (`place|pid` — People, a group's squadron, or none for the Archived fold's), so the
     keys go back to the row just closed and never to his other copy higher up the page (fix round 1 — the read of four's
     Astra 3); where a regrouping has since taken him from that place, his row wherever the page now draws it; and
     where the row closed under a heading that folds back with it, that heading — escBackAt, fix round 2) */
  /* (…and over two or more boxes changed it asks first, the card at the row's own top right corner — G1-5 part (g), his
     D3492, card 159 A: closeAsking, read from the latest draw; the keys go back as before once it closes) */
  useEscRow(drawn && editing ? `${rowPlace ?? ARCH_AT}|${editing}` : null, escRowAt, escRowAsking, FILTER_ESC, escBackAt)
  /* (the ring on his one row where he stands in two places: People's where he is there, else the block's (its named rows,
     then "View only" — U5's R9), else his group's — a landing opens the block or his group for him only where he is not
     on People: landFold) */
  const ringAt = (ringPid && openPlace(view, ringPid, PEOPLE_AT)) ?? PEOPLE_AT
  /* a man's row where the page draws it (`at` — People, one of U5's groups or a squadron's group); inside a squadron's
     group no row wears the grey number (`bare` — his D2652 N4: its heading names his squadron); in the block he stands
     outside his heading, so his row wears it (the U5 brief's R2, N4; Pass 0's item 18); under Outgoing or Incoming he is
     the page's own man, his full People row (his D3081 — none to wear) */
  const row = (pid: string, at: string = PEOPLE_AT) => {
    const mine = editing === pid && rowPlace === at
    return <PersonRow key={pid + (mine ? ':e' : '')} pid={pid} open={mine} bare={at !== PEOPLE_AT && !GROUP_AT.includes(at)}
      openOn={mine ? editOn : null} typed={mine ? typed : null} onTyped={setRowTyped} ringed={ringPid === pid && ringAt === at}
      onToggle={() => toggle(pid, at)} onClose={pressClose} onStale={judgeAgain} listed={listedNow} afterWrite={rowWrite} />
  }
  /* PEOPLE'S OWN "Nobody matches." — under its column heads, only where People shows with no row: with no search typed,
     a tick that empties it (his D3094: with no search a tick keeps People's lines). While a search is typed People with
     no match is not drawn at all, and the page's own line stands alone (`view.nobody`) — so there is never a second. */
  const peopleEmpty = people0.shows && people0.rows.length === 0
  /* …AND NONE WHERE NOTHING EMPTIED IT (U6 Pass E — his D3099, 2 Dec 26, and D3303, 3 Dec 26): People with nobody in it,
     no search and no tick (every man of the squadron coming or going), says so by its heading, "People · 0" — no line
     under it, its two column heads kept with nothing under them (the list ends at the heads' own rule). A tick that
     empties it keeps the line, as built (D3094). */
  const peopleLine = peopleEmpty && filterCount(filt) > 0
  /* THE JUMPS (S2's step U6, Pass B — its brief's decisions 1–3, §3 R2, R6, R7; his D2651, D2652 way A, D3104): the list
     under "Users" in Admin's left column, drawn into the place the Admin page hands down (`jumpsAt`) through a portal, at a
     desktop's width only, on every Admin page — read from this page's own view (jumpsOf: the headings' own counts, never a
     second count) and from nothing else; lit, held and run by the small jumps part itself (ui/UsersJumps.tsx), so a
     change of the lit jump never draws the rows. A press opens its folded group as his own press of the heading would
     (jumpFolds — R6: it opens only what is closed, never folds, never closes a row); a bell's landing holds its group's
     jump, or none under a squadron's fold, the Archived fold or Waiting (landingJump — R7's mapping) */
  const jumps = jumpsOf(view)
  const landAt = ringPid ? openPlace(view, ringPid, PEOPLE_AT) : null
  const landing = ringPid && p.ring && p.ring.seq !== landSpent
    ? { seq: p.ring.seq, key: landingJump(landAt === PEOPLE_AT ? 'people' : (landAt as GroupKey | null)) } : null
  const openFold = (k: JumpKey) => {
    /* (a jump pressed is newer than any scroll the page still has waiting for a frame — Astra 1 and 2, chat 248) */
    cancelAnimationFrame(rowFrame.current); rowFrame.current = 0
    stopPick.current()
    setFolds(fo => jumpFolds(view, k, fo, q))
  }
  /* THE SEARCH CHANGED — typed in its box, or put back to nothing by a jump pressed on another Admin page (his D3169,
     3 Dec 26 — card 82's A: the press opens Users with the search cleared; UsersJumps' `clearFind`) */
  const putFind = (v: string) => {
    setFind(v)
    /* (his presses on the groups during the search as it stood let go — Folds' `q`, the Archived fold's with them; his
       taps with no search kept, so clearing puts every fold back as he left it — U4's R3a, A5) */
    /* (the Archived fold showing his open archived row stays open on it through the change — not by anything written
       here: it is held, as a squadron's fold is on its open row — `archHeld`, above; U4's fix round 2, in place of round
       1's write of his choice with no search at this change) */
    setFolds(fo => (Object.keys(fo.q).length ? { ...fo, q: {} } : fo))
  }
  /* ANOTHER SQUADRON PICKED WHILE USERS IS ON HIS SCREEN OPENS AT ITS TOP (his D3222, 3 Dec 26 — the builder's call on
     the read's note to card 75, shown to him): the page had stayed wherever the last squadron's list was scrolled — at
     the end of a long list, the picked squadron's shorter page stood at its own end, "From other squadrons" lit. Now it
     is put at its top, as a page just opened is, "People" lit by its place. Not where a landing came with the pick ("Edit
     on 142 →" — its ring brings his row to the screen's middle), and not while another Admin page is on his screen. */
  const unitBefore = useRef(unit)
  /* …AND STAYS THERE WHEN A JUMP'S GLIDE WAS STILL RUNNING (the FULL check's F-2, chat 248 — the walk's F77): the
     browser's smooth scroll to the jump's heading outlived the scroll to the top — in Chromium the page stood at 169–212
     on the frame after it, the picked squadron's People heading under the band (3 of 4 tries on the frozen build). The
     top is asked again, at once, on the next two frames wherever the page is not there; a second instant scroll ends
     the glide (4 of 4 tries at the top). A pick with no glide running finds the page at the top and asks nothing more.
     The top asked again belongs to the pick alone: his own wheel, finger or key, or a jump pressed (`openFold`), inside
     those two frames is newer and cancels it (the narrow read's Astra 1, chat 248). */
  /* …AND ONLY THE LANDING THAT CAME WITH THE PICK HOLDS IT BACK (Fable's N2, the read of 4 Dec 26): the test was "a ring is
     on", and a bell landing's ring stays on six seconds — so a squadron picked BY HAND within them stood where the last
     list was scrolled, and when the ring ended the effect ran again with the squadron unchanged and never scrolled. Now it
     is the ring's tap new on this draw (its `seq` unlike the one this effect last saw), as "Edit on 142 →" brings it in the
     same draw as its pick; a landing that comes a draw after a pick that waited (a save, the Tracker's question) changes
     `tapSeq`, so the cleanup below stops the pick's two frames before the landing's own scroll to his row. Keyed on the
     TAP (its number whether the ring is still on or not), so the ring merely switching off inside the pick's two frames
     re-runs nothing and cancels nothing (the read of N2, Astra's finding 1). */
  /* (the Admin page drops the ring whole when it ends — `null`, not `on: false` — so the last tap's number is kept here,
     and the ring ending leaves `tapSeq` as it was) */
  const [lastTap, setLastTap] = useState(0)
  if (p.ring && p.ring.seq !== lastTap) setLastTap(p.ring.seq)
  const tapSeq = p.ring ? p.ring.seq : lastTap
  const ringBefore = useRef(tapSeq)
  /* (…and the page asked for whole — `whole`, above — is put at its top the same way, whether its squadron came with the
     press, a draw before it, or was in view already) */
  const wholeBefore = useRef(0)
  useEffect(() => {
    const was = unitBefore.current
    unitBefore.current = unit
    const ringWas = ringBefore.current
    ringBefore.current = tapSeq
    const asked = shown && whole !== 0 && whole !== wholeBefore.current
    if (asked) wholeBefore.current = whole
    if (!asked && (was === unit || !shown || (tapSeq && tapSeq !== ringWas))) return
    if (window.scrollY) window.scrollTo(0, 0)
    /* (his own scroll by the jumps' one rule — a wheel or finger aimed at the page, a key that scrolls it, never a letter
       typed or Shift: the second round's narrow read, Astra 1 and the fresh Opus; the stop, which a jump press calls
       too, takes the listeners off with the frame) */
    const again = () => { if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' }) }
    const stop = () => {
      cancelAnimationFrame(pickFrame.current); pickFrame.current = 0
      window.removeEventListener('wheel', onPage); window.removeEventListener('touchmove', onPage); window.removeEventListener('keydown', onKey)
    }
    const onPage = (e: Event) => { if (atPage(e.target)) stop() }
    const onKey = (e: KeyboardEvent) => { if (keyScrolls(e)) stop() }
    window.addEventListener('wheel', onPage, { passive: true }); window.addEventListener('touchmove', onPage, { passive: true }); window.addEventListener('keydown', onKey)
    stopPick.current = stop
    pickFrame.current = requestAnimationFrame(() => {
      again()
      pickFrame.current = requestAnimationFrame(() => { stop(); again() })
    })
    return stop
  }, [unit, shown, tapSeq, whole])
  return (
    <>
      {p.jumpsAt && wide && createPortal(
        <UsersJumps jumps={jumps} onUsers={shown} openUsers={p.openUsers} openFold={openFold} landing={landing} unit={unit}
          clearFind={k => {
            if (q) findByJump.current = true
            putFind('')
            /* (his D3305 — card 86's B: ticks that hide everyone in the group pressed go, as a bell tap's do (D3007); ticks
               that hide nobody there stay — usersfilter-model.ts ticksHideGroup, read with the search cleared) */
            if (filterCount(filt) > 0 && ticksHideGroup(usersView(unit, today, '', filt), k)) setFilt(NO_FILTER)
          }} />, p.jumpsAt)}
      {/* THE PAGE'S TOP ROW (his D2652 N13 i — the drawings s3-8-d-column, s2-10-p-waiting): the search, Filter and
          "+ Add a person" one row at the very top, above "Waiting for access", so an admin never scrolls down to add
          people (D2599); on a phone the search and Filter one row, the button full width under them (postout.css). The
          search still filters what it filtered beside "People" (the Admin → Users section makes it filter every group).
          On a desktop it stays under the top bar while the list scrolls (his D3102 — 15-admin-help.css #accTop).
          THE WRAPPER (S2's step U6, Pass C1 — its brief's decision 6, as Pass 0 §8 answer 1 confirmed it): the search row
          and, on a phone, the row of jumps under it (R4 — ui/UsersJumps.tsx, its phone look, while Users is on his
          screen), then "+ Add a person" outside it. At a desktop's width the wrapper is no box, so the three stay one row;
          at a phone's width the top row is no box and the wrapper is, laid out as the section's own child (postout.css). */}
      <div className="od-top" id="accTop">
        <div className="od-topwrap">
        {/* the search and, beside it, the Filter button and its panel (D2335 — picture nfa) */}
        <div className="od-findrow">
          {/* the app's line magnifier, as in every search box (owner D1127, 21 Oct 26 — never the coloured emoji) */}
          <div className="searchbox od-find"><SrchIcon /><input id="accFind" type="search" value={find} placeholder="Find a callsign or sign-in"
            aria-label="Find a callsign or sign-in" onChange={e => putFind(e.target.value)} /></div>
          <UsersFilterBox f={filt} onChange={setFilt} unit={unit} cats={view.cats} away={!shown} />
        </div>
        {!wide && shown && <UsersJumps row jumps={jumps} onUsers={shown} openFold={openFold} landing={landing} unit={unit} />}
        </div>
        {/* not on the page while the form is open — the search widens into its place (D2726, D2729 Q10) */}
        {!adding && <button type="button" className="abtn od-addbtn" id="accAddOpen" ref={openRef}
          onClick={() => { eatSecondPress(); wantFocus.current = -1; openWork('add', addFrom()) }}>+ Add a person</button>}
      </div>
      {addT && (
        <>
          <div id="accAddBlock" className="od-add" ref={addRef} style={AT_CORNER}>
            <Corner />
            {/* "ADD A PERSON" — the page's own section heading (.adm-sub draws it in capitals), as "Waiting for access" */}
            <h4 className="adm-sub">Add a person</h4>
            {/* every change sets its field's mark, inline (the plan's §1.2 — AddTyped) */}
            <PersonFields idp="accAdd" np={addT.np} onChange={np => setAddTyped(t => ({ ...t, np, set: { ...t.set, np: true } }))} csRef={csRef} />
            <div className="adm-2col">
              <div className="mfield"><label htmlFor="accAddName">Sign-in (defence mail)</label>
                <input id="accAddName" maxLength={MAX_SIGNIN} value={addT.name}
                  onChange={e => { const v = e.target.value; setAddTyped(t => ({ ...t, name: v, set: { ...t.set, name: true } })) }}
                  placeholder="blank if he won't use the app" /></div>
              {/* every pick in the calendar marks the date his, the day already shown included (onSelect); onChange, called
                  after it for a day that differs, has nothing more to write — as Give access's box (the plan's §8) */}
              <PostInField id="accAddPostIn" value={addDay} onChange={() => {}}
                onSelect={v => setAddTyped(t => ({ ...t, postIn: v, set: { ...t.set, postIn: true } }))} />
            </div>
            {/* no account without a sign-in, so no role */}
            {hasName && <div className="mfield"><label htmlFor="accAddRole">Role</label>
              <RoleSelect id="accAddRole" value={addT.role} unit={unit} onChange={v => setAddTyped(t => ({ ...t, role: v, set: { ...t.set, role: true } }))} /></div>}
            {/* the note above the pair, as drawn (s1-add2-a); its words his (D2655 D1) */}
            <p className="adm-note acc-note" id="accAddNote">Makes his Quals row, and his sign-in if you give one. The Leave War counts him from the post-in date.</p>
            {/* ONE PAIR (D2644, lesson 103): the same row of buttons and the same two buttons as an opened row's Save and
                Cancel — so the same size and aligned by the app's own rules, never a width of its own */}
            <div className="acc-acts">
              <button className="abtn primary" id="accAdd" onClick={add}>{hasName ? 'Add person and sign-in' : 'Add person'}</button>
              <button className="abtn" id="accAddCancel" onClick={() => { eatSecondPress(); shutAdd() }}>Cancel</button>
            </div>
          </div>
          <hr className="adm-sep" />
        </>
      )}
      {/* THE PAGE, DRAWN FROM THE MODEL'S ONE ORDERED LIST (U4 — usersfilter-model.ts `order`; his D2647, D2652 N13,
          D3092–D3095; drawn s2-06, s2-07, j6-*, q1-rec-*, q2-recA-*, q3-rec-*, q4-rec-*): each group only where it shows,
          its contents only where it is open; while a search is typed a group with no match is not drawn — heading, rows,
          column heads and rule — and, nothing matching, "Nobody matches." stands alone. Waiting is never filtered: with
          requests it stands whole, its rule under it (D3092). The order and its two rules: R1. */}
      {grp('waiting').shows && (
        <>
          {/* (its own id: the gap under the top row is put right on it alone — postout.css, s2-10. No class of its own:
              the Add form's heading is pinned to wear exactly this heading's look, msq-guard-g G3) */}
          <h4 className="adm-sub" id="accWaitHead">Waiting for access</h4>
          <Waiting give={work.give} onTyped={setGiveTyped} onOpen={openGive} onClose={found => { eatSecondPress(); closeGive(found) }} afterWrite={giveWrite} outsideWrite={outsideWrite} />
        </>
      )}
      {/* RULE A, under Waiting while it shows */}
      {view.rules.a && <hr className="adm-sep" />}
      {view.nobody && <p className="adm-note" id="accNoMatch">Nobody matches.</p>}
      {/* "PEOPLE · 10" — a plain heading, never a fold (N13 k); its count whole; its Showing line and column heads go
          with it (his D3094) */}
      {people0.shows && (
        <>
          <div className="od-head">
            {/* (an id of its own — the "People" jump's heading, where its run stops and the keys land after a press by the
                keys, so it takes them without joining the Tab order: S2's step U6, R5, R10; its look unchanged) */}
            <h4 className="adm-sub" id="accPeopleHead" tabIndex={-1}>People · {view.people}</h4>
          </div>
          {view.line && <ShowingLine words={view.line} onClear={() => { eatSecondPress(); setFilt(NO_FILTER) }} />}
        </>
      )}
      <div data-testid="acc-groups">
        {people0.shows && (peopleEmpty
          ? <div className="acc-list od-list" id="accList"><Cols />{peopleLine && <p className="adm-note" id="accNoMatch">Nobody matches.</p>}</div>
          : view.groups.map((g, i) => (
            <div key={g.unit}>
              <div className="acc-list od-list" id={i === 0 ? 'accList' : undefined} data-unit={g.unit}>
                {i === 0 && <Cols />}
                {g.rows.map(pid => row(pid))}
              </div>
            </div>
          )))}
      </div>
      {/* THE ARCHIVED FOLD: on the page while an archived man passes the ticks, as before; while a search is typed only
          where an archived man matches, open on him (his D3093); his choice kept across a search (R3a) */}
      {arch0.shows && (
        <div className="od-arch" id="accArchived">
          <button className="abtn" id="accArchToggle" aria-expanded={archOpenNow} onClick={pressArch}>
            {archOpenNow ? '▾' : '▸'} Archived · {view.archivedAll}
          </button>
          {archOpenNow && (
            <div className="acc-list od-list" id="accArchList">
              <Cols />
              {archShown.map(pid => <ArchivedRow key={pid + (editing === pid ? ':e' : '')} pid={pid} open={editing === pid}
                openOn={editing === pid ? editOn : null} typed={editing === pid ? typed : null} onTyped={setRowTyped} ringed={ringPid === pid}
                onToggle={() => toggle(pid, PEOPLE_AT)} onClose={pressClose} onStale={judgeAgain} onWrote={() => { eatSecondPress(); ownWrite(pid) }}
                listed={listedNow} afterWrite={rowWrite} />)}
            </div>
          )}
        </div>
      )}
      {/* OUTGOING, THEN INCOMING, after the Archived fold (U5's Pass C — the brief's R1, R4, R7; his D2650, D3081;
          MovingGroups, above): each where it shows */}
      <MovingGroups grp={grp} searching={!!q} row={row} press={pressFold} />
      {/* "FROM OTHER SQUADRONS", after Incoming (U5's Pass B1 — the brief's R1, R2, R7; OthersBlock, above): drawn
          where it shows — always with no search (N13 e), while a search is typed only on a match in it or its "View only" */}
      {grp(OTHERS).shows && <OthersBlock others={grp(OTHERS)} viewOnly={grp(VIEW_ONLY)} unit={unit} searching={!!q} row={row} press={pressFold} />}
      {/* THE OTHER SQUADRONS, FOLDED, AT THE PAGE'S FOOT (U3 — his D2629, D2652 N13 c, D2635, D2654 E8; drawn s2-21-*-master-
          foot, u6-*-folded): after the Archived fold, Outgoing, Incoming and "From other squadrons", each a pill in the Archived fold's
          look — "▸ 142 · 38 people" — in the one order (D2730 Q1), its live men under it as short rows with no grey number
          and no column heads (they wear no dots). A squadron with nobody live has none (decision 4). Seen only on this
          page, which only whoever may give access to its squadron reaches (D2635, D2381). */}
      {/* RULE B, the page's rule above the folds: only where a fold shows and something of the page's own shows above it
          (R1, F9 — the orchestrator's answer 3), so two rules never stand in a row; drawn j6-d-A-fold */}
      {view.rules.b && <hr className="adm-sep" />}
      {view.folds.length > 0 && (
        <div data-testid="acc-folds">
          {view.folds.filter(f => grp(`sqn:${f.unit}`).shows).map(f => {
            const open = isOpen(f)
            return (
              <div className="od-arch" key={f.unit}>
                <button className="abtn" data-fold={f.unit} aria-expanded={open} onClick={() => pressFold(f.unit)}>{foldWords(f, open)}</button>
                {/* (opened: laid out as its own page where anyone is leaving or joining — his D3166, SquadronParts;
                    else one list, no small headings) */}
                {open && (f.parts
                  ? <SquadronParts f={f} parts={f.parts} searching={!!q} row={row} open={partOpen} press={pressPart} />
                  : <div className="acc-list od-list" data-unit={f.unit}>{f.rows.map(pid => row(pid, f.unit))}</div>)}
              </div>
            )
          })}
        </div>
      )}
      {/* (the "Add a person" block that stood here, at the page's foot, now opens under the top row — D2652 N13 i) */}
      {/* (the "Guest view" switch that stood here, under its own rule, is removed with the guest view — his D2239,
          20 Nov 26: a person waiting sees only the waiting screen until an admin of his squadron approves him) */}
    </>
  )
}
