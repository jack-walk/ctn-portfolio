<!--
@component
ClipsScaffold.svelte — Portfolio clip rows with spotlight and shuffle controls.
-->
<script>
  import { asset } from '$app/paths';
  import { tick } from 'svelte';

  const browser = typeof window !== 'undefined';

  const CARDS_PER_ROW = 3;

  let {
    heading = '',
    spotlight = { label: 'The latest hits', items: [] },
    proudStories = { label: 'From the archive', shuffleLabel: 'Shuffle' },
    bestClips = [],
  } = $props();

  function toTitleCase(value = '') {
    return value.replace(/\b([a-z])/g, (match) => match.toUpperCase());
  }

  function formatDisplayDate(value = '') {
    const raw = `${value}`.trim();
    if (!raw) {
      return '';
    }

    const match = raw.match(/^([A-Za-z.]+)\s+(\d{1,2}),\s*(\d{4})$/);
    if (!match) {
      return raw;
    }

    const [, monthRaw, day, year] = match;
    const normalizedMonth = monthRaw.replace('.', '').toLowerCase();
    const monthMap = {
      january: 'Jan.',
      jan: 'Jan.',
      february: 'Feb.',
      feb: 'Feb.',
      march: 'Mar.',
      mar: 'Mar.',
      april: 'Apr.',
      apr: 'Apr.',
      may: 'May',
      june: 'June',
      jun: 'June',
      july: 'July',
      jul: 'July',
      august: 'Aug.',
      aug: 'Aug.',
      september: 'Sept.',
      sept: 'Sept.',
      sep: 'Sept.',
      october: 'Oct.',
      oct: 'Oct.',
      november: 'Nov.',
      nov: 'Nov.',
      december: 'Dec.',
      dec: 'Dec.',
    };

    const month = monthMap[normalizedMonth] ?? monthRaw;
    return `${month} ${Number(day)}, ${year}`;
  }

  function normalizeTags(rawTags) {
    if (Array.isArray(rawTags)) {
      return rawTags
        .map((tag) => toTitleCase(`${tag}`.trim()))
        .filter(Boolean);
    }

    if (typeof rawTags === 'string') {
      return rawTags
        .split(',')
        .map((tag) => toTitleCase(tag.trim()))
        .filter(Boolean);
    }

    return [];
  }

  const normalizedBestClips = $derived(
    bestClips
      .map((clip, index) => ({
        id: clip.id ?? `clip-${index}`,
        href: clip.url ?? '',
        headline: clip.title ?? '',
        outlet: clip.newsroom ?? '',
        date: clip.date ?? '',
        tags: normalizeTags(clip.tags),
      }))
      .filter((clip) => clip.href && clip.headline)
  );

  const normalizedSpotlight = $derived(
    (spotlight.items ?? []).slice(0, CARDS_PER_ROW)
  );

  let visibleProudStories = $derived(
    normalizedBestClips.slice(0, CARDS_PER_ROW)
  );
  let measuredCardMinHeight = $state(0);
  let measureGridEl = $state();

  function shuffled(items) {
    const copied = [...items];

    for (let i = copied.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copied[i], copied[j]] = [copied[j], copied[i]];
    }

    return copied;
  }

  function pickCards(items, count, current = []) {
    if (!items.length) {
      return [];
    }

    const excluded = new Set(current.map((item) => item.id));
    const pool = items.filter((item) => !excluded.has(item.id));
    const preferred = (pool.length >= count ? pool : items).slice();
    const picked = shuffled(preferred).slice(0, Math.min(count, items.length));

    if (picked.length < Math.min(count, items.length)) {
      const used = new Set(picked.map((item) => item.id));
      const leftovers = items.filter((item) => !used.has(item.id));
      picked.push(
        ...shuffled(leftovers).slice(0, Math.min(count, items.length) - picked.length)
      );
    }

    return picked;
  }

  $effect(() => {
    visibleProudStories = pickCards(normalizedBestClips, CARDS_PER_ROW);
  });

  function shuffleStories() {
    visibleProudStories = pickCards(
      normalizedBestClips,
      CARDS_PER_ROW,
      visibleProudStories
    );
  }

  function resolveImage(src = '') {
    const isLocalPath = src.startsWith('/') && !src.startsWith('//');

    return isLocalPath ? asset(src) : src;
  }

  function tagHighlight(tag = '') {
    const hash = [...tag].reduce(
      (acc, char) => (acc * 31 + char.charCodeAt(0)) % 360,
      0
    );
    return `hsl(${hash} 75% 92%)`;
  }

  async function recalculateStoryCardHeight() {
    if (!browser) {
      return;
    }

    await tick();

    if (!measureGridEl) {
      return;
    }

    const measuredCards = measureGridEl.querySelectorAll('.clip-card--measure');
    let maxHeight = 0;

    for (const card of measuredCards) {
      maxHeight = Math.max(maxHeight, card.getBoundingClientRect().height);
    }

    if (maxHeight > 0) {
      measuredCardMinHeight = Math.ceil(maxHeight);
    }
  }

  $effect(() => {
    normalizedBestClips.length;
    void recalculateStoryCardHeight();
  });

  $effect(() => {
    if (!browser) {
      return;
    }

    const onResize = () => {
      void recalculateStoryCardHeight();
    };

    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  });
