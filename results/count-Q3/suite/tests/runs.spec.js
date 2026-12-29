const {
  test, expect, button, enabledButton, alert, percent, runNameInput, allStatuses, statusOf, noteFor, runState,
  addCases, pick, startRun, fillResult, clickSave, saveResult, expectResult, expectSummary, finishRun,
  goToRuns, runRow,
} = require('./helpers');

async function expectNoRuns(page) {
  await goToRuns(page);
  await expect(page.getByRole('columnheader', { name: 'Pass rate' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(0);
}

test.describe('AC-04 start a run', () => {
  test('opens with exactly the selected cases, all untested', async ({ page }) => {
    await addCases(page, 'One', 'Two', 'Three');
    await startRun(page, 'Release 1', ['One', 'Three']);
    await expect(allStatuses(page)).toHaveCount(2);
    await expectResult(page, 'One', 'untested');
    await expectResult(page, 'Three', 'untested');
    await expect(runState(page)).toHaveText('In progress');
    await expectSummary(page, 0, 'n/a');
    await goToRuns(page);
    await expect(runRow(page, 'Release 1')).toContainText('In progress');
  });

  for (const length of [1, 60]) {
    test(`a name of ${length} character(s) is accepted, outer spaces do not count`, async ({ page }) => {
      await addCases(page, 'One');
      await pick(page, 'One').check();
      await runNameInput(page).fill(`  ${'r'.repeat(length)}  `);
      await button(page, 'Start run').click();
      await expect(page.getByRole('heading', { name: 'r'.repeat(length), exact: true })).toBeVisible();
    });
  }

  for (const [what, name, selected, message] of [
    ['no name', '', true, 'Run name is required'],
    ['a blank name', '   ', true, 'Run name is required'],
    ['a name of 61 characters', 'r'.repeat(61), true, 'Run name is too long'],
    ['no selected case', 'Run', false, 'Select at least one case'],
  ]) {
    test(`${what}: "${message}"`, async ({ page }) => {
      await addCases(page, 'One');
      if (selected) await pick(page, 'One').check();
      await runNameInput(page).fill(name);
      await button(page, 'Start run').click();
      await expect(alert(page)).toHaveText(message);
      await expectNoRuns(page);
    });
  }

  test('a double click starts one run only', async ({ page }) => {
    await addCases(page, 'One');
    await pick(page, 'One').check();
    await runNameInput(page).fill('Run');
    await button(page, 'Start run').dblclick();
    await expect(page.getByRole('heading', { name: 'Run', exact: true })).toBeVisible();
    await goToRuns(page);
    await expect(runRow(page, 'Run')).toHaveCount(1);
  });
});

test.describe('AC-05 results', () => {
  for (const status of ['passed', 'blocked']) {
    test(`"${status}" is stored without a note`, async ({ page }) => {
      await addCases(page, 'One', 'Two');
      await startRun(page, 'Run', ['One', 'Two']);
      await saveResult(page, 'One', status);
      await expectResult(page, 'Two', 'untested');
    });
  }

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

  test('a result can be corrected, also back to untested', async ({ page }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    await saveResult(page, 'One', 'failed', 'broken');
    await expectSummary(page, 100, 0);
    await saveResult(page, 'One', 'passed');
    await expectSummary(page, 100, 100);
    await saveResult(page, 'One', 'untested');
    await expectSummary(page, 0, 'n/a');
  });

  test('saving one row keeps what is typed in another row', async ({ page }) => {
    await addCases(page, 'One', 'Two');
    await startRun(page, 'Run', ['One', 'Two']);
    await fillResult(page, 'Two', 'failed', 'half-typed');
    await fillResult(page, 'One', 'passed');
    await clickSave(page, 'One');
    await expectSummary(page, 50, 100);
    await expectResult(page, 'Two', 'failed', 'half-typed');
  });

  test('a page with old data does not overwrite a newer result', async ({ page, openAs }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    const stale = await openAs('tom', page.url());
    await expectResult(stale, 'One', 'untested');
    await saveResult(page, 'One', 'failed', 'found by Anna');
    await fillResult(stale, 'One', 'passed');
    await clickSave(stale, 'One');
    await expect(alert(stale)).toHaveText(/Someone else changed this result/);
    await stale.reload();
    await expectResult(stale, 'One', 'failed', 'found by Anna');
  });
});

test.describe('AC-06, AC-07 progress and pass rate', () => {
  // [status, progress, pass rate] after each save; the three values are never equal by accident.
  const scenarios = {
    'three cases': [['passed', 33.3, 100], ['failed', 66.7, 50], ['passed', 100, 66.7]],
    'blocked counts as tested, not as passed': [['blocked', 33.3, 0], ['passed', 66.7, 50], ['blocked', 100, 33.3]],
    'seven cases': [
      ['passed', 14.3, 100], ['failed', 28.6, 50], ['blocked', 42.9, 33.3],
      ['passed', 57.1, 50], ['passed', 71.4, 60], ['passed', 85.7, 66.7],
    ],
  };
  const sizes = { 'seven cases': 7 };
  for (const [name, steps] of Object.entries(scenarios)) {
    test(`${name}: updated at once, after a reload and in the list`, async ({ page }) => {
      const titles = Array.from({ length: sizes[name] || 3 }, (_, i) => `Case ${i + 1}`);
      await addCases(page, ...titles);
      await startRun(page, 'Run', titles);
      await expectSummary(page, 0, 'n/a');
      for (const [i, [status, progress, passRate]] of steps.entries()) {
        await fillResult(page, titles[i], status, 'note');
        await clickSave(page, titles[i]);
        await expectSummary(page, progress, passRate);
      }
      const [, progress, passRate] = steps.at(-1);
      await page.reload();
      await expectSummary(page, progress, passRate);
      await goToRuns(page);
      const cells = runRow(page, 'Run').getByRole('cell');
      await expect(cells.nth(1)).toHaveText(new RegExp(`^${percent(progress)}$`));
      await expect(cells.nth(2)).toHaveText(new RegExp(`^${percent(passRate)}$`));
    });
  }

  test('the list reads "n/a" for a run without results', async ({ page }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    await goToRuns(page);
    await expect(runRow(page, 'Run').getByRole('cell').nth(1)).toHaveText(/^0(\.0)?%$/);
    await expect(runRow(page, 'Run').getByRole('cell').nth(2)).toHaveText('n/a');
  });
});

test.describe('AC-08 finish', () => {
  test('asks when untested cases remain; "cancel" leaves the run open', async ({ page }) => {
    await addCases(page, 'One', 'Two');
    await startRun(page, 'Run', ['One', 'Two']);
    await saveResult(page, 'One', 'passed');
    const types = [];
    page.once('dialog', dialog => { types.push(dialog.type()); return dialog.dismiss(); });
    await button(page, 'Finish run').click();
    await expect.poll(() => types).toEqual(['confirm']);
    await page.reload();
    await expect(runState(page)).toHaveText('In progress');
    await saveResult(page, 'Two', 'blocked'); // still editable
  });

  test('"OK" finishes the run and locks the results', async ({ page }) => {
    await addCases(page, 'One', 'Two');
    await startRun(page, 'Run', ['One', 'Two']);
    await saveResult(page, 'One', 'failed', 'broken');
    const types = [];
    page.once('dialog', dialog => { types.push(dialog.type()); return dialog.accept(); });
    await button(page, 'Finish run').click();
    await expect(runState(page)).toHaveText('Finished');
    expect(types).toEqual(['confirm']);

    for (const reload of [false, true]) {
      if (reload) await page.reload();
      await expect(runState(page)).toHaveText('Finished');
      await expectResult(page, 'One', 'failed', 'broken');
      await expect(statusOf(page, 'One')).toBeDisabled();
      await expect(noteFor(page, 'One')).toBeDisabled();
      await expect(enabledButton(page, 'Save')).toHaveCount(0);
      await expect(enabledButton(page, 'Finish run')).toHaveCount(0);
      await expectSummary(page, 50, 0);
    }
    await goToRuns(page);
    await expect(runRow(page, 'Run')).toContainText('Finished');
  });

  test('does not ask when every case has a result', async ({ page }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    await saveResult(page, 'One', 'blocked');
    const types = [];
    page.on('dialog', dialog => { types.push(dialog.type()); return dialog.accept(); });
    await button(page, 'Finish run').click();
    await expect(runState(page)).toHaveText('Finished');
    expect(types).toEqual([]);
  });

  test('a page opened before the finish cannot change a result', async ({ page, openAs }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    await saveResult(page, 'One', 'passed', 'fine');
    const stale = await openAs('tom', page.url());
    await expect(statusOf(stale, 'One')).toBeEnabled();
    await finishRun(page);

    await fillResult(stale, 'One', 'failed', 'too late');
    await clickSave(stale, 'One');
    await expect(alert(stale)).not.toHaveText('');
    await stale.reload();
    await expect(runState(stale)).toHaveText('Finished');
    await expectResult(stale, 'One', 'passed', 'fine');
    await expectSummary(stale, 100, 100);
  });
});
