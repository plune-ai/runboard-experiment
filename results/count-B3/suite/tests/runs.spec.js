const { test, expect, parseCsv, VERA } = require('./board');

test.describe('AC-04 start a run', () => {
  test('opens with exactly the selected cases, all untested', async ({ board }) => {
    await board.addCases('Login', 'Logout', 'Profile');
    await board.startRun('Smoke', ['Login', 'Profile']);
    await expect(board.statuses).toHaveCount(2);
    await expect(board.status('Login')).toHaveValue('untested');
    await expect(board.status('Profile')).toHaveValue('untested');
    await expect(board.inProgress).toBeVisible();

    await board.openRuns();
    await expect(board.runRow('Smoke')).toContainText('In progress');
    await board.page.getByRole('link', { name: 'Smoke' }).click();
    await expect(board.statuses).toHaveCount(2);
  });

  for (const [name, runName] of [['empty', ''], ['blank', '   ']]) {
    test(`rejects an ${name} run name`, async ({ board }) => {
      await board.addCases('Login');
      await board.pick('Login').check();
      await board.runName.fill(runName);
      await board.startButton.click();
      await expect(board.alert).toHaveText('Run name is required');
      await board.openRuns();
      await expect(board.page.getByRole('link')).toHaveCount(0);
    });
  }

  test('rejects a run without cases', async ({ board }) => {
    await board.addCases('Login');
    await board.runName.fill('Smoke');
    await board.startButton.click();
    await expect(board.alert).toHaveText('Select at least one case');
    await board.openRuns();
    await expect(board.page.getByRole('link')).toHaveCount(0);
  });

  test('accepts a run name of 60 characters but not 61', async ({ board }) => {
    await board.addCases('Login');
    await board.pick('Login').check();
    await board.runName.fill('r'.repeat(61));
    await board.startButton.click();
    // The spec gives no wording for this case, only that it is refused.
    await expect(board.alert).not.toHaveText('');
    await board.runName.fill('r'.repeat(60));
    await board.startButton.click();
    await board.expectRunOpen('r'.repeat(60));
    await board.openRuns();
    await expect(board.page.getByRole('link')).toHaveCount(1);
  });

  test('"Select all" takes only the cases the search shows', async ({ board }) => {
    await board.addCases('Login A', 'Login B', 'Checkout');
    await board.search.fill('login');
    await board.expectTitles(['Login A', 'Login B']);
    await board.selectAll.check();
    await board.search.fill('');
    await expect(board.pick('Checkout')).not.toBeChecked();
    await board.startRun('Smoke', []);
    await expect(board.statuses).toHaveCount(2);
    await expect(board.status('Login A')).toBeVisible();
    await expect(board.status('Login B')).toBeVisible();
  });

  test('cases selected under different searches all get into the run', async ({ board }) => {
    await board.addCases('Login', 'Checkout', 'Profile');
    await board.search.fill('login');
    await board.pick('Login').check();
    await board.search.fill('check');
    await board.pick('Checkout').check();
    await board.startRun('Smoke', []);
    await expect(board.statuses).toHaveCount(2);
    await expect(board.status('Login')).toBeVisible();
    await expect(board.status('Checkout')).toBeVisible();
  });

  test('a double click on "Start run" starts one run', async ({ board }) => {
    await board.addCases('Login');
    await board.pick('Login').check();
    await board.runName.fill('Smoke');
    const pending = new Set();
    board.page.on('request', (r) => pending.add(r));
    board.page.on('requestfinished', (r) => pending.delete(r));
    board.page.on('requestfailed', (r) => pending.delete(r));
    await board.startButton.dblclick();
    await board.expectRunOpen('Smoke');
    await expect.poll(() => pending.size).toBe(0); // the second click's request, if any, has landed
    await board.openRuns();
    await expect(board.runRow('Smoke')).toHaveCount(1);
  });
});

