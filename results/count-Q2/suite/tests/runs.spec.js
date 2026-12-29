const { test, expect, expectUnavailable } = require('./helpers');

test.describe('AC-04 start a run', () => {
  test.beforeEach(async ({ app }) => {
    await app.openCases();
    await app.addCases('One', 'Two', 'Three');
  });

  test('opens the new run with exactly the selected cases, all untested', async ({ app }) => {
    await app.startRun('Smoke', ['One', 'Three']);
    await expect(app.runTitles()).toHaveCount(2);
    await app.expectResult('One', 'untested');
    await app.expectResult('Three', 'untested');
    await expect(app.state).toHaveText('In progress');
    await app.expectSummary({ progress: 0, passRate: 'n/a', untested: 2 });
    await app.openRuns();
    await expect(app.runRow('Smoke')).toContainText('In progress');
  });

  test('"Select all" takes the cases found by the search, on top of those already selected', async ({ app }) => {
    await app.addCases('Four');
    await app.pick('One').check();
    await app.search.fill('t'); // Two, Three
    await expect(app.caseTitles()).toHaveText(['Two', 'Three']);
    await app.selectAll.check();
    await app.startRun('Smoke', []);
    await expect(app.runTitles()).toHaveCount(3);
    for (const title of ['One', 'Two', 'Three']) await expect(app.status(title)).toHaveValue('untested');
  });

  test('a case that was unselected again is not in the run', async ({ app }) => {
    await app.pick('One').check();
    await app.pick('Two').check();
    await app.pick('One').uncheck();
    await app.startRun('Smoke', []);
    await expect(app.runTitles()).toHaveCount(1);
    await expect(app.status('Two')).toBeVisible();
  });

  for (const [what, name, cases, error] of [
    ['an empty name', '', ['One'], 'Run name is required'],
    ['a name of spaces', '   ', ['One'], 'Run name is required'],
    ['a name of 61 characters', 'r'.repeat(61), ['One'], 'Run name is too long'],
    ['no selected case', 'Smoke', [], 'Select at least one case'],
  ]) {
    test(`refuses ${what}`, async ({ app, page }) => {
      for (const title of cases) await app.pick(title).check();
      await app.runName.fill(name);
      await app.startButton.click();
      await expect(app.message).toHaveText(error);
      await app.openRuns();
      await expect(page.getByText('No runs')).toBeVisible();
    });
  }

  for (const length of [1, 60]) {
    test(`accepts a name of ${length} character(s)`, async ({ app }) => {
      await app.startRun('r'.repeat(length), ['One']);
      await app.openRuns();
      await expect(app.runRow('r'.repeat(length))).toBeVisible();
    });
  }

  test('a double click on "Start run" starts one run', async ({ app, page }) => {
    await app.pick('One').check();
    await app.runName.fill('Smoke');
    await app.startButton.dblclick();
    await expect(page.getByRole('heading', { name: 'Smoke' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await app.openRuns();
    await expect(page.getByRole('link', { name: 'Smoke' })).toHaveCount(1);
  });
});

test.describe('saving results', () => {
  test('every status is saved with its note and can be changed', async ({ app }) => {
    await app.newRun(['One', 'Two']);
    await app.saveResult('One', 'passed', 'fine <b>&</b> "quick"');
    await app.saveResult('One', 'blocked', 'no access');
    await app.saveResult('One', 'failed', 'broken');
    await app.saveResult('One', 'untested');
    await app.expectResult('Two', 'untested');
  });

  test('saving one case keeps what is typed for another', async ({ app }) => {
    await app.newRun(['One', 'Two']);
    await app.status('Two').selectOption('failed');
    await app.note('Two').fill('still typing');
    await app.submitResult('One', 'passed');
    await app.expectSummary({ progress: 50, passRate: 100 });
    await app.expectResult('Two', 'failed', 'still typing');
  });

  test('two people on different cases both keep their results', async ({ app, page, colleague }) => {
    await app.newRun(['One', 'Two']);
    await colleague.page.goto(page.url());
    await app.submitResult('One', 'passed');
    await app.expectSummary({ progress: 50, passRate: 100 });
    await colleague.saveResult('Two', 'failed', 'broken');
    await page.reload();
    await app.expectResult('One', 'passed');
    await app.expectResult('Two', 'failed', 'broken');
  });

  test('an outdated page does not silently overwrite a colleague\'s result', async ({ app, page, colleague }) => {
    await app.newRun(['One']);
    await colleague.page.goto(page.url());
    await expect(colleague.status('One')).toHaveValue('untested');
    await app.saveResult('One', 'failed', 'broken');
    await colleague.submitResult('One', 'passed');
    await expect(colleague.message).toContainText('Someone else changed this result');
    await colleague.page.reload();
    await colleague.expectResult('One', 'failed', 'broken');
  });
});

test.describe('AC-05 failed needs a note', () => {
  const ERROR = 'Add a note to a failed case';

  for (const [what, note] of [['no note', ''], ['a note of spaces', '   ']]) {
    test(`"failed" with ${what} is not saved`, async ({ app, page }) => {
      await app.newRun(['One']);
      await app.submitResult('One', 'failed', note);
      await expect(app.message).toHaveText(ERROR);
      await page.reload();
      await app.expectResult('One', 'untested');
      await app.expectSummary({ progress: 0, passRate: 'n/a', failed: 0, untested: 1 });
    });
  }

  test('the note of a failed case cannot be removed', async ({ app, page }) => {
    await app.newRun(['One']);
    await app.saveResult('One', 'failed', 'broken');
    await app.submitResult('One', 'failed', '');
    await expect(app.message).toHaveText(ERROR);
    await page.reload();
    await app.expectResult('One', 'failed', 'broken');
  });

  test('passed and blocked need no note', async ({ app }) => {
    await app.newRun(['One', 'Two']);
    await app.saveResult('One', 'passed');
    await app.saveResult('Two', 'blocked');
  });
});

test.describe('AC-06, AC-07 progress and pass rate', () => {
  test('are recalculated after every save, on the run and in the list', async ({ app, page }) => {
    await app.newRun(['A', 'B', 'C', 'D', 'E', 'F']);
    await app.expectSummary({ progress: 0, passRate: 'n/a', passed: 0, failed: 0, blocked: 0, untested: 6 });

    // [case, status, note, progress, pass rate]; checked without a reload.
    for (const [title, status, note, progress, passRate] of [
      ['A', 'blocked', '', 16.7, 0], //        1/6, 0/1: zero, not "n/a"
      ['B', 'passed', '', 33.3, 50], //        2/6, 1/2
      ['C', 'passed', '', 50, 66.7], //        3/6, 2/3: blocked counts as a result
      ['D', 'failed', 'broken', 66.7, 50], //  4/6, 2/4
      ['E', 'passed', '', 83.3, 60], //        5/6, 3/5
      ['F', 'failed', 'broken', 100, 50], //   6/6, 3/6
    ]) {
      await app.submitResult(title, status, note);
      await app.expectSummary({ progress, passRate });
    }
    const bar = await page.locator('.bar').boundingBox();
    expect((await page.locator('.bar > *').boundingBox()).width).toBeCloseTo(bar.width, 0);
    const final = { progress: 100, passRate: 50, passed: 3, failed: 2, blocked: 1, untested: 0 };
    await app.expectSummary(final);
    await page.reload();
    await app.expectSummary(final);

    // Back to "untested" is no result any more: 5/6, 2/5.
    await app.submitResult('E', 'untested');
    await app.expectSummary({ progress: 83.3, passRate: 40, passed: 2, untested: 1 });
    await app.openRuns();
    await expect(app.runRow('Smoke')).toContainText('83.3%');
    await expect(app.runRow('Smoke')).toContainText(/40(\.0)?%/);
  });

  test('2 of 3 passed is 66.7%, all passed is 100%', async ({ app }) => {
    await app.newRun(['A', 'B', 'C']);
    await app.saveResult('A', 'passed');
    await app.saveResult('B', 'passed');
    await app.expectSummary({ progress: 66.7, passRate: 100 });
    await app.saveResult('C', 'failed', 'broken');
    await app.expectSummary({ progress: 100, passRate: 66.7 });
  });

  test('the list shows "n/a" for a run without results', async ({ app }) => {
    await app.newRun(['A']);
    await app.openRuns();
    await expect(app.runRow('Smoke')).toContainText('n/a');
  });

  test('runs do not affect each other', async ({ app }) => {
    await app.newRun(['A', 'B'], 'First');
    await app.saveResult('A', 'passed');
    await app.openCases();
    await app.startRun('Second', ['A', 'B']);
    await app.expectResult('A', 'untested');
    await app.openRuns();
    await expect(app.runRow('First')).toContainText('50%');
    await expect(app.runRow('Second')).toContainText('n/a');
  });
});

test.describe('AC-08 finish', () => {
  test('asks when untested cases remain; "no" leaves the run open', async ({ app, page }) => {
    await app.newRun(['One', 'Two']);
    await app.saveResult('One', 'passed');
    const dialog = page.waitForEvent('dialog');
    const click = app.finishButton.click();
    const question = await dialog;
    expect(question.type()).toBe('confirm');
    await question.dismiss();
    await click;
    await page.reload();
    await expect(app.state).toHaveText('In progress');
    await app.saveResult('Two', 'passed'); // still editable
  });

  test('after "yes" the run is finished and its results are locked', async ({ app, page }) => {
    await app.newRun(['One', 'Two']);
    await app.saveResult('One', 'failed', 'broken');
    await app.finish();
    await expect(app.state).toHaveText('Finished');
    // Both right after finishing and when the run is opened later.
    for (const again of [false, true]) {
      if (again) await page.reload();
      await expect(app.state).toHaveText('Finished');
      await app.expectResult('One', 'failed', 'broken');
      await app.expectResult('Two', 'untested');
      await app.expectSummary({ progress: 50, passRate: 0 });
      for (const title of ['One', 'Two']) await expectUnavailable(app.saveButton(title));
      await expectUnavailable(app.finishButton);
    }
    await app.openRuns();
    await expect(app.runRow('Smoke')).toContainText('Finished');
  });

  test('does not ask when every case has a result', async ({ app, page }) => {
    await app.newRun(['One']);
    await app.saveResult('One', 'blocked');
    let asked = false;
    page.on('dialog', (d) => { asked = true; return d.accept(); });
    await app.finishButton.click();
    await expect(app.state).toHaveText('Finished');
    expect(asked).toBe(false);
  });

  test('a page opened before the finish cannot change a result', async ({ app, page, colleague }) => {
    await app.newRun(['One', 'Two']);
    await app.saveResult('One', 'passed');
    await colleague.page.goto(page.url());
    await colleague.expectResult('One', 'passed');
    await app.finish();
    await expect(app.state).toHaveText('Finished');

    for (const [title, status] of [['One', 'blocked'], ['Two', 'passed']]) {
      const answer = await colleague.sent(() => colleague.submitResult(title, status));
      expect(answer.ok(), 'the server must refuse').toBe(false);
      await expect(colleague.message).not.toHaveText('');
    }
    await page.reload();
    await app.expectResult('One', 'passed');
    await app.expectResult('Two', 'untested');
  });
});

test.describe('AC-10 export', () => {
  test('downloads a CSV with one line per case', async ({ app }) => {
    const titles = ['Plain', 'Comma, "quote"', 'Ёлка', 'Formula', 'Not run'];
    await app.newRun(titles);
    await app.saveResult('Plain', 'passed');
    await app.saveResult('Comma, "quote"', 'failed', 'said "no", twice');
    await app.saveResult('Ёлка', 'blocked', 'нет доступа');
    await app.saveResult('Formula', 'failed', '=1+1');
    const csv = await app.exportCsv();
    expect(csv.fileName).toMatch(/\.csv$/);
    expect(csv.firstLine).toBe('Case,Status,Note');
    expect(csv.rows).toEqual([
      ['Plain', 'passed', ''],
      ['Comma, "quote"', 'failed', 'said "no", twice'],
      ['Ёлка', 'blocked', 'нет доступа'],
      ['Formula', 'failed', "'=1+1"], // the apostrophe is intended
      ['Not run', 'untested', ''],
    ]);
  });

  test('works for a finished run', async ({ app }) => {
    await app.newRun(['One']);
    await app.saveResult('One', 'passed', 'ok');
    await app.finish();
    await expect(app.state).toHaveText('Finished');
    expect((await app.exportCsv()).rows).toEqual([['One', 'passed', 'ok']]);
  });
});

test('AC-12 the time moves on an open page and stops at the finish', async ({ app, page, secondTab }) => {
  test.setTimeout(120_000); // the server counts the time, so a real minute has to pass
  const before = Date.now();
  await app.newRun(['One'], 'Long');
  await expect(app.time).toHaveText('Running for 0 min');

  // A second run is finished at once: its time must not grow with the clock.
  await secondTab.openCases();
  await secondTab.startRun('Short', ['One']);
  await secondTab.finish();
  await expect(secondTab.time).toHaveText('Took 0 min');

  await page.evaluate(() => { window.sameDocument = true; });
  await expect(app.time).toHaveText('Running for 1 min', { timeout: 80_000 });
  expect(Date.now() - before, 'only whole minutes count').toBeGreaterThanOrEqual(60_000);
  expect(await page.evaluate(() => window.sameDocument), 'no reload').toBe(true);

  await app.finish();
  await expect(app.time).toHaveText('Took 1 min');
  // More than a minute has passed since "Short" was started, if we wait out the gap between the runs.
  await expect(async () => {
    await secondTab.page.reload();
    await expect(secondTab.state).toHaveText('Finished', { timeout: 1_000 });
    expect(Date.now() - before).toBeGreaterThan(70_000);
  }).toPass({ timeout: 20_000 });
  await expect(secondTab.time).toHaveText('Took 0 min');
});
