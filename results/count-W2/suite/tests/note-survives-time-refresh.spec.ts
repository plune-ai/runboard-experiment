// spec: results/count-W2/casefiles/e603feb3-eec4-495b-83fc-0d6dad6ddc53.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A note being typed stays while the running time refreshes', { annotation: { type: "stableId", description: "b0e747ffe89d" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1');
    await expect(board.row('A1')).toBeVisible();
  });

  await test.step('Select it and start the run "Typing"', async () => {
    await board.startRun('Typing', ['A1']);
    await expect(board.runState()).toContainText('In progress');
    await expect(board.note('A1')).toBeVisible();
  });

  await test.step('Type "half a sentence" in the note of A1 and do not save', async () => {
    await board.note('A1').fill('half a sentence');
    await expect(board.note('A1')).toHaveValue('half a sentence');
    await expect(board.note('A1')).toBeFocused();
  });

  await test.step('Wait 11 seconds without touching the page', async () => {
    const start = Date.now();
    await page.waitForFunction((t) => Date.now() - t > 11000, start, { timeout: 20000, polling: 500 });
    await expect(board.note('A1'), 'The note of A1 still holds "half a sentence" and the cursor is still in it').toHaveValue('half a sentence');
    await expect(board.note('A1'), 'The note of A1 still holds "half a sentence" and the cursor is still in it').toBeFocused();
  });
});
