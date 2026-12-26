/* The Help page — the eighth tab, open to EVERYONE (owner, 25 Aug 26 —
   "a new tab called Help, inside it allows anyone to type in Bug reports.
   In which admin can view them"). Two cards in one centred column:

   - REPORT A PROBLEM, for every role: a category picker (BUG_CATS,
     state/reports-model.ts), a description box, one Send button. Filing needs a
     category and a non-blank description; a blank Send toasts instead of
     silently doing nothing (the 12 Aug 26 audit rule). Below the form
     whoever is not shown the list sees THEIR OWN filed reports — the receipt
     that it went in — never anyone else's, and with no squadron number (he
     sees only his own, so a number would say nothing: the drawing s3-10).

   - BUG REPORTS, MASTER ADMINS ONLY (his D3329, 5 Dec 26 — "Bug reports are
     for master admins only everywhere", narrowing D2628's "one list for
     every admin"; perms.ts mayReadAllReports): every squadron's reports in
     one list, newest first, each with its squadron's grey number first on
     its title line (D2623, D2628 C5; grey, never his squadron colours —
     D2731 Q6; the approved drawings e7-d, s3-9-p), its
     date, filer, category chip and text (owner: "There should be date
     indicated as well, and it should be sorted accordingly to latest input
     then oldest"). Opening this view IS the acknowledgement, and it is HIS
     OWN (D2731 Q5): the rows that were new to him keep a NEW badge for this
     visit, and markReportsSeen() puts HIS top-bar bell out — another master
     admin's stays lit until he looks. The bell itself only points here
     (Shell.tsx) — seeing the list is what clears it, so he can never lose
     the alert without the reports on screen. A squadron's own admin is shown
     no list and is never rung. Reports are saved records (state/reports.ts —
     the bell section's step BL4): kept past Logout and a reload. */
import { useEffect, useRef, useState } from 'react'
import { mayReadAllReports } from '../state/perms'
import { HOOKS } from '../engine/hooks'
import { PEOPLE } from '../engine/people'
import { notify } from '../state/store'
import { elogWhen } from '../engine/editlog'
import { units, unitById } from '../state/units'
import { BUG_CATS, fileReport, reportRows, markReportsSeen, type BugReport } from '../state/reports'
import { useVersion } from './useStore'
import { useGuardCount, useGuardCloses } from './guard'

/* one report row — the same line for the master admins' list and a filer's own
   list; `who` is dropped on his own (it is always himself), and `num` — its
   squadron's number — is the list's alone */
function Row({ r, fresh, who, num }: { r: BugReport; fresh?: boolean; who?: boolean; num?: string | null }) {
  /* the chip's hue is derived from the category's position, so every
     category keeps one stable colour everywhere without a hand-kept map */
  const hue = (BUG_CATS.indexOf(r.cat) * 47 + 190) % 360
  /* the filer's LIVE callsign, read through his person (a rename moves nothing — the
     one-identity rule; Fable's scenario read, 26 Sep 26); a report stores no name (BL4 —
     a stored name is never trusted) */
  const cs = who ? (PEOPLE as any)[r.pid]?.cs : null
  return (
    <div className="bugrow" data-bugid={r.id}>
      <div className="bughead">
        {num ? <span className="bl-sqn">{num}</span> : null}
        <span className="bugcat" style={{ ['--h' as any]: hue }}>{r.cat}</span>
        {fresh && <span className="bugnew">NEW</span>}
        <span className="bugwhen">{elogWhen(r.t)}{cs ? ` · ${cs}` : ''}</span>
      </div>
      <div className="bugtext">{r.text}</div>
    </div>
  )
}

