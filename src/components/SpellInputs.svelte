<script lang="ts">
  import { onMount } from 'svelte';
  import type { SimulatorLabels } from '../i18n/simulator';
  import type { Element } from '../i18n/ui';
  import { elements, type Character } from '../lib/spellDamage';

  let { labels: l, levelCap, className, character = $bindable(), testing = $bindable() }: {
    labels: SimulatorLabels;
    levelCap: number;
    className?: string;
    character: Character;
    testing: boolean;
  } = $props();

  const key = 'flagrum:spell-simulator';
  const active = $derived(character.bonus || elements.some((e) => character.bonuses[e]));
  function number(value: unknown, level = false) {
    const min = level ? 1 : 0;
    if (typeof value !== 'number' || !Number.isFinite(value)) return min;
    return Math.max(min, Math.min(level ? levelCap : Number.MAX_SAFE_INTEGER, Math.trunc(value)));
  }
  // Keep the same build between the list and rank pages, only for the current tab.
  onMount(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
      if (saved?.stats && saved.bonuses) {
        testing = saved.testing !== false;
        character.level = number(saved.level, true);
        character.bonus = number(saved.bonus);
        for (const el of elements) {
          character.stats[el] = number(saved.stats[el]);
          character.bonuses[el] = number(saved.bonuses[el]);
        }
      }
    } catch { /* Storage may be blocked. The simulator also works in memory. */ }
  });
  $effect(() => {
    const data = JSON.stringify({ testing, ...character });
    try { sessionStorage.setItem(key, data); } catch { /* Optional storage. */ }
  });
</script>

{#snippet field(label: string, value: number, set: (n: number) => void, el?: Element, level = false)}
  <label style:--color={el ? `var(--stat-${el})` : 'var(--gold-hi)'}>
    {label}
    <span>
      {#if el}<img src="/game/elements/{el}.webp" alt={l.elements[el]} width="31" height="31" />{/if}
      <input
        type="number" inputmode="numeric" min={level ? 1 : 0} max={level ? levelCap : undefined} step="1"
        {value}
        oninput={(event) => {
          const input = event.currentTarget;
          if (input.value === '') return;
          const n = number(input.valueAsNumber, level);
          if (n !== input.valueAsNumber) input.value = String(n);
          set(n);
        }}
        onblur={(event) => {
          const n = number(event.currentTarget.valueAsNumber, level);
          event.currentTarget.value = String(n);
          set(n);
        }}
        onkeydown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
      />
    </span>
  </label>
{/snippet}

<div class="modes" role="group" aria-label={l.title}>
  <button type="button" aria-pressed={!testing} onclick={() => testing = false}>{l.overview}</button>
  <button type="button" aria-pressed={testing} onclick={() => testing = true}>
    {className ? l.tryClass.replace('{class}', className) : l.try}
  </button>
</div>
{#if testing}
  <div class="fields">
    {@render field(l.cols.level, character.level, (v) => character.level = v, undefined, true)}
    {#each elements as el}
      {@render field(l.stats[el], character.stats[el], (v) => character.stats[el] = v, el)}
    {/each}
  </div>
  <div class="extra">
    <span class="hint">{l.hint}</span>
    <details>
      <summary>{l.bonuses}{active ? ' · ' + l.active : ''}</summary>
      <div class="fields bonuses">
        {@render field(l.general + ' (%)', character.bonus, (v) => character.bonus = v)}
        {#each elements as el}
          {@render field(l.elements[el] + ' (%)', character.bonuses[el], (v) => character.bonuses[el] = v, el)}
        {/each}
      </div>
      {l.bonusHint}
    </details>
  </div>
{/if}

<style>
  .modes {
    display: flex;
    margin: 0 auto 19px;
    border: 1px solid #665e50;
    border-radius: 10px;
    padding: 4px;
    width: fit-content;
    background: #191816;
  }
  button {
    background: transparent;
    color: #dfd5c1;
    font: 600 14px var(--font-ui);
    cursor: pointer;
    border: 0;
    border-radius: 6px;
    padding: 9px 17px;
  }
  button:hover { color: white; background: #322f28; }
  button[aria-pressed=true] { background: #add336; color: var(--ink-on-accent); }
  .fields {
    display: grid;
    grid-template-columns: .76fr repeat(4, 1fr);
    gap: 12px 16px;
  }
  label { display: flex; flex-direction: column; gap: 4px; font-weight: 600; font-size: 14px; min-width: 0; }
  label span {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 10px;
    background: #171613;
    border: 1px solid #6c6252;
    border-radius: 9px;
    box-shadow: inset 0 2px 3px #0006;
    cursor: text;
    min-width: 0;
  }
  label span:hover { border-color: #a7997e; }
  label span:focus-within { outline: 2px solid var(--color); outline-offset: 1px; }
  img { width: 31px; height: 31px; filter: drop-shadow(0 2px 1px #0009); }
  input {
    font: 600 19px/1.4 var(--font-ui);
    color: var(--color);
    background: transparent;
    border: 0;
    min-width: 0;
    width: 100%;
    text-align: center;
    height: 46px;
    padding: 0;
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
  input:focus-visible { outline: 0; }
  input::-webkit-inner-spin-button { opacity: .72; cursor: pointer; }
  .extra { margin: 10px 0 17px; position: relative; font-size: 13px; color: var(--muted); }
  .hint { position: absolute; top: 2px; left: 0; }
  summary { color: var(--gold-hi); font-weight: 600; padding: 2px 0; cursor: pointer; margin-left: auto; width: fit-content; }
  .bonuses { margin: 12px 0 8px; }
  .bonuses label { font-size: 13px; }
  .bonuses input { height: 39px; font-size: 16px; }
  .bonuses img { width: 24px; height: 24px; }
  @container (max-width: 780px) {
    .fields { column-gap: 10px; }
    label span { padding: 0 6px; gap: 5px; }
  }
  @container (max-width: 650px) {
    button { font-size: 13px; padding: 9px 11px; }
    .modes { margin-bottom: 16px; }
    .fields { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px 14px; }
    .fields label:first-child { grid-column: 1/-1; display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 14px; }
    label { font-size: 13px; gap: 2px; }
    label span { padding-inline: 10px; gap: 7px; }
    input { height: 42px; }
    .extra { font-size: 12px; margin: 9px 0 14px; }
    .hint { position: static; display: block; }
    summary { margin: 4px 0 0; padding-block: 3px; }
  }
  @container (max-width: 350px) {
    button { font-size: 12px; padding-inline: 8px; }
    .fields { column-gap: 10px; }
    label span { padding-inline: 6px; gap: 4px; }
    img { width: 24px; height: 24px; }
    input { font-size: 16px; }
  }
</style>
