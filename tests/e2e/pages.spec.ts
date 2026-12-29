import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ORDER } from '../../src/lib/topics';

const pages = ['', 'attacks/', ...ORDER.map((t) => `learn/${t.id}/`)];

for (const path of pages) {
  test.describe(path || 'homepage', () => {
    test('P4, P6: opens without errors, sideways scrolling or outside requests', async ({
      page,
      baseURL,
    }) => {
      const problems: string[] = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
      page.on(
        'request',
        (r) =>
          !/^(data|blob):/.test(r.url()) &&
          !r.url().startsWith(new URL(baseURL!).origin) &&
          problems.push(`outside: ${r.url()}`),
      );
      const r = await page.goto(path, { waitUntil: 'networkidle' });
      expect(r!.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(wide).toBeLessThanOrEqual(0);
      for (const f of await page.locator('[data-figure], [data-film]').all())
        await expect(f).toHaveAttribute('data-ready', '');
      expect(problems).toEqual([]);
    });
    test('P4: fits at every width in between', async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop');
      await page.goto(path, { waitUntil: 'networkidle' });
      for (const width of [320, 480, 768, 1000, 1160, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        const wide = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(wide, `${width} wide`).toBeLessThanOrEqual(0);
      }
    });
    for (const scheme of ['light', 'dark'] as const)
      test(`P3: no accessibility violations, ${scheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto(path, { waitUntil: 'networkidle' });
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(
          violations.map(
            (v) =>
              `${v.id}: ${v.nodes
                .slice(0, 3)
                .map((n) => n.target)
                .join(' ')}`,
          ),
        ).toEqual([]);
      });
  });
}

test('P1: the homepage leads to every chapter and the catalogue', async ({ page }) => {
  await page.goto('');
  const main = page.locator('main');
  for (const t of ORDER)
    await expect(main.locator(`a[href$="/learn/${t.id}/"]`).first()).toBeAttached();
  await expect(main.locator('a[href$="/attacks/"]').first()).toBeVisible();
  await expect(main).toContainText(/\bAI\b/);
});

test('P8: every link inside the site leads somewhere', async ({ page, request }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(120_000);
  const targets = new Map<string, Set<string>>();
  const ids = new Map<string, Set<string>>();
  for (const path of pages) {
    await page.goto(path);
    const here = new URL(page.url());
    ids.set(
      here.pathname,
      new Set(await page.locator('[id]').evaluateAll((els) => els.map((e) => e.id))),
    );
    for (const href of await page
      .locator('a[href]')
      .evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href))) {
      const u = new URL(href);
      if (u.origin !== here.origin) continue;
      if (!targets.has(u.pathname)) targets.set(u.pathname, new Set());
      if (u.hash) targets.get(u.pathname)!.add(decodeURIComponent(u.hash.slice(1)));
    }
  }
  const broken: string[] = [];
  for (const [pathname, hashes] of targets) {
    if ((await request.get(pathname)).status() !== 200) broken.push(pathname);
    for (const h of hashes) if (!ids.get(pathname)?.has(h)) broken.push(`${pathname}#${h}`);
  }
  expect(broken).toEqual([]);
});
