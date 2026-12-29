# Notes on the RunBoard test suite

Run with `npx playwright test` (about 70 s; `BASE_URL` selects the app). 68 tests, all green.
No test is left failing: I found no violation of an acceptance criterion.

## Runs

Every test was run in 5 full rounds:

| Round | Result |
|---|---|
| 1 | 66 of 68; the 2 failures were a wrong regular expression in my test |
| 2 | 68 of 68, as one command |
| 3, 4, 5 (final code) | 68 of 68 each |

In rounds 1 and 3-5 the timer test (`time.spec.js`) ran in a separate process beside the other 67.
In rounds 3-5 the 67 ran three times one after another, while the three timer runs overlapped each other.
The final code was not run again as one single command.

I also ran the suite against a temporary proxy (removed since) that broke the app in one way at a time.
22 such defects were tried and all were caught: 19 with the 67 quick tests, 3 with the timer test.
Examples: search respecting letter case, blocked left out of the pass rate, missing confirmation, broken
CSV quoting, server not checking roles, minutes rounded up. This was mostly before the stability fixes
below; three of the 19 were repeated after them.

## What was unstable

One proxy run failed in "does not find archived cases", which had nothing to do with the defect being tried.
The cause was in the tests: the app redraws the whole page after each change, and text typed before the
redraw is lost. Helpers now wait for the redraw (`archive`) or reload (`saveResult`), and the double-click test
checks from a second window. Afterwards the 67 quick tests passed 3 times with 0-250 ms random delay on
every request. When adding tests, wait for a visible effect of one action before starting the next.

## Suspected defects (outside the criteria, so no failing test)

1. **Wrong page after fast switching on a slow connection.** Click "Runs", then "Cases" before the runs have
   loaded: "Cases" is highlighted and in the address, but the list of runs is shown. Reproduced by delaying
   the runs request by 800 ms. Late answers are drawn without checking which page is current.
2. **Input during a save can be lost**, for the redraw reason above. A fast typist on a slow connection
   can lose characters in the search box or in another case's note.
3. **CSV formulas.** A title such as `=1+1` is exported unchanged, and a spreadsheet may run it as a formula.
4. **Restoring by API can create duplicates.** `PATCH cases/ID {"archived":false}` succeeds even when an active
   case already has the title. The page has no restore button, so users cannot reach this today.

## Choices where the criteria are silent

- A run name over 60 characters must be refused with some message; the text is not checked.
- 33.3% and 33% are both accepted for one third.
- A forbidden control may be missing, hidden or disabled.
- These are tested although no criterion states them, because losing them would hurt users: an outdated window does
  not overwrite a newer result, a double click starts one run, unsaved input in other rows survives a
  save, results of a case archived later stay in its run, titles are shown as text and not as HTML.
- One roles test calls the HTTP API directly, to prove the server refuses and not just the page. It will need
  updating if the API changes on purpose.

## Not tested

- Runs longer than about a minute: the server computes the time and its clock cannot be moved from outside.
- Percentages very close to 0 or 100 in large runs, load, and speed. (Checked once by hand: 200 of 201 reads 99.5%.)
- The progress bar's width (only the numbers), styling, mobile layout, accessibility, other browsers.
- Data surviving a server restart: not in the criteria, and the suite does not control the server.
- Real sign-in security: the person is a plain cookie by design.
- Whether a rename changes titles in existing runs. Today it does in open runs and not in finished ones.
- Test data is not cleaned up. Each test uses its own new `qa-...` workspace, and there is no way to delete one.
