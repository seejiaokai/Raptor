# Read brief — one wording trim on the general rulings page (chat 313, 8 Dec 26)

The same brief goes to each reader, each blind to the other. The general rulings page,
`.claude/rules/decisions/how-we-work.md`, is a converted page with a hard size limit (D1932); bringing `main` into the
hosting-trial branch put it 1 byte over. Instead of raising the limit (his word only), one phrase was tightened. The
owner's rule for such a step (D1738, D1739, D1761, D1770; Astra's seat filled under D3384, its usage being full): it is
read by two fresh, blind readers for whether any meaning changed, and never goes on without that read.

**The change, the whole of it** (in the line headed "The reads-owed list"):

- Before: `- The reads-owed list names each job, who did read it and which read it went without; the reads owed are put to him to call or drop, never called by the agent on its own [D761, D1734, D1738, D1739, D1761, D1770, D3384].`
- After: `- The reads-owed list names each job, who read it and which read it went without; the reads owed are put to him to call or drop, never called by the agent on its own [D761, D1734, D1738, D1739, D1761, D1770, D3384].`

You may open the page and the full rows (`grep -h '^| D761 |' .claude/decisions-full/*.md`, and the others cited) in
the folder your prompt names. Do not open `HANDOFF.md` or the other reader's report.

**Answer, in a few lines:** does the new wording state the same rule — the same facts, conditions, exceptions and
citations — as the old? If not, what changed and why it matters. Say which model you are.
