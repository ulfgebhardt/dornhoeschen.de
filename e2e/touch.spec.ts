import { expect, test } from '@playwright/test'

import { FIRST } from './loops'

import type { Page } from '@playwright/test'

/**
 * The wall on a touch screen against the same wall with a mouse. Chromium's mobile
 * emulation switches the media queries this is about: `hover: none` and `pointer: coarse`.
 */
const meta = (page: Page) => page.locator('.tile__meta').first()

test.describe('on a touch screen', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('never shows a tile title — there is no hover to take it away again', async ({ page }) => {
    await page.goto('/')

    // A tap is a hover on a touch screen, and one that stays: after going back, the tapped
    // tile kept its title and its lift.
    await page.locator('.tile').first().hover()

    await expect(meta(page)).toHaveCSS('opacity', '0')
    await expect(page.locator('.tile').first()).toHaveCSS('transform', 'none')
  })

  test('gives the tag buttons room for a finger', async ({ page }) => {
    await page.goto('/')

    const box = (await page.locator('.tags__item').first().boundingBox())!

    expect(box.height).toBeGreaterThanOrEqual(40)
  })

  test('gives the buttons on a loop page room for a finger', async ({ page }) => {
    await page.goto(`/loop/${String(FIRST.id)}`)

    for (const button of await page.locator('.button').all()) {
      const box = (await button.boundingBox())!

      expect(box.height).toBeGreaterThanOrEqual(40)
    }
  })
})

test.describe('with a mouse', () => {
  test('shows the title on hover', async ({ page }) => {
    await page.goto('/')

    await page.locator('.tile').first().hover()

    await expect(meta(page)).toHaveCSS('opacity', '1')
  })

  test('keeps the tag buttons compact', async ({ page }) => {
    await page.goto('/')

    const box = (await page.locator('.tags__item').first().boundingBox())!

    expect(box.height).toBeLessThan(40)
  })
})

test.describe('with a keyboard', () => {
  test('shows the title of the focused tile', async ({ page }) => {
    await page.goto('/')
    // Wherever the tab order starts, the first tile link comes after the tag bar; focusing
    // from the keyboard is what `:focus-visible` answers to.
    await page.locator('.tile__hit').first().focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')

    await expect(page.locator('.tile__hit').first()).toBeFocused()
    await expect(meta(page)).toHaveCSS('opacity', '1')
  })
})
