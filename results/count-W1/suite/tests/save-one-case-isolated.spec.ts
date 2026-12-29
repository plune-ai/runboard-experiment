// spec: results/count-W1/casefiles/3d42a15f-c641-45f9-859c-12012d084383.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Saving one case does not save changes made in another', { annotation: { type: "stableId", description: "56445e988448" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta"', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board.status('Alpha')).toBeVisible();
    await expect(board.status('Beta')).toBeVisible();
  });

  await test.step('For "Beta" choose blocked, without pressing Save', async () => {
    await board.status('Beta').selectOption('blocked');
    await expect(board.status('Beta')).toHaveValue('blocked');
  });

  await test.step('Set "Alpha" to passed and press Save in its row', async () => {
    await board.status('Alpha').selectOption('passed');
    await board.saveButton('Alpha').click();
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.status('Alpha')).toHaveValue('passed');
    await expect(board.status('Beta')).toHaveValue('untested');
    await expect(
      board.summary().filter({ hasText: /Passed 1.*Blocked 0.*Untested 1/ }),
      '"Alpha" is passed and "Beta" is untested.'
    ).toBeVisible();
  });
});
