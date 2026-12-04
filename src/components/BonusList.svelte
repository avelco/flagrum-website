<script lang="ts">
  import { signed, statIcon, unit } from '../lib/gearFormat';
  import type { SetBonus } from '../lib/gear';
  import { fill, type GearLabels } from '../i18n/gear';

  let {
    bonuses,
    labels,
    note = true,
    highlight = [],
    active = null,
  }: {
    bonuses: SetBonus[];
    labels: GearLabels;
    note?: boolean;
    highlight?: string[];
    /** Threshold currently reached (pieces), highlighted as the bonus in effect. */
    active?: number | null;
  } = $props();
</script>

<div class="bonus">
  {#each bonuses as b}
    <div class="bonus__row" class:active={active === b.pieces}>
      <h4>
        {fill(labels.pieces, b.pieces)}
        {#if active === b.pieces}<small>{labels.bonusActive}</small>{/if}
      </h4>
      <ul>
        {#each b.stats as s}
          <li class:hl={highlight.includes(s.stat)}>
            {#if statIcon(s.stat)}<img src={statIcon(s.stat)} alt="" width="16" height="16" />{:else}<i></i>{/if}
            <b>{signed(s.value)}{unit(s.stat)}</b>
            {labels.stats[s.stat] ?? s.stat}
          </li>
        {/each}
      </ul>
    </div>
  {/each}
  {#if note}<p class="bonus__note">{labels.bonusNote}</p>{/if}
</div>

<style>
  .bonus {
    display: grid;
    gap: 8px;
  }
  .bonus__row {
    display: grid;
    grid-template-columns: 84px minmax(0, 1fr);
    gap: 10px;
    padding: 8px 12px;
    border-radius: var(--radius-m);
    background: rgb(0 0 0 / 28%);
  }
  .bonus__row.active {
    background: rgb(159 204 42 / 14%);
    box-shadow: inset 0 0 0 2px var(--accent);
  }
  h4 small {
    display: block;
    color: var(--accent-hi);
    font-size: 0.72rem;
    letter-spacing: 0.05em;
    line-height: 1.1;
    text-transform: uppercase;
  }
  h4 {
    margin: 0;
    color: var(--gold-hi);
    font-size: 0.95rem;
    line-height: 1.7;
  }
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 16px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    font-size: 0.95rem;
  }
  li b {
    font-family: var(--font-ui);
    color: var(--accent-hi);
  }
  li.hl {
    color: var(--gold-hi);
  }
  li img {
    width: 16px;
    height: 16px;
  }
  li i {
    width: 7px;
    height: 7px;
    margin: 0 4.5px;
    background: var(--gold);
    transform: rotate(45deg);
  }
  .bonus__note {
    margin: 2px 2px 0;
    color: var(--ink-faint);
    font-size: 0.85rem;
  }
  @media (max-width: 520px) {
    .bonus__row {
      grid-template-columns: 1fr;
      gap: 2px;
    }
  }
</style>
