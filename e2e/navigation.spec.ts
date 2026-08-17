import { test, expect } from '@playwright/test'

test('navigates the local personal workspace', async ({ page }) => {
  await page.goto('http://127.0.0.1:5173/')
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
  await page.getByRole('link', { name: 'Calendar' }).click()
  await expect(page.getByRole('heading', { name: 'Calendar' })).toBeVisible()
  await page.getByRole('link', { name: 'Sports' }).click()
  await expect(page.getByRole('heading', { name: 'Sports' })).toBeVisible()
})
