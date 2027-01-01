import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('copied links stay offline', () => {
  it('does not ask for network access', () => {
    expect(JSON.parse(read('../manifest.json')).permissions).not.toContain('network');
  });

  it('never fetches a page for a copied link', () => {
    expect(read('./views/DefaultView.svelte')).not.toContain('createFromUrl');
  });
});
