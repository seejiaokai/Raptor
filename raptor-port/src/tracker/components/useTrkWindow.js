import * as core from '../app/core.js';
import { useStands } from '../../ui/sheetfocus';

/* A WINDOW, LIST OR QUESTION OF THE TRACKER JOINS THE APP'S ONE LIST WHERE IT IS DRAWN (ui/sheetfocus.ts; his D2112): the component that
   draws it calls this first, with its box's id. The engine keeps each as a flag of its own, so what is up and how it closes are read
   here by that id: the same function its own Close calls. Until 22 Dec 26 the engine held a ladder of them in a fixed order, heard after
   everything else on the page: a window of Raptor's opened before the Tracker's question took the question's Escape, and the ladder's
   order was not the order he opened them in.
   A window drawn without this call fails the first test that opens it (testing/escape-checker.ts). What of the page is hidden (the half a
   narrow screen does not show, the member view's cover) the engine says once, for all of them (app/core.js hidesPart).
   A form's `close` here is its way out that asks (core.leaveForm); a plain close would drop what he typed. */
/* `up`: a new value is a new opening (another event's details, the next question), so it says which one is up, never the engine's record
   of it, which is made again at every tick in the window */
const WINDOWS = {
  arrTools: { up: () => core.toolsOpen, close: () => core.setToolsOpen(false) },
  lullCopy: { up: () => !!core.lullCopy, close: () => core.closeLullCopy() },
  lullCal: { up: () => !!core.lullPick, close: () => core.closeLullPicker() },
  copyModal: { up: () => core.copyOpen, close: () => core.leaveForm('copyOpen') },
  infoModal: { up: () => core.infoId, close: () => core.leaveForm('infoId') },
  failLog: { up: () => !!core.failLog, close: () => core.closeFailLog() },
  downLog: { up: () => !!core.downLog, close: () => core.closeDownLog() },
  pop: { up: () => core.pop && core.pop.id, close: () => core.closePop() },
  showAllPanel: { up: () => core.showAllOpen, close: () => core.leaveForm('showAllOpen', document.getElementById('saClose')) },
  ordModal: { up: () => core.ordMode, close: () => core.closeOrd() },
  editModal: { up: () => core.editId, close: () => core.leaveForm('editId') },
  sylModal: { up: () => core.sylModalOpen, close: () => core.closeModal() },
  /* a question answers "no", and keeps Tab: from outside it too, which its own hold never heard (Modals.jsx trapTab) */
  dlgModal: { up: () => core.dlg, close: () => core.dlgClose(core.dlg && core.dlg.input ? null : false), more: { holds: true } },
  /* A THING HALF MADE ON THE CHART (a line, a Connect, a Merge): a mark of the page, not a window. Escape lets it go, in its turn: what opened
     over the chart since goes first. The engine lets it go in many ways and does not always draw again, so it is asked at the press */
  board: { up: () => core.halfMade(), close: () => core.endHalfMade(), more: { inPlace: true, shown: () => !!core.halfMade() } },
};

export function useTrkWindow(id) {
  const w = WINDOWS[id];
  useStands(() => document.getElementById(id), w.up(), w.close, w.more);
}
