import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as core from './app/core.js';
import Header from './components/Header.jsx';
import Who from './components/Who.jsx';
import { InfoGlyph, ListGlyph, MapGlyph, DownGlyph, UploadGlyph } from './components/Glyphs.jsx';
import ArrangeTools from './components/ArrangeTools.jsx';
import SidePanel from './components/SidePanel.jsx';
import Pop from './components/Pop.jsx';
import ShowAllPanel from './components/ShowAllPanel.jsx';
import ChartNet from './components/ChartNet.jsx';
import { EditModal, InfoModal, OrdModal, CopyModal, DlgModal } from './components/Modals.jsx';
import { SideZoomCtl, FlowZoomCtl } from './components/ZoomControls.jsx';
import { useTrkWindow } from './components/useTrkWindow.js';

/* The Tracker's own page section — the element the standalone app called
   #root. Inside Raptor it is `#page-tracker`, which the Shell mounts this
   component into; the resizable side width lives on it now instead of
   <html> (the `--sideW` variable on <html> would have been shadowed by the
   scoped stylesheet), and the layout column + the phone tab classes live on
   `.tr-root` below, so nothing this tab does can reach the other tabs. */
export const PAGE_ID = 'page-tracker';
const pageEl = () => document.getElementById(PAGE_ID);

function Board() {
  /* The flow chart is rendered imperatively into this container by the core
     engine (renderBoard), exactly as in the original app. */
  useTrkWindow('board');   // a thing half made on it: Escape's, in its turn
  return (
    // eslint-disable-next-line react-doctor/no-noninteractive-tabindex -- the chart is the one Tab stop the arrow keys drive (owner D980); the engine listens for its keys on this box
    <div className="board" id="board" tabIndex={0} />
  );
}

function Resizer() {
  const ref = useRef(null);
  useEffect(() => {
    const rz = ref.current; if (!rz) return;
    let dr = null;
    /* Read and written on the page section, not <html>: the stylesheet's
       `--sideW:350px` default now sits on #page-tracker (it was :root), and a
       value set any higher up the tree would lose to it. */
    const down = e => { const el = pageEl(); dr = { x: e.clientX, w: parseInt(el && getComputedStyle(el).getPropertyValue('--sideW')) || 350 }; try { rz.setPointerCapture(e.pointerId); } catch (_) {} };
    const move = e => { if (!dr) return; let w = dr.w - (e.clientX - dr.x); w = Math.max(240, Math.min(680, w)); const el = pageEl(); if (el) el.style.setProperty('--sideW', w + 'px'); };
    const end = () => { dr = null; };
    rz.addEventListener('pointerdown', down);
    rz.addEventListener('pointermove', move);
    rz.addEventListener('pointerup', end); rz.addEventListener('pointercancel', end);
    return () => { rz.removeEventListener('pointerdown', down); rz.removeEventListener('pointermove', move); rz.removeEventListener('pointerup', end); rz.removeEventListener('pointercancel', end); };
  }, []);
  return <div className="resizer" id="resizer" ref={ref} />;
}

function ViewTabs({ tab, setTab }) {
  return (
    /* One joined box, as the Inputs / SANS / Medical tabs are (owner D1132, 21 Oct 26): the three sit in one bordered
       box (`.vt-seg`), the picked one ringed in the accent; their marks are the app's line icons, never the 🗺 emoji. */
    <div className="viewtabs" id="viewtabs">
      <div className="vt-seg">
        <button data-view="flow" className={tab === 'flow' ? 'active' : ''} onClick={() => setTab('flow')}><MapGlyph /> Flow chart</button>
        <button data-view="info" className={tab === 'info' ? 'active' : ''} onClick={() => setTab('info')}><InfoGlyph /> Info</button>
        <button id="showAllTab" onClick={core.openShowAll}><ListGlyph /> Show All</button>
      </div>
    </div>
  );
}

/* `active` is whether the Tracker tab is the one on screen. The section stays
   mounted once visited (Shell.tsx — the flow board is drawn imperatively once
   by core.init and would come back empty on a remount), so the document-level
   listeners below must switch OFF while another tab is up: Escape on the Edit
   Schedule must not close a Tracker pop-up, and Delete in a Raptor text box
   must never reach the chart editor. */
