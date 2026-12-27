# What his work environment's settings say about Raptor's limits — the look of 5–6 Dec 26 (D3364)

Written by chat 264 from his own screenshots, read only, nothing changed (D3364). **On purpose, this file holds no names,
ids or counts of his workplace, and no setting that only describes how his workplace is protected** — only what bears on
Raptor's design, and the questions it raises for the IT side. The screenshots were not saved into the project.

## What it settles for the design

- **His licence is Power Apps Premium** (shown under its older name, "Power Apps Per User Plan"), as the IT side said every
  user holds (D1570). Dataverse, premium connectors and apps in managed environments are covered.
- **Code apps run under Microsoft's standard browser rules there:** the content security policy is enforced, every rule at
  its default. The hosting trial's plan (`../plans/2026-12-04-m365-hosting-trial.md`, T3) already assumes exactly this — no
  internet calls of the app's own, no script written into the page, no file addresses the app makes itself.
- **The workplace's usual connector rule allows, in the same group, Microsoft Dataverse, Microsoft Teams, Office 365
  Outlook and Notifications, and also Microsoft Entra ID, Office 365 Groups, Office 365 Users and SharePoint** (corrected
  28 Dec 26 from his second look; D4645; the whole list is on his PC only), so an app may combine them: the bell's alerts as Teams messages (his lean, D2602) and email are allowed
  under the rule set that covers his environment. Everything not on a short allow-list is blocked, new connectors
  included — so any other connector a design needs is an IT request, not a given.
- **The environments are managed and grouped by the IT side;** a group's rules (sharing among them) are not visible to his
  account.
- **A developer environment is a one-builder workspace** with its own 2 GB database (Microsoft's Developer Plan page), not
  the squadron's home: Raptor's real environment is the IT side's to make (already the plan).

## What it does not settle — questions for the IT side (added to [IT-QUESTIONS])

- Code apps: off by default in his developer environment, not locked — will they be switched on in Raptor's environment?
  (Already asked; now known to be a switch per environment.)
- Deleted records: will Dataverse keep deleted records (its recycle bin, up to 90 days)? It bears on undo and on deleting
  a person.
- Sharing: who may an app in Raptor's environment be shared with, under the group's rules?
- Is Raptor's environment covered by the same connector rules, or a stricter set?

## Reading of the agent's, not checked

- Which of the workplace's rule sets covers his environment was read from the one he could open; a second, stricter set
  could apply as well (sets combine, the strictest winning). Not checked further — the real environment's rules are the
  IT side's answer anyway.
