import { afterEach, describe, expect, test } from 'bun:test';
import {
  DEFAULT_SETTINGS,
  deviceRequest,
  normalizeAddress,
  parseSettings,
  parseStatus,
} from '../src/lib/device';
const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('local Wi-Fi addresses', () => {
  test('normalizes private IPv4 addresses and custom ports', () => {
    expect(normalizeAddress(' 192.168.4.1 ')).toBe('http://192.168.4.1');
    expect(normalizeAddress('http://10.0.0.5:8080/')).toBe('http://10.0.0.5:8080');
    expect(normalizeAddress('172.31.5.1')).toBe('http://172.31.5.1');
  });
  test('rejects public addresses, credentials, invalid addresses, and paths', () => {
    for (const input of [
      '8.8.8.8',
      'https://192.168.4.1',
      'http://user@192.168.4.1',
      '192.168.4.1/status',
      '192.168.999.1',
      '172.32.1.1',
      'example.com',
      '192.168.4.1?x=1',
      '192.168.4.1:99999',
    ]) {
      expect(() => normalizeAddress(input)).toThrow();
    }
  });
});
describe('firmware response validation', () => {
  test('accepts the documented response contract', () => {
    expect(parseStatus({ expression: 'happy', firmware: '1.0.0', uptime: 500 })).toEqual({
      expression: 'happy',
      firmware: '1.0.0',
      uptime: 500,
    });
    expect(parseSettings(DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS);
  });
  test('rejects incompatible firmware and settings outside supported bounds', () => {
    expect(() => parseStatus({ expression: 'unknown' })).toThrow();
    expect(() => parseStatus(null)).toThrow();
    for (const patch of [
      { brightness: 255 },
      { speed: 0 },
      { mode: 'random' },
      { sleeping: 'false' },
    ])
      expect(() => parseSettings({ ...DEFAULT_SETTINGS, ...patch })).toThrow();
  });
});
describe('REST communication', () => {
  test('sends a JSON command to the robot directly', async () => {
    let request;
    globalThis.fetch = async (url, options) => {
      request = { url, options };
      return new Response('{"success":true}');
    };
    await deviceRequest('192.168.4.1', 'expression', { expression: 'happy' });
    expect(request.url).toBe('http://192.168.4.1/expression');
    expect(request.options.method).toBe('POST');
    expect(JSON.parse(request.options.body)).toEqual({ expression: 'happy' });
  });
  test('accepts HTTP 204 command acknowledgements', async () => {
    globalThis.fetch = async () => new Response(null, { status: 204 });
    expect(await deviceRequest('192.168.4.1', 'restart', {})).toEqual({});
  });
  test('surfaces HTTP errors and rejected commands', async () => {
    globalThis.fetch = async () => new Response('{}', { status: 500 });
    await expect(deviceRequest('192.168.4.1', 'status')).rejects.toThrow('500');
    globalThis.fetch = async () => new Response('{"success":false,"error":"OLED unavailable"}');
    await expect(deviceRequest('192.168.4.1', 'brightness', { brightness: 50 })).rejects.toThrow(
      'OLED unavailable',
    );
  });
  test('surfaces invalid JSON and network failures', async () => {
    globalThis.fetch = async () => new Response('<html>not Mochi</html>');
    await expect(deviceRequest('192.168.4.1', 'status')).rejects.toThrow('invalid JSON');
    globalThis.fetch = async () => {
      throw new TypeError('Failed to fetch');
    };
    await expect(deviceRequest('192.168.4.1', 'status')).rejects.toThrow('Cannot reach Mochi');
  });
  test('aborts a stalled request with an actionable timeout', async () => {
    globalThis.fetch = async (_url, { signal }) =>
      new Promise((_resolve, reject) =>
        signal.addEventListener('abort', () => reject(new Error('aborted'))),
      );
    await expect(deviceRequest('192.168.4.1', 'status', undefined, 10)).rejects.toThrow(
      'taking too long',
    );
  });
});
