/* THE ONE LIST — every input of a day that needs an OIL answer, answered in one place ([OIL-ASK-NOTIFY]).

   Owner, D782 (12 Oct 26): "can the admin answering all the inputs for oil that day have a consolidated list that's
   easy to select oil yes or no for them? And a yes to all or no to all kinda button for easy selection". D783 ("Yes to
   all" — the pictures of record docs/mock/2026-10-12-oil-notify/*-hol-2-notice.png, *-hol-3-list.png,
   *-hol-4-list-yes-to-all.png): one line an input, on the input's own card; "Yes · FO" or "Yes · HO", and "No" (a
   chosen No in quiet grey); "Yes to all" and "No to all" on the count's line; "Later" and "Save"; "What is left goes
   to the schedulers' bells"; no "OIL?" tag inside the list; on a phone as tall as what is in it. It opens by itself
   the moment a holiday is saved — "<its name> is now a public holiday." above it — and from the schedulers' bell line
   (ui/topbits.tsx), without that line.

   A WINDOW ON THE SHELL (D641): it drags, and the page behind it works. Scheduler only — the window is the gate: asked
   for by anyone else it draws nothing and is not left asked for (the settings windows' own rule). Mounted once
   (ui/App.tsx), opened by ui/pops.ts OILLIST.

   WHAT IT LISTS IS READ LIVE (leavewar/sync.ts oilOpenOn), on every draw: an input answered in its own window while
   the list is up leaves it, a new one filed on the day joins it, and the count is of what stands NOW. It is the SQUADRON'S
   list, never cut to what its reader may answer (row 9, 22 Dec 26): a duty naming men of two squadrons was hidden from
   everyone but a master admin, and nobody was told of it. What is PICKED is
   this window's own, until Save; Later, ✕ and Escape throw the picks away and write nothing — what is left stays on the
   schedulers' bells. Save writes the picks as one command (ui/oilday.ts) and closes. */
import { useEffect, useState } from 'react'
import { INPUTS, inpById } from '../engine/inputs'
import { enterForLine, tapLoses } from '../state/belltap'
import { inputSqn } from '../state/inputsqn'
import { mayAnswerOil, pageUnit } from '../state/perms'
import { noticeRun, holidayLineAny } from '../state/notices'
import { notify } from '../state/store'
import { openInputOnPage } from './topstate'
import { addDays } from '../state/flyplan-model'
import { todayIso } from '../state/units'
import { LONGEST_RUN } from '../leavewar/absences'
import { holidayOwnNameOf, nonWorkingFor, oilOpenOn, unitDayFacts, useWarFacts, type OilOpen } from '../leavewar/sync'
import { eatAnswerTwin } from './AskCard'
import { FloatWin } from './FloatWindow'
import { keysAfterOilList } from './interactions'
import { InputCard } from './InputCard'
import { cardOf, cardWhen } from './inputcard-model'
import { monthItems } from './inputscal-model'
import { adminOfList, pickOn, saveOilDay, type OilPick, type OilPicked } from './oilday'
import { holdCanSign, holdIsLast, holdLater, holdSave, holdSaid, holdStands, type SignHold } from './oilsign'
import { OILLIST, setOilList } from './pops'
import { newNo } from './winorder'
import { useVersion } from './useStore'

// Two squadrons can have holidays on the same dates. Only the opener knows whose list it is (D2195).
function listUnit(o: { unit?: string }): string {
  return o.unit || pageUnit('own', todayIso())
}

/* THE HOLIDAY OF THE LIST'S RUN, AS IT STANDS NOW: its first and last day and its name, null once none is left (row 26 and
   the read by seven, 22 Dec 26). The list stays up while the page behind it works (D641), so its holiday can be renamed,
   shortened or undone there, and what was said when it opened — "Trip is now a public holiday", "Public holiday · Trip" —
   went on being said. Asked of the HOLIDAY on the run's days, never of "a day off": the Saturday inside a Friday-to-Monday
   holiday is off either way.
   ITS NAME IS THE ONE EVERY PUBLIC HOLIDAY DAY OF THE RUN SHARES, read now and never as the opener had it: a holiday with no
   name when the bell's line opened the list may have been given one since. Over holidays of several names, or one named and
   one not, it says none: the first one's name would stand over the other's day. A weekend day is asked as any other: one
   inside a longer holiday carries its name, one with a holiday of its own has its own, and an ordinary one is no holiday
   and says nothing.
   OVER THE WHOLE RUN, to the stop every read of a run has (LONGEST_RUN): at 400 days it spoke for days it had not read. */
