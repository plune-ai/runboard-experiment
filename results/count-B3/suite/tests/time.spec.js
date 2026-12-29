const { test, expect } = require('./board');

// The minutes are counted by the server, so a browser clock mock would prove nothing.
// This one test really waits a little over a minute.
test('AC-12 a run counts whole minutes; a finished run keeps the time it took', async ({ board }) => {
  test.setTimeout(150_000);
  const { page } = board;
  await board.addCases('Login');

  await board.startRun('Short', ['Login']);
  await expect(page.getByText('Running for 0 min', { exact: true })).toBeVisible();
  await board.saveResult('Login', 'passed');
  await board.finishButton.click();
  await expect(page.getByText('Took 0 min', { exact: true })).toBeVisible();
  const short = await board.secondTab();

  await board.openCases();
  const beforeStart = Date.now();
  await board.startRun('Long', ['Login']);
  await board.saveResult('Login', 'passed');
  const afterStart = Date.now();

  // 45 s in, it is still not a whole minute.
  await page.waitForTimeout(45_000 - (Date.now() - beforeStart));
  await page.reload();
  const time = page.getByText(/^Running for \d+ min$/);
  await expect(time).toBeVisible();
  const shown = await time.innerText();
  expect(Date.now() - beforeStart, 'machine too slow for this check').toBeLessThan(60_000);
  expect(shown).toBe('Running for 0 min');

  // The open page moves on by itself.
  await expect(page.getByText('Running for 1 min', { exact: true })).toBeVisible({ timeout: 40_000 });
  expect(Date.now() - beforeStart).toBeGreaterThanOrEqual(60_000);
  expect(Date.now() - afterStart).toBeLessThan(120_000);

  await board.finishButton.click();
  await expect(page.getByText('Took 1 min', { exact: true })).toBeVisible();

  // More than a minute after it was finished, the short run still took 0 minutes.
  await short.page.reload();
  await expect(short.page.getByText('Took 0 min', { exact: true })).toBeVisible();
});
