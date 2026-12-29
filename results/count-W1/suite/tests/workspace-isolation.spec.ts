// spec: results/count-W1/casefiles/eb492280-0d1a-4011-b8d5-a87a4e81d0a9.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test.use({ baseURL: (process.env.BASE_URL ?? '') + '' });

test('One workspace does not show the data of another', { annotation: { type: "stableId", description: "3a0cc05a72c6" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const firstWorkspace = board.newWorkspaceName();
  const secondWorkspace = board.newWorkspaceName();
  let runHash = '';

  await test.step('As Anna, in a new workspace, add the case "Secret", start the run "Private" with it and note the end of the run\'s address (#/runs/<number>)', async () => {
    await board.openWorkspace(firstWorkspace);
    await board.signInAs('Anna');
    await board.addCase('Secret', 'medium');
    await expect(board.row('Secret')).toBeVisible();
    await board.startRun('Private', ['Secret']);
    await expect(page).toHaveURL(/#\/runs\/\d+/);
    await expect(board.runHeading()).toBeVisible();
    runHash = new URL(page.url()).hash;
    expect(runHash).toMatch(/^#\/runs\/\d+$/);
  });

  await test.step('Open a second new workspace and look at the Cases and Runs tabs', async () => {
    await board.openWorkspace(secondWorkspace);
    await board.casesTab().click();
    await expect(board.row('No cases'), 'The second workspace reads "No cases" and "No runs", and the run address there shows "Run not found". The first workspace still has the case "Secret" and the run "Private".').toBeVisible();
    await board.runsTab().click();
    await expect(board.row('No runs'), 'The second workspace reads "No cases" and "No runs", and the run address there shows "Run not found". The first workspace still has the case "Secret" and the run "Private".').toBeVisible();
  });

  await test.step('In the second workspace open the address with the same ending', async () => {
    await page.goto('/' + secondWorkspace + runHash);
    await expect(page.getByText('Run not found', { exact: true }), 'The second workspace reads "No cases" and "No runs", and the run address there shows "Run not found". The first workspace still has the case "Secret" and the run "Private".').toBeVisible();
  });

  await test.step('Open the first workspace again', async () => {
    await board.openWorkspace(firstWorkspace);
    await board.casesTab().click();
    await expect(board.row('Secret'), 'The second workspace reads "No cases" and "No runs", and the run address there shows "Run not found". The first workspace still has the case "Secret" and the run "Private".').toBeVisible();
    await board.runsTab().click();
    await expect(board.row('Private'), 'The second workspace reads "No cases" and "No runs", and the run address there shows "Run not found". The first workspace still has the case "Secret" and the run "Private".').toBeVisible();
  });
});
