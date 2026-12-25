import { describe, expect, it, vi } from 'vitest';
import { fetchPublicIP, isPrivateIPv4, parseIfconfig } from './addresses';

const IFCONFIG = [
  'lo0: flags=8049<UP,LOOPBACK,RUNNING,MULTICAST> mtu 16384',
  '\tinet 127.0.0.1 netmask 0xff000000',
  'en7: flags=8863<UP> mtu 1500',
  '\tinet 10.0.0.4 netmask 0xffffff00 broadcast 10.0.0.255',
  'en0: flags=8863<UP> mtu 1500',
  '\tinet6 fe80::1%en0 prefixlen 64',
  '\tinet 192.168.1.20 netmask 0xffffff00 broadcast 192.168.1.255',
  'utun3: flags=8051<UP> mtu 1000',
  '\tinet 10.8.0.2 --> 10.8.0.2 netmask 0xffffffff',
  'bridge100: flags=8a63<UP> mtu 1500',
  '\tinet 192.168.139.3 netmask 0xfffffe00 broadcast 192.168.139.255',
].join('\n');

it('keeps only real network cards, en0 first', () => {
  expect(parseIfconfig(IFCONFIG)).toEqual([
    { address: '192.168.1.20', interfaceName: 'en0' },
    { address: '10.0.0.4', interfaceName: 'en7' },
  ]);
});

it('recognises private ranges', () => {
  expect(isPrivateIPv4('172.16.0.1')).toBe(true);
  expect(isPrivateIPv4('172.32.0.1')).toBe(false);
  expect(isPrivateIPv4('8.8.8.8')).toBe(false);
  expect(isPrivateIPv4('192.168.300.1')).toBe(false);
});

describe('fetchPublicIP', () => {
  it('falls back when a service fails or returns something else', async () => {
    const get = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ ok: true, body: '<html>' })
      .mockResolvedValueOnce({ ok: true, body: '203.0.113.7\n' });
    await expect(fetchPublicIP(['a', 'b', 'c'], get)).resolves.toBe('203.0.113.7');
  });

  it('stops at the first valid answer', async () => {
    const get = vi.fn().mockResolvedValue({ ok: true, body: '203.0.113.7' });
    await fetchPublicIP(['a', 'b'], get);
    expect(get).toHaveBeenCalledTimes(1);
  });

  it('reports failure when nothing answers', async () => {
    await expect(fetchPublicIP(['a'], async () => ({ ok: false, body: '' }))).rejects.toThrow();
  });
});
