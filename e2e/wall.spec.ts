import { expect, test } from '@playwright/test'

import { foldTag } from '../shared/utils/tags'

import { waitForHydration } from './helpers'
import { FIRST, LOOPS } from './loops'

import type { Page } from '@playwright/test'

test.describe('the wall', () => {
  test('shows every loop the data file holds', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('.tile')).toHaveCount(LOOPS.length)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('dornhoeschen.de')
    await expect(page.locator('.header__subtitle')).toContainText(`${String(LOOPS.length)} Loops`)
  })

  test('shows posters, not videos — the wall would pull the whole library otherwise', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(page.locator('video')).toHaveCount(0)
    await expect(page.locator('.tile__poster').first()).toHaveAttribute('src', FIRST.poster)
  })

  test('narrows to a tag and back out again', async ({ page }) => {
    await page.goto('/')
    // The tag bar is a row of click handlers; before hydration the press goes nowhere.
    await waitForHydration(page)
    const tag = page.locator('.tags__item').first()
    // The button shows one spelling of a tag the data may write several ways, and the filter
    // behind it matches all of them — so the expectation has to fold as well.
    const name = foldTag((await tag.textContent())!.trim().replace(/\s+\d+$/, ''))
    const expected = LOOPS.filter((loop) =>
      loop.tags.some((entry) => foldTag(entry) === name),
    ).length

    await tag.click()

    await expect(tag).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.tile')).toHaveCount(expected)

    await tag.click()

    await expect(tag).toHaveAttribute('aria-pressed', 'false')
    await expect(page.locator('.tile')).toHaveCount(LOOPS.length)
  })

  test('gives a tag one button, however many ways the data spells it', async ({ page }) => {
    await page.goto('/')
    const labels = (await page.locator('.tags__item').allTextContents()).map((text) =>
      foldTag(text.trim().replace(/\s+\d+$/, '')),
    )

    // Against the real wall, not a fixture: the bar used to hand `Original Content` and
    // `original content` separate counts and then drop the smaller one, and later gave
    // `Pixel Art` and `Pixelart` a button each. Two buttons folding
    // to one name means the counting came apart again.
    expect(labels.length).toBeGreaterThan(0)
    expect(new Set(labels).size).toBe(labels.length)
  })

  test('opens a loop when its tile is clicked', async ({ page }) => {
    await page.goto('/')

    await page.locator('.tile').first().click()

    await expect(page).toHaveURL(`/loop/${String(FIRST.id)}`)
    await expect(page.locator('.detail__title')).toHaveText(FIRST.title)
  })
})

test.describe('the collapsed tag bar', () => {
  const visibleTags = (page: Page) => page.locator('.tags__item:visible')
  // Every tag is in the markup, collapsed or not — the bar only hides some of them. How many
  // there are depends on the data, so it is read off the page rather than counted again.
  const allTags = async (page: Page) => page.locator('.tags__item').count()

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('leaves room for the first loop on the first screen', async ({ page }) => {
      await page.goto('/')

      await expect(visibleTags(page)).toHaveCount(Math.min(5, await allTags(page)))

      // The complaint this bar was collapsed for: forty buttons pushed the first loop
      // almost entirely below the fold (its top at 800 of 844 px). It has to fit whole.
      const tile = await page.locator('.tile').first().boundingBox()

      expect(tile!.y + tile!.height).toBeLessThanOrEqual(844)
    })

    test('expands to every tag and collapses back', async ({ page }) => {
      await page.goto('/')
      await waitForHydration(page)
      const toggle = page.locator('.tags__toggle')

      await toggle.click()

      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
      await expect(visibleTags(page)).toHaveCount(await allTags(page))

      await toggle.click()

      await expect(visibleTags(page)).toHaveCount(Math.min(5, await allTags(page)))
    })

    test('keeps the active tag in sight after collapsing', async ({ page }) => {
      await page.goto('/')
      await waitForHydration(page)
      await page.locator('.tags__toggle').click()
      const last = page.locator('.tags__item').last()

      await last.click()
      await page.locator('.tags__toggle').click()

      await expect(last).toBeVisible()
      await expect(last).toHaveAttribute('aria-pressed', 'true')
    })
  })

  test.describe('on a desktop', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('shows more tags than a phone, but not all of them', async ({ page }) => {
      await page.goto('/')

      await expect(visibleTags(page)).toHaveCount(Math.min(12, await allTags(page)))
    })
  })
})
