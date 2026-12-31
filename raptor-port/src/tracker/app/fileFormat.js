/* One JSON file holding the user's syllabus work. Deliberately free of browser
   APIs and of core.js, so it can be imported and checked in plain Node.

   Shapes (fixed here so every caller agrees):
     charts   = { order: string[], syllabi: {name: event[]},
                  layouts: {name: object},
                  eventInfoBySyl: {sylId: {eventId: object}} }
                (D126, 23 Sep 26: each chart's OWN typed details, keyed by the
                chart; a file written before it carries `eventInfo: object`,
                one table for every chart, which import still reads)
                + `flex: { on, from: number[6] }` on a backup of EVERY chart
                (D1006, 18 Oct 26 — the Tracker's flex settings; a file written
                before it has none and imports unchanged)
     students = { courses: string[],
                  byCourse: {course: {plan: object, lulls: object, pace: object,
                    bySyllabus: {syl: {
                    roster: string[] | {id, name, pid?}[],
                    marks: {id: object}, dates: {id: object} }}}} }
                (stable ids, 10 Sep 26: a roster is EITHER the legacy string
                list, keyed by name, OR entries {id, name, pid?}, and then
                marks/dates/lulls/pace are keyed by the entry id — never a
                mix on one roster. A later step converts a legacy file's
                names to ids on import; this format only reads both.)

     links    = { course: { studentName: personId } }   (9 Sep 26 — the
                student's link to Raptor's person record; LEGACY ONLY since
                10 Sep 26 — a file this app writes now carries ids on the
                roster instead, so `links` is read for an older file but
                never written)

   Nested objects rather than joined key strings on purpose: course and
   syllabus names are free text and may contain any separator character —
   EXCEPT a colon, since 9 Sep 26 (see noColon below). A student NAME is no
   longer a storage key (stable ids, 10 Sep 26) — it is a label carried on
   the roster entry — so it may contain anything, including a colon; only
   the entry's id is a key, and ids are minted by the app, never typed.

   See docs/superpowers/specs/2026-08-07-syllabus-file-design.md,
   docs/superpowers/specs/2026-09-09-schema-hardening-design.md and
   docs/superpowers/sdd/2026-09-10-stable-ids/ */
import { isCourseId, isCourseEntry, isReservedCourseName } from './courseIds.js'
import { isSylId, isSylEntry, isBuiltinSylId, builtinSylById } from './sylIds.js'
import { isDetailsTable } from './eventDetails.js'

export const FILE_FORMAT = 'ocu-tracker';
/* v3 ([TRK-CSID] 1B-ii): syllabus IDENTITY joins course and student ids. Charts
   (syllabi/layouts/order) and each course's bySyllabus may be keyed by syllabus
   NAME (v1/v2) OR by syllabus ID (v3) — never a mix — and a v3 file carries a
   `sylcat` ({id,name,base?,userNamed?}[]) giving each id its label, in the charts
   block AND (identity-only) in the students block so a student-only export still
   labels every id. A later step upgrades a name-keyed file and reconciles ids on
   import; this format reads both shapes. v2 kept course ids; v3 adds syllabus
   ids. An older build reading a v3 file refuses it (version > FILE_VERSION). */
export const FILE_VERSION = 3;

/* an identity catalogue { id, name, base?, userNamed? }[] — a v3 file's sylcat.
   Every id must match the grammar; an sb… id must be one this app ships and its
   base is the app's, not the file's (checked again in core); no id or name
   twice. Named errors, before a key is written. */
function checkSylcat(cat, where) {
  if (cat == null) return;
  if (!Array.isArray(cat)) throw new Error('The syllabus list in the ' + where + ' of that file is damaged, so it has not been opened.');
  const ids = new Set(), names = new Set();
  for (const e of cat) {
    if (!isSylEntry(e)) throw new Error('A syllabus in the ' + where + ' of that file has no id or name, so it has not been opened.');
    if (!isSylId(e.id)) throw new Error('A syllabus in that file has an invalid id (' + e.id + '), so it has not been opened.');
    if (isBuiltinSylId(e.id) && !builtinSylById(e.id)) throw new Error('That file names a built-in syllabus (' + e.id + ') this app does not ship, so it has not been opened.');
    if (ids.has(e.id)) throw new Error('That file lists syllabus id ' + e.id + ' twice, so it has not been opened.');
    if (names.has(e.name)) throw new Error('That file lists the syllabus label “' + e.name + '” twice, so it has not been opened.');
    ids.add(e.id); names.add(e.name);
  }
}

/* THE FLEX SETTINGS' SIX "FROM" DAYS (owner D1006, D1018 — 18 Oct 26): what is wrong with them, in the words the
   settings window shows, or null — six whole numbers, each at least 1 (a "Current" band of no days would never show),
   each above the one before (so every band has at least one day). The one body: core.js's window and its setter ask
   here too, so a file can never carry a setting the window would refuse. */
