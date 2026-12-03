<script lang="ts">
  interface Item {
    id: string;
    href: string;
    name: string;
    description: string;
    passive: string;
    c1: string;
    c2: string;
  }
  let {
    items,
    labels,
  }: { items: Item[]; labels: { view: string; prev: string; next: string } } = $props();

  let track: HTMLUListElement;

  function scroll(dir: 1 | -1) {
    const step = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 300;
    track.scrollBy({ left: dir * (step + 22), behavior: 'smooth' });
  }
</script>

<div class="car">
  <button type="button" class="car__arrow car__arrow--prev" aria-label={labels.prev} onclick={() => scroll(-1)}>‹</button>
  <ul class="car__track" bind:this={track} role="list">
    {#each items as c (c.id)}
      <li class="car__item panel" style:--c1={c.c1} style:--c2={c.c2}>
        <a href={c.href} class="car__link">
          <img src="/game/classes/{c.id}.webp" alt="" width="326" height="384" loading="lazy" />
          <div class="car__body">
            <h3>{c.name}</h3>
            <div class="chips"><span class="chip">{c.passive}</span></div>
            <p>{c.description}</p>
            <span class="btn btn--ghost car__btn">{labels.view}</span>
          </div>
        </a>
      </li>
    {/each}
  </ul>
  <button type="button" class="car__arrow car__arrow--next" aria-label={labels.next} onclick={() => scroll(1)}>›</button>
</div>

<style>
  .car {
    position: relative;
  }
  .car__track {
    display: flex;
    gap: 22px;
    margin: 0;
    padding: 8px 4px 22px;
    overflow-x: auto;
    list-style: none;
    scroll-snap-type: x mandatory;
    scrollbar-width: thin;
    scrollbar-color: var(--frame) transparent;
  }
  .car__item {
    position: relative;
    flex: 0 0 min(320px, 80vw);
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
    display: grid;
    height: 100%;
    color: var(--ink);
    text-decoration: none;
  }
  .car__link > img {
    width: 78%;
    margin: 18px auto 0;
    filter: drop-shadow(0 12px 14px rgb(0 0 0 / 55%));
    transition: transform 0.2s ease;
  }
  .car__link:hover > img {
    transform: scale(1.05) translateY(-4px);
  }
  .car__body {
    display: grid;
    gap: 8px;
    justify-items: start;
    align-content: start;
    padding: 6px 20px 22px;
    background: linear-gradient(180deg, transparent, rgb(20 19 17 / 70%) 30%);
  }
  h3 {
    margin: 0;
    font-size: 2rem;
    text-shadow: 0 3px 0 rgb(0 0 0 / 55%);
  }
  p {
    margin: 0;
    color: var(--ink-soft);
    font-size: 1.02rem;
  }
  .car__btn {
    margin-top: 6px;
    padding: 0.2em 1.2em;
    font-size: 1rem;
  }
  .car__arrow {
    position: absolute;
    top: 40%;
    z-index: 3;
    display: grid;
    width: 50px;
    height: 50px;
    place-items: center;
    border: 3px solid var(--gold);
    border-radius: 50%;
    background: var(--bar);
    color: var(--gold-hi);
    font-family: var(--font-ui);
    font-size: 2rem;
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
  @media (max-width: 1240px) {
    .car__arrow--prev {
      left: 4px;
    }
    .car__arrow--next {
      right: 4px;
    }
  }
</style>
