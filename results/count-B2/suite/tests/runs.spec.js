const { test, expect, parseCsv } = require('./helpers');

test.describe('AC-04 start a run', () => {
  test('opens with exactly the selected cases, all untested', async ({ board, page }) => {
    await board.addCases('A one', 'B two', 'C three');
    await board.startRun('Smoke', ['A one', 'C three']);
    await expect(board.runTitles).toHaveText(['A one', 'C three']);
    for (const title of ['A one', 'C three']) {
      await expect(board.status(title)).toHaveValue('untested');
      await expect(board.note(title)).toHaveValue('');
    }
    await board.expectInProgress();
    await page.reload();
    await board.expectRunOpen('Smoke');
    await expect(board.runTitles).toHaveText(['A one', 'C three']);
  });

  for (const [what, name] of [['empty', ''], ['blank', '   ']]) {
    test(`${what} name is refused`, async ({ board, page }) => {
      await board.addCases('A one');
      await board.pick('A one').check();
      await board.runName.fill(name);
      await board.startButton.click();
      await expect(board.alert).toHaveText('Run name is required');
      await board.openRuns();
      await expect(page.getByText('No runs')).toBeVisible();
    });
  }

  test('no selected case is refused', async ({ board, page }) => {
    await board.addCases('A one');
    await board.pick('A one').check();
    await board.pick('A one').uncheck();
    await board.runName.fill('Smoke');
    await board.startButton.click();
    await expect(board.alert).toHaveText('Select at least one case');
    await board.openRuns();
    await expect(page.getByText('No runs')).toBeVisible();
  });

  test('a name of 60 characters fits, 61 does not', async ({ board, page }) => {
    await board.addCases('A one');
    await board.pick('A one').check();
    await board.runName.fill('n'.repeat(61));
    await board.startButton.click();
    // The criteria give no wording for this case, only that it is refused.
    await expect(board.alert).not.toBeEmpty();
    await board.openRuns();
    await expect(page.getByText('No runs')).toBeVisible();
    await board.openCases();
    await board.startRun('n'.repeat(60), ['A one']);
  });

  test('a double click starts one run', async ({ board, page }) => {
    await board.addCases('A one');
    await board.pick('A one').check();
    await board.runName.fill('Once');
    await board.startButton.dblclick();
    await board.expectRunOpen('Once');
    await board.openRuns();
    await expect(page.getByRole('link', { name: 'Once', exact: true })).toHaveCount(1);
  });

  test('the same case can be in two runs with separate results', async ({ board }) => {
    await board.seedRun('First', ['A one']);
    await board.saveResult('A one', 'passed');
    await board.openCases();
    await board.startRun('Second', ['A one']);
    await expect(board.status('A one')).toHaveValue('untested');
    await board.saveResult('A one', 'blocked');
    await board.openRun('First');
    await expect(board.status('A one')).toHaveValue('passed');
  });
});

test.describe('AC-05 results', () => {
  for (const [what, note] of [['no', ''], ['a blank', '   ']]) {
    test(`"failed" with ${what} note is not saved`, async ({ board }) => {
      await board.seedRun('Smoke', ['A one']);
      await board.submitResult('A one', 'failed', note);
      await expect(board.alert).toHaveText('Add a note to a failed case');
      await board.expectStored('A one', 'untested');
    });
  }

  test('a refused "failed" keeps the earlier result', async ({ board }) => {
    await board.seedRun('Smoke', ['A one']);
    await board.saveResult('A one', 'passed', 'ok');
    await board.submitResult('A one', 'failed', '');
    await expect(board.alert).toHaveText('Add a note to a failed case');
    await board.expectStored('A one', 'passed', 'ok');
  });

  test('"failed" with a note is saved', async ({ board }) => {
    await board.seedRun('Smoke', ['A one']);
    await board.saveResult('A one', 'failed', 'Button "OK" <b>dead</b>');
    await board.expectStored('A one', 'failed', 'Button "OK" <b>dead</b>');
  });

  for (const status of ['passed', 'blocked']) {
    test(`"${status}" needs no note`, async ({ board }) => {
      await board.seedRun('Smoke', ['A one', 'B two']);
      await board.saveResult('A one', status);
      await board.expectStored('A one', status);
      await expect(board.status('B two')).toHaveValue('untested');
    });
  }

  test('saving one row keeps what is typed in another', async ({ board }) => {
    await board.seedRun('Smoke', ['A one', 'B two']);
    await board.status('B two').selectOption('failed');
    await board.note('B two').fill('half-written');
    await board.saveResult('A one', 'passed');
    await expect(board.status('B two')).toHaveValue('failed');
    await expect(board.note('B two')).toHaveValue('half-written');
  });

  test('a stale tab does not silently overwrite a newer result', async ({ board }) => {
    await board.seedRun('Smoke', ['A one']);
    const other = await board.secondTab();
    await other.openRun('Smoke');
    await other.saveResult('A one', 'failed', 'found a bug');

    await board.submitResult('A one', 'passed', '');
    await expect(board.alert).not.toBeEmpty();
    await board.expectStored('A one', 'failed', 'found a bug');
  });
});

