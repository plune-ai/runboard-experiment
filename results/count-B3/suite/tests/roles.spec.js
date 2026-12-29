const { test, expect, ANNA, TOM, VERA } = require('./board');

test.beforeEach(async ({ board }) => {
  await board.addCases('Login', 'Logout');
  await board.startRun('Smoke', ['Login', 'Logout']);
});

async function expectCasesReadOnly(board) {
  await board.openCases();
  await expect(board.row('Login')).toBeVisible();
  await expect(board.addButton).toBeHidden();
  await expect(board.startButton).toBeHidden();
  await expect(board.renameButtons).toHaveCount(0);
  await expect(board.archiveButtons).toHaveCount(0);
}

test.describe('AC-11 roles', () => {
  test('offers three people and starts with Anna', async ({ board }) => {
    await expect(board.user.locator('option')).toHaveText([ANNA, TOM, VERA]);
    await expect(board.user.locator('option:checked')).toHaveText(ANNA);
  });

  test('Tom can save results but nothing else', async ({ board }) => {
    await board.signInAs(TOM);
    await board.saveResult('Login', 'failed', 'Seen by Tom');
    await expect(board.finishButton).toBeDisabled();
    await board.page.reload();
    await expect(board.note('Login')).toHaveValue('Seen by Tom');
    await expectCasesReadOnly(board);
  });

  test('Vera can look but not change anything', async ({ board }) => {
    await board.saveResult('Login', 'passed');
    await board.signInAs(VERA);
    await expect(board.status('Login')).toHaveValue('passed');
    for (const title of ['Login', 'Logout']) {
      await expect(board.status(title)).toBeDisabled();
      await expect(board.note(title)).toBeDisabled();
      await expect(board.resultRow(title).getByRole('button', { name: 'Save' })).toBeDisabled();
    }
    await expect(board.finishButton).toBeDisabled();
    await expectCasesReadOnly(board);
    await board.search.fill('logout');
    await board.expectTitles(['Logout']);
    await board.openRuns();
    await expect(board.runRow('Smoke')).toBeVisible();
  });

  test('switching person takes effect on the open page', async ({ board }) => {
    await board.user.selectOption({ label: VERA });
    await expect(board.status('Login')).toBeDisabled();
    await board.user.selectOption({ label: TOM });
    await expect(board.status('Login')).toBeEnabled();
    await expect(board.finishButton).toBeDisabled();
    await board.user.selectOption({ label: ANNA });
    await expect(board.finishButton).toBeEnabled();
  });

  // The controls are only hidden in the page; these tests check that the app itself refuses.
  // A tab still showing Anna's controls is used after the person was switched in another tab.
  for (const person of [TOM, VERA]) {
    test(`${person} is refused even through controls left over from Anna`, async ({ board }) => {
      const run = await board.secondTab();
      await run.expectRunOpen('Smoke');
      await board.openCases();
      await board.pick('Login').check();
      const switcher = await board.secondTab();
      await switcher.signInAs(person);

      const refused = async (tab, action) => {
        // A fresh message must appear for each action, so forget the previous one first.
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
