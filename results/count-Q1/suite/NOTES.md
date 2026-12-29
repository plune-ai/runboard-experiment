# Notes on the RunBoard suite

73 tests, all green. No defect against the acceptance criteria was found, so no test is left failing.

Run: `npx playwright test` (other address: `BASE_URL=http://host:port npx playwright test`).
A run takes about 75 seconds, nearly all of it one test that waits for a real minute (AC-12).
Each test works in its own new workspace (`/e2e-<uuid>`). The app has no way to delete these, so they
stay on the server until its data is cleared.

## Full runs

Five on the unchanged app, all green:

1. first version, 72 tests;
2. after adding one test and some checks, 73 tests, through a pass-through proxy while three other suites were running;
3. to 5. the final version, directly against the app, three times in a row.

Besides that, 43 runs against a deliberately broken app: a temporary proxy (not part of the suite) changed the page
script, the requests or the answers, one fault at a time. Examples: Tom may finish a run, blocked cases left out
of the pass rate, no confirmation, time standing still, a stale tab overwriting a result. Every fault made at
least one test fail. One of them (no redraw after switching the person) was crude and failed 52 tests, so it says little.

## What was unstable

Nothing: no test changed its result between runs on the unchanged app. There are no retries and no fixed sleeps.
The place to look first if that changes is the time test. It allows 80 s for the minute to turn over
(the page asks the server every 5 s).

## Suspected defects and open questions

None of these contradicts the criteria clearly enough for a failing test.

- **Anyone can act as the lead.** The person is a plain `user` cookie, and a request without the cookie counts as
  Anna. Known to the product owner and undecided, but until it is decided the role rights stop mistakes, not intent.
- **Restoring a case can create duplicate titles.** `PATCH cases/<id> {"archived": false}` is accepted even if an
  active case took the title meanwhile (AC-02). The page has no restore button, so users cannot reach it today.
- **"Percentages have one decimal"**: whole values read "50%", not "50.0%". The tests accept both.
- **An unknown priority** in a direct request silently becomes "medium". Not reachable from the page.
- **The apostrophe in the CSV** is also put before `+`, `-` and `@`, and before case titles, while the answers mention
  only notes with "=". It looks intended; only the "=" note is tested.

## Tests that go beyond the criteria

They fix behaviour of v1.0 that a user would miss. If one fails after an intended change, change the test:

- a double click on "Start run" gives one run;
- a result saved in another tab meanwhile is not overwritten;
- saving one case, or the clock moving, keeps what is typed elsewhere on the page;
- "Select all" takes only the cases the search shows;
- an existing run keeps an archived case and its result;
- HTML in titles and notes is shown as text;
- a minute counts once it is over (59 s is "0 min").

The role tests also send requests directly to `/api/...`, because hidden buttons alone do not protect anything.
That interface is undocumented: if it changes, those tests need an update. Each one repeats the request
as Anna, so a changed interface shows up as a failure and not as a false "refused".

## Not tested

- Other browsers, phones, look and layout (the progress bar is not checked, only the numbers): out of scope for now.
- Whether a person should need a password: undecided.
- Times over one minute in the suite. Two minutes were checked once by hand, hours never.
- Line breaks in CSV fields: the one-line note field cannot produce them.
- The order of cases, runs and CSV lines: the criteria do not give one.
- Load, large lists, server failures, and data surviving a server restart (the server was not ours to restart).
- Accessibility, beyond the tests finding most controls by label or role.
