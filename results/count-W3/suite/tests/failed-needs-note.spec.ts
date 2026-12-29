// spec: results/count-W3/casefiles/dc56f045-546d-428c-8ca5-3a3614907280.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Failed without a note is refused and the earlier result stays', { annotation: { type: "stableId", description: "a11ec629e287" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const expected = 'Both tries show "Add a note to a failed case". After the reload "Login" is "passed" and the pass rate is 100%.';

  await test.step('As Anna, open a new empty workspace, add the case "Login" and start a run with it', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase('Login');
    await board.startRun('Run 1', ['Login']);
    await expect(board.status('Login')).toBeVisible();
  });

  await test.step('Set "Login" to "passed" and press Save', async () => {
    await board.saveResult('Login', 'passed', '');
    await expect(board.summary()).toContainText('Pass rate 100%');
  });

  await test.step('Set it to "failed", leave the note empty and press Save; read the message', async () => {
    await board.saveResult('Login', 'failed', '');
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message(), expected).toContainText('Add a note to a failed case');
  });

  await test.step('Type three spaces as the note and press Save; read the message', async () => {
    await board.saveResult('Login', 'failed', '   ');
    await expect(board.message(), expected).toBeVisible();
    await expect(board.message(), expected).toContainText('Add a note to a failed case');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.status('Login'), expected).toBeVisible();
    await expect(board.status('Login'), expected).toHaveValue('passed');
    await expect(board.summary(), expected).toBeVisible();
    await expect(board.summary(), expected).toContainText('Pass rate 100%');
  });
});
