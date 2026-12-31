#!/usr/bin/env node
/* RULE CHECK — every behaviour the owner ruled must be NAMED by a test.
 *
 * Why this exists ([S4-BUGHUNT], 20 Sep 26): a bug survived two full
 * cross-provider code inspections and 5103 green tests, because it was not a
 * coding mistake. The build had taken one ruling and used it for a job that
 * ruling never claimed, and a LATER ruling on the same day covered that job.
 * Every test passed, because no test named either ruling — so when the rules
 * drifted apart, nothing went red.
 *
 * This is the cheap mechanical guard. It does not check that a rule is
 * IMPLEMENTED correctly — no script can. It checks that at least one test
 * mentions each rule by its id, so that a rule which changes has something
 * pointing at it, and so that a rule nobody has ever written a test for is
 * visible instead of silent.
 *
 * The baseline below is the set of rules that had no test naming them on the
 * day this was written. The check FAILS when that set grows — a new unnamed
 * rule — and tells you to shrink the baseline when it shrinks. It never
 * rewrites itself; removing a name from the baseline is a deliberate edit.
 *
 * Run: node scripts/rulecheck.mjs        (part of the gate suite)
 */
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
/* the test finder lives in docsize-rulings.mjs since 9 Nov 26 (D1941), so the document gate's trial of built rulings
   and this check read "a test names it" one way */
import { TEST_DIRS as TEST_DIR_NAMES, testFiles, namesId } from './docsize-rulings.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/* Every ruling id in the rules of record, with the plain-words reminder that
   goes in the failure message. Keep in step with
   docs/superpowers/specs/2026-09-20-one-absence-behaviour-register.md. */