function holidayNow(from: string, to: string, unit: string): { from: string; to: string; name: string } | null {
  let first = '', last = ''
  const names = new Set<string>()
  for (let d = from, n = 0; d <= to && n < LONGEST_RUN; d = addDays(d, 1), n++) {
    if (unitDayFacts(unit, d).kind !== 'ph') continue
    first = first || d; last = d
    names.add(holidayOwnNameOf(unit, d))
  }
  return first ? { from: first, to: last, name: names.size === 1 ? [...names][0]! : '' } : null
}
/* THE TITLE'S DAYS: the first and last of the run that are off NOW. A Thursday-to-Friday holiday shortened to its Friday went
   on being titled "Thu 16 – Fri 17 Jul". None off any more: the run it was opened for. Looked for from each end, so a run of
   years costs no more than a week's (every weekend is off), and its last day is the last Save can answer: the title of a
   thirteen-month run stopped eleven days short of it (22 Dec 26). */
function titleRun(from: string, to: string, unit: string): string {
  const firstOff = (at: string, step: 1 | -1): string | null => {
    for (let d = at, n = 0; d >= from && d <= to && n < LONGEST_RUN; d = addDays(d, step), n++) if (nonWorkingFor(unit, d)) return d
    return null
  }
  return noticeRun(firstOff(from, 1) ?? from, firstOff(to, -1) ?? to)
}

/* what an open list is now. ITS HOLIDAY GONE, the list a new holiday opened closes (`over`) — unless a weekend day of the run
   still needs an answer (D782): then it stays for that, announcing nothing, with what is picked for the weekend kept. */
function listNow(o: NonNullable<typeof OILLIST>, unit: string) {
  const now = o.plain ? null : holidayNow(o.from, o.to, unit)
  const gone = !o.plain && !now
  const over = gone && o.fresh && !oilOpenOn(o.from, o.to, unit).length
  return { now, gone, over, name: now ? now.name : '' }
}
/* a list opened for another run of dates, or another squadron, is another list: its picks start empty
   (…and one opened by another sign-off box holds another name, or the same name for another saved plan of the day, whose
   signatures are its own — ui/oilsign.ts holdStands: its picks start empty too) */
const listKey = (o: NonNullable<typeof OILLIST>, unit: string): string =>
  `${unit}|${o.from}|${o.to}|${o.hold ? `${o.hold.di}.${o.hold.role}.${o.hold.who}.${o.hold.plan ?? ''}` : ''}`

export function OilDayList() {
  useVersion()
  useWarFacts()                                        // a holiday taken away is the war's own change
  const o = OILLIST
  const unit = o ? listUnit(o) : ''
  /* (the window is the gate: an admin of the squadron it lists — at home, by Plan, or a master admin — PB4) */
  const refused = !!o && !adminOfList(unit)
  const is = o ? listNow(o, unit) : null
  const shut = refused || !!is?.over
  /* (asked again for each list put up, `o`: a second one refused straight after the first is drawn as the first was, as
     nothing, so on `shut` alone this did not run again, and the list stayed asked for until its reader could open it) */
  useEffect(() => { if (shut) { setOilList(null); notify() } }, [shut, o])
  if (!o || !is || shut) return null
  return <Body key={listKey(o, unit)} from={o.from} to={o.to} unit={unit} name={is.name} said={o.fresh ? is.now : null} plain={!!o.plain || is.gone} hold={o.hold} asked={newNo(o)} />
}

/* the held sign-off, drawn (out of Body so that function stays readable — the code check's own rule) */
function HeldSign({ held }: { held: { label: string; sch: boolean; cs: string } }) {
  return (
    <div className="odl-held" data-testid="odl-held">
      <span className={'sgn' + (held.sch ? ' sch' : '')}><span className="k">{held.label}</span><span className="v">{held.cs}</span></span>
      <span className="upconf-need">waiting for your answer</span>
    </div>
  )
}
/* the lead of a list a holiday's own save opened: named by its own name, else by its day or days */
const leadSaid = (name: string, from: string, to: string): string =>
  name ? `${name} is now a public holiday.` : from === to ? `${noticeRun(from, to)} is now a public holiday.` : `${noticeRun(from, to)} are now public holidays.`
/* the foot's buttons: Close where nothing is left to answer, else Later and Save. Each takes the list away, so the second tap of a
   double tap presses nothing on what was under it (his design lesson 51; ui/AskCard.tsx eatAnswerTwin): Save twice opened an input of
   the page behind — the walk of 23 Dec 26 */
