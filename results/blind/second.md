## Item 10
Bug: An archived case stays in the list
Test: the title of an archived case is free again
```
  test('the title of an archived case is free again', async ({ board }) => {
    await board.archive('Login');
    await board.expectCases(['Logout']);
    await board.addCase('login');
    await board.rename('Logout', 'Sign out');
    await board.expectCases(['login', 'Sign out']);
  });
});

test.describe('rename', () => {
  test.beforeEach(async ({ board }) => {
    await board.open();
    await board.addCase('Login', 'high');
  });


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

## Item 12
Bug: A run can start with no selected cases
Test: a page opened before the archiving cannot put the case into a run
```
  test('a page opened before the archiving cannot put the case into a run', async ({ app, secondTab }) => {
    await app.addCases('Keep', 'Drop');
    await secondTab.openCases();
    await secondTab.pick('Drop').check();
    await app.archive('Drop');
    await expect(app.caseTitles()).toHaveText(['Keep']);

    await secondTab.runName.fill('Smoke');
    await secondTab.startButton.click();
    await expect(secondTab.message).toHaveText('Select at least one case');
    await secondTab.openRuns();
    await expect(secondTab.page.getByRole('link', { name: 'Smoke' })).toHaveCount(0);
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
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 13
Bug: Search is case-sensitive
Test: finds part of a title in any letter case
```
  test('finds part of a title in any letter case', async ({ app }) => {
    await app.addCases('Log in (SSO)', 'Catalog', 'Payment');
    await app.search.fill('LOG');
    await expect(app.caseTitles()).toHaveText(['Log in (SSO)', 'Catalog']);
    await app.search.fill('(sso');
    await expect(app.caseTitles()).toHaveText(['Log in (SSO)']);
    await app.search.fill('.');
    await expect(app.caseTitles()).toHaveCount(0);
    await app.search.fill('');
    await expect(app.caseTitles()).toHaveText(['Log in (SSO)', 'Catalog', 'Payment']);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('tbody tr').filter({ has: getByRole('checkbox') }).locator('td:nth-child(2)')
Timeout: 5000ms
- Expected  - 4
+ Received  + 1

- Array [
-   "Log in (SSO)",
-   "Catalog",
- ]
+ Array []

Call log:
  - Expect "toHaveText" locator('tbody tr').filter({ has: getByRole('checkbox') }).locator('td:nth-child(2)') with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('checkbox') }).locator('td:nth-child(2)')
 
```

## Item 15
Bug: Renaming a case rewrites its title in finished runs
Test: After a rename an open run shows the new title and a finished run keeps the old one
```
test('After a rename an open run shows the new title and a finished run keeps the old one', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, in a new workspace, add the case "Old title" and start the runs "Closed" and "Open" with it', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Old title', 'medium');
    await expect(board.row('Old title')).toBeVisible();
    await board.startRun('Closed', ['Old title']);
    await expect(board.runHeading()).toBeVisible();
    await board.casesTab().click();
    await expect(board.row('Old title')).toBeVisible();
    await board.startRun('Open', ['Old title']);
    await expect(board.runHeading()).toBeVisible();
  });

  await test.step('In "Closed" save the case as passed and press Finish run', async () => {
    await board.runsTab().click();
    await board.runLink('Closed').click();
    await expect(board.row('Old title')).toBeVisible();
    await board.saveResult('Old title', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
    await board.finishRunButton().click();
    await expect(board.runState()).toContainText('Finished');
  });

  await test.step('On the Cases tab rename the case to "New title"', async () => {
    await board.casesTab().click();
    await board.renameCase('Old title', 'New title');
    await expect(board.row('New title')).toBeVisible();
  });

  await test.step('Open each run from the Runs tab and read the case title', async () => {
    await board.runsTab().click();
    await board.runLink('Closed').click();
    await expect(board.runState()).toContainText('Finished');
    await expect(board.row('Old title'), 'The run "Closed" shows "Old title", and the run "Open" shows "New title".').toBeVisible();

    await board.runsTab().click();
    await board.runLink('Open').click();
    await expect(board.runState()).toContainText('In progress');
    await expect(board.row('New title'), 'The run "Closed" shows "Old title", and the run "Open" shows "New title".').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: The run "Closed" shows "Old title", and the run "Open" shows "New title".

expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: 'Old title', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The run "Closed" shows "Old title", and the run "Open" shows "New title". locator('tbody tr').filter({ has: getByRole('cell', { name: 'Old title', exact: true }) }) with timeout 5000ms
  - waiting for lo
```

## Item 16
Bug: Renaming a case rewrites its title in finished runs
Test: A renamed case has its new title in an open run and its old title in a finished run
```
test('A renamed case has its new title in an open run and its old title in a finished run', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace and add the case "Login"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Start the run "Old" with it, save it as "passed" and finish the run', async () => {
    await board.startRun('Old', ['Login']);
    await board.saveResult('Login', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
    await board.finishRunButton().click();
    await expect(board.runState()).toContainText('Finished');
  });

  await test.step('Start the run "Current" with it', async () => {
    await board.casesTab().click();
    await board.startRun('Current', ['Login']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Open "Cases" and rename "Login" to "Sign in"', async () => {
    await board.casesTab().click();
    await board.renameCase('Login', 'Sign in');
    await expect(board.row('Sign in')).toBeVisible();
  });

  await test.step('Open "Old", then "Current", from "Runs"', async () => {
    await board.runsTab().click();
    await board.runLink('Old').click();
    await expect(board.row('Login'), '"Old" shows "Login" and "Current" shows "Sign in".').toBeVisible();
    await board.runsTab().click();
    await board.runLink('Current').click();
    await expect(board.row('Sign in'), '"Old" shows "Login" and "Current" shows "Sign in".').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: "Old" shows "Login" and "Current" shows "Sign in".

expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: 'Login', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - "Old" shows "Login" and "Current" shows "Sign in". locator('tbody tr').filter({ has: getByRole('cell', { name: 'Login', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('cell', { na
```

## Item 18
Bug: Duplicate check on adding is case-sensitive
Test: Adding a duplicate title in different letter case is rejected
```
test('Adding a duplicate title in different letter case is rejected', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter duplicate title and click Add case', async () => {
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill('EXPORT THE REPORT');
    await page.getByRole('button', { name: 'Add case', exact: true }).click();
  });
  await test.step('Check the message', async () => {
    await expect(page.getByText('A case with this title already exists', { exact: true })).toBeVisible();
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

## Item 19
Bug: An archived case stays in the list
Test: the title of an archived case is free again
```
  test('the title of an archived case is free again', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.archive('Login');
    await board.submitCase('login');
    await board.expectCases(['login', 'Logout']);
  });
});