export function flexFromProblem(from) {
  if (!Array.isArray(from) || from.length !== 6) return 'Give all six From days.';
  for (const v of from) if (typeof v !== 'number' || !Number.isInteger(v) || v < 1) return 'Each From day is a whole number, 1 or more.';
  for (let i = 1; i < from.length; i++) if (from[i] <= from[i - 1]) return 'Each From day must be later than the one above it.';
  return null;
}

/* `version` defaults to the current FILE_VERSION; a caller (a test building a
   genuine older-format file) may stamp an earlier one so the reader treats its
   syllabus keys as NAMES, not ids (the id/name provenance is the version). */
export function buildFile({ charts = null, students = null, links = null, savedAt, version = FILE_VERSION }) {
  const out = {
    format: FILE_FORMAT,
    version,
    savedAt: savedAt || null,
    contains: { charts: !!charts, students: !!students, links: !!links },
  };
  if (charts) out.charts = charts;
  if (students) out.students = students;
  if (links) out.links = links;
  return out;
}

/* Checking the SHAPE, not just the label. The envelope test below says a file
   came from this app; it says nothing about what is inside. A file that says
   ocu-tracker but holds, say, a roster that is not a list gets written to
   storage before anything notices, and from then on the app opens to a blank
   page on every load with no button left to press — recoverable only by
   clearing the browser's data, which is not a thing a user can be asked to do.
   So every block is checked here, before a single key is written.
   Errors name the part that is wrong, because "that file is broken" leaves
   nobody any wiser. */
const isPlainObject = v => !!v && typeof v === 'object' && !Array.isArray(v);

/* A course, syllabus or student name is a SEGMENT of the storage key the app
   files the record under ('v3:' + course + ':' + syllabus + ':m:' + student),
   so a colon inside one makes the key read as a different record: marks filed
   under "A:B" on syllabus "x" are the same key as course "A" on syllabus "B:x".
   The app refuses the character at every typing point (core.js); a file that
   carries one — written elsewhere, or by an older build — is refused here,
   naming the part, before a single key is written. A chart's name is checked
   too: it becomes a syllabus name the moment it is imported. */
function noColon(part, name, where) {
  if (typeof name === 'string' && name.includes(':'))
    throw new Error('The ' + part + ' name “' + name + '”' + (where || '') + ' in that file contains a colon (:), which the app cannot file, so it has not been opened.');
}

