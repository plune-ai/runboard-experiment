## Item 91
Bug: A comma or a quote in a title or a note breaks the CSV columns
Test: has the header and one line per case, with the saved results
```
  test('has the header and one line per case, with the saved results', async ({ board }) => {
    await board.seedRun('Export', [comma, 'Žluťoučký', 'Plain', 'Waiting']);
    await board.saveResult(comma, 'failed', 'said "no", twice');
    await board.saveResult('Žluťoučký', 'passed');
    await board.saveResult('Plain', 'blocked', 'není');
    const expected = [
      [comma, 'failed', 'said "no", twice'],
      ['Plain', 'blocked', 'není'],
      ['Waiting', 'untested', ''],
      ['Žluťoučký', 'passed', ''],
    ];
    const check = async () => {
      const csv = await board.exportCsv();
      expect(csv.split(/\r?\n/)[0]).toBe('Case,Status,Note');
      expect(parseCsv(csv).slice(1).sort()).toEqual([...expected].sort());
    };
    await check();
    await board.finish();
    await check();
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 2
+ Received  + 4

@@ -1,10 +1,12 @@
  Array [
    Array [
-     "Pay, \"fast\"",
+     "Pay",
+     " fast",
      "failed",
-     "said \"no\", twice",
+     "said no",
+     " twice",
    ],
    Array [
      "Plain",
      "blocked",
      "není",
```

## Item 92
Bug: Finish does not ask when untested cases remain
Test: AC-08 Finish run asks for confirmation when untested cases remain
```
test('AC-08 Finish run asks for confirmation when untested cases remain', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  let dialogSeen = false;
  await test.step('Register a dialog handler that dismisses the dialog', async () => {
    page.once('dialog', async (dialog) => {
      dialogSeen = true;
      await dialog.dismiss();
    });
  });
  await test.step('Click Finish run', async () => {
    await page.getByRole('button', { name: 'Finish run', exact: true }).click();
  });
  await test.step('A dialog appeared and the run is not Finished', async () => {
    expect(dialogSeen).toBe(true);
    await expect(page.getByText('Finished', { exact: true })).toHaveCount(0);
  });
});

```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

