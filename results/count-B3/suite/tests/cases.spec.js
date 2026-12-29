const { randomUUID } = require('node:crypto');
const { test, expect, Board } = require('./board');

const DUPLICATE = 'A case with this title already exists';

test.describe('AC-01 add a case', () => {
  for (const priority of ['low', 'medium', 'high']) {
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

  test('accepts titles of 1 and 80 characters', async ({ board }) => {
    await board.addCases('x', 'y'.repeat(80));
    await board.expectTitles(['x', 'y'.repeat(80)]);
  });

  test('rejects a title of 81 characters', async ({ board }) => {
    await board.submitCase('y'.repeat(81));
    await expect(board.alert).toHaveText('Title is too long');
    await board.page.reload();
    await expect(board.search).toBeVisible();
    await board.expectTitles([]);
  });

  test('does not count or keep leading and trailing spaces', async ({ board }) => {
    const title = 'z'.repeat(80);
    await board.submitCase(`   ${title}   `);
    await board.expectTitles([title]);
  });

  test('clears the error once a valid case is added', async ({ board }) => {
    await board.submitCase('');
    await expect(board.alert).toHaveText('Title is required');
    await board.submitCase('Valid');
    await expect(board.row('Valid')).toBeVisible();
    await expect(board.alert).toHaveText('');
  });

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

  test('ignores letter case beyond ASCII', async ({ board }) => {
    await board.addCases('Überprüfung');
    await board.submitCase('ÜBERPRÜFUNG');
    await expect(board.alert).toHaveText(DUPLICATE);
  });

  test('a title that merely contains another one is allowed', async ({ board }) => {
    await board.addCases('Login', 'Login page');
    await board.expectTitles(['Login', 'Login page']);
  });

  test('rejects renaming to the title of another case', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.rename('Logout', 'LOGIN');
    await expect(board.alert).toHaveText(DUPLICATE);
    await board.expectTitles(['Login', 'Logout']);
    await board.page.reload();
    await expect(board.row('Login')).toBeVisible();
    await board.expectTitles(['Login', 'Logout']);
  });

  test('a case can be renamed, also to its own title in another letter case', async ({ board }) => {
    await board.addCases('Login', 'Other');
    await board.rename('Login', 'LOGIN');
    await expect(board.row('LOGIN')).toBeVisible();
    await board.rename('LOGIN', '  Sign in ');
    await expect(board.row('Sign in')).toBeVisible();
    await expect(board.alert).toHaveText('');
    await board.page.reload();
    await expect(board.row('Sign in')).toBeVisible();
    await board.expectTitles(['Other', 'Sign in']);
    // The old title is free again.
    await board.addCases('Login');
  });

  for (const [title, message] of [['  ', 'Title is required'], ['y'.repeat(81), 'Title is too long']]) {
    test(`renaming is refused with "${message}"`, async ({ board }) => {
      await board.addCases('Login');
      await board.rename('Login', title);
      await expect(board.alert).toHaveText(message);
      await board.page.reload();
      await expect(board.row('Login')).toBeVisible();
    });
  }

  test('cancelling a rename changes nothing', async ({ board }) => {
    await board.addCases('Login');
    await board.rename('Login', null);
    await expect(board.alert).toHaveText('');
    await board.page.reload();
    await expect(board.row('Login')).toBeVisible();
  });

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

  test('treats special characters literally', async ({ board }) => {
    await board.addCases('Total (50%)', 'Total 50', 'a.c', 'abc');
    await board.search.fill('(50%');
    await board.expectTitles(['Total (50%)']);
    await board.search.fill('a.c');
    await board.expectTitles(['a.c']);
  });

  test('does not find archived cases', async ({ board }) => {
    await board.addCases('Login old', 'Login new');
    await board.archive('Login old');
    await board.search.fill('login');
    await board.expectTitles(['Login new']);
  });
});

test.describe('AC-09 archive', () => {
  test('an archived case disappears from the list for good', async ({ board }) => {
    await board.addCases('Keep', 'Drop');
    await board.archive('Drop');
    await board.expectTitles(['Keep']);
    await board.page.reload();
    await expect(board.row('Keep')).toBeVisible();
    await board.expectTitles(['Keep']);
  });

  test('a case selected before it was archived does not get into a new run', async ({ board }) => {
    await board.addCases('Keep', 'Drop');
    await board.pick('Drop').check();
    await board.archive('Drop');
    await board.startRun('Smoke', ['Keep']);
    await expect(board.statuses).toHaveCount(1);
    await expect(board.status('Keep')).toBeVisible();
  });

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
  test('a new workspace is empty and does not share cases or runs', async ({ board }) => {
    await board.addCases('Login');
    await board.startRun('Smoke', ['Login']);

    const other = new Board(await board.page.context().newPage(), 'qa-' + randomUUID());
    await other.open();
    await expect(other.page.getByRole('cell', { name: 'No cases' })).toBeVisible();
    await other.addCases('Login'); // the same title is free here
    await other.openRuns();
    await expect(other.page.getByRole('cell', { name: 'No runs' })).toBeVisible();

    await board.openRuns();
    await expect(board.runRow('Smoke')).toBeVisible();
  });
});
