# [PAGES-FOLLOWS-MAIN] — the read of the working-guide changes (pull request 910), chat 293, 5 Dec 26

You are a fresh, blind reader of a change to the working guides — the rules that tell the agent how a change reaches the
owner (D70, D1761, D1770). You did not write it and have seen no other reader's report; do not open `HANDOFF.md`'s blocks
or any `*-report.md`. Read only; change no file. Your final message is your whole report, its first line naming your
model and the commit you read.

## What changed, and why

His rulings — read the full rows first: `grep -h '^| D3353 \|^| D3355 \|^| D3356 ' .claude/decisions-full/*.md`. In
short: every link sent to him for a look is GitHub's — each pull request's own preview link
(`https://seejiaokai.github.io/Raptor/pr/<n>/`), each keeping its own saved data; on his "merge live" the main GitHub
link shows `main`; a Vercel link only when he asks; Vercel builds `main` only, and a live build its daily limit refused
is brought up to date by the chat once the limit allows; his Vercel plan is free now.

The changed text — compare each with `main` (`git diff origin/main -- <file>`, or read the file whole beside the rulings):
- `.claude/rules/shipping.md` (an always-loaded rule file)
- `.claude/rules/decisions/how-we-work.md`, the two lines of §Secrets and the repo that changed
- `raptor-port/docs/shipping-steps.md` (the steps the rule file sends the agent to)
- `raptor-port/docs/gates-and-deploy.md` (the new "GitHub links" bullet, the superseded one under it, the free-plan line)
- `raptor-port/CLAUDE.md`, its two lines on shipping and the preview link

## The questions — the narrow brief of a guide read (D70, D811, D1417)

1. Does each change say what his rulings mean — no more, no less? Name any line that adds a rule he did not make, drops
   one he did, or states the agent's own reading as his rule without saying so.
2. Does any changed line contradict another guide, rule file or ruling that still stands (search the rest of
   `.claude/rules/`, `raptor-port/CLAUDE.md`, `raptor-port/docs/shipping-steps.md`, `raptor-port/docs/gates-and-deploy.md`
   for "Vercel", "preview", "Pages", "READY", "Promote")? A line left elsewhere that the change made stale counts.
3. Does any change drop a safeguard — the "merge live" gate, the merge lock, waiting for `main`'s run, never pushing
   while checks run, checking the link serves the pushed build before sending it, never pushing `gh-pages` by hand?
4. Does any change add bulk — a line saying again what another says, or detail that belongs elsewhere?

Each finding: the file and its words, what is wrong, and the exact replacement words. Not a finding: the wording style
alone, or anything about the code (another read covers it).
