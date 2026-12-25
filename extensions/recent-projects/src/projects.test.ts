import { describe, expect, it } from 'vitest';
import { filterProjects, loadRecentProjects, parseRecentProjects, shortPath } from './projects';

const json = JSON.stringify([
  { path: '/Users/me/a/auth', name: 'auth', openedAtMs: 1, branch: null, missing: false },
  { path: '/Users/me/auth/web', name: 'web', openedAtMs: 3, branch: 'main', missing: false },
  { path: '/Users/me/gone', name: 'gone', openedAtMs: 9, branch: null, missing: true },
  { path: 42 },
  { path: '/Users/me/noname', openedAtMs: 2 },
]);

it('reads the project list from an absolute path', async () => {
  const read = async (path: string) => {
    expect(path).toBe('/Users/me/Library/Application Support/ai.l0ng.openidea/recent.json');
    return json;
  };
  const paths = async () => ({ appData: '/Users/me/Library/Application Support' });
  expect(await loadRecentProjects(paths, read)).toHaveLength(3);
});

describe('parseRecentProjects', () => {
  it('lists existing projects, most recent first', () => {
    expect(parseRecentProjects(json).map((p) => p.name)).toEqual(['web', 'noname', 'auth']);
  });

  it('rejects content that is not a project list', () => {
    expect(() => parseRecentProjects('{}')).toThrow();
    expect(() => parseRecentProjects('not json')).toThrow();
  });
});

describe('filterProjects', () => {
  const projects = parseRecentProjects(json);

  it('puts name matches before path matches', () => {
    expect(filterProjects(projects, 'AUTH').map((p) => p.name)).toEqual(['auth', 'web']);
  });

  it('requires every word and returns everything for a blank query', () => {
    expect(filterProjects(projects, 'auth web').map((p) => p.name)).toEqual(['web']);
    expect(filterProjects(projects, '  ')).toHaveLength(3);
  });
});

it('shortens the home folder', () => {
  expect(shortPath('/Users/me/a/auth')).toBe('~/a/auth');
});
