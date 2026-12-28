# Questions for the IT side, 28 Dec 26: one account for TALON, and adding new people

Filed as [IT-QUESTIONS]. His "ok we need to ask them this" (28 Dec 26, chat 612), after what he wants: "add the new user to have Microsoft permission to access the app automatically when the app admin adds a new member via the app only". He sends it; the answers are recorded in `OUTSTANDING.md` [IT-QUESTIONS]. It takes the place of questions 3, 4, 5 and 9 of `2026-11-10-it-questions-v4.md` (no record that those were sent); its question 3 there, two levels of rights, is ended by D4643. The ruling: D4644; tried for adding on 28 Dec 26.

## The message as it now stands (28 Dec 26, chat 634): it replaces the older one below

His ask: his own role and the members' when TALON goes live, a role-based account and who may sign in to it, with what was tried. Written by Fable at his word, checked by the host. No record that the older one was sent. Dropped for length, to raise when the group is made: a plain security group (not mail-enabled, not role-assignable, no automatic rule), and the wide permissions Microsoft's page for the connector lists.

```
Hello,

TALON is our squadron's app for the flying programme, leave and training (a Power Apps code app on Dataverse). Nothing needs doing yet. Everything we tested was on my own Microsoft trial account with made-up data.

1. MY ROLE WHEN TALON GOES LIVE

1a. Attached are my roles today: Admin in my personal Developer environment, and "Maker without full data access" in a shared Production environment. Which will I have in the environment you choose for TALON?

1b. You offered to build the tables, set the security roles, and review and deploy the app. Is that still the plan? If so, I may not need Admin at all. (On the trial, a full admin account did that setup.)

1c. May I and our few developers open TALON's tables directly in the live environment, to correct a wrong record? As I understand it, that needs more than Maker without full data access. Yes or no.

1d. Members: we plan no maker role for them. Each needs only a Power Apps Premium licence, membership of the one security group that opens TALON, and one security role on TALON's tables, the same for everybody. TALON itself decides who is a member or an admin. Correct?

1e. Does a person who is newly posted in get that premium licence automatically? If not, could it come with the group?

Tested with maker rights only: adding new members automatically. An account with Environment Maker and Basic User (which I take to be "Maker without full data access"; please correct me) ran a Power Automate flow that added a person to the security group and removed them, once each, on 28 December. It used the Microsoft Entra ID connector ("Add user to group", "Remove Member From Group"). It needed no Admin role, only to own the group. Not yet tried: TALON itself starting the flow.

1f. I understand your usual connector rule allows that connector. Will TALON's environment have the same rule, and must you approve the connector first?

2. A ROLE-BASED ACCOUNT FOR TALON

2a. In November you advised that a role-based account, not a person, should own our flows. May TALON have one of its own, with the display name "TALON"?

2b. Who may sign in to it: only IT, or I as well? Its connections must be signed in once as that account, and possibly again if the password changes or a flow stops. If only IT, whom do I ask?

2c. May it do these three things? Yes or no to each.
(i) Send our Teams notifications, so people see the sender as "TALON", not "Workflows". Microsoft's limit, counted on the sending account, is 300 per 5 minutes for an ordinary account and 25 for the Workflows bot. In our tests, 240 messages sent in small groups took the account 6 to 7 minutes, none lost.
(ii) Own the one security group, so the flow above can add and remove people. If not, may our unit manage the group by hand?
(iii) Own the timed flows, for example a posting carried out on its date with nobody signed in (tried, works), so nothing stops when someone posts out.

2d. Will it hold a premium licence (Power Apps Premium or Power Automate Premium)? If several people sign in to it, does each need a licence, or the flow a Process licence?

2e. Will sign-in checks such as a phone code apply to it? Microsoft warns the Entra ID connector does not work as expected with them.

Thank you.
```

## The older message

```
QUESTIONS FOR THE IT SIDE: ONE ACCOUNT FOR TALON, AND ADDING NEW PEOPLE
28 December 2026

TALON is our squadron's app for the flying programme, leave and training. It will run in Power Apps, with its data in Dataverse. It is not there yet: nothing needs to be built now. We are asking early because approvals take time. The first two questions matter most, because our design depends on them.


WHAT WE WANT TO DO

When someone joins, a TALON admin adds that person's work email in TALON. That should be the only step. A small Power Automate job then puts the person in the one Microsoft security group that opens TALON. When someone leaves, the admin archives them in TALON, and the job takes them out of the group.

Without this, someone would have to change the group by hand each time, you or us.


QUESTIONS

1. May TALON have one Microsoft account of its own?
   It would belong to the app, not to a person, with the display name "TALON". It would own TALON's Power Automate jobs, send its Teams messages, and own the group in question 2.
   In November you advised that a role-based account, not one person, should own our jobs. Can this be that account, for TALON alone, and may it also send the Teams messages and own the group? If a role-based account cannot send Teams messages, what should we use for that?
   Why we ask: we want nothing to stop when somebody is posted out, and no message or change to show under one person's name.

2. May that account be the owner of the one security group that opens TALON, so that a job can add and remove its members?
   Owner of that one group only. We are not asking for any admin role. It would need to be a plain security group made in Microsoft 365: not mail-enabled, not one that can hold admin roles, and not filled by an automatic rule.
   We are thinking of the "Microsoft Entra ID" connector in Power Automate, with its actions "Add user to group" and "Remove Member From Group". Microsoft's page for it asks for wide administrator permissions (Group.ReadWrite.All, User.ReadWrite.All and Directory.ReadWrite.All). Microsoft also says that the owner of a group may change its members. We tried it on a test account on 28 December: an account with no admin role added a person through a job, and took the person out again. It owned only the group, and could make jobs in the environment (Environment Maker, Basic User). No approval was asked for on our test organisation; yours may differ.
   - We understand that your usual connector rule allows it. Will TALON's own environment get that rule? Would you have to approve the connector first?
   - If it is not possible, is there another way you would accept?
   - If there is none, may our unit manage the group by hand?
   Why we ask: people post in and out often. We do not want to send you a request each time, or forget to remove someone who has left.

3. Does that account come with a premium licence (Power Apps Premium or Power Automate Premium)?
   You told us a role-based account holds the same licences as a person. We would like to be sure that includes premium.
   Why we ask: its jobs read and write TALON's Dataverse tables, which we understand needs a premium licence. As we understand Microsoft's rules, if several people use one account, each needs a licence, or the job needs a Process licence. Would that apply here?

4. Does a person who is newly posted in already have a Power Apps Premium licence?
   We understand that everyone in the squadron has one now. If a new person does not get one automatically, could it come with the TALON group? As we understand it, Microsoft lets you give a licence to a whole group, so that people get it when they join and lose it when they leave.
   Why we ask: without the licence a new person cannot use TALON, even when they are in the group.

5. How do your sign-in checks, such as a phone code, work for an account that only runs jobs?
   Why we ask: Microsoft warns that the connector in question 2 will not work as expected where such checks are in force.


WHAT YOU HAVE ALREADY TOLD US (please correct us if this has changed)

- Power Automate jobs are allowed, and a job runs with the rights of the person who created it.
- A role-based account, not one person, should own the jobs. It is requested through our unit's IT contact, and holds the same licences as a person.
- One security group gives people access to the app.
- Who may do what is decided inside the app.


WHAT WE PLAN

- Everyone in the group gets the same role on TALON's own tables and nothing else. (A few master admins would also need direct access to the database; we will ask you for that separately.) TALON itself decides who may do what.
- Making someone an admin in TALON changes nothing at Microsoft.
```
