const { test, expect } = require('@playwright/test');

test('navigation, active section and history', async ({ page }) => {
  await page.goto('/');
  for (const id of ['section1','section2','section3','section0']) {
    await page.locator('#nav a[href="#'+id+'"]').click();
    await expect(page.locator('#'+id)).toBeVisible();
    await expect(page.locator('#nav a[href="#'+id+'"]')).toHaveAttribute('aria-current','location');
    await expect(page.locator('#main > section[inert]')).toHaveCount(3);
  }
  await page.goBack();
  await expect(page.locator('#section3')).toBeVisible();
});

test('direct portfolio link, twelve images and ratio', async ({ page }) => {
  await page.goto('/#section2');
  const heroes = page.locator('#section2 picture.hero');
  await expect(heroes).toHaveCount(12);
  for (const hero of await heroes.all()) {
    await hero.scrollIntoViewIfNeeded();
    const img = hero.locator('img');
    await expect.poll(() => img.evaluate(el => el.complete && el.naturalWidth > 0)).toBe(true);
    const rect = await hero.boundingBox();
    expect(rect.width / rect.height).toBeCloseTo(2, 1);
  }
});

test('contact links and keyboard theme control', async ({ page }) => {
  await page.goto('/#section3');
  await expect(page.locator('#section3 a[data-contact-label][data-kind="tel"]')).toHaveAttribute('href', /^tel:/);
  await expect(page.locator('#section3 a[data-contact-label]:not([data-kind])')).toHaveAttribute('href', /^mailto:/);
  const toggle = page.locator('.theme-toggle');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('body')).toHaveClass(/\bcolor\b/);
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed','false');
});

test('blob follows pointer on desktop', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-webkit', 'Desktop pointer test');
  await page.goto('/');
  await page.mouse.move(100, 150);
  await expect.poll(() => page.locator('.blob').evaluate(el => el.style.left)).not.toBe('');
});

test('reduced motion disables blob', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.blob')).toHaveCSS('opacity','0');
});

test('historical hidden navigation links retained', async ({ page }) => {
  await page.goto('/');
  for (let i=0;i<4;i++) {
    for (const cls of ['pixel','line']) {
      const link = page.locator('#section'+i+' .'+cls);
      await expect(link).toHaveAttribute('href','#section'+((i+1)%4));
      await expect(link).toHaveAttribute('tabindex','-1');
    }
  }
});

test('no JavaScript exceptions during navigation', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  for (const id of ['section1','section2','section3','section0']) {
    await page.locator('#nav a[href="#'+id+'"]').click();
  }
  expect(errors).toEqual([]);
});