function checkCharts(c, version, otherCat) {
  if (!isPlainObject(c)) throw new Error('The charts in that file are damaged, so it has not been opened.');
  if (c.order != null && (!Array.isArray(c.order) || c.order.some(n => typeof n !== 'string')))
    throw new Error('The list of chart names in that file is damaged, so it has not been opened.');
  /* colon relaxation (§8): a chart / syllabus name is a LABEL now, not a key
     segment, so it may contain a colon (course names keep the refusal). */
  if (c.syllabi != null && !isPlainObject(c.syllabi))
    throw new Error('The charts in that file are damaged, so it has not been opened.');
  if (c.layouts != null && !isPlainObject(c.layouts))
    throw new Error('The chart positions in that file are damaged, so it has not been opened.');
  if (c.eventInfo != null && !isPlainObject(c.eventInfo))
    throw new Error('The event details in that file are damaged, so it has not been opened.');
  /* D126: each chart's own details, keyed by the chart (a file written before
     it carries the one-table `eventInfo` above instead) */
  if (c.eventInfoBySyl != null && !isDetailsTable(c.eventInfoBySyl))
    throw new Error('The event details in that file are damaged, so it has not been opened.');
  /* D127: a whole backup names the built-ins deleted when it was written —
     only ids this app ships */
  if (c.deleted != null && (!Array.isArray(c.deleted) || c.deleted.some(id => !isBuiltinSylId(id) || !builtinSylById(id))))
    throw new Error('The list of deleted charts in that file is damaged, so it has not been opened.');
  checkSylcat(c.sylcat, 'charts');
  /* D1006: the flex settings a whole backup carries — the switch and six valid From days, or the file is refused,
     naming the part, before anything is written */
  if (c.flex != null && (!isPlainObject(c.flex) || (c.flex.on != null && typeof c.flex.on !== 'boolean') || flexFromProblem(c.flex.from)))
    throw new Error('The flex settings in that file are damaged, so it has not been opened.');
  /* A v3 file (version 3) is ID-native: its charts keys are syllabus ids, every
     one MUST be labelled by the sylcat (reference completeness, review
     CSID-REV-06), and a v1/v2 file is name-keyed whatever a name is spelled — so
     the id/name shape is decided by the VERSION, never by the key spelling
     (CSID-REV-04). Only enforce the id-shape + completeness on a v3 file. */
  if (version >= 3) {
    /* completeness is against the UNION of the charts and students catalogues
       (§15 CSID2-R2-03, review CSID-IR-03): a v3 file may describe a syllabus
       identity in students.sylcat while the charts block references it, and that
       is a resolvable reference across the file, not a malformed one. The charts
       and students catalogues are cross-checked for AGREEMENT at import
       (buildUnionSylcat); the file boundary only needs every ref to be labelled
       SOMEWHERE in the file. */
    /* (the students' list is not looked at yet: checkStudents says what is wrong with one that is no list) */
    const catIds = new Set([...(c.sylcat || []), ...(Array.isArray(otherCat) ? otherCat : [])].filter(isSylEntry).map(e => e.id));
    /* a details key a deleted built-in names needs no label — it has no chart in
       the file, and the `deleted` check above already holds it to a shipped id (D127) */
    const deletedIds = new Set(Array.isArray(c.deleted) ? c.deleted : [])
    const refs = new Set([...(c.order || []), ...Object.keys(c.syllabi || {}), ...Object.keys(c.layouts || {}), ...Object.keys(c.eventInfoBySyl || {}).filter(id => !deletedIds.has(id))]);
    /* a v3 file is ID-NATIVE (its version is the provenance, review CSID-REV-04):
       EVERY chart reference must be a valid syllabus id, labelled by the union,
       and an sb… id must be one this app ships — a nonconforming v3 reference is
       refused, never persisted for loadSylCat to later discard (CSID-B02). */
    for (const id of refs) {
      if (!isSylId(id)) throw new Error('The charts in that file reference “' + id + '”, which is not a valid syllabus id, so it has not been opened.');
      if (isBuiltinSylId(id) && !builtinSylById(id)) throw new Error('The charts in that file name a built-in syllabus (' + id + ') this app does not ship, so it has not been opened.');
      if (!catIds.has(id)) throw new Error('The charts in that file reference the syllabus “' + id + '” but do not describe it, so it has not been opened.');
    }
  }
  for (const [name, events] of Object.entries(c.syllabi || {})) {
    if (!Array.isArray(events))
      throw new Error('The “' + name + '” chart in that file is damaged, so it has not been opened.');
    /* IMPORT's door on the one rule below (eventFault). Refused, as before: an event with no usable code, and
       prerequisites that are no list of codes — nothing can be filed under them. Taken as it came: a code twice (a
       backup made from a chart that holds one must still come back whole) and a 'field' fault (a label or a number
       typed as a list or a record), which the opening door puts right each time the chart is read (openable). */
    for (const e of events) {
      const what = eventFault(e);
      if (what === 'code')
        throw new Error('The “' + name + '” chart in that file has an event with no name, so it has not been opened.');
      if (what === 'prereqs')
        throw new Error('The “' + name + '” chart in that file lists a bad prerequisite on ' + e.id + ', so it has not been opened.');
    }
    const bad = firstCycle(events);
    if (bad) throw new Error('The “' + name + '” chart in that file runs in a circle (' + bad + '), so it has not been opened.');
  }
}

/* ============ WHAT A SOUND CHART IS — said once, here ([TRK-EVENTS-LIST-UNCHECKED], 30 Dec 26) ============
   The drawing, the grading and every window read a chart's events as this, and nothing checked it in one place: each
   door had its own partial test, so a list one door took blanked the app at the next drawing. The rule:
     - a list of plain records, each with a CODE: text, not empty;
     - `prereqs`: a list of codes (left out or null means none);
     - `label`, if given: text. Every other field: a plain value (text, a number, true/false, nothing) — the app prints
       some and sorts by them, and a list or a record there cannot be printed; and one nested deep enough, in a field no
       rule read, could not be copied at all, so the Tracker never opened again (31 Dec 26);
     - no code twice: marks are filed under the code, so two events would share one mark (D124);
     - no event that waits for itself, alone or round a circle.
   A code is also never one of the words every table in the browser already carries ("constructor", "toString"…):
   the app looks codes up in plain tables, where such a word finds the browser's own entry instead of an event. And
   never one holding a NUL or half of a two-part character: a page gives the first back as another character and a
   stored key cannot hold the second, so a press or a detail would reach no event.
   EVERY OTHER TEXT IS A GOOD CODE, and it is the app's business to keep it apart from its own words, never a door's to
   know them all: placeKey below (the layout's settings) and core.js ekey / ends, mkey / halves (the joins).
   TWO DOORS let a whole chart in, and each asks here (the window where one was typed as code is gone — D4822):
     Import (checkCharts above) — eventFault and firstCycle: refuses what cannot be filed, takes the rest;
     a stored chart being opened (core.js sylSource) — openable: never refuses, the app must open so it can be mended. */
const isName = c => typeof c === 'string' && !(c in Object.prototype) && !c.includes('\0') && !/[\ud800-\udfff]/u.test(c);
export const isCode = c => isName(c) && c !== '';
const isPlainValue = v => v == null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean';

