<script lang="ts">
  import type { ClassCardItem } from '../lib/classCards';
  import ComingSoon from './ComingSoon.svelte';

  let {
    items,
    labels,
  }: { items: ClassCardItem[]; labels: { viewClass: string; comingSoon: string; prev: string; next: string } } = $props();

  let track: HTMLUListElement;

  function scroll(dir: 1 | -1) {
    if (track.children.length < 2) return;
    const step = track.children[1]!.getBoundingClientRect().left - track.children[0]!.getBoundingClientRect().left;
    const end = track.scrollWidth - track.clientWidth;
    const left = dir < 0 && track.scrollLeft < 1 ? end : dir > 0 && track.scrollLeft >= end - 1 ? 0 : track.scrollLeft + step * dir;
    track.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
</script>

<div class="car">
  <button type="button" class="car__arrow car__arrow--prev" aria-label={labels.prev} onclick={() => scroll(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg></button>
  <ul class="car__track" bind:this={track} role="list">
    {#each items as c (c.id)}
      <li class="car__item panel" style:--c1={c.colors[0]} style:--c2={c.colors[1]}>
        <svelte:element this={c.href ? 'a' : 'div'} href={c.href} class="car__link">
          <img class:class-preview={!c.href} src={c.image} alt="" width="326" height="384" loading="lazy" />
          <div class="car__body">
            <h3>{c.name}</h3>
            {#if c.href}
              <p>{c.description}</p>
              <span class="btn btn--ghost car__btn">{labels.viewClass}</span>
            {:else}
              <ComingSoon label={labels.comingSoon} />
            {/if}
          </div>
        </svelte:element>
      </li>
    {/each}
  </ul>
  <button type="button" class="car__arrow car__arrow--next" aria-label={labels.next} onclick={() => scroll(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg></button>
</div>

<style>
  .car {
    position: relative;
  }
  .car__track {
    display: flex;
    gap: 22px;
    margin: 0;
    padding: 8px 4px 16px;
    scroll-padding-inline: 4px;
    overflow-x: auto;
    list-style: none;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }
  .car__item {
    position: relative;
    flex: 0 0 calc((100% - 66px) / 4);
    overflow: hidden;
    scroll-snap-align: start;
    isolation: isolate;
  }
  .car__item::before {
    position: absolute;
    inset: 0;
    z-index: -1;
    background:
      radial-gradient(circle at 50% 22%, color-mix(in srgb, var(--c1) 55%, transparent), transparent 55%),
      radial-gradient(circle at 100% 100%, color-mix(in srgb, var(--c2) 45%, transparent), transparent 55%);
    content: '';
  }
  .car__link {
    display: flex;
    flex-direction: column;
    height: 100%;
    color: var(--ink);
    text-decoration: none;
  }
  .car__link > img {
    --preview-blur: 9px;
    width: 73%;
    aspect-ratio: 326/384;
    object-fit: contain;
    margin: 18px auto 0;
    filter: var(--preview-effect,) drop-shadow(0 12px 14px rgb(0 0 0 / 55%));
    transition: transform 0.2s ease;
  }
  .car__link[href]:hover > img {
    transform: scale(1.05) translateY(-4px);
  }
  .car__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 8px;
    padding: 6px 20px 22px;
    background: linear-gradient(180deg, transparent, rgb(20 19 17 / 70%) 30%);
  }
  h3 {
    margin: 0;
    font-size: 1.65rem;
    text-shadow: 0 3px 0 rgb(0 0 0 / 55%);
  }
  p {
    margin: 0;
    color: var(--ink-soft);
    font-size: .91rem;
    margin-bottom: 8px;
  }
  .car__btn {
    margin-top: auto;
    padding: 0.2em 1.2em;
    font-size: 1rem;
  }
  .car__arrow {
    position: absolute;
    top: 40%;
    z-index: 3;
    display: grid;
    width: 42px;
    height: 42px;
    place-items: center;
    border: 2px solid var(--gold);
    border-radius: 50%;
    background: var(--bar);
    color: var(--gold-hi);
    font-family: var(--font-ui);
    font-size: 1.65rem;
    line-height: 1;
    cursor: pointer;
    box-shadow: 0 6px 14px rgb(0 0 0 / 55%);
  }
  .car__arrow:hover {
    background: var(--gold);
    color: #2a1d02;
  }
  .car__arrow--prev {
    left: -18px;
  }
  .car__arrow--next {
    right: -18px;
  }
  svg { width: 22px; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none; }
  @media (max-width: 1060px) {
    .car__item { flex-basis: calc((100% - 44px) / 3); }
  }
  @media (max-width: 800px) {
    .car__item { flex-basis: calc((100% - 22px) / 2); }
  }
  @media (max-width: 540px) {
    .car { max-width: 345px; margin-inline: auto; }
    .car__item { flex-basis: 100%; }
  }
  @media (prefers-reduced-motion: reduce) {
    .car__link > img { transition: none; }
  }
</style>
