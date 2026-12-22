<script lang="ts">
  import SpellSimulator from './SpellSimulator.svelte';
  import type { SimulatorLabels } from '../i18n/simulator';
  import type { DamageRules } from '../lib/spellDamage';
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
    simulator: SimulatorLabels;
  }
  let { spells, labels, rules }: { spells: SpellCardData[]; labels: Labels; rules: DamageRules } = $props();

  const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const frames = ['damage', 'mixed', 'heal', 'support', 'summon'] as const;
  const classOptions = $derived(
    [...new Map(spells.map((s) => [s.classId, s.className])).entries()].sort((a, b) => a[1].localeCompare(b[1])),
  );
  const apValues = $derived([...new Set(spells.map((s) => s.ap))].sort((a, b) => a - b));

  let q = $state('');
  let frame = $state('');
  let cls = $state('');
  let ap = $state('');
  let sort = $state('level');
  const selected = $derived(spells.find((s) => s.classId === cls));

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
          <i></i>{labels.simulator.frames[f]}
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
    <SpellSimulator spells={shown} labels={labels.simulator} {rules} {selected} />
  {/if}
</div>

<style>
  .ex__filters {
    padding: 16px 20px;
    display: flex;
    flex-wrap: wrap;
    gap: 14px 16px;
    align-items: end;
  }
  .ex__field {
    display: grid;
    gap: 4px;
    min-width: 0;
    flex: 1 1 110px;
  }
  .ex__field--grow {
    flex: 2 1 200px;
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
    min-width: 0;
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
    padding: 4px 10px;
    border: 2px solid var(--row-edge);
    border-radius: 8px;
    background: var(--row);
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-size: .86rem;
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
    margin: 8px 0 16px;
    text-align: right;
    font-size: .85rem;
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
  .ex {
    --el-damage: #c6c9cf;
    --el-mixed: #9fcc2a;
  }
  @media (max-width: 640px) {
    .ex__filters { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 10px 6px; padding: 12px; }
    .ex__field--grow, .ex__frames { grid-column: 1 / -1; }
    .ex__field span, legend { font-size: .7rem; letter-spacing: .02em; }
    .ex__frames { gap: 5px; }
    .ex__chip { padding: 4px 7px; font-size: .77rem; gap: 4px; }
    select { padding: 8px 2px; font-size: .83rem; }
  }
</style>
