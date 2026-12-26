# [DB-LIMITS-TEST] — what the practice-tables test tries: the two lists combined (chat 398, 14 Dec 26)

Designed blind by Astra and a fresh Fable (D3402), from one brief
(`../briefs/2026-12-14-db-limits-test-design-brief.md`); their lists whole, as written:
`../briefs/2026-12-14-db-limits-test-list-astra.md`, `../briefs/2026-12-14-db-limits-test-list-fable.md`. Combined by
the host (Opus, chat 398): every try of either list is kept — merged where both proposed the same thing, the higher
priority kept, each row naming its sources (A: Astra's id, F: Fable's id). Not yet put to him; not yet planned; the plan
is red-teamed by Astra and a fresh Opus before anything is built (D3402).

## What both designers put first

- **The one question that decides most of it:** can a save be refused when the record changed since it was read, and
  can several rows be saved all or nothing? Microsoft's database can do both through its own web interface, but the
  code-app library (as read in November and again by Fable today) sends every change as "overwrite whatever is there"
  and offers no all-or-nothing group. So the test first looks for what can stand in: a row whose id the app chooses
  (a second create of the same id is refused by the database itself), a create that carries its related rows in one go
  ("deep insert"), a Power Automate all-or-nothing group, or the app's own "started / finished" record with a repair on
  the next load. Which of these works decides how saving, the day mark, publishing and Undo are built — and so the
  table shapes (C1–C3).
- **Report three verdicts, not one, wherever a change can be lost** (Astra): stopped before it happens, noticed after,
  put right after. Publishing, Undo and OIL earned leave above all.
- **Every permission try runs as an ordinary account, never the test admin** (both): the admin role passes every check.

## Set-up both need (about 4 hours, plus his clicks for the accounts)

- **The environment:** the hosting trial's Sandbox (Dataverse, managed), not a developer environment — unmanaged
  developer environments are suspended from 15 Dec 26 and deleted from 15 Jan 27 (research §Two tenants; hosting-trial
  plan §0). Confirm the type before anything else.
- **Three practice tables, short code `talon`** (D1753): a *day* table (the day's contents as one long text, the "who is
  editing" mark, a change counter), an *item* table (one small row each: an input, a bid, a person, an account, a Quals
  mark, an OIL entry — a "gone" mark instead of deleting, one link to a day, a file column), and an *event* table
  (append-only: the change log, history lines, bell lines, issued versions and signatures, take-over requests, "started /
  finished" records). Both designers chose this same three-way split.
- **A throwaway "limits harness" app** in the same environment — a page of buttons and a log of every call's reply,
  time and request count — never Raptor itself, never the TALON app.
- **Accounts:** his test admin (Saber), his test member (Ranger), and — both designers ask for it — **a third licensed
  ordinary account**, so two ordinary people can race each other (his yes, D4027, 14 Dec 26); Astra adds a fourth for the flows' owner (A may stand
  in, noted). Security roles copied from the IT side's description of their basic role, plus a few narrower ones to see
  what the database itself can hold.
- **One test user given a mail address different from its sign-in name** — without it the email check proves nothing,
  since in a fresh test tenant the two are the same (F:E2, A:I1). Set by his own clicks, the agent naming each page
  (his yes, D4034, 14 Dec 26).
- Pin and record the library, CLI and player versions; the connector rules as D3387; the iPhone for every phone try.

## The tries — 39, grouped (and N1 and E3, added 16 Dec 26 for two other chats; their hours are chat 436's guesses)

Priority: **must** (shapes the tables or a feature), **should**, **could**. Hours are the designers' guesses
(Astra's ran about a third of Fable's); the higher is shown.

