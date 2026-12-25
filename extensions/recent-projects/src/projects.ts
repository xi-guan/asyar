export interface Project {
  path: string;
  name: string;
  branch: string | null;
}

interface RecentEntry {
  path?: unknown;
  name?: unknown;
  branch?: unknown;
  openedAtMs?: unknown;
  missing?: unknown;
}

export async function loadRecentProjects(
  getPaths: () => Promise<{ appData: string }>,
  read: (path: string) => Promise<string>,
): Promise<Project[]> {
  const { appData } = await getPaths();
  return parseRecentProjects(await read(`${appData}/ai.l0ng.openidea/recent.json`));
}

export function parseRecentProjects(json: string): Project[] {
  const entries: unknown = JSON.parse(json);
  if (!Array.isArray(entries)) throw new Error('unexpected recent.json format');
  return (entries as RecentEntry[])
    .filter((e) => typeof e?.path === 'string' && e.path.startsWith('/') && e.missing !== true)
    .sort((a, b) => (Number(b.openedAtMs) || 0) - (Number(a.openedAtMs) || 0))
    .map((e) => {
      const path = e.path as string;
      return {
        path,
        name: typeof e.name === 'string' && e.name ? e.name : (path.split('/').pop() ?? path),
        branch: typeof e.branch === 'string' && e.branch ? e.branch : null,
      };
    });
}

export function filterProjects(projects: Project[], query: string): Project[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return projects;
  const matches = (text: string) => words.every((word) => text.toLowerCase().includes(word));
  const byName = projects.filter((p) => matches(p.name));
  return [...byName, ...projects.filter((p) => !byName.includes(p) && matches(p.path))];
}

export function shortPath(path: string): string {
  return path.replace(/^\/Users\/[^/]+/, '~');
}
