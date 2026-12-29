// spec: results/count-W3/casefiles/5a3b6b46-0e25-4f50-a043-74e1b4424449.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Enter in the title and run name fields submits the form', { annotation: { type: "stableId", description: "615b629923a8" } }, async ({ page }) => {
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('As Anna, open a new empty workspace', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await expect(board.userSwitch()).toHaveValue('anna');
  });

  await test.step('Type "Login" into Title and press Enter', async () => {
    await board.title().fill('Login');
    await board.title().press('Enter');
    await expect(board.row('Login')).toBeVisible();
  });

  await test.step('Select "Login", type "Release 1" into Run name and press Enter', async () => {
    await board.checkbox('Login').check();
    await board.runName().fill('Release 1');
    await board.runName().press('Enter');
    await expect(board.runHeading().filter({ hasText: 'Release 1' }), 'The case is added, and the run "Release 1" opens with "Login".').toBeVisible();
    await expect(board.status('Login'), 'The case is added, and the run "Release 1" opens with "Login".').toBeVisible();
  });
});
