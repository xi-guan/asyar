<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();
</script>

<div class="settings-card">
  {@render children()}
</div>

<style>
  .settings-card {
    min-width: 0;
  }
</style>
