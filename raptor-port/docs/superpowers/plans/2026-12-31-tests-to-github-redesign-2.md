# The second redesign: grouped and slow tests to GitHub ([SMALL-TESTS-TO-GITHUB], his D4851; Astra alone, by D4870's step 3)

31 Dec 26, chat 682. **NOT YET ACCEPTED: a fresh Opus holds it against its own list first; nothing is built from it before that.** Its order: `D:/raptor-work/682/astra-design.brief.md`. The first
redesign, which three faults outlived: `2026-12-31-tests-to-github-redesign.md` beside this. The answer, whole:

## 1. Why both cures failed

Both tried to make an incomplete account of the work accurate enough to trust. The guard still guesses from shell commands, the sender still relies on Git listing everything important, and the break protection still depends on which program asks.

The common mistake was **allowing publication unless something recognised a danger**. Each cure recognised more dangers. Neither required proof that the proposed send was right.

I reproduced the most serious omission. In this export, Git returned one matching file by name and none when grouping by directory. Both commands succeeded. I also saw Git succeed while warning that it could not read an ignore list.

## 2. The design

### A. Only the running test program can offer a send

Remove the shell guard's chosen-test send entirely. Keep its protections against uncounted runs, conflicting holds, hidden settings and commands that escape their launcher.

Ordinary counted commands, including several complete filenames, reach Vitest's existing setup. Uncertain commands get instructions to run plainly from the intended project, or use the existing launcher where necessary. The guard still points towards GitHub.

At setup, make **one decision about the actual run**, using:

- The real Git root, project configuration and test directory.
- Every resolved test file, checked against that root before shortening its name.
- The actual process's break mark, filters, listing mode, local reason and hold.

Require all project and file locations to agree. Reject escaping paths, links, ambiguous names and missing evidence. Remove the working-folder fallback, production folder override and shortening by matching a familiar path ending.

Pass that decision unchanged through the door, bookings, holds and timeout messages. Only that decision can supply a send. A timeout cannot invent one.

### B. The sender proves exactly what will become public

Use one inspection and snapshot procedure for both kinds of folder, with separate rules about what each may contribute.

1. Resolve the source absolutely before doing anything else. Verify its own Git root. For a copy, require its recorded host and commit to match the request. Verify the public ancestor against the actual destination, using genuine history.
2. Compare the public tree with an independent walk of the disk, including hidden names. Examine their union, including deletions. Never follow links. The copy's index cannot decide which files exist.
3. Establish that the ignore and conversion rules are unchanged before trusting them. Ask Git about **every differing candidate by its literal name**, including tracked and removed-from-index files. Use `check-ignore --no-index -z --stdin`, separately with the copy's own settings and the host's settings against the public rules. Isolate inherited Git settings. Reject unreadable lists, warnings and incomplete answers.
4. A copy may contribute only visible, eligible code additions, edits and deletions that GitHub actually checks out. An ordinary checkout retains its existing tracked-work and new-code policy, subject to the same privacy and link checks.
5. Permit only specifically documented export omissions, withheld documents and recognised generated outputs. Keep them out of the snapshot. Remove blanket exemptions for new top-level folders, Markdown endings and arbitrary names beginning with `dist`. Name every unexplained difference and refuse.
6. Build from the inspected bytes in a separate index. Verify the resulting paths, content, modes and deletions against the approved difference. Recheck source identity, links and changes during capture. Abort on disagreement.

Keep the existing duty to inspect unpublished work and test output for private material before sending. Show the complete difference against the public parent in the dry run, including unpushed work.

### C. Break runs have no ordinary send

The parent decides whether GitHub's dedicated break job can run the list **before changing anything**. Otherwise obtain the appropriate local booking. Mark baseline and broken children alike.

A marked child cannot receive an ordinary send anywhere, including inside a hold or after waiting. A mark alone cannot grant an unbooked heavy run. Refuse a marked group without an authorised parent or appropriate booking and direct it back through the list. Restore the changed file before reporting an interruption.

### D. One command writer, one publication record

Use one writer for outward and return instructions. Every folder must be absolute and safe in the intended shell. Otherwise provide literal folder and manual instructions. Stop if changing folder fails.

