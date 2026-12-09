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

test('Home page has a language picker that switches the app to Dutch', async ({ page }) => {
  // Onboard in English and land on Home.
  await page.goto('/');
  await page.getByRole('button', { name: /8–10/i }).click();
  await page.getByRole('button', { name: /start exploring/i }).click();

  // Home is English and shows its own (in-body) language picker.
  await expect(page.getByRole('heading', { name: /welcome/i })).toBeVisible();
  const picker = page.getByRole('main').getByLabel(/language/i);
  await expect(picker).toBeVisible();

  // Switching to Dutch from Home translates the home tiles in place…
  await picker.selectOption('nl');
  await expect(page.getByRole('link', { name: /ontdek de wereld/i })).toBeVisible();

  // …and persists across a reload.
  await page.reload();
  await expect(page.getByRole('link', { name: /ontdek de wereld/i })).toBeVisible();
});

test('Global header language picker switches the app from any screen', async ({ page }) => {
  // Onboard in English and land on Home.
  await page.goto('/');
  await page.getByRole('button', { name: /8–10/i }).click();
  await page.getByRole('button', { name: /start exploring/i }).click();

  // The header (banner) carries its own compact picker, present on every screen.
  const headerPicker = page.getByRole('banner').getByLabel(/language/i);
  await expect(headerPicker).toBeVisible();

  // Switching it to Dutch translates the app shell (nav) in place…
  await headerPicker.selectOption('nl');
  await expect(
    page.getByRole('navigation', { name: /primary/i }).getByRole('link', { name: 'Instellingen' })
  ).toBeVisible();

  // …and the header picker stays available on another screen, still set to Dutch.
  await page
    .getByRole('navigation', { name: /primary/i })
    .getByRole('link', { name: 'Instellingen' })
    .click();
  await expect(page.getByRole('banner').getByLabel(/taal|language/i)).toHaveValue('nl');
});