type ButtonPress = React.MouseEventHandler<HTMLButtonElement>
const once = (press: ButtonPress): ButtonPress => e => { eatAnswerTwin(); press(e) }
function FootButtons({ empty, some, onClose, onLater, onSave }: { empty: boolean; some: boolean; onClose: ButtonPress; onLater: ButtonPress; onSave: ButtonPress }) {
  if (empty) return <button type="button" className="abtn primary" data-testid="odl-close" onClick={once(onClose)}>Close</button>
  return (
    <>
      <button type="button" className="abtn ghost" data-testid="odl-later" onClick={once(onLater)}>Later</button>
      <button type="button" className="abtn primary" data-testid="odl-save" disabled={!some} onClick={once(onSave)}>Save</button>
    </>
  )
}
/* THE FOOT'S QUIET WORDS while a sign-off is held (his D2859 — Opus drafted, a fresh Fable adjusted, approved 27 Nov 26):
   nothing picked, what Later does; some picked, what Save leaves; every row picked, nothing to say. On the LAST of the four
   boxes no box is left to ask after it (`last`): Later's own line says the question stays open, and with some picked
   Save's line says the rest does (his D2867, 27 Nov 26 — a fresh Fable's words). No sign-off held: the bells' line,
   where it is true. */
function footSaid(held: { cs: string; last: boolean } | null, rows: number, done: number, belled: boolean): string {
  if (!rows) return ''
  if (!held) return belled ? 'What is left goes to the schedulers’ bells' : ''
  if (!done) return held.last ? `Later: ${held.cs} signs, and OIL stays unanswered for now` : `Later: ${held.cs} signs, and the next sign-off asks again`
  if (done >= rows) return ''
  return held.last ? 'Save: the rest stays unanswered for now' : 'Save: the next sign-off asks the rest'
}

/* EVERY PICK CUT TO ITS DAYS STILL OPEN, and dropped with none left, with a day open that it was not made for, with other people on
   the input, or with another amount or another kind to it (ui/oilday.ts pickOn). Where nothing drops the SAME object comes back:
   this is asked after every draw, and a new one each time would draw the list again without end */
type Picks = Record<string, Exclude<OilPicked, string> | undefined>
function cutPicks(picks: Picks, open: readonly OilOpen[]): Picks {
  const now = new Map(open.map(o => [o.iid, o])), kept: Picks = {}
  let cut = false
  for (const [iid, p] of Object.entries(picks)) {
    if (!p) continue
    const o = now.get(iid), k = o ? pickOn(p, o) : null
    if (k) kept[iid] = k
    if (k?.days.length !== p.days.length) cut = true
  }
  return cut ? kept : picks
}

