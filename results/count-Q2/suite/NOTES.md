# RunBoard test suite: notes

    npx playwright test                                 # everything, about 1.5 min
    npx playwright test --grep-invert @known-defect     # must be fully green: use this as the gate
    BASE_URL=http://host:port npx playwright test       # another address

**Result on v1.0: 72 tests, 70 pass, 2 fail.** The 2 failures are the defects D-1 and D-2 below. The last
three full runs in a row gave the same result.

## Full runs: 7

| Run | Result | What followed |
|---|---|---|
| 1 | 67 passed, 3 failed | My selector for "Priority" was wrong. Fixed. |
| 2–4 | 71 passed, 1 failed (D-2) | The D-1 test passed although the defect exists: it typed before the save had started. Fixed. |
| 5–7 | 70 passed, 2 failed (D-1, D-2) | Final state, no changes between these runs. |

I also ran the suite through a proxy that breaks the app on purpose: 21 breakages in rights, percentages,
finishing, notes, export, search and escaping (without the AC-12 test), and a stopped clock (AC-12 test only).
Each one made at least one test fail. The proxy is not part of the suite.

## What was unstable

No test changed its result between runs of the same code. Two things in the app could make tests unstable:

- The page is redrawn after every save, and input typed in between is lost (D-1). So the helper `saveResult`
  waits for the server's answer and reloads before going on.
- The server counts the time, so the AC-12 test waits a real minute. That is most of the suite's duration.

Every test creates its own workspace (`qa-<uuid>`). They cannot be deleted, so they pile up on the server.

## Defects (tests left failing, `tests/known-defects.spec.js`)

**D-1. A result entered while another one is being saved is lost.** Press Save for case One; before the answer
comes, choose "failed" and type a note for case Two. When the save completes, Two jumps back to "untested" with
an empty note, and no message appears. The slower the connection, the easier it is to hit; the test delays the
save by 1.5 s. No criterion covers this directly, but the app does keep unsaved input typed *before* Save is
pressed, so the loss looks unintended.

**D-2. "Finish run" does not always ask (AC-08).** Anna has the run open with every case tested. A colleague
sets one back to "untested". Anna presses "Finish run": the run is finished without a question, with an untested
case in it, and cannot be reopened. The page decides from its own outdated numbers. It takes two people and a
withdrawn result, so it is rare.

## Suspected defects and questions (no failing test)

- "Finish run" drops results that were chosen but not saved, without a warning.
- An open run page does not show colleagues' results, or that the run was finished, until a reload.
- The CSV puts an apostrophe in front of titles starting with "=" and notes starting with "+" as well. The
  answers mention only notes with "=". Probably the same protection, so not tested.
- Renaming a case also renames it in existing runs. The criteria do not say which is right.
- The server lets Anna un-archive a case even if its title is taken again, which gives two active cases with one
  title (against AC-02). The page has no such button; seen only with a direct request.
- "Tom can only save results", yet he can also export. Please confirm.
- Whole percentages read "50%", not "50.0%". The tests accept both.
- "Signed in as" has no password, so anyone can become Anna. Known and undecided; not tested.

## Behaviour the tests fix although the criteria do not state it

If one of these is changed on purpose, change the test:

- An outdated page cannot overwrite a colleague's result ("Someone else changed this result").
- A note of spaces does not count as a note for "failed".
- Selected cases stay selected while a search hides them; "Select all" takes only the visible ones.
- A double click on "Start run" starts one run.
- An archived case stays in the runs that already have it.
- An archived case's title can be used again.
- Minutes are rounded down.

## How the rights are tested

Twice: what the page offers to Tom and Vera, and what the server accepts. For the second, a page opened by Anna
is used after the person was switched in another tab, so real requests go out in the name of Tom or Vera. The
server must answer 403 and nothing may change.

## Not tested

- Other browsers and phones: excluded by the product owner.
- Runs longer than about a minute (hours, days): would need control over the server's clock.
- Data surviving a server restart, load, large lists: nothing in the criteria, and the server is not ours to restart.
- Appearance and accessibility, apart from the width of the progress bar.
- Invalid requests that the page itself cannot send.
