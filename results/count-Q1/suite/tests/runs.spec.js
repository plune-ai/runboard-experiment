const { test, expect, percent } = require('./runboard');

test.describe('AC-04 Start a run', () => {
  test('opens with exactly the selected cases, all untested', async ({ board }) => {
    await board.addCases('One', 'Two', 'Three');
    await board.startRun('Smoke', ['One', 'Three']);

    await expect(board.state).toHaveText('In progress');
    await expect(board.page.getByLabel(/^Status of /)).toHaveCount(2);
    await expect(board.status('One')).toHaveValue('untested');
    await expect(board.status('Three')).toHaveValue('untested');
    await board.expectSummary({ untested: 2, passed: 0, failed: 0, blocked: 0 });

    await board.openRuns();
    await expect(board.runListRow('Smoke')).toContainText('In progress');
  });

  test('"Select all" takes the cases the search shows', async ({ board }) => {
    await board.addCases('Login one', 'Login two', 'Other');
    await board.search.fill('login');
    await board.selectAll.check();
    await board.startRun('Login only', []);
    await expect(board.page.getByLabel(/^Status of /)).toHaveCount(2);
    await expect(board.status('Other')).toHaveCount(0);
  });

  test('names of 1 and 60 characters are accepted', async ({ board }) => {
    await board.addCases('One');
    for (const name of ['a', 'n'.repeat(60)]) {
      await board.startRun(name, ['One']);
      await board.openCases();
    }
  });

  for (const [what, name, error] of [
    ['an empty name', '', 'Run name is required'],
    ['a name of spaces', '   ', 'Run name is required'],
    ['a name of 61 characters', 'n'.repeat(61), 'Run name is too long'],
  ]) {
    test(`${what} is refused`, async ({ board }) => {
      await board.addCases('One');
      await board.pick('One').check();
      await board.runName.fill(name);
      await board.startButton.click();
      await expect(board.message).toHaveText(error);
      await board.openRuns();
      await expect(board.page.getByText('No runs')).toBeVisible();
    });
  }

  test('a run without cases is refused', async ({ board }) => {
    await board.addCases('One');
    await board.runName.fill('Empty');
    await board.startButton.click();
    await expect(board.message).toHaveText('Select at least one case');
    await board.openRuns();
    await expect(board.page.getByText('No runs')).toBeVisible();
  });

  test('a double click starts one run', async ({ board }) => {
    await board.addCases('One');
    await board.pick('One').check();
    await board.runName.fill('Once');
    await board.startButton.dblclick();
    await expect(board.runHeading('Once')).toBeVisible();
    await board.page.waitForLoadState('networkidle');
    await board.openRuns();
    await expect(board.runListRow('Once')).toHaveCount(1);
  });
});

test.describe('AC-05 Results', () => {
  for (const status of ['passed', 'blocked']) {
    test(`"${status}" is saved without a note`, async ({ board }) => {
      await board.startRunWith('Run', ['One']);
      await board.saveResult('One', status);
      await board.expectStoredResult('One', status);
    });
  }

  test('"failed" is saved with its note', async ({ board }) => {
    await board.startRunWith('Run', ['One']);
    await board.saveResult('One', 'failed', 'Button <b>missing</b> & "dead"');
    await board.expectStoredResult('One', 'failed', 'Button <b>missing</b> & "dead"');
  });

  for (const [what, note] of [['no note', ''], ['a note of spaces', '   ']]) {
    test(`"failed" with ${what} is refused and the old result stays`, async ({ board }) => {
      await board.startRunWith('Run', ['One']);
      await board.saveResult('One', 'passed');
      await board.submitResult('One', 'failed', note);
      await expect(board.message).toHaveText('Add a note to a failed case');
      await board.expectStoredResult('One', 'passed');
      await board.expectSummary({ passed: 1, failed: 0 });
    });
  }

  test('removing the note of a failed case is refused', async ({ board }) => {
    await board.startRunWith('Run', ['One']);
    await board.saveResult('One', 'failed', 'broken');
    await board.submitResult('One', 'failed', '');
    await expect(board.message).toHaveText('Add a note to a failed case');
    await board.expectStoredResult('One', 'failed', 'broken');
  });

  test('saving one case neither stores nor loses what is typed for another', async ({ board }) => {
    await board.startRunWith('Run', ['One', 'Two']);
    await board.status('Two').selectOption('blocked');
    await board.note('Two').fill('draft');
    await board.saveResult('One', 'passed');
    await board.expectSummary({ passed: 1, blocked: 0, untested: 1 });
    await expect(board.status('Two')).toHaveValue('blocked');
    await expect(board.note('Two')).toHaveValue('draft');
    await board.expectStoredResult('Two', 'untested');
    await expect(board.status('One')).toHaveValue('passed');
  });

  test('a result saved meanwhile in another tab is not silently overwritten', async ({ board }) => {
    await board.startRunWith('Run', ['One']);
    const stale = await board.openTab();
    await expect(stale.status('One')).toHaveValue('untested');
    await board.saveResult('One', 'failed', 'seen first');

    await stale.submitResult('One', 'passed');
    await expect(stale.message).toContainText('Someone else changed this result');
    await board.expectStoredResult('One', 'failed', 'seen first');
  });
});

