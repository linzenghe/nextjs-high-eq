import { test, expect } from '@playwright/test';

test('homepage loads correctly', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/HighEQ/);
  await expect(page.getByRole('heading', { name: /说对话/ })).toBeVisible();
});

test('chat page is accessible', async ({ page }) => {
  await page.goto('/chat');
  await expect(page.getByPlaceholder(/描述你的场景/)).toBeVisible();
});

test('login page shows form', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByLabel('邮箱')).toBeVisible();
  await expect(page.getByLabel('密码')).toBeVisible();
});

test('register page shows form', async ({ page }) => {
  await page.goto('/register');
  await expect(page.getByLabel('姓名')).toBeVisible();
  await expect(page.getByLabel('邮箱')).toBeVisible();
  await expect(page.getByLabel('密码')).toBeVisible();
});
