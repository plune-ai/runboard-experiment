// the page object itself is tried once on the correct build, before any money is spent on tests that use it
import { test, expect } from '@playwright/test'; import { RunBoard } from './pages/runboard.page';
test('page object', async ({ page }) => {
  const b = new RunBoard(page); await b.openWorkspace(b.newWorkspaceName());
  for (const t of ['Prüfung, "A"', 'B']) { await b.addCase(t, 'high'); await expect(b.row(t)).toBeVisible(); }
  await b.renameCase('B', 'C'); await expect(b.row('C')).toBeVisible(); await b.selectAll().check(); await b.selectAll().uncheck();
  await b.startRun('Run', ['Prüfung, "A"', 'C']); await expect(b.runHeading()).toHaveText('Run'); await expect(b.runState()).toHaveText('In progress'); await expect(b.runTime()).toHaveText('Running for 0 min');
  await b.saveResult('C', 'failed', 'x'); await expect(b.summary()).toContainText('Failed 1'); await expect(b.status('C')).toHaveValue('failed'); await expect(b.note('C')).toHaveValue('x');
  const d = page.waitForEvent('download'); await b.exportLink().click(); await d;
  page.once('dialog', d => d.accept()); await b.finishRunButton().click(); await expect(b.runState()).toHaveText('Finished');
  await b.runsTab().click(); await expect(b.runLink('Run')).toBeVisible(); await b.casesTab().click(); await b.archiveButton('C').click(); await expect(b.row('C')).toHaveCount(0);
  await b.signInAs('Vera'); await expect(b.addCaseButton()).toBeHidden(); await expect(b.message()).toBeEmpty();
});
