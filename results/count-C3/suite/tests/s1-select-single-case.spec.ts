import { test, expect } from '@playwright/test';

test('Selecting a single case checks its checkbox', { annotation: { type: "stableId", description: "254d6b9faf40" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const checkbox = page.getByRole('checkbox', { name: 'Select Login with a valid password', exact: true });
  await test.step('Click the checkbox', async () => {
    await expect(checkbox).not.toBeChecked();
    await checkbox.click();
  });
  await test.step('Check it is checked', async () => {
    await expect(checkbox).toBeChecked();
  });
});
