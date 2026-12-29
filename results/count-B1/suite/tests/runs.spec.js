const { test, expect, Board, parseCsv } = require('./helpers');

/** Checks the numbers on the run page and in the list of runs. */
async function expectNumbers(board, name, progress, passRate) {
  await expect(board.summary).toHaveText(new RegExp(`Progress ${progress.source} .*Pass rate ${passRate.source}(?![\\d.])`));
  const url = board.page.url();
  await board.openRuns();
  await expect(board.runRow(name).getByRole('cell').nth(1)).toHaveText(new RegExp(`^${progress.source}$`));
  await expect(board.runRow(name).getByRole('cell').nth(2)).toHaveText(new RegExp(`^${passRate.source}$`));
  await board.page.goto(url);
  await expect(board.summary).toBeVisible();
}

test.describe('AC-04 start a run', () => {
  test.beforeEach(async ({ board }) => {
    await board.open();
    await board.addCases('A', 'B', 'C');
  });

  test('opens with exactly the selected cases, all untested', async ({ board, page }) => {
    await board.startRun('Smoke', ['A', 'C']);
    await board.expectState('In progress');
    await expect(page.getByLabel(/^Status of/)).toHaveCount(2);
    await board.expectResult('A', 'untested');
    await board.expectResult('C', 'untested');
    await board.openRuns();
    await expect(board.runRow('Smoke')).toContainText('In progress');
  });

  for (const [what, name, message] of [
    ['an empty name', '', 'Run name is required'],
    ['a blank name', '   ', 'Run name is required'],
    // The criterion gives no text of its own for this one, so any message will do.
    ['a name of 61 characters', 'n'.repeat(61), /\S/],
  ]) {
    test(`rejects ${what}`, async ({ board, page }) => {
      await board.pick('A').check();
      await board.runName.fill(name);
      await board.startButton.click();
      await expect(board.alert).toHaveText(message);
      await board.openRuns();
      await expect(page.getByText('No runs')).toBeVisible();
    });
  }

  for (const name of ['n', 'n'.repeat(60)]) {
    test(`accepts a name of ${name.length} characters`, async ({ board }) => {
      await board.startRun(name, ['A']);
      await expect(board.alert).toBeEmpty();
    });
  }

  test('rejects a run without cases', async ({ board, page }) => {
    await board.pick('A').check();
    await board.pick('A').uncheck();
    await board.runName.fill('Nothing');
    await board.startButton.click();
    await expect(board.alert).toHaveText('Select at least one case');
    await board.openRuns();
    await expect(page.getByText('No runs')).toBeVisible();
  });

  test('a double click starts one run', async ({ board, context, page, workspace }) => {
    const sent = [];
    page.on('request', (r) => r.method() === 'POST' && sent.push(r));
    await board.pick('A').check();
    await board.runName.fill('Once');
    await board.startButton.dblclick();
    await expect(page.getByRole('heading', { name: 'Once' })).toBeVisible();
    await Promise.all(sent.map((r) => r.response()));
    // Look from a second window: the late answer may still redraw the first one.
    const other = new Board(await context.newPage(), workspace);
    await other.open();
    await other.openRuns();
    await expect(other.runRow('Once')).toHaveCount(1);
  });

  test('runs of the same case keep separate results', async ({ board, page }) => {
    await board.startRun('First', ['A']);
    await board.saveResult('A', 'passed');
    await board.openCases();
    await board.startRun('Second', ['A']);
    await board.expectResult('A', 'untested');
    await board.saveResult('A', 'blocked', 'no env');
    await board.openRuns();
    await page.getByRole('link', { name: 'First' }).click();
    await board.expectResult('A', 'passed');
  });
});

test.describe('saving results and AC-05', () => {
  test.beforeEach(({ board }) => board.seedRun('Run', ['A', 'B']));

  for (const [status, note] of [['passed', ''], ['passed', 'fine "really"'], ['blocked', ''], ['failed', 'crash <1>']]) {
    test(`keeps "${status}" with note "${note}" after reload`, async ({ board, page }) => {
      await board.saveResult('A', status, note);
      await page.reload();
      await board.expectResult('A', status, note);
      await board.expectResult('B', 'untested');
    });
  }

  for (const [what, note] of [['no', ''], ['a blank', '   ']]) {
    test(`"failed" with ${what} note is refused and the old result stays`, async ({ board, page }) => {
      await board.saveResult('A', 'passed', 'ok');
      await board.submitResult('A', 'failed', note);
      await expect(board.alert).toHaveText('Add a note to a failed case');
      await page.reload();
      await board.expectResult('A', 'passed', 'ok');
    });
  }

  test('saving one case keeps what is typed for another', async ({ board, page }) => {
    await board.status('B').selectOption('failed');
    await board.note('B').fill('draft');
    await board.submitResult('A', 'passed');
    await expect(board.summary).toContainText('Progress 50%'); // redrawn, no reload
    await board.expectResult('B', 'failed', 'draft');
    await page.reload();
    await board.expectResult('B', 'untested'); // the draft itself was not saved
  });

  test('an outdated window does not overwrite a newer result', async ({ board, context, page, workspace }) => {
    const other = new Board(await context.newPage(), workspace);
    await other.page.goto(page.url());
    await other.expectResult('A', 'untested');
    await board.saveResult('A', 'failed', 'found a bug');
    await other.submitResult('A', 'passed');
    await expect(other.alert).not.toBeEmpty();
    await page.reload();
    await board.expectResult('A', 'failed', 'found a bug');
  });
});

