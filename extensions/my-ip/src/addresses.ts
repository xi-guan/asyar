export interface LocalAddress {
  address: string;
  interfaceName: string;
}

export function isIPv4(text: string): boolean {
  const parts = text.split('.');
  return parts.length === 4 && parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) <= 255);
}

export function isPrivateIPv4(address: string): boolean {
  if (!isIPv4(address)) return false;
  const [a, b] = address.split('.').map(Number);
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

export function parseIfconfig(output: string): LocalAddress[] {
  const found: LocalAddress[] = [];
  let interfaceName = '';
  for (const line of output.split('\n')) {
    const header = /^([a-z]+\d+):/.exec(line);
    if (header) {
      interfaceName = header[1];
      continue;
    }
    const address = /^\s+inet (\S+)/.exec(line)?.[1];
    if (address && /^en\d+$/.test(interfaceName) && isPrivateIPv4(address)) {
      found.push({ address, interfaceName });
    }
  }
  return found.sort((x, y) =>
    x.interfaceName.localeCompare(y.interfaceName, undefined, { numeric: true }),
  );
}

export async function fetchPublicIP(
  sources: string[],
  get: (url: string) => Promise<{ ok: boolean; body: string }>,
): Promise<string> {
  for (const url of sources) {
    try {
      const response = await get(url);
      const address = response.body.trim();
      if (response.ok && isIPv4(address)) return address;
    } catch {
      continue;
    }
  }
  throw new Error('No public IP service answered');
}
