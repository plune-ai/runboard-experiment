// spec: results/count-W1/casefiles/6be17e40-7723-4abd-a1c2-baa217d1e4f1.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = 'The run reads "Finished". All status lists, notes, Save buttons and the Finish run button are disabled. Alpha is passed, Beta is untested, and the summary reads "Progress 50% · Pass rate 100%".';

test('A finished run reads Finished and is locked, with its results unchanged', { annotation: { type: "stableId", description: "e453ffb7f62d" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, in a new workspace, start a run with the cases "Alpha" and "Beta" and save Alpha as passed', async () => {
    const workspace = board.newWorkspaceName();
    await board.openWorkspace(workspace);
    await board.signInAs('Anna');
    await board.addCase('Alpha', 'medium');
    await expect(board.row('Alpha')).toBeVisible();
    await board.addCase('Beta', 'medium');
    await expect(board.row('Beta')).toBeVisible();
    await board.startRun('Run 1', ['Alpha', 'Beta']);
    await expect(board.status('Alpha')).toBeVisible();
    await board.saveResult('Alpha', 'passed');
    await expect(board.summary()).toContainText('Progress 50%');
  });

  await test.step('Press Finish run and accept the confirmation', async () => {
    page.once('dialog', (d) => d.accept());
    await board.finishRunButton().click();
    await expect(board.runState()).toContainText('Finished');
  });

  await test.step('Reload the page', async () => {
    await page.reload();
    await expect(board.runState()).toContainText('Finished');
  });

  await test.step('Try to change a status, change a note, press Save and press Finish run', async () => {
    await expect(board.runState().filter({ hasText: 'Finished' }), EXPECTED).toBeVisible();
    await expect(board.status('Alpha'), EXPECTED).toBeDisabled();
    await expect(board.status('Beta'), EXPECTED).toBeDisabled();
    await expect(board.note('Alpha'), EXPECTED).toBeDisabled();
    await expect(board.note('Beta'), EXPECTED).toBeDisabled();
    await expect(board.saveButton('Alpha'), EXPECTED).toBeDisabled();
    await expect(board.saveButton('Beta'), EXPECTED).toBeDisabled();
    await expect(board.finishRunButton(), EXPECTED).toBeDisabled();
    await expect(board.status('Alpha'), EXPECTED).toHaveValue('passed');
    await expect(board.status('Beta'), EXPECTED).toHaveValue('untested');
    await expect(board.summary().filter({ hasText: 'Progress 50% · Pass rate 100%' }), EXPECTED).toBeVisible();
  });
});