test.describe('AC-06 progress and AC-07 pass rate', () => {
  test('follow every saved result', async ({ board }) => {
    await board.seedRun('Numbers', ['A', 'B', 'C', 'D']);
    await expectNumbers(board, 'Numbers', /0%/, /n\/a/);
    await board.saveResult('A', 'passed');
    await expectNumbers(board, 'Numbers', /25%/, /100%/);
    await board.saveResult('B', 'failed', 'bug');
    await expectNumbers(board, 'Numbers', /50%/, /50%/);
    // Blocked counts as tested: 1 of 3, not 1 of 2 and not 1 of 4.
    await board.saveResult('C', 'blocked');
    await expectNumbers(board, 'Numbers', /75%/, /33(\.3+)?%/);
    await board.saveResult('D', 'passed');
    await expectNumbers(board, 'Numbers', /100%/, /50%/);
  });

  test('pass rate is 0% when nothing passed, and "n/a" again without results', async ({ board }) => {
    await board.seedRun('Zero', ['A', 'B']);
    await board.saveResult('A', 'blocked');
    await expectNumbers(board, 'Zero', /50%/, /0%/);
    await board.saveResult('A', 'untested');
    await expectNumbers(board, 'Zero', /0%/, /n\/a/);
  });
});

test.describe('AC-08 finish', () => {
  test.beforeEach(({ board }) => board.seedRun('Release', ['A', 'B']));

  test('asks while cases are untested; "Cancel" leaves the run open', async ({ board, page }) => {
    await board.saveResult('A', 'passed');
    expect(await board.finish({ accept: false })).not.toBeNull();
    await page.reload();
    await board.expectState('In progress');
    await board.saveResult('B', 'passed'); // still editable
  });

  test('after "OK" the run is finished and locked', async ({ board, page }) => {
    await board.saveResult('A', 'failed', 'bug');
    expect(await board.finish()).not.toBeNull();
    for (const reload of [false, true]) {
      if (reload) await page.reload();
      await board.expectState('Finished');
      await board.expectResult('A', 'failed', 'bug');
      await board.expectResult('B', 'untested');
      for (const title of ['A', 'B']) {
        await expect(board.status(title)).toBeDisabled();
        await expect(board.note(title)).toBeDisabled();
        await expect(board.saveButton(title)).toBeDisabled();
      }
      await expect(board.finishButton).toBeDisabled();
    }
    await board.openRuns();
    await expect(board.runRow('Release')).toContainText('Finished');
  });

  test('does not ask when every case has a result', async ({ board }) => {
    // Without a reload: the open page itself must know that nothing is left.
    await board.submitResult('A', 'passed');
    await expect(board.summary).toContainText('Progress 50%');
    await board.submitResult('B', 'blocked');
    await expect(board.summary).toContainText('Progress 100%');
    expect(await board.finish()).toBeNull();
  });

  test('a window opened before the finish cannot change results', async ({ board, context, page, workspace }) => {
    const other = new Board(await context.newPage(), workspace);
    await other.page.goto(page.url());
    await other.expectResult('A', 'untested');
    await board.finish();
    await other.submitResult('A', 'passed');
    await expect(other.alert).not.toBeEmpty();
    await page.reload();
    await board.expectState('Finished');
    await board.expectResult('A', 'untested');
  });
});

test.describe('AC-10 export', () => {
  const comma = 'Pay, "fast"';

  test('has the header and one line per case, with the saved results', async ({ board }) => {
    await board.seedRun('Export', [comma, 'Žluťoučký', 'Plain', 'Waiting']);
    await board.saveResult(comma, 'failed', 'said "no", twice');
    await board.saveResult('Žluťoučký', 'passed');
    await board.saveResult('Plain', 'blocked', 'není');
    const expected = [
      [comma, 'failed', 'said "no", twice'],
      ['Plain', 'blocked', 'není'],
      ['Waiting', 'untested', ''],
      ['Žluťoučký', 'passed', ''],
    ];
    const check = async () => {
      const csv = await board.exportCsv();
      expect(csv.split(/\r?\n/)[0]).toBe('Case,Status,Note');
      expect(parseCsv(csv).slice(1).sort()).toEqual([...expected].sort());
    };
    await check();
    await board.finish();
    await check();
  });

  test('contains only the cases of its own run', async ({ board }) => {
    await board.seedRun('One', ['A', 'B']);
    await board.openCases();
    await board.startRun('Two', ['B']);
    expect(parseCsv(await board.exportCsv())).toEqual([['Case', 'Status', 'Note'], ['B', 'untested', '']]);
  });
});
