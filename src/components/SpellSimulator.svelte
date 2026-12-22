<script lang="ts">
  import type { SimulatorLabels } from '../i18n/simulator';
  import type { SpellCardData } from '../lib/spellView';
  import { elements, elementRanking, projectHits, type Character, type DamageRules } from '../lib/spellDamage';
  import SpellInputs from './SpellInputs.svelte';
  import SpellIcon from './SpellIcon.svelte';
  import { detailElement } from '../lib/spellPreview';

  let { spells, labels: l, rules, selected, rank = 1, detail = false, changed = false }: {
    spells: SpellCardData[];
    labels: SimulatorLabels;
    rules: DamageRules;
    selected?: Pick<SpellCardData, 'home' | 'className'>;
    rank?: number;
    detail?: boolean;
    changed?: boolean;
  } = $props();

  let testing = $state(true);
  let character = $state<Character>({
    level: 80, stats: { earth: 40, fire: 180, water: 80, air: 120 },
    bonus: 0, bonuses: { earth: 0, fire: 0, water: 0, air: 0 },
  });
  const tie = $derived.by(() => {
    if (!testing) return '';
    const { stats } = character;
    const [first, second, third] = elementRanking(stats, selected?.home ?? 'earth');
    if (stats[first!] !== stats[second!] && stats[second!] !== stats[third!]) return '';
    if (!selected) return l.tie;
    const home = selected.home;
    const rest = elements.filter((e) => e !== home).map((e) => l.elements[e]);
    return l.tieClass.replace('{class}', selected.className).replace('{element}', l.elements[home])
      .replace('{order}', new Intl.ListFormat(l.lang).format(rest));
  });
  const hasDamage = $derived(spells.some((s) => s.hits.length > 0));
  const showNoteFirst = $derived(spells.length > 4);
  $effect(() => {
    if (detail && selected) {
      detailElement.set(testing ? elementRanking(character.stats, selected.home)[0] : undefined);
    }
  });
</script>

