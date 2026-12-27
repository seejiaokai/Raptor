# D2826's walk — the combined scenario list (chat 218, host, 29 Nov 26)

Two blind designers, each blind to the other (D2443): GPT-6 Astra (`2026-11-29-msq-s2-d2826-scenarios-astra.md`, its
S01–S36 below as **A-S01…**) and a fresh Fable 5.2 (`…-scenarios-fable.md`, its S1–S35 and variants as **F-S1…**).
The host combined them; nothing of either is dropped — each walker runs the listed IDs from the designer's own text,
which carries the set-up, the EXPECTED line, the pictures and the lessons. Where the two overlap, both IDs are named
and the stricter EXPECTED wins.

## The host's calls on what the designers raised
1. **The move has no on-screen control** (both designers; "Transfer to Sqn" waits for the Transfer step, D2659).
   **The host's call: the move is PLANTED as a fixture before sign-in**, the way chat 204's drawing did
   (`scripts/handpass/n204/draw-q25.mjs`, its `writeHome`; `scripts/handpass/msq/msq-rs-lib.mjs`): his old squadron from
   1 Jan, the new one from the move day; reload, sign in, then everything else through the app's own controls. Astra
   read D2955 as forbidding this; D2955 is about which roads count as FINDINGS, not about how a walk sets up a world it
   has no control for. Every fault found on a planted move is re-checked against the real door the move will use
   (`state/accounts` or the posting door) by a test, and the sheet says the move itself was not pressed (F-M1).
2. **The pre-redraw press** (F-S7/S8/S9/S12, A-S11/S18): the clock is paused just past midnight with the page
   clock facility (Playwright `page.clock.pauseAt`), before the app's own wake at 00:00:01 — the browser's clock, no
   app routine called. If a branch is not reached, it is reported NOT EXERCISED, never a pass.
3. **The guard rail's refusals** (a pick, the member view, a bell line to another squadron while the form is typed)
   are still built — D2825 removes them in KR's job, not built. A refusal seen there is recorded and NOT counted as a
   D2826 fault (A-S27, F-S30 — walk them, report what is seen, label it KR).
4. **Readings to picture for his look, not faults unless they break a ruling:** the (f) words for a man with no row
   (F-S12, F-M3); the self-contradicting sentence when he moves TO the squadron the form is on (F-S34, F-M2); the
   door's "Only an admin can add…" reachable by Hunter, an admin (sheet flag F); the refresh card and the note shown
   together (sheet flag C).

## The three walkers (fresh Opus each, its own browser worlds, the one frozen build at http://localhost:4861/)
- **Walker A — Saber's own move** (master admin, keeps Admin): F-S1, F-S1b, F-S4, F-S5, F-S5b, F-S6, F-S7, F-S9, F-S13,
  F-S13b, F-S13c, F-S15, F-S16, F-S17, F-S18, F-S19, F-S20, F-S21, F-S22, F-S24, F-S25, F-S26, F-S27, F-S28, F-S30,
  F-S31, F-S32, F-S33, F-S34 (Saber's half), F-S35; A-S01, A-S03, A-S05–A-S13 (Saber's halves), A-S27.
- **Walker B — Hunter's own move** (142's admin with Plan of 149, loses Admin) **and the other side**: F-S2, F-S2b,
  F-S2c, F-S3, F-S8, F-S14, F-S23, F-S34 (Hunter → 149); A-S02, A-S04, A-S05–A-S08 (Hunter's halves), A-S10 and A-S12
  (Hunter's halves), A-S29 (a posting overseas — rights lost with no move), the state tables' Hunter cells.
- **Walker C — no move: the date, the routes in and out, the everyday round**: F-S10, F-S10b, F-S11, F-S11b, F-S12,
  F-S12b, F-S12c, F-S29; A-S14–A-S26, A-S28, A-S30–A-S36; then BOTH plain-user rounds (F §4 and A's), phone and
  desktop, once more on 150's page after a planted move of Saber.
Every scenario is run on the device(s) its designer names; "both" = desktop Chromium 1536×864 and phone (WebKit touch,
390×844, iPhone letters). Lessons 1–31 as each designer mapped them.
