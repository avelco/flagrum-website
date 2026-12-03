<script lang="ts">
  // Spell icon in its coloured frame (same composition as the game HUD).
  const COLOR: Record<string, string> = {
    earth: 'brown',
    fire: 'red',
    water: 'blue',
    air: 'green',
    heal: 'pink',
    support: 'gold',
    summon: 'purple',
  };
  let { id, frame, size = 64 }: { id: string; frame: string; size?: number } = $props();
</script>

<span class="spell-frame" style:--size="{size}px" aria-hidden="true">
  <img class="spell-frame__img" src="/game/frames/{COLOR[frame] ?? 'gold'}.webp" alt="" width="128" height="128" loading="lazy" />
  <img class="spell-frame__art" src="/game/spells/{id}.webp" alt="" width="128" height="128" loading="lazy" />
</span>
