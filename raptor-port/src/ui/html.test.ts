/* UI markup parity: the ported day/legend builders must produce byte-identical
   markup to the untouched reference for every day of the seed week. Combined
   with the verbatim stylesheet, what the React app paints is what the
   reference paints. */
import { beforeAll, describe, expect, it } from 'vitest'
import { JSDOM } from 'jsdom'
import { refWindow } from '../testing/refwin'
import { coverSans } from '../testing/sanscover'
import { DAYS } from '../engine/data'
import { INPUTS, inputCoversDate, isUnavail } from '../engine/inputs'
import { validate, CHIP_LABEL, chipText } from '../engine/validate'
import { dayHTML, dayPreviewHTML, dayIssuedHTML, withDaySnap, legendHTML, availHTML } from './html'
import { boardHTML } from './board'
import { PEOPLE, QORDER, SEATRANK } from '../engine/people'
import { SCHED, signOf, setDayApproved, alIssue, protectedWeek } from '../engine/publish'
import { setPreservedBlob, clearPreservedBlob } from '../engine/weekstash'
import { CURWEEK } from '../engine/waves'
import { dayDrafts, draftDup, curDraftId } from '../engine/drafts'
import { txtSet, txtGet } from '../engine/slots'
import { parseHM } from '../engine/time'
import { setDayPreview, DPREV, VWORK, setPage, setRestArm } from '../state/view'
import { setSession } from '../state/auth'
import { acceptInput, unacceptInput } from '../engine/slots'
import { PIOPEN } from '../state/view'
import { glyphSvg, EYE_INNER } from './glyphs'


let w: any

/* The port's week runs Mon..SUN; the reference stops at Friday and is
   read-only, so byte-comparison is bounded to the days it actually has. The
   weekend days are pinned positively in their own block below. */
let REFN = 0
beforeAll(async () => {
  w = await refWindow()          // syncs the port's seed INPUTS into the reference
  coverSans()                    // after it, so the reference never sees them (owner D2579; testing/sanscover.ts)
  // reporting text in both engines, as this helper already does for input data.
  // Untouched-seed warning parity and all 13 new checks stay pinned in engine/parity.
  DAYS.slice(0,w.eval('DAYS.length')).forEach((d:any,di:number)=>(d.waves||[]).forEach((wave:any,gi:number)=>{
    w.eval(`DAYS[${di}].waves[${gi}].intimes=${JSON.stringify(wave.intimes||[])}`)
  }))
  w.eval('validate()')
  REFN = w.eval('DAYS.length')
  validate()
})

/* ---- the deliberate divergences from the reference ----------------------
   Each helper is applied to BOTH strings and is a no-op on one of them, the
   same idiom noSign has always used. Everything they do NOT cut — waves,
   duties, sims, ground, the Available-crew strip, the sign-off block — stays
   under full byte comparison. The pins in the next describe assert the new
   structure positively, so nothing is merely tolerated. */

/* Divergence #3 (owner request, Aug 26): the whole input-group run was
   restructured. Five reference blocks — personal inputs, Available, Office,
   Leave, Downchit — became two: a scheduler-only "Personal inputs" and an
   everyone-sees-it "Unavailable". Titles, membership, order and visibility all
   moved, so this region can no longer be byte-compared and is cut from both
   sides. The cut starts at the first input group OR the Available-crew strip,
   whichever comes first, and runs to the end of the day body: the two builds
   interleave the strip differently (port: inputs → strip → unavailable;
   reference: strip → input groups), and since the reference now receives only
   inputFlags-filtered inputs its personal group can be empty and skipped,
   which would otherwise leave its strip inside the comparison while the
   port's was cut. The strip's structure is pinned separately below. */
const noInpGrp = (s: string) => s.replace(
  /<div class="(?:sub plist one sec sec-(?:inp|avail|off|leave|dnco|unav)|availpuck sec sec-avail)"[\s\S]*(?=<\/div><\/section>)/, '')

/* Divergence #4: the sim "planning notes" block became one of four per-section
   "Scheduler notes" blocks, and they are edit-only now. .blknote nests no
   <div> — its body is esc()'d and alAttr emits no raw '>' — so the lazy match
   ends at the note's own close, the same reasoning noSign documents. The
   reference renders class="blknote" (not "blknote ed"): this file never calls
   setSession, so canEditSched() is false on both sides. */
