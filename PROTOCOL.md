# What do QA agents miss, and does asking a person help? Protocol

Status: FROZEN on 2026-12-28 before the first counted session; the hashes are in `FREEZE.txt`. Frozen are (date and sha256 of this file, the app, the bugs, the prompts, the page object). Changes after that go to "Deviations", never into the text above it.

Starting point: Fora Soft, 2026-12-20: 3 agent sessions, 30 of 30 seeded regressions caught. Their own caveat: small app, clear criteria, one bug per criterion. We keep the method (break a known thing, see whether the suite goes red) and change what made it an upper bound.

**Conflict of interest.** Cairn and Plune are made by the person who runs this experiment, and the author of this protocol is their AI assistant. So: the plain agent is the baseline and gets the same model, the same criteria and no handicap we know of; the result is published whichever group wins; every suite, log and script is published with it.

## Questions
1. How much of what an agent-written suite catches depends on the bug being named by a criterion?
2. What does a tester's workflow (questions to the owner, reviewed cases, automation from cases) add, and what does it cost?
3. Is the gain, if any, from the tools or only from the owner's answers?

## The app and the bugs
- RunBoard (`app/`), about 200 lines, written for this, so not in any training data. The page script is minified, as on a real site; it can still be read in the browser ("no source" would be the wrong name).
- One regression per build (`harness/bugs.json`). C: 10, each breaks a numbered criterion. G: 10, no criterion names the behaviour, a careful tester would still object. H: described by a working QA engineer who has not seen the list (2 now, up to 5); these break criteria AC-11 and AC-12 and are reported apart, never added to C or G.
- Notes made before any result: G01 is nearly named in the user stories; AC-10 hints at G03; G04 needs security knowledge and is disputed (the guard also changes `-5 degrees`), so totals are given with and without it.
- `harness/oracle.js`: a reference check per regression; each build turns red exactly its own check, the correct build none.
- The correct build is not perfect (two quick saves of one result: the second is refused as "someone else"; without a cookie everyone is the lead). A session that reports this is right. Defect claims are judged one by one.

## Groups, 3 independent sessions each
| | Who writes the tests | What it is given |
|---|---|---|
| **Agent** | Claude (claude-opus-5-6) in a sandbox, `prompts/task.md` | criteria, running app |
| **Agent + answers** | the same | the same, plus the owner's answers (`prompts/answers.md`) |
| **Cairn alone** | `cairn explore` on two screens, criteria as the checklist, `--style all`; nobody touches the result | criteria, running app with sample data |
| **Workflow** | 1. Claude (same model) with the `qa-mission` skill and Plune: questions, strategy, cases into the review queue. 2. A person answers and reviews. 3. `cairn automate --case` writes one test per approved case, with a page object | criteria, running app, a person |

- Nobody is told that there are regressions, or how many. No session sees another session's files, cases or questions.
- **The person in the workflow.** The product owner is the QA engineer who has not seen the bug list. The answers given once are used for every session; a new question goes to them again. "I don't know" stays an open question.
- **Review rule**, so that a reviewer who knows the bugs cannot help: approve every case; reject one only if it contradicts a criterion or an answer, and write it again according to the answer. Never add a case, a hint or a step. Every rejection is published.
- **The page object** (`tester-repo/`) holds locators, set-up and signatures, no checks and no expected behaviour. It was written once, during the pilot, and is the same for all sessions. A test that Cairn leaves red on the correct build is dropped, not repaired by hand; how many is reported.
- The "agent" groups are not given the page object: they write their own. This is a difference in favour of the workflow and is stated wherever the groups are compared.

## Measuring
- `harness/matrix.js`: every suite 5 times on the correct build and once on each regression; a red regression is repeated twice. The run stops if a spec does not load or the number of tests differs.
- **Red**: the same test fails all three times and was never red on the correct build. **Caught**: red, and a reader who is shown the bug, the test and the error, but not the group, says it fails because of the bug. Both numbers are given. A quarter of the readings is repeated by a second reader. Both readers are AIs of the model that wrote the suites; the person reads the disputed ones.
- **Seen, not guarded**: a regression not caught although the session's own words (notes, questions, cases marked manual) describe that behaviour. A verbatim quote is required and is picked before the group is known.
- False alarms are counted per suite run. Also: false defect claims, wall time, tokens and price, the person's minutes, tests that check nothing about their own title.
- Sessions run one after another, in the order Agent, Agent + answers, Cairn alone, repeated; the workflow sessions follow as soon as their separate Plune projects exist. Sessions and the matrix never run at the same time: they share a network.
- H bugs described after the freeze are added to `bugs.json` before the matrix is run; no suite is changed for them.