/* What is wrong with ONE event taken alone — 'code', 'prereqs' or 'field' — or null. */
export function eventFault(e) {
  if (!isPlainObject(e) || !isCode(e.id)) return 'code';
  if (e.prereqs != null && (!Array.isArray(e.prereqs) || !e.prereqs.every(isName))) return 'prereqs';
  if ((e.label != null && typeof e.label !== 'string') || Object.keys(e).some(f => unshown(e, f))) return 'field';
  return null;
}

/* A STORED chart as the app may open it. This door cannot refuse: a chart that will not draw leaves no way to reach
   the menus that replace it. So what has only one meaning is put right — prerequisites left out are none, one code
   without its brackets is a list of that code, a number for a label is its text — and what has none is left out of
   the copy in hand: a record with no usable code, a prerequisite that is no code, any field that is a list or a record,
   whatever its name: an event so made is flat, and no copy of it can fail. The store is not written here; it changes when he next saves the chart. A code twice and a circle are
   left as they are: the drawing copes with both, and nothing says which event or link he meant to keep. A sound chart comes back as the very list given: same bytes. */
export function openable(events) {
  const list = fileable(events), sound = e => eventFault(e) === null && Array.isArray(e.prereqs);
  if (list.every(sound)) return list;
  return list.map(e => {
    if (sound(e)) return e;
    const c = { ...e, prereqs: e.prereqs || [] };
    if (typeof c.label === 'number') c.label = String(c.label);
    for (const f of Object.keys(c)) if (unshown(c, f)) delete c[f];
    return c;
  });
}
/* The same chart as a BACKUP carries it: only what Import would refuse is put right (so the file can come back), and
   every other value stays as it was stored, one the app cannot show too: read for the screen first, a label a file
   brought as a record left the next export for good. */
export function fileable(events) {
  if (!Array.isArray(events)) return [];
  const taken = e => { const what = eventFault(e); return what === null || what === 'field'; };
  if (events.every(taken)) return events;
  return events.filter(e => isPlainObject(e) && isCode(e.id)).map(e => taken(e) ? e
    : { ...e, prereqs: Array.isArray(e.prereqs) ? e.prereqs.filter(isName) : (isCode(e.prereqs) ? [e.prereqs] : []) });
}
/* …and ✓ Save changes writes the chart from the screen's reading, so what that left out goes back on its event, unless
   he has given the event one of his own since. Two events of one code each take back their own: matched by the code and by
   which of them it is. Writes on `events`, the copy about to be stored. */
export function keepUnshown(events, stored) {
  const which = () => { const n = new Map(); return id => { const i = n.get(id) || 0; n.set(id, i + 1); return i + ' ' + id; }; };
  const at = which(), was = new Map(fileable(stored).map(e => [at(e.id), e])), here = which();
  for (const e of events) {
    const o = was.get(here(e.id)); if (!o) continue;
    /* defined, not assigned: a field may be called __proto__ */
    for (const f of Object.keys(o)) if (unshown(o, f) && !Object.hasOwn(e, f)) Object.defineProperty(e, f, { value: o[f], enumerable: true, configurable: true, writable: true });
  }
  return events;
}
const unshown = (e, f) => (f === 'prereqs' ? false : f === 'label' ? e.label != null && typeof e.label !== 'string' && typeof e.label !== 'number' : !isPlainValue(e[f]));

/* ============ A CHART'S LAYOUT: PLACES AND SETTINGS IN ONE RECORD ============
   It holds each ball's place under the event's code, and the chart's own settings (its drawn lines, arrow shapes, merged
   crossings, letter sizes…) under words that begin with two underscores. The settings' table of letter sizes is the
   same: codes, and "__all". So an event called "__lines" took the drawn lines' place, and the chart never drew again.
   placeKey is the ONE road from a code to its key in either: a code that begins as a setting does is filed with a ~
   before it (and one that begins with ~ and then so, with one more), so a code never reads as a setting, today's or a
   later one. Every other code is its own key, as every stored layout and exported file has it. */
export const placeKey = id => (/^~*__/.test(id) ? '~' + id : id);
const isPlace = p => isPlainObject(p) && Number.isFinite(p.x) && Number.isFinite(p.y);
/* the place a layout gives an event, or null: one that is no two numbers is none, and the ball goes where one never moved goes */
export function placeOf(layout, id) { const p = layout ? layout[placeKey(id)] : null; return isPlace(p) ? p : null; }
/* A STORED LAYOUT AS THE APP MAY OPEN IT, the twin of openable: what has one meaning is put right (a coordinate typed as
   text, a code or a line's id typed as a number), and what the drawing cannot read is left out of the copy in hand, the
   rest kept. A LINE'S END IS READ BY ITS KIND, and nothing else on it is looked at: one stray field threw the whole line
   away, and an event then lost the prerequisite that line had made (31 Dec 26). A sound layout comes back as the very
   record given, so a reader knows by that whether anything was put right (core.js letLinksGo). */
