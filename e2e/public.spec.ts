import { expect, test } from '@playwright/test';
import config from '../public/data/config.json' with { type: 'json' };
import { expectNoAxeViolations } from './helpers';

test('főoldal: tájékoztató és témák, akadálymentes, billentyűzettel egy témába lép', async ({ page, isMobile }) => {
  await page.goto('/');
  const topics = page.locator('[data-topic] a');
  await expect(topics.first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Ha egy gyereknek segítesz' })).toBeVisible();
  await expectNoAxeViolations(page);
  if (!isMobile) {
    await topics.first().focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/tema\/all\/1/);
  }
});

test('téma előnézete: ablakban a képek listája, a Felfedezés az adott képnél nyitja a lapozót', async ({ page, isMobile }) => {
  await page.goto('/');
  const open = page.getByRole('button', { name: 'Képek megtekintése: Minden kép' });
  if (isMobile) await open.tap();
  else await open.click();
  const dialog = page.getByRole('dialog', { name: 'Minden kép' });
  await expect(dialog).toBeVisible();
  await expectNoAxeViolations(page, '[role="dialog"]');
  // A kártyák a kis képet töltik (kb. 800 px széles), nem a teljes képet.
  for (const img of await dialog.locator('img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeLessThanOrEqual(800);
  }
  const explore = dialog.getByRole('link', { name: /^Felfedezés: / });
  await expect(explore.first()).toBeVisible();
  const n = await explore.count();
  if (isMobile) await explore.nth(n - 1).tap();
  else await explore.nth(n - 1).click();
  await expect(page).toHaveURL(new RegExp(`/tema/all/${n}$`));
});

test('lapozó: kép infó, indítás, billentyűs felfedezés, Esc-cel vissza a témákhoz', async ({ page, isMobile }) => {
  await page.goto('/');
  const first = page.locator('[data-topic] a').first();
  if (isMobile) await first.tap();
  else await first.click();
  await expect(page).toHaveURL(/\/tema\//);
  const start = page.getByRole('button', { name: 'Felfedezés indítása' });
  await expect(start).toBeVisible();
  await expectNoAxeViolations(page, '[role="dialog"]');
  if (isMobile) await start.tap();
  else await start.click();
  await expect(page.locator('.player-stage')).toBeFocused();
  // A kép körüli sáv is a kép része: a színpad a teljes nézetet kitölti.
  const stage = await page.locator('.player-stage').boundingBox();
  expect(stage).toMatchObject({ x: 0, y: 0, ...page.viewportSize() });
  await expectNoAxeViolations(page);
  if (!isMobile) {
    await page.keyboard.press('Tab');
    await expect(page.locator('.player-field.is-active')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-topic] a').first()).toBeFocused();
  }
});

test('belépés és elfelejtett jelszó: akadálymentes', async ({ page }) => {
  await page.goto('/belepes');
  await expect(page.getByRole('heading', { name: 'Belépés' })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.getByRole('link', { name: 'Elfelejtetted a jelszavad?' }).click();
  await expect(page).toHaveURL(/elfelejtett-jelszo/);
  await expectNoAxeViolations(page);
});

// Elküldeni nem küldjük el, mert az az éles adatbázisba írna.
test('hozzáférés kérése: a belépésből nyílik, akadálymentes, jelzi a hiányzó mezőket', async ({ page }) => {
  await page.goto('/belepes');
  await page.getByRole('link', { name: 'Hozzáférés kérése' }).click();
  await expect(page).toHaveURL(/hozzaferes/);
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'Kérés elküldése' }).click();
  await expect(page.getByText('Add meg a neved.')).toBeVisible();
  await expect(page.getByText('Add meg, hol tanítasz.')).toBeVisible();
  await expect(page.getByLabel('Név')).toBeFocused();
  await expectNoAxeViolations(page);
});

test('súgó: a fejlécből nyílik, akadálymentes', async ({ page, isMobile }) => {
  await page.goto('/');
  // Telefonon a Súgó a láblécben van.
  await page.getByRole('link', { name: 'Súgó' }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/sugo/);
  await expect(page.getByRole('heading', { level: 1, name: 'Súgó' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Kép felfedezése', 'Kép készítése']);
  if (!isMobile) await expect(page.getByRole('navigation', { name: 'Fő navigáció' }).getByRole('link', { name: 'Súgó' })).toHaveAttribute('aria-current', 'page');
  // A kattintás után az egér a Súgó oldal fejlécgombján maradna (rámutatás közbeni átmenet).
  if (!isMobile) await page.mouse.move(0, 0);
  await expectNoAxeViolations(page);
});

test('védett oldal belépés nélkül a belépésre visz', async ({ page }) => {
  await page.goto('/projektjeim');
  await expect(page).toHaveURL(/belepes/);
});
