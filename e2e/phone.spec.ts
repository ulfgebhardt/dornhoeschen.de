import { expect, test } from '@playwright/test'

test.describe('the wall on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('lays the loops out in two columns', async ({ page }) => {
    await page.goto('/')
    const boxes = await Promise.all(
      (await page.locator('.tile').all()).map(async (tile) => (await tile.boundingBox())!),
    )
    const columns = new Set(boxes.map((box) => Math.round(box.x)))

    // One column of full-width posters showed a loop and a half per screen.
    expect(columns.size).toBe(2)

    for (const box of boxes) {
      expect(box.width).toBeLessThan(390 / 2)
    }
  })
})
