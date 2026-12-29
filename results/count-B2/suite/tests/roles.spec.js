const { test, expect, parseCsv, ANNA, TOM, VERA } = require('./helpers');

async function expectNoCaseManagement(board) {
  await expect(board.row('A one')).toBeVisible();
  await expect(board.addButton).toBeHidden();
  await expect(board.startButton).toBeHidden();
  await expect(board.page.getByRole('button', { name: 'Rename' })).toHaveCount(0);
  await expect(board.page.getByRole('button', { name: 'Archive' })).toHaveCount(0);
}

test.describe('AC-11 roles', () => {
  test('there are three people, and the choice is remembered', async ({ board, page }) => {
    const who = page.getByLabel('Signed in as');
    await expect(who.locator('option')).toHaveText([ANNA, TOM, VERA]);
    await expect(who.locator('option:checked')).toHaveText(ANNA);
    await board.signInAs(VERA);
    await page.reload();
    await expect(who.locator('option:checked')).toHaveText(VERA);
  });

  test('Tom saves results and does nothing else', async ({ board }) => {
    await board.seedRun('Shared', ['A one', 'B two']);
    await board.signInAs(TOM);
    await expect(board.finishButton).toBeDisabled();
    await board.saveResult('A one', 'failed', 'by Tom');
    await board.expectStored('A one', 'failed', 'by Tom');
    await expect(board.finishButton).toBeDisabled();
    await board.openCases();
    await expectNoCaseManagement(board);
  });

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

  // A tab drawn for Anna still has all her buttons after somebody else signs in
  // in another tab, so these show whether the server checks the role itself.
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

      test(`${person} cannot finish a run`, async ({ board, page }) => {
        await board.seedRun('Shared', ['A one']);
        const other = await board.secondTab();
        await other.signInAs(person);
        await expect(other.addButton).toBeHidden();

        page.once('dialog', (d) => d.accept());
        await board.finishButton.click();
        await expect(board.alert).toHaveText(DENIED);
        await page.reload();
        await board.expectInProgress();
      });
    }

    test('Vera cannot save a result', async ({ board }) => {
      await board.seedRun('Shared', ['A one']);
      const other = await board.secondTab();
      await other.signInAs(VERA);
      await expect(other.addButton).toBeHidden();

      await board.submitResult('A one', 'passed');
      await expect(board.alert).toHaveText(DENIED);
      await board.expectStored('A one', 'untested');
    });
  });
});
