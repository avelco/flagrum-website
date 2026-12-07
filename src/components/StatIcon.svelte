<script lang="ts">
  import { statSymbol } from '../lib/gearFormat';

  let { stat, size = 18 }: { stat: string; size?: number } = $props();
  const symbol = $derived(statSymbol(stat));
</script>

<!-- Decorative: the name is in the text next to it. Without a symbol, an empty slot keeps the lines aligned. -->
<span class="stat-icon" style:width="{size}px" style:height="{size}px" aria-hidden="true">
  {#if symbol?.kind === 'glyph'}
    <img src="/game/elements/{symbol.element}.webp" alt="" width={size} height={size} />
    {#if symbol.resistance}
      <img class="stat-icon__badge" src="/game/stats/shield.webp" alt="" width={Math.round(size * 0.6)} height={Math.round(size * 0.6)} />
    {/if}
  {:else if symbol?.kind === 'icon'}
    <img src="/game/stats/{symbol.name}.webp" alt="" width={size} height={size} />
  {/if}
</span>

<style>
  .stat-icon {
    position: relative;
    display: inline-grid;
    flex: none;
    place-items: center;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .stat-icon__badge {
    position: absolute;
    right: -3px;
    bottom: -3px;
    width: 60%;
    height: 60%;
    filter: drop-shadow(0 0 1px rgb(0 0 0 / 90%));
  }
</style>
