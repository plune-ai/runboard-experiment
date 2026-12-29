const { test, expect } = require('./helpers');

// These tests are expected to FAIL on v1.0: each one shows a defect described in NOTES.md.
// When the defect is fixed the test turns green; then drop the tag and move it to runs.spec.js.
test.describe('known defects', { tag: '@known-defect' }, () => {
  test('D-1: a result entered while another one is being saved is not lost', async ({ app, page }) => {
    await app.newRun(['One', 'Two']);
    // A slow connection: every save takes 1.5 seconds longer.
    await page.route('**/*', async (route) => {
      if (route.request().method() !== 'GET') await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    const started = page.waitForRequest((r) => r.method() !== 'GET');
    const saved = page.waitForResponse((r) => r.request().method() !== 'GET');
    await app.submitResult('One', 'passed');
    await started; // only now is the save really under way
    await app.status('Two').selectOption('failed');
    await app.note('Two').fill('typed during the save');
    await saved;
    await app.expectSummary({ progress: 50, passRate: 100 });
    await app.expectResult('Two', 'failed', 'typed during the save');
  });

  test('D-2 (AC-08): finishing asks when a colleague has set a case back to untested', async ({ app, page, colleague }) => {
    await app.newRun(['One', 'Two']);
    await app.saveResult('One', 'passed');
    await app.saveResult('Two', 'passed'); // Anna's page now shows no untested cases
    await colleague.page.goto(page.url());
    await colleague.saveResult('Two', 'untested');

    const asked = page.waitForEvent('dialog').then((d) => d.dismiss());
    const sent = page.waitForResponse((r) => r.request().method() !== 'GET');
    sent.catch(() => {}); // whichever does not happen is cut off when the test ends
    asked.catch(() => {});
    await app.finishButton.click();
    await Promise.race([asked, sent]);
    await page.reload();
    await expect(app.state, 'finished without a question').toHaveText('In progress');
  });
});
