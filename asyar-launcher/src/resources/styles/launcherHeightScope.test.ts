import { readFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { describe, expect, it } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
const STYLE = readFileSync(resolve(here, 'style.css'), 'utf8');
const LAUNCHER_PAGE = readFileSync(resolve(here, '../../routes/+page.svelte'), 'utf8');

function selectorsWithFixedLauncherHeight(css: string): string[] {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, , body]) => /height:\s*480px/.test(body))
    .flatMap(([, selector]) => selector.replace(/\/\*[\s\S]*?\*\//g, '').split(','))
    .map((s) => s.trim())
    .filter((s) => s.startsWith('html'));
}

describe('macOS fixed launcher height', () => {
  it('freezes the height chain only in the launcher window', () => {
    const selectors = selectorsWithFixedLauncherHeight(STYLE);
    expect(selectors.length).toBeGreaterThan(0);
    for (const selector of selectors) {
      expect(selector).toContain("[data-window='launcher']");
    }
  });

  it('the launcher page marks its own window', () => {
    expect(LAUNCHER_PAGE).toContain("document.documentElement.dataset.window = 'launcher';");
  });
});
