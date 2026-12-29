const { test, expect } = require('./runboard');

test.describe('AC-01 Add a case', () => {
  for (const priority of ['low', 'medium', 'high']) {
    test(`a case with priority ${priority} is added and kept`, async ({ board }) => {
      await board.submitCase('Login works', priority);
      await board.expectCases(['Login works']);
      await board.page.reload();
      await board.expectCases(['Login works']);
      await expect(board.caseRow('Login works').getByRole('cell', { name: priority, exact: true })).toBeVisible();
    });
  }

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

  test('a title with HTML in it is shown as typed', async ({ board }) => {
    const title = '<b>Bold</b> & "quoted"';
    await board.submitCase(title);
    await board.expectCases([title]);
  });

  test('every workspace has its own cases', async ({ board }) => {
    await board.addCases('Only here');
    const address = board.page.url();
    await board.page.goto(`/${board.workspace}-other`);
    await expect(board.page.getByText('No cases')).toBeVisible();
    await board.page.goto(address);
    await board.expectCases(['Only here']);
  });
});

test.describe('AC-02 Unique titles', () => {
  const DUPLICATE = 'A case with this title already exists';

  for (const title of ['Login', 'lOGIN', '  login  ']) {
    test(`adding "${title}" next to "Login" is refused`, async ({ board }) => {
      await board.addCases('Login');
      await board.submitCase(title);
      await expect(board.message).toHaveText(DUPLICATE);
      await board.page.reload();
      await board.expectCases(['Login']);
    });
  }

  test('renaming to a taken title is refused', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.rename('Logout', 'LOGIN');
    await expect(board.message).toHaveText(DUPLICATE);
    await board.page.reload();
    await board.expectCases(['Login', 'Logout']);
  });

  test('a case can be renamed, also to its own title in another letter case', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.rename('Login', 'Sign in');
    await board.expectCases(['Sign in', 'Logout']);
    await board.rename('Sign in', 'SIGN IN');
    await board.expectCases(['SIGN IN', 'Logout']);
    await board.page.reload();
    await board.expectCases(['SIGN IN', 'Logout']);
  });

  for (const [what, title, error] of [
    ['an empty title', '', 'Title is required'],
    ['81 characters', 'x'.repeat(81), 'Title is too long'],
  ]) {
    test(`renaming to ${what} is refused`, async ({ board }) => {
      await board.addCases('Login');
      await board.rename('Login', title);
      await expect(board.message).toHaveText(error);
      await board.page.reload();
      await board.expectCases(['Login']);
    });
  }

  test('the title of an archived case is free again', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.archive('Login');
    await board.submitCase('login');
    await board.expectCases(['login', 'Logout']);
  });
});

test.describe('AC-03 Search', () => {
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

  test('punctuation is searched literally', async ({ board }) => {
    await board.addCases('Export (v1.0)', 'Export v1x0');
    await board.search.fill('(V1.0');
    await board.expectCases(['Export (v1.0)']);
  });

  test('does not bring archived cases back', async ({ board }) => {
    await board.addCases('Login old', 'Login new');
    await board.archive('Login old');
    await board.search.fill('login');
    await board.expectCases(['Login new']);
  });
});

test.describe('AC-09 Archive', () => {
  test('an archived case is gone for good and cannot get into a new run', async ({ board }) => {
    await board.addCases('Keep', 'Drop');
    // Selected before it is archived: the selection must not smuggle it into the run.
    await board.pick('Drop').check();
    await board.archive('Drop');
    await board.expectCases(['Keep']);
    await board.startRun('After archive', ['Keep']);
    await expect(board.status('Keep')).toBeVisible();
    await expect(board.status('Drop')).toHaveCount(0);

    await board.openCases();
    await board.page.reload();
    await board.expectCases(['Keep']);
  });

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

  test('such a page cannot slip the case in together with an active one', async ({ board }) => {
    await board.addCases('Keep', 'Drop');
    const stale = await board.openTab();
    await stale.pick('Keep').check();
    await stale.pick('Drop').check();
    await stale.runName.fill('Mixed');
    await board.archive('Drop');

    // Refusing the run or starting it without the archived case are both fine.
    const answer = stale.page.waitForResponse((r) => r.request().method() === 'POST');
    await stale.startButton.click();
    await answer;
    const titles = (await board.data('runs')).flatMap((run) => run.items.map((item) => item.title));
    expect(titles).not.toContain('Drop');
  });

  test('a run that already has the case keeps it with its result', async ({ board }) => {
    await board.startRunWith('Before archive', ['Login']);
    await board.saveResult('Login', 'failed', 'broken');
    await board.openCases();
    await board.archive('Login');
    await board.openRun('Before archive');
    await board.expectStoredResult('Login', 'failed', 'broken');
  });
});
