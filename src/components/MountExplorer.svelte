<script lang="ts">
  import type { MountSource, MountView } from '../lib/gear';
  import type { MountLabels } from '../i18n/mounts';

  let { mounts, labels }: { mounts: MountView[]; labels: MountLabels } = $props();

  const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const SOURCES: MountSource[] = ['drop', 'shop', 'gift'];

  let q = $state('');
  let source = $state<MountSource | ''>('');

  const present = $derived(SOURCES.filter((s) => mounts.some((m) => m.source === s)));
  const index = $derived(new Map(mounts.map((m) => [m.id, norm(m.search)])));
  const shown = $derived.by(() => {
    const needle = norm(q.trim());
    return mounts.filter(
      (m) => (!source || m.source === source) && (!needle || index.get(m.id)?.includes(needle)),
    );
  });
  const resultsText = $derived(
    labels.results.replace('{n}', String(shown.length)).replace('{total}', String(mounts.length)),
  );

  function reset() {
    q = '';
    source = '';
  }
</script>

<div class="mx">
  <form class="mx__filters panel panel--pad" onsubmit={(e) => e.preventDefault()} role="search">
    <label class="mx__field">
      <span>{labels.search}</span>
      <input type="search" bind:value={q} placeholder={labels.search} autocomplete="off" />
    </label>
    <fieldset class="mx__chips">
      <legend>{labels.sourceLabel}</legend>
      <button type="button" class="mx__chip" aria-pressed={source === ''} onclick={() => (source = '')}>{labels.all}</button>
      {#each present as s}
        <button type="button" class="mx__chip" aria-pressed={source === s} onclick={() => (source = source === s ? '' : s)}>
          {labels.sources[s]}
        </button>
      {/each}
    </fieldset>
  </form>

  <p class="mx__count" role="status">{resultsText}</p>

  {#if shown.length === 0}
    <div class="panel panel--pad mx__none">
      <p>{labels.none}</p>
      <button type="button" class="btn btn--ghost" onclick={reset}>{labels.reset}</button>
    </div>
  {:else}
    <ul class="mx__grid">
      {#each shown as m (m.id)}
        <li class="mount panel" data-source={m.source}>
          <img class="mount__icon" src="/game/items/{m.id}.webp" alt="" width="96" height="96" loading="lazy" />
          <div class="mount__body">
            <h3>{m.name}</h3>
            <p class="mount__how">
              <span class="mount__tag mount__tag--{m.source}">{labels.sources[m.source]}</span>
              {#if m.source === 'shop'}
                <b>{labels.shopLine.replace('{price}', m.price ?? '')}</b>
              {:else if m.source === 'gift'}
                <b>{m.giver}</b>
              {:else}
                {#each m.chances as chance}<b>{chance} %</b>{/each}
              {/if}
            </p>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .mx__filters {
    display: flex;
    flex-wrap: wrap;
    gap: 14px 20px;
    align-items: end;
  }
  .mx__field, .mx__field input, .mx__chips { min-width: 0; }
  .mx__field {
    display: grid;
    gap: 4px;
    flex: 1 1 260px;
  }
  .mx__field span,
  .mx__chips legend {
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
  .mx__field input {
    min-height: 44px;
    padding: 0 12px;
    border: 1px solid rgb(255 255 255 / 18%);
    border-radius: 10px;
    background: rgb(0 0 0 / 35%);
    color: inherit;
    font: inherit;
  }
  .mx__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    border: 0;
  }
  .mx__chips legend {
    width: 100%;
    margin-bottom: 4px;
    padding: 0;
  }
  .mx__chip {
    min-height: 40px;
    padding: 0 16px;
    border: 1px solid rgb(255 255 255 / 18%);
    border-radius: 8px;
    background: rgb(0 0 0 / 30%);
    color: inherit;
    font: inherit;
    font-size: 0.92rem;
    cursor: pointer;
  }
  .mx__chip[aria-pressed='true'] {
    border-color: var(--gold);
    background: rgb(232 182 74 / 18%);
    color: var(--gold-hi);
  }
  .mx__count {
    margin: 16px 0 8px;
    color: var(--ink-soft);
  }
  .mx__none {
    display: grid;
    gap: 12px;
    justify-items: start;
  }
  .mx__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
    gap: 14px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .mount {
    display: flex;
    gap: 16px;
    align-items: flex-start;
    padding: 16px;
  }
  .mount__icon {
    flex: none;
    width: clamp(62px, 19vw, 84px);
    height: auto;
    aspect-ratio: 1;
    border: 3px solid var(--rarity-common, #5cbf3f);
    border-radius: 14px;
    background: rgb(0 0 0 / 35%);
    object-fit: contain;
  }
  .mount__body {
    display: grid;
    gap: 6px;
    min-width: 0;
  }
  .mount__body h3 {
    margin: 0;
  }
  .mount__how {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 10px;
    align-items: baseline;
    margin: 0;
  }
  .mount__how b {
    color: var(--gold-hi);
  }
  .mount__tag {
    padding: 0 10px;
    border-radius: 999px;
    background: rgb(255 255 255 / 10%);
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .mount__tag--drop {
    background: rgb(194 59 43 / 30%);
  }
  .mount__tag--shop {
    background: rgb(159 204 42 / 22%);
  }
  .mount__tag--gift {
    background: rgb(95 155 235 / 25%);
  }
</style>
