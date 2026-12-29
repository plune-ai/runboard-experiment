// spec: results/count-W1/casefiles/fe4080b2-ab24-4d2e-8216-12f370d5d05b.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Failed without a note is refused and the earlier result stays', { annotation: { type: "stableId", description: "2b2bc530a555" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = 'Both attempts show "Add a note to a failed case". After the reload the case is still passed and the summary reads "Passed 1" and "Failed 0".';
  const refusal = 'Add a note to a failed case';

  await test.step('As Anna, in a new workspace, start a run with the case "Login"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Login run', ['Login']);
    await expect(board.status('Login')).toBeVisible();
  });

  await test.step('Set it to passed and press Save', async () => {
    await board.saveResult('Login', 'passed', '');
    await expect(board.summary()).toContainText('Passed 1');
    await expect(board.status('Login')).toHaveValue('passed');
  });

  await test.step('Set it to failed, leave the note empty, press Save and read the message', async () => {
    await board.saveResult('Login', 'failed', '');
    await expect(board.message().filter({ hasText: refusal }), expected).toBeVisible();
    await expect(board.message()).toContainText(refusal);
  });

  await test.step('Enter three spaces as the note, press Save and read the message', async () => {
    await board.saveResult('Login', 'failed', '   ');
    await expect(board.message().filter({ hasText: refusal }), expected).toBeVisible();
    await expect(board.message()).toContainText(refusal);
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.status('Login')).toBeVisible();
    await expect(board.status('Login')).toHaveValue('passed');
    await expect(board.summary().filter({ hasText: 'Passed 1' }), expected).toBeVisible();
    await expect(board.summary().filter({ hasText: 'Failed 0' }), expected).toBeVisible();
  });
});
