import { test, expect } from '@playwright/test';

test('Typing a note fills the note field', { annotation: { type: "stableId", description: "241afa92fc0d" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  const note = page.getByRole('textbox', { name: 'Note for Reset the password', exact: true });
  await test.step('Type a note', async () => {
    await note.fill('Checked on staging');
  });
  await test.step('The field contains the note', async () => {
    await expect(note).toHaveValue('Checked on staging');
  });
});
