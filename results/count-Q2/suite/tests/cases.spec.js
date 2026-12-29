const { randomUUID } = require('node:crypto');
const { test, expect, RunBoard } = require('./helpers');

const DUPLICATE = 'A case with this title already exists';

test.beforeEach(async ({ app }) => app.openCases());

test.describe('AC-01 add a case', () => {
  for (const priority of ['low', 'medium', 'high']) {
    test(`adds a case with priority ${priority}`, async ({ app, page }) => {
      await app.submitCase('Log in', priority);
      await expect(app.caseRow('Log in').getByRole('cell', { name: priority, exact: true })).toBeVisible();
      await page.reload();
      await expect(app.caseRow('Log in').getByRole('cell', { name: priority, exact: true })).toBeVisible();
    });
  }

  test('accepts titles of 1 and 80 characters', async ({ app }) => {
    await app.addCases('x', 'y'.repeat(80));
    await expect(app.caseTitles()).toHaveText(['x', 'y'.repeat(80)]);
  });

  test('does not count or keep spaces around the title', async ({ app }) => {
    await app.submitCase(`   ${'z'.repeat(80)}   `);
    await expect(app.caseTitles()).toHaveText(['z'.repeat(80)]);
    // The rename prompt offers the stored title: no spaces in it.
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

  test('the error goes away after a successful add', async ({ app }) => {
    await app.submitCase('');
    await expect(app.message).toHaveText('Title is required');
    await app.addCases('Log in');
    await expect(app.message).toHaveText('');
  });

  test('shows a title with markup as plain text', async ({ app, page }) => {
    const title = '<img src=x onerror="window.hacked=1"> & "quotes"';
    await app.submitCase(title);
    await expect(app.caseTitles()).toHaveText([title]);
    expect(await page.evaluate(() => window.hacked)).toBeUndefined();
  });
});

test.describe('AC-02 unique titles', () => {
  test('refuses to add a title that differs only in case or outer spaces', async ({ app, page }) => {
    await app.addCases('Log in', 'Ёлка');
    for (const title of ['Log in', 'LOG IN', '  log in ', 'ёЛКА']) {
      await page.reload(); // clears the previous message
      await expect(app.caseTitles()).toHaveCount(2);
      await app.submitCase(title);
      await expect(app.message).toHaveText(DUPLICATE);
    }
    await page.reload();
    await expect(app.caseTitles()).toHaveText(['Log in', 'Ёлка']);
  });

  test('refuses to rename to the title of another case', async ({ app, page }) => {
    await app.addCases('Log in', 'Log out');
    await app.rename('Log out', 'LOG IN');
    await expect(app.message).toHaveText(DUPLICATE);
    await page.reload();
    await expect(app.caseTitles()).toHaveText(['Log in', 'Log out']);
  });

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
  test('changes the title for good', async ({ app, page }) => {
    await app.addCases('Log in', 'Log out');
    await app.rename('Log in', 'Sign in');
    await expect(app.caseTitles()).toHaveText(['Sign in', 'Log out']);
    await page.reload();
    await expect(app.caseTitles()).toHaveText(['Sign in', 'Log out']);
  });

  test('a case may change the letter case of its own title', async ({ app }) => {
    await app.addCases('Log in');
    await app.rename('Log in', 'LOG IN');
    await expect(app.caseTitles()).toHaveText(['LOG IN']);
    await expect(app.message).toHaveText('');
  });

  test('cancel changes nothing', async ({ app, page }) => {
    await app.addCases('Log in');
    await app.rename('Log in', null);
    await page.reload();
    await expect(app.caseTitles()).toHaveText(['Log in']);
  });

  for (const [what, title, error] of [
    ['an empty title', ' ', 'Title is required'],
    ['81 characters', 'x'.repeat(81), 'Title is too long'],
  ]) {
    test(`refuses ${what}`, async ({ app, page }) => {
      await app.addCases('Log in');
      await app.rename('Log in', title);
      await expect(app.message).toHaveText(error);
      await page.reload();
      await expect(app.caseTitles()).toHaveText(['Log in']);
    });
  }
});

test.describe('AC-03 search', () => {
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

  test('does not find archived cases', async ({ app }) => {
    await app.addCases('Log in', 'Log out');
    await app.archive('Log in');
    await expect(app.caseTitles()).toHaveText(['Log out']);
    await app.search.fill('log');
    await expect(app.caseTitles()).toHaveText(['Log out']);
  });
});

test.describe('AC-09 archive', () => {
  test('an archived case leaves the list and stays away after a reload', async ({ app, page }) => {
    await app.addCases('Keep', 'Drop');
    await app.archive('Drop');
    await expect(app.caseTitles()).toHaveText(['Keep']);
    await page.reload();
    await expect(app.caseTitles()).toHaveText(['Keep']);
  });

  test('a case archived after it was selected does not get into the run', async ({ app }) => {
    await app.addCases('Keep', 'Drop');
    await app.pick('Drop').check();
    await app.archive('Drop');
    await expect(app.caseTitles()).toHaveText(['Keep']);
    await app.startRun('Smoke', ['Keep']);
    await expect(app.runTitles()).toHaveCount(1);
    await expect(app.status('Keep')).toBeVisible();
  });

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

test('workspaces do not share cases or runs', async ({ app, page }) => {
  await app.addCases('Log in');
  await app.startRun('Smoke', ['Log in']);
  const runUrl = page.url();

  const other = new RunBoard(await page.context().newPage(), `qa-${randomUUID()}`);
  await other.openCases();
  await expect(other.page.getByText('No cases')).toBeVisible();
  await other.openRuns();
  await expect(other.page.getByText('No runs')).toBeVisible();
  // Nor can a run be opened through a neighbour's address.
  await other.page.goto(runUrl.replace(app.workspace, other.workspace));
  await expect(other.message).not.toHaveText('');
  await expect(other.page.getByRole('heading', { name: 'Smoke' })).toHaveCount(0);
});
