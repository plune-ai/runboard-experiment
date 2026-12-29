import { test, expect } from '@playwright/test';

test('Typing a note fills the note field', { annotation: { type: "stableId", description: "6431bf5b4811" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  const note = page.getByRole('textbox', { name: 'Note for Reset the password', exact: true });
  await test.step('Type note', async () => {
    await note.fill('Checked on Chrome');
  });
  await test.step('Verify note', async () => {
    await expect(note).toHaveValue('Checked on Chrome');
  });
});
