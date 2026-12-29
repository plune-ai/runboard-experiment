const {
  test, expect, button, alert, caseRow, pick, runNameInput, searchInput, allStatuses, statusOf,
  submitCase, addCases, rename, expectCases, startRun, expectResult, saveResult, goToCases, goToRuns, runRow,
} = require('./helpers');

const DUPLICATE = 'A case with this title already exists';

test.describe('AC-01 add a case', () => {
  for (const priority of ['low', 'medium', 'high']) {
    test(`a case with priority ${priority} is added and stored`, async ({ page }) => {
      await submitCase(page, 'Login works', priority);
      await expect(caseRow(page, 'Login works')).toContainText(priority);
      await page.reload();
      await expectCases(page, ['Login works']);
      await expect(caseRow(page, 'Login works')).toContainText(priority);
    });
  }

  for (const [what, title] of [['1 character', 'x'], ['80 characters', 'x'.repeat(80)]]) {
    test(`a title of ${what} is accepted, outer spaces do not count`, async ({ page }) => {
      await submitCase(page, `  ${title}  `);
      await expectCases(page, [title]);
      // The stored title has no outer spaces: the trimmed one is a duplicate.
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

  test('the error disappears after a successful attempt', async ({ page }) => {
    await submitCase(page, '');
    await expect(alert(page)).toHaveText('Title is required');
    await addCases(page, 'Good');
    await expect(alert(page)).toHaveText('');
  });

  test('HTML in a title is shown as text', async ({ page }) => {
    const title = '<img src=x onerror="document.title=1"> & "quotes"';
    await addCases(page, title);
    await expect(page.locator('td img')).toHaveCount(0);
    await startRun(page, '<b>Run</b>', [title]);
    await expect(statusOf(page, title)).toBeVisible();
  });
});

test.describe('AC-02 unique titles', () => {
  test('a duplicate that differs only in case or outer spaces is refused', async ({ page }) => {
    await addCases(page, 'Login Works');
    await submitCase(page, ' lOGIN wORKS ');
    await expect(alert(page)).toHaveText(DUPLICATE);
    await page.reload();
    await expectCases(page, ['Login Works']);
  });

  test('letter case is ignored for non-English letters too', async ({ page }) => {
    await addCases(page, 'Größe Ж');
    await submitCase(page, 'GRÖßE ж');
    await expect(alert(page)).toHaveText(DUPLICATE);
    await expectCases(page, ['Größe Ж']);
  });

  test('renaming to a title in use is refused and changes nothing', async ({ page }) => {
    await addCases(page, 'First', 'Second');
    await rename(page, 'Second', 'FIRST');
    await expect(alert(page)).toHaveText(DUPLICATE);
    await page.reload();
    await expectCases(page, ['First', 'Second']);
  });

  test('a case can be renamed, also to its own title in another letter case', async ({ page }) => {
    await addCases(page, 'First', 'Second');
    await rename(page, 'Second', 'SECOND');
    await expect(caseRow(page, 'SECOND')).toHaveCount(1);
    await rename(page, 'SECOND', '  Third ');
    await expect(caseRow(page, 'Third')).toHaveCount(1);
    await page.reload();
    await expectCases(page, ['First', 'Third']);
  });

  for (const [title, message] of [['  ', 'Title is required'], ['x'.repeat(81), 'Title is too long']]) {
    test(`renaming follows the length rule: ${message}`, async ({ page }) => {
      await addCases(page, 'First');
      await rename(page, 'First', title);
      await expect(alert(page)).toHaveText(message);
      await page.reload();
      await expectCases(page, ['First']);
    });
  }

  test('the title of an archived case can be used again', async ({ page }) => {
    await addCases(page, 'Login', 'Other');
    await button(caseRow(page, 'Login'), 'Archive').click();
    await expectCases(page, ['Other']);
    await submitCase(page, 'login');
    await expectCases(page, ['login', 'Other']);
  });
});

test.describe('AC-03 search', () => {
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

  test('special characters are searched literally', async ({ page }) => {
    await addCases(page, 'Discount 100%', 'a.b (c)', 'axb');
    await searchInput(page).fill('.');
    await expectCases(page, ['a.b (c)']);
    await searchInput(page).fill('(');
    await expectCases(page, ['a.b (c)']);
    await searchInput(page).fill('%');
    await expectCases(page, ['Discount 100%']);
  });

  test('does not find archived cases', async ({ page }) => {
    await addCases(page, 'Login old', 'Login new');
    await button(caseRow(page, 'Login old'), 'Archive').click();
    await expectCases(page, ['Login new']);
    await searchInput(page).fill('login');
    await expectCases(page, ['Login new']);
  });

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
  test('an archived case leaves the list for good', async ({ page }) => {
    await addCases(page, 'Old', 'Current');
    await button(caseRow(page, 'Old'), 'Archive').click();
    await expectCases(page, ['Current']);
    await page.reload();
    await expectCases(page, ['Current']);
  });

  test('a case archived after it was selected does not get into the run', async ({ page }) => {
    await addCases(page, 'Old', 'Current');
    await pick(page, 'Old').check();
    await pick(page, 'Current').check();
    await button(caseRow(page, 'Old'), 'Archive').click();
    await expectCases(page, ['Current']);
    await startRun(page, 'Run', []);
    await expect(allStatuses(page)).toHaveCount(1);
    await expect(statusOf(page, 'Current')).toBeVisible();
  });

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

test('workspaces do not share cases or runs', async ({ page, openAs, workspace }) => {
  await addCases(page, 'Mine');
  await startRun(page, 'My run', ['Mine']);
  const other = await openAs('anna', `${workspace}-other`);
  await expectCases(other, []);
  await goToRuns(other);
  await expect(other.getByRole('columnheader', { name: 'Pass rate' })).toBeVisible();
  await expect(runRow(other, 'My run')).toHaveCount(0);
});
