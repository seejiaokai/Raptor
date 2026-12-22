# The PC's browser count sees any folder's Playwright — the reads and what each found (23 Dec 26, pull request 1036)

His go: *"Start on them"* (23 Dec 26), to "Shall I start on those small test files next?". Medium risk. The host reproduced each find
it acted on as a failing test first; the tests: `raptor-port/scripts/pc-fixes.test.mjs`, from "[COUNT-ANY-PLAYWRIGHT]".

| Round | Reader | Found | Done |
|---|---|---|---|
| 1, `079a9300d0` | Astra, high | a Playwright loaded under another name uncounted; a helper passing the launch on counted twice; one engine that cannot be wrapped stops the rest | fixed |
| 1 | a fresh Opus, high | alone: the guide sent chats to the main folder's old copy (uncounted), and invited the import inside an old launcher's `exec` (waits on its own lock, up to two hours). Also `WALK_BROWSERS` for two at once | the guide reworded |
| 2, `a43fff5410` | Astra, high; a fresh Opus, high | both: the check read a property of every module, so unrelated scripts printed Node warnings | fixed in round 4 |
| 3, `c6fd862fc9` | Astra, medium; a fresh Opus, medium | both: still read one property of a stored value | the same |
| 4, `6f83095c7a` | Astra, medium | a package nested in Playwright's own folder still read | the same |
| 4 | a fresh Fable, high (D4340: a fix found still broken) | the cause: the check sat where the file's name is not known, so it had to look inside each module. Its design: wrap `Module._extensions['.js']`, which is given the name | built as designed |
| 5, `7917050b4a` | Astra, high | no harm to other scripts, no double count; uncounted: behind an asynchronous load hook that returns the source, and a Playwright loaded before the counter | left: no script here does either (the 16 set-up files and every test of the database limits job looked through); the synchronous load hooks 17 of those tests use are counted, two tests added |
| 5 | a fresh Opus, high | nothing; every real entry of 1.62.1 counted, by import and require, with and without hooks; seven tests fail on `main`, all pass here | closed |

Left on purpose, known gaps in the count (D4021): those two; Playwright installed under an alias; an engine whose getter throws.
Seen for real: a browser of another folder's Playwright under `node --test`, before the change 0 places held, after it 1, given back at the end.
