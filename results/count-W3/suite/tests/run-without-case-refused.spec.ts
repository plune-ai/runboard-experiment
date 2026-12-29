// spec: results/count-W3/casefiles/f04c05d3-d5ba-4402-bf71-65ea422b876c.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A run without a selected case is refused', { annotation: { type: "stableId", description: "fdc1ea72e542" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const expected = '"Select at least one case" is shown and the list reads "No runs".';

  await test.step('As Anna, open a new empty workspace and add the case "Login", but do not select it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login', 'medium');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Type the run name "Release 1" and press "Start run"; read the message', async () => {
    await board.runName().fill('Release 1');
    await board.startRunButton().click();
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message()).toContainText('Select at least one case');
  });

  await test.step('Open "Runs"', async () => {
    await board.runsTab().click();
    await expect(board.row('No runs'), expected).toBeVisible();
  });
});
