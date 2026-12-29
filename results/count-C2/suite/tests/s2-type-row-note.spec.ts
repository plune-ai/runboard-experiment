import { test, expect } from '@playwright/test';

test('Typing a note into a row note field shows the text', { annotation: { type: "stableId", description: "488dc2706296" } }, async ({ page }) => {
  await page.goto((process.env.BASE_URL ?? '') + '/demo#/runs/6');
  const note = page.getByRole('textbox', { name: 'Note for Reset the password', exact: true });
  await test.step('Click and type the note', async () => {
    await note.click();
    await note.pressSequentially('Reset link not sent');
  });
  await test.step('Verify note text', async () => {
    await expect(note).toHaveValue('Reset link not sent');
  });
});
