# [ASK-GATE] The list that goes with a drawing or a page (his D4594; chat 602, 26 Dec 26), version 2
Adds to the checker's design, `2026-12-25-ask-gate-design.md` beside this file, whose §2.2 and §2.3 it changes for drawings and pages only. **Where a number comes from:** a run names its file; *estimate* means worked out, not run. Version 1 was read by Astra and a fresh Opus, blind to each other; what they found is in §8.

## 1. What went wrong, and what is wanted
On 26 December chat 600 ordered a drawing of what stands in place of "N new". The checker stopped the order, and later the page, and named D3964 (the count wears the colours of "N pending") both times. The chat added a sentence, sent each again 23 and 20 seconds later, and it went through. The heading was drawn grey. An update of the page 28 minutes later, its question unchanged, was not stopped at all. He found the colour himself. **Nothing proved that the comparison was made.**

His yes: an order for a drawing, or a page that shows him a drawing or a question, goes through only with a list of every ruling the checker showed for it, each marked follows, differs or does not touch this.

## 2. The list
**It travels inside what is sent,** so there is no file to name, and whoever gets the drawing has the list too:
- **an order to draw:** in the prompt; in the file that holds the whole order, a brief of the project too; or in one the prompt names on a line of its own, `Its list: <full path>`. No other file it names counts: an older order or a reader's report beside it holds marks of its own. Whoever draws reads which rulings the drawing must follow.
- **a page:** in an HTML comment on a page of the call, one list for the call. He does not see it; the reviewer finds it beside the pictures; it stays with the page through every update, in whichever chat makes it.

```
D3964, D4290: follows
D3462: differs: a change put back by hand still shows the dot
D338, D4563: does not touch this
Gone through for 7f3a91c2: first version
```
List marks, bold and letter case are set aside; several rulings may share a line. After "differs" stand the words of the page (or of the order) that say so, three at least; **the checker looks for them there,** the list itself left out, by letters and figures alone; `picture: …`, two words more at least, stands for what a picture shows, which it cannot read. One ruling may stand on two lines: way A follows it, way B differs. Any other ruling the chat found may stand there too.

**The last line, for a page only, ties the list to one version of it.** The eight signs are a mark of the page and every other file of the call by its name, comments left out: any change to a word or a picture makes another, and so do two pictures that change places. The checker prints them, and the chat writes them with what changed since the list was last gone through. So a list cannot be carried to a changed page unread, in this chat or another, today or next week, and a page sent again unchanged goes through.

**Refused, and the refusal says which:** a ruling with no good line (the choice left standing, "follows / differs", is none); "differs" with no words, or words that are not there; a mark of another version, or none.

## 3. Which calls need it
| Call | What happens |
|---|---|
| `Agent`, `SendMessage` | an order to draw, by today's rule (`drawing()`, list lines taken out first), needs its list |
| `publish_files`, `publish_version`, `SendUserFile` | a call with a page that asks (as today), holds a picture, or says mock-up, drawn, drawing or "would look", needs its list |
| `publish_files` with a slug that sends or takes away a picture, a style or a script, with no `.html` page beside it | refused: the page goes along, with its list |
| `edit_version` | refused: it shows the checker a piece, never the page. The whole page is sent instead |
| a next-step box, a question card, a file's caption, a typed question | as today |

**Every page with a picture counts,** a Markdown one and the built app's too: in 21 days three such pages asked nothing (`602/pages.mjs`), and telling a drawing from a photograph of the app by words let real drawings by.

**Every sending is judged by itself.** The rulings asked for are those the look gives for what is sent now, the list's lines taken out first; so writing the list changes nothing in what is asked, and mending the words may ask for a ruling more: on 45 real pages mended in 3 ways each, none in 83 of 135 cases, 78 rulings in all, 5 at most (`602/churn.mjs`). `hold` shows it before a sending is spent. Nothing is remembered but whether this chat was shown the whole look for a question before: then the refusal is short. A question in a caption beside a page is stopped once, by itself, as before.

