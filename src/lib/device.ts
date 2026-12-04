export const EXPRESSIONS = [
  'neutral',
  'happy',
  'sad',
  'angry',
  'sleepy',
  'surprised',
  'blink',
] as const;
export type Expression = (typeof EXPRESSIONS)[number];
export type DeviceSettings = {
  brightness: number;
  speed: number;
  mode: 'auto' | 'manual';
  sleeping: boolean;
};
export const DEFAULT_SETTINGS: DeviceSettings = {
  brightness: 75,
  speed: 3,
  mode: 'manual',
  sleeping: false,
};
export type DeviceStatus = { expression: Expression; firmware?: string; uptime?: number };
export type Command = 'expression' | 'brightness' | 'speed' | 'mode' | 'sleep' | 'restart';

export function normalizeAddress(input: string): string {
  const value = input.trim();
  let url: URL;
  try {
    url = new URL(value.includes('://') ? value : `http://${value}`);
  } catch {
    throw new Error('Enter a valid local IP address, for example 192.168.4.1.');
  }
  const octets = url.hostname.split('.').map(Number);
  const validIp =
    /^\d{1,3}(\.\d{1,3}){3}$/.test(url.hostname) && octets.every((n) => n >= 0 && n <= 255);
  const localIp =
    validIp &&
    (octets[0] === 10 ||
      (octets[0] === 192 && octets[1] === 168) ||
      (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
      (octets[0] === 169 && octets[1] === 254));
  if (
    url.protocol !== 'http:' ||
    !localIp ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('Use a local Wi-Fi IPv4 address, such as 192.168.4.1, with an optional port.');
  }
  return url.origin;
}

export function parseStatus(data: unknown): DeviceStatus {
  if (
    !data ||
    typeof data !== 'object' ||
    !('expression' in data) ||
    !EXPRESSIONS.includes(data.expression as Expression)
  ) {
    throw new Error('Mochi returned an invalid status. Check your firmware API.');
  }
  const value = data as Record<string, unknown>;
  return {
    expression: value.expression as Expression,
    firmware: typeof value.firmware === 'string' ? value.firmware : undefined,
    uptime: typeof value.uptime === 'number' ? value.uptime : undefined,
  };
}

export function parseSettings(data: unknown): DeviceSettings {
  if (!data || typeof data !== 'object') throw new Error('Mochi returned invalid settings.');
  const d = data as Record<string, unknown>;
  if (
    typeof d.brightness !== 'number' ||
    d.brightness < 0 ||
    d.brightness > 100 ||
    typeof d.speed !== 'number' ||
    d.speed < 1 ||
    d.speed > 5 ||
    !['auto', 'manual'].includes(String(d.mode)) ||
    typeof d.sleeping !== 'boolean'
  ) {
    throw new Error('Mochi returned invalid settings. Check your firmware API.');
  }
  return {
    brightness: d.brightness,
    speed: d.speed,
    mode: d.mode as DeviceSettings['mode'],
    sleeping: d.sleeping,
  };
}

export async function deviceRequest(
  address: string,
  endpoint: string,
  body?: Record<string, unknown>,
  timeout = 3500,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(`${normalizeAddress(address)}/${endpoint}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Mochi could not complete the request (${response.status}).`);
    const text = await response.text();
    if (!text.trim()) return {};
    try {
      const data = JSON.parse(text);
      if (data?.success === false) throw new Error(data.error || 'Mochi rejected the command.');
      return data;
    } catch (error) {
      if (error instanceof SyntaxError) throw new Error('Mochi returned invalid JSON.');
      throw error;
    }
  } catch (error) {
    if (controller.signal.aborted)
      throw new Error('Mochi is taking too long to respond. Check Wi-Fi and try again.');
    if (error instanceof TypeError)
      throw new Error('Cannot reach Mochi. Connect to the same Wi-Fi and check the IP address.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
