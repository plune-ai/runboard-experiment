import { test, expect } from '@playwright/test';

test('Finish run with untested cases asks for confirmation; dismissing keeps run open', { annotation: { type: "stableId", description: "7276b3303923" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  let dialogShown = false;
  await test.step('Click Finish run and dismiss the dialog', async () => {
    page.once('dialog', async (dialog) => {
      dialogShown = true;
      await dialog.dismiss();
    });
    await page.getByRole('button', { name: 'Finish run', exact: true }).click();
  });
  await test.step('Verify run remains open', async () => {
    await expect(page.getByRole('button', { name: 'Finish run', exact: true })).toBeVisible();
    await expect(page.getByText('Finished', { exact: true })).toHaveCount(0);
    expect(dialogShown).toBe(true);
  });
});