**What is searched.** For a page its questions, as today, and once more all its words, 16 to 30 rulings. For an order, as today; and **the rulings the order names itself** are asked for too: chat 600's order named D3462, which its page broke and no search finds by the order's words.

## 4. What the checker says
The first refusal is today's look (R1, R6), its opening changed for a page, with the list asked for at its end: the shapes, where it goes, the numbers ready to paste, the version's mark. Later ones are short (R7). Under 9,400 letters, as today: the rules are cut shorter first, then left out from the last; their numbers never are.

**`ask-gate.mjs hold <each file to be sent>`** says before the sending what the checker would say, and prints a whole list with each ruling's rule. What it showed lets no box of the chat by, for the reviewer may run it. So the order of work is: make the page, `hold`, fill in the list, the fresh reviewer with page and list, their corrections, `hold` once more for the new mark, send.

## 5. When it fails
Any error lets the call through and logs `open`, as today: a page it cannot read, a list of rulings that is broken. A store it cannot write no longer matters here, for nothing that lets a page through is kept there. Sending again is no way round it, and no lock either: what is lacking is named each time, and once it is there the call goes.

## 6. Limits
1. **The list can be filled in wrongly, or without reading.** The checker sees that a mark is there, that the words after "differs" are on the page, and that the list was signed for this version; not that "follows" is true. So the page's fresh reviewer checks each mark against the pictures and the full rows.
2. **The rulings shown are found by words, and some are not found.** On chat 600's real page the look gives D3964, D4290, D4299 and D4580, and not D3462, D3461, D4195 or D4569, which it broke too; its order's look has D3462, because the order names it (`hold` on the page as sent, 26 Dec; `D:/raptor-work/602/recall.mjs`). So the reviewer also searches by hand.
3. A picture sent by itself (`SendUserFile`, 139 in 21 days, some of them drawings) has no list: only its order had one. A page a helper publishes, a page whose words a script makes when it opens, Codex and the cloud: by hand.
4. An order in a file named by half a path, or by one with a space or a bracket in it, is not read, as today; its list goes in the prompt.
5. A page file that is missing or unreadable beside one that can be read: the second is judged alone.

## 7. The cost
In 21 days: 80 pages put up, 86 updates, 22 edits, 9 calls that sent a page as a file (`602/doors.mjs`), and about 3 or 4 orders to draw a day. Each first sending was already stopped once; added is the list, some 100 to 300 words, and the rows opened for it. New are the updates: one command and a line or two each. *Estimate:* well under half a percent of his week; `score` tells on 8 January.

## 8. The two reads of version 1, and where each point went
Reports: `D:/raptor-work/602/astra-design-report.md` (A), the Opus's hand-back (O).
| Point | Cure |
|---|---|
| A1, O9 a list above the order hides it from `drawing()` | list lines out first |
| A2 a drawing with no telling word; a page made by its script | every page with a picture; the script stated, §6 |
| A3, A4, O1, O2 an unchanged list goes through the second time, in a new chat or the next day; a picture replaced after the review; lines put in another order count as a change | the version's mark |
| A5, O8 an edit cannot be judged | `edit_version` refused; a picture or a style alone too |
| A6, O3 two pages with one question share their rulings | every sending judged by itself, all its pages searched |
| A7, O7 "differs" finds its words in the list itself; words in table cells or a picture are not found | §2 |
| A8 it asks for rulings it left out | all numbers named; a short text is cut first |
| A9 the guide promises more than a failed checker gives | §5; the by-hand rule covers what it does not see |
| O4 the reviewer's `hold` uses up a refusal | nothing is used up |
| O5 an order's own "D4580: the number comes out" taken for a wrong mark | said only of a ruling with no good line |
| O6 briefs under `raptor-port/docs` not read for the list | read |

## 9. The tests
Each fails before the build. Chat 600's order and page (pictures out) are the first: sent again with a sentence added, refused; with a list that misses D3964, refused, naming it; with the list, through; the update with the same question, refused until gone through again. Then each line of §2 to §5 and of §8, both list places, Windows line ends, and the app's own way of starting the guard.
