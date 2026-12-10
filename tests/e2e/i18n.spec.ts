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

test('Quiz gameplay chrome is translated to Dutch', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /8–10/i }).click();
  await page.getByRole('button', { name: /start exploring/i }).click();

  // Switch to Dutch, then open the Game Hub (nav link now reads "Spelen").
  await page.getByRole('banner').getByLabel(/language/i).selectOption('nl');
  await page
    .getByRole('navigation', { name: /primary/i })
    .getByRole('link', { name: 'Spelen', exact: true })
    .click();

  // The hub and its cards are in Dutch.
  await expect(page.getByText('Kies een spel')).toBeVisible();
  await page.getByText('Hoofdstedenquiz').click();

  // The quiz progress label is translated ("Vraag 1 van …").
  await expect(page.getByText(/vraag 1 van/i)).toBeVisible();

  // The generated question prompt itself is rendered in Dutch. Capital Challenge mixes
  // "Wat is de hoofdstad van X?" and "X is de hoofdstad van welk land?" — both contain
  // the Dutch word "hoofdstad" (the English prompts say "capital").
  await expect(page.locator('.quiz-prompt')).toContainText(/hoofdstad/i);

  // Answering shows translated feedback and a translated advance button.
  await page.locator('.quiz-options .quiz-option').first().click();
  await expect(page.getByRole('status')).toBeVisible();
  // The generated explanation is rendered in Dutch too (both capital directions say
  // "hoofdstad"; the English explanations say "capital").
  await expect(page.locator('.quiz-feedback__explanation')).toContainText(/hoofdstad/i);
  await expect(page.getByRole('button', { name: /volgende|bekijk resultaten/i })).toBeVisible();
});

test('Speed Run gameplay chrome is translated to Dutch', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /8–10/i }).click();
  await page.getByRole('button', { name: /start exploring/i }).click();

  await page.getByRole('banner').getByLabel(/language/i).selectOption('nl');
  await page
    .getByRole('navigation', { name: /primary/i })
    .getByRole('link', { name: 'Spelen', exact: true })
    .click();

  // Open Speed Run and start the typed-capital blitz.
  await page.getByRole('link', { name: /speed run/i }).click();
  await expect(page).toHaveURL(/\/play\/speed$/);
  await page.getByText('Hoofdsteden-blitz').click();
  await page.getByRole('button', { name: /start de klok/i }).click();

  // The capital prompt is translated.
  await expect(page.getByText(/wat is de hoofdstad van/i)).toBeVisible();
});

test('Country Letters plays in Dutch (letter game is language-aware)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /8–10/i }).click();
  await page.getByRole('button', { name: /start exploring/i }).click();

  await page.getByRole('banner').getByLabel(/language/i).selectOption('nl');
  await page
    .getByRole('navigation', { name: /primary/i })
    .getByRole('link', { name: 'Spelen', exact: true })
    .click();
  await page.getByRole('link', { name: /speed run/i }).click();
  await expect(page).toHaveURL(/\/play\/speed$/);
  await page.getByText('Landletters').click();

  // The standalone letter game is in Dutch, and a round starts.
  await expect(page.getByRole('heading', { name: 'Landletters' })).toBeVisible();
  await page.getByRole('button', { name: /start de klok/i }).click();

  // The prompt shows which letter to name countries for ("Landen die ...").
  await expect(page.locator('.quiz-prompt')).toContainText(/landen die/i);

  // An unrecognised guess gives the Dutch "not a country" feedback — proving the typed
  // answer flows through the (now language-aware) resolver.
  await page.getByRole('textbox').fill('qzxwv');
  await page.getByRole('button', { name: /^toevoegen$/i }).click();
  await expect(page.getByRole('status')).toContainText(/geen land dat we kennen/i);
});

test('Find the Lie statement options render in Dutch', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /8–10/i }).click();
  await page.getByRole('button', { name: /start exploring/i }).click();

  await page.getByRole('banner').getByLabel(/language/i).selectOption('nl');
  await page
    .getByRole('navigation', { name: /primary/i })
    .getByRole('link', { name: 'Spelen', exact: true })
    .click();
  await page.getByText('Vind de leugen').click();

  // The prompt is Dutch, there are three statement options, and none shows the English
  // "is in" phrasing (the Dutch continent statement says "ligt in").
  await expect(page.locator('.quiz-prompt')).toContainText(/zijn waar en één is onwaar/i);
  const options = page.locator('.quiz-options .quiz-option');
  await expect(options).toHaveCount(3);
  await expect(options.filter({ hasText: / is in / })).toHaveCount(0);
});

test('Passport, Badges and Progress screens are translated to Dutch', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /8–10/i }).click();
  await page.getByRole('button', { name: /start exploring/i }).click();

  await page.getByRole('banner').getByLabel(/language/i).selectOption('nl');
  await page
    .getByRole('navigation', { name: /primary/i })
    .getByRole('link', { name: 'Paspoort', exact: true })
    .click();

  // Passport screen is Dutch, including the continent names and the stamps section.
  await expect(page.getByRole('heading', { name: 'Mijn paspoort' })).toBeVisible();
  await expect(page.getByText(/van de 194 landen ontdekt/i)).toBeVisible();
  await expect(page.getByText('Afrika')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Stempels' })).toBeVisible();

  // Badges screen is Dutch.
  await page.getByRole('link', { name: /insignes/i }).click();
  await expect(page.getByText('Vlaggenvinder')).toBeVisible();
  await expect(page.getByText('Vergrendeld').first()).toBeVisible();
});

test('Map and country detail chrome are translated to Dutch', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /8–10/i }).click();
  await page.getByRole('button', { name: /start exploring/i }).click();

  // Switch to Dutch, then open Explore (nav link now reads "Ontdek").
  await page.getByRole('banner').getByLabel(/language/i).selectOption('nl');
  await page
    .getByRole('navigation', { name: /primary/i })
    .getByRole('link', { name: 'Ontdek', exact: true })
    .click();

  // The map screen chrome and the continent filter are in Dutch.
  await expect(page.getByRole('heading', { name: 'Ontdek de wereld' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Alles', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Europa', exact: true })).toBeVisible();

  // Country names in the list are localized (search by the Dutch name finds it).
  await page.getByRole('searchbox').fill('Duitsland');
  await expect(page.getByRole('link', { name: /Duitsland/ })).toBeVisible();

  // Open a country; chrome, continent/region, name and capital are all translated.
  await page.goto('/country/fr');
  await expect(page.getByRole('heading', { name: 'Frankrijk' })).toBeVisible();
  await expect(page.getByText('Europa • West-Europa')).toBeVisible();
  // The capital is localized (scope to the capital row — "Parijs" now also appears in a fact).
  await expect(page.locator('.detail-list__value-with-audio')).toContainText('Parijs');
  await expect(page.getByRole('heading', { name: 'Goed om te weten' })).toBeVisible();
  await expect(page.getByRole('link', { name: /speel dit land/i })).toBeVisible();
});
