> **Renumbered after this was written (chat 440, 16 Dec 26):** the ruling called D4185 here is **D4188** — D4185 is chat 439's. The text below is kept as written.

**Model — Codex, GPT-6 (Astra), chat 440.**

## 1. Rule sentences

**D4185**

**While another chat updates the shared PC record, a walk or browser test waits, reports each minute and gives up after two hours — if Windows refuses access, it retries for a full minute of continuous refusal, then warns and runs uncounted, or does so at once if the record is damaged or permission is missing (light jobs unchanged).**

**D4186**

**On his PC, short light jobs never queue behind a walk unless a heavy check is already waiting for it, in which case new short jobs (a build, one unit test file or an install) wait or are refused until the check finishes.**

**D4187**

**For [PC-PLACES] step 4 only, leave the six very rare problems listed in the step-4 evidence sheet as they are, the sixth only once the host's test shows that a walk's places stay booked when Windows blocks every final attempt to return them.**

## 2. Page wording

### Order of work — line 104

**The exception**

replace: `are counted but never queue behind a walk`

with: `are counted but never queue behind a walk unless a heavy check is already waiting for it [D4186]`

**The three additions at the end**

replace: `Read fixes in one round, then check on his PC. [D4184].`

with: `Read fixes in one round, then check on his PC. [D4184]. While another chat updates the shared record, a walk or browser test waits, reports each minute and gives up after two hours. If Windows refuses access, it retries for a full minute of continuous refusal, then warns and runs uncounted. It does so at once if the record is damaged or permission is missing. Light jobs are unchanged [D4185]. Once a heavy check queues behind a walk, new short light jobs wait or are refused until the check finishes. The agents' reading is to count how often this holds chats up and reconsider letting short jobs through during the walk if it regularly costs useful time [D4186]. For [PC-PLACES] step 4 only, leave the six very rare problems listed in the step-4 evidence sheet as they are, the sixth only once the host's test proves that Windows blocking a walk's final attempts to return its places leaves them booked [D4187].`

### Checking the running app — line 91

I included the adjoining browser-test phrase in the replacement to keep within both size limits.

replace: `light jobs, one unit test file among them, are counted, never queued behind a walk; a browser test file books a place for each browser it opens`

with: `light jobs (including one unit test file) count but wait for a walk only if a heavy check does [D4186]. Browser tests book one place per browser`

The resulting line is 599 characters. The page would be 53,797 of 53,800 bytes, before any other edits.

## 3. Narrowing marks

**D3994**

**— NARROWED 16 Dec 26 BY D4186: once a heavy check queues behind a walk, new short light jobs wait or are refused until it finishes.**

**D4000**

**— NARROWED 16 Dec 26 BY D4186: once a heavy check queues behind a walk, a new single unit test file waits or is refused until it finishes.**

## 4. Check against his answer

His exact answer was *“1B, 2A, accept list”*. All three sentences are under 350 characters and contain no vertical bar.

Three distinctions to keep in the full rows:

- **D4185:** The waiting rules were the agents' choice whichever answer he gave. He chose the warning and uncounted start.
- **D4186:** Counting delays and reconsidering B if they regularly cost useful time was the agents' proposal, stated in the question. He chose A.
- **D4187:** He accepted all six. The proof required for the sixth comes from the planner. It was not a condition he added.

The shipping rules also repeat the old unconditional promise that light jobs never queue behind a walk. That wording needs the same exception.

**Rulings:** D4185–D4187 drafted for the host to record. No files changed.