/* THE SUPPORTING-DOCUMENT VIEWER (owner, 27 Aug 26 — "if u click on the puck,
   all users can view the document uploaded"). One airpop modal over any page,
   showing the paperwork behind one medical input: an image inline, a PDF in a
   frame, and a plain statement when the entry carries no file.

   Deliberately UNGATED for viewing — every account sees every document; the
   gates sit on the ACTIONS in the footer (edit your own, admin edits all,
   the pending card's Upchit lands on ME for a member), at the write path as
   always. The object URL is minted here on open and revoked on close — the
   store (state/docs) never holds one, so nothing leaks per stored file. */
import { placedLine } from './placedline'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PEOPLE } from '../engine/people'
import { inpMeta, baseYear, leadOf, remarksTyped, inpById } from '../engine/inputs'
import { fmt } from './inputedit'
import { TODAY, keyToIso } from './weeknav'
import { docGet, rowDocIds } from '../state/docs'
import { canEditOwn } from '../state/auth'
import { isMe, mayEditInput } from '../state/perms'
import { notify } from '../state/store'
import { DOCVIEW, setDocView, setInpEdit } from './pops'
import { useVersion } from './useStore'
import { clickedOutside } from './outside'
import { useSheet } from './sheetfocus'
import { showInputWin } from './winorder'
import { useBarFree } from './barfree'
import { useGuardOnClose } from '../leavewar/ui/gridguard'