test.describe('AC-06 and AC-07 progress and pass rate', () => {
  test('follow every saved result', async ({ board, page }) => {
    await board.seedRun('Math', ['A one', 'B two', 'C three', 'D four']);
    await board.expectSummary({ progress: /0%/, passRate: /n\/a/ });

    await board.saveResult('A one', 'blocked');
    await board.expectSummary({ progress: /25%/, passRate: /0%/ });
    await board.saveResult('B two', 'passed');
    await board.expectSummary({ progress: /50%/, passRate: /50%/ });
    await board.saveResult('C three', 'failed', 'broken');
    // Rounding is not specified: 33% and 33.3% are both fine.
    await board.expectSummary({ progress: /75%/, passRate: /33(\.\d+)?%/ });
    await board.saveResult('D four', 'passed');
    await board.expectSummary({ progress: /100%/, passRate: /50%/ });

    await page.reload();
    await board.expectSummary({ progress: /100%/, passRate: /50%/ });
    await expect(board.main).toContainText(/Passed 2 .*Failed 1 .*Blocked 1 .*Untested 0/);
  });

  test('a result set back to untested no longer counts', async ({ board }) => {
    await board.seedRun('Math', ['A one', 'B two']);
    await board.saveResult('A one', 'passed');
    await board.expectSummary({ progress: /50%/, passRate: /100%/ });
    await board.saveResult('A one', 'untested');
    await board.expectSummary({ progress: /0%/, passRate: /n\/a/ });
  });

  test('unsaved changes do not count', async ({ board }) => {
    await board.seedRun('Math', ['A one', 'B two']);
    await board.status('B two').selectOption('passed');
    await board.saveResult('A one', 'blocked');
    await board.expectSummary({ progress: /50%/, passRate: /0%/ });
  });

  test('the bar is as long as the progress', async ({ board, page }) => {
    await board.seedRun('Math', ['A one', 'B two', 'C three', 'D four']);
    await board.saveResult('A one', 'passed');
    await board.expectSummary({ progress: /25%/, passRate: /100%/ });
    const share = await page.locator('.bar').evaluate(
      (bar) => bar.firstElementChild.getBoundingClientRect().width / bar.getBoundingClientRect().width,
    );
    expect(share).toBeCloseTo(0.25, 1);
  });

  test('the list of runs shows the figures of each run', async ({ board }) => {
    await board.seedRun('Started', ['A one', 'B two']);
    await board.saveResult('A one', 'passed');
    await board.openCases();
    await board.startRun('Fresh', ['A one']);
    await board.openCases();
    await board.startRun('Done', ['A one', 'B two']);
    await board.saveResult('A one', 'blocked');
    await board.saveResult('B two', 'blocked');
    await board.finish();

    await board.openRuns();
    const cells = (name) => board.row(name).getByRole('cell');
    await expect(cells('Started')).toHaveText(['Started', '50%', '100%', 'In progress']);
    await expect(cells('Fresh')).toHaveText(['Fresh', '0%', 'n/a', 'In progress']);
    await expect(cells('Done')).toHaveText(['Done', '100%', '0%', 'Finished']);
  });
});

