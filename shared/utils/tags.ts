/**
 * Quotes pr0gramm users put around a tag to mean it ironically — `"Musik"` is still Musik.
 * Straight, typographic and guillemets.
 */
const QUOTES = /["'„“”‚‘’«»]/gu

/** Spaces, hyphens and underscores: `Pixel Art`, `Pixel-Art` and `Pixelart` are one tag. */
const SEPARATORS = /[\s\-_]+/gu

/**
 * The identity of a tag: what two spellings have to agree on to count as the same one.
 *
 * pr0gramm treats every spelling as a tag of its own, so the same thing arrives as
 * `Pixel Art` and `Pixelart`, or `Musik` and `"Musik"`. Folding drops case, quotes and
 * separators; NFKC first, so a full-width or composed character folds like its plain form.
 *
 * Shared by the app (filter bar, filter) and the ingest script (generic tags while guessing a
 * title) — two rules for the same question gave two answers before.
 */
export function foldTag(tag: string): string {
  return tag.normalize('NFKC').toLowerCase().replace(QUOTES, '').replace(SEPARATORS, '')
}
