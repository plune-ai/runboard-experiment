// spec: results/count-W3/casefiles/14be2c3c-b15b-4e80-9649-bf5855381cf7.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = 'The message "Add a note to a failed case" is shown. After the reload the note is still "No error message".';

test('The note of a failed case cannot be removed while it stays failed', { annotation: { type: "stableId", description: "10b7c3354a73" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start a run with it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await expect(board.runState()).toContainText('In progress');
  });

  await test.step('Save "Login" as "failed" with the note "No error message"', async () => {
    await board.saveResult('Login', 'failed', 'No error message');
    await expect(board.summary()).toContainText('Failed 1');
  });

  await test.step('Clear the note, keep "failed" and press Save; read the message', async () => {
    await board.saveResult('Login', 'failed', '');
    await expect(board.message().filter({ hasText: 'Add a note to a failed case' }), EXPECTED).toBeVisible();
    await expect(board.message()).toContainText('Add a note to a failed case');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.note('Login'), EXPECTED).toBeVisible();
    await expect(board.note('Login')).toHaveValue('No error message');
  });
});
