// spec: results/count-W1/casefiles/87659e20-460b-48be-b3da-9819e83f9012.md
import { test, expect } from '@playwright/test';
import { readFile } from 'fs/promises';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = 'Vera sees the run with its result, but the status list, note, Save and Finish run are disabled. The file holds "Login,passed,ok". The Cases tab shows "Login" without Add case, Rename, Archive or Start run.';

test('Vera can look and export but change nothing', { annotation: { type: "stableId", description: "0e5e34945b8a" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);

  await test.step('As Anna, in a new workspace, add the case "Login", start a run with it and save it as passed with the note "ok"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.addCase('Login');
    await expect(board.row('Login')).toBeVisible();
    await board.startRun('Run 1', ['Login']);
    await board.saveResult('Login', 'passed', 'ok');
    await expect(board.summary()).toContainText('Passed 1');
  });

  await test.step('On the run page choose Vera (viewer) under Signed in as and look at the controls', async () => {
    await board.signInAs('Vera');
    await expect(board.summary(), EXPECTED).toBeVisible();
    await expect(board.summary()).toContainText('Passed 1');
    await expect(board.status('Login')).toBeDisabled();
    await expect(board.note('Login')).toBeDisabled();
    await expect(board.saveButton('Login')).toBeDisabled();
    await expect(board.finishRunButton()).toBeDisabled();
  });

  await test.step('Press Export CSV and open the file as text', async () => {
    await expect(board.exportLink(), EXPECTED).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await board.exportLink().click();
    const download = await downloadPromise;
    const path = await download.path();
    const text = await readFile(path, 'utf-8');
    expect(text).toContain('Login,passed,ok');
  });

  await test.step('Open the Cases tab and look at the list and its controls', async () => {
    await board.casesTab().click();
    await expect(board.row('Login'), EXPECTED).toBeVisible();
    await expect(board.addCaseButton()).toBeHidden();
    await expect(board.renameButton('Login')).toBeHidden();
    await expect(board.archiveButton('Login')).toBeHidden();
    await expect(board.startRunButton()).toBeHidden();
  });
});