{#snippet columns()}
  <span>{l.element}</span><span>{l.base}</span>
  {#if testing}<span class="projection">{l.projected}</span>{/if}
{/snippet}

{#snippet note()}
  {#if tie}<p class="note tie">{tie}</p>{/if}
  <p class="note">{testing ? l.note : l.baseNote}</p>
{/snippet}

<div class="simulator" class:detail class:general={!testing}>
  <div hidden={!hasDamage}>
    {#if !detail}
      <div class="title">
        <img src="/game/ui/title-flourish-left.webp" alt="" width="192" height="80" />
        <h2>{l.title}</h2>
        <img src="/game/ui/title-flourish-right.webp" alt="" width="192" height="80" />
      </div>
    {/if}
    <p class="intro">{l.intro}</p>
    <SpellInputs labels={l} levelCap={rules.levelCap} className={selected?.className} bind:character bind:testing />
    {#if showNoteFirst}{@render note()}{/if}
  </div>
  <div class="table" aria-live={detail ? 'polite' : 'off'}>
    <div class="head">
      <strong>{selected?.className ?? l.cols.name} · {l.rank} {rank}</strong>
      {#if hasDamage}<div class="columns">{@render columns()}</div>{:else}<span>{l.effects}</span>{/if}
    </div>
    {#each spells as s (s.id)}
      {@const projection = projectHits(s.hits, s.home, character, rules)}
      {@const total = projection.total}
      <svelte:element this={detail ? 'div' : 'a'} class="row" href={detail ? undefined : s.href}>
        <div class="info">
          <SpellIcon id={s.id} frame={s.frame} element={testing ? projection.rows[0]?.element : undefined} size={72} />
          <div>
            <strong>{s.name}</strong>
            <small>{!selected ? s.className + ' · ' : ''}{l.cols.level} {s.level} · {s.ap} {l.cols.ap} · {l.frames[s.frame]}</small>
            {#if !detail}
              <small>{l.cols.range} {s.range} · {l.cols.cooldown} {s.cooldown || '—'}</small>
              {#if s.hits.length && s.effects.length}<small>{s.effects.join(' · ')}</small>{/if}
            {/if}
            {#if hasDamage && testing && character.level < s.level}<small class="locked">{l.locked}</small>{/if}
          </div>
        </div>
        {#if s.hits.length}
          <div class="hits" class:changed>
            <div class="columns mobile">{@render columns()}</div>
            {#each projection.rows as hit}
              <div class="columns hit">
                <span class="element">
                  {#if testing}
                    <img alt="" src="/game/elements/{hit.element}.webp" width="23" height="23" />
                    <span style:color="var(--stat-{hit.element})">{l.elements[hit.element]}</span>
                  {:else}
                    {hit.slot ? l.secondary : l.primary}
                  {/if}
                  {#if hit.kind !== 'damage'}
                    <small>{l[hit.kind]}{hit.turns ? ' × ' + hit.turns : ''}</small>
                  {/if}
                </span>
                <span class="base">{hit.min}–{hit.max}</span>
                {#if testing}<span class="projection">{hit.low}–{hit.high}</span>{/if}
              </div>
            {/each}
            {#if total}
              <div class="columns hit total">
                <span class="element">{l.total}</span>
                <span class="base">{total.min}–{total.max}</span>
                {#if testing}<span class="projection">{total.low}–{total.high}</span>{/if}
              </div>
            {/if}
          </div>
        {:else}
          <span class="effects">{s.effects.join(' · ')}</span>
        {/if}
      </svelte:element>
    {/each}
  </div>
  {#if hasDamage && !showNoteFirst}{@render note()}{/if}
</div>

<style>
  .simulator {
    --stat-earth: #eab080;
    --stat-fire: #ff8a62;
    --stat-water: #65caff;
    --stat-air: #a4df68;
    --muted: #cfc5b2;
    --line: #585245;
    container-type: inline-size;
    color: #f7eedb;
    font-size: 15px;
    word-spacing: normal;
  }
  .title img { width: 11%; max-width: 94px; }
  h2 { font-size: clamp(21px, 3.7vw, 32px); line-height: 1.2; word-spacing: normal; }
  .intro { color: #d3c9b6; max-width: 690px; text-align: center; margin: 13px auto 18px; text-wrap: pretty; }
  .table {
    background: linear-gradient(175deg, #39372f, #292720);
    border: 2px solid var(--frame);
    border-radius: var(--radius-l);
    box-shadow: 0 10px 24px #0005;
    overflow: hidden;
  }
  .head, .row { display: grid; align-items: center; grid-template-columns: 41% 59%; padding: 17px 21px; }
  .head { background: #211f1b; padding-block: 12px; font-weight: 600; color: #e5d8bc; font-size: 14px; }
  .head strong { color: var(--gold-hi); font-size: 16px; }
  .row { min-height: 110px; color: inherit; text-decoration: none; }
  .row + .row { border-top: 1px solid var(--line); }
  a.row:hover, a.row:focus-visible { background: var(--row-hover); outline-offset: -3px; }
  a.row:hover strong { color: var(--gold-hi); }
  .info { display: flex; align-items: center; gap: 14px; padding-right: 10px; }
  .info strong { display: block; font-size: 18px; line-height: 1.32; margin-bottom: 3px; }
  small, .effects { color: var(--muted); display: block; font-size: 13px; }
  .effects { font-size: 14px; }
  .locked { color: var(--gold-hi); }
  .columns { display: grid; align-items: center; grid-template-columns: 31% 31% 38%; text-align: center; }
  .columns > :first-child { text-align: left; }
  .mobile { display: none; }
  .hit { font-size: 17px; font-weight: 600; line-height: 1.9; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .hit:has(small) { padding-block: 4px; }
  .element { display: flex; flex-wrap: wrap; align-items: center; gap: 0 8px; font-size: 14px; line-height: 1.4; }
  .element img { width: 23px; height: 23px; }
  .element small { width: 100%; font-weight: 400; font-size: 12px; }
  .projection { color: #bbdf52; }
  .hit .projection { font-weight: 700; font-size: 19px; line-height: 1.6; }
  .changed .base { color: var(--accent-hi); }
  .total { margin-top: 6px; padding-top: 5px; border-top: 1px solid var(--line); }
  .general .columns { grid-template-columns: 60% 40%; }
  .note { font-size: 13px; max-width: 715px; text-align: center; color: var(--muted); margin: 15px auto 0; text-wrap: pretty; }
  .note + .table { margin-top: 15px; }
  .tie { color: var(--gold-hi); }
  .detail { margin: 16px 0; }
  @container (max-width: 780px) {
    .info strong { font-size: 16px; }
    .info { gap: 10px; }
    .head, .row { padding-inline: 14px; }
    .info :global(.spell-frame) { width: 58px; height: 58px; }
    .head { font-size: 13px; }
  }
  @container (max-width: 650px) {
    .title img { display: none; }
    .intro { font-size: 14px; margin: 11px auto 16px; }
    .head, .row { display: block; }
    .head { padding-block: 9px; }
    .head .columns, .head > span { display: none; }
    .head strong { font-size: 15px; }
    .info { gap: 12px; margin-bottom: 12px; padding: 0; }
    .mobile { display: grid; color: var(--muted); font-weight: 600; font-size: 12px; line-height: 1.3; margin-bottom: 5px; }
    .columns { grid-template-columns: 31% 29% 40%; }
    .hit { font-size: 15px; }
    .hit .projection { font-size: 17px; }
    .element { font-size: 13px; column-gap: 5px; }
    .element img { width: 20px; height: 20px; }
    .total { margin-top: 4px; padding-top: 4px; }
    .info :global(.spell-frame) { width: 53px; height: 53px; }
    .note, small { font-size: 12px; }
    .row { padding-block: 13px; }
  }
  @container (max-width: 350px) {
    .head, .row { padding-inline: 10px; }
    .mobile { font-size: 11px; }
    .hit, .hit .projection { font-size: 14px; }
    .element { font-size: 12px; }
    .element img { width: 17px; height: 17px; }
  }
</style>