### Saving

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| G1 | The harness and the base timings: create, read, change, delete 20 times each in the player, on PC and iPhone; does a save's reply carry the row's version; the exact shape of an error | F:G1 | must | 6 |
| C1 | Two saves of the same record: is the older copy refused, or does the later save win silently? Five routes tried in turn, the gap measured where only the app's own check works | A:S1, F:S1, F:S2 | must | 5 |
| C2 | Two people create the same thing at once (the same Monday, the same OIL entry, the same account link): exactly one wins, using an id worked out from what it is | A:S2, F:S3, F:E5 | must | 4 |
| C3 | One action that writes several rows (a publish: the day, the issued copy, four signatures, the change log): all or nothing? Deep insert, a Power Automate group, a "started / finished" record with repair; the tab killed after each write | A:S3, F:S5 | must | 6 |
| C4 | A save whose answer never arrives, then Retry twice: no OIL awarded twice, no bell line doubled, no deletion undone | A:S4, F:S6 | must | 3 |
| C5 | Quick saves of one row arriving out of order (saved as you go, on mobile data) | F:S4 | must | 2 |
| C6 | An empty, slow or half-finished opening never becomes an editable world or writes demo rows | A:S5 | must | 1.5 |
| C7 | A big day's contents come back exactly — every character, line break and emoji; the largest size that saves | A:S6, F:P3 | should | 2 |
| C8 | Seeing other people's changes: the 30-second check and Fast sync, nothing missed or doubled when five saves land in one second | A:R1, F:S7, F:S8 | must | 4 |

### The day mark and publishing

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| K1 | Two schedulers take one free day at the same moment, 30–100 rounds; a change touching two days while another holds one | A:L1, F:K1 | must | 3 |
| K2 | Idle after 30 minutes by the server's clock; freed on Done editing, sign-out, closing the page, a phone in the background; the take-over ask, one-minute wait and kept copy | A:L2, F:K2–K4 | must | 5 |
| K3 | The same person on another tab or device: the old one cannot send a stale change over the new | A:L3, F:K5 | must | 1.5 |
| P1 | Publishing while an input covering the day changes; two schedulers publishing one day at once | A:P1, F:P1, F:P4 | must | 2.5 |
| P2 | Can the database itself keep an issued version from being changed or deleted; does each issue, withdrawal and reissue keep its own copy and signatures | A:P2, F:P2 | must | 4 |

### Undo

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| U1 | Undo your own change; refuse and name who when someone has since changed the same thing (D148) | A:U1, F:U1 | must | 3 |
| U2 | Undo of one action that changed several rows (a Leave War approval: the input, the absence, history, bell) — clean, with a clash, interrupted halfway | A:U2, F:U2 | must | 4 |
| U3 | Undo of an add, then Redo, with the database's recycle bin off and on | A:F10, F:U3 | should | 2 |

### Who sees and edits what

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| W1 | What the database itself allows each account, beside what the app allows — including from outside the app's screens (the table's web link, the Power Apps data editor) | A:A1, F:W1, F:W4, F:W5 | must | 4 |
| W2 | Rights taken away while someone has work open; what the app is told when access goes (role removed, removed from the group, signed out overnight) | A:A2, A:F9, F:W2, F:W3 | must | 3.5 |
| W3 | Two allowed changes that together break a rule — both removing a different last home admin; two accounts claiming one person | A:A3 | must | 1 |
| W4 | The database's own record of who changed what, beside the app's History; a person deleted and his callsign reused | A:H1, F:W6 | must | 2 |

### Sign-in and joining

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| E1 | Does Microsoft give the app the email, the sign-in name or only the fixed ID (D3455); a user whose mail differs from his sign-in name (no longer needed, D4534: told by where it comes from); reading the mail from the database's own user list | A:I1, F:E1–E3 | must | 4 |
| E2 | Joining: the admin picks the account from a list (is a person in it before his first sign-in?); the first admin of an empty database; two admins handling one access request | A:I2, F:E4, F:E6 | must | 2.5 |
| E3 | **Round 2, added 16 Dec 26 for the Leave War sign-out chat (his ask there: "i think we need to ask the DB chat test it"; his D2205, D4181).** Changing account in one browser window: signed in as account 1, the app open with a change made (words typed in a Leave War bid window; a save left waiting with the connection off); he signs out of Microsoft and signs in as account 2 in the same window — the agent never signs in or out itself. (1) Does the app load fresh for account 2 — nothing of account 1 in memory: no open window, no typed words, no Undo list? (2) A save of account 1's still waiting: lost, sent later under account 2, or sent under account 1? (3) Does Microsoft's sign-out itself reload or leave the app page, or can the old page stay on screen until the next sign-in? If the platform always opens fresh, the web build's sign-out cases (D2205) need not move to the database step. The harness keeps one account per browser profile, so this try needs its own profile and his hands at each sign-in | Leave War chat | must | 2 |

