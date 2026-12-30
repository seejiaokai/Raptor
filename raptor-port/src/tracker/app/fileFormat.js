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
    const catIds = new Set([...(c.sylcat || []), ...(otherCat || [])].filter(isSylEntry).map(e => e.id));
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
     - `label`, if given: text. `type`, `num`, `seq`: plain values (text, a number, true/false, nothing) — the app
       prints them and sorts by them, and a list or a record there cannot be printed;
     - no code twice: marks are filed under the code, so two events would share one mark (D124);
     - no event that waits for itself, alone or round a circle.
   A code is also never one of the words every table in the browser already carries ("constructor", "toString"…):
   the app looks codes up in plain tables, where such a word finds the browser's own entry instead of an event.
   THREE DOORS let a chart in, and each asks here:
     Edit events (core.js saveSylText) — chartFault: refuses, before anything changes;
     Import (checkCharts above) — eventFault and firstCycle: refuses what cannot be filed, takes the rest;
     a stored chart being opened (core.js sylSource) — openable: never refuses, the app must open so it can be mended. */
const isName = c => typeof c === 'string' && !(c in Object.prototype);
const isCode = c => isName(c) && c !== '';
const isPlainValue = v => v == null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean';
const PLAIN_FIELDS = ['type', 'num', 'seq'];

/* What is wrong with ONE event taken alone — 'code', 'prereqs' or 'field' — or null. */
export function eventFault(e) {
  if (!isPlainObject(e) || !isCode(e.id)) return 'code';
  if (e.prereqs != null && (!Array.isArray(e.prereqs) || !e.prereqs.every(isName))) return 'prereqs';
  if ((e.label != null && typeof e.label !== 'string') || PLAIN_FIELDS.some(f => !isPlainValue(e[f]))) return 'field';
  return null;
}

/* What is wrong with a whole chart, or null: the first event at fault in list order — its own shape, then `more`
   (a door's own extra demand on an event: Edit events asks for a type), then a code met earlier, then itself among
   its prerequisites — and, once every event is sound, a circle, told at the first event of it. `at` is the event's
   place in the list. */
export function chartFault(events, more) {
  if (!Array.isArray(events)) return { what: 'list' };
  const seen = new Set();
  for (let at = 0; at < events.length; at++) {
    const e = events[at];
    // eslint-disable-next-line react-doctor/js-set-map-lookups -- each event's own few prerequisites are looked through once, for itself; a Set per event would cost more than it saves
    const what = eventFault(e) || (more && more(e)) || (seen.has(e.id) ? 'twice' : (e.prereqs || []).includes(e.id) ? 'own' : null);
    if (what) return { what, at, id: isPlainObject(e) && isCode(e.id) ? e.id : null };
    seen.add(e.id);
  }
  const loop = firstCycle(events);
  return loop ? { what: 'loop', at: events.findIndex(e => loop.startsWith(e.id + ' → ')), loop } : null;
}

/* A STORED chart as the app may open it. This door cannot refuse: a chart that will not draw leaves no way to reach
   Edit events and mend it. So what has only one meaning is put right — prerequisites left out are none, one code
   without its brackets is a list of that code, a number for a label is its text — and what has none is left out of
   the copy in hand: a record with no usable code, a prerequisite that is no code, a label or a number that is a list
   or a record. The store is not written here; it changes when he next saves the chart. A code twice and a circle are
   left as they are: the drawing copes with both, nothing says which event or link he meant to keep, and Edit events
   refuses the next Save there until he has chosen. A sound chart comes back as the very list given: same bytes. */
export function openable(events) {
  if (!Array.isArray(events)) return [];
  const sound = e => eventFault(e) === null && Array.isArray(e.prereqs);
  if (events.every(sound)) return events;
  return events.filter(e => isPlainObject(e) && isCode(e.id)).map(e => {
    if (sound(e)) return e;
    const c = { ...e };
    c.prereqs = Array.isArray(e.prereqs) ? e.prereqs.filter(isName) : (isCode(e.prereqs) ? [e.prereqs] : []);
    if (typeof c.label === 'number') c.label = String(c.label);
    else if (c.label != null && typeof c.label !== 'string') delete c.label;
    for (const f of PLAIN_FIELDS) if (!isPlainValue(c[f])) delete c[f];
    return c;
  });
}

/* The bare numbers in a typed list that the browser does not give back as typed: 1.10 reads as 1.1, 1.0 as 1, a
   17-digit number as its neighbour. A code typed so would become another code and leave its marks behind (D124), and
   once the text is read the spelling is gone — so it is looked for in the text itself. Text in quotes is passed over
   by the first half of the pattern; the list has already been read as JSON, so every other number is found whole. */
export function respeltNumbers(text) {
  const out = new Set();
  for (const m of String(text).matchAll(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g)) {
    const t = m[0];
    if (t[0] !== '"' && String(Number(t)) !== t) out.add(Number(t));
  }
  return out;
}

/* A prerequisite loop makes the chart's own level-finder recurse until the
   stack gives out, which kills every later render. Cheaper to refuse the file. */
export function firstCycle(events) {
  const by = {}; (events || []).forEach(e => { if (e && e.id) by[e.id] = e; });
  const state = {};   /* 1 = being visited, 2 = finished */
  const walk = (id, trail) => {
    if (state[id] === 2) return null;
    if (state[id] === 1) return trail.slice(trail.indexOf(id)).concat(id).join(' → ');
    state[id] = 1;
    for (const p of (by[id].prereqs || [])) {
      if (!by[p]) continue;
      const hit = walk(p, trail.concat(id));
      if (hit) return hit;
    }
    state[id] = 2;
    return null;
  };
  for (const id of Object.keys(by)) { const hit = walk(id, []); if (hit) return hit; }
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
    /* one id must not carry two names across this course's syllabi (review
       finding 5): a Map remembers the name each id was first seen under. */
    const idToName = new Map();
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
      /* per roster: no id twice, no name twice; an entry id also can't
         disagree with the name it already carries on an earlier syllabus */
      const ids = new Set(), names = new Set();
      for (const n of rs) {
        const id = allEntry ? n.id : null, name = allEntry ? n.name : n;
        if (allEntry) {
          if (ids.has(id))
            throw new Error('The crew list on course “' + course + '” lists id ' + id + ' twice on “' + syl + '”, so that file has not been opened.');
          ids.add(id);
        }
        if (names.has(name))
          throw new Error('The crew list on course “' + course + '” lists “' + name + '” twice on “' + syl + '”, so that file has not been opened.');
        names.add(name);
        if (allEntry) {
          const prev = idToName.get(id);
          if (prev != null && prev !== name)
            throw new Error('Course “' + course + '” in that file gives id ' + id + ' two names, so it has not been opened.');
          idToName.set(id, name);
        }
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

/* The name is a safety feature: a file holding people must look different in
   File Explorer and in an email attachment list. */
export function suggestedFileName(contains, savedAt) {
  const day = dayOfSave(savedAt) || 'undated';
  const flag = (contains && contains.students) ? 'WITH-STUDENTS-' : '';
  return `OCU-syllabus-${flag}${day}.json`;
}
