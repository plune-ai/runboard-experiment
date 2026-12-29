// spec: results/count-W2/casefiles/70f732f4-d233-41ef-93d7-b2ffc92161f6.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Search treats special characters as plain text', { annotation: { type: "stableId", description: "0d3244435c85" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases "a.b", "axb" and "100% done"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('a.b');
    await expect(board.row('a.b')).toBeVisible();
    await board.addCase('axb');
    await expect(board.row('axb')).toBeVisible();
    await board.addCase('100% done');
    await expect(board.row('100% done')).toBeVisible();
  });

  await test.step('Type "a.b" in Search and check that only "a.b" is shown', async () => {
    await board.search().fill('a.b');
    await expect(board.row('a.b')).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
  });

  await test.step('Type "%" in Search and check that only "100% done" is shown', async () => {
    await board.search().fill('%');
    await expect(board.row('100% done')).toBeVisible();
    await expect(board.rows()).toHaveCount(1);
  });

  await test.step('Type "(" in Search', async () => {
    await board.search().fill('(');
    await expect(board.row('No cases'), 'The list reads "No cases" and no error is shown').toBeVisible();
    await expect(board.message()).toBeEmpty();
  });
});
