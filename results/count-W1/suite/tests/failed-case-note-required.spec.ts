// spec: results/count-W1/casefiles/c83d57dd-07a0-4263-9d39-9fb91625f30f.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('The note of a failed case cannot be removed', { annotation: { type: "stableId", description: "69bebf9c00fa" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, in a new workspace, start a run with the case "Login"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.status('Login')).toBeVisible();
  });

  await test.step('Set it to failed with the note "Crash" and press Save', async () => {
    await board.saveResult('Login', 'failed', 'Crash');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Clear the note, keep failed, press Save and read the message', async () => {
    await board.saveResult('Login', 'failed', '');
    await expect(
      board.message().filter({ hasText: 'Add a note to a failed case' }),
      'The message is "Add a note to a failed case". After the reload the case is failed with the note "Crash".'
    ).toBeVisible();
    await expect(board.message()).toHaveText('Add a note to a failed case');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.status('Login')).toBeVisible();
    await expect(board.status('Login')).toHaveValue('failed');
    await expect(board.note('Login')).toHaveValue('Crash');
    await expect(
      board.summary().filter({ hasText: 'Failed 1' }),
      'The message is "Add a note to a failed case". After the reload the case is failed with the note "Crash".'
    ).toBeVisible();
  });
});
