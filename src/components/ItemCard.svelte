<script lang="ts">
  import BonusList from './BonusList.svelte';
  import { rangeText, scale, statIcon, unit, type Rarity } from '../lib/gearFormat';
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
        <span>{labels.slots[item.slot] ?? item.slot}</span> · <span>{fill(labels.levelN, item.level)}</span>
      </p>
    </header>
    <ul class="item__stats">
      {#each item.stats as s}
        <li class:hl={highlight.includes(s.stat)}>
          {#if statIcon(s.stat)}<img src={statIcon(s.stat)} alt="" width="16" height="16" />{:else}<i></i>{/if}
          <span>{labels.stats[s.stat] ?? s.stat}</span>
          <b>{rangeText(scale(s.min, mult), scale(s.max, mult))}{unit(s.stat)}</b>
        </li>
      {/each}
    </ul>
    {#if item.weapon}
      <div class="item__weapon">
        <p>{item.weapon.meta}</p>
        {#each item.weapon.lines as l}<p><b>{l}</b></p>{/each}
      </div>
    {/if}
    {#if item.sockets}
      <p class="item__sockets">
        {item.sockets}{#if item.socketed.length}
          · {labels.socketed}:
          {#each item.socketed as sp, i}{i ? ', ' : ''}<a href={sp.href}>{sp.name}</a>{/each}{/if}
      </p>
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
    grid-template-columns: 72px minmax(0, 1fr);
    gap: 14px;
    padding: 14px;
    border: 2px solid var(--row-edge);
    border-radius: var(--radius-m);
    background: var(--row);
  }
  .item__icon {
    display: grid;
    width: 72px;
    height: 72px;
    place-items: center;
    border: 3px solid var(--rarity, var(--row-edge));
    border-radius: 12px;
    background: rgb(0 0 0 / 35%);
  }
  .item__icon img {
    width: 62px;
    height: 62px;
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
  .item__stats img {
    width: 16px;
    height: 16px;
  }
  .item__stats i {
    width: 7px;
    height: 7px;
    margin: 0 4.5px;
    background: var(--gold);
    transform: rotate(45deg);
  }
  .item__weapon {
    margin-top: 8px;
    padding: 6px 10px;
    border-radius: 8px;
    background: rgb(0 0 0 / 28%);
    font-size: 0.92rem;
  }
  .item__weapon p {
    margin: 0;
  }
  .item__sockets,
  .item__set {
    margin: 8px 0 0;
    color: var(--ink-soft);
    font-size: 0.9rem;
  }
  .item.off {
    opacity: 0.55;
  }
  .item__equip {
    display: inline-flex;
    gap: 8px;
    align-items: center;
    margin-top: 8px;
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
  details {
    margin-top: 6px;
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
