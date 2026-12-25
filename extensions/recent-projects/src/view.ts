import 'asyar-sdk/tokens.css';
import './list.css';
import { mount } from 'svelte';
import { ExtensionContext } from 'asyar-sdk/view';
import manifest from '../manifest.json';
import DefaultView from './DefaultView.svelte';

const context = new ExtensionContext();
context.setExtensionId(manifest.id);

window.parent.postMessage(
  { type: 'asyar:extension:loaded', extensionId: manifest.id, role: 'view' },
  '*',
);

mount(DefaultView, { target: document.getElementById('app')!, props: { context } });
