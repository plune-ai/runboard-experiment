# Notes on the RunBoard test suite

Run: `npx playwright test` (about 75 s; `BASE_URL` selects another address). 76 tests, no retries, headless Chromium.

## Result

All 76 tests are green. No test is left failing: I found no violation of the acceptance criteria.

## Runs

- **Full run 1**: 76 passed. Afterwards I only renamed the time spec, so that it starts first, and raised the workers from 4 to 6.
- **Full run 2**, final files: 76 passed.
- **Three rounds in a row**, final files: all green. To save time each round was split in two: the 74 fast tests ran
  three times one after another, while three runs of the 2 minute-long tests ran next to them, overlapping
  each other. Full run 2 ran at the same time. So these were not three unsplit `npx playwright test` runs one after another.
- **Check of the suite itself**: I put 26 deliberately broken variants of the app behind a temporary proxy (role checks off
  for one action, wrong rounding, blocked left out of the pass rate, no confirmation, clock not moving, CSV not quoted, ...).
  For each one I ran the spec file concerned; every variant made at least one test fail. The unchanged app
  behind the same proxy passed the 74 fast tests. The proxy is deleted.

## What was unstable

No test was flaky in any run against the real app. Risks that the helpers handle:

- The page redraws itself after switching the person and after saving, so typing too early goes into a form that is
  about to be replaced. `signIn` and `saveResult` therefore reload the page before the next step.
- The minutes come from the server and cannot be faked, so `0-time.spec.js` waits for a real minute. One check looks at
  45 s and expects "0 min"; a machine that stalls for 15 s at that moment could break it.

## Suspected defects (outside the criteria, so no failing test)

1. **Typed text can be lost during a slow save.** Click "Save" in one row and type a note in another before the
   answer arrives: the note disappears. Reproduced with a save delayed by 1 s. Text typed *before* the click is kept (tested).
   I would fix this one: results are a high-risk area.
2. **A double click on "Save" stores the result but shows an error**, "Someone else changed this result. Reload to see it".
   A double click on "Add case" similarly adds the case and shows "A case with this title already exists".
3. **A request without any user is treated as Anna**, with all rights. This belongs to the open question about the missing password.

## Questions for the product owner

- Whole percentages read "50%", not "50.0%". The answer "one decimal" can be read either way; the tests accept both.
- Renaming a case changes its title in runs in progress, but not in finished ones. Not specified, not tested.

## Tested although the criteria do not say it

If one of these is changed on purpose, change the test: an old page does not overwrite a newer result (this includes the
message text); a double click starts one run only; saving a row keeps text typed in others; "Select all" follows the search;
an archived title can be reused; results of an archived case stay in existing runs; HTML is shown as text.

## Not tested

- Other browsers and phones (product owner's answer); a password for "Signed in as" (undecided).
- Appearance, the progress bar graphic, accessibility, load, and data surviving a server restart.
- Times beyond one minute in the suite. I saw the server count to 2 minutes correctly by hand; hours were not checked.
- The apostrophe for `+`, `-`, `@` in the CSV: the app adds it there too, but only `=` is specified.
- The order of cases, runs and CSV lines, the exact file name, and exact HTTP codes: not specified.

## Good to know

- Each test uses its own new workspace (`/qa-<uuid>`). The app has no way to delete one, so they stay on the server.
- Tests work through the UI. The exception is the server-side rights tests: they replay the request that Anna's page really sends
  as Tom or Vera (must be refused, nothing changes), then as Anna (must work).