const isText = v => typeof v === 'string';
const readNumber = v => (Number.isFinite(v) ? v : isText(v) && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : null);
const readName = v => (isText(v) ? v : Number.isFinite(v) ? String(v) : null);
const readPoint = p => { if (isPlace(p)) return p; const x = isPlainObject(p) ? readNumber(p.x) : null, y = isPlainObject(p) ? readNumber(p.y) : null; return x === null || y === null ? null : { ...p, x, y }; };
/* what an end holds on to, by its kind; an end that names nothing it can be tied to is a loose one */
const TIES = { ball: ['id'], line: ['id'], edge: ['p', 'c'] };
function readTie(a) {
  if (a == null) return a;
  const names = isPlainObject(a) && isText(a.t) && Object.hasOwn(TIES, a.t) ? TIES[a.t] : null;
  if (!names || names.some(k => readName(a[k]) === null)) return null;
  const out = { ...a }; let same = true;
  for (const k of names) if (!isText(a[k])) { out[k] = readName(a[k]); same = false; }
  /* where along the line or the arrow: left out, the drawing takes its own */
  if (a.t !== 'ball') for (const k of ['i', 'u']) if (a[k] != null && !Number.isFinite(a[k])) { delete out[k]; same = false; }
  return same ? a : out;
}
/* left out only when it has no id, or fewer than two points */
function readLine(L) {
  const id = isPlainObject(L) ? readName(L.id) : null; if (id === null || !Array.isArray(L.pts)) return null;
  const read = L.pts.map(readPoint), pts = read.every((p, i) => p && p === L.pts[i]) ? L.pts : read.filter(Boolean);
  if (pts.length < 2) return null;
  const a = readTie(L.a), b = readTie(L.b);
  return id === L.id && pts === L.pts && a === L.a && b === L.b ? L : { ...L, id, pts, a, b };
}
const readShape = m => { if (!isPlainObject(m) || m.mid == null) return isPlainObject(m) ? m : null; const mid = readPoint(m.mid); return !mid ? null : mid === m.mid ? m : { ...m, mid }; };
const textOnly = v => (isText(v) ? v : null);
const LISTS = { __lines: readLine, __derived: textOnly, __merges: textOnly, __unmerges: textOnly }, TABLES = { __edgeMeta: readShape, __font: v => (Number.isFinite(v) ? v : null) };
export function openLayout(layout) {
  if (!isPlainObject(layout)) return {};
  const out = { ...layout };
  let mended = false;
  const put = (k, v) => { if (v === out[k]) return; mended = true; if (v) out[k] = v; else delete out[k]; };
  for (const [k, read] of Object.entries(LISTS)) if (out[k] != null) put(k, !Array.isArray(out[k]) ? null : (l => (l.every((x, i) => x !== null && x === out[k][i]) ? out[k] : l.filter(x => x !== null)))(out[k].map(read)));
  for (const [k, read] of Object.entries(TABLES)) if (out[k] != null) put(k, !isPlainObject(out[k]) ? null : (l => (l.every(([n, x]) => x !== null && x === out[k][n]) ? out[k] : Object.fromEntries(l.filter(([, x]) => x !== null))))(Object.entries(out[k]).map(([n, x]) => [n, read(x)])));
  /* the places: one that cannot be read stays as it came, and counts as none (placeOf) */
  for (const k of Object.keys(out)) if (!k.startsWith('__')) { const p = readPoint(out[k]); if (p) put(k, p); }
  return mended ? out : layout;
}

/* ============ A STUDENT'S RECORDS, AS THE APP MAY READ THEM ([TRK-EVENTS-LIST-UNCHECKED], D4822) ============
   His marks, last-flown days, pace and lull periods come in by a file's students part and are stored as they came, and
   nothing looked inside them: a lull list that was no list left the Tracker on "Loading…" at every opening, a day or a
   grade nothing can print took the page, and a failure count of four thousand million hung it (one entry is made a
   failure). So each is READ through its own function here, wherever core.js takes one from the store to use it: what
   cannot be read counts as none. A sound record comes back as the very one given. The store is not written by reading;
   it takes the record as read the next time that student's record is written. Export reads the store itself. */
/* A FAILURE IS ONE THE RECORD LISTS (every + writes an entry in its list of days, dated or not), or one of at most 99 that a
   bare number claims: so no press is ever lost, and no number typed in a file can hang the page (a fresh Fable's judgement,
   31 Dec 26; the + itself stopped at 99 for some hours before it) */
const FAILS_CLAIMED = 99;
const readDay = v => (isText(v) ? v : null);
const readValue = v => (isPlainValue(v) ? v : null);
/* a grade is looked up in tables of the app's own, where a word of the browser's finds the browser's own entry: Show All
   drew nothing for that student, and took his marking window with it. Such a word was never a grade. */
