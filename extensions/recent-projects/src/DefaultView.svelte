<script lang="ts">
  import { onMount, tick, untrack } from 'svelte';
  import {
    ActionContext,
    environment,
    type IActionService,
    type IFeedbackService,
    type IFilesService,
    type IOpenerService,
  } from 'asyar-sdk/contracts';
  import { onKey, onSearch, type ExtensionContext, type ViewKeyEvent } from 'asyar-sdk/view';
  import manifest from '../manifest.json';
  import { filterProjects, loadRecentProjects, shortPath, type Project } from './projects';

  const OPEN_ACTION = `${manifest.id}:open`;

  let { context }: { context: ExtensionContext } = $props();
  const { actions, feedback, files, opener } = untrack(() => ({
    actions: context.getService<IActionService>('actions'),
    feedback: context.getService<IFeedbackService>('feedback'),
    files: context.getService<IFilesService>('files'),
    opener: context.getService<IOpenerService>('opener'),
  }));

  let projects = $state<Project[]>([]);
  let query = $state('');
  let selectedIndex = $state(0);
  let message = $state('');
  let listEl = $state<HTMLDivElement | null>(null);
  const visible = $derived(filterProjects(projects, query));

  async function load() {
    try {
      projects = await loadRecentProjects(
        () => environment.getPaths(),
        (path) => files.read(path),
      );
      message = 'No matching projects';
    } catch (error) {
      message = `Could not read OpenIDEA projects: ${error instanceof Error ? error.message : error}`;
    }
  }

  async function open(project: Project | undefined) {
    if (!project) return;
    try {
      await opener.openPath(project.path, { with: 'OpenIDEA' });
      context.hideLauncher();
    } catch {
      await feedback.showHUD(`Could not open ${project.name}`);
    }
  }

  async function move(step: number) {
    if (!visible.length) return;
    selectedIndex = (selectedIndex + step + visible.length) % visible.length;
    await tick();
    listEl?.querySelector('.selected')?.scrollIntoView({ block: 'nearest' });
  }

  function handleKey(event: ViewKeyEvent): boolean {
    if (event.key === 'ArrowDown') void move(1);
    else if (event.key === 'ArrowUp') void move(-1);
    else if (event.key === 'Enter') void open(visible[selectedIndex]);
    else return false;
    return true;
  }

  function handleWindowKeydown(event: KeyboardEvent) {
    if (!handleKey(event)) return;
    event.preventDefault();
    event.stopPropagation();
  }

  onMount(() => {
    void load();
    actions.registerAction({
      id: OPEN_ACTION,
      title: 'Open in OpenIDEA',
      icon: 'icon:folder',
      shortcut: 'Enter',
      primary: true,
      extensionId: manifest.id,
      context: ActionContext.EXTENSION_VIEW,
      execute: () => open(visible[selectedIndex]),
    });
    const stopKey = onKey(handleKey);
    const stopSearch = onSearch((next) => {
      query = next;
      selectedIndex = 0;
      listEl?.scrollTo({ top: 0 });
    });
    return () => {
      stopKey();
      stopSearch();
      actions.unregisterAction(OPEN_ACTION);
    };
  });
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="list" bind:this={listEl}>
  {#each visible as project, index (project.path)}
    <button
      type="button"
      class="row"
      class:selected={index === selectedIndex}
      onclick={() => (selectedIndex = index)}
      ondblclick={() => void open(project)}
    >
      <img class="icon" src="./assets/icon.png" alt="" />
      <span class="title">{project.name}</span>
      <span class="detail">{shortPath(project.path)}</span>
      <span class="trailing">{project.branch ?? ''}</span>
    </button>
  {:else}
    <div class="message">{message}</div>
  {/each}
</div>
