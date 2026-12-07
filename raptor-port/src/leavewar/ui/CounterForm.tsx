// The counter form (owner, 19 Aug 26): "instead of hard coding these
// permutations, make it editable… think of making it fully customisable and
// also future proofing… and these counters can also be deleted."
//
// A guided form, not free text (owner's pick, same day): every question is a
// picker, so the app always understands the rule exactly, and the plain-words
// explanation the tap-a-row sheet shows is WRITTEN FROM the answers
// (`describeRule`) — it cannot drift. The qualification chips come from the
// store's live catalogue, which the projection refreshes from Raptor's Quals
// page, so a qualification added next month appears here without a build.
//
// Two shapes cover everything the owner listed:
//   PEOPLE — count everyone matching one filter ("what type of crew? what CAT?
//            qualified in something? somebody except a certain type?"), and
//   TEAM   — sets of DIFFERENT people built from slots ("crew sets of a
//            certain qualification… crew sets plus a certain type of
//            qualification"), shown as complete sets or as the people in them.
//
// A THIRD USE, for two rows only (owner, D640, 7 Oct 26 — "can [this row] be
// customised like for e.g not including ocu? And rename it with free text"): the
// AVAILABLE P and AVAILABLE W rows the SANS calendar reads are ordinary count rows
// under two fixed ids (engine/availrows.ts), renamed and re-defined HERE — opened by
// a tap on the row's name (ui/FlyRows.tsx). For them the form shows what holds and
// nothing the store would refuse: a people count only (no "Sets / teams"), no Delete
// (the SANS calendar reads them) — and its live sample is summed the row's own way,
// which never counts a SANS man (`availHave`), with a line saying so. In place of the
// counters' fixed amber and red numbers it sets the row's AMBER and RED POINTS, each
// a number plus or minus that day's Required (the Leave War overhaul — D1190, D1191,
// D1202; drawn r7-26): red "+ 0" to start (under Required, as the row always was),
// amber blank (none). A line says when red hides amber, and one says how the SANS
// calendar follows what the row counts (D1154). Its Save is ONE command
// (state/store.ts saveAvailRow — `lw.availrow`).

import { useEffect, useMemo, useState } from 'react'
import { isLwOnScreen, subLwScreen } from '../state/screen'
import {
  CAT_LADDER,
  MAX_TEAM_SLOTS,
  MAX_MANNING_RULES,
  AVAIL_P,
  AVAIL_W,
  availHave,
  availRuleOf,
  availPointsOf,
  amberHidden,
  AVAIL_POINT_MAX,
  isAvailId,
  ruleHave,
  type AvailPoints,
  type CrewFilter,
  type ManningRule,
  type RuleCount,
  type Seat,
} from '../engine'
import { deleteManningRule, getState, saveAvailRow, saveManningRule } from '../state/store'
import { reqRowNames } from '../sync'
import { Sheet } from './Sheet'
import { changedBoxes } from './sheetcount'
import { useVersion } from './useStore'
import './bidpicker.css'

// ---- Draft shapes: strings while typing, numbers only at Save --------------

interface FilterDraft {
  /** '' = any crew (pilot or WSO). */
  seat: '' | Seat
  /** Whether the CAT chips mean "must be one of" or "must NOT be one of". */
  catMode: 'is' | 'not'
  cats: string[]
  quals: string[]
  notQuals: string[]
}

interface SlotDraft {
  count: string
  filter: FilterDraft
}

const blankFilter = (): FilterDraft => ({ seat: '', catMode: 'is', cats: [], quals: [], notQuals: [] })

function toDraftFilter(f: CrewFilter): FilterDraft {
  // A filter somehow carrying BOTH lists (hand-written storage) loads its
  // notCats — the mode the toggle shows — so the form never shows one list
  // under the other's meaning.
  return {
    seat: f.seats?.length === 1 ? f.seats[0] : '',
    catMode: f.notCats?.length ? 'not' : 'is',
    cats: [...(f.notCats?.length ? f.notCats : f.cats ?? [])],
    quals: [...(f.quals ?? [])],
    notQuals: [...(f.notQuals ?? [])],
  }
}

