import { PenGlyph, SrchGlyph, InfoGlyph, ListGlyph, UploadGlyph, UpGlyph, ReorderGlyph, CopyGlyph, TrashGlyph, DownloadGlyph } from './Glyphs.jsx';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as core from '../app/core.js';
import { isComposing } from './keys.js';
import Legend from './Legend.jsx';
import FlexSettings from './FlexSettings.jsx';
import ChartNet from './ChartNet.jsx';
import { fixedOrigin } from '../../ui/kbscroll';
import { useStands } from '../../ui/sheetfocus';

/* The panel is always in the DOM and hidden with CSS, never conditionally
   rendered. Two reasons: the file name and the save tick-boxes have to stay
   readable while the menu is shut, and a button that is removed and recreated
   around a click is exactly how the file-picker gesture got spent before. */
/* `icon` drops the ▾ caret and shows the glyph alone (the Course / Syllabus
   edit pencils). `active` lights the button (primary) even while shut — the
   syllabus pencil uses it to show the chart is in edit mode. */
function Menu({ id, label, title, children, icon, active }) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(null);
  const ref = useRef(null), btn = useRef(null), panel = useRef(null);
  /* The panel is position:fixed and placed by hand. It used to be absolute
     inside the button — which works on a desktop and is DEAD on a phone, where
     the header scrolls sideways: an overflow container clips its own absolutely
     positioned children, so the panel was drawn but cut off at the 41px header
     and every tap landed on the view tabs underneath instead. */
  useLayoutEffect(() => {
    if (!open || !btn.current) { setAt(null); return; }
    const place = () => {
      /* in the screen's own measure, not the slid one (his keyboard readout — ui/kbscroll.ts fixedOrigin) */
      const r = btn.current.getBoundingClientRect(), o = fixedOrigin();
      const w = 200, pad = 6;
      setAt({
        left: Math.round(Math.max(pad, Math.min(r.left, innerWidth - w - pad))),
        top: Math.round(r.bottom - o.top + 5),
        /* the room below: the window's height is read from the visible top too (his readout: 684 → 517), so the old sum stands */
        maxHeight: Math.round(innerHeight - r.bottom - 5 - pad),
      });
    };
    place();
    addEventListener('resize', place);
    addEventListener('scroll', place, true);
    return () => { removeEventListener('resize', place); removeEventListener('scroll', place, true); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const away = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);
  useStands(panel, open, () => setOpen(false));
  return (
    <span className="menu" ref={ref}>
      <button className={'sm' + (icon ? ' icon' : '') + (open || active ? ' primary' : '')} id={id + 'MenuBtn'} title={title} ref={btn}
        aria-expanded={open} onClick={() => setOpen(o => !o)}>{icon ? label : <>{label} ▾</>}</button>
      {/* Closing on bubble, so the item's own handler has already run — the
          file pickers throw if anything awaits before them. */}
      {/* role="presentation": the panel is not a control — it only hears a press on one of its buttons go by, to close */}
      <div className={'menupanel' + (open ? ' on' : '')} id={id + 'MenuPanel'} role="presentation" ref={panel}
        style={at ? { left: at.left + 'px', top: at.top + 'px', maxHeight: at.maxHeight + 'px' } : undefined}
        onClick={e => { if (e.target.closest('button')) setOpen(false); }}>
        {children}
      </div>
    </span>
  );
}

/* Find one ball on a 210-event chart. On a phone the bar is one row that
   scrolls sideways, so the box hides behind a 🔍 button and opens as a
   full-width strip underneath — position:fixed and placed by hand for the same
   reason the menu panels are: an overflow container clips its own absolutely
   positioned children, so an absolute strip is drawn and then cut off at the
   41px header. */
/* One row of the predictions list: the code as the ball prints it, a dot in the
   event's type colour, and the event's name — the second and third are what
   tell ST-10 ACM from ST-11 when only the code was typed. */
function FindRow({ id, on, i, pick }) {
  const ev = core.byid[id] || {};
  const name = (core.infoFor(id) || {}).name || '';
  return (
    <li role="option" aria-selected={on} className={'findrow' + (on ? ' on' : '')} data-id={id}
      /* mousedown, not click, and preventDefault: a click would blur the box
         first and the list would be gone before the click landed. */
      onMouseDown={e => { e.preventDefault(); pick(i); }}>
      <span className={'fdot t-' + (ev.type || '')} />
      <b>{ev.label || id}</b>
      {name ? <span className="fname">{name}</span> : null}
    </li>
  );
}

/* Where Find is the strip under the bar rather than a box in it: the same width as tracker.css's
   `@media(max-width:1050px)` block that makes `.findpanel` the fixed strip (a phone, an iPad, a narrow window). */
const STRIP_Q = '(max-width:1050px)';
function isStripNow() {
  try { return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(STRIP_Q).matches; } catch (_) { return false; }
}
function useStrip() {
  const [on, setOn] = useState(isStripNow);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(STRIP_Q), hear = () => setOn(mq.matches);
    hear();
    if (mq.addEventListener) { mq.addEventListener('change', hear); return () => mq.removeEventListener('change', hear); }
    return undefined;
  }, []);
  return on;
}

