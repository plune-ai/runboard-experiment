const { test, expect } = require('./helpers');

const TOM = 'Tom (tester)';
const VERA = 'Vera (viewer)';
const ANNA = 'Anna (lead)';

/** "Not offered" = missing, hidden or disabled; the criteria do not say which. */
async function expectNotOffered(locator) {
  await expect(async () => {
    for (const element of await locator.all()) {
      expect((await element.isVisible()) && (await element.isEnabled())).toBe(false);
    }
  }).toPass({ timeout: 5_000 });
}

test.beforeEach(({ board }) => board.seedRun('Shared', ['A', 'B']));

test('AC-11 the list offers exactly three people, Anna first', async ({ board }) => {
  await expect(board.user.getByRole('option')).toHaveText([ANNA, TOM, VERA]);
  await expect(board.user.locator('option:checked')).toHaveText(ANNA);
});

for (const person of [TOM, VERA]) {
  test(`AC-11 ${person} cannot manage cases or start runs`, async ({ board, page }) => {
    await board.openCases();
    await board.signIn(person);
    await board.expectCases(['A', 'B']); // can look
    for (const name of ['Add case', 'Rename', 'Archive', 'Start run']) {
      await expectNotOffered(page.getByRole('button', { name, includeHidden: true }));
    }
    await board.search.fill('a');
    await board.expectCases(['A']);
  });
}

test('AC-11 Tom can save results but not finish', async ({ board, page }) => {
  await board.signIn(TOM);
  await board.saveResult('A', 'failed', 'seen by Tom');
  await page.reload();
  await board.expectResult('A', 'failed', 'seen by Tom');
  await expectNotOffered(board.finishButton);
});

test('AC-11 Vera can look and export but not change a run', async ({ board }) => {
  await board.saveResult('A', 'passed', 'ok');
  await board.signIn(VERA);
  await board.expectResult('A', 'passed', 'ok');
  await expect(board.summary).toContainText('Progress 50%');
  await expectNotOffered(board.status('A'));
  await expectNotOffered(board.note('A'));
  await expectNotOffered(board.saveButton('A'));
  await expectNotOffered(board.finishButton);
  expect(await board.exportCsv()).toContain('A,passed,ok');
});

test('AC-11 switching back to Anna gives everything back', async ({ board }) => {
  await board.signIn(VERA);
  await expectNotOffered(board.finishButton);
  await board.signIn(ANNA);
  await board.saveResult('A', 'passed');
  await board.finish();
});

test('AC-11 switching the person takes effect without a reload', async ({ board }) => {
  await expect(board.saveButton('A')).toBeEnabled();
  await board.user.selectOption({ label: VERA });
  await expectNotOffered(board.saveButton('A'));
  await board.user.selectOption({ label: TOM });
  await expect(board.saveButton('A')).toBeEnabled();
  await expectNotOffered(board.finishButton);
});

// The only test that talks to the HTTP API directly: hidden buttons alone are not
// protection. If the API changes on purpose, change the requests here.
test('AC-11 the server refuses forbidden changes, not only the page', async ({ board, page, workspace, request }) => {
  const api = `/api/${workspace}`;
  const send = (user, method, path, data) =>
    request.fetch(`${api}/${path}`, { method, data, headers: { cookie: `user=${user}` } });

  const cases = await (await send('anna', 'GET', 'cases')).json();
  const [run] = await (await send('anna', 'GET', 'runs')).json();
  const a = cases.find((c) => c.title === 'A');
  const result = { caseId: a.id, status: 'passed', note: '', rev: 0 };

  for (const user of ['tom', 'vera']) {
    const attempts = [
      ['POST', 'cases', { title: `by ${user}`, priority: 'low' }],
      ['PATCH', `cases/${a.id}`, { title: `by ${user}` }],
      ['PATCH', `cases/${a.id}`, { archived: true }],
      ['POST', 'runs', { name: `by ${user}`, caseIds: [a.id], key: `key-${user}` }],
      ['PATCH', `runs/${run.id}`, { finish: true }],
    ];
    if (user === 'vera') attempts.push(['PATCH', `runs/${run.id}`, result]);
    for (const [method, path, data] of attempts) {
      const response = await send(user, method, path, data);
      expect.soft(response.status(), `${user} ${method} ${path} ${JSON.stringify(data)}`).toBe(403);
    }
  }

  // Nothing changed ...
  await page.reload();
  await board.expectState('In progress');
  await board.expectResult('A', 'untested');
  await board.openRuns();
  await expect(page.getByRole('link')).toHaveText(['Shared']);
  await board.openCases();
  await board.expectCases(['A', 'B']);
  // ... and the same request is fine from someone allowed to make it.
  expect((await send('tom', 'PATCH', `runs/${run.id}`, result)).ok()).toBe(true);
});
