import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('portfolio interactions and themes work, with no serious accessibility violations', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /good morning/i })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Portfolio summary' })).toBeVisible()

  const accessibility = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(accessibility.violations, JSON.stringify(accessibility.violations, null, 2)).toEqual([])

  await page.getByRole('button', { name: 'Change theme, current dark' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  await page.getByRole('button', { name: /trade/i }).click()
  const dialog = page.getByRole('dialog', { name: 'Add position' })
  await expect(dialog).toBeVisible()
  await dialog.getByLabel('Shares').fill('3')
  await dialog.getByLabel('Average cost per share').fill('100')
  await dialog.getByRole('button', { name: 'Save position' }).click()
  await page.getByRole('link', { name: 'Portfolio', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Portfolio', exact: true })).toBeVisible()
  await expect(page.getByRole('row', { name: /AAPL Apple Inc. 27/ })).toBeVisible()
})

test('all application routes stay usable across phone, tablet, and desktop widths', async ({ page }) => {
  for (const [width, height] of [[375, 812], [768, 1024], [1440, 900]] as const) {
    await page.setViewportSize({ width, height })
    for (const [route, heading] of [['/', /good morning/i], ['/portfolio', /^portfolio$/i], ['/watchlist', /^watchlist$/i], ['/news', /market news/i]] as const) {
      await page.goto(route)
      await expect(page.getByRole('heading', { name: heading })).toBeVisible()
      const widths = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }))
      expect(widths.content, `horizontal overflow at ${width}px on ${route}`).toBeLessThanOrEqual(widths.viewport)
    }
  }
})

test('chart selection is shareable in the URL and navigable from watchlist', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Select chart symbol').selectOption('MSFT')
  await expect(page).toHaveURL(/symbol=MSFT/)
  await expect(page.getByRole('heading', { name: /MSFT OHLCV chart/i })).toBeVisible()
  await page.getByRole('link', { name: 'Watchlist' }).click()
  await expect(page.getByRole('heading', { name: 'Watchlist', exact: true })).toBeVisible()
  await expect(page.getByText('Tracked assets')).toBeVisible()
})