### Speed and cost

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| V1 | With two years of made-up rows: opening the app, a week, the Leave War grid, history, a search's last page — on PC and iPhone; nothing missing at the 2,000 and 5,000 row marks | A:R2, F:V1–V4 | must | 6 |
| V2 | Saving a big day as you go; the biggest single actions (a new week, a publish, a bell line to 150 people) | F:V5, F:V6 | must | 3 |
| V3 | Requests a person uses in a working day against the 40,000 allowance; what happens when the database says "slow down" | A:R3, F:V7, F:V8 | must | 2.5 |
| V4 | How fast the database's room fills — the audit keeping every saved-as-you-go copy of a day included | F:V9 | must | 2 |

### Time

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| T1 | The server's time at sign-in with no server code (D2264); a date stays the same day on devices set to other time zones | A:T1, F:T1, F:T2 | must | 3 |

### Teams and work with nobody signed in

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| M1 | One saved bell line becomes one Teams message on his iPhone, by one flow (D2602): who it is from, how long it takes, 150 at once | A:F7, F:M1, F:M2 | must | 5 |
| M2 | Undo and Teams: a line taken back after its message went; no message sent twice | A:F8, F:M3 | must | 2 |
| M3 | A posting that runs on its date with nobody signed in (a scheduled flow); who the database says made the change. **His yes to it on his test account, 26 Dec 26 ("Yes, test it").** **Widened 26 Dec 26 on his question to chat 599 ("Do u know if it's possible to execute things at a later date? Like post out etc? ... And how to make it happen"):** (a) one daily flow, every window closed, finds a made-up posting that is due and carries it out: how late it starts, and that its "today" is Singapore's date; (b) one run that changes several rows: what is left if it stops halfway, and that the next run finishes it once only; (c) the flow and an opened app doing the same posting at the same moment; the date changed just before; (d) the flow off for some days (made by setting dates back), then on: does it catch up, who is told; (e) no flow at all: a stored "until" date compared at sign-in refuses the person on the day; and the licence and owner the flow needs. Leaning, to be proved or knocked down: one daily flow for everything due, never one a posting; access judged by the date at sign-in; the app's own pass kept as the catch-up. **DONE 26 Dec 26, 22:22 to 22:41: works, (a), (b) and (e) but for midnight itself; (c) and (d) on the made-up Microsoft only, an overdue posting apart, which it caught up: `raptor-port/docs/superpowers/briefs/2026-12-25-db-limits-report.md`** | A:T2, F:M4 | must (was should) | 2, a guess before it was widened |
| M4 | Tapping the message opens the right day; the app posting to Teams itself, as a fallback | F:M5, F:M6 | could | 3 |

**Added to M1 by his words of 24 Dec 26 (D4528):** the message also carries two buttons; the press is saved, and a second question with its own choices follows. Its design is shown to him before it is built. What Microsoft's pages say of such cards: [TEAMS-CARD-BUTTONS] in the backlog. **D4546 (25 Dec 26): tried by hand, a flow he clicks together himself, started by a button; the press is not saved.**

### Raptor's own features (Astra's — the brief's list would have missed them)

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| F1 | The Leave War and Inputs share one absence: approve while the member changes his bid | A:F1 | must | 1.5 |
| F2 | A shared input changes who is on it while another person edits its time | A:F2 | must | 1 |
| F3 | OIL earned leave follows the published day through amendments, a lost confirmation and a removal | A:F3 | must | 1.5 |
| F4 | Two squadrons edit one shared line | A:F4 | must | 1 |
| F5 | A Tracker import interrupted halfway; the first saved chart order while another adds a chart | A:F5 | must | 1.5 |
| F6 | Medical documents kept in the database: an 8 MB photo and a PDF opened on another account and the iPhone | A:F6, F:X2 | must | 3 |
| N1 | **Run in small on 27 Dec 26: the result is in `raptor-port/docs/superpowers/briefs/2026-12-25-db-limits-report.md`.** **First in round 1 (his D4305, 20 Dec 26), after the small saving test (his D4535, 24 Dec 26); added 16 Dec 26 for chat 433 (his D4161–D4163).** A versions table for "N new" — one shared record of each item's past versions, a bookmark per person: each version saved in the same save as the change (all or nothing); a day or week rebuilt as it stood at a person's bookmark, at a realistic size (a busy week, repeated edits, every scheduler and member holding a bookmark); how fast the rows grow, and clearing old versions no live bookmark needs; whether occasional whole-day copies are needed. **Pass mark (D4162):** the time per save and to open a week with the versions table, beside the same actions without it — if it would slow either, he is told before any build. **Also to show (asked by chat 495, 20 Dec 26, after two blind reads of the draft-count design; not a ruling):** can the store give every save a number in the order the saves land, across the whole store, and what does that cost per save and when a week opens? A clock time does not do: a save that arrives late would sort before someone's "Mark as seen" and count as seen. Without such a number the versions way fails, however fast it is (`raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v6/build-plan.md` step 0 item 5 and `design.md` §3.2, branch `claude/draft-count-handover-360`, 2d6ead8619). C3 and V1 answer part; W4 covers the database's own change record. Background: `D:/raptor-work/433/fable/review.md`, `storage-fable.md`, `storage-astra.md` | chat 433 | must | 4 |

