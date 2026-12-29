import { test, expect } from '@playwright/test';

test('AC-08 Finish run asks for confirmation when untested cases remain', { annotation: { type: "stableId", description: "8c465ac61c12" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  let dialogSeen = false;
  await test.step('Register a dialog handler that dismisses the dialog', async () => {
    page.once('dialog', async (dialog) => {
      dialogSeen = true;
      await dialog.dismiss();
    });
  });
  await test.step('Click Finish run', async () => {
    await page.getByRole('button', { name: 'Finish run', exact: true }).click();
  });
  await test.step('A dialog appeared and the run is not Finished', async () => {
    expect(dialogSeen).toBe(true);
    await expect(page.getByText('Finished', { exact: true })).toHaveCount(0);
  });
});
