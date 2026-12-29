const {
  test, expect, PEOPLE, button, enabledButton, alert, person, caseRow, statusOf, noteFor, runState,
  addCases, submitCase, rename, pick, expectCases, runNameInput, startRun, fillResult, clickSave, saveResult,
  expectResult, expectSummary, finishRun, goToCases, goToRuns, runRow,
} = require('./helpers');

const LEAD_ONLY = ['Add case', 'Rename', 'Archive', 'Start run'];

test.describe('AC-11 what each person is offered', () => {
  test('Anna is offered everything', async ({ page }) => {
    await addCases(page, 'One');
    for (const name of LEAD_ONLY) await expect(enabledButton(page, name)).toBeVisible();
    await startRun(page, 'Run', ['One']);
    await expect(enabledButton(page, 'Save')).toBeVisible();
    await expect(enabledButton(page, 'Finish run')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Export CSV' })).toBeVisible();
  });

  for (const who of ['tom', 'vera']) {
    test(`${PEOPLE[who]} can look at cases but not manage them`, async ({ page, openAs }) => {
      await addCases(page, 'One');
      const other = await openAs(who);
      await expectCases(other, ['One']);
      for (const name of LEAD_ONLY) {
        await expect(enabledButton(other, name).filter({ visible: true }), name).toHaveCount(0);
      }
    });
  }

  test('Tom can save results, not finish the run', async ({ page, openAs }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    const tom = await openAs('tom', page.url());
    await saveResult(tom, 'One', 'failed', 'found by Tom');
    await expect(enabledButton(tom, 'Finish run')).toHaveCount(0);
    await page.reload();
    await expectResult(page, 'One', 'failed', 'found by Tom');
  });

  test('Vera sees results and the list of runs, and can change nothing', async ({ page, openAs }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    await saveResult(page, 'One', 'passed', 'fine');
    const vera = await openAs('vera', page.url());
    await expectResult(vera, 'One', 'passed', 'fine');
    await expectSummary(vera, 100, 100);
    await expect(statusOf(vera, 'One')).toBeDisabled();
    await expect(noteFor(vera, 'One')).toBeDisabled();
    await expect(enabledButton(vera, 'Save')).toHaveCount(0);
    await expect(enabledButton(vera, 'Finish run')).toHaveCount(0);
    await goToRuns(vera);
    await expect(runRow(vera, 'Run')).toBeVisible();
  });

  test('switching the person changes the rights on the open page and survives a reload', async ({ page }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    await person(page).selectOption({ label: PEOPLE.vera });
    await expect(statusOf(page, 'One')).toBeDisabled();
    await expect(enabledButton(page, 'Save')).toHaveCount(0);
    await page.reload();
    await expect(person(page).locator('option:checked')).toHaveText(PEOPLE.vera);
    await expect(statusOf(page, 'One')).toBeDisabled();

    await person(page).selectOption({ label: PEOPLE.tom });
    await expect(statusOf(page, 'One')).toBeEnabled();
    await expect(enabledButton(page, 'Finish run')).toHaveCount(0);
    await person(page).selectOption({ label: PEOPLE.anna });
    await expect(enabledButton(page, 'Finish run')).toBeVisible();
  });
});

// Hidden buttons are not protection. Each test takes the request that Anna's page really
// sends, holds it back, sends it as somebody else (must be refused and change nothing) and then
// as Anna (must work: this proves that the refusal was about the role, not about the request).
async function capture(page, action) {
  let sent;
  await page.route('**/*', route => {
    const request = route.request();
    if (request.method() === 'GET') return route.continue();
    sent = {
      url: request.url(),
      options: {
        method: request.method(),
        headers: { 'content-type': request.headers()['content-type'] || 'application/json' },
        data: request.postDataBuffer() || undefined,
      },
    };
    return route.abort();
  });
  await action();
  await expect.poll(() => Boolean(sent), { message: 'the page sent a request' }).toBe(true);
  await page.unroute('**/*');
  await page.reload();
  return sent;
}

const inRun = async page => {
  await addCases(page, 'One');
  await startRun(page, 'Run', ['One']);
};
const ACTIONS = {
  'add a case': {
    denied: ['tom', 'vera'],
    prepare: page => addCases(page, 'One'),
    act: page => submitCase(page, 'New'),
    before: page => expectCases(page, ['One']),
    after: page => expectCases(page, ['One', 'New']),
  },
  'rename a case': {
    denied: ['tom', 'vera'],
    prepare: page => addCases(page, 'One'),
    act: page => rename(page, 'One', 'Changed'),
    before: page => expectCases(page, ['One']),
    after: page => expectCases(page, ['Changed']),
  },
  'archive a case': {
    denied: ['tom', 'vera'],
    prepare: page => addCases(page, 'One', 'Two'),
    act: page => button(caseRow(page, 'One'), 'Archive').click(),
    before: page => expectCases(page, ['One', 'Two']),
    after: page => expectCases(page, ['Two']),
  },
  'start a run': {
    denied: ['tom', 'vera'],
    prepare: page => addCases(page, 'One'),
    act: async page => {
      await pick(page, 'One').check();
      await runNameInput(page).fill('Run');
      await button(page, 'Start run').click();
    },
    before: async page => {
      await goToRuns(page);
      await expect(page.getByRole('columnheader', { name: 'Pass rate' })).toBeVisible();
      await expect(runRow(page, 'Run')).toHaveCount(0);
    },
    after: page => expect(runRow(page, 'Run')).toHaveCount(1),
  },
  'finish a run': {
    denied: ['tom', 'vera'],
    prepare: inRun,
    act: async page => {
      page.once('dialog', dialog => dialog.accept());
      await button(page, 'Finish run').click();
    },
    before: page => expect(runState(page)).toHaveText('In progress'),
    after: page => expect(runState(page)).toHaveText('Finished'),
  },
  'save a result': {
    denied: ['vera'],
    prepare: inRun,
    act: async page => {
      await fillResult(page, 'One', 'passed', 'sent');
      await clickSave(page, 'One');
    },
    before: page => expectResult(page, 'One', 'untested'),
    after: page => expectResult(page, 'One', 'passed', 'sent'),
  },
};

test.describe('AC-11 the server enforces the rights', () => {
  for (const [name, { denied, prepare, act, before, after }] of Object.entries(ACTIONS)) {
    for (const who of denied) {
      test(`${PEOPLE[who]} cannot ${name}`, async ({ page, openAs }) => {
        await prepare(page);
        const { url, options } = await capture(page, () => act(page));
        const other = await openAs(who);

        const refused = await other.request.fetch(url, options);
        expect(refused.status()).toBeGreaterThanOrEqual(400);
        expect(refused.status()).toBeLessThan(500);
        await page.reload();
        await before(page);

        const allowed = await page.request.fetch(url, options);
        expect(allowed.ok(), 'the same request works for Anna').toBe(true);
        await page.reload();
        await after(page);
      });
    }
  }

  test('rights taken away in another tab apply to a page that is still open', async ({ page, context }) => {
    await addCases(page, 'One');
    const second = await context.newPage();
    await second.goto(page.url());
    await person(second).selectOption({ label: PEOPLE.vera });
    await submitCase(page, 'Sneaked in');
    await expect(alert(page)).not.toHaveText('');
    await second.reload();
    await expectCases(second, ['One']);
  });
});

test('Anna can do the whole job from a case to a finished run', async ({ page }) => {
  await addCases(page, 'One', 'Two');
  await startRun(page, 'Run', ['One', 'Two']);
  await saveResult(page, 'One', 'passed');
  await saveResult(page, 'Two', 'failed', 'broken');
  await finishRun(page);
  await expectSummary(page, 100, 50);
  await goToCases(page);
  await expectCases(page, ['One', 'Two']);
});
