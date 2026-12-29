// spec: results/count-W3/casefiles/2a9063e3-5407-4b5a-85af-ba3c56e9b22c.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('"Failed" with a note is saved with its note', { annotation: { type: "stableId", description: "e7fda9b17eb3" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start a run with it', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Login run', ['Login']);
    await expect(board.status('Login')).toBeVisible();
  });

  await test.step('Set "Login" to "failed", type the note "No error message" and press Save', async () => {
    await board.saveResult('Login', 'failed', 'No error message');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.status('Login')).toBeVisible();
    await expect(board.status('Login'), '"Login" is "failed" with the note "No error message", and the summary counts Failed 1 and Untested 0.').toHaveValue('failed');
    await expect(board.note('Login'), '"Login" is "failed" with the note "No error message", and the summary counts Failed 1 and Untested 0.').toHaveValue('No error message');
    await expect(board.summary().filter({ hasText: /Failed 1\b.*Untested 0\b/ }), '"Login" is "failed" with the note "No error message", and the summary counts Failed 1 and Untested 0.').toBeVisible();
  });
});