const readGrade = g => (typeof g === 'string' && g in Object.prototype ? null : readValue(g));
const readCount = (f, listed = 0) => { const most = Math.max(FAILS_CLAIMED, listed); return Number.isInteger(f) && f >= 0 && f <= most ? f : isPlainValue(f) ? Math.min(most, Math.max(0, Math.floor(Number(f)) || 0)) : 0; };
/* a record with each value read by its own reader (`by`; any other, readValue); an unread one is null */
function readRecord(r, by) {
  const out = {}; let same = true;
  for (const k of Object.keys(r)) { const v = r[k] == null ? r[k] : (Object.hasOwn(by, k) ? by[k] : readValue)(r[k]); if (v !== r[k]) same = false; out[k] = v; }
  return same ? r : out;
}
function readMark(m) {
  const count = v => readCount(v, Array.isArray(m.fd) ? m.fd.length : 0), f = count(m.f);
  /* a failure with no day recorded is nothing on purpose (D371), so a day that is none reads as that, in its place */
  const readDays = l => (!Array.isArray(l) ? null : l.length <= f && l.every(d => d == null || isText(d)) ? l : l.slice(0, f).map(readDay));
  return readRecord(m, { g: readGrade, f: count, fd: readDays, d: readDay });
}
/* { code: mark }; a mark that is no record is left out, or that event could never be graded for him */
export function readMarks(marks) {
  if (!isPlainObject(marks)) return {};
  const read = Object.entries(marks).filter(([, m]) => isPlainObject(m)).map(([id, m]) => [id, readMark(m)]);
  return read.length === Object.keys(marks).length && read.every(([id, m]) => m === marks[id]) ? marks : Object.fromEntries(read);
}
/* the last-flown days, or null when there is no such record */
export const readDates = d => (isPlainObject(d) ? readRecord(d, { lastSyll: readDay, lastCurr: readDay }) : null);
/* a pace with its end dates and course start (a course's own plan is asked the same), or null */
export const readPace = p => (isPlainObject(p) ? readRecord(p, { target: readDay, target2: readDay, courseStart: readDay }) : null);
export function lullList(l) {
  if (!Array.isArray(l)) return [];
  const read = l.filter(isPlainObject).map(x => readRecord(x, { start: readDay, end: readDay }));
  return read.length === l.length && read.every((x, i) => x === l[i]) ? l : read;
}

/* A STUDENTS FILE WRITES ONLY FOR THE STUDENTS IT LISTS. One course of the file, as it came: on each chart the marks and
   dates of that chart's own list, the pace and lulls of those on some list of the course; an entry that is no record is left
   out too, so his own stays. A student taken off the list, his record left under it, had his grades here written over,
   though the question promises "Anyone the file does not name keeps theirs, untouched" (D132; 31 Dec 26). Asked before any
   name or id is matched to one here (core.js applyStudents): matched first, his record could take a listed man's place. */
export function listedOnly(cv) {
  if (!isPlainObject(cv)) return cv;
  const only = (o, who, sound) => (isPlainObject(o) ? Object.fromEntries(Object.entries(o).filter(([k, v]) => who.has(k) && sound(v))) : o);
  const all = new Set(), out = { ...cv };
  if (isPlainObject(cv.bySyllabus)) out.bySyllabus = Object.fromEntries(Object.entries(cv.bySyllabus).map(([syl, b]) => {
    if (!isPlainObject(b)) return [syl, b];
    const who = new Set((Array.isArray(b.roster) ? b.roster : []).map(e => (isText(e) ? e : e && e.id)));
    for (const id of who) all.add(id);
    return [syl, { ...b, marks: only(b.marks, who, isPlainObject), dates: only(b.dates, who, isPlainObject) }];
  }));
  if (cv.pace != null) out.pace = only(cv.pace, all, isPlainObject);
  if (cv.lulls != null) out.lulls = only(cv.lulls, all, Array.isArray);
  return out;
}

/* A prerequisite loop makes the chart's own level-finder recurse until the
   stack gives out, which kills every later render. Cheaper to refuse the file. */
export function firstCycle(events) {
  const by = {}; (events || []).forEach(e => { if (e && e.id) by[e.id] = e; });
  const state = {};   /* 1 = being visited, 2 = finished */
  const walk = (id, trail) => {
    if (state[id] === 2) return null;
    if (state[id] === 1) return trail.slice(trail.indexOf(id)).concat(id);
    state[id] = 1;
    for (const p of (by[id].prereqs || [])) {
      if (!by[p]) continue;
      const hit = walk(p, trail.concat(id));
      if (hit) return hit;
    }
    state[id] = 2;
    return null;
  };
  for (const id of Object.keys(by)) { const hit = walk(id, []); if (hit) return hit.join(' → '); }
  return null;
}

