# Notes on the RunBoard suite

64 tests, about 70 s per run. Run with `npx playwright test`; set `BASE_URL` for another address.
The app has to be running already.

## Result

- **Full runs: 4.** All green, 64/64; the last three were consecutive on the final code. After the first
  run I changed only one helper (see "What was unstable").
- No test is left failing: I found no violation of the acceptance criteria.
- Extra, partial runs (everything except the one-minute AC-12 test):
  - every test 5 times with 16 workers: 315/315 passed;
  - against 32 deliberately broken variants of the app (wrong pass rate, no role check on the server,
    archived cases shown, minutes rounded up, unquoted CSV and so on), made with a temporary proxy: at least
    one test failed for each. AC-12 was run against the time-related variants. The proxy has been deleted.

## What was unstable

No test ever flaked. Two things would have caused it, and the helpers deal with them:

- **The page is redrawn after each add or save.** Anything typed between the server's answer and the redraw is
  lost. `addCases` waits for the new row; `submitResult` waits for the answer and then two frames. The second
  wait was added after run 1 as a precaution, from reading the code.
- **Shared data.** Every test uses its own random workspace, so order and parallelism don't matter. These
  `e2e-…` workspaces (and a few `probe…` ones from exploring) stay on the server: the app has no way to delete them.

The AC-12 test takes just over a minute, because the time comes from the server and cannot be faked in the browser.

## Suspected defects

Neither breaks a written criterion, so no test fails for them. I reproduced both by delaying the server's answers.

1. **Wrong page after quick navigation.** Open a run and click "Cases" before the run has loaded: the address
   and the tab say Cases, but the run appears when its answer arrives. Late answers are not discarded.
2. **Typing during a save is lost.** Click Save on one row and type a note in another before the answer comes:
   the note disappears without a message. What was typed *before* the click is kept (tested).

Questions for the product owner:

- A run name over 60 characters is refused with "Run name is too long", a message AC-04 does not mention.
  The test only requires that some message is shown and no run is created.
- Search ignores spaces around the search text, so "login " also finds "Login"; AC-03 doesn't mention this. Not tested.

## Tested beyond the criteria

If one of these fails after an intentional change, change the test:

- a double click on "Start run" creates one run;
- a stale tab cannot overwrite a newer result;
- saving one row keeps unsaved input in the others;
- selection survives searching, and "Select all" takes only the cases found;
- finished runs keep the old title when a case is renamed, and existing runs keep archived cases;
- the open run page updates its minutes without a reload;
- a note starting with `=` is not exported as a formula;
- HTML in titles is shown as text.

## Not tested

- Durations over about a minute (hours, days): needs control of the server's clock.
- Rounding of percentages: not specified, so both 33% and 33.3% pass.
- Exact wording of messages the criteria don't give (role refusals only need to contain "not allowed").
- Direct API calls. Role checks on the server are tested through a tab left open from before the switch.
- Data surviving a server restart, load, large lists, appearance, accessibility, mobile, other browsers.
- Real authentication: "Signed in as" is a plain switch by design.
