const { test, expect, expectUnavailable, ANNA, TOM, VERA } = require('./helpers');

// AC-11. "What must never break": checked twice, in what the page offers and in what the server accepts.

test.describe('AC-11 what the page offers', () => {
  for (const person of [TOM, VERA]) {
    test(`${person} cannot manage cases or start runs`, async ({ app }) => {
      await app.openCases();
      await app.addCases('One');
      await app.signInAs(person);
      await expect(app.caseRow('One')).toBeVisible();
      const expectReadOnly = async () => {
        for (const control of [
          app.addButton,
          app.startButton,
          app.page.getByRole('button', { name: 'Rename' }),
          app.page.getByRole('button', { name: 'Archive' }),
        ]) await expectUnavailable(control);
      };
      await expectReadOnly();
      await app.search.fill('on'); // the list is drawn again
      await expect(app.caseTitles()).toHaveText(['One']);
      await expectReadOnly();
    });
  }

  test('Tom saves results but cannot finish', async ({ app }) => {
    await app.newRun(['One', 'Two']);
    await app.signInAs(TOM);
    await app.saveResult('One', 'passed');
    await app.saveResult('Two', 'failed', 'broken');
    await expectUnavailable(app.finishButton);
  });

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

  test('switching the person changes the open page at once', async ({ app }) => {
    await app.newRun(['One']);
    await expect(app.finishButton).toBeEnabled();
    await app.user.selectOption({ label: VERA });
    await expect(app.saveButton('One')).toBeDisabled();
    await expect(app.finishButton).toBeDisabled();
    await app.user.selectOption({ label: TOM });
    await expect(app.saveButton('One')).toBeEnabled();
    await expect(app.finishButton).toBeDisabled();
    await app.user.selectOption({ label: ANNA });
    await expect(app.finishButton).toBeEnabled();
  });
});

test.describe('AC-11 what the server accepts', () => {
  // The page was opened by Anna and still has all her buttons; then the person is switched in another
  // tab. The click sends a genuine request in the name of Tom or Vera, and the server must refuse it.
  const caseActions = {
    'add a case': (app) => app.submitCase('Two'),
    'rename a case': (app) => app.rename('One', 'Renamed'),
    'archive a case': (app) => app.archive('One'),
    'start a run': (app) => app.startButton.click(),
  };
  const runActions = {
    'finish a run': (app) => app.finish(),
    'save a result': (app) => app.submitResult('One', 'passed'),
  };

  async function refused(app, secondTab, person, action) {
    await secondTab.openCases();
    await secondTab.signInAs(person);
    const answer = await app.sent(() => action(app));
    expect(answer.status(), 'the server must refuse').toBe(403);
    await expect(app.message).not.toHaveText('');
    await secondTab.signInAs(ANNA);
  }

  for (const person of [TOM, VERA]) {
    for (const [name, action] of Object.entries(caseActions)) {
      test(`${person} cannot ${name}`, async ({ app, page, secondTab }) => {
        await app.openCases();
        await app.addCases('One');
        await app.pick('One').check();
        await app.runName.fill('Smoke');
        await refused(app, secondTab, person, action);
        await app.openCases();
        await page.reload();
        await expect(app.caseTitles()).toHaveText(['One']);
        await app.openRuns();
        await expect(page.getByText('No runs')).toBeVisible();
      });
    }

    for (const [name, action] of Object.entries(runActions)) {
      if (person === TOM && name === 'save a result') continue; // Tom may: see above
      test(`${person} cannot ${name}`, async ({ app, page, secondTab }) => {
        await app.newRun(['One']);
        await refused(app, secondTab, person, action);
        await page.reload();
        await expect(app.state).toHaveText('In progress');
        await app.expectResult('One', 'untested');
      });
    }
  }
});