function checkStudents(s) {
  if (!isPlainObject(s)) throw new Error('The people in that file are damaged, so it has not been opened.');
  checkSylcat(s.sylcat, 'students');   /* identity-only catalogue in a v3 student export (CSID2-04) */
  /* courses: the legacy string[] (v1, name-keyed) OR { id, name } entries (v2,
     id-keyed) — one or the other, never a mix, so the reader cannot
     half-upgrade a file (mirror of the dual roster shape below). */
  if (s.courses != null) {
    if (!Array.isArray(s.courses))
      throw new Error('The list of courses in that file is damaged, so it has not been opened.');
    const allStr = s.courses.every(n => typeof n === 'string');
    const allEnt = s.courses.every(isCourseEntry);
    if (!(allStr || allEnt))
      throw new Error('The list of courses in that file is damaged, so it has not been opened.');
    const cids = new Set(), cnames = new Set();
    for (const c of s.courses) {
      const name = allEnt ? c.name : c;
      noColon('course', name);
      /* a course NAME may not be one the app reserves at the top level — it
         would collide with a global on import (review CSID-08 / R3-01) */
      if (isReservedCourseName(name))
        throw new Error('The course “' + name + '” in that file uses a name the app reserves, so it has not been opened.');
      if (cnames.has(name)) throw new Error('The course “' + name + '” is listed twice in that file, so it has not been opened.');
      cnames.add(name);
      if (allEnt) {
        /* a v2 course id becomes a top-level storage-key segment, so it must
           match the minted grammar — a nonempty check alone would let a
           separator-bearing id clobber a global (review CSID-07) */
        if (!isCourseId(c.id))
          throw new Error('The course “' + name + '” in that file has an invalid id, so it has not been opened.');
        if (cids.has(c.id)) throw new Error('That file lists course id ' + c.id + ' twice, so it has not been opened.');
        cids.add(c.id);
      }
    }
  }
  if (s.byCourse != null && !isPlainObject(s.byCourse))
    throw new Error('The courses in that file are damaged, so it has not been opened.');
  for (const [course, cv] of Object.entries(s.byCourse || {})) {
    /* a v1 byCourse key is a course NAME; a v2 key is a course ID. Refuse a
       colon either way, a reserved NAME, and an id-shaped key that is not a
       valid course id (so a hand-edited v2 file cannot smuggle a bad segment). */
    noColon('course', course);
    if (isReservedCourseName(course))
      throw new Error('The course “' + course + '” in that file uses a name the app reserves, so it has not been opened.');
    if (!isPlainObject(cv))
      throw new Error('Course “' + course + '” in that file is damaged, so it has not been opened.');
    if (cv.bySyllabus != null && !isPlainObject(cv.bySyllabus))
      throw new Error('Course “' + course + '” in that file is damaged, so it has not been opened.');
    for (const [syl, sv] of Object.entries(cv.bySyllabus || {})) {
      /* a bySyllabus key is a syllabus NAME (v1/v2) or a syllabus ID (v3); a
         colon is allowed either way now (§8 — a syllabus name is a label). */
      if (!isPlainObject(sv))
        throw new Error('“' + syl + '” on course “' + course + '” in that file is damaged, so it has not been opened.');
      /* two roster shapes (stable ids, 10 Sep 26): the legacy string list, or
         entries { id, name, pid? } — one or the other, never a mix, so the
         reader cannot half-upgrade a file */
      /* the array check MUST run before either .every() below: a damaged
         file names its part ("the crew list … is damaged"), so a truthy
         non-array roster (a string, a number, a plain object) has to be
         turned away here — reaching .every() on it throws a raw, unnamed
         TypeError instead, which leaves nobody any wiser (review fix). */
      if (sv.roster != null && !Array.isArray(sv.roster))
        throw new Error('The crew list for “' + syl + '” on course “' + course + '” is damaged, so that file has not been opened.');
      const rs = sv.roster || [];
      const isEntry = e => !!e && typeof e === 'object' && !Array.isArray(e) && typeof e.id === 'string' && !!e.id && typeof e.name === 'string' && (e.pid == null || (typeof e.pid === 'string' && !!e.pid));
      const allStr = rs.every(n => typeof n === 'string'), allEntry = rs.every(isEntry);
      if (!(allStr || allEntry))
        throw new Error('The crew list for “' + syl + '” on course “' + course + '” is damaged, so that file has not been opened.');
      /* per roster: no id twice; in a list of names alone, no name twice. An entry's name is a label (D4900): two men may
         share a callsign, and one man have another on another chart */
      const ids = new Set(), names = new Set();
      for (const n of rs) {
        const id = allEntry ? n.id : null, name = allEntry ? n.name : n;
        if (allEntry) {
          if (ids.has(id))
            throw new Error('The crew list on course “' + course + '” lists id ' + id + ' twice on “' + syl + '”, so that file has not been opened.');
          ids.add(id);
        }
        if (!allEntry && names.has(name))
          throw new Error('The crew list on course “' + course + '” lists “' + name + '” twice on “' + syl + '”, so that file has not been opened.');
        names.add(name);
      }
      for (const f of ['marks', 'dates']) {
        if (sv[f] != null && !isPlainObject(sv[f]))
          throw new Error('The ' + (f === 'marks' ? 'marks' : 'dates') + ' for “' + syl + '” on course “' + course + '” are damaged, so that file has not been opened.');
      }
    }
    for (const f of ['plan', 'lulls', 'pace']) {
      if (cv[f] != null && !isPlainObject(cv[f]))
        throw new Error('Course “' + course + '” in that file is damaged, so it has not been opened.');
    }
  }
}