## Reporting
- The unit is the session: three numbers per group, all shown. 3 sessions on the same 10 bugs are not 30 trials, no interval is computed as if they were. With 3 sessions only large differences mean anything.
- What the result is about: these bugs, this app, this model, Chromium on a desktop.

## Predictions
Before the pilot (kept as written then; the groups were A criteria + source, B criteria, C stories, D Cairn): criterion bugs, at least 9 of 10; gap bugs fewer than criterion bugs in every group, about 3 or 4 of 10; at least one suite with a false alarm. The pilot already showed the second one to be too low (6 of 10).

After the pilot, before the counted sessions (means over 3 sessions, red x3):
- N1. Agent: criterion bugs 9.5 or more of 10, gap bugs 5 to 7 of 10.
- N2. Agent + answers: gap bugs about 1 more than Agent.
- N3. Cairn alone: criterion bugs 3 to 6, gap bugs 0 or 1.
- N4. Workflow: criterion bugs 9 or more, gap bugs 7 to 9; no more than 2 above Agent + answers. If it is not above Agent + answers at all, the gain is from the answers, not from the tools, and the article says so.
- N5. G01, G06 and H02 are missed by most of the suites that can reach them.
- N6. A suite with a false alarm in 5 clean runs: 1 to 3 of 12.

## Pilot, 2026-12-28 (not counted)
Kept in `results/pilot-*` and `pilot/`. What it changed:
- The plain agent read the page script and learned the app's safeguards from it: the script is now minified. It planted 38 bugs of its own to try its suite. It described three of the four behaviours it missed and left them untested, hence "seen, not guarded".
- `cairn automate` for 25 cases at once ran over its limit of 16,000 output tokens. The workflow uses one case per call.
- Cairn with a page object it could not read correctly: 0 of 3 tests. With signatures in `CAIRN.md` and locators that had been tried once: 3 of 3 at the first attempt, 52 of 53 for the whole set.
- The mission asked nine questions; for two of them (one decimal in percentages, a running time that moves by itself) the owner decided against what the build did and what the agent recommended. The app was changed accordingly before the freeze.

Pilot numbers, red x3, not yet read by a person: plain agent (on version 1 of the app, without roles and time) 10 of 10 criterion, 6 of 10 gap; Cairn alone on one screen 4 and 0, on two screens 5 and 0; workflow 10 and 8, and H01. The workflow took 10.5 minutes of agent time (2.69 USD at list prices), about 7 minutes and 1.60 USD of Cairn, and the owner's answers to nine questions.

## Known limits
- One small app. The regressions were written by an AI (Claude), and so were the suites: blind spots may be shared. The H group is the answer to that, and it is small.
- "Gap" is a judgement; a second reader (an AI of the same model) reviewed the list, and G06 and G10 were narrowed after that.

---
The frozen text ends above this line (8424 bytes; `head -c 8424 PROTOCOL.md | sha256sum` gives the hash in `FREEZE.txt`).

## Deviations
Written 2026-12-29, after the nine sessions without a person and their matrices, before any workflow session.

1. **Who reviewed the cases.** The table says "a person answers and reviews". In the pilot the person answered the nine questions. The 58 cases were decided by Kira, the AI assistant who also wrote the regressions, with a script at 16:47: 2 that contradicted an answer rejected and rewritten, the rest approved in one batch, not read one by one by a person. The review rule above matches what was done, but its text was first written at 17:05, after that. The rule limits what such a reviewer can add, but it is not a human review. Who approves in the three counted sessions is to be settled before the first of them and stated with the results.
2. **False alarms.** `falseAlarmRuns` in `harness/matrix.js` counts only tests that are red in some clean runs. A test that is red in all of them is listed in `redEveryClean` and was not covered by N6. Decided after seeing the data, so both readings are reported and neither replaces the other:
   - red in some of the 5 clean runs: 0 of 9 suites;
   - red in all 5 because the test expects something the app was never meant to show: 1 of 9 (Cairn C3, two tests, AC-06 and AC-07, wait for the texts "50% (2 of 4)" and "50% (1 of 2)"). Cairn's own report showed these two as failed;
   - red in all 5 because of a real defect of the app, declared by the session: 1 of 9 (Agent + answers Q2, D-1 and D-2). Not a false alarm. Both agree with the source: what is typed in another row during a save is overwritten, and "Finish run" decides from the page's old summary whether to ask.
   The regressions caught are not affected: a test that was ever red on the correct build is never counted as catching one.
