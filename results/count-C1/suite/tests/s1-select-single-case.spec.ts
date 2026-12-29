import { test, expect } from '@playwright/test';

test('Selecting a single case checks its row checkbox', { annotation: { type: "stableId", description: "8ec1a0b16878" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  const box = page.getByRole('checkbox', { name: 'Select Login with a valid password', exact: true });
  await test.step('Checkbox is initially unchecked', async () => {
    await expect(box).not.toBeChecked();
  });
  await test.step('Click the checkbox', async () => {
    await box.click();
    await expect(box).toBeChecked();
  });
});
