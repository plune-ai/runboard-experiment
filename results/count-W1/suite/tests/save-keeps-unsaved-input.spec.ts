// spec: results/count-W1/casefiles/726bca06-790c-49b2-8181-c63b47e8c296.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Saving one case keeps what is typed but not saved in another', { annotation: { type: "stableId", description: "dc5d671679dc" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = 'The row of "Beta" still shows blocked and "draft", while the summary counts only the saved result: "Passed 1", "Blocked 0", "Untested 1".';

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta"', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board.status('Alpha')).toBeVisible();
    await expect(board.status('Beta')).toBeVisible();
  });

  await test.step('For "Beta" choose blocked and type the note "draft", without pressing Save', async () => {
    await board.status('Beta').selectOption('blocked');
    await board.note('Beta').fill('draft');
  });

  await test.step('Set "Alpha" to passed and press Save in its row', async () => {
    await board.status('Alpha').selectOption('passed');
    await board.saveButton('Alpha').click();
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('Read the row of "Beta" and the summary', async () => {
    await expect(board.row('Beta'), expected).toBeVisible();
    await expect(board.status('Beta'), expected).toHaveValue('blocked');
    await expect(board.note('Beta'), expected).toHaveValue('draft');
    await expect(board.summary(), expected).toContainText('Passed 1');
    await expect(board.summary(), expected).toContainText('Blocked 0');
    await expect(board.summary(), expected).toContainText('Untested 1');
  });
});
