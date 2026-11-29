<!--
@component
ClipsScaffold.svelte — Portfolio clip rows with spotlight and shuffle controls.
-->
<script>
  import { asset } from '$app/paths';

  const CARDS_PER_ROW = 3;

  let {
    heading = "The latest hits",
    spotlight = { label: 'Spotlight', items: [] },
    proudStories = { label: "Stories I'm proud of", shuffleLabel: 'Shuffle stories' },
    proudPhotos = { label: "Photos I'm proud of", shuffleLabel: 'Shuffle photos', items: [] },
    bestClips = [],
  } = $props();

  function normalizeTags(rawTags) {
    if (Array.isArray(rawTags)) {
      return rawTags.map((tag) => `${tag}`.trim()).filter(Boolean);
    }

    if (typeof rawTags === 'string') {
      return rawTags
        .split(',')
        .map((tag) => tag.trim())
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

  const normalizedPhotos = $derived(
    (proudPhotos.items ?? []).map((item, index) => ({
      id: item.id ?? `photo-${index}`,
      headline: item.headline ?? '',
      date: item.date ?? '',
      image: item.image ?? '',
      imageAlt: item.imageAlt ?? '',
    }))
  );

  let visibleProudStories = $state([]);
  let visibleProudPhotos = $state([]);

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

  $effect(() => {
    visibleProudPhotos = pickCards(normalizedPhotos, CARDS_PER_ROW);
  });

  function shuffleStories() {
    visibleProudStories = pickCards(
      normalizedBestClips,
      CARDS_PER_ROW,
      visibleProudStories
    );
  }

  function shufflePhotos() {
    visibleProudPhotos = pickCards(normalizedPhotos, CARDS_PER_ROW, visibleProudPhotos);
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

  function estimateCardHeight(clips = []) {
    if (!clips.length) {
      return 290;
    }

    const estimatedMax = clips.reduce((maxHeight, clip) => {
      const headlineChars = (clip.headline ?? '').length;
      const headlineLines = Math.max(2, Math.ceil(headlineChars / 42));
      const tags = normalizeTags(clip.tags);
      const tagUnits = tags.reduce((sum, tag) => sum + tag.length + 6, 0);
      const tagLines = Math.max(1, Math.ceil(tagUnits / 24));
      const estimatedHeight = 136 + headlineLines * 28 + tagLines * 36;

      return Math.max(maxHeight, estimatedHeight);
    }, 0);

    return Math.max(290, Math.min(estimatedMax, 520));
  }

  const proudStoryCardMinHeight = $derived(estimateCardHeight(normalizedBestClips));
</script>

<section class="clips-scaffold" aria-label="Reporting clips">
  {#if heading}
    <h2>{heading}</h2>
  {/if}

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
            <p class="card-meta">{item.outlet} · {item.date}</p>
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
          style="--card-min-height: {proudStoryCardMinHeight}px"
        >
          <div class="card-content">
            <p class="card-title">{item.headline}</p>
            <p class="card-meta">{item.outlet} · {item.date}</p>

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

  <section class="clip-row" aria-label={proudPhotos.label}>
    <div class="clip-row-heading">
      <h3>{proudPhotos.label}</h3>
      <button type="button" class="shuffle-button" onclick={shufflePhotos}>
        {proudPhotos.shuffleLabel}
      </button>
    </div>

    <div class="clip-grid clip-grid--three">
      {#each visibleProudPhotos as item (item.id)}
        <article class="clip-card clip-card--photo">
          <div class="card-media" class:card-media--placeholder={!item.image}>
            {#if item.image}
              <img
                src={resolveImage(item.image)}
                alt={item.imageAlt || item.headline}
                loading="lazy"
              />
            {:else}
              <span aria-hidden="true">Image placeholder</span>
            {/if}
          </div>
          <div class="card-content">
            <p class="card-title">{item.headline}</p>
            {#if item.date}
              <p class="card-meta">{item.date}</p>
            {/if}
          </div>
        </article>
      {/each}
    </div>
  </section>
</section>

<style lang="scss">
  @use '$lib/styles' as *;

  .clips-scaffold {
    display: grid;
    gap: var(--spacing-lg);
  }

  .clips-scaffold h2 {
    font-size: clamp(var(--font-size-2xl), 4.5vw, var(--font-size-5xl));
    line-height: var(--leading-tight);
    margin: 0;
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
    padding: 0.2rem 0.65rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--color-accent) 12%, var(--color-white));
    color: color-mix(in srgb, var(--color-text) 62%, var(--color-white));
    font-family: var(--font-serif);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    letter-spacing: var(--letter-spacing-wide);
    line-height: 1;
  }

  .shuffle-button {
    border: var(--border-width-thin) solid var(--color-border);
    background: var(--color-white);
    color: var(--color-text);
    padding: var(--spacing-xxs) var(--spacing-sm);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
    cursor: pointer;
  }

  .shuffle-button:hover {
    border-color: var(--color-accent);
    color: var(--color-accent);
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
    min-height: var(--card-min-height, 290px);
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
    font-family: var(--font-sans);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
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
      border-top: var(--border-width-thin) solid var(--color-border);
      padding-top: var(--spacing-md);
    }

    .clip-grid {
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

    .card-title {
      font-size: var(--font-size-sm);
    }

    .clip-card--text {
      min-height: var(--card-min-height, 280px);
    }
  }
</style>
