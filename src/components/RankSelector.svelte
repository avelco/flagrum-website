<script lang="ts">
  import SpellSimulator from './SpellSimulator.svelte';
  import type { SimulatorLabels } from '../i18n/simulator';
  import type { DamageRules } from '../lib/spellDamage';
  import type { RankView, SpellCardData } from '../lib/spellView';

  interface Labels {
    rank: string;
    legend: string;
    simulator: SimulatorLabels;
    critical: string;
    otherEffects: string;
    critBase: string;
    rangeDiagram: string;
    areaDiagram: string;
    self: string;
    locked: string;
    lockedTip: string;
  }
  let { ranks, labels, card, rules }: {
    ranks: RankView[]; labels: Labels; card: SpellCardData; rules: DamageRules;
  } = $props();

  let current = $state(1);
  const view = $derived(ranks[current - 1] ?? ranks[0]!);
</script>

{#snippet diagram(d: RankView['rangeDiagram'], title: string)}
  <figure class="diagram">
    <div
      class="diagram__grid"
      style="grid-template-columns: repeat({d.radius * 2 + 1}, 1fr); --side: {d.radius * 2 + 1}"
      aria-hidden="true"
    >
      {#each d.cells as cell}
        <span class="diagram__cell diagram__cell--{cell}"></span>
      {/each}
    </div>
    <figcaption>{title}</figcaption>
  </figure>
{/snippet}

<div class="ranks">
  {#if ranks.length > 1}
    <div class="ranks__tabs" role="group" aria-label={labels.rank}>
      {#each ranks as r}
        <button
          type="button"
          class:locked={r.locked}
          title={r.locked ? labels.lockedTip : undefined}
          aria-pressed={current === r.rank}
          onclick={() => (current = r.rank)}
        >
          {r.rank}
          {#if r.locked}
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
          {/if}
        </button>
      {/each}
    </div>
  {/if}

  {#if view.locked}
    <p class="ranks__cost ranks__cost--locked">{labels.locked}</p>
  {:else if view.costText}
    <p class="ranks__cost">{view.costText}</p>
  {/if}

  <div aria-live="polite">
    <dl class="ranks__stats">
      {#each view.stats as s}
        <div class:changed={s.changed}>
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      {/each}
    </dl>

    {#if view.critical.length}
      <p class="ranks__crit">{labels.critBase}</p>
    {/if}

    {#if view.hits.length}
      <SpellSimulator
        spells={[{ ...card, hits: view.hits, ap: view.ap }]}
        selected={card}
        labels={labels.simulator}
        {rules}
        rank={view.rank}
        changed={view.damageChanged}
        detail
      />
    {/if}
    {#if view.others.length}
      <h3>{labels.otherEffects}</h3>
      <ul class="effects-list">
        {#each view.others as e}
          <li class:changed={e.changed}>{e.text}</li>
        {/each}
      </ul>
    {/if}

    {#if view.critical.length}
      <h3>{labels.critical}</h3>
      <ul class="effects-list">
        {#each view.critical as e}
          <li class:changed={e.changed}>{e.text}</li>
        {/each}
      </ul>
    {/if}

    <div class="diagrams">
      {@render diagram(view.rangeDiagram, view.self ? labels.self : labels.rangeDiagram)}
      {#if view.areaDiagram}
        {@render diagram(view.areaDiagram, labels.areaDiagram)}
      {/if}
    </div>
    {#if view.notes.length}
      <p class="ranks__notes">{view.notes.join(' · ')}</p>
    {/if}
    {#if current > 1}
      <p class="ranks__legend"><span class="dot"></span> {labels.legend}</p>
    {/if}
  </div>
</div>

<style>
  .ranks__tabs {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 46px));
    gap: clamp(4px, 1.2vw, 8px);
    padding-inline-end: 4px;
    margin-bottom: 16px;
  }
  .ranks__tabs button {
    position: relative;
    width: 100%;
    padding: 0;
    aspect-ratio: 1;
    border: 2px solid var(--row-edge);
    border-radius: 50%;
    background: var(--row);
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-size: 1.2rem;
    font-weight: 800;
    cursor: pointer;
  }
  .ranks__tabs button:hover {
    background: var(--row-hover);
  }
  .ranks__tabs button[aria-pressed='true'] {
    border-color: var(--gold);
    background: linear-gradient(180deg, var(--gold-hi), var(--gold));
    color: #2a1d02;
  }
  .ranks__tabs button.locked {
    color: var(--ink-faint);
  }
  .locked svg {
    position: absolute;
    width: 18px;
    bottom: -4px;
    right: -4px;
    padding: 1px;
    background: var(--bar);
    border-radius: 50%;
    stroke: var(--gold-hi);
    stroke-width: 2;
    fill: none;
  }
  .ranks__cost {
    margin: 0 0 10px;
    color: var(--gold-hi);
    font-size: 0.95rem;
  }
  .ranks__cost--locked {
    color: var(--ink-soft);
  }
  .ranks__stats {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 26px;
    margin: 0 0 16px;
    padding: 12px 16px;
    border-radius: var(--radius-m);
    background: rgb(0 0 0 / 35%);
  }
  .ranks__stats div {
    display: flex;
    flex-direction: column;
  }
  dt {
    color: var(--ink-faint);
    font-family: var(--font-ui);
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.07em;
    text-transform: uppercase;
  }
  dd {
    margin: 0;
    font-family: var(--font-ui);
    font-size: 1.4rem;
    font-weight: 800;
  }
  h3 {
    margin: 0 0 4px;
    color: var(--gold-hi);
    font-size: 1rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .changed dd,
  .effects-list li.changed {
    color: var(--accent-hi);
  }
  .effects-list li.changed::before {
    background: var(--accent-hi);
  }
  .ranks__crit {
    margin: 0 0 8px;
    color: var(--ink-soft);
    font-size: 0.95rem;
  }
  /* Range / area diagrams, drawn as in the game (theme.css .fr-diagram*): a rotated grid. */
  .diagrams {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 16px;
    margin-top: 12px;
  }
  .diagram {
    display: grid;
    justify-items: center;
    gap: 6px;
    margin: 0;
  }
  .diagram__grid {
    --cell: clamp(10px, calc(160px / var(--side)), 20px);
    display: grid;
    gap: 2px;
    width: calc(var(--side) * (var(--cell) + 2px));
    margin: calc(var(--side) * (var(--cell) + 2px) * 0.13);
    transform: rotate(45deg) scale(0.86);
  }
  .diagram__cell {
    aspect-ratio: 1;
    border-radius: 2px;
    background: rgb(255 255 255 / 7%);
  }
  .diagram__cell--reach {
    background: #5a8fd0;
    box-shadow: inset 0 0 0 1px #2f5b92;
  }
  .diagram__cell--area {
    background: #d6f24a;
    box-shadow: inset 0 0 0 1px #6e9a15;
  }
  .diagram__cell--caster {
    background: #5daa45;
    box-shadow: inset 0 0 0 1px #357a22;
  }
  .diagram__cell--center {
    background: #9fcc2a;
    box-shadow: inset 0 0 0 1px #6e9a15;
  }
  .diagram figcaption {
    color: var(--ink-soft);
    font-family: var(--font-ui);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .ranks__notes {
    margin: 12px 0 0;
    color: var(--ink-soft);
  }
  .ranks__legend {
    display: flex;
    gap: 8px;
    align-items: center;
    margin: 10px 0 0;
    color: var(--ink-faint);
    font-size: 0.95rem;
  }
  .dot {
    width: 9px;
    height: 9px;
    background: var(--accent-hi);
    transform: rotate(45deg);
  }
</style>