test.describe('AC-08 finish', () => {
  test('asks when untested cases remain; declining keeps the run open', async ({ board, page }) => {
    await board.seedRun('Release', ['A one', 'B two']);
    await board.saveResult('A one', 'passed');
    let asked = 0;
    page.once('dialog', async (d) => {
      asked++;
      expect(d.type()).toBe('confirm');
      await d.dismiss();
    });
    await board.finishButton.click();
    expect(asked).toBe(1);
    await page.reload();
    await board.expectInProgress();
    await board.saveResult('B two', 'passed');
  });

  test('accepting finishes the run and locks the results', async ({ board, page }) => {
    await board.seedRun('Release', ['A one', 'B two']);
    await board.saveResult('A one', 'passed', 'ok');
    let asked = 0;
    page.once('dialog', (d) => (asked++, d.accept()));
    await board.finishButton.click();
    await board.expectFinished();
    expect(asked).toBe(1);

    await page.reload();
    await board.expectFinished();
    for (const title of ['A one', 'B two']) {
      await expect(board.status(title)).toBeDisabled();
      await expect(board.note(title)).toBeDisabled();
      await expect(board.saveButton(title)).toBeDisabled();
    }
    await expect(board.finishButton).toBeDisabled();
    await expect(board.status('A one')).toHaveValue('passed');
    await expect(board.note('A one')).toHaveValue('ok');
    await expect(board.status('B two')).toHaveValue('untested');
  });

  test('does not ask when every case has a result', async ({ board, page }) => {
    await board.seedRun('Release', ['A one', 'B two']);
    await board.saveResult('A one', 'blocked');
    await board.saveResult('B two', 'failed', 'broken');
    let asked = 0;
    page.on('dialog', (d) => (asked++, d.accept()));
    await board.finishButton.click();
    await board.expectFinished();
    expect(asked).toBe(0);
  });

  test('a tab opened before finishing cannot change results either', async ({ board }) => {
    await board.seedRun('Release', ['A one']);
    const other = await board.secondTab();
    await other.openRun('Release');
    await other.finish();

    await board.submitResult('A one', 'passed');
    await expect(board.alert).not.toBeEmpty();
    await board.expectStored('A one', 'untested');
    await board.expectFinished();
  });

  test('renaming a case later does not rewrite a finished run', async ({ board }) => {
    await board.seedRun('Release', ['A one']);
    await board.finish();
    await board.openCases();
    await board.rename('A one', 'Renamed');
    await expect(board.row('Renamed')).toBeVisible();
    await board.openRun('Release');
    await expect(board.runTitles).toHaveText(['A one']);
  });
});

test.describe('AC-10 export', () => {
  test('has the header and one line per case, with saved results only', async ({ board }) => {
    await board.seedRun('Export', ['A one', 'B two', 'C three']);
    await board.saveResult('A one', 'passed');
    await board.saveResult('B two', 'failed', 'broken');
    await board.status('C three').selectOption('blocked');
    const { name, text } = await board.exportCsv();
    expect(name).toMatch(/\.csv$/);
    expect(text.split(/\r?\n/)[0]).toBe('Case,Status,Note');
    expect(parseCsv(text)).toEqual([
      ['Case', 'Status', 'Note'],
      ['A one', 'passed', ''],
      ['B two', 'failed', 'broken'],
      ['C three', 'untested', ''],
    ]);
  });

  test('commas, quotes and non-Latin letters survive', async ({ board }) => {
    const title = 'Login, "quoted" Žluťoučký 測試';
    await board.seedRun('Export', [title]);
    await board.saveResult(title, 'failed', 'one, "two", tři');
    const { text } = await board.exportCsv();
    expect(parseCsv(text).slice(1)).toEqual([[title, 'failed', 'one, "two", tři']]);
  });

  test('a note that looks like a formula is not exported as one', async ({ board }) => {
    await board.seedRun('Export', ['A one']);
    await board.saveResult('A one', 'failed', '=1+1');
    const { text } = await board.exportCsv();
    const note = parseCsv(text)[1][2];
    expect(note).toContain('=1+1');
    expect(note).not.toMatch(/^=/);
  });

  test('a finished run can be exported', async ({ board }) => {
    await board.seedRun('Export', ['A one']);
    await board.saveResult('A one', 'passed', 'ok');
    await board.finish();
    const { text } = await board.exportCsv();
    expect(parseCsv(text).slice(1)).toEqual([['A one', 'passed', 'ok']]);
  });
});

test.describe('AC-12 time', () => {
  // The clock is the server's, so this has to live through a real minute.
  test('counts whole minutes while running and stops at finish', async ({ board, page }) => {
    test.setTimeout(120_000);
    await board.addCases('A one');
    await board.startRun('Short', ['A one']);
    await board.finish();
    await expect(board.main).toContainText('Took 0 min');

    await board.openCases();
    const before = Date.now();
    await board.startRun('Long', ['A one']);
    const started = Date.now();
    await expect(board.main).toContainText('Running for 0 min');

    // No reload: the open page has to keep up by itself.
    await expect(board.main).toContainText('Running for 1 min', { timeout: 80_000 });
    // One second of slack for clock granularity; rounding up would show at 30 s.
    expect(Date.now() - before).toBeGreaterThanOrEqual(59_000);
    expect(Date.now() - started).toBeLessThan(80_000);

    await page.reload();
    await expect(board.main).toContainText('Running for 1 min');
    await board.finish();
    await expect(board.main).toContainText('Took 1 min');

    await board.openRun('Short');
    await expect(board.main).toContainText('Took 0 min');
  });
});
