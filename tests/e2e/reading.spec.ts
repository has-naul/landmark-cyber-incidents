import { expect, test } from '@playwright/test';
import { ORDER } from '../../src/lib/topics';

test('P5: a film waits for the reader, plays, pauses and moves by keyboard', async ({ page }) => {
  await page.goto('learn/worm/');
  const film = page.locator('[data-film]').first();
  await expect(film).toHaveAttribute('data-ready', '');
  await expect(film.locator('.clock')).toHaveText(/^0:00/);
  await page.waitForTimeout(600);
  await expect(film.locator('.clock')).toHaveText(/^0:00/);
  await film.locator('.play').click();
  await expect(film.locator('.play')).toHaveText('Pause');
  await expect(film.locator('.clock')).toHaveText(/^0:0[1-9]/);
  await film.locator('.play').click();
  await film.locator('input').focus();
  await page.keyboard.press('End');
  await expect(film.locator('.play')).toHaveText('Play again');
});

test('P2: films can be read as text', async ({ page }) => {
  await page.goto('learn/worm/');
  await page.locator('[data-film] summary').first().click();
  await expect(page.locator('[data-film] details li').first()).toBeVisible();
});

test('the worm calculator answers', async ({ page }) => {
  await page.goto('learn/worm/');
  const fig = page.locator('[data-figure="worm-spread"]');
  await expect(fig).toContainText('3.2 minutes');
  await fig.locator('input').last().focus();
  await page.keyboard.press('End');
  await expect(fig).not.toContainText('3.2 minutes');
});

test('S2: the query box treats typed text as text, and sends nothing', async ({ page }) => {
  await page.goto('learn/sql-injection/', { waitUntil: 'networkidle' });
  const sent: string[] = [];
  page.on('request', (r) => sent.push(r.url()));
  const fig = page.locator('[data-figure="query-box"]');
  await fig.locator('input').fill('<img src=x onerror=alert(1)>');
  await expect(fig.locator('img')).toHaveCount(0);
  await fig.locator('input').fill("Mina' OR '1'='1");
  await expect(fig.locator('.say')).toContainText('all customers');
  await fig.getByRole('button', { name: 'Sent separately' }).click();
  await expect(fig.locator('.say')).toContainText('0 of 6');
  expect(sent).toEqual([]);
});

test('C6: a margin note is readable on every screen', async ({ page }, info) => {
  await page.goto('learn/worm/');
  const note = page.locator('.note').first();
  if (info.project.name === 'phone') {
    await expect(note).toBeHidden();
    await page.locator('.term').first().click();
  }
  await expect(note).toBeVisible();
});

test('P3: the keyboard can skip to the text', async ({ page }) => {
  await page.goto('learn/worm/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
});

test.describe('P2: without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const t of ORDER)
    test(t.id, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      await page.goto(`learn/${t.id}/`);
      for (const f of await page.locator('[data-figure]').all())
        expect((await f.innerText()).length).toBeGreaterThan(60);
      for (const f of await page.locator('[data-film]').all())
        await expect(f.locator('details li').first()).toBeAttached();
      await expect(page.locator('.sources li').first()).toBeVisible();
    });
  test('A3: the catalogue shows all 33 incidents', async ({ page }) => {
    await page.goto('attacks/');
    await expect(page.locator('[data-incident]')).toHaveCount(33);
  });
});