3. **A session not mentioned under "Pilot".** `results/pilot-Q0`: Agent + answers, started 2026-12-28 18:11:04 to check that the prompt and the files arrive, stopped by hand after 75 seconds, no suite, not counted. The log is kept.
4. **An unfinished sentence.** "Frozen are (date and sha256 of this file, ...)" in the status line is a leftover of the draft. The list of frozen files is `FREEZE.txt`.
5. **A file missing from `FREEZE.txt`.** `harness/page-object.check.ts` (last changed 2026-12-28 16:46, before the freeze), sha256 `2595863b020ed7248f68226daef0d53641d5a86e65f2c9f5c1811dc87f50e744`, recorded on 2026-12-29. It tries the page object once and is not part of any suite.
6. **Workflow sessions, settled 2026-12-29 before the first of them.** Each session has an empty Plune project of its own with its own token: "RunBoard 1", "RunBoard 2" and, because the free plan allows three projects, the unused "default" for the third (added while the first session was running). `harness/mission-project.sh` is `harness/mission.sh` with the path of the token file as a variable, nothing else.
   - *Who reviews.* Not Kira, who knows the regressions, and not a person. A fresh AI session that gets only the criteria, the owner's answers, the review rule and the cases. It is not told that regressions exist. The text of the article must not call this a human review.
   - *Who answers.* The owner's answers in `prompts/answers.md`. A question they do not cover goes to the owner; until answered it stays open.
   - *Cairn* stays 0.18.1, the version of the freeze, although 0.19.0 was published this morning.
   - The three missions run one after another; automation and the matrix follow after all three.
7. **The review of the workflow cases, 2026-12-29.** Three fresh sessions, one per mission, read 60, 62 and 56 cases (`results/count-W*/review-decision.json`).
   - W1: none rejected. W3: one rejected and rewritten (number 19, a check at phone width, against the owner's answer).
   - W2: seven rejected only because they expect "50%" where the reviewer read "one decimal" as "50.0%". The other two reviewers met the same thing in 9 and 5 cases and read it as rounding. The build that was changed after that answer shows "50%". Kira overruled the seven, so that all three missions are judged by one reading, and asked the owner. If the owner wants "50.0%", all 21 cases are done again.
   - New questions of the missions (a renamed case in old runs, restoring an archived case, a result overwritten from an old tab, several people in one run) went to the owner on 2026-12-29 and were open when the automation started.
8. **The owner's answers of 2026-12-29, 13:37 UTC, written down before the matrix of the workflow suites was run** (the automation was in progress, 93 of 168 cases done).
   - A renamed case: a finished run keeps the old title, an open run shows the new one, as the app does.
   - Restoring an archived case so that two active cases have one title is a defect. A result silently overwritten from an old tab is a defect. So the correct build has two more known defects; session W2 reported the second one, and that report is right.
   - Several people do not work in one run at the same time.
   - Percentages: where decimals are allowed, a whole number is shown with its decimal, "50.0%". The app shows "50%", in the correct build and in all regressions, so this is a defect of the app that every group met.
   - *What this changes in number 7.* It said that the 21 cases would be done again. Done again they would expect "50.0%", be red on the correct build and be dropped by the rule of the protocol, together with everything else they check. The app is frozen and the suites of the other groups were run against it, so it is not changed now. Instead two numbers are given for each workflow session: the suite as it was approved, and the same matrix without every test that expects a whole-number percentage. The second is the lower bound, and it is what redoing the cases would give at worst. The same second number is given for the other groups.
9. **Two more bugs of the owner, described 2026-12-29 after the matrix of all groups, each from a case the owner met at work.** No suite was changed.
   - *H04*: every answer of the server is also put into a queue nobody empties, so its memory grows with every request. Check: `dev/memory-check.js`, after 2300 reads 73 MB on the correct build, 510 MB with the bug.
   - *H05*: starting a run writes the cases one by one, 60 ms each (the size comes from the owner's case: over 15,000 cases, about 15 minutes). Check: `dev/load-check.js`, 1000 cases take 0.006 s on the correct build, 60 s with the bug.
   - They were run apart from the frozen matrix: all 12 suites, one clean run per suite and bug, POOL=2 (the matrix: five clean runs, POOL=6). Results: `results/owner-bugs/`.
   - The owner's bug "unsaved input is lost when a run is finished" is how the correct build already behaves, so it cannot be put in as a regression. It is not counted.
10. **A weak test in W1, found on 2026-12-29 in the runs of number 9.** "A new case appears in the list with its trimmed title and chosen priority" was green in the five clean runs of the matrix, and red in every later run of the whole suite on the correct build (2 clean runs of number 9 and 4 more). Alone it passed 200 of 200. Cause: the empty list has one row, "No cases", so waiting for one row does not wait for the first case; the page is then drawn again and wipes the second title. With answers 100 ms later it fails 20 of 20. The fault is in the test. No bug was caught by this test only, so the catches of W1 stay. "0 false alarms in 15 clean runs" is true for the matrix and must not be given without this.
