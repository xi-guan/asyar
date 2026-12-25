import { ExtensionContext as WorkerExtensionContext, extensionBridge } from 'asyar-sdk/worker';
import type { Extension } from 'asyar-sdk/contracts';
import manifest from '../manifest.json';

const context = new WorkerExtensionContext();
context.setExtensionId(manifest.id);

const extension: Extension = {
  initialize: async () => {},
  activate: async () => {},
  deactivate: async () => {},
  executeCommand: async () => undefined,
  search: async () => [],
};

extensionBridge.registerManifest(
  manifest as unknown as Parameters<typeof extensionBridge.registerManifest>[0],
);
extensionBridge.registerExtensionImplementation(manifest.id, extension);
