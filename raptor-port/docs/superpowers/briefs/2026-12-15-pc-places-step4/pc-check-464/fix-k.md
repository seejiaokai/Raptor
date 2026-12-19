**Chat 464 — rewrite complete, ready for independent review.**

I changed only these two files.

- [step-k.mjs](D:/raptor-work/464/s/step-k.mjs) — rewritten K1–K14 cases.
- [helpers-k.mjs](D:/raptor-work/464/s/helpers-k.mjs) — new observation, console-control and evidence helpers.

I left `trial.mjs` and the repository untouched.

**Checks — NOT RUN**, as instructed. I read back the changes against the review and scheduler code. Windows behaviour remains unverified.

## Findings addressed

| Finding | Change |
|---|---|
| 1 | Independent lock watcher records observations throughout each press. Uncertain ordering is inconclusive. |
| 2 | Requires advancing ticks from all three processes and B's waiting message. Missing or equal timestamps cannot pass. |
| 3 | Required waits have deadlines and stop the case when unmet. |
| 4 | Checks Windows' delivery response and independently observes interruption and exit. |
| 5 | Creates a fresh, uniquely named case directory for every attempt. Verifies process creation times. |
| 6 | Targets the verified console window directly and confirms its disappearance. |
| 7 | K1 waits for HANG and the picture, records the booking and confirmed close time, and leaves expiry to Z1. |
| 8 | K2 verifies A's ownership and B's wait, then checks again after A finishes. |
| 9 | K3–K4 require the actual drain message, verify abandoned ownership, check both status forms and exercise recovery. |
| 10 | K5bash uses an interactive Git Bash terminal and a genuine manual Ctrl-C. |
| 11 | K7 sends both presses through one attached helper, records their timing and checks for competing shutdowns. |
| 12 | An outside observer retains K8's exit result and captures the window before and during closure where available. |
| 13 | K9 queues B's build during the registration pause and checks registration, termination, release and admission ordering. |
| 14 | K10–K11 time the press from the registered command's start and require the intended workload to be live. |
| 15 | Tracks process families, creation times, parent identities and observed exits. Failed observation cannot pass. |
| 16 | Monitors workers and listeners across release and the following ten seconds, including short-lived survivors. |
| 17 | K12 requires B's ownership, A's wait, B's release, A's acquisition and the first worker before judging interruption. |
| 18 | Separately observes shell and runner termination. A Windows batch prompt requires the runner's response. |
| 19 | K13 removes colour formatting, requires positive bookings, records the peak and measures the first confirmed return. |
| 20 | K14 uses the host's actual background-task stop with an independent observer. The script never forcibly stops the process tree. |
| 21 | Added the conditional retained-lock recovery sequence, including plain release while alive and after death. |
| 22 | Preserves complete messages, timestamps captured output and distinguishes release from refusal. |
| 23 | Checks earlier work before starting and checks cleanup before proceeding. Faults and inconclusive results stop the batch. |
| 24 | Adds protected-launcher press proofs requiring exit 130. Preserves the earlier native Windows exit as separate evidence. |

## Commands and estimated times

Working directory for every command is `D:/raptor-work/460/pc/run`.

Estimates include the automatic press proof where applicable. They are planning estimates, not measured results.

| Step | Exact command | Estimate |
|---|---|---:|
| K1 | `node D:/raptor-work/464/s/step-k.mjs K1` | 20–40 s |
| K2 | `node D:/raptor-work/464/s/step-k.mjs K2` | 55–75 s |
| K3 | `node D:/raptor-work/464/s/step-k.mjs K3` | 60–90 s |
| K4 | `node D:/raptor-work/464/s/step-k.mjs K4` | 60–90 s |
| K5 | `node D:/raptor-work/464/s/step-k.mjs K5` | 20–35 s |
| K5 repeat | `node D:/raptor-work/464/s/step-k.mjs K5bash` | 20–45 s |
| K6 | `node D:/raptor-work/464/s/step-k.mjs K6` | 20–40 s |
| K7 | `node D:/raptor-work/464/s/step-k.mjs K7` | 20–35 s |
| K7 repeat | `node D:/raptor-work/464/s/step-k.mjs K7break` | 20–35 s |
| K8 | `node D:/raptor-work/464/s/step-k.mjs K8` | 20–40 s |
| K9 | `node D:/raptor-work/464/s/step-k.mjs K9` | 35–60 s |
| K10 | `node D:/raptor-work/464/s/step-k.mjs K10` | 85–110 s |
| K11 | `node D:/raptor-work/464/s/step-k.mjs K11` | 70–95 s |
| K12 | `node D:/raptor-work/464/s/step-k.mjs K12` | 140–175 s |
| K13 | `node D:/raptor-work/464/s/step-k.mjs K13` | 30–90 s normally |
| K14 | `node D:/raptor-work/464/s/step-k.mjs K14` | 20–90 s |

## Runner watchpoints

- **Run one case at a time.** Each attempt writes its own `_steps.txt` and final `RESULT` line. Unknown step names are refused.
- **Press proofs run automatically.** A failed proof blocks the requested case. The plan's manual fallback then applies.
- **K1** leaves a deliberate expiry record. Give Z1 the fresh case directory and recorded close and refresh times.
- **K5bash** requires a person to capture the Git Bash window and press Ctrl-C when prompted.
- **K7** requires evidence of both deliveries. If the first press ends the command before the second, the attempt is inconclusive.
- **K11** is inconclusive if browsers and the preview are absent at the planned press.
- **K12–K13** may require answering a Windows batch-termination prompt in the identified trial window.
- **K13** can take up to 16 additional minutes if places return only through expiry.
- **K14** prints a second, case-specific command. Start that command as a host background task, then use its task ID to stop it when the observer requests it. Keep the observer running.
- The runner must inspect the deciding terminal pictures and message wording. Process sampling can miss very short-lived descendants, so independent review of the observation logic remains important.

**Status — READY FOR INDEPENDENT REVIEW.** No acceptance result is claimed.

Rulings: none this session.