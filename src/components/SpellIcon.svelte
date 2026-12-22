<script module lang="ts">
  import { detailElement } from '../lib/spellPreview';
  import type { Element, Frame } from '../i18n/ui';

  const colors = {
    earth: 'brown', fire: 'red', water: 'blue', air: 'green',
    heal: 'pink', support: 'gold', summon: 'purple',
  };
  const tints = { earth: '#9a6a34', fire: '#d83a2a', water: '#2f86e0', air: '#4fb06a' };
</script>

<script lang="ts">
  let { id, frame, element, size = 64, detail = false }: {
    id: string; frame: Frame; element?: Element; size?: number; detail?: boolean;
  } = $props();
  const damage = $derived(frame === 'damage' || frame === 'mixed');
  const active = $derived(detail ? $detailElement : element);
  const color = $derived(frame === 'damage' || frame === 'mixed' ? colors[active ?? 'water'] : colors[frame]);
  const art = $derived(`/game/spells/${id}.webp`);
</script>

<span
  class="spell-frame"
  class:neutral={damage && !active}
  class:tinted={damage && !!active}
  style:--size="{size}px"
  style:--tone={active && tints[active]}
  style:--art="url({art})"
  aria-hidden="true"
>
  <img class="spell-frame__img" src="/game/frames/{color}.webp" alt="" width="128" height="128" loading="lazy" />
  <img class="spell-frame__art" src={art} alt="" width="128" height="128" loading="lazy" />
</span>

<style>
  .neutral { filter: grayscale(1); }
  .tinted { isolation: isolate; }
  .tinted::after {
    content: '';
    position: absolute;
    inset: 13% 14% 15%;
    mask: var(--art) center / contain no-repeat;
    background: var(--tone);
    mix-blend-mode: color;
  }
</style>
