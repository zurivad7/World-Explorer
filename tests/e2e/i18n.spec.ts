import { expect, test } from '@playwright/test';

test('Onboarding: switching to Dutch translates the UI and persists across reload', async ({
  page,
}) => {
  await page.goto('/');

  // Default is English.
  await expect(page.getByRole('button', { name: /start exploring/i })).toBeVisible();

  // Switch the language picker to Dutch.
  await page.getByLabel(/language/i).selectOption('nl');

  // UI is now Dutch: the start button and age options are translated.
  await expect(page.getByRole('button', { name: /begin met ontdekken/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /5–7 jaar/i })).toBeVisible();

  // The choice persists across a reload (cached by the i18n detector).
  await page.reload();
  await expect(page.getByRole('button', { name: /begin met ontdekken/i })).toBeVisible();
});

test('Dutch choice made at onboarding is saved to the profile and kept in the app', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel(/taal|language/i).selectOption('nl');

  // Complete onboarding in Dutch.
  await page.getByRole('button', { name: /11–13 jaar/i }).click();
  await page.getByRole('button', { name: /begin met ontdekken/i }).click();

  // The primary nav is translated (Instellingen = Settings), confirming the app shell
  // picked up the persisted language.
  await expect(
    page.getByRole('navigation', { name: /primary/i }).getByRole('link', { name: 'Instellingen' })
  ).toBeVisible();
});