const noNotes = (s: string) => s.replace(
  /<div class="blknote-h">[^<]*<\/div><div class="blknote[^>]*>[\s\S]*?<\/div>/g, '')

/* Divergence #5: the port titles the block just "Ground Programme" (owner
   casing, Aug 26; the "· scheduler" qualifier was dropped 22 Aug 26); the
   reference says "Ground programme · scheduler". Normalise the title on both
   sides rather than excising the block, which keeps every ground ROW under
   byte comparison. The `· scheduler` group stays OPTIONAL so the reference's
   copy still normalises even though the port no longer emits one. */
const grndTitle = (s: string) => s.replace(
  /<div class="sub-h">Ground [Pp]rogramme(?: · scheduler)?<\/div>/, '<div class="sub-h">GRND</div>')

/* Divergence #6 (owner, Aug 26): the port renders Ground Programme rows in
   start-time order; the reference keeps model order. After noInpGrp the ground
   block is the day body's last content, so sort its row substrings
   LEXICOGRAPHICALLY on both sides — each row stays byte-pinned as a set
   member, only the order is excised. The port's real time-ordering is pinned
   positively in the structure block below. */
const sortGrnd = (s: string) => {
  const i = s.indexOf('sec sec-grnd">')
  const SUF = '</div></div></section>'
  if (i < 0 || !s.endsWith(SUF)) return s
  const parts = s.slice(i, -SUF.length).split('<div class="pl-row')
  const head = s.slice(0, i) + parts.shift()
  return head + parts.sort().map(p => '<div class="pl-row' + p).join('') + SUF
}

/* View only: the port also drops the Available-crew puck strip. In EDIT mode
   the port keeps it, so it must NOT be cut there or it silently falls out of
   comparison. */
const noAvailPuck = (s: string) => s.replace(
  /<div class="availpuck sec sec-avail"[\s\S]*?(?=<div class="sub plist one sec sec-)/, '')

/* Divergence #7 (owner, Aug 26): the fixed 2TK/TPOD/NAV store toggles became an
   additive, squadron-editable NAV/N/C/3 TKS/CL list (a "C" button that opens a
   popup listing every store, plus the on-chips — 7 Aug 26), so the
   .stores span diverges from the reference in BOTH view and edit mode. Excise
   the whole span from both sides — it always sits last in the rmkcell, closing
   right before that cell's </div>, so the lazy match ends at that boundary. The
   new store markup and its funnel behaviour are pinned positively in
   interact.test.tsx. Bombs live inside .stores and ride along in the cut; the
   bombs commit is pinned there too. */
const noStores = (s: string) => s.replace(
  /<span class="stores">[\s\S]*?<\/span>(?=<\/div>)/g, '')

/* Divergence #9 (owner, 6 Aug 26): the brief time is now typed (f.br), shown
   through ted() so it is editable, with a click-to-accept suggestion ghost
   above the box when it is blank — see ui/html.ts's .bto cell and .bsug. The
   reference has no typed-brief concept at all: it always prints the bare
   computed <b>brief</b> it always has, none of ted()'s wrapping (a class
   attribute, alAttr's data-alc/data-alp, or the accept ghost). This file
   never calls setSession, so canEditSched() is false throughout and ted()'s
   own gate (`!ed||!canEditSched()`) takes the plain-text branch on both
   dayHTML(di,false) and dayHTML(di,true) here — the port's brief node is the
   same shape in both, just like the reference's. Excise the brief node (and
   the ghost, when present — it never is in this file, but the regex covers
   it so a future canEditSched()-aware call here would not silently pass) from
   both sides, leaving the div wrapper and the TO span — still byte-compared —
   untouched. The new structure is pinned positively in brieftime-ui.test.tsx. */
/* Divergence (owner D1026, 19 Oct 26): a flying line's time columns are R over B and TO over LD — the formation's own
   rally above its brief, the take-off moved above the landing. The reference has no rally and draws B over TO with LD
   alone, so the port's two cells are put back into the reference's shape on both sides before the compare (a no-op on the
   reference): the headings, the R box dropped, the TO span (its class "tox", the reference's "") moved back under B.
   Every other byte of the cells stays compared; the new shape is pinned positively in rallybox.test.tsx. */
const noRallyCols = (s: string) => s
  .replace(/<span class="c-c">R<br>B<\/span><span class="c-c">TO<br>LD<\/span>/g, '<span class="c-c">B<br>TO</span><span class="c-c">LD</span>')
  .replace(/(<div class="fcell bto[^"]*"[^>]*>)<span class="rl[^"]*"[^>]*>[^<]*<\/span>(<b[^>]*>[^<]*<\/b>)<\/div>(\s*<div class="fcell ld[^"]*"[^>]*>)<span class="tox"([^>]*>[^<]*<\/span>)/g,
    '$1$2<span class=""$4</div>$3')
const noBrief = (s: string) => s.replace(
  /(<div class="fcell bto"[^>]*>)(?:<span class="bsug"[^>]*>[^<]*<\/span>)?<b[^>]*>[^<]*<\/b>/g, '$1')

/* Divergence #8 (owner, Aug 5, extended Aug 5 '26): the qual ladder itself.
   CI left the ladder first; then the generic I tier and the `ip` flag went
   too, replaced by the four instructor CATs (IW/IP/IR/FI). This used to be a
   catCI excision helper here; it is now closed AT THE SOURCE by refwin's
   remap(), which migrates the in-memory reference's ladder tables, isInstr,
   puck builder, PEOPLE literals and legend to the port's world before boot —
   so every byte of every puck is back under comparison. The ladder and the
   seed migration are pinned positively in quals.test.tsx. */

/* Divergence #10 (owner, 6 Aug 26): the previous-day trace is now a STANDING
   mark. A crew-rest breach is raised on the day the man is told to report, and
   the day that caused it — the only one a scheduler can still change — carries
   a dotted ring, a CR label and a cross-day row from the moment the week
   renders. The seed week fires exactly one of these (casper, Tue, traced back
   to Mon), so it lands inside the byte comparison on day 0. The reference has
   no trace concept at all: it looks at Monday and says nothing.
   Excised rather than patched into refwin, unlike the matrix and the OFT brief
   lead: those two changed what the ENGINE decides, so the reference had to be
   taught them or the two engines would disagree about the schedule itself.
   This changes only what the previous day DRAWS about a warning both engines
   already raise identically — parity.test.ts still compares every field of it
   — so there is nothing to teach, only a decoration to lift off. The three
   pieces are pinned positively in crewrest-ui.test.ts. */
const noTrace = (s: string) => s
  /* the CR chip and the title text, both distinguishable from a REAL crew-rest
     flag by their wording: the trace says "Crew rest — <day> is broken by...",
     the flag on the day of the breach says "Crew rest breach (<12h)". The
     genuine one on Tuesday stays under comparison. */
  .replace(/<span class="lchip l-cr" title="Crew rest — [^"]*">[^<]*<\/span>/g, '')
  .replace(/ · Crew rest — [^"]*(?=")/g, '')
  .replace(/ boxdot/g, '')
  /* the cross-day strip: drop its rows first (each ends at the one
     `</span></div>` that closes it), then the container they leave empty */
  .replace(/<div class="witem hard wtr[^"]*"[^>]*>[\s\S]*?<\/span><\/div>/g, '')
  .replace(/<div class="dwtrace"><\/div>/g, '')

/* Divergence (owner, 16 Aug 26): the edit week's flying-line remarks box now
   carries a faded "Remarks" placeholder (data-ph), matching the board. The
   reference has no such concept, and it is edit-mode only — the read-only view
   never emits it — so lift it off the port's EDIT markup before the compare.
   Pinned positively in brieftime-ui.test.tsx. */
const noRmkPh = (s: string) => s.replace(/ data-ph="Remarks"/g, '')
/* COMMON PROGRAMME GREW A REMARKS COLUMN (owner, 16 Aug 26) — the reference has
   none, so it is a deliberate port-only divergence, lifted off before the
   compare. Two additions: the `<span>Rmks</span>` heading in .ah-cols (the only
   class-less Rmks span; the flying line's is RMKS and the duty list's carries
   .h-rk), and a `.rmk` cell on every .ah-row. Every seed programme row is empty,
   so its cell is the `rk-e` empty form; the duty/sim/ground lists (.pl-row) emit
   the identical empty cell in BOTH documents, so stripping it cancels there and
   only removes the port's new programme cells. Pinned positively in board.test.tsx. */
const noAhRmk = (s: string) => s
  .replace(/<span>Rmks<\/span>/g, '')
  .replace(/<span class="rmk rk-e"><\/span>/g, '')

/* Divergence (owner, 21 Aug 26, reworked the same day for his iPhone): the
   edit week's in-time block renders PER-LINE — each line its own
   contenteditable span with an ordinary ✕ button beside it, plus a
   "+ In time" button on each flying wave's tab — where the reference keeps
   one contenteditable block of plain spans. Every difference is edit-mode
   only, so normalise BOTH sides to the bare block-and-spans before the
   compare (the reference-only rules here are no-ops on the port and vice
   versa). Pinned positively in intimesadd.test.tsx. */
const noItCtl = (s: string) => s
  .replace(/<button class="airbtn" data-itadd="[^"]*"[^>]*>\+ (?:In time|In-time \/ Rally|In-time)<\/button>/g, '')   // "+ In-time" since D1026
  .replace(/<button class="itx" data-itdel="[^"]*"[^>]*>✕<\/button>/g, '')
  .replace(/<span class="itline" contenteditable="true" spellcheck="false" data-itline="[^"]*">/g, '<span>')
  .replace(/ (?:contenteditable="true" spellcheck="false" )?data-intimes="[^"]*"/g, '')
  .replace(/class="intimes iedit"/g, 'class="intimes"')
  .replace(/<span class="reporting-feedback"[^>]*>[\s\S]*?<\/span>/g,'')
  .replace(/ data-warnkey="it:[^"]*"/g,'')

/* Divergence (owner, 30 Aug 26 — every time reads 08:00): the port DISPLAY-folds
   an in-time line's leading bolded time to hh:mm (intimeLineHTML via intimeFold;
   the model string is untouched). Fold the reference's own <b>1200H</b> the same
   way before the compare — a no-op on the port's already-folded output, and only
   a token intimeTime would accept is folded, exactly as in the app. Pinned
   positively in intimesadd.test.tsx / intimes.test.ts. */
/* …and since D4460 (23 Dec 26) the formations that time applies to are bold with it, which the reference never drew: their
   tags are lifted, the words staying; pinned positively in intimelook.test.tsx. */
const noItNames = (s: string) => s.replace(/<div class="intimes[^]*?<\/div>/g, blk => blk.replace(/<b>([A-Za-z][^<]*)<\/b>/g, '$1'))
const noItTime = (s: string) => noItNames(s).replace(/<b>(\d{3,4})(\s*[HLhl]?)<\/b>/g, (all, d, suf) => {
  const h = +d.slice(0, d.length - 2), m = +d.slice(-2)
  return h < 24 && m < 60 ? `<b>${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}${suf}</b>` : all
})
// D504 reporting-line warning anchors have their own positive UI regression.
const noReportingAnchor=(s:string)=>s.replace(/ data-warnkey="it:[^"]*"/g,'')
const parityWhere=(a:string,b:string)=>{let i=0;while(i<a.length&&a[i]===b[i])i++;return `at ${i}: ${a.slice(i-65,i+130)} versus ${b.slice(i-65,i+130)}`}

/* Divergence (owner, 15 Sep 26 — items 4 & 5): the green version tag moved out of
   .dhtpl into its own .dhver span, LEFT of the .badge, and now renders on the view
   week too. The reference has neither, so lift the whole .dhver span off both sides
   before every compare — a balanced span walk like noDhTpl, a no-op on the
   reference. The tag's new home + AL colour are pinned positively below. */
const noVerTag = (s: string) => {
  const open = '<span class="dhver">'
  const idx = s.indexOf(open)
  if (idx < 0) return s
  const re = /<span\b|<\/span>/g; re.lastIndex = idx + open.length
  let depth = 1, m: RegExpExecArray | null = null
  while ((m = re.exec(s))) { if (m[0] === '</span>') { if (--depth === 0) break } else depth++ }
  return m ? s.slice(0, idx) + s.slice(m.index + '</span>'.length) : s
}

/* Divergence (owner D940, 16 Oct 26 — the whole-app words pass, round 1): the day's issues bar no longer says "tap to
   review" / "tap to collapse" — its ▼ / ▲ and the bar's own look say it opens. The reference keeps the cue, so lift it
   off both sides (a no-op on the port). */
/* …and its "N warnings" takes an s by count ([SCHED-MARKS-WALK-ODDS] 1, 11 Nov 26 — the week's bar read "6 warning"
   beside the board's "6 warnings"; the board's has had it since his 16 Aug 26 find). The reference keeps "N warning"
   whatever the count, so the s is lifted off on the bar alone (a no-op on the reference). Pinned positively in
   warnmute-week.test.ts. */
const noDwCue = (s: string) => s.replace(/ · <span class="dwcue">tap to (?:review|collapse)<\/span>/g, '')
  .replace(/(<\/b> · \d+ warning)s(?=<span class="dwcar">)/g, '$1')
/* Divergence (owner D950 R1, 17 Oct 26 — the words pass, round 2): View-only Sched's unpublished day no longer carries the
   boxed "Draft" stamp — its DRAFT title tag says it once. The reference keeps the stamp, so lift it off both sides (a
   no-op on the port). */
const noDraftStamp = (s: string) => s.replace(/<span class="dbeak ro " title="[^"]* is still draft">Draft<\/span>/g, '')
describe('view-week markup parity with the reference', () => {
  it('every day of the read-only week is byte-identical (minus the input blocks)', () => {
    const V = (s: string) => noDraftStamp(noDwCue(noReportingAnchor(noVerTag(noItTime(noAhRmk(noTrace(noBrief(noStores(sortGrnd(grndTitle(noInpGrp(noAvailPuck(noNotes(noRallyCols(s)))))))))))))))
    DAYS.slice(0, REFN).forEach((_: any, di: number) => {
      const ref = w.eval(`dayHTML(${di},false)`)
      expect(V(dayHTML(di, false)), 'day ' + di+' '+parityWhere(V(dayHTML(di,false)),V(ref))).toBe(V(ref))
    })
  })

  it('view drops personal inputs and the crew strip; edit keeps both', () => {
    const v = dayHTML(0, false)
    expect(v).not.toContain('sec-inp')        // personal inputs are scheduler-side
    expect(v).not.toContain('availpuck')
    expect(v).toContain('sec-unav')           // Unavailable is for everyone
    const e = dayHTML(0, true)
    expect(e).toContain('sec-inp')
    expect(e).toContain('availpuck')
    expect(e).toContain('sec-unav')
    /* Available and Office are gone from every mode */
    for (const s of [v, e]) {
      expect(s).not.toContain('sec-off')
      expect(s).not.toContain('sub plist one sec sec-avail')
      expect(s).not.toContain('>Leave</div>')
      expect(s).not.toContain('>Downchit</div>')
    }
  })

  /* the available-crew pucks read pilots-then-WSOs, each block in CAT-ladder
     order highest-first (owner, 24 Aug 26 — same reading order as the picker,
     the shared byCrew comparator). Checked across every grid of every day, with
     a guard that at least one grid actually mixes seats so the order is really
     exercised. */
  it('the available-crew strip lists pilots-then-WSOs in CAT-ladder order', () => {
    let sawMix = false
    DAYS.forEach((d: any, di: number) => {
      for (const g of availHTML(d, di, true).matchAll(/<div class="ap-grid">([\s\S]*?)<\/div>/g)) {
        const ids = [...g[1].matchAll(/data-person="([^"]+)"/g)].map(m => m[1])
        const seats = new Set(ids.map(id => PEOPLE[id].seat))
        if (seats.has('FCP') && seats.has('RCP')) sawMix = true
        for (let i = 1; i < ids.length; i++) {
          const a = PEOPLE[ids[i - 1]], b = PEOPLE[ids[i]]
          const sa = SEATRANK[a.seat] ?? 3, sb = SEATRANK[b.seat] ?? 3
          expect(sa <= sb, `day ${di}: ${a.cs} (${a.seat}) must not follow ${b.cs} (${b.seat})`).toBe(true)
          if (sa === sb) expect((QORDER[a.q] ?? -1) >= (QORDER[b.q] ?? -1),
            `day ${di}: ${a.cs} (${a.q}) must not follow ${b.cs} (${b.q})`).toBe(true)
        }
      }
    })
    expect(sawMix, 'a grid mixing pilots and WSOs exists (so the order is exercised)').toBe(true)
  })

  it('the edit-mode markup is byte-identical too (minus the sign-off strip)', () => {
    /* THE one deliberate divergence from the reference: the sign-off pills
       carry an extra .v value span so the select can stretch invisibly over
       the whole pill (iPhone Safari won't open a select from a label tap —
       owner request, Aug 26). Excise the strip from both sides — signoffHTML
       nests no <div>, so the lazy match ends at the strip's own close — and
       pin the new pill structure separately below. */
    const noSign = (s: string) => s.replace(/<div class="signoff day-sign"[\s\S]*?<\/div>/, '')
    /* Divergence (owner, 24 Aug 26): Templates + Drafts moved up into the
       day-head, between the date and the turn-pattern badge, in a `.dhtpl` span
       (they used to ride the sign-off strip noSign cuts). The reference has no
       such span, so lift it off both sides before the compare — the same idiom
       as noSign. The span nests no other <span>, so the lazy `</span>` ends on
       its own close; a no-op on the reference, and the move is pinned positively
       below. */
    /* The .dhtpl span now nests its own <span>s (the plans selector's label/caret
       and the green version tag — owner, 15 Sep 26), so a lazy `</span>` match
       would cut too little. Walk span depth from the .dhtpl open to its matching
       close and lift the whole thing — a balanced version of the same "lift a
       divergence off both sides" idiom, like noDsec's div walk. A no-op on the
       reference (no .dhtpl there). */
    const noDhTpl = (s: string) => {
      const open = '<span class="dhtpl">'
      const idx = s.indexOf(open)
      if (idx < 0) return s
      const re = /<span\b|<\/span>/g; re.lastIndex = idx + open.length
      let depth = 1, m: RegExpExecArray | null = null
      while ((m = re.exec(s))) { if (m[0] === '</span>') { if (--depth === 0) break } else depth++ }
      return m ? s.slice(0, idx) + s.slice(m.index + '</span>'.length) : s
    }
    /* The Available-crew strip sits inside noInpGrp's cut on both sides (the
       port's first input group precedes it, the reference's strip is the cut's
       own start), so it is not byte-compared here; the pins below assert the
       port keeps it in edit mode. */
    /* Divergence (owner, 15 Aug 26): the edit week's day NAME is a crew-day
       picker now (it loads that day into the aircrew panel), while the reference
       kept the whole day-head opening the board. Only the .dow span changed —
       .dt still opens the board, byte-for-byte with the reference — so map the
       port's new dow markup back to the reference's before the compare. A no-op
       on the reference (its dow has no data-crewday), and the behaviour itself
       is pinned positively just below. */
    const normDow = (s: string) => s.replace(
      /* since D1646 (5 Nov 26) the day name is a stop for the keys, as the date beside it (normDt, below): its role="button"
         and tabindex="0" go with the rest of the divergence */
      /<span class="dow crewday" data-crewday="(\d+)" role="button" tabindex="0" title="Show this day's crew in the aircrew panel">/g,
      '<span class="dow sb-open" data-sbday="$1" title="Open scheduler board">')
    /* Divergence ([BOARD-OPEN-BY-KEYS], 3 Nov 26): the edit week's DATE is a stop for the keys — role="button" and
       tabindex="0" on the .dt.sb-open span, so Enter and Space open the board. Lifted off before the compare; a no-op on
       the reference, whose date carries neither. Pinned positively below; the VIEW week's date carries neither. */
    const normDt = (s: string) => s.replace(/(<span class="dt sb-open" data-sbday="\d+") role="button" tabindex="0"/g, '$1')
    /* Divergence (owner, 29 Aug 26 pt.3, the in-place drag): edit mode wraps each
       section in a draggable `.dsec[data-secmove]` carrying a grip, and each wave
       carries an edit-only `data-move="mv:w…"` + a `.wvgrip`. The reference has
       none, so strip the grips and the wave data-move, then UNWRAP the `.dsec`
       divs. The wrappers are flat and each holds a balanced section, so a `<div>`
       depth walk finds each wrapper's own close — the same "lift a divergence off
       both sides" idiom as noSign, just balanced rather than lazy. A no-op on the
       reference; the drag markup is pinned positively in rowdrag / builder specs. */
    const noDsec = (s: string) => {
      s = s.replace(/<span class="(?:secgrip|wvgrip)"[^>]*>⠿<\/span>/g, '')
           .replace(/ data-move="mv:w\.\d+\.\d+"/g, '')
           /* edit mode also gives the Flying-waves section the header it never had,
              so its drag-rail has an anchor clear of the first wave's grip; the
              reference has no such header, so strip it (a no-op on the reference). */
           .replace(/<div class="sub-h wv-sech">Flying waves<\/div>/g, '')
      let idx: number
      while ((idx = s.indexOf('<div class="dsec" ')) >= 0) {
        const tagEnd = s.indexOf('>', idx) + 1
        const re = /<div\b|<\/div>/g; re.lastIndex = tagEnd
        let depth = 1, m: RegExpExecArray | null = null
        while ((m = re.exec(s))) { if (m[0] === '</div>') { if (--depth === 0) break } else depth++ }
        s = s.slice(0, idx) + s.slice(tagEnd, m!.index) + s.slice(m!.index + 6)
      }
      return s
    }
    /* Divergence (owner, 3 Sep 26, the 4th drag cut): the port marks a drag
       source with `data-drag="1"` where the reference wrote `draggable="true"`
       — the MINDEF secured browser starts its own drag of any draggable="true"
       element without asking the page, so the attribute is gone from every
       surface and the pointer machine in drag.ts is the only drag. Same
       positions, same edit-mode gates, so map the reference's attribute onto
       the port's marker before the compare (a no-op on the port, which emits
       no `draggable` at all — pinned in ui/drag.test.tsx "nothing on any
       surface is draggable"). */
    const normDrag = (s: string) => s.replace(/ draggable="true"/g, ' data-drag="1"')
    /* Divergence (Phase 2, the amendment-engine rewrite): the day-head publish
       "beak" button's class tightened from the reference's `dbeak  locked` (an
       empty class slot between two interpolations) to `dbeak locked`. It is a
       whitespace-only change inside a class attribute — identical CSS tokens,
       so the button is structurally the same — with the reference frozen; the
       same "lift a cosmetic port-only day-head divergence off both sides" idiom
       as normDrag/normDow. Collapse the reference's double space; a no-op on the
       port. */
    const normBeakWs = (s: string) => s.replace(/class="dbeak {2,}/g, 'class="dbeak ')
    /* Divergence (his D3498, 11 Dec 26 — [DRAFT-COUNT-HANDOVER]): Edit Schedule's day heading is one layout in fixed places,
       its parts built in the order a PC shows them so Tab follows the eye (the tag, the count, the selector and ⓘ on the
       first line; Templates, Unpublish, what waits and Publish on the second). Nothing of the reference's head order is
       left to compare, so the whole edit-mode heading is lifted off both sides — it nests no <div>, so the lazy match
       ends at its own close. The view week's heading keeps its markup and stays compared (the test above); every part
       of the new one is pinned positively in draft-heading-places.test.tsx and draft-heading-count.test.tsx. */
    const noEdHead = (s: string) => s.replace(/<div class="day-head[^"]*">[\s\S]*?<\/div>/, '')
    const E = (s: string) => noDwCue(noVerTag(normBeakWs(normDrag(normDt(normDow(noItTime(noItCtl(noAhRmk(noRmkPh(noTrace(noBrief(noStores(sortGrnd(grndTitle(noInpGrp(noNotes(noDhTpl(noSign(noDsec(noRallyCols(noEdHead(s))))))))))))))))))))))
    DAYS.slice(0, REFN).forEach((_: any, di: number) => {
      const ref = w.eval(`dayHTML(${di},true)`)
      expect(E(dayHTML(di, true)), 'day ' + di + ' ' + parityWhere(E(dayHTML(di, true)), E(ref))).toBe(E(ref))
    })
  })

  /* the in-place section/wave drag (owner, 29 Aug 26 pt.3): EDIT mode wraps each
     section in a `.dsec[data-secmove]` with a grip and marks each wave draggable;
     VIEW mode adds NONE of it, which is what keeps the view week — and the parity
     gate — byte-identical. Pinned both ways so a future edit can't leak the grips
     into the view page. */
  it('the edit week carries section + wave drag handles; the view week carries none', () => {
    const di = DAYS.findIndex((d: any) => (d.waves || []).length > 0)
    const ed = dayHTML(di, true), vw = dayHTML(di, false)
    expect(ed).toContain('class="dsec" data-secmove="' + di + '.prog"')
    expect(ed).toContain('class="dsec" data-secmove="' + di + '.ground"')
    expect(ed).toContain('class="secgrip"')
    expect(ed).toContain(' data-move="mv:w.' + di + '.0"')
    expect(ed).toContain('class="wvgrip"')
    expect(vw).not.toContain('dsec')
    expect(vw).not.toContain('secgrip')
    expect(vw).not.toContain('wvgrip')
    expect(vw).not.toContain('data-move="mv:w')
  })

  /* the positive half of the day-name divergence above: edit mode makes the
     day NAME a crew-day picker and keeps the DATE opening the board; view mode
     is untouched (both spans still open the read-only day-details panel). */
  it('the edit-week day name picks the crew day, the date opens the board', () => {
    const ed = dayHTML(3, true)
    expect(ed).toContain('<span class="dow crewday" data-crewday="3"')
    expect(ed).toContain('<span class="dt sb-open" data-sbday="3"')
    expect(ed).not.toContain('<span class="dow sb-open"')   // the name no longer opens the board
    const vw = dayHTML(3, false)
    expect(vw).toContain('<span class="dow di-open" data-dayinfo="3"')
    expect(vw).not.toContain('data-crewday')                // view-only has no crew panel
  })

  /* [BOARD-OPEN-BY-KEYS] (3 Nov 26): the edit week's date is a Tab stop named as a button; the view week's date keeps
     the reference's markup — no role, no Tab stop of its own */
  it("the edit-week date is a stop for the keys; the view week's is not", () => {
    expect(dayHTML(3, true)).toContain('<span class="dt sb-open" data-sbday="3" role="button" tabindex="0" title="Open scheduler board">')
    const vw = dayHTML(3, false)
    expect(vw).toContain('<span class="dt di-open" data-dayinfo="3" title="Day details">')
    expect(vw).not.toMatch(/<span class="dt[^>]*tabindex/)
  })

  it('the sign-off pill: label + visible value + the full-pill select', () => {
    const h = dayHTML(0, true)
    /* each of the four pills wraps k-label, v-value and its select, in order */
    const pills = h.match(/<label class="sgn[^"]*"[^>]*><span class="k">[^<]*<\/span><span class="v">[^<]*<\/span><select data-sign=/g) || []
    expect(pills.length).toBe(4)
    expect(h).toContain('<span class="v">— name —</span>')   // unsigned placeholder
  })

  /* Divergence #8 (owner, Aug 26): the break-day flag is a rule the reference
     does not have, so its legend swatch is excised from both sides — a no-op
     on the reference — and pinned positively just below. */
  const noRunKey = (s: string) => s.replace(
    /\n\s*<span><span class="qk"[^>]*>7<\/span>days in a row<\/span>/, '')

  /* Same treatment for the crew-pairing key (owner, 7 Aug 26). CP is a
     port-only flag, so both of its swatches come out of the comparison — a
     no-op on the reference — and are pinned positively just below. */
  const noCP = (s: string) => s.replace(
    /\n\s*<span><span class="qk"[^>]*>CP<\/span>crew pairing — [^<]*<\/span>/g, '')

  /* Divergence (owner, 10 Aug 26): "B, should be amber, they are advisories".
     The reference drew both brief swatches RED while raising the rules as adv,
     so its puck contradicted its own checks list. The port grades the swatch by
     the tier the rule is actually raised at, which makes these two rows differ
     by colour alone. Excised from both sides — NOT a no-op on the reference
     this time, which is why the positive pin below ('the legend swatch matches
     the tier the rule is raised at') carries the real assertion. */
  /* NB: named noBriefKey, not noBrief — there is already a module-level
     noBrief for the brief-time CELL (line ~117), and shadowing it here made
     the day-parity tests fail on an unrelated `class=""` difference. */
  const noBriefKey = (s: string) => s.replace(
    /\n\s*<span><span class="qk"[^>]*>B<\/span>overlap (?:flight|sim) brief<\/span>/g, '')   // "overlap" since D2615

  /* Personnel (ground crew, owner Aug 26): a category the reference does not
     have, so its seat swatch is port-only — excised from both sides (a no-op on
     the reference) and pinned positively just below. */
  const noPers = (s: string) => s.replace(
    /<span data-leg="pers">.*?<\/span>/, '')

  /* The amber "A" swatch's words are the port's own since owner D2583 (25 Nov 26): "advisory — shift, ground or SANS
     availability", the reference having no SANS check to name. The swatch stays (its letter compared); only its words
     are excised from both sides, and they are pinned positively in the severity-order test just below. */
  const noAWords = (s: string) => s.replace(
    /(<span><span class="qk"[^>]*>A<\/span>)advisory — [^<]*(<\/span>)/, '$1$2')

  /* The legend's FLAGS are now ordered by severity (red hard → amber advisory →
     grey note) rather than the reference's order, and the whole legend collapses
     behind a summary on screen (owner, 15 Aug 26). So it is no longer byte- or
     order-identical to the reference — but it must still carry the SAME set of
     items (nothing dropped, added or recoloured beyond the known port-only
     divergences the normalizers strip). Compare the multiset of leaf texts,
     order-independent; the colour-per-tier and every-chip-has-a-row tests below
     still pin correctness, and the new order is pinned just under this. */
  it('the legend carries the reference item set, order aside', () => {
    const leaves = (s: string) => (s.match(/>([^<>]+)</g) || []).map(x => x.slice(1, -1).trim()).filter(Boolean).sort()
    const N = (s: string) => noAWords(noPers(noBriefKey(noCP(noRunKey(s)))))
    expect(leaves(N(legendHTML()))).toEqual(leaves(N(w.eval('legendHTML()'))))
  })

  it('the flags read by severity — red hard, then amber advisory, then grey', () => {
    const l = legendHTML()
    const reds = ['conflict', 'crew pairing — not authorised', 'crew rest', 'days in a row', 'qual / illegal seat']
    const ambers = ['double turn', 'tight turn', 'advisory — shift, ground or SANS availability', 'crew pairing — needs approval', 'overlap flight debrief', 'overlap sim debrief']
    const lastRed = Math.max(...reds.map(x => l.indexOf(x)))
    const firstAmber = Math.min(...ambers.map(x => l.indexOf(x)))
    expect(reds.every(x => l.indexOf(x) > -1) && ambers.every(x => l.indexOf(x) > -1)).toBe(true)
    expect(lastRed, 'every red flag precedes every amber flag').toBeLessThan(firstAmber)
    expect(firstAmber, 'and the amber flags precede the grey long-day note').toBeLessThan(l.indexOf('long day'))
  })

  it('the legend names the Personnel category', () => {
    const l = legendHTML()
    expect(l).toContain('data-leg="pers"')
    expect(l).toContain('Personnel (ground crew)')
  })

  /* The chip shipped on 5 Aug 26 and the legend was never told about it, so
     the squadron met a flag on a puck with nothing on the page explaining it
     (owner, from the deployed site, 7 Aug 26). It needs TWO rows because CP is
     two codes printing one glyph: the colour is the only thing separating "get
     a signature" from "this pairing is not allowed", so a single row would
     explain the letters and hide the distinction that matters. */
  it('the legend explains BOTH crew-pairing flags, and by colour', () => {
    const l = legendHTML()
    expect(l).toContain('>CP</span>crew pairing — needs approval')
    expect(l).toContain('>CP</span>crew pairing — not authorised')
    /* the swatches must be the puck's own colours, or the legend teaches a
       colour code the pucks do not use: amber advisory, red hard */
    expect(l).toContain('background:#E5A83B;color:#12100a">CP</span>crew pairing — needs approval')
    expect(l).toContain('background:#F0555F">CP</span>crew pairing — not authorised')
  })

  /* THE COLOUR IS THE SEVERITY, and nothing else (owner, 10 Aug 26 — "7 should
     be red, its a warning. B, should be amber, they are advisories").
     The two legends and the puck used to disagree: the week said the 7 was red,
     the Logic tab drew it amber, and both drew the brief chips red over an
     amber ring. Red here means the rule is raised hard; amber means adv. */
  it('the legend swatch matches the tier the rule is raised at', () => {
    const l = legendHTML()
    const RED = '#F0555F', AMBER = '#E5A83B'
    const swatch = (label: string) => {
      const i = l.indexOf('</span>' + label)
      expect(i, 'legend has a row for ' + label).toBeGreaterThan(-1)
      return l.slice(Math.max(0, i - 90), i).includes(RED) ? 'hard' : 'adv'
    }
    expect(swatch('days in a row'), 'a break day is due — a Warning').toBe('hard')
    expect(swatch('crew rest'), 'crew rest is a Warning').toBe('hard')
    expect(swatch('conflict'), 'two places at once is a Warning').toBe('hard')
    expect(swatch('overlap flight brief'), 'an eaten brief is an Advisory').toBe('adv')
    expect(swatch('overlap sim brief'), 'and so is an eaten sim brief').toBe('adv')
    expect(swatch('overlap flight debrief')).toBe('adv')
    expect(swatch('tight turn')).toBe('adv')
    expect(l, 'and the amber ones carry the dark text that goes with amber')
      .toContain(AMBER + ';color:#12100a">B</span>overlap flight brief')
  })

  /* Every chip the engine can put on a puck should be findable in the legend.
     CP was missed for two days because nothing checked; this is the check. */
  it('every chip code has a legend row', () => {
    const l = legendHTML()
    const missing = Object.keys(CHIP_LABEL).filter(c => !l.includes(`>${chipText(c)}</span>`))
    expect(missing, 'chips with no legend row: ' + missing.join(',')).toEqual([])
  })

  it('the legend explains the break-day flag', () => {
    expect(legendHTML()).toContain('days in a row')
    expect(legendHTML()).toContain('>7</span>days in a row')
  })

  /* D2075, D2078 — the Legend names each flag as its check is now named (the approved picture,
     raptor-port/docs/mock/2026-11-16-legend-words/): only the words change, the letters and colours stay. */
  it('D2078: the Legend reads the checks\' new names, and none of the old ones', () => {
    const l = legendHTML()
    for (const row of ['>7</span>days in a row', '>Q</span>qual / illegal seat',
      '>B</span>overlap flight brief', '>B</span>overlap sim brief',
      '>D</span>overlap flight debrief', '>D</span>overlap sim debrief', '>L</span>long day</span>'])
      expect(l, 'the Legend has the row ' + row).toContain(row)
    for (const old of ['misses flight brief', 'misses sim brief', 'misses flight debrief', 'misses sim debrief', 'no break day', 'no flight brief', 'no sim brief', 'no flight debrief', 'no sim debrief', 'long work day'])
      expect(l, 'the Legend no longer says ' + old).not.toContain(old)
  })

  it('the legend names the four instructor CATs and the bare I swatch is gone', () => {
    const l = legendHTML()
    expect(l).toContain('>IW</span>IWSO')
    expect(l).toContain('>IP</span>IP')
    expect(l).toContain('>IR</span>IR exmr')
    expect(l).toContain('>FI</span>FWI')
    expect(l).not.toContain('>I</span>IP / instr')
  })

  /* ---- what the excised region above is replaced by ---------------------
     noInpGrp stops byte-comparing the input blocks, so their new structure is
     pinned here instead. Read-only assertions, so they are safe inside the
     parity block. */

  it('the day carries the three blocks, in order, on the scheduler side', () => {
    const e = dayHTML(0, true)
    const at = (m: string) => e.indexOf(m)
    // Header is just "Ground Programme" on both surfaces now (owner, 22 Aug 26 —
    // the "· scheduler" qualifier was dropped).
    expect(at('>Ground Programme<')).toBeGreaterThan(-1)
    expect(at('>Personal Inputs<')).toBeGreaterThan(at('>Ground Programme<'))
    expect(at('>Unavailable<')).toBeGreaterThan(at('>Personal Inputs<'))
  })

  it('the view page shows the scheduler ground block and Unavailable only', () => {
    const v = dayHTML(0, false)
    expect(v).toContain('>Ground Programme<')       // no "· scheduler" qualifier
    expect(v).toContain('>Unavailable<')
    expect(v).not.toContain('>Personal Inputs<')
    expect(v).not.toContain('data-acc=')            // and no accept controls
  })


  it('Unavailable gathers detachment, leave and downchit', () => {
    /* day 2 carries overseas duty (pike, Jul 15–17) and an OL (j_lee) */
    const v = dayHTML(2, false)
    const blk = v.slice(v.indexOf('sec-unav'))
    expect(blk).toContain('OD')
    expect(blk).toContain('OL')
    expect(dayHTML(0, false)).toMatch(/sec-unav[\s\S]*OML/)
  })

  it('Unavailable prints Nil rather than going missing', () => {
    const d: any = DAYS[3]
    const v = dayHTML(3, false)
    expect(v).toContain('sec-unav')
    if (!INPUTS.some((i: any) => inputCoversDate(i, d.dt) && isUnavail(i.type)))
      expect(v.slice(v.indexOf('sec-unav'))).toContain('Nil')
  })

  /* NB: this file never signs anyone in, so canEditSched() is false and the
     notes render as read-only divs. The contenteditable/data-txt form is pinned
     in the scheduler-session block further down. */
  it('scheduler notes are edit-side only, one per scheduler-owned section', () => {
    const e = dayHTML(0, true), v = dayHTML(0, false)
    expect((e.match(/blknote-h/g) || []).length).toBe(4)
    /* the issued programme carries no working notes at all, even populated ones */
    expect(v).not.toContain('blknote')
  })

  it('each note sits at the foot of its own section box', () => {
    const e = dayHTML(0, true)
    for (const cls of ['sec-prog', 'sec-duty', 'sec-sim', 'sec-grnd']) {
      const secAt = e.indexOf(cls)
      expect(secAt, cls).toBeGreaterThan(-1)
      /* the first note after the section opens must arrive before the NEXT
         section does — i.e. it belongs to this box, not a later one */
      const noteAt = e.indexOf('blknote-h', secAt)
      const nextSec = e.indexOf('<div class="sub plist', secAt + 1)
      expect(noteAt, cls).toBeGreaterThan(-1)
      if (nextSec > -1 && cls !== 'sec-grnd') expect(noteAt, cls).toBeLessThan(nextSec)
    }
  })
})

/* runs AFTER the parity block — it publishes and edits, which the byte-parity
   assertions above must never see */
describe('version dropdown and preview build', () => {
  const sgn = (di: number) => {
    const g = signOf(di)
    g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
  }

  it('the plans selector renders on edit surfaces; the view page keeps its own picker (owner, 15 Sep 26)', () => {
    /* the old grouped <select data-dver> is gone from the EDIT surfaces — the ONE
       white selector (data-planmenu) is there instead, and it ALWAYS renders (it
       is the "+ Alt Plan" entry). The view page keeps its own data-dver picker. */
    expect(dayHTML(0, true, true)).toContain('data-planmenu="0"')
    expect(dayHTML(0, true, true)).not.toContain('data-dver')    // no dver select on the edit surface
    expect(dayHTML(0, false)).not.toContain('data-planmenu')     // the view page has no .dhtpl selector
    sgn(0); setDayApproved(0, 1)
    const orig = SCHED.orig[0].id            // Phase 2: the Original's immutable verId
    txtSet('dn:0.0', 'LIVE CHANGE'); sgn(0); alIssue(0)
    setDayPreview(0, orig)
    const h = dayHTML(0, true, true)          // previewing → the selector goes amber, the app's line eye before the version
    expect(h).toContain('planselbtn pv')
    /* D1792 (a), 8 Nov 26: the eye is the wave templates window's drawn line eye, never the typed 👁 (an iPhone draws
       that as a coloured emoji) */
    expect(h).toContain(`<span class="psl">${glyphSvg(EYE_INNER, 'pveye')} Original</span>`)
    expect(h).not.toContain('👁')
    setDayPreview(0, null)
  })

  it('the day head wears ONE version tag, coloured by AL number, left of the badge (AM22)', () => {
    /* state from the previous test: day 0 published, AL1 issued. The green tag
       (verTagHTML) replaced the "✓ Published · ALn" stamp; it rides its own .dhver
       span now (owner, 15 Sep 26 — item 4), coloured by AL number (item 3). */
    const h = dayHTML(0, true, true)
    /* the day HEAD wears one tag; the Signed line under it (D102, 25 Sep 26) carries the signed version's own */
    const head = (x: string) => x.slice(0, x.indexOf('</div>', x.indexOf('class="day-head"')))
    expect((head(h).match(/class="verchip/g) || []).length).toBe(1)
    expect(h).toContain('>AL1<')
    /* item 3: AL1 is cyan — the tag carries data-alc="1" (the shared AL palette) */
    expect(h).toContain('class="verchip" data-alc="1"')
    /* item 4: the tag rides .dhver, immediately LEFT of the "4 X 4" .badge */
    expect(h).toContain('<span class="dhver">')
    expect(h.indexOf('class="dhver"')).toBeLessThan(h.indexOf('class="badge"'))
    /* and it is NOT inside the .dhtpl (which now holds only Templates + selector) */
    const dhtpl = h.slice(h.indexOf('class="dhtpl"'), h.indexOf('class="dhver"'))
    expect(dhtpl).not.toContain('verchip')
    /* a second AL replaces the tag, it does not join it — and recolours to AL2 */
    txtSet('dn:0.1', 'AL2 CHANGE'); sgn(0); alIssue(0)
    const h2 = dayHTML(0, true, true)
    expect((head(h2).match(/class="verchip/g) || []).length).toBe(1)
    expect(h2).toContain('>AL2<')
    expect(h2).toContain('class="verchip" data-alc="2"')
    /* the day's tag names the current version only — read in the day HEAD, since the "Changed in" line under the Signed
       line rightly lists AL1 and AL2 ([AL-LOOK] step 5, his D2982) */
    expect(head(h2)).not.toContain('>AL1<')
    /* the "✓ Published" stamp is retired (owner, 15 Sep 26) */
    expect(h2).not.toContain('✓ Published')
  })

  it('the version tag shows on the VIEW-only day head too (owner, 15 Sep 26 — item 5) (AM22)', () => {
    /* day 0 is published at AL2 from the test above; the view builder wears the
       same coloured tag now, so a viewer sees which version the day is issued as. */
    const v = dayHTML(0, false)
    expect(v).toContain('<span class="dhver">')
    expect(v).toContain('class="verchip" data-alc="2"')
    expect(v).toContain('>AL2<')
    expect(v.indexOf('class="dhver"')).toBeLessThan(v.indexOf('class="badge"'))
    /* an UNPUBLISHED view day wears the dashed DRAFT tag (day 4 is never published) */
    const draft = dayHTML(4, false)
    expect(draft).toContain('class="verchip draft"')
    expect(draft).toContain('>DRAFT<')
  })

  it('a published day with no ALs names ORIG — the green tag on edit, the picker on view', () => {
    /* owner, 15 Sep 26 — the "✓ Published · ORIG" stamp became the green title
       tag on the edit surface; the view page names it through its issued picker. */
    sgn(1); setDayApproved(1, 1)
    const e = dayHTML(1, true, true)
    expect(e).toContain('class="verchip orig"')
    expect(e).toContain('>ORIG<')
    expect(e).not.toContain('✓ Published')
    const v = dayHTML(1, false)
    expect(v).toContain('as issued')          // the view picker names the issued version
    expect(v).not.toContain('✓ Published')
    setDayApproved(1, 0)
  })

  /* his D3272 (4 Dec 26, "Yes, every version"): every look banner sets its words as one sentence — every word inside
     ONE .dprev-txt wrapper (no loose words as flex pieces of the bar, which spaced them 9px apart and dropped a sentence
     whole onto its own row), each sentence its own .dprev-s (kept whole when the line is short), and a no-break space
     before the dash so "— read-only" never starts a line. Returns the sentences' texts. */
  const bannerSentences = (h: string): string[] => {
    /* this file runs without a page (node), so the banner is parsed in a jsdom document of its own */
    const host = new JSDOM('<!doctype html><div></div>').window.document.querySelector('div') as HTMLElement
    host.innerHTML = h
    const bar = host.querySelector('.dprev-bar') as HTMLElement
    expect(bar, 'the banner is drawn').toBeTruthy()
    const loose = [...bar.childNodes].filter(n => n.nodeType === 3 && (n.textContent || '').trim())
    expect(loose.map(n => n.textContent), 'no word sits loose in the bar').toEqual([])
    /* chat 249's walk of D3272 (4 Dec 26): the eye sat alone beside "← Back to live copy" with the words a row below it
       on the board, and "read-only" broke at its hyphen on a phone — so the eye and the words are ONE piece of the bar
       (.dprev-say), and "— read-only." is one unbreakable piece (.dprev-nw) */
    expect(bar.querySelector(':scope > .pveye'), 'the eye is not a loose piece of the bar').toBeNull()
    const say = bar.querySelectorAll(':scope > .dprev-say')
    expect(say.length, 'one piece holds the eye and the words').toBe(1)
    const eye = say[0].querySelector(':scope > .pveye')
    if (eye) expect(eye.nextElementSibling?.classList.contains('dprev-txt'), 'the eye stands just before the words').toBe(true)
    for (const s of say[0].querySelectorAll('.dprev-s')) {
      const loose = [...s.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent || '').join('')
      expect(loose, 'the dash and its hyphenated word never break apart').not.toMatch(/—|read-only/)
    }
    const txt = say[0].querySelectorAll(':scope > .dprev-txt')
    expect(txt.length, 'one wrapper holds the words').toBe(1)
    const strays = [...txt[0].childNodes].filter(n => !(n.nodeType === 3 && !(n.textContent || '').trim()) && !(n as Element).classList?.contains('dprev-s'))
    expect(strays.length, 'the wrapper holds only sentences').toBe(0)
    expect(txt[0].textContent, 'a dash never starts a line').not.toMatch(/[^ ]— /)
    /* ordinary spaces folded, the no-break space kept — it is part of what is checked */
    return [...txt[0].querySelectorAll('.dprev-s')].map(s => (s.textContent || '').replace(/[ \t\n]+/g, ' ').trim())
  }

  it('the preview shows the frozen day, read-only, wearing its frozen marks', () => {
    txtSet('dn:0.0', 'EVEN LATER')          // live pending edit after AL1/AL2
    const origVer = SCHED.orig[0].id, al1Ver = SCHED.als.find((a: any) => +a.di === 0 && +a.seq === 1).id
    const origH = dayPreviewHTML(0, origVer, true)
    expect(origH).toContain('EP: ENGINE FIRE ON TAKE OFF')
    expect(origH).not.toContain('EVEN LATER')
    expect(origH).toContain('dprev-bar')
    expect(origH).toContain('data-restore="0"')
    /* his D3228 (4 Dec 26, "E with wording B"): the issued look reads "Viewing the issued AL1: read-only. It never
       changes." — the colon and "read-only." one unbreakable piece, so the colon never starts a line */
    expect(bannerSentences(origH)).toEqual(['Viewing the issued Original: read-only.', 'It never changes.'])
    expect(origH, 'the colon rides with "read-only." in one unbreakable piece').toContain('</b><span class="dprev-nw">: read-only.</span>')
    expect(origH).not.toContain('data-slot=')  // no write surfaces
    /* chat 249's walk (4 Dec 26): armed, "Discard … — confirm" and "Keep editing" are ONE right-aligned group, so in the
       board's narrow column they wrap together instead of splitting — the confirm at the right, Keep editing alone at
       the left of the row below */
    setRestArm(0, origVer)
    try {
      const armedH = dayPreviewHTML(0, origVer, true)
      const host = new JSDOM('<!doctype html><div></div>').window.document.querySelector('div') as HTMLElement
      host.innerHTML = armedH
      const acts = host.querySelector('.dprev-bar > .dprev-acts')
      expect(acts, 'the armed pair is one group').toBeTruthy()
      expect(acts!.querySelector('[data-restore]') && acts!.querySelector('[data-restcancel]'), 'both buttons inside it').toBeTruthy()
    } finally { setRestArm(null, null) }
    /* D187 (26 Sep 26, "Q5 it should"): a look at a published version wears the warnings THAT version went out with —
       its own stored list, never today's working one (was: no warnings at all) */
    const origW = ((SCHED.orig[0] as any).w?.byDay?.warns || []).length
    expect(origW, 'the Original kept its warnings when it went out').toBeGreaterThan(0)
    expect(origH).toContain('dwbox')
    expect(origH).toMatch(new RegExp(`⚠ ${origW} issue`))
    expect(origH).not.toContain('data-alp')    // pending is live-only state
    const al1H = dayPreviewHTML(0, al1Ver, true)
    expect(al1H).toContain('LIVE CHANGE')
    expect(al1H).toContain('data-alc="1"')     // the mark it wore as issued
  })

  it('a draft preview never wears the published day\'s clothes; the issued default is quiet', () => {
    /* state: day 0 published at AL1 with a live pending edit ("EVEN LATER").
       A d: preview on a published day (edit week) must not read as the
       published schedule (owner, 15 Aug 26 — "when I toggle to draft 1, it
       shouldn't say published"): plain Draft stamp, no AL chip. */
    draftDup(0)                                   // legal on a published day now
    const dv = 'd:' + dayDrafts(0)[0].id
    const h = dayPreviewHTML(0, dv, true)
    expect(h).toContain('Viewing <b>')             // reworded banner (16 Aug 26); his D3174 (4 Dec 26) dropped "plan"
    expect(h).not.toContain('Viewing plan')
    expect(h).toContain('Switch to this plan')      // edit-surface draft action
    /* [PLAN-BANNER-IN-USE] his D3173: the edit surfaces' banner names your working copy, then the plan to switch to */
    const said = h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ')   // D3272's no-break space read as a space
    const stored = dayDrafts(0)[0].name, working = dayDrafts(0).find((t: any) => t.id === curDraftId(0)).name
    expect(said).toContain(`Viewing ${stored} — read-only. ${working} is your working copy. Switch to ${stored} to make it your working copy.`)
    expect(bannerSentences(h)).toEqual([`Viewing ${stored} — read-only.`, `${working} is your working copy.`, `Switch to ${stored} to make it your working copy.`])
    expect(h).not.toContain('✓ Published')
    expect(h).not.toContain('class="dal')
    expect(h).toContain('A stored draft — not the issued schedule')
    /* the view page's issued DEFAULT — the same freeze with no preview
       dressing: no banner, no Restore, class `issued`, pending invisible */
    const issued = dayIssuedHTML(0)
    expect(issued).toContain(' issued"')
    expect(issued).not.toContain(' preview"')
    expect(issued).not.toContain('dprev-bar')
    expect(issued).not.toContain('data-restore')
    expect(issued).not.toContain('EVEN LATER')
    expect(issued).toContain('LIVE CHANGE')       // the issued document is what shows
    expect(issued).toContain('data-vwork="0"')
    expect(issued).toContain('AL2 — as issued')   // the day's newest issue (AL2)
    expect(issued).toContain('Working draft — not issued')
    /* the working choice: a live view-page render wearing the banner + stamp */
    VWORK.add(0)
    const wk = dayHTML(0, false)
    expect(wk).toContain('dprev-bar work')
    expect(bannerSentences(wk)).toEqual(['Viewing Working draft — not issued · the issued schedule is AL2'])
    expect(wk).toContain('EVEN LATER')
    expect(wk).not.toContain('✓ Published')
    expect(wk).not.toContain('class="dal')
    /* the SAME VWORK choice must NOT bleed onto another surface's read-only
       render: on the board's page context (editsched) the working stamp is gone
       — VWORK is a view-page choice, not "any read-only render". (The AL chip
       that used to prove this is now the edit-only green title tag, so the proof
       is simply the absence of the working stamp.) */
    setPage('editsched')
    const board = dayHTML(0, false)
    expect(board).not.toContain('dprev-bar work')
    expect(board).not.toContain('dbeak ro work')   // the working-draft STAMP is a view-page thing
    setPage('viewsched')
    VWORK.delete(0)
    SCHED.drafts = {}; SCHED.curDraft = {}
  })

  it('withDaySnap restores the globals after the build — and after a throw', () => {
    const d0 = DAYS[0], c0 = SCHED.changes, p0 = SCHED.pending
    const orig = SCHED.orig[0].id
    withDaySnap(0, orig, () => { expect(DAYS[0]).not.toBe(d0) })
    expect(DAYS[0]).toBe(d0)
    expect(() => withDaySnap(0, orig, () => { throw new Error('boom') })).toThrow('boom')
    expect(DAYS[0]).toBe(d0)
    expect(SCHED.changes).toBe(c0)
    expect(SCHED.pending).toBe(p0)
    expect(dayHTML(0, false)).not.toContain('dprev-bar')   // PV flag came back down
    /* leave the file's shared state as the next suite expects */
    txtSet('dn:0.0', 'EP: ENGINE FIRE ON TAKE OFF')
    SCHED.pending = {}; SCHED.changes = {}; SCHED.als = []
    SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}
    DPREV.clear()
  })
})

/* Signed in as a scheduler — the notes become editable and the personal-input
   rows grow their accept controls. Runs last: setSession is module state, and
   the byte-parity block above must never see a signed-in world. */
describe('the scheduler-side controls', () => {
  beforeAll(() => { setSession({ user: 'a', role: 'admin' }) })

  it('each note is a contenteditable on its own funnel key', () => {
    const e = dayHTML(0, true)
    for (const k of ['pn:0', 'dtn:0', 'sn:0', 'gn:0']) {
      expect(e).toContain(`data-txt="${k}"`)
      expect(e).toContain('class="blknote ed"')
    }
  })

  it('the Personal Inputs block folds to a summary by default; the header toggles it', () => {
    PIOPEN.delete(0)                                 // the default: collapsed
    const collapsed = dayHTML(0, true)
    const cblk = collapsed.slice(collapsed.indexOf('sec-inp'), collapsed.indexOf('sec-avail'))
    expect(cblk).toContain('data-pitog="0"')         // the header is the toggle
    expect(cblk).not.toContain('data-acc=')          // no rows drawn while folded
    PIOPEN.add(0)                                     // expand
    const open = dayHTML(0, true)
    const oblk = open.slice(open.indexOf('sec-inp'), open.indexOf('sec-avail'))
    expect(oblk).toContain('data-acc=')
    /* the housekeeping reminder (owner, Aug 26; reworded 26 Aug 26 with the
       removed-input dormancy rule) rides the expanded panel */
    expect(oblk).toContain('A rejected input flags nothing until accepted again')
    PIOPEN.delete(0)                                  // leave it as we found it
  })

  it('personal inputs carry an accept control; Other offers both destinations', () => {
    PIOPEN.add(0)     // the block folds to a summary by default now — expand it to read its rows
    const e = dayHTML(0, true)
    const blk = e.slice(e.indexOf('sec-inp'), e.indexOf('sec-unav'))
    expect(blk).toContain('data-acc="g"')
    /* Unavailable is automatic — nothing there is accepted by anyone */
    expect(e.slice(e.indexOf('sec-unav'))).not.toContain('data-acc=')
  })

  it('an accepted input stays put, faded, and offers Undo', () => {
    PIOPEN.add(0)     // expand the Personal Inputs fold to see the faded accepted row
    const inp: any = INPUTS.find((i: any) => i.type === 'Meeting' && i.date === 'Jul 13')
    acceptInput(0, inp, 'g')
    const e = dayHTML(0, true)
    expect(e).toContain('pl-row accd')
    expect(e).toContain('data-acc="x"')
    unacceptInput(0, inp)
    expect(dayHTML(0, true)).not.toContain('pl-row accd')
  })

  it('an input filed under Unavailable moves blocks', () => {
    const inp: any = INPUTS.find((i: any) => i.type === 'Attach' && i.date === 'Jul 13')
    acceptInput(0, inp, 'u')
    const e = dayHTML(0, true)
    expect(e.slice(e.indexOf('sec-inp'), e.indexOf('sec-unav'))).not.toContain('>Attach<')
    expect(e.slice(e.indexOf('sec-unav'))).toContain('>Attach<')
    unacceptInput(0, inp)
  })

  it('the view page never grows a control, signed in or not', () => {
    expect(dayHTML(0, false)).not.toContain('data-acc=')
    expect(dayHTML(0, false)).not.toContain('blknote')
  })

  /* the render-time sort (owner, Aug 26): rows read in start-time order while
     their keys keep the MODEL index — reordering the array would rot every
     pending mark and published AL address that points into it. Sits in this
     signed-in block because the key check reads data-txt attributes. */
  it('ground rows render in start-time order, keys pinned to the model', () => {
    const d: any = DAYS[0]
    /* the seed must actually be out of order for this to prove anything */
    const mtimes = d.ground.map((r: any) => parseHM(r.str))
    expect(mtimes.some((t: any, i: number) => i && t != null && mtimes[i - 1] != null && t < mtimes[i - 1]),
      'seed day 0 ground is already sorted — pick a day that is not').toBe(true)
    const rows = dayHTML(0, true).slice(dayHTML(0, true).indexOf('sec-grnd'))
      .split('<div class="pl-row').slice(1)
      .map(p => ({ ri: +(p.match(/data-txt="gr:0\.(\d+)\.str"/) || [])[1] }))
      .filter(r => !isNaN(r.ri))
    expect(rows.length).toBe(d.ground.length)
    const rtimes = rows.map(r => parseHM(d.ground[r.ri].str))
    const timed = rtimes.filter((t: any) => t != null)
    expect(timed).toEqual([...timed].sort((a: any, b: any) => a - b))
    /* time-less rows sink to the bottom */
    rtimes.forEach((t: any, i: number) => {
      if (t == null) expect(rtimes.slice(i).every((x: any) => x == null)).toBe(true)
    })
    /* a fresh, still-blank row lands at the bottom of the render too */
    d.ground.push({ prog: '', str: '', end: '', who: '' })
    const e2 = dayHTML(0, true)
    const gblk = e2.slice(e2.indexOf('sec-grnd'), e2.indexOf('sec-inp'))
    expect(gblk.slice(gblk.lastIndexOf('<div class="pl-row'))).toContain(`gr:0.${d.ground.length - 1}.str`)
    d.ground.pop()
  })

  /* finding #2 (whole-branch review, 9 Aug 26): groundOrder(grd,man) gained a
     second parameter so a day frozen in manual order (moveGroundRow sets
     d.gman) stops time-sorting at render — but this call site never passed
     it, so the freeze-then-move machinery a scheduler just used was silently
     undone by the very next redraw. Asserts the RENDERED order, not the
     model array: the model is already permuted the moment gman is set, so a
     model-only assertion (as engine/reorder.test.ts already has) cannot
     catch a render call site that forgot the flag. */
  it('a day frozen in manual ground order (gman) renders that order, not time order', () => {
    const d: any = DAYS[0]
    const savedGround = d.ground, savedGman = d.gman
    d.ground = [{ prog: 'GMAN-C', str: '1000' }, { prog: 'GMAN-A', str: '0800' }, { prog: 'GMAN-B', str: '0900' }]
    d.gman = true
    try {
      const e = dayHTML(0, true)
      const gblk = e.slice(e.indexOf('sec-grnd'), e.indexOf('sec-inp'))
      const progs = [...gblk.matchAll(/data-txt="gr:0\.\d+\.prog"[^>]*>([^<]*)</g)].map(m => m[1])
      expect(progs).toEqual(['GMAN-C', 'GMAN-A', 'GMAN-B'])
    } finally {
      d.ground = savedGround; d.gman = savedGman
    }
  })
})

/* The two days the bounded byte-comparison above stops covering. */
describe('the weekend days render (owner, Aug 26)', () => {
  it('build on both surfaces, read as non-flying, and carry their duty crew', () => {
    DAYS.slice(REFN).forEach((d: any, i: number) => {
      const di = REFN + i
      for (const ed of [false, true]) {
        const h = dayHTML(di, ed)
        expect(h, `${d.dow} ed=${ed}`).toContain(`data-day="${di}"`)
        expect(h).toContain(d.dow)
        expect(h).toContain('No flying')          // the .nobox stands in for the waves
        expect(h).not.toContain('undefined')
      }
      // the duty block is real, so it addresses through the ordinary grammar
      expect(dayHTML(di, true)).toContain(`d:${di}.0.0`)
    })
  })

  it('Saturday and Sunday are the last two, in order', () => {
    const week = DAYS.map((_: any, di: number) => dayHTML(di, false))
    expect(week.length).toBe(7)
    expect(week[5]).toContain('Saturday')
    expect(week[6]).toContain('Sunday')
  })
})

describe('a legacy published day shows an unavailable notice, never the draft as Published (P2-REREVIEW-06)', () => {
  const sgn = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
  it('dayIssuedHTML renders the unsupported notice for an approved day with no resolvable issued snapshot', () => {
    SCHED.pending = {}; SCHED.changes = {}; SCHED.als = []; SCHED.al = 0
    SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.drafts = {}; SCHED.curDraft = {}
    const di = 0
    sgn(di); setDayApproved(di, true)
    DAYS[di].notes.push('LIVE DRAFT SECRET')                 // a live-draft-only detail
    // make the book legacy: approved, but no resolvable issued snapshot
    SCHED.orig = {}; SCHED.cur = { [di]: 'orig' } as any; SCHED.als = []
    const h = dayIssuedHTML(di)
    expect(h).toContain('older version of the app')          // the explicit unavailable notice
    expect(h).not.toContain('LIVE DRAFT SECRET')             // the live draft is NOT shown
    expect(h).not.toContain('✓ Published')                   // and not under a Published label
    SCHED.dayOK = {}; SCHED.cur = {}
  })
})

describe('a quarantined week surfaces the notice on the week AND the board (Q2R-06)', () => {
  /* the round-2 fix routed the notice through dayIssuedHTML only — reachable on
     the VIEW page's APPROVED days. A damaged/preserved week loads the seed as a
     placeholder whose days are UNAPPROVED, so the edit week, the view week's
     unapproved days and the scheduler board all fell through to the ordinary
     builders and painted the seed as if it were the schedule. The check now sits
     in dayHTML (view + edit) and boardHTML (the board), the shared builders. */
  /* D1785, 8 Nov 26: the preserved blob here ('x') is a saved copy that will not read as a week, so since then the
     notice says THAT — on every day, on the edit week, the view week, the issued face and the board — and keeps the
     older version's words for a week an older version did publish (the second case) */
  const UNREADABLE = 'This week’s saved copy could not be read, so it can’t be shown. The saved copy is kept as it was. Report it with “Report a problem” on the Help page.'
  it('dayHTML and boardHTML both show the unavailable notice for a preserved week — a saved copy that will not read says so, on every day', () => {
    setPreservedBlob(CURWEEK, 'x')     // force the loaded week read-only (isPreservedWeek → protectedWeek)
    try {
      expect(protectedWeek(), 'the loaded week is read-only').toBe(true)
      DAYS.forEach((_: any, di: number) => {
        for (const [where, h] of [['the edit week', dayHTML(di, true)], ['the view week', dayHTML(di, false)], ['the issued face', dayIssuedHTML(di)], ['the scheduler board', boardHTML(di)]] as [string, string][]) {
          expect(h, `${where}, day ${di}`).toContain(UNREADABLE)
          expect(h, `${where}, day ${di}: never the older version's words`).not.toContain('older version of the app')
        }
      })
    } finally { clearPreservedBlob(CURWEEK) }
  })
  it('a week an older version of the app published keeps its own notice (D1785 changes only the unreadable case)', () => {
    const amV = SCHED.amV, cur = SCHED.cur
    SCHED.amV = undefined; SCHED.cur = { ...(SCHED.cur || {}), 0: SCHED.cur?.[0] ?? 'orig' }   // a pre-Phase-2 book → read-only
    try {
      expect(protectedWeek(), 'the loaded week is read-only').toBe(true)
      for (const h of [dayHTML(0, true), dayHTML(0, false), dayIssuedHTML(0), boardHTML(0)]) {
        expect(h).toContain('older version of the app')
        expect(h).not.toContain(UNREADABLE)
      }
    } finally { SCHED.amV = amV; SCHED.cur = cur }
  })
})

describe('the recovery confirm shows the LIVE unpublished-edit count (P2-IMPL-09)', () => {
  const sgn = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
  it('the discard-and-load button reads the live delta count, not 0 (withDaySnap zeroes pending) (AM23)', () => {
    /* stand alone — clear the amendment book so no earlier test's marks leak in */
    SCHED.pending = {}; SCHED.changes = {}; SCHED.als = []; SCHED.al = 0
    SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.drafts = {}; SCHED.curDraft = {}
    const di = 0
    sgn(di); setDayApproved(di, 1)
    const ver = SCHED.orig[di].id                    // the issued Original
    txtSet(`dn:${di}.0`, 'AN UNPUBLISHED EDIT')      // one real unpublished edit → delta 1
    setRestArm(di, ver)                              // arm the two-tap confirm
    const h = dayPreviewHTML(di, ver, true)          // renders through withDaySnap (pending zeroed)
    expect(h, 'the count is the live delta, captured before the snap zeroes pending').toContain('Discard 1 edit')
    expect(h).not.toContain('Discard 0 edit')
    setRestArm(null, null)
    SCHED.pending = {}; SCHED.changes = {}; SCHED.als = []; SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}
  })
})
