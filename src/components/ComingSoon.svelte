<script lang="ts">
  let { label }: { label: string } = $props();
</script>

<span class="coming-soon">
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 6.5V12l3.5 2" />
  </svg>
  {label}
</span>

<style>
  .coming-soon {
    display: inline-flex;
    align-items: center;
    margin-block: auto;
    gap: 0.4em;
    color: var(--gold-hi);
    font-size: 0.9rem;
    font-weight: 600;
  }
  svg {
    width: 1.15em;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
