<script lang="ts">
  import BonusList from './BonusList.svelte';
  import ItemCard from './ItemCard.svelte';
  import SetTotals from './SetTotals.svelte';
  import { RARITIES, RARITY_MULT, activeBonus, type Rarity } from '../lib/gearFormat';
  import type { ItemView, SetBonus } from '../lib/gear';
  import { fill, type GearLabels } from '../i18n/gear';

  let { items, bonuses, labels }: { items: ItemView[]; bonuses: SetBonus[]; labels: GearLabels } = $props();
  let rarity = $state<Rarity>('common');
  // All the pieces start equipped, so the first thing shown is the complete set.
  let on = $state<Record<string, boolean>>(Object.fromEntries(items.map((i) => [i.id, true])));

  const chosen = $derived(items.filter((i) => on[i.id]));
  const active = $derived(activeBonus(bonuses, chosen.length)?.pieces ?? null);
  const countText = $derived(labels.withPieces.replace('{n}', String(chosen.length)).replace('{m}', String(items.length)));
  const setAll = (v: boolean) => (on = Object.fromEntries(items.map((i) => [i.id, v])));
</script>

<div class="sd">
  <section>
    <h2>{labels.bonusTitle}</h2>
    <BonusList {bonuses} {labels} {active} />
    {#if active === null}<p class="sd__hint">{labels.noBonusYet}</p>{/if}
  </section>

  <section>
    <h2>{labels.totalTitle}</h2>
    <p class="sd__lead">{labels.totalLead}</p>
    <div class="sd__bar">
      <strong>{countText}</strong>
      <button type="button" class="sd__link" onclick={() => setAll(true)}>{labels.selectAll}</button>
      <button type="button" class="sd__link" onclick={() => setAll(false)}>{labels.selectNone}</button>
    </div>
    <SetTotals pieces={chosen} {bonuses} mult={RARITY_MULT[rarity]} {labels} />
  </section>

  <section>
    <h2>{labels.piecesTitle}</h2>
    <fieldset class="sd__rarity">
      <legend>{labels.rarity}</legend>
      {#each RARITIES as r}
        <button type="button" class="sd__chip" style:--dot="var(--rarity-{r})" aria-pressed={rarity === r} onclick={() => (rarity = r)}>
          <i></i>{labels.rarities[r]}
        </button>
      {/each}
    </fieldset>
    <p class="sd__note">{labels.rarityNote}</p>
    <div class="sd__items">
      {#each items as i (i.id)}
        <ItemCard item={i} {rarity} {labels} selected={on[i.id]} ontoggle={(v) => (on[i.id] = v)} />
      {/each}
    </div>
  </section>
</div>

<style>
  .sd {
    display: grid;
    gap: 30px;
  }
  h2 {
    margin: 0 0 12px;
    font-size: clamp(1.3rem, 2.4vw, 1.7rem);
  }
  .sd__lead,
  .sd__hint {
    margin: 0 0 10px;
    color: var(--ink-soft);
  }
  .sd__hint {
    margin-top: 8px;
    color: var(--ink-faint);
  }
  .sd__bar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    align-items: center;
    margin-bottom: 10px;
    font-family: var(--font-ui);
  }
  .sd__link {
    padding: 0;
    border: 0;
    background: none;
    color: var(--gold-hi);
    font: inherit;
    font-size: 0.92rem;
    text-decoration: underline;
    cursor: pointer;
  }
  .sd__rarity {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0 0 6px;
    padding: 0;
    border: 0;
  }
  legend {
    width: 100%;
    margin-bottom: 4px;
    padding: 0;
    color: var(--ink-faint);
    font-family: var(--font-ui);
    font-size: 0.8rem;
    font-weight: 800;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
  .sd__chip {
    display: inline-flex;
    gap: 7px;
    align-items: center;
    padding: 3px 14px;
    border: 2px solid var(--row-edge);
    border-radius: 999px;
    background: var(--row);
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-size: 0.95rem;
    font-weight: 700;
    cursor: pointer;
  }
  .sd__chip i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--dot);
  }
  .sd__chip[aria-pressed='true'] {
    border-color: var(--dot);
    background: var(--row-hover);
    color: var(--ink);
  }
  .sd__note {
    margin: 0 0 14px;
    color: var(--ink-faint);
    font-size: 0.88rem;
  }
  .sd__items {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
    gap: 14px;
    align-items: start;
  }
</style>
