# RunBoard test suite: notes

Run: `npx playwright test` (other address: `BASE_URL=... npx playwright test`).
57 tests, about 75 s, nearly all of it the one AC-12 test that really waits a minute.
For a quick run (about 40 s with one worker, less in parallel): `--grep-invert AC-12`.

**Result: all 57 green, three full runs in a row. No test is left failing.**

## Runs

- 4 full runs against the app: the first had 3 failures (my locator, below), then 3 green in a row.
  Also one green run with a single worker, without AC-12.
- To check that the suite notices breakage, I ran it through a temporary proxy that broke the app in 32 ways,
  one at a time (wrong formulas, missing role checks, lost confirmation, bad CSV quoting, ...). All 32 made at
  least one test fail; the same proxy without a break was fully green (57 tests). The proxy has been removed.

## What was unstable

No test ever passed in one run and failed in another. The 3 first-run failures were the same mistake in the
"Priority" locator. Places that could become flaky, and how the suite handles them:

- Saving a result and switching person re-render the page. The helpers wait for the new state before the next edit.
- AC-12 depends on the real server clock. It checks at 45 s and again after 60 s. A machine that stalls for
  15 s or more at the wrong moment could fail it; the message then says "machine too slow for this check".

Each test uses its own random workspace (`/qa-<uuid>`). The app cannot delete workspaces, so they stay on the server.

## Suspected defects

Nothing contradicts ACCEPTANCE.md. These were seen while exploring, are not covered by any criterion,
and therefore have no failing test:

1. **Double click on "Save" shows a false conflict.** The result is saved, but the page says "Someone else changed
   this result. Reload to see it", because the second click sends the old revision.
   "Add case" is similar: the case is added, but "A case with this title already exists" appears.
2. **Fast tab switching can show the wrong page.** With a slow `/runs` response, clicking Runs and then Cases leaves
   the runs table on screen under `#/cases`. Reproduced by delaying the response 800 ms.
3. **Un-archiving through the API can create duplicate titles.** Archive "one", add "ONE", then
   `PATCH cases/<id> {"archived": false}`: both are active. The page has no un-archive button, so users can't reach this yet.

## Checked although the spec does not say it literally

If one of these changes on purpose, change the test:

- a stale tab cannot overwrite a newer result, or change a finished run;
- a double click on "Start run" creates one run;
- saving one case keeps unsaved edits in other rows;
- cases selected before changing the search stay selected, and "Select all" takes only the visible ones;
- existing runs keep cases that are archived later;
- the open page updates the running time by itself, and minutes are rounded down;
- roles are enforced by the server too, not only by hiding buttons.

## Not tested

- **Exact wording where the spec gives none** (run name too long, not allowed, conflict): only that a message
  appears and nothing changes.
- **Rounding of percentages**: compared to within half a point, as the spec sets no precision.
- **Durations over about a minute**, such as how hours are shown: needs control of the server clock.
- **Data surviving a server restart**: the server is not mine to restart, and the spec doesn't promise it.
- **How spreadsheet formulas are exported**: the app puts `'` before cells starting with `=`; the spec is silent.
- **The order of the lists and of CSV lines, and whether renaming a case changes older runs**: unspecified.
- **The HTTP API directly**: everything goes through the page, so an internal API change won't break the suite.
- **Other browsers, mobile layout, visual appearance, accessibility audit, load.**