Record publication only after cleanup. A confirmed push, matching remote commit or confirmed deletion of that exact leased branch proves publication. An unanswered operation remains uncertain. Keep the test verdict separate.

## 3. Every outstanding case

| Case | Result |
|---|---|
| I(a), launcher changing folder, nested shell or Node | Guard gives no send. Runner identifies the actual project. |
| I(a), redirect before trailing root option | Same protection, regardless of word order. |
| I(b), conditional Bash variable | No guessed folder. |
| I(b), conditional PowerShell variable | Same. |
| I(b), plain absolute folder change | Runner still supplies the correct send. |
| I(c), foreign test directory | Mixed project refused, with local instructions. |
| I(d), absolute foreign filenames | Refused before shortening. |
| I(d), relative escape | Same. |
| II(a), partly ignored new directory | Physical walk finds the file. Either Git veto stops publication. |
| II(a), external exclusions, hidden or deeper directories, worktrees | Same individual checks. |
| II(a), both lists hide it, ignored environment file or log | Named refusal, including files neither listing returned. |
| II(a), self-hiding ignore or conversion rules | Discovered independently and refused first. |
| II(b), tracked, removed from index and ignored | Still compared with public content and checked individually. |
| II(c), new root package settings | Refused. |
| II(c), environment file ending in Markdown | Refused. |
| III, Bash and PowerShell marks | Actual child environment controls eligibility, in either folder kind. |
| IV, `$old` or unsafe host path | No interpolated command. |
| V, relative copy | Both returns use the resolved source. |
| VI, lost replies followed by confirmed deletion | Published, still NO RESULT. |
| VII, older `pushed:true` | Published. Explicit newer evidence wins. Ambiguous older failures remain unknown. |
| VIII, ineffective timeout test | Require a working positive control. |
| IX, overlapping test names | Select exactly one file through the normal Vitest projects and verify the resolved selection before running. |
| Earlier ordinary-checkout link | Apply the same no-link inspection to both sources. |

## 4. What could go wrong

Keep one short or unmeasured file local, one eligible slow file and groups directed to GitHub, including copies. Preserve the minute threshold, genuine local reasons, existing limits and splitting.

Every refusal must explain how to run the exact files locally. After NO RESULT, retry or use the existing one-file exception. A genuine local reason permits the corresponding group booking. Helpers unable to push give their host the list.

Test real installed copies after building and testing. An overstrict exception list could obstruct normal work. Preserve sparse checkouts, legitimate line-ending conversions and worktree-specific settings without overlooking real differences.

Keep old records readable and chat numbers consistent. Older tools retain their old defects until updated. Require a compatible host sender before offering a copy send.

Exercise Windows and Linux, Git Bash and PowerShell separately.

## 5. Failing tests first

Keep one permanent test for **each row above**, including each named variation. Additionally:

- Run equivalent commands against two folders containing identically named tests with different content. Inspect the resulting snapshot.
- Use isolated real Git repositories and a stand-in destination. Assert private bytes never arrive.
- Make Git return success alongside an unreadable-exclusions warning. Require refusal.
- Swap a directory for a link during capture. Require refusal before publication.
- Change the recorded host or commit between offer and send. Require refusal.
- Change a script omitted by GitHub's sparse checkout. Require refusal.
- Exercise listing mode, filters, all four local words and disabled routes through timeout. Remove each protection separately and confirm its test fails.
- Run both overlapping filenames individually. Require exactly the intended report.
- Simulate startup failure, empty selection and pre-existing pollution. None may report everything clean.
- Mix old and new records, lost replies, deletion failure and a replaced branch. Verify publication counts separately from verdicts.

The Git omission and warning are independently reproduced. The remaining findings follow from the supplied evidence and code inspection. Concurrent changes and platform-specific behaviour need experimental confirmation.

## 6. Left out

No general shell interpreter, queue redesign, wider cloud migration or new owner approval step. The lost conveniences are speculative send instructions and permissive treatment of unexplained files. Neither justifies publishing the wrong work.

Git cannot establish that deliberately visible code contains no private information. The existing human inspection remains necessary.

**Rulings:** None this session.  
**Walk:** NOT DONE — design only.  
**Not checked:** No implementation, test execution, live publication or cross-platform trial. I inspected the supplied export only and changed nothing.