test.describe('AC-03 Search', () => {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('row').filter({ has: getByRole('checkbox', { name: 'Select Login', exact: true }) })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('row').filter({ has: getByRole('checkbox', { name: 'Select Login', exact: true }) }) with timeout 5000ms
  - waiting for getByRole('row').filter({ has: getByRole('checkbox', { name: 'Select Login', exact: true }) })
    13 × locator resolved to 1 element

```

## Item 23
Bug: Saving one result drops unsaved input in the other rows
Test: saving one case keeps what is typed for another
```
  test('saving one case keeps what is typed for another', async ({ app }) => {
    await app.newRun(['One', 'Two']);
    await app.status('Two').selectOption('failed');
    await app.note('Two').fill('still typing');
    await app.submitResult('One', 'passed');
    await app.expectSummary({ progress: 50, passRate: 100 });
    await app.expectResult('Two', 'failed', 'still typing');
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByLabel('Status of Two', { exact: true })
Expected: "failed"
Received: "untested"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByLabel('Status of Two', { exact: true }) with timeout 5000ms
  - waiting for getByLabel('Status of Two', { exact: true })
    14 × locator resolved to <select aria-label="Status of Two">…</select>
       - unexpected value "untested"

```

## Item 24
Bug: Archiving a case erases its results from runs still in progress
Test: results of an archived case stay in the existing run
```
  test('results of an archived case stay in the existing run', async ({ page }) => {
    await addCases(page, 'Old', 'Current');
    await startRun(page, 'Run', ['Old', 'Current']);
    await saveResult(page, 'Old', 'failed', 'broken');
    const runUrl = page.url();
    await goToCases(page);
    await button(caseRow(page, 'Old'), 'Archive').click();
    await expectCases(page, ['Current']);
    await page.goto(runUrl);
    await expectResult(page, 'Old', 'failed', 'broken');
  });
});


```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByRole('combobox', { name: 'Status of Old', exact: true })
Expected: "failed"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveValue" getByRole('combobox', { name: 'Status of Old', exact: true }) with timeout 5000ms
  - waiting for getByRole('combobox', { name: 'Status of Old', exact: true })

```

## Item 25
Bug: Pass rate is divided by all cases, not by executed ones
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
Expected pattern: /Pass rate 50(?:\.0)?%(?![\d.%])/
Received string:  "Progress 33.3% · Pass rate 16.7% · Passed 1 · Failed 0 · Blocked 1 · Untested 4"
Timeout: 5000ms

Call log:
  - Expect "toHaveText" locator('#summary') with timeout 5000ms
  - waiting for locator('#summary')
    14 × locator resolved to <p id="summary">Progress 33.3% · Pass rate 16.7% · Passed 1 · Fai…</p>
       - unexpected value "Progress 33.3
```

## Item 27
Bug: Archiving a case erases its results from runs still in progress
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
Error: expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: 'A1', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('tbody tr').filter({ has: getByRole('cell', { name: 'A1', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('cell', { name: 'A1', exact: true }) })

```

## Item 31
Bug: Blocked cases do not count as progress
Test: A run with only blocked results has a pass rate of 0%, not "n/a"
```
test('A run with only blocked results has a pass rate of 0%, not "n/a"', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('One', 'medium');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two', 'medium');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Blocked run', ['One', 'Two']);
    await expect(board.summary()).toBeVisible();
  });

  await test.step('Save both as "blocked"', async () => {
    await board.saveResult('One', 'blocked');
    await expect(board.summary()).toContainText('Blocked 1');
    await board.saveResult('Two', 'blocked');
    await expect(board.summary()).toContainText('Blocked 2');
  });

  await test.step('Read the summary', async () => {
    await expect(board.summary().filter({ hasText: 'Progress 100%' }).filter({ hasText: 'Pass rate 0%' }), 'The progress is 100% and the pass rate is 0%.').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: The progress is 100% and the pass rate is 0%.

expect(locator).toBeVisible() failed

Locator: locator('#summary').filter({ hasText: 'Progress 100%' }).filter({ hasText: 'Pass rate 0%' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The progress is 100% and the pass rate is 0%. locator('#summary').filter({ hasText: 'Progress 100%' }).filter({ hasText: 'Pass rate 0%' }) with timeout 5000ms
  - waiting for locator('#summary').filter({ hasText: 'Progress 100%' 
```

## Item 32
Bug: Saving one result drops unsaved input in the other rows
Test: saving one case keeps unsaved edits of another
```
  test('saving one case keeps unsaved edits of another', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.startRun('Smoke', ['Login', 'Logout']);
    await board.status('Logout').selectOption('failed');
    await board.note('Logout').fill('half-written');
    await board.saveResult('Login', 'passed');
    await expect(board.status('Logout')).toHaveValue('failed');
    await expect(board.note('Logout')).toHaveValue('half-written');
    expect((await board.counts()).Failed).toBe(0);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByLabel('Status of Logout', { exact: true })
Expected: "failed"
Received: "untested"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByLabel('Status of Logout', { exact: true }) with timeout 5000ms
  - waiting for getByLabel('Status of Logout', { exact: true })
    14 × locator resolved to <select aria-label="Status of Logout">…</select>
       - unexpected value "untested"

```

## Item 35
Bug: A title of only spaces is accepted
Test: Renaming to an empty or an 81-character title is refused
```
test('Renaming to an empty or an 81-character title is refused', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the case Alpha', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
  });

  await test.step('Press Rename on Alpha, enter three spaces and confirm; check that the message "Title is required" is shown', async () => {
    await board.renameCase('Alpha', '   ');
    await expect(board.message()).toContainText('Title is required');
  });

  await test.step('Press Rename on Alpha, enter 81 times the letter g and confirm; check that the message "Title is too long" is shown', async () => {
    await board.renameCase('Alpha', 'g'.repeat(81));
    await expect(board.message()).toContainText('Title is too long');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.row('Alpha'), 'The case is still named Alpha').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('alert')
Expected substring: "Title is required"
Received string:    ""
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 37
Bug: An archived case stays in the list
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
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('tbody tr').filter({ has: getByRole('cell', { name: 'Login ok', exact: true }) })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('tbody tr').filter({ has: getByRole('cell', { name: 'Login ok', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('cell', { name: 'Login ok', exact: true }) })
    14 × locator resolved to 1 element
       - unexpe
```

## Item 39
Bug: The page hides the buttons from a viewer, but the server accepts the change
Test: The server refuses Tom everything except saving results
```
test('The server refuses Tom everything except saving results', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const denied = 'You are not allowed to do this';
  let runUrl = '';
  let caseTab: import('@playwright/test').Page;
  let runTab: import('@playwright/test').Page;
  let caseBoard: RunBoard;
  let runBoard: RunBoard;

  await test.step('In a new empty workspace as Anna, add A1 and B1 and start the run "Team" with both', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
    await board.startRun('Team', ['A1', 'B1']);
    await expect(board.runHeading()).toBeVisible();
    await expect(board.runState()).toContainText('In progress');
    runUrl = page.url();
  });

  await test.step('Open two more tabs as Anna: the case list and the run "Team". Do not reload them', async () => {
    caseTab = await page.context().newPage();
    caseBoard = new RunBoard(caseTab);
    await caseBoard.openWorkspace(workspace);
    await expect(caseBoard.row('A1')).toBeVisible();

    runTab = await page.context().newPage();
    runBoard = new RunBoard(runTab);
    await runTab.goto(runUrl);
    await expect(runBoard.finishRunButton()).toBeVisible();
  });

  await test.step('In the first tab switch to Tom', async () => {
    await board.signInAs('Tom');
    await expect(board.userSwitch()).toHaveValue('tom');
  });

  await test.step('In the old case list try to add the case X, rename A1 to Y, archive A1, then select A1 and start the run Z; after each try check for "You are not allowed to do this"', async () => {
    await caseBoard.addCase('X', 'medium');
    await expect(caseBoard.message()).toContainText(denied);

    await caseBoard.renameCase('A1', 'Y');
    await expect(caseBoard.message()).toContainText(denied);

    await caseBoard.archiveButton('A1').click();
    await expect(caseBoard.message()).toContainText(denied);

    await caseBoard.startRun('Z', ['A1']);
    await expect(caseBoard.message()).toContainText(denied);
  });

  await test.step('In the old run tab press "Finish run", accept, and check for the same message', async () => {
    runTab.once('dialog', d => d.accept());
    await runBoard.finishRunButton().click();
    await expect(runBoard.message()).toContainText(denied);
  });

  await test.step('Reload the first tab, then open Runs and Cases', async () => {
    await page.reload();
    await expect(board.runsTab()).toBeVisible();
    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(
      board.row('Team').filter({ hasText: 'In progress' }),
      '"Team" is in progress and is the only run, and the case list holds exactly A1 and B1'
    ).toBeVisible();

    await board.casesTab().click();
    await expect(board.rows()).toHaveCount(2);
    await expect(
      board.row('A1'),
      '"Team" is in progress and is the only run, and the case list holds exactly A1 and B1'
    ).toBeVisible();
    await expect(
      board.row('B1'),
      '"Team" is in progress and is the only run, and the case list holds exactly A1 and B1'
    ).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('alert')
Expected substring: "You are not allowed to do this"
Received string:    ""
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 47
Bug: Saving one result drops unsaved input in the other rows
Test: saving one row keeps what is typed in another
```
  test('saving one row keeps what is typed in another', async ({ board }) => {
    await board.seedRun('Smoke', ['A one', 'B two']);
    await board.status('B two').selectOption('failed');
    await board.note('B two').fill('half-written');
    await board.saveResult('A one', 'passed');
    await expect(board.status('B two')).toHaveValue('failed');
    await expect(board.note('B two')).toHaveValue('half-written');
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByLabel('Status of B two', { exact: true })
Expected: "failed"
Received: "untested"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByLabel('Status of B two', { exact: true }) with timeout 5000ms
  - waiting for getByLabel('Status of B two', { exact: true })
    13 × locator resolved to <select aria-label="Status of B two">…</select>
       - unexpected value "untested"

```

## Item 49
Bug: A case title is rendered as HTML in the run (stored XSS)
Test: HTML typed into titles, run names and notes is shown as plain text
```
test('HTML typed into titles, run names and notes is shown as plain text', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');

  const board = new RunBoard(page);
  const title = '<img src=x onerror=alert(1)>';
  const runName = '<b>Run</b>';
  const note = '"><script>alert(2)</script>';

  const dialogs: string[] = [];
  page.on('dialog', async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });

  await test.step('As Anna, open a new empty workspace and add a case with the title <img src=x onerror=alert(1)>', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(title, 'medium');
    await expect(board.row(title)).toBeVisible();
  });

  await test.step('Start a run with it, with the name <b>Run</b>', async () => {
    await board.startRun(runName, [title]);
    await expect(board.runHeading()).toHaveText(runName);
  });

  await test.step('Save the case as "failed" with the note "><script>alert(2)</script>', async () => {
    await board.saveResult(title, 'failed', note);
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Reload the run page, then open "Runs" and "Cases"', async () => {
    await page.reload();
    await expect(board.runHeading()).toHaveText(runName);
    await expect(board.row(title)).toBeVisible();
    await expect(board.note(title)).toHaveValue(note);

    await board.runsTab().click();
    await expect(page.getByText(runName, { exact: true })).toBeVisible();

    await board.casesTab().click();
    await expect(board.row(title), 'The title, run name and note appear everywhere exactly as typed, and no alert opens.').toBeVisible();
    expect(dialogs).toEqual([]);
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: '<img src=x onerror=alert(1)>', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('tbody tr').filter({ has: getByRole('cell', { name: '<img src=x onerror=alert(1)>', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('cell', { name: '<img src=x onerror=alert(1)>', 
```

## Item 55
Bug: A title of only spaces is accepted
Test: a title of spaces is refused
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
Expected: "Title is required"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 57
Bug: Export has no header line
Test: The CSV of a finished run has the header and one correct line per case
```
test('The CSV of a finished run has the header and one correct line per case', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const payTitle = 'Pay, "fast" checkout';
  const overview = 'Übersicht öffnen';
  const logout = 'Logout';

  await test.step('In a new empty workspace, signed in as Anna, add the cases: Pay, "fast" checkout (with the comma and the double quotes), Übersicht öffnen, Logout', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(payTitle, 'medium');
    await expect(board.row(payTitle)).toBeVisible();
    await board.addCase(overview, 'medium');
    await expect(board.row(overview)).toBeVisible();
    await board.addCase(logout, 'medium');
    await expect(board.row(logout)).toBeVisible();
  });

  await test.step('Select all three and start the run "Export"', async () => {
    await board.startRun('Export', [payTitle, overview, logout]);
    await expect(board.runHeading()).toContainText('Export');
    await expect(board.runState()).toHaveText('In progress');
  });

  await test.step('Save the first case as failed with the note: Shows "Error 5", then hangs', async () => {
    await board.saveResult(payTitle, 'failed', 'Shows "Error 5", then hangs');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Save "Übersicht öffnen" as blocked without a note and leave Logout untested', async () => {
    await board.saveResult(overview, 'blocked', '');
    await expect(board.summary()).toContainText('Blocked 1');
    await expect(board.summary()).toContainText('Untested 1');
  });

  await test.step('Press "Finish run", accept the confirmation, then press "Export CSV"', async () => {
    page.once('dialog', (d) => d.accept());
    await board.finishRunButton().click();
    await expect(board.runState()).toHaveText('Finished');
    await expect(board.exportLink()).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      board.exportLink().click(),
    ]);
    const filePath = await download.path();
    const text = readFileSync(filePath, 'utf-8');
    const lines = text.replace(/\r?\n$/, '').split(/\r?\n/);

    await expect(board.exportLink(), 'The file, read as UTF-8, has exactly these 4 lines:').toBeVisible();
    expect(lines, 'The file, read as UTF-8, has exactly these 4 lines:').toEqual([
      'Case,Status,Note',
      '"Pay, ""fast"" checkout",failed,"Shows ""Error 5"", then hangs"',
      'Übersicht öffnen,blocked,',
      'Logout,untested,',
    ]);
  });
});

```
Error on the build with the bug:
```
Error: The file, read as UTF-8, has exactly these 4 lines:

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Array [
-   "Case,Status,Note",
    "\"Pay, \"\"fast\"\" checkout\",failed,\"Shows \"\"Error 5\"\", then hangs\"",
    "Übersicht öffnen,blocked,",
    "Logout,untested,",
  ]
```

## Item 58
Bug: Search is case-sensitive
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
Error: The second title is refused with "A case with this title already exists", and the search finds the case "Été".

expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: 'Été', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The second title is refused with "A case with this title already exists", and the search finds the case "Été". locator('tbody tr').filter({ has: getByRole('cell', { name: '
```

## Item 62
Bug: A run can start with no selected cases
Test: a page opened before the archiving cannot start a run with the case
```
  test('a page opened before the archiving cannot start a run with the case', async ({ board }) => {
    await board.addCases('Drop');
    const stale = await board.openTab();
    await stale.pick('Drop').check();
    await stale.runName.fill('Stale');
    await board.archive('Drop');

    await stale.startButton.click();
    await expect(stale.message).toHaveText('Select at least one case');
    await board.openRuns();
    await expect(board.page.getByText('No runs')).toBeVisible();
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
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 75
Bug: Failed is saved without a note
Test: "failed" with no note is refused and the old result stays
```
    test(`keeps "${status}" with note "${note}" after reload`, async ({ board, page }) => {
      await board.saveResult('A', status, note);
      await page.reload();
      await board.expectResult('A', status, note);
      await board.expectResult('B', 'untested');
    });
  }

  for (const [what, note] of [['no', ''], ['a blank', '   ']]) {
    test(`"failed" with ${what} note is refused and the old result stays`, async ({ board, page }) => {
      await board.saveResult('A', 'passed', 'ok');
      await board.submitResult('A', 'failed', note);
      await expect(board.alert).toHaveText('Add a note to a failed case');
      await page.reload();
      await board.expectResult('A', 'passed', 'ok');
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

## Item 79
Bug: Export has no header line
Test: Vera looks and exports, nothing else
```
  test('Vera looks and exports, nothing else', async ({ board }) => {
    await board.seedRun('Shared', ['A one']);
    await board.saveResult('A one', 'passed', 'ok');
    await board.signInAs(VERA);
    await expect(board.saveButton('A one')).toBeDisabled();
    await expect(board.status('A one')).toBeDisabled();
    await expect(board.note('A one')).toBeDisabled();
    await expect(board.finishButton).toBeDisabled();
    const { text } = await board.exportCsv();
    expect(parseCsv(text)[1]).toEqual(['A one', 'passed', 'ok']);

    await board.openCases();
    await expectNoCaseManagement(board);
    await board.search.fill('zzz');
    await expect(board.titles).toHaveCount(0);
    await board.openRun('Shared');
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

Expected: ["A one", "passed", "ok"]
Received: undefined
```

## Item 83
Bug: Select all under a search also selects the hidden cases
Test: "Select all" takes the cases the search shows
```
  test('"Select all" takes the cases the search shows', async ({ board }) => {
    await board.addCases('Login one', 'Login two', 'Other');
    await board.search.fill('login');
    await board.selectAll.check();
    await board.startRun('Login only', []);
    await expect(board.page.getByLabel(/^Status of /)).toHaveCount(2);
    await expect(board.status('Other')).toHaveCount(0);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByLabel(/^Status of /)
Expected: 2
Received: 3
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByLabel(/^Status of /) with timeout 5000ms
  - waiting for getByLabel(/^Status of /)
    14 × locator resolved to 3 elements
       - unexpected value "3"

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