### Table shape (Fable's)

| Id | Try | From | Pri | h |
|---|---|---|---|---|
| X1 | Real links between tables or plain ids; a number the database counts up; choice columns' labels; adding a column once data is there; a database function (preview) as a server step | F:X1, F:X3–X6 | should | 6 |

**Totals, by the higher guess:** must about 105 hours, should about 12, could about 3, plus about 4 of set-up. Astra's
own guess for its list was about 40 hours in all.

## The order — two rounds (his yes, D4033, 14 Dec 26)

Since 24 Dec 2026 a small saving test, an early part of C1 and C3, runs before N1 [D4535]: one practice page that he presses himself [D4536]. Since 20 Dec 2026, N1, the speed trial, runs first in round 1 instead of in round 2, straight after his sitting for the test's first look [D4305].

**The figures N1 waits for are in (chat 498, 20 Dec 26; its host's estimates, not his numbers; the app's own side only, in the browser's store):** try both shapes. The whole record each save: about 9.2 KB a day version, 13.9 MB a week, 69 MB over the five tracked weeks. Only the changed boxes: about 0.23 KB, 0.41 MB, 2.0 MB. Both at 300 schedule saves and 40 input saves a weekday. A save gains at most about 1.2 ms on a PC, about 10 ms at phone speed (two rounds only); opening a week gains nothing, save the whole-record shape at phone speed, not settled. Left for N1 alone: the database's own time, and the store-wide number in the order saves land, kept over a reload, never given twice. Peak to try: 10 saves a second over two squadrons, 20 as stress. On branch `claude/draft-count-handover-360`: `raptor-port/docs/superpowers/briefs/2026-12-20-draft-count-step0-speed.md`, its last part; the busy week and harness, `raptor-port/scripts/handpass/draft-count-speed.mjs`.

**Round 1 (decides how saving works and the table shapes; about 57 hours by the higher guess, 61 with N1):** N1 (D4305), G1, C1, C2, C3, C4,
K1, P2, U2, W1, E1, V1, T1, M1 — then a short report to him, the feature designs not yet built checked against it.
**Round 2:** the rest, in the order above; a try made pointless by round 1 is dropped and named. E3 (added 16 Dec 26,
the account change in one window) is round 2's; N1 (added 16 Dec 26, his D4161–D4163) was, until D4305.

## What a pass on his test account cannot prove — questions for the IT side later (nothing goes to them now, D3402)

Both lists agree: the exact rights of their basic role on a new table, and whether a "create and read only" role could
guard issued records; whether Raptor's environment has a stricter connector rule set; who owns the flows (the unit's
role-based account) and on whose allowance; Teams rules for a bot messaging every member; whether everyone's defence
mail equals their sign-in name; when a person appears in the user list; deleted-record recovery (on or off, how long);
whether preview features (database functions, file columns) are allowed; how much database and audit room Raptor gets;
whether their table-building kit sets the column sizes, date-only columns and counters the test used; how long a
sign-in lasts on a managed phone; speed under their network and shared load (measured again at the database step).

## Left out on purpose (both)

Raptor's real tables (the database step, D1749) — the IT side's kit, left out here, builds the practice tables since his D4042 and D4043 (14 Dec 26), so it is tried after all; a server-enforced lock (D1751); the screens and
words of the day lock; Undo of adding a person, archive, restore, delete or a posting (D350); a scheduler who is not an
admin (D785); splitting the database by squadron (D2209); problems only in stored data (D56); Android; plug-ins and
outside connectors; Power Apps push alerts and email alerts (Teams first, D2602).
