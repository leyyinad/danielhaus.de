import { expect, test } from '@playwright/test';

test('page has expected h1', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Daniel Haus' })).toBeVisible();
});

test('page has expected title and description', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Daniel Haus — Softwareentwickler');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    '"Software Developer in Idstein"'
  );
});

test('hero types the subtitle', async ({ page }) => {
  await page.goto('/');

  // the hero timeline reveals the h2 after 5s, the typer adds ~1.7s
  await expect(page.locator('h2')).toContainText('Softwareentwickler', { timeout: 15000 });
});

test('page renders all content sections', async ({ page }) => {
  await page.goto('/');

  for (const name of [
    'Person',
    'Leistungen',
    'Projekte',
    'Open Source',
    'Philosophie & Haltung',
    'Impressum'
  ]) {
    await expect(page.getByRole('heading', { level: 4, name })).toBeVisible();
  }
});

test('page embeds professional service structured data', async ({ page }) => {
  await page.goto('/');

  const ld = page.locator('script[type="application/ld+json"]');
  await expect(ld).toHaveCount(1);

  const data = JSON.parse((await ld.textContent()) ?? '{}');
  expect(data['@type']).toBe('ProfessionalService');
  expect(data.name).toBe('Daniel Haus — Software Developer');
  expect(data.address.addressLocality).toBe('Idstein');
});

test('footer shows imprint and version', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('DE365921448')).toBeVisible();

  const version = page
    .getByRole('heading', { level: 5, name: 'Version' })
    .locator('xpath=following-sibling::p');
  await expect(version).not.toBeEmpty();
});
