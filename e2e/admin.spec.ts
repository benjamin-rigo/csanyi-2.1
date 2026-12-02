import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import { expectNoAxeViolations } from './helpers';

// Galéria kezelése (admin). A teszt-fiók admin (docs/atadas.md); a teszt saját projekttel dolgozik, a valódi galériás képekhez nem nyúl.
const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;
test.skip(!email || !password, 'nincs teszt-fiók (.env.test.local)');

const TITLE = 'E2E admin teszt';
let db: SupabaseClient;
let userId: string;
let projectId: string;

async function cleanup() {
  await db.from('projects').delete().like('title', 'E2E %');
  await db.from('sounds').delete().eq('owner_id', userId);
}

test.beforeAll(async () => {
  const env = Object.fromEntries(fs.readFileSync('.env', 'utf8').split('\n').filter((l) => l.startsWith('VITE_')).map((l) => l.split('=')));
  db = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const { data } = await db.auth.signInWithPassword({ email: email!, password: password! });
  userId = data.user!.id;
  await cleanup();
  // Galériaképes projekt a kezdő projektek képével és hangjaival (az oldalról jönnek, tárhely nem kell).
  const { data: sounds } = await db
    .from('sounds')
    .insert([
      { owner_id: userId, title: 'háttér', path: 'sounds/tenger.mp3' },
      { owner_id: userId, title: 'hang', path: 'sounds/tenger.mp3' },
      { owner_id: userId, title: 'leírás', path: 'sounds/tenger.mp3' },
    ])
    .select('id');
  const [bg, sound, voice] = sounds!.map((s) => s.id);
  const { data: project } = await db
    .from('projects')
    .insert({
      owner_id: userId,
      title: TITLE,
      short_description: 'Teszt.',
      image_path: 'media/tengerpart.svg',
      image_width: 1600,
      image_height: 1000,
      background_layers: [{ sound: bg, volume: 0.4 }],
    })
    .select('id')
    .single();
  projectId = project!.id;
  await db.from('fields').insert({
    project_id: projectId,
    name: 'Hullám',
    description: 'Hullámok.',
    sound_layers: [{ sound, volume: 1 }],
    description_sound_id: voice,
    shape: { type: 'multipolygon', polygons: [[[0, 0], [400, 0], [400, 400]]] },
  });
  const { error } = await db.from('projects').update({ visibility: 'gallery' }).eq('id', projectId);
  if (error) throw error;
});

test.afterAll(async () => {
  await cleanup();
  await db.auth.signOut();
});

async function login(page: Page) {
  await page.goto('/belepes');
  await page.getByLabel('E-mail cím').fill(email!);
  await page.getByLabel('Jelszó', { exact: true }).fill(password!);
  await page.getByRole('button', { name: 'Belépés' }).click();
  await expect(page).not.toHaveURL(/belepes/);
}

