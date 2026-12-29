# RunBoard: notes for the tests

`pages/runboard.page.ts` has every locator. The signatures, in this order of parameters:

- `newWorkspaceName(): string`; `openWorkspace(workspace: string)`: open a new name to start empty. Every test makes its own workspace and never uses /demo.
- `signInAs(person: 'Anna' | 'Tom' | 'Vera')`. Anna is the default. The person is a cookie: all tabs of one browser context share it. To act as two people at once, use two contexts.
- `addCase(title: string, priority?: 'low' | 'medium' | 'high')`, `renameCase(from: string, to: string)` (answers the browser prompt), `archiveButton(title)`.
- `startRun(name: string, titles: string[])` ticks the cases and presses Start run. The app opens the new run by itself.
- `saveResult(title: string, status: 'untested' | 'passed' | 'failed' | 'blocked', note?: string)` fills the row and presses Save.
- `message()`, `row(text)`, `rows()`, `status(title)`, `note(title)`, `summary()`, `runState()`, `runTime()`, `runHeading()`, `runLink(name)`, `finishRunButton()`, `exportLink()` and the other locators are methods, not properties: call them, then check them with `expect`.

What the screens show:

- `summary()` is one line: `Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1`. Check its parts with `toContainText`.
- `runState()` reads `In progress` or `Finished`; `runTime()` reads `Running for 0 min` or `Took 0 min`.
- `message()` is the only place for errors and is empty when there is none.
- An empty list has one row: `No cases` or `No runs`.
- The Runs screen (`runsTab()`) lists the runs with name, progress, pass rate and state. A run's address is `/<workspace>#/runs/<id>`: a second tab can open `page.url()`.
- Finish run opens a browser dialog only while untested cases remain: register `page.once('dialog', ...)` before the click. Export CSV starts a download.
- After a click that saves, wait for what the page shows (the summary or the message) before a reload.
