// spec: results/count-W3/casefiles/900e32b2-e149-4f0a-83c7-00d861f6c4b9.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

const EXPECTED = 'The run reads "Finished" on its page and in the list. "One" is "passed", "Two" is "untested", and every status, note, Save button and "Finish run" is disabled.';

test('A confirmed finish closes the run for changes', { annotation: { type: "stableId", description: "633078796df9" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const rb = new RunBoard(page);
  const runName = 'Run ' + Date.now().toString(36);

  await test.step('As Anna, open a new empty workspace, add the cases "One" and "Two", and start a run with both', async () => {
    await rb.openWorkspace(rb.newWorkspaceName());
    await rb.signInAs('Anna');
    await rb.addCase('One', 'medium');
    await expect(rb.row('One')).toBeVisible();
    await rb.addCase('Two', 'medium');
    await expect(rb.row('Two')).toBeVisible();
    await rb.startRun(runName, ['One', 'Two']);
    await expect(rb.runState().filter({ hasText: 'In progress' })).toBeVisible();
  });

  await test.step('Save "One" as "passed"', async () => {
    await rb.saveResult('One', 'passed', 'ok');
    await expect(rb.summary()).toContainText('Passed 1');
  });

  await test.step('Press "Finish run" and confirm', async () => {
    page.once('dialog', (d) => d.accept());
    await rb.finishRunButton().click();
    await expect(rb.runState().filter({ hasText: 'Finished' })).toBeVisible();
  });

  await test.step('Reload the page and look at the run', async () => {
    await page.reload();
    await expect(rb.runState().filter({ hasText: 'Finished' }), EXPECTED).toBeVisible();
    await expect(rb.status('One'), EXPECTED).toHaveValue('passed');
    await expect(rb.status('Two'), EXPECTED).toHaveValue('untested');
    await expect(rb.status('One'), EXPECTED).toBeDisabled();
    await expect(rb.status('Two'), EXPECTED).toBeDisabled();
    await expect(rb.note('One'), EXPECTED).toBeDisabled();
    await expect(rb.note('Two'), EXPECTED).toBeDisabled();
    await expect(rb.saveButton('One'), EXPECTED).toBeDisabled();
    await expect(rb.saveButton('Two'), EXPECTED).toBeDisabled();
    await expect(rb.finishRunButton(), EXPECTED).toBeDisabled();
  });

  await test.step('Open "Runs" and look at its row', async () => {
    await rb.runsTab().click();
    const row = rb.rows().filter({ hasText: runName });
    await expect(row.filter({ hasText: 'Finished' }), EXPECTED).toBeVisible();
  });
});
