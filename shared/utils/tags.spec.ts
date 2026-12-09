import { describe, expect, it } from 'vitest'

import { foldTag } from './tags'

describe(foldTag, () => {
  it('ignores case', () => {
    expect(foldTag('Original Content')).toBe(foldTag('original content'))
  })

  // The pairs the real wall had as separate buttons.
  it.each([
    ['Pixel Art', 'Pixelart'],
    ['Pixel-Art', 'Pixelart'],
    ['pixel_art', 'Pixelart'],
    ['Pixel   Art', 'Pixelart'],
  ])('joins %s and %s across spaces, hyphens and underscores', (left, right) => {
    expect(foldTag(left)).toBe(foldTag(right))
  })

  it.each(['"Musik"', '„Musik“', '“Musik”', "'Musik'", '‚Musik‘', '«Musik»'])(
    'drops the quotes in %s',
    (quoted) => {
      expect(foldTag(quoted)).toBe('musik')
    },
  )

  it('folds compatibility characters like their plain form', () => {
    // Full-width letters, as some keyboards and copy-pastes produce them.
    expect(foldTag('Ｍｕｓｉｋ')).toBe('musik')
  })

  it('keeps what tells tags apart — letters, digits, umlauts', () => {
    expect(foldTag('das pr0 bei Nacht')).toBe('daspr0beinacht')
    expect(foldTag('nötige Musik')).not.toBe(foldTag('notige Musik'))
  })
})
