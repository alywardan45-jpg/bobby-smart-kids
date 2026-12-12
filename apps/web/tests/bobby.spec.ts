import { test, expect } from '@playwright/test';

test.describe('Bobby Smart Kids web smoke', () => {
  test('landing page is Arabic-first with Bobby identity', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { name: /بوبي|Bobby/ }).first()).toBeVisible();
  });

  test('login page shows parent login form', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'تسجيل الدخول' })).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('child area redirects unauthenticated visitors to parent login flow', async ({ page }) => {
    await page.goto('/stories');
    // Child guard sends users without a child session to /parent, which in turn
    // sends unauthenticated parents to /login.
    await expect(page).toHaveURL(/\/(parent|login)$/, { timeout: 10_000 });
  });

  test('login with seeded demo parent reaches the parent portal', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[type="email"]').fill('parent@bobby.local');
    await page.locator('input[type="password"]').fill('Parent123!');
    await page.getByRole('button', { name: /تسجيل الدخول|Log in/i }).first().click();
    await expect(page).toHaveURL(/\/parent$/, { timeout: 15_000 });
    await expect(page.getByRole('heading', { name: /لوحة الأهل|Parent dashboard/ })).toBeVisible();
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: /لوحة الأهل|Parent dashboard/ })).toBeVisible();
    await expect(nav.getByRole('link', { name: /بوابة الإدارة|Admin/ })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: /القصص|Stories/ })).toHaveCount(0);
  });

  test('parent activates a separate child session with child-only navigation', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[type="email"]').fill('parent@bobby.local');
    await page.locator('input[type="password"]').fill('Parent123!');
    await page.getByRole('button', { name: /تسجيل الدخول|Log in/i }).first().click();
    await expect(page).toHaveURL(/\/parent$/, { timeout: 15_000 });
    await page.getByRole('button', { name: /ابدأ باسم الطفل|Start as child/ }).first().click();
    await expect(page).toHaveURL(/\/child$/, { timeout: 15_000 });
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: /الرئيسية|Home/ })).toBeVisible();
    await expect(nav.getByRole('link', { name: /تحدث مع بوبي|Talk to Bobby/ })).toBeVisible();
    await expect(nav.getByRole('link', { name: /لوحة الأهل|Parent dashboard/ })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: /بوابة الإدارة|Admin/ })).toHaveCount(0);
    await page.getByRole('button', { name: /تبديل الطفل|Switch child/ }).first().click();
    await expect(page).toHaveURL(/\/parent$/, { timeout: 15_000 });
    await expect(page.getByRole('heading', { name: /لوحة الأهل|Parent dashboard/ })).toBeVisible();
  });

  test('staff sign in has a separate portal and rejects parent accounts', async ({ page }) => {
    await page.goto('/admin/login');
    await expect(page.getByRole('heading', { name: /دخول الإدارة|Administrator sign in/ })).toBeVisible();
    await page.locator('input[type="email"]').fill('parent@bobby.local');
    await page.locator('input[type="password"]').fill('Parent123!');
    await page.getByRole('button', { name: /دخول الإدارة|Sign in to admin/ }).click();
    await expect(page.getByRole('alert').filter({ hasText: /مخصصة لحسابات الإدارة|only for administrator and staff/ })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test('staff credentials are rejected by the parent login portal', async ({ page }) => {
    await page.goto('/login');
    await page.locator('input[type="email"]').fill('admin@bobby.local');
    await page.locator('input[type="password"]').fill('Admin123!');
    await page.getByRole('button', { name: /تسجيل الدخول|Log in/i }).first().click();
    await expect(page.getByText(/حسابات الموظفين تستخدم بوابة الإدارة المنفصلة|Staff accounts must use the separate admin portal/)).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    await page.goto('/parent');
    await expect(page).toHaveURL(/\/(login|admin)$/);
  });

  test('staff credentials enter only the admin portal', async ({ page }) => {
    await page.goto('/admin/login');
    await page.locator('input[type="email"]').fill('admin@bobby.local');
    await page.locator('input[type="password"]').fill('Admin123!');
    await page.getByRole('button', { name: /دخول الإدارة|Sign in to admin/ }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
    await expect(page.getByRole('heading', { name: /لوحة إدارة بوبي|Bobby Admin/ })).toBeVisible();
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: /الإدارة|Admin/ })).toBeVisible();
    await expect(nav.getByRole('link', { name: /لوحة الأهل|Parent dashboard/ })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: /القصص|Stories/ })).toHaveCount(0);
    await page.goto('/parent');
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
  });
});