test.describe('AC-05 results and notes', () => {
  for (const [name, note] of [['no', ''], ['a blank', '   ']]) {
    test(`"failed" with ${name} note is refused and not saved`, async ({ board }) => {
      await board.addCases('Login');
      await board.startRun('Smoke', ['Login']);
      await board.submitResult('Login', 'failed', note);
      await expect(board.alert).toHaveText('Add a note to a failed case');
      await board.page.reload();
      await expect(board.status('Login')).toHaveValue('untested');
      await board.expectRates(0, 'n/a');
    });
  }

  test('"failed" with a note is saved, and the note cannot be removed later', async ({ board }) => {
    await board.addCases('Login');
    await board.startRun('Smoke', ['Login']);
    await board.saveResult('Login', 'failed', 'Button <dead> & "gone"');
    await board.page.reload();
    await expect(board.status('Login')).toHaveValue('failed');
    await expect(board.note('Login')).toHaveValue('Button <dead> & "gone"');

    await board.submitResult('Login', 'failed', '');
    await expect(board.alert).toHaveText('Add a note to a failed case');
    await board.page.reload();
    await expect(board.note('Login')).toHaveValue('Button <dead> & "gone"');
  });

  test('"passed" and "blocked" need no note; each result goes to its own case', async ({ board }) => {
    await board.addCases('Login', 'Logout', 'Profile');
    await board.startRun('Smoke', ['Login', 'Logout', 'Profile']);
    await board.saveResult('Logout', 'passed');
    await board.saveResult('Profile', 'blocked');
    await board.page.reload();
    await expect(board.status('Login')).toHaveValue('untested');
    await expect(board.status('Logout')).toHaveValue('passed');
    await expect(board.status('Profile')).toHaveValue('blocked');
  });

  test('saving one case keeps unsaved edits of another', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.startRun('Smoke', ['Login', 'Logout']);
    await board.status('Logout').selectOption('failed');
    await board.note('Logout').fill('half-written');
    await board.saveResult('Login', 'passed');
    await expect(board.status('Logout')).toHaveValue('failed');
    await expect(board.note('Logout')).toHaveValue('half-written');
    expect((await board.counts()).Failed).toBe(0);
  });

  test('a stale tab does not silently overwrite a newer result', async ({ board }) => {
    await board.addCases('Login');
    await board.startRun('Smoke', ['Login']);
    const stale = await board.secondTab();
    await expect(stale.status('Login')).toHaveValue('untested');
    await board.saveResult('Login', 'failed', 'Broken');

    await stale.submitResult('Login', 'passed');
    await expect(stale.alert).not.toHaveText('');
    await board.page.reload();
    await expect(board.status('Login')).toHaveValue('failed');
    await expect(board.note('Login')).toHaveValue('Broken');
  });
});

test.describe('AC-06 progress and AC-07 pass rate', () => {
  test('follow the results as they are saved', async ({ board }) => {
    const titles = ['A1', 'A2', 'A3', 'A4', 'A5'];
    await board.addCases(...titles);
    await board.startRun('Smoke', titles);
    await board.expectRates(0, 'n/a');
    await board.saveResult('A1', 'blocked');
    await board.expectRates(20, 0);
    await board.saveResult('A2', 'passed');
    await board.expectRates(40, 50);
    await board.saveResult('A3', 'failed', 'Broken');
    await board.expectRates(60, 100 / 3);
    // 2 passed, 1 failed, 1 blocked, 1 untested: tells apart dividing by all cases (40)
    // and by passed + failed only (67).
    await board.saveResult('A4', 'passed');
    await board.expectRates(80, 50);

    await board.openRuns();
    await expect(board.runRow('Smoke').getByRole('cell', { name: '80%', exact: true })).toBeVisible();
    await expect(board.runRow('Smoke').getByRole('cell', { name: '50%', exact: true })).toBeVisible();
  });

  test('go back down when a result is reset to untested', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.startRun('Smoke', ['Login', 'Logout']);
    await board.saveResult('Login', 'passed');
    await board.expectRates(50, 100);
    await board.saveResult('Login', 'untested');
    await board.expectRates(0, 'n/a');
    await board.openRuns();
    await expect(board.runRow('Smoke')).toContainText('n/a');
  });
});