// eslint-disable-next-line react-doctor/no-high-complexity-react-function -- one window for a document and the entries beside it (turn, upchit, close), whose state and effects run in one order; split, that order would move
export function DocViewer() {
  useVersion()
  const v = DOCVIEW
  /* OVER THE LEAVE WAR'S APPROVALS, IT SAYS THAT IT HAS GONE, as that page's own windows do (his D4795: "every window closed over Approvals"; leavewar/ui/gridguard.ts).
     A request's papers open it from a line's paperclip; a tap on its dark surround closes it, and the second tap of a double tap decided the leave under that spot.
     Anywhere else this asks nothing: the guard holds only while that page is up */
  useGuardOnClose(v ? 1 : 0)
  /* one document or an episode. A single-row caller (a puck tap, a pending
     card) gives { row, up }; the Medical page gives { rows, idx } for a
     person's overlapping medical documents (owner, 1 Sep 26), paged in place.
     Either way `list` is the ROWS to step through — and each row EXPANDS to
     one page per attached file (owner, 1 Sep 26 — several files on one
     entry), so the pager walks documents, not entries. A row with no file
     keeps its one page (the "no document on file" statement). */
  /* EACH ROW READ AGAIN FROM THE INPUTS, BY ITS ID (owner D1645, 5 Nov 26 — the bar's Undo and Redo work with the viewer
     open, ui/barfree.ts): an undo puts the inputs back as new records, so the record the viewer was opened on may no longer
     be the input — its remarks, its days, its files as they now are. The live record is shown; an input the undo took
     away closes the viewer (below). A read-only page is not an input of the list (a Leave War request's papers, a file
     just added to a window not yet saved), and is shown as it was given. */
  /* …and an episode of several entries loses the page of each one an undo took away (the fresh read's F5, 5 Nov 26: its
     page stayed, with "Edit input" on a record no longer there); none left, the viewer closes */
  /* "gone" means an input that WAS on the list when the viewer opened and is not now — a row the caller handed that was never
     an input of the list (a page made up for the viewer) is shown as given (GitHub's run of 5 Nov 26: placedshown.test.tsx) */
  const known = useMemo(() => new Set(v && !v.readOnly ? [v.row, ...((v.rows || []).map((e: any) => e && e.row))]
    .filter((r: any) => r && r.iid != null && inpById(r.iid)).map((r: any) => r.iid) : []), [v])
  const live = (row: any) => (v && !v.readOnly && row && row.iid != null ? inpById(row.iid) || (known.has(row.iid) ? null : row) : row)
  const list = v ? (v.rows && v.rows.length ? v.rows.map((e: any) => ({ ...e, row: live(e.row) })).filter((e: any) => !!e.row)
    : (v.row && live(v.row) ? [{ row: live(v.row), up: v.up }] : [])) : []
  const gone = !!v && !v.readOnly && !list.length
  const els = list.flatMap((e: any) => {
    const ids = rowDocIds(e.row)
    return ids.length ? ids.map((id: string) => ({ ...e, docId: id })) : [e]
  })
  const [i, setI] = useState(0)
  /* seat the page index when a NEW viewer opens — DOCVIEW is a fresh object on
     every setDocView, so its identity change is the "opened again" signal. Set
     in render (guarded), not an effect, so the first frame already shows the
     tapped document rather than flashing doc 0 and re-minting its URL. The
     caller's idx counts ROWS; the seat is that row's first page, so the sum
     of the page counts of every row before it. */
  const seatOf = (ri: number) => list.slice(0, ri).reduce((n: number, e: any) => n + Math.max(1, rowDocIds(e.row).length), 0)
  const [seenV, setSeenV] = useState<any>(null)
  /* …or on the FILE tapped, where the caller names one (`docId` — a Document chip's own name, his D1292): of an entry holding
     several files, the one pressed is the one shown, the pager stepping to the others */
  const seatAt = (x: any) => {
    if (x && x.docId) { const at = els.findIndex((e: any) => e.docId === x.docId); if (at >= 0) return at }
    return x && x.idx ? seatOf(x.idx) : 0
  }
  /* THE PAGE SHOWN STAYS THE SAME ENTRY (the narrow read of the fixes, G1, 5 Nov 26): the page is a number, and an undo that
     takes away an entry in FRONT of it (or a redo that brings one back) moved every later page by one — the viewer slid to the
     next entry, its paper, its title and its "Edit input", with no press on the pager. The page shown is kept by what it is
     (its entry and its file) and found again when the list changes; only a page that is itself gone falls to its neighbour. */
  const pageKey = (e: any) => (e ? `${e.row && e.row.iid != null ? e.row.iid : ''}#${e.docId || ''}` : '')
  const [shown, setShown] = useState('')
  if (v !== seenV) { const s0 = seatAt(v); setSeenV(v); setI(s0); setShown(pageKey(els[s0])) }
  else if (shown && els.length) {
    const at = els.findIndex((e: any) => pageKey(e) === shown)
    if (at >= 0 && at !== i) setI(at)
    /* the page shown itself gone (an undo took that file away — the round-2 read's H2): the same entry's other page first, only
       then the neighbour */
    else if (at < 0) {
      const ent = shown.slice(0, shown.lastIndexOf('#'))
      const same = ent ? els.findIndex((e: any) => pageKey(e).startsWith(ent + '#')) : -1
      if (same >= 0) { setI(same); setShown(pageKey(els[same])) }
      else setShown(pageKey(els[Math.min(i, els.length - 1)]))
    }
  }
  const turn = (n: number) => { setI(n); setShown(pageKey(els[n])) }
  const idx = els.length ? Math.min(i, els.length - 1) : 0
  const cur = els.length ? els[idx] : null
  const r = cur && cur.row
  const up = !!(cur && cur.up)
  const doc = cur ? docGet(cur.docId) : null
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!doc) { setUrl(''); return }
    /* IN THE POWER APPS BUILD THE FILE IS SHOWN FROM A data: ADDRESS ([M365-HOSTING-TRIAL], the plan's T3 (d)): the
       player's content rules refuse a picture or a frame from a blob: address, so every document would show blank. A data:
       address carries the file itself and is allowed for pictures; for a PDF in its frame the trial walk reports what
       the player does. Read once a document is opened, dropped if another is opened meanwhile. Every other build keeps
       the blob: address — this test is fixed at build time and dropped there. */
    if (import.meta.env.MODE === 'powerapps') {
      let live = true
      const rd = new FileReader()
      rd.onload = () => { if (live) setUrl(String(rd.result)) }
      setUrl('')
      rd.readAsDataURL(doc.blob)
      return () => { live = false }
    }
    const u = URL.createObjectURL(doc.blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [doc])
  const close = () => { setDocView(null); notify() }
  /* the input an undo took away: the viewer goes with it, never showing a record that no longer stands */
  useEffect(() => { if (gone) { setDocView(null); notify() } }, [gone])
  /* the bar over it stays pressable — Undo and Redo work with it open, any other bar control closes it first; over a
     window that keeps the bar covered (an input's own window) it keeps its whole veil (owner D1645 — ui/barfree.ts). A page
     change closes it (pops.ts DOCVIEW_NAV). */
  const popRef = useRef<HTMLDivElement>(null)
  useBarFree(popRef, !!r, close)
  /* it takes and keeps the keyboard while it is up ([WINDOWS-KEEP-KEYS] — ui/sheetfocus.ts), and Escape closes it in its turn */
  const boxRef = useRef<HTMLDivElement>(null)
  useSheet(boxRef, r ? v : false, close)   // (`v`, a new one at each opening: opened again while it is up, it is the newest again)
  /* a medical entry is ONE person's (D655 reading 4): its person is the first of its people — engine/inputs.ts leadOf,
     which answers for a record stored before the one-rule build (one `person`) and one after it alike */
  const pid = r ? leadOf(r) : undefined
  /* A LEAVE WAR REQUEST'S PAPERS, READ ONLY (the overhaul's M4 — 8.2's paperclip, every document chip on the war): a request
     is no input, so its foot has no "Edit input" and no "Upchit" — its papers change in its own bid window
     (leavewar/sync.ts openRequestDocs) */
  const ro = !!(v && v.readOnly)
  const mine = r && !ro && (canEditOwn() || isMe(pid))
  /* "Edit input" is offered to whoever may change it (the one rule, perms.ts mayEditInput): everyone named in it, its filer and an
     admin (D4760), never by who is first in the list */
  const edits = r && !ro && mayEditInput(r)
  const edit = () => { setDocView(null); showInputWin(r) }
  /* the pending card's own Upchit path (owner, 27 Aug 26 — "the user can
     click on their own puck and upload their document to upchit"): a seed
     row for the shared editor in its upchit context, person fixed */
  const upchit = () => {
    setDocView(null)
    /* the date defaults to TODAY (the app's notional today) and stays
       editable in the dialog — a certificate is sometimes signed a day or
       two before it is filed (owner, 27 Aug 26) */
    setInpEdit({ _new: true, _ctx: 'up', person: pid, type: 'Upchit', allday: true, date: fmt(keyToIso(TODAY)), yr: baseYear(), remarks: '' })
    notify()
  }

  const who = r && PEOPLE[pid] ? PEOPLE[pid].cs : (r ? String(pid) : '')
  const when = !r ? '' : r.date + (r.endDate ? ' → ' + r.endDate : '')
  const m = r ? inpMeta(r.type) : null

  return (
    /* role="presentation": the shade is nothing a screen reader should name; the keyboard's way out is Escape and the ✕ */
    <div className="airpop" id="docViewPop" hidden={!r} ref={popRef} role="presentation"
      onClick={e => { if (clickedOutside(e, 'docViewPop')) close() }}>
      <div className="airpop-box docviewbox" ref={boxRef} tabIndex={-1} style={{ outline: 'none' }}>
        <div className="airpop-head">
          <b id="docViewTitle">{who}{r ? ` · ${r.type} · ${when}` : ''}</b>
          <button className="x" id="docViewClose" aria-label="Close" onClick={close}>✕</button>
        </div>
        {r && <div className="airpop-body docview-body">
          {m && <div className="docview-sub">{m.name}{remarksTyped(r.remarks, r) ? ` — ${remarksTyped(r.remarks, r)}` : ''}
            {/* the file's own name, but only when this ENTRY holds several —
                two scans of one certificate are otherwise identical pages */}
            {doc && rowDocIds(r).length > 1 ? <span className="docview-fname"> · {doc.name}</span> : null}</div>}
          {/* who placed the entry whose document is showing, and when (owner D629) — it follows the page as an
              episode's documents are stepped through, because it is read from the row on screen */}
          {placedLine(r) && <div className="docview-placed" data-testid="docview-placed">{placedLine(r)}</div>}
          {/* the episode pager (owner, 1 Sep 26) — only when a person's
              overlapping documents are shown together; a lone document has no
              nav bar, so the single-doc view is unchanged */}
          {els.length > 1 && <div className="docview-nav">
            <button type="button" className="abtn" id="docViewPrev" aria-label="Previous document"
              disabled={idx === 0} onClick={() => turn(idx - 1)}>‹</button>
            <span className="docview-count">{idx + 1} of {els.length}</span>
            <button type="button" className="abtn" id="docViewNext" aria-label="Next document"
              disabled={idx === els.length - 1} onClick={() => turn(idx + 1)}>›</button>
          </div>}
          {doc && url
            ? (doc.mime === 'application/pdf'
              /* eslint-disable-next-line react-doctor/iframe-missing-sandbox -- the browser's PDF viewer does not run in a sandboxed frame (it shows a blocked page); the frame shows only a PDF filed into the app's own store, from its own copy in memory */
              ? <iframe className="docview-frame" title={doc.name} src={url} />
              : <img className="docview-img" alt={doc.name} src={url} />)
            : <div className="docview-none">No document on file for this entry</div>}
        </div>}
        <div className="airpop-foot">
          {mine && up && <button className="abtn" id="docViewUpchit" onClick={upchit}>Upchit</button>}
          {edits && <button className="abtn ghost" id="docViewEdit" onClick={edit}>Edit input</button>}
          <span style={{ flex: 1 }}></span>
          <button className="abtn" id="docViewDone" onClick={close}>Close</button>
        </div>
      </div>
    </div>
  )
}
