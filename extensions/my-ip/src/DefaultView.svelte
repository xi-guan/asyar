<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import {
    ActionContext,
    ClipboardItemType,
    type IActionService,
    type IClipboardHistoryService,
    type IFeedbackService,
    type INetworkService,
    type IShellService,
  } from 'asyar-sdk/contracts';
  import { onKey, type ExtensionContext, type ViewKeyEvent } from 'asyar-sdk/view';
  import manifest from '../manifest.json';
  import { fetchPublicIP, parseIfconfig } from './addresses';

  interface Row {
    title: string;
    detail: string;
    icon: string;
    address: string | null;
  }

  const SOURCES = ['https://api.ipify.org', 'https://ipv4.icanhazip.com'];
  const COPY_ACTION = `${manifest.id}:copy`;
  const REFRESH_ACTION = `${manifest.id}:refresh`;
  const LOCAL: Row = { title: 'Local IP', icon: 'server', detail: 'Loading…', address: null };
  const PUBLIC: Row = { title: 'Public IP', icon: 'globe', detail: 'Loading…', address: null };

  let { context }: { context: ExtensionContext } = $props();
  const { actions, clipboard, feedback, network, shell } = untrack(() => ({
    actions: context.getService<IActionService>('actions'),
    clipboard: context.getService<IClipboardHistoryService>('clipboard'),
    feedback: context.getService<IFeedbackService>('feedback'),
    network: context.getService<INetworkService>('network'),
    shell: context.getService<IShellService>('shell'),
  }));

  let localRows = $state<Row[]>([LOCAL]);
  let publicRow = $state<Row>(PUBLIC);
  let selectedIndex = $state(0);
  const rows = $derived([...localRows, publicRow]);

  function readIfconfig(): Promise<string> {
    return new Promise((resolve, reject) => {
      const lines: string[] = [];
      const handle = shell.spawn({ program: '/sbin/ifconfig' });
      handle.onChunk(({ stream, data }) => {
        if (stream === 'stdout') lines.push(data);
      });
      handle.onDone(() => resolve(lines.join('\n')));
      handle.onError((error) => reject(new Error(error.message)));
    });
  }

  async function loadLocal() {
    try {
      const found = parseIfconfig(await readIfconfig());
      localRows = found.length
        ? found.map(({ address, interfaceName }) => ({ ...LOCAL, address, detail: interfaceName }))
        : [{ ...LOCAL, detail: 'Not connected' }];
    } catch (error) {
      localRows = [{ ...LOCAL, detail: error instanceof Error ? error.message : String(error) }];
    }
  }

  async function loadPublic() {
    publicRow = PUBLIC;
    try {
      const address = await fetchPublicIP(SOURCES, (url) => network.fetch(url, { timeout: 5000 }));
      publicRow = { ...PUBLIC, address, detail: '' };
    } catch {
      publicRow = { ...PUBLIC, detail: 'Not available' };
    }
  }

  function refresh() {
    void loadLocal();
    void loadPublic();
  }

  async function copy(row: Row | undefined) {
    if (!row?.address) return;
    try {
      await clipboard.writeToClipboard({
        id: `ip-${Date.now()}`,
        type: ClipboardItemType.Text,
        content: row.address,
        createdAt: Date.now(),
        favorite: false,
      });
      await feedback.showHUD(`Copied ${row.address}`);
      context.hideLauncher();
    } catch {
      await feedback.showHUD('Copy failed');
    }
  }

  function handleKey(event: ViewKeyEvent): boolean {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (step) selectedIndex = (selectedIndex + step + rows.length) % rows.length;
    else if (event.key === 'Enter') void copy(rows[selectedIndex]);
    else return false;
    return true;
  }

  function handleWindowKeydown(event: KeyboardEvent) {
    if (!handleKey(event)) return;
    event.preventDefault();
    event.stopPropagation();
  }

  onMount(() => {
    refresh();
    actions.registerAction({
      id: COPY_ACTION,
      title: 'Copy IP Address',
      icon: 'icon:copy',
      shortcut: 'Enter',
      primary: true,
      extensionId: manifest.id,
      context: ActionContext.EXTENSION_VIEW,
      execute: () => copy(rows[selectedIndex]),
    });
    actions.registerAction({
      id: REFRESH_ACTION,
      title: 'Refresh',
      icon: 'icon:refresh',
      shortcut: 'Mod+R',
      extensionId: manifest.id,
      context: ActionContext.EXTENSION_VIEW,
      execute: refresh,
    });
    const stopKey = onKey(handleKey);
    return () => {
      stopKey();
      actions.unregisterAction(COPY_ACTION);
      actions.unregisterAction(REFRESH_ACTION);
    };
  });
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="list">
  {#each rows as row, index (index)}
    <button
      type="button"
      class="row"
      class:selected={index === selectedIndex}
      onclick={() => (selectedIndex = index)}
      ondblclick={() => void copy(row)}
    >
      <span class="icon"><asyar-icon name={row.icon} size="14"></asyar-icon></span>
      <span class="title">{row.title}</span>
      <span class="detail">{row.detail}</span>
      <span class="trailing">{row.address ?? ''}</span>
    </button>
  {/each}
</div>
