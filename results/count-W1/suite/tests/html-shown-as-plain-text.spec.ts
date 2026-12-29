// spec: results/count-W1/casefiles/48f20b4f-d302-4c1b-af94-db5bc14e00bd.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('HTML in a title or a note is shown as plain text', { annotation: { type: "stableId", description: "fbe803ba9b76" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const board = new RunBoard(page);
  const title = '<b>Bold</b> & "quoted"';
  const note = '<i>x</i> "y"';
  const expected = 'The title reads <b>Bold</b> & "quoted" in the list and in the run, and the note reads <i>x</i> "y", character for character. Nothing is shown in bold.';

  await test.step('Open a new workspace as Anna and add the case <b>Bold</b> & "quoted"', async () => {
    await board.openWorkspace(board.newWorkspaceName());
    await board.signInAs('Anna');
    await board.addCase(title);
  });

  await test.step('Read its title in the list', async () => {
    await expect(board.row(title), expected).toBeVisible();
  });

  await test.step('Select it and start the run "Markup"', async () => {
    await board.startRun('Markup', [title]);
    await expect(board.runHeading()).toContainText('Markup');
  });

  await test.step('On the run page choose blocked, enter the note <i>x</i> "y" and press Save', async () => {
    await board.saveResult(title, 'blocked', note);
    await expect(board.summary()).toContainText('Blocked 1');
  });

  await test.step('Reload the page and read the title and the note', async () => {
    await page.reload();
    await expect(board.row(title), expected).toBeVisible();
    await expect(board.note(title), expected).toBeVisible();
    await expect(board.note(title)).toHaveValue(note);
  });
});
