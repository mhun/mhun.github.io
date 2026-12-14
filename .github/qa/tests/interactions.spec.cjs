const { test, expect } = require('@playwright/test');

test('ellipsis advances to the next screen', async ({ page }) => {
  await page.goto('/');
  await page.locator('#section0 .content a[href="#section1"]').click();
  await expect(page).toHaveURL(/#section1$/);
  await expect(page.locator('#section1')).not.toHaveAttribute('inert', '');
});

test('contact background reverses theme twice', async ({ page }) => {
  await page.goto('/#section3');
  const section = page.locator('#section3');
  // Select a real hit-testable background point, outside interactive elements.
  const point = await section.evaluate(el => {
    const r = el.getBoundingClientRect();
    for (let y = Math.max(0, r.top) + 10; y < Math.min(innerHeight, r.bottom); y += 20) {
      for (let x = Math.max(0, r.left) + 10; x < Math.min(innerWidth, r.right); x += 20) {
        const hit = document.elementFromPoint(x, y);
        if (hit && el.contains(hit) && !hit.closest('a,button,input,select,textarea,[data-tilt]')) return {x,y};
      }
    }
    return null;
  });
  expect(point).not.toBeNull();
  await page.mouse.click(point.x, point.y);
  await expect(page.locator('body')).toHaveClass(/\bcolor\b/);
  await expect(page.locator('.theme-toggle')).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.click(point.x, point.y);
  await expect(page.locator('body')).not.toHaveClass(/\bcolor\b/);
});

test('desktop contact tilt and reset', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop pointer interaction');
  await page.goto('/#section3');
  const card = page.locator('[data-tilt]');
  await expect(card).toBeVisible();
  const r = await card.boundingBox();
  await page.mouse.move(r.x + r.width * 0.3, r.y + r.height * 0.3);
  await expect.poll(() => card.evaluate(el => el.style.transform)).toMatch(/rotateX\(-?[0-9.]+deg\).*rotateY\(-?[0-9.]+deg\)/);
  expect(await card.evaluate(el => el.style.transform)).not.toBe('perspective(300px) rotateX(0deg) rotateY(0deg)');
  await page.mouse.move(1, 1);
  await expect.poll(() => card.evaluate(el => el.style.transform)).toBe('perspective(300px) rotateX(0deg) rotateY(0deg)');
  await expect.poll(() => card.evaluate(el => el.style.willChange)).toBe('');
});

test('touch moves the reveal blob', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'Touch device only');
  await page.goto('/');
  const blob = page.locator('.blob');
  const size = page.viewportSize();
  await page.touchscreen.tap(Math.round(size.width * 0.2), Math.round(size.height * 0.35));
  await expect.poll(() => blob.evaluate(el => el.style.left)).not.toBe('');
  const first = await blob.evaluate(el => el.style.left);
  await page.touchscreen.tap(Math.round(size.width * 0.8), Math.round(size.height * 0.35));
  await expect.poll(() => blob.evaluate(el => el.style.left)).not.toBe(first);
});

for (const cls of ['pixel', 'line']) {
  test('experimental ' + cls + ' navigation cycle', async ({ page }) => {
    await page.goto('/');
    for (let i = 0; i < 4; i++) {
      const link = page.locator('#section' + i + ' .' + cls);
      await link.click();
      await expect(page).toHaveURL(new RegExp('#section' + ((i + 1) % 4) + '$'));
    }
  });
}
