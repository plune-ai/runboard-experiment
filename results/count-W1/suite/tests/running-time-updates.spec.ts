// spec: results/count-W1/casefiles/f03de550-eac8-40e7-ad49-19f27fc93fbd.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The running time goes from 0 to 1 minute after a full minute, without a reload', { annotation: { type: "stableId", description: "3f7b4dac791d" } }, async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  let start = 0;

  await test.step('As Anna, in a new workspace, start a run with the case "Login", note the start time and keep the run page open', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Login run', ['Login']);
    await expect(board.runTime()).toBeVisible();
    start = Date.now();
  });

  await test.step('Read the time shown 45 seconds after the start', async () => {
    await expect.poll(() => Date.now() - start, { timeout: 60_000, intervals: [1000] }).toBeGreaterThanOrEqual(45_000);
    await expect(board.runTime().filter({ hasText: /^Running for 0 min$/ }), 'At 45 seconds the run reads "Running for 0 min", and at 75 seconds "Running for 1 min".').toBeVisible();
  });

  await test.step('Without reloading, read it again 75 seconds after the start', async () => {
    await expect.poll(() => Date.now() - start, { timeout: 60_000, intervals: [1000] }).toBeGreaterThanOrEqual(75_000);
    await expect(board.runTime().filter({ hasText: /^Running for 1 min$/ }), 'At 45 seconds the run reads "Running for 0 min", and at 75 seconds "Running for 1 min".').toBeVisible();
  });
});