const RULES = {
  B1: 'several records on one person/day',
  B2: 'courses and overseas duty show on the war',
  B3: 'different parts of the day sit side by side, not a clash',
  B4: 'a worked day beside an absence earns OIL when the times miss',
  B5: 'publishing is a door; undo of the publish brings the bid back',
  B6: 'the replaced-bid notice, until "OK, seen"',
  B7: 'the same rules at every door, including redo',
  B8: 'a hand-typed credit with times; none means the whole day',
  B9: 'the main-code ladder',
  H1: 'which inputs replace an undecided bid',
  H2: 'a medical cuts leave in half-day steps',
  H3: 'overlap judged on real times (owner overrule)',
  H4: 'the 15-day run: pilots, LL/OL only',
  H5: 'filing leave for a posted-out person',
  H6: 'overnight tails; leave over part of a medical refused whole',
  Q1: 'two half-day leaves both come off their own balances',
  Q2: 'a member may bid each half separately',
  Q6: 'a medical on a worked day keeps both and goes amber',
  Q7: 'a hand-typed credit with no times is whole-day work',
  Q8: 'leave is allowed during a course or overseas duty',
  Q9: 'leave before posting-in and after posting-out',
  Q11: 'moving a bid into the next war is refused',
  Q12: 'leave on a "no leave" day is a warning only',
  Q13: 'the 15-day rule is LL/OL only',
  Q14: 'a member may file leave any date, already approved',
  Q15: 'a SANS offer is never work',
  /* The 20–21 Sep rulings. N13 and N16 are a pair and the second only makes
     sense beside the first: an award is not attendance, and an award and a
     worked day add up. They are the ones a later change is most likely to
     undo by accident, because every instinct in the old code says a day has
     one credit and a credit means the man was at work. */
  N13: 'an OIL award owes a man a day; it does not say he was at work',
  N16: 'an award and a worked day ADD UP, and never affect each other',
  N17: 'the manning counts bodies; only a planned absence takes one away',
  /* [OIL-AUTO-REMOVE] + [ALL-AVAIL-REDEF], 21 Sep 26. Register:
     docs/superpowers/specs/2026-09-21-oil-behaviour-register.md, which also
     carries the two CLASHES this build found (OIL35, OIL36) and how each was
     resolved. OIL30 and up are earlier rulings the build had to keep. */
  OIL1: 'one OIL Earn button at the top of the day, weekends and holidays only',
  OIL2: 'every man who earns wears a glowing green puck; tap it off, tap it back',
  OIL3: 'a tap takes him off THAT event; his others keep counting',
  OIL4: 'the figure is first start to last end, gaps included, on what is left',
  OIL5: 'every puck shows its own figure live, where the qual letter sits',
  OIL6: 'a full day and a half day look different',
  OIL7: 'tapping an item name stops the whole item earning, later additions too',
  OIL8: 'a sentinel opens into real pucks inside the mode',
  OIL9: 'the day blanket is a FACT about the day and MASKS the marks beneath it',
  OIL10: 'the member answers first; the admin overrules; his answer is never overwritten',
  OIL11: 'all OIL waits for publication — the schedule and a claim alike',
  OIL12: 'overseas duty shows under Unavailable as OD, and the mode reaches it',
  OIL13: 'an input taken off the programme earns nothing, whatever he answered',
  OIL14: 'ALL AVAIL: no ground crew, SANS in when with us, ATT B in, a clash out',
  OIL15: 'ALL and ALL AVAIL stay identical — one behaviour, two names',
  OIL16: 'a mark on a published day goes out as an amendment',
  OIL17: 'the marked state is NEUTRAL, never amber or red',
  OIL18: 'every one of these controls only where a day can earn',
  OIL19: 'the info-only wording says it earns no OIL',
  OIL20: 'a green bar down the left edge: full height a full day, bottom half a half',
  OIL21: 'the bar is the MAN’S DAY, shown only on the events that COUNTED (O-1)',
  OIL21a: 'it reaches every seat the schedule draws, on the board AND the week',
  OIL21b: 'it stays visible on a puck already wearing a warning chip',
  OIL22: 'the NO OIL marking is retired entirely',
  OIL23: 'a sentinel wears the bar only when the people behind it agree',
  OIL24: 'the published schedule IS the truth — full freeze, unpublish to correct',
  OIL25: 'a decision is addressed by what survives a member edit',
  OIL26: 'the change ships behind the existing development reset, at its real scope',
  OIL27: 'an OIL-only edit is publishable, as ONE amendment item',
  OIL28: 'an allow counts real work; it never invents it',
  OIL29: 'derived on the live copy, frozen only on the issued one',
  /* THE AMENDMENT SYSTEM — docs/superpowers/specs/2026-09-24-amendment-behaviour-register.md
     ([HUMAN-RETEST], 24 Sep 26). Its LIVE and PARTLY BUILT lines; AM38 (D148, not built),
     AM43 ([PUB-UNAVAIL], not built) and AM52 (EOD, deferred) are left out until they exist. */
  AM1: 'each day publishes and numbers on its own track — never the week',
  AM2: 'a day is a stack of frozen issued versions under one working copy',
  AM3: 'every issued version has its own identity tied to its date and year',
  AM4: 'an issued version is never edited in place and never erased',
  AM5: 'viewers see the issued version; the working copy is labelled when they look',
  AM6: 'an older version comes back only by loading it and publishing the NEXT amendment; the load puts back what it had filed too (D98)',
  AM7: 'no publish-all-days, no two-person approval; rule versioning narrowed (D186, D2005)',
  AM8: 'first publish is "Publish day": the Original carries no amendment marks',
  AM9: 'after that, "Publish AL<n>" for that day only, only when it really differs',
  AM10: 'all four sign every publish, bound to the content they signed',
  AM11: 'a content change wipes the sign-offs; putting it back restores them',
  AM12: 'each plan carries its own sign-offs',
  AM13: 'any change that shows as pending on a published day wipes the sign-offs (D103, replacing D45\'s signature half)',
  AM14: 'a filing-only change must be signed for too (PSF-001)',
  AM15: 'the sign-off line says what publishing will do; no button with nothing to publish',
  AM15b: '"All signed — no changes to publish right now"',
  AM16: 'only appointed schedulers sign three roles; a signed name stays offered',
  AM17: 'only the scheduler publishes, signs, unpublishes, loads or switches plans',
  AM18: 'amendment marks are a published-day thing — a draft day shows none',
  AM19: 'a changed puck: a solid ALn tag once out, a hollow dotted one while waiting, never a ring; cells keep their marks (D92, D93)',
  AM20: 'a pending mark means "differs from what was issued", not "was touched"',
  AM21: 'a removal and a reorder on a published day are real amendment items',
  AM21b: 'wave drag / MAIN-SPARE flip / accepted input ride an AL; section drag does not',
  AM22: 'the version tag: ORIG the seal (D111), ALn coloured by number, DRAFT dashed, left of the count',
  AM23: 'every count of a day\'s unpublished changes reads one body; a man moved is one (D109)',
  AM24: '"To sign" / "To publish" on every working copy of a changed published day, never the issued face (D97, D3495, D3497)',
  AM25: 'the Amendments panel: per-day publish with the kinds, the issued list with approvers',
  AM26: 'a day holds alternative plans before AND after it is published',
  AM27: 'bringing out a saved plan is plain editing — no review screen',
  AM28: 'the plans selector (locked design)',
  AM29: 'plans lettered and renamable; deleting down to one clears them',
  AM30: 'a stored plan being looked at never wears the issued clothes',
  AM31: 'the view page: look at plans on a draft day; issued or working once published',
  AM32: 'undo of a published day = Unpublish, a standing button',
  AM33: 'unpublish = correct quietly, reissue the SAME label',
  AM34: 'unpublish: scheduler only, clears the sign-offs, latest version only',
  AM35: 'the label is reused, nothing is erased; silent until a database saw it',
  AM36: 'the only boundary is the shared database — never an export or a logout',
  AM37: 'unpublishing a day whose OIL is already spent warns first',
  AM37b: 'correcting an issued day costs no amendment number',
  AM37c: 'unpublishing an AL re-opens its changes; the Original makes a plain draft',
  AM39: 'publishing is its own undo step; an undo there runs Unpublish',
  AM39b: 'one undo that takes you there; a bubble says what it did; a clash is refused',
  AM39c: 'undo cannot reach behind a later publish of that day',
  AM39d: 'roster and settings edits are undoable and never amendments',
  AM40: 'nothing on a published schedule changes without the scheduler acknowledging it',
  AM41: 'a request filed live on a published day lands on the working copy as pending',
  AM42: 'who stood behind ALL / ALL AVAIL is frozen at publication (D44)',
  AM43b: 'an input not yet landed still counts for its warnings',
  AM44: 'an issued day keeps what it went out with when a rule changes under it (D48)',
  AM45: 'an issued weekend with a placeholder may read pending — leave it (D54)',
  AM46: 'a day\'s OIL comes from its latest published version (D142)',
  AM47: 'only the issued schedule earns, both directions (D2)',
  AM48: 'each day\'s OIL from that day alone; an unreadable week keeps its credits',
  AM48a: 'who earned is decided at publication and frozen',
  AM48b: 'ALL OIL waits for publication',
  AM48c: 'publishing a weekend keeps a clashing undecided bid and flags the day',
  AM48d: 'a weekend that earns nobody, or has no Leave War period, says so',
  AM49: 'History: who changed what, when, from what — this session only',
  AM49b: 'the board\'s sign-off reads like the week\'s; on a phone sign-off, checks, panels',
  AM49c: '"Clear old clutter" deletes no saved week',
  AM50: 'export is the scheduler\'s snapshot of the PUBLISHED schedule',
  AM51: 'a published day shows its warnings again',
  AM51b: 'the view page shows the warnings of the face it shows',
  AM51c: 'a published day shows everything a draft shows; an old version or plan preview none',
  AM51d: 'a draft day breaking a published neighbour flags on both views',
  AM51e: 'the issued face is the same for admin and member; the working peek is open to all',
  AM51f: 'divergence is anchored on the calendar date, no clock, no EOD coupling',
  AM51g: 'no tally on the publish button, no publish-or-discard reminder',
  /* the amendment batch (25 Sep 26, D112): the register's new lines, each named by a test */
  AM53: '"N pending" opens the list of what will go out; a tap takes the view there (D99, D100)',
  AM54: 'who made a change is the signed-in callsign (D166 (5), replacing D104)',
  AM55: 'the change bubble stays, hover or tap; a long one scrolls inside itself (D105)',
  AM56: 'a jump from Edit history or the pending list stays on the page you are on (D107)',
  AM57: 'the Signed line names who signed the version on screen, the Original included (D95, D102)',
  AM58: 'a day template is refused on a published day, with the reason at every door (D96)',
  AM59: 'the board draws the dashed and dotted warning rings as the week does (D94)',
  /* [ACCOUNTS] (26 Sep 26) — docs/superpowers/specs/2026-09-26-accounts-behaviour-register.md */
  AC1: 'the sign-in stands for the defence mail; no password is stored',
  AC2: 'signing in makes you that callsign; every "who" names it',
  AC3: 'a new user joins either way — asks and waits, or is added',
  AC4: 'the account guards (own account, one admin, one person one account)',
  AC5: 'the accounts load safely; the seed admin wins a lock-out collision',
  AC6: 'an account change is one command; its keys roll back together',
  AC7: "a member's command changes only his own records",
  AC8: 'a member edits his own Quals row, every column (D149)',
  AC9: "the Leave War's writers agree with the permissions table",
  AC10: 'no View as, no role toggle; the badge names the signed-in person',
  AC11: 'the access screens: request, waiting, switched off',
  AC12: 'the guest sees what a member sees on View-only Sched, read only — medical in full (D213, D215)',
  AC13: 'Admin → Users: the waiting count, approve, add, never your own',
  AC14: 'one place answers may-this-person-do-this, and it IS data-model §11',
  AC15: 'every window closes and the undo list empties at a sign-in',
  /* [ACCOUNTS-NEW-PERSON] (26 Sep 26) — the same register, rows NP1–NP8 */
  NP1: 'a new person is made only on Admin → Users; Quals\' + Add person goes there (D217)',
  NP2: 'the one add keeps the one callsign rule (PID-01); only a real archived person points at Restore',
  NP3: 'a new person with his account is ONE step — both or neither, a refusal inside still says why',
  NP4: 'the sign-up asks what the admin asks; initials never required; over 14 letters said, never cut',
  NP5: 'approving offers New person filled from the request; a roster match is never picked for the admin',
  NP6: 'a new request lights each admin\'s own bell until he has had the list on screen',
  NP7: 'the words: Callsign/Name (Displayed callsign/name on the sign-up); Pilot, WSO, Personnel (ground crew)',
  NP8: 'only an admin adds a person, approves or marks seen — every table the command writes',
  /* [POST-OUT-OUTCOMES] (27 Sep 26) — the same register, rows PO1–PO12 */
  PO1: 'a posting says which it is — four chips, the date once, one line, "Post out"; a Delete asks twice (D229, D294, D298, D300)',
  PO2: 'on the date the outcome runs once, never undoing a hand change; a take-back undoes only what the posting made',
  PO3: '"Suspend" / "Enable", "Delete account", "suspended" (D285, D300)',
  PO4: 'a delete asks twice, names what goes; never one’s own, never the last admin (D287)',
  PO5: 'a deleted man is kept underneath, on no list, his callsign free; nothing brings him back (D290, D299)',
  PO6: 'days he flew keep his puck, never pending for the delete; days from the cutoff lose him (D297)',
  PO7: 'his past records stay; from the date his inputs, bids and records go, no OIL, no ALL AVAIL (D299)',
  PO8: 'back from overseas: Restore enables the posting’s suspension; Restore and Enable prompt to check his quals (D284)',
  PO9: 'a SANS posting: SANS on the date; Show SANS decides his group (D283)',
  PO10: 'an archived man’s callsign is free; Restore asks for another on the spot; Rename on the Archived list (D286, D295)',
  PO11: 'the admin’s member view and back; a member has no switch (D292)',
  PO12: '"Post in" reads just "Post in" (D300)',
  /* [WARN-HIDE-KEPT] (1 Oct 26 — D469, D471, D472, D475). Register:
     docs/superpowers/specs/2026-10-01-warn-hide-behaviour-register.md */
  WH1: 'a hidden warning is kept with its day across a reload, and the next edit keeps it saved',
  WH2: 'hidden for everyone: a sign-in does not bring it back',
  WH3: 'while hidden the pucks carry no flag for that item; a man with two warnings keeps the other\'s',
  WH4: 'its line stays in place, struck out, with the flag-again; no "N hidden" fold',
  WH5: 'it is not counted, and the count line says nothing about it',
  WH6: 'every issue hidden: a quiet "No issues" bar that still opens the list',
  WH7: 'View-only Sched and a look draw it struck with no button; a look shows the version\'s own hides',
  WH8: 'on a published day a hide is one pending change on every count and drops the four',
  WH9: 'the published face keeps the flag until the amendment; each version keeps its hides',
  WH10: 'a hide is tied to that exact warning; a rename is not the situation changing',
  WH11: 'a scheduler\'s alone, an Undo step, and the history says who hid what',
  WH12: 'the week-edge mark and the preview follow next Monday\'s own hide',
  WH13: 'every mark the rules write belongs to a warning of its own',
  /* [INSIGHTS-WHICH-COPY] (1 Oct 26 — D477, D478). Register:
     docs/superpowers/specs/2026-10-01-insights-which-copy-behaviour-register.md */
  IN1: 'Insights counts each day\'s latest published version; the working copy only for a day not yet published',
  MIX1: 'mission tracking defaults Off and remains separate from warning rules',
  MIX2: 'exact DS/RED/RED AIR is automatic Red; conditional cues are not guessed',
  MIX3: 'context v1 uses supported normalized mission and sorted unique cue clauses',
  MIX4: 'one formation role follows unchanged seat/cancellation/standby counting',
  MIX5: 'qualifying own edits ask; unchanged tabbing/enabling/Later never burst',
  MIX6: 'text saves before a separate answer; Later records no answer',
  MIX7: 'reset/navigation/context/version changes invalidate stale offers',
  MIX8: 'answer changes only the separate annotation, never signed programme',
  MIX9: 'published and working wording use independent immediate answers',
  MIX10: 'fresh template seeds are validated and day/answers undo or roll back together',
  MIX11: 'central permission guards refuse member/guest/pending/Off/forged role writes',
  MIX12: 'role saves use the real sealed pipeline, retry/replay and empty/malformed hydration',
  MIX13: 'role Undo/Redo restores exact records with correct week/day landing',
  MIX14: 'answer/correction history names actor/date/sides; no-op/refusal adds none',
  MIX15: 'twelve/all/reset, unresolved total bars and escaped/fallback labels share one renderer',
  MIX16: 'desktop and phone Board doors open the topmost shared Insights modal',
  MIX17: 'an open question stays through an unrelated edit on the same day and still answers afresh (D535)',
  MIX18: 'the read-only published Remarks door keeps its amendment mark',
  /* In-time / Rally — D497–D507; 2026-10-02-rally-behaviour-register.md */
  RT1: 'formation-only scope is resolved separately for IN and RALLY, specific before wide',
  RT2: 'first-valid clock and immediate-rally grammar preserve optional legacy reporting',
  RT3: 'report later than flight take-off is prior day; earliest actual duplicate wins',
  RT4: 'shared report reaches work span, header and today-only bands without changing shift rules',
  RT5: 'wrong stage pair is named while editing; draft saves and equal stages are allowed',
  RT6: 'first publication, AL and reissue refuse atomically, independent of warning visibility',
  RT7: 'existing reporting editor doors, Escape/delete, history and read-only authority stay intact',
  RT8: 'nominal OIL and ordinary busy versus SANS windows retain their own definitions',
  /* In-time / Rally lines dragged into order — D593, D594; 2026-10-02-rally-behaviour-register.md, ITD1–ITD3 */
  ITD1: 'In-time / Rally lines drag into order on the Scheduler Board only, never on the week',
  ITD2: 'a new order on a published day is a pending change; dragged back it nets to nothing',
  ITD3: 'Auto sort and Sort all order the lines by time: evening-before first, no clock last',
  /* [RALLY-PER-FORMATION] — each formation's own R box, D1026–D1034; 2026-10-02-rally-behaviour-register.md, RB1–RB7 */
  RB1: 'a formation’s R box counts as a typed rally: the earliest applicable in-time or rally starts its report',
  RB2: 'a whole-wave in-time stays everyone’s; a typed line saying RALLY is read as before',
  RB3: 'an empty R box counts as nothing entered: the nominal report',
  RB4: 'the week draws R over B and TO over LD; the board one line on a desktop, stacked where pucks take their own row',
  RB5: 'a suggested time sits faint inside its empty box; one tap places it, Tab fills nothing',
  RB6: 'the default rally is take-off less the one Logic setting, the same time + In-time fills',
  RB7: 'on a published day a changed R box waits for the next amendment',
  /* [OIL-WORK-START] — D591, D592; 2026-10-06-oil-work-start-behaviour-register.md (it replaces RT8's "nominal OIL" half) */
  OWS1: 'the OIL day of a flying line starts at its earliest applicable entered in-time / Rally',
  OWS2: 'nothing entered or readable: the nominal report time',
  OWS3: 'an evening-before report lengthens its own day only',
  OWS4: 'the day still runs first start to last end, breaks included',
  OWS5: 'standby lines, other rows, cancelled and unreadable lines and D49 are unchanged',
  OWS6: 'a published version keeps the three Logic values; credit, times and face figures hold still',
  OWS7: 'a Logic change that would move published OIL is one pending change; sign-offs fall; clears when put back',
  OWS8: 'publishing again applies and keeps the values of the day it is published',
  OWS9: 'an in-time changed after publishing moves OIL only when the day goes out again',
  OWS10: 'a version with no kept values still reads, and raises nothing',
  OWS11: 'sign-offs fall when a later Logic change would alter the OIL of the day they signed',
  OWS12: 'an SC shift with its B (in-time) filled earns OIL from that in-time (D606)',
  OWS13: 'the pending list says whether a man’s OIL changes, and from or until when it counts (D2054)',
  /* [GROUP-INPUT-ONE-ROW] — docs/superpowers/specs/2026-10-11-group-input-one-row-behaviour-register.md (11 Oct 26). */
  GI1: 'a box typed on a request\'s row changes the request (D739, D740)',
  GI2: 'no change made from the schedule makes an on-time input read late (D741, D742)',
  GI3: 'hours typed from the schedule keep a Yes at the new amount, with no question (D739 reading 4)',
  GI4: 'the rows of one shared input carry one mark and stand together (D661, D735)',
  GI5: 'a shared input is drawn as one row and one line; the Unavailable list a row a man (D661, D737)',
  GI6: 'a person put on an input\'s row joins the input; the seat he came from keeps him (D755; first D734)',
  GI7: 'the man added takes the input\'s OIL answer while everyone carries the same one, else he is asked (D738, D744)',
  GI8: 'a man added from the schedule is never marked late (D741)',
  GI9: 'a person taken off an input\'s row leaves the input; the last one is refused (D755, D757)',
  GI10: 'dragged to another place he leaves the input and lands there in one step (D755)',
  /* GI11 (D745 - an ALL AVAIL on the row comes off with its man) and GI19 (that leaving is one change waiting) were
     SET ASIDE by D755 with the one-rule build, 12 Oct 26: the placeholder is one of the input's own people and is
     tied to no man. The ids are not re-used. */
  GI12: 'a box typed on an input\'s row is everyone\'s; on the Unavailable list one man\'s part (D735, D739, D737)',
  GI13: 'an input is ONE row: its buttons, its drag and its LATE mark are that row\'s (D755, D756)',
  GI14: 'the window opened from the schedule on a shared input is everyone\'s (D748)',
  GI15: 'the belt refuses a raw write to any place of an input\'s row; a row nobody filed is written as ever (D755)',
  GI16: 'a published day counts an input once; one person taken out or added is one each (D736)',
  GI17: 'what goes out is the count the day head showed; Discard counts what a load would put back (D736, D109)',
  GI18: 'one line naming the input and its people (D736, D663)',
  GI20: 'a person added to a row the issued day held wears his mark on his puck (D93)',
  GI21: 'the board row\'s coloured line stands clear of its pucks and buttons (D747)',
  /* [OIL-ASK-NOTIFY] (D780–D783, 12 Oct 26) — docs/superpowers/specs/2026-10-12-oil-ask-notify-behaviour-register.md */
  ON1: 'a swap that raises the OIL question is not made until it is answered — nothing moves (D783)',
  ON2: 'answered, the change and the answer are one command, one Undo (D783, D762)',
  ON3: 'a person added where the input has no answer waits the same way; answered, he is put in at once (D783)',
  ON4: 'a move from one input to another waits on the second input\'s question (D783)',
  ON5: 'every way of putting a person on the row reaches the same wait; a working day asks nothing (D783, D754)',
  ON6: 'not answered: nothing made, nobody told, and a bar that stays with Answer OIL and OK (D783)',
  ON7: 'Answer OIL asks afresh — a changed row says so; the wait and the bar end with the week, page and sign-in',
  ON8: 'on a published day nothing waits to go out and no sign-off falls until the answer is given (D103, D783)',
  ON9: 'the same rule at the Unavailable row\'s drag and the Inputs calendar\'s date drag (D780, D783)',
  ON10: 'the one list holds every input on the programme with an unanswered day in the run, read live (D782)',
  ON11: 'the list\'s Save is one command; only its unanswered days of the run are written; schedulers only (D782)',
  ON12: 'a working day made a holiday tells every scheduler once, inside its command, and opens the list (D780, D783)',
  ON13: 'every door that makes a holiday tells the same way; nothing to answer, an Off day, a Saturday tell nobody',
  ON14: 'the holiday\'s Undo takes its notices; its Redo brings them back unread (D780)',
  ON15: 'the bell line counts what is left, read live; at nothing left it is gone; one line a holiday (D781, D783)',
  ON16: 'the line opens the one list; a scheduler is not sent to a single question the line covers (D782, D769)',
  /* [STANDBY-FLIES] — D1042–D1046, D1060–D1065; docs/superpowers/specs/2026-10-19-standby-flies-behaviour-register.md */
  SF1: 'a standby shift with its B or R typed flies whole, SPARE rows included (D1044, D1045)',
  SF2: 'a row ticked Flies by hand flies alone, never its shift; a second tap takes the tick off (D1061)',
  SF3: 'a cancelled shift or row never flies; a row of a typed shift is taken out by its own CX, never unticked (D1045, D1046)',
  SF4: 'a flying row is checked as an SC MAIN is, its day from the earliest of R, B and START to END, nothing added (D1045)',
  SF5: 'a flying row counts as a jet and a sortie; a row with nobody seated does not (D1045, D1062)',
  SF6: 'a flying row earns OIL by default (D1042)',
  SF7: 'the lit Flies chip on all three screens, the dashed one a button on the Scheduler Board only (D1060, D1063, D1064)',
  SF8: 'a faint dash in the empty R and B of a standby line on the board (D1065)',
  SF9: 'a standby shift that flies with no START or END says so, as an advisory',
  SF10: 'a hand tick on a published day waits for the next amendment',
  /* [ALL-AVAIL-AS-MEMBER], the one-rule build (D753, D755, D756, D760, D762, D763, D767–D771, 12 Oct 26) —
     docs/superpowers/specs/2026-10-12-one-rule-behaviour-register.md, OR1–OR55 (wired 14 Nov 26, [ONE-RULE-LEFTOVERS] (1)).
     Where a line is held only IN PART the register says which half, and what holds the rest. */
  OR1: 'an input is ONE record listing its people in the order they joined — one step, one Undo (D756)',
  OR2: 'an old-shaped record reads as a one-person input and is rewritten when who is in it changes (D759)',
  OR3: 'what one input may hold is held at the save — someone, nobody twice, one placeholder, a medical one person\'s',
  OR4: 'the rules about one man\'s day read one frozen line a named person, none for a placeholder (D756)',
  OR5: 'two routes to the same people end the same — input, row, card, bar, OIL claim, crowd and count (D755 (a))',
  OR6: 'a row made before the build is re-made once, whole: what stood on the ROW alone comes off (R6, R23)',
  OR7: 'a person put on the ONLY person\'s puck replaces him; from a seat the two swap; on several he joins (D755 (2))',
  OR8: 'a drop or a save that cannot apply is refused with its reason, and nothing changes (D755 (4), D753)',
  OR9: 'one man\'s Unavailable row of an input of several is his own address — landed on, and dropped on (D737, D759 (4))',
  OR10: 'ALL AVAIL / ALL is one of the input\'s people: joins, never replaces, stays, alone it is the last (D750, D753)',
  OR11: '"Several people" offers ALL AVAIL and ALL — one of them, greyed with the reason where it cannot (D753 (2))',
  OR12: 'the men behind ALL AVAIL follow the one OIL answer; a man named in it is not in its crowd (D753, D762)',
  OR13: 'ALL AVAIL taken off ends the switch-offs made behind it; a named man leaving does not (R13, R20)',
  OR14: 'an input\'s size in words counts the people and says ALL AVAIL beside them (D702)',
  OR15: 'an input has ONE OIL answer for everyone in it — one claim an input (D762, D755 (1))',
  OR16: 'the filer, everyone named in it or an admin gives its one OIL answer; no answer of one\'s own, no "Your OIL" (D762, D4760)',
  OR17: 'only the scheduler leaves one person out, in OIL Earn — each puck its own switch (D762)',
  OR18: 'an unanswered OIL question goes to the filer\'s bell alone, and "by" passes on when he leaves (D762, D759 (7))',
  OR19: 'the OIL question opened from the schedule closes its dialog with the sheet, answered or not (R18)',
  OR20: 'a day that went out before the build keeps the OIL it went out with (D48, D142)',
  OR21: 'the input\'s ONLY person changes it in full, whoever filed it (D655, D763 (2))',
  OR22: 'its filer and everyone named in it change it for everyone, also after a scheduler has put someone in (D4239, D4760)',
  OR23: 'anyone in an input may always take himself out, and his own Undo puts him back (D755 (3), D763)',
  OR24: 'whoever is named in an input adds people to it; one who may not change it adds nobody — at any door or the save (D763, D4760)',
  OR25: 'the one person of an input may add people to it, and adding people never changes who filed it (D763 (2), D4665)',
  OR26: 'a member never hands an input filed for him to another person — a scheduler\'s (R16)',
  OR27: 'a person the window adds after the cut-off reads late alone; one taken off marks nobody late (R17)',
  OR28: 'nobody\'s place in an input is forged — a member\'s save names HIM and leaves the others as they were',
  OR29: 'the only named person beside ALL AVAIL / ALL changes it for everyone, whoever filed it (D4760)',
  OR30: 'a CX, the red box and "information only" on an input\'s row are the INPUT\'s — one step, one Undo (D760)',
  OR31: 'the marks go where the input goes, and nothing stays behind (D760, changing D468)',
  OR32: 'only a scheduler sets or clears a mark; a member\'s Undo never takes a scheduler\'s CX off (D760 (2))',
  OR33: 'a cancelled or information-only input is silent — no OIL, no clash, no day worked, its people free (D760 (1))',
  OR34: 'on a published day a CX on or off is ONE change waiting; on and off again is nothing (D760 (3))',
  OR35: 'what waits to go out says the mark in a row\'s own words (D760 (3), D99)',
  OR36: 'the change history has the input\'s own line for each mark; no reason reads "cancelled"',
  OR37: 'a cancelled input\'s card and List row: the CX tag, the struck title, the red reason (D767)',
  OR38: 'on the month\'s bar a cancelled input is struck and faded — no tag, no reason (D767)',
  OR39: 'a cancelled input keeps its place in the day\'s order (D768)',
  OR40: 'on the schedule\'s own line: the red tag with its reason, the name struck, the line not struck (D767 (3))',
  OR41: 'a cancelled input stays listed and counted (D760, R8)',
  OR42: 'its own window says it is cancelled, and nothing in the window cancels it or brings it back (D771)',
  OR43: 'who the bell tells: the people in it and its filer — never the maker, the crowd, the archived (D755 (3), D757)',
  OR44: 'what tells, in its words, an OIL answer too (D4762), and info only where a Yes hangs on it (D4763); the red box and a no-change save tell nobody (D760)',
  OR45: 'one save tells a person ONCE, what touches him first (R32)',
  OR46: 'an unread notice lights the bell; a tap goes first to an OIL question, an access request or a bug report (D769)',
  OR47: 'a tap on a line opens the input and reads it; "Mark all read"; his newest thirty; "Nothing new" (D769)',
  OR48: 'reading is his own record, never an Undo step; the maker\'s Undo takes the notices away (R11, T18)',
  OR49: 'the app\'s own taking out — a delete, a posting — tells the others with no name, and him nothing (R12)',
  OR50: 'a member\'s notice rides his own change, names him, goes to another — only his Undo removes it (D200)',
  OR51: 'what is nobody\'s act tells nobody — a week loaded, a publish, a load, a template (R36)',
  OR52: 'a man given an input of his own out of a shared one is told what changed for HIM, once',
  OR53: 'the bell\'s list closes on a press outside, Escape, a second tap, a sign-out; the board\'s is the same list (D769)',
  OR54: 'a person or ALL AVAIL dragged from one input\'s row to another\'s is ONE change waiting, said as a move (D109)',
  OR55: 'the men behind ALL AVAIL ride on the input\'s own change — never a second "what this day earns" line (D736)',
}

