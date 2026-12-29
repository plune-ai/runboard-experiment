// spec: results/count-W2/casefiles/52a9e91c-c554-4002-ae10-048c364bd5dd.md
import { test, expect } from '@playwright/test';
import { RunBoard } from '../pages/runboard.page';

test('Pressing Start run again after a lost answer does not create a second run', { annotation: { type: "stableId", description: "a5ee51dac4d0" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const rb = new RunBoard(page);

  await test.step('In a new empty workspace, signed in as Anna, add the case A1, select it and type the run name "Retry"', async () => {
    await rb.openWorkspace(rb.newWorkspaceName());
    await rb.signInAs('Anna');
    await rb.addCase('A1', 'medium');
    await expect(rb.row('A1')).toBeVisible();
    await rb.checkbox('A1').check();
    await rb.runName().fill('Retry');
    await expect(rb.runName()).toHaveValue('Retry');
  });

  await test.step('Let the first start request reach the server, but drop its answer in the browser', async () => {
    let dropped = false;
    await page.route(
      (url) => /run/i.test(url.pathname),
      async (route) => {
        if (route.request().method() === 'POST' && !dropped) {
          dropped = true;
          await route.fetch();
          await route.abort('failed');
        } else {
          await route.continue();
        }
      }
    );
  });

  await test.step('Press "Start run" and check that an error message is shown', async () => {
    await rb.startRunButton().click();
    await expect(rb.message()).toBeVisible();
  });

  await test.step('Press "Start run" again and wait until the run "Retry" is open', async () => {
    await rb.startRunButton().click();
    await expect(rb.runHeading()).toContainText('Retry');
  });

  await test.step('Open Runs', async () => {
    await rb.runsTab().click();
    await expect(rb.row('Retry'), 'The list holds exactly one run named "Retry"').toBeVisible();
    await expect(rb.row('Retry')).toHaveCount(1);
  });
});
