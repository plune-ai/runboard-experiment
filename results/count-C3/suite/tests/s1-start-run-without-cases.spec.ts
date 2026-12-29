import { test, expect } from '@playwright/test';

test('Start run without selected cases shows Select at least one case', { annotation: { type: "stableId", description: "6505f8e48db3" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo');
  await test.step('Enter a run name', async () => {
    await page.getByRole('textbox', { name: 'Run name', exact: true }).fill('Smoke run');
  });
  await test.step('Click Start run', async () => {
    await page.getByRole('button', { name: 'Start run', exact: true }).click();
  });
  await test.step('Check the message', async () => {
    await expect(page.getByText('Select at least one case', { exact: true })).toBeVisible();
  });
});
