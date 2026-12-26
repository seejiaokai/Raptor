# Draw what stands where "N new" stood (chat 600, 26 Dec 26, [DRAFT-COUNT-HANDOVER])

You are a fresh Opus on high thinking. You make a mock-up for the owner, who is not technical and schedules a fighter squadron's flying. Three ways are drawn from the REAL app, in a throwaway copy; nothing you change there is kept. You decide nothing for him.

## Why
"N new" on a day tells a scheduler how many changes other people made since they last pressed "✓ Mark all as seen". Its last version hides an everyday change (an In-time line added, put in order by Auto sort, then taken off by someone else). By his rule D4580 the number comes out until the database step. What stands in its place is drawn for him first (D1625). Why he wanted "new" at all: D3465, one scheduler takes over a day another planned. Read the full rows first, in the shell: `grep -hE '^\| (D4580|D4583|D3465|D3462|D4290|D3501|D3959|D3964|D169|D118|D170) \|' .claude/decisions-full/scheduler.md`; and `.claude/rules/decisions/scheduler.md` §History and undo; `raptor-port/docs/design-practices.md` by its checklist for a mock-up; how-we-work-when-needed.md §Mock-ups and question pages.

## Settled already, not to be put to him (rows opened by the host, 26 Dec 26)
D4580: the number comes out until the database step. D3501: a heading shows "N pending", else what is new, else a History clock with no number; no "N changes". D4290: which tab each count and clock opens. D4299, D4198: two weeks after the week ends "new" stops. D3959: View-only's issued face, the clock alone. D3964: the colours. Every way below keeps these. **Open, and what the page asks:** what becomes of the gold dot, the "New to you" list, "✓ Mark all as seen", the NEW and OG tags once the number is out. D3462 (a change put back before you look leaves no dot) is the rule B would bend: its cost on the page says so in plain words. C is on the page because he was told he would see it beside; it goes against D4580, and its cost says so.

## The three
- **A. Everything about "new" goes.** No "N new" chip, no gold dot on "N pending" or on the window's day picker, no number on the top clock or the Board's History, no "New to you" tab, no "Mark all as seen", no NEW tags, no OG tag. A draft day with changes shows its plain History clock. "N pending" opens "To go out". Clocks open "All changes".
- **B. The number goes; a gold dot and the list stay.** Where "N new" stood on a draft day: the History clock with the gold dot "N pending" already wears. The top clock and the Board's History: the same dot, no number. "New to you" stays as a tab WITHOUT a number and lists every change others made since you last marked, worked line by line as the live app does (`isNewToMe` on each history line, `linesOf(netRows(...))`, NOT `newPlaces`), with its NEW tags and "✓ Mark all as seen". "N pending" keeps its dot. The OG tag as the live app places it.
- **C. The live app's older number stays**, as on `origin/main`: one for each history line. On the branch's new heading, with nothing else changed.

Find each place yourself too (`src/ui/html.ts` dayNewToYou, the day chip and the ⓘ Day details panel; `Shell.tsx` weekNew; `SchedBoard.tsx`; `ChangesWindow.tsx`; `changesopen.ts`; `changesmodel.ts` freshOf, dayCounts, ogPlaces; `scheduler/20-changes-quals.css`). Report any place A or B leaves odd.

## The scene, the same for all three
Saber marks everything seen. Hunter then, on Wednesday (a draft day): changes one flying start, adds a man to a Ground item, and does the find's In-time removal (Saber's own "+ In-time" and Auto sort first, before Hunter; use a wave where the line really moves, Monday or Tuesday WAVE 1 if Wednesday's does not, and then keep the whole scene on that day). Hunter also changes a start and puts it back by hand, so that B's and C's cost shows (a change put back still counts). On a second day, published, Hunter makes one change that is pending. Saber signs in and looks. Real sign-outs and sign-ins.

## Pictures, 2x
Desktop 1500 wide and phone 390 wide (touch): the day headings; the top bar's clock; the window as it opens from the day's clock, and from "N pending"; the Board's bar on desktop. For each way: one desktop and one phone picture, cut to what it shows, the changed places marked with an orange ring, a few plain words on it. Also "today" (the live app) for the same scene, https://seejiaokai.github.io/Raptor/ .

## How
Your copy: `{DIR}/600/fable1`, work in its `raptor-port/`. Three small throwaway patches, one at a time: change, `npm run build`, picture, `git checkout -- src`. Save each patch to `{DIR}/600/draw/`. An earlier presser's helpers: `{DIR}/600/walks/press2/lib.mjs` (sign-ins, headings, window, marks; its P points at another copy: copy the file to your folder and point it at yours; its live mode too). Start browser scripts with `node --import=file://<your copy>/raptor-port/scripts/pc-browser.mjs`. Ports 4640 and up. Never print a password. Write scripts with the file tools, never typed into the shell; no `sed -i`. One wait a step, at most 4 minutes; longer runs in the background. Touch nothing outside your copy and `{DIR}/600/draw/`; stop only what you started.

## The page
One HTML page, `{DIR}/600/draw/new-out.html`, self-contained (pictures as data URIs, each under about 400 KB), readable on an iPhone, light and dark. Tapping a picture opens it larger with a Close. In plain, everyday words, the app's own names for things, short:
1. The example in two or three sentences, with roles: Saber (scheduler taking over), Hunter (scheduler before).
2. For each way: a one-line name, its picture, "What you gain", "What it costs" (honest: for A nothing tells a scheduler taking over that anything changed; for B a change put back still shows the dot, and you must open the list to know how much; for C the number often reads too high: 4, 5 and 7 for 1 were seen).
3. One question at the end: "Which one: A, B or C?" Leave the recommendation to the host: put the text `<!--REC-->` where it goes.
No ruling numbers, no code names, no em dashes.

## Report, your final message, at most 300 words
The page's path; each picture's path; what each way reads in the scene at each place (heading, clock, tab), in a small table; every place that came out odd; what you did not check. If a claim on the page was not seen on screen, say so.
