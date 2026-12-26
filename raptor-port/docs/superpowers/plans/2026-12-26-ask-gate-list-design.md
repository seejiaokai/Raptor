# [ASK-GATE] The list that goes with a drawing or a page (his D4594; chat 602, 26 Dec 26), version 4
Adds to the checker's design, `2026-12-25-ask-gate-design.md` beside this file, whose §2.2 and §2.3 it changes for drawings and pages only. **Where a number comes from:** a run names its file; *estimate* means worked out, not run. Version 1 was read by Astra and a fresh Opus, blind to each other; version 2 was built and its code read twice; version 3, a fresh Fable's redesign (D4340), failed its read in the same places; version 4 is a fresh Opus's (D4551). What each found is in §8.

## 1. What went wrong, and what is wanted
On 26 December chat 600 ordered a drawing of what stands in place of "N new". The checker stopped the order, and later the page, and named D3964 (the count wears the colours of "N pending") both times. The chat added a sentence, sent each again 23 and 20 seconds later, and it went through. The heading was drawn grey. An update of the page 28 minutes later, its question unchanged, was not stopped at all. He found the colour himself. **Nothing proved that the comparison was made.**

His yes: an order for a drawing, or a page that shows him a drawing or a question, goes through only with a list of every ruling the checker showed for it, each marked follows, differs or does not touch this.

## 2. The list
**It travels inside what is sent, in one place only:**
- **an order to draw:** in the prompt, anywhere in it. Only its marks are the list; every other line is the order's own words. Marks in a file count for nothing, a brief of the project too: an older order or a reader's report holds marks of its own. The refusal names a file that holds some.
- **a page:** in an HTML comment at the end of the page's file, where nothing but white space, `</body>`, `</html>` and other comments stands beside it. A comment there with a line that opens with a ruling or with "Gone through for" is the list; any other is the page's own. He does not see it; the reviewer finds it beside the pictures; it stays with the page through every update, in whichever chat makes it. Several pages in one call: their lists count together. A list anywhere else is not read, and the refusal says where it goes; an arrow (`-->`) inside it, which would close it early, is named.

```
D3964, D4290: follows
D3462: differs: a change put back by hand still shows the dot
D338, D4563: does not touch this
Gone through for 7f3a91c2: first version
```
**A mark is one of these three shapes, word for word;** list marks, bold, letter case and a last full stop are set aside, several rulings may share a line, and after one more colon the first and the third may take words too. "differs" gives three words or more that say so. On a page **the checker looks for them in the words he sees and in what the pictures are said to show,** by letters and figures alone; `picture: …` or `picture 2: …`, two words more at least, stands for what a picture shows, which it cannot read. In an order they are not looked for: whoever draws reads them. Any other line that opens with a ruling is quoted back. One ruling may stand on two lines: way A follows it, way B differs. Any other ruling the chat found may stand there too.

**The last line, for a page only, ties the list to one version of it.** The eight signs are a mark of every file of the call under the name it is sent by, and of every name taken away; of a page, all but its list and the white space between the closers at its end. Any change to a word, a comment, a picture or a name makes another; Windows line ends, a byte mark, and mending or moving the list there do not. The checker prints them with the names, and the chat writes them with what changed since the list was last gone through. So a list cannot be carried to a changed page unread, in this chat or another, today or next week, and a page sent again unchanged goes through.

**Refused, and the refusal says which:** a ruling with no mark; "differs" with words that are not on the page; a list signed for another version, or not signed.

## 3. Which calls need it
| Call | What happens |
|---|---|
| `Agent`, `SendMessage` | an order to draw needs its list. Whether it is one is asked as it was before there was a list (`drawing()`: its title, its own words, the one file `orderFile` picks), but for one change: each of the three speaks for itself, and none unmakes what another says; only a prompt to a reader silences the file it names. On 3,051 real orders of 12 days: 32 caught for 30, the two more both drawings for him, none lost (`602/opus/compare.mjs`) |
| `publish_files`, `publish_version`, `SendUserFile` | **every page needs its list:** a file whose own name or the name it is sent by ends in .html, .htm or .md |
| `publish_files` to a page already up that sends or takes away a picture, a style or a script, with no .html page beside it | refused: the page goes along, with its list |
| `edit_version` | refused: it shows the checker a piece, never the page. The whole page is sent instead |
| a next-step box, a question card, a file's caption, a typed question | as today |