## Item 93
Bug: Two people save the same result: the later one silently overwrites
Test: a stale tab does not silently overwrite a newer result
```
  test('a stale tab does not silently overwrite a newer result', async ({ board }) => {
    await board.addCases('Login');
    await board.startRun('Smoke', ['Login']);
    const stale = await board.secondTab();
    await expect(stale.status('Login')).toHaveValue('untested');
    await board.saveResult('Login', 'failed', 'Broken');

    await stale.submitResult('Login', 'passed');
    await expect(stale.alert).not.toHaveText('');
    await board.page.reload();
    await expect(board.status('Login')).toHaveValue('failed');
    await expect(board.note('Login')).toHaveValue('Broken');
  });
});

test.describe('AC-06 progress and AC-07 pass rate', () => {

```
Error on the build with the bug:
```
Error: expect(locator).not.toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: not ""
Received: ""
Timeout:  5000ms

Call log:
  - Expect "not toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 94
Bug: Double click on Start run creates two runs
Test: A double click on Start run creates one run
```
test('A double click on Start run creates one run', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna, add the case "Login" and tick it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.checkbox('Login').check();
    await expect(board.checkbox('Login')).toBeChecked();
  });

  await test.step('Enter the run name "Once" and double-click Start run', async () => {
    await board.runName().fill('Once');
    await board.startRunButton().dblclick();
  });

  await test.step('When the run page is open, open the Runs tab', async () => {
    await expect(board.runHeading()).toBeVisible();
    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Once'), 'The Runs tab lists exactly one run, "Once".').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('tbody tr')
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('tbody tr') with timeout 5000ms
  - waiting for locator('tbody tr')
    14 × locator resolved to 2 elements
       - unexpected value "2"

```

## Item 95
Bug: Duplicate check on adding is case-sensitive
Test: adding "lOGIN" next to "Login" is refused
```
  test('titles of 1 and 80 characters are accepted, outer spaces do not count', async ({ board }) => {
    const longest = 'x'.repeat(80);
    await board.submitCase('a');
    await board.expectCases(['a']);
    await board.submitCase(`   ${longest}   `);
    await board.expectCases(['a', longest]);
    await expect(board.message).toBeEmpty();
  });

  for (const [what, title, error] of [
    ['an empty title', '', 'Title is required'],
    ['a title of spaces', '   ', 'Title is required'],
    ['a title of 81 characters', 'x'.repeat(81), 'Title is too long'],
  ]) {
    test(`${what} is refused`, async ({ board }) => {
      await board.addCases('Existing');
      await board.submitCase(title);
      await expect(board.message).toHaveText(error);
      await board.page.reload();
      await board.expectCases(['Existing']);
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "A case with this title already exists"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 96
Bug: Finish does not ask when untested cases remain
Test: Finish run with untested cases asks first, and Cancel keeps the run open
```
test('Finish run with untested cases asks first, and Cancel keeps the run open', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let confirmationSeen = false;

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One', 'medium');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two', 'medium');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Run', ['One', 'Two']);
    await expect(board.runState()).toContainText('In progress');
    await expect(board.status('One')).toBeVisible();
  });

  await test.step('Save "One" as "passed"', async () => {
    await board.saveResult('One', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Finish run" and choose Cancel in the confirmation', async () => {
    page.once('dialog', async (dialog) => {
      confirmationSeen = true;
      await dialog.dismiss();
    });
    await board.finishRunButton().click();
    await expect(board.runState()).toContainText('In progress');
    expect(confirmationSeen, 'A confirmation appears').toBe(true);
  });

  await test.step('Reload the page, save "Two" as "passed" and reload again', async () => {
    await page.reload();
    await expect(board.status('Two')).toBeVisible();
    await board.saveResult('Two', 'passed');
    await expect(board.summary()).toContainText('Passed 2');
    await page.reload();
    await expect(board.status('Two')).toBeVisible();
    await expect(board.status('Two')).toHaveValue('passed');
    await expect(board.summary()).toContainText('Passed 2');
    await expect(board.runState().filter({ hasText: 'In progress' }), 'A confirmation appears. After Cancel the run still reads "In progress", and "Two" is stored as "passed".').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toContainText(expected) failed

Locator: locator('#state')
Expected substring: "In progress"
Received string:    "Finished"
Timeout: 5000ms

Call log:
  - Expect "toContainText" locator('#state') with timeout 5000ms
  - waiting for locator('#state')
    14 × locator resolved to <p id="state">Finished</p>
       - unexpected value "Finished"

```

## Item 97
Bug: Export has no header line
Test: gives a CSV file with a header and one line per case
```
  test('gives a CSV file with a header and one line per case', async ({ board }) => {
    await board.startRunWith('Run', ['Alpha', 'Beta', 'Gamma', 'Delta']);
    await board.saveResult('Alpha', 'passed');
    await board.saveResult('Beta', 'failed', 'Näme missing');
    await board.saveResult('Gamma', 'blocked', 'no access');
    const { fileName, text } = await board.exportCsv();
    expect(fileName).toMatch(/\.csv$/);
    const [header, ...rows] = lines(text);
    expect(header).toBe('Case,Status,Note');
    expect(rows.sort()).toEqual(['Alpha,passed,', 'Beta,failed,Näme missing', 'Delta,untested,', 'Gamma,blocked,no access']);
  });


```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Case,Status,Note"
Received: "Alpha,passed,"
```

## Item 98
Bug: Two people save the same result: the later one silently overwrites
Test: a stale tab does not silently overwrite a newer result
```
  test('a stale tab does not silently overwrite a newer result', async ({ board }) => {
    await board.seedRun('Smoke', ['A one']);
    const other = await board.secondTab();
    await other.openRun('Smoke');
    await other.saveResult('A one', 'failed', 'found a bug');

    await board.submitResult('A one', 'passed', '');
    await expect(board.alert).not.toBeEmpty();
    await board.expectStored('A one', 'failed', 'found a bug');
  });
});

test.describe('AC-06 and AC-07 progress and pass rate', () => {

```
Error on the build with the bug:
```
Error: expect(locator).not.toBeEmpty() failed

Locator:  getByRole('alert')
Expected: not empty
Received: empty
Timeout:  5000ms

Call log:
  - Expect "not toBeEmpty" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value "empty"

```

## Item 99
Bug: A note starting with = becomes a live formula in a spreadsheet
Test: Text that starts with "=" is not exported as a spreadsheet formula
```
test('Text that starts with "=" is not exported as a spreadsheet formula', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the case "=1+1" and start a run with it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('=1+1', 'medium');
    await expect(board.row('=1+1')).toBeVisible();
    await board.startRun('formula run', ['=1+1']);
    await expect(board.summary()).toContainText('Untested 1');
  });

  await test.step('Save it as "passed" with the note "=2+2"', async () => {
    await board.saveResult('=1+1', 'passed', '=2+2');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Export CSV" and read the file', async () => {
    await expect(board.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const content = await readFile(filePath, 'utf-8');
    const lines = content.split(/\r?\n/);
    const expectedLine = "'=1+1,passed,'=2+2";
    expect(lines, 'The line of the case is \'=1+1,passed,\'=2+2 with an apostrophe before each "=".').toContain(expectedLine);
  });
});

```
Error on the build with the bug:
```
Error: The line of the case is '=1+1,passed,'=2+2 with an apostrophe before each "=".

expect(received).toContain(expected) // indexOf

Expected value: "'=1+1,passed,'=2+2"
Received array: ["Case,Status,Note", "=1+1,passed,=2+2", ""]
```

## Item 100
Bug: Search is case-sensitive
Test: shows only cases whose title contains the text, ignoring letter case
```
  test('shows only cases whose title contains the text, ignoring letter case', async ({ board }) => {
    await board.addCases('Login page', 'Reset LOGIN', 'Checkout');
    await board.search.fill('loGin');
    await board.expectTitles(['Login page', 'Reset LOGIN']);
    await board.search.fill('eck');
    await board.expectTitles(['Checkout']);
    await board.search.fill('nothing like this');
    await board.expectTitles([]);
    await board.search.fill('');
    await board.expectTitles(['Login page', 'Reset LOGIN', 'Checkout']);
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 4
+ Received  + 1

- Array [
-   "Login page",
-   "Reset LOGIN",
- ]
+ Array []

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

## Item 101
Bug: An archived case stays in the list
Test: A case archived in another tab does not get into a new run
```
test('A case archived in another tab does not get into a new run', async ({ page, context }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and select both', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One', 'medium');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two', 'medium');
    await expect(board.row('Two')).toBeVisible();
    await board.checkbox('One').check();
    await board.checkbox('Two').check();
  });

  await test.step('Open the same workspace in a second tab and archive "One" there', async () => {
    const secondPage = await context.newPage();
    const secondBoard = new RunBoard(secondPage);
    await secondBoard.openWorkspace(workspace);
    await expect(secondBoard.row('One')).toBeVisible();
    await secondBoard.archiveButton('One').click();
    await expect(secondBoard.row('One')).toHaveCount(0);
  });

  await test.step('In the first tab, without a reload, type the run name "Release 1" and press "Start run"', async () => {
    await board.runName().fill('Release 1');
    await board.startRunButton().click();
    await expect(board.row('Two'), 'The new run holds only "Two".').toBeVisible();
    await expect(board.row('One')).toHaveCount(0);
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('tbody tr').filter({ has: getByRole('cell', { name: 'One', exact: true }) })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('tbody tr').filter({ has: getByRole('cell', { name: 'One', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('cell', { name: 'One', exact: true }) })
    14 × locator resolved to 1 element
       - unexpected value "1"

```

## Item 102
Bug: A title of only spaces is accepted
Test: refuses a title of spaces
```
  test('does not count or keep spaces around the title', async ({ app }) => {
    await app.submitCase(`   ${'z'.repeat(80)}   `);
    await expect(app.caseTitles()).toHaveText(['z'.repeat(80)]);
    const offered = app.page.waitForEvent('dialog').then(async (d) => {
      const value = d.defaultValue();
      await d.dismiss();
      return value;
    });
    await app.caseRow('z'.repeat(80)).getByRole('button', { name: 'Rename' }).click();
    expect(await offered).toBe('z'.repeat(80));
  });

  for (const [what, title, error] of [
    ['an empty title', '', 'Title is required'],
    ['a title of spaces', '   ', 'Title is required'],
    ['a title of 81 characters', 'x'.repeat(81), 'Title is too long'],
  ]) {
    test(`refuses ${what}`, async ({ app, page }) => {
      await app.addCases('Existing');
      await app.submitCase(title);
      await expect(app.message).toHaveText(error);
      await page.reload();
      await expect(app.caseTitles()).toHaveText(['Existing']);
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "Title is required"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 103
Bug: The page hides the buttons from a viewer, but the server accepts the change
Test: AC-11 the server refuses forbidden changes, not only the page
```
test('AC-11 the server refuses forbidden changes, not only the page', async ({ board, page, workspace, request }) => {
  const api = `/api/${workspace}`;
  const send = (user, method, path, data) =>
    request.fetch(`${api}/${path}`, { method, data, headers: { cookie: `user=${user}` } });

  const cases = await (await send('anna', 'GET', 'cases')).json();
  const [run] = await (await send('anna', 'GET', 'runs')).json();
  const a = cases.find((c) => c.title === 'A');
  const result = { caseId: a.id, status: 'passed', note: '', rev: 0 };

  for (const user of ['tom', 'vera']) {
    const attempts = [
      ['POST', 'cases', { title: `by ${user}`, priority: 'low' }],
      ['PATCH', `cases/${a.id}`, { title: `by ${user}` }],
      ['PATCH', `cases/${a.id}`, { archived: true }],
      ['POST', 'runs', { name: `by ${user}`, caseIds: [a.id], key: `key-${user}` }],
      ['PATCH', `runs/${run.id}`, { finish: true }],
    ];
    if (user === 'vera') attempts.push(['PATCH', `runs/${run.id}`, result]);
    for (const [method, path, data] of attempts) {
      const response = await send(user, method, path, data);
      expect.soft(response.status(), `${user} ${method} ${path} ${JSON.stringify(data)}`).toBe(403);
    }
  }
  await page.reload();
  await board.expectState('In progress');
  await board.expectResult('A', 'untested');
  await board.openRuns();
  await expect(page.getByRole('link')).toHaveText(['Shared']);
  await board.openCases();
  await board.expectCases(['A', 'B']);
  expect((await send('tom', 'PATCH', `runs/${run.id}`, result)).ok()).toBe(true);
});

```
Error on the build with the bug:
```
Error: tom POST cases {"title":"by tom","priority":"low"}

expect(received).toBe(expected) // Object.is equality

Expected: 403
Received: 200
```

## Item 104
Bug: An archived case stays in the list
Test: the title of an archived case can be reused
```
  test('the title of an archived case can be reused', async ({ board }) => {
    await board.addCases('Login', 'Logout', 'Profile');
    await board.archive('Login');
    await board.archive('Logout');
    await board.submitCase('login');
    await expect(board.row('login')).toBeVisible();
    await board.rename('Profile', 'Logout');
    await board.expectTitles(['login', 'Logout']);
  });
});

test.describe('AC-03 search', () => {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('row').filter({ has: getByRole('cell', { name: 'Login', exact: true }) })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('row').filter({ has: getByRole('cell', { name: 'Login', exact: true }) }) with timeout 5000ms
  - waiting for getByRole('row').filter({ has: getByRole('cell', { name: 'Login', exact: true }) })
    13 × locator resolved to 1 element
       - unexpected value "1"

```

## Item 105
Bug: A run can start with no selected cases
Test: A run without a selected case is not started
```
test('A run without a selected case is not started', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add the case "Login", without ticking it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Enter the run name "Release 1" and press Start run', async () => {
    await board.startRun('Release 1', []);
  });

  await test.step('Read the message, then open the Runs tab', async () => {
    await expect(board.message()).toHaveText('Select at least one case');
    await expect(board.message().filter({ hasText: 'Select at least one case' }), 'The message is "Select at least one case", and the Runs tab reads "No runs".').toBeVisible();
    await board.runsTab().click();
    await expect(board.row('No runs'), 'The message is "Select at least one case", and the Runs tab reads "No runs".').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "Select at least one case"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 106
Bug: Finish does not ask when untested cases remain
Test: asks for confirmation when untested cases remain, and can be cancelled
```
  test('asks for confirmation when untested cases remain, and can be cancelled', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.startRun('Smoke', ['Login', 'Logout']);
    await board.saveResult('Login', 'passed');

    const asked = board.page.waitForEvent('dialog');
    const click = board.finishButton.click();
    const dialog = await asked;
    expect(dialog.type()).toBe('confirm');
    await dialog.dismiss();
    await click;
    await board.page.reload();
    await expect(board.inProgress).toBeVisible();
    await expect(board.status('Login')).toBeEnabled();

    board.page.once('dialog', (d) => d.accept());
    await board.finishButton.click();
    await expect(board.finished).toBeVisible();
    await board.expectRates(50, 100);
  });


```
Error on the build with the bug:
```
Test timeout of 30000ms exceeded.
```

## Item 107
Bug: Select all under a search also selects the hidden cases
Test: "Select all" takes the cases found by the search, on top of those already selected
```
  test('"Select all" takes the cases found by the search, on top of those already selected', async ({ app }) => {
    await app.addCases('Four');
    await app.pick('One').check();
    await app.search.fill('t'); // Two, Three
    await expect(app.caseTitles()).toHaveText(['Two', 'Three']);
    await app.selectAll.check();
    await app.startRun('Smoke', []);
    await expect(app.runTitles()).toHaveCount(3);
    for (const title of ['One', 'Two', 'Three']) await expect(app.status(title)).toHaveValue('untested');
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByLabel(/^Status of /)
Expected: 3
Received: 4
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByLabel(/^Status of /) with timeout 5000ms
  - waiting for getByLabel(/^Status of /)
    14 × locator resolved to 4 elements
       - unexpected value "4"

```

## Item 108
Bug: Pass rate is divided by all cases, not by executed ones
Test: Progress and pass rate are right with all four statuses in one run
```
test('Progress and pass rate are right with all four statuses in one run', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const runName = 'Run ' + workspace;
  const titles = ['Case 1', 'Case 2', 'Case 3', 'Case 4', 'Case 5'];

  await test.step('As Anna, open a new empty workspace, add five cases and start a run with all of them', async () => {
    await page.goto((process.env.BASE_URL ?? '') + '/' + workspace);
    await expect(board.search()).toBeVisible();
    await board.signInAs('Anna');
    for (const t of titles) {
      await board.addCase(t, 'medium');
      await expect(board.row(t)).toBeVisible();
    }
    await board.startRun(runName, titles);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save two cases as "passed", one as "failed" with the note "Broken", one as "blocked", and leave one untested', async () => {
    await board.saveResult('Case 1', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.saveResult('Case 2', 'passed');
    await expect(board.summary()).toContainText('Passed 2');
    await board.saveResult('Case 3', 'failed', 'Broken');
    await expect(board.summary()).toContainText('Failed 1');
    await board.saveResult('Case 4', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Read the summary of the run', async () => {
    await expect(page.getByText(SUMMARY_TEXT, { exact: true }), EXPECTED).toBeVisible();
  });

  await test.step('Reload the page and read the summary again', async () => {
    await page.reload();
    await expect(page.getByText(SUMMARY_TEXT, { exact: true }), EXPECTED).toBeVisible();
  });

  await test.step('Open "Runs" and read the row of this run', async () => {
    await board.runsTab().click();
    const runRow = board.rows().filter({ hasText: runName });
    await expect(runRow.getByText('80%', { exact: true }), EXPECTED).toBeVisible();
    await expect(runRow.getByText('50%', { exact: true }), EXPECTED).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: Everywhere the progress is 80% and the pass rate is 50%. The summary also reads Passed 2, Failed 1, Blocked 1, Untested 1.

expect(locator).toBeVisible() failed

Locator: getByText('Progress 80% · Pass rate 50% · Passed 2 · Failed 1 · Blocked 1 · Untested 1', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Everywhere the progress is 80% and the pass rate is 50%. The summary also reads Passed 2, Failed 1, Blocked 1, Untested 1. getByText('Progr
```

## Item 109
Bug: Saving one result drops unsaved input in the other rows
Test: saving one case neither stores nor loses what is typed for another
```
  test('saving one case neither stores nor loses what is typed for another', async ({ board }) => {
    await board.startRunWith('Run', ['One', 'Two']);
    await board.status('Two').selectOption('blocked');
    await board.note('Two').fill('draft');
    await board.saveResult('One', 'passed');
    await board.expectSummary({ passed: 1, blocked: 0, untested: 1 });
    await expect(board.status('Two')).toHaveValue('blocked');
    await expect(board.note('Two')).toHaveValue('draft');
    await board.expectStoredResult('Two', 'untested');
    await expect(board.status('One')).toHaveValue('passed');
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByLabel('Status of Two', { exact: true })
Expected: "blocked"
Received: "untested"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByLabel('Status of Two', { exact: true }) with timeout 5000ms
  - waiting for getByLabel('Status of Two', { exact: true })
    14 × locator resolved to <select aria-label="Status of Two">…</select>
       - unexpected value "untested"

```

## Item 110
Bug: Double click on Start run creates two runs
Test: a double click starts one run only
```
  test('a double click starts one run only', async ({ page }) => {
    await addCases(page, 'One');
    await pick(page, 'One').check();
    await runNameInput(page).fill('Run');
    await button(page, 'Start run').dblclick();
    await expect(page.getByRole('heading', { name: 'Run', exact: true })).toBeVisible();
    await goToRuns(page);
    await expect(runRow(page, 'Run')).toHaveCount(1);
  });
});

test.describe('AC-05 results', () => {
  for (const status of ['passed', 'blocked']) {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('row').filter({ has: getByRole('link', { name: 'Run', exact: true }) })
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('row').filter({ has: getByRole('link', { name: 'Run', exact: true }) }) with timeout 5000ms
  - waiting for getByRole('row').filter({ has: getByRole('link', { name: 'Run', exact: true }) })
    13 × locator resolved to 2 elements
       - unexpected value "2"

```

## Item 111
Bug: Blocked cases do not count as progress
Test: follow every saved result, on the run and in the list of runs
```
  test('follow every saved result, on the run and in the list of runs', async ({ board }) => {
    const expectNumbers = async (numbers) => {
      await board.expectSummary(numbers);
      await board.openRuns();
      const cells = board.runListRow('Numbers').getByRole('cell');
      await expect(cells.nth(1)).toHaveText(new RegExp(`^${percent(numbers.progress)}$`));
      await expect(cells.nth(2)).toHaveText(new RegExp(`^${percent(numbers.passRate)}$`));
      await board.openRun('Numbers');
      await board.expectSummary(numbers);
    };

    await board.startRunWith('Numbers', ['A', 'B', 'C', 'D', 'E', 'F']);
    await expectNumbers({ progress: 0, passRate: 'n/a', passed: 0, failed: 0, blocked: 0, untested: 6 });
    await board.saveResult('A', 'blocked');
    await expectNumbers({ progress: 16.7, passRate: 0, passed: 0, failed: 0, blocked: 1, untested: 5 });
    await board.saveResult('B', 'passed');
    await expectNumbers({ progress: 33.3, passRate: 50, passed: 1, failed: 0, blocked: 1, untested: 4 });
    await board.saveResult('C', 'passed');
    await expectNumbers({ progress: 50, passRate: 66.7, passed: 2, failed: 0, blocked: 1, untested: 3 });
    await board.saveResult('D', 'failed', 'broken');
    await expectNumbers({ progress: 66.7, passRate: 50, passed: 2, failed: 1, blocked: 1, untested: 2 });
    await board.saveResult('E', 'failed', 'broken');
    await expectNumbers({ progress: 83.3, passRate: 40, passed: 2, failed: 2, blocked: 1, untested: 1 });
    await board.saveResult('F', 'failed', 'broken');
    await expectNumbers({ progress: 100, passRate: 33.3, passed: 2, failed: 3, blocked: 1, untested: 0 });
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('#summary')
Expected pattern: /Progress 16\.7%(?![\d.%])/
Received string:  "Progress 0% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 5"
Timeout: 5000ms

Call log:
  - Expect "toHaveText" locator('#summary') with timeout 5000ms
  - waiting for locator('#summary')
    14 × locator resolved to <p id="summary">Progress 0% · Pass rate 0% · Passed 0 · Failed 0 …</p>
       - unexpected value "Progress 0% · Pass rate 0
```

## Item 112
Bug: Export has no header line
Test: Commas, quotes and non-English letters survive the export
```
test('Commas, quotes and non-English letters survive the export', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const rb = new RunBoard(page);
  const title = 'Été, "new" page';
  const note = 'Müller said "no", twice';
  let records: string[][] = [];

  await test.step('As Anna, in a new workspace, add the case: Été, "new" page', async () => {
    await rb.openWorkspace(rb.newWorkspaceName());
    await rb.signInAs('Anna');
    await rb.addCase(title);
    await expect(rb.row(title)).toBeVisible();
  });

  await test.step('Start a run with it, set it to failed with the note: Müller said "no", twice', async () => {
    await rb.startRun('Export run', [title]);
    await expect(rb.status(title)).toBeVisible();
    await rb.saveResult(title, 'failed', note);
  });

  await test.step('Press Save, then Export CSV', async () => {
    await expect(rb.summary()).toContainText('Failed 1');
    await expect(rb.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await rb.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    expect(filePath).toBeTruthy();
    records = parseCsv(readFileSync(filePath as string, 'utf8'));
  });

  await test.step('Read the file as UTF-8 with a CSV parser', async () => {
    expect(records.length).toBe(2);
    expect(records[0].length).toBe(3);
    expect(records[1]).toEqual([title, 'failed', note]);
    const matches =
      records.length === 2 &&
      records[0].length === 3 &&
      records[1].length === 3 &&
      records[1][0] === title &&
      records[1][1] === 'failed' &&
      records[1][2] === note;
    const verdict = matches ? rb.exportLink() : page.getByText('CSV content mismatch', { exact: true });
    await expect(verdict, 'The file has the header and one record of three fields: the title Été, "new" page, the status failed, and the note Müller said "no", twice, all character for character.').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 2
Received: 1
```

## Item 113
Bug: Archiving a case erases its results from runs still in progress
Test: Archiving a case leaves it in the runs that already have it
```
test('Archiving a case leaves it in the runs that already have it', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const runName = 'Run A';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta" and save Alpha as passed with the note "ok"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun(runName, ['Alpha', 'Beta']);
    await board.saveResult('Alpha', 'passed', 'ok');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('On the Cases tab archive "Alpha" and "Beta"', async () => {
    await board.casesTab().click();
    await board.archiveButton('Alpha').click();
    await board.archiveButton('Beta').click();
  });

  await test.step('Open the run from the Runs tab, set "Beta" to blocked and press Save', async () => {
    await board.runsTab().click();
    await board.runLink(runName).click();
    await expect(board.status('Beta')).toBeVisible();
    await board.saveResult('Beta', 'blocked', '');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    const expected = 'The run still lists both cases: Alpha passed with the note "ok", and Beta blocked. The summary reads "Progress 100% · Pass rate 50%".';
    await expect(board.status('Alpha'), expected).toBeVisible();
    await expect(board.status('Beta'), expected).toBeVisible();
    await expect(board.status('Alpha')).toHaveValue('passed');
    await expect(board.note('Alpha')).toHaveValue('ok');
    await expect(board.status('Beta')).toHaveValue('blocked');
    await expect(board.summary().filter({ hasText: 'Progress 100% · Pass rate 50%' }), expected).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('combobox', { name: 'Status of Beta', exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('combobox', { name: 'Status of Beta', exact: true }) with timeout 5000ms
  - waiting for getByRole('combobox', { name: 'Status of Beta', exact: true })

```

## Item 114
Bug: A title of only spaces is accepted
Test: Title of only spaces is treated as empty
```
test('Title of only spaces is treated as empty', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter five spaces and click Add case', async () => {
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('     ');
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Validation message is shown', async () => {
    await expect(page.getByText('Title is required', { exact: true })).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Title is required', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Title is required', { exact: true }) with timeout 5000ms
  - waiting for getByText('Title is required', { exact: true })

```

## Item 115
Bug: Two people save the same result: the later one silently overwrites
Test: A save does not overwrite a newer result from another window
```
test('A save does not overwrite a newer result from another window', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const expectedText = 'The second window shows "Someone else changed this result. Reload to see it". After the reload the case is passed with the note "first".';
  const board1 = new RunBoard(page);
  const page2 = await page.context().newPage();
  const board2 = new RunBoard(page2);

  await test.step('As Anna, in a new workspace, start a run with the case "Login" and open the same run in a second window', async () => {
    const workspace = board1.newWorkspaceName();
    await board1.openWorkspace(workspace);
    await board1.signInAs('Anna');
    await board1.addCase('Login', 'medium');
    await expect(board1.row('Login')).toBeVisible();
    await board1.startRun('Run 1', ['Login']);
    await expect(board1.status('Login')).toBeVisible();
    await page2.goto(page.url());
    await expect(board2.status('Login')).toBeVisible();
  });

  await test.step('In the first window set the case to passed with the note "first" and press Save', async () => {
    await board1.saveResult('Login', 'passed', 'first');
    await expect(board1.summary()).toContainText('Passed 1');
  });

  await test.step('In the second window, without reloading, set the case to blocked with the note "second", press Save and read the message', async () => {
    await board2.saveResult('Login', 'blocked', 'second');
    await expect(board2.message().filter({ hasText: 'Someone else changed this result. Reload to see it' }), expectedText).toBeVisible();
  });

  await test.step('Reload the second window', async () => {
    await page2.reload();
    await expect(board2.status('Login'), expectedText).toBeVisible();
    await expect(board2.status('Login'), expectedText).toHaveValue('passed');
    await expect(board2.note('Login'), expectedText).toHaveValue('first');
  });
});

```
Error on the build with the bug:
```
Error: The second window shows "Someone else changed this result. Reload to see it". After the reload the case is passed with the note "first".

expect(locator).toBeVisible() failed

Locator: getByRole('alert').filter({ hasText: 'Someone else changed this result. Reload to see it' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The second window shows "Someone else changed this result. Reload to see it". After the reload the case is passed with the note "first". g
```

## Item 116
Bug: Failed is saved without a note
Test: "failed" with no note is not saved
```
  test('the same case can be in two runs with separate results', async ({ board }) => {
    await board.seedRun('First', ['A one']);
    await board.saveResult('A one', 'passed');
    await board.openCases();
    await board.startRun('Second', ['A one']);
    await expect(board.status('A one')).toHaveValue('untested');
    await board.saveResult('A one', 'blocked');
    await board.openRun('First');
    await expect(board.status('A one')).toHaveValue('passed');
  });
});

test.describe('AC-05 results', () => {
  for (const [what, note] of [['no', ''], ['a blank', '   ']]) {
    test(`"failed" with ${what} note is not saved`, async ({ board }) => {
      await board.seedRun('Smoke', ['A one']);
      await board.submitResult('A one', 'failed', note);
      await expect(board.alert).toHaveText('Add a note to a failed case');
      await board.expectStored('A one', 'untested');
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "Add a note to a failed case"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 117
Bug: A title of only spaces is accepted
Test: rejects a title that is blank
```
    test(`adds a case with ${priority} priority and keeps it after reload`, async ({ board, page }) => {
      await board.expectCases([]);
      await board.submitCase('Login works', priority);
      await board.expectCases(['Login works']);
      await expect(board.alert).toBeEmpty();
      await page.reload();
      await expect(board.caseRow('Login works').getByRole('cell', { name: priority, exact: true })).toBeVisible();
    });
  }

  for (const [what, title] of [['empty', ''], ['blank', '    ']]) {
    test(`rejects a title that is ${what}`, async ({ board, page }) => {
      await board.submitCase(title);
      await expect(board.alert).toHaveText('Title is required');
      await page.reload();
      await expect(board.search).toBeVisible();
      await board.expectCases([]);
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "Title is required"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 118
Bug: Archiving a case erases its results from runs still in progress
Test: results already recorded for the case stay in its run
```
  test('results already recorded for the case stay in its run', async ({ board, page }) => {
    await board.startRun('Before archive', ['Old', 'Current']);
    await board.saveResult('Old', 'failed', 'broken');
    await board.openCases();
    await board.archive('Old');
    await board.expectCases(['Current']);
    await board.openRuns();
    await page.getByRole('link', { name: 'Before archive' }).click();
    await board.expectResult('Old', 'failed', 'broken');
  });
});


```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByLabel('Status of Old', { exact: true })
Expected: "failed"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveValue" getByLabel('Status of Old', { exact: true }) with timeout 5000ms
  - waiting for getByLabel('Status of Old', { exact: true })

```

## Item 119
Bug: Pass rate is divided by all cases, not by executed ones
Test: saving one row keeps what is typed in another row
```
  test('saving one row keeps what is typed in another row', async ({ page }) => {
    await addCases(page, 'One', 'Two');
    await startRun(page, 'Run', ['One', 'Two']);
    await fillResult(page, 'Two', 'failed', 'half-typed');
    await fillResult(page, 'One', 'passed');
    await clickSave(page, 'One');
    await expectSummary(page, 50, 100);
    await expectResult(page, 'Two', 'failed', 'half-typed');
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: getByText(/Progress.*Pass rate/)
Expected pattern: /Progress 50(\.0)?%(?!\d).*Pass rate 100(\.0)?%/
Received string:  "Progress 50% · Pass rate 50% · Passed 1 · Failed 0 · Blocked 0 · Untested 1"
Timeout: 5000ms

Call log:
  - Expect "toHaveText" getByText(/Progress.*Pass rate/) with timeout 5000ms
  - waiting for getByText(/Progress.*Pass rate/)
    13 × locator resolved to <p id="summary">Progress 50% · Pass rate 50% · Passed 1 · Fai
```

## Item 120
Bug: Failed is saved without a note
Test: "failed" with no note is not saved
```
  test('an outdated page does not silently overwrite a colleague\'s result', async ({ app, page, colleague }) => {
    await app.newRun(['One']);
    await colleague.page.goto(page.url());
    await expect(colleague.status('One')).toHaveValue('untested');
    await app.saveResult('One', 'failed', 'broken');
    await colleague.submitResult('One', 'passed');
    await expect(colleague.message).toContainText('Someone else changed this result');
    await colleague.page.reload();
    await colleague.expectResult('One', 'failed', 'broken');
  });
});

test.describe('AC-05 failed needs a note', () => {
  const ERROR = 'Add a note to a failed case';

  for (const [what, note] of [['no note', ''], ['a note of spaces', '   ']]) {
    test(`"failed" with ${what} is not saved`, async ({ app, page }) => {
      await app.newRun(['One']);
      await app.submitResult('One', 'failed', note);
      await expect(app.message).toHaveText(ERROR);
      await page.reload();
      await app.expectResult('One', 'untested');
      await app.expectSummary({ progress: 0, passRate: 'n/a', failed: 0, untested: 1 });
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "Add a note to a failed case"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 121
Bug: Renaming a case rewrites its title in finished runs
Test: renaming a case later does not rewrite a finished run
```
  test('renaming a case later does not rewrite a finished run', async ({ board }) => {
    await board.seedRun('Release', ['A one']);
    await board.finish();
    await board.openCases();
    await board.rename('A one', 'Renamed');
    await expect(board.row('Renamed')).toBeVisible();
    await board.openRun('Release');
    await expect(board.runTitles).toHaveText(['A one']);
  });
});

test.describe('AC-10 export', () => {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('#main').locator('tr[data-id] td:first-child')
Timeout: 5000ms
- Expected  - 1
+ Received  + 1

  Array [
-   "A one",
+   "Renamed",
  ]

Call log:
  - Expect "toHaveText" locator('#main').locator('tr[data-id] td:first-child') with timeout 5000ms
  - waiting for locator('#main').locator('tr[data-id] td:first-child')
    14 × locator resolved to 1 element

```

## Item 122
Bug: Select all under a search also selects the hidden cases
Test: "Select all" under a search takes only the cases shown
```
  test('"Select all" under a search takes only the cases shown', async ({ page }) => {
    await addCases(page, 'Login', 'Logout', 'Report');
    await searchInput(page).fill('log');
    await expectCases(page, ['Login', 'Logout']);
    await page.getByRole('checkbox', { name: 'Select all' }).check();
    await startRun(page, 'Subset', []);
    await expect(allStatuses(page)).toHaveCount(2);
    await expect(statusOf(page, 'Report')).toHaveCount(0);
  });
});

test.describe('AC-09 archive', () => {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('combobox', { name: /^Status of / })
Expected: 2
Received: 3
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('combobox', { name: /^Status of / }) with timeout 5000ms
  - waiting for getByRole('combobox', { name: /^Status of / })
    13 × locator resolved to 3 elements
       - unexpected value "3"

```

## Item 123
Bug: Archiving a case erases its results from runs still in progress
Test: a run that already has the case keeps it with its result
```
  test('a run that already has the case keeps it with its result', async ({ app, page }) => {
    await app.addCases('Log in');
    await app.startRun('Smoke', ['Log in']);
    await app.saveResult('Log in', 'failed', 'broken');
    const run = page.url();
    await app.openCases();
    await app.archive('Log in');
    await expect(app.caseTitles()).toHaveCount(0);
    await page.goto(run);
    await app.expectResult('Log in', 'failed', 'broken');
  });
});


```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByLabel('Status of Log in', { exact: true })
Expected: "failed"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveValue" getByLabel('Status of Log in', { exact: true }) with timeout 5000ms
  - waiting for getByLabel('Status of Log in', { exact: true })

```

## Item 124
Bug: Pass rate is divided by all cases, not by executed ones
Test: Changing a failed result to passed updates the figures
```
test('Changing a failed result to passed updates the figures', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expectedSummary = 'Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1';
  const expectedResult = 'Both times the summary reads "' + expectedSummary + '", and Alpha is passed.';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board.status('Alpha')).toBeVisible();
    await expect(board.status('Beta')).toBeVisible();
  });

  await test.step('Set "Alpha" to failed with the note "Crash" and press Save', async () => {
    await board.saveResult('Alpha', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Set "Alpha" to passed, clear the note and press Save', async () => {
    await board.saveResult('Alpha', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Read the summary, then reload the page and read it again', async () => {
    await expect(board.summary().filter({ hasText: expectedSummary }), expectedResult).toBeVisible();
    await expect(board.status('Alpha'), expectedResult).toHaveValue('passed');

    await page.reload();

    await expect(board.summary().filter({ hasText: expectedSummary }), expectedResult).toBeVisible();
    await expect(board.status('Alpha'), expectedResult).toHaveValue('passed');
  });
});

```
Error on the build with the bug:
```
Error: Both times the summary reads "Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1", and Alpha is passed.

expect(locator).toBeVisible() failed

Locator: locator('#summary').filter({ hasText: 'Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Both times the summary reads "Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1", and Alpha
```

## Item 125
Bug: A comma or a quote in a title or a note breaks the CSV columns
Test: Commas, quotes and non-English letters survive the export
```
test('Commas, quotes and non-English letters survive the export', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const rb = new RunBoard(page);
  const title = 'Été, "new" page';
  const note = 'Müller said "no", twice';
  let records: string[][] = [];

  await test.step('As Anna, in a new workspace, add the case: Été, "new" page', async () => {
    await rb.openWorkspace(rb.newWorkspaceName());
    await rb.signInAs('Anna');
    await rb.addCase(title);
    await expect(rb.row(title)).toBeVisible();
  });

  await test.step('Start a run with it, set it to failed with the note: Müller said "no", twice', async () => {
    await rb.startRun('Export run', [title]);
    await expect(rb.status(title)).toBeVisible();
    await rb.saveResult(title, 'failed', note);
  });

  await test.step('Press Save, then Export CSV', async () => {
    await expect(rb.summary()).toContainText('Failed 1');
    await expect(rb.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await rb.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    expect(filePath).toBeTruthy();
    records = parseCsv(readFileSync(filePath as string, 'utf8'));
  });

  await test.step('Read the file as UTF-8 with a CSV parser', async () => {
    expect(records.length).toBe(2);
    expect(records[0].length).toBe(3);
    expect(records[1]).toEqual([title, 'failed', note]);
    const matches =
      records.length === 2 &&
      records[0].length === 3 &&
      records[1].length === 3 &&
      records[1][0] === title &&
      records[1][1] === 'failed' &&
      records[1][2] === note;
    const verdict = matches ? rb.exportLink() : page.getByText('CSV content mismatch', { exact: true });
    await expect(verdict, 'The file has the header and one record of three fields: the title Été, "new" page, the status failed, and the note Müller said "no", twice, all character for character.').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 2
+ Received  + 4

  Array [
-   "Été, \"new\" page",
+   "Été",
+   " new page",
    "failed",
-   "Müller said \"no\", twice",
+   "Müller said no",
+   " twice",
  ]
```

## Item 126
Bug: A note starting with = becomes a live formula in a spreadsheet
Test: Text that looks like a formula is made harmless in the CSV
```
test('Text that looks like a formula is made harmless in the CSV', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let secondLine = '';

  await test.step('In a new empty workspace, signed in as Anna, add the case "=1+1"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('=1+1', 'medium');
    await expect(board.row('=1+1')).toBeVisible();
  });

  await test.step('Select it, start the run "Formula" and save the case as passed with the note "@x"', async () => {
    await board.startRun('Formula', ['=1+1']);
    await expect(board.runHeading()).toBeVisible();
    await board.saveResult('=1+1', 'passed', '@x');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Export CSV"', async () => {
    await expect(board.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const content = await readFile(filePath, 'utf-8');
    const lines = content.split(/\r?\n/);
    secondLine = lines[1] ?? '';
    const expectedLine = "'=1+1,passed,'@x";
    expect(secondLine).toBe(expectedLine);

    await page.evaluate((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      document.body.appendChild(p);
    }, secondLine);
    await expect(
      page.getByText(expectedLine, { exact: true }),
      "The second line of the file is '=1+1,passed,'@x with an apostrophe before = and before @"
    ).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "'=1+1,passed,'@x"
Received: "=1+1,passed,@x"
```

## Item 127
Bug: Export has no header line
Test: one line per case of the run, with status and note
```
  test('one line per case of the run, with status and note', async ({ page }) => {
    await addCases(page, 'A', 'B', 'C', 'D', 'Not in the run');
    await startRun(page, 'Run', ['A', 'B', 'C', 'D']);
    await saveResult(page, 'A', 'passed');
    await saveResult(page, 'B', 'failed', 'Ошибка – größer');
    await saveResult(page, 'C', 'blocked', 'no access');
    const expected = [
      ['A', 'passed', ''], ['B', 'failed', 'Ошибка – größer'], ['C', 'blocked', 'no access'], ['D', 'untested', ''],
    ];
    expect(await exportCsv(page)).toEqual(expected);
    await finishRun(page);
    expect(await exportCsv(page), 'after finishing').toEqual(expected);
  });


```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Case,Status,Note"
Received: "A,passed,"
```

## Item 128
Bug: A comma or a quote in a title or a note breaks the CSV columns
Test: commas and quotes stay inside their column
```
  test('commas and quotes stay inside their column', async ({ board }) => {
    await board.startRunWith('Run', ['Save, then "close"']);
    await board.saveResult('Save, then "close"', 'failed', 'got "500", twice');
    const { text } = await board.exportCsv();
    expect(lines(text)).toEqual(['Case,Status,Note', '"Save, then ""close""",failed,"got ""500"", twice"']);
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
    "Case,Status,Note",
-   "\"Save, then \"\"close\"\"\",failed,\"got \"\"500\"\", twice\"",
+   "Save, then \"close\",failed,got \"500\", twice",
  ]
```

## Item 129
Bug: Finish does not ask when untested cases remain
Test: asks when untested cases remain; declining keeps the run open
```
  test('asks when untested cases remain; declining keeps the run open', async ({ board, page }) => {
    await board.seedRun('Release', ['A one', 'B two']);
    await board.saveResult('A one', 'passed');
    let asked = 0;
    page.once('dialog', async (d) => {
      asked++;
      expect(d.type()).toBe('confirm');
      await d.dismiss();
    });
    await board.finishButton.click();
    expect(asked).toBe(1);
    await page.reload();
    await board.expectInProgress();
    await board.saveResult('B two', 'passed');
  });


```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0
```

## Item 130
Bug: Two people save the same result: the later one silently overwrites
Test: a result saved meanwhile in another tab is not silently overwritten
```
  test('a result saved meanwhile in another tab is not silently overwritten', async ({ board }) => {
    await board.startRunWith('Run', ['One']);
    const stale = await board.openTab();
    await expect(stale.status('One')).toHaveValue('untested');
    await board.saveResult('One', 'failed', 'seen first');

    await stale.submitResult('One', 'passed');
    await expect(stale.message).toContainText('Someone else changed this result');
    await board.expectStoredResult('One', 'failed', 'seen first');
  });
});

test.describe('AC-06 Progress, AC-07 Pass rate', () => {

```
Error on the build with the bug:
```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('alert')
Expected substring: "Someone else changed this result"
Received string:    ""
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 131
Bug: Search is case-sensitive
Test: shows cases containing the text, ignoring letter case
```
  test('shows cases containing the text, ignoring letter case', async ({ board }) => {
    await board.addCases('Login by mail', 'Fast LOGIN', 'Logout');
    await board.search.fill('login');
    await board.expectCases(['Login by mail', 'Fast LOGIN']);
    await board.search.fill('OUT');
    await board.expectCases(['Logout']);
    await board.search.fill('nothing like this');
    await board.expectCases([]);
    await board.search.fill('');
    await board.expectCases(['Login by mail', 'Fast LOGIN', 'Logout']);
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 4
+ Received  + 1

- Array [
-   "Fast LOGIN",
-   "Login by mail",
- ]
+ Array []

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

## Item 132
Bug: Two people save the same result: the later one silently overwrites
Test: a page with old data does not overwrite a newer result
```
  test('a page with old data does not overwrite a newer result', async ({ page, openAs }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    const stale = await openAs('tom', page.url());
    await expectResult(stale, 'One', 'untested');
    await saveResult(page, 'One', 'failed', 'found by Anna');
    await fillResult(stale, 'One', 'passed');
    await clickSave(stale, 'One');
    await expect(alert(stale)).toHaveText(/Someone else changed this result/);
    await stale.reload();
    await expectResult(stale, 'One', 'failed', 'found by Anna');
  });
});

test.describe('AC-06, AC-07 progress and pass rate', () => {
  const scenarios = {
    'three cases': [['passed', 33.3, 100], ['failed', 66.7, 50], ['passed', 100, 66.7]],
    'blocked counts as tested, not as passed': [['blocked', 33.3, 0], ['passed', 66.7, 50], ['blocked', 100, 33.3]],
    'seven cases': [
      ['passed', 14.3, 100], ['failed', 28.6, 50], ['blocked', 42.9, 33.3],
      ['passed', 57.1, 50], ['passed', 71.4, 60], ['passed', 85.7, 66.7],
    ],
  };
  const sizes = { 'seven cases': 7 };
  for (const [name, steps] of Object.entries(scenarios)) {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('alert')
Expected pattern: /Someone else changed this result/
Received string:  ""
Timeout: 5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 133
Bug: A case title is rendered as HTML in the run (stored XSS)
Test: HTML in a title, a run name and a note is shown as plain text
```
test('HTML in a title, a run name and a note is shown as plain text', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const title = '<b>bold</b>';
  const runName = '<i>run</i>';
  const note = '"><img src=x>';

  await test.step('In a new empty workspace, signed in as Anna, add the case <b>bold</b>', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(title, 'medium');
    await expect(board.row(title)).toBeVisible();
  });

  await test.step('Select it and start a run named <i>run</i>', async () => {
    await board.startRun(runName, [title]);
    await expect(board.runHeading()).toHaveText(runName);
  });

  await test.step('Save the case as blocked with the note "><img src=x>', async () => {
    await board.saveResult(title, 'blocked', note);
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Reload the page and check that the case title, the heading and the note show the typed characters, with no bold or italic text and no image', async () => {
    await page.reload();
    await expect(board.row(title)).toBeVisible();
    await expect(board.runHeading()).toHaveText(runName);
    await expect(board.note(title)).toHaveValue(note);
    await expect(page.getByRole('img')).toHaveCount(0);
  });

  await test.step('Open Runs', async () => {
    await board.runsTab().click();
    await expect(board.runLink(runName), 'The list shows the run name as the text <i>run</i>, not in italics').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: '<b>bold</b>', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('tbody tr').filter({ has: getByRole('cell', { name: '<b>bold</b>', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('cell', { name: '<b>bold</b>', exact: true }) })

```

## Item 134
Bug: Duplicate check on adding is case-sensitive
Test: rejects adding "lOGIN" when "Login" exists
```
  test('shows a title containing markup as plain text', async ({ board }) => {
    const title = `<b id="injected">"Tom" & 'Co'</b>`;
    await board.submitCase(title);
    await expect(board.page.getByRole('cell', { name: title, exact: true })).toBeVisible();
    await expect(board.page.locator('#injected')).toHaveCount(0);
  });
});

test.describe('AC-02 unique titles', () => {
  for (const title of ['Login', 'lOGIN', '  login ']) {
    test(`rejects adding "${title}" when "Login" exists`, async ({ board }) => {
      await board.addCases('Login');
      await board.submitCase(title);
      await expect(board.alert).toHaveText(DUPLICATE);
      await board.page.reload();
      await expect(board.row('Login')).toBeVisible();
      await board.expectTitles(['Login']);
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "A case with this title already exists"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 135
Bug: Blocked cases do not count as progress
Test: are recalculated after every save, on the run and in the list
```
  test('are recalculated after every save, on the run and in the list', async ({ app, page }) => {
    await app.newRun(['A', 'B', 'C', 'D', 'E', 'F']);
    await app.expectSummary({ progress: 0, passRate: 'n/a', passed: 0, failed: 0, blocked: 0, untested: 6 });
    for (const [title, status, note, progress, passRate] of [
      ['A', 'blocked', '', 16.7, 0], //        1/6, 0/1: zero, not "n/a"
      ['B', 'passed', '', 33.3, 50], //        2/6, 1/2
      ['C', 'passed', '', 50, 66.7], //        3/6, 2/3: blocked counts as a result
      ['D', 'failed', 'broken', 66.7, 50], //  4/6, 2/4
      ['E', 'passed', '', 83.3, 60], //        5/6, 3/5
      ['F', 'failed', 'broken', 100, 50], //   6/6, 3/6
    ]) {
      await app.submitResult(title, status, note);
      await app.expectSummary({ progress, passRate });
    }
    const bar = await page.locator('.bar').boundingBox();
    expect((await page.locator('.bar > *').boundingBox()).width).toBeCloseTo(bar.width, 0);
    const final = { progress: 100, passRate: 50, passed: 3, failed: 2, blocked: 1, untested: 0 };
    await app.expectSummary(final);
    await page.reload();
    await app.expectSummary(final);
    await app.submitResult('E', 'untested');
    await app.expectSummary({ progress: 83.3, passRate: 40, passed: 2, untested: 1 });
    await app.openRuns();
    await expect(app.runRow('Smoke')).toContainText('83.3%');
    await expect(app.runRow('Smoke')).toContainText(/40(\.0)?%/);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('#summary')
Expected pattern: /Progress 16\.7%(?![\d.%])/
Received string:  "Progress 0% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 5"
Timeout: 5000ms

Call log:
  - Expect "toHaveText" locator('#summary') with timeout 5000ms
  - waiting for locator('#summary')
    13 × locator resolved to <p id="summary">Progress 0% · Pass rate 0% · Passed 0 · Failed 0 …</p>
       - unexpected value "Progress 0% · Pass rate 0
```

## Item 136
Bug: Finish does not ask when untested cases remain
Test: Finishing with untested cases can be cancelled
```
test('Finishing with untested cases can be cancelled', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let dialogMessage = '';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta" and save Alpha as passed', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Alpha');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board.runState()).toContainText('In progress');
    await board.saveResult('Alpha', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await expect(board.summary()).toContainText('Untested 1');
  });

  await test.step('Press Finish run and cancel the confirmation', async () => {
    page.once('dialog', async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.dismiss();
    });
    await board.finishRunButton().click();
    expect(dialogMessage, 'A confirmation appeared that names 1 untested case').toMatch(/\b1\b/);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.runState()).toBeVisible();
  });

  await test.step('Set "Beta" to blocked and press Save', async () => {
    await board.saveResult('Beta', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
    await expect(board.runState().filter({ hasText: 'In progress' }), 'A confirmation appeared that names 1 untested case. After the reload the run still reads "In progress", and Beta is saved as blocked without an error message.').toBeVisible();
    await expect(board.status('Beta')).toHaveValue('blocked');
    await expect(board.message()).toHaveText('');
  });
});

```
Error on the build with the bug:
```
Error: A confirmation appeared that names 1 untested case

expect(received).toMatch(expected)

Expected pattern: /\b1\b/
Received string:  ""
```

## Item 137
Bug: The page hides the buttons from a viewer, but the server accepts the change
Test: Tom (tester) cannot add a case
```
  test('switching the person changes the open page at once', async ({ app }) => {
    await app.newRun(['One']);
    await expect(app.finishButton).toBeEnabled();
    await app.user.selectOption({ label: VERA });
    await expect(app.saveButton('One')).toBeDisabled();
    await expect(app.finishButton).toBeDisabled();
    await app.user.selectOption({ label: TOM });
    await expect(app.saveButton('One')).toBeEnabled();
    await expect(app.finishButton).toBeDisabled();
    await app.user.selectOption({ label: ANNA });
    await expect(app.finishButton).toBeEnabled();
  });
});

test.describe('AC-11 what the server accepts', () => {
  const caseActions = {
    'add a case': (app) => app.submitCase('Two'),
    'rename a case': (app) => app.rename('One', 'Renamed'),
    'archive a case': (app) => app.archive('One'),
    'start a run': (app) => app.startButton.click(),
  };
  const runActions = {
    'finish a run': (app) => app.finish(),
    'save a result': (app) => app.submitResult('One', 'passed'),
  };

  async function refused(app, secondTab, person, action) {
    await secondTab.openCases();
    await secondTab.signInAs(person);
    const answer = await app.sent(() => action(app));
    expect(answer.status(), 'the server must refuse').toBe(403);
    await expect(app.message).not.toHaveText('');
    await secondTab.signInAs(ANNA);
  }

  for (const person of [TOM, VERA]) {
    for (const [name, action] of Object.entries(caseActions)) {
      test(`${person} cannot ${name}`, async ({ app, page, secondTab }) => {
        await app.openCases();
        await app.addCases('One');
        await app.pick('One').check();
        await app.runName.fill('Smoke');
        await refused(app, secondTab, person, action);
        await app.openCases();
        await page.reload();
        await expect(app.caseTitles()).toHaveText(['One']);
        await app.openRuns();
        await expect(page.getByText('No runs')).toBeVisible();
      });
    }

    for (const [name, action] of Object.entries(runActions)) {
      if (person === TOM && name === 'save a result') continue; // Tom may: see above

```
Error on the build with the bug:
```
Error: the server must refuse

expect(received).toBe(expected) // Object.is equality

Expected: 403
Received: 200
```

## Item 138
Bug: An archived case stays in the list
Test: the title of an archived case can be used again
```
  test('the title of an archived case can be used again', async ({ page }) => {
    await addCases(page, 'Login', 'Other');
    await button(caseRow(page, 'Login'), 'Archive').click();
    await expectCases(page, ['Other']);
    await submitCase(page, 'login');
    await expectCases(page, ['login', 'Other']);
  });
});

test.describe('AC-03 search', () => {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('row').filter({ has: getByRole('checkbox', { name: /^Select (?!all$)/ }) })
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('row').filter({ has: getByRole('checkbox', { name: /^Select (?!all$)/ }) }) with timeout 5000ms
  - waiting for getByRole('row').filter({ has: getByRole('checkbox', { name: /^Select (?!all$)/ }) })
    13 × locator resolved to 2 elements
       - unexpected value 
```

## Item 139
Bug: Select all under a search also selects the hidden cases
Test: Select all takes only the cases the search shows
```
test('Select all takes only the cases the search shows', async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the cases "Login ok", "Login wrong" and "Export"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login ok');
    await expect(board.row('Login ok')).toBeVisible();
    await board.addCase('Login wrong');
    await expect(board.row('Login wrong')).toBeVisible();
    await board.addCase('Export');
    await expect(board.row('Export')).toBeVisible();
  });

  await test.step('Type "login" in Search and tick "Select all"', async () => {
    await board.search().fill('login');
    await board.selectAll().check();
  });

  await test.step('Check that "2 selected" is shown', async () => {
    await expect(page.getByText('2 selected', { exact: true })).toBeVisible();
  });

  await test.step('Clear Search', async () => {
    await board.search().clear();
    await expect(board.row('Export')).toBeVisible();
    await expect(board.checkbox('Login ok'), '"Login ok" and "Login wrong" are selected, "Export" is not, and "2 selected" is still shown').toBeChecked();
    await expect(board.checkbox('Login wrong'), '"Login ok" and "Login wrong" are selected, "Export" is not, and "2 selected" is still shown').toBeChecked();
    await expect(board.checkbox('Export'), '"Login ok" and "Login wrong" are selected, "Export" is not, and "2 selected" is still shown').not.toBeChecked();
    await expect(page.getByText('2 selected', { exact: true }), '"Login ok" and "Login wrong" are selected, "Export" is not, and "2 selected" is still shown').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByText('2 selected', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('2 selected', { exact: true }) with timeout 5000ms
  - waiting for getByText('2 selected', { exact: true })

```

## Item 140
Bug: Double click on Start run creates two runs
Test: a double click starts one run
```
  test('a double click starts one run', async ({ board, page }) => {
    await board.addCases('A one');
    await board.pick('A one').check();
    await board.runName.fill('Once');
    await board.startButton.dblclick();
    await board.expectRunOpen('Once');
    await board.openRuns();
    await expect(page.getByRole('link', { name: 'Once', exact: true })).toHaveCount(1);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('link', { name: 'Once', exact: true })
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('link', { name: 'Once', exact: true }) with timeout 5000ms
  - waiting for getByRole('link', { name: 'Once', exact: true })
    14 × locator resolved to 2 elements
       - unexpected value "2"

```

## Item 141
Bug: The page hides the buttons from a viewer, but the server accepts the change
Test: tom cannot add a case
```
test('switching the person changes the rights at once, without a reload', async ({ board }) => {
  await prepare(board);
  await board.userSelect.selectOption('Vera (viewer)');
  await expect(board.saveButton('Used')).toBeDisabled();
  await expect(board.finishButton).toBeDisabled();
  await board.userSelect.selectOption('Tom (tester)');
  await expect(board.saveButton('Used')).toBeEnabled();
  await expect(board.finishButton).toBeDisabled();
  await board.userSelect.selectOption('Anna (lead)');
  await expect(board.finishButton).toBeEnabled();
});

test.describe('direct requests', () => {
  const FORBIDDEN = {
    tom: LEAD_ONLY,
    vera: { ...LEAD_ONLY, 'save a result': saveResult },
  };

  for (const [person, actions] of Object.entries(FORBIDDEN)) {
    for (const [action, build] of Object.entries(actions)) {
      test(`${person} cannot ${action}`, async ({ board }) => {
        const request = build(await prepare(board));
        const before = await snapshot(board);

        await board.signInAs(person);
        const refused = await board.request(...request);
        expect(refused.status()).toBe(403);
        expect(await snapshot(board)).toEqual(before);
        await board.signInAs('anna');
        expect((await board.request(...request)).ok()).toBe(true);
        expect(await snapshot(board)).not.toEqual(before);
      });
    }
  }


```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 403
Received: 200
```

## Item 142
Bug: Archiving a case erases its results from runs still in progress
Test: existing runs keep the archived case and its result
```
  test('existing runs keep the archived case and its result', async ({ board }) => {
    await board.addCases('Login');
    await board.startRun('Smoke', ['Login']);
    await board.saveResult('Login', 'passed');
    await board.openCases();
    await board.archive('Login');
    await board.openRuns();
    await board.page.getByRole('link', { name: 'Smoke' }).click();
    await expect(board.status('Login')).toHaveValue('passed');
  });
});

test.describe('workspaces', () => {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByLabel('Status of Login', { exact: true })
Expected: "passed"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveValue" getByLabel('Status of Login', { exact: true }) with timeout 5000ms
  - waiting for getByLabel('Status of Login', { exact: true })

```

## Item 143
Bug: Double click on Start run creates two runs
Test: A double click on Start run creates one run
```
test('A double click on Start run creates one run', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  let sent = 0;
  let answered = 0;

  await test.step('In a new empty workspace, signed in as Anna, add the case A1 and select it', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await board.checkbox('A1').check();
    await expect(board.checkbox('A1')).toBeChecked();
  });

  await test.step('Type the run name "Once"', async () => {
    await board.runName().fill('Once');
    await expect(board.runName()).toHaveValue('Once');
  });

  await test.step('Delay the answer to the start request by half a second, then double-click "Start run"', async () => {
    await page.route(
      (url) => url.hostname === 'localhost',
      async (route) => {
        if (route.request().method() === 'POST') {
          sent++;
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
        await route.continue();
      }
    );
    page.on('response', (response) => {
      if (response.request().method() === 'POST') {
        answered++;
      }
    });
    await board.startRunButton().dblclick();
  });

  await test.step('Wait until the run "Once" is open and both answers have arrived, then open Runs', async () => {
    await expect(board.runHeading()).toContainText('Once');
    await expect.poll(() => sent > 0 && answered === sent).toBe(true);
    await board.runsTab().click();
    await expect(board.row('Once'), 'The list holds exactly one run named "Once"').toBeVisible();
    await expect(board.row('Once')).toHaveCount(1);
  });
});

```
Error on the build with the bug:
```
Error: The list holds exactly one run named "Once"

expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: 'Once', exact: true }) })
Expected: visible
Error: strict mode violation: locator('tbody tr').filter({ has: getByRole('cell', { name: 'Once', exact: true }) }) resolved to 2 elements:
    1) <tr>…</tr> aka getByRole('row', { name: 'Once 0% n/a In progress' }).first()
    2) <tr>…</tr> aka getByRole('row', { name: 'Once 0% n/a In progress' 
```

## Item 144
Bug: Export has no header line
Test: Export CSV downloads file with header and one line per case
```
test('Export CSV downloads file with header and one line per case', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  const link = page.getByRole('link', { name: 'Export CSV', exact: true });
  await expect(link).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    link.click(),
  ]);
  await test.step('Verify CSV content', async () => {
    const filePath = await download.path();
    const text = fs.readFileSync(filePath, 'utf-8');
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    expect(lines[0]).toBe('Case,Status,Note');
    expect(lines.slice(1)).toHaveLength(4);
  });
});

```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Case,Status,Note"
Received: "Login with a valid password,passed,"
```

## Item 145
Bug: Search is case-sensitive
Test: An archived case leaves the list and the search
```
test('An archived case leaves the list and the search', async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the cases "Login ok" and "Login wrong"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login ok', 'medium');
    await expect(board.row('Login ok')).toBeVisible();
    await board.addCase('Login wrong', 'medium');
    await expect(board.row('Login wrong')).toBeVisible();
  });

  await test.step('Select "Login ok", then press Archive on it', async () => {
    await board.checkbox('Login ok').check();
    await board.archiveButton('Login ok').click();
  });

  await test.step('Check that only "Login wrong" is listed and "0 selected" is shown', async () => {
    await expect(board.row('Login wrong')).toBeVisible();
    await expect(board.row('Login ok')).toHaveCount(0);
    await expect(page.getByText('0 selected', { exact: true })).toBeVisible();
  });

  await test.step('Reload the page and type "login" in Search', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await board.search().fill('login');
    await expect(board.row('Login ok')).toHaveCount(0);
    await expect(board.row('Login wrong'), 'Only "Login wrong" is shown').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: Only "Login wrong" is shown

expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: 'Login wrong', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Only "Login wrong" is shown locator('tbody tr').filter({ has: getByRole('cell', { name: 'Login wrong', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('cell', { name: 'Login wrong', exact: true }) 
```

## Item 146
Bug: A title of only spaces is accepted
Test: blank title is refused
```
  test('cases are added with the chosen priority and survive a reload', async ({ board, page }) => {
    for (const priority of ['low', 'medium', 'high']) {
      await board.submitCase(`Case ${priority}`, priority);
      await expect(board.row(`Case ${priority}`)).toBeVisible();
    }
    await page.reload();
    await expect(board.titles).toHaveCount(3);
    for (const priority of ['low', 'medium', 'high']) {
      await expect(board.row(`Case ${priority}`).getByRole('cell', { name: priority, exact: true })).toBeVisible();
    }
  });

  for (const [what, title] of [['empty', ''], ['blank', '   ']]) {
    test(`${what} title is refused`, async ({ board, page }) => {
      await board.submitCase(title);
      await expect(board.alert).toHaveText('Title is required');
      await page.reload();
      await expect(page.getByText('No cases')).toBeVisible();
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "Title is required"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 147
Bug: Finish does not ask when untested cases remain
Test: Finish run with untested cases asks for confirmation; dismissing keeps run open
```
test('Finish run with untested cases asks for confirmation; dismissing keeps run open', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  let dialogShown = false;
  await test.step('Click Finish run and dismiss the dialog', async () => {
    page.once('dialog', async (dialog) => {
      dialogShown = true;
      await dialog.dismiss();
    });
    await page.getByRole('button', { name: 'Finish run', exact: true }).click();
  });
  await test.step('Verify run remains open', async () => {
    await expect(page.getByRole('button', { name: 'Finish run', exact: true })).toBeVisible();
    await expect(page.getByText('Finished', { exact: true })).toHaveCount(0);
    expect(dialogShown).toBe(true);
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByText('Finished', { exact: true })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByText('Finished', { exact: true }) with timeout 5000ms
  - waiting for getByText('Finished', { exact: true })
    14 × locator resolved to 1 element
       - unexpected value "1"

```

## Item 148
Bug: A note starting with = becomes a live formula in a spreadsheet
Test: Exported text that looks like a formula is made harmless
```
test('Exported text that looks like a formula is made harmless', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let csvText = '';

  await test.step('As Anna, in a new workspace, add the case "=SUM(1)" and start a run with it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('=SUM(1)');
    await expect(board.row('=SUM(1)')).toBeVisible();
    await board.startRun('Formula run', ['=SUM(1)']);
    await expect(board.status('=SUM(1)')).toBeVisible();
  });

  await test.step('Set it to blocked with the note "+1" and press Save', async () => {
    await board.saveResult('=SUM(1)', 'blocked', '+1');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Press Export CSV and open the downloaded file as text', async () => {
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    csvText = await readFile(filePath, 'utf-8');

    const caseLine = csvText.split(/\r?\n/).find((l) => l.includes('SUM(1)')) ?? '';

    const viewer = await page.context().newPage();
    await viewer.goto('about:blank');
    await viewer.evaluate((t) => {
      const pre = document.createElement('pre');
      pre.textContent = t;
      document.body.appendChild(pre);
    }, caseLine);

    await expect(
      viewer.getByText("'=SUM(1),blocked,'+1", { exact: true }),
      "The line of the case is '=SUM(1),blocked,'+1 with an apostrophe before the equals sign and before the plus sign."
    ).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: The line of the case is '=SUM(1),blocked,'+1 with an apostrophe before the equals sign and before the plus sign.

expect(locator).toBeVisible() failed

Locator: getByText('\'=SUM(1),blocked,\'+1', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The line of the case is '=SUM(1),blocked,'+1 with an apostrophe before the equals sign and before the plus sign. getByText('\'=SUM(1),blocked,\'+1', { exact: true }) with timeout 5000ms
  - waiting for 
```

## Item 149
Bug: A comma or a quote in a title or a note breaks the CSV columns
Test: commas and quotes do not break the columns
```
  test('commas and quotes do not break the columns', async ({ page }) => {
    await addCases(page, 'Open "File", then close');
    await startRun(page, 'Run', ['Open "File", then close']);
    await saveResult(page, 'Open "File", then close', 'failed', 'says "no", twice');
    expect(await exportCsv(page)).toEqual([['Open "File", then close', 'failed', 'says "no", twice']]);
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 2
+ Received  + 4

  Array [
    Array [
-     "Open \"File\", then close",
+     "Open File",
+     " then close",
      "failed",
-     "says \"no\", twice",
+     "says no",
+     " twice",
    ],
  ]
```

## Item 150
Bug: A title of only spaces is accepted
Test: Spaces-only title is treated as empty
```
test('Spaces-only title is treated as empty', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter three spaces and click Add case', async () => {
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('   ');
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Check the message', async () => {
    await expect(page.getByText('Title is required', { exact: true })).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Title is required', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Title is required', { exact: true }) with timeout 5000ms
  - waiting for getByText('Title is required', { exact: true })

```

## Item 151
Bug: A title of only spaces is accepted
Test: a title that is blank is refused
```
    test(`a title of ${what} is accepted, outer spaces do not count`, async ({ page }) => {
      await submitCase(page, `  ${title}  `);
      await expectCases(page, [title]);
      await submitCase(page, title);
      await expect(alert(page)).toHaveText(DUPLICATE);
    });
  }

  for (const [what, title, message] of [
    ['empty', '', 'Title is required'],
    ['blank', '   ', 'Title is required'],
    ['81 characters long', 'x'.repeat(81), 'Title is too long'],
  ]) {
    test(`a title that is ${what} is refused`, async ({ page }) => {
      await addCases(page, 'Existing');
      await submitCase(page, title);
      await expect(alert(page)).toHaveText(message);
      await page.reload();
      await expectCases(page, ['Existing']);
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "Title is required"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 152
Bug: Double click on Start run creates two runs
Test: A double click on "Start run" starts one run
```
test('A double click on "Start run" starts one run', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the case "Login" and select it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await board.checkbox('Login').check();
    await expect(board.checkbox('Login')).toBeChecked();
  });

  await test.step('Type the run name "Release 1" and double-click "Start run"', async () => {
    await board.runName().fill('Release 1');
    await board.startRunButton().dblclick();
  });

  await test.step('When the run is open, go to "Runs"', async () => {
    await expect(board.runState()).toHaveText('In progress');
    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Release 1'), 'The list holds exactly one run "Release 1".').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('tbody tr')
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('tbody tr') with timeout 5000ms
  - waiting for locator('tbody tr')
    14 × locator resolved to 2 elements
       - unexpected value "2"

```

## Item 153
Bug: Blocked cases do not count as progress
Test: follow every saved result
```
  test('follow every saved result', async ({ board, page }) => {
    await board.seedRun('Math', ['A one', 'B two', 'C three', 'D four']);
    await board.expectSummary({ progress: /0%/, passRate: /n\/a/ });

    await board.saveResult('A one', 'blocked');
    await board.expectSummary({ progress: /25%/, passRate: /0%/ });
    await board.saveResult('B two', 'passed');
    await board.expectSummary({ progress: /50%/, passRate: /50%/ });
    await board.saveResult('C three', 'failed', 'broken');
    await board.expectSummary({ progress: /75%/, passRate: /33(\.\d+)?%/ });
    await board.saveResult('D four', 'passed');
    await board.expectSummary({ progress: /100%/, passRate: /50%/ });

    await page.reload();
    await board.expectSummary({ progress: /100%/, passRate: /50%/ });
    await expect(board.main).toContainText(/Passed 2 .*Failed 1 .*Blocked 1 .*Untested 0/);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toContainText(expected) failed

Locator: locator('#main')
Timeout: 5000ms
Expected pattern: /Progress 25%/
Received string:  "MathIn progressRunning for 0 min
    Progress 0% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 3
    A oneuntestedpassedfailedblockedSaveB twountestedpassedfailedblockedSaveC threeuntestedpassedfailedblockedSaveD fouruntestedpassedfailedblockedSave
    Finish run Export CSV"

Call log:
  - Expect "toContainText" locator('#main') with t
```

## Item 154
Bug: Blocked cases do not count as progress
Test: A run with only blocked results has a pass rate of 0%, not n/a
```
test('A run with only blocked results has a pass rate of 0%, not n/a', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the case A1', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
  });

  await test.step('Select it and start the run "Blocked only"', async () => {
    await board.startRun('Blocked only', ['A1']);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save A1 as blocked with an empty note', async () => {
    await board.saveResult('A1', 'blocked', '');
    await expect(
      board.summary(),
      'The result is saved without an error and the summary reads "Progress 100% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 0"'
    ).toHaveText('Progress 100% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 0');
    await expect(
      board.message(),
      'The result is saved without an error and the summary reads "Progress 100% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 0"'
    ).toHaveText('');
  });
});

```
Error on the build with the bug:
```
Error: The result is saved without an error and the summary reads "Progress 100% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 0"

expect(locator).toHaveText(expected) failed

Locator:  locator('#summary')
Expected: "Progress 100% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 0"
Received: "Progress 0% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 0"
Timeout:  5000ms

Call log:
  - The result is saved without an error and the summary reads "Progress 100% 
```

## Item 155
Bug: A case title is rendered as HTML in the run (stored XSS)
Test: HTML in a title or a note is shown as plain text
```
test('HTML in a title or a note is shown as plain text', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const title = '<b>Bold</b> & "quoted"';
  const note = '<i>x</i> "y"';
  const expected = 'The title reads <b>Bold</b> & "quoted" in the list and in the run, and the note reads <i>x</i> "y", character for character. Nothing is shown in bold.';

  await test.step('Open a new workspace as Anna and add the case <b>Bold</b> & "quoted"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(title);
  });

  await test.step('Read its title in the list', async () => {
    await expect(board.row(title), expected).toBeVisible();
  });

  await test.step('Select it and start the run "Markup"', async () => {
    await board.startRun('Markup', [title]);
    await expect(board.runHeading()).toContainText('Markup');
  });

  await test.step('On the run page choose blocked, enter the note <i>x</i> "y" and press Save', async () => {
    await board.saveResult(title, 'blocked', note);
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Reload the page and read the title and the note', async () => {
    await page.reload();
    await expect(board.row(title), expected).toBeVisible();
    await expect(board.note(title), expected).toBeVisible();
    await expect(board.note(title)).toHaveValue(note);
  });
});

```
Error on the build with the bug:
```
Error: The title reads <b>Bold</b> & "quoted" in the list and in the run, and the note reads <i>x</i> "y", character for character. Nothing is shown in bold.

expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: '<b>Bold</b> & "quoted"', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The title reads <b>Bold</b> & "quoted" in the list and in the run, and the note reads <i>x</i> "y", character for
```

## Item 156
Bug: Duplicate check on adding is case-sensitive
Test: refuses to add a title that differs only in case or outer spaces
```
  test('does not count or keep spaces around the title', async ({ app }) => {
    await app.submitCase(`   ${'z'.repeat(80)}   `);
    await expect(app.caseTitles()).toHaveText(['z'.repeat(80)]);
    const offered = app.page.waitForEvent('dialog').then(async (d) => {
      const value = d.defaultValue();
      await d.dismiss();
      return value;
    });
    await app.caseRow('z'.repeat(80)).getByRole('button', { name: 'Rename' }).click();
    expect(await offered).toBe('z'.repeat(80));
  });

  for (const [what, title, error] of [
    ['an empty title', '', 'Title is required'],
    ['a title of spaces', '   ', 'Title is required'],
    ['a title of 81 characters', 'x'.repeat(81), 'Title is too long'],
  ]) {
    test(`refuses ${what}`, async ({ app, page }) => {
      await app.addCases('Existing');
      await app.submitCase(title);
      await expect(app.message).toHaveText(error);
      await page.reload();
      await expect(app.caseTitles()).toHaveText(['Existing']);
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "A case with this title already exists"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 157
Bug: Duplicate check on adding is case-sensitive
Test: Adding a duplicate title with different letter case is rejected
```
test('Adding a duplicate title with different letter case is rejected', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter duplicate title in upper case and click Add case', async () => {
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('LOGIN WITH A VALID PASSWORD');
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Error is shown and only one such case remains', async () => {
    await expect(page.getByText('A case with this title already exists', { exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: /Login with a valid password/i })).toHaveCount(1);
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByText('A case with this title already exists', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('A case with this title already exists', { exact: true }) with timeout 5000ms
  - waiting for getByText('A case with this title already exists', { exact: true })

```

## Item 158
Bug: Finish does not ask when untested cases remain
Test: asks when untested cases remain; "cancel" leaves the run open
```
  test('asks when untested cases remain; "cancel" leaves the run open', async ({ page }) => {
    await addCases(page, 'One', 'Two');
    await startRun(page, 'Run', ['One', 'Two']);
    await saveResult(page, 'One', 'passed');
    const types = [];
    page.once('dialog', dialog => { types.push(dialog.type()); return dialog.dismiss(); });
    await button(page, 'Finish run').click();
    await expect.poll(() => types).toEqual(['confirm']);
    await page.reload();
    await expect(runState(page)).toHaveText('In progress');
    await saveResult(page, 'Two', 'blocked'); // still editable
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 3
+ Received  + 1

- Array [
-   "confirm",
- ]
+ Array []

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

## Item 159
Bug: Double click on Start run creates two runs
Test: a double click on "Start run" starts one run
```
  test('a double click on "Start run" starts one run', async ({ board }) => {
    await board.addCases('Login');
    await board.pick('Login').check();
    await board.runName.fill('Smoke');
    const pending = new Set();
    board.page.on('request', (r) => pending.add(r));
    board.page.on('requestfinished', (r) => pending.delete(r));
    board.page.on('requestfailed', (r) => pending.delete(r));
    await board.startButton.dblclick();
    await board.expectRunOpen('Smoke');
    await expect.poll(() => pending.size).toBe(0); // the second click's request, if any, has landed
    await board.openRuns();
    await expect(board.runRow('Smoke')).toHaveCount(1);
  });
});

test.describe('AC-05 results and notes', () => {
  for (const [name, note] of [['no', ''], ['a blank', '   ']]) {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('row').filter({ has: getByRole('link', { name: 'Smoke', exact: true }) })
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('row').filter({ has: getByRole('link', { name: 'Smoke', exact: true }) }) with timeout 5000ms
  - waiting for getByRole('row').filter({ has: getByRole('link', { name: 'Smoke', exact: true }) })
    13 × locator resolved to 2 elements
       - unexpected value "2"

```

## Item 160
Bug: A run can start with no selected cases
Test: Start run without selected cases shows Select at least one case
```
test('Start run without selected cases shows Select at least one case', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter a run name', async () => {
    await page.getByRole('textbox', { name: 'Run name', exact: true }).fill('Smoke run');
  });
  await test.step('Click Start run', async () => {
    await page.getByRole('button', { name: 'Start run', exact: true }).click();
  });
  await test.step('Check the message', async () => {
    await expect(page.getByText('Select at least one case', { exact: true })).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Select at least one case', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Select at least one case', { exact: true }) with timeout 5000ms
  - waiting for getByText('Select at least one case', { exact: true })

```

## Item 161
Bug: Blocked cases do not count as progress
Test: blocked counts as tested, not as passed: updated at once, after a reload and in the list
```
  test('a page with old data does not overwrite a newer result', async ({ page, openAs }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    const stale = await openAs('tom', page.url());
    await expectResult(stale, 'One', 'untested');
    await saveResult(page, 'One', 'failed', 'found by Anna');
    await fillResult(stale, 'One', 'passed');
    await clickSave(stale, 'One');
    await expect(alert(stale)).toHaveText(/Someone else changed this result/);
    await stale.reload();
    await expectResult(stale, 'One', 'failed', 'found by Anna');
  });
});

test.describe('AC-06, AC-07 progress and pass rate', () => {
  const scenarios = {
    'three cases': [['passed', 33.3, 100], ['failed', 66.7, 50], ['passed', 100, 66.7]],
    'blocked counts as tested, not as passed': [['blocked', 33.3, 0], ['passed', 66.7, 50], ['blocked', 100, 33.3]],
    'seven cases': [
      ['passed', 14.3, 100], ['failed', 28.6, 50], ['blocked', 42.9, 33.3],
      ['passed', 57.1, 50], ['passed', 71.4, 60], ['passed', 85.7, 66.7],
    ],
  };
  const sizes = { 'seven cases': 7 };
  for (const [name, steps] of Object.entries(scenarios)) {
    test(`${name}: updated at once, after a reload and in the list`, async ({ page }) => {
      const titles = Array.from({ length: sizes[name] || 3 }, (_, i) => `Case ${i + 1}`);
      await addCases(page, ...titles);
      await startRun(page, 'Run', titles);
      await expectSummary(page, 0, 'n/a');
      for (const [i, [status, progress, passRate]] of steps.entries()) {
        await fillResult(page, titles[i], status, 'note');
        await clickSave(page, titles[i]);
        await expectSummary(page, progress, passRate);
      }
      const [, progress, passRate] = steps.at(-1);
      await page.reload();
      await expectSummary(page, progress, passRate);
      await goToRuns(page);
      const cells = runRow(page, 'Run').getByRole('cell');
      await expect(cells.nth(1)).toHaveText(new RegExp(`^${percent(progress)}$`));
      await expect(cells.nth(2)).toHaveText(new RegExp(`^${percent(passRate)}$`));
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: getByText(/Progress.*Pass rate/)
Expected pattern: /Progress 33\.3%(?!\d).*Pass rate 0(\.0)?%/
Received string:  "Progress 0% · Pass rate 0% · Passed 0 · Failed 0 · Blocked 1 · Untested 2"
Timeout: 5000ms

Call log:
  - Expect "toHaveText" getByText(/Progress.*Pass rate/) with timeout 5000ms
  - waiting for getByText(/Progress.*Pass rate/)
    13 × locator resolved to <p id="summary">Progress 0% · Pass rate 0% · Passed 0 · Failed 0 …</
```

## Item 162
Bug: Saving one result drops unsaved input in the other rows
Test: Saving one row keeps the unsaved status and note of another row
```
test('Saving one row keeps the unsaved status and note of another row', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
  });

  await test.step('Select both and start the run "Drafts"', async () => {
    await board.startRun('Drafts', ['A1', 'B1']);
    await expect(board.runState()).toContainText('In progress');
    await expect(board.status('A1')).toBeVisible();
    await expect(board.status('B1')).toBeVisible();
  });

  await test.step('Set B1 to blocked and type the note "waiting for data", but do not save it', async () => {
    await board.status('B1').selectOption('blocked');
    await board.note('B1').fill('waiting for data');
    await expect(board.status('B1')).toHaveValue('blocked');
    await expect(board.note('B1')).toHaveValue('waiting for data');
  });

  await test.step('Save A1 as passed and check that the summary shows "Passed 1"', async () => {
    await board.status('A1').selectOption('passed');
    await board.saveButton('A1').click();
    await expect(board.summary()).toContainText('Passed 1');

    await expect(board.summary(), 'B1 still shows blocked and the note "waiting for data", and the summary shows "Blocked 0 · Untested 1"').toBeVisible();
    await expect(board.summary()).toContainText('Blocked 0 · Untested 1');
    await expect(board.status('B1')).toHaveValue('blocked');
    await expect(board.note('B1')).toHaveValue('waiting for data');
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByRole('combobox', { name: 'Status of B1', exact: true })
Expected: "blocked"
Received: "untested"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByRole('combobox', { name: 'Status of B1', exact: true }) with timeout 5000ms
  - waiting for getByRole('combobox', { name: 'Status of B1', exact: true })
    14 × locator resolved to <select aria-label="Status of B1">…</select>
       - unexpected value "untested"

```

## Item 163
Bug: Search is case-sensitive
Test: finds the text anywhere in the title, ignoring letter case
```
  test('finds the text anywhere in the title, ignoring letter case', async ({ board, page }) => {
    await board.addCases('Login works', 'Password LOGIN', 'Export (100%)');
    await board.search.fill('lOgIn');
    await expect(board.titles).toHaveText(['Login works', 'Password LOGIN']);
    await board.search.fill('word l');
    await expect(board.titles).toHaveText(['Password LOGIN']);
    await board.search.fill('(100%)');
    await expect(board.titles).toHaveText(['Export (100%)']);
    await board.search.fill('.*');
    await expect(board.titles).toHaveCount(0);
    await expect(page.getByText('No cases')).toBeVisible();
    await board.search.fill('');
    await expect(board.titles).toHaveCount(3);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('#rows tr[data-id] td:nth-child(2)')
Timeout: 5000ms
- Expected  - 4
+ Received  + 1

- Array [
-   "Login works",
-   "Password LOGIN",
- ]
+ Array []

Call log:
  - Expect "toHaveText" locator('#rows tr[data-id] td:nth-child(2)') with timeout 5000ms
  - waiting for locator('#rows tr[data-id] td:nth-child(2)')
    14 × locator resolved to 0 elements

```

## Item 164
Bug: Two people save the same result: the later one silently overwrites
Test: an outdated window does not overwrite a newer result
```
  test('an outdated window does not overwrite a newer result', async ({ board, context, page, workspace }) => {
    const other = new Board(await context.newPage(), workspace);
    await other.page.goto(page.url());
    await other.expectResult('A', 'untested');
    await board.saveResult('A', 'failed', 'found a bug');
    await other.submitResult('A', 'passed');
    await expect(other.alert).not.toBeEmpty();
    await page.reload();
    await board.expectResult('A', 'failed', 'found a bug');
  });
});

test.describe('AC-06 progress and AC-07 pass rate', () => {

```
Error on the build with the bug:
```
Error: expect(locator).not.toBeEmpty() failed

Locator:  getByRole('alert')
Expected: not empty
Received: empty
Timeout:  5000ms

Call log:
  - Expect "not toBeEmpty" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value "empty"

```

## Item 165
Bug: Pass rate is divided by all cases, not by executed ones
Test: Archiving a case keeps its result in existing runs
```
test('Archiving a case keeps its result in existing runs', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1, select both and start the run "Before"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
    await board.startRun('Before', ['A1', 'B1']);
    await expect(board.runHeading()).toBeVisible();
  });

  await test.step('Save A1 as passed and check that the summary shows "Passed 1"', async () => {
    await board.saveResult('A1', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Open Cases and press Archive on A1', async () => {
    await board.casesTab().click();
    await expect(board.archiveButton('A1')).toBeVisible();
    await board.archiveButton('A1').click();
  });

  await test.step('Open Runs and open "Before"', async () => {
    await board.runsTab().click();
    await board.runLink('Before').click();
    await expect(board.row('A1')).toBeVisible();
    await expect(board.status('A1')).toHaveValue('passed');
    await expect(
      board.summary().filter({ hasText: 'Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1' }),
      'The run still lists A1 as passed, and the summary reads "Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1"'
    ).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: The run still lists A1 as passed, and the summary reads "Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1"

expect(locator).toBeVisible() failed

Locator: locator('#summary').filter({ hasText: 'Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Blocked 0 · Untested 1' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The run still lists A1 as passed, and the summary reads "Progress 50% · Pass rate 100% · Passed 1 · Failed 0 · Bl
```

## Item 166
Bug: Export has no header line
Test: downloads the header and one line per case, in progress and finished
```
  test('downloads the header and one line per case, in progress and finished', async ({ board }) => {
    const titles = ['Login', 'Pay, then "ship"', 'Übersicht', 'Idle'];
    await board.addCases(...titles, 'Not in the run');
    await board.startRun('Smoke', titles);
    await board.saveResult('Login', 'passed');
    await board.saveResult('Pay, then "ship"', 'failed', 'Error "500", twice');
    await board.saveResult('Übersicht', 'blocked', 'später');

    const expected = [
      ['Idle', 'untested', ''],
      ['Login', 'passed', ''],
      ['Pay, then "ship"', 'failed', 'Error "500", twice'],
      ['Übersicht', 'blocked', 'später'],
    ];
    const check = async () => {
      const csv = await board.downloadCsv();
      expect(csv.name).toMatch(/\.csv$/);
      expect(csv.text.replace(/^\uFEFF/, '').split(/\r?\n/)[0]).toBe('Case,Status,Note');
      const byTitle = (a, b) => (a[0] < b[0] ? -1 : 1);
      expect(parseCsv(csv.text).slice(1).sort(byTitle)).toEqual(expected);
    };
    await check();

    board.page.once('dialog', (d) => d.accept());
    await board.finishButton.click();
    await expect(board.finished).toBeVisible();
    await check();
  });


```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Case,Status,Note"
Received: "Login,passed,"
```

## Item 167
Bug: Blocked cases do not count as progress
Test: Archiving a case leaves it in the runs that already have it
```
test('Archiving a case leaves it in the runs that already have it', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const runName = 'Run A';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta" and save Alpha as passed with the note "ok"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun(runName, ['Alpha', 'Beta']);
    await board.saveResult('Alpha', 'passed', 'ok');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('On the Cases tab archive "Alpha" and "Beta"', async () => {
    await board.casesTab().click();
    await board.archiveButton('Alpha').click();
    await board.archiveButton('Beta').click();
  });

  await test.step('Open the run from the Runs tab, set "Beta" to blocked and press Save', async () => {
    await board.runsTab().click();
    await board.runLink(runName).click();
    await expect(board.status('Beta')).toBeVisible();
    await board.saveResult('Beta', 'blocked', '');
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    const expected = 'The run still lists both cases: Alpha passed with the note "ok", and Beta blocked. The summary reads "Progress 100% · Pass rate 50%".';
    await expect(board.status('Alpha'), expected).toBeVisible();
    await expect(board.status('Beta'), expected).toBeVisible();
    await expect(board.status('Alpha')).toHaveValue('passed');
    await expect(board.note('Alpha')).toHaveValue('ok');
    await expect(board.status('Beta')).toHaveValue('blocked');
    await expect(board.summary().filter({ hasText: 'Progress 100% · Pass rate 50%' }), expected).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: The run still lists both cases: Alpha passed with the note "ok", and Beta blocked. The summary reads "Progress 100% · Pass rate 50%".

expect(locator).toBeVisible() failed

Locator: locator('#summary').filter({ hasText: 'Progress 100% · Pass rate 50%' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The run still lists both cases: Alpha passed with the note "ok", and Beta blocked. The summary reads "Progress 100% · Pass rate 50%". locator('#summary').filter(
```

## Item 168
Bug: Select all under a search also selects the hidden cases
Test: Select all ticks only the cases the search shows
```
test('Select all ticks only the cases the search shows', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add "Login ok", "Login bad" and "Export"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    for (const title of ['Login ok', 'Login bad', 'Export']) {
      await board.addCase(title, 'medium');
      await expect(board.checkbox(title)).toBeVisible();
    }
  });

  await test.step('Type "login" in Search and tick the Select all box in the table header', async () => {
    await board.search().fill('login');
    await expect(board.checkbox('Export')).toBeHidden();
    await board.selectAll().check();
    await expect(board.checkbox('Login ok')).toBeChecked();
  });

  await test.step('Clear the search', async () => {
    await board.search().fill('');
    await expect(board.search()).toHaveValue('');
  });

  await test.step('Enter the run name "Logins" and press Start run', async () => {
    await board.runName().fill('Logins');
    await board.startRunButton().click();
    await expect(board.status('Login ok'), 'The new run lists exactly "Login ok" and "Login bad".').toBeVisible();
    await expect(board.status('Login bad'), 'The new run lists exactly "Login ok" and "Login bad".').toBeVisible();
    await expect(board.status('Export')).toHaveCount(0);
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('combobox', { name: 'Status of Export', exact: true })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('combobox', { name: 'Status of Export', exact: true }) with timeout 5000ms
  - waiting for getByRole('combobox', { name: 'Status of Export', exact: true })
    14 × locator resolved to 1 element
       - unexpected value "1"

```

## Item 169
Bug: Finish does not ask when untested cases remain
Test: asks while cases are untested; "Cancel" leaves the run open
```
  test('asks while cases are untested; "Cancel" leaves the run open', async ({ board, page }) => {
    await board.saveResult('A', 'passed');
    expect(await board.finish({ accept: false })).not.toBeNull();
    await page.reload();
    await board.expectState('In progress');
    await board.saveResult('B', 'passed'); // still editable
  });


```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByText('In progress', { exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('In progress', { exact: true }) with timeout 5000ms
  - waiting for getByText('In progress', { exact: true })

```

## Item 170
Bug: Select all under a search also selects the hidden cases
Test: "Select all" takes only the cases found
```
  test('"Select all" takes only the cases found', async ({ board, page }) => {
    await board.addCases('Login A', 'Login B', 'Export');
    await board.search.fill('login');
    await page.getByRole('checkbox', { name: 'Select all' }).check();
    await board.search.fill('');
    await expect(board.pick('Login A')).toBeChecked();
    await expect(board.pick('Login B')).toBeChecked();
    await expect(board.pick('Export')).not.toBeChecked();
    await board.startRun('Found only', []);
    await expect(board.runTitles).toHaveText(['Login A', 'Login B']);
  });


```
Error on the build with the bug:
```
Error: expect(locator).not.toBeChecked() failed

Locator:  getByRole('checkbox', { name: 'Select Export', exact: true })
Expected: not checked
Received: checked
Timeout:  5000ms

Call log:
  - Expect "not toBeChecked" getByRole('checkbox', { name: 'Select Export', exact: true }) with timeout 5000ms
  - waiting for getByRole('checkbox', { name: 'Select Export', exact: true })
    13 × locator resolved to <input checked class="pick" type="checkbox" aria-label="Select Export"/>
       - unexpected 
```

## Item 171
Bug: Failed is saved without a note
Test: A note of spaces only does not count as a note for a failed case
```
test('A note of spaces only does not count as a note for a failed case', async ({ page }) => {
  process.env.BASE_URL ??= (process.env.BASE_URL ?? '') + '';
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
  });

  await test.step('Select it and start the run "Blank note"', async () => {
    await board.startRun('Blank note', ['A1']);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Set the status of A1 to failed, type three spaces as the note and press Save', async () => {
    await board.saveResult('A1', 'failed', '   ');
    await expect(board.message().filter({ hasText: 'Add a note to a failed case' }), 'The message "Add a note to a failed case" is shown and the summary still shows "Untested 1"').toBeVisible();
    await expect(board.summary().filter({ hasText: 'Untested 1' }), 'The message "Add a note to a failed case" is shown and the summary still shows "Untested 1"').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: The message "Add a note to a failed case" is shown and the summary still shows "Untested 1"

expect(locator).toBeVisible() failed

Locator: getByRole('alert').filter({ hasText: 'Add a note to a failed case' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The message "Add a note to a failed case" is shown and the summary still shows "Untested 1" getByRole('alert').filter({ hasText: 'Add a note to a failed case' }) with timeout 5000ms
  - waiting for getByRol
```

## Item 172
Bug: Search is case-sensitive
Test: Search finds text anywhere in the title, in any letter case, among active cases only
```
test('Search finds text anywhere in the title, in any letter case, among active cases only', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace and add "User login", "LOGIN page", "Old login" and "Export"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    for (const title of ['User login', 'LOGIN page', 'Old login', 'Export']) {
      await board.addCase(title, 'medium');
      await expect(board.row(title)).toBeVisible();
    }
  });

  await test.step('Archive "Old login"', async () => {
    await board.archiveButton('Old login').click();
  });

  await test.step('Type "LoGin" into Search', async () => {
    await board.search().fill('LoGin');
    await expect(board.row('User login'), 'The list shows exactly "User login" and "LOGIN page".').toBeVisible();
    await expect(board.row('LOGIN page'), 'The list shows exactly "User login" and "LOGIN page".').toBeVisible();
    await expect(board.rows()).toHaveCount(2);
  });
});

```
Error on the build with the bug:
```
Error: The list shows exactly "User login" and "LOGIN page".

expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: 'User login', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The list shows exactly "User login" and "LOGIN page". locator('tbody tr').filter({ has: getByRole('cell', { name: 'User login', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByR
```

## Item 173
Bug: Select all under a search also selects the hidden cases
Test: "Select all" takes only the cases the search shows
```
  test('"Select all" takes only the cases the search shows', async ({ board }) => {
    await board.addCases('Login A', 'Login B', 'Checkout');
    await board.search.fill('login');
    await board.expectTitles(['Login A', 'Login B']);
    await board.selectAll.check();
    await board.search.fill('');
    await expect(board.pick('Checkout')).not.toBeChecked();
    await board.startRun('Smoke', []);
    await expect(board.statuses).toHaveCount(2);
    await expect(board.status('Login A')).toBeVisible();
    await expect(board.status('Login B')).toBeVisible();
  });


```
Error on the build with the bug:
```
Error: expect(locator).not.toBeChecked() failed

Locator:  getByRole('checkbox', { name: 'Select Checkout', exact: true })
Expected: not checked
Received: checked
Timeout:  5000ms

Call log:
  - Expect "not toBeChecked" getByRole('checkbox', { name: 'Select Checkout', exact: true }) with timeout 5000ms
  - waiting for getByRole('checkbox', { name: 'Select Checkout', exact: true })
    13 × locator resolved to <input checked class="pick" type="checkbox" aria-label="Select Checkout"/>
       - une
```

## Item 174
Bug: Duplicate check on adding is case-sensitive
Test: Letter case is also ignored in non-English titles
```
test('Letter case is also ignored in non-English titles', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = 'The second title is refused with "A case with this title already exists", and the search finds the case "Été".';

  await test.step('Open a new workspace as Anna and add the case "Été"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Été');
    await expect(board.row('Été')).toBeVisible();
  });

  await test.step('Try to add "éTÉ" and read the message', async () => {
    await board.addCase('éTÉ');
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message()).toContainText('A case with this title already exists');
  });

  await test.step('Type "ÉTÉ" in Search', async () => {
    await board.search().fill('ÉTÉ');
    await expect(board.row('Été'), expected).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('alert')
Expected substring: "A case with this title already exists"
Received string:    ""
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 175
Bug: Archiving a case erases its results from runs still in progress
Test: Archiving a case does not remove it from a run already started
```
test('Archiving a case does not remove it from a run already started', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Run 1', ['One', 'Two']);
    await expect(board.summary()).toContainText('Untested 2');
  });

  await test.step('Open "Cases" and archive "One"', async () => {
    await board.casesTab().click();
    await expect(board.archiveButton('One')).toBeVisible();
    await board.archiveButton('One').click();
    await expect(board.message()).toBeEmpty();
  });

  await test.step('Open the run from "Runs" and save "One" as "passed"', async () => {
    await board.runsTab().click();
    await board.runLink('Run 1').click();
    await expect(board.status('One')).toBeVisible();
    await board.saveResult('One', 'passed');
    await expect(board.summary()).toContainText('Progress 50%');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.summary()).toContainText('Progress 50%');
    await expect(board.status('One'), 'The run still holds both cases, "One" is "passed", and the progress is 50%.').toBeVisible();
    await expect(board.status('Two'), 'The run still holds both cases, "One" is "passed", and the progress is 50%.').toBeVisible();
    await expect(board.status('One'), 'The run still holds both cases, "One" is "passed", and the progress is 50%.').toHaveValue('passed');
    await expect(board.summary().filter({ hasText: 'Progress 50%' }), 'The run still holds both cases, "One" is "passed", and the progress is 50%.').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('combobox', { name: 'Status of One', exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('combobox', { name: 'Status of One', exact: true }) with timeout 5000ms
  - waiting for getByRole('combobox', { name: 'Status of One', exact: true })

```

## Item 176
Bug: A comma or a quote in a title or a note breaks the CSV columns
Test: downloads the header and one line per case, in progress and finished
```
  test('downloads the header and one line per case, in progress and finished', async ({ board }) => {
    const titles = ['Login', 'Pay, then "ship"', 'Übersicht', 'Idle'];
    await board.addCases(...titles, 'Not in the run');
    await board.startRun('Smoke', titles);
    await board.saveResult('Login', 'passed');
    await board.saveResult('Pay, then "ship"', 'failed', 'Error "500", twice');
    await board.saveResult('Übersicht', 'blocked', 'später');

    const expected = [
      ['Idle', 'untested', ''],
      ['Login', 'passed', ''],
      ['Pay, then "ship"', 'failed', 'Error "500", twice'],
      ['Übersicht', 'blocked', 'später'],
    ];
    const check = async () => {
      const csv = await board.downloadCsv();
      expect(csv.name).toMatch(/\.csv$/);
      expect(csv.text.replace(/^\uFEFF/, '').split(/\r?\n/)[0]).toBe('Case,Status,Note');
      const byTitle = (a, b) => (a[0] < b[0] ? -1 : 1);
      expect(parseCsv(csv.text).slice(1).sort(byTitle)).toEqual(expected);
    };
    await check();

    board.page.once('dialog', (d) => d.accept());
    await board.finishButton.click();
    await expect(board.finished).toBeVisible();
    await check();
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 2
+ Received  + 4

@@ -8,13 +8,15 @@
      "Login",
      "passed",
      "",
    ],
    Array [
-     "Pay, then \"ship\"",
+     "Pay",
+     " then ship",
      "failed",
-     "Error \"500\", twice",
+     "Error 500",
+     " twice",
    ],
    Array [
      "Übersicht",
      "blocked",
      "später",
```

## Item 177
Bug: Search is case-sensitive
Test: shows only titles containing the text, ignoring letter case
```
  test('shows only titles containing the text, ignoring letter case', async ({ page }) => {
    await addCases(page, 'Login by email', 'Reset password', 'Social LOGIN');
    await searchInput(page).fill('lOgIn');
    await expectCases(page, ['Login by email', 'Social LOGIN']);
    await searchInput(page).fill('word');
    await expectCases(page, ['Reset password']);
    await searchInput(page).fill('no such case');
    await expectCases(page, []);
    await searchInput(page).fill('');
    await expectCases(page, ['Login by email', 'Reset password', 'Social LOGIN']);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('row').filter({ has: getByRole('checkbox', { name: /^Select (?!all$)/ }) })
Expected: 2
Received: 0
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('row').filter({ has: getByRole('checkbox', { name: /^Select (?!all$)/ }) }) with timeout 5000ms
  - waiting for getByRole('row').filter({ has: getByRole('checkbox', { name: /^Select (?!all$)/ }) })
    14 × locator resolved to 0 elements
       - unexpected value 
```

## Item 178
Bug: Failed is saved without a note
Test: "failed" with no note is refused and the old result stays
```
  test('"failed" is saved with its note', async ({ board }) => {
    await board.startRunWith('Run', ['One']);
    await board.saveResult('One', 'failed', 'Button <b>missing</b> & "dead"');
    await board.expectStoredResult('One', 'failed', 'Button <b>missing</b> & "dead"');
  });

  for (const [what, note] of [['no note', ''], ['a note of spaces', '   ']]) {
    test(`"failed" with ${what} is refused and the old result stays`, async ({ board }) => {
      await board.startRunWith('Run', ['One']);
      await board.saveResult('One', 'passed');
      await board.submitResult('One', 'failed', note);
      await expect(board.message).toHaveText('Add a note to a failed case');
      await board.expectStoredResult('One', 'passed');
      await board.expectSummary({ passed: 1, failed: 0 });
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('alert')
Expected: "Add a note to a failed case"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 179
Bug: Export has no header line
Test: Commas, quotes and non-English letters survive the CSV export
```
test('Commas, quotes and non-English letters survive the CSV export', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  process.env.BASE_URL = process.env.BASE_URL ?? (process.env.BASE_URL ?? '') + '';
  const board = new RunBoard(page);
  const title = 'Größe, "neu" їжак';
  const note = 'a, "b", ü';

  await test.step('As Anna, open a new empty workspace and add the case: Größe, "neu" їжак', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(title, 'medium');
    await expect(board.row(title)).toBeVisible();
  });

  await test.step('Start a run with it and save it as "failed" with the note: a, "b", ü', async () => {
    await board.startRun('Run 1', [title]);
    await board.saveResult(title, 'failed', note);
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Press "Export CSV" and read the file as UTF-8 with a CSV parser', async () => {
    await expect(board.exportLink()).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const filePath = await download.path();
    let text = fs.readFileSync(filePath, 'utf8');
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    const records = parseCsv(text).filter((r) => !(r.length === 1 && r[0] === ''));
    expect(records.length, 'The file has the header and one record').toBe(2);
    expect(records[0]).toHaveLength(3);
    expect(records.slice(1), 'The file has the header and one record of exactly three values: the title, "failed" and the note, each exactly as typed.').toEqual([[title, 'failed', note]]);
  });
});

```
Error on the build with the bug:
```
Error: The file has the header and one record

expect(received).toBe(expected) // Object.is equality

Expected: 2
Received: 1
```

## Item 180
Bug: Select all under a search also selects the hidden cases
Test: A selection survives a search, and "Select all" takes only the cases shown
```
test('A selection survives a search, and "Select all" takes only the cases shown', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace and add "Export", "Login one", "Login two" and "Search"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Export', 'medium');
    await expect(board.row('Export')).toBeVisible();
    await board.addCase('Login one', 'medium');
    await expect(board.row('Login one')).toBeVisible();
    await board.addCase('Login two', 'medium');
    await expect(board.row('Login two')).toBeVisible();
    await board.addCase('Search', 'medium');
    await expect(board.row('Search')).toBeVisible();
  });

  await test.step('Select "Export"', async () => {
    await board.checkbox('Export').check();
    await expect(board.checkbox('Export')).toBeChecked();
  });

  await test.step('Type "login" into Search and tick "Select all"', async () => {
    await board.search().fill('login');
    await expect(board.row('Login one')).toBeVisible();
    await expect(board.row('Login two')).toBeVisible();
    await board.selectAll().check();
  });

  await test.step('Clear Search, type the run name "Mixed" and press "Start run"', async () => {
    await board.search().fill('');
    await board.runName().fill('Mixed');
    await board.startRunButton().click();

    const expected = 'The run holds exactly "Export", "Login one" and "Login two".';
    await expect(board.row('Export'), expected).toBeVisible();
    await expect(board.row('Login one'), expected).toBeVisible();
    await expect(board.row('Login two'), expected).toBeVisible();
    await expect(board.rows()).toHaveCount(3);
    await expect(board.row('Search')).toHaveCount(0);
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('tbody tr')
Expected: 3
Received: 4
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('tbody tr') with timeout 5000ms
  - waiting for locator('tbody tr')
    14 × locator resolved to 4 elements
       - unexpected value "4"

```