function fromDraftFilter(d: FilterDraft): CrewFilter {
  const out: CrewFilter = {}
  if (d.seat) out.seats = [d.seat]
  if (d.cats.length) (d.catMode === 'is' ? (out.cats = [...d.cats]) : (out.notCats = [...d.cats]))
  if (d.quals.length) out.quals = [...d.quals]
  if (d.notQuals.length) out.notQuals = [...d.notQuals]
  return out
}

/** A new counter's id: the name as a slug, made unique against the rules that
 *  exist — ids are what the saved row order and hidden list hold, so they must
 *  never collide and never change once minted. */
function mintId(label: string, taken: Set<string>): string {
  const slug = label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'counter'
  if (!taken.has(slug)) return slug
  for (let n = 2; ; n++) if (!taken.has(`${slug}-${n}`)) return `${slug}-${n}`
}

/* G1-1 — WHAT A DOOR WOULD LOSE OF A COUNTER'S DRAFT (his D3349, D3364 Q-A, Q-B; the survey
   docs/superpowers/briefs/2026-12-08-msq-guard-g1-1-lw-sheets-survey.md row 3). One control one box: the name, the count
   kind, the two thresholds and an Available row's two points; a filter counts EACH of its fields; in Sets / teams the
   slot list is one box (＋ Slot, a slot's ✕), and each slot its number and each of its filter's fields — a slot added
   against a new slot as ＋ Slot makes it. Only what Save would write is counted: the people filter under People, the
   slots and "Show" under Sets / teams — the other shape's picks are dropped by Save too, so a door loses nothing of
   them that Save would have kept. */
const NEW_SLOT: SlotDraft = { count: '1', filter: blankFilter() }
const filterBoxes = (d: FilterDraft): unknown[] => [d.seat, d.catMode, d.cats, d.quals, d.notQuals]
type CounterDraft = {
  label: string; mode: 'people' | 'team'; filter: FilterDraft; slots: SlotDraft[]; showPeople: boolean
  amber: string; red: string; amberPt: string; redPt: string
}
function counterBoxes(d: CounterDraft, mode: 'people' | 'team', slotsAgainst: SlotDraft[]): unknown[] {
  const head = [d.label, d.mode, d.amber, d.red, d.amberPt, d.redPt]
  if (mode === 'people') return [...head, ...filterBoxes(d.filter)]
  return [...head, d.slots.length, d.showPeople,
    ...slotsAgainst.flatMap((_, i) => { const s = d.slots[i] ?? NEW_SLOT; return [s.count, ...filterBoxes(s.filter)] })]
}

const toggled = (xs: string[], k: string): string[] =>
  xs.includes(k) ? xs.filter(x => x !== k) : [...xs, k]

/* AN AVAILABLE ROW'S POINT, as its box shows it and as it is read back: "+ 2", "+ 0", "− 1" (the true minus, as drawn).
   Typed, a bare number reads as plus, and "-" or "−" as minus; blank is no value — no amber, and a red that cannot be
   saved. A value past the store's limit is no value either. */
const signed = (n: number): string => (n < 0 ? `− ${-n}` : `+ ${n}`)
function readPoint(v: string): number | null | undefined {
  const t = v.replace(/\s+/g, '').replace(/\u2212/g, '-')
  if (!t) return undefined
  const n = Number(t)
  return Number.isFinite(n) && Math.abs(n) <= AVAIL_POINT_MAX ? n : null
}

// ---- One filter's pickers, shared by the people shape and every slot -------

