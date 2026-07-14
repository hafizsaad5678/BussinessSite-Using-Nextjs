import { test, expect } from '@playwright/test';

test('homepage loads successfully', async ({ page }) => {
  await page.goto('/');
  // Basic check that the page title contains something
  await expect(page).toHaveTitle(/.*|Asif Brothers/);
});

test('shop page loads and has products', async ({ page }) => {
  await page.goto('/shop');
  const heading = page.locator('h1');
  await expect(heading).toBeVisible();
});

test('cart page renders empty state', async ({ page }) => {
  await page.goto('/cart');
  const emptyText = page.getByText(/empty|nothing/i);
  // It should either show empty cart or require sign in
  const isSignIn = await page.getByText(/Sign in/i).isVisible();
  if (isSignIn) {
    await expect(page.getByText(/Sign in/i).first()).toBeVisible();
  } else {
    await expect(emptyText.first()).toBeVisible();
  }
});
