import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('attacks/', { waitUntil: 'networkidle' }));

test('A1: 33 incidents in order of time', async ({ page }) => {
  const dates = await page
    .locator('[data-incident]')
    .evaluateAll((els) => els.map((e) => e.getAttribute('data-date')!));
  expect(dates).toHaveLength(33);
  expect(dates).toEqual([...dates].sort());
});
test('A2: every incident shows sources, attribution and chapters', async ({ page }) => {
  for (const i of await page.locator('[data-incident]').all()) {
    expect(await i.locator('a[href^="http"]').count()).toBeGreaterThanOrEqual(2);
    expect(await i.locator('a[href*="/learn/"]').count()).toBeGreaterThanOrEqual(1);
    await expect(i).toContainText('Who did it');
  }
});
test('A3: typing a word narrows the list, and the count is announced', async ({ page }) => {
  await page.getByRole('searchbox').fill('stuxnet');
  await expect(page.locator('#stuxnet')).toBeVisible();
  await expect(page.locator('#melissa')).toBeHidden();
  await expect(page.getByRole('status')).toContainText(/\d+ of 33/);
  await page.getByRole('searchbox').fill('zzzz');
  await expect(page.getByRole('status')).toContainText('0 of 33');
  await page.getByRole('searchbox').fill('');
  await expect(page.locator('#melissa')).toBeVisible();
});
test('A3: choosing a kind of attack narrows the list', async ({ page }) => {
  await page.getByLabel('Kind of attack').selectOption('ransomware');
  await expect(page.locator('#wannacry')).toBeVisible();
  await expect(page.locator('#heartbleed')).toBeHidden();
});
test('A4: an incident has its own address, and its chapter links back', async ({ page }) => {
  await page.goto('attacks/#wannacry');
  await expect(page.locator('#wannacry')).toBeInViewport();
  await page.goto('learn/worm/');
  await expect(page.locator('main a[href$="/attacks/#wannacry"]').first()).toBeAttached();
});
test('P3: open entries have no accessibility violations', async ({ page }) => {
  await page.getByRole('button', { name: 'Open all entries' }).click();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.filter((v) => v.tags.some((t) => /^wcag2/.test(t))).map((v) => v.id)).toEqual(
    [],
  );
});