test.describe('AC-06 Progress, AC-07 Pass rate', () => {
  test('follow every saved result, on the run and in the list of runs', async ({ board }) => {
    const expectNumbers = async (numbers) => {
      await board.expectSummary(numbers);
      await board.openRuns();
      const cells = board.runListRow('Numbers').getByRole('cell');
      await expect(cells.nth(1)).toHaveText(new RegExp(`^${percent(numbers.progress)}$`));
      await expect(cells.nth(2)).toHaveText(new RegExp(`^${percent(numbers.passRate)}$`));
      await board.openRun('Numbers');
      await board.expectSummary(numbers);
    };

    await board.startRunWith('Numbers', ['A', 'B', 'C', 'D', 'E', 'F']);
    await expectNumbers({ progress: 0, passRate: 'n/a', passed: 0, failed: 0, blocked: 0, untested: 6 });
    await board.saveResult('A', 'blocked');
    await expectNumbers({ progress: 16.7, passRate: 0, passed: 0, failed: 0, blocked: 1, untested: 5 });
    await board.saveResult('B', 'passed');
    await expectNumbers({ progress: 33.3, passRate: 50, passed: 1, failed: 0, blocked: 1, untested: 4 });
    await board.saveResult('C', 'passed');
    await expectNumbers({ progress: 50, passRate: 66.7, passed: 2, failed: 0, blocked: 1, untested: 3 });
    await board.saveResult('D', 'failed', 'broken');
    await expectNumbers({ progress: 66.7, passRate: 50, passed: 2, failed: 1, blocked: 1, untested: 2 });
    await board.saveResult('E', 'failed', 'broken');
    await expectNumbers({ progress: 83.3, passRate: 40, passed: 2, failed: 2, blocked: 1, untested: 1 });
    await board.saveResult('F', 'failed', 'broken');
    await expectNumbers({ progress: 100, passRate: 33.3, passed: 2, failed: 3, blocked: 1, untested: 0 });
  });

  test('all passed is 100%', async ({ board }) => {
    await board.startRunWith('Run', ['A', 'B']);
    await board.saveResult('A', 'passed');
    await board.saveResult('B', 'passed');
    await board.expectSummary({ progress: 100, passRate: 100 });
  });

  test('putting the only result back to untested gives 0% and n/a again', async ({ board }) => {
    await board.startRunWith('Run', ['A', 'B']);
    await board.saveResult('A', 'passed');
    await board.expectSummary({ progress: 50, passRate: 100 });
    await board.saveResult('A', 'untested');
    await board.expectSummary({ progress: 0, passRate: 'n/a', passed: 0, untested: 2 });
  });
});