/* Rules with no test naming them on 20 Sep 26. The check fails if this set
   GROWS. Shrink it as the [S4-BUGHUNT] scenarios land their named tests. */
/* OIL19 (the info-only wording) and OIL26 (the storage reset, which its own boot
   tests exercise by version rather than by name) are the two OIL rulings no test
   names yet — both are wording/version facts checked by eye in the live-view
   pass, and they are listed here so they stay visible rather than silent. */
/* The AMENDMENT rules below had no test that pins them WHOLE on 24 Sep 26 (the re-test's mapping, in the
   register's §Coverage): most are pinned in PART, AM7 and AM44 by nothing. Named-by-nothing is the honest
   state, so they are baselined here to stay visible; shrink the list as each gains a whole-rule test. */
const BASELINE = new Set(['Q9', 'Q11', 'Q12', 'Q15', 'OIL19', 'OIL26',
  'AM7', 'AM8', 'AM15', 'AM17', 'AM25', 'AM26', 'AM27', 'AM30', 'AM36', 'AM37', 'AM39', 'AM44', 'AM45', 'AM48', 'AM48a', 'AM49', 'AM49b', 'AM50', 'AM51b', 'AM51c', 'AM51d', 'AM51e', 'AM51f', 'AM51g',
  /* AM55: a long bubble scrolling is layout, which the test browser does not have: the walk proves it (25 Sep 26) */
  'AM55',
  /* OR20: pinned only by the engine's own tests — src/engine/oilev.test.ts "a day issued before the one-rule build keeps
     the OIL it went out with (D48, D142)" and src/engine/oilplaceholderclaim.test.ts. The job that wired the one-rule
     register (14 Nov 26) was kept out of src/engine/ by its brief, so the id is not yet written there: write "(OR20)"
     into that describe's title the next time the engine's tests are opened, and take OR20 out of this list. */
  'OR20'])

