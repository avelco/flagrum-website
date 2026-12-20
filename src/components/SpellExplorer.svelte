<script lang="ts">
  import SpellIcon from './SpellIcon.svelte';
  import type { SpellCardData } from '../lib/spellView';

  interface Labels {
    search: string;
    type: string;
    classLabel: string;
    all: string;
    ap: string;
    sort: string;
    sortOptions: { value: string; label: string }[];
    results: string;
    none: string;
    cols: { name: string; level: string; ap: string; range: string; cooldown: string };
    frames: Record<string, string>;
  }
  let { spells, labels }: { spells: SpellCardData[]; labels: Labels } = $props();

  const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const frames = ['earth', 'fire', 'water', 'air', 'heal', 'support', 'summon'];
  const classOptions = $derived(
    [...new Map(spells.map((s) => [s.classId, s.className])).entries()].sort((a, b) => a[1].localeCompare(b[1])),
  );
  const apValues = $derived([...new Set(spells.map((s) => s.ap))].sort((a, b) => a - b));

  let q = $state('');
  let frame = $state('');
  let cls = $state('');
  let ap = $state('');
  let sort = $state('level');

  const index = $derived(new Map(spells.map((s) => [s.id, norm(`${s.name} ${s.description}`)])));
  const shown = $derived.by(() => {
    const needle = norm(q.trim());
    const list = spells.filter(
      (s) =>
        (!frame || s.frame === frame) &&
        (!cls || s.classId === cls) &&
        (!ap || s.ap === Number(ap)) &&
        (!needle || index.get(s.id)?.includes(needle)),
    );
    const byName = (a: SpellCardData, b: SpellCardData) => a.name.localeCompare(b.name);
    if (sort === 'name') return [...list].sort(byName);
    if (sort === 'ap') return [...list].sort((a, b) => a.ap - b.ap || a.level - b.level || byName(a, b));
    return [...list].sort((a, b) => a.level - b.level || byName(a, b));
  });
  const resultsText = $derived(
    labels.results.replace('{n}', String(shown.length)).replace('{total}', String(spells.length)),
  );

  function reset() {
    q = '';
    frame = '';
    cls = '';
    ap = '';
    sort = 'level';
  }
</script>

