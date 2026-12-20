<script lang="ts">
  import StatIcon from './StatIcon.svelte';
  import { rangeText, setTotals, signed, unit, type BonusStep, type PieceStats } from '../lib/gearFormat';
  import type { GearLabels } from '../i18n/gear';

  let {
    pieces,
    bonuses,
    mult,
    labels,
    compact = false,
  }: { pieces: PieceStats[]; bonuses: BonusStep[]; mult: number; labels: GearLabels; compact?: boolean } = $props();

  const lines = $derived(setTotals(pieces, bonuses, mult));
</script>

{#if lines.length === 0}
  <p class="tot__empty">{labels.totalEmpty}</p>
{:else}
  <div class="tot" class:tot--compact={compact} role="table">
    <div class="tot__row tot__row--head" role="row">
      <span role="columnheader">{labels.colStat}</span>
      <span role="columnheader">{labels.colPieces}</span>
      <span role="columnheader">{labels.colBonus}</span>
      <span role="columnheader">{labels.colTotal}</span>
    </div>
    {#each lines as l (l.stat)}
      <div class="tot__row" role="row">
        <span role="cell" class="tot__stat">
          <StatIcon stat={l.stat} />
          {labels.stats[l.stat] ?? l.stat}
        </span>
        <span role="cell" class="tot__muted">
          {l.pieces[1] === 0 ? '—' : `${rangeText(l.pieces[0], l.pieces[1])}${unit(l.stat)}`}
        </span>
        <span role="cell" class="tot__bonus">{l.bonus ? `${signed(l.bonus)}${unit(l.stat)}` : '—'}</span>
        <span role="cell" class="tot__total">{rangeText(l.total[0], l.total[1])}{unit(l.stat)}</span>
      </div>
    {/each}
  </div>
{/if}

<style>
  .tot {
    container-type: inline-size;
    overflow: hidden;
    border-radius: var(--radius-m);
    background: rgb(0 0 0 / 28%);
  }
  .tot__row {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) 1fr 0.7fr 1fr;
    gap: 8px;
    align-items: center;
    padding: 5px 12px;
    font-size: 0.95rem;
  }
  .tot__row:nth-child(even) {
    background: rgb(255 255 255 / 3%);
  }
  .tot__row--head {
    padding-block: 8px;
    background: rgb(0 0 0 / 30%) !important;
    color: var(--gold-hi);
    font-family: var(--font-ui);
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
  .tot__stat {
    display: flex;
    gap: 7px;
    align-items: center;
  }
  .tot__muted {
    color: var(--ink-soft);
  }
  .tot__bonus {
    color: var(--accent-hi);
    font-family: var(--font-ui);
    font-weight: 700;
  }
  .tot__total {
    font-family: var(--font-ui);
    font-weight: 800;
  }
  .tot--compact .tot__row {
    padding-block: 3px;
    font-size: 0.88rem;
  }
  .tot__empty {
    margin: 0;
    color: var(--ink-faint);
  }
  @container (max-width: 510px) {
    .tot__row, .tot--compact .tot__row {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 4px;
      padding: 8px 6px;
      font-size: .84rem;
      text-align: center;
    }
    .tot__stat { grid-column: 1 / -1; justify-content: center; font-weight: 600; }
    .tot__row--head > :first-child { position: absolute; clip-path: inset(50%); }
    .tot__row--head, .tot--compact .tot__row--head { font-size: .7rem; letter-spacing: .03em; }
    .tot__row > span { overflow-wrap: anywhere; }
  }
</style>
