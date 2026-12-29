const { randomUUID } = require('node:crypto');
const { test, expect, Board } = require('./helpers');

const DUPLICATE = 'A case with this title already exists';

test.describe('AC-01 add a case', () => {
  test('a new workspace is empty and does not see other workspaces', async ({ board, page }) => {
    await expect(board.titles).toHaveCount(0);
    await board.addCases('Only here');

    const other = new Board(page, `e2e-${randomUUID()}`);
    await other.open();
    await expect(page.getByText('No cases')).toBeVisible();
    await expect(other.titles).toHaveCount(0);
  });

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

  test('titles of 1 and 80 characters fit, 81 is too long', async ({ board, page }) => {
    await board.addCases('x', 'y'.repeat(80));
    await board.submitCase('z'.repeat(81));
    await expect(board.alert).toHaveText('Title is too long');
    await page.reload();
    await expect(board.titles).toHaveText(['x', 'y'.repeat(80)]);
  });

  test('surrounding spaces are dropped and not counted', async ({ board }) => {
    await board.submitCase(`  ${'y'.repeat(80)}  `);
    await expect(board.titles).toHaveCount(1);
    expect(await board.titles.first().evaluate((e) => e.textContent)).toBe('y'.repeat(80));
  });

  test('an error message goes away after a successful add', async ({ board }) => {
    await board.submitCase('');
    await expect(board.alert).toHaveText('Title is required');
    await board.addCases('Fine');
    await expect(board.alert).toBeEmpty();
  });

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

  test('renaming to a title in use is refused and changes nothing', async ({ board, page }) => {
    await board.addCases('Login', 'Logout');
    await board.rename('Logout', 'LOGIN');
    await expect(board.alert).toHaveText(DUPLICATE);
    await page.reload();
    await expect(board.titles).toHaveText(['Login', 'Logout']);
  });

  test('a case can be renamed, also when only the letter case changes', async ({ board, page }) => {
    await board.addCases('Login', 'Logout');
    await board.rename('Login', 'LOGIN');
    await expect(board.row('LOGIN')).toBeVisible();
    await board.rename('Logout', 'Sign out');
    await expect(board.row('Sign out')).toBeVisible();
    await expect(board.alert).toBeEmpty();
    await page.reload();
    await expect(board.titles).toHaveText(['LOGIN', 'Sign out']);
  });

  test('renaming follows the same length rules', async ({ board, page }) => {
    await board.addCases('Login');
    await board.rename('Login', ' ');
    await expect(board.alert).toHaveText('Title is required');
    await board.rename('Login', 'z'.repeat(81));
    await expect(board.alert).toHaveText('Title is too long');
    await page.reload();
    await expect(board.titles).toHaveText(['Login']);
  });

  test('cancelling the rename changes nothing', async ({ board, page }) => {
    await board.addCases('Login');
    page.once('dialog', (d) => d.dismiss());
    await board.row('Login').getByRole('button', { name: 'Rename' }).click();
    await page.reload();
    await expect(board.titles).toHaveText(['Login']);
  });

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

  test('does not match the priority', async ({ board }) => {
    await board.submitCase('Alpha', 'high');
    await expect(board.row('Alpha')).toBeVisible();
    await board.search.fill('high');
    await expect(board.titles).toHaveCount(0);
  });

  test('does not bring back archived cases', async ({ board }) => {
    await board.addCases('Login old', 'Login new');
    await board.archive('Login old');
    await board.search.fill('login');
    await expect(board.titles).toHaveText(['Login new']);
  });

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

  test('searching keeps the cases already selected', async ({ board }) => {
    await board.addCases('Login', 'Export');
    await board.pick('Login').check();
    await board.search.fill('exp');
    await expect(board.titles).toHaveText(['Export']);
    await board.pick('Export').check();
    await board.search.fill('');
    await board.startRun('Both', []);
    await expect(board.runTitles).toHaveText(['Login', 'Export']);
  });
});

test.describe('AC-09 archive', () => {
  test('an archived case leaves the list for good; others stay', async ({ board, page }) => {
    await board.addCases('Old', 'Current');
    await board.archive('Old');
    await expect(board.titles).toHaveText(['Current']);
    await page.reload();
    await expect(board.titles).toHaveText(['Current']);
  });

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

  test('a case archived in another tab cannot be put into a run from a stale list', async ({ board }) => {
    await board.addCases('Old');
    await board.pick('Old').check();
    const other = await board.secondTab();
    await other.archive('Old');
    await expect(other.titles).toHaveCount(0);

    await board.runName.fill('Stale');
    await board.startButton.click();
    await expect(board.alert).toHaveText('Select at least one case');
    await other.openRuns();
    await expect(other.page.getByText('No runs')).toBeVisible();
  });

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