function FilterFields({ d, tid, qualChips, onChange }: {
  d: FilterDraft
  /** Test-id prefix — `cf` for the people filter, `s0`/`s1`… per slot. */
  tid: string
  qualChips: { k: string; label: string }[]
  onChange: (d: FilterDraft) => void
}) {
  const seatChip = (seat: '' | Seat, label: string) => (
    <button
      key={seat || 'any'}
      className={`tchip${d.seat === seat ? ' on' : ''}`}
      data-testid={`${tid}-seat-${seat || 'any'}`}
      aria-pressed={d.seat === seat}
      onClick={() => onChange({ ...d, seat })}
    >
      {label}
    </button>
  )
  /* each chip asks its own list once — as sets, not a search of the list per chip */
  const holding = new Set(d.quals), without = new Set(d.notQuals)
  return (
    <>
      <div className="bidsheet-row cf-row">
        <span className="lab">Crew</span>
        {seatChip('', 'Any crew')}
        {seatChip('pilot', 'Pilots')}
        {seatChip('wso', 'WSOs')}
      </div>
      <div className="bidsheet-row cf-row">
        <span className="lab">CAT</span>
        {/* One toggle rather than two chip rows: a "must be" list already
            excludes everything off it, so is/not are the only two readings. */}
        <button
          className="tchip cf-not"
          data-testid={`${tid}-catmode`}
          title={d.catMode === 'is' ? 'Ticked CATs are the ones counted — tap for "everyone except"' : 'Ticked CATs are EXCLUDED — tap to count only them'}
          onClick={() => onChange({ ...d, catMode: d.catMode === 'is' ? 'not' : 'is' })}
        >
          {d.catMode === 'is' ? 'is' : 'is not'}
        </button>
        {CAT_LADDER.map(c => (
          <button
            key={c}
            className={`tchip${d.cats.includes(c) ? ' on' : ''}`}
            data-testid={`${tid}-cat-${c}`}
            aria-pressed={d.cats.includes(c)}
            onClick={() => onChange({ ...d, cats: toggled(d.cats, c) })}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="bidsheet-row cf-row">
        <span className="lab">Holding</span>
        {qualChips.map(q => (
          <button
            key={q.k}
            className={`tchip${holding.has(q.k) ? ' on' : ''}`}
            data-testid={`${tid}-qual-${q.k}`}
            aria-pressed={holding.has(q.k)}
            onClick={() => onChange({ ...d, quals: toggled(d.quals, q.k), notQuals: d.notQuals.filter(k => k !== q.k) })}
          >
            {q.label}
          </button>
        ))}
      </div>
      <div className="bidsheet-row cf-row cf-sub">
        <span className="lab">Without</span>
        {qualChips.map(q => (
          <button
            key={q.k}
            className={`tchip${without.has(q.k) ? ' on' : ''}`}
            data-testid={`${tid}-noqual-${q.k}`}
            aria-pressed={without.has(q.k)}
            onClick={() => onChange({ ...d, notQuals: toggled(d.notQuals, q.k), quals: d.quals.filter(k => k !== q.k) })}
          >
            {q.label}
          </button>
        ))}
      </div>
    </>
  )
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function, react-doctor/no-giant-component -- one counter's draft — its name, count, slots, thresholds and an Available row's points — read together by its live sample and its Save; split, the draft would be held in two places
export function CounterForm({ ruleId, onClose }: {
  /** `null` builds a new counter; an id edits that one. */
  ruleId: string | null
  onClose: () => void
}) {
  useVersion()
  const { requirements, qualCatalog, people, grid, states, views, period } = getState()
  const rules = requirements.default.rules
  /* one of the two Available rows: the squadron's own where its list holds one, else the built-in (it is not IN the
     list until an admin changes it — so it is read as the rows themselves read it, never by a search of the list) */
  const avail = !!ruleId && isAvailId(ruleId)
  const existing = ruleId ? (isAvailId(ruleId) ? availRuleOf(rules, ruleId) : rules.find(r => r.id === ruleId)) : undefined

  // The qualification chips: the live catalogue, plus any key this rule
  // already names that the catalogue no longer carries (a column since
  // removed) — dropping its chip would silently rewrite the rule on Save.
  const qualChips = useMemo(() => {
    const out = [...qualCatalog]
    const known = new Set(out.map(q => q.k))
    const f = (fl?: CrewFilter) => {
      for (const k of [...(fl?.quals ?? []), ...(fl?.notQuals ?? [])]) {
        if (!known.has(k)) { out.push({ k, label: k.toUpperCase() }); known.add(k) }
      }
    }
    if (existing?.count.kind === 'people') f(existing.count.filter)
    if (existing?.count.kind === 'team') existing.count.slots.forEach(s => f(s.filter))
    /* an Available row never counts a SANS man, whatever is picked — so "Holding SANS" could only ever read 0 and
       "Without SANS" would change nothing: the chip is not offered there (the line under the pickers says why) */
    return avail ? out.filter(q => q.k !== 'san') : out
  }, [qualCatalog, existing, avail])

  const [label, setLabel] = useState(existing?.label ?? '')
  const [mode, setMode] = useState<'people' | 'team'>(existing?.count.kind ?? 'people')
  const [filter, setFilter] = useState<FilterDraft>(() =>
    existing?.count.kind === 'people' ? toDraftFilter(existing.count.filter) : blankFilter(),
  )
  // A fresh team starts as the crew-set shape — one pilot plus one WSO — the
  // combination the owner named first; every part of it is editable.
  const [slots, setSlots] = useState<SlotDraft[]>(() =>
    existing?.count.kind === 'team'
      ? existing.count.slots.map(s => ({ count: String(s.count), filter: toDraftFilter(s.filter) }))
      : [
          { count: '1', filter: { ...blankFilter(), seat: 'pilot' } },
          { count: '1', filter: { ...blankFilter(), seat: 'wso' } },
        ],
  )
  const [showPeople, setShowPeople] = useState(existing?.count.kind === 'team' && existing.count.show === 'people')
  /* kept so an existing rule round-trips unchanged; no longer editable (N17) */
  const [presence] = useState(existing?.count.kind === 'team' && !!existing.count.presence)
  const [amber, setAmber] = useState(existing ? String(existing.threshold.amber) : '0')
  const [red, setRed] = useState(existing ? String(existing.threshold.red) : '0')
  const [armDel, setArmDel] = useState(false)
  /* [LW-ARMS-PAGE-LEAVE-REST] (27 Oct 26): every armed second tap here is taken back when the Leave War leaves the screen — the
       page is kept mounted, so the question could wait across a page switch for a tap from someone who no longer knows it
       was the second (the reason the posting doors' asks are taken back too, D1102) */
  useEffect(() => subLwScreen(() => { if (!isLwOnScreen()) setArmDel(false) }), [])
  /* an Available row's two points (D1190, D1191, D1202) — strings while typing, as the counters' numbers are */
  const pts0: AvailPoints | null = avail && existing ? availPointsOf(existing) : null
  const [amberPt, setAmberPt] = useState(pts0?.amber === undefined ? '' : signed(pts0.amber))
  const [redPt, setRedPt] = useState(pts0 ? signed(pts0.red) : '+ 0')
  /* (G1-1: the draft as it opened, kept for its count — see counterBoxes) */
  const draft: CounterDraft = { label, mode, filter, slots, showPeople, amber, red, amberPt, redPt }
  const [opened] = useState(() => draft)
  const ap = readPoint(amberPt), rp = readPoint(redPt)
  const points: AvailPoints | null = avail && typeof rp === 'number' && ap !== null ? { red: rp, ...(ap === undefined ? {} : { amber: ap }) } : null

  const a = parseFloat(amber)
  const r = parseFloat(red)
  const slotCounts = slots.map(s => parseInt(s.count, 10))
  const slotsValid = slots.length >= 1 && slotCounts.every(n => Number.isInteger(n) && n >= 1 && n <= 9)
  const valid =
    label.trim().length > 0 &&
    Number.isFinite(a) && a >= 0 &&
    Number.isFinite(r) && r >= 0 &&
    (!avail || points !== null) &&
    (mode === 'people' || slotsValid)

  const draftCount = (): RuleCount =>
    mode === 'people'
      ? { kind: 'people', filter: fromDraftFilter(filter) }
      : {
          kind: 'team',
          slots: slots.map((s, i) => ({ count: slotCounts[i], filter: fromDraftFilter(s.filter) })),
          ...(showPeople ? { show: 'people' as const } : {}),
          ...(presence ? { presence: true } : {}),
        }

  // A live sample, so the admin sees what the rule reads BEFORE saving it —
  // the war's first day, the one every open war is guaranteed to have.
  const sampleDate = period.days[0]?.date
  // An Available row's sample is summed the way the row itself is — a SANS man is never counted (engine/availrows.ts
  // availHave, the ONE sum) — so the form cannot promise a number the grid then does not show.
  const sample = !valid || !sampleDate ? null
    : avail && existing ? availHave({ ...existing, count: draftCount() }, people, grid, states, sampleDate, views)
    : ruleHave(draftCount(), people, grid, states, sampleDate, views)

  // The list is full: a NEW counter would be refused by the store (the most a
  // reload keeps — MAX_MANNING_RULES). Said here, with the way out, rather than
  // an Add button that does nothing ([STORE-READER-SWEEP], phase 7).
  const full = !existing && rules.filter(r => !isAvailId(r.id)).length >= MAX_MANNING_RULES

  const save = () => {
    if (!valid || full) return
    /* a NEW counter never takes one of the two Available rows' ids — a counter someone names "availp" would
       otherwise be saved OVER the row the SANS calendar reads */
    const id = existing?.id ?? mintId(label, new Set([...rules.map(x => x.id), AVAIL_P, AVAIL_W]))
    // `desc` deliberately absent: a rule saved from this form gets its sheet
    // words written from the definition (describeRule), so they cannot lie.
    const rule: ManningRule = { id, label: label.trim(), count: draftCount(), threshold: { amber: a, red: r } }
    /* an Available row's Save is one command with its points (state/store.ts saveAvailRow) */
    if (avail ? saveAvailRow({ ...rule, points: points! }) : saveManningRule(rule)) onClose()
  }

  return (
    /* G1-1 (his D3349, D3364 Q-A, Q-B): its boxes changed since it opened (counterBoxes); an existing counter's record is
       the one its Save writes in the change stream — every counter is held in the Leave War's one settings record,
       `lw.config/all` (state/store.ts lwDecompose); a new counter has none */
    <Sheet testid="counter-form" label={existing ? `Edit ${existing.label}` : 'New counter'} onClose={onClose}
      count={{
        boxes: changedBoxes(counterBoxes(draft, mode, slots), counterBoxes(opened, mode, slots)),
        ...(existing ? { record: { coll: 'lw.config', id: 'all' } } : {}),
      }}>
      <div className="bidsheet-hd">
        <span className="who">{existing ? existing.label : 'New counter'}</span>
        <span className="dt">{avail ? 'for the SANS calendar' : existing ? 'edit this counter' : 'build a counting rule'}</span>
        <button className="x" data-testid="cform-close" onClick={onClose} aria-label="Close">✕</button>
      </div>

      <div className="bidsheet-row cf-row">
        <span className="lab">Name</span>
        <input
          className="namein"
          data-testid="cform-name"
          aria-label="Name"
          placeholder="e.g. NVG PILOTS"
          maxLength={80}
          value={label}
          onChange={e => setLabel(e.target.value)}
        />
      </div>

      {/* An Available row counts PEOPLE — a "teams" count is refused by the store for it, so the choice is not drawn. */}
      {!avail && <div className="bidsheet-row cf-row">
        <span className="lab">Count</span>
        <button
          className={`tchip${mode === 'people' ? ' on' : ''}`}
          data-testid="cform-mode-people"
          aria-pressed={mode === 'people'}
          onClick={() => setMode('people')}
        >
          People
        </button>
        <button
          className={`tchip${mode === 'team' ? ' on' : ''}`}
          data-testid="cform-mode-team"
          aria-pressed={mode === 'team'}
          onClick={() => setMode('team')}
        >
          Sets / teams
        </button>
        <span className="cf-hint">
          {mode === 'people'
            ? 'Adds up everyone matching the picks below.'
            : 'Counts complete sets — every slot filled by a different person.'}
        </span>
      </div>}

      {mode === 'people' && (
        <FilterFields d={filter} tid="cf" qualChips={qualChips} onChange={setFilter} />
      )}

      {mode === 'team' && (
        <>
          {slots.map((s, i) => (
            // eslint-disable-next-line react-doctor/no-array-index-as-key -- a slot is its place — "Slot 1", "Slot 2" are numbered by it and every box in it is drawn from the list; keyed by place, the keyboard stays where it was when a slot is taken off
            <div className="cf-slot" data-testid={`cform-slot-${i}`} key={i}>
              <div className="bidsheet-row cf-row cf-slothd">
                <span className="lab">Slot {i + 1}</span>
                <input
                  className="mth-in cf-count"
                  data-testid={`s${i}-count`}
                  type="number"
                  min={1}
                  max={9}
                  step={1}
                  inputMode="numeric"
                  value={s.count}
                  onChange={e => setSlots(ss => ss.map((x, j) => (j === i ? { ...x, count: e.target.value } : x)))}
                />
                <span className="cf-hint">of…</span>
                {slots.length > 1 && (
                  <button
                    className="tchip cf-slotdel"
                    data-testid={`s${i}-remove`}
                    title="Remove this slot"
                    onClick={() => setSlots(ss => ss.filter((_, j) => j !== i))}
                  >
                    ✕
                  </button>
                )}
              </div>
              <FilterFields
                d={s.filter}
                tid={`s${i}`}
                qualChips={qualChips}
                onChange={f => setSlots(ss => ss.map((x, j) => (j === i ? { ...x, filter: f } : x)))}
              />
            </div>
          ))}
          <div className="bidsheet-row cf-row">
            <button
              className="tchip"
              data-testid="cform-slot-add"
              disabled={slots.length >= MAX_TEAM_SLOTS}
              title={slots.length >= MAX_TEAM_SLOTS ? `At most ${MAX_TEAM_SLOTS} slots` : 'Add another slot to the team'}
              onClick={() => setSlots(ss => [...ss, { count: '1', filter: blankFilter() }])}
            >
              ＋ Slot
            </button>
          </div>
          <div className="bidsheet-row cf-row">
            <span className="lab">Show</span>
            <button
              className={`tchip${!showPeople ? ' on' : ''}`}
              data-testid="cform-show-teams"
              aria-pressed={!showPeople}
              onClick={() => setShowPeople(false)}
            >
              Complete sets
            </button>
            <button
              className={`tchip${showPeople ? ' on' : ''}`}
              data-testid="cform-show-people"
              aria-pressed={showPeople}
              onClick={() => setShowPeople(true)}
            >
              People in them
            </button>
          </div>
          {/* The "SC duty still counts" switch is GONE (N17, 21 Sep 26). It
              existed because an OIL credit read a man as zero available, so a
              fully-manned duty weekend would have gone red without it. Since a
              credit removes nobody, both settings gave the same number and the
              switch decided nothing — while its own label promised otherwise.
              A stored `presence: true` on an old rule still loads and is still
              written back below; it simply changes no figure. */}
        </>
      )}

      {/* An Available row's amber and red are POINTS against the day's Required, set below — not these fixed numbers,
          which the store holds at 0 for it whatever is sent. */}
      {!avail && <div className="mth-edit">
        <label className="mth-field">
          <span className="lab">Amber below</span>
          <input
            className="mth-in" data-testid="cform-amber" type="number" min={0} step={0.5}
            inputMode="decimal" value={amber} onChange={e => setAmber(e.target.value)}
          />
        </label>
        <label className="mth-field">
          <span className="lab">Red below</span>
          <input
            className="mth-in" data-testid="cform-red" type="number" min={0} step={0.5}
            inputMode="decimal" value={red} onChange={e => setRed(e.target.value)}
          />
        </label>
      </div>}

      {/* THE TWO POINTS (D1190, D1191, D1202 — drawn r7-26): each "when under Required", plus or minus a number. One tap
          then typing replaces the value (D1080 — the .mth-in boxes). */}
      {avail && (
        <>
          <div className="bidsheet-row cf-row cf-pt">
            <span className="lab">Amber</span>
            <span className="cf-ptdot amb" aria-hidden="true" />
            <span className="cf-ptwhen">when under Required</span>
            <input
              className={`mth-in cf-ptin${ap === null ? ' bad' : ''}`} data-testid="cform-amber-pt" type="text"
              inputMode="text" enterKeyHint="done" placeholder="none" aria-label="Amber: a number above or below Required"
              value={amberPt} onChange={e => setAmberPt(e.target.value)}
            />
          </div>
          <div className="bidsheet-row cf-row cf-pt">
            <span className="lab">Red</span>
            <span className="cf-ptdot red" aria-hidden="true" />
            <span className="cf-ptwhen">when under Required</span>
            <input
              className={`mth-in cf-ptin${typeof rp !== 'number' ? ' bad' : ''}`} data-testid="cform-red-pt" type="text"
              inputMode="text" enterKeyHint="done" aria-label="Red: a number above or below Required"
              value={redPt} onChange={e => setRedPt(e.target.value)}
            />
          </div>
          {points && amberHidden(points) && (
            <div className="mwhen" data-testid="cform-amber-hidden">Red is set at or above amber, so amber never shows.</div>
          )}
          {(ap === null || typeof rp !== 'number') && (
            <div className="mwhen" data-testid="cform-pt-bad">Enter each as a number above or below Required, like + 2 or − 1.</div>
          )}
        </>
      )}

      {avail && (
        <div className="mwhen" data-testid="cform-avail-note">
          SANS people are never counted here. The SANS calendar reads this row, so it cannot be deleted.
        </div>
      )}
      {/* how the SANS calendar follows what this row counts (D1154) */}
      {avail && existing && (
        <div className="mwhen" data-testid="cform-avail-sans">
          On the SANS calendar, still needed is {reqRowNames()[existing.id === AVAIL_P ? 'p' : 'w']} less {label.trim() || existing.label}, less the SANS committed to fly.
        </div>
      )}

      {sample !== null && (
        <div className="mwhen" data-testid="cform-preview">
          On this war's first day that counts {String(Math.round(sample * 10) / 10)}.
        </div>
      )}

      {full && (
        <div className="mwhen" data-testid="cform-full">
          {MAX_MANNING_RULES} counters is the most the app keeps. Delete one to add another.
        </div>
      )}

      <div className="cfoot mth-foot">
        <button className="creset pri" data-testid="cform-save" disabled={!valid || full} onClick={save}>
          {avail ? 'Save' : existing ? 'Save counter' : 'Add counter'}
        </button>
        <button className="creset" data-testid="cform-cancel" onClick={onClose}>Cancel</button>
        {/* Delete arms first (owner: counters can be deleted) — one stray tap
            must not remove a rule the whole squadron reads. */}
        {existing && !avail && (
          <button
            className={`creset cf-del${armDel ? ' arm' : ''}`}
            data-testid="cform-delete"
            onClick={() => {
              if (!armDel) { setArmDel(true); return }
              if (deleteManningRule(existing.id)) onClose()
            }}
          >
            {armDel ? 'Really delete?' : 'Delete counter'}
          </button>
        )}
      </div>
    </Sheet>
  )
}
