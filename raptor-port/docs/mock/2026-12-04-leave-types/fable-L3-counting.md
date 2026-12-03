# L3 — how "Days taken" counts all ten "other leave" kinds (fresh design read, 4 Dec 26, widened)

Covers the five built kinds drawn in the purple-blue "other leave" colour (CCL, FCL, PL, CL, EL) and the five new ones (MRL, MAT, NPM, SPL, ADL).

## What I checked
- Today every leave kind with a balance — LL, OL, OIL, CCL, FCL, PL, EL, CL — counts working days only: a weekend, a public holiday or a day marked Off costs nothing (`charge.ts`, his rule of 3 Sep 26). The one exception is a pilot's unbroken run of 15 or more full days of LL/OL.
- So **EL is counted weekends-free today**; the policy summary says calendar days. PL, FCL and CL already match the summary.
- Days taken reads the same count that brings a typed balance down (`daysTaken` uses the charges; only MED, CSE and OD count every day drawn). So L3 also decides how a tracked balance comes down.

## Recommendation (A): two rules, fixed per kind

| Kind | Days taken counts | Change from today? |
|---|---|---|
| CCL child care | working days | no — **assumed; not in his pictures, must be checked** |
| FCL family care | working days | no |
| PL paternity | working days | no |
| CL compassionate | working days | no |
| MRL marriage | working days | new kind, today's rule |
| EL embarkation | every day drawn | **yes — weekends and holidays now count** |
| MAT maternity | every day drawn | new kind, new rule |
| NPM no-pay maternity | every day drawn | new kind, new rule |
| ADL adoption | every day drawn | new kind, new rule |
| SPL shared parental | every day drawn | new kind — **assumed, must be checked** |

- "Every day drawn" is the rule MED already follows: each day the leave shows on the grid counts, weekend or not.
- The flexible later part of MAT/ADL needs no extra control: the person files only the days actually taken off. A Friday and the next Monday filed as two days count 2. The app never needs to know which part is "the first continuous block".
- Rostered weekend duty using up leave (FCL, CL, PL): **do not try.** The app cannot know a day he "would have been rostered". On trust it changes nothing; for a tracked balance the admin types the figure again.

Why: one rule a person can predict per kind; the long kinds agree with the official form; no new button; the same count serves Days taken and a tracked balance; only one built kind (EL) changes.

Its one weakness: flexible days of a long kind dragged as one stretch across a weekend (Fri–Mon) count 4, not 2. The cure is filing them as separate days.

**Worked example.** Echo (WSO) takes MAT from Mon 2 Mar to Sun 29 Mar 2026, then two flexible days, Fri 10 Apr and Mon 13 Apr, filed separately: **MAT 30** (28 + 2). Viper (pilot) on EL Fri 6 – Tue 10 Nov 2026: **EL 5** (3 today). Echo's FCL of Fri 4 – Mon 7 Sep 2026: **FCL 2**, as today.

## Alternative (B): all ten count working days, as leave does today
Nothing to build in the counting and no built kind changes. Same examples: **MAT 22** against 30 on the official record; **EL 3** against 5; FCL 2. The admin's figure disagrees with the form for every long block and every EL, and a tracked balance of those comes down too slowly.

## Options weighed and set aside
- **Count by shape** (a stretch crossing a weekend counts every day), for all ten: an ordinary Fri–Mon of FCL, CL or MRL would suddenly cost 4, against the policy. Limited to the long kinds it gives A's answers but is harder to say and test.
- **A "continuous / flexible" choice when filing:** exact, but a new control on every filing door, a new stored fact, new words to approve and a new way to pick wrong — to refine a figure that is on trust. Can be added later without undoing A.

## Question card (draft)
**Do weekends count in Days taken for the other-leave kinds?**
- **Example:** Echo (WSO) is on maternity leave Mon 2 Mar – Sun 29 Mar 2026: 28 days on the calendar, 20 of them working days.
- **Today:** CCL, FCL, PL, CL and EL all count working days only; weekends and public holidays are free.
- **A (recommended):** the short kinds — CCL, FCL, PL, CL, MRL — count working days; the long kinds — EL, MAT, NPM, ADL, SPL — count every day, so Echo shows 28, matching the official form. Only EL changes from today.
- **B:** all ten count working days — Echo shows 20; nothing changes, but the long kinds will not match the form.

## Knock-ons
- **EL narrows his own rule of 3 Sep 26**, which named EL among the kinds whose weekends are free. Under A the card itself asks it; the ruling's record must name that rule as narrowed, and the documents stating it be corrected.
- **Build (A):** a per-kind "counts every day" setting read by the charging code, so Days taken, the balance coming down, the pending tags and the person window agree — never a separate count in Days taken alone. A half day counts 0.5, on a weekend too. The post-in rule is unchanged.
- **Tracked EL balances** already typed re-count by themselves (figures are derived); the store is demo data, so nothing to migrate.
- **Pilot's LL/OL run:** untouched; every one of the ten breaks a run, as today.
- **Grid and manning:** unchanged.
- **Balances page:** Days taken gains five columns (11 → 16); the phone layout needs a look. The rulings page line and the code note saying leave kinds are "weekends free" must be restated.
- **Walk list:** EL over a weekend and a holiday; a long block over a period's end and 1 Jan; flexible days filed singly and dragged Fri–Mon; a tracked MAT and a tracked EL balance coming down; CCL, FCL, PL, CL unchanged.

## Readings (my assumptions, to confirm)
1. "Working days" means the app's own: Monday to Friday, less public holidays and days marked Off — never a person's own roster.
2. CCL counts working days and SPL every day: both assumed, neither in his pictures.
3. The policy summary is an AI's reading, likely but unchecked.
4. That these ten are exactly the kinds in the "other leave" colour is taken from the coordinator; I did not check the grid's colours.
5. No entitlement figures go into the app or the project; 28 days is only an example length. Working-day figures assume no public holiday is marked on the example days.
