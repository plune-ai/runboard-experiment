import { test, expect } from '@playwright/test';

test('Start run without a name shows Run name is required', { annotation: { type: "stableId", description: "64db2c1e2ee4" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Select a case and leave Run name empty', async () => {
    await page.getByRole('checkbox', { name: 'Select Reset the password', exact: true }).click();
  });
  await test.step('Click Start run', async () => {
    await page.getByRole('button', { name: 'Start run', exact: true }).click();
  });
  await test.step('Check the message', async () => {
    await expect(page.getByText('Run name is required', { exact: true })).toBeVisible();
  });
});