export default function App({ active = true, locked = false }) {
  useSyncExternalStore(core.subscribe, core.getVersion);
  const [tab, setTab] = useState('flow');
  const [sideZoom, setSideZoom] = useState(1);

  /* KICKOFF: first mount boots the engine once (guarded against a second run).
     If the boot FAILS the course-id upgrade it sets core.bootError and never
     sets core.ready (fail-closed, review CSID-04/R2-03): the render below shows a
     reload panel with no board and no writers. */
  useEffect(() => { if (!core.ready && !core.bootError) core.init(); }, []);
  /* DRAW when ready: a mount-only effect would not re-run when `ready` flips
     from the async boot (review CSID-R2-03), so key this on core.ready. It draws
     the imperative board once #board has mounted (the same render that sees
     ready renders the board div), and it also covers the LOGOUT→LOGIN remount
     where the engine's state is intact and ready is already true on mount (the
     7 Sep 26 "no chart after re-login" case). */
  /* ...and LANDS it, as a pick does ([TRK-REMOUNT-LANDING], 17 Oct 26): the same person signing out and in again came
     back to the chart's top corner, because this redraw never asked where to land (core.landChart) */
  /* (his D2395: a move to another squadron takes `ready` down and up again, so this also draws the squadron just read;
     landed now if the tab is on screen, and when it is next shown if it is not — core.landIfOwed. `active` is read as it
     stands when `ready` turns: a tab shown later is the effect below) */
  // eslint-disable-next-line react-hooks/exhaustive-deps -- core.ready is a live module binding the async boot flips from false to true; it is the trigger that draws the board once
  useEffect(() => { if (core.ready && !core.bootError && !core.resumeForPerson()) { core.renderBoard(); core.notify(); if (!core.landIfOwed(active)) core.landChart(); } }, [core.ready]);
  /* ...and when the FIRST course arrives on a Tracker that had none ([DB-READINESS] group A, phase 5 — D463): the board's
     box mounts only with it, empty, so it is drawn once it is there */
  const hasCourse = core.COURSES.length > 0;
  useEffect(() => { if (core.ready && !core.bootError && hasCourse) { core.renderBoard(); core.notify(); } }, [hasCourse]);
  /* ...and every time the tab is shown again: the person signed in may have changed
     while it sat hidden (D376 — each person reopens on their own course and student) */
  useEffect(() => { if (active && core.ready && !core.bootError) { core.resumeForPerson(); core.landIfOwed(true); } }, [active]);

  /* Which tab is showing is React state, but the search has to reach it: on the
     Info tab the board is display:none, so scrolling to a found event would be
     measuring a hidden element and would land nowhere. */
  useEffect(() => { core.setTabSink(setTab); return () => core.setTabSink(null); }, []);
  /* …and the guard rail reads it too: a window of the Info panel sits behind the Flow chart tab on the phone layout
     (core.js TRK_WINDOWS, `behind: 'info'`) */
  useEffect(() => { core.setTabShown(tab); }, [tab]);

  /* The details bubble belongs to the chart that raised it: gone when the
     phone switches to its other half, and when the Tracker tab leaves the
     screen. Back on the Flow half, the chart re-fits to the width it now has
     ([HUMAN-RETEST] w3-F1, w3-F2). */
  useEffect(() => { core.hideDetailBubble(); if (tab === 'flow') core.refitAfterShow(); }, [tab]);
  useEffect(() => { if (!active) core.hideDetailBubble(); }, [active]);

  useEffect(() => {
    /* no document handlers until the boot has succeeded (review CSID-R2-03) —
       nothing to drive while the fail-closed panel or the loading state is up */
    if (!active || !core.ready || core.bootError) return;
    /* The readout's keys must never edit the chart behind it (chat 481, 20 Dec 26). */
    const shortcut = e => {
      if (e.target.closest?.('#timingRoot')) return;
      core.handleDeleteKey(e);
      core.handleUndoKey(e);
    };
    const clickAway = e => {
      if (!core.pop || e.target.closest('#pop') || e.target.closest('.ball')) return;
      /* While the chart slides for the marking window it takes no press (Pop.jsx, D1790), so a press on it lands on the
         box behind the chart — not a press outside the window: the second click of a double-click on the event closed
         the window it was opening (8 Nov 26, the Tracker smoke's pin). A press anywhere else still closes it. */
      if (core.popSliding) {
        const b = document.getElementById('board')?.getBoundingClientRect();
        if (b && e.clientX >= b.left && e.clientX < b.right && e.clientY >= b.top && e.clientY < b.bottom) return;
      }
      core.closePop();
    };
    const unload = e => { if (core.sylDirty) { e.preventDefault(); e.returnValue = ''; } };
    /* LOCKED — the Tracker page covered in the member view while it holds his unsaved edits (Raptor's TrackerPage.tsx; his
       D2395, D2318): hidden, so no key reaches the chart (Delete, Undo, Escape) and no press outside closes a pop-up; the
       warning before leaving the page with unsaved edits stays, since those edits are kept */
    const keys = !locked;
    if (keys) {
      document.addEventListener('keydown', shortcut);
      document.addEventListener('click', clickAway);
    }
    window.addEventListener('beforeunload', unload);
    return () => {
      if (keys) {
        document.removeEventListener('keydown', shortcut);
        document.removeEventListener('click', clickAway);
      }
      window.removeEventListener('beforeunload', unload);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- core.ready is a live module binding that changes when the boot ends; the page's key and click handlers must bind then
  }, [active, locked, core.ready]);

  /* The phone's Flow / Info switch (was a class on <body>) rides the .tr-root
     div's className — never the page section above it. The section's className
     belongs to Raptor's Shell, which rewrites it whenever its value changes —
     "page on" ↔ "page doze" on every tab switch away and back — wiping anything
     toggled onto it by hand: on the owner's iPhone that showed the chart AND
     the side panel stacked (7 Sep 26). React owns this div, so the class
     survives. */
  /* FAIL-CLOSED BOOT (review CSID-04/R2-03): all hooks above run every render
     (rules of hooks), so these gates come after them. bootError → a plain
     reload panel, no board, no writers; not-yet-ready → a light placeholder. */
  if (core.bootError)
    return (
      <div className="tr-root" style={{ padding: 24, maxWidth: 520, margin: '10vh auto', textAlign: 'center', lineHeight: 1.5 }}>
        <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Couldn’t finish upgrading your Tracker data</div>
        <div style={{ fontSize: 13, opacity: 0.85 }}>{core.bootError}</div>
      </div>
    );
  if (!core.ready)
    return (
      <div className="tr-root" style={{ padding: 24, textAlign: 'center', opacity: 0.7 }}>Loading…</div>
    );
  /* NO COURSE YET ([DB-READINESS] group A, phase 5 — owner D463: an empty real database starts the Tracker with no
     course; the first person to open it adds one). There is no chart to draw and nobody to mark, so the screen says so
     and offers the two ways in: add a course (the same prompt the Course menu's + uses), or bring charts and students
     in from a file (the File menu's Import — his own route to the database, D120). The dialog box rides along, for the
     questions both ask. */
  if (!hasCourse)
    return (
      <div className="tr-root">
        <div className="nocourse" data-testid="trk-nocourse" role="status">
          <h2>No course yet</h2>
          <p>Add the first course, or bring charts and students in from a file.</p>
          <div className="nocourse-acts">
            <button className="primary" data-testid="trk-first-course" onClick={core.addCourse}>+ Add a course</button>
            <button data-testid="trk-first-import" onClick={core.importClick}><UploadGlyph /> Import a file…</button>
          </div>
        </div>
        <ChartNet at={core.getVersion()} win="dlg"><DlgModal /></ChartNet>
      </div>
    );
  return (
    <div className={'tr-root tab-' + tab + (core.resuming ? ' resuming' : '') + (core.arrangeMode ? ' arranging' : '')}>
      {/* While it reloads the next person's course and student, the last person's
          chart and panel are hidden, never shown to him (D376) */}
      {core.resuming ? <div className="resumenote" role="status">Loading…</div> : null}
      {/* The bar hides on demand to hand the chart the whole column (owner
          phone ask, 9 Sep 26). When it is hidden the Header is not rendered at
          all — a display:none header would still cost nothing but keep its
          menus/search mounted, and there is no reason to — and a slim strip
          stands in as the one way back: it names the crew you are on so hiding
          the bar never loses track of who you are viewing, and the whole strip
          is the button that brings the bar back. Works on a desktop too, where
          the Flow/Info tabs are not drawn and this is the only handle. */}
      {core.barHidden
        ? <button className="barpeek" id="barShowBtn" title="Show the bar" onClick={core.toggleBar}>
            <span className="barpeek-chev" aria-hidden="true"><DownGlyph /></span>
            <span className="barpeek-who"><Who id={core.active} /></span>
            <span className="barpeek-lbl">Show bar</span>
          </button>
        : <Header />}
      <ArrangeTools />
      {/* Zero-height wrapper: the hint FLOATS over the legend/board instead of
          occupying flow space. Its height changes with every tool switch and
          1.8s flash message; in flow that shoved the chart up and down under
          the pointer mid-draw, so lines connected to the wrong place. */}
      {/* Details mode silently rebinds every ball's click away from grading, so
          without this the chart just stops responding to marking with no cause
          on screen — and on a phone the button that did it is off the edge of
          the header. Arrange wins when both are on: its own click tools take
          the ball first. */}
      {/* The wrapper is exactly one line tall while editing — never the hint's
          own height, which changes with the text. So the board still does not
          move when the tool changes, but the line the hint occupies is real
          space: with the wrapper at 0px it lay over the colour legend on a
          desktop and over the Flow chart / Info / Show All tabs on a phone,
          hiding all three for as long as edit mode was on. A hint long enough
          to wrap spills below that line, over the legend, for as long as that
          tool is selected — the rare case, not the resting state. */}
      {/* A FLASH shows outside edit mode too: messages written for everyone —
          "“X” is marked N.A., so it cannot be failed.", the empty-sheet guidance
          after + Add syllabus, "No students on this chart yet" — went to this
          line while it was display:none, so nobody ever saw them ([HUMAN-RETEST],
          23 Sep 26 — Fable #8). Only the LINE shows; the wrapper keeps its
          one-line reservation for edit mode alone, so a 1.8 s flash floats over
          the legend (and, pointer-events none, never takes a tap) instead of
          pushing the chart down and back up. */}
      <div className={'arrhintwrap' + (core.arrangeMode ? ' on' : '')}>
        <div className={'arrhint' + ((core.arrangeMode || core.hintFlash) ? ' on' : '')} id="arrhint">{core.hintFlash || core.hintBase}</div>
      </div>
      {/* In normal flow, not floating: its text never changes while it is up,
          so there is nothing for the chart to jump about, and on a phone it
          covered the view tabs. */}
      {!core.arrangeMode && core.showDetails
        ? <div className="arrhint on inflow" id="detailsHint">
            Details mode — click an event for its brief. <b>Marking is off.</b>
            <button className="hintoff" id="detailsHintOff" onClick={core.toggleDetails}>Turn off</button>
          </div>
        : null}
      {/* The colour strip that stood here on a desktop moved into the bar's Legend pop-out (owner D1018, 18 Oct 26). */}
      <ViewTabs tab={tab} setTab={setTab} />
      {/* Each zoom control is docked at the foot of its own column rather than
          floating over it. Floating, the panel control landed on the Plannable
          now card at the default 1440x900 and clipped the first chip to
          "ACG-0"; end padding only let you scroll a card out from under it,
          because a fixed control always covers whatever is beneath it. Docked,
          it occupies real space and can never cover anything. The columns are
          the grid children now, so the phone's show/hide rules target them. */}
      <div className="layout" id="layout">
        <div className="boardcol">
          <Board />
          <FlowZoomCtl />
        </div>
        <Resizer />
        <div className="sidecol">
          <ChartNet at={core.getVersion()}><SidePanel zoom={sideZoom} /></ChartNet>
          <SideZoomCtl zoom={sideZoom} setZoom={setSideZoom} />
        </div>
      </div>
      {/* a net each, so one that cannot be drawn does not take the others */}
      <ChartNet at={core.getVersion()} win="pop"><Pop /></ChartNet>
      <ChartNet at={core.getVersion()} win="showAllOpen"><ShowAllPanel /></ChartNet>
      <ChartNet at={core.getVersion()} win="infoId"><InfoModal /></ChartNet>
      <ChartNet at={core.getVersion()} win="ordMode"><OrdModal /></ChartNet>
      <ChartNet at={core.getVersion()} win="copyOpen"><CopyModal /></ChartNet>
      <ChartNet at={core.getVersion()} win="editId"><EditModal /></ChartNet>
      <ChartNet at={core.getVersion()} win="dlg"><DlgModal /></ChartNet>
    </div>
  );
}
