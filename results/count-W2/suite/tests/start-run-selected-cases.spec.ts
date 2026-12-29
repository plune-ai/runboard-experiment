// spec: results/count-W2/casefiles/e6a67e79-eb9b-4c8d-a6de-7d82a16f40c2.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('A new run opens with exactly the selected cases, all untested', { annotation: { type: "stableId", description: "9a3b766fa7ba" } }, async ({ page }) => {
  const rb = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the cases A1, B1 and C1', async () => {
    await rb.openWorkspace(rb.newWorkspaceName());
    await rb.signInAs('Anna');
    await rb.addCase('A1', 'medium');
    await expect(rb.row('A1')).toBeVisible();
    await rb.addCase('B1', 'medium');
    await expect(rb.row('B1')).toBeVisible();
    await rb.addCase('C1', 'medium');
    await expect(rb.row('C1')).toBeVisible();
  });

  await test.step('Select A1 and C1 and check that "2 selected" is shown', async () => {
    await rb.checkbox('A1').check();
    await rb.checkbox('C1').check();
    await expect(page.getByText('2 selected', { exact: true })).toBeVisible();
  });

  await test.step('Type the run name "Smoke" and press "Start run"', async () => {
    await rb.runName().fill('Smoke');
    await rb.startRunButton().click();

    await expect(rb.runHeading()).toContainText('Smoke');
    await expect(
      rb.runState().filter({ hasText: 'In progress' }),
      'The run "Smoke" opens "In progress" with A1 and C1 only, both untested with empty notes; the summary reads "Progress 0% · Pass rate n/a · Passed 0 · Failed 0 · Blocked 0 · Untested 2"'
    ).toBeVisible();
    await expect(rb.rows()).toHaveCount(2);
    await expect(rb.row('A1')).toBeVisible();
    await expect(rb.row('C1')).toBeVisible();
    await expect(rb.status('A1')).toHaveValue('untested');
    await expect(rb.status('C1')).toHaveValue('untested');
    await expect(rb.note('A1')).toHaveValue('');
    await expect(rb.note('C1')).toHaveValue('');
    await expect(
      rb.summary().filter({ hasText: 'Progress 0% · Pass rate n/a · Passed 0 · Failed 0 · Blocked 0 · Untested 2' }),
      'The run "Smoke" opens "In progress" with A1 and C1 only, both untested with empty notes; the summary reads "Progress 0% · Pass rate n/a · Passed 0 · Failed 0 · Blocked 0 · Untested 2"'
    ).toBeVisible();
  });
});