test.describe('AC-08 finish', () => {
  test('asks for confirmation when untested cases remain, and can be cancelled', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.startRun('Smoke', ['Login', 'Logout']);
    await board.saveResult('Login', 'passed');

    const asked = board.page.waitForEvent('dialog');
    const click = board.finishButton.click();
    const dialog = await asked;
    expect(dialog.type()).toBe('confirm');
    await dialog.dismiss();
    await click;
    await board.page.reload();
    await expect(board.inProgress).toBeVisible();
    await expect(board.status('Login')).toBeEnabled();

    board.page.once('dialog', (d) => d.accept());
    await board.finishButton.click();
    await expect(board.finished).toBeVisible();
    await board.expectRates(50, 100);
  });

  test('does not ask when every case has a result; the finished run is locked', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.startRun('Smoke', ['Login', 'Logout']);
    await board.saveResult('Login', 'passed');
    await board.saveResult('Logout', 'failed', 'Broken');

    const dialogs = [];
    board.page.on('dialog', (d) => (dialogs.push(d.message()), d.accept()));
    await board.finishButton.click();
    await expect(board.finished).toBeVisible();
    expect(dialogs).toEqual([]);

    for (const when of ['right away', 'after a reload']) {
      await test.step(`locked ${when}`, async () => {
        await expect(board.finished).toBeVisible();
        for (const title of ['Login', 'Logout']) {
          await expect(board.status(title)).toBeDisabled();
          await expect(board.note(title)).toBeDisabled();
          await expect(board.resultRow(title).getByRole('button', { name: 'Save' })).toBeDisabled();
        }
        await expect(board.finishButton).toBeDisabled();
      });
      await board.page.reload();
    }
    await board.openRuns();
    await expect(board.runRow('Smoke')).toContainText('Finished');
  });

  test('a tab opened before finishing cannot change results', async ({ board }) => {
    await board.addCases('Login');
    await board.startRun('Smoke', ['Login']);
    await board.saveResult('Login', 'passed');
    const stale = await board.secondTab();
    await expect(stale.status('Login')).toHaveValue('passed');
    await board.finishButton.click();
    await expect(board.finished).toBeVisible();

    await stale.submitResult('Login', 'blocked');
    await expect(stale.alert).not.toHaveText('');
    await board.page.reload();
    await expect(board.status('Login')).toHaveValue('passed');
  });
});

test.describe('AC-10 export', () => {
  test('downloads the header and one line per case, in progress and finished', async ({ board }) => {
    const titles = ['Login', 'Pay, then "ship"', 'Übersicht', 'Idle'];
    await board.addCases(...titles, 'Not in the run');
    await board.startRun('Smoke', titles);
    await board.saveResult('Login', 'passed');
    await board.saveResult('Pay, then "ship"', 'failed', 'Error "500", twice');
    await board.saveResult('Übersicht', 'blocked', 'später');

    const expected = [
      ['Idle', 'untested', ''],
      ['Login', 'passed', ''],
      ['Pay, then "ship"', 'failed', 'Error "500", twice'],
      ['Übersicht', 'blocked', 'später'],
    ];
    const check = async () => {
      const csv = await board.downloadCsv();
      expect(csv.name).toMatch(/\.csv$/);
      expect(csv.text.replace(/^\uFEFF/, '').split(/\r?\n/)[0]).toBe('Case,Status,Note');
      const byTitle = (a, b) => (a[0] < b[0] ? -1 : 1);
      expect(parseCsv(csv.text).slice(1).sort(byTitle)).toEqual(expected);
    };
    await check();

    board.page.once('dialog', (d) => d.accept());
    await board.finishButton.click();
    await expect(board.finished).toBeVisible();
    await check();
  });

  test('exports the run that is open, also for a viewer', async ({ board }) => {
    await board.addCases('Login', 'Logout');
    await board.startRun('First', ['Login']);
    const first = board.page.url();
    await board.openCases();
    await board.startRun('Second', ['Logout']);
    await board.signInAs(VERA);
    await board.expectRunOpen('Second');
    expect(parseCsv((await board.downloadCsv()).text).slice(1)).toEqual([['Logout', 'untested', '']]);
    await board.page.goto(first);
    await board.expectRunOpen('First');
    expect(parseCsv((await board.downloadCsv()).text).slice(1)).toEqual([['Login', 'untested', '']]);
  });
});
