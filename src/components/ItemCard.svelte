<script lang="ts">
  import BonusList from './BonusList.svelte';
  import StatIcon from './StatIcon.svelte';
  import { rangeText, scale, unit, type Rarity } from '../lib/gearFormat';
  import { RARITY_MULT } from '../lib/gearFormat';
  import type { ItemView, SetBonus } from '../lib/gear';
  import { fill, type GearLabels } from '../i18n/gear';

  let {
    item,
    rarity = 'common',
    labels,
    bonuses = null,
    highlight = [],
    selected = null,
    ontoggle,
  }: {
    item: ItemView;
    rarity?: Rarity;
    labels: GearLabels;
    /** Bonuses of the item's set, shown in a collapsible block. */
    bonuses?: SetBonus[] | null;
    highlight?: string[];
    /** `null`: not selectable. Otherwise the "equipped" checkbox state. */
    selected?: boolean | null;
    ontoggle?: (on: boolean) => void;
  } = $props();

  const mult = $derived(RARITY_MULT[rarity]);
</script>

<article class="item" class:off={selected === false} style:--rarity="var(--rarity-{rarity})">
  <span class="item__icon">
    <img src="/game/items/{item.id}.webp" alt="" width="64" height="64" loading="lazy" />
  </span>
  <div class="item__body">
    <header>
      <h3>{item.name}</h3>
      <p class="item__meta">
        {#if item.superior}<strong>{labels.superior}</strong> · {/if}
        <span>{labels.slots[item.slot] ?? item.slot}</span> · <span>{fill(labels.levelN, item.level)}</span>
      </p>
    </header>
    <ul class="item__stats">
      {#each item.stats as s}
        <li class:hl={highlight.includes(s.stat)}>
          <StatIcon stat={s.stat} />
          <span>{labels.stats[s.stat] ?? s.stat}</span>
          <b>{rangeText(scale(s.stat, s.min, mult), scale(s.stat, s.max, mult))}{unit(s.stat)}</b>
        </li>
      {/each}
    </ul>
    {#if item.weapon}
      <div class="item__weapon">
        <p>{item.weapon.meta}</p>
        {#each item.weapon.lines as l}<p><b>{l}</b></p>{/each}
      </div>
    {/if}
    {#if item.drops.length}
      <details class="item__drops">
        <summary>{labels.dropsTitle} <small>({item.drops.length})</small></summary>
        <ul>
          {#each item.drops as d}
            <li>
              <span class="item__kind item__kind--{d.kind}">{labels.dropKinds[d.kind]}</span>
              <span class="item__src">
                {d.name}{#if d.detail}<small>{d.detail}</small>{/if}
              </span>
              {#if d.kind !== 'craft'}
                <b class="item__chance" class:sure={d.chance === null} title={labels.dropChance}>
                  {d.chance === null ? labels.dropGuaranteed : `${d.chance} %`}
                </b>
              {/if}
            </li>
          {/each}
        </ul>
      </details>
    {:else}
      <small>{labels.unavailable}</small>
    {/if}
    {#if selected !== null}
      <label class="item__equip">
        <input type="checkbox" checked={selected} onchange={(e) => ontoggle?.(e.currentTarget.checked)} />
        {labels.equipped}
      </label>
    {/if}
    {#if item.setName && item.setHref}
      <p class="item__set">
        {labels.partOf}: <a href={item.setHref}>{item.setName}</a>
      </p>
      {#if bonuses}
        <details>
          <summary>{labels.bonusTitle}</summary>
          <BonusList {bonuses} {labels} note={false} {highlight} />
        </details>
      {/if}
    {/if}
  </div>
</article>

<style>
  .item {
    display: grid;
    grid-template-columns: 64px minmax(0, 1fr);
    align-content: start;
    overflow-wrap: anywhere;
    gap: 14px;
    padding: 14px;
    border: 2px solid var(--row-edge);
    border-radius: var(--radius-m);
    background: var(--row);
  }
  .item__icon {
    display: grid;
    width: 64px;
    height: 64px;
    place-items: center;
    border: 3px solid var(--rarity, var(--row-edge));
    border-radius: 12px;
    background: rgb(0 0 0 / 35%);
  }
  .item__icon img {
    width: 56px;
    height: 56px;
    object-fit: contain;
  }
  h3 {
    margin: 0;
    font-size: 1.1rem;
    line-height: 1.25;
  }
  .item__meta {
    margin: 2px 0 8px;
    color: var(--ink-faint);
    font-size: 0.88rem;
  }
  .item__stats {
    display: grid;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .item__stats li {
    display: flex;
    gap: 7px;
    align-items: center;
    font-size: 0.95rem;
  }
  .item__stats li span {
    flex: 1;
  }
  .item__stats li b {
    font-family: var(--font-ui);
  }
  .item__stats li.hl {
    color: var(--gold-hi);
  }
  .item__weapon {
    padding: 6px 10px;
    border-radius: 8px;
    background: rgb(0 0 0 / 28%);
    font-size: 0.92rem;
  }
  .item__weapon p {
    margin: 0;
  }
  .item__set {
    color: var(--ink-soft);
    font-size: 0.9rem;
  }
  .item__body { display: contents; }
  header { align-self: center; }
  .item__stats, .item__weapon, details, .item__set, .item__equip, .item__body > small { grid-column: 1 / -1; margin: 0; }
  .item__meta strong { color: var(--gold-hi); }
  .item__drops ul {
    display: grid;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .item__drops li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    align-items: baseline;
    padding: 5px 8px;
    border-radius: 8px;
    background: rgb(0 0 0 / 28%);
    font-size: 0.9rem;
  }
  .item__src { grid-row: 2; grid-column: 1 / -1; }
  .item__kind {
    justify-self: start;
    padding: 0 8px;
    border-radius: 999px;
    background: rgb(255 255 255 / 10%);
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .item__kind--monster {
    background: rgb(194 59 43 / 30%);
  }
  .item__kind--chest {
    background: rgb(232 182 74 / 25%);
  }
  .item__kind--quest,
  .item__kind--npc {
    background: rgb(95 155 235 / 25%);
  }
  .item__src small {
    display: block;
    color: var(--ink-faint);
    font-size: 0.78rem;
    line-height: 1.25;
  }
  .item__chance {
    font-family: var(--font-ui);
    color: var(--gold-hi);
    white-space: nowrap;
  }
  .item__chance.sure {
    color: var(--accent-hi);
  }
  .item.off {
    opacity: 0.55;
  }
  .item__equip {
    display: inline-flex;
    gap: 8px;
    align-items: center;
    color: var(--ink);
    font-family: var(--font-ui);
    font-size: 0.92rem;
    font-weight: 700;
    cursor: pointer;
  }
  .item__equip input {
    width: 18px;
    height: 18px;
    accent-color: var(--accent);
  }

  summary {
    cursor: pointer;
    color: var(--gold-hi);
    font-family: var(--font-ui);
    font-size: 0.9rem;
    font-weight: 700;
  }
  details[open] summary {
    margin-bottom: 8px;
  }
</style>