export function HelpPage() {
  const v = useVersion()
  /* the list is a master admin's alone (D3329); everyone else reads only his own — reportRows answers by who asks.
     "Your reports" is keyed by the PERSON, never the callsign: a rename keeps them his,
     and a reused callsign never inherits them ([ACCOUNTS]; Astra R1-9) */
  const all = mayReadAllReports()
  const catRef = useRef<HTMLSelectElement>(null)
  const txtRef = useRef<HTMLTextAreaElement>(null)
  /* "REPORT A PROBLEM" IS A FORM (G1-3b — his D3442, 8 Dec 26, card 154's reading 6: Help's bug report, what it is about and
     its words, counts, so a page change and Logout ask "Discard what you typed?" first): two boxes, each counted while it
     differs from how the form stands since it opened or was last sent (D3613 Q-B) — the Category off its first choice, any
     words typed — reported to the guard (ui/guard.ts `helpbug`), which is handed how the form is emptied, for Discard at
     Logout. After Send report the words are gone and the Category stays as picked, so the form holds nothing (count 0) — the
     Category kept as the form's new starting point, counted from there, is not in his words (READING D3442; built by
     G1-3b — the fix round's item 7, Fable's F5) */
  const [catAt, setCatAt] = useState<string>(BUG_CATS[0]!)
  const [cat, setCat] = useState<string>(BUG_CATS[0]!)
  const [words, setWords] = useState('')
  useGuardCount('helpbug', { boxes: (cat !== catAt ? 1 : 0) + (words !== '' ? 1 : 0) })
  useGuardCloses('helpbug', true, () => {
    if (catRef.current) catRef.current.value = BUG_CATS[0]!
    if (txtRef.current) txtRef.current.value = ''
    setCatAt(BUG_CATS[0]!); setCat(BUG_CATS[0]!); setWords('')
  })
  /* which rows were NEW TO THIS MASTER ADMIN when he opened the page — handed back once by
     the markReportsSeen that writes his own "seen" rows, so the NEW badges last this visit. Local
     chrome, like the Admin page's armed counts. */
  const [fresh, setFresh] = useState<Set<string>>(() => new Set())
  /* run on opening AND on every change while the page stands open: a report arriving while he is on Help is on his
     screen, so it is his look too — else his bell lit for it and a press of the bell (which only opens Help) could never
     put it out (the code reads of BL4, chat A288: Astra 2, the fresh Opus F1, the fresh Fable 1). The second run finds
     nothing unseen and writes nothing, so it does not loop. Earlier NEW badges of this visit are kept. */
  useEffect(() => {
    if (!all) return
    const un = markReportsSeen()
    if (!un.length) return
    setFresh(prev => new Set([...prev, ...un]))
    notify()                      // HIS bell in the top bar goes out now
  }, [all, v])
  const send = () => {
    const r = fileReport(catRef.current!.value, txtRef.current!.value)
    if (!r) return HOOKS.toast('Describe the problem first — a sentence is plenty')
    txtRef.current!.value = ''
    setWords(''); setCatAt(cat)
    HOOKS.toast('Report sent — thank you')
    notify()
  }
  const rows = reportRows()
  /* each report's squadron number, shown whenever the app has more than one squadron (the plan §19.6's reading, told
     to him on the section's page); a squadron no longer in the store shows none */
  const several = units().length > 1
  const numOf = (u: string): string | null => { const x = several ? unitById(u) : undefined; return x ? String(x.num) : null }
  return (
    <div className="help-inner">
      <h2>Help</h2>
      <section className="help-card" id="bugFile">
        <h3>Report a problem</h3>
        {/* "Send it here" went — the Send report button below says it (owner D959, the words pass, 17 Oct 26).
            Who reads a report is said plainly: only the master admins (D3329), so the line no longer says "the schedulers"
            (owner D3339, 5 Dec 26 — Fable's words; Look only: [MSQ-S3-BELL]) */}
        <p className="adm-note help-lead">Spotted something wrong, or something that could work better? Only the master admins see your report.</p>
        <div className="mfield"><label htmlFor="bugCat">Category</label>
          <select id="bugCat" ref={catRef} aria-label="What the report is about" onChange={e => setCat(e.target.value)}>
            {BUG_CATS.map(c => <option key={c} value={c}>{c}</option>)}
          </select></div>
        <div className="mfield"><label htmlFor="bugText">What happened</label>
          <textarea id="bugText" ref={txtRef} rows={4} maxLength={1000} onChange={e => setWords(e.target.value)}
            placeholder="What were you doing, and what went wrong?" /></div>
        <button className="abtn primary" id="bugSend" style={{ width: '100%' }} onClick={send}>Send report</button>
        {!all && rows.length > 0 && <div className="buglist" id="bugMine">
          <h4 className="adm-sub">Your reports</h4>
          {rows.map(r => <Row key={r.id} r={r} />)}
        </div>}
      </section>
      {all && <section className="help-card" id="bugAdmin">
        <h3>Bug reports</h3>
        {/* empty, it says only that: the heading says what lands here (D959) */}
        <p className="adm-note help-lead">{rows.length
          ? `${rows.length} report${rows.length === 1 ? '' : 's'}, newest first.`
          : 'No reports yet.'}</p>
        <div className="buglist" id="bugList">
          {rows.map(r => <Row key={r.id} r={r} fresh={fresh.has(r.id)} who num={numOf(r.u)} />)}
        </div>
      </section>}
    </div>
  )
}
