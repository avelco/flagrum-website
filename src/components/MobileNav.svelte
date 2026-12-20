<script lang="ts">
  interface Link {
    href: string;
    label: string;
    current: boolean;
  }
  let {
    links,
    playHref,
    playLabel,
    label,
  }: { links: Link[]; playHref: string; playLabel: string; label: string } = $props();

  let open = $state(false);

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') open = false;
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="mnav">
  <button
    type="button"
    class="mnav__btn"
    aria-expanded={open}
    aria-controls="mnav-panel"
    aria-label={label}
    onclick={() => (open = !open)}
  >
    <span class="mnav__bars" class:open></span>
  </button>
  {#if open}
    <nav id="mnav-panel" class="mnav__panel" aria-label={label}>
      {#each links as l}
        <a href={l.href} aria-current={l.current ? 'page' : undefined} onclick={() => (open = false)}>{l.label}</a>
      {/each}
      <a class="mnav__play" href={playHref} rel="noopener">{playLabel}</a>
    </nav>
  {/if}
</div>

<style>
  .mnav {
    display: none;
  }
  @media (max-width: 1040px) {
    .mnav {
      display: block;
    }
  }
  .mnav__btn {
    display: grid;
    width: 46px;
    height: 46px;
    place-items: center;
    border: 0;
    border-radius: 8px;
    background: rgb(255 255 255 / 8%);
    cursor: pointer;
  }
  .mnav__bars,
  .mnav__bars::before,
  .mnav__bars::after {
    display: block;
    width: 22px;
    height: 3px;
    border-radius: 2px;
    background: #fff;
    transition: transform 0.15s ease, background 0.15s ease;
    content: '';
  }
  .mnav__bars {
    position: relative;
  }
  .mnav__bars::before,
  .mnav__bars::after {
    position: absolute;
    left: 0;
  }
  .mnav__bars::before {
    top: -7px;
  }
  .mnav__bars::after {
    top: 7px;
  }
  .mnav__bars.open {
    background: transparent;
  }
  .mnav__bars.open::before {
    transform: translateY(7px) rotate(45deg);
  }
  .mnav__bars.open::after {
    transform: translateY(-7px) rotate(-45deg);
  }
  .mnav__panel {
    position: fixed;
    top: calc(var(--header-h) - 8px);
    max-height: calc(100dvh - var(--header-h));
    overflow: auto;
    overscroll-behavior: contain;
    right: 16px;
    left: 16px;
    display: grid;
    gap: 4px;
    padding: 12px 12px 16px;
    border-radius: 12px;
    background: #171614;
  }
  .mnav__panel a {
    padding: 12px 16px;
    border-radius: 10px;
    color: var(--ink);
    font-family: var(--font-ui);
    font-size: 1.25rem;
    font-weight: 700;
    text-decoration: none;
  }
  .mnav__panel a[aria-current='page'] {
    color: var(--accent);
  }
  .mnav__panel .mnav__play {
    margin-top: 8px;
    background: var(--accent);
    color: var(--ink-on-accent);
    text-align: center;
    text-transform: uppercase;
  }
</style>
