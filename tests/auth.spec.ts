import { test, expect } from '@playwright/test';

test.describe('Authorization boundaries', () => {
  test('unauthenticated user is redirected away from /admin', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/auth/);
  });

  test('unauthenticated user is redirected away from /account', async ({ page }) => {
    await page.goto('/account');
    await expect(page).toHaveURL(/\/auth/);
  });

  test('unauthenticated user is redirected away from /checkout', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page).toHaveURL(/\/auth/);
  });
});

test.describe('Password reset', () => {
  test('reset-password page rejects a missing token', async ({ page }) => {
    await page.goto('/reset-password');
    await expect(page.getByText(/invalid reset link/i)).toBeVisible();
  });

  test('reset-password page rejects a bogus token at submit time', async ({ page }) => {
    await page.goto('/reset-password?token=not-a-real-token');
    await page.getByLabel(/new password/i).fill('a-new-password-123');
    await page.getByRole('button', { name: /update password/i }).click();
    await expect(page.getByText(/invalid or has expired/i)).toBeVisible();
  });
});
