// spec: results/count-W2/casefiles/7a030a53-d46e-4159-b126-7ffb6a3ba560.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A saved result and note are there for another person in another browser', { annotation: { type: "stableId", description: "ca149bc5e804" } }, async ({ page, browser }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const workspace = board.newWorkspaceName();

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1 and B1', async () => {
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('A1', 'medium');
    await expect(board.row('A1')).toBeVisible();
    await board.addCase('B1', 'medium');
    await expect(board.row('B1')).toBeVisible();
  });

  await test.step('Select both and start the run "Shared"', async () => {
    await board.startRun('Shared', ['A1', 'B1']);
    await expect(board.runHeading()).toBeVisible();
  });

  await test.step('Save A1 as failed with the note "Error 500 after Pay"', async () => {
    await board.saveResult('A1', 'failed', 'Error 500 after Pay');
    await expect(board.summary()).toContainText('Failed 1');
  });

  const context2 = await browser.newContext();
  const page2 = await context2.newPage();
  const board2 = new RunBoard(page2);

  await test.step('Open the same workspace in a second browser session without shared cookies', async () => {
    await board2.openWorkspace(workspace);
  });

  await test.step('Open Runs there and open "Shared"', async () => {
    await board2.runsTab().click();
    await board2.runLink('Shared').click();
    await expect(board2.status('A1')).toHaveValue('failed');
    await expect(board2.note('A1')).toHaveValue('Error 500 after Pay');
    await expect(board2.status('B1')).toHaveValue('untested');
    await expect(board2.row('A1'), 'In the second browser A1 is failed with the note "Error 500 after Pay", and B1 is untested').toBeVisible();
  });

  await context2.close();
});
