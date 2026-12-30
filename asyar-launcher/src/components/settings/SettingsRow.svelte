<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    label,
    description = '',
    keepDescription = false,
    children,
    below,
  }: {
    label: string;
    description?: string;
    /** For status, warnings and values the user must see without pointing at the row. */
    keepDescription?: boolean;
    children?: Snippet;
    /** Full-width content under the label, inside the row's divider. */
    below?: Snippet;
  } = $props();
</script>

<div class="settings-row" class:has-below={below} class:keep-description={keepDescription}>
  <div class="settings-row-text">
    <div class="settings-row-label">{label}</div>
    {#if description}
      <div class="settings-row-description">{description}</div>
    {/if}
  </div>
  {#if children}
    <div class="settings-row-control">
      {@render children()}
    </div>
  {/if}
  {#if below}
    <div class="settings-row-below">
      {@render below()}
    </div>
  {/if}
</div>

<style>
  .settings-row {
    display: flex;
    align-items: center;
    gap: var(--space-7);
    padding: var(--space-0-5) var(--space-4);
    border-radius: var(--radius-md);
  }

  .settings-row:hover,
  .settings-row:focus-within {
    background: color-mix(in srgb, var(--text-primary) 5%, transparent);
  }

  .settings-row.has-below {
    flex-wrap: wrap;
    row-gap: var(--space-2);
    padding-bottom: var(--space-4);
  }

  .settings-row-below {
    flex-basis: 100%;
    min-width: 0;
  }

  /* the description always holds its space, so revealing it moves nothing. */
  .settings-row-text {
    flex: 1;
    min-width: 0;
    min-height: calc(var(--size-xl) + var(--space-1));
    display: flex;
    align-items: center;
    gap: var(--space-5);
  }

  .keep-description .settings-row-text {
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 0;
  }

  .settings-row-label {
    font-size: var(--font-size-md);
    line-height: 1.35;
    color: var(--text-primary);
  }

  .settings-row-description {
    flex: 1;
    min-width: 0;
    opacity: 0;
    font-size: var(--font-size-xs);
    color: var(--text-secondary);
    line-height: 1.4;
  }

  .keep-description .settings-row-description {
    flex: none;
  }

  .settings-row:hover .settings-row-description,
  .settings-row:focus-within .settings-row-description,
  .keep-description .settings-row-description {
    opacity: 1;
  }

  @media (hover: none) {
    .settings-row-description {
      opacity: 1;
    }
  }

  .settings-row-control {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .settings-row-control :global(.btn:not(.btn-primary, .btn-danger, .btn-success, :hover)) {
    background-color: var(--bg-tertiary);
  }

  .settings-row-control :global(.select-el) {
    padding-inline-end: var(--space-8);
    background-color: var(--bg-tertiary);
  }
</style>
