// spec: results/count-W1/casefiles/4c0cfc84-0a1b-4cb1-898d-f48bee666a3d.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const expected = 'The list shows 120 cases. The run lists 120 cases and its summary reads "Untested 120".';

test('A list of 120 cases is shown in full and fits into one run', { annotation: { type: "stableId", description: "ca542aa78abc" } }, async ({ page }) => {
  test.setTimeout(300000);
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('Open a new workspace as Anna and add 120 cases, "Case 1" to "Case 120" (they may be created through the server to save time), then reload the page', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    for (let i = 1; i <= 120; i++) {
      const title = 'Case ' + i;
      await board.addCase(title, 'medium');
      await expect(board.row(title)).toBeVisible();
    }
    await page.reload();
    await expect(board.search()).toBeVisible();
  });

  await test.step('Count the rows of the list', async () => {
    await expect(board.rows(), expected).toHaveCount(120);
  });

  await test.step('Tick Select all, enter the run name "Big" and press Start run', async () => {
    await board.selectAll().check();
    await board.runName().fill('Big');
    await board.startRunButton().click();
  });

  await test.step('Count the cases of the run', async () => {
    await expect(board.summary(), expected).toBeVisible();
    await expect(board.summary(), expected).toContainText('Untested 120');
    await expect(board.rows(), expected).toHaveCount(120);
  });
});