function HeaderSearch() {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(null);
  /* The predictions under the box (owner, 9 Sep 26): every event the typed
     text matches, in the order Enter walks them, the ringed one lit. Shown
     while the box has focus and something to show; a pick closes it and drops
     focus (on a phone that is what puts the keyboard away so the ringed ball
     can be seen). Typing or clicking back in brings it back. */
  const [list, setList] = useState(false);
  const wrap = useRef(null), input = useRef(null), ul = useRef(null);
  const hitIds = core.searchHits;
  const showList = list && !!core.searchQ && hitIds.length > 0;
  useEffect(() => {
    if (!showList || !ul.current) return;
    const li = ul.current.querySelector('.findrow.on');
    if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest' });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- core.searchAt is a live module binding: when ↑ ↓ move the ring to another row, the newly ringed row is scrolled into view
  }, [showList, core.searchAt, hitIds]);
  /* A PICK PUTS FIND AWAY ON PURPOSE (owner D1791, 8 Nov 26): the strip used to close after a pick only by accident —
     the picked row was gone before the "tap outside" check ran, which then read the tap as outside (notes-marks.md §2).
     Where Find is the bar's own box (a desktop) `open` is not used, so this changes nothing there. */
  const pick = i => { core.searchGo(i); setList(false); if (input.current) input.current.blur(); setOpen(false); };
  /* FIND'S ✕ WHERE FIND IS THE STRIP (owner D1791): it empties the box and puts Find away — the keyboard down, the tabs
     back — as Escape does (line below), in one tap; its hover words say so. Where Find is the bar's own box (wider than
     1050, tracker.css) the ✕ is as it was: the box emptied and the keyboard kept in it. Pressed from the keyboard, the
     keys go back to 🔍, the button that opened the strip (the design guide §2); a tap leaves them nowhere, as Escape does. */
  const strip = useStrip();
  /* ESCAPE PUTS FIND AWAY (his D1935), the box empty or not, and it is the app's one list that says when (ui/sheetfocus.ts): the
     strip stands in it while it is up, and so does the list of matches, the bar's own box's too. Until 23 Dec 26 only the box heard the key,
     and with nothing typed the list gave the press to a window behind: that closed, and Find stayed (the read of that day, F4). The keys go
     back to the button that opened the strip. */
  const away = () => {
    core.clearSearch(); setList(false); setOpen(false);
    if (input.current) input.current.blur();
    if (isStripNow()) document.getElementById('hSearchBtn')?.focus({ preventScroll: true });
  };
  const panel = useRef(null);
  useStands(panel, open && strip, away);
  useStands(ul, showList, away);
  const clearX = e => {
    core.clearSearch();
    if (!isStripNow()) { if (input.current) input.current.focus(); return; }
    setList(false); setOpen(false);
    if (input.current) input.current.blur();
    const btn = document.getElementById('hSearchBtn');
    if (e && e.detail === 0 && btn) btn.focus({ preventScroll: true });
    else if (e && e.currentTarget && e.currentTarget.blur) e.currentTarget.blur();
  };
  useLayoutEffect(() => {
    if (!open) { setAt(null); return; }
    const place = () => {
      const h = document.querySelector('header');
      setAt({ top: Math.round(h ? h.getBoundingClientRect().bottom - fixedOrigin().top + 4 : 44) });
    };
    place();
    addEventListener('resize', place);
    addEventListener('scroll', place, true);
    return () => { removeEventListener('resize', place); removeEventListener('scroll', place, true); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const away = e => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);
  const hits = core.searchCount;
  const stat = !core.searchQ ? '' : (hits === 0 ? 'no match' : (hits === 1 ? '1 match' : `${core.searchAt + 1} of ${hits}`));
  return (
    <span className="findwrap" ref={wrap}>
      <button className="sm" id="hSearchBtn" title="Find an event on the chart"
        onClick={() => { setOpen(o => !o); setTimeout(() => input.current && input.current.focus(), 0); }} aria-label="Find an event"><SrchGlyph /></button>
      <span className={'findpanel' + (open ? ' on' : '')} id="hSearchPanel" ref={panel}
        style={at ? { top: at.top + 'px' } : undefined}>
        {/* one search box (owner D1127, 21 Oct 26): the app's line magnifier inside the box, as in every other search box */}
        <span className="findbox"><SrchGlyph />
        <input id="hSearch" ref={input} placeholder="Find event…" aria-label="Find event" value={core.searchQ}
          role="combobox" aria-autocomplete="list" aria-expanded={showList} aria-controls="hSearchList"
          autoComplete="off"
          /* held, Enter goes round the matches (ui/escape.ts) */
          data-enter-walks="find"
          onFocus={() => setList(true)} onBlur={() => setList(false)}
          onChange={e => { setList(true); core.runSearch(e.target.value, false); }}
          onKeyDown={e => {
            if (e.key === 'Enter' && !isComposing(e)) { e.preventDefault(); core.runSearch(core.searchQ, true); }
            if (e.key === 'ArrowDown') { e.preventDefault(); setList(true); core.searchStep(1); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setList(true); core.searchStep(-1); }
            /* words typed in the bar's own box, no list under them: the press is offered to the box */
            if (e.key === 'Escape') away();
          }} /></span>
        <button className="sm" id="hSearchClear" title={strip ? 'Clear the search and close Find' : 'Clear the search'} aria-label={strip ? 'Clear the search and close Find' : 'Clear the search'}
          onClick={clearX}>✕</button>
        <span className="findstat" id="hSearchStat">{stat}</span>
        {/* Always in the DOM, hidden by CSS (the menu panels' rule): the list
            is measured by the smoke suite while shut, and the ref has to
            exist for the keep-in-view scroll. */}
        <ul className={'findlist' + (showList ? ' on' : '')} id="hSearchList" role="listbox" ref={ul}>
          {showList ? hitIds.map((id, i) => <FindRow key={id} id={id} i={i} on={i === core.searchAt} pick={pick} />) : null}
        </ul>
      </span>
    </span>
  );
}

/* The save corner at the bar's far right — its words, then ✓ Save changes. A component of its own so the bar's function
   stays short (React Doctor, 31 Oct 26); the comments that say why it is drawn this way stay at its place in the bar. */
function SaveSlot() {
  /* Unsaved FLOW edits only. Until 9 Sep 26 this also watched the user's file
     (`fileDirty`), so a mark lit the button and pressing it opened a save-file
     dialog; the store is the record now, marks save themselves, and the File
     menu is import/export only. */
  const dirty = core.sylDirty;
  const words = core.saveWords();
  return (
    <span className="saveslot">
      {/* Green here while the orange button is showing would tell the user
          their work is both safe and at risk at once (the status reports
          the last write; the button, the flow edits still waiting). Keep
          the words, drop the green until nothing is outstanding. Errors
          stay red. */}
      {/* no words while the button shows — it says it (core.saveWords, [TRK-RETEST-NOTES] C14) */}
      <span id="saveStat" title={words.title} className={'savestat ' + words.cls} hidden={!words.text}>{words.text}</span>
      {dirty ? <button className="sm dirty" id="saveChanges" title="Save your changes to the syllabus — events, prerequisites and lines" onClick={core.saveChangesClick}>✓ Save changes ●</button> : null}
    </span>
  );
}

export default function Header() {
  /* the dropdown carries syllabus IDS (option value) and shows the label (§9) */
  const sylIds = core.ready ? core.orderedSylIds() : [];
  const sylValue = (core.plan && core.plan.sylId) || '';
  const sylOptions = (sylValue && !sylIds.includes(sylValue)) ? [...sylIds, sylValue] : sylIds;
  /* ONE BAR FOR EVERYONE (owner, 23 Sep 26 — D121: "admin and member should
     have the same access authority"). The File menu (Import, Export) was the
     admin's from 7 Sep 26 and was hidden from a member here; it is drawn for
     every login now. The one thing an admin alone changes is the flex settings
     (D1014) — their ⚙ is drawn for everyone too, read-only for a member. */

  /* THE CLOSED CREW BOX (D4960; a Fable's design, 1 Jan 27): an archived or deleted man's says "RECON" in grey, its open list
     "RECON · archived", as a phone's own list cannot be counted on to show grey. A closed native box says only its option's own
     words, so there are two, for everybody: the real one, pressed and opened, and over it one of the callsigns alone, which is
     what is seen and what gives the width; it takes no press and no Tab. So his box differs from any other's by its grey alone.
     Its key is the names: Chrome does not measure such a box again as a name in it changes. */
  const gone = core.goneWord(core.active), names = core.roster.map(r => core.nameOf(r.id));
  return (
    <header>
      <div>
        <h1 id="courseTitle">{core.courseName(core.course) || ''} PROGRESS TRACKER</h1>
        <div className="sub sub-strap">Multi-student · single platform · <span id="evCount">{core.SYL.length} events</span></div>
      </div>
      <div className="controls">
        {/* Crew leads the bar: it is the control that gets changed first every
            session. On the phone the title block is display:none, so being the
            first child of .controls is what puts it far left there too — no
            separate phone rule. It stays INSIDE .controls because the header
            checks scope to "header .controls" and a sibling would silently
            drop out of them. */}
        {/* eslint-disable-next-line react-doctor/html-label-has-single-control -- the second box is only what is seen: inert, no press, no Tab; the label's own is the first, the real one */}
        <label className="sub"><span className="lbltx">Crew</span>{' '}
          <span className={'crewbox' + (gone ? ' gone' : '')}>
            <select id="activeSel" value={core.active || ''} onChange={e => core.setActive(e.target.value)}>
              {core.roster.map(r => <option key={r.id} value={r.id}>{core.fullName(r.id)}</option>)}
            </select>
            <select key={JSON.stringify(names)} className="crewshow" aria-hidden="true" tabIndex={-1} inert value={core.active || ''} onChange={() => {}}>
              {core.roster.map((r, i) => <option key={r.id} value={r.id}>{names[i]}</option>)}
            </select>
          </span>
        </label>
        {/* Course: pick from the dropdown; the ✎ pencil beside it holds add /
            rename / reorder / delete (owner, 9 Sep 26 — the wide "Course ▾"
            menu became an edit icon that sits right after its dropdown). */}
        <label className="sub"><span className="lbltx">Course</span>{' '}
          <select id="courseSel" value={core.course || ''} onChange={e => core.switchCourse(e.target.value)}>
            {core.COURSES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <Menu id="course" label={<PenGlyph />} icon title="Edit courses — add, rename, reorder or delete">
          <button className="sm" id="addCourse" onClick={core.addCourse}>+ Add course</button>
          <button className="sm" id="renCourse" title="Rename the current course" onClick={core.renCourse}><PenGlyph /> Rename course</button>
          <button className="sm" id="ordCourse" title="Change the order courses appear in the dropdown" onClick={core.openOrdCourse}><ReorderGlyph /> Reorder courses</button>
          <div className="msep" />
          <button className="sm" id="delCourse" title="Delete the current course" onClick={core.delCourse}><TrashGlyph /> Delete course</button>
        </Menu>

        {/* Syllabus: pick from the dropdown; the ✎ pencil beside it now ALSO
            holds "Edit chart layout" — the old standalone Edit button, folded
            in as a menu item (owner, 9 Sep 26: "fuse it into the syllabus edit
            icon"). The pencil LIGHTS (active) while the chart is in edit mode,
            and the top item reads "Done editing" so there is always a way out
            even though the toolbar below the bar also shows it. */}
        <label className="sub"><span className="lbltx">Syllabus</span>{' '}
          <select id="sylSel" value={sylValue} onChange={e => core.switchSyllabus(e.target.value)}>
            {sylOptions.map(id => <option key={id} value={id}>{core.sylName(id) + (core.sylHasOwnDef(id) ? ' ✎' : '')}</option>)}
          </select>
        </label>
        <Menu id="syl" label={<PenGlyph />} icon active={core.arrangeMode} title="Edit the syllabus — chart layout, duplicate, rename, reorder or delete">
          <button className="sm" id="arrangeBtn" title="Draw and move events, prerequisites and lines on the chart" onClick={core.toggleArrange}>{core.arrangeMode ? '✓ Done editing chart' : <><PenGlyph /> Edit chart layout</>}</button>
          <div className="msep" />
          {/* The words say what the two do since 13 Sep 26 ("keep charts, reset
              marks"): a duplicate is the flow and layout with NO students, and
              + Add syllabus is an empty sheet. They had promised marks and "the
              current structure" ([HUMAN-RETEST] F2/F3, 23 Sep 26). */}
          <button className="sm" id="dupSyl" title="Make a copy of the current syllabus — the same events, lines and layout — with no students or marks" onClick={core.dupSyl}><CopyGlyph /> Duplicate syllabus</button>
          <button className="sm" id="addSyl" title="Create a new, empty syllabus — no events, no marks — to draw from scratch" onClick={core.addSyl}>+ Add syllabus</button>
          <button className="sm" id="renSyl" title="Rename the current syllabus (built-ins included)" onClick={core.renSyl}><PenGlyph /> Rename syllabus</button>
          <button className="sm" id="ordSyl" title="Change the order syllabi appear in the dropdown" onClick={core.openOrd}><ReorderGlyph /> Reorder syllabi</button>
          <div className="msep" />
          <button className="sm" id="delSyl" title="Delete the current syllabus, built-in or custom. Deleted built-ins can be restored from Reorder." onClick={core.delSyl}><TrashGlyph /> Delete syllabus</button>
        </Menu>

        {/* Info mode (was "Details mode"): a compact ⓘ icon now, sitting right
            after the syllabus pencil (owner, 9 Sep 26 — "change it to i icon").
            Turn it on and hovering an event (tapping on a phone) pops its
            title, type, crew & prerequisites; marking is off while it is on. */}
        <button className={'sm icon' + (core.showDetails ? ' primary' : '')} id="detailsBtn" aria-pressed={!!core.showDetails} title="Show each event's title, type, crew & prerequisites on hover (tap on a phone) — marking is off while this is on" onClick={core.toggleDetails}><InfoGlyph /></button>

        {/* ↶ Undo / ↷ Redo are not on this bar: [UNDO-TOPBAR] (owner D347 / D349 (2), 28 Sep 26) draws them in the app's
            TOP BAR, in Edit Schedule's place and look, still undoing the Tracker's own changes (undo-bridge.js), with the
            ids #trUndoBtn / #trRedoBtn. The pair this bar drew for the standalone Tracker went with
            [TRK-STANDALONE-LEFTOVERS] (D1538 — the Tracker is never exported again; 5 Nov 26). */}

        {/* Show All moved to the right of the syllabus group (owner, 9 Sep 26).
            On a phone the button is hidden: the Show All tab under the bar is
            already there. */}
        <button className="sm" id="showAllBtn" title="Show name, crew & prerequisites for every event" onClick={core.openShowAll}><ListGlyph /> Show All</button>

        {/* Legend sits beside Show All (owner D1018, 18 Oct 26, the picture 02-topbar-proposed): the colour strip that
            sat under the bar on a desktop moved into its pop-out (D1007), so a phone has a legend too — there, with
            Show All hidden, it follows ⓘ. */}
        <Legend />

        {/* Two one-way moves between the store and a file, nothing that binds
            a file (owner, 9 Sep 26): Import a file — a chart drawn up
            elsewhere, or a whole export back in (it asks before students &
            marks); Export a copy — the backup before the database move, or a
            handover. One Import, not an Import + a Restore (owner, same day:
            "is it possible to just have 1 button?"). */}
        <Menu id="file" label={<><UploadGlyph /> File</>} title="Bring a file in, or export a copy">
          <button className="sm" id="importFileBtn" title="Bring flow charts in from a file — and, if it holds them, students & marks (it asks first)" onClick={core.importClick}><UploadGlyph /> Import…</button>
          <button className="sm" id="exportBtn" title="Save a copy of the Tracker's data to a file — a backup, or a chart to hand over" onClick={core.openCopy}><DownloadGlyph /> Export…</button>
        </Menu>

        {/* Find event moved to the far right of the choose/act group (owner,
            9 Sep 26). On a phone it is a 🔍 that opens a full-width strip. */}
        <HeaderSearch />

        {/* The flex settings' ⚙ (owner D1014, D1018, 18 Oct 26 — the picture 02-topbar-proposed): after Find event, before
            the bar's own Hide; for everyone — an admin changes them, a member sees them read-only. */}
        <ChartNet at={core.getVersion()} win="flexWinOpen"><FlexSettings /></ChartNet>

        {/* Hide the whole bar to give the chart the column (owner phone ask,
            9 Sep 26). It sits at the END of the choose/act group, LEFT of the
            spacer — everything you choose or do stays left of the save corner
            (owner, 9 Sep 26), and hiding the bar is a thing you do. The way back
            is the slim strip App draws in the bar's place, so the bar is never
            hidden without one — the way a hidden wave keeps its "N hidden" line. */}
        <button className="sm icon barhide" id="barHideBtn" title="Hide this bar to make more room for the chart" onClick={core.toggleBar}><UpGlyph /></button>

        {/* The spacer now falls between the search and the save corner, so Save
            changes sits alone at the far right. A real element rather than
            margin-left:auto: with a wrapping bar an auto margin applies per
            flex line, so the corner's alignment would depend on where the bar
            wrapped (the phone adds the auto margin deliberately, in CSS). */}
        <span className="hspacer" />

        {/* Save changes shows only when there is something to lose — marks,
            dates, students, event details and a moved ball write themselves to
            storage; structure edits (events, prerequisites, lines, fonts) do
            not. The slot keeps its width whether the button is there or
            not: a header that grows on the first edit shifts the whole chart down
            and slides everything out from under the pointer mid-drag. */}
        {/* The status comes FIRST and Save LAST, so ✓ Save changes is the far-
            right item of the bar (R96 desktop; R97 the owner's phone ask, 9 Sep
            26) — with the words after it, a phone put a cut-off "● unsave…" in
            that spot. The slot is ONE fixed width on a desktop, button or no
            button: the words shorten (…, the whole of them on hover) to make
            room, so the first edit can no longer push Save onto a second row and
            slide the chart down under the pointer at a laptop width
            ([HUMAN-RETEST] w3-F5, w3-F6). */}
        <SaveSlot />
      </div>
    </header>
  );
}