/* `said` — the new holiday it announces, as it stands now; null where it announces nothing */
function Body({ from, to, unit, name, said, plain, hold, asked }: { from: string; to: string; unit: string; name: string; said: { from: string; to: string } | null; plain: boolean; hold?: SignHold; asked: string }) {
  useWarFacts()                                        // a holiday taken away, a period changed: the list is read again
  const [picks, setPicks] = useState<Picks>({})
  /* the squadron it lists' inputs only (D2195 — each squadron answers for its own; PB4: the line's squadron, never the
     reader's home) */
  const open = oilOpenOn(from, to, unit)
  /* IN THE DAY'S OWN ORDER — the order the opened day lists the same inputs in (ui/inputscal-model.ts monthItems:
     absences first, all-day before timed, then by start), so the list and the day behind it read alike, as drawn */
  const found = open.map(o => ({ o, r: INPUTS.find((x: any) => String(x.iid) === o.iid) as any })).filter(x => x.r)
  const order = monthItems(found.map(x => x.r), { fPerson: 'all', fType: 'all', fSearch: '' } as any).map(it => it.rows[0])
  const rows = found.slice().sort((x, y) => order.indexOf(x.r) - order.indexOf(y.r))
  /* A ROW IS ANSWERED WHILE A PICK STANDS ON IT, and a pick stands only while it covers every day open on the row now (ui/oilday.ts
     pickOn): the lit button, the heading's count and what Save writes are one thing. A day opened again behind the list puts out
     a pick that was not made for it. */
  const pickOf = (o: OilOpen) => pickOn(picks[o.iid], o)
  const done = rows.filter(x => pickOf(x.o)).length
  const some = done > 0
  /* A PICK FOR A DAY NO LONGER ASKED IS GONE FOR GOOD (row 26, then the four readers of its first fix, 22 Dec 26): after every
     draw each pick is cut to its days still open. Only narrowed as it was read, it lit again when its day came back — the
     holiday shortened and put back, or another holiday entered on the freed day, whose question he was never asked. What is
     picked for a day still open stays: a holiday renamed, a weekend day off either way. The same for a pick whose people,
     whose amount or whose kind changed: they back again, it is asked again. */
  useEffect(() => { setPicks(p => cutPicks(p, open)) })
  /* "WHAT IS LEFT GOES TO THE SCHEDULERS' BELLS" IS SAID ONLY WHERE IT IS TRUE (the fresh read of the finished code, F3 —
     14 Oct 26). A scheduler's bell carries an OIL line only for a day that was MADE a holiday while something on it
     could earn (a stored notice — leavewar/sync.ts tellHoliday). The list is also opened by a published version loaded
     back (owner D818), on a plain weekend or on a holiday made while the input was off the programme: no bell has a
     line for those, and what is left stays on the input's "OIL?" sign and its own answerer's bell — so nothing is
     promised. Asked of the rows still UNPICKED (what is left), and of any scheduler's line, not only the reader's own
     (the narrow read of the fix, L1 and L2): with the told holiday's input picked and only a plain Saturday's left,
     nothing is promised; and a scheduler with no line of his own still reads what is true of the others' bells. */
  /* (the list's own squadron's lines only — PB5: another squadron's line on the same day goes to no bell of this list's) */
  const belled = rows.some(x => {
    const said = new Set(pickOf(x.o)?.days)
    return x.o.days.some(d => !said.has(d) && holidayLineAny(d, unit))
  })
  const close = (e?: React.MouseEvent<HTMLButtonElement>) => {
    // A click can put focus inside the list too. Only Escape or a keyboard press should bring the day back.
    if (!e || e.detail === 0) keysAfterOilList()
    setOilList(null)
    notify()
  }
  /* (the lit button pressed again lets go) */
  const pick = (o: OilOpen, v: OilPick) =>
    setPicks(p => {
      const was = pickOn(p[o.iid], o)
      return { ...p, [o.iid]: was?.v === v ? undefined : { v, days: o.days, who: o.who, amt: o.amt, type: o.type } }
    })
  /* "YES TO ALL" AND "NO TO ALL" PICK ONLY WHAT HE MAY ANSWER (D2262, D2310): the gate refuses a whole Save for one row that is
     not his — a duty naming a man of another squadron — so that row is left to whoever can answer it, and the rest save */
  const all = (v: OilPick) => {
    const may = mayAnswerOil()
    setPicks(Object.fromEntries(rows.filter(x => may(x.r, x.o.days[0]!)).map(x => [x.o.iid, { v, days: x.o.days, who: x.o.who, amt: x.o.amt, type: x.o.type }])))
  }
  /* OPENED BY A SIGN-OFF BOX (his D2294, D2299, D2800 — ui/oilsign.ts): the name picked there is held, not written. Save
     writes the answers and then the name; Later writes the name with no answer, and the next press asks again; ✕ and
     Escape close the list as ever, and the hold goes with it — nothing is signed, and the next press asks again.
     (`quiet` is read off the list AS OPEN NOW, not as this body was drawn: the bell's line pressed while the list a holiday opened is
     up makes it the bell's, whose answers are told — D781, D4762) */
  const save: ButtonPress = e => { if (hold ? holdSave(hold, from, unit, picks) : saveOilDay(from, to, picks, unit, !!OILLIST?.quiet) >= 0) close(e) }
  const later: ButtonPress = e => { if (hold) holdLater(hold, from, unit); close(e) }
  /* SHOWN ONLY WHILE IT WOULD BE WRITTEN (walker w3's finding 1, 22 Nov 26): the list stays up while the page behind it
     works, and a week, a squadron or a saved plan changed under it leaves a hold that Save and Later no longer write
     (ui/oilsign.ts holdStands) — the list then promised "Later: Ace signs" and signed nothing. Read on every draw: back
     on its own day and plan, the box is shown again. */
  const held = hold && rows.length && holdStands(hold, from, unit) ? holdSaid(hold) : null
  /* the input's own window, where everything else about it is (the day's cards open it the same way) */
  /* …THROUGH THE PAGE DOOR, ITS PAGE FIRST (step K6 — the guard rail's plan §4.1 row 10, §5.3; security F1): the window
     opens only once Inputs is the page shown (ui/topstate.ts openInputOnPage, the door's `then`), never before it — so
     never behind a refusal. Its door is the card's own ('card'), and it leaves out the list it sits in (`skip`), the whole
     way: the page door, the landing's second ask.
     …AND THE INPUT'S OWN SQUADRON BEFORE ITS PAGE (step K9 — the plan §5.3, his D2403, D2621; state/inputsqn.ts
     INPUT_DOORS 'oilcard'): the card's squadron, its page, then the window, the list left out the whole way. Refused (a
     change not saved — since step KR-4, his D2825, the only refusal: anything else open is closed by the door, this list
     left out) or waiting for the Tracker's question or a save, nothing opens; once answered, the
     card is pressed again (`again`, the input found afresh). Where his pages may never be its squadron, the window opens
     where he is, as before. */
  /* (`carried` — his "Discard" answer, handed back when the card is pressed again: G1-2b, the Fable check F1. No press
     reaches this card on another squadron — the list belongs to the squadron in view and every door closes it — so it asks
     by the bell's own code, with no card of its own drawn) */
  const openInput = (r: any, carried?: readonly string[]) => {
    const o = { skip: ['oilday'], ...(carried ? { discard: [...carried] } : {}) }
    const iid = String(r.iid)
    const again = (c: readonly string[] | undefined = carried) => { const x = inpById(iid); if (x) openInput(x, c) }
    /* (the card's input still there, judged after the Tracker's answer before it saves or drops the chart — G1-fix5 item 9) */
    const w = enterForLine(inputSqn(r, pageUnit('own')), again, 'card', o, tapLoses('inputs'), () => !!inpById(iid))
    if (w === 'asked' || w === 'refused') return
    /* ("Discard what you typed?" is not drawn for this card yet: its mark in this literal only, never in `o`, which
       enterForLine shares — the G1-3 brief's Revision 3, its Fable check F3, F4) */
    openInputOnPage(iid, undefined, undefined, { door: 'card', ...o, asks: 'undrawn' })
  }
  return (
    /* (`asked`: put up again for the same days, it comes forward, whichever door asked: it stayed behind the window opened since) */
    <FloatWin id="oilday" shows={asked} title={`OIL — ${titleRun(from, to, unit)}`} sub={plain ? undefined : name ? `Public holiday · ${name}` : 'Public holiday'}
      testid="win-oilday" className="oildaywin" onClose={(e?: React.MouseEvent<HTMLButtonElement>) => { eatAnswerTwin(); close(e) }}>
      {/* a holiday with no name of its own is named by its day — never by the preset's word ("PH is now…": the walk, E1) */}
      {said && <p className="odl-lead" data-testid="odl-lead">{leadSaid(name, said.from, said.to)}</p>}
      {rows.length === 0
        ? <p className="sd-empty" data-testid="odl-empty">Nothing left to answer.</p>
        : <>
          {/* THE PRESSED BOX ITSELF, THE NAME HELD IN IT (look A, his D2297; round 6 as drawn, D2299): the board's own
              sign-off box — its markup, its class — with a dotted edge, the app's mark for "waiting to go in", and no ▾:
              it opens nothing. Beside it the foot's quiet words. No paragraph above the list. */}
          {held && <HeldSign held={held} />}
          <div className="odl-count">
            <h3 className="sd-gh" data-testid="odl-count">{done ? `${done} of ${rows.length} answered` : `${rows.length} to answer`}</h3>
            <button type="button" className="abtn sm" data-testid="odl-yesall" onClick={() => all('y')}>Yes to all</button>
            <button type="button" className="abtn sm" data-testid="odl-noall" onClick={() => all('n')}>No to all</button>
          </div>
          {rows.map(({ o, r }) => {
            const when = cardWhen(r, o.last, o.days[0]!)
            const p = pickOf(o)?.v
            return (
              <InputCard key={o.iid} id={o.iid} tid="odl" facts={cardOf([r], undefined, when)} when={when} late="" onOpen={() => openInput(r)}
                action={<>
                  <button type="button" className={'upconf-seg' + (p === 'y' ? ' on-pick' : '')} aria-pressed={p === 'y'}
                    data-testid={`odl-yes-${o.iid}`} onClick={() => pick(o, 'y')}>Yes · {o.amt === 1 ? 'FO' : 'HO'}</button>
                  <button type="button" className={'upconf-seg' + (p === 'n' ? ' on-pick' : '')} aria-pressed={p === 'n'}
                    data-testid={`odl-no-${o.iid}`} onClick={() => pick(o, 'n')}>No</button>
                </>} />
            )
          })}
        </>}
      <div className="odl-foot">
        {/* with a sign-off held the foot says what Later, or Save, leaves (his D2859 — footSaid above) */}
        {/* (a name that would be refused for a missing time is promised by no line — Astra's red-team read, 2) */}
        <span className="upconf-need" data-testid="odl-left">{held && !holdCanSign(hold!) ? '' : footSaid(held ? { cs: held.cs, last: holdIsLast(hold!) } : null, rows.length, done, belled && done < rows.length)}</span>
        <FootButtons empty={rows.length === 0} some={some} onClose={close} onLater={later} onSave={save} />
      </div>
    </FloatWin>
  )
}
