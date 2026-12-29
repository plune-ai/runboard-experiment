const { test, expect, Board } = require('./helpers');

const DUPLICATE = 'A case with this title already exists';

test.describe('AC-01 add a case', () => {
  test.beforeEach(({ board }) => board.open());

  for (const priority of ['low', 'medium', 'high']) {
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

  test('accepts titles of 1 and 80 characters', async ({ board }) => {
    await board.addCases('x', 'y'.repeat(80));
    await board.expectCases(['x', 'y'.repeat(80)]);
  });

  test('rejects a title of 81 characters', async ({ board, page }) => {
    await board.submitCase('y'.repeat(81));
    await expect(board.alert).toHaveText('Title is too long');
    await page.reload();
    await expect(board.search).toBeVisible();
    await board.expectCases([]);
  });

  test('does not count or keep surrounding spaces', async ({ board }) => {
    const title = 'z'.repeat(80);
    await board.submitCase(`   ${title}   `);
    await board.expectCases([title]);
    // textContent, because role names collapse spaces
    expect(await board.caseRow(title).getByRole('cell').nth(1).textContent()).toBe(title);
  });

  test('the error disappears after a successful add', async ({ board }) => {
    await board.submitCase('');
    await expect(board.alert).toHaveText('Title is required');
    await board.addCase('Now fine');
    await expect(board.alert).toBeEmpty();
  });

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

  test('rejects renaming to a title in use', async ({ board, page }) => {
    await board.rename('Logout', 'LOGIN');
    await expect(board.alert).toHaveText(DUPLICATE);
    await page.reload();
    await expect(board.search).toBeVisible();
    await board.expectCases(['Login', 'Logout']);
  });

  test('a title that only contains another one is not a duplicate', async ({ board }) => {
    await board.addCase('Login page');
    await board.expectCases(['Login', 'Logout', 'Login page']);
  });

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

  test('changes the title and nothing else', async ({ board, page }) => {
    await board.rename('Login', 'Sign in');
    await board.expectCases(['Sign in']);
    await page.reload();
    await expect(board.caseRow('Sign in').getByRole('cell', { name: 'high', exact: true })).toBeVisible();
    await board.expectCases(['Sign in']);
  });

  test('a case can change the letter case of its own title', async ({ board }) => {
    await board.rename('Login', 'LOGIN');
    await board.expectCases(['LOGIN']);
    await expect(board.alert).toBeEmpty();
  });

  test('follows the same length rules as adding', async ({ board }) => {
    await board.rename('Login', '   ');
    await expect(board.alert).toHaveText('Title is required');
    await board.rename('Login', 'y'.repeat(81));
    await expect(board.alert).toHaveText('Title is too long');
    await board.expectCases(['Login']);
  });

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

  test('clearing the search brings every case back', async ({ board }) => {
    await board.search.fill('login');
    await board.expectCases(['Login page', 'Reset LOGIN']);
    await board.search.fill('');
    await board.expectCases(['Login page', 'Reset LOGIN', 'Checkout 100% (a.b)']);
  });

  test('does not find archived cases', async ({ board }) => {
    await board.archive('Login page');
    await board.search.fill('login');
    await board.expectCases(['Reset LOGIN']);
  });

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

  test('removes the case from the list for good', async ({ board, page }) => {
    await board.archive('Old');
    await board.expectCases(['Current']);
    await page.reload();
    await board.expectCases(['Current']);
  });

  test('a case archived after it was selected does not get into a run', async ({ board, page }) => {
    await board.pick('Old').check();
    await board.archive('Old');
    await board.expectCases(['Current']);
    await board.startRun('After archive', ['Current']);
    await expect(board.status('Current')).toBeVisible();
    await expect(page.getByLabel(/^Status of/)).toHaveCount(1);
  });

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

test('every workspace has its own cases and runs', async ({ board, context, workspace }) => {
  await board.seedRun('Private run', ['Private case']);
  const other = new Board(await context.newPage(), `${workspace}-b`);
  await other.open();
  await other.expectCases([]);
  await other.addCase('private case'); // not a duplicate here
  await other.openRuns();
  await expect(other.page.getByText('No runs')).toBeVisible();
  await board.openCases();
  await board.expectCases(['Private case']);
});