</script>

<section class="clips-scaffold" aria-label="Reporting clips">
  <section class="clip-row" aria-label={spotlight.label}>
    <div class="clip-row-heading">
      <h3>{spotlight.label}</h3>
    </div>

    <div class="clip-grid clip-grid--three">
      {#each normalizedSpotlight as item, index (item.href ?? index)}
        <a href={item.href} class="clip-card clip-card--image">
          <div class="card-media" class:card-media--placeholder={!item.image}>
            {#if item.image}
              <img
                src={resolveImage(item.image)}
                alt={item.imageAlt ?? ''}
                loading="lazy"
              />
            {:else}
              <span aria-hidden="true">Image placeholder</span>
            {/if}
          </div>
          <div class="card-content">
            <p class="card-title">{item.headline}</p>
            <p class="card-meta">{item.outlet} · {formatDisplayDate(item.date)}</p>
          </div>
        </a>
      {/each}
    </div>
  </section>

  <section class="clip-row" aria-label={proudStories.label}>
    <div class="clip-row-heading">
      <h3>{proudStories.label}</h3>
      <button type="button" class="shuffle-button" onclick={shuffleStories}>
        {proudStories.shuffleLabel}
      </button>
    </div>

    <div class="clip-grid clip-grid--three">
      {#each visibleProudStories as item (item.id)}
        <a
          href={item.href}
          class="clip-card clip-card--text"
          style="--card-min-height: {measuredCardMinHeight}px"
        >
          <div class="card-content">
            <p class="card-title">{item.headline}</p>
            <p class="card-meta">{item.outlet} · {formatDisplayDate(item.date)}</p>

            {#if item.tags.length > 0}
              <ul class="tag-list" aria-label="Story tags">
                {#each item.tags as tag, tagIndex (`${item.id}-${tag}-${tagIndex}`)}
                  <li>
                    <span class="tag-chip" style="background: {tagHighlight(tag)}">{tag}</span>
                  </li>
                {/each}
              </ul>
            {/if}
          </div>
        </a>
      {/each}
    </div>
  </section>

  <div class="measure-grid" aria-hidden="true" bind:this={measureGridEl}>
    {#each normalizedBestClips as item (item.id)}
      <article class="clip-card clip-card--text clip-card--measure">
        <div class="card-content">
          <p class="card-title">{item.headline}</p>
          <p class="card-meta">{item.outlet} · {formatDisplayDate(item.date)}</p>

          {#if item.tags.length > 0}
            <ul class="tag-list">
              {#each item.tags as tag, tagIndex (`measure-${item.id}-${tag}-${tagIndex}`)}
                <li>
                  <span class="tag-chip" style="background: {tagHighlight(tag)}">{tag}</span>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      </article>
    {/each}
  </div>

</section>

<style lang="scss">
  @use '$lib/styles' as *;

  .clips-scaffold {
    position: relative;
    display: grid;
    gap: var(--spacing-lg);
  }

  .measure-grid {
    position: absolute;
    width: 100%;
    left: 0;
    top: 0;
    height: 0;
    overflow: hidden;
    visibility: hidden;
    pointer-events: none;
    z-index: -1;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--spacing-sm);
  }

  .clip-row {
    display: grid;
    gap: var(--spacing-sm);
  }

  .clip-row-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-sm);
    flex-wrap: wrap;
  }

  .clip-row h3 {
    margin: 0;
    width: fit-content;
    padding: 0;
    border: none;
    background: none;
    color: var(--color-text);
    font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI',
      Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif !important;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    letter-spacing: var(--letter-spacing-wide);
    line-height: 1;
    text-transform: none;
  }

  .shuffle-button {
    border: var(--border-width-thin) solid var(--color-border);
    border-radius: 2px;
    background: color-mix(in srgb, var(--color-accent) 12%, var(--color-white));
    color: color-mix(in srgb, var(--color-text) 62%, var(--color-white));
    padding: 0.35rem 0.65rem;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI',
      Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif !important;
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
    cursor: pointer;
    box-shadow: 0 2px 0 color-mix(in srgb, var(--color-accent) 25%, var(--color-border));
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease,
      border-color 0.15s ease,
      color 0.15s ease;
  }

  .shuffle-button:hover {
    border-color: var(--color-accent);
    color: color-mix(in srgb, var(--color-text) 62%, var(--color-white));
    transform: translateY(-1px);
    box-shadow: 0 3px 0 color-mix(in srgb, var(--color-accent) 35%, var(--color-border));
  }

  .shuffle-button:active {
    transform: translateY(1px);
    box-shadow: 0 1px 0 color-mix(in srgb, var(--color-accent) 25%, var(--color-border));
  }

  .clip-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--spacing-sm);
  }

  .clip-card {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    padding: var(--spacing-xs);
    border: var(--border-width-thin) solid var(--color-border);
    background: var(--color-white);
    text-decoration: none;
    min-height: 100%;
  }

  .clip-card--image {
    min-height: 0;
    gap: 0.45rem;
  }

  .clip-card--image .card-content {
    gap: 0.15rem;
  }

  .clip-card--image .card-media img {
    object-fit: cover !important;
    object-position: center center !important;
  }

  .clip-card--image .card-meta {
    padding-bottom: 0.35rem;
  }

  a.clip-card:hover {
    border-color: var(--color-accent);
    text-decoration: none;
  }

  .card-media {
    width: 100%;
    aspect-ratio: 16 / 10;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: linear-gradient(135deg, var(--color-light-gray), #ece7eb);
    border: var(--border-width-thin) solid var(--color-border);
  }

  .card-media img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center;
  }

  .card-media--placeholder {
    border-style: dashed;
    color: var(--color-medium-gray);
    font-size: var(--font-size-xs);
    text-transform: uppercase;
    letter-spacing: var(--letter-spacing-wide);
  }

  .clip-card--text {
    min-height: var(--card-min-height, 190px);
  }

  .clip-card--measure {
    min-height: 0 !important;
    height: auto !important;
  }

  .card-content {
    display: grid;
    gap: var(--spacing-xxs);
  }

  .card-title {
    margin: 0;
    color: var(--color-text);
    font-family: var(--font-serif);
    line-height: var(--leading-normal);
    font-size: var(--font-size-base);
  }

  .card-meta {
    margin: 0;
    color: color-mix(in srgb, var(--color-medium-gray) 78%, var(--color-white));
    font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI',
      Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif !important;
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-regular);
    letter-spacing: normal;
    text-transform: none;
  }

  .tag-list {
    list-style: none;
    margin: var(--spacing-xxs) 0 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-xxs);
    align-items: flex-start;
  }

  .tag-chip {
    display: inline-block;
    border: var(--border-width-thin) solid var(--color-border);
    border-radius: 999px;
    padding: 0.15rem 0.45rem;
    font-size: var(--font-size-xs);
    line-height: var(--leading-normal);
    color: var(--color-text);
  }

  @include mobile {
    .clip-row + .clip-row {
      border-top: none;
      position: relative;
      padding-top: var(--spacing-md);
    }

    .clip-row + .clip-row::before {
      content: '';
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      width: min(100%, 24rem);
      border-top: var(--border-width-thin) solid var(--color-border);
    }

    .clip-grid {
      grid-template-columns: 1fr;
    }

    .clip-row-heading {
      width: min(100%, 24rem);
      margin-left: auto;
      margin-right: auto;
    }

    .measure-grid {
      grid-template-columns: 1fr;
    }

    .clip-card {
      width: 100%;
      gap: var(--spacing-xxs);
      padding: var(--spacing-xxs);
    }

    .card-media {
      aspect-ratio: 4 / 3;
    }

    .clip-card--image {
      width: min(100%, 24rem);
      margin-left: auto;
      margin-right: auto;
    }

    .clip-card--text {
      width: min(100%, 24rem);
      margin-left: auto;
      margin-right: auto;
    }

    .clip-card--image .card-media {
      aspect-ratio: 16 / 9;
      max-height: 13.5rem;
    }

    .card-title {
      font-size: var(--font-size-sm);
    }

    .clip-card--text {
      min-height: var(--card-min-height, 190px);
    }
  }
</style>
