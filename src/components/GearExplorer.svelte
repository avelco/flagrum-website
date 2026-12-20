<script lang="ts">
  import BonusList from './BonusList.svelte';
  import ItemCard from './ItemCard.svelte';
  import SetTotals from './SetTotals.svelte';
  import { RARITIES, RARITY_MULT, type Rarity } from '../lib/gearFormat';
  import type { ItemView, SetView } from '../lib/gear';
  import { fill, type GearLabels } from '../i18n/gear';

  let {
    sets,
    items,
    labels,
    slots,
    statKeys,
  }: { sets: SetView[]; items: ItemView[]; labels: GearLabels; slots: string[]; statKeys: string[] } = $props();

  const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const PAGE = 48;

  let tab = $state<'sets' | 'items'>('items');
  let q = $state('');
  let from = $state('');
  let to = $state('');
  let stat = $state('');
  let slot = $state('');
  let origin = $state('');
  let rarity = $state<Rarity>('common');
  let sort = $state('level');
  let limit = $state(PAGE);

  const levels = $derived([...new Set((tab === 'sets' ? sets : items).map((entry) => entry.level))].sort((a, b) => a - b));
  const slotsOf = $derived(slots.filter((sl) =>
    tab === 'sets' ? sets.some((s) => s.pieces.some((p) => p.slot === sl)) : items.some((i) => i.slot === sl),
  ));
  const statsOf = $derived(statKeys.filter((k) =>
    tab === 'sets' ? sets.some((s) => s.stats.includes(k)) : items.some((i) => i.stats.some((x) => x.stat === k)),
  ));
  const setsById = $derived(new Map(sets.map((s) => [s.id, s])));
  const itemsById = $derived(new Map(items.map((i) => [i.id, i])));
  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
  const inLevel = (lv: number) => (!from || lv >= Number(from)) && (!to || lv <= Number(to));

  const byLevel = (a: { level: number; name: string; superior: boolean }, b: typeof a) =>
    a.level - b.level || Number(b.superior) - Number(a.superior) || byName(a, b);
  const matchesText = (i: ItemView, needle: string) => !needle || norm(i.name).includes(needle) ||
    i.drops.some((d) => norm(d.name).includes(needle));

  const shownSets = $derived.by(() => {
    const needle = norm(q.trim());
    const list = sets.filter(
      (s) =>
        inLevel(s.level) &&
        (origin !== 'superior' || s.superior) &&
        (!stat || s.stats.includes(stat)) &&
        s.pieces.some((p) => {
          const i = itemsById.get(p.id)!;
          return (!slot || p.slot === slot) && (norm(s.name).includes(needle) || matchesText(i, needle));
        }),
    );
    return list.sort(sort === 'name' ? byName : (a, b) =>
      Number(b.available) - Number(a.available) || byLevel(a, b));
  });
  const shownItems = $derived.by(() => {
    const needle = norm(q.trim());
    const list = items.filter(
      (i) =>
        inLevel(i.level) &&
        (!stat || i.stats.some((s) => s.stat === stat)) &&
        (!slot || i.slot === slot) &&
        (origin !== 'superior' || i.superior) &&
        (origin !== 'set' || i.setId !== null) &&
        (origin !== 'loose' || i.setId === null) &&
        (matchesText(i, needle) || (i.setName !== null && norm(i.setName).includes(needle))),
    );
    // Keep legacy gear available for lookup without putting retired starter items first.
    return list.sort(sort === 'name' ? byName : (a, b) =>
      Number(!a.drops.length) - Number(!b.drops.length) || byLevel(a, b));
  });

  const total = $derived(tab === 'sets' ? sets.length : items.length);
  const count = $derived(tab === 'sets' ? shownSets.length : shownItems.length);
  const resultsText = $derived(
    (tab === 'sets' ? labels.resultsSets : labels.resultsItems)
      .replace('{n}', String(count))
      .replace('{total}', String(total)),
  );
  const filtered = $derived(!!(q || from || to || stat || slot || origin));
  const hl = $derived(stat ? [stat] : []);

  function reset() {
    q = from = to = stat = slot = origin = '';
    sort = 'level';
    limit = PAGE;
  }
  function pick(t: 'sets' | 'items') {
    tab = t;
    from = to = '';
    // Keep a filter only if the other tab has that option too.
    if (!slotsOf.includes(slot)) slot = '';
    if (!statsOf.includes(stat)) stat = '';
    if (origin !== 'superior') origin = '';
    limit = PAGE;
  }
  // Any filter change goes back to the first page.
  $effect(() => {
    q; from; to; stat; slot; origin; sort; tab;
    limit = PAGE;
  });
