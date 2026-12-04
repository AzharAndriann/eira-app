import { afterEach, beforeEach, expect, mock, test } from 'bun:test';
const storage = new Map();
mock.module('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key) => storage.get(key) ?? null,
    setItem: async (key, value) => {
      storage.set(key, value);
    },
    removeItem: async (key) => {
      storage.delete(key);
    },
  },
}));
const { useMochi } = await import('../src/store/mochi');
const originalFetch = globalThis.fetch;
const defaults = useMochi.getInitialState();
const settings = { brightness: 75, speed: 3, mode: 'manual', sleeping: false };
const reply = (data) => new Response(JSON.stringify(data));
beforeEach(() => {
  useMochi.getState().disconnect();
  useMochi.setState({
    ...defaults,
    settings: { ...settings },
    activity: [],
    favorites: ['happy', 'sleepy', 'blink'],
  });
});
afterEach(() => {
  globalThis.fetch = originalFetch;
});

test('demo controls never send network requests', async () => {
  globalThis.fetch = () => {
    throw new Error('Unexpected network request');
  };
  expect(await useMochi.getState().command('expression', 'surprised')).toBe(true);
  expect(useMochi.getState().status.expression).toBe('surprised');
  expect(useMochi.getState().connection).toBe('disconnected');
  expect(useMochi.getState().activity).toHaveLength(1);
});
test('real connection requires status and settings before showing connected', async () => {
  globalThis.fetch = async (url) =>
    reply(
      url.endsWith('/status')
        ? { expression: 'neutral', firmware: '1.0' }
        : { ...settings, brightness: 40 },
    );
  expect(await useMochi.getState().connect('192.168.1.8')).toBe(true);
  expect(useMochi.getState().demo).toBe(false);
  expect(useMochi.getState().connection).toBe('connected');
  expect(useMochi.getState().settings.brightness).toBe(40);
  expect(useMochi.getState().address).toBe('192.168.1.8');
});
test('failed connection does not claim the robot is online', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('offline');
  };
  expect(await useMochi.getState().connect()).toBe(false);
  expect(useMochi.getState().connection).toBe('disconnected');
  expect(useMochi.getState().error).toContain('Cannot reach');
});
test('rejects incompatible firmware even if the IP responds', async () => {
  globalThis.fetch = async (url) =>
    reply(url.endsWith('/status') ? { expression: 'happy' } : { brightness: 255 });
  expect(await useMochi.getState().connect()).toBe(false);
  expect(useMochi.getState().connection).toBe('disconnected');
});
test('does not update controls when a real command fails', async () => {
  useMochi.setState({ demo: false, connection: 'connected', reconnect: true });
  globalThis.fetch = async () => new Response('{}', { status: 503 });
  expect(await useMochi.getState().command('brightness', 30)).toBe(false);
  expect(useMochi.getState().settings.brightness).toBe(75);
  expect(useMochi.getState().connection).toBe('disconnected');
  expect(useMochi.getState().busy).toBe(false);
});
test('lost connections recover through polling', async () => {
  useMochi.setState({ demo: false, reconnect: true });
  globalThis.fetch = async () => {
    throw new TypeError('offline');
  };
  await useMochi.getState().poll();
  expect(useMochi.getState().connection).toBe('disconnected');
  globalThis.fetch = async (url) =>
    reply(url.endsWith('/status') ? { expression: 'blink' } : settings);
  await useMochi.getState().poll();
  expect(useMochi.getState().connection).toBe('connected');
  expect(useMochi.getState().status.expression).toBe('blink');
  expect(useMochi.getState().error).toBe(null);
});
test('a delayed connection cannot undo an explicit disconnect', async () => {
  let resolveStatus;
  globalThis.fetch = async (url) =>
    url.endsWith('/status')
      ? new Promise((resolve) => {
          resolveStatus = resolve;
        })
      : reply(settings);
  const connecting = useMochi.getState().connect();
  useMochi.getState().disconnect();
  resolveStatus(reply({ expression: 'happy' }));
  expect(await connecting).toBe(false);
  expect(useMochi.getState().connection).toBe('disconnected');
});
test('a delayed poll cannot overwrite a newer expression command', async () => {
  useMochi.setState({ demo: false, connection: 'connected', reconnect: true });
  let resolveStatus;
  globalThis.fetch = async (url) =>
    url.endsWith('/status')
      ? new Promise((resolve) => {
          resolveStatus = resolve;
        })
      : url.endsWith('/settings')
        ? reply(settings)
        : reply({ success: true });
  const polling = useMochi.getState().poll();
  await useMochi.getState().command('expression', 'sad');
  resolveStatus(reply({ expression: 'happy' }));
  await polling;
  expect(useMochi.getState().status.expression).toBe('sad');
});
test('an explicit disconnect stops automatic reconnect', async () => {
  useMochi.setState({ demo: false, connection: 'connected', reconnect: true });
  useMochi.getState().disconnect();
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return reply({});
  };
  await useMochi.getState().poll();
  expect(calls).toBe(0);
});
test('favorites and preferences persist without a false connection state', () => {
  useMochi.getState().toggleFavorite('surprised');
  useMochi.getState().preferences({ name: 'Momo', theme: 'dark' });
  const persisted = JSON.parse(storage.get('mochi-companion-v1')).state;
  expect(persisted.name).toBe('Momo');
  expect(persisted.favorites).toContain('surprised');
  expect(persisted.theme).toBe('dark');
  expect(persisted.connection).toBeUndefined();
  expect(persisted.settings.brightness).toBe(75);
});

test('empty connection input is rejected instead of silently reusing an old address', async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return reply({});
  };
  expect(await useMochi.getState().connect('')).toBe(false);
  expect(calls).toBe(0);
});

test('a second command is blocked while an acknowledgement is pending', async () => {
  useMochi.setState({ demo: false, connection: 'connected' });
  let acknowledge;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return new Promise((resolve) => {
      acknowledge = resolve;
    });
  };
  const first = useMochi.getState().command('brightness', 30);
  expect(await useMochi.getState().command('brightness', 50)).toBe(false);
  acknowledge(reply({ success: true }));
  expect(await first).toBe(true);
  expect(calls).toBe(1);
  expect(useMochi.getState().settings.brightness).toBe(30);
});

test('restore defaults stops on the first failed command', async () => {
  useMochi.setState({
    demo: false,
    connection: 'connected',
    name: 'Momo',
    settings: { ...settings, brightness: 20 },
  });
  const paths = [];
  globalThis.fetch = async (url) => {
    paths.push(url.split('/').pop());
    return url.endsWith('/speed') ? new Response('{}', { status: 500 }) : reply({ success: true });
  };
  await useMochi.getState().reset();
  expect(paths).toEqual(['brightness', 'speed']);
  expect(useMochi.getState().name).toBe('Momo');
  expect(useMochi.getState().settings.brightness).toBe(75);
  expect(useMochi.getState().error).toContain('500');
});
