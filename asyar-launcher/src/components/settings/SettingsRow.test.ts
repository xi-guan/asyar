// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SettingsRow from './SettingsRow.svelte';

describe('SettingsRow description', () => {
  it('stays in the DOM for screen readers while it is collapsed', () => {
    const { container } = render(SettingsRow, { label: 'Display', description: 'Which screen.' });
    expect(screen.getByText('Which screen.')).toBeTruthy();
    expect(container.querySelector('.keep-description')).toBeNull();
  });

  it('changes only opacity on hover, so nothing moves', () => {
    const source = readFileSync(resolve(__dirname, 'SettingsRow.svelte'), 'utf8');
    const reveal = /\.settings-row:hover \.settings-row-description,[^{]*\{([^}]*)\}/.exec(source)!;
    expect(reveal[1].trim()).toBe('opacity: 1;');
  });

  it('can be pinned open for status and warnings', () => {
    const { container } = render(SettingsRow, {
      label: 'Access',
      description: 'Denied.',
      keepDescription: true,
    });
    expect(container.querySelector('.keep-description')).toBeTruthy();
  });
});

describe('settings page text contrast', () => {
  const css = readFileSync(resolve(__dirname, '../../resources/styles/style.css'), 'utf8');
  const blocks = [...css.matchAll(/:not\(\[data-custom-theme\]\) \.settings-page \{([^}]*)\}/g)];

  const channels = (block: string, token: string) =>
    new RegExp(`${token}: rgb\\((\\d+), (\\d+), (\\d+)\\)`).exec(block)!.slice(1, 4).map(Number);
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb
      .map((c) => c / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  it('keeps every text level at 4.5:1 or better on the content pane', () => {
    expect(blocks).toHaveLength(4);
    for (const [, block] of blocks) {
      const bg = luminance(channels(block, '--bg-primary'));
      for (const token of ['--text-primary', '--text-secondary', '--text-tertiary']) {
        const text = luminance(channels(block, token));
        const ratio = (Math.max(bg, text) + 0.05) / (Math.min(bg, text) + 0.05);
        expect(ratio, token).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
