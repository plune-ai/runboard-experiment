const { test, expect, runTime, noteFor, addCases, startRun, finishRun, expectResult, fillResult } = require('./helpers');

// The minutes come from the server, so these tests have to wait for a real minute.
// The file name puts them first, so that they run side by side with the rest of the suite.
test.describe('AC-12 time', () => {
  test.describe.configure({ timeout: 120_000 });
  const minutes = n => new RegExp(`(^|[^\\d.,])${n} min`);

  test('the time on an open page moves by itself, in whole minutes; a finished run shows it', async ({ page }) => {
    await addCases(page, 'One');
    const clicked = Date.now(); // not later than the start on the server
    await startRun(page, 'Run', ['One']);
    await expect(runTime(page)).toHaveText(minutes(0));
    await fillResult(page, 'One', 'failed', 'half-typed');
    await page.evaluate(() => { window.sameDocument = true; });

    await page.waitForTimeout(45_000 - (Date.now() - clicked));
    await expect(runTime(page), 'a minute counts only when it is complete').toHaveText(minutes(0));

    await expect(runTime(page)).toHaveText(minutes(1), { timeout: 35_000 });
    expect(Date.now() - clicked).toBeGreaterThanOrEqual(59_000);
    expect(await page.evaluate(() => window.sameDocument), 'without a reload').toBe(true);
    await expectResult(page, 'One', 'failed', 'half-typed'); // the update leaves the input alone

    await finishRun(page);
    await expect(runTime(page)).toHaveText(minutes(1));
  });

  test('the time of a finished run stands still', async ({ page }) => {
    await addCases(page, 'One');
    await startRun(page, 'Run', ['One']);
    await finishRun(page);
    await expect(runTime(page)).toHaveText(minutes(0));
    await page.waitForTimeout(66_000);
    await expect(runTime(page), 'on the open page').toHaveText(minutes(0));
    await page.reload();
    await expect(noteFor(page, 'One')).toBeVisible();
    await expect(runTime(page), 'after a reload').toHaveText(minutes(0));
  });
});
