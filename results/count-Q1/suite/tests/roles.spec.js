// AC-11. The product owner: the rights of the roles must never break.
// Each right is checked twice: in the page, and with a direct request that a page would not send.
const { randomUUID } = require('node:crypto');
const { test, expect } = require('./runboard');

/** A workspace with one free case and a run in progress with one passed case. */
async function prepare(board) {
  await board.addCases('Free');
  await board.startRunWith('Run', ['Used']);
  await board.saveResult('Used', 'passed', 'ok');
  const [run] = await board.data('runs');
  const free = (await board.data('cases')).find((c) => c.title === 'Free');
  return { run, free };
}

const LEAD_ONLY = {
  'add a case': () => ['POST', 'cases', { title: 'New', priority: 'low' }],
  'rename a case': ({ free }) => ['PATCH', `cases/${free.id}`, { title: 'Renamed' }],
  'archive a case': ({ free }) => ['PATCH', `cases/${free.id}`, { archived: true }],
  'start a run': ({ free }) => ['POST', 'runs', { name: 'New run', caseIds: [free.id], key: randomUUID() }],
  'finish a run': ({ run }) => ['PATCH', `runs/${run.id}`, { finish: true }],
};
const saveResult = ({ run }) => [
  'PATCH',
  `runs/${run.id}`,
  { caseId: run.items[0].caseId, status: 'failed', note: 'changed', rev: run.items[0].rev },
];

const snapshot = async (board) => {
  // "minutes" grows by itself, everything else may change only by an action.
  const runs = (await board.data('runs')).map(({ minutes, ...run }) => run);
  return { cases: await board.data('cases'), runs };
};

test('there are exactly three people, and Anna can do everything', async ({ board }) => {
  await expect(board.userSelect.locator('option')).toHaveText(['Anna (lead)', 'Tom (tester)', 'Vera (viewer)']);
  await board.signInAs('anna');
  await board.addCases('One', 'Two');
  await board.rename('One', 'Uno');
  await board.expectCases(['Uno', 'Two']);
  await board.archive('Two');
  await board.startRun('Run', ['Uno']);
  await board.saveResult('Uno', 'passed');
  expect((await board.exportCsv()).text).toContain('Uno,passed,');
  await board.finish();
});

for (const person of ['tom', 'vera']) {
  test(`${person} sees the cases but no way to change them or start a run`, async ({ board }) => {
    await prepare(board);
    await board.openCases();
    await expect(board.addButton).toBeVisible();
    await board.signInAs(person);
    await board.expectCases(['Free', 'Used']);
    await expect(board.addButton).toBeHidden();
    await expect(board.startButton).toBeHidden();
    await expect(board.page.getByRole('button', { name: 'Rename' })).toHaveCount(0);
    await expect(board.page.getByRole('button', { name: 'Archive' })).toHaveCount(0);
  });

  test(`${person} can export`, async ({ board }) => {
    await prepare(board);
    await board.signInAs(person);
    expect((await board.exportCsv()).text).toContain('Used,passed,ok');
  });
}

test('tom can save results but not finish the run', async ({ board }) => {
  await prepare(board);
  await board.signInAs('tom');
  await expect(board.finishButton).toBeDisabled();
  await board.saveResult('Used', 'failed', 'found by Tom');
  await board.expectStoredResult('Used', 'failed', 'found by Tom');
  await expect(board.finishButton).toBeDisabled();
});

test('vera can look at a run but change nothing in it', async ({ board }) => {
  await prepare(board);
  await board.signInAs('vera');
  await expect(board.status('Used')).toHaveValue('passed');
  await board.expectSummary({ progress: 100, passRate: 100 });
  await expect(board.status('Used')).toBeDisabled();
  await expect(board.note('Used')).toBeDisabled();
  await expect(board.saveButton('Used')).toBeDisabled();
  await expect(board.finishButton).toBeDisabled();
});

test('switching the person changes the rights at once, without a reload', async ({ board }) => {
  await prepare(board);
  await board.userSelect.selectOption('Vera (viewer)');
  await expect(board.saveButton('Used')).toBeDisabled();
  await expect(board.finishButton).toBeDisabled();
  await board.userSelect.selectOption('Tom (tester)');
  await expect(board.saveButton('Used')).toBeEnabled();
  await expect(board.finishButton).toBeDisabled();
  await board.userSelect.selectOption('Anna (lead)');
  await expect(board.finishButton).toBeEnabled();
});

test.describe('direct requests', () => {
  const FORBIDDEN = {
    tom: LEAD_ONLY,
    vera: { ...LEAD_ONLY, 'save a result': saveResult },
  };

  for (const [person, actions] of Object.entries(FORBIDDEN)) {
    for (const [action, build] of Object.entries(actions)) {
      test(`${person} cannot ${action}`, async ({ board }) => {
        const request = build(await prepare(board));
        const before = await snapshot(board);

        await board.signInAs(person);
        const refused = await board.request(...request);
        expect(refused.status()).toBe(403);
        expect(await snapshot(board)).toEqual(before);

        // The same request works for Anna, so it was the role that stopped it.
        await board.signInAs('anna');
        expect((await board.request(...request)).ok()).toBe(true);
        expect(await snapshot(board)).not.toEqual(before);
      });
    }
  }

  test('nobody can change or reopen a finished run', async ({ board }) => {
    const context = await prepare(board);
    await board.finish();
    const before = await snapshot(board);
    for (const person of ['anna', 'tom', 'vera']) {
      await board.signInAs(person);
      expect((await board.request(...saveResult(context))).ok(), person).toBe(false);
    }
    expect(await snapshot(board)).toEqual(before);
  });
});
