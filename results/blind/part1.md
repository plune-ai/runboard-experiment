## Item 1
Bug: Duplicate check on adding is case-sensitive
Test: rejects adding "lOGIN" next to "Login"
```
  test('shows markup in a title as plain text', async ({ board, page }) => {
    const title = '<img src=x onerror="document.title=1"> & \'co\'';
    await board.addCase(title);
    await expect(page.getByRole('img')).toHaveCount(0);
    await board.startRun('<b>run</b>', [title]);
    await expect(board.status(title)).toHaveValue('untested');
  });
});

test.describe('AC-02 unique titles', () => {
  test.beforeEach(async ({ board }) => {
    await board.open();
    await board.addCases('Login', 'Logout');
  });

  for (const title of ['Login', 'lOGIN', '  login ']) {
    test(`rejects adding "${title}" next to "Login"`, async ({ board, page }) => {
      await board.submitCase(title);
      await expect(board.alert).toHaveText(DUPLICATE);
      await page.reload();
      await expect(board.search).toBeVisible();
      await board.expectCases(['Login', 'Logout']);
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

## Item 2
Bug: A title of only spaces is accepted
Test: rejects an blank title
```
    test(`adds a case with priority ${priority}, and it is still there after a reload`, async ({ board }) => {
      await board.submitCase('Login works', priority);
      await expect(board.row('Login works').getByRole('cell', { name: priority, exact: true })).toBeVisible();
      await expect(board.alert).toHaveText('');

      await board.page.reload();
      await expect(board.row('Login works').getByRole('cell', { name: priority, exact: true })).toBeVisible();
    });
  }

  for (const [name, title] of [['empty', ''], ['blank', '   ']]) {
    test(`rejects an ${name} title`, async ({ board }) => {
      await board.submitCase(title);
      await expect(board.alert).toHaveText('Title is required');
      await board.page.reload();
      await expect(board.search).toBeVisible();
      await board.expectTitles([]);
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

## Item 3
Bug: Failed is saved without a note
Test: "failed" with an empty note is refused and the old result stays
```
  test('"failed" with a note is stored', async ({ page }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    await saveResult(page, 'One', 'failed', 'Error 500 <on> "save"');
  });

  for (const [what, note] of [['an empty', ''], ['a blank', '   ']]) {
    test(`"failed" with ${what} note is refused and the old result stays`, async ({ page }) => {
      await addCases(page, 'One');
      await startRun(page, 'Run', ['One']);
      await saveResult(page, 'One', 'passed', 'fine');
      await fillResult(page, 'One', 'failed', note);
      await clickSave(page, 'One');
      await expect(alert(page)).toHaveText('Add a note to a failed case');
      await page.reload();
      await expectResult(page, 'One', 'passed', 'fine');
      await expectSummary(page, 100, 100);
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

## Item 4
Bug: Duplicate check on adding is case-sensitive
Test: adding "LOGIN WORKS" next to "Login works" is refused
```
  test('markup in a title is shown as plain text', async ({ board, page }) => {
    const title = '<img src=x onerror="window.hacked=1"> & "q"';
    await board.submitCase(title);
    await expect(board.titles).toHaveText([title]);
    await expect(board.main.locator('img')).toHaveCount(0);
    expect(await page.evaluate(() => window.hacked)).toBeUndefined();
  });
});

test.describe('AC-02 unique titles', () => {
  for (const title of ['Login works', 'LOGIN WORKS', '  login works ']) {
    test(`adding "${title}" next to "Login works" is refused`, async ({ board, page }) => {
      await board.addCases('Login works');
      await board.submitCase(title);
      await expect(board.alert).toHaveText(DUPLICATE);
      await page.reload();
      await expect(board.titles).toHaveText(['Login works']);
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

## Item 5
Bug: Search is case-sensitive
Test: Search filters cases by substring ignoring case
```
test('Search filters cases by substring ignoring case', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');

  await test.step('Enter LOGIN into the Search field', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('LOGIN');
  });

  await test.step('Only matching rows are shown', async () => {
    await expect(page.getByRole('checkbox', { name: 'Select Login with a valid password', exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Select Login with a wrong password', exact: true })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Select Export the report', exact: true })).toHaveCount(0);
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('checkbox', { name: 'Select Login with a valid password', exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('checkbox', { name: 'Select Login with a valid password', exact: true }) with timeout 5000ms
  - waiting for getByRole('checkbox', { name: 'Select Login with a valid password', exact: true })

```

## Item 6
Bug: The page hides the buttons from a viewer, but the server accepts the change
Test: The server refuses Tom everything except saving results
```
test('The server refuses Tom everything except saving results', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const api = (process.env.BASE_URL ?? '') + `/api/${workspace}`;
  let caseId = '';
  let runId = '';

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start the run "R1" with it', async () => {
    await board.openWorkspace(workspace);
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('R1', ['Login']);
    await expect(page).toHaveURL(/#\/runs\//);
    await expect(board.runHeading()).toBeVisible();
    const match = page.url().match(/#\/runs\/([^/?#]+)/);
    runId = match ? match[1] : '';
    expect(runId).not.toBe('');
    const res = await page.request.get(`${api}/cases`);
    const body = await res.json();
    const list: Array<{ id: string | number; title: string }> = Array.isArray(body) ? body : body.cases;
    const found = list.find((c) => c.title === 'Login');
    expect(found).toBeTruthy();
    caseId = String(found!.id);
  });

  await test.step('Switch to Tom (tester) and send the next requests from the same browser session', async () => {
    await board.signInAs('Tom');
    await expect(board.userSwitch()).toHaveValue('tom');
  });

  const statuses: number[] = [];

  await test.step('POST /api/<workspace>/cases with {"title":"New","priority":"low"}', async () => {
    const res = await page.request.post(`${api}/cases`, { data: { title: 'New', priority: 'low' } });
    statuses.push(res.status());
    expect(res.status()).toBe(403);
  });

  await test.step('PATCH /api/<workspace>/cases/<case id> with {"title":"Changed"}, then with {"archived":true}', async () => {
    const res1 = await page.request.patch(`${api}/cases/${caseId}`, { data: { title: 'Changed' } });
    statuses.push(res1.status());
    expect(res1.status()).toBe(403);
    const res2 = await page.request.patch(`${api}/cases/${caseId}`, { data: { archived: true } });
    statuses.push(res2.status());
    expect(res2.status()).toBe(403);
  });

  await test.step('POST /api/<workspace>/runs with {"name":"R2","caseIds":[<case id>]}', async () => {
    const res = await page.request.post(`${api}/runs`, { data: { name: 'R2', caseIds: [caseId] } });
    statuses.push(res.status());
    expect(res.status()).toBe(403);
  });

  await test.step('PATCH /api/<workspace>/runs/<run id> with {"finish":true}', async () => {
    const res = await page.request.patch(`${api}/runs/${runId}`, { data: { finish: true } });
    statuses.push(res.status());
    expect(res.status()).toBe(403);
  });

  await test.step('Reload and look at the case list and the run list', async () => {
    expect(statuses).toEqual([403, 403, 403, 403, 403]);
    await page.reload();
    await expect(board.casesTab()).toBeVisible();
    await board.casesTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Login')).toBeVisible();
    await expect(board.row('Changed')).toHaveCount(0);
    await board.runsTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('R1')).toContainText('In progress');
    await expect(
      board.row('R1').filter({ hasText: 'In progress' }),
      'All five requests are answered with status 403. The only case is still "Login", and the only run is "R1", "In progress".'
    ).toBeVisible();
  
```
Error on the build with the bug:
```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 403
Received: 200
```

## Item 7
Bug: Double click on Start run creates two runs
Test: a double click on "Start run" starts one run
```
  test('a double click on "Start run" starts one run', async ({ app, page }) => {
    await app.pick('One').check();
    await app.runName.fill('Smoke');
    await app.startButton.dblclick();
    await expect(page.getByRole('heading', { name: 'Smoke' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await app.openRuns();
    await expect(page.getByRole('link', { name: 'Smoke' })).toHaveCount(1);
  });
});

test.describe('saving results', () => {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('link', { name: 'Smoke' })
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('link', { name: 'Smoke' }) with timeout 5000ms
  - waiting for getByRole('link', { name: 'Smoke' })
    14 × locator resolved to 2 elements
       - unexpected value "2"

```

## Item 8
Bug: Pass rate is divided by all cases, not by executed ones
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
Expected pattern: /Pass rate 50%/
Received string:  "MathIn progressRunning for 0 min
    Progress 50% · Pass rate 25% · Passed 1 · Failed 0 · Blocked 1 · Untested 2
    A oneuntestedpassedfailedblockedSaveB twountestedpassedfailedblockedSaveC threeuntestedpassedfailedblockedSaveD fouruntestedpassedfailedblockedSave
    Finish run Export CSV"

Call log:
  - Expect "toContainText" locator('#main') wit
```

## Item 9
Bug: A note starting with = becomes a live formula in a spreadsheet
Test: a note that looks like a formula is not exported as one
```
  test('a note that looks like a formula is not exported as one', async ({ board }) => {
    await board.seedRun('Export', ['A one']);
    await board.saveResult('A one', 'failed', '=1+1');
    const { text } = await board.exportCsv();
    const note = parseCsv(text)[1][2];
    expect(note).toContain('=1+1');
    expect(note).not.toMatch(/^=/);
  });


```
Error on the build with the bug:
```
Error: expect(received).not.toMatch(expected)

Expected pattern: not /^=/
Received string:      "=1+1"
```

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

## Item 11
Bug: The page hides the buttons from a viewer, but the server accepts the change
Test: Tom (tester) cannot manage cases or start runs
```
  test('Anna gets everything back after switching', async ({ board }) => {
    await board.addCases('A one');
    await board.signInAs(VERA);
    await expectNoCaseManagement(board);
    await board.signInAs(ANNA);
    await expect(board.addButton).toBeVisible();
    await board.addCases('B two');
    await board.startRun('Again', ['A one', 'B two']);
    await expect(board.finishButton).toBeEnabled();
  });
  test.describe('are enforced by the server, not only by hidden buttons', () => {
    const DENIED = /not allowed/i;

    for (const person of [TOM, VERA]) {
      test(`${person} cannot manage cases or start runs`, async ({ board }) => {
        await board.addCases('A one');
        await board.pick('A one').check();
        const other = await board.secondTab();
        await other.signInAs(person);
        await expect(other.addButton).toBeHidden();

        const attempts = [
          () => board.submitCase('Sneaked in'),
          () => board.rename('A one', 'Changed'),
          () => board.archive('A one'),
          () => board.runName.fill('Sneaked run').then(() => board.startButton.click()),
        ];
        for (const attempt of attempts) {
          const answered = board.page.waitForResponse((r) => r.request().method() !== 'GET');
          await attempt();
          await answered;
          await expect(board.alert).toHaveText(DENIED);
        }

        await other.page.reload();
        await expect(other.titles).toHaveText(['A one']);
        await other.openRuns();
        await expect(other.page.getByText('No runs')).toBeVisible();
      });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('alert')
Expected pattern: /not allowed/i
Received string:  ""
Timeout: 5000ms

Call log:
  - Expect "toHaveText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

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

## Item 14
Bug: An archived case stays in the list
Test: An archived case disappears from the list and the others stay
```
test('An archived case disappears from the list and the others stay', async ({ page }) => {
  const board = new RunBoard(page);
  const expectedList = 'Both times the list shows exactly "Alpha" and "Gamma".';

  const checkList = async () => {
    await expect(board.row('Alpha'), expectedList).toBeVisible();
    await expect(board.row('Gamma'), expectedList).toBeVisible();
    await expect(board.row('Beta')).toHaveCount(0);
    await expect(board.rows()).toHaveCount(2);
  };

  await test.step('Open a new workspace as Anna and add "Alpha", "Beta" and "Gamma"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.addCase('Gamma', 'medium');
    await expect(board.row('Gamma')).toBeVisible();
  });

  await test.step('Press Archive on "Beta"', async () => {
    await board.archiveButton('Beta').click();
    await expect(board.row('Beta')).toHaveCount(0);
  });

  await test.step('Read the list, then reload the page and read it again', async () => {
    await checkList();
    await page.reload();
    await expect(board.search()).toBeVisible();
    await checkList();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('tbody tr').filter({ has: getByRole('cell', { name: 'Beta', exact: true }) })
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('tbody tr').filter({ has: getByRole('cell', { name: 'Beta', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('cell', { name: 'Beta', exact: true }) })
    14 × locator resolved to 1 element
       - unexpected value "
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

## Item 17
Bug: A title of only spaces is accepted
Test: An empty title or one made only of spaces is refused
```
test('An empty title or one made only of spaces is refused', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await expect(board.addCaseButton()).toBeVisible();
  });

  await test.step('Leave the title empty, press Add case and read the message', async () => {
    await board.title().fill('');
    await board.addCaseButton().click();
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Enter three spaces as the title, press Add case and read the message', async () => {
    await board.title().fill('   ');
    await board.addCaseButton().click();
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.search()).toBeVisible();
    await expect(board.rows().filter({ hasText: 'No cases' }), 'Both attempts show "Title is required", and the list still reads "No cases" after the reload.').toBeVisible();
  });
});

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
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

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

## Item 20
Bug: Archiving a case erases its results from runs still in progress
Test: a run started earlier keeps the archived case and its result
```
  test('a run started earlier keeps the archived case and its result', async ({ board }) => {
    await board.seedRun('Before', ['Old', 'Current']);
    await board.saveResult('Old', 'passed', 'fine');
    await board.openCases();
    await board.archive('Old');
    await expect(board.titles).toHaveText(['Current']);
    await board.openRun('Before');
    await expect(board.runTitles).toHaveText(['Old', 'Current']);
    await expect(board.status('Old')).toHaveValue('passed');
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('#main').locator('tr[data-id] td:first-child')
Timeout: 5000ms
- Expected  - 1
+ Received  + 0

  Array [
-   "Old",
    "Current",
  ]

Call log:
  - Expect "toHaveText" locator('#main').locator('tr[data-id] td:first-child') with timeout 5000ms
  - waiting for locator('#main').locator('tr[data-id] td:first-child')
    14 × locator resolved to 1 element

```

## Item 21
Bug: Double click on Start run creates two runs
Test: a double click starts one run
```
  test('a double click starts one run', async ({ board }) => {
    await board.addCases('One');
    await board.pick('One').check();
    await board.runName.fill('Once');
    await board.startButton.dblclick();
    await expect(board.runHeading('Once')).toBeVisible();
    await board.page.waitForLoadState('networkidle');
    await board.openRuns();
    await expect(board.runListRow('Once')).toHaveCount(1);
  });
});

test.describe('AC-05 Results', () => {
  for (const status of ['passed', 'blocked']) {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('row').filter({ has: getByRole('link', { name: 'Once', exact: true }) })
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('row').filter({ has: getByRole('link', { name: 'Once', exact: true }) }) with timeout 5000ms
  - waiting for getByRole('row').filter({ has: getByRole('link', { name: 'Once', exact: true }) })
    13 × locator resolved to 2 elements
       - unexpected value "2"

```

## Item 22
Bug: A note starting with = becomes a live formula in a spreadsheet
Test: a note starting with "=" gets an apostrophe, other notes do not
```
  test('a note starting with "=" gets an apostrophe, other notes do not', async ({ page }) => {
    await addCases(page, 'A', 'B');
    await startRun(page, 'Run', ['A', 'B']);
    await saveResult(page, 'A', 'failed', '=1+1');
    await saveResult(page, 'B', 'failed', 'a=b');
    expect(await exportCsv(page)).toEqual([['A', 'failed', "'=1+1"], ['B', 'failed', 'a=b']]);
  });

  for (const who of ['tom', 'vera']) {

```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

@@ -1,10 +1,10 @@
  Array [
    Array [
      "A",
      "failed",
-     "'=1+1",
+     "=1+1",
    ],
    Array [
      "B",
      "failed",
      "a=b",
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

## Item 26
Bug: Blocked cases do not count as progress
Test: follow every saved result
```
  test('follow every saved result', async ({ board }) => {
    await board.seedRun('Numbers', ['A', 'B', 'C', 'D']);
    await expectNumbers(board, 'Numbers', /0%/, /n\/a/);
    await board.saveResult('A', 'passed');
    await expectNumbers(board, 'Numbers', /25%/, /100%/);
    await board.saveResult('B', 'failed', 'bug');
    await expectNumbers(board, 'Numbers', /50%/, /50%/);
    await board.saveResult('C', 'blocked');
    await expectNumbers(board, 'Numbers', /75%/, /33(\.3+)?%/);
    await board.saveResult('D', 'passed');
    await expectNumbers(board, 'Numbers', /100%/, /50%/);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: getByText(/Progress .*Pass rate/)
Expected pattern: /Progress 75% .*Pass rate 33(\.3+)?%(?![\d.])/
Received string:  "Progress 50% · Pass rate 33.3% · Passed 1 · Failed 1 · Blocked 1 · Untested 1"
Timeout: 5000ms

Call log:
  - Expect "toHaveText" getByText(/Progress .*Pass rate/) with timeout 5000ms
  - waiting for getByText(/Progress .*Pass rate/)
    13 × locator resolved to <p id="summary">Progress 50% · Pass rate 33.3% · Passed 1 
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

## Item 28
Bug: Two people save the same result: the later one silently overwrites
Test: A result changed by someone else is not overwritten unnoticed
```
test('A result changed by someone else is not overwritten unnoticed', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const conflictText = 'Someone else changed this result. Reload to see it';

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start a run with it', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Login run', ['Login']);
    await expect(board.status('Login')).toBeVisible();
  });

  const secondPage = await page.context().newPage();
  const secondBoard = new RunBoard(secondPage);

  await test.step('Open the same run in a second tab', async () => {
    await secondPage.goto(page.url());
    await expect(secondBoard.status('Login')).toBeVisible();
  });

  await test.step('In the second tab save "Login" as "passed"', async () => {
    await secondBoard.saveResult('Login', 'passed');
    await expect(secondBoard.summary()).toContainText('Passed 1');
  });

  await test.step('In the first tab, without a reload, set "Login" to "blocked" and press Save; read the message', async () => {
    await board.saveResult('Login', 'blocked');
    await expect(
      board.message().filter({ hasText: conflictText }),
      'The first tab shows "Someone else changed this result. Reload to see it". After the reload "Login" is "passed".'
    ).toBeVisible();
  });

  await test.step('Reload the first tab', async () => {
    await page.reload();
    await expect(board.status('Login')).toHaveValue('passed');
    await expect(board.summary()).toContainText('Passed 1');
  });
});

```
Error on the build with the bug:
```
Error: The first tab shows "Someone else changed this result. Reload to see it". After the reload "Login" is "passed".

expect(locator).toBeVisible() failed

Locator: getByRole('alert').filter({ hasText: 'Someone else changed this result. Reload to see it' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The first tab shows "Someone else changed this result. Reload to see it". After the reload "Login" is "passed". getByRole('alert').filter({ hasText: 'Someone else 
```

## Item 29
Bug: A comma or a quote in a title or a note breaks the CSV columns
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
Error: The file has the header and one record of exactly three values: the title, "failed" and the note, each exactly as typed.

expect(received).toEqual(expected) // deep equality

- Expected  - 2
+ Received  + 5

  Array [
    Array [
-     "Größe, \"neu\" їжак",
+     "Größe",
+     " neu їжак",
      "failed",
-     "a, \"b\", ü",
+     "a",
+     " b",
+     " ü",
    ],
  ]
```

## Item 30
Bug: Two people save the same result: the later one silently overwrites
Test: A result saved by someone else is not overwritten from an old page
```
test('A result saved by someone else is not overwritten from an old page', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  let page2 = page;
  let board2 = board;

  await test.step('In a new empty workspace, signed in as Anna, add the case A1, select it and start the run "Two people"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.startRun('Two people', ['A1']);
    await expect(board.runHeading()).toBeVisible();
    await expect(board.status('A1')).toBeVisible();
  });

  await test.step('Open the same run in a second tab and wait until A1 is shown', async () => {
    page2 = await page.context().newPage();
    await page2.goto(page.url());
    board2 = new RunBoard(page2);
    await expect(board2.status('A1')).toBeVisible();
  });

  await test.step('In the first tab save A1 as failed with the note "Seen on staging"', async () => {
    await board.saveResult('A1', 'failed', 'Seen on staging');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('In the second tab, without reloading, save A1 as passed', async () => {
    await board2.saveResult('A1', 'passed', '');
  });

  await test.step('Check that the second tab shows "Someone else changed this result. Reload to see it"', async () => {
    await expect(board2.message()).toContainText('Someone else changed this result. Reload to see it');
  });

  await test.step('Reload the second tab', async () => {
    await page2.reload();
    await expect(board2.status('A1')).toBeVisible();
    await expect(board2.status('A1')).toHaveValue('failed');
    await expect(board2.note('A1')).toHaveValue('Seen on staging');
    await expect(board2.summary().filter({ hasText: 'Failed 1' }), 'A1 is failed with the note "Seen on staging"').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('alert')
Expected substring: "Someone else changed this result. Reload to see it"
Received string:    ""
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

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

## Item 33
Bug: Export has no header line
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
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Case,Status,Note"
Received: "\"Pay, \"\"fast\"\"\",failed,\"said \"\"no\"\", twice\""
```

## Item 34
Bug: A run can start with no selected cases
Test: a case archived in another window does not get into a run
```
  test('a case archived in another window does not get into a run', async ({ board, context, workspace }) => {
    await board.pick('Old').check();
    const other = new Board(await context.newPage(), workspace);
    await other.open();
    await other.archive('Old');
    await other.expectCases(['Current']);

    await board.runName.fill('Stale window');
    await board.startButton.click();
    await expect(board.alert).toHaveText('Select at least one case');
    await other.openRuns();
    await expect(other.runRow('Stale window')).toHaveCount(0);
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

## Item 36
Bug: Failed is saved without a note
Test: The note of a failed case cannot be removed
```
test('The note of a failed case cannot be removed', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, in a new workspace, start a run with the case "Login"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.status('Login')).toBeVisible();
  });

  await test.step('Set it to failed with the note "Crash" and press Save', async () => {
    await board.saveResult('Login', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Clear the note, keep failed, press Save and read the message', async () => {
    await board.saveResult('Login', 'failed', '');
    await expect(
      board.message().filter({ hasText: 'Add a note to a failed case' }),
      'The message is "Add a note to a failed case". After the reload the case is failed with the note "Crash".'
    ).toBeVisible();
    await expect(board.message()).toHaveText('Add a note to a failed case');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.status('Login')).toBeVisible();
    await expect(board.status('Login')).toHaveValue('failed');
    await expect(board.note('Login')).toHaveValue('Crash');
    await expect(
      board.summary().filter({ hasText: 'Failed 1' }),
      'The message is "Add a note to a failed case". After the reload the case is failed with the note "Crash".'
    ).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: The message is "Add a note to a failed case". After the reload the case is failed with the note "Crash".

expect(locator).toBeVisible() failed

Locator: getByRole('alert').filter({ hasText: 'Add a note to a failed case' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The message is "Add a note to a failed case". After the reload the case is failed with the note "Crash". getByRole('alert').filter({ hasText: 'Add a note to a failed case' }) with timeout 5000m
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

## Item 38
Bug: Double click on Start run creates two runs
Test: a double click starts one run
```
  test('a double click starts one run', async ({ board, context, page, workspace }) => {
    const sent = [];
    page.on('request', (r) => r.method() === 'POST' && sent.push(r));
    await board.pick('A').check();
    await board.runName.fill('Once');
    await board.startButton.dblclick();
    await expect(page.getByRole('heading', { name: 'Once' })).toBeVisible();
    await Promise.all(sent.map((r) => r.response()));
    const other = new Board(await context.newPage(), workspace);
    await other.open();
    await other.openRuns();
    await expect(other.runRow('Once')).toHaveCount(1);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('row').filter({ has: getByRole('link', { name: 'Once', exact: true }) })
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('row').filter({ has: getByRole('link', { name: 'Once', exact: true }) }) with timeout 5000ms
  - waiting for getByRole('row').filter({ has: getByRole('link', { name: 'Once', exact: true }) })
    14 × locator resolved to 2 elements
       - unexpected value "2"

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

## Item 40
Bug: Blocked cases do not count as progress
Test: follow the results as they are saved
```
  test('follow the results as they are saved', async ({ board }) => {
    const titles = ['A1', 'A2', 'A3', 'A4', 'A5'];
    await board.addCases(...titles);
    await board.startRun('Smoke', titles);
    await board.expectRates(0, 'n/a');
    await board.saveResult('A1', 'blocked');
    await board.expectRates(20, 0);
    await board.saveResult('A2', 'passed');
    await board.expectRates(40, 50);
    await board.saveResult('A3', 'failed', 'Broken');
    await board.expectRates(60, 100 / 3);
    await board.saveResult('A4', 'passed');
    await board.expectRates(80, 50);

    await board.openRuns();
    await expect(board.runRow('Smoke').getByRole('cell', { name: '80%', exact: true })).toBeVisible();
    await expect(board.runRow('Smoke').getByRole('cell', { name: '50%', exact: true })).toBeVisible();
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
-   NumberCloseTo 20 (0 digits),
+   0,
    NumberCloseTo 0 (0 digits),
  ]

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

## Item 41
Bug: A run can start with no selected cases
Test: a tab opened before the archiving cannot start a run with the case
```
  test('a tab opened before the archiving cannot start a run with the case', async ({ board }) => {
    await board.addCases('Drop');
    const stale = await board.secondTab();
    await stale.pick('Drop').check();
    await board.archive('Drop');

    await stale.runName.fill('Smoke');
    await stale.startButton.click();
    await expect(stale.alert).not.toHaveText('');
    await board.openRuns();
    await expect(board.page.getByRole('link')).toHaveCount(0);
  });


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
    13 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 42
Bug: Export has no header line
Test: Vera sees results and exports them but changes nothing
```
  test('Vera sees results and exports them but changes nothing', async ({ app }) => {
    await app.newRun(['One']);
    await app.saveResult('One', 'failed', 'broken');
    await app.signInAs(VERA);
    await app.expectResult('One', 'failed', 'broken');
    await app.expectSummary({ progress: 100, passRate: 0 });
    for (const control of [app.status('One'), app.note('One'), app.saveButton('One'), app.finishButton]) {
      await expectUnavailable(control);
    }
    expect((await app.exportCsv()).rows).toEqual([['One', 'failed', 'broken']]);
    await app.openRuns();
    await expect(app.runRow('Smoke')).toBeVisible();
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 7
+ Received  + 1

- Array [
-   Array [
-     "One",
-     "failed",
-     "broken",
-   ],
- ]
+ Array []
```

## Item 43
Bug: Renaming a case rewrites its title in finished runs
Test: A finished run keeps the case title it was finished with
```
test('A finished run keeps the case title it was finished with', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case "Pay by card"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Pay by card', 'medium');
    await expect(board.row('Pay by card')).toBeVisible();
  });

  await test.step('Select it, start the run "History", save the case as passed and press "Finish run"', async () => {
    await board.startRun('History', ['Pay by card']);
    await expect(board.runHeading()).toBeVisible();
    await board.saveResult('Pay by card', 'passed');
    await expect(board.summary()).toContainText('Passed 1');
    await board.finishRunButton().click();
  });

  await test.step('Check that the run reads "Finished"', async () => {
    await expect(board.runState()).toHaveText('Finished');
  });

  await test.step('Open Cases and rename the case to "Pay by phone"', async () => {
    await board.casesTab().click();
    await board.renameCase('Pay by card', 'Pay by phone');
    await expect(board.row('Pay by phone')).toBeVisible();
  });

  await test.step('Open Runs, open "History" and reload the page', async () => {
    await board.runsTab().click();
    await board.runLink('History').click();
    await expect(board.runState()).toHaveText('Finished');
    await page.reload();
    await expect(board.runState()).toHaveText('Finished');
    await expect(board.row('Pay by card'), 'The finished run lists the case as "Pay by card"').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: The finished run lists the case as "Pay by card"

expect(locator).toBeVisible() failed

Locator: locator('tbody tr').filter({ has: getByRole('cell', { name: 'Pay by card', exact: true }) })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The finished run lists the case as "Pay by card" locator('tbody tr').filter({ has: getByRole('cell', { name: 'Pay by card', exact: true }) }) with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('cel
```

## Item 44
Bug: Saving one result drops unsaved input in the other rows
Test: Saving one row keeps what is typed but not yet saved in another row
```
test('Saving one row keeps what is typed but not yet saved in another row', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('One');
    await expect(board.row('One')).toBeVisible();
    await board.addCase('Two');
    await expect(board.row('Two')).toBeVisible();
    await board.startRun('Run A', ['One', 'Two']);
    await expect(board.status('One')).toBeVisible();
    await expect(board.status('Two')).toBeVisible();
  });

  await test.step('Set "Two" to "blocked" and type the note "No device", but do not save it', async () => {
    await board.status('Two').selectOption('blocked');
    await board.note('Two').fill('No device');
    await expect(board.status('Two')).toHaveValue('blocked');
    await expect(board.note('Two')).toHaveValue('No device');
  });

  await test.step('Set "One" to "passed" and press Save in its row', async () => {
    await board.status('One').selectOption('passed');
    await board.saveButton('One').click();
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Look at the row of "Two" and at the summary', async () => {
    await expect(board.status('Two'), 'The row of "Two" still shows "blocked" and "No device", while the summary counts Passed 1 and Untested 1.').toHaveValue('blocked');
    await expect(board.note('Two'), 'The row of "Two" still shows "blocked" and "No device", while the summary counts Passed 1 and Untested 1.').toHaveValue('No device');
    await expect(
      board.summary().filter({ hasText: 'Passed 1' }).filter({ hasText: 'Untested 1' }),
      'The row of "Two" still shows "blocked" and "No device", while the summary counts Passed 1 and Untested 1.'
    ).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: The row of "Two" still shows "blocked" and "No device", while the summary counts Passed 1 and Untested 1.

expect(locator).toHaveValue(expected) failed

Locator:  getByRole('combobox', { name: 'Status of Two', exact: true })
Expected: "blocked"
Received: "untested"
Timeout:  5000ms

Call log:
  - The row of "Two" still shows "blocked" and "No device", while the summary counts Passed 1 and Untested 1. getByRole('combobox', { name: 'Status of Two', exact: true }) with timeout 5000ms
  - wai
```

## Item 45
Bug: Duplicate check on adding is case-sensitive
Test: A case with an existing title in other letter case is not added
```
test('A case with an existing title in other letter case is not added', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = '"A case with this title already exists" is shown, and the list holds only "Login page".';

  await test.step('As Anna, open a new empty workspace and add the case "Login page"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login page', 'medium');
    await expect(board.row('Login page')).toBeVisible();
  });

  await test.step('Add a case with the title " LOGIN Page " (with a space on each side); read the message', async () => {
    await board.addCase(' LOGIN Page ', 'medium');
    await expect(board.message()).toHaveText('A case with this title already exists');
    await expect(board.message(), expected).toBeVisible();
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Login page'), expected).toBeVisible();
  });
});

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

## Item 46
Bug: A run can start with no selected cases
Test: a page that still shows the archived case cannot put it into a run
```
  test('a page that still shows the archived case cannot put it into a run', async ({ page, openAs }) => {
    await addCases(page, 'Old');
    const stale = await openAs('anna');
    await pick(stale, 'Old').check();
    await button(caseRow(page, 'Old'), 'Archive').click();
    await expectCases(page, []);

    await runNameInput(stale).fill('Run');
    await button(stale, 'Start run').click();
    await expect(alert(stale)).not.toHaveText('');
    await goToRuns(page);
    await expect(page.getByRole('columnheader', { name: 'Pass rate' })).toBeVisible();
    await expect(runRow(page, 'Run')).toHaveCount(0);
  });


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
    13 × locator resolved to <p id="msg" role="alert"></p>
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

## Item 48
Bug: A comma or a quote in a title or a note breaks the CSV columns
Test: downloads a CSV with one line per case
```
  test('downloads a CSV with one line per case', async ({ app }) => {
    const titles = ['Plain', 'Comma, "quote"', 'Ёлка', 'Formula', 'Not run'];
    await app.newRun(titles);
    await app.saveResult('Plain', 'passed');
    await app.saveResult('Comma, "quote"', 'failed', 'said "no", twice');
    await app.saveResult('Ёлка', 'blocked', 'нет доступа');
    await app.saveResult('Formula', 'failed', '=1+1');
    const csv = await app.exportCsv();
    expect(csv.fileName).toMatch(/\.csv$/);
    expect(csv.firstLine).toBe('Case,Status,Note');
    expect(csv.rows).toEqual([
      ['Plain', 'passed', ''],
      ['Comma, "quote"', 'failed', 'said "no", twice'],
      ['Ёлка', 'blocked', 'нет доступа'],
      ['Formula', 'failed', "'=1+1"], // the apostrophe is intended
      ['Not run', 'untested', ''],
    ]);
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 2
+ Received  + 4

@@ -3,13 +3,15 @@
      "Plain",
      "passed",
      "",
    ],
    Array [
-     "Comma, \"quote\"",
+     "Comma",
+     " quote",
      "failed",
-     "said \"no\", twice",
+     "said no",
+     " twice",
    ],
    Array [
      "Ёлка",
      "blocked",
      "нет доступа",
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

## Item 50
Bug: Pass rate is divided by all cases, not by executed ones
Test: follow the results as they are saved
```
  test('follow the results as they are saved', async ({ board }) => {
    const titles = ['A1', 'A2', 'A3', 'A4', 'A5'];
    await board.addCases(...titles);
    await board.startRun('Smoke', titles);
    await board.expectRates(0, 'n/a');
    await board.saveResult('A1', 'blocked');
    await board.expectRates(20, 0);
    await board.saveResult('A2', 'passed');
    await board.expectRates(40, 50);
    await board.saveResult('A3', 'failed', 'Broken');
    await board.expectRates(60, 100 / 3);
    await board.saveResult('A4', 'passed');
    await board.expectRates(80, 50);

    await board.openRuns();
    await expect(board.runRow('Smoke').getByRole('cell', { name: '80%', exact: true })).toBeVisible();
    await expect(board.runRow('Smoke').getByRole('cell', { name: '50%', exact: true })).toBeVisible();
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
    NumberCloseTo 40 (0 digits),
-   NumberCloseTo 50 (0 digits),
+   20,
  ]

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

## Item 51
Bug: The page hides the buttons from a viewer, but the server accepts the change
Test: Tom (tester) is refused even through controls left over from Anna
```
  test('switching person takes effect on the open page', async ({ board }) => {
    await board.user.selectOption({ label: VERA });
    await expect(board.status('Login')).toBeDisabled();
    await board.user.selectOption({ label: TOM });
    await expect(board.status('Login')).toBeEnabled();
    await expect(board.finishButton).toBeDisabled();
    await board.user.selectOption({ label: ANNA });
    await expect(board.finishButton).toBeEnabled();
  });
  for (const person of [TOM, VERA]) {
    test(`${person} is refused even through controls left over from Anna`, async ({ board }) => {
      const run = await board.secondTab();
      await run.expectRunOpen('Smoke');
      await board.openCases();
      await board.pick('Login').check();
      const switcher = await board.secondTab();
      await switcher.signInAs(person);

      const refused = async (tab, action) => {
        await tab.alert.evaluate((el) => (el.textContent = ''));
        await action();
        await expect(tab.alert).not.toHaveText('');
      };
      await refused(board, () => board.submitCase('Sneaked in'));
      await refused(board, () => board.rename('Login', 'Renamed'));
      await refused(board, () => board.row('Login').getByRole('button', { name: 'Archive' }).click());
      await refused(board, async () => {
        await board.runName.fill('Sneaked run');
        await board.startButton.click();
      });
      if (person === VERA) await refused(run, () => run.submitResult('Login', 'passed'));
      run.page.once('dialog', (d) => d.accept());
      await refused(run, () => run.finishButton.click());

      await switcher.openCases();
      await expect(switcher.row('Login')).toBeVisible();
      await switcher.expectTitles(['Login', 'Logout']);
      await switcher.openRuns();
      await expect(switcher.page.getByRole('link')).toHaveText(['Smoke']);
      await expect(switcher.runRow('Smoke')).toContainText('In progress');
      await expect(switcher.runRow('Smoke')).toContainText('n/a');
    });
  }
});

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

## Item 52
Bug: A comma or a quote in a title or a note breaks the CSV columns
Test: commas, quotes and non-Latin letters survive
```
  test('commas, quotes and non-Latin letters survive', async ({ board }) => {
    const title = 'Login, "quoted" Žluťoučký 測試';
    await board.seedRun('Export', [title]);
    await board.saveResult(title, 'failed', 'one, "two", tři');
    const { text } = await board.exportCsv();
    expect(parseCsv(text).slice(1)).toEqual([[title, 'failed', 'one, "two", tři']]);
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 2
+ Received  + 5

  Array [
    Array [
-     "Login, \"quoted\" Žluťoučký 測試",
+     "Login",
+     " quoted Žluťoučký 測試",
      "failed",
-     "one, \"two\", tři",
+     "one",
+     " two",
+     " tři",
    ],
  ]
```

## Item 53
Bug: A note starting with = becomes a live formula in a spreadsheet
Test: a note starting with "=" gets an apostrophe in front
```
  test('a note starting with "=" gets an apostrophe in front', async ({ board }) => {
    await board.startRunWith('Run', ['One']);
    await board.saveResult('One', 'failed', '=1+1');
    const { text } = await board.exportCsv();
    expect(lines(text)).toEqual(['Case,Status,Note', "One,failed,'=1+1"]);
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
    "Case,Status,Note",
-   "One,failed,'=1+1",
+   "One,failed,=1+1",
  ]
```

## Item 54
Bug: Pass rate is divided by all cases, not by executed ones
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
Error: expect(locator).toHaveText(expected) failed

Locator: locator('#summary')
Expected pattern: /Pass rate 100(\.0)?%(?![\d.%])/
Received string:  "Progress 50% · Pass rate 50% · Passed 1 · Failed 0 · Blocked 0 · Untested 1"
Timeout: 5000ms

Call log:
  - Expect "toHaveText" locator('#summary') with timeout 5000ms
  - waiting for locator('#summary')
    14 × locator resolved to <p id="summary">Progress 50% · Pass rate 50% · Passed 1 · Failed …</p>
       - unexpected value "Progress 50% · Pas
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

## Item 56
Bug: Failed is saved without a note
Test: "failed" with no note is refused and not saved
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
    test(`"failed" with ${name} note is refused and not saved`, async ({ board }) => {
      await board.addCases('Login');
      await board.startRun('Smoke', ['Login']);
      await board.submitResult('Login', 'failed', note);
      await expect(board.alert).toHaveText('Add a note to a failed case');
      await board.page.reload();
      await expect(board.status('Login')).toHaveValue('untested');
      await board.expectRates(0, 'n/a');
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

## Item 59
Bug: Select all under a search also selects the hidden cases
Test: "Select all" takes only the cases found
```
  test('"Select all" takes only the cases found', async ({ board, page }) => {
    await board.search.fill('login');
    await board.expectCases(['Login page', 'Reset LOGIN']);
    await page.getByRole('checkbox', { name: 'Select all' }).check();
    await board.runName.fill('Found only');
    await board.startButton.click();
    await expect(board.status('Login page')).toBeVisible();
    await expect(board.status('Reset LOGIN')).toBeVisible();
    await expect(page.getByLabel(/^Status of/)).toHaveCount(2);
  });
});

test.describe('AC-09 archive', () => {
  test.beforeEach(async ({ board }) => {
    await board.open();
    await board.addCases('Old', 'Current');
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByLabel(/^Status of/)
Expected: 2
Received: 3
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByLabel(/^Status of/) with timeout 5000ms
  - waiting for getByLabel(/^Status of/)
    14 × locator resolved to 3 elements
       - unexpected value "3"

```

## Item 60
Bug: Finish does not ask when untested cases remain
Test: asks when untested cases remain; "no" leaves the run open
```
  test('asks when untested cases remain; "no" leaves the run open', async ({ app, page }) => {
    await app.newRun(['One', 'Two']);
    await app.saveResult('One', 'passed');
    const dialog = page.waitForEvent('dialog');
    const click = app.finishButton.click();
    const question = await dialog;
    expect(question.type()).toBe('confirm');
    await question.dismiss();
    await click;
    await page.reload();
    await expect(app.state).toHaveText('In progress');
    await app.saveResult('Two', 'passed'); // still editable
  });


```
Error on the build with the bug:
```
TimeoutError: page.waitForEvent: Timeout 10000ms exceeded while waiting for event "dialog"
=========================== logs ===========================
waiting for event "dialog"
============================================================
```

## Item 61
Bug: Finish does not ask when untested cases remain
Test: Declining the confirmation leaves the run in progress
```
test('Declining the confirmation leaves the run in progress', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let dialogMessage = '';

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
  });

  await test.step('Select both, start the run "Not yet" and save A1 as passed', async () => {
    await board.startRun('Not yet', ['A1', 'B1']);
    await expect(board.status('A1')).toBeVisible();
    await board.saveResult('A1', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Finish run" and check that a confirmation says 1 case is untested', async () => {
    page.once('dialog', async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.dismiss();
    });
    await board.finishRunButton().click();
    await expect.poll(() => dialogMessage).toMatch(/1.*untested/i);
  });

  await test.step('Decline the confirmation', async () => {
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(
      board.runState().filter({ hasText: 'In progress' }),
      'The run reads "In progress" and B1 can still be saved as passed'
    ).toBeVisible();
    await expect(board.status('B1')).toBeVisible();
    await board.saveResult('B1', 'passed', '');
    await expect(board.summary()).toContainText('Passed 2');
  });
});

```
Error on the build with the bug:
```
Error: expect(received).toMatch(expected)

Expected pattern: /1.*untested/i
Received string:  ""

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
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

## Item 63
Bug: A run can start with no selected cases
Test: a case selected before archiving does not get into the run
```
  test('a case selected before archiving does not get into the run', async ({ board, page }) => {
    await board.addCases('Old', 'Current');
    await board.pick('Old').check();
    await board.archive('Old');
    await expect(board.titles).toHaveText(['Current']);
    await board.runName.fill('Nothing left');
    await board.startButton.click();
    await expect(board.alert).toHaveText('Select at least one case');
    await board.startRun('Regression', ['Current']);
    await expect(board.runTitles).toHaveText(['Current']);
    await page.reload();
    await expect(board.runTitles).toHaveText(['Current']);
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

## Item 64
Bug: Failed is saved without a note
Test: The note of a failed case cannot be removed while it stays failed
```
test('The note of a failed case cannot be removed while it stays failed', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start a run with it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Save "Login" as "failed" with the note "No error message"', async () => {
    await board.saveResult('Login', 'failed', 'No error message');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Clear the note, keep "failed" and press Save; read the message', async () => {
    await board.saveResult('Login', 'failed', '');
    await expect(board.message().filter({ hasText: 'Add a note to a failed case' }), EXPECTED).toBeVisible();
    await expect(board.message()).toContainText('Add a note to a failed case');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.note('Login'), EXPECTED).toBeVisible();
    await expect(board.note('Login')).toHaveValue('No error message');
  });
});

```
Error on the build with the bug:
```
Error: The message "Add a note to a failed case" is shown. After the reload the note is still "No error message".

expect(locator).toBeVisible() failed

Locator: getByRole('alert').filter({ hasText: 'Add a note to a failed case' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - The message "Add a note to a failed case" is shown. After the reload the note is still "No error message". getByRole('alert').filter({ hasText: 'Add a note to a failed case' }) with timeout 5
```

## Item 65
Bug: A title of only spaces is accepted
Test: An empty title, or one of spaces only, is refused
```
test('An empty title, or one of spaces only, is refused', async ({ page }) => {
  const board = new RunBoard(page);
  const expected = 'Both tries show "Title is required", and the list holds only "Login".';

  await test.step('As Anna, open a new empty workspace', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await expect(board.userSwitch()).toHaveValue('anna');
  });

  await test.step('Leave the title empty and press "Add case"; read the message', async () => {
    await board.addCaseButton().click();
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Add the case "Login", so that the message goes away', async () => {
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await expect(board.message()).not.toHaveText('Title is required');
  });

  await test.step('Type three spaces as the title and press "Add case"; read the message', async () => {
    await board.title().fill('   ');
    await board.addCaseButton().click();
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message()).toHaveText('Title is required');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.row('Login'), expected).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
  });
});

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
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 66
Bug: Duplicate check on adding is case-sensitive
Test: Letter case is ignored for non-English letters in duplicates and search
```
test('Letter case is ignored for non-English letters in duplicates and search', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case "Übersicht öffnen" and the case "Logout"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Übersicht öffnen');
    await expect(board.row('Übersicht öffnen')).toBeVisible();
    await board.addCase('Logout');
    await expect(board.row('Logout')).toBeVisible();
  });

  await test.step('Add the case "ÜBERSICHT ÖFFNEN" and check that the message "A case with this title already exists" is shown', async () => {
    await board.addCase('ÜBERSICHT ÖFFNEN');
    await expect(board.message()).toHaveText('A case with this title already exists');
  });

  await test.step('Type "ÖFF" in Search', async () => {
    await board.search().fill('ÖFF');
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('Übersicht öffnen'), 'The list shows exactly one case, "Übersicht öffnen"').toBeVisible();
  });
});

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

## Item 67
Bug: A note starting with = becomes a live formula in a spreadsheet
Test: downloads a CSV with one line per case
```
  test('downloads a CSV with one line per case', async ({ app }) => {
    const titles = ['Plain', 'Comma, "quote"', 'Ёлка', 'Formula', 'Not run'];
    await app.newRun(titles);
    await app.saveResult('Plain', 'passed');
    await app.saveResult('Comma, "quote"', 'failed', 'said "no", twice');
    await app.saveResult('Ёлка', 'blocked', 'нет доступа');
    await app.saveResult('Formula', 'failed', '=1+1');
    const csv = await app.exportCsv();
    expect(csv.fileName).toMatch(/\.csv$/);
    expect(csv.firstLine).toBe('Case,Status,Note');
    expect(csv.rows).toEqual([
      ['Plain', 'passed', ''],
      ['Comma, "quote"', 'failed', 'said "no", twice'],
      ['Ёлка', 'blocked', 'нет доступа'],
      ['Formula', 'failed', "'=1+1"], // the apostrophe is intended
      ['Not run', 'untested', ''],
    ]);
  });


```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

@@ -15,11 +15,11 @@
      "нет доступа",
    ],
    Array [
      "Formula",
      "failed",
-     "'=1+1",
+     "=1+1",
    ],
    Array [
      "Not run",
      "untested",
      "",
```

## Item 68
Bug: A run can start with no selected cases
Test: A run without selected cases is refused and the name stays
```
test('A run without selected cases is refused and the name stays', async ({ page }) => {
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1 and do not select it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await expect(board.checkbox('A1')).not.toBeChecked();
  });

  await test.step('Type the run name "Nightly" and press "Start run"', async () => {
    await board.runName().fill('Nightly');
    await board.startRunButton().click();
  });

  await test.step('Check that the message "Select at least one case" is shown and the run name still reads "Nightly"', async () => {
    await expect(board.message()).toContainText('Select at least one case');
    await expect(board.runName()).toHaveValue('Nightly');
  });

  await test.step('Open Runs', async () => {
    await board.runsTab().click();
    await expect(board.row('No runs'), 'The list reads "No runs"').toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('alert')
Expected substring: "Select at least one case"
Received string:    ""
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 69
Bug: The page hides the buttons from a viewer, but the server accepts the change
Test: Tom (tester) cannot add a case
```
  test('switching the person changes the rights on the open page and survives a reload', async ({ page }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    await person(page).selectOption({ label: PEOPLE.vera });
    await expect(statusOf(page, 'One')).toBeDisabled();
    await expect(enabledButton(page, 'Save')).toHaveCount(0);
    await page.reload();
    await expect(person(page).locator('option:checked')).toHaveText(PEOPLE.vera);
    await expect(statusOf(page, 'One')).toBeDisabled();

    await person(page).selectOption({ label: PEOPLE.tom });
    await expect(statusOf(page, 'One')).toBeEnabled();
    await expect(enabledButton(page, 'Finish run')).toHaveCount(0);
    await person(page).selectOption({ label: PEOPLE.anna });
    await expect(enabledButton(page, 'Finish run')).toBeVisible();
  });
});
async function capture(page, action) {
  let sent;
  await page.route('**/*', route => {
    const request = route.request();
    if (request.method() === 'GET') return route.continue();
    sent = {
      url: request.url(),
      options: {
        method: request.method(),
        headers: { 'content-type': request.headers()['content-type'] || 'application/json' },
        data: request.postDataBuffer() || undefined,
      },
    };
    return route.abort();
  });
  await action();
  await expect.poll(() => Boolean(sent), { message: 'the page sent a request' }).toBe(true);
  await page.unroute('**/*');
  await page.reload();
  return sent;
}

const inRun = async page => {
  await addCases(page, 'One');
  await startRun(page, 'Run', ['One']);
};
const ACTIONS = {
  'add a case': {
    denied: ['tom', 'vera'],
    prepare: page => addCases(page, 'One'),
    act: page => submitCase(page, 'New'),
    before: page => expectCases(page, ['One']),
    after: page => expectCases(page, ['One', 'New']),
  },
  'rename a case': {
    denied: ['tom', 'vera'],
    prepare: page => addCases(page, 'One'),
    act: page => rename(page, 'One', 'Changed'),
    before: page => expectCases(page, ['One']),
    after: page => expectCases(page, ['Changed']),
  },
  'archive a case': {
    denied: ['tom', 'vera'],
    prepare: page => addCases(page, 'One', 'Two'),
    act: page => button(caseRow(page, 'One'), 'Archive').click(),
    before: page => expectCases(page, ['One', 'Two']),
    after: page => expectCases(page, ['Two']),
  },
  'start a run': {
    denied: ['tom', 'vera'],
    prepare: page => addCases(page, 'One'),
    act: async page => {
      await pick(page, 'One').check();
      await runNameInput(page).fill('Run');
      await button(page, 'Start run').click();
    },
    before: async page => {
      await goToRuns(page);
      await expect(page.getByRole('columnheader', { name: 'Pass rate' })).toBeVisible();
      await expect(runRow(page, 'Run')).toHaveCount(0);
    },
    after: page => expect(runRow(page, 'Run')).toHaveCount(1),
  },
  'finish a run': {
    denied: ['tom', 'vera'],
    prepare: inRun,
    act: async page => {
      page.once('dialog', dialog => dialog.accept());
      await button(page, 'Finish run').click();
    },
    before: page => expect(runState(page)).toHaveText('In progress'),
    after: page => expect(runState(page)).toHaveText('Finished'),
  },
  'save a result': {
    denied: ['vera'],
    prepare: inRun,
    act: async page => {
      await fillResult(page, 'One', 'passed', 'sent');
      await clickSave(page, 'One');
    },
    before: page => expectResult(page, 'One', 'untes
```
Error on the build with the bug:
```
Error: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 400
Received:    200
```

## Item 70
Bug: Search is case-sensitive
Test: Search ignores letter case
```
test('Search ignores letter case', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Search for EXPORT', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('EXPORT');
  });
  await test.step('Check rows', async () => {
    await expect(page.getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Login with a valid password Login with a valid password medium Rename Archive', exact: true })).toBeHidden();
    await expect(page.getByRole('row', { name: 'Select Login with a wrong password Login with a wrong password medium Rename Archive', exact: true })).toBeHidden();
    await expect(page.getByRole('row', { name: 'Select Reset the password Reset the password medium Rename Archive', exact: true })).toBeHidden();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true }) with timeout 5000ms
  - waiting for getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exa
```

## Item 71
Bug: Pass rate is divided by all cases, not by executed ones
Test: Pass rate equals passed divided by non-untested cases
```
  test('Pass rate equals passed divided by non-untested cases', async ({ page }) => {
    await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
    await test.step('Read pass rate statistic', async () => {
      await expect(page.getByText(/Pass rate.*50%/i)).toBeVisible();
    });
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/Pass rate.*50%/i)
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/Pass rate.*50%/i) with timeout 5000ms
  - waiting for getByText(/Pass rate.*50%/i)

```

## Item 72
Bug: A run can start with no selected cases
Test: Starting a run with no case selected shows Select at least one case
```
test('Starting a run with no case selected shows Select at least one case', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter run name and click Start run', async () => {
    await page.getByRole('textbox', { name: 'Run name', exact: true }).fill('Smoke run');
    await page.getByRole('button', { name: 'Start run', exact: true }).click();
  });
  await test.step('Validation message is shown', async () => {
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

## Item 73
Bug: A run can start with no selected cases
Test: A run without a selected case is refused
```
test('A run without a selected case is refused', async ({ page }) => {
  const board = new RunBoard(page);
  const expected = '"Select at least one case" is shown and the list reads "No runs".';

  await test.step('As Anna, open a new empty workspace and add the case "Login", but do not select it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Type the run name "Release 1" and press "Start run"; read the message', async () => {
    await board.runName().fill('Release 1');
    await board.startRunButton().click();
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message()).toContainText('Select at least one case');
  });

  await test.step('Open "Runs"', async () => {
    await board.runsTab().click();
    await expect(board.row('No runs'), expected).toBeVisible();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('alert')
Expected substring: "Select at least one case"
Received string:    ""
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByRole('alert') with timeout 5000ms
  - waiting for getByRole('alert')
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```

## Item 74
Bug: Duplicate check on adding is case-sensitive
Test: a duplicate that differs only in case or outer spaces is refused
```
  test('a duplicate that differs only in case or outer spaces is refused', async ({ page }) => {
    await addCases(page, 'Login Works');
    await submitCase(page, ' lOGIN wORKS ');
    await expect(alert(page)).toHaveText(DUPLICATE);
    await page.reload();
    await expectCases(page, ['Login Works']);
  });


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

## Item 76
Bug: Saving one result drops unsaved input in the other rows
Test: Saving one case keeps what is typed but not saved in another
```
test('Saving one case keeps what is typed but not saved in another', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = 'The row of "Beta" still shows blocked and "draft", while the summary counts only the saved result: "Passed 1", "Blocked 0", "Untested 1".';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board.status('Alpha')).toBeVisible();
    await expect(board.status('Beta')).toBeVisible();
  });

  await test.step('For "Beta" choose blocked and type the note "draft", without pressing Save', async () => {
    await board.status('Beta').selectOption('blocked');
    await board.note('Beta').fill('draft');
  });

  await test.step('Set "Alpha" to passed and press Save in its row', async () => {
    await board.status('Alpha').selectOption('passed');
    await board.saveButton('Alpha').click();
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Read the row of "Beta" and the summary', async () => {
    await expect(board.row('Beta'), expected).toBeVisible();
    await expect(board.status('Beta'), expected).toHaveValue('blocked');
    await expect(board.note('Beta'), expected).toHaveValue('draft');
    await expect(board.summary(), expected).toContainText('Passed 1');
    await expect(board.summary(), expected).toContainText('Blocked 0');
    await expect(board.summary(), expected).toContainText('Untested 1');
  });
});

```
Error on the build with the bug:
```
Error: The row of "Beta" still shows blocked and "draft", while the summary counts only the saved result: "Passed 1", "Blocked 0", "Untested 1".

expect(locator).toHaveValue(expected) failed

Locator:  getByRole('combobox', { name: 'Status of Beta', exact: true })
Expected: "blocked"
Received: "untested"
Timeout:  5000ms

Call log:
  - The row of "Beta" still shows blocked and "draft", while the summary counts only the saved result: "Passed 1", "Blocked 0", "Untested 1". getByRole('combobox', { 
```

## Item 77
Bug: Search is case-sensitive
Test: Search ignores letter case
```
test('Search ignores letter case', async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter EXPORT in Search', async () => {
    await page.getByRole('textbox', { name: 'Search', exact: true }).fill('EXPORT');
  });
  await test.step('Only Export the report is listed', async () => {
    await expect(page.getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Select Login with a valid password Login with a valid password medium Rename Archive', exact: true })).toBeHidden();
    await expect(page.getByRole('row', { name: 'Select Login with a wrong password Login with a wrong password medium Rename Archive', exact: true })).toBeHidden();
    await expect(page.getByRole('row', { name: 'Select Reset the password Reset the password medium Rename Archive', exact: true })).toBeHidden();
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exact: true }) with timeout 5000ms
  - waiting for getByRole('row', { name: 'Select Export the report Export the report medium Rename Archive', exa
```

## Item 78
Bug: The page hides the buttons from a viewer, but the server accepts the change
Test: The server refuses changes the role does not allow
```
test('The server refuses changes the role does not allow', async ({ page, playwright }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();
  const statuses: number[] = [];
  let caseId = '';
  let runId = '';
  let runUrl = '';

  await test.step('As Anna, in a new workspace, add the case "Login" and start a run with it', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.runHeading()).toBeVisible();
    await expect(page).toHaveURL(/#\/runs\//);
    runUrl = page.url();
    runId = runUrl.split('#/runs/')[1].split(/[/?]/)[0];
    const res = await page.request.get(ORIGIN + '/api/' + workspace + '/cases');
    const body = await res.json();
    const list: Array<{ id: string | number; title: string }> = Array.isArray(body) ? body : body.cases;
    const found = list.find((c) => c.title === 'Login');
    expect(found).toBeTruthy();
    caseId = String(found!.id);
  });

  await test.step('With the cookie user=tom send to /api/<workspace>: POST cases with a new title, PATCH cases/<id> with a new title, PATCH cases/<id> with archived true, POST runs with a name and the case, PATCH runs/<id> with finish true', async () => {
    const tom = await playwright.request.newContext({ baseURL: ORIGIN, extraHTTPHeaders: { Cookie: 'user=tom' } });
    const base = '/api/' + workspace;
    const responses = [
      await tom.post(base + '/cases', { data: { title: 'Tom case' } }),
      await tom.patch(base + '/cases/' + caseId, { data: { title: 'Tom rename' } }),
      await tom.patch(base + '/cases/' + caseId, { data: { archived: true } }),
      await tom.post(base + '/runs', { data: { name: 'Tom run', cases: [caseId], caseIds: [caseId] } }),
      await tom.patch(base + '/runs/' + runId, { data: { finish: true } }),
    ];
    for (const r of responses) statuses.push(r.status());
    await tom.dispose();
    expect(statuses).toEqual([403, 403, 403, 403, 403]);
  });

  await test.step('With the cookie user=vera send the same five requests, and PATCH runs/<id> saving the case as passed (caseId, status, note, rev 0)', async () => {
    const vera = await playwright.request.newContext({ baseURL: ORIGIN, extraHTTPHeaders: { Cookie: 'user=vera' } });
    const base = '/api/' + workspace;
    const responses = [
      await vera.post(base + '/cases', { data: { title: 'Vera case' } }),
      await vera.patch(base + '/cases/' + caseId, { data: { title: 'Vera rename' } }),
      await vera.patch(base + '/cases/' + caseId, { data: { archived: true } }),
      await vera.post(base + '/runs', { data: { name: 'Vera run', cases: [caseId], caseIds: [caseId] } }),
      await vera.patch(base + '/runs/' + runId, { data: { finish: true } }),
      await vera.patch(base + '/runs/' + runId, { data: { caseId, status: 'passed', note: 'ok', rev: 0 } }),
    ];
    for (const r of responses) statuses.push(r.status());
    await vera.dispose();
    expect(statuses).toHaveLength(11);
    expect(statuses).toEqual(Array(11).fill(403));
  });

  await test.step('As Anna, reload the Cases tab, the Runs tab and the run', async () => {
    await board.openWorkspace(workspace);
    await board.casesTab().click();
    await expect(board.rows()).toHaveCount(1);
    await expect(board.row('
```
Error on the build with the bug:
```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 4
+ Received  + 4

  Array [
-   403,
-   403,
-   403,
-   403,
+   200,
+   200,
+   200,
+   400,
    403,
  ]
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

## Item 80
Bug: Finish does not ask when untested cases remain
Test: with untested cases it asks first, and "Cancel" leaves the run open
```
  test('with untested cases it asks first, and "Cancel" leaves the run open', async ({ board }) => {
    await board.startRunWith('Run', ['One', 'Two']);
    await board.saveResult('One', 'passed');
    const dialogs = watchDialogs(board.page, 'dismiss');
    await board.finishButton.click();
    await expect.poll(() => dialogs).toEqual(['confirm']);
    await board.page.reload();
    await expect(board.state).toHaveText('In progress');
    await board.saveResult('Two', 'passed');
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

## Item 81
Bug: Search is case-sensitive
Test: "login" finds 2
```
  test('cancelling keeps the title', async ({ board, page }) => {
    const dialog = page.waitForEvent('dialog').then((d) => d.dismiss());
    await board.caseRow('Login').getByRole('button', { name: 'Rename' }).click();
    await dialog;
    await page.reload();
    await board.expectCases(['Login']);
  });
});

test.describe('AC-03 search', () => {
  test.beforeEach(async ({ board }) => {
    await board.open();
    await board.addCases('Login page', 'Reset LOGIN', 'Checkout 100% (a.b)');
  });

  for (const [text, found] of [
    ['login', ['Login page', 'Reset LOGIN']],
    ['LOGIN P', ['Login page']],
    ['eset', ['Reset LOGIN']],
    ['100% (a.b', ['Checkout 100% (a.b)']],
    ['a.*b', []],
    ['nothing', []],
  ]) {
    test(`"${text}" finds ${found.length}`, async ({ board }) => {
      await board.search.fill(text);
      await board.expectCases(found);
    });
  }


```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('checkbox', { name: /^Select (?!all$)/ })
Expected: 2
Received: 0
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('checkbox', { name: /^Select (?!all$)/ }) with timeout 5000ms
  - waiting for getByRole('checkbox', { name: /^Select (?!all$)/ })
    14 × locator resolved to 0 elements
       - unexpected value "0"

```

## Item 82
Bug: Saving one result drops unsaved input in the other rows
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
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByRole('combobox', { name: 'Status of Two', exact: true })
Expected: "failed"
Received: "untested"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByRole('combobox', { name: 'Status of Two', exact: true }) with timeout 5000ms
  - waiting for getByRole('combobox', { name: 'Status of Two', exact: true })
    13 × locator resolved to <select aria-label="Status of Two">…</select>
       - unexpected value "untested"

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

## Item 84
Bug: Saving one result drops unsaved input in the other rows
Test: saving one case keeps what is typed for another
```
  test('saving one case keeps what is typed for another', async ({ board, page }) => {
    await board.status('B').selectOption('failed');
    await board.note('B').fill('draft');
    await board.submitResult('A', 'passed');
    await expect(board.summary).toContainText('Progress 50%'); // redrawn, no reload
    await board.expectResult('B', 'failed', 'draft');
    await page.reload();
    await board.expectResult('B', 'untested'); // the draft itself was not saved
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator:  getByLabel('Status of B', { exact: true })
Expected: "failed"
Received: "untested"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByLabel('Status of B', { exact: true }) with timeout 5000ms
  - waiting for getByLabel('Status of B', { exact: true })
    14 × locator resolved to <select aria-label="Status of B">…</select>
       - unexpected value "untested"

```

## Item 85
Bug: A comma or a quote in a title or a note breaks the CSV columns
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
+ Received  + 1

  Array [
    "Case,Status,Note",
-   "\"Pay, \"\"fast\"\" checkout\",failed,\"Shows \"\"Error 5\"\", then hangs\"",
+   "Pay, \"fast\" checkout,failed,Shows \"Error 5\", then hangs",
    "Übersicht öffnen,blocked,",
    "Logout,untested,",
  ]
```

## Item 86
Bug: An archived case stays in the list
Test: a title is free again once its case is archived
```
  test('a title is free again once its case is archived', async ({ app }) => {
    await app.addCases('Log in');
    await app.archive('Log in');
    await expect(app.caseTitles()).toHaveCount(0);
    await app.addCases('Log in');
    await expect(app.caseTitles()).toHaveText(['Log in']);
    await expect(app.message).toHaveText('');
  });
});

test.describe('rename', () => {

```
Error on the build with the bug:
```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('tbody tr').filter({ has: getByRole('checkbox') }).locator('td:nth-child(2)')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('tbody tr').filter({ has: getByRole('checkbox') }).locator('td:nth-child(2)') with timeout 5000ms
  - waiting for locator('tbody tr').filter({ has: getByRole('checkbox') }).locator('td:nth-child(2)')
    14 × locator resolved to 1 element
       - unexpected value "
```

## Item 87
Bug: Pass rate is divided by all cases, not by executed ones
Test: follow every saved result
```
  test('follow every saved result', async ({ board }) => {
    await board.seedRun('Numbers', ['A', 'B', 'C', 'D']);
    await expectNumbers(board, 'Numbers', /0%/, /n\/a/);
    await board.saveResult('A', 'passed');
    await expectNumbers(board, 'Numbers', /25%/, /100%/);
    await board.saveResult('B', 'failed', 'bug');
    await expectNumbers(board, 'Numbers', /50%/, /50%/);
    await board.saveResult('C', 'blocked');
    await expectNumbers(board, 'Numbers', /75%/, /33(\.3+)?%/);
    await board.saveResult('D', 'passed');
    await expectNumbers(board, 'Numbers', /100%/, /50%/);
  });


```
Error on the build with the bug:
```
Error: expect(locator).toHaveText(expected) failed

Locator: getByText(/Progress .*Pass rate/)
Expected pattern: /Progress 25% .*Pass rate 100%(?![\d.])/
Received string:  "Progress 25% · Pass rate 25% · Passed 1 · Failed 0 · Blocked 0 · Untested 3"
Timeout: 5000ms

Call log:
  - Expect "toHaveText" getByText(/Progress .*Pass rate/) with timeout 5000ms
  - waiting for getByText(/Progress .*Pass rate/)
    14 × locator resolved to <p id="summary">Progress 25% · Pass rate 25% · Passed 1 · Failed …
```

## Item 88
Bug: Archiving a case erases its results from runs still in progress
Test: a run that already has the case keeps it with its result
```
  test('a run that already has the case keeps it with its result', async ({ board }) => {
    await board.startRunWith('Before archive', ['Login']);
    await board.saveResult('Login', 'failed', 'broken');
    await board.openCases();
    await board.archive('Login');
    await board.openRun('Before archive');
    await board.expectStoredResult('Login', 'failed', 'broken');
  });
});

```
Error on the build with the bug:
```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByLabel('Status of Login', { exact: true })
Expected: "failed"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveValue" getByLabel('Status of Login', { exact: true }) with timeout 5000ms
  - waiting for getByLabel('Status of Login', { exact: true })

```

## Item 89
Bug: An archived case stays in the list
Test: the title of an archived case is free again, for adding and renaming
```
  test('the title of an archived case is free again, for adding and renaming', async ({ board }) => {
    await board.addCases('Login', 'Logout', 'Other');
    await board.archive('Login');
    await expect(board.row('Login')).toHaveCount(0);
    await board.archive('Logout');
    await expect(board.row('Logout')).toHaveCount(0);
    await board.addCases('login');
    await board.rename('Other', 'logout');
    await expect(board.row('logout')).toBeVisible();
    await expect(board.alert).toBeEmpty();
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

## Item 90
Bug: Two people save the same result: the later one silently overwrites
Test: an outdated page does not silently overwrite a colleague's result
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
    14 × locator resolved to <p id="msg" role="alert"></p>
       - unexpected value ""

```