/* course → student name → person id, every leaf a non-empty string — the
   LEGACY links block of a pre-10 Sep 26 export. The id is Raptor's PEOPLE
   key; whether it still names somebody is the app's business when the file
   is applied (core.js applyStudents folds it into the roster entry's pid
   through app/ids.js, and a name on no roster is ignored), not the format's.
   Export has not written this block since students became entries. */
function checkLinks(l) {
  if (!isPlainObject(l)) throw new Error('The links in that file are damaged, so it has not been opened.');
  for (const [course, m] of Object.entries(l)) {
    noColon('course', course);
    if (!isPlainObject(m)) throw new Error('The links for course “' + course + '” in that file are damaged, so it has not been opened.');
    for (const [name, id] of Object.entries(m)) {
      noColon('crew member', name, ' on course “' + course + '”');
      if (typeof id !== 'string' || !id)
        throw new Error('The links for course “' + course + '” in that file are damaged (' + name + '), so it has not been opened.');
    }
  }
}

export function readFile(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.format !== FILE_FORMAT)
    throw new Error('That file is not an OCU Tracker file.');
  if (typeof obj.version !== 'number' || obj.version > FILE_VERSION)
    throw new Error('That file was written by a newer version of the app.');
  /* the students catalogue is passed to checkCharts so a v3 chart reference
     described in students.sylcat (the union, §15) is not falsely refused
     (review CSID-IR-03). */
  if (obj.charts != null) checkCharts(obj.charts, obj.version, obj.students && obj.students.sylcat);
  if (obj.students != null) checkStudents(obj.students);
  if (obj.links != null) checkLinks(obj.links);
  return {
    charts: obj.charts || null,
    students: obj.students || null,
    links: obj.links || null,
    /* the envelope version is the id/name provenance normalizeImport keys off —
       a v1/v2 syllabus key is a NAME whatever it is spelled, a v3 key is an id
       (§10, review CSID-REV-04); never guess from the spelling. */
    version: obj.version,
    savedAt: obj.savedAt || null,   /* the day it was made, for Import's question (D4611) */
    contains: {
      charts: !!(obj.contains && obj.contains.charts),
      students: !!(obj.contains && obj.contains.students),
      links: !!(obj.contains && obj.contains.links),
    },
  };
}

export function describeFile(obj) {
  const { charts, contains } = readFile(obj);
  return {
    charts: contains.charts,
    students: contains.students,
    savedAt: obj.savedAt || null,
    syllabusNames: (charts && Array.isArray(charts.order)) ? charts.order.slice() : [],
  };
}

/* The day in the name is the squadron's calendar day of the save (Singapore's — the twin of core.js's isoToday, D374's
   reading), not savedAt's own date: savedAt is a world-clock (UTC) time, so a save at 02:46 on 9 Dec in Singapore was
   named 8 Dec ([TRACKER-EXPORT-NAME-DATE], 9 Dec 26). savedAt inside the file is unchanged. A browser with no such
   time zone falls back to the device's own day, as isoToday does. */
let SG_DAY_FMT = null;
try { SG_DAY_FMT = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit' }); } catch (e) { SG_DAY_FMT = null; }
function dayOfSave(savedAt) {
  const t = savedAt ? new Date(savedAt) : null;
  if (!t || isNaN(t.getTime())) return (savedAt || '').slice(0, 10);
  try { if (SG_DAY_FMT) return SG_DAY_FMT.format(t); } catch (e) {}
  return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
}

/* THE DAY THE FILE WAS MADE, as Import's question says it (his D4611, drawing 4a): "Mon 3 Aug", or "3 Aug 25" when it is not
   this year's. The squadron's day, as in the file's name. A file with no date, or none that is one, answers ''. */
export function madeOn(savedAt, today) {
  if (typeof savedAt !== 'string' || isNaN(new Date(savedAt).getTime())) return '';
  const [y, m, d] = dayOfSave(savedAt).split('-').map(Number), day = new Date(Date.UTC(y, m - 1, d));
  const say = o => day.toLocaleDateString('en-GB', { timeZone: 'UTC', ...o }), short = d + ' ' + say({ month: 'short' }).slice(0, 3);
  return String(today).slice(0, 4) === String(y) ? say({ weekday: 'short' }) + ' ' + short : short + ' ' + String(y).slice(-2);
}

/* The name is a safety feature: a file holding people must look different in
   File Explorer and in an email attachment list. */
export function suggestedFileName(contains, savedAt) {
  const day = dayOfSave(savedAt) || 'undated';
  const flag = (contains && contains.students) ? 'WITH-STUDENTS-' : '';
  return `OCU-syllabus-${flag}${day}.json`;
}