<div class="ex">
  <form class="ex__filters panel panel--pad" onsubmit={(e) => e.preventDefault()} role="search">
    <label class="ex__field ex__field--grow">
      <span>{labels.search}</span>
      <input type="search" bind:value={q} placeholder={labels.search} autocomplete="off" />
    </label>
    <label class="ex__field">
      <span>{labels.classLabel}</span>
      <select bind:value={cls}>
        <option value="">{labels.all}</option>
        {#each classOptions as [id, name]}
          <option value={id}>{name}</option>
        {/each}
      </select>
    </label>
    <label class="ex__field">
      <span>{labels.ap}</span>
      <select bind:value={ap}>
        <option value="">{labels.all}</option>
        {#each apValues as v}
          <option value={String(v)}>{v}</option>
        {/each}
      </select>
    </label>
    <label class="ex__field">
      <span>{labels.sort}</span>
      <select bind:value={sort}>
        {#each labels.sortOptions as o}
          <option value={o.value}>{o.label}</option>
        {/each}
      </select>
    </label>
    <fieldset class="ex__frames">
      <legend>{labels.type}</legend>
      <button type="button" class="ex__chip" aria-pressed={frame === ''} onclick={() => (frame = '')}>{labels.all}</button>
      {#each frames as f}
        <button
          type="button"
          class="ex__chip"
          style:--dot="var(--el-{f})"
          aria-pressed={frame === f}
          onclick={() => (frame = frame === f ? '' : f)}
        >
          <i></i>{labels.frames[f]}
        </button>
      {/each}
    </fieldset>
  </form>

  <p class="ex__count" role="status">{resultsText}</p>

  {#if shown.length === 0}
    <div class="panel panel--pad ex__none">
      <p>{labels.none}</p>
      <button type="button" class="btn btn--ghost" onclick={reset}>{labels.all}</button>
    </div>
  {:else}
    <div class="ex__table panel" role="table">
      <div class="ex__row ex__row--head" role="row">
        <span role="columnheader"></span>
        <span role="columnheader">{labels.cols.name}</span>
        <span role="columnheader">{labels.cols.level}</span>
        <span role="columnheader">{labels.cols.ap}</span>
        <span role="columnheader">{labels.cols.range}</span>
        <span role="columnheader">{labels.cols.cooldown}</span>
      </div>
      {#each shown as s (s.id)}
        <a class="ex__row" role="row" href={s.href}>
          <span role="cell"><SpellIcon id={s.id} frame={s.frame} size={52} /></span>
          <span role="cell" class="ex__name">
            <strong>{s.name}</strong>
            <small>{s.className} · {labels.cols.level} {s.level}</small>
          </span>
          <span role="cell" class="ex__hide">{s.level}</span>
          <span role="cell" class="ex__num">{s.ap} <small>{labels.cols.ap}</small></span>
          <span role="cell" class="ex__num">{s.range}</span>
          <span role="cell" class="ex__num ex__hide">{s.cooldown > 0 ? s.cooldown : '—'}</span>
        </a>
      {/each}
    </div>
  {/if}
</div>

<style>
  .ex__filters {
    display: flex;
    flex-wrap: wrap;
    gap: 14px 16px;
    align-items: end;
  }
  .ex__field {
    display: grid;
    gap: 4px;
    min-width: 150px;
  }
  .ex__field--grow {
    flex: 1 1 240px;
  }
  .ex__field span,
  legend {
    color: var(--ink-faint);
    font-family: var(--font-ui);
    font-size: 0.8rem;
    font-weight: 800;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
  input,
  select {
    width: 100%;
    padding: 9px 12px;
    border: 2px solid var(--row-edge);
    border-radius: var(--radius-m);
    background: var(--bar-lo);
    color: var(--ink);
    font: inherit;
  }
  input:focus,
  select:focus {
    border-color: var(--gold);
    outline: none;
  }
  .ex__frames {
    flex: 1 1 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    width: 100%;
    margin-bottom: 4px;
    padding: 0;
  }
  .ex__chip {
    display: inline-flex;
    gap: 7px;
    align-items: center;
    padding: 3px 14px;
    border: 2px solid var(--row-edge);
    border-radius: 8px;
    background: var(--row);
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-size: 0.95rem;
    font-weight: 700;
    cursor: pointer;
  }
  .ex__chip i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--dot);
  }
  .ex__chip:hover {
    background: var(--row-hover);
  }
  .ex__chip[aria-pressed='true'] {
    border-color: var(--gold);
    background: var(--row-hover);
    color: var(--gold-hi);
  }
  .ex__count {
    margin: 18px 4px 10px;
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-weight: 700;
  }
  .ex__none {
    display: grid;
    gap: 10px;
    justify-items: center;
    text-align: center;
  }
  .ex__table {
    overflow: hidden;
  }
  .ex__row {
    display: grid;
    grid-template-columns: 64px minmax(0, 2.6fr) 0.6fr 0.7fr 0.8fr 0.7fr;
    gap: 10px;
    align-items: center;
    padding: 6px 14px;
    border-bottom: 1px solid var(--row-edge);
    color: var(--ink);
    text-decoration: none;
  }
  a.ex__row:hover {
    background: var(--row-hover);
    color: var(--ink);
  }
  a.ex__row:last-child {
    border-bottom: 0;
  }
  .ex__row--head {
    padding-block: 10px;
    background: linear-gradient(180deg, var(--bar-hi), var(--bar-lo));
    color: var(--gold-hi);
    font-family: var(--font-ui);
    font-size: 0.85rem;
    font-weight: 800;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
  .ex__name {
    display: grid;
    line-height: 1.2;
  }
  .ex__name strong {
    font-family: var(--font-ui);
    font-size: 1.15rem;
  }
  .ex__name small {
    display: none;
    color: var(--ink-faint);
  }
  .ex__num {
    font-family: var(--font-ui);
    font-weight: 800;
  }
  .ex__num small {
    color: var(--ink-faint);
    font-size: 0.8rem;
  }
  @media (max-width: 760px) {
    .ex__row {
      grid-template-columns: 54px minmax(0, 1fr) auto;
      gap: 3px 8px;
      padding: 9px;
    }
    .ex__row > span:first-child, .ex__name { grid-row: span 2; }
    .ex__name strong { font-size: 1rem; overflow-wrap: anywhere; }
    .ex__num {
      font-size: .82rem;
      justify-self: end;
      grid-column: 3;
    }
    .ex__hide {
      display: none;
    }
    .ex__name small {
      display: block;
    }
    .ex__row--head span:nth-child(n + 3) {
      display: none;
    }
    .ex__row--head {
      grid-template-columns: 60px 1fr;
    }
  }
</style>