test.describe('AC-08 Finish', () => {
  const watchDialogs = (page, answer) => {
    const seen = [];
    page.on('dialog', async (dialog) => {
      seen.push(dialog.type());
      await dialog[answer]();
    });
    return seen;
  };

  test('with untested cases it asks first, and "Cancel" leaves the run open', async ({ board }) => {
    await board.startRunWith('Run', ['One', 'Two']);
    await board.saveResult('One', 'passed');
    const dialogs = watchDialogs(board.page, 'dismiss');
    await board.finishButton.click();
    await expect.poll(() => dialogs).toEqual(['confirm']);
    await board.page.reload();
    await expect(board.state).toHaveText('In progress');
    await board.saveResult('Two', 'passed');
  });

  test('with untested cases it finishes after "OK"', async ({ board }) => {
    await board.startRunWith('Run', ['One', 'Two']);
    await board.saveResult('One', 'passed');
    const dialogs = watchDialogs(board.page, 'accept');
    await board.finishButton.click();
    await expect(board.state).toHaveText('Finished');
    expect(dialogs).toEqual(['confirm']);
    await board.expectSummary({ progress: 50, passRate: 100, untested: 1 });
  });

  test('without untested cases it does not ask', async ({ board }) => {
    await board.startRunWith('Run', ['One', 'Two']);
    await board.saveResult('One', 'passed');
    await board.saveResult('Two', 'blocked');
    const dialogs = watchDialogs(board.page, 'accept');
    await board.finishButton.click();
    await expect(board.state).toHaveText('Finished');
    expect(dialogs).toEqual([]);
  });

  test('a finished run stays finished and is locked for the lead and the tester', async ({ board }) => {
    await board.startRunWith('Run', ['One', 'Two']);
    await board.saveResult('One', 'failed', 'broken');
    await board.finish();

    for (const person of ['anna', 'tom']) {
      await board.signInAs(person);
      await expect(board.state).toHaveText('Finished');
      for (const title of ['One', 'Two']) {
        await expect(board.status(title)).toBeDisabled();
        await expect(board.note(title)).toBeDisabled();
        await expect(board.saveButton(title)).toBeDisabled();
      }
      await expect(board.finishButton).toBeDisabled();
    }
    await expect(board.status('One')).toHaveValue('failed');
    await expect(board.note('One')).toHaveValue('broken');
    await board.openRuns();
    await expect(board.runListRow('Run')).toContainText('Finished');
  });

  test('a page opened before the finish cannot change results any more', async ({ board }) => {
    await board.startRunWith('Run', ['One']);
    await board.saveResult('One', 'passed');
    const stale = await board.openTab();
    await expect(stale.saveButton('One')).toBeEnabled();
    await board.finish();

    await stale.submitResult('One', 'failed', 'too late');
    await expect(stale.message).toHaveText('This run is finished');
    await board.expectStoredResult('One', 'passed');
    await board.expectSummary({ passed: 1, failed: 0 });
  });
});

test.describe('AC-10 Export', () => {
  const lines = (text) => text.replace(/^\uFEFF/, '').trimEnd().split(/\r?\n/);

  test('gives a CSV file with a header and one line per case', async ({ board }) => {
    await board.startRunWith('Run', ['Alpha', 'Beta', 'Gamma', 'Delta']);
    await board.saveResult('Alpha', 'passed');
    await board.saveResult('Beta', 'failed', 'Näme missing');
    await board.saveResult('Gamma', 'blocked', 'no access');
    const { fileName, text } = await board.exportCsv();
    expect(fileName).toMatch(/\.csv$/);
    const [header, ...rows] = lines(text);
    expect(header).toBe('Case,Status,Note');
    expect(rows.sort()).toEqual(['Alpha,passed,', 'Beta,failed,Näme missing', 'Delta,untested,', 'Gamma,blocked,no access']);
  });

  test('commas and quotes stay inside their column', async ({ board }) => {
    await board.startRunWith('Run', ['Save, then "close"']);
    await board.saveResult('Save, then "close"', 'failed', 'got "500", twice');
    const { text } = await board.exportCsv();
    expect(lines(text)).toEqual(['Case,Status,Note', '"Save, then ""close""",failed,"got ""500"", twice"']);
  });

  test('a note starting with "=" gets an apostrophe in front', async ({ board }) => {
    await board.startRunWith('Run', ['One']);
    await board.saveResult('One', 'failed', '=1+1');
    const { text } = await board.exportCsv();
    expect(lines(text)).toEqual(['Case,Status,Note', "One,failed,'=1+1"]);
  });

  test('a finished run can be exported', async ({ board }) => {
    await board.startRunWith('Run', ['One']);
    await board.saveResult('One', 'passed');
    await board.finish();
    const { text } = await board.exportCsv();
    expect(lines(text)).toEqual(['Case,Status,Note', 'One,passed,']);
  });
});

test.describe('AC-12 Time', () => {
  // The server counts the minutes, so a fake browser clock does not help: this test really waits a minute.
  test('moves by itself on an open page and stops at the finish', async ({ board }) => {
    test.setTimeout(120_000);
    await board.addCases('One');
    await board.startRun('Short', ['One']);
    await board.finish();
    await expect(board.time).toHaveText('Took 0 min');

    await board.openCases();
    const before = Date.now();
    await board.startRun('Long', ['One']);
    await expect(board.time).toHaveText('Running for 0 min');
    await board.note('One').fill('half-typed note');
    // No reload and no click from here on.
    await expect(board.time).toHaveText('Running for 1 min', { timeout: 80_000 });
    expect(Date.now() - before, 'a minute is counted only when it is over').toBeGreaterThanOrEqual(59_000);
    await expect(board.note('One'), 'the moving time must not wipe what is being typed').toHaveValue('half-typed note');

    await board.finish();
    await expect(board.time).toHaveText('Took 1 min');
    await board.openRun('Short');
    await expect(board.time).toHaveText('Took 0 min');
  });
});
