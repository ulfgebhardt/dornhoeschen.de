<script setup lang="ts">
  const { loops, allLoops, tags, activeTag, setTag } = useLoops()

  const totalMinutes = computed(() =>
    Math.round(loops.value.reduce((sum, loop) => sum + loop.duration, 0) / 60),
  )

  // Collapsed, the bar shows only the most used tags — how many is decided in CSS per
  // breakpoint, so the server-rendered page already has the right length and nothing jumps
  // on hydration. Expanded, it shows every tag.
  const tagsExpanded = ref(false)

  const absolute = useAbsoluteUrl()
  const summary = computed(() => `${allLoops.length} Loops · ${totalMinutes.value} min`)

  useSeoMeta({
    description: summary,
    ogTitle: 'dornhoeschen.de',
    ogDescription: summary,
    ogType: 'website',
    ogUrl: () => absolute('/'),
    // The newest loop's poster stands in for the wall.
    ogImage: () => absolute(allLoops[0]?.poster ?? ''),
    twitterCard: 'summary_large_image',
    twitterTitle: 'dornhoeschen.de',
    twitterDescription: summary,
    twitterImage: () => absolute(allLoops[0]?.poster ?? ''),
  })
</script>

<template>
  <div class="page">
    <header class="header">
      <h1 class="header__title">dornhoeschen.de</h1>
      <p class="header__subtitle">{{ loops.length }} Loops · {{ totalMinutes }} min</p>
    </header>

    <nav
      v-if="tags.length"
      id="tag-bar"
      class="tags"
      :class="{ 'tags--expanded': tagsExpanded }"
      aria-label="Nach Tag filtern"
    >
      <button
        v-for="entry in tags"
        :key="entry.tag"
        class="tags__item button"
        type="button"
        :aria-pressed="activeTag === entry.tag"
        @click="setTag(entry.tag)"
      >
        {{ entry.label }} <span class="tags__count">{{ entry.count }}</span>
      </button>
      <button
        class="tags__toggle button"
        type="button"
        aria-controls="tag-bar"
        :aria-expanded="tagsExpanded"
        @click="tagsExpanded = !tagsExpanded"
      >
        {{ tagsExpanded ? 'Weniger' : 'Alle Tags' }}
      </button>
    </nav>

    <main v-if="loops.length" class="grid">
      <LoopTile v-for="loop in loops" :key="loop.id" :loop="loop" />
    </main>

    <p v-else class="empty">
      Noch keine Loops eingepflegt — <code>npm run add -- &lt;pr0gramm-url&gt;</code>
    </p>
  </div>
</template>

<style scoped>
  .page {
    max-width: 1400px;
    margin: 0 auto;
    padding: 1.25rem;
  }

  .header {
    margin-bottom: 1rem;
  }

  .header__title {
    margin: 0;
    font-size: 1.35rem;
    letter-spacing: -0.01em;
  }

  .header__subtitle {
    margin: 0.1rem 0 0;
    color: var(--fg-muted);
    font-size: 0.85rem;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-bottom: 1.25rem;
  }

  /* Collapsed: the most used tags only, plus the one that is filtering wherever it ranks —
     hiding the active filter would leave the wall narrowed for no visible reason. A phone
     gets five, about two rows, so the first loop still shows without scrolling; wider
     screens twelve, about one row. The toggle goes when there is nothing left to expand. */
  @media (max-width: 639px) {
    .tags:not(.tags--expanded) .tags__item:nth-child(n + 6):not([aria-pressed='true']),
    .tags:not(:has(.tags__item:nth-child(6))) .tags__toggle {
      display: none;
    }
  }

  @media (min-width: 640px) {
    .tags:not(.tags--expanded) .tags__item:nth-child(n + 13):not([aria-pressed='true']),
    .tags:not(:has(.tags__item:nth-child(13))) .tags__toggle {
      display: none;
    }
  }

  .tags__item,
  .tags__toggle {
    padding: 0.25rem 0.6rem;
    font-size: 0.8rem;
  }

  .tags__toggle {
    color: var(--fg-muted);
  }

  .tags__count {
    color: var(--fg-muted);
    font-variant-numeric: tabular-nums;
  }

  .grid {
    columns: 4 260px;
    gap: 0.75rem;
  }

  .grid > * {
    margin-bottom: 0.75rem;
    break-inside: avoid;
  }

  /* Below two 260 px columns the wall fell back to one, and a single poster filled most of a
     phone's screen. Two narrower columns show four to six loops at once; the gutters shrink
     with them so the posters keep the width. */
  @media (max-width: 559px) {
    .page {
      padding: 0.75rem;
    }

    .grid {
      columns: 2;
      gap: 0.5rem;
    }

    .grid > * {
      margin-bottom: 0.5rem;
    }
  }

  .empty {
    padding: 4rem 0;
    color: var(--fg-muted);
    text-align: center;
  }

  code {
    padding: 0.1rem 0.35rem;
    border-radius: 4px;
    background: var(--bg-raised);
    font-size: 0.9em;
  }
</style>