**Why every page:** of 113 real HTML pages in 21 days 112 asked him something or held a picture, and 7 of 9 Markdown ones; telling the rest apart by patterns let real drawings by, in each of three tries.

**What this chat was shown is what is asked.** The first look for an order, or for a version of a page, keeps the numbers of the rulings it showed; the list is held against those. So a heading over the marks, an answer about a find or a ruling recorded meanwhile asks for nothing more. Before, ten rulings recorded between two sendings asked 14 of 44 real pages and 6 of 27 real orders for one more (`602/opus/churn2.mjs`).
- **The same order** has the same title (a message: the same helper), every sentence it was shown for, its files unchanged, and at most 100 words more. It stays a drawing, whatever was added. Anything else is looked up anew.
- **The same page** is the same version. A changed one is looked up anew: on 45 real pages mended in 3 ways each, no ruling more in 83 of 135 cases, 78 in all, 5 at most (`602/churn.mjs`). `hold` shows it before a sending is spent.

A question in a caption beside a page is stopped once, by itself, as before.

**What is searched.** For a page its questions, as today, and once more all its words, 16 to 30 rulings. For an order, as today; and **the rulings it names itself,** all those in its title and prompt, and of those only its files name (twelve files at most, by full path; the project's guides out, its briefs and plans in) the 24 nearest to its words, the refusal saying how many more there are. Chat 600's order named D3462, which its page broke and no search finds by the order's words.

## 4. What the checker says
The first refusal is today's look (R1, R6), its opening changed for a page, with the list asked for at its end: the shapes, where it goes, the numbers ready to paste, the version's mark and names. Later ones are short (R7). Under 9,400 letters, as today: the rules are cut shorter first, then left out from the last; their numbers never are.

**`ask-gate.mjs hold <name>=<path>…`,** with `--remove <name>` for a file taken away, runs the same code before the sending, says what the checker would say, and prints a whole list with each ruling's rule. The names must be those of the sending, or the mark is another one; so a page's refusal prints the command, whole up to 1,000 letters (about a dozen pictures), else by its shape. What it showed lets no box of the chat by, for the reviewer may run it. So the order of work is: make the page, `hold`, fill in the list, the fresh reviewer with page and list, their corrections, `hold` once more for the new mark, send.

## 5. When it fails
Any error lets the call through and logs `open`, as today: a page it cannot read, a list of rulings that is broken. A store it cannot write: each sending is judged by itself, and a heading over an order's marks may cost one sending more. A log it cannot write changes no answer. Sending again is no way round it, and no lock either: what is lacking is named each time, and once it is there the call goes.

## 6. Limits
1. **The list can be filled in wrongly, or without reading.** The checker sees that a mark is there, that the words after "differs" are on the page, and that the list was signed for this version; not that "follows" is true. So the page's fresh reviewer checks each mark against the pictures and the full rows.
2. **The rulings shown are found by words, and some are not found.** On chat 600's real page the look gives D3964, D4290, D4299 and D4580, and not D3462, D3461, D4195 or D4569, which it broke too; its order's look has D3462, because the order names it (`hold` on the page as sent, 26 Dec; `D:/raptor-work/602/recall.mjs`). So the reviewer also searches by hand.
3. A picture sent by itself (`SendUserFile`, 139 in 21 days, some of them drawings) has no list: only its order had one. A page a helper publishes, a page whose words a script makes when it opens, Codex and the cloud: by hand.
4. An order in a file named by half a path, or by one with a space or a bracket in it, is not read, as today.
5. A page file that is missing or unreadable beside one that can be read: the second is judged alone.
6. A page's update sent without the pictures that did not change is another version: `hold` it as it will be sent.
7. A page left open in its middle (a title or a text box never closed) would show him its list, and so would Markdown with the list set in by four spaces or more: nobody checks that here.
8. A ruling named, or a thing to draw added, in the 100 words an order may gain asks for no mark; a ruling recorded after the look waits for the page's next version. Of a file that names many rulings only the nearest 24 are asked for.
9. **An order to draw that is not taken for one is let by, each as before this job** (`602/vs-main.mjs`): a message that does not open with "draw"; an order whose title and prompt do not say "draw" and whose brief lies in the project; one whose first 700 letters also name its reviewer ("a fresh reader checks it afterwards"), or tell it to check the mock-up, under a title that does not say draw; one under 700 letters of ruling lines that are no marks; one whose own file is named after a file not written yet, or too big to read. On 1,666 real orders of 12 days none was met: 32 were held, and the five others that say "draw" were orders to read a drawing (`602/missed.mjs`). Its page is stopped all the same.
   A reader's order whose title says "mock-up" but not "check" or "review" is stopped, and was not before.
10. An old list left above the new one counts with it: the new last line vouches for both.
11. One or two sendings more: an order whose first sending holds a mark in no shape, once it is mended; a page's list written on one line of its comment; a mark after "Its list:" on the same line. Words after "differs" that stand right behind a tag (`</span>one row`) are not found: quote others, or say `picture:`.
12. An order's file written, or made readable, after the first look is not looked up.

## 7. The cost
In 21 days: 80 pages put up, 86 updates, 22 edits, 9 calls that sent a page as a file (`602/doors.mjs`), and about 3 or 4 orders to draw a day. Each first sending was already stopped once, but for some three pages that ask nothing and hold no picture; added is the list, some 100 to 300 words, and the rows opened for it. New are the updates: one command and a line or two each. *Estimate:* well under half a percent of his week; `score` tells on 8 January.

## 8. The reads, and where each point went
Reports: `D:/raptor-work/602/`. **Version 1's design** (Astra A, the Opus O):
| Point | Cure |
|---|---|
| A1, O9 a list above the order hides it from `drawing()` | list lines out first |
| A2 a drawing with no telling word; a page made by its script | every page; the script stated, §6 |
| A3, A4, O1, O2 an unchanged list goes through the second time, in a new chat or the next day; a picture replaced after the review; lines put in another order count as a change | the version's mark |
| A5, O8 an edit cannot be judged | `edit_version` refused; a picture or a style alone too |
| A6, O3 two pages with one question share their rulings | every sending judged by itself, all its pages searched |
| A7, O7 "differs" finds its words in the list itself; words in table cells or a picture are not found | §2 |
| A8 it asks for rulings it left out | all numbers named; a short text is cut first |
| A9 the guide promises more than a failed checker gives | §5; the by-hand rule covers what it does not see |
| O4 the reviewer's `hold` uses up a refusal | nothing is used up |
| O5 an order's own "D4580: the number comes out" taken for a wrong mark | quoted only when the list lacks something |
| O6 briefs under `raptor-port/docs` not read | read for the rulings they name, and for nothing else |

**Version 2's code:** two Astras and an Opus found 32 points; the cures failed their own read in four pieces, each time for one cause: the chat had a choice (which file holds the list, which comment, how a mark is worded, whether a page counts) and the checker guessed it by a pattern. A fresh Fable's redesign (`602/fable/design.md`, version 3) took the choices away; what it gave up stands: a list in a file, the look for an order's "differs" words, a list in the middle of a page, looser wordings of a mark, a page that needs none.

**Version 3's code:** three fresh readers found 18 failing cases, each tried by the builder, again in where an order's and a page's list begins and ends. The cause, by a fresh Opus on extra thinking (`602/opus/design.md`): the ruling asks for a mark on each ruling *shown*, and the build never kept what it had shown; it worked it out anew from what was sent, list and all, so it had to cut the list out exactly, and each cure moved the cut. Version 4 keeps what was shown, gives `drawing()` back its own way, and takes a page's end apart piece by piece.

**Version 4's code:** three fresh readers found no way round for a page. For an order they found the roads of §6.9, the same kind of fault in the same piece, and the smaller points of §6.11 and 12; all tried by the builder. By his D4551 no third redesign was made: it went to him.

## 9. The tests
Each fails before the build. Chat 600's order and page (pictures out) are the first: sent again with a sentence added, refused; with a list that misses D3964, refused, naming it; with the list, through; the update with the same question, refused until gone through again. Then each line of §2 to §5 and of §8, Windows line ends, and the app's own way of starting the guard. The list's own file, `.claude/hooks/ask-gate-list.test.mjs`: the 18 cases of version 3's readers, and 69 neighbours of them.