test('admin: levétel okkal, a pedagógus látja, visszatétel, kategóriák', async ({ page }) => {
  await login(page);
  await page.goto('/projektjeim');
  await page.getByRole('link', { name: 'Admin', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Admin', level: 1 })).toBeVisible();
  await page.getByRole('tab', { name: 'Galéria' }).click();
  const card = page.getByRole('listitem').filter({ hasText: TITLE });
  await expect(card).toBeVisible();
  await expectNoAxeViolations(page);

  // Levétel okkal.
  await card.getByRole('button', { name: 'Levétel' }).click();
  const dialog = page.getByRole('alertdialog');
  await dialog.getByLabel('Az ok').fill('Kérlek, javítsd a leírást.');
  await expectNoAxeViolations(page, '[role=alertdialog]');
  await dialog.getByRole('button', { name: 'Levétel' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('heading', { name: /Levett képek/ })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: TITLE })).toContainText('Kérlek, javítsd a leírást.');

  // A pedagógus a fejléc Megosztás ablakában látja az okot.
  await page.goto(`/szerkeszto/${projectId}`);
  await page.getByRole('button', { name: 'Megosztás' }).click();
  const share = page.getByRole('dialog', { name: 'Megosztás' });
  await expect(share.getByText('Az admin levette a galériáról')).toBeVisible();
  await expect(share.getByText(/Kérlek, javítsd a leírást\./)).toBeVisible();
  await expectNoAxeViolations(page, '[role=dialog]');
  await page.keyboard.press('Escape');

  // Visszatétel, majd kategóriák.
  await page.goto('/galeria-kezelese');
  const removed = page.getByRole('listitem').filter({ hasText: TITLE });
  await removed.getByRole('button', { name: 'Visszatétel' }).click();
  // Visszakerült a galériás képek közé (ott Levétel gomb van, nem Visszatétel).
  await expect(page.getByRole('listitem').filter({ hasText: TITLE }).getByRole('button', { name: 'Levétel' })).toBeVisible();
  await page.getByRole('listitem').filter({ hasText: TITLE }).getByRole('button', { name: 'Kategóriák' }).click();
  const cats = page.getByRole('dialog');
  await cats.getByRole('row', { name: 'Gyermekrajzok' }).or(cats.getByText('Gyermekrajzok')).first().click();
  await cats.getByRole('button', { name: 'Mentés' }).click();
  await expect(cats).toBeHidden();
  await expect(page.getByRole('listitem').filter({ hasText: TITLE })).toContainText('Gyermekrajzok');

  const { data } = await db.from('projects').select('visibility, moderation_note').eq('id', projectId).single();
  expect(data).toEqual({ visibility: 'gallery', moderation_note: null });
});

test('admin: jóváhagyásra váró kép jóváhagyása és visszaküldése okkal', async ({ page }) => {
  await db.from('projects').update({ visibility: 'review' }).eq('id', projectId);
  await login(page);
  await page.goto('/admin?ful=galeria');
  await expect(page.getByRole('heading', { name: /Jóváhagyásra vár \(/ })).toBeVisible();
  const card = page.getByRole('listitem').filter({ hasText: TITLE });
  await expectNoAxeViolations(page);
  await card.getByRole('button', { name: 'Jóváhagyás' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: TITLE }).getByRole('button', { name: 'Levétel' })).toBeVisible();
  expect((await db.from('projects').select('visibility').eq('id', projectId).single()).data).toEqual({ visibility: 'gallery' });

  // Visszaküldés okkal: linkkel elérhető marad, a pedagógus látja az okot.
  await db.from('projects').update({ visibility: 'review' }).eq('id', projectId);
  await page.reload();
  await page.getByRole('listitem').filter({ hasText: TITLE }).getByRole('button', { name: 'Visszaküldés' }).click();
  const dialog = page.getByRole('alertdialog');
  await dialog.getByLabel('Az ok').fill('Kérlek, adj leírást.');
  await dialog.getByRole('button', { name: 'Visszaküldés' }).click();
  await expect(dialog).toBeHidden();
  expect((await db.from('projects').select('visibility, moderation_note').eq('id', projectId).single()).data).toEqual({
    visibility: 'link',
    moderation_note: 'Kérlek, adj leírást.',
  });
  // A következő tesztek galériás projekttel indulnak.
  await db.from('projects').update({ visibility: 'gallery' }).eq('id', projectId);
});

test('admin: képek sorrendje témánként, billentyűzettel átrendezve, mentés után a főoldal is így mutatja', async ({ page }) => {
  await login(page);
  await page.goto('/admin?ful=galeria');
  const order = page.getByRole('region', { name: 'Sorrend' }).or(page.locator('section[aria-labelledby="admin-order"]'));
  const list = order.getByRole('grid');
  await expect(list.getByRole('row').filter({ hasText: TITLE })).toBeVisible();
  await expectNoAxeViolations(page);
  const rows = list.getByRole('row');
  const count = await rows.count();
  // A teszt képe a lista végén van (a legújabb); billentyűzettel az elejére visszük.
  await expect(rows.last()).toContainText(TITLE);
  // Billentyűzettel: a sorra állva jobbra nyíl a fogantyúra, Enter, nyilak, Enter.
  await list.getByRole('row', { name: TITLE }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(list.getByRole('button', { name: `Áthelyezés: ${TITLE}` })).toBeFocused();
  await page.keyboard.press('Enter');
  for (let i = 0; i < count; i++) await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(order.getByRole('status')).toHaveText('Sorrend mentve.');
  await expect(rows.first()).toContainText(`1.${TITLE}`);
  await page.screenshot({ path: 'test-results/admin-sorrend.png', fullPage: true });
  expect((await db.from('projects').select('gallery_sort').eq('id', projectId).single()).data).toEqual({ gallery_sort: 1 });

  // A főoldal Minden kép előnézete is ebben a sorrendben mutatja.
  await page.goto('/');
  await page.getByRole('button', { name: 'Képek megtekintése: Minden kép' }).click();
  await expect(page.getByRole('dialog').getByRole('heading', { level: 3 }).first()).toHaveText(TITLE);
});

test('admin: levett kép végleges törlése, csak indokkal', async ({ page }) => {
  await login(page);
  await page.goto('/admin?ful=galeria');
  await page.getByRole('listitem').filter({ hasText: TITLE }).getByRole('button', { name: 'Levétel' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Levétel' }).click();
  await expect(page.getByRole('heading', { name: /Levett képek/ })).toBeVisible();

  await page.getByRole('button', { name: `${TITLE} végleges törlése` }).click();
  const dialog = page.getByRole('alertdialog');
  await dialog.getByRole('button', { name: 'Végleges törlés' }).click();
  await expect(dialog.getByText('Írd be az indokot.')).toBeVisible();
  await expectNoAxeViolations(page, '[role=alertdialog]');
  await dialog.getByLabel('Az ok').fill('E2E teszt törlés.');
  await dialog.getByRole('button', { name: 'Végleges törlés' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('listitem').filter({ hasText: TITLE })).toHaveCount(0);

  const { data } = await db.from('projects').select('id').eq('id', projectId);
  expect(data).toEqual([]);
});

test('admin, Fiókok: lista, a törléshez indok kell, saját és admin fiók nem törölhető', async ({ page }) => {
  await login(page);
  await page.goto('/admin');
  await expect(page.getByRole('tab', { name: 'Fiókok', selected: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Pedagógusok \(\d+\)/ })).toBeVisible();
  await expectNoAxeViolations(page);

  // A saját sor (Te) mellett nincs törlés gomb.
  const own = page.getByRole('listitem').filter({ hasText: email! });
  await expect(own.getByText('Te', { exact: true })).toBeVisible();
  await expect(own.getByRole('button')).toHaveCount(0);

  // Ha van törölhető fiók, a megerősítő ablak indok nélkül nem töröl. Valódi fiókot a teszt nem töröl.
  const deletable = page.getByRole('button', { name: /fiókjának törlése$/ }).first();
  if (await deletable.count()) {
    await deletable.click();
    const dialog = page.getByRole('alertdialog');
    await dialog.getByRole('button', { name: 'Fiók törlése' }).click();
    await expect(dialog.getByText('Írd be az indokot.')).toBeVisible();
    await expectNoAxeViolations(page, '[role=alertdialog]');
    await dialog.getByRole('button', { name: 'Mégse' }).click();
    await expect(dialog).toBeHidden();
  }
});