const TEST_DIRS = TEST_DIR_NAMES.map((d) => join(ROOT, d))
const files = testFiles(ROOT)
/* no test files at all means the script was run from the wrong place, not
   that every rule lost its test — say so rather than raising 26 alarms */
if (!files.length) {
  console.error(`FAIL — no test files found under ${TEST_DIRS.join(' or ')}.`)
  console.error('Run this from the repo (npm run rulecheck), not from a copy.')
  process.exit(2)
}
const haystack = files.map((f) => readFileSync(f, 'utf8')).join('\n')

/* namesId: `(?!\.\d)` — a drawing's path ("Q11.5 35.8") is not a test naming Q11 (Astra's read, 8 Nov 26 — Q11 had
   left the baseline on that coincidence and a review note's "Q11") */
const unnamed = Object.keys(RULES).filter((id) => !namesId(id, haystack))

const added = unnamed.filter((id) => !BASELINE.has(id))
const cleared = [...BASELINE].filter((id) => !unnamed.includes(id))

console.log(`rulecheck: ${files.length} test files, ${Object.keys(RULES).length} rulings`)
console.log(`  named by a test : ${Object.keys(RULES).length - unnamed.length}`)
console.log(`  named by nothing: ${unnamed.length}${unnamed.length ? ` (${unnamed.join(', ')})` : ''}`)

if (cleared.length) {
  console.log(`\n  ${cleared.length} now covered — remove from BASELINE in this file: ${cleared.join(', ')}`)
}

if (added.length) {
  console.error(`\nFAIL — ${added.length} ruling(s) no test names, and not in the baseline:\n`)
  for (const id of added) console.error(`  ${id} — ${RULES[id]}`)
  console.error(`\nName the rule in a test ("... (${added[0]})"), or add it to BASELINE with a reason.`)
  process.exit(1)
}

console.log('\nrulecheck OK')