</script>

<div class="gx">
  <div class="gx__tabs" role="tablist">
    <button type="button" role="tab" aria-selected={tab === 'sets'} onclick={() => pick('sets')}>
      {labels.tabSets} <small>{sets.length}</small>
    </button>
    <button type="button" role="tab" aria-selected={tab === 'items'} onclick={() => pick('items')}>
      {labels.tabItems} <small>{items.length}</small>
    </button>
  </div>

  <form class="gx__filters panel panel--pad" onsubmit={(e) => e.preventDefault()} role="search">
    <label class="gx__field gx__field--grow">
      <span>{labels.search}</span>
      <input type="search" bind:value={q} placeholder={labels.search} autocomplete="off" />
    </label>
    <label class="gx__field">
      <span>{labels.levelFrom}</span>
      <select bind:value={from} aria-label={labels.levelFrom}>
        <option value="">{labels.all}</option>
        {#each levels as l}<option value={String(l)}>{l}</option>{/each}
      </select>
    </label>
    <label class="gx__field">
      <span>{labels.levelTo}</span>
      <select bind:value={to} aria-label={labels.levelTo}>
        <option value="">{labels.all}</option>
        {#each levels as l}<option value={String(l)}>{l}</option>{/each}
      </select>
    </label>
    <label class="gx__field">
      <span>{labels.stat}</span>
      <select bind:value={stat} aria-label={labels.stat}>
        <option value="">{labels.all}</option>
        {#each statsOf as k}<option value={k}>{labels.stats[k] ?? k}</option>{/each}
      </select>
    </label>
    <label class="gx__field">
      <span>{labels.slot}</span>
      <select bind:value={slot} aria-label={labels.slot}>
        <option value="">{labels.all}</option>
        {#each slotsOf as s}<option value={s}>{labels.slots[s] ?? s}</option>{/each}
      </select>
    </label>
    <label class="gx__field">
      <span>{labels.origin}</span>
      <select bind:value={origin} aria-label={labels.origin}>
        {#each labels.originOptions as o}
          {#if tab === 'items' || !o.value || o.value === 'superior'}
            <option value={o.value}>{o.label}</option>
          {/if}
        {/each}
      </select>
    </label>
    <label class="gx__field">
      <span>{labels.sort}</span>
      <select bind:value={sort} aria-label={labels.sort}>
        {#each labels.sortOptions as o}<option value={o.value}>{o.label}</option>{/each}
      </select>
    </label>
    <fieldset class="gx__rarity">
      <legend>{labels.rarity}</legend>
      {#each RARITIES as r}
        <button type="button" class="gx__chip" style:--dot="var(--rarity-{r})" aria-pressed={rarity === r} onclick={() => (rarity = r)}>
          <i></i>{labels.rarities[r]}
        </button>
      {/each}
    </fieldset>
  </form>

  <p class="gx__count" role="status">
    {resultsText}
    {#if filtered}<button type="button" class="gx__reset" onclick={reset}>{labels.reset}</button>{/if}
  </p>
  <p class="gx__note">{labels.rarityNote}</p>

  {#if count === 0}
    <div class="panel panel--pad gx__none">
      <p>{labels.none}</p>
      <button type="button" class="btn btn--ghost" onclick={reset}>{labels.reset}</button>
    </div>
  {:else if tab === 'sets'}
    <div class="gx__sets">
      {#each shownSets.slice(0, limit) as s (s.id)}
        <article class="set panel">
          <header>
            <h3><a href={s.href}>{s.name}</a></h3>
            <p>{fill(labels.levelN, s.level)} · {fill(labels.pieces, s.pieces.length)}{s.superior ? ' · ' + labels.superior : ''}</p>
            {#if !s.available}<small>{labels.unavailable}</small>{/if}
          </header>
          <ul class="set__icons">
            {#each s.pieces as p}
              <li title="{p.name} · {labels.slots[p.slot] ?? p.slot}">
                <img src="/game/items/{p.id}.webp" alt={p.name} width="48" height="48" loading="lazy" />
              </li>
            {/each}
          </ul>
          <details>
            <summary>{labels.bonusTitle}</summary>
            <BonusList bonuses={s.bonuses} {labels} highlight={hl} />
          </details>
          <details>
            <summary>{labels.totalTitle} · {fill(labels.pieces, s.pieces.length)}</summary>
            <SetTotals
              compact
              pieces={s.pieces.flatMap((p) => itemsById.get(p.id) ?? [])}
              bonuses={s.bonuses}
              mult={RARITY_MULT[rarity]}
              {labels}
            />
          </details>
          <a class="set__more" href={s.href}>{labels.viewSet} ›</a>
        </article>
      {/each}
    </div>
  {:else}
    <div class="gx__items">
      {#each shownItems.slice(0, limit) as i (i.id)}
        <ItemCard
          item={i}
          {rarity}
          {labels}
          highlight={hl}
          bonuses={i.setId ? (setsById.get(i.setId)?.bonuses ?? null) : null}
        />
      {/each}
    </div>
  {/if}

  {#if count > limit}
    <div class="gx__morewrap">
      <button type="button" class="btn btn--ghost" onclick={() => (limit += PAGE)}>
        {labels.more} ({count - limit})
      </button>
    </div>
  {/if}
</div>

<style>
  .gx__tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 14px;
  }
  .gx__tabs button {
    padding: 8px 22px;
    border: 2px solid var(--row-edge);
    border-radius: 8px;
    background: var(--row);
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-size: 1.05rem;
    font-weight: 700;
    cursor: pointer;
  }
  .gx__tabs button small {
    margin-left: 4px;
    color: var(--ink-faint);
    font-size: 0.85rem;
  }
  .gx__tabs button[aria-selected='true'] {
    border-color: var(--gold);
    background: linear-gradient(180deg, var(--gold-hi), var(--gold));
    color: #2a1d02;
  }
  .gx__tabs button[aria-selected='true'] small {
    color: #5b4310;
  }
  .gx__filters {
    display: flex;
    flex-wrap: wrap;
    gap: 14px 16px;
    align-items: end;
  }
  .gx__field {
    display: grid;
    gap: 4px;
    min-width: 0;
    flex: 1 1 136px;
  }
  .gx__field--grow {
    flex: 2 1 280px;
  }
  .gx__field span,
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
    min-width: 0;
    text-overflow: ellipsis;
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
  .gx__rarity {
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
  .gx__chip {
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
  .gx__chip i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--dot);
  }
  .gx__chip[aria-pressed='true'] {
    border-color: var(--dot);
    background: var(--row-hover);
    color: var(--ink);
  }
  .gx__count {
    display: flex;
    gap: 14px;
    align-items: center;
    margin: 18px 4px 6px;
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-weight: 700;
  }
  .gx__reset {
    padding: 0;
    border: 0;
    background: none;
    color: var(--gold-hi);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .gx__note {
    margin: 0 4px 12px;
    color: var(--ink-faint);
    font-size: 0.88rem;
  }
  @media (max-width: 580px) {
    .gx__tabs button { flex: 1; padding: 8px 4px; font-size: .94rem; }
    .gx__filters { padding: 14px; gap: 12px 8px; }
    .gx__field { flex-basis: 45%; }
    .gx__field--grow { flex-basis: 100%; }
    .gx__field span, legend { font-size: .69rem; letter-spacing: .03em; }
    input, select { padding: 8px; font-size: .9rem; }
    .gx__rarity { display: grid; grid-template-columns: 1fr 1fr; min-width: 0; }
    .gx__chip { padding: 6px; font-size: .83rem; }
    .gx__count { flex-wrap: wrap; }
  }
  .gx__none {
    display: grid;
    gap: 10px;
    justify-items: center;
    text-align: center;
  }
  .gx__sets,
  .gx__items {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
    gap: 14px;
    align-items: start;
  }
  .set {
    display: grid;
    gap: 10px;
    padding: 16px;
  }
  .set h3 {
    margin: 0;
    font-size: 1.2rem;
  }
  .set h3 a {
    color: var(--ink);
    text-decoration: none;
  }
  .set h3 a:hover {
    color: var(--gold-hi);
  }
  .set header p {
    margin: 2px 0 0;
    color: var(--ink-faint);
    font-size: 0.9rem;
  }
  .set__icons {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .set__icons li {
    display: grid;
    width: 56px;
    height: 56px;
    place-items: center;
    border: 2px solid var(--row-edge);
    border-radius: 10px;
    background: rgb(0 0 0 / 35%);
  }
  .set__icons img {
    width: 46px;
    height: 46px;
    object-fit: contain;
  }
  summary {
    cursor: pointer;
    color: var(--gold-hi);
    font-family: var(--font-ui);
    font-size: 0.95rem;
    font-weight: 700;
  }
  details[open] summary {
    margin-bottom: 8px;
  }
  details + details {
    margin-top: -2px;
  }
  .set__more {
    justify-self: end;
    font-family: var(--font-ui);
    font-weight: 700;
  }
  .gx__morewrap {
    display: flex;
    justify-content: center;
    margin-top: 22px;
  }
</style>
