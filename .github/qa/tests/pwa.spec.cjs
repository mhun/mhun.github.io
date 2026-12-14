const { test, expect } = require('@playwright/test');

test('PWA shell and offline navigation', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Chromium baseline for offline QA');
  await page.goto('/');
  // Localhost deliberately disables automatic registration in production code.
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('/pwabuilder-sw.js');
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys();
    const name = keys.find(k => k.startsWith('mhun-shell-'));
    if (!name) return [];
    return (await (await caches.open(name)).keys()).map(r => new URL(r.url).pathname);
  });
  expect(cached).toEqual(expect.arrayContaining([
    '/', '/offline.html', '/main.css', '/css/normalize-min.css',
    '/css/animations.css', '/js/main.js'
  ]));
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.locator('#section0')).toBeVisible();
    await page.locator('#nav a[href="#section3"]').click();
    await expect(page.locator('#section3')).toBeVisible();
    await page.goto('/qa-uncached-navigation');
    await expect(page.locator('body')).toContainText('Vous êtes actuellement hors connexion.');
  } finally {
    await context.setOffline(false);
  }
  await page.goto('/');
  await expect(page.locator('#section0')).toBeVisible();
});
